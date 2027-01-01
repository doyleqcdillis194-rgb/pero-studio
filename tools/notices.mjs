import fs from 'node:fs'
import {homedir} from 'node:os'
const lock=JSON.parse(fs.readFileSync('package-lock.json','utf8')).packages
let notices=['Pero Studio · Third-party components',fs.readFileSync('node_modules/@fontsource/tiny5/LICENSE','utf8')]
for(const [folder,pkg] of Object.entries(lock)){
 if(!folder||pkg.dev||!fs.existsSync(folder))continue
 const name=folder.split('node_modules/').pop()
 const license=fs.readdirSync(folder).find(name=>/^licen[cs]e(\.md|\.txt|\.markdown)?$/i.test(name))
 notices.push([name+' '+pkg.version,pkg.license,license?fs.readFileSync(folder+'/'+license,'utf-8'):'https://www.npmjs.com/package/'+name].join('\n'))
}
for(const [folder,files] of [
 ['microsoft.web.webview2/1.0.4443.33',['LICENSE.txt','NOTICE.txt']],
 ['microsoft.netcore.app.runtime.win-x64/10.0.5',['LICENSE.TXT','THIRD-PARTY-NOTICES.TXT']],
 ['microsoft.windowsdesktop.app.runtime.win-x64/10.0.5',['LICENSE']]]){
 for(const f of files){
 const path=homedir()+'/.nuget/packages/'+folder+'/'+f
 if(fs.existsSync(path))notices.push(folder+'\n'+fs.readFileSync(path,'utf8'))
 }
}
fs.writeFileSync('dist/Notices.txt',notices.join('\n\n------------------------------------------------------\n\n'))
