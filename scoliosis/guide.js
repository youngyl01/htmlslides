'use strict';
// Growth Clinic • Scoliosis | Educational examples, no persistent patient data.
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const groupNames=['측만증 이해','검사와 성장','운동치료','보조기 치료','수술과 관리'];
const starts=[2,7,13,20,26], chapter=n=>Math.max(0,starts.filter(v=>v<=n).length-1);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const fmt=n=>String(n).padStart(2,'0');
let current=0,chart=null,timers=[],session=0;
const src={
 pelvic:['골반 영상 Cheung & Luk (CC BY-NC 4.0)','https://doi.org/10.4184/asj.2017.11.5.804'],
 hand:['손 영상 Wagner 외 (CC BY 4.0, 발췌)','https://doi.org/10.1007/s00264-024-06184-7'],
 aa:['미국정형외과학회, 청소년 특발성 측만증','https://www.orthoinfo.org/bodypart/back/idiopathic-scoliosis-in-children-and-adolescents'],
 srs:['척추측만증연구학회, 진단과 치료','https://www.srs.org/Patients/Diagnosis-And-Treatment'],
 so:['SOSORT 성장기 치료 지침','https://doi.org/10.1186/s13013-017-0145-8'],
 sb:['척추측만증연구학회, 보조기','https://www.srs.org/Patients/Diagnosis-And-Treatment/Bracing'],
 obs:['척추측만증연구학회, 경과 관찰','https://www.srs.org/Patients/Diagnosis-And-Treatment/Observation'],
 life:['척추측만증연구학회, 일상생활','https://www.srs.org/Patients/Diagnosis-And-Treatment/Living-with-Scoliosis'],
 su:['척추측만증연구학회, 수술','https://www.srs.org/Patients/Diagnosis-And-Treatment/Surgery'],
 ch:['존스홉킨스병원, 슈로스 운동','https://www.hopkinsmedicine.org/health/conditions-and-diseases/scoliosis/schroth-method-for-scoliosis'],
 sea:['SEAS 운동 예시, 그림 9–14','https://pmc.ncbi.nlm.nih.gov/articles/PMC4344739/'],
 co:['코크란 운동치료 문헌고찰, 2024','https://doi.org/10.1002/14651858.CD007837.pub3'],
 br:['BrAIST 연구, NEJM 2013','https://doi.org/10.1056/NEJMoa1307337'],
 cr:['클리블랜드 클리닉, 보조기 종류','https://my.clevelandclinic.org/health/treatments/scoliosis-bracing'],
 fit:['시애틀 어린이병원, 보조기 점검','https://www.seattlechildrens.org/pe/orthotics-prosthetics/scoliosis-tlso-brace/'],
 care:['영국 왕립정형외과병원, 피부 관리','https://roh.nhs.uk/services-information/spines/spinal-brace'],
 mat:['OrthoPaedia, 골성숙도','https://www.orthopaedia.com/adolescent-idiopathic-scoliosis/'],
 age:['리서와 샌더스 단계 비교 연구','https://pubmed.ncbi.nlm.nih.gov/31923164/'],
 flag:['호주 NSW 보건부, 소아 척추 진료 기준','https://www.health.nsw.gov.au/outpatients/referrals/Pages/scoliosis-kyphosis-paediatric.aspx'],
 cob:['X선 원본 H.R. Weiss, S. Seibel, A. Kleban','https://commons.wikimedia.org/wiki/File:X-ray_of_scoliosis.png'],
 cc:['CC BY 4.0, 측정선 추가','https://creativecommons.org/licenses/by/4.0/'],
 pre:['유타대병원 수술 전 영상','https://commons.wikimedia.org/wiki/File:Amanda-Scoliosis.JPG'],
 post:['수술 후 영상, 공개 자료','https://commons.wikimedia.org/wiki/File:Amanda-Scoliosis_(Post-operative).png']
};
const cite=keys=>keys.split(' ').map(k=>'<a href="'+src[k][1]+'" target="_blank" rel="noopener noreferrer">'+src[k][0]+'</a>').join('');
const button=(a,b,cls='quiet')=>'<button type="button" class="'+cls+'" '+a+'>'+b+'</button>';
const jump=(n,s)=>button('data-go="'+n+'"',s,'jump');
const row=(a,b)=>'<div class="line"><h3>'+a+'</h3><p>'+b+'</p></div>';
const list=(...pairs)=>'<div class="rows">'+pairs.map(m=>row(...m)).join('')+'</div>';
const note=s=>'<p class="note">'+s+'</p>';
const big=(n,s)=>'<div class="big"><b>'+n+'</b><span>'+s+'</span></div>';
const split=(left,right,cls='')=>'<div class="split '+cls+'"><div class="visual">'+left+'</div><div class="details">'+right+'</div></div>';
const switches=(id,items,v=0)=>'<div class="switch" id="'+id+'">'+items.map((s,i)=>button('data-option="'+i+'" aria-pressed="'+(i===v)+'"',s,'choice')).join('')+'</div>';
const photo=(n,alt)=>'<div class="sprite pos'+n+'" role="img" aria-label="'+alt+'"><img draggable="false" alt="" src="'+(n>5?'orthosis.png':'practice.png')+'"></div>';
const range=(id,min,max,value,lab)=>'<input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+value+'" aria-label="'+lab+'">';
const select=(id,lab,items)=>'<label>'+lab+'<select id="'+id+'">'+items.map(s=>'<option>'+s+'</option>').join('')+'</select></label>';
const svg=(box,desc,inner,cls='')=>'<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+desc+'" viewBox="'+box+'" class="'+cls+'">'+inner+'</svg>';
const path=(d,c,w,extra='')=>'<path fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" d="'+d+'" '+extra+'/>';
const label=(x,y,t,size=18,c='#353330')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+c+'" font-size="'+size+'" font-weight="700">'+t+'</text>';
const gold='#e7aa00',teal='#27746f',grey='#91897d';
const replay=(s='다시 보기')=>button('id="replay"',s);
const actions=(...b)=>'<div class="actions">'+b.join('')+'</div>';
const films=(file,alt)=>button('data-zoom="'+file+'" aria-label="'+alt+' 확대"','<img src="'+file+'" alt="'+alt+'"><span>'+alt+' ＋</span>','film');
const sources=(s)=>'<div class="citations">'+cite(s)+'</div>';
function cover(){
 return '<div class="clinic-cover"><img fetchpriority="high" src="cover.png" alt="노란 티셔츠와 아이보리 반바지를 입고 정면으로 선 여자아이"><div class="clinic-cover-copy"><div class="clinic-logo"><img src="../hub/assets/baro-large.png" alt="바로서구병원"></div><h1>척추측만증</h1><p class="deck-intro">우리 아이의 척추,<br>성장기 검사부터 치료까지</p><p class="cover-topics">만곡의 진행 · 운동치료 · 보조기 착용법</p>'+jump(2,'설명 시작 →')+'</div></div>';
}


