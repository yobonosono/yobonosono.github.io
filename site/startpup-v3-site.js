const eventsSeen=new Set();
const viewer=document.querySelector('dialog'),large=viewer.querySelector('img');
let shots=[],frameIndex=0,magnification=1;
function sizeImage(n){
 magnification=Math.min(6,Math.max(1,n));large.style.width=magnification*100+'%';
 const pan=viewer.querySelector('.pan');pan.scrollTop=0;pan.scrollLeft=0;
 by('minus').disabled=magnification===1;by('plus').disabled=magnification===6;
}
function picture(index){
 frameIndex=(index+shots.length)%shots.length;
 const img=shots[frameIndex];large.src=img.src;large.alt=img.alt;
 by('cap').textContent=img.alt;by('count').textContent=(frameIndex+1)+' / '+shots.length;sizeImage(1)
}
document.querySelectorAll('figure button').forEach(button=>button.onclick=()=>{
 stopMotion();shots=[...button.closest('article').querySelectorAll('figure img')];picture(shots.indexOf(button.querySelector('img')));viewer.showModal()
});
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.addEventListener('keydown',e=>{
 if(e.target.classList?.contains?.('pan')&&magnification>1)return;
 if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();picture(frameIndex+(e.key==='ArrowRight'?1:-1))}
});
const by=id=>document.getElementById(id),intro=by('intro'),site=by('site'),reveal=by('reveal');
by('prev').onclick=()=>picture(frameIndex-1);by('next').onclick=()=>picture(frameIndex+1);
by('plus').onclick=()=>sizeImage(magnification+1);by('minus').onclick=()=>sizeImage(magnification-1);by('fit').onclick=()=>sizeImage(1);
let active=false,step,timer,role;
function pup(t){
 const pi=Math.PI,S=Math.sin,C=Math.cos,cl=x=>Math.max(0,Math.min(x,1)),ease=x=>(1-C(pi*cl(x)))/2;
 const phase=2*pi*3.1*t, run=1-ease((t-1.56)/.44)+ease((t-4.58)/.38), breath=S(t*4)*.55, bounce=breath-2.8*run*S(phase);
 const lean=ease((t-2.29)/.36)-ease((t-3.68)/.38);
 const tilt=lean*-15+run*4*C(phase)+2*S(t*4), blink=1-.94*Math.max(0,1-Math.abs(t-3.36)/.11,1-Math.abs(t-2.06)/.09);
 const wag=22*S(2*pi*t*3.65)*(1-.66*run);
 let leg=(x,off,far)=>{
 const a=phase+off,dx=run*9*C(a),lift=run*9*Math.max(0,S(a)),y=37-lift;
 return '<path d="M'+(x-4)+' '+(17+bounce)+' Q'+(x-5+dx*.4)+' '+(y-6)+' '+(x+dx-7)+' '+(y-5)+' q-4 5 2 5 h6 q4 0 4 -5 L'+(x+6)+' '+(16+bounce)+'" fill="'+(far?'#f7f7f5':'#f7f7f5')+'"/>'};
 const eyes=[-1,1].map(k=>'<ellipse cx="'+(k*13+65)+'" cy="61" rx="3.9" ry="'+(5.7*blink)+'"/>').join('');
 return `<g stroke="#111110" stroke-width="3.4" fill="#f7f7f5" stroke-linecap="round" stroke-linejoin="round">
 <g transform="translate(32 ${9+bounce}) rotate(${wag})"><path d="M-3 4 Q15 0 13 -15" fill="none"/></g>
 ${leg(-16,pi,true)}${leg(15,1.05,true)}
 <g transform="translate(0 ${bounce})"><path d="M-26 7 Q-20 -4 4 -4 C18 -6 36 -7 36 12 Q36 25 24 26 L-12 26 Q-27 24 -26 7Z"/></g>
 ${leg(0,0,false)}${leg(31,pi+1.05,false)}
 <g transform="translate(-19 ${-4+bounce+run*1.4*S(phase+.6)-lean*1.5}) rotate(${tilt}) scale(.47) translate(-65 -74)" fill="#111110" stroke="none">
 <path fill="#f7f7f5" d="M30 34 Q64 7 101 34 C137 112 114 135 65 135 S-4 111 30 34"/>
 <path d="M23 38 C12 63 5 81 6 98 Q9 141 65 141 Q121 141 124 98 C125 81 118 63 107 38 L96 37 C104 57 115 80 112 100 Q108 125 80 128 Q70 129 71 103 C94 96 84 82 65 82 C46 82 36 96 59 103 Q60 129 50 128 Q22 125 18 100 C15 80 26 57 34 37Z"/>
 <path transform="rotate(${run*9*S(phase)+lean*5} 28 40)" d="M22 43 C17 20 25 7 36 7 C51 7 45 28 33 45Z"/>
 <path transform="rotate(${-run*9*S(phase)-6*lean} 102 40)" d="M108 43 C113 20 105 7 94 7 C79 7 85 28 97 45Z"/>
 ${eyes}</g></g>`
}

