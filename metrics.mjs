// Every journal's live home page with the new metrics code and styles put in, wide and narrow
import puppeteer from 'puppeteer-core';import fs from 'fs';
fs.mkdirSync('pictures',{recursive:true});const M=JSON.parse(fs.readFileSync('designs/metrics.json','utf8')),S='https://journals.panorama-sg.com/',PART=+process.argv[2]||0,log=[];
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],protocolTimeout:30000});
for(const j of Object.keys(M.css).filter((x,i)=>i%4===PART)){const p=await b.newPage(),errs=[];let swapped=0;p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 try{await p.setRequestInterception(true);p.on('request',async q=>{try{if(/\/panorama\/[0-9a-f]+\.js/.test(q.url())){let t=await(await fetch(q.url())).text();if(t.includes(M.old)){swapped++;t=t.replace(M.old,()=>M.new)}return await q.respond({status:200,contentType:'text/javascript; charset=utf-8',body:t})}
   if(q.isNavigationRequest()&&q.frame()===p.mainFrame()){const r=await fetch(q.url(),{headers:{'user-agent':await b.userAgent()}});let h=await r.text();if(h.includes(M.old)){swapped++;h=h.replace(M.old,()=>M.new)}h=h.replace(/<link[^>]*id="psg-details"[^>]*>/,()=>{swapped+=10;return '<style id="psg-details">'+M.css[j]+'</style>'});return await q.respond({status:r.status,contentType:'text/html; charset=utf-8',body:h})}await q.continue()}catch(e){}});
 await p.setViewport({width:1440,height:900});await p.goto(S+j,{waitUntil:'domcontentloaded',timeout:30000});
 for(let i=0;i<32;i++){await new Promise(r=>setTimeout(r,250));if(await p.evaluate(()=>!!document.querySelector('.psg-metrics-note')))break}
 for(const w of [1440,1024,390]){await p.setViewport({width:w,height:900});await new Promise(r=>setTimeout(r,500));
  const o=await p.evaluate(()=>{const n=document.querySelector('.afs-metrics,.pn-metrics');if(!n)return null;const box=n.closest('.afs-overview')||n,r=box.getBoundingClientRect();return{items:[...n.querySelectorAll('.afs-metric,.jc-posi-stat')].map(e=>e.innerText.replace(/\s+/g,' ')),notes:[...n.querySelectorAll('.psg-metrics-note')].map(e=>e.innerText),h:Math.round(r.height),out:[...n.querySelectorAll('strong,p,.afs-metrics-link,.afs-metric-label,.jc-posi-stat-label')].filter(e=>{const q=e.getBoundingClientRect();return q.width&&(q.right>r.right+1||q.left<r.left-1)}).length,wide:document.documentElement.scrollWidth-innerWidth,y:r.top+scrollY,x:r.left,w:r.width}});
  log.push(j+' '+w+' swapped '+swapped+' '+(w===1440?JSON.stringify(o):o&&JSON.stringify({n:o.items.length,notes:o.notes.length,h:o.h,out:o.out,wide:o.wide})));
  if(o&&o.h>10&&w!==1024)await p.screenshot({path:'pictures/m-'+j+'-'+w+'.jpg',type:'jpeg',quality:80,clip:{x:Math.max(0,o.x),y:o.y,width:o.w,height:o.h}})}
 if(errs.length)log.push(j+' ERR '+JSON.stringify([...new Set(errs)].slice(0,2)))}catch(e){log.push(j+' FAIL '+String(e).slice(0,160))}await p.close();fs.writeFileSync('pictures/metrics'+PART+'.txt',log.join('\n')+'\n')}
await b.close();
