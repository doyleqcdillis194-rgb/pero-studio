import {guide} from './guide'
import titles from './tracks.json'
import {music} from './music'
import {shimmer} from './shimmer'
import {$,$$,mount,icon,esc,btn,themes,themeCard,ornament,featured,pastelThemes,winterThemes,desertThemes,nightThemes,shimmerControl} from './ui'
import {chapter,newBook,sampleBook,ordinal,quantity,count,connect,getBook,library,prefs,putPrefs,saveBook,plain,importBook,resizePhoto,download,bookText,print} from './data'
import {create,apply,richKeys,refresh,values,fonts,blocks,findMatches,drawFind,clearFind} from './editor'
import {word} from './doc'

mount()
const modal=$('#modal'),pop=$('#popup'),app=$('#app'),scroll=$('#scroll'),root=document.documentElement
const web=window.chrome?.webview
const compact=matchMedia('(max-width:1020px)')
let book,ed,ui={rewards:false,zoom:100,spell:false,ruler:true,toc:true,themes:true},openPanels={},dirty=0,timer,pending,toastTimer,dialogAction,menuAnchor,saveFailed=false,storageReady=false
let revision=0,searchIndex=0,results=[],sensitive=false,currentDrag=null,focusMode=false
const soundtrack=music(ui,preferences,notify)
const tour=guide(ui,preferences,()=>dispatch('new'),syncBlur)
const current=()=>book.chapters.find(c=>c.id===book.active)
const numbered=()=>book.chapters.filter(c=>c.type==='chapter')
const makeTitle=c=>c.title.trim()||'Untitled'
const actionKey=k=>$('[data-act="'+k+'"]')
function notify(t,duration=2700){
 const box=$('#toast')
 box.textContent=t;box.hidden=false
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>box.hidden=true,duration)
}
function saved(state){
 const s=$('#saved')
 s.innerHTML=icon(state==='ok'?'CheckCheck':state==='pending'?'Ellipsis':'CloudOff',19)
 s.title={ok:'Saved on this device · Ctrl+S',pending:'Saving…',error:'Save failed. Export a copy'}[state]
 s.setAttribute('aria-label',s.title);s.classList.toggle('error',state==='error')
}
function warn(e){
 console.error(e);saved('error');saveFailed=true
 notify('Could not save your book. Save a copy via “Export” → “Pero book”.',7500)
}
function change(){
 if(!dirty)saved('pending')
 dirty=++revision
 clearTimeout(timer);timer=setTimeout(()=>flush().catch(()=>{}),300)
}
async function flush(){
 clearTimeout(timer)
 if(!dirty)return pending
 sync()
 const compare=dirty
 const b=book
 b.updated=Date.now();ui.last=b.id
 const backup=web?JSON.stringify(b):null
 pending=(async()=>{
 try{
 if(!storageReady)throw Error('Storage unavailable')
 await saveBook(b,ui)
 if(web)web.postMessage({type:'backup',id:b.id,data:backup})
 if(dirty===compare){dirty=0;saveFailed=false;saved('ok')}
 }catch(e){warn(e);throw e}
 })()
 return pending
}
window.peroSave=async()=>{try{await flush();return !dirty&&!saveFailed}catch{return false}}
window.addEventListener('beforeunload',event=>{
 if(dirty&&!web){event.preventDefault();event.returnValue='';flush().catch(()=>{})}
})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)flush().catch(()=>{})})
web?.addEventListener('message',e=>{if(e.data==='backupError')notify('Could not update the backup. Check free disk space.',5000)})
function preferences(){if(storageReady)putPrefs(ui).catch(warn)}
function sync(){
 if(ed&&!ed.isDestroyed){
  const c=current()
  c.html=ed.getHTML()
  c.cursor=ed.state.selection.$head.parent.inlineContent?ed.state.selection.head:0
  c.scroll=scroll.scrollTop
 }
}
function setTitle(){
 document.title=book.title+' — Pero Studio'
 $('#bookname').textContent=book.title
 actionKey('books').title=book.title+' · Book menu'
}
function renderChapters(){
 let n=0
 $('#chapters').innerHTML=book.chapters.map(c=>{
 const num=c.type==='chapter'?++n+'. ':''
 const active=book.active===c.id
 return `<div class="row${active?' current':''}" draggable="true" data-id="${c.id}"><button data-act="go:${c.id}" title="${esc(num+makeTitle(c))}" ${active?'aria-current="page"':''}>${icon(c.pin?'Bookmark':'FileText',16).replace('<svg',c.pin?'<svg class="flag"':'<svg')}<span class="capname">${esc(num+makeTitle(c))}${ui.rewards&&c.finished&&c.type==='chapter'?' ✓':''}</span></button>${btn('chapter:'+c.id,'Ellipsis','Chapter options')}</div>`
 }).join('')
}
function sectionLabel(){
 const c=current(),num=numbered().indexOf(c)+1
 $('#chapterlabel').textContent=num?'Chapter '+(ordinal[num]||num):''
 $('#chaptercount').textContent=num?'Chapter '+num+' of '+numbered().length:(c.type==='prologue'?'Prologue':c.type==='epilogue'?'Epilogue':'Section '+(book.chapters.indexOf(c)+1))
 $('#ribbon').classList.toggle('pinned',Boolean(c.pin))
 $('#ribbon').title=c.pin?'Remove bookmark':'Bookmark chapter'
 $('#ribbon').setAttribute('aria-label',$('#ribbon').title)
}
const pages=[1,5,10,20,50,100,200,300,500]
const chaptersDone=[1,3,5,10,20,50]
let otherWords=0
function progress(words,announce=false){
 const total=otherWords+words
 const finished=numbered().filter(c=>c.finished).length
 const previous=book.bestWords||0,prior=book.bestChapters||0
 book.bestWords=Math.max(previous,total)
 book.bestChapters=Math.max(prior,finished)
 const n=pages.filter(x=>previous<x*250&&total>=x*250).at(-1)
 const m=chaptersDone.filter(x=>prior<x&&finished>=x).at(-1)
 if(announce&&(n||m)&&!focusMode)notify('🏆  '+(m?(m===1?'First chapter complete!':m+' chapters complete!'):(n===1?'Your first page!':n+' pages written!')),3200)
 return {total,finished}
}
function achievements(){
 const words=count(ed.getText())[0]
 const {total,finished}=progress(words)
 const next=pages.find(n=>n*250>total)
 const shelf=(goals,best,unit,img)=>goals.map(n=>{
  const earned=n<=best
  return '<span class="'+(earned?'earned':'locked')+'" aria-label="'+n+' '+unit+(n===1?'':'s')+(earned?' earned':' locked')+'">'+icon(earned?'Medal':img,21)+n+(earned?' ✓':'')+'</span>'
 }).join('')
 const c=current()
 const done=c.type==='chapter'?btn('finish:'+c.id,c.finished?'Undo2':'Check',c.finished?'Reopen chapter':'Finish chapter',c.finished?'Reopen chapter':'Finish chapter','primary'):''
 dialog('Achievements','<div class="awards"><strong>'+total.toLocaleString('en')+' words</strong><p>'+(next?(250*next-total).toLocaleString('en')+' words to reach '+next+' '+(next===1?'page':'pages'):'All page milestones reached')+'</p><progress max="'+(next?next*250:total)+'" value="'+total+'"></progress><h3>Pages · 250 words each</h3><div>'+shelf(pages,book.bestWords/250,'page','Feather')+'</div><h3>Chapters · '+finished+' finished</h3><div>'+shelf(chaptersDone,book.bestChapters,'chapter','BookOpen')+'</div><p>Milestones belong to this book. Editing down a draft keeps your medals.</p></div><div class="actions"><span class="clip">'+esc(makeTitle(c))+'</span>'+done+'</div>')
}
function counters(editor=ed,announce=false){
 const [words,chars]=count(editor.getText())
 if(ui.rewards)progress(words,announce)
 $('#words').textContent=quantity(words,['word','words','words'])
 $('#chars').textContent=quantity(chars,['character','characters','characters'])
 $('#chars').title=$('#words').title='Book statistics'
}
function renderPage(){
 if(ed)ed.destroy()
 $('#page').replaceChildren()
 hideSearch();renderChapters();sectionLabel()
 const c=current()
 otherWords=book.chapters.reduce((sum,item)=>sum+(item===c?0:count(plain(item.html))[0]),0)
 $('#chaptername').textContent=c.title
 ed=create(c.html,{spell:ui.spell,selection:refresh,update:editor=>{
 change();refresh(editor);counters(editor,true)
 if(!$('#finding').hidden)search(false)
 },addImage:insertPhoto})
 if(c.cursor>1&&c.cursor<ed.state.doc.content.size&&ed.state.doc.resolve(c.cursor).parent.inlineContent)ed.commands.setTextSelection(c.cursor)
 refresh(ed);counters();scroll.scrollTop=c.scroll||0
 requestAnimationFrame(()=>{
  if(c!==current())return
  $('.row.current')?.scrollIntoView({block:'nearest'})
  if(c.scroll)scroll.scrollTop=c.scroll
 })
}
function go(cid){
 if(cid!==book.active){sync();book.active=cid;renderPage();change()}
 else scroll.scrollTop=0
 if(compact.matches)togglePanel('toc',false)
}
function panels(){
 for(const key of ['toc','themes']){
 $('#'+key).hidden=!openPanels[key]
 const control=actionKey(key)
 control.classList.toggle('active',key==='toc'&&openPanels[key])
 control.setAttribute('aria-expanded',String(openPanels[key]))
 }
 app.classList.toggle('no-asides',!openPanels.toc&&!openPanels.themes)
}
function togglePanel(key,open=!openPanels[key]){
 openPanels[key]=open
 if(compact.matches){if(open)openPanels[key==='toc'?'themes':'toc']=false}
 else {ui[key]=open;preferences()}
 panels()
}
function adapt(){openPanels=compact.matches?{toc:false,themes:false}:{toc:ui.toc,themes:ui.themes};panels()}
compact.addEventListener('change',adapt)
window.addEventListener('resize',()=>{refresh(ed);closeMenu()})
function zoom(value){
 ui.zoom=Math.min(200,Math.max(60,value));root.style.setProperty('--zoom',ui.zoom/100)
 $('#percent').textContent=ui.zoom+'%';$('#zoom').value=ui.zoom
}
function margins(){
 root.style.setProperty('--l',book.margins[0]+'%');root.style.setProperty('--r',book.margins[1]+'%')
}
const pic=k=>k==='personal'?book.personal:window.pictures[k]
function setPictures(el){
 for(const node of el.querySelectorAll('.sample')){
  const key=node.dataset.act.split(':')[1]
  node.querySelector('img').src=window.thumbs[key]||pic(key)
 }
}
function syncBlur(){
 const value=Math.min(24,Math.max(0,ui.blur||0))
 app.style.setProperty('--softness',value+'px')
 for(const input of $$('[data-blur]')){
  input.value=value
  input.setAttribute('aria-valuetext',value+' pixels')
  input.closest('label').querySelector('output').textContent=value+' px'
 }
}
document.addEventListener('input',event=>{
 if(event.target.matches('[data-blur]')){
  ui.blur=Number(event.target.value)
  syncBlur()
 }
})
document.addEventListener('change',event=>{
 if(event.target.matches('[data-blur]'))preferences()
})
const motionPref=matchMedia('(prefers-reduced-motion: reduce)')
const sparkling=()=>ui.shimmer??!motionPref.matches
function syncShimmer(){
 for(const button of $$('.shimmerControl'))button.setAttribute('aria-checked',String(sparkling()))
}
function adjustShimmer(){
 syncShimmer()
 shimmer($('#shimmer'),book.theme,sparkling())
}
motionPref.addEventListener('change',()=>{if(book)adjustShimmer()})
const defaultSong=key=>Object.hasOwn(titles,key)?key:'breeze'
function selectedSong(key){
 const choice=ui.songs?.[key]
 return Object.hasOwn(titles,choice)?choice:defaultSong(key)
}
function paint(){
 const key=book.theme,t=themes[key]
 app.dataset.theme=key
 soundtrack(selectedSong(key))
 const pastel=pastelThemes.includes(key)
 const winter=['snowlight','ice'].includes(key)
 const desert=desertThemes.includes(key)
 const darkWinter=nightThemes.includes(key)
 app.classList.toggle('panorama',pastel||winter||desert||darkWinter)
 app.classList.toggle('pastel',pastel||winter)
 const anchor=['breeze','dusk'].includes(key) ? .9 : ['pearl','lanikai','snowlight','waste','west'].includes(key) ? .105 : .5
 $('#scenery').style.backgroundPositionX=anchor*100+'%'
 const vertical=key==='diwan'?0:(winter||key==='lanikai'||darkWinter||desert)?27:50
 $('#scenery').style.backgroundPositionY=vertical+'%'
 ;['--base','--acc','--tint'].forEach((v,i)=>root.style.setProperty(v,t[i+1]))
 $('#scenery').style.backgroundImage='url("'+pic(key)+'")'
 $('#ornament').innerHTML=ornament(t[5])
 let choices=Object.keys(themes).slice(0,5)
 if(pastel)choices=pastelThemes
 else if(winter)choices=winterThemes
 else if(darkWinter)choices=nightThemes
 else if(desert)choices=desertThemes
 const visible=choices.includes(key)?choices:[...choices,key]
 $('#samples').innerHTML=visible.map(k=>themeCard(k,key)).join('')
 setPictures($('#samples'))
 adjustShimmer()
}
function spell(){
 $('.tiptap').spellcheck=ui.spell
 $('#language').title=ui.spell?'Spell check on':'Enable spell check'
 $('#language').classList.toggle('active',ui.spell)
}
async function loadBook(b,write=true){
 if(!b)throw Error('Book not found')
 book=b;ui.last=b.id
 setTitle();paint();margins();renderPage();spell()
 if(write){change();await flush()}else preferences()
}
function closeMenu(){
 menuAnchor?.classList.remove('opened');menuAnchor=null
 pop.hidden=true;pop.innerHTML=''
}
function popup(anchor,html){
 if(menuAnchor===anchor){closeMenu();return}
 closeMenu()
 menuAnchor=anchor;anchor.classList.add('opened')
 pop.innerHTML=html;pop.hidden=false
 const r=anchor.getBoundingClientRect(),width=pop.offsetWidth,height=pop.offsetHeight
 pop.style.top=Math.max(6,r.bottom+height+9>innerHeight?r.top-height-5:r.bottom+5)+'px'
 pop.style.left=Math.max(6,Math.min(innerWidth-width-8,r.left))+'px'
}
function menu(anchor,rows){
 popup(anchor,rows.map(row=>{
 if(!row)return '<hr>'
 const [key,title,iconName,hot='',selected=false]=row
 return btn(key,iconName,title,'<span class="clip">'+esc(title)+'</span>'+(hot?'<small>'+esc(hot)+'</small>':''),selected?'chosen':key==='remove'?'danger':'',16)
 }).join(''))
}
function dialog(title,content,handler,button='Done',danger=false,large=false){
 closeMenu()
 dialogAction=handler
 modal.classList.toggle('large',large)
 modal.innerHTML='<h2>'+esc(title)+btn('cancel','X','Close')+'</h2><div class="modalbody">'+content+(handler?'<div class="actions">'+btn('cancel',null,'Cancel','Cancel')+btn('submit',null,button,button,danger?'danger':'primary')+'</div>':'')+'</div>'
 if(!modal.open)modal.showModal()
 modal.querySelector('input')?.select()
}
function nameDialog(title,label,value,fn,verb='Save',extra=''){
 dialog(title,'<label for="namefield">'+label+'</label><input id="namefield" maxlength="160" placeholder="'+label+'" value="'+esc(value)+'">'+extra,()=>{
 const val=$('#namefield').value.trim()
 if(!val){$('#namefield').focus();return false}
 return fn(val)
 },verb)
}
async function newManuscript(){
 await flush()
 nameDialog('New book','Book title','',async title=>{
 const b=newBook(title,undefined,book.theme)
 if(book.personal)b.personal=book.personal
 await loadBook(b)
 ed.commands.focus('start')
 },'Create')
}
async function libraryView(){
 await flush()
 const rows=await library()
 dialog('My books',rows.map(r=>btn('load:'+r.id,r.id===book.id?'Check':'BookOpen',r.title,'<span class="clip">'+esc(r.title)+'</span><small>'+new Date(r.updated).toLocaleDateString('en')+'</small>','bookitem',17)).join('')+'<div class="actions">'+btn('open','FolderOpen','Open file','Open file')+btn('new','Plus','New book','New book','primary')+'</div>')
}
function gallery(){
 const keys=[...featured,...Object.keys(themes).filter(k=>!featured.includes(k)&&(k!=='personal'||book.personal))]
 dialog('All wallpapers','<div class="gallery">'+keys.map(k=>themeCard(k,book.theme)).join('')+'</div><div class="actions">'+shimmerControl(sparkling())+btn('wall','ImagePlus','Add your own wallpaper','Custom image','primary')+'</div>',null,'',false,true)
 setPictures(modal);syncShimmer()
}
function stats(){
 sync()
 const stats=cnt=>'<span>Words</span><b>'+cnt[0].toLocaleString('en')+'</b><span>Characters including spaces</span><b>'+cnt[1].toLocaleString('en')+'</b>'
 dialog('Statistics','<p>'+esc(makeTitle(current()))+'</p><div class="stats">'+stats(count(ed.getText()))+'</div><hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><p>'+esc(book.title)+'</p><div class="stats"><span>Chapters</span><b>'+numbered().length+'</b>'+stats(count(book.chapters.map(c=>plain(c.html)).join('\n')))+'</div>')
}
const editSection=(c=null)=>{
 const extras='<label for="kind">Section type</label><select id="kind">'+['Chapter','Prologue','Epilogue','Unnumbered'].map((label,i)=>{
 const type=['chapter','prologue','epilogue','other'][i]
 return '<option value="'+type+'" '+((c?.type||'chapter')===type?'selected':'')+'>'+label+'</option>'
 }).join('')+'</select>'
 nameDialog(c?'Edit chapter':'New chapter','Chapter title',c?.title||'',name=>{
 const kind=$('#kind').value
 if(c){
 c.title=name;c.type=kind;if(kind!=='chapter')c.finished=false
 if(c===current())$('#chaptername').textContent=name
 renderChapters();sectionLabel();change()
 }else{
 const item=chapter(name,'<p></p>',kind)
 const idx=book.chapters.findIndex(c=>c.type==='epilogue')
 book.chapters.splice(kind==='prologue'?0:kind==='epilogue'||idx<0?book.chapters.length:idx,0,item)
 go(item.id)
 requestAnimationFrame(()=>ed.commands.focus('start'))
 }
 },c?'Save':'Create',extras)
}
function rearrange(from,to){
 if(from<0||to<0||from>=book.chapters.length||to>=book.chapters.length||from===to)return
 book.chapters.splice(to,0,book.chapters.splice(from,1)[0])
 renderChapters();sectionLabel();change()
}
function removeChapter(c){
 if(book.chapters.length===1){notify('Keep at least one chapter in the book.');return}
 dialog('Delete chapter?','<p>“'+esc(makeTitle(c))+'” can be restored from “File”.</p>',()=>{
 sync()
 const pos=book.chapters.indexOf(c)
 book.bin.unshift({...c,pos})
 book.chapters.splice(pos,1)
 if(c.id===book.active){book.active=book.chapters[Math.min(pos,book.chapters.length-1)].id;renderPage()}
 else{otherWords-=count(plain(c.html))[0];renderChapters();sectionLabel()}
 change()
 },'Delete',true)
}
function trash(){
 dialog('Deleted chapters',book.bin.length?book.bin.map(c=>btn('restore:'+c.id,'Undo2',c.title,'<span class="clip">'+esc(c.title)+'</span><small>Restore</small>','bookitem',16)).join(''):'<p>This book has no deleted chapters.</p>')
}
function requestFile(accept,fn){
 const input=$('#upload')
 input.accept=accept;input.value=''
 input.onchange=async()=>{
 if(!input.files.length)return
 try{await fn(input.files[0])}catch(e){console.error(e);notify('Could not open the file. '+e.message,5000)}
 }
 input.click()
}
async function insertPhoto(f){
 const target=ed
 try{
 const src=await resizePhoto(f)
 if(!target.isDestroyed)target.chain().focus().setImage({src,alt:f.name}).run()
 }catch{notify('Could not load the image')}
}
function linkDialog(){
 const href=ed.getAttributes('link').href||''
 dialog('Link','<label for="urlfield">Page URL</label><input id="urlfield" placeholder="https://" value="'+esc(href)+'">'+(href?'<div class="actions">'+btn('unlink','X','Remove link','Remove link')+'</div>':''),()=>{
 let url=$('#urlfield').value.trim()
 if(!url)return false
 if(!/^https?:\/\//i.test(url))url='https://'+url
 try{new URL(url)}catch{$('#urlfield').focus();return false}
 const ch=ed.chain().focus()
 if(ed.state.selection.empty&&!href)ch.insertContent({type:'text',text:url,marks:[{type:'link',attrs:{href:url}}]}).run()
 else ch.extendMarkRange('link').setLink({href:url}).run()
 },'Apply')
}
function hideSearch(){
 $('#finding').hidden=true
 clearFind();results=[]
}
function toggleSearch(){
 if(!$('#finding').hidden){hideSearch();ed.commands.focus();return}
 $('#finding').hidden=false
 const {from,to}=ed.state.selection
 if(from!==to)$('#query').value=ed.state.doc.textBetween(from,to,' ').slice(0,150)
 $('#query').select();search(true,true)
}
function search(jump,reset=false){
 results=findMatches(ed,$('#query').value,sensitive)
 if(reset||searchIndex>=results.length)searchIndex=0
 $('#hits').textContent=results.length?(searchIndex+1)+' / '+results.length:'0'
 drawFind(results,searchIndex,jump)
}
function substitute(all){
 if(!results.length)return
 const tr=ed.state.tr,v=$('#replacement').value
 for(const m of (all?results.slice().reverse():[results[searchIndex]]))tr.insertText(v,m.from,m.to)
 ed.view.dispatch(tr);search(true)
}
async function output(kind){
 sync()
 if(kind==='print')return print(book)
 if(kind==='pero')return download(new Blob([JSON.stringify(book)],{type:'application/json'}),book.title+'.pero')
 if(kind==='txt')return download(new Blob(['\uFEFF',bookText(book)],{type:'text/plain;charset=utf-8'}),book.title+'.txt')
 if(kind==='docx')return download(await word(structuredClone(book)),book.title+'.docx')
}

const bookActions=[['new','New book','BookPlus','Ctrl+Alt+N'],['library','My books','BookOpen'],['open','Open file…','FolderOpen','Ctrl+O'],['rename','Rename book','Pencil']]
const menus={
 menu0:[...bookActions,null,['newchapter','New chapter','FilePlus2'],['bin','Deleted chapters','Trash2'],null,['save','Save','Save','Ctrl+S'],['pero','Save a copy (.pero)','FileDown','Ctrl+Shift+S'],['docx','Export to Word','FileText'],['print','Print or PDF','Printer','Ctrl+P']],
 menu1:[['undo','Undo','Undo2','Ctrl+Z'],['redo','Redo','Redo2','Ctrl+Y'],null,['all','Select chapter',null,'Ctrl+A'],['search','Find and replace','Search','Ctrl+F'],['stats','Statistics','BookOpenText']],
 menu2:[['newchapter','New chapter','FilePlus2'],['image','Image','Image'],['link','Link','Link2','Ctrl+K'],['hr','Divider','Minus'],['bookmark','Bookmark','Bookmark']],
 menu3:[['bold','Bold','Bold','Ctrl+B'],['italic','Italic','Italic','Ctrl+I'],['underline','Underline','Underline','Ctrl+U'],['strike','Strikethrough','Strikethrough'],null,['quote','Quote','TextQuote'],['indent','Increase indent','IndentIncrease'],['outdent','Decrease indent','IndentDecrease'],['clear','Clear formatting','RemoveFormatting','Ctrl+Space']],
 menu4:[['rewards','Achievements','Trophy'],['guide','Quick tour','CircleHelp','F1'],['toc','Contents','PanelLeft'],['themes','Appearance','Palette'],['gallery','All wallpapers','Images'],['ruler','Ruler','Ruler'],['spell','Spell check','SpellCheck'],null,['focus','Focus mode','Scan','F9'],['fullscreen','Full screen','Maximize','F11']],
 books:[['rename','Rename','Pencil'],['library','My books','BookOpen'],['new','New book','BookPlus'],null,['stats','Statistics','BookOpenText'],['pero','Save a copy','Download']],
 export:[['docx','Word document', 'FileText','.docx'],['print','Print or PDF','Printer','.pdf'],['txt','Plain text','Type','.txt'],null,['pero','Pero book','BookMarked','.pero']]
}
if(web)menus.menu0.splice(menus.menu0.length-2,0,['reveal','Show backup on disk','FolderOpen'])
function dropdown(key,node,val){
 if(key==='playlist'){
 const active=selectedSong(book.theme),first=defaultSong(book.theme)
 const rows=[first,...Object.keys(titles).filter(k=>k!==first)].map(k=>[
 'song:'+k,titles[k],k===active?'Check':'Music2',k===first?'Default':themes[k][0],k===active
 ])
 rows.splice(1,0,null)
 menu(node,rows)
 pop.querySelector('.chosen')?.scrollIntoView({block:'nearest'})
 return true
 }
 if(menus[key]){
 let rows=menus[key]
 if(key==='menu0'&&innerWidth<=1210)rows=[...rows,null,['gallery','All wallpapers','Images'],['stats','Statistics','BookOpenText'],['ruler','Ruler','Ruler'],['search','Find and replace','Search']]
 if(key==='menu4')rows=rows.map(r=>r&&({...ui,...openPanels})[r[0]]?[...r.slice(0,3),'✓']:r)
 menu(node,rows);return true
 }
 if(key==='chapter'){
 const cid=val,idx=book.chapters.findIndex(c=>c.id===cid)
 const opts=[['edit','Edit chapter','Pencil'],['pin',book.chapters[idx].pin?'Remove bookmark':'Bookmark chapter','Bookmark']]
 if(ui.rewards&&book.chapters[idx].type==='chapter')opts.push(['finish',book.chapters[idx].finished?'Reopen chapter':'Finish chapter','Check'])
 if(idx>0)opts.push(['up','Move up','ArrowUp'])
 if(idx<book.chapters.length-1)opts.push(['down','Move down','ArrowDown'])
 if(book.chapters.length>1)opts.push(['remove','Delete chapter','Trash2'])
 menu(node,opts.map(([k,...a])=>[k+':'+cid,...a]));return true
 }
 if(val!==undefined)return false
 if(['block','font','size','lines'].includes(key)){
 const attr=values(ed)
 const choices={block:blocks,font:fonts,size:[9,10,11,12,13,14,15,16,18,20,22,24,26,28,32,36,40,44,48,54,60,72],lines:['1','1.15','1.3','1.5','1.55','1.75','2','2.5']}[key]
 menu(node,choices.map((x,i)=>[key+':'+(['font','block'].includes(key)?i:x),key==='lines'?x.replace('.',','):String(x),null,'',key==='block'?attr.block===i:attr[key]===x]))
 if(key==='font')Array.from(pop.children).forEach((b,i)=>b.style.fontFamily=fonts[i])
 return true
 }
 if(['color','highlight'].includes(key)){
 const colors=['#ffdf60','#fff2ab','#ffb43d','#ff8357','#ff6579','#f781c1','#caabff','#9988ff','#77c3ff','#61ecff','#6ae4af','#c4f584','#ffffff','#dcdde4','#9594aa','#625976','#282540','#14121a']
 popup(node,btn(key+':none','RemoveFormatting',key==='color'?'Default color':'Remove highlight',key==='color'?'Default color':'Remove highlight')+'<div class="swatches">'+colors.map(c=>'<button data-act="'+key+':'+c+'" style="--chip:'+c+'" aria-label="'+c+'" title="'+c+'"></button>').join('')+'</div>')
 return true
 }
 return false
}
async function run(action,node=null){
 const [k,v]=action.split(':')
 if(node&&!pop.contains(node)&&dropdown(k,node,v))return
 closeMenu()
 if(k==='submit'){
 const fn=dialogAction
 if(fn&&await fn()!==false)modal.close()
 return
 }
 if(k==='shimmer'){
  ui.shimmer=!sparkling()
  adjustShimmer();preferences();return
 }
 if(modal.open)modal.close()
 if(k==='cancel')return
 if(richKeys.includes(k)||['font','block','size','lines','color','highlight'].includes(k)){apply(ed,k,v);refresh(ed);return}
 const c=book.chapters.find(c=>c.id===v)||current()
 switch(k){
 case 'rewards':
 ui.rewards=!ui.rewards
 $('.awardButton').hidden=!ui.rewards
 renderChapters();preferences()
 if(ui.rewards){counters();change()}
 else if($('#toast').textContent.startsWith('🏆'))$('#toast').hidden=true
 break
 case 'awards':if(ui.rewards)achievements();break
 case 'finish':
 if(!ui.rewards||c.type!=='chapter')break
 if(!c.finished&&!count(c===current()?ed.getText():plain(c.html))[0]){notify('Write a few words before finishing a chapter.');break}
 c.finished=!c.finished
 progress(count(ed.getText())[0],true)
 renderChapters();change();break
 case 'guide':tour();break
 case 'save':change();await flush();notify('Saved on this device');break
 case 'reveal':change();await flush();web.postMessage({type:'reveal',id:book.id});break
 case 'library':await libraryView();break
 case 'load':await flush();await loadBook(await getBook(v),false);break
 case 'new':await newManuscript();break
 case 'open':
 await flush()
 requestFile('.pero,.txt,.docx',async f=>{
 const b=await importBook(f,book.theme==='personal'?'maze':book.theme)
 await flush();await loadBook(b)
 notify('Added to “My books”')
 })
 break
 case 'rename':nameDialog('Rename book','Book title',book.title,name=>{book.title=name;setTitle();change()});break
 case 'newchapter':editSection();break
 case 'edit':editSection(c);break
 case 'go':go(v);break
 case 'up':case 'down':{const i=book.chapters.indexOf(c);rearrange(i,i+(k==='up'?-1:1));break}
 case 'remove':removeChapter(c);break
 case 'bin':trash();break
 case 'restore':{
 const i=book.bin.findIndex(c=>c.id===v)
 const [restored]=book.bin.splice(i,1)
 book.chapters.splice(restored.pos??book.chapters.length,0,restored);go(v);break
 }
 case 'bookmark':case 'pin':c.pin=!c.pin;sectionLabel();renderChapters();change();break
 case 'toc':case 'themes':togglePanel(k);break
 case 'song':
 ui.songs={...ui.songs,[book.theme]:v}
 soundtrack(v);preferences()
 if($('#player').dataset.state==='paused')$('#listen').click()
 break
 case 'theme':book.theme=v;paint();change();if(compact.matches)togglePanel('themes',false);break
 case 'gallery':gallery();break
 case 'wall':requestFile('image/*',async f=>{
 const b=book,p=await resizePhoto(f,true)
 if(b===book){book.personal=p;book.theme='personal';paint();change();if(compact.matches)togglePanel('themes',false)}
 });break
 case 'ruler':ui.ruler=!ui.ruler;$('#ruler').hidden=!ui.ruler;preferences();break
 case 'spell':ui.spell=!ui.spell;spell();preferences();notify(ui.spell?'Spell check on':'Spell check off');break
 case 'stats':stats();break
 case 'more':case 'less':case 'normal':zoom(k==='normal'?100:ui.zoom+(k==='less'?-10:10));preferences();break
 case 'focus':focusMode=!focusMode;app.classList.toggle('focus',focusMode)
 if(focusMode)$('main').append($('#player'))
 else $('#playerEnd').before($('#player'))
 ed.commands.focus();break
 case 'fullscreen':
 if(web)web.postMessage({type:'screen'})
 else if(document.fullscreenElement)await document.exitFullscreen()
 else await document.documentElement.requestFullscreen()
 break
 case 'all':ed.chain().focus().selectAll().run();break
 case 'hr':ed.chain().focus().setHorizontalRule().run();break
 case 'quote':ed.chain().focus().toggleBlockquote().run();break
 case 'link':linkDialog();break
 case 'unlink':ed.chain().focus().extendMarkRange('link').unsetLink().run();break
 case 'image':requestFile('image/*',insertPhoto);break
 case 'search':toggleSearch();break
 case 'prev':case 'next':if(results.length){searchIndex=(searchIndex+(k==='next'?1:-1)+results.length)%results.length;search(true)}break
 case 'case':sensitive=!sensitive;actionKey('case').classList.toggle('active',sensitive);search(true,true);break
 case 'replaceall':case 'replace':substitute(k==='replaceall');break
 case 'docx':case 'pero':case 'print':case 'txt':await output(k);break
 }
}
function dispatch(a,n){
 run(a,n).catch(e=>{console.error(e);if(!saveFailed)notify('Could not complete the action. '+e.message,4500)})
}
document.addEventListener('pointerdown',e=>{
 if(!pop.hidden&&!pop.contains(e.target)&&!menuAnchor?.contains(e.target))closeMenu()
 if(compact.matches&&e.target.closest('#scroll')&&!focusMode){openPanels={toc:false,themes:false};panels()}
})
document.addEventListener('mousedown',e=>{
 if(e.target.closest('#toolbar button,#popup button,#player button'))e.preventDefault()
})
document.addEventListener('click',e=>{
 const target=e.target.closest('button[data-act]')
 if(target&&!target.disabled){dispatch(target.dataset.act,target);return}
 const a=e.target.closest('.tiptap a')
 if(a){e.preventDefault();linkDialog();return}
 if(e.target.matches('article,#chapterlabel,#ornament'))ed.commands.focus()
 if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}
})
document.addEventListener('keydown',e=>{
 if($('#guide').open)return
 if(modal.open){
 if(e.key==='Enter'&&e.target.tagName==='INPUT'&&dialogAction){e.preventDefault();dispatch('submit')}
 return
 }
 const ctrl=e.ctrlKey||e.metaKey
 let act=''
 if(ctrl){
 const keys={KeyS:e.shiftKey?'pero':'save',KeyO:'open',KeyF:'search',KeyH:'search',KeyP:'print',KeyK:'link',Digit0:'normal',Minus:'less',Equal:'more'}
 act=keys[e.code]
 if(e.code==='KeyN'&&e.altKey)act='new'
 if(e.code==='Space'&&ed?.isFocused)act='clear'
 if(e.code==='KeyF'&&!$('#finding').hidden){e.preventDefault();$('#query').select();return}
 }
 if(e.key==='F1')act='guide'
 if(e.key==='F9')act='focus'
 if(e.key==='F11')act='fullscreen'
 if(e.key==='Escape'){
 if(!pop.hidden){closeMenu();return}
 if(!$('#finding').hidden)act='search'
 else if(focusMode)act='focus'
 else if(web)web.postMessage({type:'exitScreen'})
 }
 if(e.key==='Enter'&&e.target.id==='query')act=e.shiftKey?'prev':'next'
 if(e.key==='Enter'&&e.target.id==='replacement')act='replace'
 if(act){e.preventDefault();e.stopPropagation();dispatch(act)}
},true)
$('#chaptername').oninput=e=>{
 current().title=e.currentTarget.textContent.replace(/[\n\r]/g,' ').slice(0,160)
 if(e.currentTarget.textContent!==current().title)e.currentTarget.textContent=current().title
 renderChapters();change()
}
$('#chaptername').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ed.commands.focus('start')}}
$('#chaptername').onblur=()=>{if(current()&&!current().title.trim()){current().title='Untitled';$('#chaptername').textContent=current().title;renderChapters();change()}}
$('#query').oninput=()=>search(true,true)
$('#zoom').oninput=e=>zoom(+e.target.value)
$('#zoom').onchange=preferences
$('.belt').addEventListener('wheel',e=>{if(!e.ctrlKey)e.currentTarget.scrollLeft+=e.deltaY})
scroll.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();zoom(ui.zoom+(e.deltaY>0?-5:5));preferences()}},{passive:false})
for(const handle of $$('#ruler i')){
 handle.onpointerdown=e=>{e.preventDefault();handle.setPointerCapture(e.pointerId)}
 handle.onpointermove=e=>{
 if(!handle.hasPointerCapture(e.pointerId))return
 const r=$('#ruler').getBoundingClientRect(),i=handle.dataset.edge==='left'?0:1
 const pct=Math.round((i?r.right-e.clientX:e.clientX-r.left)/r.width*100)
 book.margins[i]=Math.max(5,Math.min(28,pct));margins();change()
 }
 handle.ondblclick=()=>{book.margins=[10,10];margins();change()}
}
const chapters=$('#chapters')
chapters.ondragstart=e=>{
 currentDrag=e.target.closest('[data-id]')?.dataset.id
 e.dataTransfer.effectAllowed='move'
 e.dataTransfer.setData('application/x-pero',currentDrag)
}
chapters.ondragover=e=>{
 const row=e.target.closest('.row')
 if(row&&currentDrag){e.preventDefault();row.classList.add('drag')}
}
chapters.ondragleave=e=>e.target.closest('.row')?.classList.remove('drag')
chapters.ondrop=e=>{
 e.preventDefault()
 const dst=e.target.closest('.row')
 if(dst&&currentDrag)rearrange(book.chapters.findIndex(c=>c.id===currentDrag),book.chapters.findIndex(c=>c.id===dst.dataset.id))
 currentDrag=null;dst?.classList.remove('drag')
}
chapters.ondragend=()=>{currentDrag=null;$$('.drag').forEach(r=>r.classList.remove('drag'))}
async function start(){
 try{
 await connect()
 storageReady=true
 Object.assign(ui,await prefs())
 }catch(e){warn(e)}
 $('.awardButton').hidden=!ui.rewards
 syncBlur();adapt();$('#ruler').hidden=!ui.ruler;zoom(ui.zoom)
 const b=ui.last&&storageReady?await getBook(ui.last):null
 await loadBook(b||sampleBook(),!b&&storageReady)
 if(!storageReady)warn(Error('Storage inaccessible'))
 if(!ui.guided&&storageReady)tour()
 web?.postMessage({type:'ready'})
}
start().catch(e=>{console.error(e);notify('Could not open storage. '+e.message,10000)})
