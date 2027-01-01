import {Document,Packer,Paragraph,TextRun,ImageRun,HeadingLevel,ExternalHyperlink,AlignmentType,LevelFormat} from 'docx'
const align={left:AlignmentType.LEFT,center:AlignmentType.CENTER,right:AlignmentType.RIGHT,justify:AlignmentType.JUSTIFIED}
const headings={H1:HeadingLevel.HEADING_2,H2:HeadingLevel.HEADING_3,H3:HeadingLevel.HEADING_4}
async function runs(el,base={}){
 let items=[]
 for(const child of el.childNodes){
 if(child.nodeType===3){items.push(new TextRun({...base,text:child.textContent}));continue}
 const opt={...base},s=child.style
 switch(child.tagName){
 case 'BR':items.push(new TextRun({break:1}));continue
 case 'B':case 'STRONG':opt.bold=true;break
 case 'EM':case 'I':opt.italics=true;break
 case 'U':opt.underline={};break
 case 'S':case 'DEL':opt.strike=true;break
 case 'MARK':opt.highlight='yellow';break
 case 'A':
 if(/^https?:\/\//i.test(child.href))items.push(new ExternalHyperlink({link:child.href,children:await runs(child,{...opt,style:'Hyperlink'})}))
 else items.push(...await runs(child,opt))
 continue
 case 'SPAN':
 if(s.fontFamily&&!s.fontFamily.includes('Tiny5'))opt.font=s.fontFamily.replace(/['"]/g,'')
 if(s.fontSize)opt.size=Math.round(parseFloat(s.fontSize)*(s.fontSize.endsWith('px')?1.5:2))
 break
 }
 items.push(...await runs(child,opt))
 }
 return items
}
async function picture(n){
 await n.decode()
 const scl=Math.min(1,580/n.naturalWidth,780/n.naturalHeight)
 const c=document.createElement('canvas')
 c.width=n.naturalWidth;c.height=n.naturalHeight
 c.getContext('2d').drawImage(n,0,0)
 const bytes=Uint8Array.from(atob(c.toDataURL().split(',')[1]),x=>x.charCodeAt(0))
 return new ImageRun({data:bytes,type:'png',transformation:{width:Math.round(scl*c.width),height:Math.round(scl*c.height)}})
}
export async function word(b){
 const parts=[],lists=[]
 async function blocks(el,style={},depth=0){
 for(const n of el.children){
 const tag=n.tagName
 if(tag==='UL'||tag==='OL'){
 const reference='list'+lists.length
 if(tag==='OL')lists.push({reference,levels:[{level:0,format:LevelFormat.DECIMAL,text:'%1.',start:Number(n.start)||1,style:{paragraph:{indent:{left:720*(depth+1),hanging:360}}}}]})
 for(const li of n.children)await blocks(li,tag==='UL'?{bullet:{level:Math.min(depth,8)}}:{numbering:{reference,level:0}},depth+1)
 continue
 }
 if(tag==='BLOCKQUOTE'){await blocks(n,{indent:{left:680},italic:true},depth);continue}
 if(tag==='IMG'){parts.push(new Paragraph({alignment:AlignmentType.CENTER,children:[await picture(n)]}));continue}
 const options={...style,heading:headings[tag],spacing:{after:180,line:Math.round(240*(Number(n.style.lineHeight)||1.5))},alignment:align[n.style.textAlign]}
 if(n.dataset.indent)options.indent={left:Math.min(8,Number(n.dataset.indent))*360}
 if(tag==='HR'){parts.push(new Paragraph({alignment:AlignmentType.CENTER,text:'*   *   *'}));continue}
 parts.push(new Paragraph({...options,children:await runs(n,style.italic?{italics:true}:{})}))
 }
 }
 for(const [i,c] of b.chapters.entries()){
 parts.push(new Paragraph({heading:HeadingLevel.HEADING_1,pageBreakBefore:i>0,alignment:AlignmentType.CENTER,spacing:{after:480,before:360},children:[new TextRun({text:c.title,size:40,bold:true,color:'222222'})]}))
 const el=document.createElement('div');el.innerHTML=c.html
 await blocks(el)
 }
 const documentFile=new Document({title:b.title,creator:'Pero',numbering:{config:lists},styles:{default:{document:{run:{font:'Times New Roman',size:26,color:'171717'}}}},sections:[{children:parts}]})
 return Packer.toBlob(documentFile)
}
