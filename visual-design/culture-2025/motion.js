// 120-frame loop. Coordinates in the original Illustrator point system.
(function(){
'use strict'
const PI=Math.PI,TAU=PI*2,B='#191919',M='#aaa',L='#e1e1e1',G='#707070',W='#fff'
const paths=globalThis.shapes.map(group=>group.map(([id,d,fill,w])=>({id,p:new Path2D(d),fill,w})))
const clamp=x=>Math.max(0,Math.min(1,x))
const unit=(t,a,b)=>clamp((t-a)/(b-a))
const smooth=x=>x*x*(3-2*x)
const ease=(t,a,b)=>smooth(unit(t,a,b))
const stop=(t,a,b)=>1-(1-unit(t,a,b))**4
const pull=(t,a,b)=>unit(t,a,b)**3
function rect(c,x,y,w,h){c.beginPath();c.rect(x,y,w,h);c.clip()}

function path(c,d,fill=B,w=0,color=B){
 const p=typeof d==='string'?new Path2D(d):d
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(w){c.strokeStyle=color;c.lineWidth=w;c.stroke(p)}
}
function box(c,x,y,w,h,r,fill,stroke=0){
 const p=new Path2D();p.roundRect(x,y,w,h,r);path(c,p,fill,stroke)
}
function dot(c,x,y,r,fill,w=0){
 const p=new Path2D();p.arc(x,y,r,0,TAU);path(c,p,fill,w)
}
function paint(c,j,lo,hi){
 for(const a of paths[j]){
  if(a.id<lo||a.id>hi)continue
  path(c,a.p,a.fill?({'#fff':W,'#aaa9a6':M}[a.fill]||B):null,a.w)
 }
}
function around(c,x,y,angle,sx=1,sy=1){
 c.translate(x,y);c.rotate(angle);c.scale(sx,sy);c.translate(-x,-y)
}
function book(c,t){
 // Two rigid rollers, a strip of paper and four individually typeset columns.
 const narrow=pull(t,9,23)-stop(t,36,55)
 const tension=ease(t,0,9)-ease(t,9,21)
 const recoil=stop(t,38,51)-ease(t,51,64)
 const aperture=1-narrow+.105*tension+.28*recoil-.043*(ease(t,56,64)-ease(t,64,77))

 const x=14+28*aperture
 box(c,-x,-39,x*2,78,2,W,5.2)
 for(const side of [-1,1]){
  c.save();c.scale(1,side)
  box(c,-x,28,x*2,8.3,0,M,2.1)
  box(c,-x,22,x*2,2.4,0,B)
  c.restore()
 }
 c.save();rect(c,-x,-21,x*2,42)
 for(let k=0;k<4;k++){
  const z=paths[0].slice(6+k*2,8+k*2)
  const delay=(3-k)*2
  const offset=49*pull(t,6+delay,16+delay)-49*stop(t,48+3*k,64+3*k)
  const bounce=3.2*(stop(t,52+3*k,59+3*k)-ease(t,59+3*k,71+3*k))
  c.save();c.translate(-1.35,(k%2===0?1:-1)*(offset-bounce));c.scale(.79,1.04)
  c.fillStyle=B;for(const glyph of z)c.fill(glyph.p)
  c.restore()
 }

 c.restore()
 for(const side of [-1,1]){
  c.save();c.translate(side*x,0)
  box(c,-9,-50,18,100,4,M,5)
  box(c,-9,-35,18,70,1,W)
  box(c,2.7,-35,6.3,70,0,L)
  box(c,-9,-50,18,100,4,null,5)
  for(const s of [-1,1]){
   c.save();c.scale(1,s)
   box(c,-11,33,22,9,3,W,4.2)
   box(c,-7.5,27,15,5,0,B)
   c.restore()
  }
  c.restore()
 }
}
function stroke(c,t){
 const gone=ease(t,10,29),back=ease(t,39,64)
 const draw=1-gone+back
 // The ink arc is cut at the two dry edges in the original drawing.
 const start=-1.051
 if(draw>.0001){
  c.save()
  const angle=start-5.46*gone,extent=5.46*draw
  if(draw<.9999){
   c.beginPath();c.moveTo(3,1)
   if(back>0)c.arc(3,1,84,start,start-extent,true)
   else c.arc(3,1,84,angle,angle-extent,true)
   c.closePath();c.clip()
  }
  const pressure=(ease(t,39,54)-ease(t,54,74))*.13
  around(c,2,2,0,1+pressure,1+pressure)
  paint(c,1,0,5482);c.restore()
 }
 // The shaft comes to attention on the vertical, then sweeps a counterclockwise arc.
 const tilt=ease(t,4,14)-ease(t,14,26)
 const pivot=ease(t,13,30)-ease(t,32,40)
 const reach=ease(t,26,40)-ease(t,64,77)
 const a=start-back*5.46
 const tip=[-51,33],p=[3+46*Math.cos(a),1+44*Math.sin(a)]
 const cx=-51+reach*(p[0]+51),cy=33+reach*(p[1]-33)
 const angle=a+PI+.71
 const kick=(stop(t,67,78)-ease(t,78,94))
 c.save()
 c.translate(cx,cy)
 c.rotate(angle*reach);c.scale(1-.33*reach-.30*Math.sin(reach*PI),1-.33*reach-.30*Math.sin(reach*PI))
 c.translate(-tip[0],-tip[1])
 around(c,0,0,-.11*tilt-.73*pivot+.12*kick)

 // Gray bamboo shaft with a narrow reflected edge. Ink stains the curved tip.
 paint(c,1,5483,5692)
 path(c,'M-12 23 Q-10 20 -1 13 Q5 9 25 -20',null,1.65,L)
 path(c,'M-17 20 Q-14 27 -4 30 M-14 16 Q-11 23 -1 26',null,2.2)
 path(c,'M-49.4 35.6 Q-42 38 -34 37.2 Q-38 39.6 -41 40 Q-34.5 43.4 -26 41.1 Q-31.5 45.2 -39.5 45.7 Q-46.5 42.6 -49.4 35.6',G)
 c.restore()
}
function pad(c,load){
 // The felt base, folded cloth, and wrapped grip follow one centreline.
 path(c,'M-29 -12 Q-32 0 -20 2 Q0 6 20 2 Q32 0 29 -12 Z',G,4.8)
 path(c,'M-29 -12 C-29 -25 -15 -35 0 -35 C15 -35 29 -25 29 -12 C29 1 -29 1 -29 -12Z',W,4.8)
 path(c,'M-22 -10 C1 -7 21 -15 12 -29 Q26 -23 27 -13 C27 -3 -18 -2.6 -22 -10Z',L)
 path(c,'M-14 -24 Q-10 -30 -4 -32 M-6 -23 Q-4 -29 0 -32 M8 -25 Q7 -29 4 -32',null,2.15)
 if(load>.01){
  c.save();rect(c,-32,-32*load,64,35)
  path(c,'M-29 -12 C-29 -25 -15 -35 0 -35 C15 -35 29 -25 29 -12 C29 1 -29 1 -29 -12Z',M)
  c.restore()
 }
 path(c,'M-9 -63 Q-14 -65 -22 -71 Q-8 -79 0 -71 Q10 -78 26 -79 Q12 -70 9 -63 L7 -56 L-8 -56Z',W,4.8)
 path(c,'M-2 -63 Q5 -69 16 -74 Q10 -68 7 -62Z',M)
 path(c,'M-2 -69.6 L2 -72',null,2.6)
 path(c,'M-9 -64 Q0 -61 9 -64 L9 -34 Q0 -30 -9 -34Z',M,4.8)
 for(const y of [-57,-51,-45,-39]){
  c.save();c.translate(0,y);path(c,'M-8 0 Q0 3 8 0',null,2.5);c.restore()
 }
}
function press(c,t){
 c.translate(0,-8)
 for(let i=0;i<2;i++){
  const x=i?23.3:-23.9,y=i?53:39
  let rise=0,load=0,twist=0,height=1,width=1
  for(const [hit,amp] of [[21+16*i,1],[57+11*i,.68],[89,1.1]]){
   const f=t-hit
   const up=stop(f,-15,-6)-pull(f,-6,0)
   const snap=stop(f,0,2.4)-ease(f,2.4,7.4)
   const rebound=(stop(f,3,8)-ease(f,8,14))
   load+=amp*snap
   rise+=amp*(up*24+rebound*4)
   twist+=amp*up*(i?1:-1)*.105
   height+=amp*(-.16*up+.19*(pull(f,-6,-1)-ease(f,-1,1))-.22*snap+.042*rebound)
   width+=amp*(.08*up+.15*snap-.04*rebound)
   if(f>=0&&f<11){
    const spread=stop(f,0,9),radius=20+spread*22*amp
    c.fillStyle=B;c.beginPath();c.ellipse(x,y+4,radius,2.7*(1-f/11),0,0,TAU);c.fill()
   }
  }
  c.save();c.translate(x,y-rise);c.rotate(twist);c.scale(width,height);c.translate(-x,-y)

  c.translate(x,y);c.scale(1,1.075);pad(c,load)
  c.restore()
 }
}
function fan(c,t){
 // Each sector and each guard is rigid. The outer stick picks up the
 // stacked leaves one at a time and releases them at their resting angles.
 const u=1-ease(t,14,29)+stop(t,44,62)-.24*(ease(t,71,79)-stop(t,79,90))
 const swing=-.12*ease(t,2,12)+.73*ease(t,12,29)-1.01*ease(t,30,44)+.49*stop(t,44,56)-.09*ease(t,56,70)
 const nod=.09*(ease(t,70,82)-stop(t,82,99))

 c.scale(.94,.94);c.translate(0,38);c.rotate(swing+nod)
 const spread=.982,count=16,step=spread*2/count
 const left=-.055-(spread-.055)*u,right=left+2*spread*u
 const xy=(a,r)=>[Math.sin(a)*r,-Math.cos(a)*r]
 const corner=k=>{
  const a=Math.min(k*step,right-left)
  const dist=Math.min(a,right-left-a)/step
  const base=90-17*Math.max(0,1-dist/4)**2
  return xy(left+a,base-(k%2)*3*Math.min(1,dist))
 }
 const num=Math.ceil(count*u-1e-7)
 if(num>0 && u>.016){
  const surface=new Path2D()
  surface.moveTo(0,0)
  for(let k=0;k<=num;k++)surface.lineTo(...corner(k))
  surface.closePath()
  path(c,surface,W,4.9)
  for(let k=0;k<num;k++){
   const p=new Path2D()
   p.moveTo(0,0);p.lineTo(...corner(k));p.lineTo(...corner(k+1));p.closePath()
   path(c,p,k%2===0?M:W)
  }
  // Lower ends of the sticks radiate from the same pin.
  const base=new Path2D();base.moveTo(0,0);base.arc(0,0,24,left-PI/2,right-PI/2);base.closePath()
  path(c,base,L,2.6)
  for(let k=1;k<num;k++){
   const p=new Path2D();p.moveTo(0,0);p.lineTo(...corner(k))
   path(c,p,null,k%2===0?1.95:1.32)
  }
  path(c,surface,null,4.9)
 }
 function guard(a){
  c.save();c.rotate(a)
  path(c,'M-3.9 -70 Q-3.9 -73 -2 -73 L2 -73 Q3.9 -73 3.9 -70 L2.8 10 Q0 15 -2.8 10Z',M,4.4)
  c.restore()
 }
 if(u>.02){
  const heel=new Path2D();heel.moveTo(0,0);heel.arc(0,0,13,left+PI/2,right+PI/2);heel.closePath()
  path(c,heel,G,4)
  for(let i=2;i<num;i+=2){
   const p=new Path2D();p.moveTo(0,0);p.lineTo(...xy(left+i*step,-12));path(c,p,null,1.6)
  }
  guard(left)
 }
 guard(right);dot(c,0,0,4.25,W,3.1)
}
globalThis.drawCourseIcon=function(c,icon,frame,x,y,size){
 const t=((frame%120)+120)%120
 c.save();c.translate(x,y);c.scale(size/176,size/176);c.lineJoin='round';c.lineCap='round'
 ;[book,stroke,press,fan][icon](c,t)
 c.restore()
}
})()
