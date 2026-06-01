import type { CodeFile } from '../types';

export function fileIconLabel(file: CodeFile): string {
  const ext = file.extension.toLowerCase();
  if (ext === '.tsx' || ext === '.jsx') return '⚛';
  if (ext === '.ts' || ext === '.mts') return 'TS';
  if (ext === '.js' || ext === '.mjs') return 'JS';
  if (ext === '.py') return 'Py';
  if (ext === '.go') return 'Go';
  if (ext === '.rs') return 'Rs';
  if (ext === '.java') return 'Jv';
  if (ext === '.css' || ext === '.scss') return '#';
  if (ext === '.json') return '{}';
  if (ext === '.md') return 'Md';
  if (ext === '.sql') return 'DB';
  if (ext === '.yaml' || ext === '.yml') return 'Y';
  if (ext === '.html') return '<>';
  return '·';
}

export function fileIconColor(file: CodeFile): string {
  const ext = file.extension.toLowerCase();
  if (ext === '.tsx' || ext === '.jsx') return '#38bdf8';
  if (ext === '.ts') return '#3b82f6';
  if (ext === '.js') return '#eab308';
  if (ext === '.py') return '#22c55e';
  if (ext === '.json') return '#a78bfa';
  if (ext === '.css' || ext === '.scss') return '#f472b6';
  if (ext === '.md') return '#94a3b8';
  return '#64748b';
}
