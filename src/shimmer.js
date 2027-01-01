// Positions are in fractions of the uncropped painting. Only the light moves.
const cream='#ffefbf', opal='#d4f7ff', amber='#ffbc63', rose='#ffbbd9'
const scenes={
  waste(s){
    s.glow(.093,.524,.071,opal,.23,10)
  },
  dusk(s){
    s.glow(.174,.609,.133,rose,.104,10)
    s.glow(.149,.746,.079,rose,.096,9)
  },
  palace(s){
    s.glow(.043,.458,.105,cream,.28,9)
    s.glow(.907,.732,.077,amber,.56,4.7)
    s.glow(.907,.934,.062,amber,.27,5)
    s.reflections(.047,.836,.201,.862,37)
  },
  diwan(s){
    s.glow(.032,.534,.067,amber,.66,4.6)
    s.glow(.041,.791,.048,amber,.26,4.7)
    s.glow(.877,.368,.099,cream,.18,8)
  },
  west(s){
    s.glow(.189,.571,.116,amber,.105,9.5)
  },
  breeze(s){
    s.reflections(.004,.537,.37,.622,85)
    s.reflections(.006,.62,.208,.746,49)
    s.reflections(.707,.55,.831,.662,17)
    s.reflections(.961,.542,.999,.642,9)
    s.glow(.092,.565,.104,opal,.19,8.5)
  },
  pearl(s){
    s.glow(.858,.508,.097,cream,.37,8.3)
    s.glow(.855,.696,.069,cream,.23,7.6)
    s.reflections(.836,.568,.881,.772,62)
    s.reflections(.769,.611,.993,.756,30)
    s.reflections(.826,.853,.85,.972,14)
    s.reflections(.004,.587,.061,.678,15)
    s.reflections(.161,.582,.283,.681,19)
  },
  lanikai(s){
    s.glow(.076,.489,.097,opal,.21,8.1)
    s.reflections(.002,.447,.261,.515,76)
    s.reflections(.057,.506,.327,.588,50)
    s.reflections(.714,.464,.996,.639,58)
    s.reflections(.752,.652,.997,.802,51)
  },
  snowlight(s){
    s.glow(.906,.574,.127,cream,.36,9)
    s.glow(.087,.504,.073,rose,.12,7.5)
  },
  ice(s){
    s.reflections(.006,.711,.157,.793,59)
    s.reflections(.826,.64,.965,.692,15)
    s.glow(.11,.773,.087,opal,.19,7)
  },
  beach(s){
    s.reflections(.06,.445,.29,.50,22)
    s.reflections(.50,.45,.99,.65,95)
    s.reflections(.825,.65,.995,.812,54)
    s.reflections(.69,.46,.756,.807,55)
    s.glow(.724,.548,.105,cream,.32)
    s.sparks([[.071,.462],[.16,.495],[.152,.904],[.89,.715],[.972,.84],[.864,.61],[.73,.516]],cream)
  },
  yoga(s){
    s.glow(.159,.447,.113,amber,.44)
    s.glow(.159,.616,.092,cream,.26)
    s.glow(.956,.823,.055,amber,.70,3.8)
    s.glow(.956,.91,.047,amber,.35,4.2)
    s.reflections(.125,.488,.192,.795,88)
    s.reflections(.18,.528,.865,.698,55)
    s.reflections(.82,.519,.99,.643,15)
    s.sparks([[.157,.62],[.176,.737],[.935,.866],[.85,.855]],cream)
  },
  millennium(s){
    s.glow(.045,.413,.136,'#81aaff',.46,7.8)
    s.glow(.905,.531,.121,amber,.37)
    s.glow(.913,.727,.073,rose,.47)
    s.glow(.913,.868,.079,amber,.38)
    s.glow(.789,.193,.025,amber,.46)
    s.sparks([[.036,.501],[.084,.433],[.187,.812],[.222,.839],[.303,.93],[.985,.225],[.97,.297],[.91,.735],[.785,.85],[.935,.882]],opal)
  },
  hawaii(s){
    s.reflections(.221,.542,.992,.632,81)
    s.reflections(.233,.616,.884,.78,108)
    s.reflections(.44,.801,.766,.89,32)
    s.reflections(.811,.687,.925,.729,20)
    s.sparks([[.063,.327],[.063,.915],[.113,.964],[.193,.663],[.853,.704],[.93,.607],[.964,.838],[.834,.831]],cream)
    s.glow(.06,.474,.108,cream,.22)
  },
  maze(s){
    s.glow(.924,.109,.149,cream,.34,9)
    s.glow(.143,.366,.069,amber,.4)
    s.glow(.435,.49,.038,amber,.39)
    s.sparks([[.167,.644],[.025,.764],[.119,.825],[.19,.592],[.176,.964],[.873,.738],[.956,.586],[.917,.886],[.804,.822],[.781,.212]],'#ffe0b9')
  },
  battle(s){
    s.glow(.58,.373,.161,'#ff8b38',.43)
    s.dust(.02,.58,.98,.997,46,'#ff903b',1.8)
    s.glow(.12,.88,.084,'#ff873a',.26)
  },
  aero(s){
    s.glow(.826,.052,.175,cream,.44)
    s.reflections(.315,.703,.994,.787,97)
    s.sparks([[.055,.392],[.124,.197],[.112,.465],[.075,.881],[.19,.785],[.885,.976],[.92,.74],[.969,.55],[.934,.21],[.846,.459],[.994,.825]],opal)
  },
  quest(s){
    s.reflections(.491,.66,.784,.765,60)
    s.glow(.092,.562,.12,amber,.28)
  },
  forest(s){
    s.reflections(.34,.628,.71,.803,83)
    s.glow(.288,.16,.25,cream,.29)
    s.sparks([[.111,.817],[.018,.698],[.178,.486],[.904,.678],[.989,.74],[.867,.821]],cream)
  },
  abbey(s){
    s.glow(.814,.286,.19,'#ffcb7a',.37)
    for(const [x,y] of [[.028,.698],[.058,.624],[.106,.738],[.93,.794],[.951,.749]])s.glow(x,y,.061,amber,.67,3.2)
  },
  coast(s){
    s.glow(.123,.27,.11,cream,.81,6.8)
    s.glow(.771,.148,.086,opal,.37)
    s.reflections(.253,.602,.88,.807,79)
    s.reflections(.101,.8,.821,.971,45)
    s.sparks([[.069,.359],[.124,.272],[.186,.735],[.895,.735],[.77,.172],[.891,.894],[.116,.942]],opal)
  },
  snow(s){
    s.glow(.155,.148,.11,opal,.31)
    s.glow(.874,.745,.059,amber,.63)
    s.glow(.61,.313,.203,'#5fffd2',.22)
    s.dust(.01,.02,.99,.97,54,opal,-1)
    s.sparks([[.17,.77],[.129,.855],[.94,.859],[.84,.93],[.198,.652]],opal)
  },
  meadow(s){
    s.glow(.117,.424,.159,amber,.44)
    s.fireflies()
    s.sparks([[.031,.662],[.185,.915],[.832,.669],[.926,.821]],cream)
  },
  personal(){}
}