// Posterior schematic, T1–L5. Tangents determine the endplate inclinations.
// The control sets an example magnitude, not a measured patient angle.
function spine(kind=2,angle=32,title='',id='sp',pressure=false){
 const d=angle*Math.PI/180;
 const span=[192,145,150,274][kind],ym=[142,240,125,178][kind];
 const x=y=>{const t=(y-ym)*Math.PI/span;
 const a=span/Math.PI*Math.tan(d/2);
 if(kind===2)return 152+a*Math.cos(t);
 if(kind===3)return 144+a*Math.cos(t);
 return 149+(kind===1?-1:1)*a*(Math.cos(Math.min(Math.PI,Math.abs(t)))+.38)};
 let ribs='',bone='',pts='';
 for(let i=0;i<17;i++){
   const y=31+i*17.2,xx=x(y),w=11+i*.48;
   const turn=Math.atan((x(y-1)-x(y+1))/2)*180/Math.PI;
   pts+= (i===0?'M':'L')+xx.toFixed(2)+' '+y+' ';
   if(i<12)for(let s of [-1,1]){
    const len=46+41*Math.sin(i/11*Math.PI*.92)-(i>9?(i-9)*9:0);
    const end=148+s*len;
    const ry=y+16+4*Math.sin(i*.35);
    const line='M'+(xx+s*5)+' '+y+' C'+(xx+s*20)+' '+(y-12)+' '+(end-s*4)+' '+(y-13)+' '+end+' '+ry+' q'+(s*2)+' 10 '+(-s*7)+' 17';
    ribs+=path(line,'#c9c0b1',6)+path(line,'#f9f6ed',3.8);
   }
   const f=i>11?'#b9d7d3':'#ffda70';
   bone+='<g transform="translate('+xx+','+y+') rotate('+turn+')"><path d="M-6 -3L-'+(w+7)+' -5Q-'+(w+10)+' 1 -'+(w+2)+' 3L-6 5H6L'+(w+3)+' 3Q'+(w+10)+' -2 '+(w+7)+' -5L6 -3Z" stroke="#8a7861" fill="#f4e9d0"/><rect x="-'+w+'" y="-7.4" width="'+w*2+'" height="14.8" rx="4.2" fill="'+(angle?f:'#ece5d7')+'" stroke="#8b7d66" stroke-width="1.2"/><path d="M-5 -4 Q0 -8 5 -4 L2 6 Q0 10 -2 6Z" fill="#fff9eb" stroke="#9c8b72" stroke-width=".8"/></g>';
 }
 let pel=[-1,1].map(s=>'<path transform="translate(149 312) scale('+s+' 1)" d="M5 8Q24 2 47 -20Q80 -40 90 -12 Q94 14 69 24 Q55 25 45 43 L22 50L12 31Z" stroke="#c7bba6" fill="#f3ede0" stroke-width="2"/>').join('');
 let push=pressure?[[1,75],[ -1,151],[1,252]].map(([s,y],i)=>{
 const tip=x(y)-s*(y<207?95:62),start=tip-s*35;
 return '<g class="push" style="--sign:'+s+';animation-delay:'+i*.23+'s">'+path('M'+start+' '+y+'H'+tip,gold,7)+path('M'+(tip-s*10)+' '+(y-10)+'L'+tip+' '+y+'l'+(-s*10)+' 10',gold,6)+'</g>'}).join(''):'';
 return svg('0 0 300 '+(title?405:366),title||'뒤에서 본 척추 만곡 모식도',path('M149 7V349','#c5bfb3',1.5,'stroke-dasharray="5 6"')+pel+'<path d="M125 313L149 354L172 313Z" stroke="#a69b87" fill="#e9dfce"/>'+ribs+bone+path(pts,col(angle),2.6,'class="trace" pathLength="1" opacity=".75"')+push+(title?label(150,393,title,21):''),'spine');
}
function col(a){return a?'#825009':'#657a76'}
function rotation(t=0){
 const rad=-t*.28, cs=Math.cos(rad),sn=Math.sin(rad),cx=255,cy=134;
 const r=(x,y)=>[cx+x*cs-y*sn,cy+y*cs+x*sn].map(u=>u.toFixed(1)).join(' ');
 let rib='',lungs='';
 for(const k of [-1,1]){
  const d='M'+r(k*19,48)+' C'+r(k*76,110)+' '+r(k*178,100)+' '+r(k*181,25)+' C'+r(k*184,-37)+' '+r(k*99,-62)+' '+r(k*20,-62);
  lungs+='<path d="M'+r(k*40,46)+' Q'+r(k*153,108)+' '+r(k*164,22)+' Q'+r(k*160,-40)+' '+r(k*45,-40)+' Q'+r(k*24,-7)+' '+r(k*40,46)+'Z" fill="#dbeae7"/>';
  rib+=path(d,'#927c61',13)+path(d,'#f9e7c3',9);
 }
 const back=[-1,1].map(k=>r(k*104,84).split(' ').map(Number));
 return svg('0 0 510 324','위에서 본 가슴 단면과 갈비뼈의 회전',label(255,20,'가슴 쪽',17)+lungs+rib+'<g transform="translate(255 134) rotate('+rad*180/Math.PI+')"><rect x="-26" y="-68" width="52" height="12" rx="6" fill="#ecd4a6" stroke="#947952"/><path d="M-21 42L-43 52L-33 60L-16 56L-5 68L0 90L6 68L17 56L36 60L43 52L20 42Z" stroke="#947952" stroke-width="2" fill="#ffe2a4"/><ellipse cy="32" rx="26" ry="22" fill="#f7d793" stroke="#967539" stroke-width="2"/><circle cy="58" r="8" stroke="#a28d69" fill="white"/></g>'+path('M33 221H477','#9b968e',1.6,'stroke-dasharray="5 6"')+'<circle cx="'+back[0][0]+'" cy="'+back[0][1]+'" r="9" fill="#e5a300"/>'+label(255,310,'등 쪽',17)+(t>.6?label(113,285,'뒤로 도드라진 쪽',18,'#855500'):''),'axial');
}
function cobb(step=3){
 let lines='';
 if(step>=1)lines+=path('M52 108L200 48 M65 394L204 440','#ffda58',4,'class="trace" pathLength="1"');
 if(step>=2)lines+=path('M74 99L164 321 M93 403L196 92','#f6faff',3,'class="trace" pathLength="1"');
 if(step>=3)lines+=path('M122 217Q137 210 153 216','#ffcf22',5)+label(133,198,'40°',24,'#ffe05b');
 return '<div class="cbPicture"><img src="cobb.png" alt="흉추 40도, 요추 17도의 만곡을 보이는 공개 엑스레이">'+svg('0 0 221 669','흉추 만곡의 각도 측정선',lines)+'</div>';
}
function graph(id,desc){return '<div class="plot"><canvas id="'+id+'" role="img" aria-label="'+desc+'"></canvas></div>'}
function runChart(id,kind,labels,values,max,colors,unit,opts={}){
 if(chart)chart.destroy();
 let canvas=$(id);if(!window.Chart){canvas.parentNode.textContent=labels.map((l,i)=>l+' '+values[i]+unit).join(' / ');return}
 const line=kind==='line';
 const fw=Math.min(19,Math.max(13,canvas.parentElement.clientWidth/32));
 const font={family:'Freesentation, sans-serif',size:fw,weight:700};
 const series={data:values,backgroundColor:colors,borderColor:line?teal:'transparent',borderWidth:line?3:0,borderRadius:7,maxBarThickness:90,pointBackgroundColor:'#ffc400',pointBorderColor:'#533e02',pointRadius:6,pointHoverRadius:9,fill:false,tension:0};
 chart=new Chart(canvas,{type:kind,data:{labels,datasets:[series]},options:{responsive:true,maintainAspectRatio:false,animation:reduce.matches?false:{duration:680,easing:'easeOutQuart'},layout:{padding:{top:32,right:24,left:5,bottom:1}},plugins:{legend:{display:false},tooltip:{displayColors:false,titleFont:font,bodyFont:font,callbacks:{label:t=>t.raw+unit}}},scales:{y:{min:0,max,ticks:{font:{...font,size:14},stepSize:max===100?25:max/5,callback:n=>n+unit},grid:{color:'#e3dfd7'}},x:{offset:true,ticks:{color:'#373532',font,autoSkip:false,maxRotation:0},grid:{display:false}}}},plugins:[{id:'values',afterDatasetsDraw(c){const ctx=c.ctx;ctx.save();ctx.font='800 '+(fw+4)+'px Freesentation,sans-serif';ctx.textAlign='center';ctx.fillStyle='#23211f';c.getDatasetMeta(0).data.forEach((el,i)=>ctx.fillText(values[i]+unit,el.x,el.y-15));ctx.restore()}}]})
}
function exercise(p){
 const img=photo(p+3,['앉은 자세','몸을 앞으로 기울여 일어나는 자세','일어선 자세'][p]);
 return '<div class="exercise" id="frame'+p+'">'+img+'<strong>'+['1. 앉기','2. 일어서기','3. 균형 잡기'][p]+'</strong></div>';
}
function filmPanel(){
 return '<div class="filmRow">'+films('before.jpg','수술 전')+films('after.jpg','수술 후')+'</div>';
}


