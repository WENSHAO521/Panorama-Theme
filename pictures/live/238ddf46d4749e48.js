window.__jcJQueryReady.then(function(jq){if(typeof jq!=="function")return;

(function($) {
    // Early nav extraction (vanilla JS + MutationObserver, no jQuery needed)
    var _jcNavItems = '';
    var _jcNavMinItems = 5;
    (function() {
        function _jcCountNavItems(html) {
            var tmp = document.createElement('div');
            tmp.innerHTML = html || '';
            return tmp.querySelectorAll(':scope > li.jc-nav-item').length || tmp.querySelectorAll('li.jc-nav-item').length;
        }
        function _jcGetNav() {
            // Bootstrap3 theme: #main-navigation | Default theme: #navigationPrimary
            var el = document.getElementById('main-navigation')
                  || document.getElementById('navigationPrimary')
                  || document.querySelector('.pkp_navigation_primary')
                  || document.querySelector('ul.navbar-nav')
                  || document.querySelector('.pkp_nav_list');
            if (!el) return false;
            var lis = [].slice.call(el.children).filter(function(n) { return n.tagName === 'LI'; });
            if (!lis.length) return false;
            var h = '';
            lis.forEach(function(li) {
                var a = [].slice.call(li.children).find(function(n) { return n.tagName === 'A'; });
                if (!a) return;
                var href = (a.getAttribute('href') || '#').replace(/&amp;/g, '&').trim();
                // Remove caret text (Bootstrap3 appends <span class="caret">) — textContent trims it
                var label = (a.textContent || '').replace(/\s+/g, ' ').trim();
                if (!label) return;
                var sub = [].slice.call(li.children).find(function(n) { return n.tagName === 'UL'; });
                if (sub) {
                    var sLis = [].slice.call(sub.children).filter(function(n) { return n.tagName === 'LI'; });
                    var d = '';
                    sLis.forEach(function(sl) {
                        var sa = sl.querySelector('a');
                        if (!sa) return;
                        var sh = (sa.getAttribute('href') || '#').replace(/&amp;/g, '&').trim();
                        var st = (sa.textContent || '').replace(/\s+/g, ' ').trim();
                        if (st) d += '<li><a href="' + sh + '">' + st + '</a></li>';
                    });
                    h += d
                        ? '<li class="jc-nav-item jc-has-drop"><a href="#" class="jc-nav-a" data-no-nav="1">' + label + '</a><ul class="jc-dropdown">' + d + '</ul></li>'
                        : '<li class="jc-nav-item"><a href="' + href + '" class="jc-nav-a">' + label + '</a></li>';
                } else {
                    h += '<li class="jc-nav-item"><a href="' + href + '" class="jc-nav-a">' + label + '</a></li>';
                }
            });
            if (_jcCountNavItems(h) >= _jcNavMinItems) {
                _jcNavItems = h;
                return true;
            }
            return false;
        }
        if (!_jcGetNav() && window.MutationObserver) {
            var _obs = new MutationObserver(function() { if (_jcGetNav()) _obs.disconnect(); });
            _obs.observe(document.documentElement || document.body, { childList: true, subtree: true });
            setTimeout(function() { _obs.disconnect(); }, 12000);
        }
    })();
$(document).ready(function () {
    // Keep the reveal timer alive as a last-resort recovery if mobile boot throws.
    try {
        var _jcLegacyCacheKeys = Object.keys(window.localStorage || {});
        _jcLegacyCacheKeys.forEach(function(key) {
            var normalizedKey = String(key || '').toLowerCase();
            var isTargetCache = normalizedKey.indexOf('_resonance_') > -1;
            if ((isTargetCache && /^jc_(?:cv|bn|ann)_/.test(normalizedKey) && /_v1$/.test(normalizedKey)) || normalizedKey === 'jc_posi_citations_v4') window.localStorage.removeItem(key);
        });
    } catch (e) {}
    $('body').addClass('jc-booting');
    const urlStr = window.location.origin + window.psgPath;
    const homeUrl = "https://journals.panorama-sg.com/resonance" + window.psgLoc;
    const base = "https://journals.panorama-sg.com/resonance" + window.psgLoc;
    const imprintName = "Threnody";
    const imprintLogoUrl = "https://panorama-sg.com/brand/imprints/threnody/threnody-logo-light.svg";
    const imprintLogoLightUrl = "https://panorama-sg.com/brand/imprints/threnody/threnody-logo-light.svg";
    const imprintUrl = "https://panorama-sg.com/imprints/threnody/";
    const site = {
        logo: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
        favicon: "",
        homeImage: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
        homepageImage: "https://panorama-sg.com/images/publishing/journal-heroes/resonance-hero.jpg",
        currentIssueCover: "",
        email: "rjgms.editorial@panorama-sg.com",
        contact: base + "/about/contact",
        issn: "3053-4410",
        frequencyLabel: "Semiannual",
        apcLabel: "USD 400 (standard)",
        reviewLabel: "Double-anonymous peer review",
        contact: base + "/about/contact",
        about: base + "/mission-scope",
        journal: base + "/mission-scope",
        overview: base + "/mission-scope",
        aims: base + "/mission-scope",
        philosophy: base + "/mission-scope",
        masthead: base + "/editorial-board",
        publicationPolicy: base + "/publication-information",
        ethics: base + "/publication-ethics",
        peerReview: base + "/peer-review-process",
        openAccess: base + "/open-access-policy",
        guidelines: base + "/submission-guidelines",
        articleTypes: base + "/research-articles",
        citationStyle: base + "/style-guide",
        reportingGuidelines: base + "/fieldwork-interview-ethics",
        waiverPolicy: base + "/article-processing-charges-apc",
        copyright: base + "/open-access-policy",
        sections: base + "/mission-scope",
        dst: base + "/article-templates",
        submission: base + "/submission",
        submissions: base + "/submission-guidelines",
        submissionInfo: base + "/submission-guidelines",
        templateFormatting: base + "/article-templates",
        publishingProcess: base + "/submission-guidelines",
        apc: base + "/article-processing-charges-apc",
        announcements: base + "/announcement",
        reviewerGuidelines: base + "/how-to-review",
        reviewProcess: base + "/peer-review-process",
        editorialPolicies: base + "/publication-ethics",
        policies: base + "/publication-ethics",
        coiPolicy: base + "/publication-ethics",
        dataPolicy: base + "/fieldwork-interview-ethics",
        aiPolicy: base + "/ai-use-policy",
        authorship: base + "/publication-ethics",
        corrections: base + "/corrections-and-retractions",
        ethicalOversight: base + "/fieldwork-interview-ethics",
        complaints: base + "/publication-ethics",
        issues: base + "/issue/archive",
        specialIssues: base + "/special-issues-content-review",
        community: base + "/from-the-editors",
        conferences: base + "/announcement",
        joinBoard: base + "/about/contact",
        moreJournals: "https://panorama-sg.com/",
        search: base + "/search",
        plagiarism: base + "/plagiarism-policy",
        fromEditors: base + "/from-the-editors",
        frequency: base + "/publication-information",
        integrity: base + "/publication-ethics",
        indexing: base + "/indexing-discovery-archiving",
        imprint: base + "/publication-information",
        currentIssue: base + "/issue/current",
        archive: base + "/issue/archive",
        login: base + "/login",
        dashboard: base + "/user/profile",
    };
    if (urlStr.indexOf('/article/download/') > -1 || /\.pdf(?:$|\?)/i.test(urlStr) || /\/article\/view\/[^\/?#]+\/[^\/?#]+(?:$|[?#])/i.test(urlStr)) {
        $('body').removeClass('jc-booting');
        document.documentElement.classList.remove('jc-prehide');
        document.documentElement.classList.add('jc-ready');
        return;
    }
    const isArt = /article\/view/i.test(urlStr);
    const isHomeReal = /\/(?:index\.php\/)?resonance(?:\/index)?\/?$/i.test(urlStr);
    const isIssuePage = /\/issue\/view|\/issue\/current|\/issue\/archive/i.test(urlStr);
    const isArchive = /\/issue\/archive/i.test(urlStr);
    const isIssueTocPage = /\/issue\/view|\/issue\/current/i.test(urlStr);
    const isList = isHomeReal || isIssuePage;
    if (isArchive) $('body').addClass('jc-is-archive');
    var _jcFav = document.querySelector('link[rel="icon"],link[rel*="shortcut"]');
    if (_jcFav && _jcFav.href) site.favicon = _jcFav.href;
    function buildOfficialNavItems() {
        return [["Home","https://journals.panorama-sg.com/resonance"],["About","https://journals.panorama-sg.com/resonance#",[["From the Editors","https://journals.panorama-sg.com/Resonance/from-the-editors"],["Mission & Scope","https://journals.panorama-sg.com/Resonance/mission-scope"],["Editorial Board","https://journals.panorama-sg.com/Resonance/editorial-board"],["Indexing, Discovery & Archiving","https://journals.panorama-sg.com/Resonance/indexing-discovery-archiving"],["Publication Information","https://journals.panorama-sg.com/Resonance/publication-information"],["More Journals","https://journals.panorama-sg.com/"]]],["Issues","https://journals.panorama-sg.com/resonance#",[["Current Issue","https://journals.panorama-sg.com/Resonance/issue/current"],["Archives","https://journals.panorama-sg.com/Resonance/issue/archive"],["Special Issues","https://journals.panorama-sg.com/index.php/Resonance/catalog/category/special-issues"]]],["Sections","https://journals.panorama-sg.com/resonance#",[["Research Articles","https://journals.panorama-sg.com/Resonance/research-articles"],["Timeless Resonance: East-West Music Review","https://journals.panorama-sg.com/Resonance/timeless-resonance-east-west-music-review"],["Sound Archives: Fieldwork and Memory","https://journals.panorama-sg.com/Resonance/sound-archives-fieldwork-and-memory"],["Voices Now: Contemporary Soundscapes","https://journals.panorama-sg.com/Resonance/voices-now-contemporary-soundscapes"],["The Score Page","https://journals.panorama-sg.com/Resonance/the-score-page"],["Dialogues & Interviews","https://journals.panorama-sg.com/Resonance/dialogues-interviews"],["Performance Notes","https://journals.panorama-sg.com/Resonance/performance-notes"],["Book & Media Reviews","https://journals.panorama-sg.com/Resonance/book-media-reviews"],["Translations & Source Texts","https://journals.panorama-sg.com/Resonance/translations-source-texts"],["Forum: Author Replies and Scholarly Exchange","https://journals.panorama-sg.com/Resonance/forum-author-replies-and-scholarly-exchange"],["Resonant Verses: Poetry and Music","https://journals.panorama-sg.com/Resonance/resonant-verses-poetry-and-music"],["Everyday Resonances","https://journals.panorama-sg.com/Resonance/everyday-resonances"]]],["For Authors","https://journals.panorama-sg.com/resonance#",[["Submission Guidelines","https://journals.panorama-sg.com/Resonance/submission-guidelines"],["Plagiarism Policy","https://journals.panorama-sg.com/Resonance/plagiarism-policy"],["Style Guide","https://journals.panorama-sg.com/Resonance/style-guide"],["Article Templates","https://journals.panorama-sg.com/Resonance/article-templates"],["Article Processing Charges (APC)","https://journals.panorama-sg.com/Resonance/article-processing-charges-apc"]]],["For Reviewers","https://journals.panorama-sg.com/resonance#",[["Peer Review Process","https://journals.panorama-sg.com/Resonance/peer-review-process"],["Review Criteria","https://journals.panorama-sg.com/Resonance/review-criteria"],["How to Review","https://journals.panorama-sg.com/Resonance/how-to-review"],["Reviewer Portal","https://journals.panorama-sg.com/index.php/Resonance/submissions#myQueue"]]],["Journal Policy","https://journals.panorama-sg.com/resonance#",[["Open Access Policy","https://journals.panorama-sg.com/Resonance/open-access-policy"],["Publication Ethics","https://journals.panorama-sg.com/Resonance/publication-ethics"],["Archiving & Preservation","https://journals.panorama-sg.com/Resonance/archiving-preservation"],["AI Use Policy","https://journals.panorama-sg.com/Resonance/ai-use-policy"],["Corrections and Retractions","https://journals.panorama-sg.com/Resonance/corrections-and-retractions"],["Fieldwork & Interview Ethics","https://journals.panorama-sg.com/Resonance/fieldwork-interview-ethics"],["Special Issues & Content Review","https://journals.panorama-sg.com/Resonance/special-issues-content-review"]]],["News & Events","https://journals.panorama-sg.com/Resonance/announcement"]].map(function (item) {
            const label = item[0], href = item[1] || '#', children = item[2] || [];
            if (children.length) {
                const drops = children.map(function (child) {
                    return '<li><a href="' + child[1] + '">' + child[0] + '</a></li>';
                }).join('');
                return '<li class="jc-nav-item jc-has-drop"><a href="#" class="jc-nav-a" data-no-nav="1">' + label + '</a><ul class="jc-dropdown">' + drops + '</ul></li>';
            }
            return '<li class="jc-nav-item"><a href="' + href + '" class="jc-nav-a">' + label + '</a></li>';
        }).join('');
    }
    const clean = () => {
        $('.pkp_structure_head, #headerNavigationContainer, .pkp_navigation_primary_wrapper, #navigationPrimaryNav, header.navbar, nav.navbar, .navbar-default').hide();
        $('.pkp_brand_footer, .pkp_structure_footer_wrapper, footer.pkp_structure_footer').hide();
        $('footer').not('#jc-footer').hide();
        $('.article_breadcrumb, .pkp_breadcrumbs, .pkp_helpers_breadcrumb').hide();
        $('nav[aria-label="breadcrumb"], ol.breadcrumb').hide();
        $('[class*="breadcrumb"]').not('#jc-header *').hide();
        $('.pkp_structure_page, .pkp_structure_content').css({ 'margin-top': '0', 'padding-top': '0' });
    };
    clean();
    $('.pkp_structure_sidebar').remove();
    if (isList && !isArchive) {
        $('.pkp_structure_main').css({
            'height': '0',
            'min-height': '0',
            'overflow': 'hidden',
            'padding': '0',
            'margin': '0',
            'border': 'none',
            'display': 'block'
        });
    } else {
        $('.pkp_structure_main').css({
            'width': '100%',
            'max-width': 'none',
            'float': 'none',
            'padding': '0',
            'margin': '0',
            'box-sizing': 'border-box'
        });
    }
    if (isArchive) {
        $('.pkp_structure_main').css({
            'height': 'auto',
            'min-height': '0',
            'overflow': 'visible',
            'display': 'block',
            'width': '100%',
            'max-width': '1280px',
            'margin': '0 auto',
            'padding': '32px 44px 60px',
            'box-sizing': 'border-box'
        });
    }
    const hasLogoutLink = $('a[href*="/logout"], a[href*="/signOut"], a[href*="/login/signOut"]').length > 0;
    const isLoggedIn = hasLogoutLink || $('body').hasClass('has_login');
    const submitEntryUrl = isLoggedIn ? site.submission : site.login;
    const userMenuLinks = isLoggedIn
        ? `<a href="${site.dashboard||'#'}" class="jc-util-login jc-util-dash">Dashboard</a><a href="${base}/login/signOut" class="jc-util-login">Logout</a>`
        : `<a href="${site.login||'#'}" class="jc-util-login">Login</a><a href="${base}/user/register" class="jc-util-login">Register</a>`;
    function extractOJSNavItems() {
        if (countNavItems(_jcNavItems) >= _jcNavMinItems) return _jcNavItems;
        // jQuery fallback: Bootstrap3 theme (#main-navigation) + Default theme (#navigationPrimary)
        const $nav = $(
            '#main-navigation, ' +
            '#navigationPrimary, ' +
            '.pkp_navigation_primary, ' +
            'ul.navbar-nav, ' +
            '.pkp_navigation_primary_wrapper > ul, ' +
            '.pkp_nav_list:not(.jc-nav-list)'
        ).first();
        if (!$nav.length) return '';
        let html = '';
        $nav.children('li').each(function () {
            const $li = $(this);
            const $a = $li.children('a').first();
            const href = ($a.attr('href') || '#').replace(/&amp;/g, '&').trim();
            const label = ($a.text() || '').replace(/\s+/g, ' ').trim();
            if (!label) return;
            const $sub = $li.find('> ul, > .dropdown-menu').first();
            if ($sub.length && $sub.children('li').length) {
                let drops = '';
                $sub.children('li').each(function () {
                    const $sa = $(this).children('a').first();
                    const sh = ($sa.attr('href') || '#').replace(/&amp;/g, '&').trim();
                    const st = ($sa.text() || '').replace(/\s+/g, ' ').trim();
                    if (st) drops += '<li><a href="' + sh + '">' + st + '</a></li>';
                });
                html += '<li class="jc-nav-item jc-has-drop">'
                      + '<a href="#" class="jc-nav-a" data-no-nav="1">' + label + '</a>'
                      + '<ul class="jc-dropdown">' + drops + '</ul>'
                      + '</li>';
            } else {
                html += '<li class="jc-nav-item">'
                      + '<a href="' + href + '" class="jc-nav-a">' + label + '</a>'
                      + '</li>';
            }
        });
        if (countNavItems(html) >= _jcNavMinItems) {
            _jcNavItems = html;
            return html;
        }
        return '';
    }
    function countNavItems(html) {
        const tmp = document.createElement('div');
        tmp.innerHTML = html || '';
        return tmp.querySelectorAll(':scope > li.jc-nav-item').length || tmp.querySelectorAll('li.jc-nav-item').length;
    }
    function citationImpactMarkup(extraClass) {
        return `<div id="jc-header-metric" class="jc-citation-impact ${extraClass || ''}" style="display:none"><i class="fa-solid fa-chart-line" aria-hidden="true"></i><span id="jc-hm-val">Citation Impact</span></div>`;
    }
    function ensureCitationImpactPlacement() {
        if ($('#jc-header-metric').length) return true;
        if (!isHomeReal) return false;
        const markup = citationImpactMarkup('jc-citation-resonance');
        const $wallpaper = $('.jc-index-cover-stage').first();
        if ($wallpaper.length) {
            $wallpaper.addClass('jc-has-metrics').append(markup);
            return true;
        }
        return false;
    }
    function buildDefaultNavItems() {
        return `
            <li class="jc-nav-item"><a href="${homeUrl}" class="jc-nav-a">Home</a></li>
            <li class="jc-nav-item"><a href="${site.currentIssue||'#'}" class="jc-nav-a">Current Issue</a></li>
            <li class="jc-nav-item"><a href="${site.archive||site.issues||'#'}" class="jc-nav-a">Archives</a></li>
            <li class="jc-nav-item"><a href="${site.about||site.overview||'#'}" class="jc-nav-a">About</a></li>
            <li class="jc-nav-item"><a href="${site.guidelines||site.submissions||'#'}" class="jc-nav-a">For Authors</a></li>
            <li class="jc-nav-item"><a href="${site.peerReview||site.ethics||site.policies||'#'}" class="jc-nav-a">Policies</a></li>
        `;
    }
    function jcEsc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
        });
    }
    function jcAbsUrl(url, fallbackBase) {
        const raw = String(url || '').trim();
        if (!raw) return '';
        try { return new URL(raw, fallbackBase || base).href; } catch (e) { return ''; }
    }
    function jcIsUsableCover(url) {
        const absolute = String(url || '').trim();
        if (!absolute) return false;
        try {
            const pathname = new URL(absolute, base).pathname.toLowerCase();
            const filename = pathname.split('/').pop() || '';
            return !/(?:pageheaderlogoimage|favicon|(?:^|[-_])logo)(?:[._-]|$)/i.test(filename);
        } catch (e) {
            return false;
        }
    }
    function jcSafeUrl(url, fallbackBase) {
        const raw = String(url || '').trim();
        if (!raw || raw === '#' || raw.charAt(0) === '#') return raw || '#';
        const absolute = jcAbsUrl(url, fallbackBase || base);
        if (!absolute) return '#';
        try {
            const parsed = new URL(absolute, fallbackBase || base);
            return /^(?:https?:)$/i.test(parsed.protocol) ? jcCanonicalJournalUrl(parsed.href) : '#';
        } catch (e) {
            return '#';
        }
    }
    function jcCanonicalJournalUrl(absolute) {
        try {
            const parsed = new URL(absolute);
            const canonicalPath = new URL(base).pathname.replace(/\/+$/, '');
            const prefixes = [canonicalPath];
            if (canonicalPath.toLowerCase() === '/files') prefixes.push('/grhas');
            for (const prefix of prefixes) {
                const legacyPath = '/index.php' + prefix;
                const path = parsed.pathname.toLowerCase();
                const legacy = legacyPath.toLowerCase();
                if (path === legacy || path.indexOf(legacy + '/') === 0) {
                    parsed.pathname = canonicalPath + parsed.pathname.slice(legacyPath.length);
                    break;
                }
            }
            return parsed.href;
        } catch (e) {
            return absolute;
        }
    }
    function normalizeJournalMarkup(markup) {
        const tmp = document.createElement('div');
        tmp.innerHTML = markup || '';
        tmp.querySelectorAll('a[href]').forEach(function (anchor) {
            const raw = (anchor.getAttribute('href') || '').trim();
            if (!raw || raw === '#' || raw.charAt(0) === '#') return;
            const normalized = jcSafeUrl(raw, base);
            if (normalized && normalized !== '#') anchor.setAttribute('href', normalized);
        });
        return tmp.innerHTML;
    }
    function syncNativeSearchOffset() {
        const header = document.querySelector('#headerNavigationContainer.jc-ojs-native-nav');
        const userNav = header && header.querySelector('#navigationUser');
        if (!header || !userNav) return;

        const applyOffset = () => {
            if (window.matchMedia('(max-width: 1199px)').matches) {
                header.style.removeProperty('--jc-user-zone');
                return;
            }
            const userWidth = Math.ceil(userNav.getBoundingClientRect().width || userNav.scrollWidth || 56);
            header.style.setProperty('--jc-user-zone', `${Math.max(48, userWidth - 8)}px`);
        };

        applyOffset();
        window.requestAnimationFrame(applyOffset);
        if (header.dataset.jcSearchOffsetBound === 'true') return;
        header.dataset.jcSearchOffsetBound = 'true';
        window.addEventListener('resize', applyOffset, { passive: true });
        if ('ResizeObserver' in window) new ResizeObserver(applyOffset).observe(userNav);
        new MutationObserver(applyOffset).observe(userNav, {
            subtree: true,
            childList: true,
            characterData: true,
            attributes: true
        });
    }
    function injectHeader() {
        if ($('#jc-header').length) return;
        $('body').addClass('jc-resonance-site');
        $('body').prepend(`
            <header id="jc-header" class="jc-sd-site-header jc-index-header">
                <div class="jc-index-masthead">
                    
                    <div class="jc-index-journal-title"><a href="${homeUrl}" class="jc-index-journal-name">Resonance: Journal of Global Music Studies</a></div><span class="pn-imprint"><a class="psg-group" href="https://panorama-sg.com/" aria-label="Panorama Scholarly Group"><img src="https://panorama-sg.com/brand/psg/wordmark/panorama-wordmark-inverse.svg" width="618" height="148" alt="Panorama Scholarly Group" decoding="async"></a><a href="${imprintUrl}" aria-label="Threnody imprint"><img class="jc-index-imprint-logo" src="${imprintLogoUrl}" alt="${imprintName}" decoding="async"></a></span>
                    <aside class="jc-index-identity" aria-label="Journal information">
                        <p>ISSN 3053-4410</p>
                        <p>Online Only · Open Access</p>
                        <span aria-hidden="true"></span>
                        <p>An International Journal of</p>
                        <p>Global Music Cultures</p>
                        <p>and Sound Studies</p>
                    </aside>
                </div>
            </header>
        `);
        const $nativeHeader = $('#headerNavigationContainer').first();
        if ($nativeHeader.length) {
            $nativeHeader.detach()
                .addClass('jc-ojs-native-nav')
                .append('<a class="pn-submit" href="' + submitEntryUrl + '">Submit manuscript</a>')
                .find('form input[name="query"]').attr('placeholder', 'Search articles').end()
                .each(function () {
                    // The search box sits left of the account menu, whose width depends on the user name.
                    const nav = this, user = nav.querySelector('#navigationUser');
                    if (!user || !window.ResizeObserver) return;
                    new ResizeObserver(function () { nav.style.setProperty('--pn-user', user.offsetWidth + 'px'); }).observe(user);
                })
                .removeAttr('style')
                .insertAfter('#jc-header')
                .show();
            $nativeHeader.off('click.jcResonanceNav').on('click.jcResonanceNav', '.navbar-toggle', function (event) {
                event.preventDefault();
                event.stopImmediatePropagation();
                const open = !$('#nav-menu').hasClass('in');
                $('#nav-menu').toggleClass('in', open);
                $(this).attr('aria-expanded', open ? 'true' : 'false');
            });
            $nativeHeader.off('click.jcResonanceDropdown').on('click.jcResonanceDropdown', '#main-navigation .dropdown-toggle', function (event) {
                event.preventDefault();
                event.stopImmediatePropagation();
                const $item = $(this).parent('.dropdown');
                const open = !$item.hasClass('open');
                $item.siblings('.dropdown').removeClass('open').children('.dropdown-toggle').attr('aria-expanded', 'false');
                $item.toggleClass('open', open);
                $(this).attr('aria-expanded', open ? 'true' : 'false');
            });
            syncNativeSearchOffset();
        }
    }
    function injectListShell() {
        if (!isList || isArchive || $('#jc-list-root').length) return;
        const insertAfter = $('#jc-workflow').length ? '#jc-workflow' : ($('#jc-banner').length ? '#jc-banner' : ($('#headerNavigationContainer.jc-ojs-native-nav').length ? '#headerNavigationContainer' : '#jc-header'));
        const issueMeta = getIssuePageMeta();
        $(insertAfter).after(`
            <div id="jc-list-root">
                <main id="jc-list-main">
                    ${isIssueTocPage ? `
                    <section class="jc-issue-hero">
                        <div class="jc-issue-cover">
                            <img src="${issueMeta.cover}" alt="${issueMeta.title}" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${site.homeImage}'">
                        </div>
                        <div class="jc-issue-copy">
                            <p class="jc-issue-kicker">Current Issue</p>
                            <h1>${issueMeta.title}</h1>
                            <p class="jc-issue-desc">${issueMeta.description}</p>
                            <dl class="jc-issue-stats">
                                <div><dt>Published</dt><dd>${issueMeta.date || 'Available online'}</dd></div>
                                <div><dt>Articles</dt><dd id="jc-issue-article-count">${issueMeta.articleCount || '...'}</dd></div>
                                <div><dt>Sections</dt><dd id="jc-issue-section-count">${issueMeta.sectionCount || '...'}</dd></div>
                            </dl>
                            <div class="jc-issue-actions">
                                <a href="${submitEntryUrl}" class="jc-sd-submit-main">Submit Manuscript</a>
                                <a href="${site.archive||'#'}" class="jc-sd-outline">All Issues</a>
                            </div>
                        </div>
                    </section>` : ''}
                    <header class="jc-list-hd">
                        <h2>${isIssueTocPage ? 'Table of Contents' : 'Current Issue Contents'}</h2>
                        <a href="${site.archive||'#'}" class="jc-list-hd-link">Browse archives &rarr;</a>
                    </header>
                    <div id="jc-arts-root"></div>
                </main>
                <aside id="jc-list-aside">
                    <div class="jc-aside-card">
                        <div class="jc-aside-hd">Journal Information</div>
                        <div class="jc-aside-bd">
                            <dl class="jc-info-dl">
                                <dt>ISSN</dt><dd>3053-4410</dd>
                                <dt>Access</dt><dd>Open Access</dd>
                                <dt>Frequency</dt><dd>Semiannual</dd>
                                <dt>License</dt><dd>CC BY 4.0</dd>
                                <dt>Review</dt><dd>Double-anonymous peer review</dd>
                                <dt>Standard APC</dt><dd>USD 400</dd>
                                <dt>Publisher</dt><dd>Panorama Scholarly Group (PSG)</dd>
                            </dl>
                        </div>
                    </div>
                    <div class="jc-aside-card">
                        <div class="jc-aside-hd">Editorial Office</div>
                        <div class="jc-aside-bd">
                            <p class="jc-eic-name">Resonance</p>
                            <p class="jc-eic-inst">Resonance Editorial Office</p>
                            <p class="jc-aside-text"><a href="mailto:${site.email||''}" class="jc-aside-link">${site.email||''}</a></p>
                        </div>
                    </div>
                    <div class="jc-aside-card">
                        <div class="jc-aside-hd">Aims &amp; Scope</div>
                        <div class="jc-aside-bd">
                            <p class="jc-aside-text">Resonance publishes interdisciplinary scholarship on music across cultures, historical periods and practices, including musicology, ethnomusicology, performance, archives and sound studies.</p>
                            <a href="${site.aims||'#'}" class="jc-aside-link">Read aims &amp; scope &rarr;</a>
                        </div>
                    </div>
                    <div class="jc-aside-card" id="jc-si-card">
                        <div class="jc-aside-hd">Special Issues CFP</div>
                        <div class="jc-aside-bd">
                            <div id="jc-si-list">
                                <p class="jc-ann-loading">Loading special issue calls...</p>
                            </div>
                            <a href="${site.specialIssues || site.specialIssue || site.announcements}" class="jc-aside-link">View all special issue calls &rarr;</a>
                        </div>
                    </div>
                    <div class="jc-aside-card" id="jc-cfp-card">
                        <div class="jc-aside-hd">General CFP</div>
                        <div class="jc-aside-bd">
                            <div id="jc-cfp-list">
                                <p class="jc-ann-loading">Loading general calls for papers...</p>
                            </div>
                            <a href="${site.submissionInfo || site.guidelines || site.announcements}" class="jc-aside-link">View submission information &rarr;</a>
                        </div>
                    </div>
                    <div class="jc-aside-card" id="jc-ann-card">
                        <div class="jc-aside-hd">Announcements</div>
                        <div class="jc-aside-bd">
                            <div id="jc-ann-list">
                                <p class="jc-ann-loading">Loading latest announcements…</p>
                            </div>
                            <a href="${site.announcements||'#'}" class="jc-aside-link">View all announcements &rarr;</a>
                        </div>
                    </div>
                </aside>
            </div>
        `);
    }
    function jcCleanIssueText(value) {
        return String(value || '').replace(/\s+/g, ' ').trim();
    }
    function jcIssueText(doc) {
        const root = doc.querySelector('#main-content.page_issue, .page_issue, .issue-toc, .current_issue') || doc.body || doc.documentElement;
        const copy = root.cloneNode(true);
        $(copy).find('script,style,noscript,template').remove();
        return jcCleanIssueText(copy.textContent || '');
    }
    function jcReadIssueMeta(doc, fallbackDescription, baseUrl) {
        const root = doc.querySelector('#main-content.page_issue, .page_issue, .issue-toc, .current_issue') || doc.body || doc.documentElement;
        const issueNode = root.matches && root.matches('.issue-toc, .current_issue, .obj_issue_toc') ? root : root.querySelector('.issue-toc, .current_issue, .obj_issue_toc');
        const bodyText = jcIssueText(doc);
        const noIssue = /No Current Issue|This journal has not published any issues|目前没有期次|尚未发布/i.test(bodyText);
        const metaValue = function (selector) {
            const node = doc.querySelector(selector);
            return node ? jcCleanIssueText(node.getAttribute('content') || node.textContent) : '';
        };
        const documentTitle = jcCleanIssueText((doc.title || '').split('|')[0]);
        const fullTitle = [
            metaValue('meta[name="citation_issue_title"]'),
            metaValue('meta[name="DC.Title"]'),
            metaValue('.cmp_breadcrumbs .active, .breadcrumb .active'),
            metaValue('.issue-toc .current_issue_title, .issue-toc > .heading .title, .issue-toc > .heading h1, .issue-toc > .heading h2'),
            metaValue('.current_issue_title, .issue_summary .title, .obj_issue_summary .title, .obj_issue_toc h2, .page_title, h1'),
            documentTitle
        ].find(function (value) {
            return value && !/^(Current Issue|Issue|Archives|Articles)$/i.test(value);
        }) || '';
        const volumeMatch = (fullTitle + ' ' + bodyText).match(/\bVol\.?\s*\d+\s+No\.?\s*\d+\s*(?:\(\d{4}\))?/i);
        const volume = volumeMatch ? jcCleanIssueText(volumeMatch[0]) : '';
        let heading = fullTitle;
        if (volume && heading) heading = jcCleanIssueText(heading.replace(volume, '').replace(/^[\s:–—-]+/, ''));
        if (!heading || /^(Current Issue|Issue|Archives|Articles)$/i.test(heading)) heading = volume || fullTitle || 'Current Issue';
        const descNode = root.querySelector('.issue-toc .description, .issue-details .description, .obj_issue_toc .description, .issue_description, .description');
        const dateNode = root.querySelector('.issue-toc .published, .issue-toc .date-published, .obj_issue_toc .published, .obj_issue_toc time, .published, .date-published, time');
        const coverNode = root.querySelector('.issue-toc .cover img, .issue-toc .cover source, .issue-toc picture img, .issue-toc img[src], .obj_issue_toc .cover img, .obj_issue_toc img, .issue_cover img, .cover img');
        const rawCover = coverNode ? coverNode.getAttribute('src') || coverNode.getAttribute('data-src') || coverNode.getAttribute('data-lazy-src') || String(coverNode.getAttribute('data-srcset') || coverNode.getAttribute('srcset') || '').split(',')[0].trim().split(/\s+/)[0] : '';
        const coverUrl = jcAbsUrl(rawCover, baseUrl || site.currentIssue);
        const cover = jcIsUsableCover(coverUrl) ? coverUrl : '';
        const sections = Array.from(root.querySelectorAll('.issue-toc .section, .issue-toc .sections > .section, .obj_issue_toc .section, .sections > .section')).filter(function (section) {
            return section.querySelector('.article-summary, .obj_article_summary');
        }).length;
        return {
            hasIssue: !!issueNode && !noIssue,
            noIssue,
            title: fullTitle || volume || 'Current Issue',
            heading,
            volume,
            description: jcCleanIssueText(descNode ? descNode.textContent : '') || fallbackDescription,
            date: jcCleanIssueText(dateNode ? dateNode.textContent : '').replace(/^Published:\s*/i, ''),
            articleCount: root.querySelectorAll('.issue-toc .article-summary, .issue-toc .obj_article_summary, .article-summary, .obj_article_summary').length,
            sectionCount: sections,
            cover
        };
    }
    function getIssuePageMeta() {
        const $main = $('.pkp_structure_main').first();
        const meta = jcReadIssueMeta(document, 'Resonance publishes interdisciplinary research on global music cultures, performance and sound.');
        const cover = meta.cover || site.currentIssueCover || $main.find('.cover img, .issue_cover img, .obj_issue_toc img').first().attr('src') || site.homeImage;
        return {
            title: meta.title || 'Current Issue',
            cover,
            description: meta.description,
            date: meta.date,
            articleCount: meta.articleCount,
            sectionCount: meta.sectionCount
        };
    }
    function resonanceFooterMarkup(id, extraClass) {
        const yr = new Date().getFullYear();
        return `
            <footer id="${id}" class="${extraClass||''} jc-sd-rich-footer">
                <div class="jc-sd-ft-in">
                    <div class="pn-ft-grid">
                        <div class="pn-ft-brand">
                            <a class="pn-ft-name" href="${homeUrl}">Resonance: Journal of Global Music Studies</a>
                            <p class="jc-sd-ft-desc">Resonance is an international, peer-reviewed, open-access journal bringing musicology, ethnomusicology, performance and sound studies into dialogue across cultures and historical periods.</p>
                            <dl class="jc-sd-ft-meta">
                                <div><dt>Publisher</dt><dd>Panorama Scholarly Group Limited, Hong Kong SAR, China</dd></div>
                                <div><dt>Place of Publication</dt><dd>Berlin, Germany</dd></div>
                                <div><dt>Editorial Contact</dt><dd><a href="mailto:${site.email}">${site.email}</a></dd></div>
                            </dl>
                        </div>
                        <div class="jc-ft-col"><h2>Journal</h2><ul>
                                <li><a href="${site.aims||'#'}">Aims &amp; Scope</a></li>
                                <li><a href="${site.masthead||'#'}">Editorial Board</a></li>
                                <li><a href="${site.currentIssue||'#'}">Current Issue</a></li>
                                <li><a href="${site.archive||'#'}">Archives</a></li>
                            </ul></div>
                            <div class="jc-ft-col"><h2>For Authors</h2><ul>
                                <li><a href="${site.templateFormatting||'#'}">Manuscript Preparation</a></li>
                                <li><a href="${site.publishingProcess||'#'}">Submission Checklist</a></li>
                                <li><a href="${submitEntryUrl}">Submit Manuscript</a></li>
                                <li><a href="${site.apc||'#'}">Article Processing Charge</a></li>
                            </ul></div>
                            <div class="jc-ft-col pn-ft-policies"><h2>Review &amp; Policies</h2><ul>
                                <li><a href="${site.peerReview||'#'}">Peer Review Policy</a></li>
                                <li><a href="${site.aiPolicy||'#'}">AI &amp; Research Integrity</a></li>
                                <li><a href="${site.ethics||'#'}">Publication Ethics</a></li>
                                <li><a href="${site.openAccess||'#'}">Open Access Policy</a></li>
                                <li><a href="${site.copyright||'#'}">Copyright &amp; Licensing</a></li>
                                <li><a href="${site.indexing||'#'}">Digital Preservation</a></li>
                                <li><a href="https://panorama-sg.com/infrastructure/">Scholarly Infrastructure</a></li>
                            </ul></div>
                    </div>
                    <div class="jc-sd-ft-bottom">
                        <span>&copy; ${yr} Panorama Scholarly Group Limited.</span>
                        <span class="jc-sd-ft-issn">ISSN: 3053-4410</span>
                        <span>Open Access via <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></span>
                    </div>
                </div>
            </footer>
        `;
    }
    function injectResonanceEditorialDesign() {
        if (!isHomeReal || $('#jc-resonance-design').length) return;
        $('body').addClass('jc-resonance-home');
        $('#jc-header,#jc-hero,#jc-banner,#jc-workflow,#jc-list-root').remove();
        $('body').prepend(`
            <header id="jc-sd-header" class="jc-index-header">
                <div class="jc-index-masthead">
                    
                    <div class="jc-index-journal-title"><a href="${homeUrl}" class="jc-index-journal-name">Resonance: Journal of Global Music Studies</a></div><span class="pn-imprint"><a class="psg-group" href="https://panorama-sg.com/" aria-label="Panorama Scholarly Group"><img src="https://panorama-sg.com/brand/psg/wordmark/panorama-wordmark-inverse.svg" width="618" height="148" alt="Panorama Scholarly Group" decoding="async"></a><a href="${imprintUrl}" aria-label="Threnody imprint"><img class="jc-index-imprint-logo" src="${imprintLogoUrl}" alt="${imprintName}" decoding="async"></a></span>
                    <aside class="jc-index-identity" aria-label="Journal information">
                        <p>ISSN 3053-4410</p>
                        <p>Online Only · Open Access</p>
                        <span aria-hidden="true"></span>
                        <p>An International Journal of</p>
                        <p>Global Music Cultures</p>
                        <p>and Sound Studies</p>
                    </aside>
                </div>
            </header>
        `);
        const $nativeHeader = $('#headerNavigationContainer').first();
        if ($nativeHeader.length) {
            $nativeHeader.detach()
                .addClass('jc-ojs-native-nav')
                .append('<a class="pn-submit" href="' + submitEntryUrl + '">Submit manuscript</a>')
                .find('form input[name="query"]').attr('placeholder', 'Search articles').end()
                .each(function () {
                    // The search box sits left of the account menu, whose width depends on the user name.
                    const nav = this, user = nav.querySelector('#navigationUser');
                    if (!user || !window.ResizeObserver) return;
                    new ResizeObserver(function () { nav.style.setProperty('--pn-user', user.offsetWidth + 'px'); }).observe(user);
                })
                .removeAttr('style')
                .insertAfter('#jc-sd-header')
                .show();
            syncNativeSearchOffset();
        }
        const $indexMount = $nativeHeader.length ? $nativeHeader : $('#jc-sd-header');
        $indexMount.after(`
            <main id="jc-resonance-design" class="jc-index-home pn-home">
                <section class="pn-lead">
                    <img class="pn-art" src="${site.homepageImage}" alt="Resonance homepage image" decoding="async" fetchpriority="high" referrerpolicy="no-referrer" onerror="this.onerror=null;this.removeAttribute('src');this.style.display='none'">
                    <div class="pn-lead-copy">
                        <h1>Resonance<span class="pn-colon">: </span><span class="pn-sub">Journal of Global Music Studies</span></h1>
                        <p>Resonance publishes interdisciplinary research in musicology, ethnomusicology and sound studies, connecting musical traditions, performance, archives and contemporary sonic life.</p>
                        <div class="pn-actions">
                            <a href="${submitEntryUrl}" class="jc-index-primary">Submit manuscript</a>
                            <a href="${site.aims||'#'}" class="jc-index-text-link">Read aims &amp; scope</a>
                        </div>
                        <ul class="pn-lead-facts"><li>ISSN 3053-4410</li><li>Online Only</li><li>Open Access</li></ul>
                    </div>
                </section>
                <div class="pn-current">
                    <section class="pn-issue" aria-labelledby="jc-sd-current-heading">
                        <a class="pn-issue-cover" href="${site.currentIssue||'#'}" tabindex="-1" aria-hidden="true"><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="" decoding="async" referrerpolicy="no-referrer" data-pn-cover></a>
                        <div class="pn-issue-body">
                            <h3 id="jc-sd-current-label">Publishing status</h3>
                            <h2 id="jc-sd-current-heading">Current issue</h2>
                            <p id="jc-sd-current-title" hidden>Loading issue details...</p>
                            <p class="pn-links"><a id="jc-sd-current-link" href="${site.currentIssue||'#'}" hidden>View the full issue</a><a href="${site.archive||'#'}">Browse all issues</a></p>
                        </div>
                    </section>
                    <section class="pn-articles">
                        <h2 class="pn-h">Latest articles</h2>
                        <ol id="jc-sd-current-articles" class="jc-current-article-list" hidden aria-label="Articles in the current issue"></ol>
                    </section>
                </div>
                <section class="pn-submit-band">
                    <div>
                        <h2 class="pn-h">Publish your research with us</h2>
                        <p class="pn-actions"><a class="jc-index-primary" href="${submitEntryUrl}">Submit manuscript</a><a href="${site.guidelines||'#'}">Author guidelines</a><a href="${site.apc||site.openAccess||'#'}">Fees and licensing</a></p>
                    </div>
                    <dl class="pn-facts">
                        <div><dt>Peer review</dt><dd><a href="${site.reviewProcess||site.peerReview||'#'}">Double-anonymous</a></dd></div>
                        <div><dt>Standard APC</dt><dd>USD 400</dd></div>
                        <div><dt>Frequency</dt><dd>Semiannual</dd></div>
                        <div><dt>Access</dt><dd>Open Access</dd></div>
                    </dl>
                </section>
                <div class="pn-more">
                    <article id="jc-home-ann" class="pn-news" aria-label="Latest news and events">
                        <div class="jc-index-section-head"><h2>Announcements</h2><a href="${site.announcements||'#'}">View all</a></div>
                        <div id="jc-home-ann-list"><p class="jc-ann-loading">Loading latest news...</p></div>
                        <div class="jc-index-policy-links">
                            <a href="${site.ethics||'#'}">Publication ethics</a>
                            <a href="${site.peerReview||'#'}">Peer review</a>
                            <a href="${site.indexing||'#'}">Digital preservation</a>
                        </div>
                    </article>
                    <section class="jc-index-cover-stage pn-metrics" aria-label="Citation metrics"></section>
                </div>
            </main>
            ${resonanceFooterMarkup('jc-sd-footer', '')}
        `);
        $('body').addClass('jc-home-rendered');
        document.querySelectorAll('[data-pn-cover]').forEach(function (img) {
            window.psgCover.bind(img, function () { const box = img.closest('.pn-issue-cover'); if (box) box.remove(); });
        });
        document.querySelectorAll('.pn-metrics').forEach(function (box) {
            // Hide the strip while every POSI value is still N/A.
            function check() {
                const values = Array.from(box.querySelectorAll('.jc-posi-stat strong')).map(function (el) { return el.textContent.trim(); });
                box.classList.toggle('pn-no-data', values.length > 0 && values.every(function (v) { return !v || /^(N\/A|--?|—)$/i.test(v); }));
            }
            new MutationObserver(check).observe(box, { childList: true, subtree: true, characterData: true });
            check();
        });

        $('.pkp_structure_page').attr('aria-hidden','true');
        $('#jc-series-skip').attr('href','#jc-resonance-design');
        loadResonanceDesignCurrentIssue();
    }
    function renderCurrentIssueArticles(doc) {
        const $slot = $('#jc-sd-current-articles');
        if (!$slot.length) return;
        const tidy = (value) => String(value || '').replace(/\s+/g, ' ').trim();
        const escape = (value) => tidy(value).replace(/[&<>'"]/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[char]));
        const articleHref = (value) => {
            const raw = tidy(value);
            if (!raw) return '';
            try {
                const absolute = new URL(raw, /\/$/.test(site.currentIssue) ? site.currentIssue : site.currentIssue + '/');
                const detail = absolute.pathname.match(/^(.*?\/article\/view\/[^\/?#]+)/i);
                return detail ? absolute.origin + detail[1] + absolute.search : '';
            } catch (e) {
                return '';
            }
        };
        const articles = [];
        doc.querySelectorAll('.obj_article_summary, .article-summary').forEach((item) => {
            if (articles.length >= 5) return;
            const titleNode = item.querySelector('.title a, .article-title a, h3 a, h2 a, .title, .article-title, h3, h2');
            const title = tidy(titleNode && titleNode.textContent);
            if (!title) return;
            const authorNode = item.querySelector('.authors, .article-details .authors, .article-summary-authors, [class*="author"]');
            const linkNode = item.querySelector('.title a[href*="article/view"], .article-title a[href*="article/view"], h3 a[href*="article/view"], h2 a[href*="article/view"], a[href*="article/view"]');
            const section = item.closest('.section');
            const sectionNode = section && section.querySelector('.page-header h2, h2');
            articles.push({ title, authors: tidy(authorNode && authorNode.textContent), type: tidy(sectionNode && sectionNode.textContent), href: articleHref(linkNode && linkNode.getAttribute('href')) });
        });
        if (!articles.length) { $slot.attr('hidden', true).empty(); return; }
        $slot.html(articles.map((article) => {
            const title = escape(article.title);
            return '<li>' + (article.type ? '<span class="pn-type">' + escape(article.type) + '</span>' : '')
                + (article.href ? '<a class="jc-current-article-link" href="' + escape(article.href) + '"><strong>' + title + '</strong></a>' : '<strong>' + title + '</strong>')
                + (article.authors ? '<small>' + escape(article.authors) + '</small>' : '') + '</li>';
        }).join('')).removeAttr('hidden');
        // The lead article also shows the opening of its abstract, read from the article page.
        const lead = articles[0];
        if (!lead.href) return;
        jcGetCached(lead.href).done(function (data) {
            const page = new DOMParser().parseFromString(data, 'text/html');
            const node = page.querySelector('.article-summary, .article-abstract, .abstract, .item.abstract');
            const meta = page.querySelector('meta[name="DC.Description"], meta[name="description"]');
            const text = tidy((meta && meta.getAttribute('content')) || (node && node.textContent)).replace(/^Abstract\s*:?\s*/i, '');
            if (text.length < 80) return;
            const cut = text.length > 300 ? text.slice(0, 300).replace(/\s+\S*$/, '').replace(/\s+\S+:$/, '').replace(/[.,;]$/, '') + '…' : text;
            $slot.children().first().find('.pn-abstract').remove().end().append($('<p class="pn-abstract"></p>').text(cut));
        });
    }
    function loadResonanceDesignCurrentIssue() {
        if (!$('#jc-sd-current-label').length) return;
        const fallback = 'Explore the current issue and archives of Resonance, or consult the author guidelines to prepare a submission.';
        const native = document.querySelector('#main-content .current_issue, .pkp_structure_main .current_issue');
        const nativeDoc = native ? new DOMParser().parseFromString(native.outerHTML, 'text/html') : null;
        const nativeIssue = nativeDoc ? jcReadIssueMeta(nativeDoc, fallback) : null;
        function showIssue(doc, issue) {
            $('#jc-sd-current-cover').attr('hidden', true).hide();
            $('#jc-sd-current-link').removeAttr('hidden').show();
            const heading = issue.heading || issue.title || 'Current issue';
            const label = issue.volume || issue.title || 'Current issue';
            $('#jc-sd-current-label').text(label === heading ? 'Current issue' : label);
            $('#jc-sd-current-heading').text(heading);
            const summary = issue.description && issue.description !== fallback ? issue.description : '';
            $('#jc-sd-current-title').text(summary.length > 145 ? summary.substring(0, 145) + '...' : summary).toggle(Boolean(summary));
            renderCurrentIssueArticles(doc);
        }
        if (nativeIssue && nativeIssue.hasIssue) showIssue(nativeDoc, nativeIssue);
        function retryOrUnavailable(retry) {
            if (retry) {
                jcRequestCache.delete(site.currentIssue);
                setTimeout(function () { load(false); }, 500);
                return;
            }
            if (nativeIssue && nativeIssue.hasIssue) return;
            $('#jc-sd-current-heading').text('Current issue');
            $('#jc-sd-current-title').text('Issue details are temporarily unavailable. Open the current issue page to view articles.').show();
            $('#jc-sd-current-link').removeAttr('hidden').show();
        }
        function load(retry) {
            jcGetCached(site.currentIssue).done(function (data) {
                const doc = new DOMParser().parseFromString(data, 'text/html');
                const issue = jcReadIssueMeta(doc, fallback);
                if (!issue.hasIssue) {
                    if ((nativeIssue && nativeIssue.hasIssue) || !issue.noIssue) { retryOrUnavailable(retry); return; }
                    $('#jc-sd-current-label').text('Publishing status');
                    $('#jc-sd-current-heading').text('No current issue');
                    $('#jc-sd-current-title').text(issue.description).show();
                    $('#jc-sd-current-cover,#jc-sd-current-link,#jc-sd-current-articles').attr('hidden', true).hide();
                    return;
                }
                showIssue(doc, issue);
            }).fail(function () { retryOrUnavailable(retry); });
        }
        load(true);
    }
    let jcAnnouncementsRequest = null;
    function getAnnouncementsDoc() {
        const $jcEmbeddedAnnouncements = $('.pkp_structure_page .obj_announcement_summary, .pkp_structure_page .announcement-summary, .pkp_structure_page .cmp_announcements li, .pkp_structure_page .announcement, .pkp_structure_page .cmp_announcements .media, .pkp_structure_page .announcements .media');
        if ($jcEmbeddedAnnouncements.length) {
            return $.Deferred().resolve($('<div>').append($jcEmbeddedAnnouncements.clone())).promise();
        }
        if (!jcAnnouncementsRequest) {
            const _aCK='jc_ann_'+new URL(base).pathname.slice(1).replace(/\//g,'_')+'_v3',_aTTL=7200000;
            const _aD=$.Deferred();
            try{const s=localStorage.getItem(_aCK);if(s){const p=JSON.parse(s);if(Date.now()-p.ts<_aTTL){_aD.resolve($(new DOMParser().parseFromString(p.d,'text/html').body));}}}catch(e){}
            if(_aD.state()!=='resolved'){jcGetCached(site.announcements).then(function(data){try{localStorage.setItem(_aCK,JSON.stringify({ts:Date.now(),d:data}));}catch(e){}_aD.resolve($(new DOMParser().parseFromString(data,'text/html').body));}).fail(function(){_aD.reject();});}
            jcAnnouncementsRequest=_aD.promise();
        }
        return jcAnnouncementsRequest;
    }
    function loadSidebarAnnouncements() {
        if (!$('#jc-ann-list').length) return;
        getAnnouncementsDoc().done(function ($doc) {
            const rows = [];
            const specialIssueRx = /(special\s*issue|themed\s*issue)/i;
            const cfpRx = /(call\s*for\s*papers|\bcfp\b|submission\s*open|now\s*accepting\s*submissions)/i;
            $doc.find('.obj_announcement_summary, .announcement-summary, .cmp_announcements li, .announcement, .media').each(function () {
                if (rows.length >= 2) return false;
                const $item = $(this);
                const $a = $item.find('h2 a, h3 a, .title a, .media-heading a, a[href*="/announcement/"]').first();
                const href = $a.attr('href') || '';
                const title = ($a.text() || '').trim();
                if (!href || !title) return;
                if (specialIssueRx.test(title) || cfpRx.test(title)) return;
                const date = $item.find('.date, .published, time, .obj_announcement_summary_date').first().text().trim();
                rows.push({ href, title, date });
            });
            if (!rows.length) {
                $('#jc-ann-card').hide();
                return;
            }
            const html = rows.map((r) => `
                <div class="jc-ann-item">
                    <a href="${jcEsc(jcSafeUrl(r.href, site.announcements))}" class="jc-ann-title">${jcEsc(r.title)}</a>
                    ${r.date ? `<p class="jc-ann-date">${jcEsc(r.date)}</p>` : ''}
                </div>
            `).join('');
            $('#jc-ann-list').html(html);
        }).fail(function () {
            $('#jc-ann-card').hide();
        });
    }
    function loadHomeAnnouncements() {
        if (!$('#jc-home-ann-list').length) return;
        getAnnouncementsDoc().done(function ($doc) {
            const rows = [];
            const seen = Object.create(null);
            $doc.find('.obj_announcement_summary, .announcement-summary, .cmp_announcements li, .announcement, .media').each(function () {
                if (rows.length >= 2) return false;
                const $item = $(this);
                const $a = $item.find('h2 a, h3 a, .title a, .media-heading a, a[href*="/announcement/"]').first();
                const href = $a.attr('href') || '';
                const title = ($a.text() || '').trim();
                if (!href || !title) return;
                const key = jcSafeUrl(href, site.announcements);
                if (!key || seen[key]) return;
                seen[key] = true;
                const date = $item.find('.date, .published, time, .obj_announcement_summary_date').first().text().trim();
                rows.push({ href: key, title, date });
            });
            if (!rows.length) {
                $('#jc-home-ann').hide();
                return;
            }
            const html = rows.map((r) => `
                <div class="jc-home-ann-item">
                    <div class="grhas-home-ann-meta">${window.psgAnnouncementLabel(r.href, r.title).outerHTML}${r.date ? `<time>${r.date}</time>` : ''}</div>
                    <a href="${jcEsc(jcSafeUrl(r.href, site.announcements))}">${jcEsc(r.title)}</a>
                </div>
            `).join('');
            $('#jc-home-ann-list').html(html);
        }).fail(function () {
            $('#jc-home-ann-list').html('<a class="jc-home-ann-empty" href="' + (site.announcements || '#') + '">View journal announcements</a>');
        });
    }
    function loadSidebarSpecialIssues() {
        if (!$('#jc-si-list').length) return;
        getAnnouncementsDoc().done(function ($doc) {
            const rows = [];
            const specialIssueRx = /(special\s*issue|themed\s*issue)/i;
            $doc.find('.obj_announcement_summary, .announcement-summary, .cmp_announcements li, .announcement, .media').each(function () {
                if (rows.length >= 3) return false;
                const $item = $(this);
                const $a = $item.find('h2 a, h3 a, .title a, .media-heading a, a[href*="/announcement/"]').first();
                const href = $a.attr('href') || '';
                const title = ($a.text() || '').trim();
                if (!href || !title) return;
                if (!specialIssueRx.test(title)) return;
                const date = $item.find('.date, .published, time, .obj_announcement_summary_date').first().text().trim();
                rows.push({ href, title, date });
            });
            if (!rows.length) {
                $('#jc-si-card').hide();
                return;
            }
            const html = rows.map((r) => `
                <div class="jc-ann-item">
                    <a href="${jcEsc(jcSafeUrl(r.href, site.announcements))}" class="jc-ann-title">${jcEsc(r.title)}</a>
                    ${r.date ? `<p class="jc-ann-date">${jcEsc(r.date)}</p>` : ''}
                </div>
            `).join('');
            $('#jc-si-list').html(html);
        }).fail(function () {
            $('#jc-si-card').hide();
        });
    }
    function loadSidebarGeneralCFP() {
        if (!$('#jc-cfp-list').length) return;
        getAnnouncementsDoc().done(function ($doc) {
            const rows = [];
            const specialIssueRx = /(special\s*issue|themed\s*issue)/i;
            const cfpRx = /(call\s*for\s*papers|\bcfp\b|submission\s*open|now\s*accepting\s*submissions)/i;
            $doc.find('.obj_announcement_summary, .announcement-summary, .cmp_announcements li, .announcement, .media').each(function () {
                if (rows.length >= 3) return false;
                const $item = $(this);
                const $a = $item.find('h2 a, h3 a, .title a, .media-heading a, a[href*="/announcement/"]').first();
                const href = $a.attr('href') || '';
                const title = ($a.text() || '').trim();
                if (!href || !title) return;
                if (specialIssueRx.test(title)) return;
                if (!cfpRx.test(title)) return;
                const date = $item.find('.date, .published, time, .obj_announcement_summary_date').first().text().trim();
                rows.push({ href, title, date });
            });
            if (!rows.length) {
                $('#jc-cfp-card').hide();
                return;
            }
            const html = rows.map((r) => `
                <div class="jc-ann-item">
                    <a href="${jcEsc(jcSafeUrl(r.href, site.announcements))}" class="jc-ann-title">${jcEsc(r.title)}</a>
                    ${r.date ? `<p class="jc-ann-date">${jcEsc(r.date)}</p>` : ''}
                </div>
            `).join('');
            $('#jc-cfp-list').html(html);
        }).fail(function () {
            $('#jc-cfp-card').hide();
        });
    }
    function renderEmptyState() {
        if ($('#jc-empty-state').length) return;
        if (isIssueTocPage) {
            $('.jc-issue-hero').remove();
            $('.jc-list-hd h2').text('Publication Status');
        }
        $('#jc-arts-root').html(`
            <section id="jc-empty-state" class="jc-empty-state">
                <div class="jc-empty-box">
                    <p class="jc-empty-kicker">Current Publishing Status</p>
                    <h3>No Current Issue</h3>
                    <p>The current Resonance page does not display an active issue. Authors may review the official guidelines and submit manuscripts through the journal portal.</p>
                    <div class="jc-empty-actions">
                        <a href="${site.guidelines||'#'}" class="jc-cbtn jc-cbtn-pdf">Author Guidelines</a>
                        <a href="${site.submissionInfo||site.guidelines||'#'}" class="jc-cbtn jc-cbtn-full">Submission Information</a>
                        <a href="${site.archive||'#'}" class="jc-cbtn jc-cbtn-sch">View Archives</a>
                    </div>
                </div>
            </section>
        `);
    }
    function jcRunIdle(fn) {
        if ('requestIdleCallback' in window) {
            window.requestIdleCallback(fn, { timeout: 600 });
        } else {
            setTimeout(fn, 320);
        }
    }
    function jcRunQueue(tasks, limit) {
        let index = 0;
        let active = 0;
        function next() {
            while (active < limit && index < tasks.length) {
                active += 1;
                const task = tasks[index++];
                $.when(task()).always(function () {
                    active -= 1;
                    next();
                });
            }
        }
        next();
    }
    function jcRunArticleMetaTasks(tasks) {
        if (!tasks.length) return;
        const cards = $('#jc-arts-root .jc-card').toArray();
        const ran = new Set();
        const runOne = function (index) {
            if (index < 0 || index >= tasks.length || ran.has(index)) return;
            ran.add(index);
            tasks[index]();
        };
        const eagerCount = Math.min(4, tasks.length);
        jcRunIdle(function () {
            jcRunQueue(tasks.slice(0, eagerCount), 2);
            for (let i = 0; i < eagerCount; i += 1) ran.add(i);
        });
        if (tasks.length <= eagerCount) return;
        if ('IntersectionObserver' in window && cards.length) {
            const observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    const index = cards.indexOf(entry.target);
                    runOne(index);
                    observer.unobserve(entry.target);
                });
            }, { rootMargin: '520px 0px 520px 0px' });
            cards.slice(eagerCount).forEach(function (card) { observer.observe(card); });
        } else {
            setTimeout(function () {
                jcRunQueue(tasks.slice(eagerCount), 2);
            }, 2200);
        }
    }
    const jcRequestCache = new Map();
    function jcPosiRecordRoute(url) {
        let parsed;
        try { parsed = new URL(url, window.location.href); } catch (e) { return null; }
        if (parsed.hostname !== 'posi.panorama-sg.com' || !/^\/(?:citation-reports|journal\/[^/]+)\/?$/.test(parsed.pathname)) return null;
        const fromUrl = parsed.pathname.match(/\/journal\/([^/]+)/i);
        const slugs = ['afs','cropt','healthnexus','irels','jdes','jesa','tts','rggd','resonance','grhas','files','cprt','csgs','resonance','fsss','hndh','jlpcs','jscc','pemr','pfr','ses','silence'];
        const fromPath = window.location.pathname.toLowerCase().split('/').find(part => slugs.includes(part));
        let code = String(fromUrl ? fromUrl[1] : fromPath || '').toLowerCase();
        code = ({ files:'grhas', healthnexus:'hnex', pemr:'pear', resonance:'rjgms' })[code] || code;
        return code ? { code: code, url: 'https://data.posi.panorama-sg.com/site/v1/journal/' + encodeURIComponent(code) + '.json' } : null;
    }
    function jcPosiLegacyRow(payload, code) {
        const stack = [payload], seen = new Set();
        let stats = null, pcs = null;
        while (stack.length) {
            const item = stack.pop();
            if (typeof item === 'string') { try { stack.push(JSON.parse(item)); } catch (e) {} continue; }
            if (!item || typeof item !== 'object' || seen.has(item)) continue;
            seen.add(item);
            if (!stats && item.stats && typeof item.stats === 'object' && 'two_yr_mean_citedness' in item.stats) stats = item.stats;
            if (!stats && ('two_yr_mean_citedness' in item || 'cited_by_count' in item)) stats = item;
            if ('pcs' in item && ('pcs_window_start_year' in item || 'pcs_window_end_year' in item)) pcs = item;
            Object.keys(item).forEach(key => { if (item[key] && (typeof item[key] === 'object' || typeof item[key] === 'string')) stack.push(item[key]); });
        }
        if (!stats && !pcs) throw new Error('POSI journal record has no citation metrics');
        return JSON.stringify({ title:'POSI', short_title:'', journal_code:code,
            two_yr_mean_citedness:stats ? stats.two_yr_mean_citedness : null,
            pcs:pcs ? pcs.pcs : null,
            pcs_window_start_year:pcs ? pcs.pcs_window_start_year : null,
            pcs_window_end_year:pcs ? pcs.pcs_window_end_year : null,
            h_index:stats ? stats.h_index : null,
            cited_by_count:stats ? stats.cited_by_count : null });
    }
    function jcGetCached(url) {
        if (!url) return $.Deferred().reject().promise();
        const posi = jcPosiRecordRoute(url), requestUrl = posi ? posi.url : url;
        if (jcRequestCache.has(requestUrl)) return jcRequestCache.get(requestUrl);
        const xhr = $.ajax(posi ? { url:requestUrl, timeout:6000, cache:false, dataType:'json' } : { url:requestUrl, timeout:6000 });
        const req = posi ? $.when(
            xhr.then(payload => payload, () => null),
            $.ajax({ url:'https://raw.githubusercontent.com/WENSHAO521/Panorama-Open-Scholarly-Index/master/src/lib/citation-stats.json', timeout:6000, dataType:'json', cache:true }).then(data => data[posi.code]?.stats || null, () => null)
        ).then((payload, stats) => jcPosiLegacyRow({ payload, stats }, posi.code)) : xhr;
        req.fail(function () { jcRequestCache.delete(requestUrl); });
        jcRequestCache.set(requestUrl, req);
        return req;
    }
    function buildListContent() {
        if (!isList || isArchive || !$('#jc-arts-root').length) return;
        let cardCount = 0;
        const sourceHasIssue = $('.pkp_structure_main .issue-toc, .pkp_structure_main .current_issue, .pkp_structure_main .obj_issue_toc').length > 0;
        const seenArticleUrls = new Set();
        const articleMetaTasks = [];
        if (/No Current Issue|This journal has not published any issues/i.test($('.pkp_structure_main').text()) && !sourceHasIssue) {
            renderEmptyState();
            return;
        }
        $('.section, .obj_issue_toc > div').each(function () {
            let sectionName = $(this).find('h2, h3').first().text().trim();
            if (!sectionName || sectionName === 'Articles') sectionName = 'Original Articles';
            const sid = 'jcs-' + Math.random().toString(36).slice(2, 8);
            $('#jc-arts-root').append(`<div class="jc-sec-block"><p class="jc-sec-lbl">${sectionName}</p><div id="${sid}"></div></div>`);
            $(this).find('.article-summary, .obj_article_summary').each(function () {
                if ($(this).data('jc-done')) return;
                $(this).data('jc-done', true);
                const $link = $(this).find('.title a, .media-heading a').first();
                const artUrl = $link.attr('href');
                const artTitle = $link.text().trim();
                if (!artUrl) return;
                const artKey = artUrl.replace(/\/+$/, '');
                if (seenArticleUrls.has(artKey)) return;
                seenArticleUrls.add(artKey);
                cardCount += 1;
                const cid = 'jcc-' + Math.random().toString(36).slice(2, 8);
                const authors = $(this).find('.authors, .obj_article_summary_authors').text().trim();
                const fallbackDate = $(this).find('.published, .date-published, time').first().text().trim() || '';
                const pagesRaw = $(this).find('.pages').text().trim() || '';
                const fallbackAbstract = ($(this).find('.abstract,.summary,.description').first().text() || '').replace(/\s+/g, ' ').replace(/^Abstract\s*:?/i, '').trim();
                const pageLabel = pagesRaw ? `<span class="jc-ctag jc-ctag-pg">${pagesRaw}</span>` : '';
                const typeLabel = sectionName === 'Original Articles' ? 'Research Article' : sectionName;
                $('#' + sid).append(`
                    <article class="jc-card" id="${cid}">
                        <div class="jc-card-body">
                            <div class="jc-card-meta-top">
                                <span class="jc-ctag jc-ctag-oa">Open Access</span>
                                <span class="jc-ctag jc-ctag-type">${typeLabel}</span>
                                ${pageLabel}
                            </div>
                            <h3 class="jc-card-title"><a href="${artUrl}">${artTitle}</a></h3>
                            <p class="jc-card-authors">${authors || 'Author details on article page'}</p>
                            <p class="jc-card-meta-line"${fallbackDate ? '' : ' hidden'}>${fallbackDate ? `Published ${jcEsc(fallbackDate)}` : ''}</p>
                            <p class="jc-card-abs"${fallbackAbstract ? '' : ' hidden'}>${fallbackAbstract ? jcEsc(fallbackAbstract) : ''}</p>
                            <div class="jc-card-foot">
                                <a href="${artUrl}" class="jc-cbtn jc-cbtn-pdf jc-pdf-trig" target="_blank" rel="noopener noreferrer">Full Text</a>
                                <a href="https://scholar.google.com/scholar?q=${encodeURIComponent(artTitle)}" class="jc-cbtn jc-cbtn-sch" target="_blank" rel="noopener noreferrer">Scholar</a>
                                <button class="jc-cbtn jc-cbtn-cite" data-title="${artTitle.replace(/"/g,'&quot;')}" data-authors="${authors.replace(/"/g,'&quot;')}">Cite</button>
                            </div>
                        </div>
                    </article>
                `);
                articleMetaTasks.push(function () {
                    return jcGetCached(artUrl).done(function (data) {
                    const $card = $('#' + cid);
                    const _adp = new DOMParser(); const _add = _adp.parseFromString(data, 'text/html');
                    const artDate = (_add.querySelector('meta[name="DC.Date.issued"]')||{}).content
                        || (_add.querySelector('meta[name="citation_date"]')||{}).content
                        || (_add.querySelector('.date-published .value,.published .value')||{textContent:''}).textContent.trim()
                        || fallbackDate
                        || '';
                    const abs = (_add.querySelector('meta[name="DC.Description"]')||{}).content
                        || (_add.querySelector('.abstract p')||{textContent:''}).textContent.trim()
                        || ((_add.querySelector('.abstract')||{textContent:''}).textContent.replace(/abstract/i,'').trim())
                        || fallbackAbstract;
                    const doiMatch = data.match(/10\.\d{4,9}\/[^\s"'<>]+/i);
                    const doi = doiMatch ? doiMatch[0].replace(/[.,;)]+$/, '') : '';
                    const metaLine = `Published ${artDate}`;
                    const _apdfA = _add.querySelector('a.obj_galley_link.pdf, a.galley-link.pdf, a.obj_galley_link[href*="/article/view/"]');
                    const pdfRaw = _apdfA ? _apdfA.getAttribute('href') : '';
                    if (pdfRaw) $card.find('.jc-pdf-trig').attr('href', pdfRaw).attr('target', '_blank');
                    $card.attr('data-doi', doi || '');const _yr=artDate.match(/\b(20\d{2}|19\d{2})\b/);$card.attr('data-yr',_yr?_yr[0]:'');
                    if (artDate || doi) $card.find('.jc-card-meta-line').removeAttr('hidden').html(metaLine);
                    else $card.find('.jc-card-meta-line').remove();
                    if (abs) $card.find('.jc-card-abs').removeAttr('hidden').text(abs.length > 230 ? abs.substring(0, 230) + '…' : abs);
                    else $card.find('.jc-card-abs').remove();
                });
                });
            });
            $(this).remove();
        });
        setTimeout(function () {
            if ((!cardCount || !$('#jc-arts-root .jc-card').length) && !sourceHasIssue) renderEmptyState();
        }, 600);
        if (isIssueTocPage) {
            const renderedSections = $('#jc-arts-root .jc-sec-block').filter(function () {
                return $(this).find('.jc-card').length > 0;
            }).length;
            $('#jc-issue-article-count').text(cardCount || 0);
            $('#jc-issue-section-count').text(renderedSections || 0);
        }
        if (articleMetaTasks.length) {
            jcRunArticleMetaTasks(articleMetaTasks);
        }
    }
    /* AFS-compatible archive presentation: issue cards on the left, year navigation on the right. */
    function enhanceArchivePage() {
        if (!isArchive) return;
        const $main = $('.pkp_structure_main').first();
        if (!$main.length) return;
        const rawItems = $main.find('.obj_issue_summary, .issue_summary, .issues_archive > ul > li, .media').toArray();
        if (!rawItems.length) return;
        const fallbackCover = site.currentIssueCover || site.homeImage;
        const archiveImage = ($it) => {
            const $image = $it.find('img').first();
            const src = $image.attr('data-src') || $image.attr('data-lazy-src') || $image.attr('src') || '';
            return jcAbsUrl(src, site.archive || base) || fallbackCover;
        };
        const seen = Object.create(null);
        const issues = rawItems.map((node, index) => {
            const $it = $(node);
            let $issueLink = $it.find('a[href*="/issue/view/"]').filter(function () {
                return !/\/issue\/view\/\d+\/\d+/.test($(this).attr('href') || '');
            }).first();
            if (!$issueLink.length) $issueLink = $it.find('a[href*="/issue/view/"]').first();
            if (!$issueLink.length) $issueLink = $it.find('a').first();
            const rawHref = String($issueLink.attr('href') || '').trim();
            if (!rawHref) return null;
            const hrefKey = jcAbsUrl(rawHref, site.archive || base) || rawHref;
            if (seen[hrefKey]) return null;
            seen[hrefKey] = true;
            const title = ($issueLink.text() || '').replace(/\s+/g, ' ').trim() || $it.find('.title, .media-heading, h3, h4').first().text().replace(/\s+/g, ' ').trim() || 'Issue';
            const full = ($it.text() || '').replace(/\s+/g, ' ');
            const series = $it.find('.series').first().text().replace(/\s+/g, ' ').trim();
            const year = (full.match(/\b(20\d{2}|19\d{2})\b/) || [])[1] || '';
            const count = (full.match(/\b\d+\s+articles?\b/i) || [])[0] || '';
            return { index, title, href: jcSafeUrl(rawHref, site.archive || base), series, year, count, src: archiveImage($it) };
        }).filter(Boolean);
        if (!issues.length) return;
        const years = [];
        issues.forEach((item) => { if (item.year && years.indexOf(item.year) < 0) years.push(item.year); });
        years.sort((a, b) => Number(b) - Number(a));
        const $wrap = $('<div id="jc-archive-wrap" class="jc-afs-archive-wrap"></div>');
        const $heading = $('<div class="jc-afs-archive-heading"><p class="jc-afs-archive-eyebrow">Volumes and issues</p><h1>Archives</h1><p>Browse every published issue of this journal.</p></div>');
        const $template = $('<div class="jc-afs-archive-template"></div>');
        const $list = $('<div class="jc-afs-archive-template-list"></div>');
        const $aside = $('<aside class="jc-afs-archive-template-years"><h2>Browse by year</h2></aside>');
        issues.forEach((item) => {
            const $card = $('<article class="jc-afs-archive-template-card"></article>');
            const $cover = $('<a class="jc-afs-archive-template-cover"></a>').attr('href', item.href);
            $('<img alt="" loading="lazy" decoding="async">').attr('src', item.src).appendTo($cover);
            const $copy = $('<div class="jc-afs-archive-template-copy"></div>');
            if (item.series) $('<p class="jc-afs-archive-template-series"></p>').text(item.series).appendTo($copy);
            $('<h2><a></a></h2>').find('a').attr('href', item.href).text(item.title).end().appendTo($copy);
            $('<p class="jc-afs-archive-template-count"></p>').text(item.count || 'Loading article count…').appendTo($copy);
            $('<a class="jc-afs-archive-template-link">View issue <span aria-hidden="true">→</span></a>').attr('href', item.href).appendTo($copy);
            $card.append($cover, $copy);
            if (item.year) $card.attr('data-jc-afs-year', item.year);
            $list.append($card);
        });
        years.forEach((year) => {
            $('<a></a>').attr('href', `#jc-afs-archive-year-${year}`).text(year).on('click', function (event) {
                event.preventDefault();
                const target = $template.find(`[data-jc-afs-year="${year}"]`).first()[0];
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }).appendTo($aside);
        });
        $template.append($list);
        if (years.length) $template.append($aside);
        $wrap.append($heading, $template);
        $main.empty().append($wrap);
        $template.find('.jc-afs-archive-template-cover img').on('error', function () {
            if (this.getAttribute('data-jc-cover-fallback')) return;
            this.setAttribute('data-jc-cover-fallback', '1');
            this.src = fallbackCover;
        });
        if (typeof DOMParser !== 'undefined') {
            const tasks = issues.map((item, index) => () => {
                if (!item.href || item.href === '#') return $.when();
                return jcGetCached(item.href).done((html) => {
                    if (!html) return;
                    const doc = new DOMParser().parseFromString(html, 'text/html');
                    const card = $list.children().eq(index);
                    if (item.count) return;
                    const total = doc.querySelectorAll('.article-summary,.obj_article_summary').length;
                    const target = card.find('.jc-afs-archive-template-count');
                    if (total && target.length) target.text(`${total} articles`);
                });
            });
            // ponytail: archive cover stays list-sourced; the optional request only fills the count.
            jcRunQueue(tasks, 2);
        }
    }
    function jcCleanEditorialContent($root) {
        $root.find('script,style,iframe,object,embed').remove();
        $root.find('*').addBack().each(function () {
            Array.from(this.attributes || []).forEach((attr) => {
                if (/^(?:style|class|id|width|height|align|on)/i.test(attr.name)) this.removeAttribute(attr.name);
            });
        });
        $root.find('a').each(function () {
            const href = jcSafeUrl($(this).attr('href') || '#', window.location.href);
            $(this).attr('href', href);
            if (/^https?:/i.test(href) && new URL(href).hostname !== window.location.hostname) {
                $(this).attr({ target: '_blank', rel: 'noopener noreferrer' });
            }
        });
        return $root;
    }
    function jcNormalizeEditorialProfiles($shell) {
        const clean = (value) => String(value || '').replace(/\s+/g, ' ').trim();
        const interestPattern = /^(?:Research\s+(?:Interests?|Areas?|Focus)|Areas?\s+of\s+Expertise)\s*:/i;
        const rolePattern = /^(?:(?:co-?)?(?:editors?-in-chief|associate editors?|assistant editors?|managing editors?|section editors?|guest editors?|editors?)|(?:editorial board )?(?:chairs?|members?|advisors?|advisers?|reviewers?))$/i;
        const depth = (node) => { let value = 0; while (node && node.parentElement) { value += 1; node = node.parentElement; } return value; };
        const candidates = $shell.find('.jc-rebuild-section-body div,.jc-rebuild-section-body li,.jc-rebuild-section-body p').toArray().sort((a, b) => depth(b) - depth(a));
        candidates.forEach(function (node) {
            const $card = $(node);
            if ($card.hasClass('jc-editor-card') || $card.closest('.jc-editor-card').length || $card.find('.jc-editor-card').length) return;
            const cardText = clean($card.text());
            if (!cardText || cardText.length > 1400) return;
            const $interests = $card.find('div,p,span,li').addBack().filter(function () {
                const $item = $(this), text = clean($item.text());
                if (!interestPattern.test(text)) return false;
                return !$item.children('div,p,span,li').filter(function () { return interestPattern.test(clean($(this).text())); }).length;
            }).first();
            const $name = $card.find('strong,b,h4,h5,span').filter(function () {
                if ($interests.length && ($(this).is($interests) || $(this).closest($interests).length)) return false;
                const text = clean($(this).text());
                return text.length >= 2 && text.length <= 110 && !interestPattern.test(text) && !rolePattern.test(text);
            }).first();
            if (!$name.length) return;
            const directShape = $card.children('strong,b,h4,h5').length && $card.children('span,p,div,br').length;
            if (!$interests.length && !directShape) return;
            $card.addClass('jc-editor-card');
            let $head = $name.parent();
            if ($head[0] === $card[0]) {
                $name.wrap($card.is('p,li') ? '<span class="jc-editor-card-head"></span>' : '<div class="jc-editor-card-head"></div>');
                $head = $name.parent();
            } else {
                $head.addClass('jc-editor-card-head');
            }
            $name.addClass('jc-editor-name');
            if (!$name.children().length) {
                const nameMatch = clean($name.text()).match(/^(.*?)(?:\s+)((?:Co-)?(?:Editor(?:s)?-in-Chief|Associate Editor|Assistant Editor|Managing Editor|Section Editor|Editorial Board Member))$/i);
                if (nameMatch && nameMatch[1]) {
                    $name.text(nameMatch[1]);
                    $('<span class="jc-editor-role"></span>').text(nameMatch[2]).insertAfter($name);
                }
            }
            $head.children('span,small,em').not($name).filter(function () { return rolePattern.test(clean($(this).text())); }).addClass('jc-editor-role');
            let $links = $head.children('div').filter(function () { return $(this).find('a,img,svg,i').length; }).first();
            if (!$links.length) $links = $head.find('div').filter(function () { return $(this).find('a,img,svg,i').length; }).first();
            $links.addClass('jc-editor-links').find('br').remove();
            $card.find('a').filter(function () { return $(this).find('img,svg,i').length || /^(?:mailto:)|(?:orcid|scholar|researchgate|scopus|linkedin|publons|webofscience|ror\.)/i.test($(this).attr('href') || ''); }).addClass('jc-editor-profile-link');
            $interests.addClass('jc-editor-interests');
            $card.children('div,p,span,li').not($head).not($interests).filter(function () { return clean($(this).text()).length > 2; }).first().addClass('jc-editor-affiliation');
            if (!$card.is('p,li')) $card.children('br').remove();
            $card.find('div,p,span').filter(function () { return !clean($(this).text()) && !$(this).find('img,svg,i,a').length; }).remove();
        });
        $shell.find('.jc-rebuild-section-body').each(function () {
            const $body = $(this), $cards = $body.find('.jc-editor-card');
            if (!$cards.length) return;
            $body.addClass('jc-editorial-directory');
            $body.add($body.find('div')).each(function () {
                const $parent = $(this);
                const $children = $parent.children().filter(function () { return clean($(this).text()) || $(this).find('img,svg,i,a').length; });
                if ($children.length >= 2 && $children.filter('.jc-editor-card').length === $children.length) {
                    $parent.addClass('jc-editor-grid');
                    return;
                }
                let run = [];
                const flush = function () {
                    if (run.length >= 2) $(run).wrapAll('<div class="jc-editor-grid"></div>');
                    run = [];
                };
                $parent.children().each(function () {
                    if ($(this).hasClass('jc-editor-card')) run.push(this);
                    else flush();
                });
                flush();
            });
        });
    }
    function jcNormalizeContentMedia($shell) {
        const iconHint = /(?:orcid|mailto|e-mail|email|homepage|website|profile\s*(?:link|page)|external\s*link|scholar|researchgate|scopus|linkedin|publons|web-of-science|ror\.org)/i;
        const photoHint = /(?:portrait|headshot|avatar|profile-photo|staff-photo|editor-photo)/i;
        const serviceHint = /(?:crossref|crossmark|doi(?:\.org)?|doaj|scopus|clarivate|web[ -]?of[ -]?science|google[ -]?scholar|clockss|lockss|portico|ithenticate|turnitin|creative[ -]?commons|copernicus|dimensions|openalex|pubmed|pmc|ebsco|proquest)/i;
        $shell.find('.jc-rebuild-section-body img').each(function () {
            const image = this;
            const $image = $(image);
            const $link = $image.closest('a');
            const hint = [image.getAttribute('src'), image.getAttribute('alt'), image.getAttribute('title'), $link.attr('href'), $link.attr('title')].join(' ');
            const classify = function () {
                const width = image.naturalWidth || 0;
                const height = image.naturalHeight || 0;
                const ratio = height ? width / height : 0;
                const compactLinkedIcon = $link.length && width > 0 && height > 0 && width <= 128 && height <= 128 && ratio >= .72 && ratio <= 1.38;
                const profileContext = $image.closest('.jc-editor-card,.jc-editor-links').length;
                $image.removeAttr('width height').removeClass('jc-content-inline-icon jc-content-person-photo jc-content-service-logo jc-content-responsive-media');
                $link.removeClass('jc-content-icon-link');
                if (profileContext && (iconHint.test(hint) || $link.length)) {
                    $image.addClass('jc-content-inline-icon');
                    $link.addClass('jc-content-icon-link');
                } else if (serviceHint.test(hint)) {
                    $image.addClass('jc-content-service-logo');
                } else if (iconHint.test(hint) || compactLinkedIcon) {
                    $image.addClass('jc-content-inline-icon');
                    $link.addClass('jc-content-icon-link');
                } else if (photoHint.test(hint)) {
                    $image.addClass('jc-content-person-photo');
                } else {
                    $image.addClass('jc-content-responsive-media');
                }
            };
            classify();
            if (!image.complete) $image.one('load.jcContentMedia', classify);
        });
        $shell.find('.jc-rebuild-section-body svg').each(function () {
            const $icon = $(this);
            const $link = $icon.closest('a');
            const hint = [$icon.attr('aria-label'), $icon.attr('title'), $icon.attr('class'), $icon.attr('id'), $link.attr('href'), $link.attr('title')].join(' ');
            if (serviceHint.test(hint) && !$icon.closest('.jc-editor-card,.jc-editor-links').length) {
                $icon.addClass('jc-content-service-logo');
            } else if ($link.length || iconHint.test(hint)) {
                $icon.addClass('jc-content-inline-icon');
                $link.addClass('jc-content-icon-link');
            } else {
                $icon.addClass('jc-content-responsive-media');
            }
        });
    }
    function jcPageProfile(title) {
        const key = String(title || '').toLowerCase();
        if (/reviewer/.test(key)) return {
            code: 'RVW', kicker: 'Peer review', note: 'Standards for fair, constructive and timely manuscript evaluation.',
            facts: [['Model', 'Double-anonymous'], ['Assessment', 'Editor managed'], ['Confidentiality', 'Required']]
        };
        if (/aim|scope/.test(key)) return {
            code: 'A/S', kicker: 'Journal remit', note: 'Research on music cultures, sonic practices, performance and sound across disciplines.',
            facts: [['Research mode', 'Interdisciplinary'], ['Access', 'Open access'], ['Focus', 'Music and Sound Studies']]
        };
        if (/author|submission|template|format/.test(key)) return {
            code: 'AUT', kicker: 'Author resources', note: 'Submission requirements, manuscript preparation and publication workflow.',
            facts: [['License', 'CC BY 4.0'], ['APC', 'USD 400'], ['Review', 'Double-anonymous']]
        };
        if (/ethic|policy|copyright|access|archive|index/.test(key)) return {
            code: 'POL', kicker: 'Journal policy', note: 'Editorial governance, publication integrity and open scholarship standards.',
            facts: [['Publisher', 'PSG'], ['Frequency', 'Semiannual'], ['Integrity', 'Published policies']]
        };
        return {
            code: 'Resonance', kicker: 'Journal information', note: 'Official information and resources from Resonance: Journal of Global Music Studies.',
            facts: [['Publisher', 'PSG'], ['Access', 'Open access'], ['Frequency', 'Semiannual']]
        };
    }
    function jcPageShellHeader(title, profile, breadcrumbLabel) {
        return `
            <header class="jc-rebuild-hero">
                <p class="jc-rebuild-breadcrumb"><a href="${homeUrl}">Home</a><span>/</span><span>${jcEsc(breadcrumbLabel || title)}</span></p>
                <div class="jc-rebuild-hero-grid">
                    <div class="jc-rebuild-heading">
                        <p class="jc-rebuild-kicker">${jcEsc(profile.kicker)}</p>
                        <h1>${jcEsc(title)}</h1>
                    </div>
                </div>
            </header>`;
    }
    function jcHideLegacyPage() {
        $('body').addClass('jc-page-rebuilt');
        $('.pkp_structure_page').addClass('jc-legacy-source').attr('aria-hidden', 'true');
    }
    function rebuildStaticPage($page) {
        const title = ($page.find('.page-header h1, h1').first().text() || 'Journal Information').replace(/\s+/g, ' ').trim();
        const profile = jcPageProfile(title);
        let $source = $('<div>').append($page.children().not('.page-header,.cmp_breadcrumbs,nav,h1,.page_title').clone());
        if (!$source.children().length) $source = $page.clone();
        const $firstHeading = $source.find('h2,h3,h4').first();
        let $content = $firstHeading.length ? $firstHeading.parent() : $source;
        $content = jcCleanEditorialContent($content.clone());

        const groups = [];
        const intro = [];
        let current = null;
        $content.children().each(function () {
            const $node = $(this);
            if (/^H[2-4]$/.test(this.tagName)) {
                if (current) groups.push(current);
                current = { title: $node.text().replace(/\s+/g, ' ').trim(), nodes: [] };
                return;
            }
            const html = this.outerHTML || jcEsc(this.textContent || '');
            if (current) current.nodes.push(html); else intro.push(html);
        });
        if (current) groups.push(current);

        let dek = '';
        const $introProbe = $('<div>').html(intro.join(''));
        const $lead = $introProbe.find('p').first();
        if (groups.length && $lead.length) {
            dek = $lead.text().replace(/\s+/g, ' ').trim();
            $lead.remove();
        }
        if (!dek) dek = profile.note;

        const meaningful = (html) => {
            const $probe = $('<div>').html(html || '');
            return !!($probe.text().replace(/\s+/g, ' ').trim() || $probe.find('img,svg,table,iframe,video,audio,object,embed,i[class],span[class]').length);
        };
        const isLegacyPlaceholder = (group) => {
            const heading = String(group.title || '').replace(/\s+/g, ' ').trim();
            const body = $('<div>').html(group.nodes.join('')).text().replace(/\s+/g, ' ').trim();
            return /^Section\s+\d+$/i.test(heading) && /^Information will be updated by the editorial office\.?$/i.test(body);
        };
        const usableGroups = groups.filter((group) => !isLegacyPlaceholder(group) && (String(group.title || '').trim() || meaningful(group.nodes.join(''))));
        if (!usableGroups.length && meaningful($introProbe.html())) {
            usableGroups.push({ title: '', nodes: [$introProbe.html()] });
            $introProbe.empty();
        }

        const usedIds = {};
        const sectionData = usableGroups.map((group, index) => {
            const sectionTitle = String(group.title || '').replace(/\s+/g, ' ').trim();
            let id = sectionTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `content-${index + 1}`;
            usedIds[id] = (usedIds[id] || 0) + 1;
            if (usedIds[id] > 1) id += `-${usedIds[id]}`;
            return { id, title: sectionTitle, html: group.nodes.join(''), titled: !!sectionTitle };
        });
        const titledSections = sectionData.filter((section) => section.titled);
        const toc = titledSections.map((section) => `<a href="#${section.id}">${jcEsc(section.title)}</a>`).join('');
        const article = sectionData.map((section) => {
            if (!section.titled) return `<section class="jc-rebuild-section jc-rebuild-section-plain"><div class="jc-rebuild-section-body">${section.html}</div></section>`;
            return `<section id="${section.id}" class="jc-rebuild-section"><div class="jc-rebuild-section-body"><h2>${jcEsc(section.title)}</h2>${section.html}</div></section>`;
        }).join('');
        const tocHtml = toc ? `<aside class="jc-rebuild-toc" aria-label="On this page"><p>On this page</p>${toc}</aside>` : '';
        const layoutClass = toc ? 'jc-rebuild-layout' : 'jc-rebuild-layout jc-rebuild-layout-no-toc';
        const $shell = $(`
            <main id="jc-page-shell" class="jc-rebuild-shell jc-rebuild-static">
                ${jcPageShellHeader(title, profile)}
                <div class="jc-rebuild-dek"><p>${jcEsc(dek)}</p></div>
                <div class="${layoutClass}">
                    ${tocHtml}
                    <article class="jc-rebuild-article">${$introProbe.html()}${article}</article>
                </div>
            </main>`);
        jcNormalizeEditorialProfiles($shell);
        jcNormalizeContentMedia($shell);
        $('#headerNavigationContainer.jc-ojs-native-nav').after($shell);
        jcHideLegacyPage();
    }
    function rebuildSearchPage($page) {
        const $form = $page.find('form#search-form, form.search-form').first().detach();
        if (!$form.length) return false;
        $form.removeAttr('class style').addClass('jc-rebuild-search-form');
        $form.find('[style]').removeAttr('style');
        const $resultNodes = $page.children().not('.page-header,.cmp_breadcrumbs,nav,form').detach();
        const profile = { code: 'SRCH', kicker: 'Research discovery', note: 'Search Resonance: Journal of Global Music Studies articles by keyword, author and publication date.' };
        const $shell = $(`
            <main id="jc-page-shell" class="jc-rebuild-shell jc-rebuild-search">
                ${jcPageShellHeader('Search', profile)}
                <div class="jc-search-layout">
                    <section class="jc-search-workbench">
                        <div class="jc-search-workbench-head"><span>Search workspace</span><p>Use the main field for titles, abstracts, authors, topics or DOI information.</p></div>
                    </section>
                    <aside class="jc-search-guide">
                        <p class="jc-rebuild-facts-label">Search guidance</p>
                        <ol><li>Start with a concept or author name.</li><li>Use date filters only when needed.</li><li>Open an article record for DOI and full-text options.</li></ol>
                        <a href="${site.currentIssue}">Browse current issue <span>&rarr;</span></a>
                    </aside>
                </div>
                <section class="jc-search-results-shell"><div class="jc-search-results-head"><h2>Search Results</h2><span>Resonance archive</span></div><div class="jc-search-results-body"></div></section>
            </main>`);
        $shell.find('.jc-search-workbench').append($form);
        $shell.find('.jc-search-results-body').append($resultNodes.length ? $resultNodes : '<p class="jc-rebuild-empty-copy">Enter a query to search the journal archive.</p>');
        $('#headerNavigationContainer.jc-ojs-native-nav').after($shell);
        jcHideLegacyPage();
        return true;
    }
    function rebuildAnnouncementsPage($page) {
        const isDetail = $page.is('.page_announcement') || $page.find('.obj_announcement_full,.announcement-full').length > 0;
        const profile = { code: 'NEWS', kicker: 'Editorial desk', note: 'Calls for papers, issue releases and official journal notices.' };
        if (isDetail) {
            const $full = $page.find('.obj_announcement_full,.announcement-full').first();
            const $scope = $full.length ? $full : $page;
            const title = ($scope.find('h1,h2,.title').first().text() || 'Announcement').replace(/\s+/g, ' ').trim();
            const date = ($scope.find('time,.date,.date_posted,.published').first().text() || 'Editorial notice').replace(/\s+/g, ' ').trim();
            let $body = $scope.find('.description,.announcement_content,.announcement-content,.content').first().clone();
            if (!$body.length) {
                $body = $scope.clone();
                $body.children('.page-header,.cmp_breadcrumbs,nav,h1,h2,.title,.date,.date_posted,time').remove();
                $body.find('.cmp_breadcrumbs,.read_more,.pkp_screen_reader').remove();
            }
            $body = jcCleanEditorialContent($body);
            const bodyHtml = $body.html() || `<p>${jcEsc(($body.text() || 'Announcement content will be updated by the editorial office.').replace(/\s+/g, ' ').trim())}</p>`;
            const $detailShell = $(`
                <main id="jc-page-shell" class="jc-rebuild-shell jc-rebuild-news jc-rebuild-news-view">
                    ${jcPageShellHeader(title, profile)}
                    <div class="jc-news-layout">
                        <article class="jc-news-detail"><p class="jc-news-detail-meta">${jcEsc(date)}</p><div class="jc-news-detail-body">${bodyHtml}</div></article>
                        ${jcNewsChannels()}
                    </div>
                </main>`);
            $('#headerNavigationContainer.jc-ojs-native-nav').after($detailShell);
            jcHideLegacyPage();
            return true;
        }
        const intro = ($page.children('p').first().text() || 'Editorial updates, calls for papers, new issues and journal opportunities.').replace(/\s+/g, ' ').trim();
        const items = [];
        $page.find('.announcement-summary,.obj_announcement_summary,.announcements>li,.announcements article').each(function () {
            const $item = $(this);
            const $link = $item.find('h2 a,h3 a,.title a,a').first();
            const title = ($link.text() || $item.find('h2,h3,.title').first().text() || '').replace(/\s+/g, ' ').trim();
            if (!title) return;
            const $summary = $item.find('.description,.summary,p').first().clone();
            $summary.find('.read_more,.pkp_screen_reader').remove();
            items.push({
                title,
                href: jcSafeUrl($link.attr('href') || site.announcements, window.location.href),
                date: ($item.find('time,.date,.date_posted').first().text() || 'Editorial notice').replace(/\s+/g, ' ').trim(),
                description: ($summary.text() || '').replace(/\s+/g, ' ').trim()
            });
        });
        const list = items.length ? items.map((item) => `
            <article class="jc-news-row">
                <div><p>${jcEsc(item.date)}</p><h2><a href="${item.href}">${jcEsc(item.title)}</a></h2>${item.description ? `<div>${jcEsc(item.description)}</div>` : ''}</div>
                <a href="${item.href}" aria-label="Read ${jcEsc(item.title)}">&rarr;</a>
            </article>`).join('') : `
            <div class="jc-news-empty">
                <div><h2>No active announcements</h2><p>The editorial office has no active calls or notices at this time. Submission routes remain open.</p></div>
            </div>`;
        const $shell = $(`
            <main id="jc-page-shell" class="jc-rebuild-shell jc-rebuild-news">
                ${jcPageShellHeader('Announcements', profile)}
                <div class="jc-news-intro"><p>${jcEsc(intro)}</p><a href="${site.guidelines}">Author guidelines <span>&rarr;</span></a></div>
                <div class="jc-news-layout">
                    <section class="jc-news-list">${list}</section>
                    ${jcNewsChannels()}
                </div>
            </main>`);
        $('#headerNavigationContainer.jc-ojs-native-nav').after($shell);
        jcHideLegacyPage();
        return true;
    }
    function jcNewsChannels() {
        return `<aside class="jc-news-channels">
            <p class="jc-rebuild-facts-label">Editorial channels</p>
            <a href="${site.currentIssue}"><span>01</span>New issues</a>
            <a href="${site.specialIssues}"><span>02</span>Calls for papers</a>
            <a href="${site.joinBoard}"><span>03</span>Contact the editorial office</a>
            <a href="mailto:${site.email}"><span>04</span>Contact the office</a>
        </aside>`;
    }
    function rebuildUtilityPage($page) {
        const title = ($page.find('.page-header h1,h1').first().text() || 'Journal Service').replace(/\s+/g, ' ').trim();
        const profile = jcPageProfile(title);
        const $content = $page.children().not('.page-header,.cmp_breadcrumbs,nav').detach();
        const $shell = $(`
            <main id="jc-page-shell" class="jc-rebuild-shell jc-rebuild-utility">
                ${jcPageShellHeader(title, profile)}
                <div class="jc-utility-layout"><section class="jc-utility-main"></section><aside class="jc-utility-aside"><p class="jc-rebuild-facts-label">Editorial support</p><p>Use your OJS account for submissions, reviews and profile management.</p><a href="mailto:${site.email}">${site.email}</a></aside></div>
            </main>`);
        $shell.find('.jc-utility-main').append($content);
        $('#headerNavigationContainer.jc-ojs-native-nav').after($shell);
        jcHideLegacyPage();
        return true;
    }
    function rebuildOjsPage() {
        if (isHomeReal || isArt || isIssuePage || $('#jc-page-shell').length) return false;
        const $page = $('.pkp_structure_main .page').first();
        if (!$page.length) return false;
        if ($page.is('.page_about')) { rebuildStaticPage($page); return true; }
        if ($page.is('.page_search')) return rebuildSearchPage($page);
        if ($page.is('.page_announcements,.page_announcement')) return rebuildAnnouncementsPage($page);
        if ($page.is('.page_login,.page_register,.page_contact,.page_submissions,.page_submission,.page_user')) return rebuildUtilityPage($page);
        if ($page.find('form').length) return rebuildUtilityPage($page);
        if ($page.find('p,h2,h3,h4,ul,ol,table').length) { rebuildStaticPage($page); return true; }
        return rebuildUtilityPage($page);
    }
    // ── 7. PDF Bar ──
    if (!$('#jc-pbar').length) {
        $('body').append(`
            <div id="jc-pbar">
                <span id="jc-pbar-title">Article PDF</span>
                <div class="jc-pbar-acts">
                    <a href="#" id="jc-pbar-dl" target="_blank" rel="noopener noreferrer"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>Download PDF</a>
                    <a href="#" id="jc-pbar-view" target="_blank" rel="noopener noreferrer">Open in Browser</a>
                </div>
                <button id="jc-pbar-x">&times;</button>
            </div>`);
        $('#jc-pbar-x').on('click', function () { $('#jc-pbar').removeClass('jc-pbar-on'); });
        $(document).on('click', '.jc-pdf-trig', function () {
            let href = $(this).attr('data-pdf') || $(this).attr('href') || '#';
            let label = isArt ? $('h1.title,.page_title').first().text().trim().substring(0,70) : $(this).closest('.jc-card').find('.jc-card-title a').text().trim().substring(0,70);
            $('#jc-pbar-title').text(label);
            $('#jc-pbar-dl,#jc-pbar-view').attr('href', href);
            $('#jc-pbar').addClass('jc-pbar-on');
        });
    }
    // ── 8. Footer ──
    function injectFooter() {
        if (isHomeReal && $('#jc-sd-footer').length) return;
        if ($('#jc-footer').length) return;
        $('body').append(resonanceFooterMarkup('jc-footer', 'jc-sd-site-footer'));
    }
    $(document).on('click', '.jc-cbtn-cite', function () {
        const t = $(this).data('title') || '';
        const a = $(this).data('authors') || '';
        const $card=$(this).closest('.jc-card');const doi=$card.attr('data-doi')||'';const yr=$card.attr('data-yr')||'';
        hnCopy(a + '. ' + t + '. Resonance: Journal of Global Music Studies (Resonance)' + (yr ? ', ' + yr : '') + '.' + (doi ? ' https://doi.org/' + doi : ''));
    });
    $(document).on('click', '.jc-nav-item.jc-has-drop > .jc-nav-a[data-no-nav="1"]', function (e) {
        e.preventDefault();
    });
    $(document).on('click', '.jc-nav-item.jc-has-drop > .jc-nav-a', function (e) {
        if (!window.matchMedia('(max-width: 980px)').matches) return;
        const $a = $(this);
        const $item = $a.parent('.jc-has-drop');
        if (!$item.length || !$item.find('.jc-dropdown').length) return;
        if (!$item.hasClass('jc-open')) {
            e.preventDefault();
            $('.jc-nav-item.jc-has-drop').not($item).removeClass('jc-open');
            $item.addClass('jc-open');
            return;
        }
        if ($a.attr('data-no-nav') === '1') {
            e.preventDefault();
            $item.removeClass('jc-open');
        }
    });
    $(document).on('click', '#jc-menu-btn', function () {
        var open = !$('#jc-nav-list').hasClass('jc-open');
        $('#jc-nav-list').toggleClass('jc-open', open);
        $(this).toggleClass('jc-open', open).attr('aria-expanded', open ? 'true' : 'false');
    });
    $(document).on('click', function (e) {
        if (!window.matchMedia('(max-width: 980px)').matches) return;
        if (!$(e.target).closest('.jc-nav-item.jc-has-drop, #jc-menu-btn, #jc-nav-list').length) {
            $('.jc-nav-item.jc-has-drop').removeClass('jc-open');
            $('#jc-nav-list').removeClass('jc-open');
            $('#jc-menu-btn').removeClass('jc-open').attr('aria-expanded', 'false');
        }
    });
    $(document).on('click', '.jc-metric-info', function (e) {
        e.preventDefault();
        e.stopPropagation();
        $(this).toggleClass('active');
    });
    $(document).on('click', function (e) {
        if (!$(e.target).closest('.jc-metric-info').length) {
            $('.jc-metric-info').removeClass('active');
        }
    });
    injectHeader();
    // Keep OJS inner pages native; custom rendering is limited to the journal front page.
    // Nav retry: official OJS menu first; stable local menu is fallback only when OJS navigation is incomplete.
    function ensureMenuButton() {
        const $nav = $('.jc-sd-nav').first();
        const $list = $nav.find('.jc-nav-list').first();
        if ($nav.length && $list.length && !$('#jc-menu-btn').length) {
            $list.attr('id','jc-nav-list').before('<button class="jc-menu-btn" id="jc-menu-btn" aria-label="Open navigation" aria-expanded="false"><span></span><span></span><span></span></button>');
        }
    }
    (function retryNav() {
        function tryFill(delay) {
            setTimeout(function() {
                const $list = $('.jc-sd-nav .jc-nav-list, #jc-nav-list, .jc-nav-list').first();
                if (!$list.length) return;
                var currentCount = $list.children('.jc-nav-item').length;
                var officialItems = normalizeJournalMarkup(extractOJSNavItems());
                var fallbackItems = buildOfficialNavItems();
                var officialCount = countNavItems(officialItems);
                var fallbackCount = countNavItems(fallbackItems);
                var useOfficial = officialCount >= _jcNavMinItems;
                var items = useOfficial ? officialItems : fallbackItems;
                var nextCount = Math.max(officialCount, fallbackCount);
                if (items && (currentCount < _jcNavMinItems || currentCount < nextCount || (useOfficial && $list.attr('data-jc-nav-fallback') !== '0'))) {
                    $list.html(items).attr('data-jc-nav-fallback', useOfficial ? '0' : '1');
                }
                ensureMenuButton();
            }, delay);
        }
        tryFill(400);
        tryFill(1200);
        tryFill(2400);
        tryFill(4200);
    })();
    if (isHomeReal) {
        injectResonanceEditorialDesign();
        loadHomeAnnouncements();
    } else if (isList && !isArchive) {
        injectListShell();
        buildListContent();
        loadSidebarSpecialIssues();
        loadSidebarGeneralCFP();
        loadSidebarAnnouncements();
    }
    enhanceArchivePage();
    // Article-page custom module disabled as requested.
    injectFooter();
    ensureMenuButton();
    if (!$('#jc-toast').length) $('body').append('<div id="jc-toast"></div>');
    $('body').removeClass('jc-booting');
    document.documentElement.classList.remove('jc-prehide');
    document.documentElement.classList.add('jc-ready');
    function parsePosiCitationRows(payload) {
        const source = String(payload || '').replace(/\\u0026/g, '&').replace(/\\"/g, '"');
        const rows = {};
        const rowPattern = /\{"title":"([^"]*)","short_title":"([^"]*)","journal_code":"([^"]*)"([^{}]*)\}/g;
        const numberFrom = (body, keys) => {
            for (const key of keys) {
                const match = body.match(new RegExp(`"${key}":(null|-?\\d+(?:\\.\\d+)?)`));
                if (match) return match[1] === 'null' ? null : Number(match[1]);
            }
            return null;
        };
        let match;
        while ((match = rowPattern.exec(source)) !== null) {
            const body = match[4] || '';
            const directWindow = body.match(/"pcs_window":(?:null|"([^"]*)")/);
            const startYear = numberFrom(body, ['pcs_window_start_year']);
            const endYear = numberFrom(body, ['pcs_window_end_year']);
            rows[String(match[3] || '').toLowerCase()] = {
                title: match[1],
                shortTitle: match[2],
                twoYrCitedness: numberFrom(body, ['two_yr_mean_citedness']),
                hIndex: numberFrom(body, ['h_index']),
                totalCitations: numberFrom(body, ['cited_by_count', 'total_citations']),
                pcs: numberFrom(body, ['pcs', 'pcs_ratio']),
                pcsWindow: directWindow && directWindow[1] ? directWindow[1] : (startYear && endYear ? `${startYear}-${endYear}` : '')
            };
        }
        return rows;
    }
    function parsePosiJournalMetrics(payload) {
        const source = String(payload || '').replace(/\\u0026/g, '&').replace(/\\"/g, '"');
        const numberFor = labels => {
            for (const label of labels) {
                const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const patterns = [
                    new RegExp(`"children":"${escaped}"[\\s\\S]{0,420}?"children":"(-?[\\d,.]+)"`),
                    new RegExp(`"children":\\["${escaped} ?"[\\s\\S]{0,420}?"children":"(-?[\\d,.]+)"`),
                    new RegExp(`"div","${escaped}"[\\s\\S]{0,700}?"children":"(-?[\\d,.]+)"`)
                ];
                for (const pattern of patterns) {
                    const match = source.match(pattern);
                    if (!match) continue;
                    const value = Number(String(match[1]).replace(/,/g, ''));
                    if (Number.isFinite(value)) return value;
                }
            }
            return null;
        };
        const directWindow = source.match(/PCS = POSI Citation Score \(Crossref,\s*",\s*"([^"]+)"/);
        const yearWindow = source.match(/eligible items,[\\s\\S]{0,100}?(20\d{2})[\\s\\S]{0,24}?(20\d{2})/);
        return {
            twoYrCitedness: numberFor(['2-Yr Citedness']),
            pcs: numberFor(['PCS']),
            hIndex: numberFor(['h-index']),
            totalCitations: numberFor(['Total Citations']),
            pcsWindow: directWindow ? directWindow[1] : (yearWindow ? `${yearWindow[1]}-${yearWindow[2]}` : '')
        };
    }
    function mergePosiMetrics(summary, detail) {
        const merged = Object.assign({}, summary || {});
        ['twoYrCitedness', 'pcs', 'hIndex', 'totalCitations'].forEach(key => {
            if (detail && detail[key] !== null && detail[key] !== undefined && Number.isFinite(Number(detail[key]))) merged[key] = detail[key];
        });
        if (detail && detail.pcsWindow) merged.pcsWindow = detail.pcsWindow;
        return merged;
    }
    function renderPosiCitationMetrics(metrics, journalCode) {
        const $metric = $('#jc-header-metric');
        if (!$metric.length) return false;
        const preserveEmptyMetrics = $metric.is('.jc-citation-side,.jc-citation-resonance,.jc-citation-resonance,.jc-citation-hndh,.jc-citation-quiet');
        metrics = metrics || {};
        const $brandMeta = $metric.closest('.jc-brand-meta');
        const hasValue = [metrics.twoYrCitedness, metrics.pcs, metrics.hIndex, metrics.totalCitations].some(value => value !== null && value !== undefined && Number.isFinite(Number(value)));
        if (!hasValue && !preserveEmptyMetrics) {
            $brandMeta.removeClass('jc-has-posi');
            $metric.removeClass('jc-posi-ready').addClass('jc-posi-unavailable').hide().empty();
            return false;
        }
        const decimal = value => value === null || value === undefined || !Number.isFinite(Number(value)) ? 'N/A' : Number(value).toFixed(2);
        const integer = value => value === null || value === undefined || !Number.isFinite(Number(value)) ? 'N/A' : Number(value).toLocaleString('en-US');
        const posiJournalUrl = journalCode ? `https://posi.panorama-sg.com/journal/${encodeURIComponent(journalCode)}/` : 'https://posi.panorama-sg.com/citation-reports/';
        const note = metrics.pcsWindow ? `POSI Citation Metrics &middot; PCS ${metrics.pcsWindow}` : 'POSI Citation Metrics';
        $metric.html(`
            <a class="jc-posi-source" href="${posiJournalUrl}" target="_blank" rel="noopener noreferrer" title="Panorama Open Scholarly Index"><strong>Citation Metrics by POSI</strong></a>
            <span id="jc-hm-val" class="jc-posi-grid" role="list" aria-label="POSI citation metrics: 2-Yr Citedness, PCS, h-index, and Total Citations">
                <span class="jc-posi-stat" role="listitem" title="OpenAlex 2-year mean citedness"><span class="jc-posi-stat-label">2-Yr Citedness</span><strong>${decimal(metrics.twoYrCitedness)}</strong></span>
                <span class="jc-posi-stat" role="listitem" title="POSI Citation score"><span class="jc-posi-stat-label">PCS</span><strong>${decimal(metrics.pcs)}</strong></span>
                <span class="jc-posi-stat" role="listitem" title="h-index"><span class="jc-posi-stat-label">h-index</span><strong>${integer(metrics.hIndex)}</strong></span>
                <span class="jc-posi-stat" role="listitem" title="Total Citations"><span class="jc-posi-stat-label"><span class="jc-posi-label-wide">Total </span>Citations</span><strong>${integer(metrics.totalCitations)}</strong></span>
            </span>
            <span class="jc-posi-note">${note}</span>
        `).removeAttr('title').removeClass('jc-posi-unavailable').addClass('jc-posi-ready').css('display', $metric.hasClass('jc-pill-metric') ? 'inline-flex' : 'block');
        $brandMeta.addClass('jc-has-posi');
        return true;
    }
    function loadHeaderMetrics() {
        if (typeof ensureCitationImpactPlacement === "function" && !ensureCitationImpactPlacement()) return;
        window.psgPosiSyncV1.subscribe({"code":"rjgms","issn":"3053-4410"}, function(metrics) {
            renderPosiCitationMetrics(metrics, "rjgms");
            window.psgPosiSyncV1.mark(document.getElementById("jc-header-metric"), metrics);
        });
        return true;
    }
    if (!loadHeaderMetrics()) jcRunIdle(loadHeaderMetrics);
});
function hnCopy(text) {
    if (!text) return;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(function () { hnToast('Citation copied ✓'); });
    } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); hnToast('Copied ✓'); } catch (e) {}
        document.body.removeChild(ta);
    }
}
function hnToast(msg) {
    const t = document.getElementById('jc-toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('jc-t-on');
    setTimeout(function () { t.classList.remove('jc-t-on'); }, 2200);
}
})(jq);
});