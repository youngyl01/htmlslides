'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const home=byId('home'), viewer=byId('viewer'), stage=byId('stage'), search=byId('q');
  const heading=document.title;
  const normalize=s=>s.toLowerCase().normalize('NFC').replace(/[^a-z0-9가-힣]/g,'');
  const topics=[...home.querySelectorAll('[data-topic]')].map(link=>{
    const group=link.closest('section')?.querySelector('h2')?.textContent||'';
    const name=link.querySelector('h2,span').textContent;
    const key=link.dataset.topic;
    return {link, name, key, url:link.href, search:normalize([group,name,key,link.dataset.key].join(' '))};
  });
  let last, scrollYHome=0;
  const filter=()=>{
    const words=search.value.trim().split(/\s+/).map(normalize).filter(Boolean);
    let n=0;
    for(const t of topics){
      t.link.hidden=!words.every(w=>t.search.includes(w));
      if(!t.link.hidden)n++;
    }
    home.querySelectorAll('.large').forEach(section=>section.hidden=!section.querySelector('nav a:not([hidden])'));
    home.classList.toggle('filtering',!!words.length);
    byId('count').textContent=(words.length?'검색 결과 ':'전체 ')+n+'개';
    home.querySelector('.empty').hidden=n!==0;
    home.querySelector('.grid').hidden=n===0;
  };
  function reset(){ search.value='';filter(); search.focus(); }
  function route(){
    const key=new URL(location.href).searchParams.get('slide');
    const item=topics.find(t=>t.key===key);
    if(!item){
      stage.replaceChildren();
      document.title=heading;
      document.body.classList.remove('reading');
      viewer.hidden=true;home.hidden=false;
      if(last){
        window.scrollTo(0,scrollYHome);
        last.focus({preventScroll:true});
        last=null;
      }
      return;
    }
    if(!home.hidden)scrollYHome=window.scrollY;
    last=item.link;
    viewer.hidden=false;home.hidden=true;
    document.body.classList.add('reading');
    document.title=item.name+' | 바로서구병원';
    byId('current').textContent=item.name;
    byId('external').href=item.url;
    const frame=document.createElement('iframe');
    frame.title=item.name;frame.allowFullscreen=true;
    frame.setAttribute('allow','fullscreen; autoplay; clipboard-write');
    frame.referrerPolicy='no-referrer';
    frame.addEventListener('load',()=>{ if(frame.isConnected)frame.focus({preventScroll:true}); },{once:true});
    frame.src=item.url;
    stage.replaceChildren(frame);
  }
  function move(key,replace=false){
    const url=new URL(location.href);
    url.hash='';
    if(key)url.searchParams.set('slide',key);else url.searchParams.delete('slide');
    history[replace?'replaceState':'pushState']({hub:!!key},'',url);
    route();
  }
  function back(){
    if(history.state?.hub)history.back();
    else move(null,true);
  }
  for(const t of topics)t.link.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
    e.preventDefault();move(t.key);
  });
  byId('return').addEventListener('click',e=>{e.preventDefault();back();});
  window.addEventListener('popstate',route);
  byId('reset').addEventListener('click',reset);
  search.addEventListener('input',filter);
  search.addEventListener('keydown',e=>{
    if(e.isComposing)return;
    if(e.key==='Escape'){e.preventDefault();reset();}
    if(e.key==='Enter'){
      const matches=topics.filter(t=>!t.link.hidden);
      if(matches.length===1)matches[0].link.click();
      else matches[0]?.link.focus();
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.target===search)return;
    if(e.key==='/'&&!home.hidden){e.preventDefault();search.focus();}
    if(e.key==='Escape'&&!viewer.hidden&&!document.fullscreenElement)back();
  });
  const fullButtons=[...document.querySelectorAll('.expand')];
  function updateFull(){
    const full=!!document.fullscreenElement;
    for(const b of fullButtons){
      b.hidden=!document.fullscreenEnabled;
      b.title=full?'전체 화면 종료':'전체 화면';
      b.setAttribute('aria-label',b.title);
      b.querySelector('span').textContent=b.title;
      b.querySelector('use').setAttribute('href',full?'#shrink':'#wide');
    }
  }
  fullButtons.forEach(b=>b.addEventListener('click',async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      stage.querySelector('iframe')?.focus({preventScroll:true});
    }catch{updateFull();}
  }));
  document.addEventListener('fullscreenchange',updateFull);
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  updateFull();filter();route();
})();