const growthBase='https://black-mountain-9448.camilo0205.workers.dev/';
const openGrowth=(n,title)=>'<a class="quiet" target="_blank" rel="noopener noreferrer" href="'+growthBase+'#'+n+'">'+title+' ↗</a>';
const slides=[];
const page=(title,subtitle,refs,view)=>slides.push({title,subtitle,refs,view});
page('척추측만증','','',cover);
page('척추측만증은 어떤 변화인가요?','청소년기 특발성 척추측만증은 성장기에 척추가 옆으로 휘고 척추뼈가 함께 돌아가는 질환입니다.','aa srs',()=>
 split('<div class="pair">'+spine(2,0,'곧은 척추')+spine(2,39,'두 곳이 휜 척추')+'</div>',big('10°','측만증의 진단 기준')+list(['서서 찍은 엑스레이로 확인해요','척추가 휜 각도인 콥각을 잽니다. 10° 이상이면 측만증으로 분류합니다.'],['특발성은 무슨 뜻인가요?','검사에서 휘어짐을 설명할 만한 특별한 원인을 찾지 못했다는 뜻입니다.'])));
page('한쪽 등이 왜 더 튀어나올까요?','등뼈에 붙은 갈비뼈도 같이 돌아가면 양쪽 등의 높이가 달라집니다.','aa ch',()=>
 split('<div id="ribView">'+rotation(1)+'</div>',list(['가슴을 위에서 본 모습입니다','척추가 회전할 때 한쪽 갈비뼈는 등 쪽으로 더 두드러집니다.'],['허리를 숙이면 더 잘 보여요','진료실에서는 양쪽 등과 허리의 높이를 비교합니다.'])+'<div class="ruler"><span>회전 전</span>'+range('turn',0,100,100,'가슴 단면 회전 정도')+'<span>회전 후</span></div>'+actions(replay('회전 다시 보기'))));
page('집에서는 어디를 살펴볼까요?','양발을 모으고 편안하게 선 아이의 뒤에서 좌우를 비교해 보세요.','aa',()=>
 split('<div class="marked">'+photo(1,'뒤에서 본 서 있는 자세')+['어깨','날개뼈','허리선'].map((s,i)=>button('data-mark="'+i+'"','<i></i>'+s,'dot m'+i)).join('')+'</div>',
 '<div class="rows checks">'+[['어깨','한쪽 어깨가 더 높거나 한쪽으로 기울어 보이나요?'],['날개뼈','한쪽 날개뼈가 등 뒤로 더 튀어나와 있나요?'],['허리선','팔과 허리 사이의 틈이 양쪽에서 다른가요?']].map(([t,s],i)=>button('data-mark="'+i+'"','<b>'+t+'</b>'+s,'check')).join('')+'</div>'+note('좌우 차이가 계속 보이면 진찰을 받아보세요.')));
page('허리를 숙여 등의 높이를 비교해요','아담스 전방 굴곡 검사로 척추가 회전한 흔적을 살펴봅니다.','aa',()=>
 split('<div class="pair bend">'+photo(0,'두 발을 모으고 선 모습')+photo(2,'무릎을 편 채 앞으로 숙이는 모습')+'</div>',list(['1. 두 발을 모아요','무릎을 펴고 양팔에 힘을 뺍니다.'],['2. 천천히 앞으로 숙여요','양팔을 아래로 늘어뜨리고 통증이 없는 범위에서 숙입니다.'],['3. 뒤에서 양쪽을 비교해요','보호자는 아이의 등 높이에 눈을 맞추고 등과 허리의 양쪽 높이를 봅니다.'])+note('집에서 확인하는 방법입니다. 각도는 엑스레이로 측정합니다.')));
page('평소에 구부정하게 앉아서 생겼나요?','아이의 자세나 무거운 책가방 때문에 특발성 측만증이 생긴다는 근거는 없습니다.','aa life',()=>
 split(photo(3,'편안하게 앉은 자세'),list(['아이에게 책임을 묻지 마세요','가족 중에 측만증이 있는 경우도 있지만, 한 가지 원인으로 설명하기 어렵습니다.'],['자세를 자주 바꿔 주세요','오래 앉아 불편할 때는 일어나서 몸을 움직여 보세요. 편하게 공부하는 데 도움이 됩니다.'])+actions(jump(7,'엑스레이로 확인하기'))));
page('엑스레이에서 콥각을 어떻게 재나요?','휘어진 구간의 위아래 끝에서 가장 기울어진 척추뼈를 찾습니다.','cob cc',()=>
 split('<div class="cbFilm" id="cbFilm"><button id="cbZoom" aria-label="콥각 측정 영상 확대">'+cobb()+'</button><span>확대 ＋</span></div>',
 '<div id="cbSteps" class="steps">'+[['기준선 그리기','위쪽 끝뼈의 윗면과 아래쪽 끝뼈의 아랫면에 선을 긋습니다.'],['직각으로 선 긋기','두 기준선에 각각 수직인 선을 그어 만나는 지점을 찾습니다.'],['두 선 사이의 각도 읽기','이 영상의 흉추 콥각은 40°입니다. 요추의 17°는 따로 기록합니다.']].map(([t,d],i)=>button('data-cb="'+(i+1)+'"','<b>'+(i+1)+'. '+t+'</b>'+d,'check')).join('')+'</div>'+actions(replay('측정 과정 다시 보기')),'filmSplit'));
page('휘어진 위치와 모양도 다릅니다','가장 많이 휜 곳이 등인지, 허리인지에 따라 운동과 보조기의 교정 방향이 달라집니다.','aa so',()=>
 '<div class="trio">'+['흉추형','요추형','이중 만곡'].map((v,i)=>button('data-shape="'+i+'"',spine(i,34,v)+'<span>'+['등 쪽이 휜 모양','허리 쪽이 휜 모양','등과 허리가 반대로 휜 모양'][i]+'</span>','shape')).join('')+'</div>'+note('<span id="pattern">이중 만곡의 예로 등뼈 4~12번은 오른쪽으로, 등뼈 12번부터 허리뼈 4번까지는 왼쪽으로 휠 수 있습니다.</span>'));
