'use strict';
// Run with node portrait-test.js. No browser, native drawing libraries or real saves.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const Life = require('./life-engine');
const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const ui = new vm.Script(read('life-ui.js'), {filename:'life-ui.js'});
const art = {};
vm.runInNewContext(read('portraits.js'), {window:art});
const portraits = art.LIFE_PORTRAITS;
const saveKey = 'futariLifeV6', motionKey = 'futariPortraitMotion';
const noop = () => {};
function storage(values){
  return {getItem:key=>values.get(key)??null, setItem:(key,value)=>values.set(key,String(value))};
}

// Exercise real UI rendering in isolation from the graphics, including old 3D preferences.
function checkPortrait(save, expected){
  const values = new Map([['futariAvatar.view','3d'],[motionKey,'off']]);
  if(save) values.set(saveKey,JSON.stringify(save));
  const nodes = {}, handlers = {};
  const getElementById = id => nodes[id]??={
    classList:{add:noop},showModal(){this.open=true},close(){this.open=false}
  };
  let mounts=0, settings=0;
  const env={
    Life, LIFE_PORTRAITS:portraits, localStorage:storage(values),
    document:{getElementById,body:{addEventListener(type,fn){handlers[type]=fn}}},
    PortraitMotion:{mount(){mounts++},settings(){settings++}},
    navigator:{},scrollTo:noop,setTimeout:noop,clearTimeout:noop,requestAnimationFrame:noop
  };
  env.window=env;
  ui.runInNewContext(env);
  assert.equal(mounts,1);
  const image = nodes.app.innerHTML.match(/<img\b[^>]*\bhero-portrait\b[^>]*>/)?.[0];
  assert(image?.includes('src="'+portraits[expected]+'"'), 'Wrong source for '+expected);
  assert(image.includes('data-mood="'+expected+'"'));
  assert(!values.has(saveKey+'Recovery'));
  if(save) assert.deepEqual(JSON.parse(values.get(saveKey)),save);
  const click=dataset=>handlers.click({target:{closest:()=>({dataset})}});
  click({command:'settings'});
  assert.equal(settings,1);
  assert.match(nodes.dialog.innerHTML,/id="portrait-motion"/);
  assert.doesNotMatch(nodes.dialog.innerHTML,/avatar-controls|3D|WebGL/);
  click({command:'closeDialog'});
  if(save?.pending) click({choice:'0'});
  else if(!save) click({action:'breakfast'});
  const resumed=JSON.parse(values.get(saveKey));
  assert(Life.valid(resumed));
  if(save?.pending) assert(!resumed.pending);
  if(!save) assert.notEqual(resumed.slot,0);
}

assert.deepEqual(Object.keys(portraits).sort(),['angry','anxious','happy','normal','upset']);
assert.equal(new Set(Object.values(portraits)).size,5);
for(const data of Object.values(portraits)){
  assert.match(data,/^data:image\/webp;base64,UklGR/);
  const bytes=Buffer.from(data.split(',')[1],'base64');
  assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
  // The masks are calibrated on these 400x500 VP8 stills.
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8 ');
  assert.equal(bytes.readUInt16LE(26)&0x3fff,400);
  assert.equal(bytes.readUInt16LE(28)&0x3fff,500);
}
checkPortrait(null,'normal');
for(const [mood,herJoy,herEnergy] of [['happy',90,94],['anxious',25,58],['normal',60,62],['upset',54,12]]){
  const save={...Life.initial(816),day:42,money:78942,slot:3,herJoy,herEnergy,owned:['lamp','desk']};
  checkPortrait(save,mood);
}
for(const event of Life.events){
  const save=Life.initial(223);
  save.pending={id:event.id,duration:1};
  checkPortrait(save,event.mood);
}

