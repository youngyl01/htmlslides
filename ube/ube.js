'use strict';
(() => {
 const $ = id => document.getElementById(id);
 const slides = [...document.querySelectorAll('.slide')], deck=$('deck');
 const menu=$('picker'), count=$('where');
 const photo=$('lightbox'), chartDlg=$('progress'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const stageBtns=[...document.querySelectorAll('.chart-open')];
 const topics=[...document.querySelectorAll('[data-photo]')];
 let group=[], current=-1, activePhoto, chart, drag, stopClick=false, playback;
 const items=[];
 count.onclick=()=>{menu.showModal();items[current].focus({preventScroll:true});items[current].scrollIntoView({block:'nearest'})};
 const dots=slides.map((s,i)=>{
   const b=document.createElement('button');
   b.title=(i+1)+'장 · '+s.dataset.name;
   b.setAttribute('aria-label',b.title);
   b.addEventListener('click',()=>go(i));
   const item=b.cloneNode(true);item.textContent=String(i+1).padStart(2,'0')+'　'+s.dataset.name;
   item.addEventListener('click',()=>{menu.close();go(i)});
   $('contents').append(item);items.push(item);
   $('jump').append(b);return b;
 });
 function hashIndex(){
   const h=location.hash.slice(1);
   const idx=slides.findIndex((s,i)=>s.id===h||String(i+1)===h);
   return idx<0?0:idx;
 }
 function go(n,write=true){
   if(n<0||n>=slides.length||n===current)return;
   slides[current]?.querySelector('video')?.pause();
   slides[current]?.querySelector('.u3-screen.expanded .u3-full')?.click();
   if(photo.open)photo.close();
   if(chartDlg.open)chartDlg.close();
   if(menu.open)menu.close();
   current=n;count.textContent=String(n+1).padStart(2,'0')+' / '+slides.length;
   count.setAttribute('aria-label',count.textContent+' · 목차 열기');
   const slide=slides[n];
   slides.forEach((s,i)=>{
     s.hidden=i!==n;
     for(const b of [dots[i],items[i]]){
       if(i===n)b.setAttribute('aria-current','step');
       else b.removeAttribute('aria-current');
     }
   });
   document.body.dataset.slide=slide.id;
   $('prev').disabled=n===0;
   $('next').disabled=n===slides.length-1;
   document.querySelector('.page').textContent=String(n+1).padStart(2,'0');
   $('status').textContent=(n+1)+' / '+slides.length+'장. '+slide.dataset.name;
   if(write){
     try{history.replaceState(null,'',location.pathname+location.search+(n?'#'+slide.id:''))}catch{}
   }
   if(window.scrollY)window.scrollTo({top:0,behavior:'instant'});
 }
 const next=() => go(current+1),prev=() => go(current-1);
 $('prev').onclick=prev;$('next').onclick=next;
 addEventListener('hashchange',()=>go(hashIndex(),false));
 function syncFull(){
   const f=$('full'),active=!!document.fullscreenElement;
   f.hidden=window.self!==window.top||!document.fullscreenEnabled;
   f.title=(active?'전체 화면 종료':'전체 화면')+' (F)';
   f.setAttribute('aria-label',active?'전체 화면 종료':'전체 화면');
   f.querySelector('use').setAttribute('href',active?'#shrink':'#expand');
 }
 $('full').onclick=async()=>{
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{syncFull()}
 };
 document.addEventListener('fullscreenchange',syncFull);
 document.querySelectorAll('.to-cover').forEach(btn=>btn.addEventListener('click',()=>go(0)));
 const principle=document.querySelector('.principle'), ports=[...principle.querySelectorAll('.steps button')];
 const focusPort=i=>{
   principle.dataset.focus=i;
   ports.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)));
 };
 ports.forEach((b,i)=>{
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')focusPort(i)});
   b.onfocus=b.onclick=()=>focusPort(i);
 });
 // Each pair uses its own two viewports on the source figure. The columns in the two rows start at different x coordinates.
 const pairs=[
   [[56,24,376,384],[0,448,413,452],'신경 주위 공간이 넓은 모습','신경 다발 주변에 하얀 뇌척수액 공간이 보입니다.'],
   [[448,0,392,408],[413,448,438,452],'신경 주위 공간이 줄어든 모습','신경 주위의 흰 부분이 줄고 신경들이 가까워집니다.'],
   [[880,0,392,408],[851,448,434,452],'신경 다발이 더 눌린 모습','신경 다발이 지나는 통로가 더 좁아져 있습니다.'],
   [[1328,0,392,408],[1285,448,441,452],'신경 통로가 매우 좁은 모습','신경 주변에서 뇌척수액이 차지하는 흰 공간이 거의 보이지 않습니다.']
 ];
 const source=document.querySelector('#narrowing .grades img');
 const series=pairs.map(([diagram,scan,title,desc],i)=>{
   const entry=document.createElement('div');
   Object.assign(entry.dataset,{group:'pairs',short:String(i+1),photo:title,desc,ratio:'2.05'});
   const shell=document.createElement('div');shell.className='shot pair-zoom';
   for(const [idx,[x,y,w,h]] of [diagram,scan].entries()){
     const cell=document.createElement('div'), spot=document.createElement('div'),caption=document.createElement('span');
     const img=source.cloneNode();img.alt=idx?'가로 단면 MRI':'신경 통로 모식도';
     caption.textContent=idx?'MRI':'모식도';
     spot.className='crop';spot.style.aspectRatio=w+'/'+h;
     Object.assign(img.style,{width:(1726/w*100)+'%',height:(900/h*100)+'%',left:(-x/w*100)+'%',top:(-y/h*100)+'%'});
     spot.append(img);cell.append(spot,caption);shell.append(cell);
   }
   entry.append(shell);return entry;
 });
 document.querySelector('#narrowing .series').onclick=()=>{
   stopPlay();showPhoto(series[0]);$('play').click();
 };
 function showPhoto(btn){
   activePhoto=btn;
   group=btn.dataset.group==="pairs"?series:btn.dataset.group?topics.filter(t=>t.dataset.group===btn.dataset.group):[btn];
   const shot=btn.querySelector('.shot').cloneNode(true);
   if(shot.classList.contains('asset-8'))shot.dataset.focus=principle.dataset.focus;
   const img=shot.querySelector('img');
   // Size to the original scan or illustration independently of its thumbnail.
   shot.style.setProperty('--ratio',btn.dataset.ratio||img.naturalWidth/img.naturalHeight||1);
   $('enlarged').replaceChildren(shot);
   $('photoTitle').textContent=btn.dataset.photo||img.alt;
   photo.dataset.kind=btn.dataset.group||'photo';
   $('play').hidden=!['pairs','scope'].includes(photo.dataset.kind);
   $('stepText').textContent=btn.dataset.desc||'';
   $('stepText').hidden=!$('stepText').textContent;
   $('choices').replaceChildren();
   if(group.length>1)for(const other of group){
     const b=document.createElement('button');
     b.textContent=other.dataset.short||other.dataset.photo;
     b.setAttribute('aria-pressed',String(btn===other));
     b.onclick=()=>{stopPlay();showPhoto(other);$('choices').children[group.indexOf(other)].focus({preventScroll:true})};
     $('choices').append(b);
   }
   $('choices').hidden=group.length<2;
   if(!photo.open)photo.showModal();
 }
 function changePhoto(delta){
   stopPlay();
   const focused=$('choices').contains(document.activeElement);
   showPhoto(group[(group.indexOf(activePhoto)+delta+group.length)%group.length]);
   if(focused)$('choices').children[group.indexOf(activePhoto)].focus({preventScroll:true});
 }
 function stopPlay(){
   clearInterval(playback);playback=null;
   $('play').setAttribute('aria-pressed','false');
   $('play').textContent='순서대로 보기';
 }
 $('play').onclick=()=>{
   if(playback){stopPlay();return}
   if(group.indexOf(activePhoto)!==0)showPhoto(group[0]);
   $('play').setAttribute('aria-pressed','true');$('play').textContent='멈추기';
   playback=setInterval(()=>{
     const n=group.indexOf(activePhoto)+1;
     if(!photo.open||n>=group.length){stopPlay();return}
     showPhoto(group[n]);
     if(n===group.length-1)stopPlay();
   },2900);
 };
 photo.addEventListener('close',stopPlay);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&playback)stopPlay()});
 topics.forEach(b=>b.onclick=()=>showPhoto(b));
 $('enlarged').onclick=()=>photo.close();
 for(const dlg of [photo,chartDlg,menu]){
   dlg.querySelector('.close').onclick=()=>dlg.close();
   dlg.addEventListener('click',e=>{
     if(e.target!==dlg)return;
     const r=dlg.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
   });
 }
 // Dates are separate clinical milestones from the hospital protocol.
 function showSchedule(){
   if(!window.Chart)return;
   chartDlg.showModal();
   if(chart)chart.destroy();
   const small=innerWidth<580, font={family:'Freesentation, sans-serif',size:small?(innerWidth<350?10:12):17,weight:700};
   const rows=['걷기 시작','퇴원','실밥 제거','사무 업무','허리 근력 운동'];
   const dates=['수술 후','3일경','2주경','6주경','3개월경'];
   const visits=[[0,0],[1,1],[2,2],[3,3],[4,4]];
   const tick={font,color:'#3f3c3c',maxRotation:0,autoSkip:false,padding:small?1:10};
   const grid={color:'#e6deca'};
   chart=new Chart($('chart'),{
     type:'scatter',
     data:{datasets:[{data:visits.map(([x,y])=>({x:dates[x],y:rows[y]})),pointBackgroundColor:visits.map(([,y])=>y<2?'#fff8df':'#ffc118'),pointBorderColor:'#886000',pointBorderWidth:2,pointRadius:small?5:8,pointHoverRadius:small?7:10}]},
     options:{maintainAspectRatio:false,animation:reduced.matches?false:{duration:450,easing:'easeOutCubic'},layout:{padding:small?0:8},
       scales:{x:{type:'category',labels:dates,offset:true,grid,ticks:tick,position:'top'},y:{type:'category',labels:rows,offset:true,border:{display:false},ticks:tick,grid}},
       plugins:{legend:{display:false},tooltip:{titleFont:font,bodyFont:font,displayColors:false,callbacks:{title:items=>items[0].raw.x==='수술 후'?'수술 후':'수술 후 '+items[0].raw.x,label:c=>['통증이 조절되면 걷기 시작','통증과 상처를 확인한 뒤 퇴원','외래에서 상처 확인과 실밥 제거','가벼운 일상생활과 사무 업무 복귀','허리 근력 운동과 가벼운 운동 재개'][c.dataIndex]}}}}
   });
 }
 stageBtns.forEach(b=>b.onclick=showSchedule);
 chartDlg.addEventListener('close',()=>{chart?.destroy();chart=null});
 function graphReady(){stageBtns.forEach(b=>b.hidden=!window.Chart)}
 document.addEventListener('DOMContentLoaded',graphReady);
 document.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||menu.open||e.target.closest('input,video')||document.fullscreenElement?.matches('.u3-screen')||slides[current]?.querySelector('.u3-screen.expanded'))return;
   if(photo.open||chartDlg.open){
     if(photo.open&&group.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();changePhoto(e.key==='ArrowLeft'?-1:1)}
     return;
   }
   if((e.key===' '||e.key==='Enter')&&e.target.closest('button,a'))return;
   if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();e.shiftKey?prev():next()}
   else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(e.key)){e.preventDefault();prev()}
   else if(e.key==='Home'||e.key==='End'){e.preventDefault();go(e.key==='Home'?0:slides.length-1)}
   else if(/^[0-9]$/.test(e.key))go((+e.key||10)-1);
   else if(e.key.toLowerCase()==='f'&&!$('full').hidden)$('full').click();
   else if(e.key.toLowerCase()==='m')count.click();
 });
 deck.addEventListener('pointerdown',e=>{
   stopClick=false;
   drag=e.isPrimary&&e.button===0&&!e.target.closest('nav,a,.u3-player')?{x:e.clientX,y:e.clientY,id:e.pointerId}:null;
 });
 deck.addEventListener('pointercancel',()=>{drag=null});
 deck.addEventListener('pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   drag=null;
   if(Math.abs(dx)>Math.min(78,innerWidth*.115)&&Math.abs(dx)>Math.abs(dy)*1.5&&!getSelection().toString()){
     stopClick=true;dx<0?next():prev();
   }
 });
 deck.addEventListener('click',e=>{
   if(stopClick&&e.detail){e.stopPropagation();e.preventDefault();stopClick=false;return}
   if(e.target.closest('button,nav,a,.u3-player')||getSelection().toString()||e.detail!==1)return;
   if(e.target.closest('.slide'))e.clientX<innerWidth*.20?prev():next();
 },true);
 go(hashIndex(),false);syncFull();graphReady();
})();