page('각도가 커지면 어떻게 보일까요?','같은 위치에서 휘어진 정도만 달리한 모식도입니다. 실제 몸의 모습은 아이마다 다릅니다.','srs so',()=>
 split('<div id="curveView" class="singleSpine">'+spine(3,20)+'</div>','<div class="big"><b id="degree">20°</b><span id="angleText">경과 관찰</span></div>'+range('bend',0,65,20,'콥각 모식도 조절')+'<div class="scale"><span>0°</span><span>65°</span></div>'+switches('angles',['5°','15°','25°','35°','50°'],-1)+'<p id="angleMeaning" class="explain"></p>'+actions(jump(12,'성장 단계도 함께 보기'))));
page('키가 빨리 클 때 더 자주 살펴봐요','같은 각도여도 성장이 많이 남아 있으면 앞으로 더 휠 가능성이 커집니다.','srs mat',()=>
 split('<div class="growthDrawing">'+svg('0 0 530 318','사춘기 키 성장 속도 변화의 개념도', '<rect x="158" y="30" width="154" height="226" rx="9" fill="#fff2bd"/>'+path('M48 31V257H510','#a5a19b',2)+path('M50 162 C122 160 146 189 192 98 S253 40 286 96 S332 225 489 248',teal,6,'pathLength="1" class="trace"')+label(105,290,'급성장 전')+label(230,290,'급성장기',19,'#835b00')+label(420,290,'성장 마무리')+label(104,25,'키 성장 속도',17)+'<circle class="pulse" cx="238" cy="47" r="7" fill="#d59800"/>')+'<small>키가 크는 속도와 시기는 아이마다 다릅니다.</small></div>',list(['갑자기 키가 많이 컸다면','지난 6~12개월간 키가 얼마나 자랐는지와 척추 각도가 얼마나 변했는지 함께 봅니다.'],['성장이 끝나갈 때는','각도 변화가 작으면 검사 간격을 늘릴 수 있습니다. 큰 만곡은 성장 후에도 관찰이 필요합니다.'])));
page('성장이 얼마나 남았을까요?','생년월일이 같아도 뼈가 자라는 속도는 다릅니다. 골반과 손의 엑스레이를 참고합니다.','mat age pelvic hand',()=>
 '<div class="bones">'+[['리서 단계','0–5','골반뼈 위쪽에 새로 보이는 뼈가 자라면서 골반과 붙는 과정을 살펴봅니다.','risser-1.jpg','risser-4.jpg',41,'골반'],['샌더스 단계','1–8','손가락과 손목의 성장판이 열려 있는지, 얼마나 닫혔는지 확인합니다.','ref_image2.png','ref_image4.png',36,'손']].map(([t,n,p,f,g,j,k],i)=>'<section class="bone"><div><h3>'+t+' <em>'+n+'</em></h3><p>'+p+'</p>'+openGrowth(j,'성장클리닉 '+k+' 영상')+'</div><div class="bonepair">'+[f,g].map((m,idx)=>'<figure><img alt="'+k+' 골성숙도 예시" src="'+growthBase+'assets/source/'+m+'"><figcaption>'+[[1,4],[3,7]][i][idx]+'단계</figcaption></figure>').join('')+'</div></section>').join('')+'</div>'+note('두 검사의 단계는 서로 일치하지 않을 수 있어 최근 키 변화와 초경 시점도 함께 확인합니다.'));
page('지금은 어떤 치료를 고려할까요?','현재 각도와 남은 성장, 이전 검사에서 달라진 정도를 함께 봅니다.','srs so',()=>
 split('<div class="settings"><div class="value"><label for="today">현재 콥각</label><output id="todayValue">18°</output></div>'+range('today',0,75,18,'현재 콥각')+select('mature','남은 성장',['성장이 많이 남음','성장이 거의 끝남','추가 평가 필요'])+select('worse','이전 검사와 비교',['큰 변화 없음','진행 확인','첫 검사 또는 불확실'])+select('period','초경 시점',['해당 없음 또는 모름','초경 전','초경 후 1년 이내','초경 후 1년 이상'])+'</div>','<div id="guidance" aria-live="polite"></div>'+note('진료 설명용 예시입니다. 실제 치료는 진찰과 성장판 검사 결과에 따라 달라집니다.'),'decision'));
page('다음 검사는 언제 받으면 될까요?','성장기에는 보통 4~6개월 간격으로 관찰합니다. 성장 속도와 검사 결과에 따라 간격을 조정합니다.','obs so',()=>
 split('<div class="trend"><h3 id="trendTitle">콥각 변화 예시</h3>'+graph('trend','검사별 콥각 변화')+'<small id="trendHint">14°에서 18°로 변한 것만으로는 진행을 단정하기 어렵습니다.</small></div>',
 '<form id="track" autocomplete="off"><h3>검사 기록 비교</h3><div class="records">'+[0,1,2].map(i=>'<div class="record"><label>'+(i+1)+'차<input type="date" aria-label="'+(i+1)+'차 검사일" id="date'+i+'"></label><label><input aria-label="'+(i+1)+'차 콥각" type="number" inputmode="decimal" min="0" max="180" step="0.1" placeholder="각도" id="n'+i+'">°</label></div>').join('')+'</div>'+actions('<button class="jump" type="submit">그래프에 표시</button>',button('id="resetTrack"','초기화'))+'<p id="trackMsg" role="status">검사일과 각도를 두 번 이상 입력하세요. 기록은 저장하거나 전송하지 않습니다.</p></form>','trackSplit'));


page('운동으로 척추가 펴질까요?','보조기가 필요하지 않은 경도에서는 활동을 이어가면서 몸의 균형과 자세 조절을 연습합니다.','co so life',()=>
 '<div class="compare"><section><h3>평소 즐기는 운동</h3><p>걷기나 자전거 타기처럼 좋아하는 활동을 꾸준히 하면 체력과 근력을 유지하는 데 도움이 됩니다.</p>'+jump(19,'학교 체육과 집에서의 운동')+'</section><section><h3>측만증에 맞춘 운동</h3><p>척추가 휜 방향에 맞춰 몸통을 스스로 조절하고 그 자세로 숨 쉬고 움직이는 방법을 배웁니다.</p>'+jump(15,'맞춤 운동 살펴보기')+'</section></div>'+note('운동으로 각도가 얼마나 줄어들지는 확실하지 않습니다. 운동을 하더라도 정기 검사는 계속 받으세요.'));
page('슈로스 운동은 어떻게 배우나요?','체형과 만곡 방향에 따라 숨을 들이쉴 때 넓힐 부위와 몸통을 움직일 방향이 달라집니다.','ch so',()=>
 split('<div class="mirror">'+photo(0,'거울을 보며 선 모습')+photo(1,'거울 앞에서 정렬을 확인하는 아이')+'</div>',list(['거울로 자세를 확인해요','어깨와 골반이 기울거나 돌아간 방향을 치료사와 확인합니다.'],['나에게 맞는 자세를 찾아요','몸통을 길게 세우고, 안내받은 방향으로 갈비뼈와 골반의 위치를 조절합니다.'],['생활 속에서 연습해요','거울이 없어도 배운 자세를 찾고, 움직이는 동안 유지하는 연습을 합니다.'])+note('한쪽으로 기울이거나 비트는 방향은 반드시 먼저 배우세요.')));
