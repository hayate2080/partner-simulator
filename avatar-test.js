'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const {geometry}=require('./avatar.js');
const mesh=geometry();
assert(mesh.vertices.every(Number.isFinite));
assert(mesh.indices.every(i=>i<mesh.vertices.length/10));
assert.equal(mesh.indices.length%3,0);
function simulate(webGL,reduce=false,views=false){
 let images=[],paint=[];
 let clock=800;
 let draws=0,requests=0,builds=0,frames=new Map(),poses=[],attrs={},gl=new Proxy({
  createBuffer(){return{}},createShader(){return{}},createProgram(){return{}},
  getProgramParameter(){return true},getShaderParameter(){return true},
  getUniformLocation(p,k){return k},getAttribLocation(p,k){return k},getError(){return 0},NO_ERROR:0,
  isContextLost(){return false},uniform4f(k,...p){if(k==='pose')poses.push(p);attrs[k]=p},
  uniform2f(k,...p){attrs[k]=p},uniform1f(k,p){attrs[k]=p},
  drawElements(mode,count){assert.equal(count,mesh.indices.length);draws++}
 },{get:(target,key)=>target[key]||target[key]===0?target[key]:()=>{}});
 const nodes={},events={},storage=new Map();
 function element(name,dataset={}){
  const classes=new Set(),handlers={};
  return {name,dataset,clientWidth:167,clientHeight:244,open:false,
   classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),toggle:(x,on)=>on?classes.add(x):classes.delete(x),contains:x=>classes.has(x)},
   style:{},getContext:type=>{builds++;return webGL?gl:views&&type==="2d"?{clearRect(){},drawImage(...args){paint=args}}:null},setPointerCapture(){},setAttribute(){},
   appendChild(el){el.parent=this},remove(){this.parent=null},showModal(){this.open=true},close(){this.open=false;this.emit('close')},
   addEventListener(k,fn){handlers[k]=fn},emit(k,event={}){handlers[k]?.(event)},
   querySelector(s){return nodes[s]??=element(s)},querySelectorAll(s){return nodes[s]??=(s==='[data-mode]'?['2d','3d'].map(mode=>element('btn',{mode})):['normal','happy','angry','anxious','upset'].map(face=>element('btn',{face})))}
  };
 }
 const stage=nodes['avatar-stage']=element('stage',{time:'0',mood:'normal'}),dlg=nodes.dialog=element('dialog');
 stage.id='avatar-stage';const context={document:{getElementById:k=>nodes[k],createElement:element,addEventListener(k,fn){events[k]=fn}},window:null,Image:class{set src(value){this.url=value;if(this.onload)images.push(this)}},LIFE_PORTRAITS:{},performance:{now:()=>clock},
  matchMedia:()=>({matches:reduce}),addEventListener(){},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  requestAnimationFrame:fn=>{frames.set(++requests,fn);return requests},cancelAnimationFrame:id=>frames.delete(id)};
 context.window=context;vm.runInNewContext(fs.readFileSync(__dirname+'/avatar.js','utf8'),context);
 const avatar=context.FutariAvatar;avatar.mount();
 if(views){
  assert(images[0].url.includes('normal.webp'));images[0].onload();
  assert(stage.classList.contains('ready'));assert.equal(paint[1],0);assert.equal(paint[2],840);
  avatar.openViewer();const panel=nodes['#avatar-view'];
  let width=paint[7];nodes['[data-framing]'].onclick();assert(paint[7]>width);
  panel.emit('pointerdown',{isPrimary:true,button:0,clientX:10,pointerId:1});
  panel.emit('pointermove',{clientX:142,pointerId:1});panel.emit('pointerup',{pointerId:1});
  assert.equal(paint[1],1200);assert.equal(paint[2],1680);
  nodes['[data-face]'][1].onclick();nodes['[data-face]'][3].onclick();
  images[1].onload();assert.equal(paint[0],images[0]);images[2].onload();assert.equal(paint[0],images[2]);
  dlg.close();images.at(-1).onload();assert(paint[0].url.includes('normal.webp'));
  assert.equal(frames.size,0);return;
 }
 assert.equal(stage.classList.contains('ready'),webGL);
 if(!webGL){assert(stage.disabled);assert.equal(draws,0);return}
 assert(draws>0);assert.equal(frames.size,reduce?0:1);
 stage.emit('pointerdown',{isPrimary:true,button:0,clientX:41,pointerId:1});
 stage.emit('pointermove',{clientX:129,pointerId:1});assert(poses.at(-1)[0]>.4);
 stage.emit('pointerup',{pointerId:1});assert(!dlg.open);
 stage.emit('click',{detail:0});assert(dlg.open);
 assert(nodes['#avatar-view'].classList.contains('ready'));
 nodes['[data-face]'][1].onclick();assert(attrs.face[1]>.17);
 function step(n){
  for(let i=0;i<n&&!reduce;i++){
   assert.equal(frames.size,1);
   const [[id,fn]]=[...frames];frames.delete(id);clock+=34;fn(clock);
   assert([...attrs.pose,...attrs.face,...attrs.flow,...attrs.emotion,attrs.lift].every(Number.isFinite));
  }
 }
 const viewer=nodes['#avatar-view'],framing=nodes['[data-framing]'];
 const wide=attrs.scale[0];framing.onclick();step(18);
 assert(attrs.scale[0]>wide);assert(attrs.lift>.99);
 for(const button of nodes['[data-face]']){
  button.onclick();step(23);
  assert(Math.abs(attrs.emotion[1]-Number(button.dataset.face==='angry'))<.01);
  assert(Math.abs(attrs.emotion[0]-Number(button.dataset.face==='upset'))<.01);
 }
 for(let i=0;i<20;i++){
  viewer.emit('pointerdown',{isPrimary:true,button:0,clientX:105,pointerId:2});
  viewer.emit('pointermove',{clientX:i%2?205:5,pointerId:2});
  assert(Math.abs(attrs.pose[0])<.76);
  assert(reduce?attrs.flow.every(v=>v===0):Math.abs(attrs.flow[0])>.01);
  viewer.emit('pointercancel',{pointerId:2});
 }
 nodes['[data-center]'].onclick();step(31);
 assert(Math.abs(attrs.pose[0])<.032);
 framing.onclick();step(20);assert(attrs.lift<.002);
 framing.onclick();step(21);
 dlg.close();assert.equal(attrs.lift,0);assert.equal(attrs.emotion[1],0);
 assert(stage.classList.contains('ready'));
 avatar.settings(dlg);nodes['[data-mode]'][0].onclick();assert(!stage.classList.contains('ready'));assert.equal(frames.size,0);
 nodes['[data-mode]'][1].onclick();assert(stage.classList.contains('ready'));assert.equal(builds,1);
 context.document.hidden=true;events.visibilitychange();assert.equal(frames.size,0);
 context.document.hidden=false;events.visibilitychange();assert.equal(frames.size,reduce?0:1);
 delete nodes['avatar-stage'];avatar.mount();assert.equal(frames.size,0);
 assert([...storage.keys()].every(k=>k.startsWith('futariAvatar.')));
}
simulate(false,false,true);simulate(true);simulate(true,true);simulate(false);
console.log('Mesh, drag/cancel, close-up, moods, motion, switching, context reuse, nine views and 2D fallback passed (mock DOM/WebGL)');
