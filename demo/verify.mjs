import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const raw=readFileSync(new URL('./worker.js',import.meta.url),'utf8')
const {default:worker}=await import('data:text/javascript;base64,'+Buffer.from(raw).toString('base64'))
for(const [method,path,status] of [['GET','/',200],['POST','/',405],['GET','/admin',404],['HEAD','/',200],['GET','/api',404],['GET','/index.html',200],['GET','/sw.js',200]]){
 const r=await worker.fetch(new Request('https://orthoguidelines.pages.dev'+path,{method}))
 assert.equal(r.status,status)
 if(path==='/'&&method==='GET'){
  assert.equal(await r.text(),readFileSync(new URL('./Hub-Demo.html',import.meta.url),'utf8'))
  assert.ok(r.headers.get('content-security-policy').includes("connect-src 'none'"))
 }
}
console.log('Worker routes, response integrity and policy passed')
