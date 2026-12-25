// Original real-time bust. Local coordinates are in head radii, +Z toward the viewer.
(function(root){
'use strict';
const {sin,cos,PI,exp,max,min}=Math, tau=PI*2;
function geometry(){
 const vertices=[],indices=[];
 function surface(nx,ny,mat,tone,point){
  const first=vertices.length/10;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=i/nx,v=j/ny,p=point(u,v),a=point(u-.0002,v),b=point(u+.0002,v),c=point(u,v-.0002),d=point(u,v+.0002);
   const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=d[0]-c[0],by=d[1]-c[1],bz=d[2]-c[2];
   const x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=Math.hypot(x,y,z)||1;
   if(mat===2){p[1]+=.108*max(0,p[1])**2*(1-.9*p[0]**2);if(p[1]<.15&&p[2]>0&&Math.abs(p[0])>0){p[2]-=.154*min(1,max(0,(Math.abs(p[0])-.56)/.22))*min(1,(.15-p[1])*3)}}if([3,4,5,8,9].includes(mat))p[1]+=.095;vertices.push(...p,x/l,y/l,z/l,u,v,mat,tone);
   if(i&&j){let k=first+j*(nx+1)+i;indices.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)}
  }
 }
 function ball(x,y,z,w,h,d,m,t=1,n=16){
  surface(n,Math.ceil(n*.65),m,t,(u,v)=>{let a=u*tau,b=(v-.5)*PI;return [x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b)]});
 }
 // Piecewise cubic spline, uniform parameter per interval
 function spline(arr,t){
  const end=arr.length-1,i=max(0,min(end-1,Math.floor(t*end))),q=t*end-i;
  return arr[i].map((b,k)=>{const a=arr[max(i-1,0)][k],c=arr[i+1][k],d=arr[min(end,i+2)][k];return b+.5*q*(c-a+q*(2*a-5*b+4*c-d+q*(3*(b-c)+d-a)))});
 }
 function lathe(profile,m,t=1,detail=44){
  surface(detail,(profile.length-1)*4,m,t,(u,v)=>{
   let [y,w,d,oz]=spline(profile,v),a=(u-.5)*tau,x=sin(a)*w,z=cos(a)*d+oz;
   if(m===0&&cos(a)>0){
    const bump=(cx,cy,rx,ry)=>exp(-(((Math.abs(x)-cx)/rx)**2+((y-cy)/ry)**2));
    z+=.085*bump(0,-.385,.092,.09)+.036*bump(0,-.255,.08,.24)+.021*bump(.37,-.36,.21,.16)-.024*bump(.32,-.14,.17,.12)+.026*bump(0,-.63,.18,.1);
   }
   return [x,y,z]
  })
 }
 lathe([[-1.02,.001,.001,.365],[-.981,.128,.19,.338],[-.9,.278,.366,.27],[-.755,.493,.55,.159],[-.58,.642,.681,.084],[-.34,.755,.78,.025],[-.08,.782,.827,0],[.22,.8,.85,-.013],[.56,.763,.78,-.04],[.82,.57,.6,-.057],[1,.28,.28,-.06],[1.04,.001,.001,-.06]],0,1,80);
 // Neck, clavicle and the knit pullover
 lathe([[-1.88,.81,.33,0],[-1.73,.74,.379,0],[-1.57,.75,.376,0],[-1.46,.625,.343,0],[-1.37,.36,.287,-.01],[-1.27,.281,.265,-.025],[-.76,.258,.265,-.044],[-.55,.265,.284,-.048]],3);
 const knit=(u,v,extra=0)=>{
  const a=tau*u,b=cos(a),s=sin(a),front=max(0,b);
  const [w,h,d]=spline([[.587,-1.437,.357],[.958,-1.53,.449],[1.163,-1.728,.501],[1.25,-2.125,.637],[1.29,-2.73,.615]],v);
  return [s*(w+extra),h-.366*front**3*exp(-v*6)+extra,b*(d+extra)+.012];
 };
 surface(64,22,4,1,(u,v)=>knit(u,v));
 surface(80,6,5,1,(u,v)=>knit(u,.1*v,.013+.019*sin(PI*v)));
 for(const side of [-1,1]){
  ball(side*.757,-.26,.233,.152,.234,.113,1,.98);
  ball(side*.796,-.253,.323,.082,.148,.047,1,.84);
  ball(side*.77,-.278,.365,.05,.086,.022,1,.95);
  ball(side*.816,-.411,.314,.028,.027,.032,6);
  ball(side*.832,-.503,.34,.009,.113,.011,6,1,8);
  for(let k=0;k<5;k++){const a=tau*k/5;ball(side*.832+.046*sin(a),-.592+.046*cos(a),.346,.031,.032,.023,7,1,10)}
  ball(side*.832,-.592,.364,.024,.024,.022,6,1,12);
 }
 // Fine gold chain and pendant
 surface(6,60,8,1,(u,v)=>{const x=(v-.5)*.83;return [x,-1.534+.134*(Math.abs(x)/.415)**1.45+.006*sin(tau*u),.438-.149*(x/.415)**2+.006*cos(tau*u)]});
 ball(0,-1.548,.45,.033,.045,.021,8);
 ball(0,-1.548,.464,.022,.03,.012,9);
 // A dark continuous undercut and individually curved, pointed hair ribbons
 surface(72,34,2,.76,(u,v)=>{
  const a=(u-.5)*tau,h=max(0,min(1,(Math.abs(a)-.78)/.68)),l=1.04+1.32*h*h*(3-2*h),b=v*l;
  return [.908*sin(a)*sin(b),.095+1.045*cos(b),-.095+.94*cos(a)*sin(b)]
 });
 // Crown to nape locks
 for(let i=0;i<26;i++){
  let angle=1.15+i*(tau-2.30)/25,r=sin(i*13.1);
  surface(10,28,2,.88+.09*sin(7*i),(u,v)=>{
   const t=u*2-1,b=.07+v*(2.48+.11*r),end=max(0,(v-.66)/.34),a=angle+t*.174*(1-end**2)+.09*sin(PI*v+angle)+end**2*.14*r;
   const rad=sin(min(b,1.82))*(1-.19*end**2)+(.055*(1-t*t)+.012*r)*sin(PI*v);
   return [.932*rad*sin(a),.093+1.07*cos(b)-.095*end*r,-.075+.994*rad*cos(a)]
  })
 }
 // Width direction is blended towards the temples for strands wrapping around the face.
 function lock(points,tone,tilt=0,thin=false){
  surface(thin?4:12,thin?20:30,2,tone,(u,v)=>{
   const [x,y,z,w]=spline(points,v),t=u*2-1,depth=(1-t*t)*w*.37;
   let a=tilt*(.32+.68*v);
   return [x+t*w*cos(a)+depth*sin(a),y+t*w*(points[points.length-1][0]-points[0][0])*.44,z+depth*cos(a)-t*w*sin(a)]
  })
 }
 for(const side of [-1,1]){
  const strand=(pts,t,tilt,thin)=>lock(pts.map(([x,y,z,w])=>[side*x,y,z,w]),t,side*tilt,thin);
  strand([[-.22,1.1,.21,.04],[.39,1.016,.35,.24],[.794,.61,.337,.206],[.915,.195,.194,.135],[.922,-.425,.044,.084],[.715,-.813,.043,.001]],.97,1.24);
  strand([[.1,1.126,.1,.06],[.562,.937,.21,.18],[.89,.508,.164,.13],[.978,-.03,.12,.091],[.937,-.441,.12,.054],[.802,-.662,.106,.001]],1.05,1.18);
  strand([[.12,1.13,.1,.001],[.66,.877,.23,.022],[.976,.308,.17,.021],[1.017,-.192,.155,.014],[.894,-.592,.15,.001]],1.15,1,true);
  strand([[.46,.841,.51,.1],[.715,.476,.457,.14],[.713,.053,.455,.071],[.662,-.328,.49,.045],[.61,-.562,.512,.027],[.532,-.729,.483,.001]],.91,1.02);
  strand([[.64,.64,.42,.045],[.731,.297,.442,.05],[.694,-.064,.484,.037],[.699,-.344,.435,.022],[.62,-.605,.485,.001]],1.14,.94,true);
 }
 const fringe=[
 [[-.27,1.081,.331,.062],[-.565,.793,.59,.207],[-.735,.382,.474,.15],[-.77,-.02,.356,.085],[-.702,-.451,.411,.001]],
 [[-.263,1.054,.405,.052],[-.43,.806,.711,.165],[-.599,.456,.681,.154],[-.66,-.043,.54,.093],[-.587,-.447,.562,.001]],
 [[-.27,1.069,.39,.058],[-.375,.752,.759,.106],[-.495,.473,.78,.071],[-.54,.108,.707,.039],[-.49,-.133,.701,.001]],
 [[-.25,1.071,.345,.069],[.174,.94,.605,.246],[.552,.639,.558,.198],[.77,.304,.355,.159],[.892,.065,.085,.001]],
 [[-.263,1.026,.436,.049],[.11,.847,.747,.218],[.421,.518,.787,.19],[.635,.188,.603,.126],[.77,-.037,.356,.001]],
 [[-.25,1.017,.456,.06],[-.042,.766,.882,.17],[.204,.435,.91,.175],[.412,.199,.778,.106],[.587,.053,.608,.001]],
 [[-.267,1.024,.418,.035],[-.176,.769,.843,.135],[-.023,.421,.945,.117],[.17,.139,.89,.091],[.334,.001,.763,.001]],
 [[-.262,.972,.545,.02],[-.263,.692,.824,.069],[-.194,.353,.926,.083],[-.057,.062,.906,.052],[.115,-.141,.846,.001]],
 [[-.25,.962,.581,.01],[-.29,.601,.866,.027],[-.21,.204,.925,.016],[-.044,-.03,.895,.001]]
 ];
 fringe.forEach((p,i)=>lock(p,[.89,1.02,1.07,.98,.95,1.05,1,.91,1.19][i],[-1.09,-.9,-.42,1.1,.95,.58,.31,-.08,-.23][i],i===8));
 for(const i of [1,4,5,6,7]){
  const p=fringe[i];lock(p.map(([x,y,z,w],j)=>[x-w*.55+.022,y-.035,z+.047,j===0||j===p.length-1?.001:.008]),1.24,0,true)
 }
 for(let side of [-1,1]){
   for(let i=0;i<3;i++)lock([[.75*side,.604,.43,.002],[(.808+i*.036)*side,.278,.408,.012],[(.707+i*.008)*side,-.17,.517,.01],[(.71-i*.038)*side,-.48,.523,.006],[(.56-i*.027)*side,-.646+i*.043,.47,.001]],.89+i*.13,.53*side,true);
 }
 if(vertices.length/10>65535)throw Error('Mesh overflow');
 return {vertices:new Float32Array(vertices),indices:new Uint16Array(indices)};
}
const vertex=`
attribute vec3 position,normal;
attribute vec4 info;
uniform vec4 pose; // yaw, pitch, roll, breathing
uniform vec2 scale;
varying vec3 local,n;
varying vec4 detail;
mat2 turn(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
void main(){
 local=position;detail=info;
 vec3 p=position; n=normal;
 float f=(info.z<2.5||info.z==6.||info.z==7.)?1.:0.;
 float yaw=pose.x*(.19+.81*f);
 p.y+=.47;
 p.xy=turn(pose.z*f)*p.xy;n.xy=turn(pose.z*f)*n.xy;
 p.yz=turn(pose.y*f)*p.yz;n.yz=turn(pose.y*f)*n.yz;
 p.zx=turn(yaw)*p.zx;n.zx=turn(yaw)*n.zx;
 p.y+=pose.w*(1.0-.63*f);
 gl_Position=vec4(p.xy*scale,-.4*p.z,1.);
}`;
const fragment=`
precision highp float;
varying vec3 local,n;
varying vec4 detail;
uniform vec4 face; // blink, smile, worry, gaze
uniform vec2 light;
uniform vec2 emotion;
uniform float aa;
float disc(vec2 p,float r){return 1.-smoothstep(r-aa,r+aa,length(p));}
float line(float d,float w){return 1.-smoothstep(w-aa,w+aa,abs(d));}
float spot(vec2 p,vec2 r){vec2 q=p/r;return exp(-dot(q,q));}
vec3 features(vec3 rgb){
 float x=abs(local.x),y=local.y;
 float happy=face.y,worry=face.z;
 vec2 p=vec2(x,y);
 vec3 ink=vec3(.162,.093,.157);
 // Blush, nose, lips
 float blush=spot(p-vec2(.451,-.355),vec2(.212,.098));
 rgb=mix(rgb,vec3(1.,.447,.52),blush*(.41+.13*happy));
 rgb+=.014*blush*sin(315.*x-106.*y);
 rgb=mix(rgb,vec3(.93,.46,.449),.25*spot(p-vec2(0.,-.421),vec2(.076,.04)));
 rgb+=.108*spot(p-vec2(.009,-.37),vec2(.031,.024));
 rgb=mix(rgb,vec3(.6,.268,.246),.58*line(y+.431-.27*x,.003)*disc(p-vec2(.033,-.424),.018));
 float width=.124+.031*happy, u=x/width, arch=.022+.03*happy-.052*worry;
 float mid=y+.633-arch*u*u;
 float open=(.000+.026*happy+.006*worry)*max(0.,1.-u*u);
 rgb=mix(rgb,vec3(.968,.52,.533),.51*spot(vec2(x,mid),vec2(.119,.042)));
 rgb=mix(rgb,vec3(.555,.2,.249),line(mid,open+.005)*step(x,width));
 rgb=mix(rgb,vec3(.982,.632,.647),line(mid+open*.46,open*.38)*step(x,width)*happy);
 rgb+=.21*spot(vec2(x,mid+.041),vec2(.056,.008));
 if(y<-.35||x>.62)return rgb;
 // Curved lash lines close over the iris during a blink.
 float q=(x-.335)/.194, sq=q*q;
 float h=max(0.,1.-sq),top=.105*pow(h,.66),bottom=.079*pow(h,.76);
 float a=.92-.16*happy-.08*worry-.32*emotion.x-.14*emotion.y;
 float v=y+.151-.023*q-.022*happy;
 float lower=-bottom*a,upper=mix(top*a,lower+.03*h,face.x);
 lower=mix(lower,lower+.03*h,face.x);
 float eye=step(abs(q),1.)*smoothstep(lower-aa,lower+aa,v)*(1.-smoothstep(upper-aa,upper+aa,v))*(1.-smoothstep(.88,1.,face.x));
 vec3 white=mix(vec3(1.,.981,.995),vec3(.681,.596,.674),.47*smoothstep(0.,.08,v));
 vec2 st=vec2(x-.329-face.w*sign(local.x),v-.009);
 float r=length(st);
 vec3 iris=mix(vec3(.143,.088,.165),vec3(.746,.479,.482),smoothstep(-.032,.098,-st.y));
 iris+=.05*sin(atan(st.y,st.x+.00001)*27.)*smoothstep(.048,.093,r);
 iris=mix(iris,ink,.97*smoothstep(.088,.106,r));
 iris=mix(iris,vec3(.095,.061,.12),disc(st,.052));
 iris+=.21*spot(st+vec2(0.,.068),vec2(.055,.016));
 iris*=1.-.4*smoothstep(.0,.064,st.y);
 white=mix(white,iris,disc(st,.107));
 white+=vec3(.91)*disc(st-vec2(-.042*sign(local.x),.032),.019);
 white+=vec3(.75)*disc(st-vec2(.041*sign(local.x),-.047),.009);
 rgb=mix(rgb,white,eye);
 rgb=mix(rgb,ink,.56*line(v-lower,.003)*smoothstep(-.49,.47,q)*step(q,1.));
 float wing=1.-smoothstep(1.,1.27,q);
 float lid=max(.001,.01+.005*q+.003*h)*wing;
 float path=q>1.?.24*(q-1.):upper;
 rgb=mix(rgb,ink,line(v-path,lid)*smoothstep(-1.07,-.86,q)*wing);
 rgb=mix(rgb,ink,.44*line(v-upper-.042,.003)*h*(1.-face.x));
 for(int k=0;k<3;k++){
  float b=float(k),x0=.62+.13*b;
  float a0=mix(.105*pow(1.-x0*x0,.66)*a,-.079*pow(1.-x0*x0,.76)*a+.03*(1.-x0*x0),face.x);
  float t=(q-x0)/.134;
  rgb=mix(rgb,ink,line(v-a0-.031*t,.007*(1.-clamp(t,0.,1.)))*step(0.,t)*step(t,1.));
 }
 float brow=.095+.032*happy+.022*worry-.064*worry*q-.037*sq+.011*q+emotion.y*(.133*q-.058)-.036*emotion.x;
 rgb=mix(rgb,vec3(.265,.16,.216),.91*line(y-brow,.016-.006*q)*smoothstep(-1.14,-.83,q)*(1.-smoothstep(.65,1.04,q)));
 return rgb;
}
void main(){
 vec3 N=normalize(n);
 if(N.z<0.)N=-N;
 float m=detail.z,t=detail.w;
 float lit=dot(N,normalize(vec3(-.51,.68,.82))),rim=pow(1.-max(0.,N.z),3.);
 vec3 c;
 if(m<1.5||m==3.){
  c=mix(vec3(.862,.523,.541),vec3(1.,.876,.817),smoothstep(-.43,.48,lit));
  c+=.051*lit+.035*rim;
  if(m==3.)c*=1.-.21*smoothstep(-1.39,-.902,local.y);
  if(m==0.&&local.z>.25)c=features(c);
  c*=t;
 }else if(m<2.5){
  float u=detail.x,v=detail.y;
  float streaks=.024*sin(43.*u+v)+.019*sin(91.*u-v*3.)+.011*sin(151.*u-v);
  float shine=exp(-pow(abs(local.y-.574+.126*local.x-.025*sin(38.*u)-.16*N.x)*10.,2.));
  c=mix(vec3(.136,.113,.187),vec3(.351,.269,.363),.23+.77*smoothstep(-.55,.96,lit));
  c*=t;
  c+=vec3(.246,.183,.217)*shine*max(.0,N.z)*(.56+streaks*6.);
  c+=vec3(.16,.164,.269)*rim+streaks*.48; c+=vec3(.093,.062,.072)*spot(vec2(local.x-.55,local.y-.66),vec2(.33,.26));
  c*=.77+.23*smoothstep(.0,.07,min(u,1.-u));
 }else if(m<5.5){
  c=mix(vec3(.184,.251,.457),vec3(.423,.536,.795),smoothstep(-.43,.8,lit));
  c+=.065*rim+.009*sin(detail.x*791.+detail.y*26.); c-=.065*spot(vec2(abs(local.x)-.79,local.y+2.02),vec2(.055,.28));
  if(m>4.5)c=c*.81+.052*cos(detail.x*534.);
 }else{
  c=m==7.?vec3(1.,.938,.92):m==9.?vec3(.311,.594,.816):vec3(.954,.707,.429);
  c*=.68+.38*lit;c+=.44*pow(max(0.,dot(N,normalize(vec3(-.34,.38,1.)))),14.);
 }
 c*=vec3(1.+light.x*.065-light.y*.08,1.-light.x*.04-light.y*.057,1.-light.x*.091+light.y*.046);
 gl_FragColor=vec4(c,1.);
}`;
if(typeof module!=='undefined'&&module.exports){module.exports={geometry,vertex,fragment};return}
const moods={normal:[.17,0],happy:[.94,0],upset:[.02,.76],anxious:[0,.94],angry:[0,.69]};
const choices={normal:'ふだん',happy:'笑顔',upset:'疲れ',anxious:'心配',angry:'怒り'};
const read=(key)=>{try{return localStorage.getItem('futariAvatar.'+key)}catch{return null}};
const pref=(key,val)=>{try{localStorage.setItem('futariAvatar.'+key,val)}catch{}};
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
let enabled=read('view')!=='2d',motion=read('motion')!=='off';
let canvas,gl,program,locations,indexCount,raf,observer,host,failed=false,visible=false;
let expression='normal',slot=0,drag=null,yaw=-.19,target=-.19,frame=0,blinkAt=0,quietUntil=0,preview=false,smile=.17,worry=0;
const bound=(n,a,b)=>max(a,min(b,n));
function init(){
 canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
 gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power',depth:true,stencil:false});
 if(!gl)throw Error('WebGL unavailable');
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
 canvas.addEventListener('webglcontextrestored',()=>{failed=false;canvas=null;mount()});
 program=gl.createProgram();
 for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);gl.deleteShader(s)
 }
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 const {vertices,indices}=geometry();indexCount=indices.length;
 for(const [type,data] of [[gl.ARRAY_BUFFER,vertices],[gl.ELEMENT_ARRAY_BUFFER,indices]]){
  gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,data,gl.STATIC_DRAW);
 }
 for(const [name,len,offset] of [['position',3,0],['normal',3,12],['info',4,24]]){
  const idx=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(idx);gl.vertexAttribPointer(idx,len,gl.FLOAT,false,40,offset)
 }
 locations={};for(const k of ['pose','scale','face','light','aa','emotion'])locations[k]=gl.getUniformLocation(program,k);
 if(gl.getError()!==gl.NO_ERROR)throw Error('Avatar initialization');
}
function pause(){cancelAnimationFrame(raf);raf=0}
function fallback(){
 failed=true;pause();if(host){host.classList.remove('ready');host.classList.add('no-gl');if(host.id==='avatar-stage')host.disabled=true}
 const msg=document.getElementById('avatar-notice');
 if(msg)msg.textContent='この端末では3Dを表示できないため、イラストで表示しています。';
}
function animation(){return motion&&!reduce.matches}
function draw(t,force=false){
 if(!host||!visible||document.hidden||!enabled||failed)return;
 const moving=animation();
 if(!force&&t-frame<32)return;
 const dt=bound((t-frame)*.001,.001,.08);frame=t;
 const width=host.clientWidth,height=host.clientHeight;if(!width||!height)return;
 const dpr=min(max(1.5,window.devicePixelRatio||1),2.5,920/max(width,height));
 const w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
 let blink=0;
 const sec=t*.001,awake=moving&&!drag;
 if(!blinkAt||t-blinkAt>195)blinkAt=t+2750+Math.random()*3200;
 if(moving&&t>blinkAt){let b=t-blinkAt;blink=b<70?b/70:b<92?1:1-(b-92)/103;blink=blink*blink*(3-2*blink)}
 const f=moving?1-exp(-dt*11):1;
 const [s,r]=moods[expression]||moods.normal;
 smile+=(s-smile)*f;worry+=(r-worry)*f;
 if(!preview&&!drag&&moving&&t>quietUntil)target=-.19;
 yaw+=(target-yaw)*(drag||!moving?1:f);
 const wave=awake?sin(sec*1.64):0,sway=awake?sin(sec*.89):0;
 const a=yaw+sway*.037, roll=.052+wave*.013+worry*.046;
 const zoom=min(w/2.24,h/3.73);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform2f(locations.scale,2*zoom/w,2*zoom/h);
 gl.uniform4f(locations.pose,a,.018+.015*wave-worry*.058,roll,wave*.017);
 gl.uniform4f(locations.face,blink,smile,worry,bound(-a*.055+.009*sway,-.033,.033));
 gl.uniform2f(locations.emotion,expression==='upset'?1:0,expression==='angry'?1:0);
 gl.uniform2f(locations.light,slot===2?1:0,slot===3?1:0);
 gl.uniform1f(locations.aa,.68/zoom);
 gl.drawElements(gl.TRIANGLES,indexCount,gl.UNSIGNED_SHORT,0);
 if(force){
  if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR){fallback();return}
  host.classList.add('ready');
 }
}
function tick(t){
 raf=0;if(!visible||document.hidden||failed||!host||!enabled)return;
 try{draw(t)}catch{fallback();return}
 if(animation())raf=requestAnimationFrame(tick)
}
function wake(){
 pause();if(host&&enabled&&visible&&!failed&&!document.hidden){
  try{draw(performance.now(),true);if(animation()&&!failed)raf=requestAnimationFrame(tick)}catch{fallback()}
 }
}
function rotate(amount){target=bound(amount,-.72,.72);quietUntil=performance.now()+2200;wake()}
function bind(el){
 if(el.dataset.bound)return;el.dataset.bound='1';
 el.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||!enabled||failed)return;
  drag={x:e.clientX,origin:yaw,id:e.pointerId,moved:false};
  el.setPointerCapture(e.pointerId)
 });
 el.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x;
  if(Math.abs(dx)>5)drag.moved=true;
  if(drag.moved)rotate(drag.origin+dx*2.35/el.clientWidth)
 });
 const release=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const click=!drag.moved&&e.type==='pointerup';drag=null;
  if(click&&!preview)openViewer()
 };
 for(const type of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(type,release);
 el.addEventListener('click',e=>{if(!e.detail&&!preview)openViewer()});
 el.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();rotate(target+(e.key==='ArrowLeft'?-.16:.16))}
 })
}
function attach(el){
 pause();if(observer)observer.disconnect();drag=null;host=el;
 if(!el||!enabled){canvas?.remove();return}
 if(failed){fallback();return}
 try{
  if(!canvas)init();el.classList.add('ready');
  el.appendChild(canvas);bind(el);visible=true;
  if('IntersectionObserver'in window){
   observer=new IntersectionObserver(entries=>{
    const entry=entries[entries.length-1];if(entry.target!==host)return;
    visible=entry.isIntersecting;wake()
   });observer.observe(el)
  }
  wake()
 }catch{fallback()}
}
function mount(){
 preview=false;
 const el=document.getElementById('avatar-stage');
 if(el){
  expression=el.dataset.mood;slot=Number(el.dataset.time);
  el.classList.toggle('flat',!enabled);
  el.classList.remove('ready','no-gl');
  el.disabled=!enabled||failed;
 }
 attach(el)
}
function openViewer(){
 if(!host||!enabled||failed||preview)return;
 const dlg=document.getElementById('dialog');if(dlg.open)return;
 const before=expression;
 dlg.innerHTML='<button class="close-dialog" data-command="closeDialog" aria-label="閉じる">×</button><h2>彼女の表情</h2><div id="avatar-view" tabindex="0" aria-label="左右にドラッグして回転"></div><p id="avatar-notice">左右にドラッグして角度を変えられます。</p><div class="expr-list">'+Object.entries(choices).map(([k,v])=>'<button data-face="'+k+'" aria-pressed="'+(k===before)+'">'+v+'</button>').join('')+'</div><button class="secondary" data-center>正面を向く</button>';
 const stage=dlg.querySelector('#avatar-view'),img=new Image();img.src=window.LIFE_PORTRAITS[before];img.alt='彼女の表情';stage.appendChild(img);
 const buttons=dlg.querySelectorAll('[data-face]');
 for(const btn of buttons)btn.onclick=()=>{
  expression=btn.dataset.face;img.src=window.LIFE_PORTRAITS[expression];for(const item of buttons)item.setAttribute('aria-pressed',item===btn?'true':'false');wake()
 };
 dlg.querySelector('[data-center]').onclick=()=>rotate(0);
 dlg.addEventListener('close',()=>{yaw=target=-.19;mount()},{once:true});
 preview=true;dlg.showModal();attach(stage)
}
function settings(dlg){
 const area=dlg.querySelector('#avatar-controls');
 function update(){
  area.innerHTML='<div class="avatar-switch"><strong>キャラクター</strong><div class="expr-list"><button data-mode="3d" aria-pressed="'+enabled+'">3D</button><button data-mode="2d" aria-pressed="'+!enabled+'">イラスト</button></div></div>'+(enabled?'<label class="motion-check"><input type="checkbox" '+(motion?'checked':'')+'>まばたき・呼吸・視線</label>':'')+(failed&&enabled?'<p>3Dが使えないためイラストを表示中です。</p>':reduce.matches&&enabled?'<p>端末の視差効果を減らす設定に合わせて動きを止めています。</p>':'');
  for(const b of area.querySelectorAll('[data-mode]'))b.onclick=()=>{
   enabled=b.dataset.mode==='3d';pref('view',b.dataset.mode);mount();update()
  };
  const check=area.querySelector('input');
  if(check)check.onchange=()=>{motion=check.checked;pref('motion',motion?'on':'off');wake()}
 }
 update()
}
document.addEventListener('visibilitychange',wake);
window.addEventListener('resize',wake);
if(reduce.addEventListener)reduce.addEventListener('change',wake);
root.FutariAvatar={mount,settings,openViewer};
})(globalThis);
