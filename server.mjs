import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const assets = new Map([['/', ['index.html','text/html']], ['/style.css',['style.css','text/css']], ['/app.js',['app.js','text/javascript']], ['/game.js',['game.js','text/javascript']], ['/art.js',['art.js','text/javascript']]]);
const port = Number(process.env.PORT || 3000);
createServer(async (req,res) => {
  const asset = assets.get(new URL(req.url,'http://localhost').pathname);
  if (!asset) {res.writeHead(404).end(); return;}
  try {res.writeHead(200,{'Content-Type':asset[1]+'; charset=utf-8'}).end(await readFile(new URL(asset[0],import.meta.url)));}
  catch {res.writeHead(500).end();}
}).listen(port,'0.0.0.0',()=>console.log('Rift Rumble at http://localhost:'+port));
