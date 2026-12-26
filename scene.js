const $=s=>document.querySelector(s),home=$('#home')
const stage=(()=>{
 const world=$('#world'),canvas=$('#art'),ctx=canvas.getContext('2d'),sprite=new Image()
 const {sin,cos,PI,abs,max,min}=Math, tau=PI*2, w=1672,h=941
 let seed=349
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i))
 const stars=many(162,()=>[rand()*w,rand()*555,rand()*8,rand()*1.6+.5])
 const motes=many(51,()=>[rand()*w,rand()*280,rand()*6])
 const stalks=many(83,i=>[118+i*11,35+rand()*max(28,195-abs(i-60)*4),rand()*3,rand()*50+24])
 const dust=many(28,()=>[rand(),rand(),rand()])
 let small=false,low=false,active=-1,start=false,mx=0,my=0,x=0,y=0,pose=0,night=0
 let now=()=>performance.now()/1000,last=now(),greet=0,cheer=0,leave=0,over=false,glimmer=0,near=0,shot=now()+23
 let live=true,frame=0,tick=0,stamp=now()
 function resize(){
 const r=$('#scene').getBoundingClientRect()
 small=matchMedia('(max-aspect-ratio:11/10),(max-width:760px)').matches
 let k=max(r.width/w,r.height/h,small?r.width/990:0)*1.035
 let left=(r.width-w*k)*(small?.96:.71),top=(r.height-h*k)*.43
 if(small)top=min(0,max(top,-.055*h*k))
 Object.assign(world.style,{width:w*k+'px',height:h*k+'px',left:left+'px',top:top+'px'})
 const d=min(1.45,k*devicePixelRatio)
 canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0)
 }
 function ellipse(a,b,r,z,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(a,b,r,z,0,0,tau);ctx.fill()}
 function glow(a,b,r,alpha,c='255,186,92'){
 if(alpha<=0)return
 const g=ctx.createRadialGradient(a,b,0,a,b,r)
 g.addColorStop(0,'rgba('+c+','+min(1,alpha)+')');g.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=g;ctx.fillRect(a-r,b-r,r*2,r*2)
 }
 function light(a,b,r,alpha){
 ctx.save();ctx.translate(a,b);ctx.globalAlpha=min(1,alpha);ctx.fillStyle='#fff1c4';ctx.beginPath()
 for(let i=0;i<4;i++){ctx.rotate(PI/2);ctx.moveTo(0,-r);ctx.quadraticCurveTo(.09*r,-.08*r,r,0);ctx.lineTo(0,0)}
 ctx.fill();ctx.restore()
 }
 // Bake longitude/latitude maps once. The visible hemisphere samples a new
 // longitude each frame, while lighting stays in the moon's coordinate system.
 const planets=[[244,182,124],[239,126,91],[152,187,236],[235,177,94],[199,137,177]].map((rgb,i)=>{
  const size=72, surface=document.createElement('canvas')
  surface.width=surface.height=size
  const pen=surface.getContext('2d'), pixels=pen.createImageData(size,size)
  const points=[], map=new Float32Array(256*128)
  for(let v=0;v<128;v++)for(let u=0;u<256;u++){
   const a=u*tau/256,b=v*PI/128
   const swirl=sin(a*3+b*7+i)+.45*sin(a*7-b*13)
   const band=b*(14+i)+swirl*.75
   const storm=Math.exp(-((1-cos(a-2))*19+(b-1.32)**2*70))
   map[v*256+u]=.97+.11*sin(band)+.07*cos(band*2.3)+.105*sin(5*a+swirl*1.3)-.46*storm+.04*sin(39*a+v)
  }
  for(let k=0;k<size*size;k++){
   const x=(k%size+.5)*2/size-1,y=(Math.floor(k/size)+.5)*2/size-1
   if(x*x+y*y>=1)continue
   const z=Math.sqrt(1-x*x-y*y)
   points.push([4*k,x,y,z,Math.atan2(x,z)*256/tau,Math.floor(Math.acos(y)*128/PI)*256,(1-z)**4])
  }
  return (r,t,lx,ly)=>{
   const tilt=[-.36,.43,-.2,-.36,.62][i],c=cos(tilt),s=sin(tilt)
   const dx=lx*c+ly*s,dy=ly*c-lx*s, shift=t*[18,23,-16,20,26][i]+i*43
   const out=pixels.data
   for(const [k,x,y,z,u,v,rim] of points){
    const light=max(0,.78*(x*dx+y*dy)+.62*z)
    const a=u+shift,j=Math.floor(a),frac=a-j
    const albedo=map[v+(j&255)]*(1-frac)+map[v+((j+1)&255)]*frac
    const energy=albedo*(.25+.85*light), shine=68*light**5+rim*115
    out[k]=rgb[0]*energy+shine+15
    out[k+1]=rgb[1]*energy+shine*.91+19
    out[k+2]=rgb[2]*energy+shine*.62+43
    out[k+3]=255
   }
   pen.putImageData(pixels,0,0)
   ctx.save();ctx.rotate(tilt)
   function ring(front){
    if(i!==0&&i!==3)return
    for(const [width,color] of [[.2,'#eda55a88'],[.085,'#ffe4aa']]){
     ctx.lineWidth=r*width;ctx.strokeStyle=color
     ctx.beginPath();ctx.ellipse(0,0,r*1.69,r*.39,0,front?0:PI,front?PI:tau);ctx.stroke()
    }
   }
   ring(false);ctx.drawImage(surface,-r,-r,r*2,r*2);ring(true);ctx.restore()
  }
 })
 const crescent=new Path2D('M1146 191 C1269 136 1394 278 1336 379 C1283 491 1130 471 1095 370 C1160 474 1303 386 1275 273 Q1251 172 1146 191Z')
 const focus=[0,0,0,0,0]
 function moonlight(t){
  const pulse=(.5+.5*sin(t*.7))*.36+glimmer*.75
  ctx.save();ctx.globalCompositeOperation='screen'
  for(const [a,b,r,k] of [[1330,506,109,.34],[1150,659,135,.28],[1030,137,130,.23],[970,751,135,.31],[580,652,196,.24],[1162,550,67,.18],[1520,222,88,.22]]){
   glow(a,b,r,pulse*k,'255,172,78')
  }
  ctx.restore()
 }
 // Seamless translucent cloud banks, with slower, smaller billows in the distance.
 function mist(seed){
  const layer=document.createElement('canvas')
  layer.width=768;layer.height=150
  const brush=layer.getContext('2d')
  for(let i=0;i<260;i++){
   const x=rand()*768,y=78+sin(x*tau/384+seed)*13+rand()*24,r=12+rand()*37
   for(const a of [x-768,x,x+768]){
    if(a+r<0||a-r>768)continue
    const g=brush.createRadialGradient(a,y-r*.38,1,a,y,r)
    g.addColorStop(0,'rgba(255,202,165,.19)');g.addColorStop(.48,'rgba(156,167,224,.13)');g.addColorStop(1,'rgba(94,110,188,0)')
    brush.fillStyle=g;brush.fillRect(a-r,y-r,r*2,r*2)
   }
  }
  return layer
 }
 const banks=[mist(2),mist(4)]
 let drift=0
 const cloudBands=[[0,630,458,290,87,2,.22],[0,378,553,516,114,3.7,.25],[1,180,616,762,133,6,.32],[0,0,733,851,181,9,.26]].map(([j,x,y,width,height,speed,alpha])=>{
  const layer=document.createElement('canvas')
  layer.width=width;layer.height=height
  const pen=layer.getContext('2d'),fade=pen.createLinearGradient(0,0,width,0)
  fade.addColorStop(0,'transparent');fade.addColorStop(.22,'black');fade.addColorStop(.78,'black');fade.addColorStop(1,'transparent')
  return t=>{
   const span=Math.round(width*1.32),offset=drift*speed%span
   pen.clearRect(0,0,width,height)
   pen.globalCompositeOperation='source-over'
   for(const dx of [-offset,span-offset])pen.drawImage(banks[j],dx,0,span+1,height)
   pen.globalCompositeOperation='destination-in';pen.fillStyle=fade;pen.fillRect(0,0,width,height)
   ctx.globalAlpha=alpha
   ctx.drawImage(layer,x,y+sin(.24*t+j)*4)
  }
 })
 function clouds(t){
  ctx.save();ctx.globalCompositeOperation='screen'
  for(const bank of cloudBands)bank(t)
  ctx.restore()
 }
 function ivy(t,wind){
  ctx.save()
  for(const [a,b,r] of [[1486,124,.85],[1503,161,.62],[1540,267,.9],[1528,491,.84],[1517,546,.8],[1504,587,1.07],[1456,805,1.1],[1404,838,.84]]){
   const wave=sin(t*1.8+a)*.16+wind*.26+gust(t+b/790)*.25
   ctx.save();ctx.translate(a,b);ctx.rotate(-.6+wave);ctx.scale(r,r)
   ctx.strokeStyle='#876044';ctx.lineWidth=1.3
   ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-8,1,-15,6);ctx.stroke()
   ctx.translate(-15,6);ctx.rotate(-wave*.6)
   ctx.fillStyle='#b77639';ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-14,-5,-20,10);ctx.quadraticCurveTo(-7,13,0,0);ctx.fill()
   ctx.fillStyle='#ffcd82';ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(-14,-5,-20,10);ctx.quadraticCurveTo(-15,3,0,0);ctx.fill()
   ctx.restore()
  }
  ctx.restore()
 }
 function orbit(t,dt){
 focus.forEach((v,i)=>focus[i]+=((active===i?1:0)-v)*(1-Math.exp(-dt*9)))
 const move=leave?min(1,(now()-leave)*1.55):0
 const paths=[[-.28,358,115],[.26,330,75],[-.68,239,114]]
 for(let side of [0,1]){
 ctx.save()
 if(!side){
  const mask=new Path2D();mask.rect(-1,-1,w+2,h+2);mask.addPath(crescent);ctx.clip(mask,'evenodd')
 }
 if(side===1){
 ctx.save();ctx.globalCompositeOperation='screen'
 glow(1269,319,231,.15+.08*sin(t*.7)+glimmer*.51+move*.8)
 glow(1197,315,75,.12+glimmer*.44);light(1197,315,24+7*sin(t*.95)+glimmer*17,.75)
 ctx.restore()
 }
 paths.forEach(([tilt,rx,ry],j)=>{
 let angle=tilt+.095*sin(t*.08+j*2)+move*(.13-tilt)
 ry*=1+.12*cos(t*.065+2*j)
 ctx.save();ctx.translate(1197,315);ctx.rotate(angle)
 ctx.strokeStyle=side?'#ffc77fd1':'#e5a97080';ctx.lineWidth=side?2:1.1
 ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,PI*(1-side),PI*(2-side));ctx.stroke()
 for(let i=j;i<5;i+=3){
 let a=[3.94,.45,2.73,5.38,2.99][i]+t*[.047,-.051,.057,.047,-.051][i]
 if(Number(sin(a)>0)!==side)continue
 let px=rx*cos(a),py=ry*sin(a),f=active===i,r=[21,14,11,16,10][i]*(1+.12*sin(a))*(1+.24*focus[i])
 ctx.save();ctx.translate(px,py);ctx.rotate(-angle)
 if(f||move){glow(0,0,64,.73);ctx.strokeStyle='#ffdd98';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,r+10+sin(t*3)*3,0,tau);ctx.stroke()}
 const dx=70-px*cos(angle)+py*sin(angle),dy=-px*sin(angle)-py*cos(angle)
 const distance=max(1,Math.hypot(dx,dy))
 planets[i](r,t,dx/distance,dy/distance)
 if(f){for(let m=0;m<3;m++)light(38*sin(t+m*2),35*cos(t+m*2),5,1)}
 ctx.restore()
 }
 ctx.restore()
 })
 ctx.restore()
 }
 }
 // Streamlines travel from the knot toward the tips. Each edge follows a distinct phase.
 function ribbon(t,wind,X,Y,s){
 ctx.save();ctx.translate(X,Y)
 const p=u=>{
 let phase=10*u-3*t+s*2, z=sin(phase*.74)
 return [-u*(s?258:332)*(1+.08*wind),u*(s?34:4)+(12+12*u)*sin(phase)*min(1,u*5)+wind*20*u+6*sin(2*phase)*u, (6+6*sin(u*PI)+3*z)*(1-u**6)]
 }
 for(let j=0;j<3;j++){
 ctx.beginPath()
 for(let n=0;n<=100;n++){
 const [a,b,r]=p(n/100);ctx.lineTo(a,b-r+j*r*.27)}
 for(let n=100;n>=0;n--){
 const [a,b,r]=p(n/100);ctx.lineTo(a,b+r*(j===0?1:j===1?.56:-.24))}
 const g=ctx.createLinearGradient(0,0,-310,0)
 for(let k=0;k<=16;k++)g.addColorStop(k/16,'hsl('+(5+j*4)+' 77% '+(37+j*9+12*sin(k*.86-t*2+s*2))+'%)')
 ctx.fillStyle=g;ctx.fill()
 }
 ctx.restore()
 }
 const heads=new Image()
 heads.src='assets/turn.png'
 let attention=0, rise=0
 function head(t,wind,breath){
  const u=min(1,max(0,(attention-.18)/.77))
  const turn=u*u*(3-2*u), frame=Math.round(turn*8)
  const neck=[225,627,1030,211,626,1037,230,627,1044][frame]
  const collar=[346,346,346,761,761,761,1175,1175,1175][frame]
  const cellX=frame%3*418,cellY=Math.floor(frame/3)*418
  const nod=sin(PI*attention)
  ctx.save()
  ctx.translate(1136+1.6*nod,618+breath-2*nod)
  const alert=sin(PI*min(1,attention/.21))
  ctx.rotate(-.055*sin(min(1,attention/.32)*PI)+.022*wind+.025*turn*sin(1.7*t))
  ctx.scale(.284,.265)
  // Pivot the nearer ear first, before the neck follows.
  const flick=low?0:alert+.64*max(0,cos(t*1.16))**100
  if(frame===0&&flick>.001){
   ctx.save()
   ctx.translate(147-neck,151-collar)
   ctx.rotate(.105*flick)
   ctx.drawImage(heads,100,30,98,132,-47,-121,98,132)
   ctx.restore()
   ctx.beginPath();ctx.rect(-neck,-collar,418,418)
   ctx.rect(100-neck,30-collar,98,107)
   ctx.clip('evenodd')
  }
  ctx.drawImage(heads,cellX,cellY,418,418,cellX-neck,cellY-collar,418,418)
  // The eyes remain fixed relative to the final head drawing.
  if(frame===8&&!low){
   const blink=max(0,1-abs((t%5.8)-3.7)/.12)
   if(blink>0)for(const [a,b,tilt] of [[1023,1046,0],[1104,1009,-.94]]){
    ctx.save();ctx.translate(a-neck,b-collar);ctx.rotate(tilt)
    ctx.fillStyle='#e2d1cb';ctx.beginPath();ctx.ellipse(0,-13+12*blink,27,15*blink,0,0,tau);ctx.fill()
    ctx.strokeStyle='#533536';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-22,-11+16*blink);ctx.quadraticCurveTo(0,-31+46*blink,22,-11+16*blink);ctx.stroke()
    ctx.restore()
   }
  }
  ctx.restore()
 }
 function animal(t,wind,dt){
 if(!sprite.naturalWidth)return
 const n=now(),happy=n<cheer
 const awake=over||n<greet||start
 const target=awake&&!happy?1:0
 attention=low?target:max(0,min(1,attention+dt*(target?1.08:-.91)))
 rise=low?Number(happy):max(0,min(1,rise+dt*(happy?3:-3)))
 const seated=heads.naturalWidth>0
 pose=rise>.55?3:!awake&&!low&&n-last>45?2:seated?0:awake?1:0
 const X=pose===3?1118:1137,Y=pose===2?663:pose===3?612:615
 let breath=sin(t*2.15)*1.6+sin(rise*PI)*4
 ctx.save();ctx.translate(1090,735);ctx.rotate(-.093);ellipse(0,0,90,6,'#2017359a');ctx.restore()
 if(pose!==2){ribbon(t,wind,X,Y+breath,1);ribbon(t,wind,X,Y+breath,0)}
 // Four separate painted poses. Articulate small breathing and tail motion around planted paws.
 const sx=pose%2*768,sy=pose>1?512:0
 const ox=[882,892,903,849][pose],oy=[510,510,560,524][pose]
 ctx.save();ctx.translate(ox,oy)
 const sc=pose===2?.42:.485
 ctx.scale(sc,sc)
 if(seated&&pose===0){ctx.beginPath();ctx.rect(0,226,768,300);ctx.clip()}
 const wag=low?0:happy?sin(t*9)*32:sin(t*2.8)*13
 // follow the curved stone lip with the tail
 for(let i=0;i<768;i+=4){
 let u=max(0,1-i/427)
 let dy=(wag*sin(t*1.1-u*3)+16)*u*u+(pose===3?max(0,500-i)*.115:0)
 const earX=pose===0?456:pose===1?433:pose===3?544:0
 let ear=low||pose===2||pose===0?0:max(0,1-abs(earX-i)/66)*(max(0,cos(1.12*t))**90)*19
 ctx.drawImage(sprite,sx+i,sy,4,512,i,dy+breath+ear,4.25,512-breath-ear)
 }
 ctx.restore()
 if(pose===0){
  ctx.save();ctx.strokeStyle='#fff0d891';ctx.lineWidth=.68
  for(let j=0;j<18;j++){
   const u=j/18,a=1106-28*u,b=628+24*u+breath*.45
   ctx.beginPath();ctx.moveTo(a,b)
   ctx.quadraticCurveTo(a-5,b+3,a-9-2*wind,b+6+2*sin(t*3+j*.6)-wind*2);ctx.stroke()
  }
  ctx.restore()
 }
 if(seated&&pose===0)head(t,wind,breath)
 if(happy){for(let j=0;j<5;j++)light(1100+sin(j*5)*90,550-((t*55+j*29)%85),7,.84)}
 }
 function grass(t,wind){
 ctx.save();ctx.translate(x*7,0)
 stalks.forEach(([a,l,p,d],i)=>{
 let shift=-wind*.12+.09*sin(p+t*1.6+a*.006)-.19*gust(t+a/570-1.1)
 let dx=(-d*.82+shift*l)*.91
 const tip=a+dx,ty=959-l+abs(shift)*10
 ctx.beginPath();ctx.moveTo(a,955);ctx.quadraticCurveTo(a+dx*.16,ty+l*.23,tip,ty)
 ctx.quadraticCurveTo(a+dx*.2+2,ty+l*.23,a+3,955)
 ctx.fillStyle=i%4===0?'#edc488':i%3?'#563740':'#be8559';ctx.fill()
 if(i%4===0){
 ctx.save();ctx.translate(tip,ty);ctx.scale(-1,1);ctx.rotate(-shift*.64-.55+p*.06)
 for(let j=0;j<16;j++){
 const u=j/16;ctx.strokeStyle=j%3?'#ffdda6dc':'#db9f72';ctx.lineWidth=1.6
 ctx.beginPath();ctx.moveTo(51*u,-25*u*(1-u));ctx.quadraticCurveTo(51*u+7,-19*u*(1-u)-5+j%2*11,51*u+12+4*sin(j*11),-10*u*(1-u)-5+j%2*12+sin(j*3));ctx.stroke()
 }ctx.restore()
 }
 })
 ctx.restore()
 }
 function shoot(n){
 if(n<shot)return
 let u=(n-shot)/1.35
 if(u>1){shot=n+38+rand()*40;return}
 let a=1075-u*640,b=28+u*327
 ctx.save();ctx.globalAlpha=sin(PI*u)
 const g=ctx.createLinearGradient(a,b,a+175,b-86)
 g.addColorStop(0,'#fff0be');g.addColorStop(1,'#fff1c100')
 ctx.strokeStyle=g;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a+175,b-90);ctx.stroke()
 light(a,b,10,1);glow(a,b,27,.7);ctx.restore()
 }
 const gust=t=>max(0,cos(t*.43))**6
 function draw(){
 const n=now(),dt=min(.1,n-stamp)
 if(!live||document.hidden)return
 frame=requestAnimationFrame(draw)
 if(dt<.025&&!leave||low&&dt<.09)return
 stamp=n
 if(!low)tick+=dt
 const t=tick,wind=.42*sin(t*1.41)+.26*sin(t*3.2)+.25*cos(t*.53)+.86*gust(t)
 if(!low)drift+=dt*(1+.3*wind+.41*gust(t))
 x+=(mx-x)*.07;y+=(my-y)*.07;glimmer+=((start?1:0)-glimmer)*.12
 world.style.transform='translate('+(-x*9)+'px,'+(-y*6)+'px)'
 ctx.clearRect(0,0,w,h)
 ctx.save();ctx.globalCompositeOperation='screen'
 for(let [a,b,p,r] of stars){
 let k=(.5+.44*sin(t*(.8+p*.32)+p*8))*(a<590?.26:1)
 if(r>1.8){glow(a+x*6,b+y*4,10,k*.5);light(a+x*6,b+y*4,r*3.5,k)}
 else ellipse(a+x*6,b+y*4,r*.7,r*.7,'rgba(255,237,210,'+k+')')
 }
 for(let i=0;i<9;i++)glow(390+i*76+sin(t*.08+i)*80,609+i*17+sin(t*.13+i)*29,95,.09,'172,182,252')
 ctx.restore()
 clouds(t);ivy(t,wind);orbit(t,dt);animal(t,wind,dt);moonlight(t);grass(t,wind)
 if(!low)shoot(n)
 for(let [a,b,p] of motes){
 let u=(w+a-(15*drift)%w+p*6)%w,v=955-b*.89+15*sin(t*1.2+p),alpha=.45+.44*sin(t*1.6+p*13)
 glow(u,v,11,alpha);ellipse(u,v,2,2,'rgba(255,227,163,'+alpha+')')
 }
 if((glimmer>.05||leave)&&!small){
 let r=$('#start').getBoundingClientRect(),box=world.getBoundingClientRect(),scale=w/box.width
 for(let [a,b,p] of dust){
 let u=leave?min(1,(n-leave)*1.65/(.8+b*.45)):0
 let X=(r.x-box.x+r.width*a)*scale,Y=(r.y-box.y+r.height*b)*scale
 light(X+(1197-X)*u,Y+(315-Y)*u-(30+120*p)*sin(u*PI)+sin(t*2+p*8)*36,5,glimmer*(.5+.5*sin(t*3+p*12))+u)
 }
 }
 }
 function resume(){cancelAnimationFrame(frame);live=true;resize();draw()}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&live)resume()})
 addEventListener('resize',()=>{if(live)resize()})
 home.addEventListener('pointermove',e=>{last=now();if(!low&&!small){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1}})
 home.addEventListener('keydown',()=>last=now())
 function hover(el,fn){for(let type of ['focus','blur','pointerenter','pointerleave'])el.addEventListener(type,()=>fn(type==='focus'||type==='pointerenter'))}
 hover($('#fox'),v=>{over=v;last=now();if(!v)greet=max(greet,last+.65)})
 $('#fox').onclick=()=>{cheer=now()+2.6;greet=cheer+2;last=now()}
 hover($('#start'),v=>{start=v;greet=max(greet,now()+(v?1.25:.68))})
 sprite.src='assets/fox.png'
 resume()
 return {link(el,i){hover(el,v=>active=v?i:-1)},less(v){low=v;home.classList.toggle('reduced',v);if(v){mx=my=x=y=0}},
 enter(fn){leave=now();home.classList.add('depart');home.inert=true
 setTimeout(()=>{live=false;cancelAnimationFrame(frame);home.hidden=true;fn()},low?0:960)},
 back(win){leave=0;last=now();start=false;active=-1;over=false;home.classList.remove('depart');home.hidden=false;home.inert=false;if(win){shot=last;cheer=last+4}resume()}}
})()