page('몸통을 길게 세워 보세요','운동 1. 허리를 과하게 젖히지 않으면서 위로 길어지는 느낌을 찾습니다.','ch sea',()=>
 split('<div class="lengthen">'+photo(3,'발바닥을 바닥에 대고 의자에 앉은 모습')+'<i class="up"></i><i class="feet"></i></div>',
 list(['발바닥을 바닥에 붙여요','발을 골반 너비로 벌리고 의자에 안정적으로 앉습니다.'],['정수리가 위로 올라간다고 생각해요','어깨를 으쓱하지 말고 턱은 편안하게 유지하세요.'],['편하게 숨을 쉬어요','허리가 꺾이거나 목에 힘이 들어가면 힘을 풀고 다시 시작합니다.'])+actions(replay('동작 다시 보기'))));
page('갈비뼈가 움직이는 것을 느껴 보세요','운동 2. 치료사와 정한 부위가 숨을 들이쉴 때 넓어지는지 손으로 확인합니다.','ch',()=>
 split('<div class="breath">'+photo(6,'양손으로 갈비뼈의 움직임을 느끼는 모습')+'<div id="wave"></div></div>','<div class="breathHead" id="breathStatus">숨을 들이쉬어요</div><div class="air"><i id="air"></i></div>'+list(['들이쉴 때','몸통을 길게 유지하고 배운 방향으로 갈비뼈가 넓어지는 느낌을 찾아보세요.'],['내쉴 때','몸이 다시 기울지 않게 자세를 유지하며 천천히 내쉽니다.'])+actions(button('id="breathToggle"','호흡 시작'))+note('편안한 속도로 호흡하세요. 어지러우면 멈추고 쉬세요.')));
page('자세를 유지하며 일어나 보세요','운동 3. 앉아서 찾은 교정 자세를 일어서는 동안에도 유지하는 연습입니다.','sea so',()=>
 '<div class="sequence">'+[0,1,2].map(exercise).join('')+'</div><div class="stepBar">'+switches('move',['앉기','일어서기','균형 잡기'])+'<p id="cue"></p>'+button('id="cycle"','반복 재생')+'</div>');
page('학교 체육 수업에 참여해도 될까요?','통증이 없고 의료진이 특별히 제한하지 않았다면 좋아하는 운동을 이어가세요.','life ch flag',()=>
 split(photo(5,'의자에서 일어나 바르게 서 있는 모습'),'<div class="topics">'+switches('sports',['학교에서','집에서','불편할 때'])+'<div id="sportText"></div></div>'+actions(jump(16,'운동 다시 보기'),jump(20,'보조기 치료 보기'))));
page('보조기는 언제 시작하나요?','성장이 남아 있고 만곡이 진행할 위험이 높을 때 보조기를 권합니다.','srs so',()=>
 split(photo(7,'몸통에 맞춘 흉요천추 보조기'),big('25~45°','성장기에 흔히 검토하는 범위')+list(['20~25°에서도 검토하는 경우','키가 많이 자랄 시기이고 만곡이 진행했거나 진행 위험이 높다면 일찍 상담합니다.'],['성장이 거의 끝났다면','같은 각도여도 보조기로 얻을 수 있는 효과가 달라집니다. 지난 엑스레이와 비교해 판단합니다.'])+note('보조기 치료의 목표는 성장하는 동안 더 심하게 휘는 것을 막는 것입니다.')));
page('보조기는 몸통을 어떻게 잡아줄까요?','휘어진 부위를 한쪽에서 밀고 위와 아래를 반대쪽에서 받쳐 줍니다.','sb cr',()=>
 split('<div class="singleSpine" id="press">'+spine(3,38,'','p',true)+'</div>',list(['세 지점에 힘을 나눠요','그림은 한 곳이 휜 척추를 예로 든 것입니다. 몸통의 모양에 맞춰 힘을 줄 곳을 정합니다.'],['회전까지 고려해 만들어요','누르는 부위와 몸통이 움직일 여유 공간을 함께 설계합니다. 압박 패드는 임의로 옮기지 마세요.'])+actions(switches('force',['힘의 방향','지지 전']))));
page('어떤 보조기를 착용하나요?','척추가 휜 위치와 유연성, 성장 단계를 보고 몸에 맞게 제작합니다.','sb cr fit',()=>
 split('<div class="bracePair">'+photo(7,'몸통 보조기의 앞모습')+photo(8,'등의 잠금끈이 있는 보조기 뒷모습')+'</div><small>몸통 보조기 착용 예시입니다. 형태와 끈 위치는 제품마다 다릅니다.</small>',switches('brace',['전일형','야간형','입는 순서'])+'<div id="braceText"></div>'));
page('보조기를 착용하면 얼마나 도움이 될까요?','성장이 끝날 때까지 만곡이 50°에 이르지 않은 비율을 비교한 연구입니다.','br sb',()=>
 split('<div class="trend">'+switches('study',['치료 방법별','착용 시간별'])+graph('brChart','보조기 치료 연구 결과')+'</div>','<div id="studyText"></div>'));
page('보조기를 착용하는 하루','등교와 수면 시간을 고려해 처방받은 착용 시간을 어떻게 채울지 계획하세요.','fit care br',()=>
 split('<div class="clockBlock"><div class="clock"><canvas id="day" role="img" aria-label="하루 18시간을 착용하는 예시"></canvas><div><strong>18시간</strong><span>하루 착용 예시</span></div></div><div class="legend"><span>수면 8시간</span><span>깨어 있을 때 10시간</span><span>벗는 시간 6시간</span></div></div>',switches('daypart',['하루 예시','학교와 운동','피부 관리'])+'<div id="dayText"></div>'));
page('성장에 맞춰 보조기도 조정해요','보조기가 잘 맞고 필요한 곳을 제대로 지지하는지 정기적으로 확인합니다.','fit care so',()=>
 split(photo(8,'보조기 뒤쪽의 고정끈'),list(['처음 착용할 때','처방받은 계획에 맞춰 착용 시간을 점차 늘립니다. 처음 몇 주 동안 불편한 부위를 기록해 두세요.'],['몸에 맞는지 확인할 때','보조기를 입고 찍은 엑스레이로 교정 상태를 확인합니다. 키가 크면서 조이거나 들뜨면 다시 맞춥니다.'],['종료를 결정할 때','키 변화와 뼈의 성숙도, 만곡의 안정성을 함께 확인하고 의료진과 착용을 줄이거나 끝낼 시기를 정합니다.'])+note('검사 전 보조기를 언제 벗을지는 예약할 때 확인하세요.')));
page('수술 상담은 언제 필요할까요?','만곡이 많이 커졌다면 성장이 끝난 뒤에도 더 휠 위험이 있는지 함께 평가합니다.','srs su',()=>
 split('<div class="singleSpine">'+spine(2,52)+'</div>',big('45~50°','수술 상담을 고려하는 각도')+list(['각도가 계속 커지나요?','보조기를 착용해도 진행하는지, 얼마나 더 성장할지, 몸의 균형은 어떤지 확인합니다.'],['치료의 이점과 부담을 비교해요','예상되는 교정 정도와 허리 움직임의 변화, 수술 위험과 회복 과정을 함께 논의합니다.'])+actions(jump(27,'수술 전후 엑스레이 보기'))));
