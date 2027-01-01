import DOMPurify from 'dompurify'
import {esc,themes} from './ui'
export const id=()=>crypto.randomUUID()
export const chapter=(title='Untitled',html='<p></p>',type='chapter',pin=false)=>({id:id(),title,html,type,pin})
export function newBook(title,chapters=[chapter()],theme='maze'){
 return {id:id(),title,chapters,theme,active:chapters[0].id,updated:Date.now(),margins:[10,10],bin:[]}
}
export function sampleBook(){
 const b=newBook('Letters from the Coast',[
  chapter('Prologue','<p>The envelope came in August without a stamp. My name was on the front, in my grandmother’s handwriting.</p><p>We had buried her seven years ago.</p>','prologue'),
  chapter('The beach house','<p>At night the house creaked like a ship. Every eight seconds a bar of light from the lighthouse crossed the ceiling and caught in the glass doors of the cabinet.</p><p>By dawn I knew every crack in the plaster.</p>'),
  chapter('The old lighthouse','<p>I crossed the rocks barefoot. My sandals hung from my wrist, the buckle knocking against the bone whenever I slipped.</p><p>Inside the envelope was a key. Nothing else. Not even a note.</p><p>The last two steps were still under water. I lifted the hem of my dress and saw a pair of blue shoes set neatly side by side on the threshold.</p><p>My grandmother wore them on Sundays.</p>','chapter',true),
  chapter('Return address','<p>The door gave way at once. On the table by the window lay a stack of letters tied with a faded ribbon.</p><p>I turned the first one over. There was our address in the city, and yesterday’s date.</p>'),
  chapter('Epilogue','<p>These days I always leave a pair of dry shoes on the porch. Especially on Sundays.</p>','epilogue')
 ])
 b.active=b.chapters[2].id
 return b
}
export const ordinal=['','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty']
export function quantity(num,forms){
 return num.toLocaleString('en')+' '+forms[num===1?0:1]
}
export const count=t=>[t.match(/[\p{L}\p{M}\d]+(?:[-’'][\p{L}\p{M}\d]+)*/gu)?.length||0,Array.from(t.replace(/\n/g,'')).length]
let db
export async function connect(){
 db=await new Promise((ok,fail)=>{
 const req=indexedDB.open('pero-studio-books',1)
 req.onupgradeneeded=()=>{ for(const k of ['books','index','prefs'])req.result.createObjectStore(k) }
 req.onsuccess=()=>ok(req.result)
 req.onerror=()=>fail(req.error)
 })
}
function access(keys,mode,f){
 return new Promise((ok,fail)=>{
 const t=db.transaction(keys,mode)
 const r=f(k=>t.objectStore(k))
 t.oncomplete=()=>ok(r?.result)
 t.onabort=t.onerror=()=>fail(t.error)
 })
}
export const getBook=key=>access('books','readonly',s=>s('books').get(key))
export const library=async()=> (await access('index','readonly',s=>s('index').getAll())).sort((a,b)=>b.updated-a.updated)
export const prefs=()=>access('prefs','readonly',s=>s('prefs').get('ui'))
export const putPrefs=p=>access('prefs','readwrite',s=>s('prefs').put(p,'ui'))
export function saveBook(b,p){
 return access(['books','index','prefs'],'readwrite',s=>{
 s('books').put(b,b.id)
 s('index').put({id:b.id,title:b.title,updated:b.updated},b.id)
 s('prefs').put(p,'ui')
 })
}
export function plain(html){
 const d=document.createElement('div')
 d.innerHTML=html
 for(const n of d.querySelectorAll('p,h1,h2,h3,br,hr'))n.after('\n')
 return d.textContent.trimEnd()
}
const picture=/^data:image\/(?:png|webp|gif|jpe?g);base64,[a-z0-9+/=\s]+$/i
export function clean(html){
 const d=DOMPurify.sanitize(html,{ALLOWED_TAGS:['p','span','strong','b','i','em','s','strike','u','a','h1','h2','h3','ul','ol','li','blockquote','hr','br','img','mark','sub','sup','del'],ALLOWED_ATTR:['style','src','alt','href','start','data-color','data-indent'],ALLOW_DATA_ATTR:false,RETURN_DOM:true})
 for(const n of d.querySelectorAll('[style]')){
 const a=n.style;for(const k of Array.from(a))if(!['text-align','font-family','font-size','color','line-height','background-color','font-style','font-weight','text-decoration'].includes(k)||/url|var\(/i.test(a[k]))a.removeProperty(k)
 }
 for(const n of d.querySelectorAll('img'))if(!picture.test(n.getAttribute('src')||''))n.remove()
 for(const n of d.querySelectorAll('a'))if(!/^https?:\/\//i.test(n.getAttribute('href')||''))n.removeAttribute('href')
 return d.innerHTML
}
export async function importBook(file,theme){
 const title=file.name.replace(/\.[^.]*$/,'')
 if(/\.pero$/i.test(file.name)){
 const b=JSON.parse(await file.text())
 if(!Array.isArray(b.chapters)||!b.chapters.length)throw Error('The file has no chapters')
 const convert=c=>({...chapter(String(c.title||'Untitled'),clean(String(c.html||'')),['chapter','prologue','epilogue','other'].includes(c.type)?c.type:'chapter',Boolean(c.pin)),finished:c.finished===true})
 const book=newBook(String(b.title||title),b.chapters.map(convert),Object.hasOwn(themes,b.theme)?b.theme:theme)
 if(Number.isSafeInteger(b.bestWords)&&b.bestWords>=0)book.bestWords=b.bestWords
 if(Number.isSafeInteger(b.bestChapters)&&b.bestChapters>=0)book.bestChapters=b.bestChapters
 book.active=book.chapters[Math.max(0,b.chapters.findIndex(c=>c.id===b.active))].id
 if(picture.test(b.personal))book.personal=b.personal
 if(book.theme==='personal'&&!book.personal)book.theme='maze'
 if(b.margins?.length===2&&b.margins.every(v=>Number.isFinite(v)&&v>=4&&v<=30))book.margins=b.margins
 if(Array.isArray(b.bin))book.bin=b.bin.map(convert)
 return book
 }
 if(/\.docx$/i.test(file.name)){
 const {default:mammoth}=await import('mammoth/mammoth.browser.js')
 const res=await mammoth.convertToHtml({arrayBuffer:await file.arrayBuffer()},{styleMap:["u => u"]})
 const el=document.createElement('div');el.innerHTML=clean(res.value)
 const chapters=[]
 for(const n of el.children){
 if(n.tagName==='H1'){chapters.push(chapter(n.textContent.trim()||'Untitled',''));continue}
 if(!chapters.length)chapters.push(chapter('Beginning',''))
 chapters.at(-1).html+=n.outerHTML
 }
 return newBook(title,chapters.length?chapters:[chapter()],theme)
 }
 if(!/\.txt$/i.test(file.name))throw Error('Choose a .pero, .docx or .txt file')
 let txt=await file.text()
 if(txt.includes('�'))txt=new TextDecoder('windows-1252').decode(await file.arrayBuffer())
 return newBook(title,[chapter('Beginning',txt.split(/\r?\n/).map(x=>'<p>'+esc(x)+'</p>').join(''))],theme)
}
export async function resizePhoto(file,wall=false){
 const bitmap=await createImageBitmap(file)
 const ratio=Math.min(1,(wall?4096:1600)/Math.max(bitmap.width,bitmap.height))
 const c=document.createElement('canvas')
 c.width=Math.max(1,Math.round(bitmap.width*ratio));c.height=Math.max(1,Math.round(bitmap.height*ratio))
 const g=c.getContext('2d')
 g.imageSmoothingQuality='high';g.drawImage(bitmap,0,0,c.width,c.height);bitmap.close()
 return c.toDataURL(file.type==='image/png'&&!wall?'image/png':'image/jpeg',wall ? .96 : .91)
}
export function download(blob,name){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(blob)
 link.download=name.replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_')
 document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}
export function bookText(b){
 return [b.title,...b.chapters.map(c=>c.title+'\r\n\r\n'+plain(c.html).replaceAll('\n','\r\n'))].join('\r\n\r\n\r\n')
}
export function print(b){
 document.getElementById('print')?.remove()
 const d=document.createElement('div');d.id='print'
 d.innerHTML=b.chapters.map(c=>'<section><h1>'+esc(c.title)+'</h1>'+c.html+'</section>').join('')
 document.body.append(d)
 window.addEventListener('afterprint',()=>d.remove(),{once:true})
 window.print()
}
