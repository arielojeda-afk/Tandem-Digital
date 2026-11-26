// Utilidades de prueba: carga la app con fuentes locales, jsPDF local y un falso «downloads».
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
const FS = 'node_modules/@fontsource/';
const fontCss = `
@font-face{font-family:'Inter';font-weight:400;src:url(https://fonts.gstatic.com/l/inter-400.woff2) format('woff2')}
@font-face{font-family:'Inter';font-weight:500;src:url(https://fonts.gstatic.com/l/inter-500.woff2) format('woff2')}
@font-face{font-family:'Inter';font-weight:600;src:url(https://fonts.gstatic.com/l/inter-600.woff2) format('woff2')}
@font-face{font-family:'Inter';font-weight:700;src:url(https://fonts.gstatic.com/l/inter-700.woff2) format('woff2')}
@font-face{font-family:'Space Grotesk';font-weight:500;src:url(https://fonts.gstatic.com/l/sg-500.woff2) format('woff2')}
@font-face{font-family:'Space Grotesk';font-weight:600;src:url(https://fonts.gstatic.com/l/sg-600.woff2) format('woff2')}
@font-face{font-family:'Space Grotesk';font-weight:700;src:url(https://fonts.gstatic.com/l/sg-700.woff2) format('woff2')}`;
const fontFile = (name) => {
  const m = name.match(/(inter|sg)-(\d+)/); if (!m) return null;
  return m[1] === 'inter' ? `${FS}inter/files/inter-latin-${m[2]}-normal.woff2` : `${FS}space-grotesk/files/space-grotesk-latin-${m[2]}-normal.woff2`;
};
export async function launch() { return chromium.launch(); }
export async function open(browser, { width = 390, height = 844, dpr = 2, storage = null, touch = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch, acceptDownloads: true });
  await ctx.route('https://fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: fontCss }));
  await ctx.route('https://fonts.gstatic.com/**', r => { const f = fontFile(r.request().url()); return f ? r.fulfill({ contentType: 'font/woff2', body: readFileSync(f) }) : r.abort(); });
  await ctx.route('https://cdnjs.cloudflare.com/**', r => r.fulfill({ contentType: 'application/javascript', body: readFileSync('node_modules/jspdf/dist/jspdf.umd.min.js') }));
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  if (storage) await page.addInitScript(s => { try { localStorage.setItem('tandem-v7', s); } catch {} }, storage);
  await page.goto('file://' + process.cwd() + '/dist/index.html');
  await page.waitForTimeout(500);
  return { ctx, page, errors };
}
export const shot = (page, name, full = true) => page.screenshot({ path: `shots/${name}.png`, fullPage: full });