page('수술로 어떻게 교정하나요?','나사와 금속봉으로 척추의 정렬을 잡고, 교정한 뼈가 서로 붙을 수 있도록 고정합니다.','su pre post',()=>
 split(filmPanel(),list(['몸의 균형을 맞춥니다','앞뒤와 좌우의 균형, 척추의 회전을 함께 고려해 교정합니다.'],['움직임을 최대한 보존합니다','유합한 부위는 움직임이 줄어듭니다. 꼭 필요한 구간을 정해 나머지 관절의 움직임을 보존합니다.'],['수술 전 확인할 점','감염, 신경 손상, 뼈가 잘 붙지 않을 가능성과 회복 일정을 담당 의사와 상의하세요.'])+note('공개된 한 환자의 예입니다. 교정 범위와 결과는 개인마다 다릅니다.'),'filmSplit'));
page('다음 진료까지 무엇을 챙길까요?','오늘 확인한 각도와 다음 검사 날짜를 기록하고, 아이와 함께 실천할 일을 정해 보세요.','obs life sb',()=>
 '<div class="closing"><div class="wrapup">'+[[13,'경과 관찰','다음 검사 때 이전 영상과 최근 키 기록을 가져오세요.'],[16,'운동치료','배운 동작을 생활 속에서 연습하고 어려웠던 점을 적어 두세요.'],[24,'보조기 치료','실제 착용 시간과 피부가 불편했던 부위를 기록하세요.']].map(([n,t,p])=>button('data-go="'+n+'"','<b>'+t+'</b><span>'+p+'</span><i>↗</i>','wrapline')).join('')+'</div><div class="finish">'+photo(0,'편안하게 선 아이')+'</div></div>'+actions(jump(1,'처음으로'),jump(13,'검사 기록 비교하기')));


