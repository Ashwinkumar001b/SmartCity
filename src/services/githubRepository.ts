/**
 * Fetches a real GitHub repository tree and file contents.
 * No mocks, no workspace fallback — failures throw.
 */

const CODE_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.py', '.go', '.rs', '.java',
  '.css', '.scss', '.vue', '.svelte', '.json', '.yaml', '.yml',
  '.sql', '.md', '.html', '.cs', '.cpp', '.c', '.rb', '.php',
]);

const SKIP_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', 'coverage',
  '__pycache__', '.vscode', '.idea', 'vendor', 'target', 'out',
]);

const MAX_FILES = 600;
const FETCH_CONCURRENCY = 12;

export class RepositoryFetchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RepositoryFetchError';
  }
}

export function parseGitHubUrl(url: string): { owner: string; repo: string } {
  const match = url.trim().match(/github\.com\/([^/]+)\/([^/\s#?]+)/i);
  if (!match) {
    throw new RepositoryFetchError('Invalid GitHub URL. Use: https://github.com/owner/repo');
  }
  return { owner: match[1], repo: match[2].replace(/\.git$/i, '') };
}

function isCodeFile(path: string): boolean {
  const name = path.split('/').pop() ?? '';
  if (name.startsWith('.')) return false;
  const ext = name.includes('.') ? '.' + name.split('.').pop()!.toLowerCase() : '';
  return CODE_EXTENSIONS.has(ext);
}

function pathSkipped(path: string): boolean {
  return path.split('/').some((p) => SKIP_DIRS.has(p));
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) {
    if (res.status === 403) {
      throw new RepositoryFetchError(
        'GitHub API rate limit reached. Wait a few minutes or upload a ZIP export instead.'
      );
    }
    if (res.status === 404) {
      throw new RepositoryFetchError('Repository not found or is private.');
    }
    throw new RepositoryFetchError(`GitHub API error (${res.status}).`);
  }
  return res.json() as Promise<T>;
}

export interface GitHubFetchResult {
  name: string;
  url: string;
  defaultBranch: string;
  fileEntries: { path: string; content: string }[];
}

export async function fetchGitHubRepository(url: string): Promise<GitHubFetchResult> {
  const { owner, repo } = parseGitHubUrl(url);
  const canonicalUrl = `https://github.com/${owner}/${repo}`;

  const repoMeta = await fetchJson<{ default_branch?: string }>(
    `https://api.github.com/repos/${owner}/${repo}`
  );
  const branch = repoMeta.default_branch ?? 'main';

  const treeData = await fetchJson<{
    tree: { path: string; type: string }[];
    truncated?: boolean;
  }>(`https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`);

  if (treeData.truncated) {
    console.warn('[CodeVerse] Repository tree was truncated by GitHub; some files may be omitted.');
  }

  const blobPaths = treeData.tree
    .filter((t) => t.type === 'blob')
    .map((t) => t.path)
    .filter((p) => !pathSkipped(p) && isCodeFile(p))
    .slice(0, MAX_FILES);

  if (blobPaths.length === 0) {
    throw new RepositoryFetchError(
      'No supported source files found in this repository (check branch and file types).'
    );
  }

  const fileEntries: { path: string; content: string }[] = [];

  for (let i = 0; i < blobPaths.length; i += FETCH_CONCURRENCY) {
    const batch = blobPaths.slice(i, i + FETCH_CONCURRENCY);
    await Promise.all(
      batch.map(async (path) => {
        try {
          const rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path
            .split('/')
            .map(encodeURIComponent)
            .join('/')}`;
          const res = await fetch(rawUrl);
          if (res.ok) {
            fileEntries.push({ path, content: await res.text() });
          }
        } catch {
          /* skip unreadable file */
        }
      })
    );
  }

  if (fileEntries.length === 0) {
    throw new RepositoryFetchError(
      'Could not download file contents from GitHub. The repository may be empty or blocked.'
    );
  }

  return {
    name: `${owner}/${repo}`,
    url: canonicalUrl,
    defaultBranch: branch,
    fileEntries,
  };
}

/** Small public repo used only when the user explicitly clicks "Sample repository". */
export const SAMPLE_GITHUB_REPO_URL = 'https://github.com/octocat/Hello-World';
