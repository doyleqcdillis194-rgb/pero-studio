import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {strict as assert} from 'node:assert'
import sharp from 'sharp'
import fs from 'node:fs'
const assets=fs.readdirSync('assets/themes')
assert.equal(assets.length,23)
for(const file of assets){
 const m=await sharp('assets/themes/'+file).metadata()
 assert.equal(m.width,2560)
 assert.equal(m.height,1440)
}
const b=await chromium.launch({channel:'chrome',headless:true})
const p=await b.newPage({viewport:{width:1440,height:900}})
const errors=[]
p.setDefaultTimeout(7500)
p.on('pageerror',err=>errors.push(err.message))
p.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Unexpected request')})
const el=s=>p.locator(s),click=s=>el(s).click()
const shot=async n=>{await p.waitForTimeout(360);await p.screenshot({path:'checks/'+n+'.png'})}
const step=a=>click('[data-tour='+a+']')
try{
 await p.goto(pathToFileURL('dist/PeroStudio.html').href)
 await el('#guide[open]').waitFor();await shot('guide')
 const first=await el('#prompt').innerText()
 await step('prompt');assert.notEqual(first,await el('#prompt').innerText())
 await step('next');await step('next')
 await el('#demoBlur').fill('13')
 assert.equal(await el('#blur').inputValue(),'13')
 assert.equal(await el('.guideScene').evaluate(n=>getComputedStyle(n).filter),'blur(13px)')
 await shot('try-blur')
 await step('back');await step('next');await step('next')
 await step('new')
 await el('#namefield').fill('The last afternoon')
 await click('[data-act=submit]')
 await p.waitForFunction(()=>document.querySelector('#bookname').textContent==='The last afternoon')
 await el('.tiptap').click();await p.keyboard.insertText('We returned for the keys.')
 await el('#blur').fill('9')
 await p.evaluate(()=>window.peroSave())
 await p.waitForTimeout(400)
 await p.reload();await el('.tiptap').waitFor()
 assert.equal(await el('#guide').isVisible(),false)
 assert.equal(await el('#blur').inputValue(),'9')
 assert.equal(await el('#scenery').evaluate(n=>getComputedStyle(n).filter),'blur(9px)')
 for(const sel of ['#shimmer','.tiptap','article'])assert.equal(await el(sel).evaluate(n=>getComputedStyle(n).filter),'none')
 assert.equal(await el('.tiptap').innerText(),'We returned for the keys.')
 await p.keyboard.press('F1')
 await el('#guide[open]').waitFor()
 await p.setViewportSize({width:390,height:844});await shot('guide-mobile');await step('skip')
 await p.setViewportSize({width:2560,height:1440})
 await click('#themes [data-act=gallery]');await click('#modal [data-act="theme:palace"]')
 await el('#blur').fill('0');await shot('sharp')
 await el('#blur').fill('12');await shot('blurred')
 assert.ok(await p.evaluate(()=>indexedDB.databases().then(v=>v.every(i=>i.name==='pero-studio-books'))))
 assert.deepEqual(errors,[])
 console.log('PASS: 23 QHD backgrounds, tour, writing prompt, blur controls, focus, autosave, independent profile')
}finally{await b.close()}
