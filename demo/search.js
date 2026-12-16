function norm(s){
 return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/\b(ng|cg|qs|htg|ta)[ -]+(\d+)\b/g,'$1$2').replace(/[^a-z0-9]+/g,' ').trim()
}
function prepare(x){
 let extra=[]
 const terms=norm(x.title+' '+x.id.replace(/-ng\d+|-cg\d+/g,''))
 const add=(pattern,names)=>{if(pattern.test(terms))extra.push(names)}
 add(/hip fracture|fracture hip/,'nof #nof fractured neck of femur neck femur fracture fractured hip')
 add(/distal radi/,'drf distal radius wrist fracture')
 add(/cauda equina/,'ces')
 add(/spinal cord compression/,'mscc')
 add(/osteoarthri/,'oa arthritis')
 add(/carpal tunnel/,'cts')
 add(/venous thrombo|\bvte\b/,'vte venous thromboembolism')
 add(/compartment syndrome/,'acute compartment syndrome')
 add(/paediatric|children/,'child children paediatric pediatric')
 add(/(periprosthetic|peri prosthetic).*infection/,'pji')
 if(x.old)extra.push('cg146 fragility fracture risk')
 return {...x,keys:norm([x.title,x.p,x.org,x.s,x.code,x.id,...extra].join(' ')).split(' ')}
}
function selectRows(list,q,section,provider,scope){
 const words=norm(q).split(' ').filter(Boolean).map(w=>w==='fractures'?'fracture':w)
 const prefix=w=>w.length>=3&&!/^(cg|ng|ta|qs|htg)\d/.test(w)
 if(q.trim()&&!words.length)return []
 const matches=list.filter(x=>(!section||x.s===section)&&(!provider||x.p===provider)&&
  (scope==='all'||(scope==='held'?!!x.hold:!x.hold))&&
  words.every(w=>x.keys.some(k=>w===k||(prefix(w)&&k.startsWith(w)))))
 const rank=x=> (x.patient?300:x.hold?200:0)+(x.code&&words.includes(x.code.toLowerCase())?-100:0)+
  (x.old&&words.includes('cg146')?-100:0)+(words.length&&norm(x.title).startsWith(words.join(' '))?-20:0)
 return matches.sort((a,b)=>rank(a)-rank(b)||a.title.localeCompare(b.title,'en'))
}
