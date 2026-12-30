
(function(){
  var map=null,colours=null;
  /* usual types keep one colour in every journal; any other name gets its own from the rest */
  var KNOWN=[[5,/retract|withdraw|撤稿|撤回|urgent|important|alert|warning|緊急|紧急|重要/i],[1,/call\b|submission|cfp|征稿|徵稿|投稿/i],[2,/polic|guideline|ethic|requirement|政策|規範|规范/i],[3,/correct|errat|corrigend|更正|勘誤|勘误|notice|maintenance|system|website|technical|通知|維護|维护|系統|系统/i],[4,/issue|publication|published|release|出版|刊期|發布|发布/i],[6,/event|conference|webinar|workshop|seminar|活動|活动|會議|会议/i],[7,/award|partner|cooperat|appoint|editorial board|recruit|獎|奖|合作|編委|编委/i],[0,/news|general|update|other|新聞|新闻|消息|一般/i]];
  var ORDER=[6,4,8,7,2,1,3,0]; /* red (5) is kept for urgent notices */
  function names(){
    if(map)return map;
    var s=document.getElementById('psg-announcement-types');if(!s)return{};
    try{map=JSON.parse(s.textContent)||{};}catch(e){map={};}
    return map;
  }
  function pick(all){
    var out={},used={},rest=[];
    all.forEach(function(n){for(var i=0;i<KNOWN.length;i++)if(KNOWN[i][1].test(n)&&!used[KNOWN[i][0]]){out[n]=KNOWN[i][0];used[KNOWN[i][0]]=1;return;}rest.push(n);});
    rest.forEach(function(n){var h=0,k=0;for(var i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))>>>0;var i0=h%8;while(used[ORDER[(i0+k)%8]]&&k<8)k++;out[n]=ORDER[(i0+k)%8];used[out[n]]=1;});
    return out;
  }
  function guess(t){return/^\W*(?:notice of )?retract|^\W*撤稿/i.test(t)?'Retraction notice':/^\W*(?:notice of )?(?:correct(?:ion|ed)|errat|corrigend)|^\W*(?:更正|勘誤|勘误)/i.test(t)?'Correction notice':/call\s+for|征稿|徵稿/i.test(t)?'Call for papers':/policy|editorial standards|requirement/i.test(t)?'Policy update':'Journal news';}
  window.psgAnnouncementType=function(href,title){
    var m=names(),id=(/announcement\/view\/(\d+)/.exec(href||'')||[])[1],name=id&&m[id]||guess(title||'');
    if(!colours||map&&!colours.full){
      var set={};for(var k in m)set[m[k]]=1;colours=pick(Object.keys(set).sort());if(map)Object.defineProperty(colours,'full',{value:true});
    }
    var c=Object.prototype.hasOwnProperty.call(colours,name)?colours[name]:pick([name])[name];
    return{name:name,cls:'psg-type psg-type-'+c};
  };
  window.psgAnnouncementLabel=function(href,title){var t=window.psgAnnouncementType(href,title),s=document.createElement('span');s.className=t.cls;s.textContent=t.name;return s;};
})();
