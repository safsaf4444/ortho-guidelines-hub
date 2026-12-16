// Run from the repo root on Node 24. Only local catalogue metadata is read.
import { readFileSync, writeFileSync } from 'node:fs'
import { GUIDELINES_DATA as rows } from '../src/data/guidelines-data.ts'
import { canonicalProvider } from '../src/lib/providers.ts'
import { readerEntry } from '../src/lib/reader-entry.ts'
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const alerts = new Map()
const day = process.argv[3]
if (process.argv[2]) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw Error('Expected issue date YYYY-MM-DD')
  for (const [id, number] of JSON.parse(readFileSync(process.argv[2],'utf8'))) {
    if (!Number.isSafeInteger(number) || number < 1 || !rows.some(r=>r.id===id)) throw Error('Unmatched alert '+number)
    if (!alerts.has(id)) alerts.set(id,[])
    alerts.get(id).push(number)
  }
}
const groups = new Map()
const ids = new Set()
for (const row of rows) {
  if (!row.id || ids.has(row.id)) throw Error('Missing or duplicate ID: '+row.id)
  ids.add(row.id)
  const provider = canonicalProvider(row.source)
  if (!provider) throw Error('Unmapped provider: '+row.id)
  if (!groups.has(provider)) groups.set(provider, [])
  const v = row.versions[0]
  const flags = []
  if (!/^https?:\/\//i.test(v?.url||'')) flags.push('Check URL')
  if (readerEntry(row)!==row) flags.push('Replaced by NG259')
  if (row.guidanceStatus!=='current') flags.push(row.guidanceStatus)
  if (/fallback|index page/i.test(v?.label||'')) flags.push('Index only')
  groups.get(provider).push({row,flags})
}
const flagged = [...groups.values()].flat().filter(x=>x.flags.length)
const date = new Date().toISOString().slice(0,10)
const table = [...groups].sort(([a],[b])=>a===b?0:a==='NICE'?-1:b==='NICE'?1:a.localeCompare(b)).map(([name,list])=>{
 const hits=list.reduce((n,x)=>n+(alerts.get(x.row.id)?.length||0),0)
 const issues=list.filter(x=>x.flags.length)
 const details=list.sort((a,b)=>b.flags.length-a.flags.length).map(({row,flags})=>{
   const links=(alerts.get(row.id)||[]).map(n=>'<a href="https://github.com/safsaf4444/ortho-guidelines-hub/issues/'+n+'">#'+n+'</a>').join(' ')
   const url=row.versions[0]?.url
   return '<li><strong>'+esc(row.topic)+'</strong> '+(flags.length?'<b>'+esc(flags.join(' · '))+'</b>':'')+'<br>'+esc(row.id)+' · Recorded link check '+esc(row.linkLastVerified||'unknown')+( /^https:\/\//i.test(url||'')?' · <a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Catalogue link</a>':'')+(links?'<br>Change alerts '+links:'')+'</li>'
 }).join('')
 return '<details data-flag="'+issues.length+'"><summary>'+esc(name)+' <span>'+list.length+' records · '+issues.length+' flagged · '+hits+' alerts</span></summary><ol>'+details+'</ol></details>'
}).join('')
writeFileSync('Hub-Automation.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hub automation review</title>
<style>*{box-sizing:border-box}body{background:#f2f6f7;color:#142f42;font:16px/1.55 system-ui;margin:auto;max-width:960px;padding:4vw 18px}header{border-top:5px solid #087971}h1{font-size:clamp(27px,5vw,42px);line-height:1.1}a{color:#006058}b{color:#953505}header p:first-child,span{font-weight:650;color:#285970}section{background:#153347;color:white;padding:18px;border-radius:9px}section a{color:#a5f4e0}article{display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;margin:18px 0}article div,details{background:white;padding:14px;border-radius:7px}em{display:block;font:700 29px system-ui;color:#00665c}input{padding:10px;font:inherit;max-width:100%}summary{cursor:pointer;font-weight:bold}details{margin:7px 0}span{display:block;font-size:14px}li{margin:10px 0;overflow-wrap:anywhere}label{display:inline-block;margin:7px 0}ol{padding-left:22px}@media(max-width:540px){span{display:block;float:none}}</style>
<header><p>ORTHOPAEDIC GUIDELINES HUB &nbsp; / &nbsp; ${date}</p><h1>Provider checks</h1><p>Read-only catalogue snapshot. This report checks stored metadata. It has no live publisher feed, database connection or publication controls.</p></header>
<section><strong>Staff release on hold</strong><br>Confirm clinical review, care group approval, site ownership and Trust access before circulation. ${rows.some(x=>readerEntry(x)!==x)?'NICE replaced CG146 with <a href="https://www.nice.org.uk/guidance/ng259">NG259</a>. Correct the source record and regenerate the snapshot.':''}</section>
<article><div><em>${groups.size}</em>Provider groups</div><div><em>${rows.length}</em>Catalogue rows</div><div><em>${groups.get('NICE')?.length||0}</em>NICE rows</div><div><em>${flagged.length}</em>Rows flagged</div></article>
<h2>Change alerts</h2><p>${day ? day+' UTC · '+[...alerts.values()].flat().length+' GitHub issues across '+alerts.size+' catalogue records. Expand a group to inspect individual alerts. Content changes require review. Zero alerts can also mean no check ran.' : 'No issue feed supplied. Alert counts are unavailable.'}</p><h2>New guidance discovery</h2><p>Last documented in <a href="https://linear.app/safsaf4/issue/SAF-35">SAF-35</a> on 26 November 2026. Of 26 groups, 9 had evidence for discovery through proposal, 12 for updates and 13 for removals. The project recorded 0 authorised live groups. Individual run status is unknown for all groups here.</p>
<p>Review candidates missing as primary NICE references in the 16 December audit include <a href="https://www.nice.org.uk/guidance/ng41">NG41 spinal injury</a> and <a href="https://www.nice.org.uk/guidance/ng249">NG249 falls</a>. Check local scope and overlapping pathways first.</p>
<h2>Catalogue review</h2><p>Flags cover unrecognised primary URL formats, index links, non-current statuses and the known CG146 replacement. No flag does not establish currency or clinical approval.</p>
<label>Find a provider or record<br><input type="search" id="q" placeholder="e.g. NICE, hip fracture"></label> <label><input type="checkbox" id="flag"> Groups with flags only</label>
<p aria-live="polite" id="count"></p>${table}
<script>const q=document.querySelector('#q'),flag=document.querySelector('#flag');function show(){let n=0;for(const d of document.querySelectorAll('details')){const term=q.value.trim().toLowerCase();const all=d.querySelector('summary').textContent.toLowerCase().includes(term);let any=false;for(const li of d.querySelectorAll('li')){li.hidden=!all&&!li.textContent.toLowerCase().includes(term);if(!li.hidden)any=true}d.hidden=(!any||flag.checked&&Number(d.dataset.flag)===0);if(!d.hidden)n++;d.open=!!term&&!d.hidden}document.querySelector('#count').textContent=n+' matching groups'}document.addEventListener('input',show);show()</script></html>`)
console.log(groups.size,rows.length,flagged.map(x=>x.row.id))
