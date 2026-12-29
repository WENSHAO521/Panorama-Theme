// Opens the reader in Chrome with both versions of pdf.js that OJS 3.5 ships, checks it and takes pictures.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import puppeteer from 'puppeteer-core';
const root=path.resolve('site'),out=path.resolve('pictures');fs.mkdirSync(out,{recursive:true});
const type={html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',css:'text/css',pdf:'application/pdf',jpg:'image/jpeg',svg:'image/svg+xml',json:'application/json',wasm:'application/wasm',gif:'image/gif'};
let slow=0;
function serve(viewer,port){return http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);const m='/plugins/generic/pdfJsViewer/';
  const f=u.startsWith(m)?path.join(path.resolve(viewer),u.slice(m.length)):path.join(root,u);
  setTimeout(()=>fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':type[f.split('.').pop()]||'application/octet-stream','cache-control':'max-age=600'});r.end(e?'':b);}),slow);}).listen(port);}
serve('v6',8061);serve('v4',8041);
const browser=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--lang=en']});
const log=[];let bad=0;function ok(c,t){log.push((c?'ok   ':'FAIL ')+t);if(!c)bad++;console.log(log.at(-1));}
const D={width:1440,height:900},M={width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function open(port,url,vp,opts={}){
  const c=await browser.createBrowserContext(),p=await c.newPage();await p.setViewport(vp);p.errors=[];
  p.on('pageerror',e=>p.errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')p.errors.push(m.text());});
  if(opts.kept)await p.evaluateOnNewDocument(k=>localStorage.setItem('psg-viewer',k),JSON.stringify(opts.kept));
  await p.goto(`http://localhost:${port}/index.php/${url}`,{waitUntil:'load'});if(!opts.now)await ready(p);return p;}
async function ready(p){await p.waitForFunction(()=>{const f=document.querySelector('iframe');const A=f.contentWindow.PDFViewerApplication;return A&&A.pagesCount>0&&f.contentDocument.querySelector('.page canvas')&&!document.querySelector('.is-waiting');},{timeout:25000});await sleep(900);}
const shot=(p,n)=>p.screenshot({path:`${out}/${n}.png`});
const tab=(p,k)=>p.evaluate(k=>document.querySelector(`[aria-controls=psg-${k}]`).click(),k);
const inner=(p,f,...a)=>p.evaluate(`(${f})(document.querySelector('iframe').contentWindow,${JSON.stringify(a)})`);
const toolbar=p=>inner(p,w=>{const t=w.document.querySelector('.toolbar');return !!t&&w.getComputedStyle(t).display!=='none';});
const only=process.env.ONLY;

for(const [v,port] of [['6.4',8061],['4.10',8041]]){
  let p=await open(port,'silence/article/view/old-pdf.html',D);log.push(`     ${v} old reader: toolbar of pdf.js visible = ${await toolbar(p)}`);await shot(p,`old-desktop-${v}`);await p.close();
  p=await open(port,'silence/article/view/pdf.html',D);
  ok(!(await toolbar(p)),`${v} toolbar of pdf.js hidden`);
  ok(!p.errors.filter(e=>!/404|favicon/.test(e)).length,`${v} no script errors ${p.errors.filter(e=>!/404|favicon/.test(e)).slice(0,3).join(' | ')}`);
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.psg-by')).display!=='none'&&/Gal, Brendan/.test(document.querySelector('.psg-by').textContent)),`${v} authors from the page data`);
  ok(await p.evaluate(()=>document.fonts.check('16px "PSG Serif"')&&[...document.fonts].some(f=>f.family.includes('PSG Serif')&&f.status==='loaded')),`${v} journal fonts loaded`);
  await shot(p,`new-desktop-${v}`);
  ok(await p.evaluate(()=>document.querySelector('.psg-outline [aria-current]')!==null),`${v} a section is marked`);
  await p.evaluate(()=>[...document.querySelectorAll('.psg-outline button')].find(b=>/^6\.2/.test(b.textContent)).click());await sleep(1200);
  ok(await inner(p,w=>w.PDFViewerApplication.page)===9,`${v} outline goes to page 9`);
  ok(/^6\.2/.test(await p.evaluate(()=>document.querySelector('.psg-outline [aria-current]')?.textContent||'')),`${v} outline marks 6.2: ${await p.evaluate(()=>document.querySelector('.psg-outline [aria-current]')?.textContent)}`);
  await shot(p,`new-desktop-scrolled-${v}`);
  ok(parseFloat(await p.evaluate(()=>document.querySelector('.psg-progress i').style.transform.slice(7)))>.5,`${v} progress line moves`);
  await tab(p,'pages');await sleep(2500);await shot(p,`new-pages-${v}`);
  ok(await p.evaluate(()=>{const c=document.querySelector('.psg-pages [aria-current] canvas');if(!c||c.width!==300)return false;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let k=0;for(let i=0;i<d.length;i+=4)if(d[i]<120)k++;return k>200;}),`${v} page pictures are drawn`);
  ok(await inner(p,w=>{const n=w.PDFViewerApplication.pdfViewer.getPageView(8).div;return n.style.backgroundImage.startsWith('url(')&&!w.document.querySelector('.loadingIcon:not(.x)')||n.style.backgroundImage.startsWith('url(');}),`${v} page keeps a small picture behind it`);
  await p.keyboard.down('Control');await p.keyboard.press('f');await p.keyboard.up('Control');await sleep(200);
  ok(await p.evaluate(()=>document.activeElement.type==='search'),`${v} Ctrl+F opens the search`);
  await p.keyboard.type('type-stable');await sleep(1800);
  const n=await p.evaluate(()=>({t:document.querySelector('.psg-find output').textContent,n:document.querySelectorAll('.psg-hits button').length,m:document.querySelector('.psg-hits mark')?.textContent}));
  ok(n.n>1&&/of/.test(n.t),`${v} search list ${JSON.stringify(n)}`);await shot(p,`new-search-${v}`);
  for(const i of [n.n-1,1,Math.floor(n.n/2)]){const at=await p.evaluate(i=>{const b=document.querySelectorAll('.psg-hits button')[i];b.click();return b.dataset.at;},i);await sleep(1600);
    const sel=await inner(p,w=>{const s=w.PDFViewerApplication.findController.selected;return s.pageIdx+'.'+s.matchIdx;});
    ok(sel===at&&await p.evaluate(()=>document.querySelector('.psg-hits [aria-current]')?.dataset.at)===at,`${v} hit ${i+1} is selected (${at}, got ${sel})`);}
  await p.keyboard.press('Escape');
  await tab(p,'refs');await sleep(300);await shot(p,`new-references-${v}`);ok(await p.evaluate(()=>document.querySelectorAll('.psg-refs li').length)===5,`${v} references`);
  await tab(p,'info');await sleep(400);await shot(p,`new-details-${v}`);ok(await p.evaluate(()=>/CC BY 4\.0/.test(document.querySelector('#psg-info').textContent)&&/465–478/.test(document.querySelector('#psg-info').textContent)),`${v} details`);
  await tab(p,'cite');await sleep(300);await shot(p,`new-cite-${v}`);ok(await p.evaluate(()=>[...document.querySelectorAll('.psg-ways>*')].map(x=>x.textContent).join('|'))==='Copy citation|Copy DOI link|RIS|BibTeX',`${v} cite: ${await p.evaluate(()=>[...document.querySelectorAll('.psg-ways>*')].map(x=>x.textContent).join('|'))}`);
  await p.evaluate(()=>document.querySelector('[aria-controls=psg-menu]').click());await sleep(200);await shot(p,`new-menu-${v}`);
  const press=t=>p.evaluate(t=>[...document.querySelectorAll('.psg-menu button')].find(b=>b.textContent===t).click(),t);
  await press('Two pages');await sleep(1200);ok(await inner(p,w=>w.PDFViewerApplication.pdfViewer.spreadMode)===1,`${v} two pages`);
  await press('Dark background');await sleep(900);await p.keyboard.press('Escape');await sleep(300);await shot(p,`new-dark-two-${v}`);
  ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('psg-viewer')).dark)===true,`${v} dark is remembered`);
  await p.close();
  p=await open(port,'silence/article/view/pdf.html',M);await shot(p,`new-phone-${v}`);
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${v} phone: nothing wider than the screen`);
  const small=await p.evaluate(()=>[...document.querySelectorAll('.header_view a,.header_view button,.psg-spine button')].filter(b=>b.offsetParent&&(b.offsetWidth<40||b.offsetHeight<38)).map(b=>b.className+b.offsetWidth+'x'+b.offsetHeight));ok(!small.length,`${v} phone: large enough to touch ${small}`);
  await tab(p,'outline');await sleep(500);await shot(p,`new-phone-contents-${v}`);
  await p.touchscreen.tap(200,100);await sleep(300);ok(await p.evaluate(()=>document.querySelector('.psg-panel').hidden),`${v} phone: a tap beside the panel closes it`);
  await tab(p,'pages');await sleep(1500);await shot(p,`new-phone-pages-${v}`);await tab(p,'find');await p.keyboard.type('trace tree');await sleep(1800);await shot(p,`new-phone-search-${v}`);
  await p.evaluate(()=>document.querySelectorAll('.psg-hits button')[5].click());await sleep(1500);await shot(p,`new-phone-hit-${v}`);
  await p.evaluate(()=>document.querySelector('[aria-controls=psg-menu]').click());await sleep(300);await shot(p,`new-phone-menu-${v}`);
  await p.close();
  p=await open(port,'silence/article/view/old-pdf.html',M);await shot(p,`old-phone-${v}`);await p.close();
  p=await open(port,'silence/article/view/plain.html',D);await shot(p,`new-plain-notice-${v}`);ok(await p.evaluate(()=>document.querySelector('[aria-controls=psg-outline]').hidden&&!document.querySelector('#psg-info').hidden),`${v} no contents in the file: details are shown`);await p.close();
  p=await open(port,'silence/article/view/broken.html',D,{now:true});await sleep(3500);await shot(p,`new-broken-${v}`);ok(await p.evaluate(()=>!!document.querySelector('.psg-wait a')),`${v} broken file: message with a download`);await p.close();
}
for(const [j,f] of [['silence','zh_Hant-pdf'],['silence','zh_Hans-pdf'],['cropt','pdf'],['healthnexus','pdf']]){const p=await open(8061,`${j}/article/view/${f}.html`,D);await shot(p,`new-${j}-${f}`);await p.close();}
{const p=await open(8061,'silence/article/view/zh_Hant-pdf.html',M);await tab(p,'info');await sleep(500);await shot(p,'new-phone-zh_Hant-details');await p.close();}
{const p=await open(8061,'silence/article/view/pdf.html',{width:820,height:1100});await shot(p,'new-tablet');await p.close();}
{const p=await open(8061,'silence/article/view/pdf.html',{width:1100,height:700});await shot(p,'new-small-laptop');await p.close();}
{const p=await open(8061,'silence/article/view/html.html',D,{now:true});await sleep(900);await shot(p,'new-html-file');await p.close();}
{const p=await open(8061,'silence/article/view/pdf.html',D,{kept:{panel:false,dark:true}});await shot(p,'new-dark-closed');ok(await p.evaluate(()=>document.querySelector('.psg-panel').hidden),'a closed panel stays closed');
 /* keyboard: every control can be reached and shows where the focus is */
 const seen=[];await p.evaluate(()=>document.activeElement.blur());for(let i=0;i<24;i++){await p.keyboard.press('Tab');seen.push(await p.evaluate(()=>{const a=document.activeElement;return (a.getAttribute('aria-label')||a.textContent||a.tagName).trim().slice(0,24)+(getComputedStyle(a).outlineStyle==='none'&&a.tagName!=='IFRAME'?' (no focus ring)':'');}));if(seen.at(-1).startsWith('IFRAME')||seen.at(-1)==='')break;}
 log.push('     tab order: '+seen.join(' > '));ok(!seen.some(s=>/no focus ring/.test(s)),'focus is always visible');await p.close();}
/* what is on the screen while the page opens */
for(const f of ['old-pdf','pdf']){for(const [v,port] of [['6.4',8061],['4.10',8041]]){
  slow=60;const p=await (await browser.createBrowserContext()).newPage();await p.setViewport(D);const c=await p.createCDPSession();const frames=[];const t0=Date.now();
  c.on('Page.screencastFrame',e=>{frames.push([Date.now()-t0,e.data]);c.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});});
  await c.send('Page.startScreencast',{format:'jpeg',quality:60,maxWidth:720,maxHeight:450,everyNthFrame:1});
  await p.goto(`http://localhost:${port}/index.php/silence/article/view/${f}.html`,{waitUntil:'load'});await sleep(5000);await c.send('Page.stopScreencast');
  const dir=`${out}/opening-${f}-${v}`;fs.mkdirSync(dir,{recursive:true});frames.forEach(([t,b],i)=>{if(i<40)fs.writeFileSync(`${dir}/${String(i).padStart(2,'0')}-${t}ms.jpg`,Buffer.from(b,'base64'));});log.push(`     opening ${f} ${v}: ${frames.length} frames`);slow=0;await p.close();}}
fs.writeFileSync(`${out}/results.txt`,log.join('\n')+`\n${bad} failed\n`);await browser.close();process.exit(0);
