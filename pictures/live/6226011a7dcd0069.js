
/* PSG details: page headings with a drawing made for this journal, announcement
   list and detail layout, a side column on information pages, corrected links. */
(function(){
  'use strict';
  var J='afs',MOTIF='ribbon',GROUP='a',LINKS={"about/editorialTeam": ["editorial-board"], "pp": ["publication-policy"]},EMAIL='afs@panorama-sg.com';
  var W=640,H=400,TAU=Math.PI*2;

  /* Drawings. Each returns SVG markup; the same seed always gives the same picture. */
  function random(seed){var s=(seed*2654435761)>>>0||1;return function(){s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
  function n(v){return Math.round(v*10)/10;}
  function line(points,close){return'M'+points.map(function(p){return n(p[0])+' '+n(p[1]);}).join('L')+(close?'Z':'');}
  function stroke(d,o,w){return'<path d="'+d+'" stroke-opacity="'+n2(o)+'" stroke-width="'+(w||1.4)+'"/>';}
  function n2(v){return Math.round(v*100)/100;}
  function dot(x,y,r,o){return'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'" fill="currentColor" stroke="none" fill-opacity="'+n2(o===undefined?1:o)+'"/>';}
  function ring(x,y,r,o,w){return'<circle cx="'+n(x)+'" cy="'+n(y)+'" r="'+n(r)+'" stroke-opacity="'+n2(o)+'" stroke-width="'+(w||1.4)+'"/>';}
  function curve(f,steps){var p=[];for(var i=0;i<=steps;i++)p.push(f(i/steps));return line(p);}
  var draw={
    /* a twisting band of parallel lines */
    ribbon:function(r){var a=r()*TAU,b=1.2+r()*.7,out='';for(var i=0;i<34;i++){(function(k){out+=stroke(curve(function(t){var x=t*TAU*b+a,tw=Math.sin(x*.5+a);return[-20+t*680,200+Math.sin(x)*70+(k-.5)*190*tw];},60),.25+.6*Math.abs(k-.5)*1.6,1.1);})(i/33);}return out;}
  };
  function art(seed){return'<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+draw[MOTIF](random(seed))+'</svg>';}

  /* Helpers */
  function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e;}
  function link(href,label,cls){var a=el('a',cls);a.href=href;a.textContent=label;return a;}
  function clean(e){return e?e.textContent.replace(/\s+/g,' ').trim():'';}
  function base(){var m=location.pathname.match(/^(\/index\.php)?\/[^/]+/);return location.origin+m[0]+window.psgLoc;}
  function url(p){return base()+'/'+p;}
  function day(text){var m=/(\d{4})-(\d{2})-(\d{2})/.exec(text||'');if(!m)return'';return+m[3]+' '+['January','February','March','April','May','June','July','August','September','October','November','December'][m[2]-1]+' '+m[1];}
  function idOf(href){var m=/announcement\/view\/(\d+)/.exec(href||'');return m?+m[1]:1;}
  /* counted by the theme; there is no number while it is still small */
  function viewsOf(href){var d=pageData(),n=d&&d.views&&d.views[idOf(href)],s=el('span','psg-views');if(!n)return document.createTextNode('');s.textContent=words(String(n))+' views';return s;}
  /* The last day for submissions, found by the theme in the text of a call. short = the date already stands beside it. */
  function dueOf(iso,short){
    var p=(iso||'').split('-'),s=el('span','psg-due'),now=new Date();if(p.length<3)return document.createTextNode('');
    var left=Math.round((Date.UTC(p[0],p[1]-1,p[2])-Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/864e5),days=left===0?'closes today':left+(left===1?' day left':' days left');
    if(left<0){s.classList.add('is-closed');s.textContent=short?'Closed':'Closed '+day(iso);}
    else if(left<=30){s.classList.add('is-near');s.textContent=short?days.charAt(0).toUpperCase()+days.slice(1):left?'Closes '+day(iso)+', '+days:'Closes today';}
    else if(short)return document.createTextNode('');else s.textContent='Closes '+day(iso);
    return s;
  }
  function dueAt(href){var d=pageData();return dueOf(d&&d.deadlines&&d.deadlines[idOf(href)]);}
  /* Home page: the articles read most, and the deadlines of the calls listed there */
  function homeParts(A){
    var data=pageData(),tries=0;if(!data)return;
    function articleId(href){var m=/article\/view\/([^\/?#]+)/.exec(href||'');return m?m[1]:'';}
    function due(box){
      if(data.news)data.news.forEach(function(i){
        if(i.deadline)[].forEach.call(box.querySelectorAll('a[href*="/announcement/view/"]'),function(a){
          var item=a.closest('.afs-news-row,.jc-home-ann-item');if(idOf(a.href)!==idOf(i.href)||!item||item.querySelector('.psg-due'))return;
          var dates=item.querySelector('.afs-call-dates'),s=dueOf(i.deadline,!!dates);if(s.nodeType!==1)return;
          if(dates)dates.appendChild(s);else if(A)item.appendChild(s);else item.querySelector('.grhas-home-ann-meta').appendChild(s);
        });
      });
    }
    function popular(shown,after){
      var items=data.popular||[],seen=[].map.call(shown,function(a){return articleId(a.href);});
      /* in a small journal the list would only repeat the articles above it */
      if(items.length<3||document.querySelector('.psg-popular')||items.filter(function(i){return seen.indexOf(articleId(i.href))<0;}).length<2)return;
      var s=el('section','psg-popular','<div class="psg-popular-head"><h2 id="psg-popular-title">Most read</h2><p>Past 90 days</p></div>'),ol=el('ol');s.setAttribute('aria-labelledby','psg-popular-title');
      items.forEach(function(i){
        var li=el('li'),box=el('div'),n=i.authors.length;box.appendChild(link(i.href,i.title));
        if(n){var p=el('p');p.textContent=n>4?i.authors.slice(0,3).join(', ')+' and '+(n-3)+' others':i.authors.join(', ');box.appendChild(p);}
        li.appendChild(box);ol.appendChild(li);
      });
      s.appendChild(ol);after.parentNode.insertBefore(s,after.nextSibling);
    }
    (function build(){
      var news=document.querySelector(A?'.afs-calls':'#jc-home-ann-list'),after=document.querySelector(A?'.afs-research':'.pn-submit-band'),list=document.querySelector(A?'.afs-article-list':'#jc-sd-current-articles');
      if(!after||!list||!A&&!list.children.length&&tries<60){if(tries++<80)setTimeout(build,100);return;}
      popular(list.querySelectorAll('a[href*="/article/view/"]'),after);
      if(news){due(news);new MutationObserver(function(){due(news);}).observe(news,{childList:true,subtree:true});}
    })();
  }
  function heading(title,note,seed,crumb,label){
    var h=el('section','psg-head'),box=el('div','psg-head-in'),h1=el('h1');
    if(crumb)box.appendChild(link(crumb[1],crumb[0],'psg-crumb'));
    h1.textContent=title;if(title.length>70)h1.className='is-long';box.appendChild(h1);
    if(note||label){var p=el('p',label?'psg-head-note':'');if(label)p.appendChild(label);if(note)p.appendChild(document.createTextNode(note));box.appendChild(p);}
    h.appendChild(box);h.appendChild(el('div','psg-head-art',art(seed)));return h;
  }
  function read(card){var a=card.querySelector('h2 a,h3 a,.media-heading a');if(!a)return null;return{href:a.href,title:clean(a),date:day(clean(card.querySelector('.date,time'))),card:card};}

  /* Announcement list */
  function announcementList(page){
    var list=page.querySelector('.announcements');if(!list)return;
    var items=[].map.call(list.querySelectorAll('.announcement-summary'),read).filter(Boolean);
    list.classList.add('psg-news');
    if(!items.length){
      var empty=el('div','psg-empty','<h2>No announcements yet</h2><p>Calls for papers and journal news will appear here.</p>'),row=el('p','psg-links');
      row.appendChild(link(url('submission'),'Submit manuscript','psg-button'));row.appendChild(link(url('issue/current'),'Read the current issue'));
      empty.appendChild(row);list.appendChild(empty);return;
    }
    items.forEach(function(it,i){
      var c=it.card,body=c.querySelector('.media-body')||c,meta=el('p','psg-meta');
      c.classList.add('psg-row');if(!i)c.classList.add('psg-first');
      var thumb=link(it.href,'','psg-thumb');thumb.innerHTML=art(idOf(it.href));thumb.tabIndex=-1;thumb.setAttribute('aria-hidden','true');
      [].forEach.call(c.querySelectorAll('.grhas-announcement-type,.date'),function(e){e.remove();});
      meta.appendChild(window.psgAnnouncementLabel(it.href,it.title));
      if(it.date){var t=el('time');t.textContent=it.date;meta.appendChild(t);}meta.appendChild(dueAt(it.href));meta.appendChild(viewsOf(it.href));
      body.insertBefore(meta,body.firstChild);c.insertBefore(thumb,c.firstChild);
    });
  }

  /* Side column */
  function helpBox(){
    var s=el('section','psg-help','<h2>Submit to this journal</h2>'),p=el('p');
    s.appendChild(link(url('submission'),'Submit manuscript','psg-button'));
    if(EMAIL){p.textContent='Questions? Write to the editorial office at ';p.appendChild(link('mailto:'+EMAIL,EMAIL));s.appendChild(p);}
    return s;
  }
  /* the theme writes the latest announcements and the notices into the page; without it they are fetched */
  var given;
  function pageData(){if(given===undefined){var s=document.getElementById('psg-page-data');try{given=s?JSON.parse(s.textContent):null;}catch(e){given=null;}}return given;}
  function moreNews(aside,current){
    function show(items){
      items=items.filter(function(i){return i&&idOf(i.href)!==current;}).slice(0,4);if(!items.length)return;
      var s=el('section','psg-more');
      s.appendChild(el('h2','','More announcements'));items.forEach(function(i){var a=link(i.href,i.title),t=el('time');t.textContent=i.date;a.appendChild(t);if(i.deadline)a.appendChild(dueOf(i.deadline));s.appendChild(a);});
      s.appendChild(link(url('announcement'),'All announcements','psg-all'));aside.insertBefore(s,aside.firstChild);
    }
    var data=pageData();if(data&&data.news){show(data.news.map(function(i){return{href:i.href,title:i.title,date:day(i.date),deadline:i.deadline};}));return;}
    fetch(url('announcement'),{credentials:'same-origin'}).then(function(r){return r.ok?r.text():'';}).then(function(html){
      show([].map.call(new DOMParser().parseFromString(html,'text/html').querySelectorAll('.announcement-summary'),read));
    }).catch(function(){});
  }
  function contents(scope){
    /* some journals (JDES, HNDH) write their sections as h3 */
    function pick(q){return[].filter.call(scope.querySelectorAll(q),function(e){return clean(e)&&!e.closest('aside');});}
    var h=pick('h2');if(h.length<3)h=pick('h2,h3');if(h.length<3)return null;
    var s=el('nav','psg-toc','<h2>On this page</h2>');s.setAttribute('aria-label','On this page');
    h.slice(0,30).forEach(function(e,i){if(!e.id)e.id='section-'+(i+1);s.appendChild(link('#'+e.id,clean(e)));});return s;
  }
  /* the whole side column stays beside a long text, without a scrollbar; the section being read is marked */
  function follow(side,toc){
    side.classList.add('psg-follow');if(!toc)return;
    var box=toc,links=[].slice.call(toc.querySelectorAll('a')),last=null,tick=false;
    /* a column taller than the window gets closer lines; if that is not enough, the contents move with the text */
    function fit(){side.classList.remove('is-tight');if(side.scrollHeight>side.clientHeight+2||toc.scrollHeight>toc.clientHeight+2)side.classList.add('is-tight');}
    fit();addEventListener('resize',fit);addEventListener('load',fit);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
    function mark(){
      tick=false;var on=null;links.forEach(function(a){var t=document.getElementById(decodeURIComponent(a.hash.slice(1)));if(t&&t.getBoundingClientRect().top<170)on=a;});
      if(on&&innerHeight+scrollY>=document.documentElement.scrollHeight-4)on=links[links.length-1];
      if(on===last)return;if(last)last.removeAttribute('aria-current');last=on;
      if(on)on.setAttribute('aria-current','true');
      if(box.scrollHeight>box.clientHeight+2){var b=box.getBoundingClientRect(),r=on&&on.getBoundingClientRect();if(!on)box.scrollTop=0;else if(r.bottom>b.bottom-60||r.top<b.top+60)box.scrollTop+=r.top-b.top-b.height/2;}
    }
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(mark);}},{passive:true});mark();
  }
  function twoColumns(main,side){var w=el('div','psg-columns');main.parentNode.insertBefore(w,main);w.appendChild(main);w.appendChild(side);return w;}

  /* Inline styles in the editor content decide widths, sizes and alignment page
     by page; these are the ones that make pages disagree with each other. */
  function tidy(scope){
    scope.classList.add('psg-text');
    [].forEach.call(scope.querySelectorAll('[style]'),function(e){
      var s=e.style;
      if(/justify|center/.test(s.textAlign)&&/^(P|LI|DIV|H[1-6]|SECTION)$/.test(e.tagName))s.removeProperty('text-align');
      if(/^H[2-4]$/.test(e.tagName)&&s.borderLeftWidth&&parseFloat(s.borderLeftWidth)){s.setProperty('border-left','0','important');s.setProperty('padding-left','0','important');}
      if(!/^(IMG|SVG|TD|TH)$/i.test(e.tagName))s.removeProperty('max-width');
      if(/^(P|LI|TD|TH|DIV|A|STRONG|SPAN|CAPTION)$/.test(e.tagName)&&parseFloat(s.fontSize)<14&&/px/.test(s.fontSize))s.setProperty('font-size','14px','important');
    });
    [].forEach.call(scope.querySelectorAll('table'),function(t){if(t.parentNode.classList.contains('psg-table'))return;var w=el('div','psg-table');t.parentNode.insertBefore(w,t);w.appendChild(t);});
  }

  function fixLinks(){[].forEach.call(document.querySelectorAll('a[href]'),function(a){
    var path=a.getAttribute('href').replace(/^https?:\/\/[^/]+/,'').replace(/^(\/index\.php)?\/[^/]+\//,'');
    if(window.psgLoc&&path.indexOf(window.psgLoc.slice(1)+'/')===0)path=path.slice(window.psgLoc.length);
    if(LINKS[path]&&a.href.indexOf(location.origin)===0){a.href=url(LINKS[path][0]);if(LINKS[path][1]&&!a.children.length)a.textContent=LINKS[path][1];else if(LINKS[path][1])a.firstChild.textContent=LINKS[path][1];}
  });}

  function run(){
    var body=document.body,A=GROUP==='a',root=A?document.getElementById('afs-unified-root'):document.querySelector('.pkp_structure_main');
    if(!root||(!A&&!document.querySelector('.jc-index-header')))return false;
    if(!A&&!nameBar())return false;
    if(body.dataset.psgDetails)return true;body.dataset.psgDetails='1';
    fixLinks();
    if(A?root.matches('.is-home'):body.matches('.pkp_page_index'))try{homeParts(A);}catch(e){if(window.console)console.error(e);}
    if(A&&root.matches('.is-home:is(.look-health,.look-verdant)')){var hero=root.querySelector('.afs-hero');hero.insertBefore(el('div','psg-hero-art',art(7)),hero.firstChild);}
    if(window.psgIssueSource){issuePages();return true;}
    if(window.psgArticleSource){
      try{articlePage();}catch(e){ /* keep the ordinary article page if anything goes wrong */
        var half=document.querySelector('.psg-article');if(half)half.remove();body.classList.remove('psg-issue-on','psg-article-on');document.documentElement.classList.remove('psg-issue-wait');if(window.console)console.error(e);
      }
      return true;
    }
    var seed=1,path=window.psgPath;for(var i=0;i<path.length;i++)seed=(seed*31+path.charCodeAt(i))>>>0;
    seed=seed%9973+1;
    var page=root.querySelector('.page');if(!page)return true;
    var news=body.classList.contains('pkp_page_announcement'),full=page.querySelector('.announcement-full');
    if(news&&!full){
      announcementList(page);body.classList.add('psg-has-head');[].forEach.call(page.querySelectorAll('h1'),function(e){(e.closest('.page-header')||e).remove();});
      var intro='Calls for papers, journal news, and information for authors and reviewers.';
      place(heading('Announcements',intro,seed),A,root,page);
    }else if(news&&full){
      var h1=full.querySelector('h1'),title=clean(h1),date=day(clean(full.querySelector('.date')))||clean(full.querySelector('.date time')),id=idOf(location.href),head=full.querySelector('.page-header');
      body.classList.add('psg-has-head');
      var top=heading(title,date,id,['Announcements',url('announcement')],window.psgAnnouncementLabel(location.href,title));var note1=top.querySelector('.psg-head-note');note1.appendChild(dueAt(location.href));note1.appendChild(viewsOf(location.href));place(top,A,root,page);
      if(head)head.remove();
      var text=full.querySelector('.description')||full;tidy(text);
      /* headings typed in OJS without a heading tag arrive as loose text */
      if(text!==full&&text.querySelector(':scope>p'))[].slice.call(text.childNodes).forEach(function(c){
        var near=[c.previousSibling,c.nextSibling];
        if(c.nodeType===3&&c.data.trim()&&near.every(function(x){return!x||/^(P|DIV|UL|OL|TABLE|H[1-6]|HR)$/.test(x.nodeName);})){var s=c.data.trim(),h=el(s.length<90&&!/[.:;\u3002]$/.test(s)?'h2':'p');h.textContent=s;text.replaceChild(h,c);}
      });
      linkAnnouncement(text,title);
      var old=root.querySelector('.afs-announcement-aside'),side=el('aside','psg-aside');side.appendChild(helpBox());moreNews(side,id);
      if(old)old.remove();
      twoColumns(page,side);follow(side);
    }else if(page.matches('.page_about,.page_catalog_category')||root.querySelector('.afs-route-content-page')){
      var t=page.querySelector('.page-header h1,h1')||root.querySelector('.afs-route-heading h1');if(!t)return true;
      body.classList.add('psg-has-head');
      place(heading(clean(t),'',seed),A,root,page);
      if(!A){var ph=page.querySelector('.page-header');(ph&&ph.contains(t)?ph:t).remove();}
      tidy(page);
      var toc=contents(page),aside=root.querySelector('.afs-content-aside');
      if(aside){if(toc){toc.classList.add('in-aside');aside.insertBefore(toc,aside.firstChild);}}
      else{var sd=el('aside','psg-aside');if(toc)sd.appendChild(toc);sd.appendChild(helpBox());twoColumns(page,sd);}
      follow(aside||sd,toc);
      var target=location.hash&&document.getElementById(location.hash.slice(1));if(target)target.scrollIntoView();
    }else if(A&&root.querySelector('.afs-route-heading')){
      var rh=root.querySelector('.afs-route-heading'),note=rh.querySelector('p:not(.afs-route-eyebrow)');
      body.classList.add('psg-has-head');place(heading(clean(rh.querySelector('h1')),clean(note),seed),A,root,page);searchPage(page);
    }else if(!A&&body.matches('.pkp_page_search')){
      var sh=page.querySelector('h1');if(sh){body.classList.add('psg-has-head');place(heading(clean(sh),'Search all published articles, reviews, and journal content.',seed),A,root,page);(sh.closest('.page-header')||sh).remove();searchPage(page);}
    }
    return true;
  }
  function place(h,A,root,page){
    if(A){var old=root.querySelector('.afs-route-heading'),route=root.querySelector('.afs-route');if(old)old.remove();route.insertBefore(h,route.firstChild);}
    else root.insertBefore(h,root.firstChild);
  }
  /* Issue pages: Archives, Current Issue and every single issue.
     The page is drawn from a copy of the OJS markup taken before the older
     scripts change it (script psg-issue-source at the top of this file). */
  function journal(){return clean(document.querySelector('.jc-index-journal-name,.afs-journal-title,.afs-hero h1'));}
  function issueId(href){var m=/issue\/view\/([^/?#]+)/.exec(href||'');return m?m[1]:'';}
  function seedOf(id){var n=1;for(var i=0;i<id.length;i++)n=(n*31+id.charCodeAt(i))>>>0;return n%9973+1;}
  function split(text){var m=/^((?:Vol\.?\s*\d+\s*)?(?:No\.?\s*\d+\s*)?\(?\d{4}\)?)\s*:?\s*(.*)$/i.exec(text||'');return m?{vol:m[1].trim(),title:m[2]}:{vol:'',title:text||''};}
  function yearOf(it){var m=/\b(20\d{2}|19\d{2})\b/.exec(it.vol)||/^(\d{4})/.exec(it.iso||'');return m?m[1]:'';}
  function cover(it,href){
    var box=el(href?'a':'div','psg-cover'),known1=(known()||[]).filter(function(i){return it.id&&issueId(i.href)===it.id;})[0],s=it.size||known1&&known1.size;if(href)box.href=href;
    function drawn(){box.classList.remove('is-spread');box.classList.add('is-drawn');box.innerHTML='<span class="psg-cover-name"></span><span class="psg-cover-art">'+art(seedOf(it.id||'1'))+'</span><span class="psg-cover-vol"></span>';box.children[0].textContent=journal();box.children[2].textContent=it.vol;}
    var img=el('img');img.alt='';img.decoding='async';
    /* an issue without its own cover shows the journal cover */
    /* The size comes with the page, so a wide cover has its place before it has loaded. */
    function fit(w,h){box.classList.toggle('is-spread',w>h);box.style.setProperty('--psg-cover-ratio',w+'/'+h);}
    if(it.image&&s)fit(s[0],s[1]);
    function journalCover(){window.psgCover.bind(img,drawn);}
    if(!it.image){img.addEventListener('load',shape);box.appendChild(img);journalCover();return box;}
    function shape(){fit(img.naturalWidth,img.naturalHeight);}
    img.addEventListener('load',shape);img.addEventListener('error',function f(){img.removeEventListener('error',f);journalCover();});img.src=it.image;if(img.complete&&img.naturalWidth)shape();
    box.appendChild(img);return box;
  }
  function parseArchive(doc){return [].map.call(doc.querySelectorAll('.issue-summary'),function(c){
    var a=c.querySelector('a.title,.media-heading a'),img=c.querySelector('img'),d=c.querySelector('.description'),series=clean(c.querySelector('.series')),t=clean(a),s=series?{vol:series,title:t}:split(t);
    if(!a)return null;
    return{href:a.getAttribute('href'),id:issueId(a.getAttribute('href')),vol:s.vol||t,title:s.vol&&s.title!==s.vol?s.title:'',image:img?img.getAttribute('src'):'',about:clean(d)};
  }).filter(Boolean);}
  function parseIssue(doc){
    var crumb=split(clean(doc.querySelector('.breadcrumb .active'))),img=doc.querySelector('.heading .cover img,.heading .thumbnail img'),ca=doc.querySelector('.heading a.cover'),d=doc.querySelector('.issue-toc .description'),iso=/\d{4}-\d{2}-\d{2}/.exec(clean(doc.querySelector('.published')));
    var it={vol:crumb.vol,title:crumb.title===crumb.vol?'':crumb.title,image:img?img.getAttribute('src'):'',iso:iso?iso[0]:'',about:d,sections:[],files:[].slice.call(doc.querySelectorAll('.heading .galley-link,.issue-toc>.galleys .galley-link'))};
    it.id=issueId(location.pathname)||issueId(ca&&ca.getAttribute('href'));
    [].forEach.call(doc.querySelectorAll('.sections>.section'),function(s){
      var list=[].map.call(s.querySelectorAll('.article-summary'),function(c){
        var a=c.querySelector('.media-heading a,h3 a'),doi=c.querySelector('.doiInSummary a,a[href*="doi.org/"]'),v=clean(c.querySelector('.viewcounter-stats')),views=/Views:\s*([\d,]+)/.exec(v),down=/Downloads:\s*([\d,]+)/.exec(v);
        if(!a)return null;
        return{href:a.href,title:clean(a),authors:clean(c.querySelector('.authors')),pages:clean(c.querySelector('.pages')),doi:doi?doi.getAttribute('href'):'',views:views?views[1]:'',downloads:down?down[1]:'',files:[].map.call(c.querySelectorAll('.galley-link'),function(g){return{href:g.href,label:clean(g)};})};
      }).filter(Boolean);
      if(list.length)it.sections.push({name:clean(s.querySelector('.page-header h2,h2')),items:list});
    });
    return it;
  }
  function count(n){return n+(n===1?' article':' articles');}
  function row(parent,tag,cls,text){if(!text)return null;var e=el(tag,cls);e.textContent=text;parent.appendChild(e);return e;}
  function about(node){
    var full=typeof node==='string'?node:clean(node);if(!full)return null;
    var box=el('div','psg-about'),p=el('p');box.appendChild(p);
    if(full.length<=340){p.textContent=full;return box;}
    var cut=full.slice(0,300).replace(/\s+\S*$/,'')+'\u2026',b=el('button','psg-more-text');b.type='button';
    function show(open){b.setAttribute('aria-expanded',String(open));b.textContent=open?'Show less':'Read the full introduction';p.textContent=open?full:cut;}
    b.addEventListener('click',function(){show(b.getAttribute('aria-expanded')!=='true');});show(false);box.appendChild(b);return box;
  }
  function size(h,t){var wide=0;for(var i=0;i<t.length;i++)wide+=t.charCodeAt(i)>0x2e80?1.9:1;if(wide>130)h.classList.add('is-xlong');else if(wide>62)h.classList.add('is-long');}
  function hero(it,label,main){
    var s=el('section','psg-issue-head'),art1=el('div','psg-head-art',art(seedOf(it.id||'1'))),box=el('div','psg-issue-head-in'),copy=el('div','psg-issue-copy'),name=it.title||it.vol;
    row(copy,'p','psg-issue-vol',[label,it.title?it.vol:''].filter(Boolean).join(', '));
    var h=row(copy,main?'h1':'h2','',name);size(h,name);
    s.appendChild(art1);box.appendChild(cover(it,it.coverHref));box.appendChild(copy);s.appendChild(box);
    return{node:s,copy:copy};
  }
  function facts(list){var d=el('dl','psg-facts');list.forEach(function(f){if(!f[1])return;var w=el('div');row(w,'dt','',f[0]);row(w,'dd','',f[1]);d.appendChild(w);});return d.children.length?d:null;}
  function actions(list){var p=el('p','psg-issue-links');list.forEach(function(a,i){p.appendChild(link(a[1],a[0],i?'psg-text-link':'psg-button'));});return p;}
  function noIssue(label,h1){
    var h=hero({vol:'',title:'The first issue is in preparation',image:'',id:'first'},label,true);
    row(h.copy,'p','psg-issue-lead','Articles will be listed here as soon as they are published. The journal is open for submissions.');
    h.copy.appendChild(actions([['Submit manuscript',url('submission')],['See announcements',url('announcement')]]));h.node.classList.add('is-empty');
    var frag=document.createDocumentFragment(),body=el('div','psg-issue-body');frag.appendChild(h.node);
    /* the journal's own footer links, so that the page leads somewhere */
    [].slice.call(document.querySelectorAll('.afs-footer-column,.jc-ft-col')).slice(0,3).forEach(function(col,i){
      var s=el('section','psg-start'),g=el('div','psg-start-list');row(s,'h2','',['About the journal','For authors','Review and policies'][i]);
      [].forEach.call(col.querySelectorAll('a'),function(a){if(!/\/issue\//.test(a.href))g.appendChild(link(a.href,clean(a)));});
      s.appendChild(g);body.appendChild(s);
    });
    if(body.children.length)frag.appendChild(body);return frag;
  }
  function issueCard(it){
    var a=el('article','psg-issue-row'),c=el('div','psg-issue-row-copy');
    var pic=cover(it,it.href);pic.tabIndex=-1;pic.setAttribute('aria-hidden','true');a.appendChild(pic);
    if(it.title)row(c,'p','psg-issue-vol',it.vol);
    var h=el('h3'),l=link(it.href,it.title||it.vol);h.appendChild(l);c.appendChild(h);
    if(it.about)row(c,'p','psg-issue-about',it.about);
    c.appendChild(el('p','psg-issue-meta'));a.appendChild(c);return a;
  }
  /* Date and number of articles are not in the archive list, so they are read from each issue. */
  function known(){var d=pageData();return d&&d.issues||null;}
  function fill(it,put){
    var k=(known()||[]).filter(function(i){return issueId(i.href)===it.id;})[0];if(k){put({date:day(k.date),n:k.n});return;}
    fetch(it.href,{credentials:'same-origin'}).then(function(r){return r.ok?r.text():'';}).then(function(t){if(!t)return;var i=parseIssue(new DOMParser().parseFromString(t,'text/html')),n=0;i.sections.forEach(function(s){n+=s.items.length;});put({date:day(i.iso),n:n});}).catch(function(){});
  }
  function archivePage(view,doc){
    var list=parseArchive(doc),first=!/\/archive\/\d+/.test(location.pathname)||/\/archive\/1\/?$/.test(location.pathname);
    if(!list.length){view.appendChild(noIssue('Archives'));return;}
    view.appendChild(heading('Archives','Browse every published issue of this journal.',7));
    var body=el('div','psg-issue-body');view.appendChild(body);
    if(first){
      var it=list.shift(),s=el('section','psg-latest'),copy=el('div','psg-latest-copy');
      s.appendChild(cover(it,it.href));row(copy,'p','psg-issue-vol','Latest issue'+(it.title?', '+it.vol:''));
      var h=el('h2');h.appendChild(link(it.href,it.title||it.vol));size(h,it.title||it.vol);copy.appendChild(h);
      var ab=about(it.about);if(ab)copy.appendChild(ab);
      var slot=el('div');copy.appendChild(slot);fill(it,function(x){var f=facts([['Published',x.date],['Contents',x.n?count(x.n):'']]);if(f)slot.appendChild(f);});
      copy.appendChild(actions([['View this issue',it.href]]));s.appendChild(copy);body.appendChild(s);
    }
    var groups=[];list.forEach(function(i){var y=yearOf(i)||'Other issues',g=groups[groups.length-1];if(!g||g.y!==y)groups.push(g={y:y,items:[]});g.items.push(i);});
    groups.forEach(function(g){
      var s=el('section','psg-year'),box=el('div','psg-year-list');row(s,'h2','',g.y);
      g.items.forEach(function(i){var c=issueCard(i);box.appendChild(c);fill(i,function(x){c.querySelector('.psg-issue-meta').textContent=[x.date?'Published '+x.date:'',x.n?count(x.n):''].filter(Boolean).join(', ');});});
      s.appendChild(box);body.appendChild(s);
    });
    var pages=doc.querySelector('.cmp_pagination,.pagination');if(pages)body.appendChild(pages.cloneNode(true)).classList.add('psg-pages');
  }
  function issuePage(view,doc){
    var it=parseIssue(doc),n=0,pages=[];
    if(!doc.querySelector('.issue-toc')){view.appendChild(noIssue('Current issue'));return;}
    it.coverHref=it.image||'';
    it.sections.forEach(function(s){n+=s.items.length;s.items.forEach(function(a){(a.pages.match(/\d+/g)||[]).forEach(function(p){pages.push(+p);});});});
    var isCurrent=/\/issue\/current/.test(location.pathname),h=hero(it,isCurrent?'Current issue':'',true),ab=about(it.about);
    if(ab)h.copy.appendChild(ab);
    var f=facts([['Published',day(it.iso)],['Contents',n?count(n):''],['Pages',pages.length?Math.min.apply(0,pages)+'\u2013'+Math.max.apply(0,pages):'']]);if(f)h.copy.appendChild(f);
    var acts=it.files.map(function(g){return['Full issue '+clean(g),g.href];});
    h.copy.appendChild(actions(acts.concat([['Submit manuscript',url('submission')],['All issues',url('issue/archive')]])));
    if(it.coverHref){var c=h.node.querySelector('.psg-cover');c.setAttribute('aria-label','Open the full cover image');}
    view.appendChild(h.node);
    var body=el('div','psg-issue-body');view.appendChild(body);
    if(!n)body.appendChild(el('div','psg-empty','<h2>Articles are on their way</h2><p>This issue is open. Articles will be listed here as they are published.</p>'));
    it.sections.forEach(function(s){
      var sec=el('section','psg-contents'),list=el('div','psg-contents-list');row(sec,'h2','',s.name||'Articles');
      s.items.forEach(function(a){
        var r=el('article','psg-item'),c=el('div','psg-item-copy'),t=el('h3'),m=el('p','psg-item-meta'),side=el('div','psg-item-files');
        t.appendChild(link(a.href,a.title));c.appendChild(t);row(c,'p','psg-item-authors',a.authors);
        if(a.pages)row(m,'span','','Pages '+a.pages.replace(/-/g,'\u2013'));
        if(a.views)row(m,'span','',a.views+' views');if(a.downloads)row(m,'span','',a.downloads+' downloads');
        if(a.doi)m.appendChild(link(a.doi,a.doi.replace(/^https?:\/\/(dx\.)?/,'')));
        if(m.children.length)c.appendChild(m);
        a.files.forEach(function(g){var b=link(g.href,g.label,'psg-file');b.setAttribute('aria-label',g.label+': '+a.title);side.appendChild(b);});
        r.appendChild(c);if(a.files.length)r.appendChild(side);list.appendChild(r);
      });
      sec.appendChild(list);body.appendChild(sec);
    });
    function rest(all){
      /* OJS forwards /issue/current to /issue/view/N, so the newest issue is recognised here */
      if(!isCurrent&&all[0]&&all[0].id===it.id){var v=h.copy.querySelector('.psg-issue-vol');if(v)v.textContent='Current issue, '+v.textContent;else h.copy.insertBefore(el('p','psg-issue-vol','Current issue'),h.copy.firstChild);}
      var others=all.filter(function(o){return o.id!==it.id&&o.vol!==it.vol;}).slice(0,3);if(!others.length)return;
      var s=el('section','psg-others'),g=el('div','psg-others-list');g.style.setProperty('--n',others.length);
      row(s,'h2','','Other issues');others.forEach(function(o){o.about='';g.appendChild(issueCard(o));});s.appendChild(g);body.appendChild(s);
    }
    /* the theme writes the list of issues into the page; without it the archive page is read */
    if(known())rest(known().map(function(i){var s=i.title?{vol:i.series,title:i.title}:split(i.series);return{href:i.href,id:issueId(i.href),vol:s.vol||i.series,title:s.vol&&s.title!==s.vol?s.title:'',image:i.image,about:''};}));
    else fetch(url('issue/archive'),{credentials:'same-origin'}).then(function(r){return r.ok?r.text():'';}).then(function(t){rest(parseArchive(new DOMParser().parseFromString(t,'text/html')));}).catch(function(){});
  }
  function issuePages(){
    var kind=/\/issue\/(archive|current|view)(?:\/|$)/.exec(location.pathname),doc=window.psgIssueSource;
    if(!kind||!doc||document.querySelector('.psg-view'))return;
    var view=el(GROUP==='a'?'div':'main','psg-view');view.id='psg-view';
    if(kind[1]==='archive')archivePage(view,doc);else issuePage(view,doc);
    document.body.classList.add('psg-has-head','psg-issue-on');
    if(GROUP==='a')document.querySelector('#afs-unified-root .afs-route').appendChild(view);
    else{var foot=document.getElementById('jc-footer');foot.parentNode.insertBefore(view,foot);var skip=document.getElementById('jc-series-skip');if(skip)skip.href='#psg-view';}
    document.documentElement.classList.remove('psg-issue-wait');
  }
  /* Article pages. Text comes from the clean copy of the OJS markup (window.psgArticleSource);
     the citation tools, metrics badges and contributor roles are the live OJS elements, moved. */
  function words(n){return n.replace(/\B(?=(\d{3})+(?!\d))/g,',');}
  /* What an author has also published in this journal comes with the page, in the order of the authors. */
  function worksOf(list){
    var w=(pageData()||{}).works||[];
    list.forEach(function(a){var id=String(a.orcid||'').match(/\d{4}-\d{4}-\d{4}-\d{3}[\dX]/i),matches=w.filter(function(o){return id?String(o.orcid||'').toUpperCase()===id[0].toUpperCase():o.name===a.name;});var x=matches.length===1?matches[0]:null;a.works=x&&x.items||[];a.known=x&&x.name||a.name;});
    return list;
  }
  function works(a){
    var s=el('section','psg-bio-works');s.appendChild(el('h3','','Also in this journal'));
    a.works.forEach(function(w){var l=link(w.href,w.title),t=el('time');t.textContent=day(w.date);l.appendChild(t);s.appendChild(l);});
    s.appendChild(link(url('search/search')+'?authors='+encodeURIComponent(a.known),'Search by author name','psg-all'));return s;
  }
  function authorsOf(doc){return [].map.call(doc.querySelectorAll('.author-entry'),function(e){
    var b=e.querySelector('.author-name'),box=doc.getElementById(b&&b.getAttribute('aria-controls')||'-'),copy=b?b.cloneNode(true):e.cloneNode(true);
    [].forEach.call(copy.querySelectorAll('sup'),function(s){s.remove();});
    var a={name:clean(copy),places:[].map.call(e.querySelectorAll('.affil-sup'),function(s){return s.getAttribute('data-affil');}).filter(Boolean),main:!!e.querySelector('.contact-sup'),ror:{}};
    if(box){
      [].forEach.call(box.querySelectorAll('.wos-author-detail-item'),function(i){
        var r=i.querySelector('a[href*="ror.org"]'),o=i.querySelector('a[href*="orcid.org"]'),m=i.querySelector('a[href^="mailto:"],a[href*="email-protection"]');
        if(r)a.ror[clean(i)]=r.href;if(o)a.orcid=o.href;if(m)a.mail=m;
      });
    }
    return a;
  });}
  function mailLink(live,a){
    /* the address is decoded by Cloudflare in the live page */
    var m=a.mail,f=m&&[].filter.call(document.querySelectorAll('.wos-author-details-box'),function(b){return clean(b.querySelector('strong'))===a.name;})[0];
    var l=f&&f.querySelector('a[href^="mailto:"]')||m;if(!l||!/@/.test(clean(l)))return null;
    var s=clean(l);return link('mailto:'+s,s);
  }
  /* Gives every author the biography that OJS lists under the abstract. Returns what belongs to nobody. */
  function biographies(box,list){
    var rest=el('div'),into=rest;if(!box)return rest;
    [].forEach.call(box.querySelectorAll(':scope>:not(h2)'),function(part){
      [].slice.call(part.childNodes).forEach(function(n){
        var s=n.nodeType===1&&n.tagName==='P'&&n.firstElementChild,name=s&&s.tagName==='STRONG'?clean(s):'';
        var a=name&&clean(n)===(name+' '+clean(s.nextElementSibling)).trim()&&list.filter(function(x){return x.name===name&&!x.bio;})[0];
        if(a)into=a.bio=el('div','psg-prose');else into.appendChild(n);
      });
    });
    list.forEach(function(a){a.alone=list.length<2;if(a.bio&&!clean(a.bio))delete a.bio;});
    return rest;
  }
  /* The biography opens beside the page, above everything else; on a narrow screen it covers the page. */
  var bioBox=null,bioBy=null;
  function bioClose(back){
    var by=bioBy;if(!by)return;bioBy=null;
    if(bioBox.open)bioBox.close();if(bioBox.hidePopover&&bioBox.matches(':popover-open'))bioBox.hidePopover();
    bioBox.classList.remove('is-open');by.setAttribute('aria-expanded','false');if(back)by.focus({preventScroll:true});
  }
  function bioOpen(a,button){
    var same=bioBy===button;bioClose();if(same)return;
    if(!bioBox){
      bioBox=el('dialog','psg-bio');bioBox.setAttribute('aria-labelledby','psg-bio-name');bioBox.setAttribute('popover','manual');
      document.addEventListener('keydown',function(e){if(e.key==='Escape'&&bioBy){e.preventDefault();bioClose(true);}});
      bioBox.addEventListener('cancel',function(e){e.preventDefault();bioClose(true);});
      document.addEventListener('click',function(e){if(bioBy&&!e.target.closest('.psg-author-open')&&!e.target.closest('.psg-bio-in'))bioClose();});
    }
    var inn=el('div','psg-bio-in'),x=el('button','psg-bio-close'),f=el('div','psg-bio-facts');
    x.type='button';x.setAttribute('aria-label','Close');x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    x.addEventListener('click',function(){bioClose(true);});
    inn.appendChild(x);row(inn,'h2','',a.name);inn.querySelector('h2').id='psg-bio-name';
    a.places.forEach(function(p){var r=el('p');if(a.ror[p]){var l=link(a.ror[p],p);l.target='_blank';l.rel='noopener';r.appendChild(l);}else r.textContent=p;f.appendChild(r);});
    var m=a.main&&mailLink(document,a);if(m||a.main&&!a.alone){var c=el('p');c.textContent=(a.alone?'Contact':'Corresponding author')+(m?': ':'');if(m)c.appendChild(m);f.appendChild(c);}
    if(a.orcid){var o=el('p'),id=link(a.orcid,a.orcid.replace(/^https?:\/\/(www\.)?/,''));id.target='_blank';id.rel='noopener';o.appendChild(id);f.appendChild(o);}
    if(f.children.length)inn.appendChild(f);
    if(a.bio)inn.appendChild(a.bio);if(a.works.length)inn.appendChild(works(a));bioBox.innerHTML='';bioBox.appendChild(inn);
    document.getElementById('psg-view').appendChild(bioBox);
    bioBy=button;button.setAttribute('aria-expanded','true');bioBox.classList.add('is-open');
    if(matchMedia('(max-width:760px)').matches)bioBox.showModal();else if(bioBox.showPopover)bioBox.showPopover();else bioBox.show();
    bioBox.scrollTop=0;x.focus({preventScroll:true});
  }
  function people(list){
    var all=[],box=el('div','psg-people'),line=el('p','psg-authors'),many=list.length>3;
    list.forEach(function(a){a.places.forEach(function(p){if(all.indexOf(p)<0)all.push(p);});});
    list.forEach(function(a,i){
      var s=el('span','psg-author'),open=a.bio||a.works.length,t=el(open?'button':'span',open?'psg-author-open':'');t.textContent=a.name;s.appendChild(t);
      if(open){t.type='button';t.title='About '+a.name;t.setAttribute('aria-haspopup','dialog');t.setAttribute('aria-expanded','false');t.addEventListener('click',function(){bioOpen(a,t);});}
      var marks=(all.length>1?a.places.map(function(p){return all.indexOf(p)+1;}):[]).concat(a.main&&list.length>1?['*']:[]);
      if(marks.length)row(s,'sup','',marks.join(','));
      if(a.orcid){var o=link(a.orcid,'iD','psg-orcid');o.setAttribute('aria-label','ORCID record of '+a.name);o.target='_blank';o.rel='noopener';s.appendChild(o);}
      if(i<list.length-1)s.appendChild(document.createTextNode(','));
      line.appendChild(s);line.appendChild(document.createTextNode(' '));
    });
    box.appendChild(line);
    var more=el('div','psg-places'),ror={};list.forEach(function(a){for(var k in a.ror)ror[k]=a.ror[k];});
    all.forEach(function(p,i){var r=el('p');if(all.length>1)row(r,'sup','',String(i+1));if(ror[p]){var l=link(ror[p],p);l.target='_blank';l.rel='noopener';r.appendChild(l);}else r.appendChild(document.createTextNode(p));more.appendChild(r);});
    list.filter(function(a){return a.main;}).forEach(function(a){var m=mailLink(document,a);if(!m&&list.length<2)return;var r=el('p');if(list.length>1)row(r,'sup','','*');r.appendChild(document.createTextNode((list.length>1?'Corresponding author: '+a.name:'Contact')+(m?(list.length>1?', ':': '):'')));if(m)r.appendChild(m);more.appendChild(r);});
    if(!more.children.length)return box;
    if(many){
      var b=el('button','psg-more-text');b.type='button';b.setAttribute('aria-expanded','false');b.textContent='Show affiliations';more.hidden=true;more.id='psg-places';b.setAttribute('aria-controls','psg-places');
      b.addEventListener('click',function(){more.hidden=!more.hidden;b.setAttribute('aria-expanded',String(!more.hidden));b.textContent=more.hidden?'Show affiliations':'Hide affiliations';});box.appendChild(b);
    }
    box.appendChild(more);return box;
  }
  function related(doc,sel,skip){return [].map.call(doc.querySelectorAll(sel+' li'),function(li){
    var a=li.querySelector('a[href*="/article/view/"]'),i=li.querySelector('a[href*="/issue/view/"]');if(!a)return null;
    var who='',n=li.firstChild;while(n&&n!==a){who+=n.textContent;n=n.nextSibling;}
    var vol=/Vol\.[^:]*?\(\d{4}\)/.exec(clean(i));
    return{href:a.href,title:clean(a),who:who.replace(/\s+/g,' ').replace(/[\s,]+$/,'').trim(),vol:vol?vol[0]:''};
  }).filter(function(r){if(!r||skip[r.href])return false;skip[r.href]=1;return true;});}
  function copyText(t,ok){
    function old(){var a=el('textarea');a.value=t;a.style.position='fixed';document.body.appendChild(a);a.select();try{if(document.execCommand('copy'))ok();}catch(e){}a.remove();}
    if(navigator.clipboard)navigator.clipboard.writeText(t).then(ok,old);else old();
  }
  function copyButton(label,text){
    var b=el('button','psg-copy');b.type='button';b.textContent=label;
    b.addEventListener('click',function(){copyText(text(),function(){b.textContent='Copied';setTimeout(function(){b.textContent=label;},2000);});});
    return b;
  }
  var ICONS={"linkedin": "M6.7 21.5H2.8H6.7H2.8V8.8H6.7ZM4.8 7.1Q3.8 7 3.2 6.4Q2.5 5.8 2.5 4.8Q2.5 3.5 3.6 2.8Q4.8 2.2 5.9 2.8Q7 3.5 7.1 4.8Q7 5.8 6.4 6.4Q5.8 7 4.8 7.1ZM21.5 21.5H17.6H21.5H17.6V15.3Q17.6 14.2 17.3 13.1Q17 12 15.5 12Q14 12 13.6 13Q13.1 14 13.1 15.2V21.5H9.2V8.8H13V10.6H13.1Q13.4 9.8 14.4 9.2Q15.3 8.5 16.8 8.5Q19.7 8.6 20.6 10.2Q21.6 11.9 21.5 14.5V21.5Z", "print": "M7.2 2.5Q6.2 2.5 5.6 3.2Q4.9 3.9 4.9 4.9V8.4H7.2V4.9H15.7L16.8 6V8.4H19.1V6Q19.1 5 18.4 4.3L17.3 3.2Q16.6 2.5 15.7 2.5H7.2ZM16.8 15.6V16.8V15.6V16.8V19.1H7.2V16.8V16.2V15.6H16.8ZM19.1 16.8H20.3H19.1H20.3Q20.8 16.8 21.2 16.4Q21.5 16.1 21.5 15.6V12Q21.5 11 20.8 10.3Q20.1 9.7 19.1 9.6H4.9Q3.9 9.7 3.2 10.3Q2.5 11 2.5 12V15.6Q2.5 16.1 2.8 16.4Q3.2 16.8 3.7 16.8H4.9V19.1Q4.9 20.1 5.6 20.8Q6.2 21.5 7.2 21.5H16.8Q17.8 21.5 18.4 20.8Q19.1 20.1 19.1 19.1V16.8ZM18.5 11.7Q19.3 11.8 19.4 12.6Q19.3 13.4 18.5 13.5Q17.7 13.4 17.6 12.6Q17.7 11.8 18.5 11.7Z", "buffer": "M20.7 17.3 12.3 21.4 20.7 17.3 12.3 21.4Q12 21.6 11.7 21.4L3.3 17.3Q3.1 17.1 3.3 17L5.3 16Q5.7 15.9 6 16L11.7 18.8Q12 19 12.3 18.8L18 16Q18.3 15.9 18.7 16L20.7 17Q20.9 17.1 20.7 17.3ZM20.7 11.5 18.7 10.5 20.7 11.5 18.7 10.5Q18.3 10.4 18 10.5L12.3 13.4Q12 13.5 11.7 13.4L6 10.5Q5.7 10.4 5.3 10.5L3.3 11.5Q3.1 11.7 3.3 11.8L11.7 15.9Q12 16.1 12.3 15.9L20.7 11.8Q20.9 11.7 20.7 11.5ZM3.3 6.7 11.7 10.5 3.3 6.7 11.7 10.5Q12 10.6 12.3 10.5L20.7 6.7Q20.9 6.5 20.7 6.4L12.3 2.5Q12 2.5 11.7 2.5L3.3 6.4Q3.1 6.5 3.3 6.7Z", "telegram": "M12 2.5Q9.4 2.5 7.2 3.8Q5.1 5.1 3.8 7.2Q2.5 9.4 2.5 12Q2.5 14.6 3.8 16.8Q5.1 18.9 7.2 20.2Q9.4 21.5 12 21.5Q14.6 21.5 16.8 20.2Q18.9 18.9 20.2 16.8Q21.5 14.6 21.5 12Q21.5 9.4 20.2 7.2Q18.9 5.1 16.8 3.8Q14.6 2.5 12 2.5ZM16.4 9Q16.3 9.7 16.1 11Q15.9 12.3 15.7 13.6Q15.5 14.9 15.3 15.8Q15.1 16.8 14.7 16.8Q14.1 16.8 13.5 16.3Q13.3 16.2 13.2 16.1Q12.5 15.6 12.1 15.3Q11.6 15 11 14.6Q10.5 14.2 10.6 14Q10.7 13.6 11 13.3Q11.2 13.2 11.3 13.1Q11.3 13 11.7 12.7Q12.3 12.2 13 11.4Q13.8 10.7 13.9 10.5Q13.9 10.5 13.8 10.4Q13.7 10.3 13.6 10.4Q13.5 10.4 9.6 13Q9.1 13.4 8.6 13.4Q8.3 13.4 7.9 13.3Q7.5 13.2 7.1 13Q7 13 6.9 13Q6.1 12.8 6.1 12.4Q6.1 12.2 6.8 11.9Q11 10.1 12.3 9.5Q14.3 8.7 14.9 8.5Q15.7 8.2 15.9 8.2Q16.1 8.2 16.3 8.3Q16.4 8.4 16.4 8.6Q16.4 8.8 16.4 9Z", "reddit": "M16.3 7.7Q15.6 7.6 15.1 7.2Q14.6 6.8 14.4 6.1Q13.6 6.2 13 6.9Q12.4 7.5 12.4 8.4Q15.1 8.6 17 9.8Q17.8 9.2 18.7 9.2Q19.9 9.3 20.7 10Q21.5 10.8 21.5 12Q21.5 12.8 21.1 13.5Q20.6 14.2 19.9 14.5Q19.8 17 17.5 18.6Q15.3 20.2 12 20.3Q8.7 20.2 6.5 18.6Q4.2 17 4.1 14.5Q3.4 14.2 2.9 13.5Q2.5 12.9 2.5 12Q2.5 10.8 3.3 10Q4.1 9.3 5.3 9.2Q6.2 9.2 7 9.8Q8.9 8.6 11.6 8.4Q11.6 7.2 12.4 6.3Q13.2 5.4 14.4 5.2Q14.6 4.6 15.1 4.1Q15.6 3.7 16.3 3.7Q17.2 3.7 17.8 4.3Q18.3 4.8 18.3 5.7Q18.3 6.5 17.8 7.1Q17.2 7.6 16.3 7.7ZM8.4 12Q7.7 12 7.3 12.5Q6.9 13 6.8 13.7Q6.8 14.5 7.2 14.8Q7.7 15.2 8.3 15.2Q9.5 15.2 9.7 13.8Q9.7 13 9.3 12.5Q9 12 8.3 12ZM17.2 13.7Q17.1 13 16.7 12.5Q16.3 12 15.7 12Q15.1 12 14.7 12.5Q14.3 13 14.3 13.8Q14.5 15.2 15.7 15.2Q16.3 15.2 16.8 14.8Q17.2 14.5 17.2 13.7ZM14.9 16.4Q15 16.1 14.7 16.1Q13.4 15.9 12 15.9Q10.6 15.9 9.3 16.1Q9 16.1 9.1 16.4Q9.5 17.2 10.2 17.8Q11 18.3 12 18.3Q13 18.3 13.8 17.8Q14.6 17.2 14.9 16.4Z", "weibo": "M17.6 9.7Q17.8 9 17.4 8.5Q16.9 8 16.2 8.2Q15.6 8.2 15.5 7.7Q15.4 7.2 16 6.9Q17.4 6.7 18.3 7.7Q19.2 8.7 18.8 10.1Q18.5 10.6 18 10.5Q17.5 10.3 17.6 9.7ZM10.5 19.7Q8.5 19.7 6.7 19.1Q4.8 18.5 3.7 17.3Q2.5 16.2 2.5 14.6Q2.6 12.1 5.3 9.3Q7.2 7.4 8.9 6.8Q10.6 6.2 11.4 6.7Q12.3 7.3 11.8 9.1Q11.7 9.4 11.9 9.4Q12.1 9.4 12.2 9.3Q12.2 9.3 12.2 9.3Q14.5 8.4 15.8 8.9Q17.1 9.3 16.5 11.2Q16.3 11.6 16.8 11.7Q19.2 12.6 19.1 14.5Q18.9 16.4 16.6 18Q14.3 19.6 10.5 19.7ZM15.8 14.2Q15.6 12.7 13.9 11.8Q12.2 10.9 9.7 11.1Q7.3 11.3 5.8 12.6Q4.3 13.8 4.4 15.4Q4.6 17 6.4 17.9Q8.1 18.8 10.5 18.6Q12.9 18.3 14.4 17.1Q15.9 15.8 15.8 14.2ZM15.4 4.4Q14.7 4.7 14.9 5.3Q15 5.9 15.7 5.8Q17.1 5.6 18.2 6.2Q19.3 6.8 19.8 7.9Q20.3 9.1 19.9 10.4Q19.8 11.1 20.4 11.3Q21 11.5 21.3 10.9Q21.8 9 21.1 7.4Q20.4 5.8 18.9 4.9Q17.4 4 15.4 4.4ZM12.5 16Q12 17.1 10.8 17.6Q9.7 18 8.4 17.7Q7.3 17.3 6.9 16.3Q6.5 15.4 7 14.4Q7.5 13.4 8.6 12.9Q9.6 12.4 10.8 12.7Q12 13 12.5 13.9Q13 14.8 12.5 16ZM9.3 14.8Q8.9 14.7 8.5 14.8Q8.1 15 7.9 15.3Q7.4 16.1 8.2 16.6Q8.6 16.7 9 16.6Q9.4 16.5 9.7 16.1Q10.1 15.3 9.3 14.8ZM10.5 14.4Q10.2 14.3 10 14.5Q9.8 14.9 10.1 15Q10.4 15.1 10.7 14.8Q10.8 14.5 10.5 14.4Z", "pinterest": "M12.5 2.5Q9.4 2.5 7.1 4.3Q4.8 6.1 4.7 9.3Q4.8 11.3 5.6 12.4Q6.4 13.5 7.1 13.5Q7.4 13.5 7.5 12.9Q7.7 12.4 7.7 12.2Q7.7 12 7.5 11.7Q7.2 11.3 7 10.8Q6.8 10.3 6.8 9.6Q6.9 7.2 8.3 5.8Q9.8 4.4 12.2 4.3Q14.1 4.4 15.4 5.4Q16.6 6.5 16.6 8.5Q16.7 9.6 16.3 10.9Q16 12.3 15.3 13.3Q14.5 14.3 13.2 14.4Q12.5 14.4 12 13.9Q11.5 13.4 11.5 12.7Q11.5 11.6 12 10.5Q12.4 9.5 12.5 8.4Q12.4 7.1 11.5 6.8Q10.7 6.5 9.8 7.2Q9 7.8 8.9 9.4Q8.9 10.4 9.3 11.3Q9.1 12.1 8.8 13.1Q8.4 14.7 8 16.3Q7.7 17.9 7.7 19.2Q7.7 20 7.8 20.8Q7.8 21.1 7.8 21.4Q7.8 21.4 7.9 21.4Q7.9 21.6 8.1 21.4Q9.3 19.8 9.7 18.8Q10.1 17.8 10.5 16.1Q10.6 15.5 10.8 14.8Q11.2 15.5 12 15.9Q12.7 16.2 13.4 16.2Q15.5 16.2 16.8 15.1Q18.1 14 18.7 12.3Q19.3 10.5 19.3 8.8Q19.2 5.9 17.2 4.2Q15.2 2.5 12.5 2.5Z", "tumblr": "M17.6 20.3Q17.2 20.8 16.2 21.1Q15.3 21.5 13.9 21.5Q11.7 21.5 10.6 20.6Q9.4 19.7 8.9 18.5Q8.5 17.3 8.5 16.3V10.9H6.7Q6.4 10.9 6.4 10.6V8Q6.4 7.6 6.8 7.4Q8.5 6.8 9.2 5.5Q9.8 4.3 9.9 3.1Q10 2.5 10.5 2.5H13.2Q13.5 2.5 13.5 2.9V7.1H16.6Q16.9 7.2 17 7.5V10.6Q16.9 10.9 16.6 10.9H13.5V15.9Q13.5 16.8 14.1 17.2Q14.8 17.6 16 17.2Q16.3 17.1 16.5 17.1Q16.7 17.2 16.8 17.4L17.6 19.8Q17.7 20.1 17.6 20.3Z", "xing": "M10.8 10Q10.7 10.2 9.7 12Q8.9 13.2 7.8 15.3Q7.5 15.8 7 15.8H4.3Q3.7 15.7 3.9 15.2L6.8 10Q6.9 10 6.8 10L5 6.8Q4.7 6.3 5.3 6.2H8.1Q8.6 6.2 8.9 6.8L10.8 10ZM20.1 3.1 14 13.8 20.1 3.1 14 13.8 17.9 20.9Q18.1 21.4 17.5 21.5H14.8Q14.2 21.5 14 21L10 13.8Q10.1 13.7 10.9 12.5Q12.3 10 16.2 3Q16.5 2.5 16.9 2.5H19.7Q20.3 2.6 20.1 3.1Z", "vk": "M3.8 3.8Q2.9 4.8 2.7 6.6Q2.5 8.4 2.5 11.6V12.4Q2.5 15.6 2.7 17.4Q2.9 19.2 3.8 20.2Q4.8 21.1 6.6 21.3Q8.4 21.5 11.6 21.5H12.4Q15.6 21.5 17.4 21.3Q19.2 21.1 20.2 20.2Q21.1 19.2 21.3 17.4Q21.5 15.6 21.5 12.4V11.6Q21.5 8.4 21.3 6.6Q21.1 4.8 20.2 3.8Q19.2 2.9 17.4 2.7Q15.6 2.5 12.4 2.5H11.6Q8.4 2.5 6.6 2.7Q4.8 2.9 3.8 3.8ZM5.7 8.3H7.9H5.7H7.9Q8 11 8.9 12.3Q9.8 13.5 10.8 13.7V8.3H12.8V11.4Q13.8 11.3 14.7 10.4Q15.5 9.5 15.9 8.3H17.9Q17.6 9.5 16.9 10.6Q16.2 11.6 15.1 12.2Q16.3 12.8 17.2 13.9Q18 14.9 18.4 16.2H16.1Q15.8 15.1 14.9 14.3Q14 13.5 12.8 13.4V16.2H12.6Q9.3 16.2 7.6 14.1Q5.8 12 5.7 8.3Z", "x": "M17.7 3H20.8H17.7H20.8L14.1 10.6L22 21H15.8L11 14.7L5.5 21H2.4L9.6 12.9L2 3H8.3L12.7 8.7L17.7 3ZM16.7 19.2H18.4H16.7H18.4L7.4 4.7H5.6L16.7 19.2Z", "facebook": "M8.9 13.7V22V13.7V22H13.4V13.7H16.8L17.5 9.9H13.4V8.5Q13.4 7 14.1 6.4Q14.7 5.7 16.3 5.7Q17.2 5.7 17.7 5.8V2.3Q17.2 2.2 16.4 2.1Q15.6 2 15 2Q8.8 1.9 8.9 8.2V9.9H6.3V13.7H8.9Z", "whatsapp": "M19 4.9Q16.1 2 12 2Q9.2 2 7 3.3Q4.8 4.7 3.4 6.9Q2.1 9.1 2.1 11.9Q2.1 14.6 3.4 16.9L2 22L7.3 20.6Q9.5 21.8 12 21.8Q14.8 21.8 17 20.5Q19.3 19.1 20.6 16.9Q22 14.7 22 11.9Q22 9.9 21.2 8.1Q20.4 6.3 19 4.9ZM12 20.2Q9.7 20.1 7.8 19L7.5 18.8L4.4 19.6L5.2 16.6L5 16.3Q3.8 14.3 3.7 11.9Q3.8 8.4 6.2 6.1Q8.5 3.7 12 3.7Q15.4 3.7 17.8 6.1Q20.3 8.5 20.3 11.9Q20.2 15.4 17.8 17.8Q15.5 20.1 12 20.2ZM16.5 14Q16.3 13.9 15.7 13.6Q15 13.3 14.8 13.2Q14.5 13 14.3 13.3Q14.1 13.5 13.9 13.8Q13.6 14.1 13.5 14.3Q13.3 14.5 12.9 14.3Q11.9 13.8 11.1 13.2Q10.3 12.6 9.6 11.4Q9.4 11.1 9.7 10.8Q9.9 10.7 10.3 10Q10.4 9.8 10.3 9.6Q10.2 9.5 10.1 9.1Q9.9 8.8 9.8 8.3Q9.6 8 9.5 7.8Q9.2 7.2 9 7.4Q9 7.4 9 7.4Q8.7 7.4 8.5 7.4Q8.2 7.3 7.8 7.6Q7.8 7.7 7.8 7.7Q7.5 7.9 7.3 8.4Q7 8.9 7 9.7Q7 10.6 7.4 11.4Q7.8 12.1 7.9 12.3Q7.9 12.3 8 12.3Q8 12.3 8 12.4Q8.2 12.8 9.4 14Q10.4 15.2 12.2 16Q13.3 16.5 14 16.6Q14.6 16.7 15.2 16.6Q15.6 16.6 16.1 16.2Q16.6 15.9 16.8 15.5Q17.1 14.5 17 14.3Q16.9 14.1 16.6 14.1Q16.6 14 16.5 14Z", "link": "M20.6 12.4Q22 10.9 22 9Q22 7.1 20.6 5.6Q19.3 4.4 17.6 4.2Q15.9 4.1 14.5 5.1L14.4 5.1Q14 5.4 14 5.8Q13.9 6.2 14.2 6.6Q14.4 7 14.8 7Q15.2 7.1 15.6 6.9L15.7 6.8Q16.5 6.3 17.4 6.3Q18.4 6.4 19.1 7.1Q19.9 7.9 19.9 9Q19.9 10.1 19.1 10.9L15.4 14.6Q14.5 15.4 13.5 15.4Q12.4 15.4 11.6 14.6Q10.9 13.9 10.8 12.9Q10.8 12 11.3 11.2L11.4 11.1Q11.6 10.7 11.5 10.3Q11.5 9.9 11.1 9.6Q10.7 9.4 10.3 9.5Q9.9 9.5 9.6 9.9L9.6 9.9Q8.6 11.4 8.7 13.1Q8.9 14.8 10.1 16.1Q11.6 17.5 13.5 17.5Q15.4 17.5 16.9 16.1L20.6 12.4ZM3.4 11.6Q2 13.1 2 15Q2 16.9 3.4 18.4Q4.7 19.6 6.4 19.8Q8.1 19.9 9.6 18.9L9.6 18.9Q10 18.6 10 18.2Q10.1 17.8 9.9 17.4Q9.6 17 9.2 17Q8.8 16.9 8.4 17.1L8.3 17.2Q7.5 17.7 6.6 17.7Q5.6 17.6 4.9 16.9Q4.1 16.1 4.1 15Q4.1 13.9 4.9 13.1L8.6 9.4Q9.5 8.6 10.5 8.6Q11.6 8.6 12.4 9.4Q13.1 10.1 13.2 11.1Q13.2 12 12.7 12.8L12.6 12.9Q12.4 13.3 12.5 13.7Q12.5 14.1 12.9 14.4Q13.3 14.6 13.7 14.5Q14.1 14.5 14.4 14.1L14.4 14.1Q15.4 12.6 15.3 10.9Q15.1 9.2 13.9 7.9Q12.4 6.5 10.5 6.5Q8.6 6.5 7.1 7.9L3.4 11.6Z", "mail": "M3.9 4.5Q3.1 4.5 2.5 5Q2 5.6 2 6.4Q2 7.3 2.7 7.9L11.3 14.3Q12 14.7 12.7 14.3L21.3 7.9Q22 7.3 22 6.4Q22 5.6 21.5 5Q20.9 4.5 20.1 4.5H3.9ZM2 8.9V17V8.9V17Q2 18.1 2.7 18.8Q3.4 19.5 4.5 19.5H19.5Q20.6 19.5 21.3 18.8Q22 18.1 22 17V8.9L13.5 15.2Q12.8 15.8 12 15.8Q11.2 15.8 10.5 15.2L2 8.9Z"};
  function icon(n){return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path fill="currentColor" d="'+ICONS[n]+'"/></svg>';}
  /* Corrections. The state is read from the title or section, for example "[Corrected] ...", "Correction to: ..." or
     "Erratum: ...". Link only an unambiguous target DOI or a complete, unique matching title. */
  var NOTICES=[['Expression of concern',/^[\s\[\(\u3010]*expression of concern/i],['Retraction',/^[\s\[\(\u3010]*(?:notice of retraction\b|retraction notice\b|retraction\s*(?:[\]\):\uff1a\u2013\u2014-]|to\b|note\b|$)|\u64a4\u7a3f)/i],['Correction',/^[\s\[\(\u3010]*(?:notice of correction\b|(?:(?:author|publisher)(?:['\u2019]s)?\s+)?(?:correction|errat(?:um|a)|corrigend(?:um|a)|addendum)(?:\s+notice)?\s*(?:[\]\):\uff1a\u2013\u2014-]|to\b|$)|\u66f4\u6b63|\u52d8\u8aa4|\u52d8\u8bef)/i]];
  function noticeKind(title,section){
    for(var i=0;i<NOTICES.length;i++)if(NOTICES[i][1].test(title))return NOTICES[i][0];
    return/^(?:corrections?|errat(?:um|a)|corrigend(?:um|a)|correction notices?)$/i.test(section||'')?'Correction':/^retraction(?:s| notices?)$/i.test(section||'')?'Retraction':'';
  }
  function plain(t){return String(t||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();}
  function bareTitle(t){
    t=t.replace(/^\s*notice of (?=retraction\b|correction\b)/i,'').replace(/^\s*(?:retracted|corrected)(?:\s+(?:article|paper))?\s*[:\uff1a\u2013\u2014-]\s*/i,'');
    var isNotice=noticeKind(t);t=t.replace(/^\s*[\[\(\u3010][^\]\)\u3011]{2,40}[\]\)\u3011]\s*[:\uff1a]?\s*/,'');
    if(isNotice)t=t.replace(/^\s*(?:(?:author|publisher)(?:['\u2019]s)?\s+)?(?:correction|errat(?:um|a)|corrigend(?:um|a)|addendum|retraction|expression of concern)(?:\s+(?:notice|note))?(?:\s+(?:to|of|for)\b)?\s*[:\uff1a\u2013\u2014-]*\s*/i,'').replace(/^\s*(?:\u66f4\u6b63|\u52d8\u8aa4|\u52d8\u8bef|\u64a4\u7a3f)(?:\u516c\u544a|\u901a\u77e5|\u8072\u660e|\u58f0\u660e)?\s*[:\uff1a]?\s*/,'');
    return t.replace(/^["'\u201c\u2018]+|["'\u201d\u2019.]+$/g,'').trim();
  }
  function notice(where,name,text,href,label){
    var n=el('p','psg-notice'+(/retract|concern/i.test(name)?' is-retraction':''));row(n,'strong','',name);n.appendChild(document.createTextNode(text+' '));if(href)n.appendChild(link(href,label));
    where.insertBefore(n,where.firstChild);return n;
  }
  /* Notices and articles find each other by the full article title or by the DOI. A notice can be
     published as an article or as an announcement; both are looked up. */
  function doiOf(text){var m=/10\.\d{4,9}\/[^\s"'<>;,)\]]+/i.exec(text||'');return m?m[0].replace(/\.+$/,'').toLowerCase():'';} function targetOf(text,own){var ds=Array.from(new Set((String(text||'').match(/10\.\d{4,9}\/[^\s"'<>;,)\]]+/gi)||[]).map(doiOf).filter(function(d){return d&&d!==own;})));return {targetDoi:ds.length===1?ds[0]:'',ambiguousDoi:ds.length>1};}
  function get(path){return fetch(/^https?:/.test(path)?path:url(path),{credentials:'same-origin'}).then(function(r){return r.ok?r.text():'';}).then(function(t){return new DOMParser().parseFromString(t,'text/html');}).catch(function(){return document.implementation.createHTMLDocument('');});}
  function articlesIn(d){return [].map.call(d.querySelectorAll('.article-summary'),function(c){
    var a=c.querySelector('.media-heading a,h3 a,a[href*="/article/view/"]'),id=a&&/\/article\/view\/([^\/?#]+)/.exec(a.href);
    return id?{href:a.href,id:id[1],title:clean(a),doi:doiOf(c.innerHTML)}:null;
  }).filter(Boolean);}
  /* The OJS search finds nothing when a query holds a hyphenated word, a curly quote or Chinese text, so only plain words are sent. */
  function searchArticles(title){
    var w=[];title.split(/\s+/).forEach(function(x){var m=/^[(\["]*([A-Za-z]{5,})[)\]".,:;?!]*$/.exec(x);if(m&&w.indexOf(m[1])<0&&w.length<5)w.push(m[1]);});
    return w.length?get('search/search?query='+encodeURIComponent(w.join(' '))).then(articlesIn):Promise.resolve([]);
  }
  function findArticle(title,doi,not){
    var key=plain(title);
    function pick(list,complete){var generic=!key||/^(?:retracted|corrected)(?: article| paper)?$/.test(key);var matches=list.filter(function(a){var same=plain(bareTitle(a.title))===key;return String(a.id)!==String(not)&&!noticeKind(a.title)&&(doi?a.doi===doi&&(generic||same):complete&&key&&same);});return matches.length===1?matches[0]:null;}
    var data=pageData();if(data&&data.articles)return Promise.resolve(pick(data.articles,data.articlesComplete));if(!doi)return Promise.resolve(null);
    return searchArticles(title).then(function(list){
      return pick(list)||get('issue/archive').then(function(d){
        var seen={};[].forEach.call(d.querySelectorAll('a[href*="/issue/view/"]'),function(a){seen[a.href.split('#')[0]]=1;});
        return Promise.all(Object.keys(seen).slice(0,12).map(get)).then(function(all){return pick([].concat.apply([],all.map(articlesIn)));});
      });
    });
  }
  function appliesTo(where,name,a){if(a)notice(where,name,'This notice applies to:',a.href,a.title);}
  function newsKind(t){return noticeKind(t)||(/^\W*retracted\b/i.test(t)?'Retraction':/^\W*corrected\b/i.test(t)?'Correction':'');}
  /* an announcement that is a notice links to its article */
  function linkAnnouncement(text,title){
    var k=newsKind(title),t=targetOf(text.innerHTML);if(k&&!t.ambiguousDoi&&window.fetch)findArticle(bareTitle(title),t.targetDoi).then(function(a){appliesTo(text,k,a);});
  }
  function linkNotices(main,title,own,doi,absText){
    var bare=bareTitle(title),key=plain(bare),self=/\/article\/view\/([^\/?#]+)/.exec(location.pathname);if(!self||!window.fetch)return;
    if(own){var other=targetOf(absText,doi);if(!other.ambiguousDoi)findArticle(bare,other.targetDoi,self[1]).then(function(a){appliesTo(main,own,a);});return;}
    if(!key&&!doi)return;
    function about(name,target,ambiguous,unique){var named=plain(bareTitle(name)),generic=!named||/^(?:retracted|corrected)(?: article| paper)?$/.test(named);return !ambiguous&&(target?!!doi&&target===doi&&(generic||named===key):!!unique&&!!key&&named===key);}
    var data=pageData();data=data&&data.notices?data:null;
    (data?Promise.resolve(data):Promise.all([searchArticles(bare),get('announcement')])).then(function(r){
      var found=[],kinds={};
      if(data)data.notices.forEach(function(i){var k=String(i.id)===self[1]?'':i.article?noticeKind(i.title):newsKind(i.title);if(k&&about(i.title,i.targetDoi,i.ambiguousDoi,data.articleTitleUnique))found.push([k,i.href]);});
      else{
      /* Without authoritative data, a notice article's own DOI and similar title do not establish a target. */
      [].forEach.call(r[1].querySelectorAll('.announcement-summary'),function(c){var i=read(c),k=i&&newsKind(i.title),t=targetOf(c.innerHTML);if(k&&about(i.title,t.targetDoi,t.ambiguousDoi,false))found.push([k,i.href]);});
      }
      found.forEach(function(f){
        var k=f[0];if(kinds[k])return;kinds[k]=1;
        var gen=main.querySelector('.psg-notice.is-general');if(gen)gen.remove();
        notice(main,k,k==='Correction'?'This article has been corrected.':k==='Retraction'?'This article has been retracted.':'A notice has been published about this article.',f[1],'Read the notice');
        var tag=document.querySelector('.psg-article .psg-issue-vol');
        var had=tag&&tag.querySelector('.psg-state.is-correction');if(had&&k!=='Correction'){had.remove();had=null;}
        if(tag&&!tag.querySelector('.psg-state')){var s=el('span','psg-state'+(k==='Correction'?' is-correction':''));s.textContent=k==='Correction'?'Corrected':k==='Retraction'?'Retracted':k;tag.insertBefore(s,tag.firstChild);}
      });
    }).catch(function(){});
  }
  /* The recommendations come from Contrimetric, which puts its box in the old side column some time after loading.
     The box itself is moved, so its links and counts keep working. */
  var RECS=':host{display:block!important;margin:0!important}'
    +'*{font-family:var(--psg-text)!important;letter-spacing:0!important}'
    /* one list under one heading: Contrimetric splits it into two columns on wide screens */
    +'#contrimetrics_content,.contrimetrics_weight_section,.contrimetrics_weight_section_left,.contrimetrics_weight_section_right,.contrimetrics_weight_inside_section_bottom{display:block!important;float:none!important;width:100%!important;max-width:none!important;margin:0!important;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;box-sizing:border-box!important}'
    +'.contrimetrics_weight_inside__section_top_right,.contrimetrics_weight_item_left,.contrimetrics_weight_item_checkbox{display:none!important}'
    +'.contrimetrics_weight_inside__section_top_left{height:auto!important;margin:0!important;padding:0 0 11px!important;border:0!important;border-bottom:1px solid var(--psg-rule)!important;font-weight:600!important;line-height:1.35!important;text-indent:0!important;text-align:left!important}'
    +'.contrimetrics_weight_item{display:block!important;width:100%!important;margin:0!important;padding:14px 0!important;border:0!important;border-bottom:1px solid var(--psg-rule)!important;box-sizing:border-box!important;background:none!important}'
    +'.contrimetrics_weight_item.psg-extra{display:none!important}.psg-all .contrimetrics_weight_item.psg-extra{display:block!important}'
    +'.contrimetrics_weight_item_warp_right,.contrimetrics_weight_item_one{width:100%!important;margin:0!important;gap:0!important}'
    +'.contrimetrics_weight_item_right{margin:0!important;padding:0!important;line-height:1.42!important;font-weight:600!important;color:var(--psg-ink)!important}'
    +'.contrimetrics_weight_item_right:hover{color:var(--psg-accent)!important;text-decoration:underline!important;text-underline-offset:3px}'
    +':is(.contrimetrics_weight_item_right,.psg-toggle):focus-visible{outline:3px solid var(--psg-accent);outline-offset:2px}'
    +'.contrimetrics_weight_item_two{width:100%!important;margin:4px 0 0!important;line-height:1.5!important}'
    +'.contrimetrics_weight_item_two img{display:inline-block!important;width:14px!important;height:auto!important;margin:0 0 0 7px!important;vertical-align:-1px!important}'
    +'.psg-toggle{display:block;min-height:44px;margin:6px 0 0;padding:0;border:0;background:none;font-size:16px;font-weight:600;line-height:1.4;color:var(--psg-accent);text-align:left;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:4px;cursor:pointer}'
    +'.contrimetrics_weight_bottom,.inside_contrimetrics_weight_bottom,.contrimetrics_weight_bottom_inner{justify-content:flex-start!important;margin:0!important;padding:0!important;border:0!important;text-align:left!important;background:none!important}'
    +'.contrimetrics_weight_bottom{margin-top:8px!important}';
  function dressRecs(root){
    function set(e,p,v){if(e)e.style.setProperty(p,v,'important');}
    if(!root.getElementById('psg-recs-style')){var st=document.createElement('style');st.id='psg-recs-style';st.textContent=RECS;root.appendChild(st);}
    [].forEach.call(root.querySelectorAll('.contrimetrics_weight_inside__section_top_left'),function(e){set(e,'font-size','18px');set(e,'color','var(--psg-ink)');});
    var items=root.querySelectorAll('.contrimetrics_weight_item'),box=root.getElementById('contrimetrics_content');
    [].forEach.call(items,function(e,i){
      var a=e.querySelector('.contrimetrics_weight_item_right'),b=e.querySelector('.contrimetrics_weight_item_two'),w=e.querySelector('.contrimetrics_weight_item_left img');
      set(e.querySelector('.contrimetrics_weight_item_one'),'padding','0');set(a,'font-size','16px');set(a,'width','100%');set(a,'-webkit-line-clamp','3');set(b,'padding','0');set(b,'font-size','15px');set(b,'color','var(--psg-soft)');
      if(w&&b&&!b.querySelector('img')){var m=w.cloneNode();m.removeAttribute('style');b.appendChild(m);}
      if(a&&!a.hasAttribute('tabindex')){a.tabIndex=0;a.setAttribute('role','link');a.addEventListener('keydown',function(ev){if(ev.key==='Enter')a.click();});}
      e.classList.toggle('psg-extra',i>4);
    });
    if(box&&items.length>5&&!root.querySelector('.psg-toggle')){
      var t=document.createElement('button'),foot=box.querySelector('.contrimetrics_weight_bottom');t.type='button';t.className='psg-toggle';t.textContent='Show more';t.setAttribute('aria-expanded','false');
      t.addEventListener('click',function(){var on=box.classList.toggle('psg-all');t.textContent=on?'Show fewer':'Show more';t.setAttribute('aria-expanded',String(on));});
      if(foot)foot.parentNode.insertBefore(t,foot);else box.appendChild(t);
    }
    return items.length;
  }
  function recommendations(side){
    var s=el('section','psg-side-block psg-recs'),tries=0;s.hidden=true;s.setAttribute('aria-label','Recommendations');side.appendChild(s);
    (function look(){
      var h=document.getElementById('contrimetrics_weight');
      if(h&&!s.contains(h))s.appendChild(h);
      if(h&&h.shadowRoot){var r=h.shadowRoot,go=function(){s.hidden=!dressRecs(r);};go();new MutationObserver(go).observe(r,{childList:true,subtree:true});return;}
      if(tries++<120)setTimeout(look,500);
    })();
  }
  /* The labels are translated on pages in another language; the values still show which detail it is. */
  function detailName(label,v,info){
    if(/^(issue|doi|pages|published|section|access|e?issn)$/.test(label)||!v)return label;
    var t=clean(v);
    if(v.querySelector('a[href*="/issue/view/"]'))return'issue';
    if(v.querySelector('a[href*="doi.org/"]'))return'doi';
    if(/^\d{4}-\d{2}-\d{2}$/.test(t))return'published';
    if(/^\d{4}-\d{3}[\dx]$/i.test(t))return'eissn';
    if(/^[a-z]?\d+(?:\s*[-\u2013]\s*[a-z]?\d+)?$/i.test(t))return'pages';
    if(!/^[\x00-\x7f]*$/.test(label)){if(!info.section)return'section';if(!info.access)return'access';}
    return label;
  }
  function articlePage(){
    var doc=window.psgArticleSource,art=doc&&doc.querySelector('article.article-details');if(!art||document.querySelector('.psg-view'))return;
    var A=GROUP==='a',live=document.querySelector('article.article-details')||document,title=clean(art.querySelector('h1')),info={},panels=[],nav=[];
    [].forEach.call(art.querySelectorAll('.details-row'),function(r){var v=r.querySelector('.details-value');info[detailName(clean(r.querySelector('.details-label')).toLowerCase(),v,info)]=v;});
    [].forEach.call(art.querySelectorAll('.article-sidebar .panel'),function(p){var h=clean(p.querySelector('.panel-heading'));if(!/^(download|article metrics|article information|keywords|license)$/i.test(h)&&!p.matches('.article-metrics-panel,.how-to-cite')&&!p.querySelector('.details-row,.keyword-label,a[rel="license"],a.copyright'))panels.push([h,p.querySelector('.panel-body')]);});
    var issue=info.issue&&info.issue.querySelector('a'),it=split(clean(issue)),doi=info.doi&&info.doi.querySelector('a'),stats=clean(art.querySelector('.viewcounter-stats')),abs=art.querySelector('#summary .article-abstract'),absText=clean(abs);
    var retracted=/^\W*retracted/i.test(title)||/^\W*retracted article/i.test(absText);

    /* published versions, newest first; only given when there is more than one */
    var given=pageData()||{},versions=given.versions||[],shown=versions.filter(function(x){return x.shown;})[0],latest=versions.filter(function(x){return x.latest;})[0],first=versions[versions.length-1];
    var view=el(A?'div':'main','psg-view psg-article is-'+GROUP);view.id='psg-view';
    /* heading band */
    var head=el('header','psg-issue-head'),inn=el('div','psg-issue-head-in'),copy=el('div','psg-issue-copy');
    head.appendChild(el('div','psg-head-art',art_(it.vol+title)));
    var crumb=el('p','psg-trail');crumb.appendChild(link(url('issue/archive'),'Archives'));if(issue){crumb.appendChild(document.createTextNode(' / '));crumb.appendChild(link(issue.href,it.vol||clean(issue)));}copy.appendChild(crumb);
    var tag=el('p','psg-issue-vol');
    var noticeOf=retracted?'':noticeKind(title,clean(info.section)),old=shown&&latest&&shown!==latest,
      corrected=!retracted&&!noticeOf&&/^\W*corrected\b\s*(?:article\s*)?[\]\):\uff1a\u3011]/i.test(title);
    if(retracted)row(tag,'span','psg-state','Retracted');else if(noticeOf)row(tag,'span','psg-state'+(noticeOf==='Correction'?' is-correction':''),noticeOf==='Expression of concern'?noticeOf:noticeOf+' notice');else if(old||corrected)row(tag,'span','psg-state is-correction',old?'Earlier version':'Corrected');
    row(tag,'span','',clean(info.section));row(tag,'span','psg-oa',clean(info.access).toLowerCase()==='open access'?'Open access':clean(info.access));copy.appendChild(tag);
    size(row(copy,'h1','',title),title);
    var authors=worksOf(authorsOf(doc)),bio=art.querySelector('.article-author-bios'),spare=biographies(bio,authors);copy.appendChild(people(authors));
    var v=/Views:\s*([\d,]+)/.exec(stats),d=/Downloads:\s*([\d,]+)/.exec(stats);
    var f=facts([['Published',day(first?first.date:clean(info.published))||clean(info.published)],['Updated',shown&&shown!==first?day(shown.date)+' (version '+shown.number+')':''],['Pages',clean(info.pages).replace(/-/g,'\u2013')],['Views',v?words(v[1]):''],['Downloads',d?words(d[1]):'']]);if(f)copy.appendChild(f);
    var acts=el('p','psg-issue-links'),pdf=false;
    [].forEach.call(art.querySelectorAll('.article-downloads-card .galley-link'),function(g){
      var name=clean(g).replace(/\((\w+) \((\w+)\)\)/,'($1, $2)'),isPdf=/^pdf/i.test(name);
      if(isPdf&&!pdf){pdf=true;acts.appendChild(link(g.href,'View '+name,'psg-button'));if(/\/article\/view\/[^/]+\/[^/]+$/.test(g.href))acts.appendChild(link(g.href.replace('/article/view/','/article/download/'),'Download','psg-text-link'));}
      else acts.appendChild(link(g.href,name,'psg-text-link'));
    });
    acts.appendChild(link('#psg-cite','Cite','psg-text-link'));copy.appendChild(acts);
    var img=art.querySelector('.cover-image img'),pic={image:img?img.getAttribute('src'):'',id:issue?issueId(issue.getAttribute('href')):'1',vol:it.vol,size:given.cover};
    inn.appendChild(copy);if(A&&issue){var c=cover(pic,issue.href);c.setAttribute('aria-label','Open '+(it.vol||'the issue'));inn.appendChild(c);}
    head.appendChild(inn);view.appendChild(head);

    /* sections */
    var grid=el('div','psg-article-body'),main=el('div','psg-article-main'),side=el('aside','psg-article-side');side.setAttribute('aria-label','Article information');
    function section(id,name,short,into){var s=el('section','psg-part');s.id=id;row(s,'h2','',name);(into||main).appendChild(s);nav.push([id,short||name]);return s;}
    if(absText){
      var s=section('psg-abstract','Abstract'),b=el('div','psg-prose');b.innerHTML=abs.innerHTML;if(!b.querySelector('p')){var p0=el('p');p0.innerHTML=b.innerHTML;b.innerHTML='';b.appendChild(p0);}
      [].forEach.call(b.querySelectorAll('p'),function(p){
        if(!clean(p)&&!p.querySelector('img')){p.remove();return;}
        var t=p.firstChild,m=t&&t.nodeType===3&&/^\s*((?:Background|Introduction|Context|Aims?|Objectives?|Purpose|Materials and Methods|Methods?|Design|Results?|Findings|Discussion|Conclusions?|Implications|Originality)(?: and [A-Z]?\w+)?)\s*[:\uff1a]/.exec(t.data);
        if(m){var st=el('strong');st.textContent=m[1];t.data=t.data.slice(m[0].length);p.insertBefore(st,t);p.insertBefore(document.createTextNode(' '),t);}
      });
      s.appendChild(b);
      var keys=[].map.call(art.querySelectorAll('.keyword-label'),clean).filter(Boolean);
      if(keys.length){var k=el('div','psg-keys');row(k,'h3','','Keywords');var ul=el('ul');keys.forEach(function(w){var li=el('li');li.appendChild(link(url('search/search?query='+encodeURIComponent(w)),w));ul.appendChild(li);});k.appendChild(ul);s.appendChild(k);}
    }
    /* only text that could not be given to an author stays here */
    if(clean(spare)){var bs=section('psg-authors',clean(bio.querySelector('h2')),'Authors');spare.className='psg-prose';bs.appendChild(spare);}
    if(panels.length){
      var st=section('psg-statements',panels.length>1?'Statements':panels[0][0],'Statements');
      panels.forEach(function(p){if(panels.length>1)row(st,'h3','',p[0]);var q=el('div','psg-prose');q.innerHTML=p[1]?p[1].innerHTML:'';st.appendChild(q);});
    }
    var roles=live.querySelector('#contrimetric-section-wrapper');if(roles)main.appendChild(roles);
    var tools=live.querySelector('.how-to-cite .panel-body');
    if(tools){
      var ct=section('psg-cite','How to cite'),cb=el('div','psg-cite');while(tools.firstChild)cb.appendChild(tools.firstChild);
      var bar=el('div','psg-cite-tools');bar.appendChild(copyButton('Copy citation',function(){return clean(cb.querySelector('#citationOutput'));}));
      [].slice.call(cb.querySelectorAll('.btn-group')).forEach(function(g){bar.appendChild(g);});cb.appendChild(bar);ct.appendChild(cb);
    }
    var refs=[].filter.call(art.querySelectorAll('.article-references-content>*'),function(p){return clean(p).replace(/[^\w\u0080-\uffff]/g,'').length>3;});
    if(!refs.length){var rb=art.querySelector('.article-references-content');if(clean(rb).length>3)refs=[rb];}
    if(refs.length){
      var rs=section('psg-references','References'),ol=el('div','psg-refs');
      refs.forEach(function(p){var q=el('p');q.innerHTML=p.innerHTML;[].forEach.call(q.querySelectorAll('span[style*="display: none"]'),function(x){x.remove();});ol.appendChild(q);});rs.appendChild(ol);
      if(refs.length>14){ol.classList.add('is-short');var rm=el('button','psg-more-text');rm.type='button';rm.textContent='Show all '+refs.length+' references';rm.addEventListener('click',function(){ol.classList.remove('is-short');rm.remove();ol.children[10].tabIndex=-1;ol.children[10].focus({preventScroll:true});});rs.appendChild(rm);}
    }

    /* side column */
    function block(name){var s=el('section','psg-side-block');row(s,'h2','',name);side.appendChild(s);return s;}
    var pub=block('Published in');
    if(issue){var w=el('div','psg-pub');if(!A){var c2=cover(pic,issue.href);c2.tabIndex=-1;c2.setAttribute('aria-hidden','true');w.appendChild(c2);}var wt=el('p');wt.appendChild(link(issue.href,it.vol||clean(issue)));if(it.title&&it.vol)row(wt,'span','',it.title);w.appendChild(wt);pub.appendChild(w);}
    var dl=el('dl');
    if(doi){var dd=el('div');row(dd,'dt','','DOI');var dv=el('dd');dv.appendChild(link(doi.href,clean(doi)));dd.appendChild(dv);dl.appendChild(dd);}
    for(var key in info)if(!/^(issue|doi|pages|published|section|access)$/.test(key)&&clean(info[key])){var dr=el('div'),n0=key==='eissn'?'eISSN':key==='issn'?'ISSN':key.charAt(0).toUpperCase()+key.slice(1);row(dr,'dt','',n0);row(dr,'dd','',clean(info[key]));dl.appendChild(dr);}
    pub.appendChild(dl);
    if(versions.length){
      var vs=block('Versions'),vl=el('ul','psg-versions');
      versions.forEach(function(x){var li=el('li'),n='Version '+x.number;if(x.shown){li.setAttribute('aria-current','true');row(li,'strong','',n);}else li.appendChild(link(x.href,n));row(li,'span','',day(x.date)+(x.latest?', latest':''));vl.appendChild(li);});vs.appendChild(vl);
    }
    var badges=live.querySelector('.custom-metrics-wrapper');if(badges){var ms=block('Citations and attention');ms.classList.add('psg-badges');ms.appendChild(badges);}
    var sh=block('Share'),sl=el('ul','psg-share'),at=doi?doi.href:location.href,E=encodeURIComponent;
    function share(n,node){var li=el('li'),lab=el('span');lab.textContent=node.textContent;node.innerHTML=icon(n);node.appendChild(lab);li.appendChild(node);sl.appendChild(li);return lab;}
    var cl=el('button');cl.type='button';cl.textContent='Copy link';var clt=share('link',cl);
    cl.addEventListener('click',function(){copyText(at,function(){clt.textContent='Link copied';setTimeout(function(){clt.textContent='Copy link';},2000);});});
    /* the services of the sharing plugin (Shariff) that are not in the fixed list follow it */
    var S={
      mail:['Email','mailto:?subject='+E(title)+'&body='+E(at)],x:['X','https://twitter.com/intent/tweet?text='+E(title)+'&url='+E(at)],facebook:['Facebook','https://www.facebook.com/sharer/sharer.php?u='+E(at)],
      linkedin:['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+E(at)],whatsapp:['WhatsApp','https://api.whatsapp.com/send?text='+E(title+' '+at)],
      buffer:['Buffer','https://buffer.com/add?text='+E(title)+'&url='+E(at)],telegram:['Telegram','https://t.me/share/url?url='+E(at)+'&text='+E(title)],reddit:['Reddit','https://www.reddit.com/submit?url='+E(at)+'&title='+E(title)],
      weibo:['Weibo','https://service.weibo.com/share/share.php?url='+E(at)+'&title='+E(title)],pinterest:['Pinterest','https://www.pinterest.com/pin/create/button/?url='+E(at)+'&description='+E(title)],
      tumblr:['Tumblr','https://www.tumblr.com/widgets/share/tool?canonicalUrl='+E(at)+'&title='+E(title)],xing:['XING','https://www.xing.com/spi/shares/new?url='+E(at)],vk:['VK','https://vk.com/share.php?url='+E(at)+'&title='+E(title)]
    },plug=document.querySelector('.shariff[data-services]'),names=['mail','x','facebook','linkedin','whatsapp'];
    ((plug&&plug.getAttribute('data-services')||'').match(/[a-z]+/g)||[]).forEach(function(n){if(S[n]&&names.indexOf(n)<0)names.push(n);});
    names.forEach(function(n){var l=link(S[n][1],S[n][0]);if(n!=='mail'){l.target='_blank';l.rel='noopener nofollow';}share(n,l);});
    var pr=el('button');pr.type='button';pr.textContent='Print';share('print',pr);pr.addEventListener('click',function(){window.print();});sh.appendChild(sl);
    var cr=art.querySelector('.article-sidebar a.copyright'),lic=art.querySelector('a[rel=license],a[href*="creativecommons.org/licenses"]');
    if(cr||lic){var ls=block('License'),lp=el('p');if(lic){var code=/licenses\/([a-z-]+)\/([\d.]+)/.exec(lic.getAttribute('href'));lp.appendChild(link(lic.href,code?'CC '+code[1].toUpperCase()+' '+code[2]:'License'));}ls.appendChild(lp);if(cr)row(ls,'p','',clean(cr).replace(/^Copyright \(c\)/i,'\u00a9'));}

    recommendations(side);
    if(given.preview)notice(main,'Preview','This version has not been published. Readers cannot see it yet.').classList.add('is-preview');
    else if(old)notice(main,'Earlier version','You are reading version '+shown.number+', published on '+day(shown.date)+'. A newer version is available.',latest.href,'Read the latest version');
    if(revised)notice(main,'Correction','This article has been corrected. This is version '+shown.number+', published on '+day(shown.date)+'.',first.href,'Read version '+first.number).classList.add('is-general');
    else if(corrected&&!old)notice(main,'Correction','This article has been corrected since it was first published.').classList.add('is-general');
    linkNotices(main,title,noticeOf,doi?doiOf(doi.href):'',abs?abs.innerHTML:'');

    /* related articles */
    var seen={},near=related(doc,'#articlesBySimilarityList',seen).slice(0,6),same=related(doc,'#articlesBySameAuthorList',seen).slice(0,3),more=null;
    if(near.length||same.length){
      more=el('div','psg-related');
      [['psg-similar','Similar articles',near],['psg-same','More by these authors',same]].forEach(function(g){if(!g[2].length)return;
        var s=el('section','psg-part'),l=el('div','psg-related-list');s.id=g[0];row(s,'h2','',g[1]);
        g[2].forEach(function(r){var a=el('article');row(a,'p','psg-issue-vol',r.vol);var h=el('h3');h.appendChild(link(r.href,r.title));a.appendChild(h);row(a,'p','psg-item-authors',r.who);l.appendChild(a);});s.appendChild(l);more.appendChild(s);});
      nav.push([near.length?'psg-similar':'psg-same','Related']);
    }

    /* links to the sections: a bar under the heading (group A), a list on the left (group B) */
    var bar2=el('nav','psg-jump '+(A?'is-top':'is-side'));bar2.setAttribute('aria-label','On this page');var jl=el('div','psg-jump-in');
    nav.forEach(function(x){jl.appendChild(link('#'+x[0],x[1]));});bar2.appendChild(jl);
    var lists=[jl];
    if(A)view.appendChild(bar2);
    else{grid.appendChild(bar2);var bar3=bar2.cloneNode(true);bar3.className='psg-jump is-top is-bar';view.appendChild(bar3);lists.push(bar3.firstChild);
      var menu=document.getElementById('headerNavigationContainer'),under=function(){view.style.setProperty('--psg-under',(menu&&getComputedStyle(menu).position==='sticky'?menu.offsetHeight:0)+'px');};under();addEventListener('resize',under);addEventListener('load',under);} // narrow screens have no room for the list
    grid.appendChild(main);grid.appendChild(side);view.appendChild(grid);if(more)view.appendChild(more);

    document.body.classList.add('psg-has-head','psg-issue-on','psg-article-on');
    if(A)document.querySelector('#afs-unified-root .afs-route').appendChild(view);
    else{var foot=document.getElementById('jc-footer');if(foot)foot.parentNode.insertBefore(view,foot);else document.body.appendChild(view);var skip=document.getElementById('jc-series-skip');if(skip)skip.href='#psg-view';}
    document.documentElement.classList.remove('psg-issue-wait');
    var tick=false;
    function mark(){tick=false;var on=nav[0][0];
      nav.forEach(function(x){var t=document.getElementById(x[0]);if(t&&t.getBoundingClientRect().top<170)on=x[0];});
      if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)on=nav[nav.length-1][0];
      lists.forEach(function(l){[].forEach.call(l.children,function(a){if(a.hash==='#'+on){a.setAttribute('aria-current','true');if(l.scrollWidth>l.clientWidth)l.scrollLeft=Math.max(0,a.offsetLeft-l.offsetLeft-60);}else a.removeAttribute('aria-current');});});}
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(mark);}},{passive:true});mark();
    if(/^#psg-/.test(location.hash)){var go=document.getElementById(location.hash.slice(1));if(go)go.scrollIntoView();}
  }
  function art_(t){return art(seedOf(t));}

  /* Search page. The form and its fields are the ones OJS wrote, moved: the word on top, the results
     below it and the filters in the side column. */
  function searchPage(page){
    var f=page.querySelector('#search-form');if(!f)return;
    var F=f.elements,q=F.query,word=q.value.trim(),facts=(pageData()||{}).found||{},box=f.querySelector('.search-results');
    var submit=f.querySelector('.input-group [type=submit]'),paging=f.querySelector('.cmp_pagination'),error=f.querySelector('.alert-danger,.alert-error');
    var filters=['authors','dateFromYear','dateFromMonth','dateToYear','dateToMonth','searchJournal'].filter(function(n){return F[n]&&F[n].value;}).length;
    function label(n,own){var l=f.querySelector('label[for="'+n+'"]');return clean(l)||own;}
    function go(path,text){var a=link(url(path),text);return a;}

    var find=el('div','psg-find'),ql=f.querySelector('label[for=query]');q.placeholder='Title, keyword or author';
    if(ql)find.appendChild(ql);find.appendChild(q);find.appendChild(submit);

    var main=el('div','psg-found'),head=el('div','psg-found-head'),nums=paging?(clean(paging).match(/\d+/g)||[]).map(Number):[],items=[].slice.call(box.querySelectorAll('.article-summary,.obj_article_summary'));
    if(items.length){
      var total=nums.length>2?nums[2]:items.length;
      row(head,'h2','',words(String(total))+(total===1?' result':' results')+(word?' for \u201c'+word+'\u201d':''));
      if(total>items.length)row(head,'p','','Showing '+nums[0]+' to '+nums[1]);
      main.appendChild(head);
      items.forEach(function(x){
        var t=x.querySelector('h2 a,h3 a,.title a,a[href*="/article/view/"]');if(!t)return;
        var it=el('article','psg-hit'),h=el('h3'),m=el('p','psg-item-meta'),d=facts[(t.getAttribute('href').match(/\/article\/view\/([^\/?#]+)/)||[])[1]]||{};
        if(d.section)row(it,'p','psg-hit-kind',d.section);
        h.appendChild(link(t.href,clean(t)));it.appendChild(h);
        var who=clean(x.querySelector('.authors')),pp=clean(x.querySelector('.pages')).replace(/^\D+/,''),doi=x.querySelector('a[href*="doi.org/"]'),seen=x.querySelector('.viewcounter-stats');
        if(who)row(it,'p','psg-item-authors',who);
        if(d.issue)m.appendChild(d.href?link(d.href,d.issue):row(m,'span','',d.issue));
        if(d.date)row(m,'span','',day(d.date));
        if(pp)row(m,'span','','Pages '+pp.replace(/\s*-\s*/g,'\u2013'));
        if(doi)m.appendChild(link(doi.href,clean(doi).replace(/^https?:\/\/(dx\.)?doi\.org\//,'')));
        if(seen)m.appendChild(seen);
        it.appendChild(m);main.appendChild(it);
      });
      var steps=[].filter.call(paging?paging.querySelectorAll('a,strong'):[],function(e){return clean(e);});
      if(steps.length>1){var pg=el('nav','psg-pages');pg.setAttribute('aria-label','Pages of results');steps.forEach(function(e){if(e.tagName==='STRONG'){var c=el('span');c.textContent=clean(e);c.setAttribute('aria-current','page');pg.appendChild(c);}else{var g={'>':'Next','<':'Previous','>>':'Last','<<':'First'}[clean(e)];if(g)e.textContent=g;pg.appendChild(e);}});main.appendChild(pg);}
    }else{
      head.classList.add('is-empty');
      var asked=word||filters;
      row(head,'h2','',error?clean(error):asked?'No articles match '+(word?'\u201c'+word+'\u201d':'these filters'):'Find an article');
      row(head,'p','',asked?'Check the spelling, or try fewer or more general words.'+(filters?' You can also clear the filters.':''):'Enter a word from the title or abstract, or the name of an author. You can also browse the published issues.');
      var ways=el('p','psg-found-ways');ways.appendChild(go('issue/current','Current issue'));ways.appendChild(go('issue/archive','Archives'));head.appendChild(ways);main.appendChild(head);
    }

    var side=el('aside','psg-aside'),fl=el('details','psg-filter');fl.open=innerWidth>860||!!filters;
    row(fl,'summary','','Refine results');
    function field(text,nodes){var g=el('fieldset');row(g,'legend','',text);var r=el('div');nodes.forEach(function(n){r.appendChild(n);});g.appendChild(r);fl.appendChild(g);}
    var who=F.authors,names={Year:'Year',Month:'Month'};
    if(who){who.id='psg-author';var al=el('label');al.htmlFor='psg-author';al.textContent=label('authors','By author');var ag=el('div','psg-field');ag.appendChild(al);ag.appendChild(who);fl.appendChild(ag);}
    [['dateFrom','Published after'],['dateTo','Published before']].forEach(function(p){
      var list=['Year','Month'].map(function(k){var s=F[p[0]+k];if(s){s.setAttribute('aria-label',names[k]);if(s.options[0]&&!s.options[0].value)s.options[0].textContent=names[k];}return s;}).filter(Boolean);
      if(list.length)field(label(p[0]+'Year',p[1]),list);
    });
    if(F.searchJournal){var jg=el('div','psg-field'),jl=f.querySelector('label[for=searchJournal]');if(jl)jg.appendChild(jl);jg.appendChild(F.searchJournal);fl.appendChild(jg);}
    var act=el('div','psg-filter-act'),ok=el('button','psg-button');ok.type='submit';ok.textContent='Apply filters';act.appendChild(ok);
    if(filters)act.appendChild(link(url('search/search')+'?query='+encodeURIComponent(word),'Clear filters'));
    fl.appendChild(act);side.appendChild(fl);

    var cols=el('div','psg-columns');cols.appendChild(main);cols.appendChild(side);
    f.textContent='';f.className='psg-search';f.id='psg-search-form';f.appendChild(find);f.appendChild(cols);
    [].slice.call(page.children).forEach(function(c){if(c!==f)c.remove();});
    follow(side);
  }
  /* Runs as soon as the page has been built, before the browser draws it. */
  function start(){
    var done=false,watch,timer,tries=0;
    function go(){
      if(done||!(run()||tries>80))return;
      done=true;clearInterval(timer);if(watch)watch.disconnect();
      if(window.psgReveal)window.psgReveal();
      setTimeout(fixLinks,2500);
    }
    go();if(done)return;
    watch=new MutationObserver(go);watch.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
    timer=setInterval(function(){tries++;go();},100);
  }
  /* Second look: inner pages show the journal name in a bar below the menu. The home page has it as its headline. */
  function nameBar(){
    var nav=document.querySelector('#headerNavigationContainer.jc-ojs-native-nav'),name=document.querySelector('.jc-index-journal-name');
    if(!nav||!name)return false;
    var here=location.pathname.replace(/\/(index\/?)?$/,'').toLowerCase();
    if(here===new URL(base()).pathname.toLowerCase()||document.querySelector('.psg-name'))return true;
    var bar=el('div','psg-name'),a=el('a'),facts=el('p');
    a.href=base();a.textContent=name.textContent.trim();
    [].slice.call(document.querySelectorAll('.jc-index-identity>p'),0,2).forEach(function(p){p.textContent.split(/\s*·\s*/).forEach(function(t){var s=el('span');s.textContent=t.trim();facts.appendChild(s);});});
    bar.appendChild(a);bar.appendChild(facts);nav.parentNode.insertBefore(bar,nav.nextSibling);return true;
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