function itch(t,beats=4){
 const sin=Math.sin,pi=Math.PI,ease=x=>(1-Math.cos(Math.min(1,Math.max(0,x))*pi))/2;
 const up=ease(t/.19)*ease((1-t)/.19),k=sin((t-.19)/.62*beats*2*pi)*up;
 const tilt=up*13+3*k,eye=1-.92*up;
 const x=13-13*up-2*k,y=33-45*up+6*k;
 let face=pup(2.25).split('<g transform="translate(-19 ')[1].split('stroke="none">')[1].split('</g>')[0].replace(/ry="[^"]+"/g,'ry="'+(5.7*eye)+'"');
 if(up>.68)face=face.split('<ellipse')[0]+'<path d="M46 61q6 6 12 0 M72 61q6 6 12 0" stroke="#111110" stroke-width="4" stroke-linecap="round" fill="none"/>';
 return `<g fill="#f7f7f5" stroke="#111110" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
 <path d="M26 26Q45 32 47 ${15+3*k}" fill="none"/>
 <path d="M-24 12L-24 29Q-32 37 -22 37H-16Q-12 37 -12 30L-11 14"/>
 <path d="M-21 0Q-4 -16 16 -1C33 8 43 36 24 36H4Q-23 29 -21 0"/>
 <path d="M-8 21L-7 29Q-16 37 -6 37H0Q4 37 4 30L5 16"/>
 <g transform="translate(-20 ${-5+1.5*k}) rotate(${tilt}) scale(.47) translate(-65 -74)" fill="#111110" stroke="none">${face}</g>
 <path d="M18 18 Q33 12 34 26 Q34 37 25 37 H14 Q6 37 12 30 L19 28" />
 ${up>.015?`<path d="M31 27 Q20 ${18-6*up} ${x+5} ${y-3} Q${x-1} ${y-9} ${x-4} ${y-3} Q${x-6} ${y+2} ${x+2} ${y+4} L${22-2*up} ${37-8*up} Q27 ${37-3*up} 31 27Z"/>`:''}
 ${up>.93?'<path d="M12 -25l4 -6 M18 -20l7 -2" stroke-width="2.4" fill="none"/>':''}</g>`
}

