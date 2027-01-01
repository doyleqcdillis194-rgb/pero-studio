import {$,icon,esc,blurControl} from './ui'

const prompts=[
 'Write a letter your protagonist will never send. Start with the one thing they almost said.',
 'Describe a familiar place through the eyes of someone seeing it for the last time.',
 'Give two characters opposite reasons to keep the same secret.',
 'Write a scene where the reader knows what is behind the door, but the character does not.',
 'Write a reunion in five lines of dialogue. Leave out every greeting.',
 'Let an ordinary object turn up somewhere it could not possibly be.'
]
export function guide(ui,save,create,syncBlur){
 const dialog=$('#guide')
 let page=0,index=0
 const steps=[
  ['maze','Welcome to<br>Pero Studio','This is your offline writing space. Take a quick tour, or open the sample novel and try the editor.'],
  ['quest','From first line<br>to final chapter','Choose <b>File → New book</b> to start a manuscript. Click a chapter title to rename it. Drag chapters in <b>Contents</b> to change their order.'],
  ['palace','Set the mood','Choose a scene in <b>Themes</b>. Try the blur slider here. Your text stays sharp. Click <b>▶</b> in the editor to play the soundtrack, or choose another track by name.'],
  ['coast','Keep your<br>work close','Your books save automatically on this device. Click the feather to find them. Use <b>Export → Pero book</b> to keep an editable backup somewhere safe.']
 ]
 function draw(){
  const [key,title,copy]=steps[page]
  const last=page===steps.length-1
  dialog.innerHTML=`
   <div class="guideArt"><div class="guideScene"></div><div class="guideBorder"></div>
   <div class="mark">${window.quill} Pero Studio</div></div>
   <section class="guideContent">
    <div class="guideTop"><span>QUICK TOUR　0${page+1} / 04</span>
      <button data-tour="skip">${last?'Close':'Skip tour'} ${icon('X',15)}</button></div>
    <h1 id="guideTitle" tabindex="-1">${title}</h1>
    <p>${copy}</p>
    <div class="guideTip">${page===0?
    `<div class="promptHead">${icon('Pencil',15)} Writing prompt<button data-tour="prompt" title="Another prompt" aria-label="Another prompt">${icon('RefreshCw',15)}</button></div><div id="prompt">${esc(prompts[index])}</div>`:
    page===1?'Use <b>F9</b> to hide the panels while you write. Press <b>Esc</b> to bring them back.':
    page===2?blurControl('demoBlur'):'Need a reading copy? Choose <b>Word document</b> or <b>Print or PDF</b> in the Export menu.'}</div>
    <div class="guideBottom">
    ${page?'<button data-tour="back">'+icon('ChevronLeft',15)+' Back</button>':'<button data-tour="new">New book</button>'}
    ${last?'<button data-tour="skip">Try editor</button>':''}
    <button class="primary" data-tour="${last?'new':'next'}">${last?'New book':'Next'}${icon('ArrowRight',17)}</button></div>
   </section>`
  $('.guideScene').style.filter=page===2?'':'none'
  $('.guideScene').style.backgroundImage='url("'+window.pictures[key]+'")'
  $('.guideScene').style.backgroundPosition=['94% center','77% center','84% center','17% center'][page]
  syncBlur()
  if(dialog.open)$('#guideTitle').focus()
 }
 dialog.onclick=e=>{
  const action=e.target.closest('[data-tour]')?.dataset.tour
  if(action==='prompt'){
   index=(index+1)%prompts.length
   ui.prompt=index;save()
   $('#prompt').textContent=prompts[index];return
  }
  if(action==='skip'||action==='new'){
   dialog.close()
   if(action==='new')create()
   return
  }
  if(action==='next'||action==='back'){page+=action==='next'?1:-1;draw()}
 }
 dialog.onclose=()=>{ui.guided=true;save();dialog.replaceChildren()}
 return ()=>{
  page=0;index=ui.prompt||0
  draw();dialog.showModal();$('#guideTitle').focus()
 }
}
