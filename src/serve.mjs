import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname, resolve, sep} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=resolve(fileURLToPath(new URL('../dist/',import.meta.url)))
const port=Number(process.argv[2]||process.env.PORT)||8080
const types={
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.ttf':'font/ttf',
 '.bin':'application/octet-stream','.txt':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8'
}

createServer(async (req,res)=>{
 try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
  const file=resolve(root,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname))
  if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403,{'Content-Type':'text/plain; charset=utf-8'});res.end('Forbidden');return}
  const data=await readFile(file)
  res.writeHead(200,{'Content-Type':types[extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
  res.end(data)
 }catch{
  res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});res.end('Not found')
 }
}).listen(port,()=>console.log('HumanOS running at http://localhost:'+port))
