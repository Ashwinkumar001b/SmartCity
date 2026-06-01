import type { LocalAIConfig } from '../types';
import { generateAdvisorResponse } from './ruleEngine';
import type { RepositoryAnalysis } from '../types';

const DEFAULT_CONFIG: LocalAIConfig = {
  enabled: false,
  endpoint: 'http://localhost:11434',
  model: 'llama3',
  available: false,
};

let config: LocalAIConfig = { ...DEFAULT_CONFIG };

export async function checkLocalAIAvailability(): Promise<LocalAIConfig> {
  const endpoints = [
    { url: 'http://localhost:11434/api/tags', type: 'ollama' },
    { url: 'http://localhost:1234/v1/models', type: 'lmstudio' },
  ];

  for (const ep of endpoints) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(ep.url, { signal: controller.signal });
      clearTimeout(timeout);
      if (res.ok) {
        config = {
          enabled: true,
          endpoint: ep.type === 'ollama' ? 'http://localhost:11434' : 'http://localhost:1234',
          model: ep.type === 'ollama' ? 'llama3' : 'local-model',
          available: true,
        };
        return config;
      }
    } catch { /* not available */ }
  }

  config = { ...DEFAULT_CONFIG, available: false };
  return config;
}

export function getLocalAIConfig(): LocalAIConfig {
  return config;
}

export async function getAdvisorResponse(
  question: string,
  analysis: RepositoryAnalysis
): Promise<{ response: string; source: 'local-ai' | 'rule-engine' }> {
  if (config.enabled && config.available) {
    try {
      const response = await queryLocalAI(question, analysis);
      if (response) return { response, source: 'local-ai' };
    } catch { /* fallback to rules */ }
  }

  return {
    response: generateAdvisorResponse(question, analysis),
    source: 'rule-engine',
  };
}

async function queryLocalAI(
  question: string,
  analysis: RepositoryAnalysis
): Promise<string | null> {
  const context = `
Project: ${analysis.name}
Files: ${analysis.metrics.totalFiles}
LOC: ${analysis.metrics.totalLoc}
Health: ${analysis.metrics.codeHealthScore}/100
Complexity: ${analysis.metrics.avgComplexity}
Test Coverage: ${analysis.metrics.testCoverage}%
Technical Debt: ${analysis.metrics.technicalDebt}
Bug Count: ${analysis.metrics.bugCount}
Top Issues: ${analysis.insights.slice(0, 5).map((i) => i.title).join(', ')}
`;

  const prompt = `You are CodeVerse AI Advisor, a code analysis assistant. Answer based on this repository data:\n${context}\n\nUser question: ${question}\n\nProvide a concise, helpful answer with specific metrics.`;

  if (config.endpoint.includes('11434')) {
    const res = await fetch(`${config.endpoint}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: config.model, prompt, stream: false }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.response ?? null;
  }

  const res = await fetch(`${config.endpoint}/v1/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.model,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 500,
    }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? null;
}
