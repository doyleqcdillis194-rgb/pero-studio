import {Editor,Extension} from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import {TextStyleKit} from '@tiptap/extension-text-style'
import TextAlign from '@tiptap/extension-text-align'
import Image from '@tiptap/extension-image'
import Highlight from '@tiptap/extension-highlight'
import Placeholder from '@tiptap/extension-placeholder'
import {$} from './ui'
import {clean} from './data'
const limit=(n,min,max)=>Math.min(max,Math.max(min,n))
const ParagraphFormat=Extension.create({
 name:'paraformat',
 addGlobalAttributes(){return [{types:['paragraph','heading'],attributes:{
 indent:{
  default:0,
  parseHTML:el=>limit(Number(el.dataset.indent)||0,0,8),
  renderHTML:({indent})=>indent?{'data-indent':indent,style:'margin-left:'+indent*1.6+'em'}:{}
 },
 spacing:{
  default:null,parseHTML:el=>el.style.lineHeight||null,
  renderHTML:({spacing})=>spacing?{style:'line-height:'+spacing}:{}
 }
 }}]},
 addCommands(){return {changeParagraph:(fn)=>({tr,state,dispatch})=>{
 if(!dispatch)return true
 const {from,to}=state.selection
 state.doc.nodesBetween(from,to,(n,p)=>{if(n.isTextblock)tr.setNodeMarkup(p,undefined,{...n.attrs,...fn(n.attrs)})})
 return true
 }}}
})
export function create(html,{update,selection,addImage,spell}){
 const options={
 element:$('#page'),content:html,
 extensions:[StarterKit.configure({code:false,codeBlock:false,link:{openOnClick:false,autolink:false,defaultProtocol:'https'},heading:{levels:[1,2,3]}}),
  TextStyleKit.configure({lineHeight:false,backgroundColor:false}),ParagraphFormat,TextAlign.configure({types:['heading','paragraph']}),
  Image.configure({allowBase64:true}),Highlight.configure({multicolor:true}),Placeholder.configure({placeholder:'Start writing…'})],
 onUpdate:({editor})=>update(editor),onSelectionUpdate:({editor})=>selection(editor),
 editorProps:{
  attributes:{spellcheck:String(spell),'aria-label':'Chapter text',role:'textbox','aria-multiline':'true',lang:'en'},
  transformPastedHTML:html=>{
   const safe=clean(html)
   if(html.includes('data-pm-slice'))return safe
   const fragment=document.createElement('div')
   fragment.innerHTML=safe
   for(const node of fragment.querySelectorAll('[style]')){
    for(const key of ['color','font-size','font-family','line-height','background-color'])node.style.removeProperty(key)
   }
   return fragment.innerHTML
  },
  handlePaste(view,event){
   const f=event.clipboardData?.files[0]
   if(f?.type.startsWith('image/')){addImage(f);return true}
   return false
  },
  handleDrop(view,event,_,moved){
   const f=event.dataTransfer?.files[0]
   if(!moved&&f?.type.startsWith('image/')){addImage(f);return true}
   return false
  }
 }}
 return new Editor(options)
}
export const fonts=['Tiny5','Georgia','Times New Roman','Arial','Calibri','Cambria','Consolas','Courier New','Verdana','Segoe UI']
export const blocks=['Normal','Heading 1','Heading 2','Heading 3','Quote']
export const richKeys=['bold','italic','underline','strike','left','right','center','justify','orderedList','bulletList','undo','redo','indent','outdent','clear']
export const fontSize=()=>innerWidth<=520?13:innerWidth<=760?14:innerWidth>1020&&innerWidth<=1320?15:16
export function apply(ed,key,v){
 const ch=ed.chain().focus()
 const cmd={bold:'toggleBold',italic:'toggleItalic',underline:'toggleUnderline',strike:'toggleStrike',orderedList:'toggleOrderedList',bulletList:'toggleBulletList',undo:'undo',redo:'redo'}
 if(cmd[key])ch[cmd[key]]().run()
 else if(['left','right','center','justify'].includes(key))ch.setTextAlign(key).run()
 else if(key==='indent'||key==='outdent'){
 if(ed.isActive('listItem'))ch[key==='indent'?'sinkListItem':'liftListItem']('listItem').run()
 else ch.changeParagraph(a=>({indent:limit(a.indent+(key==='indent'?1:-1),0,8)})).run()
 }
 else if(key==='clear')ch.unsetAllMarks().clearNodes().changeParagraph(()=>({indent:0,spacing:null,textAlign:null})).run()
 else if(key==='block'){
 if(v==='4')ch.toggleBlockquote().run()
 else {if(ed.isActive('blockquote'))ch.unsetBlockquote();if(+v===0)ch.setParagraph().run();else ch.setHeading({level:+v}).run()}
 }
 else if(key==='lines')ch.changeParagraph(()=>({spacing:v})).run()
 else if(key==='size')ch.setFontSize(v+'pt').run()
 else if(key==='font')ch.setFontFamily(fonts[Number(v)]).run()
 else if(key==='color')v==='none'?ch.unsetColor().run():ch.setColor(v).run()
 else if(key==='highlight')v==='none'?ch.unsetHighlight().run():ch.setHighlight({color:v}).run()
}
export function values(ed){
 const t=ed.getAttributes('textStyle')
 return {
  size:parseFloat(t.fontSize)||fontSize(),
  font:(t.fontFamily||'Tiny5').replace(/["']/g,''),
  block:ed.isActive('blockquote')?4:ed.getAttributes('heading').level||0,
  lines:ed.state.selection.$from.parent.attrs.spacing||'1.55'
 }
}
export function refresh(ed){
 if(!ed||ed.isDestroyed)return
 const attr=values(ed)
 const tool=k=>$('.belt [data-act="'+k+'"]')
 for(const k of ['font','size','block'])tool(k).querySelector('span').textContent=k==='block'?blocks[attr.block]:attr[k]
 for(const k of ['bold','italic','underline','strike','link','bulletList','orderedList'])tool(k).classList.toggle('active',ed.isActive(k))
 for(const k of ['left','right','center','justify'])tool(k).classList.toggle('active',(ed.state.selection.$from.parent.attrs.textAlign||'left')===k)
 tool('color').style.setProperty('--marker',ed.getAttributes('textStyle').color||'var(--gold)')
 tool('highlight').style.setProperty('--marker',ed.getAttributes('highlight').color||'#cf9cff')
 tool('undo').disabled=!ed.can().undo();tool('redo').disabled=!ed.can().redo()
}
export function clearFind(){
 CSS.highlights.delete('found');CSS.highlights.delete('current')
}
export function findMatches(ed,query,sensitive){
 const result=[]
 if(!query)return result
 const lower=x=>sensitive?x:x.toLowerCase(),q=lower(query)
 ed.state.doc.descendants((node,pos)=>{
 if(!node.isTextblock)return
 let raw=''
 node.forEach(n=>raw+=n.isText?n.text:'\uFFFC')
 const text=lower(raw)
 for(let start=text.indexOf(q);start!==-1;start=text.indexOf(q,start+q.length)){
 const from=pos+1+start,to=from+q.length
 const a=ed.view.domAtPos(from,1),b=ed.view.domAtPos(to,-1),range=document.createRange()
 range.setStart(a.node,a.offset);range.setEnd(b.node,b.offset)
 result.push({from,to,range})
 }
 })
 return result
}
export function drawFind(matches,index,scroll){
 clearFind()
 if(!matches.length)return
 const hits=new globalThis.Highlight()
 matches.forEach(m=>hits.add(m.range))
 CSS.highlights.set('found',hits)
 const r=matches[index].range
 CSS.highlights.set('current',new globalThis.Highlight(r))
 if(scroll){
 const rect=r.getBoundingClientRect(),box=$('#scroll').getBoundingClientRect()
 $('#scroll').scrollBy({top:rect.top-box.top-box.height/2,behavior:'instant'})
 }
}
