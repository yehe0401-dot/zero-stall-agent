import type { CityDataset } from './types';

export async function fetchGitHubRepo(ownerRepo: string): Promise<CityDataset> {
  const cleaned = ownerRepo.trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\/+$/, '');
  const parts = cleaned.split('/');
  if (parts.length < 2) {
    throw new Error('Use format "owner/repo", e.g. yehe0401-dot/gemini-sidecar-mcp');
  }
  const slug = `${parts[0]}/${parts[1]}`;

  const res = await fetch(`https://api.github.com/repos/${slug}/git/trees/HEAD?recursive=1`, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!res.ok) {
    throw new Error(`GitHub API returned ${res.status} for ${slug}`);
  }
  const data = await res.json();
  const tree = Array.isArray(data.tree) ? data.tree : [];

  const files = tree
    .filter((n: { type: string; path: string }) => n.type === 'blob' && !n.path.includes('node_modules/'))
    .map((n: { path: string; size?: number }) => ({
      path: n.path,
      size: Math.max(120, Number(n.size || 800)),
    }))
    .sort((a: { size: number }, b: { size: number }) => b.size - a.size)
    .slice(0, 320);

  if (files.length === 0) {
    throw new Error(`No files found in ${slug}`);
  }

  return {
    repoName: slug,
    generatedAt: new Date().toISOString(),
    totalFiles: files.length,
    totalBytes: files.reduce((acc: number, f: { size: number }) => acc + f.size, 0),
    files,
  };
}
