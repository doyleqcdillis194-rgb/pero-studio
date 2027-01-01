import {build} from 'esbuild'
import {readFileSync as read, writeFileSync as write, readdirSync} from 'node:fs'
import {Resvg} from '@resvg/resvg-js'
import ico from 'png-to-ico'
import {mkdirSync} from 'node:fs'
mkdirSync('dist',{recursive:true})
const b64=path=>read(path).toString('base64')
const pics=Object.fromEntries(readdirSync('assets/themes').filter(f=>f.endsWith('.webp')).map(f=>[f.slice(0,-5),'data:image/webp;base64,'+b64('assets/themes/'+f)]))
const thumbs=Object.fromEntries(Object.keys(pics).map(k=>[k,'data:image/webp;base64,'+b64('assets/thumbs/'+k+'.webp')]))
const tracks=JSON.parse(read('src/tracks.json','utf8'))
if(Object.keys(pics).length!==23||Object.keys(tracks).length!==23||Object.keys(pics).some(k=>!Object.hasOwn(tracks,k)))throw Error('Missing wallpaper or soundtrack')
const audio=Object.keys(tracks).map(key=>'<script type="application/octet-stream" id="audio-'+key+'">'+b64('assets/music/'+key+'.mp3')+'</script>').join('')
const logo=read('assets/quill.svg','utf8')
const sizes=[16,24,32,48,64,128,256].map(value=>new Resvg(logo,{fitTo:{mode:'width',value}}).render().asPng())
write('desktop/Pero.ico',await ico(sizes))
const bundle=await build({entryPoints:['src/app.js'],target:'chrome120',bundle:true,write:false,platform:'browser',minify:true,legalComments:'eof',define:{'process.env.NODE_ENV':'"production"'}})
const font=read('node_modules/@fontsource/tiny5/400.css','utf8').replace(/url\(\.\/(files\/[^)]+)\)/g,(_,path)=>'url(data:font/woff2;base64,'+b64('node_modules/@fontsource/tiny5/'+path)+')')
const css=font+read('src/style.css','utf8')
const html=`<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, interactive-widget=resizes-content">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src data: blob:; base-uri 'none'; form-action 'none'">
<title>Pero Studio</title><link rel="icon" href="data:image/png;base64,${sizes[3].toString('base64')}"><style>${css}</style></head>
<body><div id="app"></div><script>window.thumbs=${JSON.stringify(thumbs)};window.pictures=${JSON.stringify(pics)};window.quill=${JSON.stringify(logo)};</script>
${audio}<script>${bundle.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}</script></body></html>`
write('dist/PeroStudio.html',html)
console.log('Pero Studio • '+Math.ceil(html.length/1024)+' KB')
