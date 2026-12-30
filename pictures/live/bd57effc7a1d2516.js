
(function(){
  var d=document,own=d.addEventListener,list=[];
  if(d.readyState==='loading'){
    d.addEventListener=function(type,f,o){if(type==='DOMContentLoaded'&&list)list.push([f,o===true||!!(o&&o.capture)]);else return own.apply(d,arguments);};
    d.addEventListener('readystatechange',function go(){
      if(!list)return;var now=list,e=new Event('DOMContentLoaded');list=null;window.psgSpeedEnd();
      /* Cloudflare hides e-mail addresses until its own script has run; show them now */
      function mail(h){var k=parseInt(h.slice(0,2),16),m='';for(var i=2;i<h.length;i+=2)m+='%'+('0'+(parseInt(h.substr(i,2),16)^k).toString(16)).slice(-2);try{return decodeURIComponent(m);}catch(err){return'';}}
      [].forEach.call(d.querySelectorAll('[data-cfemail]'),function(n){
        var m=mail(n.getAttribute('data-cfemail')),a=n.closest('a');if(!m)return;
        n.removeAttribute('data-cfemail');n.classList.remove('__cf_email__');n.textContent=m;if(a&&/email-protection$/.test(a.getAttribute('href')||''))a.href='mailto:'+m;
      });
      [].forEach.call(d.querySelectorAll('a[href*="/cdn-cgi/l/email-protection#"]'),function(a){var m=mail(a.getAttribute('href').split('#')[1]);if(m)a.href='mailto:'+m;});
      now.filter(function(x){return x[1];}).concat(now.filter(function(x){return!x[1];})).forEach(function(x){try{typeof x[0]==='function'?x[0].call(d,e):x[0].handleEvent(e);}catch(err){setTimeout(function(){throw err;});}});
      /* code waiting for jQuery's own "ready" */
      if(window.__jcLookForJQuery){
        /* jQuery runs "ready" code through timers without a delay, one drawing step too late; run it at once this time */
        var timer=window.setTimeout;window.setTimeout=function(f,t){if(t===undefined&&typeof f==='function'){queueMicrotask(f);return 0;}return timer.apply(window,arguments);};
        timer(function(){window.setTimeout=timer;},0);
        window.__jcLookForJQuery();
      }
      [window.jQuery,window.__jcAdaptiveJq].forEach(function(q){if(q&&q.ready&&!q.isReady)q.ready();});
    });
  }
  window.psgSpeedEnd=function(){delete d.addEventListener;};
  /* pages read in the background are only searched for text, so the theme leaves the design out of them */
  var get=window.fetch;
  if(get)window.fetch=function(u,o){
    if(typeof u==='string'&&(u.indexOf(location.origin+'/')===0||/^\/(?!\/)/.test(u))&&(!o||!o.method||/^get$/i.test(o.method))){o=Object.assign({},o);var h=new Headers(o.headers||{});h.set('X-PSG-Lite','1');o.headers=h;}
    return get.call(window,u,o);
  };
})();
