import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
const titles=JSON.parse(readFileSync('src/tracks.json','utf8'))
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']})
const page=await browser.newPage({viewport:{width:1440,height:900}})
await page.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{
  const dialog=document.querySelector('#guide')
  if(!dialog)return
  const dismiss=()=>dialog.querySelector('[data-tour=skip]')?.click()
  if(dialog.open)dismiss()
  else new MutationObserver(()=>{if(dialog.open)dismiss()}).observe(dialog,{attributes:true,attributeFilter:['open']})
 })})
const errors=[]
page.on('pageerror',e=>errors.push(String(e)))
page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('External URL')})
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
await page.addInitScript(()=>{
 window.starts=[]
 const start=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){
  const key=document.querySelector('#player').dataset.song
  window.starts.push([key,this.loop,this.buffer.duration,args[1],this.buffer.sampleRate])
  window.last=this
  return start.apply(this,args)
 }
})
const $=s=>page.locator(s),state=()=>$('#player').getAttribute('data-state')
const wait=ms=>page.waitForTimeout(ms)
const song=async k=>await page.waitForSelector('#player[data-song="'+k+'"][data-state="playing"]',{timeout:6000})
const snap=n=>page.screenshot({path:'checks/'+n+'.png'})
const choice=async k=>{await $('[data-act=playlist]').click();await $('#popup [data-act="song:'+k+'"]').click();await song(k)}
const theme=async k=>{await $('#themes [data-act="gallery"]').click();await $('#modal [data-act="theme:'+k+'"]').click()}
page.setDefaultTimeout(6000)
try{
 await page.goto(pathToFileURL('dist/PeroStudio.html').href)
 await $('.tiptap').waitFor()
 const text=await $('.tiptap').innerText()
 assert.equal(await state(),'paused')
 assert.equal(await page.evaluate(()=>window.starts.length),0)
 await $('#listen').click()
 await song('maze')
 await wait(600)
 await $('#listen').click()
 assert.equal(await state(),'paused')
 await wait(610)
 assert.equal(await page.evaluate(()=>window.last.context.state),'suspended')
 await $('#listen').click();await song('maze')
 assert.ok((await page.evaluate(()=>window.starts.at(-1)[3]))>.25)
 await $('#volume').fill('23')
 await $('#mute').click();assert.equal(await $('#volume').inputValue(),'0')
 await $('#mute').click();assert.equal(await $('#volume').inputValue(),'23')
 for(const [k,v] of Object.entries(titles)){
  await theme(k);await song(k)
  assert.equal(await $('#track').innerText(),v)
  const [key,loop,sec,,sr]=await page.evaluate(()=>window.starts.at(-1))
  assert.equal(key,k);assert.ok(loop);assert.ok(sec>40&&sec<73);assert.equal(sr,48000)
  assert.equal(await $('.tiptap').innerText(),text)
  if(k==='palace')await snap('listening')
  if(k==='west'){await $('#listen').click();await wait(600);assert.equal(await state(),'paused');await $('#listen').click();await song(k)}
 }
 assert.equal(new Set(await page.evaluate(()=>window.starts.map(r=>r[0]))).size,23)
 await $('[data-act=playlist]').click()
 assert.equal(await $('#popup button').count(),23)
 await snap('playlist')
 await page.keyboard.press('Escape')
 await choice('hawaii')
 await page.keyboard.press('F9')
 assert.ok(await $('#listen').isVisible())
 await snap('music-focus')
 await $('#listen').click()
 await page.keyboard.press('Escape')
 await theme('maze')
 assert.equal(await state(),'paused')
 await theme('meadow')
 assert.equal(await $('#track').innerText(),titles.hawaii)
 await page.evaluate(()=>window.peroSave())
 await page.reload()
 await $('.tiptap').waitFor()
 assert.equal(await state(),'paused')
 assert.equal(await $('#track').innerText(),titles.hawaii)
 assert.equal(await $('#volume').inputValue(),'23')
 await choice('meadow')
 await page.evaluate(()=>{for(const k of ['breeze','diwan','west','palace','quest']){
  document.querySelector('[data-act=playlist]').click()
  document.querySelector('[data-act="song:'+k+'"]').click()
 }})
 await song('quest');await wait(500)
 assert.equal(await page.evaluate(()=>window.starts.at(-1)[0]),'quest')
 await $('#listen').click()
 await $('#themes [data-act=gallery]').click()
 const file=page.waitForEvent('filechooser')
 await $('[data-act=wall]').click();await (await file).setFiles('assets/themes/yoga.webp')
 await $('#app[data-theme=personal]').waitFor()
 await choice('diwan')
 for (const width of [2560,1920,1440,1240,1190,1060,1024,840,760,680,640,520,430,390,360]){
  await page.setViewportSize({width,height:width>1800?1080:800})
  const {overflow,hit}=await page.evaluate(()=>{
   const f=document.querySelector('footer')
   const buttons=[...f.querySelectorAll('button,input')].filter(n=>n.offsetWidth)
   const hit=buttons.filter(n=>{const r=n.getBoundingClientRect();return !n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).map(n=>n.id||n.dataset.act)
   return {overflow:f.scrollWidth-f.clientWidth,hit}
  })
  if(overflow||hit.length)console.error('Fit',width,overflow,hit)
  assert.equal(overflow,0,'footer at '+width)
  assert.equal(hit.length,0,'hit test at '+width)
 }
 console.log('23 compositions, playback, personal image, persistence, layouts, focus and race conditions passed.')
}finally{
 console.log('Errors:',errors)
 await browser.close()
 assert.deepEqual(errors,[])
}
