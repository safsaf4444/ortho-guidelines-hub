import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {GUIDELINES_DATA as source} from '../src/data/guidelines-data.ts'
import {canonicalProvider} from '../src/lib/providers.ts'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {dirname} from 'node:path'
process.chdir(dirname(fileURLToPath(import.meta.url)))
// Fixed demonstration edition. Review the snapshot and exceptions before changing this digest.
const raw=readFileSync('../src/data/guidelines-data.ts')
assert.equal(createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex'),'ebcbd09f6a8a516ebd5c8aa8c3f6ae4bd199af39')
const holds={
 'girft-bunions':'Only a general index was recorded.',
 'girft-carpal-tunnel':'Only a general index was recorded.',
 'girft-shoulder-arthroscopy-rotator-cuff':'Only a general index was recorded.',
 'bscos-practice-guidelines-members':'Access to the document is unresolved.',
 'girft-cauda-equina-pathway':'The pathway edition and file need confirmation.',
 'bass-cauda-equina-standards':'Historical publication. Current status needs review.',
 'nhfd-exemplar-local-pathways':'Shared landing page. These examples are not local policy.',
 'nhfd-weightbearing-guidance':'Shared landing page. The specific briefing needs confirmation.'
}
const rows=source.map(g=>{
 let url=new URL(g.versions[0].url)
 assert.equal(url.protocol,'https:')
 assert.ok(!url.username&&!url.password)
 let code=g.source==='NICE'?url.pathname.split('/')[2].toUpperCase():''
 const old=code==='CG146'
 if(old){code='NG259';url=new URL('https://www.nice.org.uk/guidance/ng259')}
 const hold=holds[g.id]||''
 assert.ok(hold||g.guidanceStatus==='current')
 const topic=old?'Osteoporosis risk assessment':g.topic.replace(' (4 items - was 5, site restructured)','')
 const group=g.section==='Local Overlay'?'External pathways and audit':g.section
 return {id:g.id,patient:['bass-patient-information','bscos-patient-information','bass-condition-booklets'].includes(g.id),title:topic,org:g.source,p:canonicalProvider(g.source),s:group,code,hold,url:hold?'':url.href,domain:hold?'':url.hostname.replace(/^www\./,''),old}
})
assert.equal(rows.filter(x=>x.hold).length,8)
assert.equal(rows.filter(x=>x.old).length,1)
assert.equal(rows.length,231)
assert.equal(new Set(rows.map(x=>x.id)).size,231)
assert.equal(new Set(rows.map(x=>x.p)).size,26)
assert.equal(new Set(rows.filter(x=>!x.hold).map(x=>x.url)).size,223)
const ui=readFileSync('index.template.html','utf8')
const app=readFileSync('search.js','utf8')+'\n'+readFileSync('app.js','utf8')
const html=ui.replace('/*APP*/',()=>app).replace('/*CATALOGUE*/',()=>JSON.stringify(rows).replaceAll('<','\\u003c'))
assert.ok(!html.includes('/guidance/cg146')&&!html.includes('linkVerificationNotes'))
writeFileSync('Hub-Demo.html',html)
console.log('Built',rows.length,'records with',rows.filter(x=>x.hold).length,'holds.')
