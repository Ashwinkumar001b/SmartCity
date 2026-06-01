import type {
  CodeFile,
  CodeSmell,
  SmartInsight,
  RepositoryAnalysis,
  RepositoryMetrics,
  BugMonster,
  Quest,
  Achievement,
  RiskLevel,
} from '../types';
import {
  computeHealthScore,
  getHealthStatus,
  getRiskLevel,
  inferBuildingType,
  findCircularDependencies,
} from '../utils/cityLayout';
import { generateId } from '../utils/constants';

interface Rule {
  id: string;
  condition: (ctx: RuleContext) => boolean;
  insight: (ctx: RuleContext) => Omit<SmartInsight, 'id'>;
}

interface RuleContext {
  files: CodeFile[];
  metrics: RepositoryMetrics;
  circularDeps: string[][];
}

const RULES: Rule[] = [
  {
    id: 'high-complexity',
    condition: (ctx) => ctx.metrics.avgComplexity > 40,
    insight: (ctx) => ({
      category: 'weakness',
      title: 'High Average Complexity',
      description: `Average complexity is ${ctx.metrics.avgComplexity.toFixed(1)}. Services are becoming too large and should be split into smaller modules.`,
      priority: 'high',
      affectedFiles: ctx.files.filter((f) => f.complexity > 60).map((f) => f.path),
    }),
  },
  {
    id: 'high-coupling',
    condition: (ctx) => ctx.files.some((f) => f.dependencies.length > 10),
    insight: (ctx) => ({
      category: 'weakness',
      title: 'High Coupling Detected',
      description: 'Several modules have more than 10 dependencies. Consider reducing coupling through dependency injection or event-driven patterns.',
      priority: 'high',
      affectedFiles: ctx.files.filter((f) => f.dependencies.length > 10).map((f) => f.path),
    }),
  },
  {
    id: 'low-coverage',
    condition: (ctx) => ctx.metrics.testCoverage < 50,
    insight: (ctx) => ({
      category: 'risk',
      title: 'Low Test Coverage',
      description: `Testing coverage is ${ctx.metrics.testCoverage}% — below the 50% threshold. This may increase production risk significantly.`,
      priority: 'critical',
    }),
  },
  {
    id: 'large-files',
    condition: (ctx) => ctx.files.some((f) => f.linesOfCode > 1500),
    insight: (ctx) => ({
      category: 'debt',
      title: 'Oversized Modules',
      description: 'Files exceeding 1500 LOC are difficult to maintain. Consider splitting into focused sub-modules.',
      priority: 'medium',
      affectedFiles: ctx.files.filter((f) => f.linesOfCode > 1500).map((f) => f.path),
    }),
  },
  {
    id: 'circular-deps',
    condition: (ctx) => ctx.circularDeps.length > 0,
    insight: (ctx) => ({
      category: 'risk',
      title: 'Circular Dependencies Found',
      description: `${ctx.circularDeps.length} circular dependency chain(s) detected. These create tight coupling and make refactoring dangerous.`,
      priority: 'critical',
    }),
  },
  {
    id: 'good-health',
    condition: (ctx) => ctx.metrics.codeHealthScore >= 75,
    insight: (ctx) => ({
      category: 'strength',
      title: 'Strong Code Health',
      description: `Overall code health score is ${ctx.metrics.codeHealthScore}/100. The codebase demonstrates good engineering practices.`,
      priority: 'low',
    }),
  },
  {
    id: 'well-tested',
    condition: (ctx) => ctx.metrics.testCoverage >= 80,
    insight: (ctx) => ({
      category: 'strength',
      title: 'Excellent Test Coverage',
      description: `${ctx.metrics.testCoverage}% test coverage provides strong safety net for refactoring and deployments.`,
      priority: 'low',
    }),
  },
  {
    id: 'modular-structure',
    condition: (ctx) => ctx.files.length > 20 && ctx.metrics.avgComplexity < 25,
    insight: () => ({
      category: 'strength',
      title: 'Well-Modularized Architecture',
      description: 'Code is distributed across many focused modules with manageable complexity per file.',
      priority: 'low',
    }),
  },
  {
    id: 'refactor-candidates',
    condition: (ctx) => ctx.files.filter((f) => f.complexity > 50 && f.linesOfCode > 300).length >= 3,
    insight: (ctx) => ({
      category: 'refactor',
      title: 'Refactoring Opportunities',
      description: 'Multiple high-complexity modules identified. Extract functions, apply SOLID principles, and introduce design patterns.',
      priority: 'medium',
      affectedFiles: ctx.files
        .filter((f) => f.complexity > 50 && f.linesOfCode > 300)
        .sort((a, b) => b.complexity - a.complexity)
        .slice(0, 5)
        .map((f) => f.path),
    }),
  },
  {
    id: 'security-risk',
    condition: (ctx) => ctx.files.some((f) => f.codeSmells.some((s) => s.name.includes('Security'))),
    insight: (ctx) => ({
      category: 'risk',
      title: 'Security Vulnerabilities',
      description: 'Potential security issues detected. Review authentication, input validation, and secret management immediately.',
      priority: 'critical',
      affectedFiles: ctx.files
        .filter((f) => f.codeSmells.some((s) => s.name.includes('Security')))
        .map((f) => f.path),
    }),
  },
  {
    id: 'reduce-deps',
    condition: (ctx) => ctx.metrics.dependencyCount > ctx.files.length * 3,
    insight: () => ({
      category: 'recommendation',
      title: 'Reduce Dependency Graph',
      description: 'The dependency graph is dense. Introduce facade patterns and reduce cross-module imports.',
      priority: 'medium',
    }),
  },
  {
    id: 'add-tests',
    condition: (ctx) => ctx.metrics.testCoverage < 70,
    insight: () => ({
      category: 'recommendation',
      title: 'Increase Test Coverage',
      description: 'Target 70%+ coverage. Start with critical paths: authentication, payment, and data persistence layers.',
      priority: 'medium',
    }),
  },
  {
    id: 'tech-debt',
    condition: (ctx) => ctx.metrics.technicalDebt > 30,
    insight: (ctx) => ({
      category: 'debt',
      title: 'Technical Debt Accumulation',
      description: `Technical debt score is ${ctx.metrics.technicalDebt}/100. Schedule dedicated refactoring sprints to address accumulated issues.`,
      priority: 'high',
    }),
  },
  {
    id: 'ai-code-detected',
    condition: (ctx) => ctx.files.some((f) => f.isAiGenerated),
    insight: (ctx) => ({
      category: 'recommendation',
      title: 'AI-Generated Code Review Needed',
      description: `${ctx.files.filter((f) => f.isAiGenerated).length} files appear AI-generated. Manual review recommended for correctness and security.`,
      priority: 'medium',
      affectedFiles: ctx.files.filter((f) => f.isAiGenerated).map((f) => f.path),
    }),
  },
];

