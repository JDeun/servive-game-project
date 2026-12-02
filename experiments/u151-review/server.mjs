// Research-only local viewer. Serves immutable prototype files and U151 artifacts, no write/upload API.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=fileURLToPath(new URL('../../',import.meta.url));
const studyFiles={
 'index.html':'text/html; charset=utf-8','review.css':'text/css; charset=utf-8','review.mjs':'text/javascript; charset=utf-8',
 'scene.json':'application/json; charset=utf-8','observation-template.json':'application/json; charset=utf-8',
 'facilitator-guide.md':'text/plain; charset=utf-8','signal.wav':'audio/wav',
 'assets/style-a.png':'image/png','assets/style-b.png':'image/png','assets/style-c.png':'image/png'
};
const allowed=new Map(Object.entries(studyFiles).map(([path,mime])=>['/review/'+path,{file:'experiments/u151-review/'+path,mime}]));
for(const [path,mime] of [
 ['prototype/index.html','text/html; charset=utf-8'],['prototype/style.css','text/css; charset=utf-8'],['prototype/app.mjs','text/javascript; charset=utf-8'],['prototype/model.mjs','text/javascript; charset=utf-8'],
 ['src/simulation/core.mjs','text/javascript; charset=utf-8'],['src/simulation/contracts.mjs','text/javascript; charset=utf-8'],['src/simulation/termination.mjs','text/javascript; charset=utf-8'],
 ['scenarios/winter-evacuation-demo.json','application/json; charset=utf-8'],['scenarios/winter-disruption-demo.json','application/json; charset=utf-8']
])allowed.set('/'+path,{file:path,mime});
const port=Number(process.env.U151_PORT??4183);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid U151_PORT');
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{'Allow':'GET, HEAD'});res.end();return;}
 if(path==='/'){res.writeHead(302,{Location:'/review/index.html'});res.end();return;}
 const item=allowed.get(path);
 if(!item){res.writeHead(404);res.end('Not found');return;}
 try{
  const bytes=await readFile(resolve(root,item.file));
  const headers={'Content-Type':item.mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
  if(path.startsWith('/review/'))headers['Content-Security-Policy']="default-src 'none'; base-uri 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src 'self'; connect-src 'self'; frame-ancestors 'none'; form-action 'none'";
  res.writeHead(200,headers);res.end(req.method==='HEAD'?undefined:bytes);
 }catch{res.writeHead(500);res.end('Unable to read research artifact');}
});
server.listen(port,'127.0.0.1',()=>console.log('U151 research viewer: http://127.0.0.1:'+port+'/'));