const little=by('scratch'),quiet=matchMedia('(prefers-reduced-motion: reduce)');
let busy=false,finish,frame;
function settle(){
 clearTimeout(finish);cancelAnimationFrame(frame);busy=false;
 little.innerHTML=itch(0);
}
function pauseForPup(next){
 if(!active||busy||reveal.open)return;
 clearTimeout(timer);
 if(quiet.matches){next();return}
 busy=true;
 const start=performance.now(),duration=[0,1550,1250,950][step],beats=[0,4,3,2][step];
 function draw(now){
  if(!busy)return;
  const t=Math.min(1,Math.max(0,(now-start)/duration));
  little.innerHTML=itch(t,beats);
  if(t<1)frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw);
 finish=setTimeout(()=>{settle();if(active&&!reveal.open)next()},duration);
}
settle();
function attentive(t,attention=0){
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>.5-.5*Math.cos(Math.PI*clamp(x)),sin=Math.sin,cos=Math.cos;
 const sit=ease((t-.91)/.38),run=1-ease((t-.68)/.32),phase=t*17.4;
 const grin=ease((t-1.16)/.28),nod=sin(Math.PI*clamp((t-.95)/.44));
 const wag=sin(t*20)*Math.max(0,1-ease((t-1.35)/.55))*12+attention*17*sin(t*21);
 const tilt=run*4*cos(phase)-sit*5-attention*6;
 const bounce=-run*2.6*sin(phase),s=n=>n*sit;
 const leg=(x,offset)=>{const dx=run*8*cos(phase+offset),y=37-run*9*Math.max(0,sin(phase+offset));return `<path d="M${x-5} ${17+bounce} L${x-5+dx} ${y-7} q-9 7 -1 7 h7 q4 0 4 -5 L${x+5} ${16+bounce}"/>`};
 const face=pup(2.25).split('stroke="none">')[1].split('</g>')[0].replace(/Q70 129 71 103.*?Q60 129 50 128/,'Q65 131 50 128');
 return `<g transform="translate(${125*Math.pow(1-clamp(t/1.03),1.55)} 0)" fill="#f7f7f5" stroke="#111110" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">
 <g transform="translate(${32-s(5)} ${10+s(16)+bounce}) rotate(${wag})"><path d="M-3 1 Q15 ${1+s(6)} 18 -13" fill="none"/></g>
 ${leg(-17,Math.PI)}${leg(15,1.1)}
 <path d="M-24 4 Q-5 ${-9+bounce} 16 ${-4+s(4)+bounce} C36 ${-7+s(15)+bounce} 42 ${25+s(11)} 25 ${26+s(10)} H3 Q-24 29 -24 4"/>
 ${leg(-s(3),0)}
 ${sit<.04?leg(30,Math.PI+1.1):`<path d="M${25-s(7)} ${17+sit} Q${33} ${14-s(2)} 34 26 Q34 37 ${30-s(5)} 37 H${22-s(8)} Q${15-s(9)} 37 ${22-s(10)} 30 L${25-s(6)} 27"/>`}
 <g transform="translate(-20 ${-5+bounce+3*nod}) rotate(${tilt}) scale(.47) translate(-65 -74)" fill="#111110" stroke="none">
 ${face}
 <ellipse cx="65" cy="89" rx="17.5" ry="10.5"/>
 <path d="M65 96V${129-19*grin}" fill="none" stroke="#111110" stroke-width="${11-5*grin}"/>
 <path d="M47 104 Q65 123 83 104" stroke="#111110" stroke-width="5.5" fill="none" opacity="${grin}" stroke-linecap="round"/>
 </g></g>`
}
const pal=by('pal');
let animationId,welcoming=false,lastCue=-Infinity;
function atRest(){if(!pal)return;
 cancelAnimationFrame(animationId);welcoming=false;pal.innerHTML=attentive(2);
}
function perform(greeting){
 stopMotion();holdUntil=performance.now()+2200;
 if(quiet.matches||site.hidden){atRest();return}
 cancelAnimationFrame(animationId);
 welcoming=greeting;
 let start;
 function paint(now){
  if(site.hidden||quiet.matches){atRest();return}
  if(start===undefined)start=now;
  const time=(now-start)/1000;
  if(time>=(greeting?1.95:.85)){atRest();return}
  pal.innerHTML=greeting?attentive(time):attentive(2+time,Math.sin(Math.PI*time/.85));
  animationId=requestAnimationFrame(paint)
 }
 animationId=requestAnimationFrame(paint)
}
function greet(){if(!pal)return;lastCue=-Infinity;perform(true)}
atRest();
function arm(ms=20000){
 clearTimeout(timer);timer=setTimeout(()=>explain('idle'),ms)
}
function begin(){
 if(by("continue").firstChild)by("continue").firstChild.textContent=returnToLab?"Back to the Sandbox ":"See how we can help ";settle();atRest();
 count('intro_start');active=true;step=1;role='';by('first').hidden=false;by('gate').hidden=true;
 site.hidden=true;intro.hidden=false;window.scrollTo({top:0,behavior:'instant'});arm()
}
function gate(repeat){
 step=repeat?3:2;
 by('first').hidden=true;by('gate').hidden=false;
 by('over').textContent=repeat?'Step 3 of 3 · Visitor profile':'Step 2 of 3 · Project access';
 by('prompt').innerHTML=repeat?'Your role, <em>again.</em>':'Your <em>role?</em>';
 by('instruction').textContent=repeat?'Your previous selection wasn’t saved. Please choose again.':'Select your role to view our projects.';
 by('prompt').focus({preventScroll:true});arm(repeat?10000:15000)
}
intro.querySelectorAll('.choices button').forEach(b=>b.onclick=()=>pauseForPup(()=>gate(false)));
by('roles').querySelectorAll('button').forEach(b=>b.onclick=()=>{
 pauseForPup(()=>{if(step===2){role=b.textContent;gate(true)}else if(step===3)explain('done')})
});
function explain(reason){
 if(!active||reveal.open)return;settle();
 clearTimeout(timer);
 by('question').textContent='Still here?';
 by('why').textContent=step===3?'A confusing choice. An unnecessary question. Then the same question again.':step===2?'You came to see our work. We asked you to tell us your role first.':'You came to see our work. We left you guessing where to click.';
 by('payoff').textContent='Your customers might not be. Small usability problems can cost you business.';
 reveal.showModal()
}
function enter(){settle();
 count(reveal.open?'intro_complete':'intro_skipped');active=false;clearTimeout(timer);if(reveal.open)reveal.close();
 intro.hidden=true;site.hidden=false;
 if(returnToLab){
  returnToLab=false;by('labPlay').scrollIntoView({block:'center'});by('labPlay').focus({preventScroll:true});return
 }
 if(pageAt()[0]==='home')greet();site.classList.add('enter');requestAnimationFrame(markSection);window.scrollTo({top:0,behavior:'instant'});
 document.querySelector('[data-page]:not([hidden]) h1')?.focus({preventScroll:true});try{localStorage.setItem('spB7','seen')}catch{}
}
by('bypass').onclick=by('continue').onclick=enter;
let returnToLab=false;
if(by('labPlay')&&typeof reveal.showModal==='function'){
 by('labPlay').hidden=false;
 by('labPlay').onclick=()=>{returnToLab=true;by('replay').click()}
}
by('replay').onclick=()=>{stopMotion();begin();by('bypass').focus()};
reveal.oncancel=e=>{e.preventDefault();enter()};
document.documentElement.addEventListener('mouseleave',e=>{if(e.clientY<=0&&matchMedia('(any-hover: hover)').matches)explain('exit')});
document.addEventListener('keydown',e=>{if(active&&e.key==='Escape'&&!reveal.open)enter()});
let seen=false;try{seen=localStorage.getItem('spB7')==='seen'}catch{}
if(typeof reveal.showModal==='function'){by('replay').hidden=false;if(location.search==='?intro=1'&&!location.hash&&!seen&&(!document.body.dataset.route||document.body.dataset.route==='home'))begin()}
const views=[...document.querySelectorAll('[data-page]')],menu=[...document.querySelectorAll('#bar nav a')],drawer=by('drawer'),dock=by('dock');
const nativePage=document.body.dataset.route;
const titles={"home": "Creative, UX and marketing for ambitious teams", "about": "About the collective", "approach": "Strategy, creative, UX and marketing services", "work": "Selected work and Sandbox", "onepage": "One-page website", "mobile": "Mobile shop UX check", "deck": "Pitch deck review", "content": "Content repurposing", "crm": "Email and CRM review", "agency": "Agency partners"};
function choosePlan(key){
 const valid=['review','create','idea','support'].includes(key)?key:'idea';
 document.querySelectorAll('[data-plan]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.plan===valid)));
 document.querySelectorAll('[data-result]').forEach(b=>b.hidden=b.dataset.result!==valid)
}
for(const b of document.querySelectorAll('[data-plan]'))b.onclick=()=>choosePlan(b.dataset.plan);
function pageAt(){
 const path=location.hash.slice(1).split('/');
 if((nativePage==='approach'||path[0]==='approach')&&path.at(-1)==='test')path[path.length-1]='review'; if(!nativePage&&path[0]==='contact')return [document.querySelector('[data-page]:not([hidden])')?.dataset.page||'home','contact'];
 return nativePage?[nativePage,path[0]]:[Object.hasOwn(titles,path[0])?path[0]:'home',path[1]]
}
function markSection(){
 const [page]=pageAt();
 for(const a of menu)if(a.dataset.nav===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
}
function showPage(first){
 stopMotion();
 const [page,item]=pageAt();
 if(drawer.open)drawer.close();
 views.forEach(view=>view.hidden=view.dataset.page!==page);
 document.title='StartPup — '+titles[page];markSection();
 if(page==='approach')choosePlan(item);if(first)count(active?'entry_demo':'entry_clean');
 let target=document.querySelector('[data-page="'+page+'"] h1');
 if(page==='about'&&item==='working-together')target=by(item);
 if(page==='home'&&item==='quick-starts')target=by(item);
 if(page==='about'&&item==='marketing')target=by(item);
 if(page==='work'&&['projects','sandbox','languages'].includes(item))target=by(item);
 if(page==='work'&&item&&!['projects','sandbox','languages'].includes(item)){
 const card=[...document.querySelectorAll('.project')].find(d=>d.dataset.case===item);
 if(card){card.open=true;target=card.querySelector('summary')}
 }
 if(page==='approach'&&item){
  if(['skills','process','start'].includes(item))target=by(item);
  else if(['idea','review','create','support'].includes(item))target=by('start');
 }
 if(item==='contact')target=by('contact');
 if(!site.hidden){
 if(!first||item){
 const deep=!!item&&target.tagName!=='H1';
 if(deep)target.scrollIntoView({block:'start',behavior:'instant'});
 else window.scrollTo({top:0,behavior:'instant'});
 const planTarget=page==='approach'&&['idea','review','create','support'].includes(item);
 (planTarget?document.querySelector('.picker button[aria-pressed=true]'):target).focus({preventScroll:true})
 }
 if(page==='home'&&!item)greet();
 if(page!=='home'&&(!first||nativePage&&document.referrer.startsWith(location.origin+'/')))performTrick(by('crossing'),'run');
 queuePup()
 }
}
by('openForm').onclick=e=>{
 if(!drawer.showModal){e.preventDefault();by('contact').scrollIntoView({block:'start'});form.elements.namedItem('name').focus({preventScroll:true});return}
 e.preventDefault();stopMotion();chooser.open=false;by('panelSlot').append(form);drawer.showModal();moveCheck();
 drawer.scrollTop=0;void 0
};
drawer.addEventListener('close',()=>{stopMotion();dock.append(form);moveCheck()});
by('returnHome').onclick=e=>{e.preventDefault();window.scrollTo({top:0,behavior:quiet.matches?'instant':'smooth'});by('bar').querySelector('a').focus({preventScroll:true})};
document.querySelector('.skip').onclick=e=>{e.preventDefault();const h=document.querySelector('[data-page]:not([hidden]) h1');h.focus();h.scrollIntoView({block:'start'})};
window.addEventListener('hashchange',()=>{if(active)enter();showPage(false)});
document.querySelectorAll('a[data-nav], a[href*="#sandbox"], a[href="#work/sandbox"]').forEach(a=>a.addEventListener('click',e=>{
 if(a.href===location.href){e.preventDefault();showPage(false)}
}));
document.querySelectorAll('.fold').forEach(b=>b.onclick=()=>{
 const card=b.closest('details');card.open=false;
 card.querySelector('summary').focus({preventScroll:true});card.scrollIntoView({block:'start'})
});
const form=by('enquiry');
const chooser=by('servicePicker'),toggleServices=by('serviceToggle'),options=[...chooser.querySelectorAll('input[type=checkbox]')];
function selectedServices(){return options.filter(box=>box.checked).map(box=>box.value)}
function syncBrief(){
 const checked=selectedServices();
 by('serviceSummary').textContent=checked.length?checked.join(', '):'Choose one or more';
 by('brief').textContent=checked.includes('Something else')?'Please describe what you need.':'What do you have in mind?';
 if(checked.length){by('serviceError').hidden=true;toggleServices.removeAttribute('aria-invalid')}
}
function closeServices(){chooser.open=false;toggleServices.focus({preventScroll:true})}
by('doneServices').onclick=closeServices;
chooser.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&chooser.open){e.preventDefault();e.stopPropagation();closeServices()}
});
document.addEventListener('click',e=>{if(chooser.open&&!chooser.contains(e.target))chooser.open=false});
document.addEventListener('focusin',e=>{if(chooser.open&&!chooser.contains(e.target))chooser.open=false});
form.addEventListener('change',syncBrief);
form.addEventListener('reset',()=>queueMicrotask(()=>{chooser.open=false;by('serviceError').hidden=true;toggleServices.removeAttribute('aria-invalid');syncBrief()}));
syncBrief();
let turnstileLoad;
function connectForm(form,access){
 const statusLine=by(access?'inviteResult':'result'),sendButton=form.querySelector('button[type=submit]');
 sendButton.disabled=false;
 let widget,loading=false,sitekey='';
 const retry=by('retryCheck');
 retry.onclick=()=>{retry.hidden=true;statusLine.textContent='';if(widget!==undefined){window.turnstile.remove(widget);widget=undefined}renderCheck()};
const offline=form.dataset.mode==='preview'||location.protocol==='file:';
function renderCheck(){
 if(offline||loading||widget!==undefined)return;
 const fail=()=>{retry.hidden=false;loading=false;statusLine.textContent='The spam check could not load. Check your connection and try again.'};
 function show(){
  try{
   widget=window.turnstile.render(access?'#inviteHuman':'#human',{sitekey,action:access?'access':'enquiry',size:'flexible',theme:'light','refresh-expired':'auto','error-callback':()=>{retry.hidden=false;statusLine.textContent='Please retry the spam check.'}});
   loading=false;
  }catch{fail()}
 }
 loading=true;
 async function configure(){
  try{if(!sitekey){const r=await fetch('/api/config',{signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();sitekey=(await r.json()).key;if(!sitekey)throw Error()}show()}catch{fail()}
 }
 if(window.turnstile)return configure();
 if(!turnstileLoad)turnstileLoad=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  const wait=setTimeout(()=>{script.remove();turnstileLoad=null;reject()},12000);script.onload=()=>{clearTimeout(wait);resolve()};script.onerror=()=>{clearTimeout(wait);turnstileLoad=null;reject()};document.head.append(script)
 });
 turnstileLoad.then(configure,fail)
}
function moveCheck(){if(widget!==undefined){window.turnstile.remove(widget);widget=undefined;renderCheck()}}
form.addEventListener('focusin',renderCheck);
form.addEventListener('input',e=>{statusLine.textContent='';e.target.setCustomValidity('')});
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(sendButton.disabled)return;
 const data=Object.fromEntries(new FormData(form));
 data.kind=access?'access':'enquiry';
 if(!access){
  data.services=selectedServices();
  if(!data.services.length){
   chooser.open=true;by('serviceError').hidden=false;toggleServices.setAttribute('aria-invalid','true');toggleServices.focus();return
  }
 }
 const phone=data.mobile.trim().replace(/[ ().-]/g,'');
 if((access||phone)&&!/^\+[1-9]\d{7,14}$/.test(phone)){
  form.elements.mobile.setCustomValidity('Include the country code, for example +91 98765 43210.');form.reportValidity();return
 }
 data.mobile=phone;
 for(const key of access?['email']:['name','email','message']){
  data[key]=data[key].trim();
  if(!data[key]){form.elements[key].setCustomValidity('Please fill in this field.');form.reportValidity();return}
 }
 if(form.dataset.mode==='preview'||location.protocol==='file:'){
  if(!access)celebrate();statusLine.textContent='The form is complete. This preview hasn’t sent or saved your details.';return
 }
 if(!data['cf-turnstile-response']){renderCheck();if(retry.hidden)statusLine.textContent='Please complete the spam check before sending.';return}
 sendButton.disabled=true;statusLine.textContent='Sending…';
 try{
 const response=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});
 if(response.status===429){count('enquiry_error');statusLine.textContent='Please wait a minute before trying again.';return}
 if(!response.ok||(await response.json()).sent!==true)throw Error();
 count('enquiry_sent');statusLine.textContent=access?'Request received. We’ll review it and contact you by email.':'Thank you. Your enquiry has been sent.';form.reset();if(!access)celebrate()
 }catch{count('enquiry_error');statusLine.textContent='We couldn’t confirm delivery. Your message is still here. Please try again later.'}
 finally{sendButton.disabled=false;if(widget!==undefined)window.turnstile.reset(widget)}
});

