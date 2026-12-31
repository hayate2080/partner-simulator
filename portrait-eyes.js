/* Local eye rig in the 400 x 500 coordinate system of the five original paintings. */
(function(root){
'use strict';
// Knots from the inner corner to the outer corner: x, upper lash, waterline.
// The line of contact is closer to the lower lid. No scaling of eyes or pupils.
const guides={
 normal:[
  [[149,254],[[175,253,253],[168,248,263],[159,244,266],[148,242,269],[138,243,272],[127,246,272],[118,252,269],[111,262,262]]],
  [[265,230],[[234,240,240],[241,231,244],[250,222,244],[261,217,243],[273,215.5,242],[285,217,240],[295,220,235],[302,225,225]]]
 ],
 anxious:[
  [[164,237],[[190,237,237],[182,229,244],[174,224,248],[165,222,250],[154,222,251],[144,225,251],[136,231,247],[130,240,240]]],
  [[276,222],[[248,229,229],[255,220,236],[264,213,237],[273,210,236],[284,209,234],[295,211,232],[304,215,227],[311,220,220]]]
 ],
 upset:[
  [[166,236],[[190,236,236],[183,229,244],[174,225,248],[165,224,250],[154,224,251],[144,227,251],[136,232,247],[131,241,241]]],
  [[275,214],[[246,223,223],[253,214,227],[262,206,227],[272,201,226],[283,200,225],[294,201,221],[303,204,215],[309,207,207]]]
 ],
 angry:[
  [[154,226],[[179,227,227],[171,219,237],[162,214,239],[152,212,242],[141,212,243],[131,216,241],[123,224,237],[119,232,232]]],
  [[261,214],[[235,220,220],[242,210,226],[251,201,227],[261,199,226],[272,199,225],[284,201,224],[294,204,218],[301,209,209]]]
 ]
};
const {sin,PI,min,max,abs,pow}=Math;
const unit=v=>min(1,max(0,v));
function smooth(v){v=unit(v);return v*v*(3-2*v)}
function point(points,t,k){
 const u=t*(points.length-1),i=min(points.length-2,Math.floor(u)),q=u-i;
 const a=points[max(i-1,0)][k],b=points[i][k],c=points[i+1][k],d=points[min(i+2,points.length-1)][k];
 return b+.5*q*(c-a+q*(2*a-5*b+4*c-d+q*(3*(b-c)+d-a)));
}
function makeEye(source,guide,makeCanvas){
 const [[cx,cy],knots]=guide,sign=Math.sign(knots[7][0]-knots[0][0]);
 const line=Array.from({length:33},(_,i)=>{
  const t=i/32,x=point(knots,t,0),hi=point(knots,t,1),lo=point(knots,t,2),arc=sin(t*PI);
  const end=knots[0][1]*(1-t)+knots[7][1]*t;
  return {x,t,hi,lo,arc,join:min(lo,end+9.4*arc),weight:pow(max(0,arc),.57)};
 });
 const corner=line[32],first=line[0];
 const patch=makeCanvas(52,44),pc=patch.getContext('2d');
 const mask=makeCanvas(52,44),mc=mask.getContext('2d');
 // The iris moves under a fixed aperture. Keep the existing painted highlights.
 const alpha=mc.createRadialGradient(26,22,9,26,22,23);
 alpha.addColorStop(0,'#000');alpha.addColorStop(.7,'#000');alpha.addColorStop(1,'#0000');
 mc.translate(26-cx,22-cy);
 mc.beginPath();for(const p of line)mc.lineTo(p.x,p.hi+3*p.weight+1.5*p.t);
 for(let i=32;i>=0;i--){const p=line[i];mc.lineTo(p.x,p.lo-1.3*p.weight)}
 mc.closePath();mc.clip();mc.setTransform(1,0,0,1,0,0);mc.fillStyle=alpha;mc.fillRect(0,0,52,44);
 let oldX,oldY;
 function gaze(ctx,x,y){
  if(abs(x)+abs(y)<.035)return;
  if(oldX!==x||oldY!==y){
   pc.clearRect(0,0,52,44);
   pc.drawImage(source, cx-26-x,cy-22-y,52,44,0,0,52,44);
   pc.globalCompositeOperation='destination-in';pc.drawImage(mask,0,0);pc.globalCompositeOperation='source-over';
   oldX=x;oldY=y;
  }
  ctx.drawImage(patch,cx-26,cy-22);
 }
 // Skin, lid fold and upper lashes are distinct layers. The tear line stays put.
 function blink(ctx,b){
  if(b<.006)return;
  const mix=smooth(b/.158);
  ctx.save();
  const opacity=ctx.globalAlpha;
  ctx.globalAlpha=opacity*mix;
  const lid=p=>p.hi*(1-b)+p.join*b;
  const lower=p=>p.lo*(1-b)+p.join*b;
  function path(top,bottom,fill){
   ctx.beginPath();
   for(const p of line)ctx.lineTo(p.x,top(p));
   for(let i=32;i>=0;i--)ctx.lineTo(line[i].x,bottom(line[i]));
   ctx.closePath();ctx.fillStyle=fill;ctx.fill()
  }
  function gradient(...stops){
   const paint=ctx.createLinearGradient(first.x,first.hi,corner.x,corner.hi);
   for(const [t,c] of stops)paint.addColorStop(t,c);
   return paint
  }
  const shade=gradient([0,'#ffe8e0'],[.22,'#ffe1db'],[.52,'#ffdbd4'],[.8,'#fac6c0'],[1,'#d08b87']);
  // Spread the edge of the eyeshadow into the painted fringe, not over it.
  // The fringe runs over the upper part of the far eyelid.
  const fringe=p=>sign>0?smooth((p.t-.18)*2.4):0;
  const roof=p=>p.hi-3.5*p.weight-1.6*p.t+fringe(p)*(2.03+1.06*sin(18*p.t));
  path(roof,lid,shade);
  if(sign>0){
   for(let k=1;k<=6;k++){
    ctx.globalAlpha=opacity*mix*(7-k)*.062;
    path(roof,p=>min(lid(p),roof(p)+fringe(p)*1.6*k),'#c77570');
   }
   ctx.globalAlpha=opacity*mix;
  }
  const penumbra=gradient([0,'#e5aaa1'],[.34,'#f9c6bc'],[.67,'#fabdb8'],[1,'#b77372']);
  for(let k=1;k<=5;k++){
   ctx.globalAlpha=opacity*mix*(.99-.141*k);
   path(p=>roof(p)-k*p.weight*(1-.54*fringe(p)),p=>roof(p)-(k-1)*p.weight*(1-.54*fringe(p))+1.2,penumbra);
  }
  ctx.globalAlpha=opacity*mix;
  
  ctx.globalAlpha=opacity*mix*smooth(b/.71);
  path(p=>lower(p)-.24,p=>p.lo+1.55*p.weight,gradient([0,'#ffe4da'],[.48,'#f7cec5'],[.81,'#f8bab8'],[1,'#cc887d']));
  ctx.globalAlpha=opacity*mix;
  path(p=>lid(p)-7*p.weight,lid,'#bd615425');
  path(p=>lid(p)-3.9*p.weight,lid,'#92413f45');
  const fold=p=>p.hi+(9*b-1.2)*p.arc-2*p.weight;
  path(p=>fold(p)-.6*p.weight,p=>fold(p)+.55*p.weight,'#ae555545');
  path(p=>fold(p)+.64*p.weight,p=>fold(p)+2*p.weight,'#fffdf92d');
  const thick=p=>(2.43+1.28*p.t-1.29*b)*p.weight+1.46*p.t;
  const ink=gradient([0,'#804739'],[.32,'#321926'],[.65,'#231423'],[.94,'#351922'],[1,'#512d35']);
  path(p=>lid(p)-thick(p)-.6,p=>lid(p)+thick(p)*.79+.45,ink);
  path(p=>lid(p)-thick(p)*.6,p=>lid(p)+thick(p)*.02,'#69577447');
  const x=corner.x,y=corner.hi;
  ctx.beginPath();ctx.moveTo(x-sign*5,lid(line[29])-3);
  ctx.quadraticCurveTo(x,y-1.5,x+sign*8,y-2+b*3);
  ctx.quadraticCurveTo(x+sign,y+2,x-sign*5,lid(line[29])+2);
  ctx.fillStyle='#361923';ctx.fill();
  for(let j=0;j<7;j++){
   const p=line[[11,16,20,23,26,28,30][j]],px=p.x,py=lid(p),dx=sign*(3+j*.72),dy=-(7+1.2*sin(2.1*j))+(12+j*.95)*b;
   ctx.beginPath();ctx.moveTo(px-sign*1.45,py);
   ctx.quadraticCurveTo(px+dx*.54,py+dy*.49+1,px+dx,py+dy);
   ctx.quadraticCurveTo(px+dx*.72,py+dy*.66,px+sign*1.38,py+.55);
   ctx.fillStyle='#341822';ctx.fill();
  }
  ctx.restore();
 }
 return (ctx,pose)=>{
  gaze(ctx,pose.gazeX,pose.gazeY);
  blink(ctx,pose.blink);
 };
}
function create(source,mood,makeCanvas){
 if(!guides[mood])return ()=>{}; // The smiling painting already has closed eyes.
 const eyes=guides[mood].map(g=>makeEye(source,g,makeCanvas));
 return (ctx,pose)=>{for(const paint of eyes)paint(ctx,pose)};
}
const api={create};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.PortraitEyes=api;
})(globalThis);
