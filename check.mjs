import puppeteer from 'puppeteer-core';import fs from 'fs';
const D=JSON.parse(fs.readFileSync('designs/d.json','utf8')),X=JSON.parse(fs.readFileSync('designs/data.json','utf8')),S='https://journals.panorama-sg.com',log=[];fs.mkdirSync('pictures',{recursive:true});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],protocolTimeout:40000});
const run=async([path,w,name,act])=>{const key=path.split('/')[1].toLowerCase(),p=await b.newPage();await p.setViewport({width:w,height:w<500?800:900});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
 await p.setRequestInterception(true);
 p.on('request',async q=>{try{if(q.isNavigationRequest()&&q.frame()===p.mainFrame()){const r=await fetch(q.url(),{headers:{'user-agent':await b.userAgent()}});let h=await r.text(),n=0;
   h=h.replace(/<link[^>]*id="psg-details"[^>]*>/,()=>{n++;return '<style id="psg-details">'+D[key].css+'</style>'}).replace(/<script id="psg-details-script"[^>]*><\/script>/,()=>{n++;return '<script id="psg-details-script">'+D[key].js+'</scr'+'ipt>'});
   const due=X.due[key]||{},put=d=>{if(path.split('/').length===2){d.popular=X.home[key]||[];(d.news||[]).forEach(i=>{const t=due[(i.href.match(/view\/(\d+)/)||[])[1]];if(t)i.deadline=t})}if(/announcement/.test(path))d.deadlines=due;const a=X.art[(path.match(/^\/(\w+)\/article\/view\/(\d+)/)||[]).slice(1).join('/')];if(a)d.works=a;return JSON.stringify(d).replace(/</g,'\\u003c')};
   if(/id="psg-page-data"/.test(h))h=h.replace(/(id="psg-page-data">)([^<]*)/,(m,a,c)=>a+put(JSON.parse(c)));else h=h.replace('</head>',()=>'<script type="application/json" id="psg-page-data">'+put({})+'</scr'+'ipt></head>');
   log.push(name+' http '+r.status+' swapped '+n);return q.respond({status:r.status,contentType:'text/html; charset=utf-8',body:h});}q.continue();}catch(e){log.push(name+' '+e);q.abort();}});
 await p.goto(S+path,{waitUntil:'load',timeout:45000}).catch(e=>log.push(name+' '+e.message));await new Promise(r=>setTimeout(r,2500));
 if(act){try{await p.evaluate(act)}catch(e){log.push(name+' act '+e)}await new Promise(r=>setTimeout(r,500))}
 const o=await p.evaluate(()=>({popular:document.querySelectorAll('.psg-popular li').length,due:[...document.querySelectorAll('.psg-due')].map(e=>e.textContent),open:document.querySelectorAll('.psg-author-open').length,names:document.querySelectorAll('.psg-author').length,works:document.querySelectorAll('.psg-bio-works a').length,over:document.documentElement.scrollWidth-innerWidth}));
 log.push(name+' '+JSON.stringify(o)+' errors '+JSON.stringify([...new Set(errs)].slice(0,3)));await p.screenshot({path:'pictures/'+name+'.jpg',type:'jpeg',quality:75,fullPage:path.split('/').length===2}).catch(e=>log.push(name+' '+e));await p.close();};
const open="document.querySelectorAll('.psg-author-open')[0].click()";
const L=[['/afs',1440,'afs'],['/afs',390,'afs-phone'],['/csgs',1440,'csgs'],['/healthnexus',1440,'healthnexus'],['/cropt',1440,'cropt'],['/Resonance',1440,'resonance'],['/Resonance',390,'resonance-phone'],['/grhas',1440,'grhas'],['/pemr',1440,'pemr'],
 ['/afs/announcement',1440,'afs-news'],['/afs/announcement',390,'afs-news-phone'],['/afs/announcement/view/133',1440,'afs-call'],['/grhas/announcement/view/112',1440,'grhas-call'],['/healthnexus/announcement/view/75',390,'health-call-phone'],
 ['/Resonance/article/view/360',1440,'resonance-author',open],['/pemr/article/view/100',1440,'pemr-author',open],['/healthnexus/article/view/348',390,'health-author-phone',open],['/cropt/article/view/317',1440,'cropt-author',open]];
await Promise.all([0,1,2].map(async()=>{while(L.length)await run(L.shift())}));await b.close();
const v=await (await fetch(S+'/Silence/article/view/251/175')).text();fs.writeFileSync('pictures/reader.html',v.slice(0,30000));
fs.writeFileSync('pictures/log.txt',log.join('\n'));console.log(log.join('\n'));
