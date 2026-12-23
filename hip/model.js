// Hip teaching model. Geometry adapted from Z-Anatomy, CC BY-SA 4.0. See credits.txt.
// Orthographic software renderer with separate depth buffers for bone and implant.
const HipModel=(()=>{
const M={},pi=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),smooth=x=>cl(x)**2*(3-2*cl(x)),mix=(a,b,t)=>a+(b-a)*t;
function read(buf){
 const d=new DataView(buf);let k=0;
 while(k<buf.byteLength){
  let id=String.fromCharCode(...new Uint8Array(buf,k,16)).replace(/\0/g,'');k+=16;
  const n=d.getUint32(k,true),f=d.getUint32(k+4,true);k+=8;
  const pts=Float32Array.from(new Int16Array(buf,k,n*3),x=>x/64);k+=n*6;
  const normals=Float32Array.from(new Int8Array(buf,k,n*3),x=>x/127);k+=n*3+(n%2);
  const faces=Uint16Array.from(new Uint16Array(buf,k,3*f),x=>x*6);k+=6*f;
  M[id]={pts,normals,faces,work:new Float32Array(n*6)};
 }
}
const colors=[[241,217,179],[246,230,201],[202,79,62],[165,45,34],[249,158,55],[89,171,163],[186,211,228],[241,181,81],[249,246,232],[112,173,190],[201,134,106],[255,86,47],[118,66,59],[118,150,183],[211,218,224]];
const lut=colors.map(([r,g,b],id)=>{
 const l=new Int32Array(65536);
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
 let x=i/127.5-1,y=j/127.5-1,z=Math.sqrt(Math.max(0,1-x*x-y*y)),dot=-.43*x+.67*y+.6*z;
 let light=.59+.42*dot+.1*z+.22*(1-z)**3,spec=21*Math.max(0,dot+.28*z)**10;
 if([6,7,9,14].includes(id)){
 let u=x*2*z,v=y*2*z;
 light=.6+.24*v+.13*Math.sin(u*7+v*3)+.14*Math.cos(11*v-4*u)+.12*z;
 spec=115*Math.exp(-((u+.52)**2)*38)+85*Math.exp(-((v-.58)**2)*35)+83*(1-z)**4;
 }else if(id==8){spec*=1.7;light+=.09}
 l[j*256+i]=Math.min(255,r*light+spec)|Math.min(255,g*light+spec)<<8|Math.min(255,b*light+spec)<<16;
 }return l;
});
let W,H,Z,B,C,D;
function draw(ctx,w,h,s){
 if(!M.b0)return;
 if(w!==W||h!==H){W=w;H=h;Z=new Float32Array(w*h);B=new Float32Array(w*h);C=new Int32Array(w*h);D=new Int32Array(w*h)}
 Z.fill(-1e5);B.fill(-1e5);
 let {yaw=0,pitch=0,span=200,cx=0,cy=0,parts,ghost=.72}=s;
 let sc=Math.min(h/span,w/(span*(s.ratio||1.04))),a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch);
 for(const item of parts){
 const [id,mat=0,offset=[0,0,0],over=false,tilt=0,rz=0,mode='',amt=0]=item;
 const {pts:P,normals:N,work:A,faces:F}=M[id],zbuf=over?B:Z,cb=over?D:C;
 let co=Math.cos(tilt),si=Math.sin(tilt),r=Math.cos(rz),t=Math.sin(rz);
 for(let i=0,j=0;i<P.length;i+=3,j+=6){
 let x=P[i],y=P[i+1],z=P[i+2],nx=N[i],ny=N[i+1],nz=N[i+2];
 if(mode==='avn'&&y>0){let q=smooth((y-4)/13)*amt;y-=q*7;nx*=1-.65*q;nz*=1-.65*q;ny=mix(ny,1,q)}
 let sy=co*y-si*z,sz=si*y+co*z+offset[2],sx=r*x-t*sy+offset[0]-cx;sy=r*sy+t*x+offset[1]-cy;
 let sz1=b*sx+a*sz;
 A[j]=w*.5+sc*(a*sx-b*sz);A[j+1]=h*.5-sc*(c*sy-d*sz1);A[j+2]=d*sy+c*sz1;
 let vy=co*ny-si*nz,vz=si*ny+co*nz,vx=r*nx-t*vy;vy=r*vy+t*nx;
 A[j+3]=127.49*(1+a*vx-b*vz);A[j+4]=127.49*(1+c*vy-d*(b*vx+a*vz));
 A[j+5]=mode==='neck'?.75*x+.64*y+.18*z+31.52:mode==='inter'?.84*x+.52*y+.15*z+54.3:mode==='avn'?y-6+amt*4:mode==='head'?Math.hypot(x,y,z)-25:mode==='gt'?Math.hypot(x+49,y+25,z+15)-20:mode==='socket'?Math.hypot(x,y,z)-35:mode==='cart'?y-4:0;
 }
 let base=lut[mat],special=lut[mode==='avn'?12:mode==='cart'?5:mode==='head'||mode==='gt'||mode==='socket'?4:11];
 for(let i=0;i<F.length;i+=3){
 const u=F[i],v=F[i+1],q=F[i+2],x=A[u],y=A[u+1],dx=A[v]-x,dy=A[v+1]-y,ex=A[q]-x,ey=A[q+1]-y;
 let det=dx*ey-ex*dy;if(det>-.002)continue;
 let x0=Math.max(0,Math.ceil(x+Math.min(0,dx,ex))),x1=Math.min(w-1,Math.floor(x+Math.max(0,dx,ex))),y0=Math.max(0,Math.ceil(y+Math.min(0,dy,ey))),y1=Math.min(h-1,Math.floor(y+Math.max(0,dy,ey)));
 let dl=ey/det,dm=-dy/det;
 for(let py=y0;py<=y1;py++){
 let l=(x0-x)*dl-(py-y)*ex/det,m=(x0-x)*dm+(py-y)*dx/det;
 for(let px=x0,k=py*w+x0;px<=x1;px++,k++,l+=dl,m+=dm){
 let n=1-l-m;if(l<-.00001||m<-.00001||n<-.00001)continue;
 let z=n*A[u+2]+l*A[v+2]+m*A[q+2];if(z<=zbuf[k])continue;
 let K=base;
 if(mode){let dist=n*A[u+5]+l*A[v+5]+m*A[q+5];if(mode==='neck'||mode==='inter'?Math.abs(dist)<1.25:mode==='avn'||mode==='cart'?dist>0:dist<0)K=special}
 zbuf[k]=z;cb[k]=K[((n*A[u+4]+l*A[v+4]+m*A[q+4])&255)*256+((n*A[u+3]+l*A[v+3]+m*A[q+3])&255)];
 }
 }
 }
 }
 let im=ctx.createImageData(w,h),p=im.data;
 const R=Math.max(2,Math.round(2.5*sc)),J=R*w,off=[R,-R,J,-J,J+R,J-R,-J+R,-J-R,3*R,-3*R,3*J,-3*J];
 for(let i=0,k=0;i<Z.length;i++,k+=4){
 let front=B[i]>Z[i],dep=front?B[i]:Z[i];if(dep< -9999)continue;
 let K=front?D[i]:C[i],L=D[i],f=!front&&B[i]>-1000?ghost:0;
 let ao=0;
 for(let j=0;j<12;j++){let v=i+off[j],dz=Math.max(B[v],Z[v])-dep;if(dz>1.6&&dz<40)ao+=(1-dz/40)*Math.min(1,(dz-1.6)*.3)}
 let sh=(1-.05*ao)*(1-f);
 p[k]=(K&255)*sh+(L&255)*f;p[k+1]=((K>>8)&255)*sh+((L>>8)&255)*f;p[k+2]=(K>>16)*sh+(L>>16)*f;p[k+3]=255;
 }ctx.putImageData(im,0,0)
}
function scene(kind,t=0,opt={}){
 let S={span:183,cx:0,cy:0,yaw:-.35,pitch:-.09,parts:[],ghost:opt.solid?0:.82},A=S.parts;
 const add=(...a)=>A.push(a),at=(n,w=.85)=>smooth((t-n)/w),V=(x,y,z)=>[x,y,z],scale=(v,u)=>v.map(x=>x*u),plus=(v,p)=>v.map((x,i)=>x+p[i]),zero=[0,0,0];
 const pelvis=(mode='')=>add('b1',1,zero,false,0,0,mode),bone=(mode='',off=zero,rx=0,rz=0)=>add('b0',0,off,false,rx,rz,mode,t);
 let angle=0;
 if(kind==='tha'||kind==='bipolar'){
 const tha=kind==='tha',cut=at(.24,.7),swing=at(tha?.14:.93,.75),reduction=at(4.08,.77),shift=scale([-77,-44,25],swing*(1-reduction)),neck=[-37,-41,-10],cup=[-50,-48,21];
 S.cx=-23*swing*(1-reduction);S.cy=-12-24*at(1.95)+19*at(3.15)-26*at(4.35,.65);S.span=171+100*at(1.7)-95*at(3.2)+67*at(4.4,.6);
 S.yaw=-.25-.39*at(.05)+.54*at(1.9)-.35*at(3)+.63*at(4.35,.65);
 pelvis();
 let shaft=tha?shift:plus(shift,scale([-11,7,3],1-swing));
 add('neckD',0,shaft,false,0,0,tha||t>1?'':'neck');
 if(t<1.02)add('neckP',tha?10:0,plus(tha?shift:zero,scale([-28,112,138],cut)),false,0,0,tha||t>1?'':'neck');
 if(tha&&t>=1){
 add('cup',6,scale(cup,1-at(1,.54)),true);
 if(t>=1.53)add('liner',8,scale(cup,1-at(1.53,.46)),true);
 }
 if(!tha&&t>=1&&t<2)add('rim',5);
 if(t>=2){
 const off=plus(shift,scale([-16,125,-12],1-at(2,.93)));
 add('stem',6,off,true);add('trunnion',14,off,true);
 }
 if(t>=3){
 let seat=plus(shift,scale(neck,at(3,.54)-1));
 if(tha)add('ball',8,seat,true);
 else{
 add('inner',7,seat,true);
 if(t>3.4){
 let shell=plus(shift,scale(neck,at(3.4,.55)-1));
 add('bearing',8,shell,true);add('outer',9,shell,true)
 }
 }
 }
 }else if(kind==='tfna'){
 S.cy=-32-40*at(1.4)-8*at(3.75);S.span=184+95*at(1.2);S.yaw=-.31+.37*at(.1)-.25*at(2.3)+.53*at(4.1);
 pelvis();add('interP',0,zero,false,0,0,'inter');add('interD',0,scale([-19,-13,5],1-at(.1)),false,0,-.07*(1-at(.1)),'inter');
 if(t>=1&&t<2.22)add('wire',7,scale([-22,135,-10],1-at(1)),true);
 if(t>=2)add('nail',9,scale([-29,184,-12],1-at(2,.94)),true);
 if(t>=3)add('blade',7,scale([-70,-74,-18],1-at(3,.9)),true);
 if(t>=4)add('lock',6,scale([-52,-7,0],1-at(4,.8)),true);
 }else if(kind==='stem'||kind==='components'||kind==='biparts'){
 S.span=kind==='components'?264:264;S.cy=-37;S.yaw=-.13;
 add('stem',6);add('trunnion',14);
 if(kind==='components'){add('cup',6,[56,55,-13]);add('liner',8,[27,26,-7]);add('ball',8,[-1,-1,0])}
 if(kind==='biparts'){add('inner',7);add('bearing',8,[27,29,6]);add('outer',6,[51,55,11])}
 if(kind==='stem'){add('nail',9,[64,18,0]);add('blade',7,[64,18,0]);add('lock',6,[64,18,0])}
 }else if(kind==='nail'){
 S.span=235;S.cy=-92;S.cx=-22;S.yaw=-.14;add('nail',9);add('blade',7);add('lock',6)
 }else if(kind==='avn'||kind==='flow'){
 S.span=128;S.cx=-12;S.cy=-23;S.yaw=-.27;bone(kind==='avn'&&t>.04?'avn':'');
 if(kind==='flow'||t<.38){add('b10',3,zero,true);add('b11',2,zero,true)}
 }else if(kind==='gt'||kind==='back'||kind==='bursa'){
 S.yaw=kind==='back'?-2.97:-1.96;S.span=251;S.cy=29;pelvis();bone('gt');
 if(kind==='back'){for(let i=4;i<=8;i++)add('b'+i,i%2?10:2)}
 else{if(t<2)add('b3',10);if(t<1)add('b2',2);if(kind==='bursa'||t>1)add('b9',11,zero,true)}
 }else if(kind==='cam'||kind==='pincer'||kind==='mixed'||kind==='move'){
 S.span=171;S.yaw=-1.04;S.cy=-16;pelvis();
 angle=-t*1.53;bone('',zero,angle);
 if(kind==='cam'||kind==='mixed')add('cam',t>.68?11:4,zero,false,angle);
 if(kind==='pincer'||kind==='mixed')add('pincer',t>.68?11:4);
 }else if(kind==='oa'){
 S.span=118;S.cy=-4;S.yaw=-.25;pelvis();
 let gap=[-5*(1-t),-5*(1-t),1];bone('',gap);if(t<.84)add('surface',5,gap,false,0,-.09*t)
 }else if(kind==='neck'||kind==='inter'){
 S.span=164;S.cy=-27;S.yaw=-.2;pelvis();
 add(kind+'P',0,zero,false,0,0,kind);add(kind+'D',0,scale([-15,9,3],t),false,0,-.06*t,kind);
 if(opt.vessel)add('b10',3,zero,true)
 }else{
 if(kind==='anatomy'){S.span=190;S.cy=8}
 pelvis(kind==='anatomy'&&t===1?'socket':'');
 bone(kind==='anatomy'&&t===0?'head':kind==='anatomy'&&t===2?'gt':'',kind==='anatomy'&&t===1?[-46,-33,0]:zero);
 if(kind==='capsule')add('b12',5);
 }
 S.yaw+=opt.yaw||0;S.pitch+=opt.pitch||0;S.span/=opt.zoom||1;
 return S
}
return {read,scene,draw}
})();
if(typeof module!=='undefined')module.exports=HipModel;