function clearTimers(){timers.forEach(t=>clearTimeout(t));timers=[]}
function later(fn,ms){const active=session;timers.push(setTimeout(()=>{if(active===session)fn()},ms))}
function choose(id,cb,start=0){
 const items=Array.from($(id).querySelectorAll('button'));
 function selectAt(i){items.forEach((el,j)=>el.setAttribute('aria-pressed',j===i));cb(i)}
 items.forEach((el,i)=>el.onclick=()=>selectAt(i));if(start>=0) selectAt(start);return selectAt
}
function zoom(title,html){$('zoom-title').textContent=title;$('zoom-canvas').innerHTML=html;$('zoom').showModal()}
function decision(){
 let a=Number($('today').value),m=$('mature').selectedIndex,w=$('worse').selectedIndex,p=$('period').selectedIndex;
 $('todayValue').value=a+'°';
 let title='경과 관찰과 운동',d='정기적으로 성장과 각도 변화를 확인하고, 필요하면 개인별 운동을 배웁니다.',go=14;
 if(a<10){title='척추 비대칭';d='일반적인 측만증 기준보다 작습니다. 비대칭이 커지면 다시 확인합니다.';go=4}
 else if(a>=45){title='척추 전문의와 수술 상담';d='향후 진행 위험과 수술의 이점 및 부담을 평가합니다. 최종 결정은 아이와 보호자가 의료진과 함께 내립니다.';go=26}
 else if(m===2){title='남은 성장 확인';d='최근 키 기록과 골성숙도, 이전 영상을 먼저 확인합니다.'+(a>=20?' 성장 중이라면 보조기도 검토합니다.':'');go=11}
 else if(m===1){title=w===1?'진행 원인과 치료 재평가':'성장 후 경과 확인';d='성장이 거의 끝나면 보조기의 효과가 제한적입니다. 만곡 크기와 변화에 맞춰 추적 일정을 정합니다.';go=13}
 else if(a>=25||(a>=20&&w===1)){title='보조기 상담';d='성장이 남아 있어 만곡이 더 커질 가능성을 확인하고, 보조기 착용 시기와 목표를 상의합니다.';go=20}
 else if(a>=20){title='진행 위험 확인';d='20~25° 사이에서도 성장이 많이 남아 진행 위험이 높으면 보조기를 일찍 검토할 수 있습니다.';go=20}
 else if(w===1){title='검사 간격 재평가';d='이전 영상과 비교해 얼마나 빨리 각도가 변했는지 확인하고 검사 시기를 정합니다.';go=13}
 const msg=[w===2?'이전 엑스레이가 있다면 비교를 위해 가져오세요.':'키와 각도 변화는 함께 확인합니다.','초경 전에는 성장 속도를 특히 주의 깊게 살핍니다.','초경 후에도 키가 더 자랄 수 있습니다.','초경 시점만으로 성장 종료를 판단하기는 어렵습니다.'][p];
 $('guidance').innerHTML='<h2>'+title+'</h2><p>'+d+'</p><p class="fine">'+msg+'</p>'+jump(go,slides[go-1].title+' →');
}
function plotTrack(){
 const demo=()=>{ $('track').reset();$('trendTitle').textContent='콥각 변화 예시';$('trackMsg').textContent='검사일과 각도를 두 번 이상 입력하세요. 기록은 저장하거나 전송하지 않습니다.';$('trendHint').textContent='4° 차이는 측정 오차일 수 있습니다. 1년 동안 14°에서 26°로 커졌다면 치료 계획을 다시 검토합니다.';runChart('trend','line',['처음','6개월 후','12개월 후'],[14,18,26],40,teal,'°')};
 $('resetTrack').onclick=demo;demo();
 $('track').onsubmit=e=>{
  e.preventDefault();const entries=[],warn=s=>$('trackMsg').textContent=s;
  for(let i=0;i<3;i++){
   const date=$('date'+i).value,v=$('n'+i).value;
   if(!date&&!v)continue;
   if(!date||v==='')return warn('한 줄의 날짜와 각도를 모두 입력해 주세요.');
   entries.push([date,Number(v)]);
  }
  if(entries.length<2)return warn('검사 기록이 두 건 이상 필요합니다.');
  entries.sort((a,b)=>a[0].localeCompare(b[0]));
  if(new Set(entries.map(x=>x[0])).size<entries.length)return warn('서로 다른 검사 날짜를 입력해 주세요.');
  const delta=Number((entries.at(-1)[1]-entries[0][1]).toFixed(1));
  $('trendTitle').textContent='첫 검사와 마지막 검사 차이 '+(delta>0?'+':'')+delta+'°';
  $('trendHint').textContent='같은 만곡을 비교하세요. 측정자와 자세에 따라 약 5°의 차이가 날 수 있습니다.';
  warn('검사 순서로 표시했습니다. 이 장을 나가면 기록이 지워집니다.');
  runChart('trend','line',entries.map(a=>a[0].replaceAll('-','.').slice(2)),entries.map(a=>a[1]),Math.ceil((Math.max(...entries.map(a=>a[1]))+6)/10)*10,teal,'°')
 };
}
function motion(){
 let play=false,phase=0,cycle;
 const step=i=>{
  phase=i;all('.exercise').forEach((n,j)=>n.classList.toggle('on',i===j));
  $('cue').textContent=['발바닥을 바닥에 대고 배운 자세를 찾습니다.','몸통을 가볍게 앞으로 기울여 두 발로 바닥을 밉니다.','어깨를 편안히 내리고 좌우 균형을 확인합니다.'][i];
 };
 function stop(){clearTimers();play=false;$('cycle').textContent='반복 재생'}
 function loop(){cycle((phase+1)%3);if(play)later(loop,2400)}
 cycle=choose('move',step);
 $('move').addEventListener('click',stop);
 $('cycle').onclick=()=>{if(play)stop();else{play=true;$('cycle').textContent='일시 정지';later(loop,2300)}};
 if(!reduce.matches)$('cycle').click()
}
function breathe(){
 let on=false;
 function phase(inhale){
  $('breathStatus').textContent=inhale?'숨을 들이쉬어요':'천천히 내쉬어요';
  $('air').style.transform='scaleX('+(inhale?1:0.08)+')';$('wave').classList.toggle('in',inhale);
  later(()=>phase(!inhale),3700);
 }
 $('breathToggle').onclick=()=>{on=!on;clearTimers();$('breathToggle').textContent=on?'호흡 안내 멈추기':'호흡 시작';if(on)phase(true);else{$('breathStatus').textContent='편안하게 쉬세요';$('air').style.transform='scaleX(.08)';$('wave').classList.remove('in')}};
 if(!reduce.matches)later(()=>$('breathToggle').click(),220);
}
function prep(n){
 if(n===3){
  const draw=v=>{$('turn').value=v;$('ribView').innerHTML=rotation(v/100)};
  let rid=0;
  $('turn').oninput=e=>{rid++;draw(+e.target.value)};
  $('replay').onclick=()=>{const id=++rid,active=session,start=performance.now();function frame(time){if(active!==session||rid!==id)return;let f=Math.min(1,Math.max(0,(time-start)/2000));draw(50-50*Math.cos(Math.PI*f));if(f<1)requestAnimationFrame(frame)}requestAnimationFrame(frame)};
  if(!reduce.matches)$('replay').click()
 }
 if(n===4){const marks=all('[data-mark]');function focus(i){marks.forEach(m=>{m.classList.toggle('on',m.dataset.mark===i);m.setAttribute('aria-pressed',m.dataset.mark===i)})}marks.forEach(m=>m.onfocus=m.onpointerenter=m.onclick=()=>focus(m.dataset.mark));focus('0')}
 if(n===7){
  const show=i=>{$('cbZoom').innerHTML=cobb(i);all('[data-cb]').forEach(b=>b.classList.toggle('on',+b.dataset.cb===i))};
  $('replay').onclick=()=>{clearTimers();show(0);[1,2,3].forEach((s,i)=>later(()=>show(s),350+i*1150))};
  $('cbZoom').onclick=()=>zoom('흉추 콥각 측정 예시',cobb());
  all('[data-cb]').forEach(b=>b.onclick=()=>{clearTimers();show(+b.dataset.cb)});
  if(!reduce.matches)$('replay').click();else show(3)
 }
 if(n===8){
  const descriptions=['등뼈가 휘면서 갈비뼈가 함께 돌아가면 한쪽 등이 더 튀어나와 보일 수 있습니다.','허리뼈에 만곡이 생기면 양쪽 허리선이나 팔과 허리 사이의 공간이 다르게 보일 수 있습니다.',$('pattern').textContent];
  all('[data-shape]').forEach(b=>b.onclick=()=>{all('[data-shape]').forEach(a=>a.setAttribute('aria-pressed',a===b));$('pattern').textContent=descriptions[+b.dataset.shape]});
  all('[data-shape]')[2].click()
 }
 if(n===9){
  const vals=[5,15,25,35,50];
  function set(a){
   $('degree').textContent=a+'°';$('bend').value=a;$('curveView').innerHTML=spine(3,a);
   const [t,d]=a<10?['척추 비대칭','콥각이 10°보다 작습니다. 진찰 소견에 따라 변화가 있는지 살핍니다.']:a<20?['경과 관찰','키가 크는 동안 각도 변화를 관찰하고 아이에게 맞는 운동을 배울 수 있습니다.']:a<25?['성장과 진행 확인','키가 빨리 크거나 만곡이 진행하면 보조기 치료를 검토합니다.']:a<45?['보조기 검토','성장이 남아 있다면 각도가 더 커지는 것을 막기 위해 보조기를 고려합니다.']:['수술 상담 검토','성장 단계와 만곡의 변화, 몸통 균형을 함께 살펴 수술 여부를 논의합니다.'];
   $('angleText').textContent=t;$('angleMeaning').textContent=d;
   all('#angles button').forEach((e,i)=>e.setAttribute('aria-pressed',vals[i]===a))
  }
  let token=0;$('bend').oninput=e=>{token++;set(+e.target.value)};choose('angles',i=>{const to=vals[i],from=Number($('bend').value),start=performance.now(),s=session;const gen=++token;function move(t){if(s!==session||gen!==token)return;const fr=reduce.matches?1:Math.min(Math.max((t-start)/570,0),1);set(Math.round(from+(to-from)*(1-(1-fr)**3)));if(fr<1)requestAnimationFrame(move)}requestAnimationFrame(move)},-1);set(20)
 }
 if(n===12){all('.settings input,.settings select').forEach(x=>x.oninput=decision);decision()}
 if(n===13)plotTrack();
 if(n===16){$('replay').onclick=()=>{const el=document.querySelector('.lengthen');el.classList.remove('playing');void el.offsetWidth;el.classList.add('playing')};$('replay').click()}
 if(n===17)breathe();
 if(n===18)motion();
 if(n===19)choose('sports',i=>$('sportText').innerHTML=[
 list(['친구들과 함께 활동하세요','통증이 없으면 체육 수업과 좋아하는 운동을 계속할 수 있습니다.'],['보조기를 착용하고 있다면','운동할 때 벗어도 되는지, 끝나고 언제 다시 착용할지 미리 정해 두세요.']),
 list(['안정된 의자와 거울을 준비해요','치료사에게 배운 자세를 찾고, 편하게 숨을 쉬며 천천히 앉았다 일어납니다.'],['운동 일정을 정해요','숙제 전처럼 일정한 시간을 정하고, 배운 횟수와 시간을 지키세요. 아프면 멈추세요.']),
 list(['다음 예약 전 진료가 필요할 때','통증으로 밤에 깨거나 통증이 계속 심해지고, 몸이 갑자기 한쪽으로 기울면 일찍 진료를 받으세요.'],['즉시 응급 진료가 필요할 때','다리에 갑자기 힘이 빠지거나 대소변 조절에 문제가 생기면 바로 응급실로 가세요.'])][i]);
 if(n===21)choose('force',i=>$('press').innerHTML=spine(3,38,'','p',i===0));
 if(n===22)choose('brace',i=>$('braceText').innerHTML=[
 list(['낮과 밤에 착용합니다','보스턴형과 슈노형(Chêneau) 등이 있습니다. 맞춤형 보조기가 등과 허리, 골반을 감싸도록 만듭니다.'],['착용 시간은 처방에 따라 정해요','하루 18시간 이상 착용하는 경우가 있습니다. 수면과 학교생활에 맞춰 계획합니다.']),
 list(['잘 때 착용하도록 만든 보조기입니다','프로비던스형 등이 있습니다. 휜 위치와 유연성이 적합한 아이에게 선택합니다.'],['전일형과 착용 방법이 달라요','전일형 보조기를 임의로 밤에만 착용하면 필요한 시간이 부족할 수 있습니다.']),
 list(['1. 얇은 속옷을 입어요','몸에 잘 맞는 면 티셔츠를 입고 주름을 폅니다.'],['2. 허리 위치를 맞춰요','보조기의 잘록한 부분과 허리선을 맞추세요.'],['3. 끈을 고정해요','보조기 기사에게 배운 순서와 표시한 위치에 맞춰 조입니다.'])][i]);
 if(n===23)choose('study',i=>{
  if(i){runChart('brChart','bar',[['0~6','시간'],['6.1~12.8','시간'],['12.9~17.6','시간'],['17.7시간','이상']],[42,72,90,93],100,['#b8b5ad','#a9b5b1','#f5ce62','#ffc400'],'%');
  $('studyText').innerHTML=list(['실제 착용 시간과 치료 결과','센서로 측정한 하루 평균 착용 시간이 긴 그룹에서 50° 미만을 유지한 비율이 높았습니다.'],['착용 시간은 처방에 맞추세요','관찰한 결과만으로 모든 아이에게 같은 시간이 필요하다고 볼 수는 없습니다.'])+note('첫 6개월간 실제 착용 시간에 따른 결과입니다. 비율은 논문 그림 2의 근삿값입니다.')}
  else{runChart('brChart','bar',['경과 관찰','보조기 착용'],[48,72],100,['#a9b5b1','#ffc400'],'%');
  $('studyText').innerHTML=big('72%','보조기를 착용한 그룹')+list(['연구에 참여한 청소년 242명','보조기 치료 대상인 청소년을 추적했습니다. 무작위 배정군과 치료를 선택한 환자군을 합한 결과입니다.'])+note('연구는 실제 수술 여부와 관계없이 50°에 도달했는지를 평가했습니다.')}
 });
 if(n===24){
  if(window.Chart)chart=new Chart($('day'),{type:'doughnut',data:{labels:['수면 중 착용','깨어 있을 때 착용','벗는 시간'],datasets:[{data:[8,10,6],backgroundColor:['#2b726d','#ffc400','#dedbd4'],borderWidth:4}]},options:{animation:reduce.matches?false:{duration:870},cutout:'74%',plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>c.raw+'시간'}}}}});
  choose('daypart',i=>$('dayText').innerHTML=[
  list(['하루 18시간을 처방받았다면','밤 10시부터 아침 6시까지 8시간, 등교 시간과 방과 후에 총 10시간을 더 착용하는 예입니다.'],['벗는 시간도 미리 정해요','샤워와 운동, 피부 확인 시간을 포함해 하루 총 6시간 이내로 계획합니다.'])+note('실제 처방 시간과 보조기의 종류에 맞춰 조정하세요.'),
  list(['등교 전','얇은 속옷을 주름 없이 입고 끈을 맞춥니다. 땀을 많이 흘린 날에는 갈아입을 옷을 준비하세요.'],['체육 시간과 샤워 후','담당자와 정한 시간에 벗고, 땀을 닦고 피부를 완전히 말린 뒤 다시 착용합니다.']),
  list(['벗을 때 피부를 확인하세요','가벼운 분홍색 자국은 보조기를 벗은 뒤 약 30분 내에 옅어집니다.'],['자국이 남거나 물집이 생기면','붉은 자국이 계속되거나 물집, 상처가 생기면 착용을 잠시 중단하고 병원이나 제작처에 조정을 요청하세요.'])][i])
 }
 
}