return moveCheck;
}
const moveCheck=connectForm(form,false);
function replyChoices(){
 const absent=!by('enquiryMobile').value.trim();
 by('replyMethod').parentElement.hidden=absent;by('phoneChoice').disabled=absent;by('whatsAppChoice').disabled=absent;
 if(absent)by('replyMethod').value='Email'
}
by('enquiryMobile').addEventListener('input',replyChoices);
form.addEventListener('change',replyChoices);
form.addEventListener('reset',()=>queueMicrotask(replyChoices));
replyChoices();
let suggested=null;
chooser.addEventListener('change',e=>{if(e.target===suggested)suggested=null});
form.addEventListener('reset',()=>{suggested=null});
for(const action of document.querySelectorAll('[data-pick]')){
 action.onclick=()=>{
  const service=options.find(option=>option.value===action.dataset.pick);
  if(suggested&&suggested!==service){suggested.checked=false;suggested=null}
  if(service)count('service_'+options.indexOf(service));if(service&&!service.checked){service.checked=true;suggested=service}
  syncBrief();by('result').textContent='';by('openForm').click();
  if(drawer.open)form.elements.namedItem('name').focus({preventScroll:true})
 }
}

const fetchImage='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 36 22%22%3E%3Cpath fill=%22%23239383%22 d=%22M0 0h36v22H0z%22/%3E%3Ccircle cx=%2218%22 cy=%2211%22 r=%227%22 fill=%22%23f5c43b%22/%3E%3C/svg%3E';
const moves={
 scratch:['Intro','Scratch',1.65],sit:['Hero','Sit & smile',2.1],listen:['About','Listen',2.15],bow:['Approach','Bow',1.9],run:['Between sections','Scurry',6.6],fetch:['Work','Fetch',2.8],heel:['Process','Heel',2.5],paw:['Enquiries','Give paw',2.35],wag:['Form completed','Wag',2],sleep:['Idle','Doze',3.4],home:['Back to top','Run home',1.8]
};
function pose(key,p,width,thumbnail=fetchImage){
 const sin=Math.sin,pi=Math.PI,cap=x=>Math.max(0,Math.min(1,x)),ease=x=>(1-Math.cos(pi*cap(x)))/2;
 const t=p*moves[key][2],soft=ease(p*4)*ease((1-p)*4),blink=sin(pi*p),turn=Math.cos(2*pi*p);
 let x=0,y=0,opacity=1,extra='',g=attentive(2);
 if(key==='scratch')g=itch(p);
 if(key==='sit')g=attentive(t);
 if(key==='listen'||key==='wag'||key==='paw'||key==='sleep'){
   const tilt=key==='listen'?soft*(18*turn-3):key==='sleep'?soft*16:soft*5;
   const tail=key==='wag'?soft*31*sin(23*t):soft*7*sin(11*t);
   g=g.replace('translate(-20 -5) rotate(-5)', 'translate(-20 '+(-5+(key==='sleep'?soft*7:0))+') rotate('+(-5+tilt)+')').replace(/translate\(27 26\) rotate\([^)]+\)/,'translate(27 26) rotate('+tail+')');
   if(key==='paw'){
    const reach=soft*(1+.05*sin(t*11));
    g=g.replace(/<path d="M-22 [^>]*\/>/,`<path d="M-22 17 Q-26 26 ${-24-21*reach} ${30-3*reach} q-9 6 -1 7 Q-16 38 -12 23 L-12 16"/>`);
   }
   if(key==='sleep'&&soft>.36){
     g=g.replace(/<ellipse cx="52"[^>]*\/><ellipse cx="78"[^>]*\/>/,'<path d="M46 61q6 6 12 0 M72 61q6 6 12 0" stroke="#111110" stroke-width="4" stroke-linecap="round" fill="none"/>');
     extra='<text x="19" y="'+(-15-10*p)+'" font-size="17" font-family="Georgia" fill="#555" opacity="'+soft+'">z ᶻ</text>';
   }
 }
 if(key==='bow'){
  g=pup(2.1).replace(/translate\(-19 [^)]+\) rotate\([^)]+\)/,'translate(-19 '+(-4+soft*14)+') rotate('+(-9*soft)+')').replace('M-26 7 Q-20 -4 4 -4','M-26 16 Q-20 '+(-4+soft*12)+' 4 '+(-4+soft*5)).replace(/rotate\([^)]+\)/,'rotate('+(-21*soft+12*sin(20*t))+')');
 }
 if(key==='run'){
   x=(width/2+58)*(Math.max(0,1-t/2)**1.5-Math.max(0,(t-4.6)/2)**1.5);
   g=pup(t)
 }
 if(key==='fetch'||key==='heel'||key==='home'){
   const q=key==='fetch'?cap(p*1.85):p;
   x=(width/2+52)*(1-q)**1.45;
   if(key==='home')x=(width/2+56)*(1-p)-width/2*ease((p-.55)/.45);
   if(key==='heel')x=width*.33*(1-2*p);
   g=key==='fetch'&&q===1?attentive(1.1+(p-.54)*2.5):pup(q*1.56);
   if(key==='fetch'){
    const dy=4*sin(t*14)*(1-q)+ease((p-.55)*6)*9;
    extra='<g transform="translate(-44 '+(17+dy)+') rotate('+(-9+sin(13*t)*6*(1-q))+')"><rect x="-19" y="-3" width="39" height="27" rx="2" fill="white" stroke="#111" stroke-width="2.2"/><image href="'+thumbnail+'" x="-17" y="-1" width="35" height="23" preserveAspectRatio="xMidYMid slice"/></g>';
   }
 }
 return '<g transform="translate('+x+' '+y+')">'+g+extra+'</g>'
}
const pupFrames=new WeakMap(), spots=[...document.querySelectorAll('[data-trick]')], theatre=by('theatre'),motionScreen=by('screen');
function stopPup(svg){
 if(activePup===svg)activePup=null;
 cancelAnimationFrame(pupFrames.get(svg));svg.replaceChildren();svg.style.opacity=0
}
function performTrick(svg,key,manual=false,done=()=>{}){
 if(!svg)return;
 if(!manual&&(quiet.matches||site.hidden||theatre.open||document.querySelector('.project[open]')&&key!=='wag'))return;
 if(!manual&&(viewer.open||(drawer.open&&svg!==by('formPup'))))return;
 stopMotion();activePup=svg;holdUntil=performance.now()+1000;
 const w=100*svg.clientWidth/Math.max(1,svg.clientHeight);
 svg.setAttribute('viewBox',[-w/2,-50,w,100].join(' '));
 let start,previous=-100;
 function paint(now){
  if(activePup!==svg)return;
  if((manual&&!theatre.open)||(!manual&&(quiet.matches||site.hidden||theatre.open))){stopPup(svg);return}
  if(start===undefined)start=now;
  const p=Math.min(1,(now-start)/(svg.id==='crossing'?1100:1000*moves[key][2]));
  if(now-previous>=30||p===1){
   previous=now;
   svg.innerHTML=pose(key,p,w,svg.dataset.image);
   svg.style.opacity=manual?1:Math.max(0,Math.min(1,p*12,(1-p)*9))
  }
  if(p<1)pupFrames.set(svg,requestAnimationFrame(paint));
  else{if(!manual)stopPup(svg);else activePup=null;holdUntil=performance.now()+650;done()}
 }
 pupFrames.set(svg,requestAnimationFrame(paint))
}
const played=new Set();
function trigger(key){
 if(played.has(key)||site.hidden||quiet.matches||theatre.open)return;
 const svg=spots.find(s=>s.dataset.trick===key);
 if(!svg)return;
 played.add(key);performTrick(svg,key);
}
let activePup=null,holdUntil=0;
function stopMotion(){
 if(activePup)stopPup(activePup);
 if(pal)atRest();
}
function scrollCandidate(){
 if(occupied()||document.hidden||site.hidden||quiet.matches||theatre.open||drawer.open||viewer.open||activePup||welcoming||performance.now()<holdUntil)return;
 const top=by('bar').getBoundingClientRect().bottom;
 const mid=(innerHeight+top)/2;
 let best=null,distance=Infinity;
 for(const svg of spots){
  if(!svg.clientHeight||played.has(svg.dataset.trick))continue;
  const r=svg.getBoundingClientRect(),d=Math.abs((r.top+r.bottom)/2-mid);
  if(r.top>=top&&r.bottom<=innerHeight-12&&d<distance){best=svg;distance=d}
 }
 if(best)trigger(best.dataset.trick)
}
let driftTimer,priorY=scrollY,priorTime=performance.now(),speed=0;
function queuePup(event){
 clearTimeout(driftTimer);
 const now=performance.now();
 if(event?.type==='scroll'){
  speed=Math.abs(scrollY-priorY)/Math.max(1,now-priorTime);priorY=scrollY;priorTime=now;
  if(!theatre.open&&!drawer.open&&activePup&&activePup!==by('homePup')){
   const r=activePup.getBoundingClientRect();
   if(speed>1.25||r.bottom<0||r.top>innerHeight)stopPup(activePup)
  }
  if(welcoming&&speed>1.25)atRest()
 }
 driftTimer=setTimeout(scrollCandidate,Math.max(180+Math.min(420,speed*160),holdUntil-now+40))
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMotion();clearTimeout(driftTimer)}else queuePup()});
window.addEventListener('scroll',queuePup,{passive:true});
window.addEventListener('resize',queuePup);
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(queuePup,{threshold:.6});spots.forEach(el=>observer.observe(el))
}
queuePup();
for(const card of document.querySelectorAll('.project')){
 card.addEventListener('toggle',()=>{
  if(card.open){
   const target=card.querySelector('.delivery');
   target.dataset.image=card.querySelector('summary img').src;
   stopMotion();count('case_open')
  }
 })
}
const formPup=by('formPup');
form.addEventListener('focusin',()=>{stopMotion()},{once:true});
function celebrate(){performTrick(formPup,'wag')}
by('returnHome').addEventListener('click',()=>{performTrick(by('homePup'),'home')});
let napTimer,napped=false;
function napLater(){
 clearTimeout(napTimer);
 if(napped||site.hidden||quiet.matches)return;
 napTimer=setTimeout(()=>{
  if(occupied()||activePup||welcoming||site.hidden||theatre.open||document.hidden||document.querySelector('dialog[open]')||form.contains(document.activeElement))return;
  napped=true;performTrick(by('homePup'),'sleep')
 },16000)
}
for(const event of ['pointerdown','scroll','keydown','pointermove'])window.addEventListener(event,napLater,{passive:true});
napLater();
let selected='scratch',sequence=false,pauseId;
function sample(key,cycle=false){
 clearTimeout(pauseId);sequence=cycle;selected=key;
 by('moveName').textContent=moves[key][1];
 by('moment').textContent=moves[key][0];
 for(const b of by('examples').children)b.setAttribute('aria-pressed',String(b.value===key));
 by('tour').textContent=cycle?'Pause tour':'Play all';
 performTrick(motionScreen,key,true,()=>{
  if(!cycle)return;
  const next=Object.keys(moves)[Object.keys(moves).indexOf(key)+1];
  if(next)pauseId=setTimeout(()=>sample(next,true),420);
  else{sequence=false;by('tour').textContent='Play all'}
 })
}
for(const key of Object.keys(moves)){
 const b=document.createElement('button');b.textContent=moves[key][1];b.value=key;b.onclick=()=>sample(key);by('examples').append(b)
}
by('tour').onclick=()=>{
 if(sequence){clearTimeout(pauseId);sequence=false;cancelAnimationFrame(pupFrames.get(motionScreen));by('tour').textContent='Play all'}
 else sample('scratch',true)
};
by('again').onclick=()=>sample(selected);
by('showMoves').onclick=()=>{
 theatre.showModal();sample('scratch',!quiet.matches)
};
theatre.onclose=()=>{stopPup(motionScreen);clearTimeout(pauseId);queuePup()};

