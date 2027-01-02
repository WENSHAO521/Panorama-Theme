// Text that is hard to read on the site's own information pages, and the markup of every table heading there
import puppeteer from 'puppeteer-core';import fs from 'fs';
fs.mkdirSync('pictures',{recursive:true});const S='https://journals.panorama-sg.com/',PART=+process.argv[2]||0,N=6,log=[],wait=t=>new Promise(r=>setTimeout(r,t));
const X=fs.existsSync('designs/tables.json')?JSON.parse(fs.readFileSync('designs/tables.json','utf8')):null,files={};let sw=0;
const file=u=>files[u]||=fetch(u).then(r=>r.text()).then(t=>{for(const [o,n] of X.swap)if(t.includes(o)){sw++;t=t.replace(o,()=>n)}return t}).catch(()=>{delete files[u];return null});
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox'],protocolTimeout:30000});let shots=0;
const scan=()=>{const P=s=>{const m=(s||'').match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]},L=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
 const bg=e=>{for(;e;e=e.parentElement){const s=getComputedStyle(e);if(s.backgroundImage!=='none')return null;const c=P(s.backgroundColor);if(c.length<4||c[3]>.95)return c}return[255,255,255]};
 const out=[];for(const e of document.querySelectorAll('.psg-text *, .psg-prose *')){if(!e.offsetWidth||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;const g=bg(e);if(!g)continue;const s=getComputedStyle(e),a=L(P(s.color)),z=L(g),r=(Math.max(a,z)+.05)/(Math.min(a,z)+.05);if(r<4.5)out.push(r.toFixed(1)+' '+e.tagName+(e.closest('th')?' in TH':'')+' "'+e.textContent.trim().slice(0,30)+'" '+s.color+' on '+g.join(','))}
 const t=[...document.querySelectorAll('.psg-text table')].map(t=>{const h=t.querySelector('th'),r=t.querySelector('thead,tr');return'<'+(t.getAttribute('class')||'')+'|'+(t.getAttribute('style')||'')+'> row['+(r?r.tagName+' '+(r.className||'')+' '+(r.getAttribute('style')||'')+' / '+(r.querySelector('tr')?.getAttribute('style')||''):'')+'] th['+(h?(h.className||'')+' '+(h.getAttribute('style')||'')+' bg '+getComputedStyle(h).backgroundColor+' '+getComputedStyle(h).color:'')+']'});
 return{out,t,n:document.querySelectorAll('.psg-text').length}};

if(PART===0){const p=await b.newPage();await p.setContent('<style>.psg-text p,.psg-text th,.psg-text div{color:#222}</style><main class=psg-text><div id=a style="background:#000">Dark <span id=b style="background:#fff">light part</span> <b id=c>bold</b></div><table><tr><th id=d style="background:#183050">Head</th><th id=e style="background:rgba(0,0,0,.5)">See-through</th></tr></table><p id=f>Plain</p></main>');
 const body=X.swap[0][1].slice(X.swap[0][1].indexOf('function lighten'));const fn=body.slice(0,body.indexOf('\n  }')+4);
 log.push('sample '+await p.evaluate(fn=>{new Function(fn+';lighten(document.querySelector("main"))')();return'abcdef'.split('').map(i=>i+' '+getComputedStyle(document.getElementById(i)).color).join(' | ')},fn));await p.close()}
const L=JSON.parse(fs.readFileSync('designs/infopages.json','utf8')).filter((x,i)=>i%12===PART),again={};
const one=async u=>{const p=await b.newPage();try{if(X){await p.setRequestInterception(true);p.on('request',async q=>{try{if(/\/panorama\/[0-9a-f]+\.(css|js)/.test(q.url())){const t=await file(q.url());if(t!=null)return await q.respond({status:200,contentType:/\.css/.test(q.url())?'text/css; charset=utf-8':'text/javascript; charset=utf-8',headers:{'access-control-allow-origin':'*'},body:t})}await q.continue()}catch(e){}})}
 await p.setViewport({width:1280,height:900});await p.goto(S+u,{waitUntil:'domcontentloaded',timeout:20000});await p.waitForFunction(()=>document.querySelector('.psg-text'),{timeout:6000}).catch(()=>{});await wait(500);
 const o=await p.evaluate(scan);log.push((o.out.length?'LOW ':'ok ')+u+' '+o.n+' | '+o.out.slice(0,12).join(' ; '));
 if(/Resonance\/publication-information|resonance\/publication-information|jesa\/publication-timeline|csgs\/peer-review-process/i.test(u)){const h=await p.$('.psg-text [style*="255, 255, 255"]');if(h){await h.evaluate(e=>e.scrollIntoView({block:'center'}));await wait(300);await p.screenshot({path:'pictures/table-new-'+u.replace(/\W+/g,'-')+'.jpg',type:'jpeg',quality:75})}}
}catch(e){if(!again[u]){again[u]=1;L.push(u)}else log.push('FAIL '+u+' '+String(e).slice(0,100))}await p.close().catch(()=>{});fs.writeFileSync('pictures/info'+PART+'.txt','swapped '+sw+'\n'+log.join('\n')+'\n')};
await Promise.all([0,1].map(async()=>{while(L.length)await one(L.shift())}));
await b.close();