const titleOf=n=>slides[n-1].title;
const nav=$('chapters'),stage=$('slide');
nav.innerHTML=groupNames.map((x,i)=>button('data-go="'+starts[i]+'"',x,'')).join('');
$('menu-list').innerHTML=groupNames.map((x,i)=>'<div class="menu-group"><h3>'+x+'</h3>'+slides.map((s,j)=>chapter(j+1)===i?button('data-go="'+(j+1)+'"','<span>'+fmt(j+1)+'</span>'+s.title,''):'').join('')+'</div>').join('');
function render(n){
 if(!Number.isInteger(n)||n<1||n>slides.length)n=1;
 session++;clearTimers();if(chart){chart.destroy();chart=null}
 if($('menu').open)$('menu').close();
 if($('zoom').open)$('zoom').close();$('zoom-canvas').replaceChildren();
 current=n;const s=slides[n-1],g=chapter(n);
 stage.className=n===1?'cover':'original';stage.dataset.page=n;
 stage.style.setProperty('--mx','0px');stage.style.setProperty('--my','0px');
 stage.innerHTML=n===1?cover():'<header class="main-head reveal"><div class="eyebrow">'+groupNames[g]+'</div><h1>'+s.title+'</h1><p class="deck-intro">'+s.subtitle+'</p></header><div class="slide-body reveal">'+s.view()+'</div>'+sources(s.refs);
 $('caption').textContent=s.title;$('count').textContent=fmt(n)+' / '+slides.length;
 $('announce').textContent=n+'장. '+s.title;
 $('progress').style.setProperty('--p',100*n/slides.length+'%');
 $('prev').disabled=n===1;$('next').disabled=n===slides.length;
 all('#chapters button').forEach((b,i)=>b.setAttribute('aria-current',i===g));
 all('#menu-list button').forEach(b=>b.setAttribute('aria-current',+b.dataset.go===n));
 if(location.hash!=='#'+n){try{history.replaceState(null,'','#'+n)}catch{}}
 $('stage').scrollTop=0;window.scrollTo(0,0);prep(n)
}
function full(){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.().catch(()=>{})}
function next(delta){if(current+delta>=1&&current+delta<=slides.length)render(current+delta)}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-go]'),p=e.target.closest('[data-zoom]');
 if(a){e.preventDefault();render(+a.dataset.go)}
 if(p)zoom(p.querySelector('img').alt,'<img src="'+p.dataset.zoom+'" alt="'+p.querySelector('img').alt+'">');
});
$('prev').onclick=()=>next(-1);$('next').onclick=()=>next(1);$('full').onclick=full;
document.querySelector('.brand').onclick=e=>{e.preventDefault();render(1)};
$('overview').onclick=()=>{$('menu').showModal();document.querySelector('#menu-list button[aria-current=true]')?.scrollIntoView({block:'center'})};
for(const k of ['menu','zoom']){$('close-'+k).onclick=()=>$(k).close();$(k).onclick=e=>{if(e.target===$(k))$(k).close()}}
document.addEventListener('fullscreenchange',()=>{const name=document.fullscreenElement?'전체 화면 종료':'전체 화면';$('full').title=name;$('full').setAttribute('aria-label',name)});
if(!document.fullscreenEnabled)$('full').hidden=true;
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.target.closest('input,select,textarea,dialog'))return;
 if(e.key===' '&&e.target.closest('button,a'))return;
 const todo={ArrowLeft:()=>next(-1),ArrowRight:()=>next(1),PageUp:()=>next(-1),PageDown:()=>next(1),' ':()=>next(1),Home:()=>render(1),End:()=>render(28),f:full,F:full,m:()=>$('overview').click(),M:()=>$('overview').click()};
 if(Object.hasOwn(todo,e.key)){e.preventDefault();todo[e.key]()}
});
let touch=null;
stage.addEventListener('touchstart',e=>{touch=e.touches.length===1&&!e.target.closest('input,button,a,select,canvas')?e.touches[0]:null},{passive:true});
stage.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;touch=null;if(Math.abs(dx)>64&&Math.abs(dx)>Math.abs(dy)*1.6)next(dx<0?1:-1)},{passive:true});
stage.onpointermove=e=>{if(e.pointerType!=='mouse'||reduce.matches)return;let r=stage.getBoundingClientRect();stage.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*9+'px');stage.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*7+'px')};
stage.onpointerleave=()=>{stage.style.setProperty('--mx','0px');stage.style.setProperty('--my','0px')};
const fromHash=()=>render(Number(location.hash.slice(1))||1);
window.addEventListener('hashchange',fromHash);fromHash();