const cache=new Map()
function softLight(color){
  if(cache.has(color))return cache.get(color)
  const sprite=document.createElement('canvas')
  sprite.width=sprite.height=128
  const g=sprite.getContext('2d')
  const grad=g.createRadialGradient(64,64,0,64,64,64)
  grad.addColorStop(0,color)
  grad.addColorStop(.21,color+'94')
  grad.addColorStop(.54,color+'38')
  grad.addColorStop(1,color+'00')
  g.fillStyle=grad
  g.fillRect(0,0,128,128)
  cache.set(color,sprite)
  return sprite
}
const tau=2*Math.PI
let release
export function shimmer(canvas,theme,on){
  release?.()
  canvas.hidden=!on
  if(!on)return
  const ctx=canvas.getContext('2d',{alpha:true})
  const lights=[]
  let seed=187+theme.length
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function add(type,x,y,size,color,alpha,period,drift=0){
    lights.push({type,x,y,size,color,alpha,period,drift,phase:random()*tau,halo:softLight(color)})
  }
  function scatter(x,y,x2,y2,n,fn){
    for(let i=0;i<n;i++)fn(x+random()*(x2-x),y+random()*(y2-y))
  }
  // Match the small glowing dots of the poppy meadow, including its initial positions.
  function goldDot(x,y){
    add('dust',x,y,.72+random()*1.23,'#ffe69f',.52+random()*.46,5.4+random()*6,1)
  }
  function fireflies(){
    scatter(.006,.255,.99,.985,142,(x,y)=>{
      if(theme==='breeze'&&x>.83&&x<.97&&y>.39&&y<.71)return
      if(theme==='pearl'&&x>.05&&x<.155&&y>.44&&y<.68)return
      goldDot(x,y)
    })
  }
  ;(scenes[theme]||scenes.personal)({
    fireflies,
    glow:(x,y,r,c,a,p=6.5)=>add('glow',x,y,r,c,a,p+random()*1.5),
    dust:(x,y,x2,y2,n,c,d=1)=>scatter(x,y,x2,y2,n,(u,v)=>add('dust',u,v,.72+random()*1.23,c,.52+random()*.46,5.4+random()*6,d)),
    reflections:(x,y,x2,y2,n)=>scatter(x,y,x2,y2,Math.ceil(n/10),goldDot),
    sparks:(points,c)=>points.forEach(([x,y])=>add('star',x,y,4.4+random()*4.1,c,.9,4.2+random()*5))
  })
  if(theme!=='meadow')fireflies()
  let width,height,scale,dx,dy,w,h,frame,prev=-100
  const ratio=16/9
  const scene=document.getElementById('scenery')
  function resize(){
    width=canvas.clientWidth;height=canvas.clientHeight
    const px=Math.min(1.5,devicePixelRatio)
    canvas.width=Math.round(width*px);canvas.height=Math.round(height*px)
    ctx.setTransform(px,0,0,px,0,0)
    const sw=scene.clientWidth,sh=scene.clientHeight
    w=Math.max(sw,sh*ratio);h=w/ratio
    const anchor=parseFloat(scene.style.backgroundPositionX)/100
    const vertical=parseFloat(scene.style.backgroundPositionY)/100
    dx=scene.offsetLeft+(sw-w)*(Number.isFinite(anchor)?anchor:.5)
    dy=scene.offsetTop+(sh-h)*(Number.isFinite(vertical)?vertical:.5)
    scale=Math.max(.78,Math.min(1.45,w/1500))
    prev=-100
  }
  function paint(now){
    frame=requestAnimationFrame(paint)
    if(now-prev<1000/30-1)return
    prev=now
    const time=now/1000
    ctx.clearRect(0,0,width,height)
    for(const a of lights){
      let x=dx+w*a.x,y=dy+h*a.y
      const angle=time*tau/a.period+a.phase
      const pulse=.5+.5*Math.sin(angle)
      const glow=a.type==='glow'
      const radius=glow?a.size*w:32
      if(x<-radius||x>width+radius||y<-radius||y>height+radius)continue
      if(glow){
        ctx.globalAlpha=a.alpha*(.2+.8*pulse)
        ctx.drawImage(a.halo,x-radius,y-radius,radius*2,radius*2)
        continue
      }
      const star=a.type==='star'
      const opacity=a.alpha*pulse**(star?5:2)
      if(opacity<.02)continue
      const r=a.size*scale*(.48+.52*pulse)
      if(!star){
        x+=Math.cos(angle*.52+a.phase)*12*scale
        y+=Math.cos(angle)*14*scale*a.drift
      }
      const lightRadius=r*(star?2.3:6)
      ctx.globalAlpha=opacity*.68
      ctx.drawImage(a.halo,x-lightRadius,y-lightRadius,lightRadius*2,lightRadius*2)
      ctx.globalAlpha=opacity
      ctx.fillStyle=star?'#fffef7':a.color
      ctx.beginPath()
      if(star){
        ctx.moveTo(x,y-r)
        ctx.quadraticCurveTo(x+.09*r,y-.1*r,x+.87*r,y)
        ctx.quadraticCurveTo(x+.09*r,y+.1*r,x,y+r)
        ctx.quadraticCurveTo(x-.09*r,y+.1*r,x-.87*r,y)
        ctx.quadraticCurveTo(x-.09*r,y-.1*r,x,y-r)
      }else ctx.arc(x,y,r,0,tau)
      ctx.fill()
    }
  }
  const obs=new ResizeObserver(resize)
  obs.observe(canvas);obs.observe(scene)
  resize()
  paint(performance.now())
  release=()=>{
    cancelAnimationFrame(frame)
    obs.disconnect()
    ctx.clearRect(0,0,width,height)
    release=null
  }
}
