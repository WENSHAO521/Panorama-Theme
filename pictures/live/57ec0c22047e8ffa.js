
(function(){
 if(!/\/(?:issue\/(?:current|archive|view)|article\/view)(?:\/|$)/.test(location.pathname))return;
 if(/\/issue\/archive(?:\/|$)/.test(location.pathname))document.documentElement.classList.add('psg-archive-cover-detect');
 var watched=new WeakSet(),version=Date.now().toString(36);
 var selector='.jc-issue-cover img,.jc-afs-archive-template-cover img,.afs-archive-template-cover img,.afs-cover-image,.cover img,.cover-image img';
 function set(el,key,value){if(el.style.getPropertyValue(key)!==value||el.style.getPropertyPriority(key)!=='important')el.style.setProperty(key,value,'important');}
 function fit(img){
  if(!(img.naturalWidth>0&&img.naturalHeight>0))return;
  if(img.naturalWidth<=img.naturalHeight){img.setAttribute('data-psg-cover-ready','portrait');return;}
  var box=img.closest('.jc-issue-cover,.jc-afs-archive-template-cover,.afs-archive-template-cover,.afs-cover-frame,.cover,.cover-image');if(!box)return;
  var card=box.closest('.jc-afs-archive-template-card,.afs-archive-template-card'),article=box.matches('.cover-image');
  var width=article?460:(card?260:360);
  set(img,'width','100%');set(img,'height','auto');set(img,'max-height','none');set(img,'max-width','100%');set(img,'aspect-ratio','auto');set(img,'object-fit','contain');set(img,'display','block');
  set(box,'width','min(100%, '+width+'px)');set(box,'height','auto');set(box,'min-height','0');set(box,'max-height','none');set(box,'max-width','100%');set(box,'aspect-ratio','auto');set(box,'flex','0 1 auto');set(box,'grid-column','auto');
  if(article)set(box,'margin','0 0 24px');
  if(card){set(card,'grid-template-columns',window.innerWidth>600?'minmax(0,260px) minmax(0,1fr)':'minmax(0,1fr)');set(card,'flex-direction',window.innerWidth>600?'row':'column');set(card,'align-items','center');set(card,'grid-column','auto');}
  var hero=box.closest('.jc-issue-hero');if(hero)set(hero,'grid-template-columns',window.innerWidth>820?'minmax(0,360px) minmax(0,1fr)':'minmax(0,1fr)');
  img.setAttribute('data-psg-cover-ready','landscape');
 }
 function scan(){document.querySelectorAll(selector).forEach(function(img){if(img.matches('.afs-cover-image,.afs-lightbox img,[data-pn-cover],.psg-view img'))return;if(!watched.has(img)){watched.add(img);img.addEventListener('load',function(){fit(img);});img.addEventListener('error',function(){img.setAttribute('data-psg-cover-ready','error');});try{var url=new URL(img.getAttribute('src')||'',location.href);if(url.origin===location.origin&&/\/public\/journals\/.*\/cover_issue_/.test(url.pathname)){url.searchParams.set('psg_cover_v',version);img.src=url.href;}}catch(e){}}if(img.complete)fit(img);});}
 function start(){scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});window.addEventListener('resize',scan,{passive:true});}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();