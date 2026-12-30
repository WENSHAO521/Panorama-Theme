
(function(){
  var id=location.pathname.replace(/\/+$/,'').split('/').pop();
  if(!/\/announcement\/view\/\d+\/?$/.test(location.pathname))return;
  var headingsByArticle={"30":[["Each Volume comprises","Issue schedule"],["Manuscripts are accepted","Submissions and publication"]],"36":[["We encourage contributions","Editorial sections"],["Submission Deadline:","Submission dates"],["All manuscripts must be submitted","Submission and peer review"]],"56":[["Themed “Inaugural Visions,”","About the inaugural issue"],["We extend our sincere appreciation","Acknowledgments"]],"80":[["New Official Website","New journal website"],["* Important: Action Required","Password reset required"]],"96":[["As discussions around Artificial General Intelligence","Editorial theme"],["Relevant topics include","Topics and scope"],["As with previous issues","Publication fees and schedule"],["Authors are invited to submit","Submission and contact"]]};
  var labels=id==='61'?['Editorial theme for this issue','Scope and sections','Important notes','Submission system']:['Manuscript requirements','Editorial assessment and peer review','Full APC waiver and eligibility','How to submit'];
  function format(){
    var body=document.querySelector('#afs-unified-root .announcement-full > .description');
    if(!body)return false;
    Array.from(body.children).forEach(function(paragraph){
      if(paragraph.tagName!=='P'||paragraph.children.length!==1||paragraph.firstElementChild.tagName!=='STRONG')return;
      var prefix='Section: ',text=paragraph.textContent.trim();
      if(!text.startsWith(prefix)||text.length===prefix.length)return;
      var heading=document.createElement('h2');heading.textContent=text.slice(prefix.length);heading.className='afs-announcement-section';paragraph.replaceWith(heading);
    });
    Array.from(body.childNodes).forEach(function(node){
      if(node.nodeType!==3)return;
      var label=node.textContent.trim();
      if(!labels.includes(label))return;
      var heading=document.createElement('h2');heading.textContent=label;node.replaceWith(heading);
    });
    var headings=headingsByArticle[id];
    if(headings){
      var paragraphs=Array.from(body.children).filter(function(node){return node.tagName==='P';});
      headings.forEach(function(entry){
        var paragraph=paragraphs.find(function(node){return node.textContent.trim().startsWith(entry[0]);});
        if(!paragraph)return;
        var heading=document.createElement('h2');heading.textContent=entry[1];paragraph.before(heading);
      });
      return true;
    }
    if(id==='61'){
      var oldLink=body.querySelector('a[href="https://grhas.centraluniteduniversity.de/index.php/AFS"]');
      if(oldLink){oldLink.href='/afs/submission';oldLink.textContent='AFS submission portal';}
      return true;
    }
    var requirements=Array.from(body.children).find(function(node){return node.tagName==='P'&&node.textContent.trim().startsWith('Main text:');});
    if(requirements){
      var items=requirements.textContent.trim().split(/(?<=[.!?])\s+(?=Include an unstructured abstract|Tables and figures|Typically )/);
      if(items.length===4){
        var list=document.createElement('ul');
        items.forEach(function(text){var item=document.createElement('li');item.textContent=text;list.appendChild(item);});
        requirements.replaceWith(list);
      }
    }
    var last=body.lastElementChild;
    if(last&&last.querySelector('a[href^="mailto:"]'))last.classList.add('afs-announcement-actions');
    return true;
  }
  function start(){if(format())return;var observer=new MutationObserver(function(){if(format())observer.disconnect();});observer.observe(document.body,{childList:true,subtree:true});setTimeout(function(){observer.disconnect();},5000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
