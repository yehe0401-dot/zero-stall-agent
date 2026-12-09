import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW_PATH || 'playwright');

const distDir = path.resolve('dist');
const outDir = path.resolve(process.env.OUT_DIR || 'screenshots');
fs.mkdirSync(outDir, { recursive: true });
const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json' };

const server = http.createServer((req, res) => {
  const urlPath = req.url === '/' ? '/index.html' : req.url.split('?')[0];
  const filePath = path.join(distDir, urlPath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    res.writeHead(200, { 'Content-Type': mime[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404); res.end('Not found');
  }
});

await new Promise((r) => server.listen(4199, '127.0.0.1', r));
const browser = await chromium.launch({ headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto('http://127.0.0.1:4199/', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);

const stats = await page.evaluate(() => window.__CODECITY__.getStats());
await page.screenshot({ path: path.join(outDir, 'codecity-overview.png') });

await page.evaluate(() => window.__CODECITY__.setCamera('downtown'));
await page.waitForTimeout(450);
await page.screenshot({ path: path.join(outDir, 'codecity-downtown.png') });

await page.evaluate(() => { window.__CODECITY__.setCamera('overview'); window.__CODECITY__.setFilter('TypeScript'); });
await page.waitForTimeout(450);
await page.screenshot({ path: path.join(outDir, 'codecity-filtered.png') });

await browser.close();
server.close();

console.log(JSON.stringify({ errors, stats }, null, 2));
if (errors.length > 0 || stats.buildings < 50) process.exit(1);
