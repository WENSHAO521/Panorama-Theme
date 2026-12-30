// The live site as installed: every article page; the last part looks at the other pages
import puppeteer from 'puppeteer-core';import fs from 'fs';
fs.mkdirSync('pictures',{recursive:true});const S='https://journals.panorama-sg.com',PART=+process.argv[2]||0,N=6,log=[];
const ALL=JSON.parse(fs.readFileSync('designs/articles.json','utf8')),JS=[...new Set(ALL.map(a=>a.split('/')[0]))];
const A=PART<N?ALL.filter((x,i)=>i%N===PART):JS.flatMap(j=>[j,j+'/issue/archive',j+'/issue/current',j+'/announcement',j+'/about']);
const BAD="if(revised)notice(main,'Correction'",GOOD="if(corrected&&shown&&shown===latest&&shown!==first)notice(main,'Correction'",files={};let fixed=0;
const file=u=>files[u]||=fetch(u).then(r=>r.text()).then(t=>{if(t.includes(BAD)){fixed++;t=t.replace(BAD,GOOD)}return t}).catch(e=>{delete files[u];return null});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],protocolTimeout:30000}),seen=new Set(A),vers=[];let shots=0;
const one=async a=>{const isArt=a.includes('/article/'),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e.stack||e).slice(0,260)));p.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load|CORS|Mixed/.test(m.text()))errs.push('console '+m.text().slice(0,200))});
 try{await p.evaluateOnNewDocument(()=>{const o=console.error;console.error=(...x)=>o(...x.map(e=>e&&e.stack||e))});await p.setRequestInterception(true);
 p.on('request',async q=>{try{if(['image','media'].includes(q.resourceType())&&shots>1)return await q.abort();if(0){const t=await file(q.url());if(t!=null)return await q.respond({status:200,contentType:'text/javascript; charset=utf-8',body:t})}await q.continue()}catch(e){}});
 await p.setViewport({width:1440,height:900});const r=await p.goto(S+'/'+a,{waitUntil:'domcontentloaded',timeout:30000});let o;
 for(let i=0;i<24;i++){await new Promise(r=>setTimeout(r,250));o=await p.evaluate(()=>({on:!!document.querySelector('.psg-article'),names:document.querySelectorAll('.psg-author').length,entries:document.querySelectorAll('.author-entry').length,v:[...document.querySelectorAll('a[href*="/version/"]')].map(x=>x.getAttribute('href').replace(/^https?:\/\/[^/]+\//,'').replace(/^index\.php\//,'')).filter(h=>/article\/view\/\d+\/version\/\d+$/.test(h)),n:[...document.querySelectorAll('.psg-notice')].map(x=>x.innerText.replace(/\s+/g,' ').slice(0,110)),pop:document.querySelectorAll('.psg-popular li').length,due:[...document.querySelectorAll('.psg-due')].map(x=>x.innerText.trim().slice(0,60)),old:/if\(revised\)notice/.test(document.documentElement.innerHTML),title:document.title.slice(0,40)}));if(o.on||!isArt&&i>5)break}
 for(const h of o.v)if(!seen.has(h)){seen.add(h);vers.push(h)}
 let panel='';if(isArt&&o.on){panel=await p.evaluate(async()=>{const x=document.querySelector('button.psg-author,.psg-author[role=button],.psg-author button');if(!x)return 'no bio';x.click();await new Promise(r=>setTimeout(r,500));return document.querySelector('dialog[open],:popover-open')?'panel':'PANEL MISSING'})}
 if(isArt&&o.on&&shots<2){shots++;await p.evaluate(()=>document.querySelector('dialog[open]')?.close?.());await new Promise(r=>setTimeout(r,600));await p.screenshot({path:'pictures/site-'+a.replace(/\W+/g,'-')+'.jpg',type:'jpeg',quality:65})}
 if(a==='grhas'){await p.evaluate(()=>document.querySelector('.psg-popular')?.scrollIntoView());await new Promise(r=>setTimeout(r,1200));await p.screenshot({path:'pictures/live-grhas-home.jpg',type:'jpeg',quality:70})}
 await p.setViewport({width:390,height:844});await new Promise(r=>setTimeout(r,250));const wide=await p.evaluate(()=>document.documentElement.scrollWidth);
 log.push((isArt?o.on?'new ':'OLD ':'page ')+a+' '+r.status()+' '+panel+(wide>391?' WIDE '+wide:'')+(o.pop?' POPULAR '+o.pop:'')+(o.due.length?' DUE '+JSON.stringify([...new Set(o.due)]):'')+(o.n.length?' NOTICE '+JSON.stringify(o.n):'')+(errs.length?' ERR '+JSON.stringify([...new Set(errs)].slice(0,2)):''));
 }catch(e){log.push('FAIL '+a+' '+String(e).slice(0,120));const k='again '+a;if(!seen.has(k)){seen.add(k);A.push(a)}}await p.close().catch(()=>{});};
const save=()=>fs.writeFileSync('pictures/site'+PART+'.txt','scripts corrected '+fixed+'\n'+log.join('\n')+'\n');
await Promise.all([0,1,2].map(async()=>{while(A.length||vers.length){await one(A.shift()||vers.shift());save()}}));await b.close();save();
