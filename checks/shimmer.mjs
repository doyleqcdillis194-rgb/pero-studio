import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import sharp from 'sharp'
const b=await chromium.launch({channel:'chrome',headless:true})
const page=await b.newPage({viewport:{width:1440,height:900}})
const url=pathToFileURL('dist/PeroStudio.html').href
await page.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{
  const dialog=document.querySelector('#guide')
  if(!dialog)return
  const dismiss=()=>dialog.querySelector('[data-tour=skip]')?.click()
  if(dialog.open)dismiss()
  else new MutationObserver(()=>{if(dialog.open)dismiss()}).observe(dialog,{attributes:true,attributeFilter:['open']})
 })})
const errors=[]
await page.addInitScript(()=>{
 const proto=CanvasRenderingContext2D.prototype
 const arc=proto.arc,ellipse=proto.ellipse
 window.lightCheck={dots:0,ellipses:0}
 proto.arc=function(...a){
  if(this.canvas.id==='shimmer'&&this.fillStyle==='#ffe69f'&&a[2]<3)window.lightCheck.dots++
  return arc.apply(this,a)
 }
 proto.ellipse=function(...a){
  if(this.canvas.id==='shimmer')window.lightCheck.ellipses++
  return ellipse.apply(this,a)
 }
})
page.on('pageerror',e=>{errors.push(e);console.error(e.message)})
const el=k=>page.locator(k)
const shot=async n=>{await page.waitForTimeout(300);await page.screenshot({path:'checks/'+n+'.png'})}
const gallery=async()=>await el('#themes [data-act="gallery"]').click()
const tick=n=>page.waitForTimeout(n)
const frame=()=>page.evaluate(()=>{
 const c=document.querySelector('#shimmer')
 return c.toDataURL('image/png').slice(-4000)
})
try{
 await page.goto(url);await el('.tiptap').waitFor()
 const original=await el('.tiptap').innerText()
 await gallery()
 const all=await el('#modal .sample').evaluateAll(nodes=>nodes.map(n=>n.dataset.act))
 assert.equal(all.length,23)
 assert.deepEqual(all.slice(0,5),['theme:palace','theme:diwan','theme:west','theme:waste','theme:dusk'])
 assert.equal(await el('#modal [role=switch]').getAttribute('aria-checked'),'true')
 await shot('all')
 assert.equal(await el('#modal .modalbody').evaluate(n=>n.scrollHeight-n.clientHeight),0)
 await el('#modal [role=switch]').click()
 assert.equal(await el('#shimmer').isHidden(),true)
 assert.ok(await el('#modal').isVisible())
 await tick(200)
 await page.reload();await el('.tiptap').waitFor()
 assert.equal(await el('#shimmer').isHidden(),true)
 await el('#themes [role=switch]').click()
 assert.equal(await el('#shimmer').isVisible(),true)
 for(const a of all){
  await gallery()
  await el('#modal [data-act="'+a+'"]').click()
  await page.evaluate(()=>window.lightCheck={dots:0,ellipses:0})
  await tick(180)
  const f1=await frame();await tick(160)
  const f2=await frame()
  assert.ok(f1!==f2,a)
  const lights=await page.evaluate(()=>window.lightCheck)
  assert.ok(lights.dots>0,a+' must have small golden points')
  assert.equal(lights.ellipses,0,a+' must have no animated ellipses')
  assert.equal(await el('.tiptap').innerText(),original)
  if(all.indexOf(a)<6||a==='theme:maze'||a==='theme:quest')await shot(a.split(':')[1])
  console.log(a, 'OK')
 }
 await gallery()
 await el('#modal [data-act="theme:yoga"]').click()
 await page.evaluate(()=>window.peroSave());await page.reload();await el('.tiptap').waitFor()
 assert.equal(await el('#themes .selected').innerText(),'Seaside yoga')
 assert.equal(await el('#shimmer').isVisible(),true)
 await page.setViewportSize({width:1366,height:728})
 await shot('yoga-small');await gallery();await shot('all-small')
 for(const k of ['diwan','west','waste','palace','dusk']){
  await el('#modal [data-act="theme:'+k+'"]').click()
  await shot(k+'-small')
  await gallery()
 }
 await el('#modal [data-act="theme:yoga"]').click()
 await gallery()
 await page.keyboard.press('Escape')
 await page.keyboard.press('F9')
 await shot('yoga-focus')
 await page.keyboard.press('Escape')
 await el('#themes [role=switch]').click()
 assert.equal(await el('#shimmer').isHidden(),true)
 await tick(500)
 await page.mouse.move(0,0)
 const opts={clip:{x:20,y:495,width:210,height:155},caret:'hide'}
 await tick(700)
 const f1=await page.screenshot(opts);await tick(450)
 const f2=await page.screenshot(opts)
 const r1=await sharp(f1).raw().toBuffer(),r2=await sharp(f2).raw().toBuffer()
 if(!r1.equals(r2)){
   await sharp(f1).png().toFile('checks/disabled1.png')
   await sharp(f2).png().toFile('checks/disabled2.png')
 }
 assert.ok(r1.equals(r2),'When off, the wallpaper must stay completely still')
 assert.deepEqual(errors,[])
 const list=['waste','dusk','palace','diwan','west','snow']
 const grid=await Promise.all(list.map(async(n,i)=>({input:await sharp('checks/'+n+'.png').resize(640,400).toBuffer(),top:Math.floor(i/2)*400,left:(i%2)*640})))
 await sharp({create:{width:1280,height:1200,channels:3,background:'black'}}).composite(grid).png().toFile('checks/compare.png')
 console.log('PASS')
}finally{await b.close()}
