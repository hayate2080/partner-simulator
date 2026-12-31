// One local clock for the illustrated portrait. Never advance the game or its RNG.
(function(root){
'use strict';
const {min,max,sin,cos,PI}=Math;
const clamp=(n,a=-1,b=1)=>max(a,min(b,n));
function ease(n){n=clamp(n,0,1);return n*n*(3-2*n)}
function pulse(t,attack,release){
 return t<0?0:t<attack?ease(t/attack):1-ease((t-attack)/release);
}
function player(mood,random=Math.random){
 const smile=mood==='happy', tired=mood==='upset',worried=mood==='anxious';
 const range=(a,b)=>a+random()*(b-a);
 const tempo=smile?1.13:tired?.88:worried?1.05:1;
 let time=0,phase=range(0,PI*2),glanceAt=range(1.35,2.95),blinkAt=range(.88,1.55);
 let down=.076,hold=.036,up=.131,twice=false;
 let x=0,y=0,x0=0,y0=0,tx=0,ty=0,glance=-1;
 let response=-10,direction=1,returning=false,gestureAt=range(2.5,5.9),gesture=0,gestureStart=-10;
 function react(){
  if(time-response<1.23)return;
  response=time;direction=random()<.5?-1:1;
  if(time<blinkAt||time-blinkAt>down+hold+up)blinkAt=time+.155;twice=false;gestureAt=time+range(3.8,7);
  x0=x;y0=y;tx=ty=0;glance=time;glanceAt=time+range(1.4,2.8);returning=false;
 }
 function step(dt){
  time+=clamp(dt,0,.046);
  const age=time-response;
  if(time>=glanceAt){
   // A short saccade leads a slower movement of the head, then returns.
   glance=time;x0=x;y0=y;
   tx=returning?0:(random()<.5?-1:1)*range(.73,1.85);
   ty=returning?0:range(-.4,worried?1.13:.72);
   gesture=tx/1.85;
   glanceAt=time+(returning?range(1.85,4.6):range(.48,1.23));
   returning=!returning;
  }
  const pos=ease((time-glance)/.115);
  x=x0+(tx-x0)*pos;y=y0+(ty-y0)*pos;
  const elapsed=time-blinkAt;
  let blink=0;
  if(!smile&&elapsed>=0){
   if(elapsed<down)blink=ease(elapsed/down);
   else if(elapsed<down+hold)blink=1;
   else if(elapsed<down+hold+up)blink=1-ease((elapsed-down-hold)/up);
   else{
    twice=!twice&&age>1.5&&random()<.105;
    blinkAt=time+(twice?range(.106,.185):range(2.6,6.15)*(worried?.83:1));
    down=range(.062,.088);hold=range(.024,.047);up=range(.106,.15)*(tired?1.27:1);
   }
  }
  const p=time*tempo;
  // Smooth sinusoidal breathing and a slower shift of weight at the neck.
  const lungs=p*1.49+.17*sin(.59*p)+phase;
  const breath=.84*sin(lungs)+.12*sin(2*lungs+.68);
  const follow=gesture*pulse(time-glance-.08,.34,.66);
  const reply=direction*pulse(age-.02,.455,.85);
  const sway=.48*sin(.94*p+.6*phase)+.24*sin(p*.42+phase);
  const tilt=clamp(sway+.2*follow+.63*reply);
  let nod=.17*sin(1.6*p+phase-.37)+.13*sin(.79*p+.39);
  if(time>=gestureAt){gestureAt=time+range(5.4,10.3);gestureStart=time}
  const beat=time-gestureStart;
  nod+=.53*pulse(beat,.35,.69);
  nod+=.83*pulse(age,.205,.41)-.33*pulse(age-.55,.23,.58);
  if(smile)nod+=.48*pulse(age-.34,.14,.31)+.21*pulse(beat-.46,.16,.28);
  const lag=.35*sin(1.54*p+phase-1.25)+.24*sin(.81*p-.52);
  const hair=clamp(lag+.24*follow+.56*direction*sin(age*8)*pulse(age,.28,.97));
  const swing=clamp(.26*sin(1.54*p+phase-.8)+.19*cos(.96*p)+.18*follow+
    .31*sin(10*beat)*pulse(beat,.25,.64)+.9*direction*sin(11*age)*pulse(age,.18,1.12));
  return {breath,tilt,nod:clamp(nod),hair,swing,blink,gazeX:x,gazeY:y,
          fast:!smile&&(blinkAt-time<.08)||age<.7||time-glance<.13};
 }
 
 return {react,step};
}
if(typeof module!=='undefined'&&module.exports){module.exports={player};return}
const key='futariPortraitMotion',reduce=root.matchMedia?.('(prefers-reduced-motion: reduce)');
let enabled=true;
try{enabled=localStorage.getItem(key)!=='off'}catch{}
const allowed=()=>enabled&&!reduce?.matches;
const makeCanvas=(width,height)=>{const c=document.createElement('canvas');c.width=width;c.height=height;return c};
// Keep the last decoded rig across harmless re-renders (e.g. action filters).
let current=null,raf=0,previous=null;
function pause(){if(raf)cancelAnimationFrame(raf);raf=0;if(current)current.last=0}
function dispose(){
 pause();
 const s=current;if(!s)return;
 current=null;s.observer?.disconnect();
 s.img.removeEventListener('load',s.load);
 s.canvas?.remove();s.img.classList.remove('is-animated');
}
function wake(){
 const s=current;
 if(!raf&&s?.paint&&s.visible&&!document.hidden&&allowed())raf=requestAnimationFrame(frame);
}
function frame(now){
 raf=0;const s=current;
 if(!s?.paint||!s.visible||document.hidden||!allowed())return;
 if(!s.img.isConnected){dispose();return}
 const elapsed=s.last?now-s.last:0;
 if(!s.last||elapsed>=(s.fast?13:31)){
  try{
   s.last=now;
   const pose=s.clock.step(elapsed/1000);s.fast=pose.fast;
   s.paint(s.ctx,pose,g=>s.eyes(g,pose));
   if(!s.shown){
    s.img.after(s.canvas);
    s.img.classList.add('is-animated');s.shown=true;
   }
  }catch{dispose();return}
 }
 wake();
}
function mount(){
 const img=document.querySelector('.hero img.hero-portrait');
 attach(img);
}
function attach(img){
 if(img&&img===current?.img&&img.dataset.mood===current.mood&&allowed()){wake();return}
 dispose();
 if(!img||!allowed()||!root.PortraitBody||!root.PortraitEyes){previous=null;return}
 const mood=img.dataset.mood;
 const same=previous?.mood===mood&&previous?.source===img.src;
 const s=current={img,mood,clock:same?previous.clock:player(mood),visible:true,last:0,shown:false};
 s.load=()=>{
  if(s!==current||s.paint||!img.naturalWidth)return;
  if(img.naturalWidth!==400||img.naturalHeight!==500){dispose();return}
  try{
   s.canvas=makeCanvas(400,500);
   s.canvas.className='hero-portrait motion-layer';
   s.canvas.setAttribute('aria-hidden','true');
   s.ctx=s.canvas.getContext('2d',{alpha:false});
   if(!s.ctx){dispose();return}
   if(!same){
    // Copy the sheet to a standalone canvas. Cached layers must not retain a
    // removed DOM subtree or point at an image being reused for a new mood.
    const sheet=makeCanvas(400,500);
    sheet.getContext('2d').drawImage(img,0,0);
    const eyes=root.PortraitEyes.create(sheet,mood,makeCanvas);
    const paint=root.PortraitBody.create(sheet,mood,makeCanvas);
    previous={mood,source:img.src,clock:s.clock,eyes,paint};
   }
   s.eyes=previous.eyes;s.paint=previous.paint;
   if('IntersectionObserver' in root){
    s.observer=new IntersectionObserver(entries=>{
     if(s!==current||!entries.length)return;
     s.visible=entries[entries.length-1].isIntersecting;
     if(s.visible)wake();else pause();
    });
    s.observer.observe(img);
   }
   wake();
  }catch{dispose()}
 };
 if(img.complete)s.load();else img.addEventListener('load',s.load,{once:true});
}
function settings(){
 const input=document.getElementById('portrait-motion');
 if(!input)return;
 input.checked=allowed();input.disabled=!!reduce?.matches;
 const hint=document.getElementById('portrait-hint');
 if(hint)hint.textContent=reduce?.matches?'端末の「視差効果を減らす」に合わせて静止画を表示しています。':'まばたきや呼吸、髪の揺れを表示します。';
 input.onchange=()=>{
  enabled=input.checked;
  try{localStorage.setItem(key,enabled?'on':'off')}catch{}
  mount();
 };
}
const labels={normal:'ふだん',happy:'笑顔',anxious:'不安',upset:'疲れ',angry:'怒り'};
function open(){
 const dlg=document.getElementById('dialog'),original=document.querySelector('.hero img.hero-portrait');
 if(!original||!dlg||dlg.open)return;
 dlg.innerHTML='<button class="close-dialog" data-command="closeDialog" aria-label="閉じる">×</button><h2>彼女の表情</h2>'+
  '<div class="art-frame"></div><div class="art-options">'+Object.entries(labels).map(([k,label])=>'<button type="button" data-expression="'+k+'">'+label+'</button>').join('')+'</div>';
 const frame=dlg.querySelector('.art-frame'),buttons=dlg.querySelectorAll('[data-expression]');
 function select(mood){
  if(current?.img.parentElement===frame&&current.mood===mood){current.clock.react();wake();return}
  const img=document.createElement('img');
  img.className='hero-portrait';img.alt=labels[mood];img.dataset.mood=mood;img.src=root.LIFE_PORTRAITS[mood];
  frame.replaceChildren(img);
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.expression===mood));
  attach(img);
  current?.clock.react();
 }
 for(const b of buttons)b.onclick=()=>select(b.dataset.expression);
 function react(){current?.clock.react();wake()}
 if(allowed()){
  frame.setAttribute('role','button');frame.tabIndex=0;frame.setAttribute('aria-label','タップして反応を見る');
  frame.onclick=react;
  frame.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)react()}};
 }
 dlg.addEventListener('close',()=>{frame.replaceChildren();mount()},{once:true});
 dlg.showModal();select(original.dataset.mood);
}
function resume(){
 const dlg=document.getElementById('dialog');
 const frame=dlg?.open?dlg.querySelector('.art-frame img'):null;
 if(frame)attach(frame);else mount();
 if(dlg?.open&&dlg.querySelector('#portrait-motion'))settings();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else wake()});
root.addEventListener('pagehide',pause);root.addEventListener('pageshow',wake);
reduce?.addEventListener?.('change',resume);
root.PortraitMotion={mount,settings,open};
})(globalThis);
