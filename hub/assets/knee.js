// Renderer adapted from youngyl01/htmlslides hip/model.js (CC BY-SA 4.0)
// https://creativecommons.org/licenses/by-sa/4.0/ Knee meshes derived from Z-Anatomy. See knee-credits.txt.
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
const colors=[[243,218,184],[243,221,192],[209,61,42],[165,45,34],[254,173,50],[89,171,163],[186,211,228],[241,181,81],[255,255,255],[207,226,222],[201,134,106],[255,86,47],[118,66,59],[118,150,183],[211,218,224]];
const lut=colors.map(([r,g,b],id)=>{
 const l=new Int32Array(65536);
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
 let x=i/127.5-1,y=j/127.5-1,z=Math.sqrt(Math.max(0,1-x*x-y*y)),dot=-.43*x+.67*y+.6*z;
 let light=.67+.29*dot+.075*z+.19*(1-z)**3,spec=12*Math.max(0,dot+.18*z)**8;
 if([6,7,14].includes(id)){
 let u=x*2*z,v=y*2*z;
 const env=(v,k,w)=>Math.exp(-((v-k)**2)*w);
 light=.62+.16*v+.17*Math.cos(v*5+u*1.5)+.14*Math.sin(8*u+3*v)-.24*env(v,-.24,65);
 spec=120*env(u,-.58,45)+88*env(v,.53,77)+65*env(v,-.55,180)+90*(1-z)**4;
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
 const q=cl((y+4)/26);y+=(2*q-1)*s.gap;let a=s.flex*(1-q);
 let ny0=27+(y-27)*Math.cos(a)-(z+4)*Math.sin(a);
 z=-4+(y-27)*Math.sin(a)+(z+4)*Math.cos(a);y=ny0;
 }
 let sy=co*y-si*z,sz=si*y+co*z+offset[2],sx=r*x-t*sy+offset[0]-cx;sy=r*sy+t*x+offset[1]-cy;
 let sz1=b*sx+a*sz;
 A[j]=w*.5+sc*(a*sx-b*sz);A[j+1]=h*.5-sc*(c*sy-d*sz1);A[j+2]=d*sy+c*sz1;
 let vy=co*ny-si*nz,vz=si*ny+co*nz,vx=r*nx-t*vy;vy=r*vy+t*nx;
 A[j+3]=127.49*(1+a*vx-b*vz);A[j+4]=127.49*(1+c*vy-d*(b*vx+a*vz));
 A[j+5]=mode==='wear'||mode==='medial'?Math.max(((mode==='wear'?Math.abs(x):x)-19)**2/161+(z-3)**2/352-1,y-14,-y-6.8):mode==='neck'?.75*x+.64*y+.18*z+31.52:mode==='inter'?.84*x+.52*y+.15*z+54.3:mode==='avn'?y-6+amt*4:mode==='head'?Math.hypot(x,y,z)-25:mode==='gt'?Math.hypot(x+49,y+25,z+15)-20:mode==='socket'?Math.hypot(x,y,z)-35:mode==='cart'?y-4:0;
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
 let sh=(1-.044*ao)*(1-f);
 p[k]=(K&255)*sh+(L&255)*f;p[k+1]=((K>>8)&255)*sh+((L>>8)&255)*f;p[k+2]=(K>>16)*sh+(L>>16)*f;p[k+3]=255;
 }ctx.putImageData(im,0,0)
}
function scene(k,t,yaw,pitch,front){
 const u=k==='u',at=(n,d)=>smooth((t-n)/d),parts=[];
 const gap=((u?7:11)+(u?3:10)*at(1.83,.26)*(1-at(2.84,.3)))*at(.13,.57)*(1-at(3.58,.39)),flex=1.17*Math.sin(pi*at(4.06,.83))**2;
 const cam=at(4.0,.3)*(1-at(4.65,.34)),top=at(.77,.4)*(1-at(1.4,.26))+at(1.92,.25)*(1-at(2.38,.22))+at(2.92,.27)*(1-at(3.5,.28));
 const tilt=at(1.43,.28)*(1-at(1.92,.22))+at(2.37,.32)*(1-at(2.87,.23));
 const ob=at(.83,.42)*(1-at(3.45,.43));
 const S={parts,gap,flex,span:123+gap*1.6+cam*15,ratio:1.03,cy:5,cx:u?6*ob:0,ghost:0,
 yaw:yaw+(front?0:.09+.48*ob+.36*top+1.19*cam),pitch:pitch+(front?0:-.14+.52*top-.34*tilt+.14*cam-.19*at(.24,.45)*(1-at(.85,.3)))};
 const upper=(id,mat,dx=0,dy=0,dz=0,mode='')=>parts.push([id,mat,[dx,gap+dy,dz],false,0,0,mode]);
 const lower=(id,mat,dx=0,dy=0,dz=0,mode='')=>parts.push([id,mat,[dx,dy-gap+28*(1-Math.cos(flex))-3*Math.sin(flex),dz-3*(1-Math.cos(flex))-28*Math.sin(flex)],false,flex,0,mode]);
 const wear=u?'medial':'wear';
 if(t<1.42)upper('wholef',0,0,0,0,wear);else upper(k+'f',0);
 if(t<1)lower('wholeb',1,0,0,0,wear);else lower(k+'b',1);
 lower('fib',0);
 if(u){upper('fCart',9);lower('cart',9);lower('men',9);parts.push(['acl',5],['pcl',5])}
 const cut=at(1.55,.4),cut2=at(1.1,.31);
 if(t>=1.42&&cut<1)upper(k+'fc',4,cut*125,-cut*13,cut*25);
 if(t>=1&&cut2<1)lower(k+'bc',4,cut2*130,cut2*9,cut2*23);
 if(t>=2){const q=1-at(2,.44);lower(k+'tray',6,0,(u?15:31)*Math.min(1,q*1.75),147*smooth((q-.44)/.56))}
 if(t>=2.45){const q=1-at(2.45,.49);upper(k+'cap',6,0,-(u?13:21)*Math.min(1,q*1.8),155*smooth((q-.46)/.54))}
 if(t>=3){const q=1-at(3,.56);lower(k+'poly',8,0,5*Math.min(1,q*2),151*q)}
 return S
}
function explain(ctx,w,h,s,t,u){
 if(w/h<1.24)return;
 const scale=Math.min(h/s.span,w/(s.span*s.ratio)),g=s.gap,ratio=w/780;
 const pin=(right,label,x,y,z,col)=>{
 const c=Math.cos(s.yaw),b=Math.sin(s.yaw),dx=x-s.cx;
 const px=w*.5+scale*(c*dx-b*z),py=h*.5-scale*(Math.cos(s.pitch)*(y-s.cy)-Math.sin(s.pitch)*(b*dx+c*z));
 const out=right?w*.84:w*.16;
 if((right?out-px:px-out)<w*.046||py<h*.14||py>h*.86)return;
 const hy=Math.min(h*.78,Math.max(h*.25,py+(y>0?-1:1)*h*.092));
 ctx.save();ctx.lineWidth=1.5*ratio;ctx.strokeStyle=col;ctx.fillStyle=col;
 ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px+(right?1:-1)*Math.abs(py-hy),hy);ctx.lineTo(out,hy);ctx.stroke();
 ctx.beginPath();ctx.arc(px,py,4.6*ratio,0,2*pi);ctx.fill();ctx.lineWidth=2*ratio;ctx.strokeStyle='#fff';ctx.stroke();
 ctx.font='700 '+Math.max(14,ratio*17)+'px Freesentation, sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';
 ctx.fillStyle='#312e29';ctx.strokeStyle='#f8f5ef';ctx.lineWidth=5*ratio;ctx.strokeText(label,out,hy-6*ratio);ctx.fillText(label,out,hy-6*ratio);ctx.restore()
 };
 const red='#b63c29',green='#197b73',steel='#526f83';
 if(t<1){
 pin(true,'안쪽 손상',22,g+7,6,red);
 pin(false,u?'바깥쪽 보존':'바깥쪽 손상',-23,g+(u?6:8),3,u?green:red)
 }else if(t>1.92&&t<2){
 pin(true,'다듬은 뼈',21,g+13,7,'#ac6911')
 }else if(t>2.43&&t<2.53){
 pin(true,'금속 받침',22,-g-6,11,steel)
 }else if(t>2.91&&t<3.08){
 pin(true,'금속 부품',22,g+8,10,steel)
 }else if(t>3.56&&t<3.9){
 pin(true,'인공연골',24,-g,14,steel)
 }else if(t>=4.92){
 pin(true,u?'안쪽 부분치환':'안쪽 치환',22,12,17,steel);
 pin(false,u?'바깥쪽 보존':'바깥쪽 치환',-23,9,12,u?green:steel)
 }
}
const texts=[
 ['붉은 부분은 닳은 안쪽 관절면입니다. 청록색 십자인대와 바깥쪽 연골은 보존합니다.','안쪽의 손상된 관절면을 다듬고 바깥쪽 관절면과 십자인대를 보존합니다.','정강이뼈와 허벅지뼈 안쪽에 각각 금속 부품을 고정합니다.','두 금속 부품 사이에 흰색 폴리에틸렌을 넣습니다.','안쪽 인공관절과 바깥쪽의 원래 관절이 함께 움직입니다.'],
 ['붉게 표시된 안쪽과 바깥쪽 관절면이 모두 닳은 모습입니다.','허벅지뼈 끝과 정강이뼈 윗부분을 양쪽 모두 다듬습니다.','정강이뼈에 받침을 고정하고 허벅지뼈 끝을 금속 부품으로 감쌉니다.','금속 받침 위에 흰색 폴리에틸렌을 끼워 관절면을 만듭니다.','무릎을 굽혔다 펴면서 인공관절이 부드럽게 움직이는지 확인합니다.']
];
let active,ready=false;
const players=Array.from(document.querySelectorAll('[data-knee]'),(el,index)=>{
 const $=q=>el.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d'),range=$('input'),play=$('.play'),steps=[...el.querySelectorAll('[data-step]')];
 let t=0,yaw=0,pitch=0,front=false,playing=false,speed=1,last=0,frame=0,step=-1,drag;
 function paint(){
 if(!ready||el.hidden)return;
 let r=canvas.getBoundingClientRect(),scale=Math.min(devicePixelRatio*1.6,(playing||drag?910:1420)/Math.max(r.width,r.height));
 let w=Math.round(r.width*scale),h=Math.round(r.height*scale);if(!w||!h)return;
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const model=scene(el.dataset.knee,t,yaw,pitch,front);
 if(el.classList.contains("zoomed")){model.ratio=.84;model.span*=.95}
 draw(ctx,w,h,model);
 if(!drag&&!yaw&&!pitch&&r.width>520)explain(ctx,w,h,model,t,index===0);
 range.value=t;
 let n=Math.min(4,Math.floor(t));if(n!==step){step=n;steps.forEach((b,i)=>b.setAttribute('aria-current',i===n));$('.phases p').textContent=texts[index][n]}
 const legend=t<1?'닳은 관절면':t<1.42?'정강이뼈 절삭':t<2?'허벅지뼈 절삭':t<2.45?'정강이뼈 받침':t<3?'허벅지뼈 금속 부품':t<4?'폴리에틸렌 삽입':t<4.9?'굽힘과 폄':'수술 후';
 if($('.legend').textContent!==legend){$('.legend').textContent=legend;$('.legend').dataset.stage=n}
 play.textContent=playing?'일시정지':t>=5?'다시 재생':'재생'
 }
 function tick(now){if(!playing)return;t=Math.min(5,t+Math.min(130,now-last)*speed/4800);last=now;if(t>=5)playing=false;paint();if(playing)frame=requestAnimationFrame(tick)}
 function run(on){cancelAnimationFrame(frame);playing=on&&ready&&!el.hidden;if(playing){if(t>=5)t=0;last=performance.now();frame=requestAnimationFrame(tick)}paint()}
 play.onclick=()=>run(!playing);
 $('.reset').onclick=()=>{yaw=pitch=t=0;front=false;run(true)};
 $('.speed').onclick=e=>{speed=speed===1?.5:speed===.5?1.5:1;e.target.textContent=speed+'×'};
 $('.enlarge').onclick=()=>{const big=el.classList.toggle('zoomed');$('.enlarge').textContent=big?'축소':'확대';paint()};
 $('.before').onclick=()=>{t=0;front=false;yaw=pitch=0;run(false)};
 $('.result').onclick=()=>{t=5;front=false;yaw=pitch=0;run(false)};
 $('.front').onclick=()=>{yaw=pitch=0;front=true;paint()};
 range.oninput=()=>{t=+range.value;run(false)};
 steps.forEach((b,i)=>b.onclick=()=>{t=i+[.79,.96,.98,.8,.47][i];front=false;yaw=pitch=0;run(false)});
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]};
 canvas.onpointermove=e=>{if(!drag)return;yaw=drag[2]-(e.clientX-drag[0])*.012;pitch=Math.max(-1.3,Math.min(1.3,drag[3]+(e.clientY-drag[1])*.01));paint()};
 canvas.onlostpointercapture=()=>{drag=null;paint()};
 new ResizeObserver(()=>{if(!playing)paint()}).observe(canvas);
 return {el,run,paint,start(){t=yaw=pitch=0;front=false;run(!matchMedia('(prefers-reduced-motion: reduce)').matches)}}
});
window.kneeShow=()=>{let p=players.find(v=>!v.el.hidden);if(active!==p){active?.run(false);active?.el.classList.remove("zoomed");if(active)active.el.querySelector(".enlarge").textContent="확대";active=p;if(ready)active?.start()}};
window.kneeShow();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active?.el.classList.contains('zoomed'))active.el.querySelector('.enlarge').click()});
window.addEventListener('beforeprint',()=>{if(ready)players.forEach(p=>{let c=p.el.querySelector('canvas');c.width=920;c.height=700;draw(c.getContext('2d'),920,700,scene(p.el.dataset.knee,5,0,0,false))})});window.addEventListener('afterprint',()=>active?.paint());
document.addEventListener('visibilitychange',()=>{if(document.hidden)active?.run(false)});
document.querySelector('#menu').addEventListener('click',()=>active?.run(false));
fetch('../assets/knee.bin?v=anatomy3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(buf=>{
 read(buf);ready=true;players.forEach(p=>p.el.querySelector('.loading').remove());active?.start()
}).catch(()=>document.querySelectorAll('.loading').forEach(b=>b.textContent='모형을 불러오지 못했습니다. 새로고침해 주세요.'));
})();
