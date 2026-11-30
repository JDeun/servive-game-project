import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const allowed=new Map([
 ['/prototype/index.html','text/html; charset=utf-8'],['/prototype/style.css','text/css; charset=utf-8'],['/prototype/app.mjs','text/javascript; charset=utf-8'],['/prototype/model.mjs','text/javascript; charset=utf-8'],
 ['/src/simulation/core.mjs','text/javascript; charset=utf-8'],['/src/simulation/contracts.mjs','text/javascript; charset=utf-8'],['/src/simulation/termination.mjs','text/javascript; charset=utf-8'],
 ['/scenarios/winter-evacuation-demo.json','application/json; charset=utf-8'],['/scenarios/winter-disruption-demo.json','application/json; charset=utf-8']
]);
const port=Number(process.env.PORT??4173);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid PORT');
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/'){res.writeHead(302,{Location:'/prototype/index.html'});res.end();return}
 if(!['GET','HEAD'].includes(req.method)||!allowed.has(path)){res.writeHead(404);res.end('Not found');return}
 try{const data=await readFile(new URL('..'+path,import.meta.url));res.writeHead(200,{'Content-Type':allowed.get(path),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data)}catch{res.writeHead(500);res.end('Unable to read prototype file')}
});
server.listen(port,'127.0.0.1',()=>console.log('Prototype: http://127.0.0.1:'+port+'/'));