export function generateInsights(
  files: CodeFile[],
  metrics: RepositoryMetrics,
  circularDeps: string[][]
): SmartInsight[] {
  const ctx: RuleContext = { files, metrics, circularDeps };
  return RULES.filter((rule) => rule.condition(ctx)).map((rule) => ({
    id: generateId('insight'),
    ...rule.insight(ctx),
  }));
}

export function generateAdvisorResponse(
  question: string,
  analysis: RepositoryAnalysis
): string {
  const q = question.toLowerCase();
  const { files, metrics, insights, monsters } = analysis;

  if (/wrong|problem|issue|bad/.test(q)) {
    const weaknesses = insights.filter((i) => i.category === 'weakness' || i.category === 'risk');
    if (weaknesses.length === 0) return '✅ Your project looks healthy! No critical issues detected.';
    return `⚠️ I found ${weaknesses.length} concern(s):\n\n${weaknesses
      .slice(0, 3)
      .map((w) => `• **${w.title}**: ${w.description}`)
      .join('\n\n')}`;
  }

  if (/risk|danger|critical/.test(q)) {
    const risks = files.filter((f) => f.riskLevel === 'critical' || f.riskLevel === 'high');
    if (risks.length === 0) return '🛡️ No high-risk modules detected. Risk profile is manageable.';
    const top = risks.sort((a, b) => b.complexity - a.complexity).slice(0, 5);
    return `🚨 Top Risk Modules:\n\n${top
      .map(
        (f, i) =>
          `${i + 1}. **${f.name}** — Complexity: ${f.complexity}, Risk: ${f.riskLevel.toUpperCase()}, LOC: ${f.linesOfCode}`
      )
      .join('\n')}`;
  }

  if (/health|healthy|best|good/.test(q)) {
    const healthy = [...files].sort((a, b) => b.healthScore - a.healthScore).slice(0, 5);
    return `💚 Healthiest Modules:\n\n${healthy
      .map((f, i) => `${i + 1}. **${f.name}** — Health: ${f.healthScore}/100, Coverage: ${f.testCoverage}%`)
      .join('\n')}`;
  }

  if (/largest|biggest|file|loc|lines/.test(q)) {
    const largest = [...files].sort((a, b) => b.linesOfCode - a.linesOfCode).slice(0, 5);
    return `📏 Largest Files:\n\n${largest
      .map((f, i) => `${i + 1}. **${f.name}** — ${f.linesOfCode} LOC, Complexity: ${f.complexity}`)
      .join('\n')}`;
  }

  if (/refactor|improve|fix|debt/.test(q)) {
    const candidates = files
      .filter((f) => f.complexity > 40 || f.linesOfCode > 800)
      .sort((a, b) => b.complexity - a.complexity)
      .slice(0, 5);
    return `🔧 Refactoring Candidates:\n\n${candidates
      .map(
        (f, i) =>
          `${i + 1}. **${f.name}** — Complexity: ${f.complexity}, LOC: ${f.linesOfCode}, Smells: ${f.codeSmells.length}`
      )
      .join('\n')}`;
  }

  if (/monster|bug|issue|dragon/.test(q)) {
    if (monsters.length === 0) return '🎉 No dragons in the kingdom — your code is peaceful.';
    return `🐉 ${monsters.length} dragons threatening the software kingdom:\n\n${monsters
      .slice(0, 5)
      .map((m) => `• **${m.name}** (${m.severity}) — ${m.description}`)
      .join('\n')}`;
  }

  if (/coverage|test/.test(q)) {
    const low = files.filter((f) => f.testCoverage < 50).length;
    return `🧪 Test Coverage: ${metrics.testCoverage}% overall.\n${low} files below 50% coverage.\n\nRecommendation: Focus on critical business logic modules first.`;
  }

  if (/complexity|complex/.test(q)) {
    return `📊 Complexity Analysis:\n• Average: ${metrics.avgComplexity.toFixed(1)}\n• Highest: ${Math.max(...files.map((f) => f.complexity))}\n• Files > 50 complexity: ${files.filter((f) => f.complexity > 50).length}\n\nTarget: Keep modules below complexity 20.`;
  }

  if (/depend|coupling|road/.test(q)) {
    return `🔗 Dependency Graph:\n• Total dependencies: ${metrics.dependencyCount}\n• Circular chains: ${metrics.circularDependencies}\n• Avg deps per file: ${(metrics.dependencyCount / files.length).toFixed(1)}\n\n${metrics.circularDependencies > 0 ? '⚠️ Circular dependencies detected — break these chains!' : '✅ No circular dependencies found.'}`;
  }

  if (/score|health|overall|summary/.test(q)) {
    return `📈 Project Summary:\n• Health Score: **${metrics.codeHealthScore}/100**\n• Files: ${metrics.totalFiles}\n• LOC: ${metrics.totalLoc.toLocaleString()}\n• Technical Debt: ${metrics.technicalDebt}/100\n• Bug Count: ${metrics.bugCount}\n\n${metrics.codeHealthScore >= 70 ? '🌟 Good overall health!' : '⚡ Needs attention — check insights panel.'}`;
  }

  const defaultInsights = insights.slice(0, 3);
  if (defaultInsights.length > 0) {
    return `🤖 Based on my analysis:\n\n${defaultInsights.map((i) => `• **${i.title}**: ${i.description}`).join('\n\n')}\n\nAsk me about risks, refactoring, tests, or dependencies!`;
  }

  return '🤖 I can help analyze your codebase! Try asking:\n• "What is wrong with this project?"\n• "Show biggest risks"\n• "Which building needs refactoring?"';
}

