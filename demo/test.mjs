import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const html=readFileSync(new URL('./Hub-Demo.html',import.meta.url),'utf8')
const js=html.split('<script>')[1].split('</script>')[0]
new vm.Script(js)
const {data,selectRows}=vm.runInNewContext(js.split('const el=id=>')[0]+';({data,selectRows})')
const find=(q,s='',p='',scope='all')=>selectRows(data,q,s,p,scope)
for(const g of data){
 if(g.code){
  for(const q of [g.code,'nice '+g.code.replace(/(\d+)/,' $1')])assert.equal(find(q)[0]?.id,g.id,q)
 }
 assert.ok(find(g.title,g.s,g.p).some(x=>x.id===g.id),g.id)
 if(g.hold)assert.equal(g.url,'')
 else assert.ok(g.url.startsWith('https://'))
}
assert.equal(find('').length,231)
assert.equal(find('','','NICE').length,74)
assert.equal(find('','','','held').length,8)
assert.equal(find('','','','links').length,223)
for(const q of ['cg 146','CG146','ng-259','NICE ng259'])assert.equal(find(q)[0].url,'https://www.nice.org.uk/guidance/ng259')
for(const q of ['NOF','Hip fractures','fractured neck of femur','CG 124'])assert.ok(find(q,'Trauma','NICE').some(x=>x.code==='CG124'))
for(const q of ['zzzznothing','<script>','ng25','   !!!','CG1240'])assert.equal(find(q).length,0,q)
assert.equal(find('MSCC')[0].code,'NG234')
assert.equal(find('CES').length,3)
assert.ok(find('CES').every(x=>!x.url||x.patient))
assert.ok(find('distal radius').some(x=>x.id==='distal-radius-fracture'))
assert.ok(!html.includes('supabase')&&!html.includes('localStorage')&&!html.includes('fetch(')&&!html.includes('innerHTML'))
console.log('Passed catalogue, 74 NICE codes, aliases, negative queries, filters, holds and source routing checks')
