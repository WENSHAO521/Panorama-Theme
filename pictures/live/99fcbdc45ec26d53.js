
(function(){
    'use strict';
    var attempts=0,$=null;
    function boot(){
        var jq=window.__jcAdaptiveJq||window.jQuery;
        if(typeof jq!=="function"){
            if(window.__jcJQueryReady){window.__jcJQueryReady.then(function(readyJq){if(typeof readyJq==="function"){window.__jcAdaptiveJq=readyJq;boot();}});return;}
            if(attempts++<30)setTimeout(boot,100);return;
        }
        $=jq;
        jq(function(){
            document.documentElement.classList.remove('jc-prehide');
            document.documentElement.classList.add('jc-ready');
        });
    }
    function rebuild($){
        if($('#jc-adaptive-page').length)return;
        var bodyClass=document.body.className||'';
        var isHome=/(^|\s)pkp_page_index(\s|$)/.test(bodyClass)&&/(^|\s)pkp_op_index(\s|$)/.test(bodyClass);
        var isArticle=/(^|\s)pkp_page_article(\s|$)/.test(bodyClass)||$('.page_article').length;
        var isIssue=/(^|\s)pkp_page_issue(\s|$)/.test(bodyClass)||$('.page_issue,.page_issue_archive').length;
        if(isHome||isArticle||isIssue)return;
        var $page=$('.pkp_structure_main .page,main.pkp_structure_main .page').first();
        if(!$page.length)return;
        var detectedFamily=/(^|\s)jc-has-page-rail(\s|$)/.test(bodyClass)||$('#jc-page-shell').length?'editorial':'research';
        var family=String(window.__jcAdaptiveFamily||detectedFamily).toLowerCase();
        if(!/^(editorial|research|silence)$/.test(family))family='research';
        var journal=String(window.__jcAdaptiveJournal||'journal').toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-|-$/g,'')||'journal';
        var hasEditorialFrame=family==='editorial'&&$('#jc-page-shell').length&&$('#jc-page-left-rail').length&&$('#jc-page-right-rail').length;

        applyTheme($);
        var kind=classify($page);
        var title=pageTitle($page);
        var $shell;
        if(kind==='search')$shell=buildSearch($,$page,title,hasEditorialFrame);
        else if(kind==='news')$shell=buildNews($,$page,title,hasEditorialFrame);
        else if(kind==='utility')$shell=buildUtility($,$page,title,hasEditorialFrame);
        else $shell=buildStatic($,$page,title);
        if(!$shell||!$shell.length)return;
        $shell.addClass('jc-adaptive-'+family+' jc-adaptive-journal-'+journal);

        if(hasEditorialFrame){
            var $legacyMain=$page.closest('.pkp_structure_main');
            if(!$legacyMain.length)return;
            $shell.addClass('jc-adaptive-editorial-center');
            $legacyMain.replaceWith($shell);
            $('#jc-page-shell').addClass('jc-adaptive-editorial-frame').removeClass('jc-adaptive-legacy-shell').removeAttr('aria-hidden');
            $('.pkp_structure_page').removeClass('jc-adaptive-legacy').removeAttr('aria-hidden');
            $('body').addClass('jc-adaptive-editorial-frame-page');
            syncEditorialFrame($);
        }else{
            var $anchor=$('#jc-header').first();
            if($anchor.length)$anchor.after($shell);
            else if($('#headerNavigationContainer').length)$('#headerNavigationContainer').first().after($shell);
            else $('.pkp_structure_page').first().before($shell);
            $('.pkp_structure_page').addClass('jc-adaptive-legacy').attr('aria-hidden','true');
            $('#jc-page-shell').addClass('jc-adaptive-legacy-shell').attr('aria-hidden','true');
        }
        wrapTables($shell);
        normalizeEditorialProfiles($shell);
        normalizeContentMedia($shell);
        $('body').addClass('jc-adaptive-rebuilt jc-adaptive-'+kind+' jc-adaptive-'+family+' jc-adaptive-journal-'+journal);
        repairBrandFallback();
    }
    function syncEditorialFrame($){
        function measure(){
            var height=Math.ceil($('#jc-header').outerHeight()||58);
            document.documentElement.style.setProperty('--jc-editorial-header-h',height+'px');
        }
        measure();
        setTimeout(measure,120);
        setTimeout(measure,600);
        $(window).off('resize.jcEditorialFrame').on('resize.jcEditorialFrame',measure);
    }
    function classify($page){
        if($page.is('.page_search')||$page.find('form#search-form,form.search-form').length)return 'search';
        if($page.is('.page_announcements,.page_announcement')||/(^|\s)pkp_page_announcement/.test(document.body.className))return 'news';
        if($page.find('form').length)return 'utility';
        return 'static';
    }
    function pageTitle($page){
        return cleanText($page.find('.page-header h1,h1,.page_title').first().text())||'Journal Information';
    }
    function cleanText(value){return String(value||'').replace(/\s+/g,' ').trim();}
    function esc(value){return $('<div>').text(value==null?'':String(value)).html();}
    function journalHome(){
        var match=location.pathname.match(/^((?:\/index\.php)?\/[^\/]+)/i);if(match)match[1]=match[1].replace(/\/index\.php(?=\/)/i,'');
        return match?location.origin+match[1]+window.psgLoc:location.origin+'/';
    }
    function currentIssueUrl(){return journalHome()+'/issue/current';}
    function loginUrl(){return journalHome()+'/login';}
    function safeUrl(url,fallback){
        try{var parsed=new URL(url||fallback,location.href);return /^(https?:|mailto:)$/.test(parsed.protocol)?parsed.href:fallback;}catch(e){return fallback;}
    }
    function codeFor(title){
        var words=cleanText(title).replace(/[^A-Za-z0-9 ]+/g,' ').split(/\s+/).filter(Boolean);
        var code=words.map(function(word){return word.charAt(0);}).join('').slice(0,4).toUpperCase();
        return code||'INFO';
    }
    function profile(kind,title){
        var labels={static:'Journal information',search:'Research discovery',news:'Editorial desk',utility:'Journal service'};
        var notes={static:'Official journal information, policies and scholarly guidance.',search:'Search the journal archive by keyword, author and publication details.',news:'Calls, issue releases and official notices from the editorial office.',utility:'OJS services for authors, reviewers and registered readers.'};
        return{code:codeFor(title),kicker:labels[kind],note:notes[kind]};
    }
    function hero(title,kind){
        var p=profile(kind,title);
        return '<header class="jc-adaptive-hero">'+
            '<p class="jc-adaptive-breadcrumb"><a href="'+esc(journalHome())+'">Home</a><span>/</span><span>'+esc(title)+'</span></p>'+
            '<div class="jc-adaptive-hero-grid"><div class="jc-adaptive-heading"><p class="jc-adaptive-kicker">'+esc(p.kicker)+'</p><h1>'+esc(title)+'</h1></div></div></header>';
    }
    function sanitize($node){
        var iconClasses=[];
        $node.find('i,span').addBack('i,span').each(function(){
            var safe=String(this.className||'').split(/\s+/).filter(function(name){return /^(?:fa[brsld]?|fa-[a-z0-9-]+|icon-[a-z0-9-]+|orcid(?:-icon)?)$/i.test(name);});
            if(safe.length)iconClasses.push({node:this,value:safe.join(' ')});
        });
        $node.find('script,style,noscript,template').remove();
        $node.find('*').addBack().removeAttr('style').removeAttr('class').removeAttr('id');
        iconClasses.forEach(function(item){if(document.documentElement.contains(item.node)||$.contains($node[0],item.node)||item.node===$node[0])item.node.setAttribute('class',item.value);});
        $node.find('a').each(function(){this.href=safeUrl($(this).attr('href'),journalHome());});
        return $node;
    }
    function contentClone($page){
        var $copy=$page.clone();
        $copy.children('nav,.cmp_breadcrumbs,.page-header,h1,.page_title').remove();
        $copy.find('form').remove();
        return sanitize($copy);
    }
    function lowestHeadingContainer($copy){
        var heads=$copy.find('h2,h3,h4').toArray();
        if(!heads.length){
            var $children=$copy.children();
            return $children.length===1?$children.first():$copy;
        }
        var node=heads[0].parentElement;
        while(node&&!heads.every(function(h){return node.contains(h);}))node=node.parentElement;
        return node?$(node):$copy;
    }
    function splitEditorial($content){
        var intro=[];
        var groups=[];
        var current=null;
        function flush(){if(current){groups.push(current);current=null;}}
        $content.children().each(function(){
            var $node=$(this);
            var tag=(this.tagName||'').toUpperCase();
            if(/^H[2-4]$/.test(tag)){
                flush();current={title:cleanText($node.text()),nodes:[]};return;
            }
            var $nestedHeading=$node.children('h2,h3,h4').first();
            if(/^(SECTION|ARTICLE|DIV)$/.test(tag)&&$nestedHeading.length){
                flush();
                var $section=$node.clone();
                var sectionTitle=cleanText($section.children('h2,h3,h4').first().text());
                $section.children('h2,h3,h4').first().remove();
                groups.push({title:sectionTitle,nodes:[$section.html()]});
                return;
            }
            var html=this.outerHTML||esc(this.textContent||'');
            if(current)current.nodes.push(html);else intro.push(html);
        });
        flush();
        return{intro:intro,groups:groups};
    }
    function buildStatic($,$page,title){
        var $copy=contentClone($page);
        var $content=lowestHeadingContainer($copy);
        var split=splitEditorial($content);
        var $intro=$('<div>').html(split.intro.join(''));
        var $lead=$intro.find('p').first();
        var dek=cleanText($lead.text())||profile('static',title).note;
        if($lead.length)$lead.remove();
        function meaningful(html){
            var $probe=$('<div>').html(html||'');
            return !!(cleanText($probe.text())||$probe.find('img,svg,table,iframe,video,audio,object,embed,i[class],span[class]').length);
        }
        function isLegacyPlaceholder(group){
            var heading=cleanText(group.title);
            var body=cleanText($('<div>').html(group.nodes.join('')).text());
            return /^Section\s+\d+$/i.test(heading)&&/^Information will be updated by the editorial office\.?$/i.test(body);
        }
        var groups=split.groups.filter(function(group){return !isLegacyPlaceholder(group)&&(cleanText(group.title)||meaningful(group.nodes.join('')));});
        if(!groups.length&&meaningful($intro.html())){groups=[{title:'',nodes:[$intro.html()]}];$intro.empty();}
        var used={};
        var sections=groups.map(function(group,index){
            var sectionTitle=cleanText(group.title);
            var id=sectionTitle.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||('content-'+(index+1));
            used[id]=(used[id]||0)+1;if(used[id]>1)id+='-'+used[id];
            return{id:id,title:sectionTitle,html:group.nodes.join(''),titled:!!sectionTitle};
        });
        var titledSections=sections.filter(function(section){return section.titled;});
        var toc=titledSections.map(function(section){return '<a href="#'+esc(section.id)+'">'+esc(section.title)+'</a>';}).join('');
        var article=sections.map(function(section){
            if(!section.titled)return '<section class="jc-adaptive-section jc-adaptive-section-plain"><div class="jc-adaptive-section-body">'+section.html+'</div></section>';
            return '<section id="'+esc(section.id)+'" class="jc-adaptive-section"><div class="jc-adaptive-section-body"><h2>'+esc(section.title)+'</h2>'+section.html+'</div></section>';
        }).join('');
        var introHtml=meaningful($intro.html())?'<div class="jc-adaptive-section-body jc-adaptive-intro">'+$intro.html()+'</div>':'';
        var tocHtml=toc?'<aside class="jc-adaptive-toc" aria-label="On this page"><p>On this page</p>'+toc+'</aside>':'';
        var layoutClass=toc?'jc-adaptive-layout':'jc-adaptive-layout jc-adaptive-layout-no-toc';
        return $('<main id="jc-adaptive-page" class="jc-adaptive-page jc-adaptive-static">'+hero(title,'static')+
            '<div class="jc-adaptive-dek"><p>'+esc(dek)+'</p></div><div class="'+layoutClass+'">'+tocHtml+
            '<article class="jc-adaptive-article">'+introHtml+article+'</article></div></main>');
    }
    function buildSearch($,$page,title,embedded){
        var $form=$page.find('form#search-form,form.search-form,form').first().detach();
        if(!$form.length)return null;
        $form.removeAttr('style').addClass('jc-adaptive-search-form');
        $form.find('[style]').removeAttr('style');
        var $results=$page.children().not('nav,.cmp_breadcrumbs,.page-header,h1,.page_title,form').detach();
        var side=embedded?'':'<aside class="jc-adaptive-side"><p class="jc-adaptive-panel-label">Search guidance</p><ol><li>Start with a concept or author.</li><li>Add date filters only when needed.</li><li>Open a record for full metadata.</li></ol><div class="jc-adaptive-side-links"><a href="'+esc(currentIssueUrl())+'">Current issue <span>&rarr;</span></a></div></aside>';
        var $shell=$('<main id="jc-adaptive-page" class="jc-adaptive-page jc-adaptive-search">'+hero(title||'Search','search')+
            '<div class="jc-adaptive-work-layout"><section class="jc-adaptive-workbench"><div class="jc-adaptive-workbench-head"><strong>Search workspace</strong><p>Use titles, abstracts, authors, topics or DOI information.</p></div></section>'+
            side+'</div></main>');
        $shell.find('.jc-adaptive-workbench').append($form).append('<section class="jc-adaptive-results"><div class="jc-adaptive-results-head"><h2>Search Results</h2><span>Journal archive</span></div><div class="jc-adaptive-results-body"></div></section>');
        $shell.find('.jc-adaptive-results-body').append($results.length?$results:'<p>Enter a query to search the journal archive.</p>');
        return $shell;
    }
    function buildNews($,$page,title,embedded){
        var isDetail=$page.is('.page_announcement')||$page.find('.obj_announcement_full,.announcement-full').length>0;
        if(isDetail){
            var $full=$page.find('.obj_announcement_full,.announcement-full').first();
            var detailTitle=cleanText(($full.length?$full:$page).find('h1,h2,.title').first().text())||title||'Announcement';
            var detailDate=cleanText(($full.length?$full:$page).find('time,.date,.date_posted,.published').first().text())||'Editorial notice';
            var $body=($full.length?$full:$page).find('.description,.announcement_content,.announcement-content,.content').first().clone();
            if(!$body.length){
                $body=($full.length?$full:$page).clone();
                $body.children('nav,.cmp_breadcrumbs,.page-header,h1,h2,.title,.date,.date_posted,time').remove();
                $body.find('.cmp_breadcrumbs,.read_more,.pkp_screen_reader').remove();
            }
            sanitize($body);
            var bodyHtml=$body.html()||('<p>'+esc(cleanText($body.text())||'Announcement content will be updated by the editorial office.')+'</p>');
            return $('<main id="jc-adaptive-page" class="jc-adaptive-page jc-adaptive-news jc-adaptive-news-view">'+hero(detailTitle,'news')+
                '<div class="jc-adaptive-news-layout"><article class="jc-adaptive-news-detail"><p class="jc-adaptive-news-detail-meta">'+esc(detailDate)+'</p><div class="jc-adaptive-news-detail-body">'+bodyHtml+'</div></article>'+(embedded?'':newsChannels())+'</div></main>');
        }
        var items=[];
        $page.find('.announcement-summary,.obj_announcement_summary,.announcements>li,.announcements article').each(function(){
            var $item=$(this),$link=$item.find('h2 a,h3 a,.title a,a').first();
            var itemTitle=cleanText($link.text()||$item.find('h2,h3,.title').first().text());
            if(!itemTitle)return;
            var $summary=$item.find('.description,.summary,p').first().clone();
            $summary.find('.read_more,.pkp_screen_reader').remove();
            items.push({title:itemTitle,href:safeUrl($link.attr('href'),location.href),date:cleanText($item.find('time,.date,.date_posted').first().text())||'Editorial notice',description:cleanText($summary.text())});
        });
        var list=items.length?items.map(function(item){return '<article class="jc-adaptive-news-row"><div><p>'+esc(item.date)+'</p><h2><a href="'+esc(item.href)+'">'+esc(item.title)+'</a></h2>'+(item.description?'<div>'+esc(item.description)+'</div>':'')+'</div><a href="'+esc(item.href)+'" aria-label="Read '+esc(item.title)+'">&rarr;</a></article>';}).join(''):'<div class="jc-adaptive-empty"><h2>No active announcements</h2><p>The editorial office has no active calls or notices at this time.</p></div>';
        return $('<main id="jc-adaptive-page" class="jc-adaptive-page jc-adaptive-news">'+hero(title||'Announcements','news')+
            '<div class="jc-adaptive-news-layout"><section class="jc-adaptive-news-list">'+list+'</section>'+(embedded?'':newsChannels())+'</div></main>');
    }
    function newsChannels(){
        return '<aside class="jc-adaptive-side"><p class="jc-adaptive-panel-label">Editorial channels</p><div class="jc-adaptive-side-links"><a href="'+esc(currentIssueUrl())+'">Current issue <span>&rarr;</span></a><a href="'+esc(journalHome()+'/issue/archive')+'">Archives <span>&rarr;</span></a><a href="'+esc(loginUrl())+'">Journal account <span>&rarr;</span></a></div></aside>';
    }
    function buildUtility($,$page,title,embedded){
        var $content=$page.children().not('nav,.cmp_breadcrumbs,.page-header,h1,.page_title').detach();
        $content.find('[style]').removeAttr('style');
        var side=embedded?'':'<aside class="jc-adaptive-side"><p class="jc-adaptive-panel-label">Journal service</p><p>This page uses the journal\'s native OJS form and account workflow.</p><div class="jc-adaptive-side-links"><a href="'+esc(journalHome())+'">Journal home <span>&rarr;</span></a><a href="'+esc(loginUrl())+'">Account login <span>&rarr;</span></a></div></aside>';
        var $shell=$('<main id="jc-adaptive-page" class="jc-adaptive-page jc-adaptive-utility">'+hero(title,'utility')+
            '<div class="jc-adaptive-work-layout"><section class="jc-adaptive-workbench"><div class="jc-adaptive-workbench-head"><strong>OJS workspace</strong><p>Complete the required information below.</p></div><div class="jc-adaptive-utility-content"></div></section>'+
            side+'</div></main>');
        $shell.find('.jc-adaptive-utility-content').append($content);
        return $shell;
    }
    function wrapTables($shell){
        $shell.find('table').each(function(){if(!$(this).parent().is('.jc-adaptive-table-wrap'))$(this).wrap('<div class="jc-adaptive-table-wrap"></div>');});
    }
    function normalizeEditorialProfiles($shell){
        var interestPattern=/^(?:Research\s+(?:Interests?|Areas?|Focus)|Areas?\s+of\s+Expertise)\s*:/i;
        var rolePattern=/^(?:(?:co-?)?(?:editors?-in-chief|associate editors?|assistant editors?|managing editors?|section editors?|guest editors?|editors?)|(?:editorial board )?(?:chairs?|members?|advisors?|advisers?|reviewers?))$/i;
        function depth(node){var value=0;while(node&&node.parentElement){value++;node=node.parentElement;}return value;}
        var candidates=$shell.find('.jc-adaptive-section-body div,.jc-adaptive-section-body li,.jc-adaptive-section-body p').toArray().sort(function(a,b){return depth(b)-depth(a);});
        candidates.forEach(function(node){
            var $card=$(node);
            if($card.hasClass('jc-editor-card')||$card.closest('.jc-editor-card').length||$card.find('.jc-editor-card').length)return;
            var cardText=cleanText($card.text());
            if(!cardText||cardText.length>1400)return;
            var $interests=$card.find('div,p,span,li').addBack().filter(function(){
                var $item=$(this),text=cleanText($item.text());
                if(!interestPattern.test(text))return false;
                return !$item.children('div,p,span,li').filter(function(){return interestPattern.test(cleanText($(this).text()));}).length;
            }).first();
            var $name=$card.find('strong,b,h4,h5,span').filter(function(){
                if($interests.length&&($(this).is($interests)||$(this).closest($interests).length))return false;
                var text=cleanText($(this).text());
                return text.length>=2&&text.length<=110&&!interestPattern.test(text)&&!rolePattern.test(text);
            }).first();
            if(!$name.length)return;
            var directShape=$card.children('strong,b,h4,h5').length&&$card.children('span,p,div,br').length;
            if(!$interests.length&&!directShape)return;
            var name=cleanText($name.text());
            if(!name)return;
            $card.addClass('jc-editor-card');
            var $head=$name.parent();
            if($head[0]===$card[0]){
                $name.wrap($card.is('p,li')?'<span class="jc-editor-card-head"></span>':'<div class="jc-editor-card-head"></div>');
                $head=$name.parent();
            }else{$head.addClass('jc-editor-card-head');}
            $name.addClass('jc-editor-name');
            if(!$name.children().length){
                var nameMatch=cleanText($name.text()).match(/^(.*?)(?:\s+)((?:Co-)?(?:Editor(?:s)?-in-Chief|Associate Editor|Assistant Editor|Managing Editor|Section Editor|Editorial Board Member))$/i);
                if(nameMatch&&nameMatch[1]){
                    $name.text(nameMatch[1]);
                    $('<span class="jc-editor-role"></span>').text(nameMatch[2]).insertAfter($name);
                }
            }
            $head.children('span,small,em').not($name).filter(function(){return rolePattern.test(cleanText($(this).text()));}).addClass('jc-editor-role');
            var $links=$head.children('div').filter(function(){return $(this).find('a,img,svg,i').length;}).first();
            if(!$links.length)$links=$head.find('div').filter(function(){return $(this).find('a,img,svg,i').length;}).first();
            $links.addClass('jc-editor-links').find('br').remove();
            $card.find('a').filter(function(){return $(this).find('img,svg,i').length||/^(?:mailto:)|(?:orcid|scholar|researchgate|scopus|linkedin|publons|webofscience|ror\.)/i.test($(this).attr('href')||'');}).addClass('jc-editor-profile-link');
            $interests.addClass('jc-editor-interests');
            $card.children('div,p,span,li').not($head).not($interests).filter(function(){return cleanText($(this).text()).length>2;}).first().addClass('jc-editor-affiliation');
            if(!$card.is('p,li'))$card.children('br').remove();
            $card.find('div,p,span').filter(function(){return !cleanText($(this).text())&&!$(this).find('img,svg,i,a').length;}).remove();
        });
        $shell.find('.jc-adaptive-section-body').each(function(){
            var $body=$(this),$cards=$body.find('.jc-editor-card');
            if(!$cards.length)return;
            $body.addClass('jc-editorial-directory');
            $body.add($body.find('div')).each(function(){
                var $parent=$(this),$children=$parent.children().filter(function(){return cleanText($(this).text())||$(this).find('img,svg,i,a').length;});
                if($children.length>=2&&$children.filter('.jc-editor-card').length===$children.length){$parent.addClass('jc-editor-grid');return;}
                var run=[];
                function flush(){if(run.length>=2)$(run).wrapAll('<div class="jc-editor-grid"></div>');run=[];}
                $parent.children().each(function(){if($(this).hasClass('jc-editor-card'))run.push(this);else flush();});
                flush();
            });
        });
    }
    function normalizeContentMedia($shell){
        var iconHint=/(?:orcid|mailto|e-mail|email|homepage|website|profile\s*(?:link|page)|external\s*link|scholar|researchgate|scopus|linkedin|publons|web-of-science|ror\.org)/i;
        var photoHint=/(?:portrait|headshot|avatar|profile-photo|staff-photo|editor-photo)/i;
        var serviceHint=/(?:crossref|crossmark|doi(?:\.org)?|doaj|scopus|clarivate|web[ -]?of[ -]?science|google[ -]?scholar|clockss|lockss|portico|ithenticate|turnitin|creative[ -]?commons|copernicus|dimensions|openalex|pubmed|pmc|ebsco|proquest)/i;
        $shell.find('.jc-adaptive-section-body img').each(function(){
            var image=this;
            var $image=$(image);
            var $link=$image.closest('a');
            var hint=[image.getAttribute('src'),image.getAttribute('alt'),image.getAttribute('title'),$link.attr('href'),$link.attr('title')].join(' ');
            function classifyImage(){
                var width=image.naturalWidth||0;
                var height=image.naturalHeight||0;
                var ratio=height?width/height:0;
                var compactLinkedIcon=$link.length&&width>0&&height>0&&width<=128&&height<=128&&ratio>=.72&&ratio<=1.38;
                $image.removeAttr('width height');
                var profileContext=$image.closest('.jc-editor-card,.jc-editor-links').length;
                $image.removeClass('jc-adaptive-inline-icon jc-adaptive-person-photo jc-adaptive-service-logo jc-adaptive-responsive-media');
                $link.removeClass('jc-adaptive-icon-link');
                if(profileContext&&(iconHint.test(hint)||$link.length)){
                    $image.addClass('jc-adaptive-inline-icon');
                    $link.addClass('jc-adaptive-icon-link');
                }else if(serviceHint.test(hint)){
                    $image.addClass('jc-adaptive-service-logo');
                }else if(iconHint.test(hint)||compactLinkedIcon){
                    $image.addClass('jc-adaptive-inline-icon');
                    $link.addClass('jc-adaptive-icon-link');
                }else if(photoHint.test(hint)){
                    $image.addClass('jc-adaptive-person-photo');
                }else{
                    $image.addClass('jc-adaptive-responsive-media');
                }
            }
            classifyImage();
            if(!image.complete)$image.one('load.jcAdaptiveMedia',classifyImage);
        });
        $shell.find('.jc-adaptive-section-body svg').each(function(){
            var $icon=$(this);
            var $link=$icon.closest('a');
            var hint=[$icon.attr('aria-label'),$icon.attr('title'),$icon.attr('class'),$icon.attr('id'),$link.attr('href'),$link.attr('title')].join(' ');
            if(serviceHint.test(hint)&&!$icon.closest('.jc-editor-card,.jc-editor-links').length){
                $icon.addClass('jc-adaptive-service-logo');
            }else if($link.length||iconHint.test(hint)){
                $icon.addClass('jc-adaptive-inline-icon');
                $link.addClass('jc-adaptive-icon-link');
            }else{
                $icon.addClass('jc-adaptive-responsive-media');
            }
        });
        $shell.find('.jc-adaptive-section-body i[class*="fa-"],.jc-adaptive-section-body span[class*="fa-"]').each(function(){
            var $link=$(this).closest('a');
            if($link.length)$link.addClass('jc-adaptive-icon-link');
        });
    }
    function repairBrandFallback(){
        setTimeout(function(){
            $('#jc-header .jc-ojs-brand img').each(function(){
                if(this.naturalWidth>0)return;
                this.style.setProperty('display','none','important');
                $(this).next('span').css('display','block');
            });
        },1200);
    }
    function applyTheme($){
        var root=document.documentElement;
        var rootStyle=getComputedStyle(root);
        function variable(name,fallback){return rootStyle.getPropertyValue(name).trim()||fallback;}
        var journal=String(window.__jcAdaptiveJournal||'').toLowerCase().replace(/[^a-z0-9-]/g,'');
        function journalValue(suffix,fallback){return journal?variable('--'+journal+'-'+suffix,fallback):fallback;}
        var fallbackInk=variable('--tx',variable('--n','#061426'));
        var brand=journalValue('accent-2',journalValue('ink',variable('--n',fallbackInk)));
        var accent=journalValue('accent',variable('--ac2',variable('--ac','#805A37')));
        var ink=journalValue('ink',fallbackInk);
        var muted=journalValue('muted',variable('--mu','#756A5D'));
        var line=journalValue('line',variable('--bd','#D7CABA'));
        var soft=journalValue('paper',variable('--bl','#edf2f5'));
        var paper=journalValue('paper',variable('--bg','#fff'));
        root.style.setProperty('--ja-brand',brand);
        root.style.setProperty('--ja-accent',accent);
        root.style.setProperty('--ja-ink',ink);
        root.style.setProperty('--ja-muted',muted);
        root.style.setProperty('--ja-line',line);
        root.style.setProperty('--ja-soft',soft);
        root.style.setProperty('--ja-paper',paper);
    }
    boot();
})();
