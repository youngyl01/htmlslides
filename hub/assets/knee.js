// Renderer adapted from youngyl01/htmlslides hip/model.js (CC BY-SA 4.0)
// https://creativecommons.org/licenses/by-sa/4.0/ Original schematic knee geometry.
// Separate knee meshes, ligament motion, surface shading, camera and playback.
;(()=>{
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
const colors=[[241,217,179],[246,230,201],[202,79,62],[165,45,34],[249,158,55],[89,171,163],[186,211,228],[241,181,81],[255,255,255],[112,173,190],[201,134,106],[255,86,47],[118,66,59],[118,150,183],[211,218,224]];
const lut=colors.map(([r,g,b],id)=>{
 const l=new Int32Array(65536);
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
 let x=i/127.5-1,y=j/127.5-1,z=Math.sqrt(Math.max(0,1-x*x-y*y)),dot=-.43*x+.67*y+.6*z;
 let light=.59+.42*dot+.1*z+.22*(1-z)**3,spec=21*Math.max(0,dot+.28*z)**10;
 if([6,7,9,14].includes(id)){
 let u=x*2*z,v=y*2*z;
 light=.6+.24*v+.13*Math.sin(u*7+v*3)+.14*Math.cos(11*v-4*u)+.12*z;
 spec=115*Math.exp(-((u+.52)**2)*38)+85*Math.exp(-((v-.58)**2)*35)+83*(1-z)**4;
 }else if(id==8){spec*=1.7;light=.84*light+.24}
 l[j*256+i]=Math.min(255,r*light+spec)|Math.min(255,g*light+spec)<<8|Math.min(255,b*light+spec)<<16;
 }return l;
});
let W,H,Z,B,C,D;
function draw(ctx,w,h,s){
 if(!M.uf)return;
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
 if(id==='acl'||id==='pcl'){
 const q=cl((y+5)/27);y+=(2*q-1)*s.gap;let a=s.flex*(1-q);
 let ny0=27+(y-27)*Math.cos(a)-(z+4)*Math.sin(a);
 z=-4+(y-27)*Math.sin(a)+(z+4)*Math.cos(a);y=ny0;
 }
 let sy=co*y-si*z,sz=si*y+co*z+offset[2],sx=r*x-t*sy+offset[0]-cx;sy=r*sy+t*x+offset[1]-cy;
 let sz1=b*sx+a*sz;
 A[j]=w*.5+sc*(a*sx-b*sz);A[j+1]=h*.5-sc*(c*sy-d*sz1);A[j+2]=d*sy+c*sz1;
 let vy=co*ny-si*nz,vz=si*ny+co*nz,vx=r*nx-t*vy;vy=r*vy+t*nx;
 A[j+3]=127.49*(1+a*vx-b*vz);A[j+4]=127.49*(1+c*vy-d*(b*vx+a*vz));
 A[j+5]=mode==='wear'||mode==='medial'?Math.max(((mode==='wear'?Math.abs(x):x)-19)**2/136+(z-3)**2/290-1,y-13,-y-4.9):mode==='neck'?.75*x+.64*y+.18*z+31.52:mode==='inter'?.84*x+.52*y+.15*z+54.3:mode==='avn'?y-6+amt*4:mode==='head'?Math.hypot(x,y,z)-25:mode==='gt'?Math.hypot(x+49,y+25,z+15)-20:mode==='socket'?Math.hypot(x,y,z)-35:mode==='cart'?y-4:0;
 }
 let base=lut[mat],special=lut[mode==='wear'||mode==='medial'?2:mode==='avn'?12:mode==='cart'?5:mode==='head'||mode==='gt'||mode==='socket'?4:11];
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
function scene(k,t,yaw,pitch,front){
 const u=k==='u',at=(n,d)=>smooth((t-n)/d),parts=[];
 const gap=12*at(.12,.75)*(1-at(3.65,.35)),flex=1.04*Math.sin(pi*at(4,.94))**2;
 const cam=at(3.85,.38)*(1-at(4.73,.26)),ob=at(1,.5)*(1-at(3.17,.55));
 const S={parts,gap,flex,span:132+gap*1.75,ratio:.98,cy:7,ghost:0,
 yaw:yaw+(front?0:.12+.44*ob+1.12*cam),pitch:pitch+(front?0:-.26-.07*ob+.26*cam)};
 const upper=(id,mat,dx=0,dy=0,dz=0,mode='')=>parts.push([k+id,mat,[dx,gap+dy,dz],false,0,0,mode]);
 const lower=(id,mat,dx=0,dy=0,dz=0,mode='')=>parts.push([['fib','cart'].includes(id)?id:k+id,mat,[dx,dy-gap+27*(1-Math.cos(flex))-4*Math.sin(flex),dz-4*(1-Math.cos(flex))-27*Math.sin(flex)],false,flex,0,mode]);
 if(t<1){parts.push(['wholef',0,[0,gap,0],false,0,0,u?'medial':'wear'],['wholeb',1,[0,-gap,0],false,0,0,u?'medial':'wear'])}else{upper('f',0);lower('b',1)}if(u)lower('cart',8);lower('fib',0);
 if(u)parts.push(['acl',5],['pcl',5]);
 const cut=at(1.12,.64),cut2=at(1.31,.63);
 if(t>=1&&cut<1)upper('fc',t<1?0:4,cut*125,-cut*17,cut*45,t<1?'wear':'');
 if(t>=1&&cut2<1)lower('bc',t<1?1:4,cut2*(u?120:-120),cut2*8,cut2*40,t<1?'wear':'');
 if(t>=2){const q=1-at(2,.46);lower('tray',6,72*q,17*q,65*q)}
 if(t>=2.46){const q=1-at(2.46,.5);upper('cap',6,96*q,-14*q,59*q)}
 if(t>=3){const q=1-at(3,.64);lower('poly',8,84*q,5*q,67*q)}
 return S
}
const texts=[
 ['무릎 안쪽 관절면이 닳은 모습입니다. 청록색은 보존하는 십자인대입니다.','안쪽의 손상된 관절면을 다듬고 바깥쪽 관절면과 십자인대를 보존합니다.','정강이뼈와 허벅지뼈 안쪽에 각각 금속 부품을 고정합니다.','두 금속 부품 사이에 흰색 폴리에틸렌을 넣습니다.','안쪽 인공관절과 바깥쪽의 원래 관절이 함께 움직입니다.'],
 ['무릎 안쪽과 바깥쪽 관절면이 모두 닳은 모습입니다.','허벅지뼈 끝과 정강이뼈 윗부분을 양쪽 모두 다듬습니다.','정강이뼈에 받침을 고정하고 허벅지뼈 끝을 금속 부품으로 감쌉니다.','금속 받침 위에 흰색 폴리에틸렌을 끼워 관절면을 만듭니다.','무릎을 굽혔다 펴면서 인공관절이 부드럽게 움직이는지 확인합니다.']
];
let active,ready=false;
const players=Array.from(document.querySelectorAll('[data-knee]'),(el,index)=>{
 const $=q=>el.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d'),range=$('input'),play=$('.play'),steps=[...el.querySelectorAll('[data-step]')];
 let t=0,yaw=0,pitch=0,front=false,playing=false,speed=1,last=0,frame=0,step=-1,drag;
 function paint(){
 if(!ready||el.hidden)return;
 let r=canvas.getBoundingClientRect(),scale=Math.min(devicePixelRatio*1.5,(playing||drag?610:1000)/Math.max(r.width,r.height));
 let w=Math.round(r.width*scale),h=Math.round(r.height*scale);if(!w||!h)return;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 draw(ctx,w,h,scene(el.dataset.knee,t,yaw,pitch,front));range.value=t;
 let n=Math.min(4,Math.floor(t));if(n!==step){step=n;steps.forEach((b,i)=>b.setAttribute('aria-current',i===n));$('.phases p').textContent=texts[index][n]}
 play.textContent=playing?'일시정지':t>=5?'다시 재생':'재생'
 }
 function tick(now){if(!playing)return;t=Math.min(5,t+Math.min(130,now-last)*speed/4200);last=now;if(t>=5)playing=false;paint();if(playing)frame=requestAnimationFrame(tick)}
 function run(on){cancelAnimationFrame(frame);playing=on&&ready&&!el.hidden;if(playing){if(t>=5)t=0;last=performance.now();frame=requestAnimationFrame(tick)}paint()}
 play.onclick=()=>run(!playing);
 $('.reset').onclick=()=>{yaw=pitch=t=0;front=false;run(true)};
 $('.speed').onclick=e=>{speed=speed===1?.5:speed===.5?1.5:1;e.target.textContent=speed+'×'};
 $('.front').onclick=()=>{yaw=pitch=0;front=true;paint()};
 range.oninput=()=>{t=+range.value;run(false)};
 steps.forEach((b,i)=>b.onclick=()=>{t=i+[.85,.96,.99,.94,.47][i];front=false;yaw=pitch=0;run(false)});
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
 canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*.012;pitch=Math.max(-1.3,Math.min(1.3,drag[3]+(e.clientY-drag[1])*.01));paint()};
 canvas.onlostpointercapture=()=>{drag=null;paint()};
 new ResizeObserver(()=>{if(!playing)paint()}).observe(canvas);
 return {el,run,paint,start(){t=yaw=pitch=0;front=false;run(!matchMedia('(prefers-reduced-motion: reduce)').matches)}}
});
window.kneeShow=()=>{let p=players.find(v=>!v.el.hidden);if(active!==p){active?.run(false);active=p;if(ready)active?.start()}};
window.kneeShow();
window.addEventListener('beforeprint',()=>{if(ready)players.forEach(p=>{let c=p.el.querySelector('canvas');c.width=920;c.height=700;draw(c.getContext('2d'),920,700,scene(p.el.dataset.knee,5,0,0,false))})});window.addEventListener('afterprint',()=>active?.paint());
document.addEventListener('visibilitychange',()=>{if(document.hidden)active?.run(false)});
document.querySelector('#menu').addEventListener('click',()=>active?.run(false));
fetch('../assets/knee.bin').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(buf=>{
 read(buf);ready=true;players.forEach(p=>p.el.querySelector('.loading').remove());active?.start()
}).catch(()=>document.querySelectorAll('.loading').forEach(b=>b.textContent='모형을 불러오지 못했습니다. 새로고침해 주세요.'));
})();
