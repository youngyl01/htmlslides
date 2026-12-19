'use strict';
(() => {
 // Step timestamps and captions are shared with the Spine Center's two films.
 const U3={
 disc:{label:'요추 디스크 탈출증',evidence:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8760683/',steps:[
 [0,'신경을 누르는 곳','디스크 조각이 튀어나와 한쪽 신경근을 뒤쪽으로 밀어 누르는 모습이에요.'],
 [2.6,'뼈 가장자리 다듬기','등 한쪽에서 접근해, 필요한 만큼만 뼈 가장자리를 다듬어 작업할 공간을 만들어요.'],
 [5.28,'황색인대 일부 제거','한쪽에서 신경을 확인할 수 있도록 황색인대 일부를 떼어내요.'],
 [8.05,'탈출 조각 꺼내기','집게로 신경을 누르던 조각을 꺼내요. 디스크의 나머지는 남겨요.'],
 [11.2,'감압 후','조각이 빠진 자리에 신경근이 지날 공간이 생겨요.']
 ]},
 ulbd:{label:'요추 척추관 협착증',evidence:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9994538/',steps:[
 [0,'좁아진 신경 통로','두꺼워진 황색인대가 뒤에서 경막낭을 눌러 신경 통로가 앞뒤로 좁아져요.'],
 [2.6,'뼈를 갈아 창 만들기','등 한쪽에서 뼈 가장자리를 조금 갈아 작업할 창을 만들어요.'],
 [4.95,'반대편 뼈 아래까지','같은 쪽에서 들어간 기구가 가운데 뼈 아래를 지나 반대편까지 닿아요.'],
 [6.75,'황색인대 떼어내기','신경을 누르던 황색인대를 양쪽에서 떼어내요.'],
 [10.3,'양쪽 통로 확인','황색인대를 제거하면 경막낭 뒤와 양쪽 신경근 주위에 공간이 생겨요.']
 ]}
};

 const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
 const pauseIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke-width="4"/></svg>';
 const pad = n => String(n).padStart(2,'0');
 for(const p of document.querySelectorAll('.u3-player')){
   const kind=p.dataset.kind, d=U3[kind], length=kind==='disc'?15:14;
   const root='media/'+kind, poster=n=>root+'-'+n+'.webp';
   const dots=[['#64898e','경막낭 단면'],['#ecc886','신경근·마미 신경'],['#329aaa','디스크'],['#d5a12d','황색인대']];
   if(kind==='disc')dots.push(['#e36f50','탈출 조각']);
   p.innerHTML=`
    <div class="u3-media enter two">
     <div class="u3-screen">
      <div class="u3-image">
       <video playsinline muted preload="metadata" poster="${poster(0)}" aria-label="${d.label} 수술 원리 영상" src="${root}.mp4"></video>
       <img class="u3-still" alt="" hidden>
       <button class="u3-overlay" aria-label="3D 영상 재생" type="button"><span>${icon('playicon')}</span></button>
      </div>
      <div class="u3-pair" hidden>
       <figure><img src="${poster(0)}" alt="${d.label} 수술 전"><figcaption>수술 전</figcaption></figure>
       <figure><img src="${poster(4)}" alt="${d.label} 감압 후"><figcaption>감압 후</figcaption></figure>
      </div>
      <div class="u3-track">
       <button class="u3-play" type="button">${icon('playicon')}<span>3D 재생</span></button>
       <button type="button" class="u3-reset" title="처음으로" aria-label="영상 처음으로"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4 10a8.5 8.5 0 1 1 1 7"/></svg></button>
       <input type="range" min="0" max="${length}" step="0.05" value="0" aria-label="영상 위치">
       <span class="u3-clock">0 / ${length}초</span>
       <button type="button" class="u3-full" title="영상 크게 보기" aria-label="영상 크게 보기">${icon('expand')}</button>
      </div>
     </div>
     <div class="u3-key">${dots.map(([color,label])=>'<span style="--color:'+color+'">'+label+'</span>').join('')}</div>
    </div>
    <div class="u3-guide enter three">
     <div class="u3-toolbar">
      <span class="u3-count"></span>
      <button type="button" class="u3-compare" aria-pressed="false">전후 비교</button>
     </div>
     <div class="u3-caption" aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>
     <div class="u3-steps" role="group" aria-label="수술 설명 단계">
      ${d.steps.map((step,i)=>'<button type="button" data-ube-step="'+i+'"><span>'+pad(i+1)+'</span>'+step[1]+'</button>').join('')}
     </div>
    </div>`;
   const $=s=>p.querySelector(s), v=$('video'), screen=$('.u3-screen'), range=$('input');
   const overlay=$('.u3-overlay'), play=$('.u3-play'), still=$('.u3-still'), cmp=$('.u3-compare');
   const expand=$('.u3-full'), buttons=[...p.querySelectorAll('[data-ube-step]')];
   let step=0,pair=false,pending=null,manual=false;
   function caption(n){
     step=n;
     const entry=d.steps[pair?4:n];
     $('.u3-count').textContent=pair?'수술 전 / 감압 후':pad(n+1)+' / 05';
     $('.u3-caption h3').textContent=entry[1];
     $('.u3-caption p').textContent=entry[2];
     buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(!pair&&i===n)));
   }
   function clock(time){
     range.value=time;range.style.setProperty('--elapsed',(100*time/length)+'%');
     $('.u3-clock').textContent=Math.floor(time)+' / '+length+'초';
     range.setAttribute('aria-valuetext',Math.floor(time)+'초');
   }
   function sync(){
     if(manual||pending!==null)return;
     const t=v.ended?length:v.currentTime;
     clock(t);
     const n=d.steps.reduce((last,[at],i)=>t>=at-.02?i:last,0);
     if(n!==step)caption(n);
   }
   function controls(){
     const active=!v.paused&&!v.ended;
     const label=active?'일시정지':v.ended&&!manual?'다시 재생':'3D 재생';
     play.innerHTML=(active?pauseIcon:icon('playicon'))+'<span>'+label+'</span>';
     overlay.setAttribute('aria-label',active?'3D 영상 일시정지':'3D 영상 재생');
     overlay.classList.toggle('playing',active);
     overlay.querySelector('span').innerHTML=active?pauseIcon:icon('playicon');
   }
   function compare(on){
     pair=on;
     if(on)v.pause();
     $('.u3-image').hidden=pair;$('.u3-pair').hidden=!pair;
     cmp.setAttribute('aria-pressed',String(pair));
     cmp.textContent=pair?'3D 영상 보기':'전후 비교';
     range.disabled=pair;
     $('.u3-clock').hidden=pair;
     caption(step);
   }
   function seek(t){
     if(v.readyState>=1){v.currentTime=t;pending=null}
     else {pending=t;if(v.preload!=='auto'){v.preload='auto';v.load()}}
     clock(t);
   }
   function jump(n){
     v.pause();if(pair)compare(false);manual=true;
     caption(n);still.src=poster(n);still.alt=d.steps[n][1];still.hidden=false;
     seek(d.steps[n][0]);controls();
   }
   async function toggle(){
     if(pair)compare(false);
     if(!v.paused&&!v.ended){v.pause();return}
     if(v.ended&&!manual)seek(0);
     manual=false;
     try{
       if(v.error)v.load();
       await v.play();
     }catch(e){
       if(e.name==='AbortError')return;
       controls();play.querySelector('span').textContent='재시도';
     }
   }
   v.addEventListener('loadedmetadata',()=>{if(pending!==null)seek(pending)});
   v.addEventListener('playing',()=>{if(p.closest('.slide').hidden||pair){v.pause();return}still.hidden=true;manual=false;controls()});
   v.addEventListener('pause',controls);
   v.addEventListener('timeupdate',sync);
   v.addEventListener('ended',()=>{sync();controls()});
   play.onclick=overlay.onclick=toggle;
   cmp.onclick=()=>compare(!pair);
   buttons.forEach((b,i)=>b.onclick=()=>jump(i));
   $('.u3-reset').onclick=()=>jump(0);
   range.oninput=()=>{const t=Number(range.value);v.pause();manual=false;still.hidden=true;seek(t);sync()};
   const enlarged=()=>document.fullscreenElement===screen||screen.classList.contains('expanded');
   function sizeIcon(){
     const on=enlarged();
     expand.innerHTML=icon(on?'shrink':'expand');
     expand.title=on?'영상 축소':'영상 크게 보기';expand.setAttribute('aria-label',expand.title);
   }
   expand.onclick=async()=>{
     if(document.fullscreenElement===screen){await document.exitFullscreen();return}
     if(!enlarged()&&screen.requestFullscreen&&document.fullscreenEnabled){
       try{await screen.requestFullscreen();return}catch{}
     }
     screen.classList.toggle('expanded');sizeIcon();
   };
   document.addEventListener('fullscreenchange',sizeIcon);
   document.addEventListener('keydown',e=>{
     if(!enlarged())return;
     if(e.key==='Escape'&&screen.classList.contains('expanded')){screen.classList.remove('expanded');sizeIcon()}
     if(!e.target.matches('input,button')&&e.key===' '){e.preventDefault();toggle()}
   });
   document.addEventListener('visibilitychange',()=>{if(document.hidden)v.pause()});
   window.addEventListener('pagehide',()=>v.pause());
   caption(0);clock(0);
 }
})();

