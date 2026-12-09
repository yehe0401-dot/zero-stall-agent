import './style.css';
import { fetchGitHubRepo } from './github';
import { buildCityLayout } from './layout';
import { PRESET_DATASETS } from './presets';
import { CodeCityScene } from './scene';
import type { CityBuilding, CityDataset } from './types';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const app = document.querySelector<HTMLDivElement>('#app')!;
app.innerHTML = `
  <div class="viewport">
    <div id="canvas-host" class="canvas-host"></div>

    <div class="topbar">
      <div class="glass brand-card">
        <div>
          <div class="brand-title">CodeCity 3D</div>
          <div class="brand-sub" id="repo-subtitle">Interactive GitHub Codebase City</div>
        </div>
      </div>

      <div class="glass loader-bar">
        <input id="repo-input" type="text" value="yehe0401-dot/gemini-sidecar-mcp" placeholder="owner/repo (e.g. mrdoob/three.js)" />
        <button id="btn-load-gh" class="btn btn-primary">Load GitHub</button>
        <button id="btn-preset-engine" class="btn">3D Engine Demo</button>
        <button id="btn-preset-sidecar" class="btn">Sidecar MCP</button>
      </div>
    </div>

    <div class="glass sidebar-left">
      <div class="section-label">City Telemetry</div>
      <div class="stats-grid">
        <div class="stat-box"><div class="stat-val" id="stat-files">0</div><div class="stat-lbl">Buildings (Files)</div></div>
        <div class="stat-box"><div class="stat-val" id="stat-districts">0</div><div class="stat-lbl">Districts (Dirs)</div></div>
        <div class="stat-box"><div class="stat-val" id="stat-bytes">0 KB</div><div class="stat-lbl">Total Size</div></div>
        <div class="stat-box"><div class="stat-val" id="stat-langs">0</div><div class="stat-lbl">Languages</div></div>
      </div>
      <div class="section-label" style="margin-top:4px;">Filter by Language</div>
      <div class="lang-list" id="lang-list"></div>
    </div>

    <div id="status-toast" class="glass status-toast">Ready · Built with Tier-3 Pre-Flight Protocol</div>

    <div class="glass camera-bar">
      <button id="cam-overview" class="btn">Overview</button>
      <button id="cam-downtown" class="btn">Downtown</button>
      <button id="cam-top" class="btn">Top-Down</button>
      <button id="cam-orbit" class="btn">Orbit: ON</button>
    </div>

    <div class="glass inspector-card">
      <div class="section-label">Building Inspector</div>
      <div id="insp-path" class="inspector-path">Hover or click any skyscraper</div>
      <div class="inspector-meta"><span id="insp-lang">Language: —</span><span id="insp-size">Size: —</span></div>
      <div class="inspector-meta"><span id="insp-dist">District: —</span><span id="insp-height">Height: —</span></div>
    </div>
  </div>
`;

const host = document.getElementById('canvas-host')!;
const subtitleEl = document.getElementById('repo-subtitle')!;
const toastEl = document.getElementById('status-toast')!;
const langListEl = document.getElementById('lang-list')!;
const repoInput = document.getElementById('repo-input') as HTMLInputElement;

function updateInspector(b: CityBuilding | null) {
  if (!b) return;
  document.getElementById('insp-path')!.textContent = b.path;
  document.getElementById('insp-lang')!.textContent = `Language: ${b.language}`;
  document.getElementById('insp-size')!.textContent = `Size: ${formatBytes(b.size)}`;
  document.getElementById('insp-dist')!.textContent = `District: ${b.district}`;
  document.getElementById('insp-height')!.textContent = `Height: ${b.height.toFixed(1)}u`;
}

const cityScene = new CodeCityScene(host, updateInspector, updateInspector);
let selectedLang: string | null = null;

function renderDataset(ds: CityDataset) {
  const layout = buildCityLayout(ds);
  cityScene.loadLayout(layout);
  selectedLang = null;

  subtitleEl.textContent = layout.repoName;
  document.getElementById('stat-files')!.textContent = String(layout.buildings.length);
  document.getElementById('stat-districts')!.textContent = String(layout.districts.length);
  document.getElementById('stat-bytes')!.textContent = formatBytes(ds.totalBytes);
  const langEntries = Object.entries(layout.languages).sort((a, b) => b[1].bytes - a[1].bytes);
  document.getElementById('stat-langs')!.textContent = String(langEntries.length);

  langListEl.innerHTML = '';
  const allPill = document.createElement('button');
  allPill.className = 'lang-pill active';
  allPill.innerHTML = `<span class="dot" style="background:#38BDF8"></span>All (${layout.buildings.length})`;
  allPill.onclick = () => selectLang(null, allPill);
  langListEl.appendChild(allPill);

  for (const [langName, info] of langEntries) {
    const pill = document.createElement('button');
    pill.className = 'lang-pill';
    pill.innerHTML = `<span class="dot" style="background:${info.color}"></span>${langName} (${info.count})`;
    pill.onclick = () => selectLang(langName, pill);
    langListEl.appendChild(pill);
  }
}

function selectLang(lang: string | null, activeBtn: HTMLElement) {
  selectedLang = selectedLang === lang ? null : lang;
  cityScene.setLanguageFilter(selectedLang);
  langListEl.querySelectorAll('.lang-pill').forEach((el) => el.classList.remove('active'));
  if (!selectedLang) {
    langListEl.querySelector('.lang-pill')?.classList.add('active');
  } else {
    activeBtn.classList.add('active');
  }
}

function setToast(msg: string, isErr = false) {
  toastEl.textContent = msg;
  toastEl.style.color = isErr ? '#FB7185' : '#34D399';
}

document.getElementById('btn-preset-engine')!.onclick = () => {
  renderDataset(PRESET_DATASETS['demo/cyber-engine-3d']);
  setToast('Loaded 3D Engine Demo (56 files · 9 districts)');
};

document.getElementById('btn-preset-sidecar')!.onclick = () => {
  renderDataset(PRESET_DATASETS['yehe0401-dot/gemini-sidecar-mcp']);
  setToast('Loaded gemini-sidecar-mcp');
};

document.getElementById('btn-load-gh')!.onclick = async () => {
  const val = repoInput.value.trim();
  if (!val) return;
  setToast(`Fetching ${val} from GitHub API...`);
  try {
    const ds = await fetchGitHubRepo(val);
    renderDataset(ds);
    setToast(`Loaded ${ds.repoName} (${ds.totalFiles} files)`);
  } catch (err) {
    setToast(err instanceof Error ? err.message : 'GitHub fetch failed', true);
  }
};

document.getElementById('cam-overview')!.onclick = () => cityScene.setCameraPreset('overview');
document.getElementById('cam-downtown')!.onclick = () => cityScene.setCameraPreset('downtown');
document.getElementById('cam-top')!.onclick = () => cityScene.setCameraPreset('top');
document.getElementById('cam-orbit')!.onclick = (e) => {
  const on = cityScene.toggleAutoOrbit();
  (e.currentTarget as HTMLButtonElement).textContent = `Orbit: ${on ? 'ON' : 'OFF'}`;
};

// Expose telemetry handle for automated Playwright verification
(window as unknown as Record<string, unknown>).__CODECITY__ = {
  getStats: () => cityScene.getStats(),
  setCamera: (p: 'overview' | 'downtown' | 'top') => cityScene.setCameraPreset(p),
  setFilter: (lang: string | null) => cityScene.setLanguageFilter(lang),
};

// Boot with the rich 3D Engine demo city immediately
renderDataset(PRESET_DATASETS['demo/cyber-engine-3d']);
