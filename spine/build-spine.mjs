// Run using Node.js 20+ in a checkout of this branch.
// node spine/build-spine.mjs [path-to-54-slide-HTML]
// The default input is the current production HTML, never the 52-slide archive.
// The build creates one standalone index.html and never deploys or changes account settings.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';

function applyUBESpine(html, mediaBlock, extraCSS) {
  // Operate only on this 54-slide release. Do not execute an input file.
  const tag='<'+'script id="deck-data">window.DECK=';
  const a=html.indexOf(tag), b=html.indexOf('<'+'/script>',a);
  if(a<0||b<a||!html.includes('바로서구병원 척추센터')) throw Error('척추센터 슬라이드 원본을 선택해 주세요.');
  const data=JSON.parse(html.slice(a+tag.length,b).trim().replace(/;$/,''));
  const ids=data.slides.map(s=>s.id);
  if(ids.length!==54 || ids[14]!=='ube-disc'||ids[20]!=='ube-ulbd'||data.slides[20].ube!=='ulbd')throw Error('54장 원본과 순서가 달라 작업을 중단했습니다.');
  const start=html.indexOf('const U3Assets=',b), end=html.indexOf('function render(){',start);
  if(start<0 || end<0 || !html.slice(start,end).includes('function ubeAction('))throw Error('기존 영상 영역을 찾지 못했습니다.');
  if(html.includes('id="ulbd-window-style"'))throw Error('이미 수정된 슬라이드입니다.');
  const css='<style id="ulbd-window-style">'+extraCSS+'</style>';
  const output=html.slice(0,start).replace('</head>',css+'</head>')+mediaBlock+'\n'+html.slice(end);
  if(!output.includes('function ulbdCarve(')||!output.includes('신경근·마미 신경')||!output.includes(css)||!output.includes(html.slice(a,b))||!output.endsWith(html.slice(end))) throw Error('원본 대조에 실패했습니다.');
  return output;
}

const originalUrl = 'https://spine.camilo0205.workers.dev/';
const digest = s => createHash('sha256').update(s).digest('hex');
const bundle = await readFile(new URL('./UBE-ULBD.html', import.meta.url), 'utf8');
const block = bundle.match(/<script id="media-engine">([\s\S]*?)<\/script>/)?.[1].trim();
const css = bundle.match(/<style id="extra-style">([\s\S]*?)<\/style>/)?.[1].trim();
if (!block || !css) throw Error('Missing local UBE components');
async function source() {
  if (process.argv[2]) return readFile(process.argv[2], 'utf8');
  const response = await fetch(originalUrl, {redirect:'error', cache:'no-store',signal:AbortSignal.timeout(30000)});
  if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw Error('Unexpected response from spine worker');
  return response.text();
}
const input = await source();
const result = applyUBESpine(input, block, css);
for (const match of result.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
  if (!/application\/|type=["']module|\bsrc=/.test(match[1])) new Script(match[2]);
}
const directory = resolve('spine-release-' + digest(result).slice(0, 10));
await mkdir(directory, { recursive: true });
const path = join(directory,'index.html');
await writeFile(path,result,{encoding:'utf8',flag:'wx'});
if(digest(await readFile(path))!==digest(result)) throw Error('Readback mismatch');
console.log(JSON.stringify({source:process.argv[2]||originalUrl,sourceSHA256:digest(input),path,sha256:digest(result),slides:54,modified:[15,21]}, null, 2));
