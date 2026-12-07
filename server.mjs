// Servidor local Node.js, sin instalar dependencias.
import http from 'node:http';
import {existsSync} from 'node:fs';
import {readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
const project = path.dirname(fileURLToPath(import.meta.url));
const root = existsSync(path.join(project, 'dist', 'index.html')) ? path.join(project, 'dist') : project;
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.ico':'image/x-icon','.woff2':'font/woff2'};
const {values} = parseArgs({options: {
  port: {type:'string'}, host: {type:'string'}, strictPort: {type:'boolean'}
}});
const port = Number(values.port ?? process.env.PORT ?? 5500);
const server = http.createServer(async (req,res)=>{
  try{
    if(req.method !== 'GET' && req.method !== 'HEAD'){res.writeHead(405);res.end('Método no permitido');return;}
    const u = new URL(req.url,`http://${req.headers.host || 'localhost'}`);
    let route;
    try {route=decodeURIComponent(u.pathname);} catch {res.writeHead(400);res.end('URL inválida');return;}
    const filename=path.resolve(root, '.'+ (route==='/' ? '/index.html' : route));
    if(filename!==root && !filename.startsWith(root+path.sep)){res.writeHead(403);res.end('Prohibido');return;}
    const info = await stat(filename).catch(() => null);
    if (!info?.isFile()) {
      const page = await readFile(path.join(root, '404.html'), 'utf8');
      res.writeHead(404, {'Content-Type':'text/html; charset=utf-8'});
      res.end(req.method === 'HEAD' ? undefined : page.replace('<head>', '<head><base href="/">'));
      return;
    }
    const body=await readFile(filename);
    res.writeHead(200,{'Content-Type':mime[path.extname(filename)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
    if(req.method==='HEAD')res.end();else res.end(body);
  }catch(err){res.writeHead(500);res.end('Error de servidor');}
});
server.listen(port, values.host, () => {
  console.log(`FEILI web disponible en http://${values.host || 'localhost'}:${server.address().port}`);
});
