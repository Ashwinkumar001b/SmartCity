import type { CodeFile, RepositoryAnalysis } from '../types';

export function getFileAiSummary(file: CodeFile, analysis: RepositoryAnalysis): string {
  const related = analysis.insights.find(
    (i) => i.affectedFiles?.includes(file.id) || i.title.toLowerCase().includes(file.name.toLowerCase())
  );
  if (related) return related.description;

  const smells = file.codeSmells.length;
  const deps = file.dependencies.length;
  const parts: string[] = [
    `${file.name} is a ${file.buildingType} module with ${file.linesOfCode} lines of code.`,
    `Complexity score ${file.complexity}, health ${file.healthScore}/100.`,
  ];
  if (deps > 0) parts.push(`Depends on ${deps} other file${deps === 1 ? '' : 's'}.`);
  if (smells > 0) parts.push(`${smells} code smell${smells === 1 ? '' : 's'} detected — review recommended.`);
  else parts.push('No critical smells detected in static analysis.');
  return parts.join(' ');
}
