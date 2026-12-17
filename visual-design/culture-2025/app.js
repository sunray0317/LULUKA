const courses=[
 {name:'經典古文',date:'2025.07.19 — 07.20',
 story:'從《弟子規》的短句讀起，再回到一個字的形狀。老師把古文字投到銀幕上，讓大家從線條和結構猜出它的意思。',
 notes:['「入則孝，出則弟。」跟著老師念一遍，聽聽三個字一句的節奏。','看圖辨字時，先找出反覆出現的形狀，再對照今天的寫法。'],
 captions:['老師帶讀《弟子規》。','古文字的線條，藏著辨認字義的線索。']},
 {name:'節慶書法',date:'2025.07.19',
 story:'從「人」和「目」的字形出發，老師在方格裡示範字的結構。換上紅紙後，筆畫的粗細和字與字之間的空白，一起構成節慶墨書。',
 notes:['留意老師落筆的位置，再看同一個字在方格裡占了多少空間。','幾個圖像般的字並排在紅紙上，把課堂裡練習的線條串成一幅作品。'],
 captions:['老師在方格紙上示範字形。','紅紙墨書的課堂示範。']},
 {name:'碑文傳拓',date:'2025.07.20',
 story:'紙下的凹凸紋路，怎麼留到紙上？先讓紙貼緊表面，再用拓包反覆輕拍。墨色逐漸加深，沒有沾到墨的地方留下白線。',
 notes:['從拓包的構造看起，理解紙張、墨色與紋路之間的關係。','把紙揭起來，圓形紋樣就能完整看見。仔細看墨色深淺的變化，找出圖案裡的白線。'],
 captions:['從工具示意圖認識傳拓技術。','老師展示完成的圓形拓片。']},
 {name:'書院相聲',date:'2025.07.19 — 07.20',
 story:'同一句話，換一個手勢、稍微停頓一下，聽起來就有不同的味道。沐寧相聲說演坊把相聲帶進教室，示範怎麼用聲音和表情說故事。',
 notes:['聽一段開場，留意說話的節奏，再看看手勢如何接住下一句話。','眼神先到，手勢跟上。把表演停在這一刻，光看動作就能想像角色的語氣。'],
 captions:['沐寧相聲說演坊介紹相聲表演。','說演示範中的手勢與表情。']}
]
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const home=$('#home'),album=$('#album'),light=$('#light'),film=$('#film'),video=$('video')
$("#top").onclick=()=>{window.scrollTo({top:0,behavior:reduce.matches?"instant":"smooth"});$(".course").focus({preventScroll:true})}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduce.matches,course=0,frame=0,detailStart=0,last=performance.now(),time=0
const triggers=[0,0,0,0], tiles=[]
function button(name,fn){
 const el=document.createElement('button');el.textContent=name;el.onclick=fn;return el
}
courses.forEach(({name},i)=>{
 const el=button('',()=>openCourse(i))
 el.className='course'; el.style.setProperty('--i',i);el.setAttribute('aria-label',name+'，開啟相簿')
 el.innerHTML='<canvas width="540" height="540" aria-hidden="true"></canvas><span class="name"><img src="art/name'+i+'.svg" alt="'+name+'"><span class="plus"></span></span>'
 const replay=()=>{if(!paused)triggers[i]=time}
 el.addEventListener('pointerenter',replay);el.addEventListener('focus',replay)
 $('#courses').append(el);tiles.push(el.querySelector('canvas'))
 $('#chooser').append(button(name,()=>openCourse(i)))
})
function mark(cv,i,t){
 const c=cv.getContext('2d'),w=cv.width
 c.clearRect(0,0,w,w);drawMark(c,i,paused?null:t,w/2,w/2,w)
}
function animate(now){
 if(!paused&&!film.open&&!light.open&&!document.hidden)time+=Math.min(.09,(now-last)/1000)
 last=now
 if(album.open){
  const t=(time-detailStart)%6
  mark($('.intro canvas'),course,t>2.5&&t<4.5?null:t>=4.5?t-2:t)
 }else{
  tiles.forEach((cv,i)=>{
   const loop=(time-1-i*.36+12)%12
   const t=triggers[i]&&time-triggers[i]<2.5?time-triggers[i]:loop>=10.5&&time>5?loop-8:loop
   const moving=t<2.5||(t<4&&loop>=10.5)
   if(moving||cv.dataset.still!=='yes'){mark(cv,i,moving?t:null);cv.dataset.still=moving?'no':'yes'}
  })
 }
 if(!paused)requestAnimationFrame(animate)
}
function pauseControl(){
 const label=paused?'播放動畫':'暫停動畫'
 $('#pause').setAttribute('aria-label',label);$('#pause').title=label
 $('#pause').classList.toggle('off',paused)
 home.classList.toggle('paused',paused&&!reduce.matches)
 tiles.forEach((cv,i)=>{mark(cv,i,null);cv.dataset.still='no'})
 if(!paused){last=performance.now();requestAnimationFrame(animate)}
}
$('#pause').onclick=()=>{paused=!paused;pauseControl()}
pauseControl()
function openCourse(i){
 course=i;detailStart=time
 const d=courses[i]
 $('#subject').textContent=d.name;$('#when').textContent=d.date;$('#story').textContent=d.story
 all('#chooser button').forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
 $('.strip').replaceChildren(...d.captions.map((caption,n)=>{
  const b=button('',()=>show(n));b.setAttribute('aria-label','第 '+(n+1)+' 張，'+caption)
  b.innerHTML='<img src="photo/'+i+'-'+n+'-s.webp" alt="">';return b
 }))
 show(0);mark($('.intro canvas'),i,null)
 if(!album.open)album.showModal()
 album.scrollTop=0
}
function show(n){
 frame=(n+2)%2
 const d=courses[course],caption=d.captions[frame]
 const count='0'+(frame+1)+' / 02'
 for(const im of [$('#photo'),$('.view img')]){
  im.removeAttribute('srcset');im.src='photo/'+course+'-'+frame+'.webp';im.alt=d.name+'｜'+caption
 }
 $('#note').textContent=d.notes[frame<1?0:1]
 $('#caption').textContent=$('.view p').textContent=caption
 $('#counter').textContent=$('.controls span').textContent=count
 $('#classBtn').setAttribute('aria-pressed',frame<1)
 $('#workBtn').setAttribute('aria-pressed',frame>=1)
 all('.strip button').forEach((b,k)=>k===frame?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))
}
$('#classBtn').onclick=()=>show(0);$('#workBtn').onclick=()=>show(1)
$('#zoom').onclick=()=>light.showModal()
$('#prev').onclick=()=>show(frame-1);$('#next').onclick=()=>show(frame+1)
document.addEventListener('keydown',e=>{
 if(!album.open||!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault();show(frame+(e.key==='ArrowRight'?1:-1))
})
for(const el of [$('#photo'),$('.view img')]){
 let x=0,y=0
 el.ontouchstart=e=>{x=e.touches[0].clientX;y=e.touches[0].clientY}
 el.ontouchend=e=>{
  const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){e.preventDefault();show(frame+(dx<0?1:-1))}
 }
}
function posterMode(original){
 video.hidden=original;$('#film img').hidden=!original
 $('#original').textContent=original?'播放動態海報':'查看原版海報'
 if(original)video.pause()
 else video.play().catch(()=>{})
}
$('#watch').onclick=()=>{film.showModal();video.currentTime=0;posterMode(false)}
$('#original').onclick=()=>posterMode(!video.hidden)
film.onclose=()=>video.pause()
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
