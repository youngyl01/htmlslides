(()=>{
const $=s=>document.querySelector(s), op=location.search.slice(1), data={
mbo:['ARTHROSCOPIC MBO   /   ATFL','관절경 발목 인대 봉합술',
['관절경','관절경으로 손상 부위를 봅니다','발목 앞쪽의 작은 구멍으로 카메라를 넣습니다. 관절 연골과 바깥 복사뼈에서 떨어진 전거비인대를 살펴봅니다.'],
['앵커','인대가 붙던 자리에 앵커를 심습니다','다른 구멍으로 기구를 넣어 바깥 복사뼈에 실이 달린 작은 고정 장치(앵커)를 심습니다.'],
['실 통과','인대에 봉합실을 통과시킵니다','관절경으로 보면서 봉합 기구로 남아 있는 전거비인대와 주변 관절막에 실을 겁니다.'],
['봉합','인대를 뼈에 밀착시킵니다','실을 당겨 늘어진 인대를 원래 붙어 있던 자리에 모아 묶습니다. 발목 바깥쪽을 지지하도록 인대를 팽팽하게 잡아 줍니다.']],

acl:['ACL   /   TIGHT LOOP + POST SCREW','전방십자인대 재건술',
['뼈 터널','이식건이 지나갈 길을 만듭니다','허벅지뼈와 정강이뼈에 터널을 만듭니다. 뼈 안을 볼 수 있도록 반투명하게 표시했습니다.'],
['버튼','허벅지뼈 바깥에 버튼을 겁니다','Tight Loop의 버튼을 터널 밖으로 통과시킨 뒤 돌려서 뼈 표면에 밀착시킵니다.'],
['이식건','이식건을 끌어 올립니다','고리의 길이를 줄이면서 이식건을 허벅지뼈 터널 안으로 당겨 넣습니다.'],
['나사 고정','정강이뼈에 실을 고정합니다','이식건 아래쪽 실을 팽팽하게 당겨 정강이뼈 앞쪽의 나사(post screw)에 감아 고정합니다.']],
mita:['MITA   /   TRANSVERSE + AKIN','무지외반증 교정술',
['절골','중족골 끝부분을 가로로 자릅니다','엄지발가락으로 이어지는 첫째 중족골의 목 부분을 가로로 자릅니다.'],
['이동','관절 쪽 뼈를 옆으로 옮깁니다','잘라낸 끝부분을 둘째 발가락 쪽으로 옮겨 튀어나온 부위를 줄입니다.'],
['고정','옮긴 뼈를 고정합니다','두 개의 나사가 절골 부위를 가로질러 교정한 뼈가 움직이지 않도록 잡아 줍니다.'],
['아킨 절골','엄지발가락을 곧게 맞춥니다','엄지발가락뼈 안쪽에서 쐐기 모양의 뼈를 덜어냅니다. 벌어진 틈을 닫고 나사로 고정합니다.']],
rc:['DOUBLE ROW   /   SUTURE BRIDGE','회전근개 봉합술',
['파열','힘줄이 뼈에서 떨어져 있습니다','어깨 힘줄이 찢어져 원래 붙어 있던 위팔뼈의 표면이 드러나 있습니다.'],
['내측 고정','안쪽에 봉합나사를 심습니다','힘줄이 붙을 자리의 안쪽에 봉합나사 두 개를 넣고 연결된 실을 힘줄에 통과시킵니다.'],
['힘줄 복원','힘줄을 제자리로 당깁니다','떨어진 힘줄을 당겨 원래 붙어 있던 뼈 표면을 덮습니다.'],
['외측 고정','실을 교차해 바깥쪽에 고정합니다','안쪽 두 곳에서 나온 실을 힘줄 위로 엇갈리게 걸고 바깥쪽 두 곳에 고정해 힘줄을 뼈에 넓게 밀착시킵니다.']]
}[op];
$('#sub').textContent=data[0];$('h1').textContent=data[1];
const T=THREE,V=(...v)=>new T.Vector3(...v),P=a=>V(...a),Y=V(0,1,0),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,1000),stage=$('#stage'),ren=new T.WebGLRenderer({alpha:true,antialias:true});
ren.setPixelRatio(Math.min(devicePixelRatio,2));stage.append(ren.domElement);
scene.add(new T.HemisphereLight(0xfff8ee,0xb1bed2,1.55));
for(let [x,y,z,k,c] of [[-4,6,5,2.1,0xfff2e2],[4,2,-3,3,0xffefd0],[4,-1,2,.5,0xb6dcff]]){let l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l)}
const root=new T.Group();scene.add(root);
const ivory=0xe8cda7,blue=0x0795c9,gold=0xe99014,pink=0xd3715f,steel=0x94afc2,white=0xffe5bd;
let t=0,spin=0,tilt=0,anim=[],height=130,ax=0,ay=0,focus=V(),playing=true;
const S=(a,b)=>T.MathUtils.smoothstep(t,a,b),mix=(a,b,q)=>a.clone().lerp(b,q);
function mesh(g,c,parent=root){let m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:c===steel?.33:.64,metalness:c===steel?.36:0,side:T.DoubleSide}));parent.add(m);return m}
function group(parent=root){let g=new T.Group;parent.add(g);return g}
function ball(c,p,r,parent){let m=mesh(new T.SphereGeometry(1,48,32),c,parent);m.position.copy(p);m.scale.set(...r);return m}
function rod(c,a,b,r,parent){let m=mesh(new T.CylinderGeometry(r,r,1,30),c,parent);place(m,a,b);return m}
function place(m,a,b){m.position.copy(mix(a,b,.5));m.scale.y=Math.max(.001,a.distanceTo(b));m.quaternion.setFromUnitVectors(Y,b.clone().sub(a).normalize())}
function cord(c,r,pts,parent=root){let m=mesh(new T.BufferGeometry(),c,parent);let f=()=>{let a=typeof pts==='function'?pts():pts;m.geometry.dispose();m.geometry=new T.TubeGeometry(new T.CatmullRomCurve3(a),48,r,9,false)};if(typeof pts==='function')anim.push(f);else f();return m}
function loft(rows,parent=root,c=ivory,warp=null){
 let A=[],I=[],n=56;
 let curves=[0,1].map(j=>new T.CatmullRomCurve3(rows.map(([y,x,w,h,z=0])=>j?V(w,h,0):V(x,y,z)),false,'catmullrom',.35));
 let N=rows.length*5;
 for(let j=0;j<=N;j++){let u=j/N,o=curves[0].getPoint(u),r=curves[1].getPoint(u);
 for(let i=0;i<n;i++){let a=i*2*Math.PI/n,p=o.clone().add(V(r.x*Math.cos(a),0,r.y*Math.sin(a)));if(warp)warp(p,a,u);A.push(...p.toArray());
 let b=j*n+i,d=j*n+(i+1)%n;if(j<N)I.push(b,b+n,d,d,b+n,d+n)}}
 for(let i=1;i<n-1;i++)I.push(0,i,i+1,N*n,N*n+i+1,N*n+i);
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(A,3));g.setIndex(I);g.computeVertexNormals();return mesh(g,c,parent)
}
function fade(m,a){if(m.material.transparent!==(a<.999))m.material.needsUpdate=true;m.material.transparent=a<.999;m.material.opacity=a;m.material.depthWrite=a>.998;m.material.side=a<.999?T.FrontSide:T.DoubleSide}
function screw(a,b,r,start,end,parent=root,post=false){
 let g=group(parent),L=a.distanceTo(b),dir=b.clone().sub(a).normalize();g.quaternion.setFromUnitVectors(Y,dir);
 rod(steel,V(),V(0,L,0),r*.75,g);
 let helix=[];for(let i=0;i<=240;i++){let q=i/240,u=q*Math.PI*2*Math.round(L/(r*1.12));helix.push(V(r*Math.cos(u),L*(.22+.76*q),r*Math.sin(u)))}
 mesh(new T.TubeGeometry(new T.CatmullRomCurve3(helix),300,r*.17,6),steel,g);
 rod(steel,V(0,-.6,0),V(0,1,0),r*1.42,g);rod(0x354652,V(0,-.65,0),V(0,-.6,0),r*.69,g);
 if(post)rod(steel,V(0,1,0),V(0,1.7,0),r*2,g);
 anim.push(()=>{let q=S(start,end);g.visible=q>0;g.position.copy(a).addScaledVector(dir,(q-1)*L);g.quaternion.setFromUnitVectors(Y,dir);g.rotateY(22*q)});return g
}
if(op==='acl'){
height=148;
let bones=[];
bones.push(loft([[22,0,7,9,3],[28,0,22,18,3],[38,0,29,22],[55,1,23,19],[83,3,16,16],[125,6,15,15]]));
for(let j of [-1,1]){
 bones.push(loft([[4,22*j,1,2,-7],[6,j*22,10,14,-6],[12,22*j,15,24,-3],[23,21*j,17,29,-3],[32,20*j,16,25,-1],[44,17*j,10,16],[51,15*j,3,6]],root,ivory,(p,a,u)=>{p.x-=j*5*Math.max(0,Math.sin(a))**3}));
 let men=[];for(let i=0;i<=22;i++){let a=-2.45+i*.22;men.push(V(j*(19+14*Math.cos(a)),1,19*Math.sin(a)))}
 let m=cord(0xa6bfbe,2.75,men);m.scale.y=.65;
}
bones.push(loft([[-125,-1,13,13],[-73,0,14,14],[-49,0,16,17,2],[-32,0,19,20,2],[-19,0,28,23],[-9,0,37,25],[-3,0,37,26],[-1,0,30,22]],root,ivory,(p,a,u)=>{p.y+=4*Math.exp(-p.x*p.x/90)*u**10;p.z+=4*Math.max(0,Math.sin(a))**12*Math.sin(Math.PI*u)}));
bones.push(loft([[-110,-32,5,6,-8],[-48,-35,5,5,-9],[-30,-38,6,6,-10],[-20,-38,9,9,-11],[-14,-37,6,6,-11],[-12,-36,1,2,-11]]));
let A=V(12,-38,19),B=V(1,1,9),C=V(-9,15,-6),D=V(-36,32,1),U=D.clone().sub(C).normalize(),E=D.clone().addScaledVector(U,10);
let btn=group(),plate=mesh(new T.BoxGeometry(13,2.1,4.7),steel,btn);
for(let j of [-1,1]){ball(steel,V(6.5*j,0,0),[2,1.05,2.35],btn);rod(0x24313c,V(3*j,-1.1,0),V(3*j,1.1,0),1.25,btn)}
let tip=()=>mix(B,C,S(8.2,12)).addScaledVector(U,19*S(12,16)),path=new T.CatmullRomCurve3([A,B,C,E]);
let tunnel=[rod(0x80512c,A,B,4.9),rod(0x80512c,C,D,4.9)];
let graft=group(),loop=group(),tie=group();
anim.push(()=>{
ay=-.34+.94*S(4,10)-1.15*S(13,20)+.39*S(21,24);ax=.12;
bones.forEach(m=>fade(m,1-.67*S(1,4)));
tunnel.forEach((m,i)=>{place(m,i?C:A,mix(i?C:A,i?D:B,S(.7+i*2,3+i*2)));fade(m,.36-.2*S(7,11));m.visible=t>1+i*2});
btn.visible=t>6;btn.position.copy(path.getPoint(S(6,9.7))).lerp(D,S(10.8,11.9));btn.quaternion.setFromUnitVectors(Y,U);btn.rotateZ(Math.PI/2*(1-S(9.7,10.8)));
loop.visible=t>8.2;graft.visible=t>8.2;tie.visible=t>20.2
});
for(let j of [-1,1]){
 cord(blue,.87,()=>[V(j*3,0,0).applyQuaternion(btn.quaternion).add(btn.position),tip().add(V(j*2,0,0))],loop);
 for(let i=0;i<5;i++)cord(i%2?white:gold,1.18,()=>{
 let a=i*1.257,off=V(j*1.65+1.16*Math.cos(a),0,1.27*Math.sin(a)),q=S(8.2,12),p=A.clone().addScaledVector(A.clone().sub(B).normalize(),22*(1-q));
 return [p,mix(A,B,.72),B,mix(B,C,.01+.95*q),tip().addScaledVector(U,.1)].map(v=>v.clone().add(off))
 },graft)
 let pts=[A,V(11,-43,19)];for(let i=0;i<=26;i++){let a=i*.28;pts.push(V(10+j*3.2*Math.sin(a),-51+3.2*Math.cos(a),17.3+i*.025))}
 cord(blue,.82,()=>pts.slice(0,2+Math.floor(27*S(20.2,22.8))),tie)
}
screw(V(10,-51,20),V(5,-51,-12),2.55,18,20.3,root,true)
}
if(op==='mita'){
height=165;focus.set(-6,-2,0);
for(let i=0;i<4;i++){
 let g=group();g.position.set(1+i*18,4-i*i*1.65,-4-i);g.rotation.z=-.025*i;
 loft([[-92,5,7,9],[-65,3,6,7],[-44,1,4,5],[-18,0,4.3,5],[-9,0,6,7],[-4,0,8,8],[1,0,7.5,8],[5,0,3,4]],g);
 for(let [y,l,w] of [[7,27-i,6.7],[36-i,12,5],[50-i,11,4.6]]){
 let m=loft([[0,0,w*.75,4],[2,0,w,5],[l*.5,0,w*.57,3.6],[l-3,0,w*.82,4],[l,0,w*.53,3]],g);m.position.y=y}
}
let shaft=loft([[-94,-14,14,14],[-70,-19,13,13],[-54,-24,10,11],[-31,-31,8.5,10],[-11,-37,10,11]]);
let distal=group(),toe=group(distal),far=group(toe);
distal.position.set(-37,0,0);toe.position.set(0,14,0);far.position.set(8,10,0);
let head=loft([[-10,0,10,11],[-6,0,12,13],[1,0,14,14],[7,0,12,13],[12,0,5,8]],distal);
let base=loft([[0,0,8,7],[2,0,11,9],[6,0,10,9],[10,0,8,7]],toe);
let wedge=loft([[10,0,7.99,7],[11,0,7.99,7]],toe,0xe59942,(p,a,u)=>p.y=10+u*(8-p.x)*.19);
let ph=loft([[0,-8,8,7],[7,-8,7,6],[15,-8,8,7],[19,-8,9,8],[22,-8,6,6]],far,ivory,(p,a,u)=>p.y+=-p.x*.19*(1-u));
loft([[24,-8,7,7],[27,-8,9,8],[34,-8,6,5],[41,-8,8,6],[45,-8,5,5],[46,-8,1,1]],far);
let cut=rod(gold,V(-48,-10.5,0),V(-26,-10.5,0),.75);cut.scale.z=15;
screw(V(-38,-38,-3),V(-17,4,-3),1.75,12,14.3);
screw(V(-43,-23,3),V(-24,7,3),1.65,14.3,16.6);
screw(V(-10,5,0),V(5,22,0),1.35,21.1,23,toe);
anim.push(()=>{
 ay=-.45+.75*S(0,6)-.69*S(7,13)+.61*S(15,23);ax=-.15+.3*S(10,18);
 cut.visible=t>1&&t<6;place(cut,V(-48,-10.5,0),V(-48+22*S(1,5),-10.5,0));distal.position.x=-37+13*S(6,11);distal.position.y=2*Math.sin(Math.PI*S(4,11));toe.rotation.z=-.48+.29*S(6,11);
 wedge.visible=t<20;wedge.position.set(-16*S(18,19.7),0,12*S(18,19.7));fade(wedge,1-S(19,20));wedge.material.color.set(ivory).lerp(new T.Color(gold),S(17,18));far.rotation.z=.188*S(19.7,21);
 [shaft,head].forEach(m=>fade(m,1-.59*S(11,12)+.38*S(17,18)-.39*S(22,24)));[base,ph].forEach(m=>fade(m,1-.58*S(20,21)))
})
}
if(op==='rc'){
 height=89;focus.set(1,3,0);
 let hum=loft([[-80,12,10,11],[-40,11,11,12],[-21,9,14,15],[-13,6,19,19],[-5,1,26,23],[4,0,28,24],[12,0,25,22],[18,-4,20,18],[22,-7,13,13],[24,-7,2,2]],root,ivory,(p,a,u)=>{p.x+=2*Math.exp(-((p.z-4)**2)/26)*Math.sin(u*Math.PI)});
 ball(0xc6d4cc,V(-8,2,0),[22,22.5,22]);
 let muscle=ball(0xa84135,V(-57,15,0),[32,10,22]);muscle.rotation.z=.25;
 function point(a,z,r=0){return V((28+r-z*z*.022)*Math.sin(a),(23+r-z*z*.016)*Math.cos(a),z)}
 function tendon(u,z){let q=S(12,17.5),e=.06+1.10*q+.03*Math.sin(z*1.4)*(1-q);let a=-.78+u*(e+.78);
 let p=point(a,z,2.2+(1-q)*8*u*u);p.x-=19*(1-u)**4;p.y+=4*(1-u)**2;return p}
 let g=new T.BufferGeometry(),buf=new T.BufferAttribute(new Float32Array(41*41*3),3),idx=[];
 for(let i=0;i<40;i++)for(let j=0;j<40;j++){let k=i*41+j;idx.push(k,k+1,k+41,k+1,k+42,k+41)}
 g.setIndex(idx);g.setAttribute('position',buf);let sheet=mesh(g,0xe5a684);sheet.frustumCulled=false;
 anim.push(()=>{
 ax=-.38-.77*S(0,6)+.2*S(8.2,12)-.29*S(15,21);ay=.38+.52*S(2,9)-.24*S(11,17)+.65*S(18,24);
 for(let i=0;i<=40;i++)for(let j=0;j<=40;j++){let p=tendon(i/40,(j-20)*.69);buf.setXYZ(i*41+j,p.x,p.y,p.z)}
 buf.needsUpdate=true;g.computeVertexNormals();fade(hum,1-.48*S(5,7)+.28*S(10,12)-.25*S(17,19)+.24*S(22,24))
 });
 for(let i=-20;i<=20;i++)cord(i%3?0xffcba8:0xdd9074,.38,()=>Array.from({length:20},(_,j)=>tendon(j/19,i*.69)));
 cord(0xf6b08c,1.2,()=>Array.from({length:30},(_,i)=>tendon(1,(i-14.5)*.94)));
 for(let j of [-1,1]){
 let z=j*8,inner=point(.52,z,.4),outer=point(1.57,z,.5),c=j===1?blue:gold;
 screw(inner,V(8,4,z),1.8,j===1?6:8,j===1?8:10);
 screw(outer,V(11,-6,z),1.85,20,22.6);
 let thread=group();anim.push(()=>thread.visible=t>10);
 for(let k of [-1,1]){
 cord(c,.53,()=>{
 let entry=tendon(.69,z+k*.85),a=mix(inner,entry,S(10,11.6)),pts=[inner,a.clone().add(V(0,1,0))],q=S(17.6,20);
 if(q<.001)return [...pts,a.clone().add(V(0,1+6*S(11,12),0))];
 for(let i=1;i<=25;i++){let f=i/25*q,theta=.559+1.01*f,h=(4.4+.55*j)*(1-S(19.9,22.5)*f**4)+6*(1-q)*i/25;
 pts.push(point(theta,(z+k*.85)*(1-f)+k*8*f,h))}
 return pts
 },thread)}
 }
}
let drawScope;
if(op==='mbo'){
 $('#hint').style.cssText+=';background:#192229cc;padding:.4em .8em;border-radius:2em';height=101;focus.set(3,-6,8);
 const cartilage=0xb2ced0;
 // Lateral ankle. X anterior, Y proximal, Z lateral.
 loft([[8,0,17,15,-5],[10,0,21,17,-5],[16,-1,20,16,-5],[26,-1,15,13,-5],[44,-2,12,11,-5],[90,-4,11,10,-5]],root,ivory,(p,a,u)=>{p.y-=13*Math.pow(Math.max(0,-Math.sin(a)),8)*Math.exp(-u*10)});
 ball(cartilage,V(0,8,-4),[18,1.2,14]);
 const fib=loft([[-13,-9,1,1,19],[-11,-8,5,5,19],[-6,-7,8,7,19],[1,-7,8.8,8,19],[10,-8,8,7,18],[24,-9,5.6,5,17],[48,-9,5,4.8,16],[82,-9,5.6,5,15]]);
 loft([[-20,0,12,11,-2],[-16,0,18,15,-2],[-9,1,20,16,-2],[-3,1,18,15,-2],[3,0,15,13,-2],[5,0,10,10,-2]]);
 ball(cartilage,V(0,2,-2),[16,3.6,13.2]);
 let neck=ball(ivory,V(17,-11,-3),[15,9,14]);neck.rotation.z=-.25;
 ball(cartilage,V(28,-14,-4),[5,7.6,12]);
 loft([[-44,-19,10,10,1],[-41,-16,15,12,1],[-36,-7,26,15,1],[-28,-5,27,15,1],[-23,-7,23,13,1],[-21,-12,16,12,1],[-17,-22,8,10,2],[-13,-25,4,6,2]]);
 ball(cartilage,V(-4,-20,1),[12,1.85,11]);
 ball(ivory,V(31,-28,3),[12,9,12]);ball(ivory,V(41,-15,-5),[7.8,9,16]);
 for(let i=0;i<4;i++)cord(0xceb198,1.06,[V(-9+i,-10,21),V(-12+i,-17,19),V(-18+i,-29,15)]);
 const A=V(.65,-4.7,22),B=V(-11,1.5,18),axis=A.clone().sub(B).normalize();
 const anchor=screw(A,B,1.37,7.4,10.4);
 const shaft=group();rod(steel,V(),V(0,75,0),1.19,shaft);rod(0x345763,V(0,5,0),V(0,7,0),1.27,shaft);
 const scope=group();rod(steel,V(),V(0,78,0),1.92,scope);rod(0x183944,V(0,-.2,0),V(0,.5,0),1.99,scope);rod(blue,V(0,5,0),V(0,6,0),2,scope);
 const lens=V(18,3.3,9),back=V(1,.08,-.59).normalize();
 scope.quaternion.setFromUnitVectors(Y,back);shaft.quaternion.setFromUnitVectors(Y,axis);
 const pass=group();rod(steel,V(),V(0,70,0),.85,pass);rod(0x1b505b,V(0,4,0),V(0,6,0),.9,pass);
 cord(steel,.38,[V(0,0,0),V(0,-1.9,.3),V(0,-3.8,-.4),V(0,-4,-2)],pass);
 const pull=()=>S(18,21.4);
 function band(u,w){
  let q=pull(),h=Math.sin(u*Math.PI),fray=(1-u)**6*(1-q);
  return V(9+(19-9)*u-8.35*q*(1-u)+fray*.82*Math.sin(w*2.8),
   -6.7-2.1*u+q*2*(1-u)+w*(.84+.22*u)-h*2.3*(1-q),
   20.6-10*u+1.5*q*(1-u)+h*(2+2*(1-q))+.22*w+fray*.55*Math.cos(w*3.2))
 }
 for(let j=-8;j<=8;j++){
  const w=j*.48;
  cord(j%3?0xe49171:0xf7bd91,.48,()=>Array.from({length:12},(_,i)=>band(i/11,w)));
  cord(0xbc6152,.5,()=>Array.from({length:12},(_,i)=>band(i/11,w).add(V(0,0,-.68))));
 }
 const stitch=group(),knot=group();
 const knotPos=V(1.95,-4.95,24.2);
 const portal=V(39,10,31);
 const guide=(j)=>mix(portal.clone().add(V(0,j*2,0)),band(.23,j*1.82).add(V(0,0,-1.5)),S(12,14.6));
 for(let j of [-1,1]){
  cord(blue,.33,()=>{
   let p=band(.23,j*1.82),k=pull(),q=S(14.6,15.4);
   let through=guide(j),top=mix(through,p.clone().add(V(0,0,1.15)),q);
   let tip=mix(top,portal.clone().add(V(0,j*1.2,0)),S(15.4,17.8));
   tip.lerp(knotPos.clone().add(V(0,j*.45,0)),k);
   const start=anchor.position.clone().add(V(0,j*.55,0));
   return [start,mix(start,through,.46).add(V(0,-.8*(1-k),-.6)),through,top.clone().add(V(0,0,.05)),mix(top,tip,.54).add(V(0,j*.32,.7*q)),tip.clone().add(V(0,0,.12))]
  },stitch);

 }
 for(let j=0;j<3;j++){let m=mesh(new T.TorusGeometry(.77,.37,10,26),blue,knot);m.rotation.set(1,j*.8,.45);m.position.y=j*.33}
 const rim=document.createElement('div'),view=document.createElement('canvas'),ctx=view.getContext('2d'),lensCam=new T.PerspectiveCamera(45,1,.25,90);
 rim.style.cssText='position:absolute;right:3%;bottom:3%;width:min(39%,31vh);aspect-ratio:1;border-radius:50%;overflow:hidden;border:2px solid #e6cca1;background:#381f1d;box-shadow:0 5px 20px #0005;pointer-events:none';
 view.width=view.height=540;rim.append(view);let shade=document.createElement('div');shade.style.cssText='position:absolute;inset:0;background:radial-gradient(circle,transparent 44%,#26141159 68%,#140905 73%);display:flex;justify-content:center;align-items:end;color:white;padding-bottom:10%;font-size:.86em;text-shadow:0 1px 4px #000';shade.textContent='관절경 시야';rim.append(shade);stage.append(rim);
 anim.push(()=>{
  ax=-.16+.22*S(5,12)-.2*S(17,23);ay=.19+.37*S(1,6)-.46*S(12,17)+.18*S(20,24);
  scope.position.copy(lens).addScaledVector(back,34*(1-S(0,3))+36*S(22,24));
  shaft.position.copy(anchor.position).addScaledVector(axis,1+44*(1-S(6,7.4))+44*S(10.4,11.9));shaft.visible=t>=6&&t<12;
  fade(fib,1-.54*S(6.2,8)+.54*S(10.6,12));
  pass.visible=t>=12&&t<17.9;let dir=V(.86,.49,.3).normalize();
  pass.quaternion.setFromUnitVectors(Y,dir);pass.position.copy(band(.23,0)).add(V(0,0,1)).addScaledVector(dir,2+45*(1-S(12,14.4))+50*S(15.4,17.9));
  stitch.visible=t>=7.4;knot.visible=t>=21;knot.position.copy(knotPos);knot.scale.setScalar(S(21,22));
  rim.style.opacity=S(1.7,3)*(1-S(22,23.4));
 });
 drawScope=()=>{
  if(t<=1.7||t>=23.4)return;
  const w=ren.domElement.width,h=ren.domElement.height,n=Math.min(w,h);
  scope.visible=false;lensCam.position.copy(scope.position);lensCam.lookAt(mix(V(0,4,1),V(4,-5,21),S(2,5)));
  ren.setViewport(0,0,n/ren.getPixelRatio(),n/ren.getPixelRatio());ren.render(scene,lensCam);
  ctx.clearRect(0,0,540,540);ctx.drawImage(ren.domElement,0,h-n,n,n,0,0,540,540);
  ren.setViewport(0,0,w/ren.getPixelRatio(),h/ren.getPixelRatio());scope.visible=true
 }
}

