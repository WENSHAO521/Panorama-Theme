// The shard profiles that the journals' home pages read, for every journal's ISSN
import fs from 'fs';fs.mkdirSync('pictures',{recursive:true});const D='https://data.posi.panorama-sg.com/site/v1/';
const shard=key=>{let h=0x811c9dc5;for(const ch of key.toUpperCase()){h^=ch.charCodeAt(0);h=Math.imul(h,0x01000193)>>>0}return String(h%1024).padStart(4,'0')};
const J=JSON.parse(fs.readFileSync('designs/posi-issn.json','utf8')),o={};
const g=async u=>{const r=await fetch(u);return r.ok?r.json():null};
for(const [j,i] of Object.entries(J)){try{let s=await g(D+'j/'+shard(i)+'.json'),p=s&&s.p[i];if(s&&!p&&s.a[i]){const t=s.a[i];s=await g(D+'j/'+shard(t)+'.json');p=s.p[t]}o[j]=p?{issn:i,edition:s.pcs,p}:i+' none'}catch(e){o[j]=String(e)}}
fs.writeFileSync('pictures/posi-profiles.json',JSON.stringify(o));