// Deterministic animation clock. Only the canvas and layer painters are stand-ins.
function lifecycle({off=false,reduce=false}={}){
  const values=new Map(), frames=new Map(), events={}, media={matches:reduce,addEventListener:noop};
  if(off) values.set(motionKey,'off');
  let clock=1000, id=0, draws=0;
  function element(){
    const classes=new Set();
    return {
      style:{},dataset:{},isConnected:true,
      classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},
      addEventListener:noop,removeEventListener:noop,setAttribute:noop,removeAttribute:noop,
      remove(){this.isConnected=false},after(node){node.isConnected=true},
      getContext:()=>({clearRect:noop,drawImage:noop,save:noop,restore:noop,setTransform:noop})
    };
  }
  const input=element();
  let image=Object.assign(element(),{
    src:portraits.normal,dataset:{mood:'normal'},complete:true,naturalWidth:400,naturalHeight:500,
    parentElement:{appendChild:noop,append:noop}
  });
  const doc={
    hidden:false,querySelector:selector=>selector.includes('hero-portrait')?image:null,
    getElementById:key=>key==='portrait-motion'?input:null,createElement:element,
    addEventListener(type,fn){events[type]=fn}
  };
  const env={
    document:doc, localStorage:storage(values),performance:{now:()=>clock},
    matchMedia:()=>media,addEventListener:noop,requestAnimationFrame:fn=>{frames.set(++id,fn);return id},
    cancelAnimationFrame:key=>frames.delete(key),PortraitBody:{create:()=>()=>{draws++}},
    PortraitEyes:{create:()=>noop}
  };
  env.window=env;
  vm.runInNewContext(read('portrait-motion.js'),env,{filename:'portrait-motion.js'});
  const motion=env.PortraitMotion;
  function step(){
    assert.equal(frames.size,1);
    const [[key,fn]]=[...frames];frames.delete(key);clock+=50;fn(clock);
    assert.equal(frames.size,1);
  }
  for(let i=0;i<10;i++)motion.mount();
  if(off||reduce){
    assert.equal(frames.size,0);assert.equal(draws,0);
    assert(!image.hidden && image.style.display!=='none' && image.style.opacity!=='0');
    return;
  }
  for(let i=0;i<60;i++)step();
  assert(draws>1);
  doc.hidden=true;events.visibilitychange();assert.equal(frames.size,0);
  doc.hidden=false;events.visibilitychange();step();
  motion.settings();assert(input.checked);
  input.checked=false;input.onchange({target:input});
  assert.equal(values.get(motionKey),'off');assert.equal(frames.size,0);
  motion.mount();assert.equal(frames.size,0);
  input.checked=true;input.onchange({target:input});
  assert.equal(values.get(motionKey),'on');step();
  image=null;motion.mount();assert.equal(frames.size,0);
  assert.deepEqual([...values.keys()],[motionKey]);
}
lifecycle();lifecycle({off:true});lifecycle({reduce:true});
console.log('Portrait sources, saves, '+Life.events.length+' events, frame scheduling, motion settings and visibility passed (mock DOM).');

// Test the production clock independently of frame rate, with a reproducible random stream.
const {player}=require('./portrait-motion');
for(const mood of Object.keys(portraits)){
  for(const rate of [30,60,120]){
    let seed=1789;
    const animation=player(mood,()=>((seed=seed*16807%2147483647)/2147483647));
    let starts=[],closed=0,prev=0,tilts=[],seenGaze=false;
    for(let i=0;i<rate*45;i++){
      if(i===rate*10){animation.react();animation.react()}
      const pose=animation.step(1/rate);
      for(const [k,val] of Object.entries(pose)){
        if(k==='fast')continue;
        assert(Number.isFinite(val)&&Math.abs(val)<=(k.startsWith('gaze')?2:1),k);
      }
      assert(pose.blink>=0);
      if(pose.blink>0&&!prev)starts.push(i);
      if(pose.blink>.94)closed++;
      if(Math.abs(pose.gazeX)>.6)seenGaze=true;
      prev=pose.blink;tilts.push(pose.tilt);
    }
    assert(Math.max(...tilts)-Math.min(...tilts)>.65);
    if(mood==='happy')assert.equal(starts.length,0);
    else{
      assert(starts.length>=6&&starts.length<30);
      assert(closed>=starts.length);
      assert(seenGaze);
      assert(new Set(starts.slice(1).map((v,i)=>v-starts[i])).size>3);
    }
  }
}
console.log('Natural blink intervals, smiling eyes, gaze and movement bounds passed at 30/60/120 Hz.');