let canvas=ren.domElement,drag;
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,spin,tilt]};
canvas.onpointermove=e=>{if(drag){spin=drag[2]+(e.clientX-drag[0])*.009;tilt=Math.max(-1,Math.min(1,drag[3]+(e.clientY-drag[1])*.009));dirty=true}};
canvas.onlostpointercapture=()=>drag=null;
let dirty=true,last=performance.now(),prev=-1;
function resize(){let w=stage.clientWidth,h=stage.clientHeight;ren.setSize(w,h,false);let r=w/h,H=height*Math.max(1,(op==='rc'?1.2:.84)/r);Object.assign(cam,{left:-H*r/2,right:H*r/2,top:H/2,bottom:-H/2});cam.updateProjectionMatrix();dirty=true}
new ResizeObserver(resize).observe(stage);resize();
function seek(x,run){t=x;last=performance.now();playing=run;dirty=true}
data.slice(2).forEach(([name],i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>{spin=tilt=0;seek(i*6,true)};$('nav').append(b)});
$('#play').onclick=()=>seek(t>=24?0:t,!playing);$('#reset').onclick=()=>{spin=tilt=0;seek(0,true)};
$('input').oninput=e=>seek(+e.target.value/100,false);
addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();$('#play').click()}});
function frame(now){
 requestAnimationFrame(frame);if(!playing&&!dirty)return;
 if(playing)t=Math.min(24,t+Math.max(0,now-last)/1000);last=now;if(t===24)playing=false;
 let i=Math.min(3,Math.floor(t/6));if(i!==prev){prev=i;$('h2').textContent=data[i+2][1];$('p').textContent=data[i+2][2];[...$('nav').children].forEach((b,j)=>b.classList.toggle('on',i===j))}
 $('#play').textContent=playing?'Ⅱ 일시정지':t===24?'▶ 다시 보기':'▶ 재생';$('input').value=t*100;$('#tm').textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:24';
 anim.forEach(f=>f());cam.zoom=op==='mbo'?1+.74*S(4,8)-.64*S(21.5,24):op==='rc'?1+.36*S(12,21):op==='mita'?1+.26*S(17,20)-.26*S(22,24):1;cam.updateProjectionMatrix();cam.position.copy(V(0,0,270).applyEuler(new T.Euler(ax+tilt,ay+spin,0,'YXZ'))).add(focus);cam.lookAt(focus);drawScope?.();ren.render(scene,cam);dirty=false
}
requestAnimationFrame(frame)
})();
