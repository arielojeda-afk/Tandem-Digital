import { build } from 'esbuild';
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';

const tests = process.argv.includes('--tests');
mkdirSync('dist', { recursive: true });

if (tests) {
  rmSync('dist-tests', { recursive: true, force: true });
  const entries = readdirSync('tests').filter(f => f.endsWith('.test.ts')).map(f => 'tests/' + f);
  await build({ entryPoints: entries, bundle: true, platform: 'node', format: 'esm', outdir: 'dist-tests', outExtension: { '.js': '.mjs' }, logLevel: 'warning' });
} else {
  execSync('npx tailwindcss -i src/styles.css -o dist/app.css --minify', { stdio: 'inherit' });
  const res = await build({
    entryPoints: ['src/main.tsx'], bundle: true, minify: true, format: 'iife', target: ['es2020', 'safari14'],
    jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, write: false, legalComments: 'none', logLevel: 'warning', charset: 'utf8'
  });
  const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const css = readFileSync('dist/app.css', 'utf8').replace(/<\/style/gi, '<\\/style');
  const html = readFileSync('template.html', 'utf8').replace('/*__CSS__*/', () => css).replace('/*__JS__*/', () => js);
  writeFileSync('dist/index.html', html);
  console.log('dist/index.html', (html.length / 1024).toFixed(1) + ' KB');
}
