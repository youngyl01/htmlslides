(()=>{
const op=document.currentScript.dataset.op,src=new URL('surgery.html?'+op,document.currentScript.src),acl=op==='acl';
let css=document.createElement('style');
css.textContent=`
button.op3d,.controls button.op3d{border:0;background:#302e29;color:#ffe099;font:700 clamp(13px,1.32cqw,25px) Freesentation,sans-serif;white-space:nowrap;cursor:pointer;border-radius:2em;padding:.64em 1.1em;position:absolute;right:0;top:23%;transition:.2s;z-index:2;line-height:1.2}
.controls button.op3d{position:static;font-size:clamp(12px,1.05vw,18px);flex:none}
button.op3d:hover,.controls button.op3d:hover{background:#72551c;transform:translateY(-2px)}
@media(max-width:760px) and (orientation:portrait){button.op3d{position:static;margin-top:12px}}
@media(max-width:650px){.controls button.op3d{padding:.65em}.controls button.op3d span{display:none}}
@media(max-aspect-ratio:11/10){#surgery button.op3d{position:static;margin-top:12px}}
@media print{button.op3d{display:none}}
`;document.head.append(css);
function add(host){
let b=document.createElement('button');b.className='op3d';b.innerHTML='▶ 3D<span> 수술 보기</span>';b.setAttribute('aria-label','3D 수술 보기');
if(acl)document.querySelector('#overview').after(b);else host.append(b);
b.onclick=e=>{
 e.stopPropagation();
 let f=document.createElement('iframe');f.title='3D 수술 과정';f.src=src;f.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:2147483647;border:none;background:#f9f6ef';
 function close(ev){if(ev.source===f.contentWindow&&ev.data==='end3d'){f.remove();removeEventListener('message',close);b.focus({preventScroll:true})}}
 addEventListener('message',close);document.body.append(f);f.focus()
}}
if(acl)add();else document.querySelectorAll(op==='mbo'?'#surgery header':op==='rc'?'#method header,#repair header':'#operation header').forEach(add)
})();
