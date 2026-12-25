'use strict';
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const {geometry}=require('./avatar.js');
const mesh=geometry();
assert(mesh.vertices.every(Number.isFinite));
assert(mesh.indices.every(i=>i<mesh.vertices.length/10));
assert.equal(mesh.indices.length%3,0);
function simulate(webGL,reduce=false){
 let draws=0,requests=0,builds=0,frames=new Map(),poses=[],attrs={},gl=new Proxy({
  createBuffer(){return{}},createShader(){return{}},createProgram(){return{}},
  getProgramParameter(){return true},getShaderParameter(){return true},
  getUniformLocation(p,k){return k},getAttribLocation(p,k){return k},getError(){return 0},NO_ERROR:0,
  isContextLost(){return false},uniform4f(k,...p){if(k==='pose')poses.push(p);attrs[k]=p},
  drawElements(mode,count){assert.equal(count,mesh.indices.length);draws++}
 },{get:(target,key)=>target[key]||target[key]===0?target[key]:()=>{}});
 const nodes={},events={},storage=new Map();
 function element(name,dataset={}){
  const classes=new Set(),handlers={};
  return {name,dataset,clientWidth:167,clientHeight:244,open:false,
   classList:{add:x=>classes.add(x),remove:x=>classes.delete(x),toggle:(x,on)=>on?classes.add(x):classes.delete(x),contains:x=>classes.has(x)},
   getContext:()=>{builds++;return webGL?gl:null},setPointerCapture(){},setAttribute(){},
   appendChild(el){el.parent=this},remove(){this.parent=null},showModal(){this.open=true},close(){this.open=false;this.emit('close')},
   addEventListener(k,fn){handlers[k]=fn},emit(k,event={}){handlers[k]?.(event)},
   querySelector(s){return nodes[s]??=element(s)},querySelectorAll(s){return nodes[s]??=(s==='[data-mode]'?['2d','3d'].map(mode=>element('btn',{mode})):['normal','happy','angry','anxious','upset'].map(face=>element('btn',{face})))}
  };
 }
 const stage=nodes['avatar-stage']=element('stage',{time:'0',mood:'normal'}),dlg=nodes.dialog=element('dialog');
 stage.id='avatar-stage';const context={document:{getElementById:k=>nodes[k],createElement:element,addEventListener(k,fn){events[k]=fn}},window:null,Image:class{},LIFE_PORTRAITS:{},performance:{now:()=>800},
  matchMedia:()=>({matches:reduce}),addEventListener(){},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},
  requestAnimationFrame:fn=>{frames.set(++requests,fn);return requests},cancelAnimationFrame:id=>frames.delete(id)};
 context.window=context;vm.runInNewContext(fs.readFileSync(__dirname+'/avatar.js','utf8'),context);
 const avatar=context.FutariAvatar;avatar.mount();
 assert.equal(stage.classList.contains('ready'),webGL);
 if(!webGL){assert(stage.disabled);assert.equal(draws,0);return}
 assert(draws>0);assert.equal(frames.size,reduce?0:1);
 stage.emit('pointerdown',{isPrimary:true,button:0,clientX:41,pointerId:1});
 stage.emit('pointermove',{clientX:129,pointerId:1});assert(poses.at(-1)[0]>.4);
 stage.emit('pointerup',{pointerId:1});assert(!dlg.open);
 stage.emit('click',{detail:0});assert(dlg.open);
 assert(nodes['#avatar-view'].classList.contains('ready'));
 nodes['[data-face]'][1].onclick();assert(attrs.face[1]>.17);
 dlg.close();assert(stage.classList.contains('ready'));
 avatar.settings(dlg);nodes['[data-mode]'][0].onclick();assert(!stage.classList.contains('ready'));assert.equal(frames.size,0);
 nodes['[data-mode]'][1].onclick();assert(stage.classList.contains('ready'));assert.equal(builds,1);
 context.document.hidden=true;events.visibilitychange();assert.equal(frames.size,0);
 context.document.hidden=false;events.visibilitychange();assert.equal(frames.size,reduce?0:1);
 delete nodes['avatar-stage'];avatar.mount();assert.equal(frames.size,0);
 assert([...storage.keys()].every(k=>k.startsWith('futariAvatar.')));
}
simulate(true);simulate(true,true);simulate(false);
console.log('Mesh, drag, viewer, motion, switching, context reuse, 2D fallback passed (mock DOM/WebGL)');
