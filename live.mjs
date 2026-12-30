// Every article page of the live site as it is: does the new page show, and what goes wrong where it does not
import puppeteer from 'puppeteer-core';import fs from 'fs';
fs.mkdirSync('pictures',{recursive:true});const S='https://journals.panorama-sg.com',PART=+process.argv[2]||0,N=6,log=[];
const A=JSON.parse(fs.readFileSync('designs/articles.json','utf8')).filter((x,i)=>i%N===PART);
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],protocolTimeout:30000});let shots=0;
const one=async a=>{const p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,260)));p.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load|CORS|Mixed/.test(m.text()))errs.push('console '+m.text().slice(0,200))});
 try{await p.evaluateOnNewDocument(()=>{const o=console.error;console.error=(...x)=>o(...x.map(e=>e&&e.stack||e))});await p.setRequestInterception(true);p.on('request',q=>['image','media'].includes(q.resourceType())&&!0?q.abort():q.continue());
 await p.setViewport({width:1440,height:900});const r=await p.goto(S+'/'+a,{waitUntil:'domcontentloaded',timeout:30000});let o;for(let i=0;i<24;i++){await new Promise(r=>setTimeout(r,250));o=await p.evaluate(()=>({on:!!document.querySelector('.psg-article'),done:!!document.body.dataset.psgDetails,js:(document.querySelector('#psg-details-script')||{}).src||'inline',data:(document.querySelector('#psg-page-data')||{}).textContent||'',title:document.title.slice(0,50),names:document.querySelectorAll('.psg-author').length,entries:document.querySelectorAll('.author-entry').length}));if(o.on)break}
 let w='none';try{w=JSON.stringify(JSON.parse(o.data).works).slice(0,160)}catch(e){w='bad data '+o.data.slice(0,80)}
 log.push((o.on?'new ':'OLD ')+a+' http '+r.status()+' '+JSON.stringify({...o,data:undefined,js:o.js.split('/').pop()})+(o.on?'':' works '+w)+(errs.length?' ERR '+JSON.stringify([...new Set(errs)].slice(0,2)):''));
 if(!o.on&&shots++<2)await p.screenshot({path:'pictures/old-'+a.replace(/\W+/g,'-')+'.jpg',type:'jpeg',quality:60});}catch(e){log.push('FAIL '+a+' '+String(e).slice(0,120))}await p.close().catch(()=>{});};
await Promise.all([0,1,2].map(async()=>{while(A.length)await one(A.shift())}));await b.close();fs.writeFileSync('pictures/live'+PART+'.txt',log.join('\n')+'\n');
