const data=(/*CATALOGUE*/).map(prepare)
const el=id=>document.getElementById(id)
const q=el('q'),section=el('section'),provider=el('provider'),scope=el('scope')
for(const [node,k] of [[section,'s'],[provider,'p']]){
 for(const value of [...new Set(data.map(x=>x[k]))].sort())node.add(new Option(value,value))
}
function add(parent,tag,txt,cls){
 const node=document.createElement(tag)
 node.textContent=txt
 if(cls)node.className=cls
 parent.append(node)
 return node
}
let page=0
const size=12
function render(){
 const rows=selectRows(data,q.value,section.value,provider.value,scope.value)
 const total=rows.length
 const pages=Math.ceil(total/size)
 el('summary').textContent=total+' of '+data.length+' records'
 el('empty').hidden=!!total
 el('page').textContent='Page '+(page+1)+' of '+pages
 el('page').parentElement.hidden=pages<=1
 el('prev').disabled=!page
 el('next').disabled=page+1>=pages
 const list=el('results')
 list.replaceChildren()
 for(const x of rows.slice(page*size,page*size+size)){
  const li=add(list,'li','')
  const body=add(li,'div','')
  add(body,'span',x.code?'NICE '+x.code:x.p,'tag')
  add(body,'span',x.s,'meta')
  add(body,'h3',x.title)
  if(x.org!==x.p)add(body,'div',x.org,'meta')
  if(x.patient)add(body,'div','Patient information only. This is not a clinical pathway.','notice')
  if(x.old)add(body,'div','NICE replaced CG146 with NG259.','notice')
  if(x.hold){add(body,'div',x.hold,'notice');add(li,'span','On hold','tag hold');continue}
  const dest=add(li,'div','','dest')
  const a=add(dest,'a','Open source ↗')
  a.href=x.url;a.target='_blank';a.rel='noopener noreferrer'
  a.setAttribute('aria-label','Open source for '+x.title+' at '+x.domain+' in a new tab')
  add(dest,'span',x.domain)
 }
}
function change(){page=0;render()}
function reset(value=''){q.value=value;section.value='';provider.value='';scope.value='all';change();q.focus()}
q.oninput=change
for(const node of [section,provider,scope])node.onchange=change
for(const id of ['clear','reset'])el(id).onclick=()=>reset()
for(const button of document.querySelectorAll('.examples button'))button.onclick=()=>reset(button.textContent)
for(const [id,dir] of [['next',1],['prev',-1]])el(id).onclick=()=>{page+=dir;render();el('summary').focus();el('summary').scrollIntoView()}
el('help').onclick=()=>{el('about').open=true}
render()
