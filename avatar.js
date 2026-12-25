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
   if(mat===2){p[1]+=.108*max(0,p[1])**2*(1-.9*p[0]**2);if(p[1]<.15&&p[2]>0&&Math.abs(p[0])>0){p[2]-=.154*min(1,max(0,(Math.abs(p[0])-.56)/.22))*min(1,(.15-p[1])*3)}}if([3,4,5,8,9].includes(mat))p[1]+=.193;
   if(mat===2){p[0]*=1+.06*Math.max(0,1-p[1]*p[1]);p[1]-=.056*Math.max(0,p[1]);}
   if(mat===1){
    p[0]*=.94;p[2]+=p[0]>0?.107:-.16
   }
   if(mat===6||mat===7){p[2]+=.062;p[0]*=.971}
   if(mat===2&&p[0]>.71&&p[2]>.04&&p[1]<.27){
    p[2]-=.21*min(1,(p[0]-.71)*18)*min(1,(.27-p[1])*4);
   }
   if(mat===0){p[0]*=.979}
   vertices.push(...p,x/l,y/l,z/l,u,v,mat,tone);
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
    z+=.047*bump(0,-.385,.092,.09)+.014*bump(0,-.255,.08,.24)+.021*bump(.37,-.36,.21,.16)-.024*bump(.32,-.14,.17,.12)+.026*bump(0,-.63,.18,.1);
   }
   return [x,y,z]
  })
 }
 lathe([[-1.02,.001,.001,.365],[-.987,.089,.19,.352],[-.9,.242,.366,.286],[-.755,.438,.55,.179],[-.58,.588,.681,.096],[-.34,.755,.78,.025],[-.08,.782,.827,0],[.22,.8,.85,-.013],[.56,.763,.78,-.04],[.82,.57,.6,-.057],[1,.28,.28,-.06],[1.04,.001,.001,-.06]],0,1,80);
 // Neck, clavicle and the knit pullover
 lathe([[-1.88,.81,.33,0],[-1.73,.74,.379,0],[-1.57,.75,.376,0],[-1.46,.625,.343,0],[-1.37,.36,.287,-.01],[-1.27,.3,.265,-.025],[-.76,.276,.265,-.044],[-.55,.265,.284,-.048]],3);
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
 // Soft curved flyaways and separate temple layers
 for(const side of [-1,1]){
  for(let j=0;j<7;j++){
   let r=sin(j*17),q=cos(j*17);
   const pts=[[.24,1.098,.25,.001],[.755+.06*r,.769,.36,.005],[.962+.04*q,.18,.24,.0035],[.93+.086*r,-.38,.21,.004],[.738+.094*q,-.77+.11*r,.18,.001]];
   lock(pts.map(([x,y,z,w])=>[side*x,y,z+.07*q,w]),.74+.17*r,.8*side,true)
  }
  for(let j=0;j<2;j++){
   const r=sin(j*13),q=cos(j*13),w=j===0?.086:j===1?.054:.006;
   const pts=[[.413,.886,.629,.003],[.615+.035*r,.517,.67,w],[.642+.044*r,.051,.599,w*.93],[.651+.033*r,-.278,.577+.026*q,w*.57],[.576+.037*q,-.487+.046*r,.608,w*.26],[.424+.031*q,-.62+.034*r,.643,.0016]];
   lock(pts.map(([x,y,z,w])=>[side*x,y,z+.034*r,w]),.84+.16*q,.54*side,true)
  }
  for(let j=0;j<6;j++){
   const r=sin(j*13),q=cos(j*13);
   const pts=[[.89,.241,.087,.035],[.849+.034*r,-.257,.065,.092],[.755+.041*r,-.492,.019,.053],[.557+.058*q,-.781+.1*r,.013,.029],[.508+.067*r,-.905+.054*r,-.035,.001]];
   lock(pts.map(([x,y,z,w])=>[side*x,y,z+.04*q,w]),.76+.12*r,.67*side,true)
  }
 }
 const fringe=[
 [[-.27,1.081,.331,.062],[-.565,.793,.59,.207],[-.735,.382,.474,.15],[-.77,-.02,.356,.085],[-.702,-.451,.411,.001]],
 [[-.263,1.054,.405,.052],[-.43,.806,.711,.165],[-.599,.456,.681,.154],[-.66,-.043,.54,.093],[-.587,-.447,.562,.001]],
 [[-.27,1.069,.39,.058],[-.375,.752,.759,.106],[-.495,.473,.78,.071],[-.54,.108,.707,.039],[-.49,-.133,.701,.001]],
 [[-.25,1.071,.345,.069],[.174,.94,.605,.246],[.552,.639,.558,.198],[.77,.304,.355,.159],[.892,.065,.085,.001]],
 [[-.263,1.026,.436,.049],[.11,.847,.747,.218],[.421,.518,.787,.19],[.635,.188,.603,.126],[.77,-.037,.356,.001]],
 [[-.25,1.017,.456,.06],[-.042,.766,.882,.17],[.204,.435,.91,.175],[.412,.199,.778,.106],[.587,.053,.608,.001]],
 [[-.267,1.024,.418,.035],[-.176,.769,.843,.135],[-.015,.431,.962,.138],[.149,.119,.926,.057],[.336,.016,.821,.001]],
 [[-.262,.972,.545,.02],[-.263,.692,.824,.069],[-.159,.354,.917,.077],[-.034,.039,.91,.039],[.137,-.126,.859,.001]],
 [[-.25,.962,.581,.01],[-.29,.601,.866,.027],[-.21,.204,.925,.016],[-.044,-.03,.895,.001]]
 ];
 fringe.forEach((p,i)=>lock(p,[.89,1.02,1.07,.98,.95,1.05,1,.91,1.19][i],[-1.09,-.9,-.42,1.1,.95,.58,.31,-.08,-.23][i],i===8));
 for(const i of [1,4,5,6,7]){
  const p=fringe[i];lock(p.map(([x,y,z,w],j)=>[x-w*.55+.022,y-.035,z+.047,j===0||j===p.length-1?.001:.008]),1.24,0,true)
 }
 for(let side of [-1,1]){
   for(let i=0;i<1;i++)lock([[.75*side,.604,.43,.002],[(.808+i*.036)*side,.278,.408,.012],[(.707+i*.008)*side,-.17,.517,.01],[(.71-i*.038)*side,-.48,.523,.006],[(.56-i*.027)*side,-.646+i*.043,.47,.001]],.89+i*.13,.53*side,true);
 }
 for(const i of [1,2,4,5,6,7]){
  for(let j=0;j<3;j++){
   const r=sin(j*22.77+i),q=cos(j*13+i);
   lock(fringe[i].map(([x,y,z,w],k)=>[x+w*r*.88+q*.036,y-.032*(1+q)*k/3,z+w*.33+.028+.035*r,k===4||k===0?.0003:.0026+.002*(1+q)]),j===1?1.21:.58+.17*r,.22,true)
  }
 }
 // Loose arcs at the parting
 for(let j=0;j<7;j++){
  const r=sin(j*2.65),q=cos(j*1.9);
  lock([[-.294,1.015,.48,.002],[-.18+.037*r,1.135+.027*q,.354,.01+.007*r],[.087+.044*q,1.15+.047*r,.314,.005+.002*r],[.477,.995+.062*r,.404,.007],[.696,.775+.081*r,.457,.0003]],.98+.3*q,.51,true);
  lock([[-.357,1.085,.357,.002],[-.638+.064*r,.931+.049*q,.44,.009],[-.899+.061*r,.567,.447,.007+.003*r],[-1.018+.041*r,.155,.362,.005],[-.886+.054*q,-.439+.09*r,.268,.0003]],.92+.25*q,-.93,true)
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
 p.y+=.408;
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
 float blush=spot(p-vec2(.437,-.332),vec2(.205,.11));
 rgb=mix(rgb,vec3(1.,.518,.576),blush*(.375+.16*happy));
 rgb+=.019*blush*sin(338.*x-93.*y);
 rgb=mix(rgb,vec3(.974,.556,.588),.25*spot(p-vec2(.0,-.411),vec2(.074,.042)));
 rgb+=.134*spot(p-vec2(.005,-.371),vec2(.03,.022));
 rgb=mix(rgb,vec3(.62,.313,.29),.64*line(y+.416+1.36*local.x,.0025)*disc(vec2(local.x-.008,y+.428),.014));
 float width=.132+.036*happy, u=x/width, arch=.016+.029*happy-.039*worry;
 float mid=y+.631-arch*u*u;
 float opening=.035*smoothstep(.32,.95,happy)*max(0.,1.-u*u);
 rgb=mix(rgb,vec3(.977,.543,.574),.49*spot(vec2(x,mid),vec2(.12,.033)));
 rgb=mix(rgb,vec3(.6,.212,.25),line(mid,opening+.0028+.001*happy)*(1.-smoothstep(width-aa,width+aa,x)));
 rgb=mix(rgb,vec3(.304,.132,.174),disc(vec2(x-width,mid),.006));
 rgb=mix(rgb,vec3(.993,.563,.594),line(mid+opening*.48,opening*.36)*step(x,width)*happy);
 rgb=mix(rgb,vec3(1.,.955,.923),line(mid-opening*.61,opening*.28)*step(x,width)*smoothstep(.38,.8,happy));
 rgb+=.21*spot(vec2(x,mid+.029),vec2(.047,.006))+.22*disc(vec2(x-.052,mid+.025),.004);
 if(y<-.353||x>.64)return rgb;
 float q=(x-.329)/.203, sq=q*q;
 float h=max(0.,1.-sq),top=.114*pow(h,.67),bottom=.082*pow(h,.82);
 float a=.944-.107*happy-.062*worry-.26*emotion.x-.11*emotion.y;
 float v=y+.149-.013*q-.018*happy;
 float lower=-bottom*a,upper=mix(top*a,lower+.057*h,face.x);
 lower=mix(lower,lower+.057*h,face.x);
 float eye=step(abs(q),1.)*smoothstep(lower-aa,lower+aa,v)*(1.-smoothstep(upper-aa,upper+aa,v))*(1.-smoothstep(.88,1.,face.x));
 rgb=mix(rgb,vec3(.7,.32,.376),.31*spot(vec2(q,v-upper),vec2(1.12,.057)));
 rgb=mix(rgb,vec3(.849,.418,.422),.24*spot(vec2(q-.39,v-lower),vec2(.7,.042)));
 vec3 white=mix(vec3(1.,.979,.995),vec3(.633,.534,.656),.68*smoothstep(-.082,.004,v-upper));
 vec2 st=vec2(x-.324-face.w*sign(local.x),v-.006+.013*q);
 float r=length(st), phi=atan(st.y,st.x+.00001);
 vec3 iris=mix(vec3(.132,.104,.18),vec3(.87,.562,.541),smoothstep(-.038,.1,-st.y));
 float spokes=sin(phi*37.)*.041+sin(phi*86.+r*11.)*.033;
 iris+=spokes*smoothstep(.047,.082,r);
 iris=mix(iris,vec3(.149,.1,.173),.94*smoothstep(.094,.116,r));
 iris+=vec3(.26,.19,.155)*spot(st+vec2(0.,.071),vec2(.062,.026));
 iris=mix(iris,vec3(.142,.089,.141),disc(st,.041));
 iris+=vec3(.306,.193,.178)*spot(st+vec2(.001,.033),vec2(.027,.012));
 iris*=1.-.53*smoothstep(.013,.08,st.y);
 iris+=vec3(.248,.251,.376)*spot(st-vec2(.018,.036),vec2(.064,.021));
 iris+=vec3(.163,.092,.078)*line(r-.061,.003)*smoothstep(.002,.047,-st.y);
 white=mix(white,iris,disc(st,.117));
 vec2 glint=st*vec2(sign(local.x),1.);
 white+=.99*disc(glint-vec2(.048,.047),.016)+.79*disc(glint-vec2(.074,.026),.006);
 white+=vec3(.66,.67,.8)*disc(glint-vec2(-.069,.015),.008);
 white+=.52*disc(glint-vec2(-.044,-.06),.006);
 white+=.51*spot(glint-vec2(.06,.04),vec2(.025,.021));
 rgb=mix(rgb,white,eye);
 rgb=mix(rgb,vec3(.37,.187,.202),.74*line(v-lower,.003)*smoothstep(-.28,.51,q)*step(q,1.));
 float wing=1.-smoothstep(.93,1.21,q);
 float lid=max(.001,.012+.011*q+.004*h)*wing*(1.-.46*face.x);
 float path=q>1.?.155*(q-1.):upper;
 rgb=mix(rgb,ink,line(v-path,lid)*smoothstep(-1.07,-.86,q)*wing);
 rgb=mix(rgb,ink,.49*line(v-upper-.043,.0029)*h*(1.-face.x));
 for(int k=0;k<7;k++){
  float b=float(k),x0=.23+.112*b;
  float a0=mix(.114*pow(1.-x0*x0,.67)*a,-.082*pow(1.-x0*x0,.82)*a+.057*(1.-x0*x0),face.x);
  float t=(q-x0)/(.083+.02*b);
  rgb=mix(rgb,ink,line(v-a0-(.046+.011*sin(b*3.8))*t*t,.0073*(1.-clamp(t,0.,1.)))*step(0.,t)*step(t,1.));
  rgb=mix(rgb,ink,.65*line(v-lower+.018*t,.0026)*step(0.,t)*step(t,.76)*step(q,.976)*(1.-face.x));
 }
 float brow=.096+.015*happy+.018*worry-.058*worry*q-.039*sq+.004*q+emotion.y*(.104*q-.053)-.024*emotion.x;
 rgb=mix(rgb,vec3(.296,.188,.262),.86*line(y-brow,.012-.005*q)*smoothstep(-1.14,-.83,q)*(1.-smoothstep(.65,1.07,q)));
 return rgb;
}
void main(){
 vec3 N=normalize(n);
 if(N.z<0.)N=-N;
 float m=detail.z,t=detail.w;
 float lit=dot(N,normalize(vec3(-.51,.68,.82))),rim=pow(1.-max(0.,N.z),3.);
 vec3 c;
 if(m<1.5||m==3.){
  c=mix(vec3(.928,.68,.661),vec3(1.,.889,.859),smoothstep(-.49,.1,lit));
  c+=.021*lit+.046*rim;
  if(m==0.){
   c-=vec3(.076,.104,.085)*smoothstep(.13,.43,local.y);
   c=mix(c,vec3(.337,.139,.145),.78*(1.-smoothstep(.025,.18,N.z)));
  }
  if(m==3.){
   float sh=smoothstep(-1.25,-.92,local.y+.19*local.x);
   c=mix(c,vec3(.92,.627,.596),.8*sh);
   c-=vec3(.03,.089,.081)*spot(vec2(abs(local.x)-.372,local.y+1.269+.21*abs(local.x)),vec2(.172,.026));
  }
  if(m==1.){
   vec2 ep=vec2(abs(local.x)-.75,local.y+.23);
   float fold=length((ep-vec2(.002,.014))*vec2(1.55,.89));
   c=mix(c,vec3(.99,.677,.64),.23);
   c=mix(c,vec3(.665,.307,.294),.6*line(fold-.14,.006)*smoothstep(-.092,.025,ep.y));
   c+=.116*line(fold-.158,.008)*smoothstep(-.13,.017,ep.y);
   c-=vec3(.039,.17,.155)*spot(ep-vec2(.014,-.043),vec2(.034,.067));
   c+=.112*spot(ep-vec2(.053,.019),vec2(.018,.064));
  }
  if(m==0.&&local.z>.25)c=features(c);
  c*=t;
 }else if(m<2.5){
  float u=detail.x,v=detail.y;
  float streaks=.032*sin(37.*u+v*1.9)+.015*sin(137.*u-v*4.)+.028*sin(18.*u-v*3.);
  float mask=clamp(.66+streaks*4.+.16*sin(u*55.),.06,1.);
  float d=local.y-.53+.158*local.x-.023*sin(23.*u)-.13*N.x;
  float shine=exp(-abs(d)*14.)+.35*exp(-abs(d+.073)*31.);
  c=mix(vec3(.089,.072,.138),vec3(.317,.249,.322),.16+.84*smoothstep(-.45,.91,lit));
  c*=t;
  c+=mix(vec3(.241,.255,.47),vec3(.493,.293,.381),smoothstep(-.67,.15,local.x))*shine*max(.0,N.z)*mask;
  c+=vec3(.134,.134,.228)*rim+streaks*.55;
  c+=vec3(.236,.156,.19)*spot(vec2(local.x-.72,local.y-.58),vec2(.25,.38))*(.8+.25*mask);
  c+=vec3(.072,.111,.228)*spot(vec2(local.x+.72,local.y-.312),vec2(.249,.42));
  c+=vec3(.166,.108,.106)*smoothstep(.56,.82,local.z)*(1.-smoothstep(-.27,.3,local.y));
  c*=.65+.35*smoothstep(.0,.038,min(u,1.-u));
 }else if(m<5.5){
  c=mix(vec3(.184,.251,.457),vec3(.423,.536,.795),smoothstep(-.43,.8,lit));
  c+=.065*rim+.007*sin(detail.x*791.+detail.y*26.);
  c+=.039*spot(vec2(abs(local.x)-.96,local.y+1.445),vec2(.24,.12));
  c-=.124*spot(vec2(abs(local.x)-.693-.31*(local.y+1.55),local.y+1.75),vec2(.044,.36));
  c+=.042*spot(vec2(abs(local.x)-.655-.31*(local.y+1.55),local.y+1.75),vec2(.04,.36)); c-=.065*spot(vec2(abs(local.x)-.79,local.y+2.02),vec2(.055,.28));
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
 const a=yaw+sway*.037, roll=.155+wave*.013+worry*.046;
 const zoom=min(w/2.23,h/3.42);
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
