import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {readFileSync,writeFileSync} from 'node:fs'
const html=readFileSync(new URL('./Hub-Demo.html',import.meta.url),'utf8')
const hash=tag=>createHash('sha256').update(html.split('<'+tag+'>')[1].split('</'+tag+'>')[0]).digest('base64')
const headers={
 'Content-Type':'text/html; charset=utf-8',
 'Cache-Control':'no-store',
 'Content-Security-Policy':"default-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; script-src 'sha256-"+hash('script')+"'; style-src 'sha256-"+hash('style')+"'; connect-src 'none'; object-src 'none'; img-src data:",
 'X-Robots-Tag':'noindex, nofollow, noarchive',
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'no-referrer',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
 'X-Frame-Options':'DENY'
}
const file=gzipSync(html).toString('base64')
writeFileSync(new URL('./worker.js',import.meta.url),`const encoded='${file}';
const headers=${JSON.stringify(headers)};
export default {async fetch(request){
const path=new URL(request.url).pathname;
if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
if(path==='/robots.txt')return new Response('User-agent: *\\nDisallow: /\\n');
if(path==='/sw.js'||path==='/ortho-guidelines-hub/sw.js')return new Response("self.addEventListener('activate',e=>e.waitUntil(self.registration.unregister()))",{headers:{'Content-Type':'application/javascript','Cache-Control':'no-store'}});
if(path==='/favicon.ico')return new Response(null,{status:204});
if(!['/','/index.html','/ortho-guidelines-hub/'].includes(path))return new Response('Page not found.',{status:404});
if(request.method==='HEAD')return new Response(null,{headers});
const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')),{headers});
}};`)
