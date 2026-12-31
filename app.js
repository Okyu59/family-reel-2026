const $=s=>document.querySelector(s),main=$('main'),nav=$('nav'),dialog=$('dialog')
const titles=['','새해 첫 식탁','나란히 앉아서','봄의 문턱','촛불 앞에 모여','초록이 짙어진 날','둘이서 한 팀','계곡으로 가는 길','함께 떠난 여름','가을의 시작','가을빛 아래','케이크와 왕관','올해의 마지막 장']
const months='INDEX JANUARY FEBRUARY MARCH APRIL MAY JUNE JULY AUGUST SEPTEMBER OCTOBER NOVEMBER DECEMBER FIN'.split(' ')
let key,album,all,page=0,pos=0,x,y
const pad=n=>String(n).padStart(2,'0'),thumb=a=>'data:image/jpeg;base64,'+a.thumb
async function read(name){
 const r=await fetch(name+'.bin')
 if(!r.ok)throw Error('load')
 const bytes=new Uint8Array(await r.arrayBuffer())
 return crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12))
}
const cache=new Map()
async function load(a,el){
 try{
 if(!cache.has(a.id))cache.set(a.id,read(a.id).then(data=>URL.createObjectURL(new Blob([data],{type:a.v?'video/mp4':'image/jpeg'}))))
 const url=await cache.get(a.id)
 if(el.isConnected){el.src=url;if(a.v)el.play().catch(()=>{})}
 }catch{cache.delete(a.id);if(el.isConnected){let retry=document.createElement('button');retry.textContent='다시 불러오기';retry.onclick=e=>{e.stopPropagation();retry.remove();load(a,el)};el.after(retry)}}
}
function go(m,i=0){
 if(!album)return
 const dir=m>page||m===page&&i>=pos?1:-1
 page=m;pos=i
 main.style.setProperty('--x',dir*18+'%');main.style.setProperty('--r',dir*49+'deg')
 nav.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-current',j===page))
 const btn=nav.children[m];nav.scrollLeft=btn.offsetLeft-nav.offsetLeft-nav.clientWidth/2+20
 $('#back').disabled=!page
 $('#next').textContent=m===13?'↺':'→'
 $('footer small').textContent=months[m]+' / 2026'
 if(!m){
 main.innerHTML='<div class="intro"><h1><i>Our</i> 2026</h1><div><h2>우리 넷의 한 해</h2><p>사진 '+all.filter(a=>!a.v).length+'장 &nbsp;·&nbsp; 영상 '+all.filter(a=>a.v).length+'편</p></div><button class="cta" onclick="go(1)">1월부터 보기 →</button></div><div class="grid"></div>'
 for(const a of all){
 const b=document.createElement('button')
 b.className='tile';b.style.cssText='--a:'+((a.id*19%9-4)*.62)+'deg;--d:'+Math.min(.8,a.id*.018)+'s'
 b.innerHTML='<img alt="'+a.m+'월 '+(a.v?'영상':'사진')+'" src="'+thumb(a)+'"><span>'+pad(a.m)+' / '+pad(a.id)+'</span>'+(a.v?'<b>▶</b>':'')
 b.onclick=()=>go(a.m,album[a.m-1].indexOf(a));$('.grid').append(b)
 }
 }else if(m===13){
 const a=all.find(a=>a.cover)||all.at(-1)
 main.innerHTML='<div class="end"><img alt="우리 가족" src="'+thumb(a)+'"><h2>우리 가족, 2026년 한 해<br>정말 수고 많았어요.</h2><p>같이 밥을 먹고, 먼 길을 떠나고,<br>촛불을 불 때마다 함께여서 참 좋았어요.<br>내년에도 우리 넷, 자주 웃고 건강해요.</p><button class="cta" onclick="go(0)">↺ &nbsp; 처음으로</button></div>'
 load(a,$('.end img'))
 }else{
 const group=album[m-1],a=group[i]
 main.innerHTML='<section class="month"><article><small>2026 &nbsp; / &nbsp; '+months[m]+'</small><h1>'+pad(m)+'</h1><h2>'+m+'월, '+titles[m]+'</h2><p>'+(a?'':m===3?'엄마, 아빠에게':'잠시 쉬어 가는 한 페이지.')+'</p><div class="strip"></div></article><div class="stage"></div></section>'
 if(a){
 group.forEach((f,j)=>{
 const b=document.createElement('button')
 b.innerHTML='<img alt="'+(j+1)+'번째 '+(f.v?'영상':'사진')+'" src="'+thumb(f)+'">'+(f.v?'<b>▶</b>':'')
 b.setAttribute('aria-current',j===i);b.onclick=()=>go(m,j);$('.strip').append(b)
 })
 const strip=$('.strip');strip.scrollLeft=strip.children[i].offsetLeft-strip.offsetLeft-strip.clientWidth/2+24
 $('.stage').innerHTML='<div class="print">'+(a.v?'<video controls playsinline muted loop poster="'+thumb(a)+'"></video>':'<button aria-label="사진 확대"><img alt="'+m+'월 가족사진" src="'+thumb(a)+'"></button>')+'<div class="row"><span>● '+(a.v?'CLIP':'FRAME')+' '+pad(a.id)+'</span><span>'+pad(i+1)+' / '+pad(group.length)+'</span></div></div>'
 const el=$('.print img,.print video')
 load(a,el)
 if(!a.v){
 $('.print button').onclick=()=>{$('dialog img').src=el.src;dialog.showModal(); load(a,$('dialog img'))}
 const p=$('.print')
 if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
 p.onpointermove=e=>{const r=p.getBoundingClientRect();p.style.transform='rotateY('+((e.clientX-r.left)/r.width-.5)*13+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*11+'deg)'}
 p.onpointerleave=()=>p.style.transform=''
 }
 }
 }else $('.stage').innerHTML='<div class="note">✳<br><br><span style="font:500 clamp(16px,2vw,24px)/1.8 serif;word-break:keep-all">봄이 오면 같이 걷고 싶어요.<br>꽃 피는 길을 천천히, 넷이서.<br>돌아오는 길엔 맛있는 것도 먹고요.</span><br><br>♡</div>'
 }
 window.scrollTo(0,0)
}
function step(d){
 if(!album||dialog.open)return
 if(page===13&&d>0)return go(0)
 if(page>0&&page<13&&album[page-1][pos+d])return go(page,pos+d)
 if(page+d>=0)go(page+d,d<0?Math.max(0,(album[page-2]?.length||0)-1):0)
}
$('#back').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
dialog.onclick=()=>dialog.close()
onkeydown=e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)}
main.ontouchstart=e=>{x=e.target.closest('.strip,video')?null:e.touches[0].clientX;y=e.touches[0].clientY}
main.ontouchend=e=>{let t=e.changedTouches[0],dx=x-t.clientX;if(x!=null&&Math.abs(dx)>Math.max(55,Math.abs(t.clientY-y)*1.6))step(Math.sign(dx))}
async function init(){
 try{
 const raw=atob(location.hash.slice(1).replaceAll('-','+').replaceAll('_','/'))
 key=await crypto.subtle.importKey('raw',Uint8Array.from(raw,c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt'])
 album=JSON.parse(new TextDecoder().decode(await read('index')));all=album.flat()
 months.forEach((name,m)=>{const b=document.createElement('button');b.textContent=m===0?'▦':m===13?'♥':pad(m);b.setAttribute('aria-label',m===0?'전체 사진':m===13?'마지막 인사':m+'월');b.onclick=()=>go(m);nav.append(b)})
 $('footer').hidden=false;go(0)
 }catch{$('.lock p').textContent=location.hash?'앨범을 열 수 없어요. 연결 상태와 링크를 확인해 주세요.':'가족에게 받은 전체 링크로 열어 주세요.'}
}
init()
