import type { CityBuilding, CityDataset, CityDistrict, CityLayout } from './types';

const LANG_MAP: Record<string, { name: string; color: string }> = {
  ts: { name: 'TypeScript', color: '#38BDF8' },
  tsx: { name: 'TypeScript', color: '#38BDF8' },
  js: { name: 'JavaScript', color: '#FACC15' },
  mjs: { name: 'JavaScript', color: '#FACC15' },
  jsx: { name: 'JavaScript', color: '#FACC15' },
  py: { name: 'Python', color: '#4ADE80' },
  pyw: { name: 'Python', color: '#4ADE80' },
  ps1: { name: 'PowerShell', color: '#818CF8' },
  bat: { name: 'Batch/Shell', color: '#A78BFA' },
  cmd: { name: 'Batch/Shell', color: '#A78BFA' },
  sh: { name: 'Batch/Shell', color: '#A78BFA' },
  md: { name: 'Markdown', color: '#F472B6' },
  json: { name: 'JSON/Config', color: '#FB923C' },
  css: { name: 'CSS/Style', color: '#2DD4BF' },
  html: { name: 'HTML', color: '#F87171' },
  rs: { name: 'Rust', color: '#EA580C' },
  go: { name: 'Go', color: '#22D3EE' },
  cpp: { name: 'C/C++', color: '#60A5FA' },
  c: { name: 'C/C++', color: '#60A5FA' },
  glsl: { name: 'Shader', color: '#C084FC' },
};

const DISTRICT_PALETTE = [
  '#0EA5E9', '#10B981', '#8B5CF6', '#F59E0B',
  '#EC4899', '#06B6D4', '#6366F1', '#14B8A6'
];

export function detectLanguage(path: string): { ext: string; language: string; color: string } {
  const base = path.split('/').pop() || path;
  const dot = base.lastIndexOf('.');
  const ext = dot > 0 ? base.slice(dot + 1).toLowerCase() : 'other';
  const hit = LANG_MAP[ext];
  return hit
    ? { ext, language: hit.name, color: hit.color }
    : { ext, language: 'Other', color: '#94A3B8' };
}

export function buildCityLayout(dataset: CityDataset): CityLayout {
  const groups = new Map<string, typeof dataset.files>();
  for (const f of dataset.files) {
    const clean = f.path.replace(/\\/g, '/');
    const parts = clean.split('/');
    const districtName = parts.length > 1 ? parts.slice(0, -1).join('/') : '(root)';
    if (!groups.has(districtName)) groups.set(districtName, []);
    groups.get(districtName)!.push({ ...f, path: clean });
  }

  // Sort districts by total size descending so the downtown core sits near the center
  const sortedGroups = Array.from(groups.entries()).sort((a, b) => {
    const sa = a[1].reduce((acc, x) => acc + x.size, 0);
    const sb = b[1].reduce((acc, x) => acc + x.size, 0);
    return sb - sa;
  });

  const buildings: CityBuilding[] = [];
  const districts: CityDistrict[] = [];
  const languages: CityLayout['languages'] = {};

  const cellGap = 0.7;
  const districtPad = 1.6;
  const streetGap = 3.4;

  // Arrange districts on a balanced multi-row urban grid
  const cols = Math.max(1, Math.ceil(Math.sqrt(sortedGroups.length)));
  const blockSpecs = sortedGroups.map(([name, files], idx) => {
    const sortedFiles = [...files].sort((a, b) => b.size - a.size);
    const fCols = Math.max(1, Math.ceil(Math.sqrt(sortedFiles.length)));
    const fRows = Math.ceil(sortedFiles.length / fCols);
    const cellW = 2.4;
    const cellD = 2.4;
    const width = fCols * cellW + (fCols - 1) * cellGap + districtPad * 2;
    const depth = fRows * cellD + (fRows - 1) * cellGap + districtPad * 2;
    return {
      name,
      files: sortedFiles,
      fCols,
      cellW,
      cellD,
      width,
      depth,
      color: DISTRICT_PALETTE[idx % DISTRICT_PALETTE.length],
    };
  });

  // Compute grid row heights & column widths
  const rows = Math.ceil(blockSpecs.length / cols);
  const colWidths = new Array(cols).fill(0);
  const rowDepths = new Array(rows).fill(0);
  blockSpecs.forEach((b, i) => {
    const r = Math.floor(i / cols);
    const c = i % cols;
    colWidths[c] = Math.max(colWidths[c], b.width);
    rowDepths[r] = Math.max(rowDepths[r], b.depth);
  });

  const totalW = colWidths.reduce((a, b) => a + b, 0) + Math.max(0, cols - 1) * streetGap;
  const totalD = rowDepths.reduce((a, b) => a + b, 0) + Math.max(0, rows - 1) * streetGap;

  let maxHeight = 2;
  let curZ = -totalD / 2;

  for (let r = 0; r < rows; r++) {
    let curX = -totalW / 2;
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      if (idx >= blockSpecs.length) break;
      const spec = blockSpecs[idx];
      const cx = curX + colWidths[c] / 2;
      const cz = curZ + rowDepths[r] / 2;

      const totalBytes = spec.files.reduce((acc, x) => acc + x.size, 0);
      districts.push({
        name: spec.name,
        color: spec.color,
        x: cx,
        z: cz,
        width: spec.width,
        depth: spec.depth,
        fileCount: spec.files.length,
        totalBytes,
      });

      const startX = cx - spec.width / 2 + districtPad + spec.cellW / 2;
      const startZ = cz - spec.depth / 2 + districtPad + spec.cellD / 2;

      spec.files.forEach((file, fi) => {
        const fc = fi % spec.fCols;
        const fr = Math.floor(fi / spec.fCols);
        const bx = startX + fc * (spec.cellW + cellGap);
        const bz = startZ + fr * (spec.cellD + cellGap);

        const lang = detectLanguage(file.path);
        if (!languages[lang.language]) {
          languages[lang.language] = { count: 0, bytes: 0, color: lang.color };
        }
        languages[lang.language].count += 1;
        languages[lang.language].bytes += file.size;

        // Log-scaled skyscraper height so 1KB vs 100KB files both read clearly
        const h = Math.max(1.2, Math.min(26, 1.4 + Math.log10(Math.max(100, file.size)) * 4.4));
        maxHeight = Math.max(maxHeight, h);

        const footprint = Math.min(2.1, Math.max(1.15, 1.15 + Math.log10(Math.max(100, file.size)) * 0.16));

        buildings.push({
          id: file.path,
          name: file.path.split('/').pop() || file.path,
          path: file.path,
          district: spec.name,
          ext: lang.ext,
          language: lang.language,
          color: lang.color,
          size: file.size,
          x: bx,
          z: bz,
          width: footprint,
          depth: footprint,
          height: h,
        });
      });

      curX += colWidths[c] + streetGap;
    }
    curZ += rowDepths[r] + streetGap;
  }

  return {
    repoName: dataset.repoName,
    buildings,
    districts,
    languages,
    bounds: { width: Math.max(20, totalW), depth: Math.max(20, totalD), maxHeight },
  };
}
