
(function(){
  function markCurrent(root){
    var current=new URL(window.location.href),path=current.pathname.replace(/\/+$/,'');
    root.querySelectorAll('a[href]').forEach(function(link){
      try{var target=new URL(link.href,window.location.href);if(target.origin===current.origin&&target.pathname.replace(/\/+$/,'')===path)link.setAttribute('aria-current','page');}catch(e){}
    });
  }
  function syncCustom(list,button){
    button.setAttribute('aria-expanded',list.classList.contains('jc-open')?'true':'false');
    list.querySelectorAll('.jc-has-drop').forEach(function(item){var trigger=item.querySelector(':scope > .jc-nav-a');if(trigger){trigger.setAttribute('aria-haspopup','true');trigger.setAttribute('aria-expanded',item.classList.contains('jc-open')?'true':'false');}});
  }
  function enhanceCustomNav(){
    var list=document.getElementById('jc-nav-list'),button=document.getElementById('jc-menu-btn');
    if(!list||!button||list.dataset.jcSeriesContract)return;
    button.setAttribute('type','button');button.setAttribute('aria-controls','jc-nav-list');
    new MutationObserver(function(){syncCustom(list,button);}).observe(list,{attributes:true,childList:true,subtree:true,attributeFilter:['class']});
    syncCustom(list,button);markCurrent(list);list.dataset.jcSeriesContract='true';
  }
  function enhanceNativeNav(){
    var header=document.querySelector('#headerNavigationContainer.jc-ojs-native-nav');
    if(!header||header.dataset.jcSeriesContract)return;
    var toggle=header.querySelector('.navbar-toggle'),menu=header.querySelector('#nav-menu');
    if(toggle&&menu){
      toggle.setAttribute('type','button');toggle.setAttribute('aria-controls','nav-menu');
      function sync(){toggle.setAttribute('aria-expanded',menu.classList.contains('in')?'true':'false');header.querySelectorAll('#main-navigation .dropdown').forEach(function(item){var trigger=item.querySelector(':scope > .dropdown-toggle');if(trigger)trigger.setAttribute('aria-expanded',item.classList.contains('open')?'true':'false');});}
      new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:['class'],subtree:true});sync();
    }
    markCurrent(header);header.dataset.jcSeriesContract='true';
  }
  function addSkipLink(){
    if(document.getElementById('jc-series-skip'))return;
    var main=document.querySelector('main,.pkp_structure_main,#jc-list-root,#jc-arts-root,.page_about,.page_issueArchive');
    if(!main)return;
    if(!main.id)main.id='jc-series-main';
    var skip=document.createElement('a');skip.id='jc-series-skip';skip.href='#'+main.id;skip.textContent='Skip to main content';document.body.insertAdjacentElement('afterbegin',skip);
  }
  function init(){if(!document.body)return false;document.body.classList.add('jc-series-contract');addSkipLink();enhanceCustomNav();enhanceNativeNav();return true;}
  function closeOnEscape(event){
    if(event.key!=='Escape')return;
    var list=document.getElementById('jc-nav-list'),button=document.getElementById('jc-menu-btn');
    if(list&&list.classList.contains('jc-open')){list.classList.remove('jc-open');list.querySelectorAll('.jc-has-drop.jc-open').forEach(function(item){item.classList.remove('jc-open');});if(button){syncCustom(list,button);button.focus();}}
    var header=document.querySelector('#headerNavigationContainer.jc-ojs-native-nav');
    if(header){var menu=header.querySelector('#nav-menu'),toggle=header.querySelector('.navbar-toggle');if(menu&&menu.classList.contains('in')){menu.classList.remove('in');header.querySelectorAll('.dropdown.open').forEach(function(item){item.classList.remove('open');});if(toggle){toggle.setAttribute('aria-expanded','false');toggle.focus();}}}
  }
  document.addEventListener('keydown',closeOnEscape);
  function start(){var attempts=0;var timer=setInterval(function(){attempts+=1;init();if(attempts>24)clearInterval(timer);},250);init();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
