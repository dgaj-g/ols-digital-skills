#!/usr/bin/env node
/* V108 L5 control server. Serves the worktree like dev-static.js, but the three
   files V108 changed for J1 Lesson 5 (engines.js, app.js and the packed j1-05
   lesson) come from a git ref instead (default HEAD). A gate pointed at this
   server sees the OLD lesson, so every V108 check must FAIL here.
   Usage: node ks3-dt/tools/record-tutorial/l5-v108-headserve.js <port> [ref] */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PORT = Number(process.argv[2] || 8162);
const REF = process.argv[3] || 'HEAD';
const ROOT = path.resolve(__dirname, '../../..');
const OVERRIDE = ['ks3-dt/platform/engines.js', 'ks3-dt/platform/app.js', 'ks3-dt/content/j1/lessons/j1-05.json'];
const OLD = {};
OVERRIDE.forEach(p => { OLD['/' + p] = execFileSync('git', ['-C', ROOT, 'show', REF + ':' + p], { maxBuffer: 64 << 20 }); });

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8'
};

http.createServer((req, res) => {
  let urlPath;
  try { urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname); }
  catch (e) { res.writeHead(400); res.end('bad url'); return; }
  const type = MIME[path.extname(urlPath).toLowerCase()] || 'application/octet-stream';
  if (OLD[urlPath]) {
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'Content-Length': OLD[urlPath].length });
    res.end(req.method === 'HEAD' ? undefined : OLD[urlPath]);
    return;
  }
  let filePath = path.normalize(path.join(ROOT, urlPath));
  if (!filePath.startsWith(ROOT)) { res.writeHead(403); res.end('forbidden'); return; }
  try { if (fs.statSync(filePath).isDirectory()) filePath = path.join(filePath, 'index.html'); fs.statSync(filePath); }
  catch (e) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  if (req.method === 'HEAD') { res.end(); return; }
  fs.createReadStream(filePath).pipe(res);
}).listen(PORT, () => console.log('l5-v108-headserve: ' + REF + ' lesson 5 files on http://localhost:' + PORT));
