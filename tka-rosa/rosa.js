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
 $('home').onclick=()=>{go(0);window.scrollTo(0,0)};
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
 function showPhoto(btn){
   activePhoto=btn;
   group=btn.dataset.group?topics.filter(t=>t.dataset.group===btn.dataset.group):[btn];
   const shot=btn.querySelector('.shot').cloneNode(true);
   const img=shot.querySelector('img');
   // Size to the original scan or illustration independently of its thumbnail.
   shot.style.setProperty('--ratio',btn.dataset.ratio||img.naturalWidth/img.naturalHeight||1);
   $('enlarged').replaceChildren(shot);
   $('photoTitle').textContent=btn.dataset.photo||img.alt;
   photo.dataset.kind=btn.dataset.group||'photo';
   $('play').hidden=!['procedure','grade'].includes(photo.dataset.kind);
   $('stepText').textContent=btn.dataset.detail||'';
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
 document.querySelectorAll('.series').forEach(b=>b.onclick=()=>{
   stopPlay();
   showPhoto(b.closest('section').querySelector('[data-photo]'));
   $('play').click();
 });
 $('enlarged').onclick=()=>photo.close();
 for(const dlg of [photo,chartDlg,menu]){
   dlg.querySelector('.close').onclick=()=>dlg.close();
   dlg.addEventListener('click',e=>{
     if(e.target!==dlg)return;
     const r=dlg.getBoundingClientRect();
     if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();
   });
 }
 // Day ranges reflect the hospital's patient guide. Activity can continue beyond the stage shown.
 function showSchedule(){
   if(!window.Chart)return;
   const hospital=slides[current].id==='discharge';
   $('chartTitle').textContent=hospital?'수술 시간과 입원 기간':'수술 후 재활 일정';
   $('chartNote').textContent=hospital?'수술은 1시간~1시간 30분, 입원은 1~2주로 예상합니다. 마취와 회복실에서 보내는 시간은 별도입니다.':'막대는 각 운동에 집중하는 시기를 나타냅니다. 12주가 지나도 근력과 균형 운동을 이어가세요.';
   chartDlg.classList.toggle('hospital-chart',hospital);
   $('chart').setAttribute('aria-label',hospital?'수술 소요 시간 60~90분, 예상 입원 기간 7~14일':'당일~다음 날 움직임 시작, 2일~2주 무릎 운동과 보행, 2~6주 생활 동작, 6~12주 이후 근력과 지구력 운동');
   chartDlg.showModal();
   if(chart)chart.destroy();
   const small=innerWidth<580, font={family:'Freesentation, sans-serif',size:small?12:17,weight:700};
   const labels=hospital?[['수술 시간','60~90분'],['입원 기간','7~14일']]:[['움직임 시작','당일~다음 날'],['무릎 운동과 보행','2일~2주'],['생활 동작 연습','2~6주'],['근력과 지구력','6~12주 이후']];
   const tick={font,color:'#3f3c3c',maxRotation:0,autoSkip:false,padding:small?3:8};
   const axis=(position,max,step,unit)=>({type:'linear',position,min:0,max,grid:{color:'#e5dfd2',drawOnChartArea:!hospital},ticks:{...tick,stepSize:step,callback:v=>unit==='주'?(v===0?'당일':(v/7)+'주'):v+unit}});
   const common={borderRadius:5,borderSkipped:false,maxBarThickness:small?24:41,barPercentage:.72,grouped:false,minBarLength:4};
   const datasets=hospital?[
    {...common,xAxisID:'x',data:[{y:labels[0],x:[60,90]}],backgroundColor:'#efb20b'},
    {...common,xAxisID:'days',data:[{y:labels[1],x:[7,14]}],backgroundColor:'#54504b'}
   ]:[{...common,data:[[0,1],[2,14],[14,42],[42,84]],backgroundColor:['#ad7902','#f2b708','#645e53','#393735']}];
   chart=new Chart($('chart'),{
    type:'bar',data:{labels,datasets},
    options:{indexAxis:'y',responsive:true,maintainAspectRatio:false,animation:reduced.matches?false:{duration:600,easing:'easeOutQuart'},
     scales:{x:hospital?axis('top',120,30,'분'):axis('top',84,small?28:14,'주'),...(hospital?{days:axis('bottom',21,7,'일')}:{}),y:{type:'category',offset:true,border:{display:false},grid:{display:false},ticks:{...tick,autoSkip:false}}},
     plugins:{legend:{display:false},tooltip:{displayColors:false,titleFont:font,bodyFont:font,callbacks:{title:items=>labels[hospital?items[0].datasetIndex:items[0].dataIndex][0],label:c=>labels[hospital?c.datasetIndex:c.dataIndex][1]}}}}
   });
 }
 stageBtns.forEach(b=>b.onclick=showSchedule);
 chartDlg.addEventListener('close',()=>{chart?.destroy();chart=null});
 function graphReady(){stageBtns.forEach(b=>b.hidden=!window.Chart)}
 document.addEventListener('DOMContentLoaded',graphReady);
 document.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||menu.open)return;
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
   drag=e.isPrimary&&e.button===0&&!e.target.closest('nav,a')?{x:e.clientX,y:e.clientY,id:e.pointerId}:null;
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
   if(e.target.closest('button,nav,a')||getSelection().toString()||e.detail!==1)return;
   if(e.target.closest('.slide'))e.clientX<innerWidth*.20?prev():next();
 },true);
 go(hashIndex(),false);syncFull();graphReady();
})();
