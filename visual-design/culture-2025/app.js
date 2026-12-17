const courses=[
 {name:'經典古文',date:'2025.07.19 — 07.20',
 story:'從《弟子規》的短句讀起，再回到一個字的形狀。老師把古文字投到銀幕上，讓大家從線條和結構猜出它的意思。',
 captions:["老師帶讀《弟子規》。", "古文字的線條，藏著辨認字義的線索。", "「坎坷」怎麼念？一起辨認注音。", "從古文字的圖形猜字。", "從《論語》的「聞斯行諸」讀孔子如何因材施教。"]},
 {name:'節慶書法',date:'2025.07.19',
 story:'從「人」和「目」的字形出發，老師在方格裡示範字的結構。換上紅紙後，筆畫的粗細和字與字之間的空白，一起構成節慶墨書。',
 captions:["老師在方格紙上示範字形。", "紅紙墨書的課堂示範。", "對照方格中的古文字與現代字形。", "從連續轉折的線條練習運筆。"]},
 {name:'碑文傳拓',date:'2025.07.20',
 story:'紙下的凹凸紋路，怎麼留到紙上？先讓紙貼緊表面，再用拓包反覆輕拍。墨色逐漸加深，沒有沾到墨的地方留下白線。',
 captions:["從工具示意圖認識傳拓技術。", "老師展示完成的圓形拓片。", "認識不同形狀的傳拓工具。", "老師示範如何整理拓包。", "比較不同筆觸留下的紋理。"]},
 {name:'書院相聲',date:'2025.07.19 — 07.20',
 story:'同一句話，換一個手勢、稍微停頓一下，聽起來就有不同的味道。沐寧相聲說演坊把相聲帶進教室，示範怎麼用聲音和表情說故事。',
 captions:["沐寧相聲說演坊介紹相聲表演。", "說演示範中的手勢與表情。", "用眼神和動作帶出角色的情緒。", "表情練習，從包子臉到獅子臉。"]}
]
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const home=$('#home'),album=$('#album'),light=$('#light')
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
 if(!paused&&!light.open&&!document.hidden)time+=Math.min(.09,(now-last)/1000)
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
 mark($('.intro canvas'),i,null)
 if(!album.open)album.showModal()
 album.scrollTop=0;show(0)
}
let timer, playing=!reduce.matches
function schedule(){
 clearTimeout(timer)
 const active=playing && album.open && !light.open && !document.hidden
 if(active) timer=setTimeout(()=>show(frame+1),4000)
 const toggle=$('#cycle')
 const label=playing?'暫停輪播':'播放輪播'
 toggle.setAttribute('aria-label',label);toggle.title=label
 toggle.classList.toggle('off',!playing)
 $('#caption').setAttribute('aria-live',active?'off':'polite')
}
function show(n){
 const d=courses[course],length=d.captions.length
 frame=(n+length)%length
 const caption=d.captions[frame],fmt=x=>String(x).padStart(2,'0')
 for(const im of [$('#photo'),$('.view img')]){
  im.removeAttribute('srcset');im.src='photo/'+course+'-'+frame+'.webp';im.alt=d.name+'｜'+caption
 }
 if(!reduce.matches)$('#photo').animate([{opacity:.25},{opacity:1}],{duration:320})
 $('#caption').textContent=$('.view p').textContent=caption
 $('#counter').textContent=$('.controls span').textContent=fmt(frame+1)+' / '+fmt(length)
 all('.strip button').forEach((b,k)=>k===frame?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))
 const preload=new Image()
 preload.src='photo/'+course+'-'+((frame+1)%length)+'.webp'
 schedule()
}

$('#cycle').onclick=()=>{playing=!playing;schedule()}
$('#zoom').onclick=()=>{light.showModal();schedule()}
light.addEventListener('close',schedule)
album.addEventListener('close',schedule)
document.addEventListener('visibilitychange',schedule)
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
all('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
