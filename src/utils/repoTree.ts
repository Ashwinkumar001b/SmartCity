import type { CodeFile } from '../types';

export interface RepoTreeNode {
  name: string;
  path: string;
  children: RepoTreeNode[];
  file?: CodeFile;
}

export function buildRepoTree(files: CodeFile[]): RepoTreeNode {
  const root: RepoTreeNode = { name: '', path: '', children: [] };

  for (const file of [...files].sort((a, b) => a.path.localeCompare(b.path))) {
    const parts = file.path.replace(/\\/g, '/').split('/');
    const fileName = parts.pop() ?? file.name;
    let current = root;
    let acc = '';

    for (const part of parts) {
      acc = acc ? `${acc}/${part}` : part;
      let child = current.children.find((c) => c.name === part && !c.file);
      if (!child) {
        child = { name: part, path: acc, children: [] };
        current.children.push(child);
      }
      current = child;
    }

    current.children.push({
      name: fileName,
      path: file.path,
      children: [],
      file,
    });
  }

  const sortNodes = (nodes: RepoTreeNode[]) => {
    nodes.sort((a, b) => {
      const aDir = !a.file;
      const bDir = !b.file;
      if (aDir !== bDir) return aDir ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    nodes.forEach((n) => sortNodes(n.children));
  };
  sortNodes(root.children);
  return root;
}

/** Folder paths to expand so a file is visible in the tree. */
export function folderPathsToReveal(filePath: string): string[] {
  const parts = filePath.replace(/\\/g, '/').split('/');
  parts.pop();
  if (parts.length === 0) return ['root'];
  const paths: string[] = [];
  let acc = '';
  for (const p of parts) {
    acc = acc ? `${acc}/${p}` : p;
    paths.push(acc);
  }
  return paths;
}
