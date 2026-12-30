// The reader on a phone, the keys, and leaving the pop-up
import puppeteer from 'puppeteer-core';import fs from 'fs';
const R=JSON.parse(fs.readFileSync('designs/readers.json','utf8')),S='https://journals.panorama-sg.com',log=[];fs.mkdirSync('pictures',{recursive:true});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],protocolTimeout:30000}),wait=t=>new Promise(r=>setTimeout(r,t)),PART=+process.argv[2]||0;
for(const [a,width,height,name] of [['csgs/article/view/274',390,800,'phone'],['csgs/article/view/274',1440,900,'desk'],['tts/article/view/298',1440,900,'tts']].filter((x,i)=>i===PART)){const key=a.split('/')[0],p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 const h=await (await fetch(S+'/'+a)).text(),u=(h.match(new RegExp('href="('+S+'/'+a+'/\\d+)"','i'))||[])[1];await p.setViewport({width,height});await p.setRequestInterception(true);
 p.on('request',async q=>{if(q.isNavigationRequest()&&q.frame()===p.mainFrame()){let t=await (await fetch(q.url())).text();const i=t.indexOf('<!-- PSG file viewer'),k=t.indexOf('</script>',t.indexOf('<script',t.indexOf('id="psg-viewer"',i)))+9;t=t.slice(0,i)+R[key]+t.slice(k);return q.respond({status:200,contentType:'text/html; charset=utf-8',body:t})}q.continue()});
 await p.goto(u,{waitUntil:'load',timeout:45000});await p.waitForFunction(()=>{const f=document.querySelector('iframe'),w=f&&f.contentWindow;return w&&w.PDFViewerApplication&&w.PDFViewerApplication.pdfDocument&&w.document.querySelector('.textLayer')},{timeout:25000});await wait(1200);
 const F=()=>p.frames().find(f=>f!==p.mainFrame()&&/pdf|viewer/i.test(f.url())),has=()=>p.evaluate(()=>!!document.querySelector('.psg-note'));
 if(name==='tts'){log.push('tts outline '+await p.evaluate(async()=>{const A=document.querySelector('iframe').contentWindow.PDFViewerApplication,l=[...document.querySelectorAll('.psg-outline button')],x=l[l.length-1];if(!x)return'none';const a=A.page;x.click();await new Promise(r=>setTimeout(r,800));return a+' to '+A.page+' '+x.textContent}));}
 else{
 await p.evaluate(()=>{document.querySelector('iframe').contentWindow.PDFViewerApplication.page=2});await wait(1800);
 const spot=async()=>{const r=await F().evaluate(()=>{const l=[...document.querySelectorAll('.page[data-page-number="2"] .annotationLayer a')].filter(x=>!/^https?:/.test(x.getAttribute('href')))[0];l.scrollIntoView({block:'center'});const c=l.getBoundingClientRect();return[c.left+c.width/2,c.top+c.height/2]});await wait(300);const o=await p.evaluate(()=>{const c=document.querySelector('iframe').getBoundingClientRect();return[c.left,c.top]});return[r[0]+o[0],r[1]+o[1]]};
 let [x,y]=await spot();await p.mouse.click(x,y);await wait(700);log.push(name+' a real click opens it '+await has());await p.screenshot({path:'pictures/reader-'+name+'.jpg',type:'jpeg',quality:85});
 log.push('  box '+JSON.stringify(await p.evaluate(()=>{const c=document.querySelector('.psg-note').getBoundingClientRect();return[c.left,c.top,c.right,c.bottom].map(Math.round).concat(innerWidth,innerHeight)})));
 await p.keyboard.press('Escape');await wait(200);log.push('  Escape closes it '+!(await has()));
 await p.mouse.click(x,y);await wait(500);await p.click('.psg-note-x');await wait(200);log.push('  the cross closes it '+!(await has()));
 await p.mouse.click(x,y);await wait(500);await p.mouse.move(x,y-120);await p.mouse.wheel({deltaY:300});await wait(500);log.push('  scrolling closes it '+!(await has()));
 [x,y]=await spot();await p.mouse.click(x,y);await wait(500);const at=await p.evaluate(()=>document.querySelector('iframe').contentWindow.PDFViewerApplication.page);await p.click('.psg-note-go');await wait(1200);log.push('  Go to reference '+at+' to '+await p.evaluate(()=>document.querySelector('iframe').contentWindow.PDFViewerApplication.page)+', closed '+!(await has()));
 if(name==='desk'){await p.evaluate(()=>{document.body.classList.add('psg-dark');document.querySelector('iframe').contentWindow.PDFViewerApplication.page=2});await wait(1200);[x,y]=await spot();await p.mouse.click(x,y);await wait(500);await p.screenshot({path:'pictures/reader-dark.jpg',type:'jpeg',quality:85});}
 }
 log.push('  errors '+JSON.stringify(errs));await p.close();}
await b.close();fs.writeFileSync('pictures/phone'+PART+'.txt',log.join('\n'));
