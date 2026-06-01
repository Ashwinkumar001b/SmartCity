/**
 * Eager bundle of this repository's source files (1 path = 1 building).
 */
const modules = import.meta.glob('../**/*.{ts,tsx}', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

export function getWorkspaceFileEntries(): { path: string; content: string }[] {
  return Object.entries(modules)
    .map(([key, content]) => ({
      path: key.replace(/^\.\.\//, 'src/').replace(/\\/g, '/'),
      content: typeof content === 'string' ? content : '',
    }))
    .filter((e) => e.content.length > 0 && !e.path.endsWith('.d.ts'))
    .sort((a, b) => a.path.localeCompare(b.path));
}

export const WORKSPACE_FILE_COUNT = Object.keys(modules).length;
