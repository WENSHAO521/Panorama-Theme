// The page each entry in a PDF's own contents points to, next to the page where that heading is printed
import fs from 'fs';import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
const S='https://journals.panorama-sg.com',PART=+process.argv[2]||0,N=6,log=[],raw={};fs.mkdirSync('pictures',{recursive:true});
const A=JSON.parse(fs.readFileSync('designs/articles.json','utf8')).filter((x,i)=>i%N===PART),k=t=>(t||'').normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
const one=async a=>{try{const h=await(await fetch(S+'/'+a)).text(),u=(h.match(/name="citation_pdf_url" content="([^"]+)"/)||[])[1];if(!u){log.push(a+' no pdf');return}
 const d=await pdfjs.getDocument({data:new Uint8Array(await(await fetch(u)).arrayBuffer()),verbosity:0,isEvalSupported:false}).promise,o=await d.getOutline(),labels=await d.getPageLabels();if(!o||!o.length){log.push(a+' pages '+d.numPages+' no contents');return}
 const pages=[];for(let n=1;n<=d.numPages;n++){const p=await d.getPage(n),t=await p.getTextContent(),v=p.view;const L=[];let c=null;for(const i of t.items){if(!i.str)continue;const y=i.transform[5];if(!c||Math.abs(c.y-y)>3||i.hasEOL&&0){c={y,x:i.transform[4],s:'',h:i.height};L.push(c)}c.s+=i.str}pages.push({L,h:v[3]})}
 const out=[];const walk=async(xs,dep)=>{for(const x of xs){let t=x.dest;try{if(typeof t==='string')t=await d.getDestination(t);const i=t?typeof t[0]==='number'?t[0]:await d.getPageIndex(t[0]):null,key=k(x.title),found=[];
   pages.forEach((p,n)=>p.L.forEach((l,j)=>{for(let m=1;m<4;m++){const s=k(p.L.slice(j,j+m).map(q=>q.s).join(''));if(s===key||s.replace(/^[\divx]+/,'')===key.replace(/^[\divx]+/,'')&&key.length>5){found.push([n+1,Math.round(l.y)]);break}}}));
   out.push([dep,x.title.slice(0,60),i==null?null:i+1,t?(t[1]&&t[1].name):null,t?t.slice(2).map(v=>typeof v==='number'?Math.round(v):v):null,found.slice(0,4)])}catch(e){out.push([dep,x.title,'ERR '+e])}await walk(x.items||[],dep+1)}};await walk(o,0);
 const bad=out.filter(e=>e[5]&&e[5].length&&!e[5].some(f=>f[0]===e[2]));log.push(a+' pages '+d.numPages+' entries '+out.length+' not-found '+out.filter(e=>e[5]&&!e[5].length).length+' WRONG '+bad.length+(labels?' labels '+labels[0]+'..'+labels.at(-1):''));raw[a]=out;
 }catch(e){log.push('FAIL '+a+' '+String(e).slice(0,150))}};
await Promise.all([0,1,2].map(async()=>{while(A.length)await one(A.shift())}));fs.writeFileSync('pictures/outline'+PART+'.txt',log.join('\n')+'\n');fs.writeFileSync('pictures/outline'+PART+'.json',JSON.stringify(raw));
