import {Undo2,Redo2,Printer,Search,CheckCheck,Check,ChevronDown,ChevronLeft,ChevronRight,Download,PanelLeft,BookOpen,
X,Plus,Minus,Palette,FileText,Ellipsis,Bookmark,Italic,Bold,Underline,Strikethrough,Highlighter,AlignLeft,AlignRight,
AlignCenter,AlignJustify,ArrowUpDown,List,ListOrdered,IndentDecrease,IndentIncrease,Link2,Image,RemoveFormatting,
Maximize,Minimize,Scan,Images,Save,FolderOpen,BookPlus,Trash2,Pencil,Copy,ArrowUp,ArrowDown,ImagePlus,Eye,
BookMarked,ArrowLeft,ArrowRight,FilePlus2,TextQuote,Clipboard,Scissors,CaseSensitive,ChevronUp,Replace,ReplaceAll,House,
SunDim,SpellCheck,Type,BookOpenText,FileDown,CloudOff,Loader,Settings2,Ruler,GalleryHorizontalEnd,Play,Pause,VolumeX,Volume1,Volume2,Music2,CircleHelp,RefreshCw,Blend,Trophy,Medal,Feather} from 'lucide'
const icons={Undo2,Redo2,Printer,Search,CheckCheck,Check,ChevronDown,ChevronLeft,ChevronRight,Download,PanelLeft,BookOpen,
X,Plus,Minus,Palette,FileText,Ellipsis,Bookmark,Italic,Bold,Underline,Strikethrough,Highlighter,AlignLeft,AlignRight,
AlignCenter,AlignJustify,ArrowUpDown,List,ListOrdered,IndentDecrease,IndentIncrease,Link2,Image,RemoveFormatting,
Maximize,Minimize,Scan,Images,Save,FolderOpen,BookPlus,Trash2,Pencil,Copy,ArrowUp,ArrowDown,ImagePlus,Eye,
BookMarked,ArrowLeft,ArrowRight,FilePlus2,TextQuote,Clipboard,Scissors,CaseSensitive,ChevronUp,Replace,ReplaceAll,House,
SunDim,SpellCheck,Type,BookOpenText,FileDown,CloudOff,Loader,Settings2,Ruler,GalleryHorizontalEnd,Play,Pause,VolumeX,Volume1,Volume2,Music2,CircleHelp,RefreshCw,Blend,Trophy,Medal,Feather}
export const $=s=>document.querySelector(s)
export const $$=s=>Array.from(document.querySelectorAll(s))
export const esc=t=>String(t??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'})[c])
export function icon(name,size=18){
 if(!name)return ''
 return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name].map(([tag,attr])=>'<'+tag+' '+Object.entries(attr).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')}</svg>`
}
export const chevron=icon('ChevronDown',14)
export function btn(key,img,title,label='',cls='',size=18){
 return `<button type="button" class="${cls}" data-act="${key}" aria-label="${esc(title)}" title="${esc(title)}">${icon(img,size)}${label}</button>`
}
export const themes={
 aero:['Frutiger Aero','9 55 90','133 228 255','10 130 190', '50% 77%','sun'],
 battle:['Warrior','42 14 19','255 163 134','195 64 48','50% 51%','swords'],
 maze:['Labyrinth','25 21 51','199 180 255','135 103 196','50% 25%','moon'],
 quest:['Explorer','14 39 39','171 226 196','64 134 114','50% 54%','compass'],
 abbey:['Devotion','42 25 18','255 211 137','165 103 46','50% 44%','cross'],
 coast:['Lighthouse','15 28 48','164 212 255','72 111 164','50% 52%','moon'],
 forest:['Birch grove','15 39 27','206 233 157','83 137 69','50% 58%','leaf'],
 snow:['Northern lights','17 32 61','168 242 249','56 124 169','50% 53%','snow'],
 meadow:['Poppies at sunset','45 23 39','255 195 157','180 87 69','50% 56%','sun'],
 beach:['Beach','13 47 61','255 218 159','23 136 153','50% 56%','sun'],
 yoga:['Seaside yoga','49 35 61','255 204 181','174 113 155','50% 56%','lotus'],
 millennium:['Y2K evening','38 26 60','255 184 222','162 89 167','50% 72%','disc'],
 hawaii:['Hawaii','7 49 51','130 242 213','12 139 126','50% 55%','leaf'],
 breeze:['Sea breeze','24 57 77','181 237 255','65 151 182','50% 63%','lotus'],
 pearl:['Rose dawn','64 43 66','255 209 211','184 117 151','50% 61%','lotus'],
 lanikai:['Hawaii · Lanikai','13 57 67','179 249 228','33 151 151','50% 62%','sun'],
 snowlight:['Frost','39 48 78','254 222 229','143 134 181','50% 56%','snow'],
 ice:['Frozen lake','21 48 72','177 234 253','89 147 188','50% 56%','snow'],
 waste:['Winter wasteland','12 20 39','189 206 244','85 108 161','50% 53%','moon'],
 dusk:['Twilight on ice','11 32 45','152 212 222','65 119 150','50% 57%','snow'],
 palace:['Desert palace','11 46 53','248 209 141','68 131 133','50% 62%','rosette'],
 diwan:['Vizier’s house','53 28 24','251 208 145','161 83 44','50% 65%','nib'],
 west:['Wild West','51 30 31','255 190 135','183 91 56','50% 57%','mesa'],
 personal:['My wallpaper','29 26 42','216 205 247','129 110 167','50% 50%','moon']
}
export const pastelThemes=['breeze','pearl','lanikai']
export const winterThemes=['snowlight','ice','snow']
export const desertThemes=['palace','diwan','west']
export const nightThemes=['waste','dusk','snow']
export const featured=[...desertThemes,...nightThemes,'ice',...pastelThemes,'snowlight','beach','yoga','millennium','hawaii']
export const blurControl=(id='blur')=>`<label class="blurLine" for="${id}"><span>${icon('Blend',17)} Blur <output for="${id}">0 px</output></span><input id="${id}" data-blur type="range" min="0" max="24" step="1" value="0" aria-label="Wallpaper blur"></label>`
export const shimmerControl=(checked=false)=>`<button role="switch" aria-checked="${checked}" aria-label="Background shimmer" data-act="shimmer" class="shimmerControl">${icon('SunDim',19)}Shimmer<i></i></button>`
const emblems={
 rosette:'<g stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round"><path d="M18 1l4.4 4.4h6.2v6.2L33 16l-4.4 4.4v6.2h-6.2L18 31l-4.4-4.4H7.4v-6.2L3 16l4.4-4.4V5.4h6.2Z"/><path d="M18 6q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10Z" fill="currentColor"/></g>',
 nib:'<g stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" fill="none"><path d="m18 29-9-13 4-10h10l4 10-9 13Zm-6-27h12M18 17v12"/><circle cx="18" cy="15" r="2"/><path d="M4 29h28"/></g>',
 mesa:'<circle cx="23" cy="10" r="5"/><path d="m1 24 6-4 3-10h5l4 11 3 1 4-5h4l5 7zM7 27h22v1H7z"/>',
 lotus:'<g stroke="currentColor" fill="none" stroke-width="1.8" stroke-linejoin="round"><path d="M18 26Q6 16 18 2Q30 16 18 26Zm0 0Q5 26 4 9Q9 10 13 14m5 12q13 0 14-17-5 1-9 5M6 17 1 16Q4 30 18 26Q32 30 35 16l-5 1"/></g>',
 disc:'<g stroke="currentColor" fill="none"><circle cx="18" cy="16" r="13" stroke-width="2"/><circle cx="18" cy="16" r="3" stroke-width="2"/><path d="m8 16 5-1m-4-3 4 1m10 5 5 1m-6 1 4 3" stroke-width="2.6"/></g>',
 moon:'<path d="M22 3a13.3 13.3 0 1 0 8.6 20.3A12.6 12.6 0 0 1 22 3Z"/><path d="m25 6 1.5 4.5L31 12l-4.5 1.5L25 18l-1.6-4.5L19 12l4.4-1.5Z"/>',
 sun:'<circle cx="18" cy="16" r="7"/><path d="M18 1v5m0 20v5M3 16h5m20 0h5M7 5l4 4m14 14 4 4M7 27l4-4M25 9l4-4" fill="none" stroke="currentColor" stroke-width="2"/>',
 compass:'<circle cx="18" cy="16" r="11" fill="none" stroke="currentColor"/><path d="m18 0 3 13 13 3-13 3-3 13-3-13-13-3 13-3Z"/>',
 swords:'<path id="sword" d="M3 1 9 4 25 20 29 16 31 18 27 22 33 28 30 31 24 25 20 29 18 27 22 23 5 7Z"/><use href="#sword" transform="translate(36) scale(-1 1)"/>',
 cross:'<path d="M14 2h8l-2 8 8-2v7l-8-2 2 17h-8l2-17-8 2V8l8 2Z"/>',
 snow:'<path d="M18 0v32M4 8l28 16M4 24 32 8M13 4l5 4 5-4M13 28l5-4 5 4M5 14l6-2-1-6m0 20 1-6-6-2M31 14l-6-2 1-6m0 20-1-6 6-2" stroke="currentColor" stroke-width="2" fill="none"/>',
 leaf:'<path d="M6 28Q-3 9 31 2q2 28-23 27l17-19Z"/>'
}
export function ornament(shape){
 return `<i></i><b></b><svg width="32" height="28" viewBox="0 0 36 32" fill="currentColor">${emblems[shape]}</svg><b></b><i></i>`
}
export const themeCard=(key,active)=>`<button data-act="theme:${key}" class="sample${active===key?' selected':''}" aria-pressed="${active===key}"><img alt="" style="object-position:${themes[key][4]}"><span>${themes[key][0]}</span>${active===key?'<i>'+icon('Check',15)+'</i>':''}</button>`
const sep='<em></em>'
const dd=(key,label,title)=>btn(key,null,title,'<span>'+label+'</span>'+chevron,'dropdown '+key)
const actions=[
 ['bold','Bold','Bold · Ctrl+B'],['italic','Italic','Italic · Ctrl+I'],['underline','Underline','Underline · Ctrl+U'],['strike','Strikethrough','Strikethrough'],
 ['color',null,'Text color','<b>A</b>'+chevron,'pigment'],['highlight','Highlighter','Highlight color',chevron,'pigment'],[],
 ['left','AlignLeft','Align left'],['center','AlignCenter','Center'],['right','AlignRight','Align right'],['justify','AlignJustify','Justify'],
 ['lines','ArrowUpDown','Line spacing',chevron,'lines'],[],
 ['bulletList','List','Bulleted list'],['orderedList','ListOrdered','Numbered list'],
 ['outdent','IndentDecrease','Decrease indent'],['indent','IndentIncrease','Increase indent'],[],
 ['link','Link2','Link · Ctrl+K'],['image','Image','Insert image'],['clear','RemoveFormatting','Clear formatting']
]
const stars='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C13.5 9.5 14.5 10 23 12 14.5 13.8 13.5 14.5 12 24 10.5 14.5 9.5 13.8 1 12 9.5 10 10.5 9.5 12 0Z"/></svg>'
export function mount(){
 $('#app').innerHTML=`
 <div id="wall" aria-hidden="true"><div id="scenery"></div><canvas id="shimmer" hidden></canvas></div>
 <header>
 <div class="topgroup"><button class="brand" data-act="library" title="My books">${window.quill}Pero <small>Studio</small></button>
 <nav>${['File','Edit','Insert','Format','View'].map((m,i)=>btn('menu'+i,null,m,m)).join('')}</nav></div>
 <div class="booktitle"><button data-act="books"><span id="bookname"></span>${chevron}</button><button data-act="save" id="saved" title="Saved">${icon('CheckCheck',19)}</button></div>
 <div class="topgroup right">${btn("awards","Trophy","Achievements","","awardButton",18)}${btn('guide','CircleHelp','Quick tour and writing prompts · F1','<span>Guide</span>','help',18)}${btn('search','Search','Find and replace · Ctrl+F','', '',20)}${sep}
 ${btn('themes',null,'Appearance','<i class="wheel"></i><span>Themes</span>','showthemes')}
 ${btn('export','Download','Export book','<span>Export</span>'+chevron,'export',17)}</div>
 </header>
 <div id="toolbar"><div class="belt">
 ${btn('toc','PanelLeft','Contents')}${sep}${btn('undo','Undo2','Undo · Ctrl+Z')}${btn('redo','Redo2','Redo · Ctrl+Y')}${btn('print','Printer','Print · Ctrl+P')}${sep}
 ${dd('block','Normal','Paragraph style')}${dd('font','Tiny5','Font')}${dd('size','16','Font size in points')}${sep}
 ${actions.map(a=>a.length?btn(...a):sep).join('')}</div>
 ${btn('focus','Scan','Focus mode · F9','<span>Focus</span>','focusbtn',19)}</div>
 <main>
 <div id="scroll"><div id="manuscript">
 <div id="ruler" title="Page margins"><div id="ticks">${Array.from({length:20},(_,i)=>'<small>'+(i+1)+'</small>').join('')}</div><i data-edge="left"></i><i data-edge="right"></i></div>
 <article>
 <div class="frame"><i>${stars}</i><i>${stars}</i><i>${stars}</i><i>${stars}</i></div>
 <button data-act="bookmark" id="ribbon">${stars}</button>
 <div id="chapterlabel"></div>
 <h1 id="chaptername" role="textbox" aria-label="Chapter title" contenteditable="plaintext-only" spellcheck="false"></h1>
 <div id="ornament" aria-hidden="true"></div>
 <div id="page"></div>
 </article>
 </div></div>
 <aside id="toc" class="glass">
 <h2>${icon('BookOpen',20)}Contents${btn('toc','X','Hide contents')}</h2>
 <div id="chapters"></div>
 ${btn('newchapter','Plus','New chapter','New chapter','panelbottom')}
 </aside>
 <aside id="themes" class="glass">
 <h2>${icon('Palette',20)}Appearance${btn('themes','X','Hide appearance')}</h2>
 <div id="samples"></div>
 ${blurControl()}
 ${shimmerControl()}
 ${btn('gallery','Images','Wallpaper gallery','<span>All wallpapers</span>'+icon('ChevronRight',16),'panelbottom')}
 </aside>
 ${btn('focus','Minimize','Leave focus mode · Esc','Exit','leave glass')}
 <div id="finding" class="glass" hidden>
 <div>${icon('Search',17)}<input id="query" placeholder="Find in chapter" aria-label="Find in chapter"><small id="hits"></small>${btn('case','CaseSensitive','Match case')}${btn('prev','ChevronUp','Previous')}${btn('next','ChevronDown','Next')}${btn('search','X','Close search')}</div>
 <div><input id="replacement" placeholder="Replace with" aria-label="Replace with">${btn('replace','Replace','Replace','Replace')}${btn('replaceall','ReplaceAll','Replace all','All')}</div></div>
 </main>
 <footer><button data-act="toc">${icon('FileText',16)}<span id="chaptercount"></span></button>${sep}<button data-act="stats" id="words"></button>${sep}<button data-act="stats" id="chars"></button>
 <div class="spacer"></div>
 <div id="player" role="group" aria-label="Background music">
 <button id="listen" aria-label="Play music"><i id="transport"></i></button>
 <button data-act="playlist" title="Choose music for this wallpaper" aria-label="Choose music for this wallpaper">${icon('Music2',15)}<span id="track"></span>${icon('ChevronDown',13)}</button>
 <button id="mute" aria-label="Mute"></button>
 <input id="volume" type="range" min="0" max="100" step="1" value="36" aria-label="Music volume">
 </div>
 <div class="spacer" id="playerEnd"></div><button data-act="spell" id="language">${icon('BookOpenText',17)}Spelling</button>${sep}
 ${btn('less','Minus','Zoom out','', '',16)}<input type="range" id="zoom" min="60" max="200" step="5" aria-label="Zoom">${btn('more','Plus','Zoom in','','',16)}
 <button data-act="normal" title="Reset zoom" id="percent"></button>${sep}${btn('fullscreen','Maximize','Full screen · F11','','',17)}</footer>
 <div id="popup" class="glass" hidden></div>
 <dialog id="guide" aria-labelledby="guideTitle"></dialog>
 <dialog id="modal" class="glass"></dialog>
 <div id="toast" class="glass" hidden role="status"></div>
 <input type="file" id="upload" hidden>
 `
}
