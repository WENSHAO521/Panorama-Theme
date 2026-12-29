import fs from 'fs';fs.mkdirSync('pictures',{recursive:true});const S='https://journals.panorama-sg.com';
const J=['afs','jesa','pfr','csgs','fsss','rggd','ses','cropt','cssr','ggsr','irels','jlpcs','jpoii','jscc','pemr','cprt','grhas','jdes','Resonance','Silence','tts','healthnexus','hncbt','hndh'];
const get=async u=>{for(let i=0;i<2;i++)try{const r=await fetch(u);return r.ok?await r.text():''}catch(e){}return''};
const T=h=>h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g,'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&#0?39;|&rsquo;/g,"'").replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const news=[],arts=[];
async function each(l,n,f){l=l.slice();await Promise.all(Array.from({length:n},async()=>{while(l.length)await f(l.shift())}))}
await each(J,6,async j=>{
 const l=await get(S+'/'+j+'/announcement');const ids=[...new Set([...l.matchAll(/announcement\/view\/(\d+)/g)].map(m=>m[1]))];
 for(const i of ids){const h=await get(S+'/'+j+'/announcement/view/'+i);const m=h.match(/<article[^>]*announcement-full[\s\S]*?<\/article>/)||h.match(/announcement-full[\s\S]*?<footer/);const t=T(m?m[0]:'');const re=/deadline|due|close|until|截|submi/ig;let k,o=[];while((k=re.exec(t)))if(/\d{4}/.test(t.slice(k.index,k.index+120)))o.push(t.slice(Math.max(0,k.index-50),k.index+130));news.push({j,i,t:t.slice(0,140),o:o.slice(0,6)})}
 const a=await get(S+'/'+j+'/issue/archive');const is=[...new Set([...a.matchAll(/issue\/view\/([\w-]+)/g)].map(m=>m[1]))];const ar=new Set();for(const i of is)for(const m of (await get(S+'/'+j+'/issue/view/'+i)).matchAll(/article\/view\/(\d+)"/g))ar.add(m[1]);
 await each([...ar],2,async i=>{const h=await get(S+'/'+j+'/article/view/'+i);arts.push({j,i,a:[...h.matchAll(/name="citation_author" content="([^"]+)/g)].map(m=>m[1]),t:(h.match(/name="citation_title" content="([^"]+)/)||[])[1],o:[...new Set([...h.matchAll(/orcid\.org\/([\dX-]+)/g)].map(m=>m[1]))]})});
});
fs.writeFileSync('pictures/news.json',JSON.stringify(news,null,1));fs.writeFileSync('pictures/arts.json',JSON.stringify(arts));
let o=[];for(const u of ['/cropt/search/search?authors=Qilong+Wang','/cropt/search?authors=Qilong+Wang','/cropt/search/index?authors=Qilong+Wang']){const r=await fetch(S+u);const h=await r.text();o.push(u+' '+r.status+' '+r.url+' '+[...new Set([...h.matchAll(/article\/view\/(\d+)"/g)].map(m=>m[1]))]+' form '+(h.match(/<form[^>]*search[^>]*>/)||[''])[0]+' '+[...h.matchAll(/<input[^>]*name="([^"]+)/g)].map(m=>m[1]))}
fs.writeFileSync('pictures/log.txt',o.join('\n'));
