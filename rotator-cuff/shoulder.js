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
   $('play').hidden=photo.dataset.kind!=='procedure';
   $('stepText').textContent=btn.closest('.procedure li')?.querySelector('p').textContent||'';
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
   const small=innerWidth<580, font={family:'Freesentation, sans-serif',size:small?12:17,weight:700};
   const rows=['보조기 착용','수동 운동','능동 운동','근력 운동','가벼운 활동'];
   const dates=['직후','0~6주','6주경','3개월경'];
   const visits=[[0,0],[1,1],[2,2],[3,3],[3,4]];
   const tick={font,color:'#3f3c3c',maxRotation:0,autoSkip:false,padding:small?3:10};
   const grid={color:'#e6deca'};
   chart=new Chart($('chart'),{
     type:'scatter',
     data:{datasets:[{data:visits.map(([x,y])=>({x:dates[x],y:rows[y]})),pointBackgroundColor:visits.map(([,y])=>y<2?'#fff8df':'#ffc118'),pointBorderColor:'#886000',pointBorderWidth:2,pointRadius:small?5:8,pointHoverRadius:small?7:10}]},
     options:{maintainAspectRatio:false,animation:reduced.matches?false:{duration:450,easing:'easeOutCubic'},layout:{padding:small?0:8},
       scales:{x:{type:'category',labels:dates,offset:true,grid,ticks:tick,position:'top'},y:{type:'category',labels:rows,offset:true,border:{display:false},ticks:tick,grid}},
       plugins:{legend:{display:false},tooltip:{titleFont:font,bodyFont:font,displayColors:false,callbacks:{title:items=>'수술 '+(items[0].raw.x==='직후'?'직후':'후 '+items[0].raw.x),label:c=>['보조기로 어깨 보호','치료사의 도움으로 90도 이내','보조기를 풀고 스스로 팔 움직이기','근력 강화 운동 시작','가벼운 일상 활동과 운동 재개'][c.dataIndex]}}}}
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
   else if(/^[1-9]$/.test(e.key))go(+e.key-1);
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
