"use strict";
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s)),main=$('main'),dlg=$('dialog');
const hashes={tha:37,bipolar:40,tfna:43,avn:5,oa:11,fai:15,gtps:18,synovitis:24,fracture:26,subchondral:33,surgery:35,care:45};
const num=n=>String(n).padStart(2,'0'),key=n=>Object.keys(hashes).find(k=>hashes[k]===n)||String(n);
let page=0,dispose=()=>{},tick=0,chart=null,modelReady=false,resizeJob;
const models=(async()=>{
 for(let n=0;n<3;n++){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
  try{
   const r=await fetch(n?'anatomy.bin?retry='+n:'anatomy.bin',{signal:controller.signal,cache:n?'reload':'default'});
   if(!r.ok)throw Error('Model unavailable');
   const b=await r.arrayBuffer();
   if(b.byteLength!==1399402)throw Error('Incomplete model');
   HipModel.read(b);modelReady=true;return true;
  }catch(e){if(n<2)await new Promise(resolve=>setTimeout(resolve,500+700*n))}
  finally{clearTimeout(timeout)}
 }
 return false;
})();
const links={36:'전치환술',37:'THA 3D',39:'반치환술',40:'Bipolar 3D',42:'TFNA 고정술',43:'TFNA 3D',45:'수술 후 관리'};
$('nav').innerHTML=chapters.map((c,i)=>'<button data-go="'+starts[i]+'">'+c+'</button>').join('');
const jump=(n,label,cls='gold')=>'<button class="'+cls+'" data-go="'+n+'">'+(label||links[n])+' <span aria-hidden="true">→</span></button>';
function go(n,push=true){
 n=Math.max(1,Math.min(pages.length,Number(n)||1));if(dlg.open)dlg.close();
 if(push&&page!==n)history.pushState(null,'','#'+key(n));
 dispose();clearTimeout(resizeJob);dispose=()=>{};chart?.destroy();chart=null;page=n;const turn=++tick;
 const [title,lead,view,l1,l2,foot,to]=pages[n-1], [v,p]=view.split(':'),group=starts.filter(x=>x<=n).length-1;
 document.title=title+' | 바로서구병원 고관절';$('#current').textContent=title;$('#menu span').textContent=num(n)+' / '+pages.length;$('.progress i').style.width=n/pages.length*100+'%';
 $('#prev').disabled=n===1;$('#next').disabled=n===pages.length;
 all('nav button').forEach((b,i)=>{b.classList.toggle('on',i===group);b.setAttribute('aria-current',i===group?'page':'false');if(i===group)b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.offsetLeft-b.parentNode.offsetWidth/2+b.offsetWidth/2});
 window.scrollTo(0,0);
 if(n===1){
 main.innerHTML='<article class="cover"><img class="hero" alt="골반과 고관절 해부 모형" src="cover.webp"><img class="wordmark" alt="바로서구병원" src="logo.png"><h1>고관절</h1><p>고관절 질환과 치료,<br>수술부터 회복까지</p><div>'+jump(2,'설명 시작')+jump(hashes.surgery,'수술 3D','jump')+'</div></article>';
 $('.cover').onpointermove=e=>main.style.setProperty('--dx',((e.clientX/innerWidth-.5)*1.3)+'%');return;
 }
 const block=s=>{const [b,d]=s.split('|');return '<div class="block"><h2>'+b+'</h2><p>'+d+'</p></div>'};
 let content='',after=()=>{},note=foot?'<div class="note">'+foot+(to?jump(to):'')+'</div>':'';
 const panel=(label,buttons=true)=>'<div class="stage"><canvas class="model" role="img" aria-label="'+label+'"></canvas>'+(buttons?'<span class="modeltag">3D · 드래그로 회전</span><div class="tools"><button data-action="out" aria-label="축소">−</button><button data-action="in" aria-label="확대">＋</button><button data-action="reset" aria-label="시점 초기화">원위치</button></div>':'')+'</div>';
 const photo=q=>'<button class="radiograph" aria-label="영상 확대"><img src="'+q+'.webp" alt="'+title+'"></button>';
 const tabs=(items)=>'<div class="tabs">'+items.map((s,i)=>'<button data-idx="'+i+'">'+s+'</button>').join('')+'</div>';
 const cards={pain:[['pain',0,5],['pain',1,18],['pain',2,22]],types:[['cam',.38],['pincer',.38],['mixed',.38]],fractures:[['neck',0,27],['inter',0,30]],choice:[['neck',0,29],['neck',1,hashes.bipolar],['inter',0,hashes.tfna]],compare:[['tha',5,hashes.tha],['bipolar',5,hashes.bipolar],['tfna',5,hashes.tfna]]};
 if(cards[v]){
 let list=cards[v],labels=[l1,l2,foot];if(v!=='fractures')note='';
 content='<div class="cards" style="--cols:'+list.length+'">'+list.map(([m,t,d],i)=>{
 let tag=d?'button':'section',details=block(labels[i]).replace('class="block"','class="desc"');
 return '<'+tag+' class="tile" '+(d?'data-go="'+d+'"':'')+'>'+(m==='pain'?'<div class="region" style="--x:'+50*i+'%"></div>':panel(labels[i].split('|')[0],false))+details+(d?'<span class="tip">'+(links[d]||'자세히 보기')+' →</span>':'')+'</'+tag+'>'
 }).join('')+'</div>';
 after=()=>all('canvas.model').forEach((canvas,i)=>{let [m,t]=list[i];model(canvas,m,t,{},false)});
 }else if(v==='bilateral'){
 const [w,h,x,y,rx,ry]={
  5:[1093,470,348,243,106,96],
  7:[933,420,235,238,121,114],
  8:[1019,472,241,275,148,124]
 }[p];
 const frame='<span class="pairFrame" style="--ratio:'+(w/h)+'"><img src="bilateral-'+p+'.webp" alt="'+title+' 양측 고관절 MRI"><span class="focusRing" aria-hidden="true" style="left:'+100*(x-rx)/w+'%;top:'+100*(y-ry)/h+'%;width:'+200*rx/w+'%;height:'+200*ry/h+'%"></span></span>';
 content='<div class="pair"><button class="pairView" aria-label="양측 MRI 확대">'+frame+'</button><div class="pairTools"><button class="on" aria-pressed="true" id="mark">병변 표시</button><button id="enlarge">양측 확대 ＋</button></div><div class="pairNotes">'+block(l1)+block(l2)+'</div></div>';
 after=()=>{
  const toggle=$('#mark'),view=$('.pairView');
  toggle.onclick=()=>{const enabled=toggle.classList.toggle('on');toggle.setAttribute('aria-pressed',String(enabled));view.classList.toggle('plain',!enabled)};
  $('#enlarge').onclick=view.onclick=()=>modal('<div class="pairView '+(view.classList.contains('plain')?'plain':'')+'">'+frame+'</div>','zoom pairZoom');
 };
 }else if(v==='wide'){
 content='<div class="wide">'+photo(p)+'<div class="text">'+l1.map(block).join('')+'</div></div>';
 note='<div class="note"><b>'+l2+'</b><span>'+foot+'</span></div>';
 }else if(v==='op'){
 content='<div class="body op"><div class="visual">'+panel(title)+'<div class="playrow"><button id="play" class="gold">재생</button><input id="time" aria-label="수술 진행" type="range" min="0" max="5" step=".005" value="0"><button id="speed" aria-label="재생 속도">1×</button><button id="start">처음</button></div></div><div class="steps">'+steps[p].map(([h],i)=>'<button data-step="'+i+'"><b>'+(i+1)+'</b>'+h+'</button>').join('')+'<p aria-live="polite"></p></div></div><div class="under"><span>수술 원리를 보여 주는 모형입니다. 기구의 색과 크기는 실제와 다를 수 있습니다.</span><div><button id="solid" class="on">뼈 내부 보기</button>'+jump(hashes.surgery,'수술 비교','')+'</div></div>';
 after=()=>operation(p);
 }else{
 let a='',txt=[l1,l2];
 if(v==='photo'){
 const imgs=p.split(',');a=photo(imgs[0])+(imgs.length>1?tabs(imgs.map((_,i)=>'MRI '+(i+1))):'');
 after=()=>selectTab(i=>$('.radiograph img').src=imgs[i]+'.webp');
 }else if(v==='rehab'||v==='end'){
 const r=+p||0;a='<div role="img" aria-label="'+(r?title:'보행기로 걷는 모습')+'" class="illustration '+(r?'avoid':'')+'" style="--x:'+100*(r%2)+'%;--ypos:'+100*Math.floor(r/2)+'%"></div>';
 }else if(v==='painSide')a='<div class="painSide" role="img" aria-label="고관절 바깥쪽 통증"></div>';
 else if(v==='chart'){a='<div class="chart"><canvas aria-label="제한을 안내받은 동작은 수술일부터 6주까지 주의"></canvas></div>';after=showChart}
 else{
 let sliders={move:['move','다리 펴기','굽히기',.42],collapse:['avn','정상','골두 함몰',.7],wear:['oa','정상 연골','관절염 진행',.53],impinge:['cam','다리 펴기','깊게 굽히기',.75],displace:['neck','비전위','전위',.57]};
 let sl=sliders[v],mt=v==='anatomy'?['대퇴골두','비구','대전자']:v==='gt'?['중둔근','소둔근','대전자와 점액낭']:null;
 if(v==='anatomy'){txt.push(foot);note=''}
 a=panel(title)+(mt?tabs(mt):sl?'<label class="slider"><span>'+sl[1]+'</span><input aria-label="'+title+'" type="range" min="0" max="1" step=".01" value="'+sl[3]+'"><span>'+sl[2]+'</span></label>':'');
 after=()=>{
 let draw=model($('canvas'),sl?sl[0]:v==='neckBlood'?'neck':v,sl?sl[3]:v==='neckBlood'?.43:Number(p)||0,{vessel:v==='neckBlood'});
 if(mt)selectTab(i=>{draw(i);if(v==='anatomy')all('.block h2').forEach((x,j)=>x.style.color=i===j?'#996000':'')});
 if(sl){let inp=$('.slider input');inp.oninput=()=>draw(+inp.value,true);inp.onchange=()=>draw(+inp.value)}
 };
 }
 content='<div class="body"><div class="visual">'+a+'</div><div class="text">'+txt.map(block).join('')+'</div></div>'
 }
 main.innerHTML='<article><header class="head"><div class="topic">'+chapters[group]+(v==='op'?' · '+({tha:'THA',bipolar:'Bipolar',tfna:'TFNA'})[p]:'')+'</div><h1>'+title+'</h1><p class="lead">'+lead+'</p></header>'+content+note+'</article>';
 after();
 if($('.radiograph'))$('.radiograph').onclick=()=>modal('<img alt="'+title+'" src="'+$('.radiograph img').getAttribute('src')+'">','zoom');
 function selectTab(fn){let bs=all('.tabs button');bs.forEach((b,i)=>b.onclick=()=>{bs.forEach(x=>x.classList.toggle('on',x===b));fn(i)});bs[0]?.click()}
 function model(canvas,kind,t,opt={},interactive=true){
 let last,raf,ready=false,drag;
 const ctx=canvas.getContext('2d'),box=canvas.parentElement;
 function paint(fast=false){
 if(!ready||turn!==tick)return;
 const r=box.getBoundingClientRect();if(!r.width||!r.height)return;
 const mult=Math.min((fast?570:1320)/r.width,(fast?440:1050)/r.height,fast?1.12:2.25);
 const w=Math.max(1,Math.round(r.width*mult)),h=Math.max(1,Math.round(r.height*mult));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 let scene=HipModel.scene(kind,t,opt);
 if(!interactive&&v==='compare'){scene.span=282;scene.cy=-76;scene.cx=-8;scene.yaw=-.06}
 HipModel.draw(ctx,w,h,scene);
 }
 function update(time,fast=false){if(time!==undefined)t=time;cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>paint(fast))}
 if(!modelReady)box.insertAdjacentHTML('beforeend','<span class="loading">3D 모형을 불러오고 있습니다</span>');
 models.then(ok=>{if(turn!==tick)return;box.querySelector('.loading')?.remove();if(!ok){box.innerHTML='<button onclick="location.reload()">모형 다시 불러오기</button>';return}ready=true;paint()});
 let ro=new ResizeObserver(()=>update());ro.observe(box);
 let prev=dispose;dispose=()=>{prev();ro.disconnect();cancelAnimationFrame(raf)};
 if(interactive){
 canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!drag)return;opt.yaw=(opt.yaw||0)-(e.clientX-drag[0])*.011;opt.pitch=Math.max(-1.3,Math.min(1.3,(opt.pitch||0)+(e.clientY-drag[1])*.009));drag=[e.clientX,e.clientY];update(t,true)};
 canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;update()};
 box.querySelectorAll('.tools button').forEach(b=>b.onclick=()=>{let k=b.dataset.action;if(k==='reset'){opt.yaw=opt.pitch=0;opt.zoom=1}else opt.zoom=Math.max(.65,Math.min(2.4,(opt.zoom||1)*(k==='in'?1.2:1/1.2)));update()})
 }
 return update;
 }
 function operation(id){
 let t=0,playing=false,frame,lastTime,speed=1,opt={},cur=-1;
 const draw=model($('canvas'),id,0,opt),bar=$('#time'),play=$('#play'),bs=all('.steps button');
 function show(time){
 t=Math.min(5,Math.max(0,time));bar.value=t;
 let step=Math.min(4,Math.floor(t));
 if(cur!==step){cur=step;bs.forEach((b,i)=>b.classList.toggle('on',i===step));$('.steps p').textContent=steps[id][step][1]}
 draw(t,playing);play.textContent=playing?'Ⅱ 일시정지':t>=5?'다시 재생':'▶ 재생';
 }
 function stop(){playing=false;cancelAnimationFrame(frame);show(t)}
 function run(now){
 if(turn!==tick||!playing)return;
 let dt=Math.min(240,now-lastTime);lastTime=now;
 if(!document.hidden&&modelReady&&!dlg.open)show(t+dt*speed/3550);
 if(t>=5)stop();else frame=requestAnimationFrame(run)
 }
 function start(){if(playing)return stop();if(t>=5)t=0;playing=true;lastTime=performance.now();frame=requestAnimationFrame(run)}
 play.onclick=start;$('#start').onclick=()=>{stop();show(0)};
 $('#speed').onclick=e=>{speed=speed===1?.5:speed===.5?1.5:1;e.currentTarget.textContent=speed+'×'};
 $('#solid').onclick=e=>{opt.solid=!opt.solid;e.currentTarget.classList.toggle('on',!opt.solid);draw(t)};
 bs.forEach((b,i)=>b.onclick=()=>{stop();show(i+.985)});
 bar.oninput=()=>{let value=+bar.value;stop();show(value)};
 const prev=dispose;dispose=()=>{playing=false;cancelAnimationFrame(frame);prev()};
 show(0);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)start()
 }
 function showChart(){
 if(!window.Chart){let s=document.createElement('script');s.src='chart.js';s.onload=()=>{if(turn===tick)showChart()};s.onerror=()=>{if(turn===tick)$('.chart').textContent='과신전과 엎드리기, 외회전, 능동적 외전 중 안내받은 동작을 6주간 피하세요.'};document.head.append(s);return}
 let f={family:'Freesentation',size:Math.max(12,main.clientWidth*.014),weight:600};
 chart=new Chart($('.chart canvas'),{type:'bar',data:{labels:['과신전과 엎드리기','바깥으로 돌리기','옆으로 들어 올리기'],datasets:[{data:[6,6,6],backgroundColor:'#ffc400',borderRadius:6,barPercentage:.56}]},options:{indexAxis:'y',maintainAspectRatio:false,plugins:{title:{display:true,text:'안내받은 동작의 제한 기간',color:'#24221c',font:{...f,size:f.size*1.25}},legend:{display:false},tooltip:{callbacks:{label:()=>'수술 후 6주까지'}}},scales:{x:{min:0,max:6,ticks:{stepSize:2,callback:x=>x?x+'주':'수술일',font:f}},y:{ticks:{color:'#292722',font:f},grid:{display:false}}}}});
 }
}
function modal(html,cls=''){dlg.className=cls;$('#detail').innerHTML=html;dlg.showModal();dlg.scrollTop=0}
$('#menu').onclick=()=>modal('<h2>고관절 진료 목차</h2>'+chapters.map((c,i)=>'<h3>'+c+'</h3><div class="links">'+pages.slice(starts[i]-1,(starts[i+1]||pages.length+1)-1).map(([s],j)=>'<button data-go="'+(starts[i]+j)+'">'+num(starts[i]+j)+'　'+s+'</button>').join('')+'</div>').join(''));
$('#info').onclick=()=>modal('<h2>참고 자료</h2><p>진료실에서 질환과 수술 원리를 설명하기 위한 자료입니다. 개인별 치료와 재활 방법은 담당 의료진에게 확인하세요.</p><h3>질환과 수술</h3>'+sources.map(([s,u])=>'<a href="'+u+'" target="_blank" rel="noopener noreferrer">'+s+' ↗</a>').join('')+'<h3>영상과 모형</h3><p>진료용 X-ray와 MRI는 제공된 Hip.pptx의 일부를 발췌했습니다. 관절염 영상은 Key Clinical Skills의 Monday Mover 자료입니다. 표지와 생활 안내 그림은 생성형 AI로 제작했습니다.</p><p>3D 모형은 Z-Anatomy와 BodyParts3D의 해부 구조를 가공한 교육용 예시입니다. 수술 기구와 수술 과정은 단순화했습니다.</p><a href="credits.txt" target="_blank" rel="noopener">모형과 소스 이용 조건 ↗</a>');
$('#close').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg||dlg.classList.contains('zoom'))dlg.close()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(+b.dataset.go)});
$('#prev').onclick=()=>go(page-1);$('#next').onclick=()=>go(page+1);
$('#fs').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else throw Error()}catch{modal('<h2>전체 화면 보기</h2><p>이 브라우저에서는 기기를 가로로 돌리거나 홈 화면에 추가해 보세요.</p>')}};
document.addEventListener('keydown',e=>{
 if(dlg.open||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input'))return;
 if(['ArrowRight','PageDown','ArrowLeft','PageUp','Home','End',' '].includes(e.key)){if(e.key===' '&&e.target.closest('button'))return;e.preventDefault()}
 if(e.key===' '&&$('#play'))$('#play').click();
 else if(['ArrowRight','PageDown',' '].includes(e.key))go(page+1);
 else if(['ArrowLeft','PageUp'].includes(e.key))go(page-1);
 else if(e.key==='Home')go(1);else if(e.key==='End')go(pages.length);
 else if(e.key.toLowerCase()==='f')$('#fs').click();else if(e.key.toLowerCase()==='m')$('#menu').click();
});
let touch;main.addEventListener('touchstart',e=>{touch=e.target.closest('canvas,input,button')?null:e.touches[0]},{passive:true});
main.addEventListener('touchend',e=>{if(!touch)return;let x=e.changedTouches[0].clientX-touch.clientX,y=e.changedTouches[0].clientY-touch.clientY;if(Math.abs(x)>65&&Math.abs(x)>Math.abs(y)*1.6)go(page+(x<0?1:-1));touch=null},{passive:true});
window.addEventListener('resize',()=>{
 clearTimeout(resizeJob);resizeJob=setTimeout(()=>{const b=$('nav .on');if(b)b.parentNode.scrollLeft=b.offsetLeft-b.parentNode.offsetLeft-b.parentNode.offsetWidth/2+b.offsetWidth/2},120);
});
function route(){let h=location.hash.slice(1);go(hashes[h]||parseInt(h)||1,false)}
window.addEventListener('hashchange',route);route();