document.querySelectorAll('.policyLink').forEach(b=>b.onclick=()=>{stopMotion();by('privacy').showModal()});
document.querySelectorAll('[data-verify]').forEach(a=>a.onclick=e=>{
 if(location.protocol!=='file:'&&form.dataset.mode!=='preview')return;
 e.preventDefault();by('demoNote').textContent=a.dataset.verify==='request'?'Next, enter your mobile number with the country code to request access.':'After verification, you can open your email app to reach the team directly.';by('demo').showModal()
});
if(by('experience')&&typeof reveal.showModal==='function'){
 by('experience').hidden=false;by('experience').onclick=()=>by('replay').click()
}
function occupied(){return !!document.querySelector('.project[open],form:focus-within,dialog[open]')}
document.addEventListener('focusin',e=>{if(e.target.closest?.('form'))stopMotion()});

function count(name,once=false){
 if(location.protocol==='file:'||document.body.dataset.route==null||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 if(once&&eventsSeen.has(name))return;eventsSeen.add(name);
 navigator.sendBeacon?.('/api/count',name)
}
document.querySelectorAll('[data-plan]').forEach(b=>b.addEventListener('click',()=>count('plan_'+b.dataset.plan)));
form.addEventListener('focusin',()=>count('enquiry_start',true));
form.addEventListener('change',e=>{if(e.target.name==='services'&&e.target.checked)count('service_'+options.indexOf(e.target))});
window.addEventListener('pagehide',()=>{if(active)count('intro_abandoned')});
by('showMoves').hidden=false;showPage(true);

