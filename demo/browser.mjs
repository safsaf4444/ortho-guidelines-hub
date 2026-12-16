import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const axe=createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const browser=await chromium.launch()
try{
 for(const width of [320,390,1280]){
  const page=await browser.newPage({viewport:{width,height:900}})
  const failures=[]
  page.on('pageerror',e=>failures.push(e.message))
  page.on('request',r=>{if(!r.url().startsWith('file:'))failures.push(r.url())})
  await page.goto(new URL('./Hub-Demo.html',import.meta.url).href)
  const search=page.getByRole('searchbox')
  const check=async()=>{
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Overflow at '+width)
   const violations=await page.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>v.id))
   assert.deepEqual(violations,[])
  }
  await page.addScriptTag({content:readFileSync(axe,'utf8')})
  await check()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  assert.ok(await search.evaluate(x=>x===document.activeElement))
  await search.fill('CG 146')
  assert.equal(await page.locator('li a').getAttribute('href'),'https://www.nice.org.uk/guidance/ng259')
  await search.fill('CES')
  assert.equal(await page.locator('li a').count(),1)
  await check()
  await search.fill('NOF')
  await page.getByRole('combobox',{name:'Lead publisher'}).selectOption('NICE')
  assert.equal(await page.locator('li a').first().getAttribute('href'),'https://www.nice.org.uk/guidance/cg124')
  await search.fill('xyzzyx')
  assert.ok(await page.locator('#empty').isVisible())
  await page.getByText('Show all records').click()
  await page.getByRole('button',{name:'Next'}).click()
  assert.match(await page.locator('#page').textContent(),/^Page 2 /)
  await page.locator('#scope').selectOption('held')
  assert.equal(await page.locator('li a').count(),0)
  await check()
  assert.deepEqual(failures,[])
  console.log('Offline reader passed at',width)
  await page.close()
 }
}finally{await browser.close()}
