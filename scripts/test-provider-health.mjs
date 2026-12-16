// Exercise the actual script with fake services only, without importing network clients or credentials.
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import {createHash} from 'node:crypto'
import {canonicalProvider} from '../src/lib/providers.ts'
import assert from 'node:assert/strict'
import path from 'node:path'
const raw=readFileSync(new URL('./detect-changes.ts',import.meta.url),'utf8')
const body=stripTypeScriptTypes(raw.replace(/^import .*$/gm,'').split('main().catch')[0])
const run=new (async()=>{}).constructor('createClient','createHash','readFileSync','writeFileSync','existsSync','path','canonicalProvider','process','fetch','console','setTimeout','clearTimeout',body+';await main()')
const nice='https://www.nice.org.uk/guidance/example'
const other='https://test.invalid/page'
async function attempt({dry=false,failIssue=false,failSave=false,failFetch=false,blocked='blocked.invalid',empty=false,broken=false,all=false}={}){
 let log='',calls=[],writes=[],issues=0
 const proc={cwd:()=>'/fixture',env:{SUPABASE_URL:'fake',SUPABASE_SERVICE_ROLE_KEY:'fake',GITHUB_REPOSITORY:'test/test',DRY_RUN:String(dry)}}
 const row=(id,source,urls)=>({id,source,versions:urls.map(url=>({url})),content_hashes:{[nice]:'old'}})
 const rows=all?(await import('../src/data/guidelines-data.ts')).GUIDELINES_DATA:empty?[]:[row('b','BOA',[other,other]),row('a','NICE',[nice,'https://blocked.invalid/'])]
 const db=()=>({from:()=>({
   select:()=>({abortSignal:async()=>({data:rows,status:200})}),
   update:patch=>({eq:(_,id)=>({select:()=>({single:async()=>{writes.push([id,patch]);return failSave?{error:true}:{data:{id}}}})})})
 })})
 const fetch=async url=>{
  if(url.startsWith('https://api.github.com/')){
   if(url.endsWith('/issues')){issues++;if(failIssue)throw Error('Alert unavailable')}
   return Response.json({})
  }
  calls.push(url)
  if(failFetch&&url===nice)throw Error('Source unavailable')
  return new Response('<p>Test</p>')
 }
 const output={log:s=>{if(s.startsWith('PROVIDER_HEALTH '))log=s.slice(16)},error:()=>{},warn:()=>{}}
 await run(db,createHash,()=>broken?'bad':JSON.stringify({domains:[{domain:blocked}]}),()=>{if(dry)throw Error('unexpected write')},()=>false,path,canonicalProvider,proc,fetch,output,setTimeout,clearTimeout)
 return {calls,writes,issues,code:proc.exitCode,health:JSON.parse(log).providers}
}
const ok=await attempt()
assert.deepEqual(ok.calls,[nice,other])
assert.equal(ok.issues,1)
assert.ok(!('last_change_check' in ok.writes[0][1]))
assert.ok(ok.writes[1][1].last_change_check)
const alert=await attempt({failIssue:true})
assert.equal(alert.code,1)
assert.equal(alert.health[0].fetchErrors,0)
assert.equal(alert.health[0].issueErrors,1)
assert.equal(alert.writes.length,1)
assert.equal((await attempt({failSave:true})).health[0].saveErrors,1)
assert.equal((await attempt({failFetch:true})).health[0].fetchErrors,1)
await assert.rejects(attempt({empty:true}))
await assert.rejects(attempt({broken:true}))
const dry=await attempt({dry:true})
assert.equal(dry.issues+dry.writes.length,0)
const full=await attempt({all:true,dry:true})
assert.equal(full.health.length,26)
assert.equal(full.health.reduce((a,x)=>a+x.rows,0),231)
console.log('26 provider groups and 231 fixture rows. All simulated. No network access.')
