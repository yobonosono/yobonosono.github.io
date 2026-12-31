(()=>{
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)),preview=window.preview
let page=null,timer,watch
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const swap=(el)=>{if(el.animate&&!reduced)el.animate([{transform:'translateY(13px)'},{transform:'translateY(0)'}],{duration:460,easing:'ease-out'})}
let cancel=()=>{}
function motion(){
 cancel()
 const banner=$('.banner'),media=matchMedia('(prefers-reduced-motion: reduce)')
 const handlers=new AbortController(),opt={signal:handlers.signal}
 let index=0,paused=media.matches,sku=0,raf
 let elapsed=0,stamp=performance.now()
 const toggle=v=>{elapsed=0;stamp=performance.now();paused=v;banner.classList.toggle('stopped',v);$('#pause').textContent=v?'▷':'Ⅱ';$('#pause').setAttribute('aria-label',v?'Play slideshow':'Pause slideshow')}
 const scenes=all('.frame'),tabs=all('[data-slide]')
 function go(i,manual=true){
 index=(i+scenes.length)%scenes.length
 if(manual)toggle(true)
 scenes.forEach((x,j)=>{x.hidden=index!==j;tabs[j].setAttribute('aria-pressed',index===j)})
 draw()
 }
 function swipe(el,fn){
 let start
 el.ontouchstart=e=>{start=e.touches[0]}
 el.ontouchend=e=>{if(!start)return;const a=e.changedTouches[0],d=start.clientX-a.clientX;if(Math.abs(d)>55&&Math.abs(d)>1.6*Math.abs(start.clientY-a.clientY))fn(d>0?1:-1)}
 }
 const layer=all('.crop img'),packs=all('.spot .stage img,.product .stage img')
 const shelf=$('.lineup53'),moment=$('.panorama'),run=$('.run53'),stage=$('.set53'),first=$('.intro53'),last=$('.reveal53')
 document.body.classList.toggle('front53',!!banner)
 document.body.classList.toggle('item53',!!run)
 const clamp=x=>Math.max(0,Math.min(1,x))
 function draw(){
 raf=0
 document.body.classList.toggle('past53',scrollY>2)
 if(last){
 const active=innerWidth>760&&!media.matches&&innerHeight>580
 const t=active?clamp(-run.getBoundingClientRect().top/Math.max(1,run.offsetHeight-stage.offsetHeight)):0
 const m=clamp(t/.74)
 stage.style.setProperty('--turn',active?m*m*(3-2*m):media.matches?0:clamp(scrollY/innerHeight)*.7)
 stage.style.setProperty('--exit',clamp(t/.32))
 stage.style.setProperty('--enter',clamp((t-.5)/.32))
 first.inert=active&&t>.32
 last.inert=active&&t<.55
 }
 if(media.matches)return
 if(shelf){
 const b=shelf.getBoundingClientRect()
 if(b.bottom>0&&b.top<innerHeight)shelf.style.setProperty('--spread',clamp((innerHeight-b.top)/(b.height*.79)))
 }
 if(stage&&!last)stage.style.setProperty('--lift',clamp(scrollY/stage.offsetHeight))
 if(moment){
 const r=moment.getBoundingClientRect()
 if(r.bottom>0&&r.top<innerHeight)moment.style.setProperty('--life',Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height))))
 }
 const gain=innerWidth<=760?.34:1
 if(banner)scenes[index].firstElementChild.firstElementChild.style.translate='0 '+Math.min(45,scrollY*.08)*gain+'px'
 for(const el of [...layer,...packs]){
 const r=el.parentElement.getBoundingClientRect()
 if(r.bottom<0||r.top>innerHeight)continue
 let progress=(innerHeight-r.top-r.bottom)/(innerHeight+r.height)
 if(layer.includes(el)){el.style.transform='scale(1.14)';el.style.translate='0 '+(progress*6*gain)+'%'}
 else el.style.translate='0 '+(-progress*21*gain)+'px'
 }
 }
 const queue=()=>{document.body.classList.toggle("past53",scrollY>2);if(!raf)raf=requestAnimationFrame(draw)}
 if(banner){
 tabs.forEach((b,j)=>{b.setAttribute('aria-label',b.textContent);b.onclick=()=>go(j)})
 $('#prev').onclick=()=>go(index-1);$('#next').onclick=()=>go(index+1)
 $('#pause').onclick=()=>toggle(!paused)
 toggle(paused);swipe(banner,d=>go(index+d))
 timer=setInterval(()=>{
 const now=performance.now(),delta=Math.min(200,now-stamp)
 stamp=now
 if(paused||document.hidden||$('.frame a:hover,.reel:hover,nav.open')||scrollY>=100)return
 elapsed+=delta
 if(elapsed>=8000){elapsed=0;go(index+1,false)}
 banner.style.setProperty('--played',elapsed/8000)
 },80)
 banner.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')&&e.target.id!=='pause')toggle(true)})
 const spots=all('.spot'),picks=all('[data-pick]')
 function pick(i){sku=(i+spots.length)%spots.length;spots.forEach((s,j)=>{s.hidden=sku!==j;picks[j].setAttribute('aria-pressed',sku===j)});draw()}
 picks.forEach((b,i)=>b.onclick=()=>pick(i))
 all('[data-step]').forEach(b=>b.onclick=()=>pick(sku+Number(b.dataset.step)))
 swipe($('.highlights'),d=>pick(sku+d))
 }
 media.addEventListener('change',()=>{reduced=media.matches;if(reduced){if(banner)toggle(true);layer.forEach(e=>e.style.transform='none')}draw()},opt)
 window.addEventListener('scroll',queue,{passive:true,...opt});window.addEventListener('resize',queue,opt);draw()
 cancel=()=>{handlers.abort();cancelAnimationFrame(raf)}
}


