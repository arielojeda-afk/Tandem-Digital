import http from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const DIST_HTML = join(process.cwd(), 'dist', 'index.html');

const server = http.createServer((req, res) => {
  if (!existsSync(DIST_HTML)) {
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Build output not found. Run npm run build.');
    return;
  }

  const html = readFileSync(DIST_HTML);
  res.writeHead(200, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(html);
});

server.listen(PORT, HOST, () => {
  console.log(`Tándem server listening on http://${HOST}:${PORT}`);
});
