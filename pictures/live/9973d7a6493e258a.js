
(function(){
  /* Each footer entry resolves to the live OJS menu first, then to this verified route. */
  var items=[{"a":["Aims & Scope"],"f":"aims-scope"},{"a":["Editorial Board"],"f":"editorial-board"},{"a":["Publication Information"],"f":"publication-information"},{"a":["Current Issue"],"f":"issue/current"},{"a":["Archives"],"f":"issue/archive"},{"a":["Submission Guidelines"],"f":"submission-guidelines"},{"a":["Submission Template"],"f":"submission-template"},{"a":["APC & Waiver Policy"],"f":"apc-waiver-policy"},{"keep":true},{"a":["Peer Review Process"],"f":"peer-review-process"},{"a":["Ethics & Malpractice"],"f":"ethics-malpractice"},{"a":["Open Access Policy"],"f":"open-access-policy"},{"a":["Copyright & Licensing"],"f":"copyright-licensing"},{"keep":true}];
  function norm(v){return String(v||'').split(/[｜|]/)[0].replace(/&/g,' and ').replace(/[^a-z0-9]+/gi,' ').trim().toLowerCase();}
  function nativeHref(names){
    var root=document.querySelector('#afs-unified-root .afs-menu-slot')||document.querySelector('#afs-unified-root .afs-menu');
    if(!root)return'';
    var wanted=(Array.isArray(names)?names:[names]).map(norm),as=[].slice.call(root.querySelectorAll('a[href]'));
    function usable(a){var h=a.getAttribute('href')||'';return h&&h!=='#'&&!/#$/.test(h)&&!/^javascript:/i.test(h);}
    var exact=wanted.map(function(w){return as.find(function(a){return usable(a)&&norm(a.textContent)===w;});}).find(Boolean);
    var hit=exact||as.find(function(a){var t=norm(a.textContent);return usable(a)&&wanted.some(function(w){return t.indexOf(w)!==-1;});});
    if(!hit)return'';
    try{return new URL(hit.getAttribute('href'),location.href).href;}catch(e){return hit.href||'';}
  }
  function fallbackHref(route){
    var m=location.pathname.match(/^(.*\/(?:index\.php\/)?afs)(?:\/|$)/i),base=m?m[1].replace(/\/index\.php(?=\/)/i,''):'/afs';
    return new URL(base+window.psgLoc+'/'+String(route||'').replace(/^\/+/,''),location.origin).href;
  }
  function run(){
    var root=document.getElementById('afs-unified-root');if(!root)return false;
    var as=[].slice.call(root.querySelectorAll('.afs-footer-column a'));if(!as.length)return false;
    items.forEach(function(item,i){var a=as[i];if(!a||item.keep)return;if(item.text)a.textContent=item.text;var href=nativeHref(item.a);a.href=href||fallbackHref(item.f);});
    return true;
  }
  function watch(){
    if(window.MutationObserver&&document.documentElement){
      var observer=new MutationObserver(function(){if(run())observer.disconnect();});
      observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','id']});
      setTimeout(function(){observer.disconnect();},4000);
    }
  }
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',function(){if(!run())watch();},{once:true});
  }else if(!run())watch();
})();
