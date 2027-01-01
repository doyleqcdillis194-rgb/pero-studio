import titles from './tracks.json'
import {$,icon} from './ui'

// Only decode the current song, on demand. A muted player never starts on launch.
export function music(ui,save,notify){
 const box=$('#player'),play=$('#listen'),mute=$('#mute'),level=$('#volume'),label=$('#track')
 let ctx,gate,bus,voice,theme,resumeAt=0,playing=false,loading=false,generation=0,sleep
 const retiring=new Set()
 const volume=()=>Math.min(100,Math.max(0,Number(ui.volume??36)))
 function refresh(){
  const title=titles[theme],v=volume(),off=!v||ui.muted
  box.dataset.song=theme
  box.dataset.state=playing?loading?'loading':'playing':'paused'
  $('#transport').innerHTML=icon(playing?'Pause':'Play',13)
  label.textContent=title
  play.title=(playing?'Pause':'Play')+' music · '+title
  play.setAttribute('aria-label',play.title)
  mute.title=off?'Unmute':'Mute'
  mute.setAttribute('aria-label',mute.title)
  mute.innerHTML=icon(off?'VolumeX':v<50?'Volume1':'Volume2',17)
  level.value=off?0:v
  level.title='Volume · '+level.value+'%'
  level.setAttribute('aria-valuetext',level.value+'%')
  if(bus)bus.gain.setTargetAtTime(off?0:v/100,ctx.currentTime,.032)
 }
 function retire(seconds){
  if(!voice)return
  const {source,fader}=voice,now=ctx.currentTime
  fader.gain.cancelAndHoldAtTime(now)
  fader.gain.linearRampToValueAtTime(0,now+seconds)
  retiring.add(source)
  source.stop(now+seconds+.01)
  voice=null
 }
 async function start(){
  const token=++generation,key=theme
  loading=true
  clearTimeout(sleep)
  try{
   if(!ctx){
    ctx=new AudioContext({latencyHint:'playback',sampleRate:48000})
    gate=ctx.createGain();gate.connect(ctx.destination)
    bus=ctx.createGain();bus.gain.value=0;bus.connect(gate)
   }
   refresh()
   await ctx.resume()
   if(token!==generation)return
   const data=document.getElementById('audio-'+key).textContent
   const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(data):Uint8Array.from(atob(data),c=>c.charCodeAt(0))
   const buffer=await ctx.decodeAudioData(bytes.buffer)
   if(token!==generation)return
   const source=ctx.createBufferSource(),fader=ctx.createGain()
   source.buffer=buffer;source.loop=true
   source.connect(fader);fader.connect(bus)
   source.onended=()=>{retiring.delete(source);source.disconnect();fader.disconnect()}
   const now=ctx.currentTime,transition=voice?1.75:.55
   fader.gain.setValueAtTime(0,now)
   fader.gain.linearRampToValueAtTime(1,now+transition)
   gate.gain.cancelAndHoldAtTime(now)
   gate.gain.linearRampToValueAtTime(1,now+.22)
   source.start(now,resumeAt)
   retire(transition)
   voice={source,fader,origin:now-resumeAt,key}
   loading=false;refresh()
  }catch(e){
   if(token!==generation)return
   pause()
   notify('Music playback failed. Check your audio output device.',4500)
   console.error(e)
  }
 }
 function pause(){
  ++generation
  if(voice?.key===theme)resumeAt=(ctx.currentTime-voice.origin)%voice.source.buffer.duration
  playing=false;loading=false
  if(ctx&&gate){
   gate.gain.cancelAndHoldAtTime(ctx.currentTime)
   gate.gain.linearRampToValueAtTime(0,ctx.currentTime+.22)
   for(const source of retiring)source.stop(ctx.currentTime+.23)
  }
  retire(.22);refresh()
  // Stop using the output device once the short fade is complete.
  sleep=setTimeout(()=>{if(!playing&&ctx?.state==='running')ctx.suspend().catch(()=>{})},500)
 }
 play.onclick=()=>{
  if(playing)return pause()
  if(ui.muted||volume()===0){ui.muted=false;ui.volume=volume()||36;save()}
  playing=true;start()
 }
 mute.onclick=()=>{
  ui.muted=volume()>0&&!ui.muted
  ui.volume=volume()||36
  refresh();save()
 }
 let writing
 level.onpointerdown=()=>{writing=document.activeElement?.isContentEditable?document.activeElement:null}
 level.onpointerup=()=>{writing?.focus({preventScroll:true});writing=null}
 level.onpointercancel=()=>{writing=null}
 level.oninput=()=>{ui.volume=+level.value;ui.muted=false;refresh()}
 level.onchange=save
 return key=>{
  if(theme===key)return
  theme=key;resumeAt=0;refresh()
  if(playing)start()
 }
}
