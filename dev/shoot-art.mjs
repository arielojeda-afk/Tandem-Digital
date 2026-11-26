import { build } from 'esbuild';
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
const r = await build({ entryPoints: ['dev/art-preview.ts'], bundle: true, write: false, format: 'iife' });
writeFileSync('dev/art.html', `<!doctype html><html><head><style>body{background:#0b0b0b;margin:0;padding:16px;font:12px sans-serif;color:#ccc}#r{display:grid;grid-template-columns:repeat(4,240px);gap:14px}figure{margin:0}.card{width:240px;height:240px;background:#141414;border-radius:12px;overflow:hidden}.card svg{width:100%;height:100%}.av{width:64px;height:64px;border-radius:50%;overflow:hidden;background:#222;margin-top:6px;display:inline-block}.av svg{width:100%;height:100%}figcaption{display:inline-block;margin-left:8px;vertical-align:top;margin-top:24px}</style></head><body><div id="r"></div><script>${r.outputFiles[0].text}</script></body></html>`);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1040, height: 1400 }, deviceScaleFactor: 1 });
await p.goto('file://' + process.cwd() + '/dev/art.html');
await p.screenshot({ path: 'shots/art.png', fullPage: true });
await b.close(); console.log('ok');
