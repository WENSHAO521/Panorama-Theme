import fs from 'fs';fs.mkdirSync('pictures/live',{recursive:true});const S='https://journals.panorama-sg.com';
if(process.argv[2]==='0')for(const u of ['/afs/article/view/324','/Resonance/article/view/360','/afs','/Silence/article/view/251/175']){const h=await (await fetch(S+u)).text(),n=u.replace(/\W+/g,'-').slice(1);fs.writeFileSync('pictures/live/'+n+'.html',h);
 for(const m of h.matchAll(/(?:src|href)="([^"]*\/panorama\/[0-9a-f]+\.(?:js|css))"/g)){const f=m[1].split('/').pop();if(!fs.existsSync('pictures/live/'+f)){const r=await fetch(m[1]);fs.writeFileSync('pictures/live/'+f,await r.text());}}}
fs.writeFileSync('pictures/live'+process.argv[2]+'.txt','ok');