function bind(){
 extras()
 clearInterval(timer)
 if(watch)watch.disconnect()
 motion()
 if('IntersectionObserver' in window&&!reduced){
 watch=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{if(isIntersecting){swap(target);watch.unobserve(target)}}),{threshold:.12})
 all('.heading,.row,.bridge,.supply,.insight,.composition').forEach(x=>watch.observe(x))}
 if($('#search'))finder()
 all('nav a').forEach(a=>{if(a.getAttribute('href').endsWith(page.startsWith('guide-')?'health-guides.html':$('.quote')?'hospital-care.html':page))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})

}
function nav(v){$('nav').classList.toggle('open',v);$('#menu').setAttribute('aria-expanded',String(v));$('#menu').textContent=v?'×':'☰'}
function finder(){
 const input=$('#search'),entries=all('.tile')
 let kind=0
 const search=()=>{
 let count=0
 const words=input.value.trim().toLowerCase().split(/\s+/)
 entries.forEach(el=>{
 const group=el.dataset.meta
 const visible=(!kind||group.includes(types[kind].dataset.kind))&&words.every(w=>(el.textContent+' '+(el.dataset.meta||'')).toLowerCase().includes(w))
 el.hidden=!visible
 if(visible)count++
 })
 $('#results').textContent=count+(count===1?' match':' matches')
 $('#nothing').hidden=count!==0
 }
 const types=all('[data-kind]')
 types.forEach((b,i)=>b.onclick=()=>{kind=i;types.forEach((t,j)=>t.setAttribute('aria-pressed',String(i===j)));search()})
 input.oninput=search
 $('#reset').onclick=()=>{input.value='';types[0].click();input.focus()}
 search()
}
function extras(){
 const mail=$('#enquiry')
 if(mail){
 mail.oninput=()=>$('.draft').hidden=true
 mail.onsubmit=e=>{
 e.preventDefault()
 const data=new FormData(mail),msg=Array.from(data,([k,v])=>k+': '+v).join('\n')
 $('.draft').hidden=false
 $('.draft').textContent='If your email app does not open, send this to info@trefoil.in\n\n'+msg
 location.href='mailto:info@trefoil.in?subject='+encodeURIComponent(data.get('Enquiry'))+'&body='+encodeURIComponent(msg)
 }
 }
 if($('.check')){
 const checks=all('.check input')
 const count=()=>$('.status').textContent=checks.filter(el=>el.checked).length+' of 3 checked'
 checks.forEach(e=>e.onchange=count)
 $('[data-reset]').onclick=()=>{checks.forEach(e=>e.checked=false);count()}
 count()
 }
 const form=$('form[data-item]')
 if(form){
 form.oninput=()=>$('.draft').hidden=true
 form.onsubmit=e=>{
 e.preventDefault()
 const vals=new FormData(form),name=form.dataset.item
 const message='Hello Trefoil,\n\nPlease send a quotation, current technical sheet and lead time for '+name+'.\nFacility: '+vals.get('facility')+'\nQuantity: '+vals.get('qty')+' units\nDelivery: '+vals.get('city')+'\n\nPlease confirm the following. '+form.dataset.fields
 $('.draft').textContent='If your mail app does not open, copy this request to info@trefoil.in\n\n'+message
 $('.draft').hidden=false
 location.href='mailto:info@trefoil.in?subject='+encodeURIComponent('Quote for '+name)+'&body='+encodeURIComponent(message)
 }
 }
}
$('#menu').onclick=()=>{
 const open=!$('nav').classList.contains('open')
 nav(open)
 if(open)$('nav a').focus({preventScroll:true})
}
document.addEventListener('focusin',e=>{if(!e.target.closest('nav,#menu'))nav(false)})
window.addEventListener('resize',()=>{if(innerWidth>1120)nav(false)})
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))nav(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open')){nav(false);$('#menu').focus()}})
function route(){
 const [id,anchor]=preview?location.hash.slice(1).split('#'):[location.pathname.split('/').pop(),location.hash.slice(1)]
 const file=preview&&!(id in preview.pages)?'index.html':id
 if(page!==file){
 nav(false)
 const moved=!!page
 page=file
 if(preview){
 const [title,html]=preview.pages[file]
 document.title=title+' | Trefoil Pharmaceuticals'
 $('main').innerHTML=html.replace(/src="(assets\/[^"]+)"/g,(_,path)=>'src="'+preview.assets[path]+'"')
 $('.finder').hidden=file==='care-finder.html'
 all('a[href]').forEach(a=>{const h=a.getAttribute('href');if(/^[a-z0-9-]+\.html/.test(h))a.setAttribute('href','#'+h);else if(/^#[a-z]+$/.test(h))a.setAttribute('href','#'+file+h);else if(h.endsWith('#top'))a.setAttribute('href','#'+file+'#top');else if(h.endsWith('#main'))a.setAttribute('href','#'+file+'#main')})
 if(moved)$('main').focus({preventScroll:true})
 if(!anchor)window.scrollTo({top:0,behavior:'instant'})
 }
 bind()
 }
 if($(".mock")&&anchor!=="top"&&anchor!=="main"){const cards=all("[data-mock]"),chosen=cards.find(el=>el.dataset.mock===anchor)||cards[0];cards.forEach(el=>el.hidden=el!==chosen);window.scrollTo({top:0,behavior:"instant"})}
 if(anchor&&document.getElementById(anchor)){document.getElementById(anchor).scrollIntoView({behavior:'instant'});if(anchor==='search')$('#search').focus({preventScroll:true})}
}
window.addEventListener('hashchange',route)
route()
})()
