import fs from 'node:fs';
import path from 'node:path';

const targetDir = process.argv[2] || process.cwd();
const repoName = process.argv[3] || path.basename(path.resolve(targetDir));
const outPath = path.resolve(process.cwd(), 'public', 'city-data.json');

const IGNORE_DIRS = new Set(['.git', 'node_modules', 'dist', 'build', '__pycache__', '.venv', '.next']);

const files = [];

function walk(dir, relBase = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      walk(path.join(dir, entry.name), relBase ? `${relBase}/${entry.name}` : entry.name);
    } else if (entry.isFile()) {
      const full = path.join(dir, entry.name);
      const stat = fs.statSync(full);
      const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
      files.push({ path: rel, size: stat.size });
    }
  }
}

walk(targetDir);
fs.mkdirSync(path.dirname(outPath), { recursive: true });
const payload = {
  repoName,
  generatedAt: new Date().toISOString(),
  totalFiles: files.length,
  totalBytes: files.reduce((a, b) => a + b.size, 0),
  files: files.slice(0, 450),
};
fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');
console.log(`[scan-repo] Scanned ${payload.totalFiles} files (${payload.totalBytes} bytes) -> ${outPath}`);