export function analyzeFileMetrics(
  path: string,
  content: string,
  districtId: string
): CodeFile {
  const name = path.split('/').pop() ?? path;
  const ext = name.includes('.') ? '.' + name.split('.').pop()! : '';
  const lines = content.split('\n');
  const loc = lines.filter((l) => l.trim().length > 0).length;

  const fnMatches = content.match(/function\s+\w+|const\s+\w+\s*=\s*(?:async\s*)?\(|=>\s*\{/g);
  const functions = fnMatches?.length ?? Math.max(1, Math.floor(loc / 30));

  const importMatches = content.match(/import\s.+from\s['"](.+?)['"]|require\(['"](.+?)['"]\)/g);
  const dependencies = (importMatches ?? []).map((m) => {
    const match = m.match(/['"](.+?)['"]/);
    return match?.[1] ?? '';
  }).filter(Boolean);

  const complexity = Math.min(100, Math.round(
    functions * 2 +
    (content.match(/if\s*\(|else|switch|case|for\s*\(|while\s*\(/g)?.length ?? 0) * 1.5 +
    dependencies.length * 1.2 +
    loc / 50
  ));

  const smells: CodeSmell[] = [];
  if (loc > 500) smells.push({ id: generateId('smell'), name: 'Long File', severity: 'medium', description: 'File exceeds 500 lines' });
  if (functions > 20) smells.push({ id: generateId('smell'), name: 'Too Many Functions', severity: 'medium', description: 'High function count' });
  if (dependencies.length > 8) smells.push({ id: generateId('smell'), name: 'High Coupling', severity: 'high', description: 'Too many imports' });
  if (/eval\(|innerHTML\s*=|password\s*=\s*['"]/.test(content)) {
    smells.push({ id: generateId('smell'), name: 'Security Issue', severity: 'critical', description: 'Potential security vulnerability' });
  }
  if (/TODO|FIXME|HACK|XXX/.test(content)) {
    smells.push({ id: generateId('smell'), name: 'Unresolved TODOs', severity: 'low', description: 'Technical debt markers found' });
  }
  if (/any\s*[;,)]|: any/.test(content)) {
    smells.push({ id: generateId('smell'), name: 'Weak Typing', severity: 'low', description: 'Usage of any type' });
  }

  const isAi = /generated by|copilot|chatgpt|claude|ai-generated/i.test(content.slice(0, 500));
  const testCoverage = Math.round(Math.max(0, Math.min(100,
    60 + (content.includes('test') || content.includes('spec') ? 20 : -20) +
    (smells.length > 2 ? -15 : 10) - complexity * 0.2
  )));

  const healthScore = computeHealthScore({ complexity, linesOfCode: loc, dependencies, testCoverage, codeSmells: smells });
  const riskLevel = getRiskLevel(complexity, smells.length, testCoverage);

  return {
    id: generateId('file'),
    name,
    path,
    extension: ext,
    linesOfCode: loc,
    complexity,
    dependencies,
    dependents: [],
    codeSmells: smells,
    testCoverage,
    riskLevel,
    healthScore,
    healthStatus: getHealthStatus(healthScore, isAi),
    buildingType: inferBuildingType(path, name),
    lastCommitDate: new Date(Date.now() - Math.random() * 90 * 86400000).toISOString(),
    topContributor: ['Alex Chen', 'Sarah Kim', 'Marcus Wright', 'Elena Volkov', 'DevBot'][Math.floor(Math.random() * 5)],
    isAiGenerated: isAi,
    functions,
    districtId,
  };
}

export function computeMetrics(files: CodeFile[], deps: { from: string; to: string }[]): RepositoryMetrics {
  const totalLoc = files.reduce((s, f) => s + f.linesOfCode, 0);
  const avgComplexity = files.length ? files.reduce((s, f) => s + f.complexity, 0) / files.length : 0;
  const bugCount = files.reduce((s, f) => s + f.codeSmells.filter((sm) => sm.severity === 'critical' || sm.severity === 'high').length, 0);
  const technicalDebt = Math.min(100, Math.round(
    files.reduce((s, f) => s + f.codeSmells.length * 5 + Math.max(0, f.complexity - 30), 0) / Math.max(files.length, 1)
  ));
  const codeHealthScore = files.length
    ? Math.round(files.reduce((s, f) => s + f.healthScore, 0) / files.length)
    : 0;
  const testCoverage = files.length
    ? Math.round(files.reduce((s, f) => s + f.testCoverage, 0) / files.length)
    : 0;

  return {
    totalFiles: files.length,
    totalLoc,
    avgComplexity,
    bugCount,
    technicalDebt,
    codeHealthScore,
    testCoverage,
    dependencyCount: deps.length,
    circularDependencies: findCircularDependencies(deps.map((d) => ({ ...d, type: 'import' as const }))).length,
    trends: {
      files: Math.round(Math.random() * 20 - 5),
      loc: Math.round(Math.random() * 15 - 3),
      complexity: Math.round(Math.random() * 10 - 5),
      bugs: Math.round(Math.random() * 8 - 4),
      debt: Math.round(Math.random() * 6 - 3),
      health: Math.round(Math.random() * 10 - 2),
    },
  };
}

export function generateMonsters(
  files: CodeFile[],
  circularDeps: string[][],
  metrics?: RepositoryMetrics
): BugMonster[] {
  const monsters: BugMonster[] = [];
  const placeholder: [number, number, number] = [0, 2, 0];

  circularDeps.forEach((cycle) => {
    const fileId = cycle[0] ?? files[0]?.id ?? generateId('file');
    monsters.push({
      id: generateId('monster'),
      type: 'dragon',
      dragonRole: 'roadblock',
      name: 'Dependency Cycle Dragon',
      severity: 'critical',
      description: `Circular chain: ${cycle.slice(0, 3).join(' → ')}${cycle.length > 3 ? '…' : ''}`,
      suggestedFix: 'Extract shared interfaces into a separate module to break the cycle.',
      fileId: typeof fileId === 'string' && fileId.length > 8 ? fileId : files[0]?.id ?? 'cycle',
      position: placeholder,
    });
  });

  files.forEach((file) => {
    const hasCritical = file.codeSmells.some((s) => s.severity === 'critical');
    if (hasCritical) {
      monsters.push({
        id: generateId('monster'),
        type: 'dragon',
        dragonRole: 'district',
        name: 'Critical Error Dragon',
        severity: 'critical',
        description: file.codeSmells.find((s) => s.severity === 'critical')?.description ?? 'Critical issue',
        suggestedFix: 'Address critical vulnerabilities and failing paths before shipping.',
        fileId: file.id,
        position: placeholder,
      });
    }

    const bugSmells = file.codeSmells.filter(
      (s) => s.severity === 'high' || (s.severity === 'medium' && !s.name.includes('TODO'))
    );
    bugSmells.slice(0, 2).forEach((smell) => {
      monsters.push({
        id: generateId('monster'),
        type: 'dragon',
        dragonRole: 'swarm',
        name: 'Bug Dragon',
        severity: smell.severity,
        description: smell.description,
        suggestedFix: 'Refactor the module, add tests, and reduce coupling.',
        fileId: file.id,
        position: placeholder,
      });
    });

    const debtSmells = file.codeSmells.filter(
      (s) => s.name.includes('TODO') || s.name.includes('Long') || s.name.includes('Weak')
    );
    debtSmells.slice(0, 1).forEach((smell) => {
      monsters.push({
        id: generateId('monster'),
        type: 'dragon',
        dragonRole: 'rooftop',
        name: 'Technical Debt Dragon',
        severity: smell.severity === 'low' ? 'medium' : smell.severity,
        description: smell.description,
        suggestedFix: 'Schedule a focused debt sprint to pay down markers and split large files.',
        fileId: file.id,
        position: placeholder,
      });
    });
  });

  return monsters.slice(0, 18);
}

export function generateQuests(files: CodeFile[], metrics: RepositoryMetrics): Quest[] {
  const highComplexity = files.filter((f) => f.complexity > 20).length;
  const criticalBugs = files.reduce((s, f) => s + f.codeSmells.filter((sm) => sm.severity === 'critical').length, 0);

  return [
    {
      id: 'q1',
      title: 'Complexity Crusher',
      description: 'Reduce average complexity below 20',
      target: 20,
      progress: Math.round(metrics.avgComplexity),
      xpReward: 500,
      badge: '⚡',
      status: metrics.avgComplexity <= 20 ? 'completed' : 'active',
    },
    {
      id: 'q2',
      title: 'Bug Hunter',
      description: `Fix ${Math.max(criticalBugs, 3)} critical bugs`,
      target: Math.max(criticalBugs, 3),
      progress: 0,
      xpReward: 750,
      badge: '🎯',
      status: 'active',
    },
    {
      id: 'q3',
      title: 'Test Guardian',
      description: 'Increase test coverage to 70%',
      target: 70,
      progress: metrics.testCoverage,
      xpReward: 600,
      badge: '🛡️',
      status: metrics.testCoverage >= 70 ? 'completed' : 'active',
    },
    {
      id: 'q4',
      title: 'Debt Destroyer',
      description: 'Reduce technical debt below 25',
      target: 25,
      progress: metrics.technicalDebt,
      xpReward: 400,
      badge: '💎',
      status: metrics.technicalDebt <= 25 ? 'completed' : 'active',
    },
    {
      id: 'q5',
      title: 'Modular Master',
      description: 'Ensure no file exceeds 800 LOC',
      target: highComplexity,
      progress: files.filter((f) => f.linesOfCode <= 800).length,
      xpReward: 350,
      badge: '🏗️',
      status: 'active',
    },
  ];
}

export function generateAchievements(metrics: RepositoryMetrics, quests: Quest[]): Achievement[] {
  return [
    { id: 'a1', name: 'City Planner', description: 'Analyzed your first repository', icon: '🏙️', unlocked: true, unlockedAt: new Date().toISOString() },
    { id: 'a2', name: 'Health Inspector', description: 'Achieved 70+ health score', icon: '💚', unlocked: metrics.codeHealthScore >= 70 },
    { id: 'a3', name: 'Test Champion', description: '70%+ test coverage', icon: '🧪', unlocked: metrics.testCoverage >= 70 },
    { id: 'a4', name: 'Debt Free', description: 'Technical debt below 20', icon: '✨', unlocked: metrics.technicalDebt <= 20 },
    { id: 'a5', name: 'Quest Master', description: 'Complete all quests', icon: '👑', unlocked: quests.every((q) => q.status === 'completed') },
    { id: 'a6', name: 'Zero Dragons', description: 'No circular dependencies', icon: '🐲', unlocked: metrics.circularDependencies === 0 },
  ];
}
