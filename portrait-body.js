// Articulated cutouts, authored against the original 400 × 500 expression sheets.
// All coordinates and pivots are in illustration space, independent of layout.
(function(root){
'use strict';
const rigs={
 normal:{
  neck:[231,352], ears:[[117,317,118,338],[339,271,340,293]],
  // The lowest visible hairs can lie close to the raised shoulder.
  hem:[[0,326],[44,368],[80,365],[122,388],[145,401],[182,403],[214,392],[240,399],[267,380],[305,363],[335,340],[400,287]],
  collar:[[0,399],[34,380],[65,380],[112,397],[164,406],[184,390],[220,388],[271,379],[302,380],[313,438],[362,451],[400,461]],
  left:[[0,108],[32,65],[91,19],[166,-5],[319,-6]],right:[[0,293],[52,358],[140,401],[277,403],[340,366]]
 },
 happy:{
  neck:[249,351], ears:[[135,319,137,340],[353,268,355,291]],
  hem:[[0,285],[52,322],[88,362],[119,381],[156,392],[182,398],[205,396],[244,394],[261,396],[302,367],[323,360],[367,317],[400,284]],
  collar:[[0,451],[27,397],[68,371],[105,378],[164,396],[196,397],[204,388],[267,385],[317,370],[328,426],[358,443],[400,441]],
  left:[[0,107],[42,68],[92,28],[157,3],[237,-1],[305,18]],right:[[0,315],[58,381],[106,406],[262,410],[335,359]]
 },
 upset:{
  neck:[239,331],ears:[[137,288,138,308],[343,250,344,270]],
  hem:[[0,282],[54,303],[91,329],[125,347],[155,355],[189,362],[209,360],[246,371],[278,354],[315,343],[354,298],[400,266]],
  collar:[[0,383],[36,342],[62,331],[112,343],[161,359],[198,356],[241,358],[305,333],[318,388],[351,407],[400,406]],
  left:[[0,95],[55,58],[100,30],[187,13],[242,19],[300,37]],right:[[0,302],[42,355],[122,403],[224,406],[320,361]],
  mark:[31,50,36]
 },
 angry:{
  neck:[227,335],ears:[[117,283,117,304],[326,259,327,281]],
  hem:[[0,260],[51,305],[87,321],[131,352],[148,362],[176,381],[194,359],[225,376],[251,370],[292,351],[335,318],[400,240]],
  collar:[[0,385],[35,362],[81,365],[122,378],[151,389],[176,379],[233,357],[281,350],[292,411],[326,432],[352,426],[400,441]],
  left:[[0,66],[48,39],[106,10],[190,3],[260,5],[314,56]],right:[[0,288],[54,359],[124,397],[233,401],[298,357]],
  mark:[355,75,33]
 },
 anxious:{
  neck:[235,327],ears:[[126,290,127,311],[336,266,336,287]],
  hem:[[0,265],[45,301],[87,326],[125,346],[165,358],[188,351],[220,332],[254,362],[294,357],[330,302],[375,272],[400,234]],
  collar:[[0,382],[26,349],[64,324],[100,333],[144,352],[174,367],[210,336],[255,338],[293,347],[307,398],[352,412],[400,420]],
  left:[[0,68],[50,42],[92,24],[173,13],[256,10],[310,56]],right:[[0,299],[66,365],[151,405],[244,407],[328,351]],
  hand:[[117,514],[126,472],[149,438],[166,378],[181,347],[190,335],[202,319],[210,313],[224,321],[228,327],[234,327],[245,334],[250,343],[257,343],[263,356],[276,378],[282,402],[263,459],[268,514]]
 }
};
function ease(a,b,x){
 const t=Math.min(1,Math.max(0,(x-a)/(b-a)));
 return t*t*(3-2*t);
}
function trace(points){
 const samples=new Float32Array(424);
 for(let i=0,j=0;i<samples.length;i++){
  while(j<points.length-2&&i>points[j+1][0])j++;
  const [u,a]=points[j],[v,b]=points[j+1];
  samples[i]=a+(b-a)*Math.min(1,Math.max(0,(i-u)/(v-u)));
 }
 return v=>samples[Math.max(0,Math.min(samples.length-1,v))];
}
function create(source,mood,makeCanvas){
 const rig=rigs[mood]||rigs.normal;
 const [px,py]=rig.neck,hem=trace(rig.hem),collar=trace(rig.collar),left=trace(rig.left),right=trace(rig.right);
 // Extend edge pixels outside the frame to give each joint a little travel.
 const plate=makeCanvas(424,524),pc=plate.getContext('2d',{willReadFrequently:true});
 for(const [x,w,u,a] of [[0,1,0,12],[0,400,12,400],[399,1,412,12]])
  for(const [y,h,v,b] of [[0,1,0,12],[0,500,12,500],[499,1,512,12]])
   pc.drawImage(source,x,y,w,h,u,v,a,b);
 // Continue the curve of the crown above the crop during a nod.
 const parting=px-66;
 for(let row=1;row<=12;row++){
  const taper=.0057*row;
  pc.drawImage(source,0,0,400,1,12+parting*taper,12-row,400*(1-taper),1);
 }
 // Build soft masks only once. Rendering a frame requires no pixel readbacks.
 function part(x,y,w,h,mask){
  const img=makeCanvas(w,h),ctx=img.getContext('2d');
  const patch=pc.getImageData(x+12,y+12,w,h),data=patch.data;
  for(let j=0,k=3;j<h;j++)for(let i=0;i<w;i++,k+=4)data[k]=255*mask(x+i,y+j);
  ctx.putImageData(patch,0,0);
  return g=>g.drawImage(img,x,y);
 }
 function symbol(x,y){
  if(rig.mark){const [u,v,r]=rig.mark;return ease(r,r+12,Math.max(Math.abs(x-u),Math.abs(y-v)))}
  if(mood==='happy')return ease(53,66,x)+ease(316,305,y);
  return 1;
 }
 const base=(x,y)=>ease(0,30,x-left(y)+24)*ease(0,30,right(y)-x+24)*Math.min(1,symbol(x,y));
 const shoulders=part(-12,286,424,226,(x,y)=>ease(-17,-3,y-collar(x))*Math.min(1,symbol(x,y)));
 const head=part(-12,-12,424,428,(x,y)=>base(x,y)*ease(8,-5,y-hem(x)));
 const locks=rig.ears.map(([x,y],i)=>{
  const side=i?1:-1, start=i?x-31:-12;
  const draw=part(start,110,i?412-start:x+43,296,(u,v)=>
    base(u,v)*ease(2,-10,v-hem(u))*ease(121,260,v)*ease(1,54,(u-x)*side));
  return (g,lag)=>{
   g.save();g.translate(x,158);g.rotate(-lag*(i?.014:.020));g.translate(-x,-158);draw(g);g.restore();
  };
 });
 const jewels=rig.ears.map(([x,y,cx,cy],i)=>{
  const draw=part(cx-16,y-4,33,cy-y+21,(u,v)=>{
   const line=x+(cx-x)*ease(y,cy,v);
   const w=2+8*ease(cy-14,cy-4,v);
   return ease(y-2,y+3,v)*ease(w+4,w,Math.abs(u-line))*ease(cy+15,cy+10,v);
  });
  return (g,tilt,swing)=>{
   g.save();g.translate(x,y);g.rotate(-tilt-.109*swing*(i?.94:1));g.translate(-x,-y);draw(g);g.restore();
  };
 });
 // The worried portrait has a hand in front of the chin. The cuff follows
 // the shoulder while the fingertips stay close to the chin.
 const hand=rig.hand&&part(106,307,190,205,(x,y)=>{
  let inside=false;
  for(let i=0,j=rig.hand.length-1;i<rig.hand.length;j=i++){
   const [u,v]=rig.hand[i],[a,b]=rig.hand[j];
   if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u)inside=!inside;
  }
  return inside?ease(493,375,y):0;
 });
 return function draw(ctx,pose,details){
  const {breath=0,tilt=0,nod=0,hair=0,swing=0}=pose;
  const angle=.019*tilt,dx=-.36*tilt+.13*breath,dy=-1.19*breath+1.65*nod;
  ctx.drawImage(source,0,0);
  ctx.save();
  ctx.translate(224,519);ctx.rotate(breath*.002);ctx.scale(1+.002*breath,1+.016*breath);ctx.translate(-224,-519);
  shoulders(ctx);ctx.restore();
  ctx.save();ctx.translate(px+dx,py+dy);ctx.rotate(angle);ctx.translate(-px,-py);
  head(ctx);
  for(const lock of locks)lock(ctx,hair);
  for(const earring of jewels)earring(ctx,angle,swing);
  if(hand)hand(ctx);
  details(ctx);ctx.restore();
 };
}
const api={create};
if(typeof module==='object'&&module.exports)module.exports=api;
else root.PortraitBody=api;
})(globalThis);
