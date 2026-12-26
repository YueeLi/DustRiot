const $=s=>document.querySelector(s)
const photo=$('#carPhoto'),spin=$('#spin'),cars=[...document.querySelectorAll('.car')]
let car=0,angle=0,drag=null,paintId=0
const wrap=n=>(n%36+36)%36
const url=(id,n)=>'garage/'+id+'-'+wrap(n)+'.webp'
const images=new Map()
function load(id,n){
 const key=url(id,n)
 if(!images.has(key)){
  const img=new Image()
  img.src=key
  images.set(key,img)
  if(images.size>40)images.delete(images.keys().next().value)
 }
 return images.get(key)
}
async function paint(n){
 angle=wrap(n)
 const token=++paintId
 const img=load(car,angle)
 try{await img.decode()}catch{if(token===paintId)images.delete(url(car,angle));return}
 if(token!==paintId)return
 photo.src=img.src
 photo.alt=cars[car].innerText.replaceAll('\n',' ')
 spin.setAttribute('aria-valuenow',angle*10)
 spin.setAttribute('aria-valuetext',photo.alt+' · '+angle*10+'°')
 if(!navigator.connection?.saveData)for(const i of [-1,1,-2,2])load(car,angle+i)
}
cars.forEach((el,i)=>{
 el.onclick=()=>{
  car=i
  cars.forEach(b=>b.setAttribute('aria-pressed',String(b===el)))
  paint(angle)
 }
 el.onmouseenter=()=>load(i,angle)
})
$('#prev').onclick=()=>paint(angle-1)
$('#next').onclick=()=>paint(angle+1)
spin.onkeydown=e=>{
 const n={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,Home:-angle,End:35-angle}[e.key]
 if(n!==undefined){e.preventDefault();paint(angle+n)}
}
spin.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary)return
 spin.setPointerCapture(e.pointerId)
 drag={x:e.clientX,start:angle,id:e.pointerId}
}
spin.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const n=wrap(drag.start+Math.round((drag.x-e.clientX)*36/spin.clientWidth))
 if(n!==angle)paint(n)
}
spin.onlostpointercapture=()=>drag=null
paint(0)

const modes=[...document.querySelectorAll('.mode')],preview=$('#preview'),dialog=$('dialog'),film=$('dialog video')
let visible=false,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
function play(){
 if(!paused&&visible&&!dialog.open)preview.play().catch(()=>{})
 else preview.pause()
}
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;play()},{threshold:.1}).observe(preview)
preview.onplay=()=>$('#toggle').textContent='Ⅱ'
preview.onpause=()=>$('#toggle').textContent='▶'
$('#toggle').onclick=()=>{paused=!preview.paused;play()}
modes.forEach((button,i)=>button.onclick=()=>{
 modes.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 preview.poster=button.dataset.img
 preview.src='clips/'+i+'.mp4'
 $('#tip').textContent=button.dataset.text
 paused=false
 play()
})
$('.film').onclick=()=>{
 preview.pause()
 dialog.showModal()
 film.play().catch(()=>{})
}
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{film.pause();play()}
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
if(location.hash==='#film')$('.film').click()
if(location.search==='?lang=zh'&&document.documentElement.lang==='en')location.replace('zh.html'+location.hash)
