// The page numbers printed in every PDF, next to the file's own labels and the pages given in OJS
import fs from 'fs';import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
const S='https://journals.panorama-sg.com',PART=+process.argv[2]||0,N=6,log=[];fs.mkdirSync('pictures',{recursive:true});
const A=JSON.parse(fs.readFileSync('designs/articles.json','utf8')).filter((x,i)=>i%N===PART);
const one=async a=>{try{const h=await(await fetch(S+'/'+a)).text(),m=n=>(h.match(new RegExp('name="'+n+'" content="([^"]*)"'))||[])[1],u=m('citation_pdf_url'),f=m('citation_firstpage'),l=m('citation_lastpage');if(!u){log.push(a+' no pdf');return}
 const d=await pdfjs.getDocument({data:new Uint8Array(await(await fetch(u)).arrayBuffer()),verbosity:0,isEvalSupported:false}).promise,labels=await d.getPageLabels(),num=[];
 for(let n=1;n<=d.numPages;n++){const p=await d.getPage(n),t=await p.getTextContent(),H=p.view[3];const s=t.items.filter(i=>/^\W*\d{1,4}\W*$/.test(i.str)&&(i.transform[5]<H*.1||i.transform[5]>H*.9)).map(i=>+i.str.replace(/\D/g,''));num.push([...new Set(s)])}
 const off={};num.forEach((s,i)=>s.forEach(v=>{off[v-i]=(off[v-i]||0)+1}));const best=Object.entries(off).sort((x,y)=>y[1]-x[1])[0];
 log.push([a,'pages '+d.numPages,'ojs '+f+'-'+l,'labels '+(labels?labels[0]+'..'+labels.at(-1):'-'),'printed '+(best&&best[1]>1?'starts '+best[0]+' ('+best[1]+' pages)':best?'? starts '+best[0]+' (1)':'none'),(await d.getOutline()||[]).length?'contents':''].join(' | '));
 }catch(e){log.push('FAIL '+a+' '+String(e).slice(0,150))}};
await Promise.all([0,1,2].map(async()=>{while(A.length)await one(A.shift())}));fs.writeFileSync('pictures/printed'+PART+'.txt',log.join('\n')+'\n');
