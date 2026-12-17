// Source paths in Illustrator points. A cycle lasts four seconds.
(()=>{
const ink='#10100f', pi=Math.PI, clamp=x=>Math.max(0,Math.min(1,x))
const ease=x=>clamp(x)**2*(3-2*clamp(x))
const paths=shapes.map(group=>group.map(([id,d,fill,w])=>({id,p:new Path2D(d),fill,w,d})))
function paint(c,j,lo=0,hi=10000,map=null){
 for(const a of paths[j]){
  if(a.id<lo||a.id>hi)continue
  const path=map?map(a):a.p
  if(a.fill){c.fillStyle=a.fill;c.fill(path)}
  if(a.w){c.strokeStyle=ink;c.lineWidth=a.w;c.stroke(path)}
 }
}
function scroll(c,t){
 const open=ease((t-.12)/1.05)-ease((t-3.02)/.9)
 const dx=(1-open)*24
 for(const side of [-1,1]){
  c.save();c.translate(-side*dx,0);c.beginPath();c.rect(side===1?24:-72,-65,48,130);c.clip();paint(c,0,0,3395);c.restore()
 }
 const alpha=c.globalAlpha
 c.save(); c.beginPath(); c.rect(-38+dx,-65,78-2*dx,130); c.clip()
 paint(c,0,3396,3407)
 for(let i=0;i<8;i++){
  const a=paths[0][6+i]
  c.globalAlpha*=ease((t-.49-.072*i)/.26)*(1-ease((t-2.81+.045*i)/.38))
  c.fillStyle=ink;c.fill(a.p);c.globalAlpha=alpha
 }
 c.restore()
 for(const side of [-1,1]){
  c.save();c.translate(-side*dx,0)
  c.beginPath();c.rect(side===1?24:-71,-65,48,130);c.clip()

  paint(c,0,side===1?4690:4860,side===1?4859:5029)
  c.restore()
 }
}
function brush(c,t){
 const u=ease((t-.22)/1.62),fade=ease((t-3.28)/.69)
 const angle=-1.12-u*5.43
 c.save()
 if(u<1){
  c.beginPath();c.moveTo(3,1);c.arc(3,1,100,-1.12,angle,true);c.closePath();c.clip()
 }
 c.globalAlpha*=1-fade;paint(c,1,0,5482);c.restore()
 const active=ease(t/.22)-ease((t-1.84)/.66)
 const a=angle+pi
 let turn=a+.56
 const tipX=-50,tipY=33
 c.save()
 c.translate(tipX+(3+46*Math.cos(angle)-tipX)*active,tipY+(1+44*Math.sin(angle)-tipY)*active)
 // Guide the handle past the inside of the arc.
 const rot=turn*active
 c.rotate(rot);const z=1-.31*active-.23*Math.sin(active*pi);c.scale(z,z)
 c.translate(-tipX,-tipY);paint(c,1,5483);c.restore()
}
function rubbing(c,t){
 for(let i=0;i<2;i++){
  const x=i?23:-24,y=i?57:45
  let lift=0,pressure=0
  for(const beat of [.64+i*.56,1.76+i*.56]){
   const k=t-beat
   lift+=ease((k+.54)/.32)-ease((k+.22)/.22)
   pressure+=Math.exp(-Math.pow((k-.035)/.069,2))
   if(k>=0&&k<.48){
    let u=k/.48
    c.save();c.globalAlpha*=.78*(1-u);c.strokeStyle='#cb392d';c.lineWidth=2.4*(1-u)+.3
    c.beginPath();c.ellipse(x,y-1,20+24*ease(u),3+6*ease(u),0,0,pi*2);c.stroke();c.restore()
   }
  }
  c.save();c.translate(x,y-25*lift);c.rotate(lift*(i?.10:-.10))
  c.scale(1+.075*pressure,1-.084*pressure);c.translate(-x,-y)
  paint(c,2,i?6006:0,i?6317:6005);c.restore()
 }
}
function fan(c,t){
 // Each sector and each guard is rigid. The outer stick picks up the
 // stacked leaves one at a time and releases them at their resting angles.
 const u=ease((t-.36)/1.32)-ease((t-2.53)/1.12)
 const pivot=[-.082,41.29], spread=.987
 const left=-.08-(spread-.08)*u, right=left+2*spread*u
 const hinge=(theta)=>{c.translate(...pivot);c.rotate(theta);c.translate(-pivot[0],-pivot[1])}
 const guard=(angle,front)=>{
  c.save();c.translate(...pivot);c.rotate(angle)
  c.beginPath();c.moveTo(-2.8,11);c.lineTo(-4.3,-72);c.quadraticCurveTo(-4.3,-75,-1.8,-75)
  c.lineTo(2,-75);c.quadraticCurveTo(4.3,-75,4.3,-72);c.lineTo(2.8,11)
  c.quadraticCurveTo(0,14,-2.8,11);c.closePath()
  c.fillStyle=front?'#aaa9a6':'#f8f7f5';c.fill()
  c.strokeStyle=ink;c.lineWidth=3.5;c.stroke();c.restore()
 }
 if(u>=.99999){paint(c,3);return}
 c.save();c.globalAlpha*=1-ease((u-.88)/.12)
 guard(left,false)
 c.restore()
 if(u>.00001){
  const rot=left+spread
  c.save();hinge(rot)
  const edge=-spread+2*spread*u
  // Keep already released pleats fixed with respect to the rear stick.
  const clipWedge=(a,b)=>{
   c.beginPath();c.moveTo(...pivot)
   c.arc(...pivot,116,a-pi/2,b-pi/2);c.closePath();c.clip()
  }
  if(edge>-.98){
   clipWedge(-1.08,edge)
   // Trim the released paper flush with the leading guard.
   const cap=new Path2D()
   cap.moveTo(...pivot)
   for(const [offset,r] of [[-2.2,116],[-1.3,116],[-.64,98],[-.38,88],[-.19,82],[.01,74]]){
    cap.lineTo(pivot[0]+r*Math.sin(edge+offset),pivot[1]-r*Math.cos(edge+offset))
   }
   c.clip(cap)
   paint(c,3,0,7406)
   c.clip(paths[3][0].p);c.lineWidth=7;c.strokeStyle=ink;c.stroke(cap)
  }
  c.restore()
  if(u>.94){c.save();c.globalAlpha*=ease((u-.94)/.06);paint(c,3);c.restore()}
  // The heels of the ribs protrude on the opposite side of the rivet.
  c.save();hinge(rot);clipWedge(pi-1.04,pi+edge+.02)
  paint(c,3,0,7406);c.restore()
 }
 c.save();c.globalAlpha*=1-ease((u-.94)/.06);guard(right,true);c.restore()
 c.save();c.translate(...pivot)
 c.fillStyle=ink;c.beginPath();c.arc(0,0,3.25,0,2*pi);c.fill()
 c.fillStyle='white';c.beginPath();c.arc(0,0,1.65,0,2*pi);c.fill();c.restore()
}
globalThis.drawMark=function(c,j,t,x,y,size){
 c.save();c.translate(x,y);c.scale(size/172,size/172);c.lineJoin='round';c.lineCap='round'
 if(t===null)paint(c,j)
 else [scroll,brush,rubbing,fan][j](c,t)
 c.restore()
}
})()
