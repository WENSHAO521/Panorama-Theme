<?php

/**
 * @file plugins/themes/panorama/PanoramaPlugin.php
 *
 * @class PanoramaPlugin
 *
 * @brief Child theme of Bootstrap 3. It adds the design of the current journal to the page head.
 *
 * The files in journals/ are generated: base-*.html is the full code of one journal, and each
 * journal's .json names its base and lists what to copy from it ([first line, number of lines])
 * and its own text.
 */

namespace APP\plugins\themes\panorama;

use APP\core\Application;
use APP\facades\Repo;
use APP\file\PublicFileManager;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use PKP\context\Context;
use PKP\plugins\Hook;
use PKP\plugins\PluginRegistry;
use PKP\plugins\ThemePlugin;
use PKP\security\Role;

class PanoramaPlugin extends ThemePlugin
{
    /** Found in every version of the design code pasted into the Custom Header plugin */
    private const PASTED_CODE = '/\bid\s*=\s*["\']psg-(?:redesign|details)/i';

    /** Links in the journals' own texts whose page has another address now */
    private const MOVED_PAGES = [
        'irels/ag' => 'author-guidelines',
        'irels/contact' => 'about/contact',
        'irels/ps' => 'about/privacy',
        'tts/contact' => 'about/contact',
        'tts/termsofuse' => 'copyright-licensing',
        'pemr/information/authors' => 'author-guidelines',
        'pemr/ass' => 'author-guidelines',
    ];

    /** Style sheets and scripts longer than this become files the browser can keep */
    private const FILE_FROM = 2500;

    /** OJS keeps no numbers for announcements, so the theme counts them under this name in plugin_settings */
    private const VIEWS = 'panoramaannouncementviews';

    /** Smaller numbers are counted but not shown */
    private const VIEWS_FROM = 50;

    /** The articles read most: how many, over how many days, and how long the list is kept */
    private const POPULAR = 6;
    private const POPULAR_DAYS = 90;
    private const POPULAR_KEEP = 6 * 3600;

    // Match an editorial notice heading, not a word occurring in an ordinary research title.
    private const NOTICE_HEADING = '/^[\s\[\(【]*(?:notice of (?:retraction|correction)\b|retraction (?:notice|note)\b|expression of concern\b|(?:(?:author|publisher)(?:[’\']s)?\s+)?(?:retraction|correction|errat(?:um|a)|corrigend(?:um|a)|addendum)(?:\s+notice)?\s*(?:[\]\):：–—-]|(?:to)\b|$)|更正(?:公告|通知|聲明|声明|[:：])|勘[誤误](?:公告|通知|[:：])|撤稿(?:公告|通知|聲明|声明|[:：]))/iu';

    /**
     * @copydoc ThemePlugin::init()
     */
    public function init()
    {
        $this->setParent('bootstrapthreethemeplugin');
        $this->useDefaultBootstrap();
        // Last, so that code still saved in the Custom Header plugin can be replaced.
        Hook::add('TemplateManager::display', $this->addDesign(...), Hook::SEQUENCE_LAST);
    }

    /**
     * Of the colour schemes of Bootstrap 3 only the standard one fits this design. It is shown under the theme's own name.
     */
    public function getOptionsConfig()
    {
        $options = parent::getOptionsConfig();
        if (isset($options['bootstrapTheme'])) {
            // A copy, because the Bootstrap 3 theme keeps its own list.
            $field = clone $options['bootstrapTheme'];
            $field->label = __('plugins.themes.panorama.style.label');
            $field->description = __('plugins.themes.panorama.style.description');
            $field->options = [['value' => 'bootstrap3', 'label' => __('plugins.themes.panorama.style.option')]];
            $options['bootstrapTheme'] = $field;
        }
        return $options;
    }

    /**
     * Show the only style as chosen, whatever was saved earlier.
     */
    public function getOptionValues(?int $contextId)
    {
        return array_merge(parent::getOptionValues($contextId), ['bootstrapTheme' => 'bootstrap3']);
    }

    /**
     * Load the standard Bootstrap style, also in a journal where another colour scheme was saved earlier.
     */
    private function useDefaultBootstrap()
    {
        $saved = $this->parent ? $this->parent->getOption('bootstrapTheme') : null;
        if (!$saved || $saved === 'bootstrap3' || !$this->parent->removeStyle('bootstrapTheme-' . $saved)) {
            return;
        }
        $fonts = Application::get()->getRequest()->getBaseUrl() . '/' . $this->parent->getPluginPath() . '/bootstrap/fonts/';
        $this->parent->addStyle('bootstrap', 'styles/bootstrap.less');
        $this->parent->modifyStyle('bootstrap', ['addLessVariables' => '@icon-font-path:' . json_encode($fonts) . ';']);
    }

    public function getDisplayName()
    {
        return __('plugins.themes.panorama.name');
    }

    public function getDescription()
    {
        return __('plugins.themes.panorama.description');
    }

    /**
     * Always available, so it can be chosen in each journal without being enabled there first.
     *
     * @param null|mixed $contextId
     */
    public function getEnabled($contextId = null)
    {
        return true;
    }

    public function getCanEnable()
    {
        return false;
    }

    public function getCanDisable()
    {
        return false;
    }

    public function addDesign(string $hookName, array $args): bool
    {
        [$templateMgr, $template] = $args;
        $context = Application::get()->getRequest()->getContext();
        $journal = $context ? strtolower($context->getPath()) : '';
        // PDF and HTML files open in a page of their own, which needs a small bar and not the whole design.
        $isViewer = (bool) preg_match('/(?:pdfjsviewer|htmlarticlegalley).*display\.tpl$/i', (string) $template);
        $code = $isViewer ? $this->getViewerBar($journal) : $this->getDesign($journal);
        if ($code === '') {
            return Hook::CONTINUE;
        }

        // Pages the design reads in the background are only searched for text.
        $isLite = isset($_SERVER['HTTP_X_PSG_LITE']) || ($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'XMLHttpRequest';
        // Replace only identifiable theme blocks. Preserve independent verification tags,
        // scripts and styles, and never re-enable a disabled Custom Header plugin.
        $custom = PluginRegistry::getPlugin('generic', 'customheaderplugin');
        $pasted = $custom && $custom->getEnabled($context->getId())
            ? (string) $custom->getSetting($context->getId(), 'content') : '';
        if (preg_match(self::PASTED_CODE, $pasted)) {
            $templateMgr->addHeader('custom', $this->withoutLegacyDesign($pasted, $isViewer ? $this->getDesign($journal) : $code));
        }
        $templateMgr->addHeader(
            'panoramaDesign',
            $isLite ? '' : ($isViewer ? $this->getDesignFonts($journal, $context) . $code : $this->moveToFiles($code, $context))
        );
        if (!$isLite && $isViewer) {
            $this->addViewerData($templateMgr);
        }
        if (!$isLite) {
            $templateMgr->registerFilter('output', fn ($html) => $this->finishPage((string) $html, $templateMgr, $context), 'panorama');
        }
        if (!$isLite && in_array($template, ['frontend/pages/indexJournal.tpl', 'frontend/pages/issue.tpl', 'frontend/pages/issueArchive.tpl'])) {
            $this->addListData($templateMgr, $context, $template === 'frontend/pages/indexJournal.tpl');
        }
        if (!$isLite && $template === 'frontend/pages/announcements.tpl') {
            $this->addViews($templateMgr, $context);
        }
        if (!$isLite && $template === 'frontend/pages/search.tpl') {
            $this->addSearchData($templateMgr);
        }
        if (!$isLite && in_array($template, ['frontend/pages/article.tpl', 'frontend/pages/announcement.tpl'])) {
            $this->addPageData($templateMgr, $context, $template === 'frontend/pages/announcement.tpl');
        }
        return Hook::CONTINUE;
    }

    /**
     * Add the link preview and the search description, and correct links to pages that have moved.
     * The page is returned as it was if anything goes wrong.
     */
    private function finishPage(string $html, $templateMgr, Context $context): string
    {
        $end = stripos($html, '</head>');
        if ($end === false) {
            return $html;
        }
        try {
            $head = $this->addShareTags(substr($html, 0, $end), $templateMgr, $context);
            return $head . $this->correctLinks(substr($html, $end), $context);
        } catch (\Throwable $e) {
            error_log('panorama: ' . $e->getMessage());
            return $html;
        }
    }

    private function addShareTags(string $head, $templateMgr, Context $context): string
    {
        $request = Application::get()->getRequest();
        $page = (string) $request->getRequestedPage();
        $isHome = in_array($page, ['', 'index']);
        $journal = strtolower($context->getPath());
        $name = $this->toPlain((string) $context->getLocalizedName());
        $about = json_decode(file_get_contents(__DIR__ . '/share/about.json'), true)[$journal] ?? '';

        // Written by hand for the whole journal, so the same on every page: replaced by tags for this page.
        $head = preg_replace('#<meta\b[^>]*\b(?:property|name)\s*=\s*["\'](?:og|twitter):[^>]*>\s*#i', '', $head) ?? $head;
        $descriptionTag = '#<meta\b[^>]*\bname\s*=\s*["\']description["\'][^>]*>\s*#i';
        $saved = preg_match($descriptionTag, $head, $m) && preg_match('#\bcontent\s*=\s*(["\'])(.*?)\1#is', $m[0], $c)
            ? $this->toPlain($c[2]) : '';

        $title = preg_match('#<title>(.*?)</title>#is', $head, $m) ? $this->toPlain($m[1]) : '';
        $title = trim(preg_replace('/\s*\|\s*' . preg_quote($name, '/') . '$/u', '', $title));
        $description = $saved ?: $about;
        $type = 'website';
        $url = $request->getRequestUrl();
        $searchDescription = $isHome ? $description : '';

        $article = $templateMgr->getTemplateVars('article');
        $publication = $templateMgr->getTemplateVars('publication') ?? $article?->getCurrentPublication();
        $announcement = $templateMgr->getTemplateVars('announcement');
        if ($page === 'article' && $article && $publication) {
            $type = 'article';
            $title = $this->toPlain((string) $publication->getLocalizedFullTitle());
            $abstract = $this->shorten($this->toPlain(str_replace('<', ' <', (string) $publication->getLocalizedData('abstract'))));
            // The journal's own description would be wrong for an article.
            $description = $searchDescription = $abstract;
            $head = preg_replace($descriptionTag, '', $head) ?? $head;
            $saved = '';
            $url = $this->getPageUrl('article', $article->getBestId());
        } elseif ($page === 'announcement' && $announcement) {
            $type = 'article';
            $title = $this->toPlain((string) $announcement->getLocalizedData('title'));
            $text = $this->toPlain(str_replace('<', ' <', (string) $announcement->getLocalizedData('descriptionShort')));
            $description = $this->shorten($text) ?: $description;
        }

        $tags = [];
        if ($saved === '' && $searchDescription !== '') {
            $tags['name']['description'] = $this->shorten($searchDescription);
        }
        $tags['property'] = array_filter([
            'og:site_name' => $name,
            'og:type' => $type,
            'og:title' => $isHome || $title === '' ? $name : $title,
            'og:description' => $this->shorten($description),
            'og:url' => strtok($url, '?'),
        ]);
        if ($image = $this->getShareImage($journal, $context)) {
            $tags['property'] += ['og:image' => $image, 'og:image:width' => '1200', 'og:image:height' => '630', 'og:image:alt' => $name];
        }
        $tags['name']['twitter:card'] = $image ? 'summary_large_image' : 'summary';
        $lines = '';
        foreach ($tags as $kind => $values) {
            foreach ($values as $key => $value) {
                $lines .= "<meta {$kind}=\"{$key}\" content=\"" . htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . "\">\n";
            }
        }
        if ($isHome || ($type === 'article' && !$announcement && !$templateMgr->getTemplateVars('galley'))) {
            try {
                $lines .= $this->getStructuredData($isHome ? null : $article, $isHome ? null : $publication, $templateMgr, $context, $description, $image, strtok($url, '?'));
            } catch (\Throwable $e) {
                error_log('panorama: ' . $e->getMessage());
            }
        }
        // After the title, because some services read only the beginning of a page.
        $start = stripos($head, '</title>');
        return $start === false ? $head . $lines : substr_replace($head, "</title>\n" . $lines, $start, 8);
    }

    /** The journal, or one article with its authors, issue and journal, in the form that search engines read (schema.org) */
    private function getStructuredData($article, $publication, $templateMgr, Context $context, string $description, string $image, string $url): string
    {
        $request = Application::get()->getRequest();
        $home = $request->getDispatcher()->url($request, Application::ROUTE_PAGE, null, 'index');
        $home = preg_replace('#/index/?$#', '', $home);
        $issns = array_values(array_unique(array_filter(
            [$context->getData('onlineIssn'), $context->getData('printIssn')],
            fn ($issn) => preg_match('/^\d{4}-\d{3}[\dX]$/', (string) $issn)
        )));
        $publisher = ['@type' => 'Organization', 'name' => $context->getData('publisherInstitution') ?: 'Panorama Scholarly Group', 'url' => 'https://panorama-sg.com'];
        $journal = array_filter([
            '@type' => 'Periodical',
            '@id' => $home . '#journal',
            'name' => $this->toPlain((string) $context->getLocalizedName()),
            'issn' => count($issns) > 1 ? $issns : ($issns[0] ?? null),
            'url' => $home,
            'publisher' => $publisher,
        ]);
        if (!$article) {
            return $this->toJsonLd($journal + array_filter(['description' => $description, 'image' => $image]));
        }

        $people = [];
        foreach ($publication->getData('authors') ?? [] as $author) {
            $places = [];
            foreach ($author->getAffiliations() as $affiliation) {
                if ($name = $this->toPlain((string) $affiliation->getLocalizedName())) {
                    $places[] = array_filter(['@type' => 'Organization', 'name' => $name, 'sameAs' => $affiliation->getRor()]);
                }
            }
            $people[] = array_filter([
                '@type' => 'Person',
                'name' => $this->toPlain($author->getFullName()),
                'affiliation' => $places,
                'sameAs' => $author->getOrcid(),
            ]);
        }
        $issue = $templateMgr->getTemplateVars('issue');
        $part = $journal;
        if ($issue && $issue->getShowVolume() && $issue->getVolume()) {
            $part = ['@type' => 'PublicationVolume', 'volumeNumber' => (string) $issue->getVolume(), 'isPartOf' => $part];
        }
        if ($issue && $issue->getShowNumber() && $issue->getNumber()) {
            $part = ['@type' => 'PublicationIssue', 'issueNumber' => (string) $issue->getNumber(), 'isPartOf' => $part];
        }
        $pages = $publication->getPageArray();
        $doi = $publication->getDoi();
        $words = [];
        foreach ((array) $publication->getLocalizedData('keywords') as $word) {
            $words[] = $this->toPlain((string) (is_array($word) ? $word['name'] ?? '' : $word));
        }
        $data = array_filter([
            '@type' => 'ScholarlyArticle',
            '@id' => $url . '#article',
            'headline' => $title = $this->toPlain((string) $publication->getLocalizedFullTitle()),
            'name' => $title,
            'author' => $people,
            'datePublished' => substr((string) $publication->getData('datePublished'), 0, 10),
            'abstract' => $this->toPlain(str_replace('<', ' <', (string) $publication->getLocalizedData('abstract'))),
            'keywords' => array_values(array_filter($words)),
            'inLanguage' => str_replace('_', '-', (string) $publication->getData('locale')),
            'isPartOf' => $part,
            'pageStart' => $pages[0][0] ?? null,
            'pageEnd' => $pages ? end($pages)[1] ?? null : null,
            'identifier' => $doi ? ['@type' => 'PropertyValue', 'propertyID' => 'DOI', 'value' => $doi] : null,
            'sameAs' => $doi ? 'https://doi.org/' . $doi : null,
            'image' => $image,
            'license' => $publication->getData('licenseUrl') ?: $context->getData('licenseUrl'),
            'publisher' => $publisher,
            'url' => $url,
            'mainEntityOfPage' => $url,
        ]) + ((int) $context->getData('publishingMode') === 0 ? ['isAccessibleForFree' => true] : []);
        $steps = [[$journal['name'], $home]];
        if ($issue) {
            $steps[] = [$this->toPlain((string) $issue->getIssueIdentification(['showTitle' => false])), $this->getPageUrl('issue', $issue->getBestIssueId())];
        }
        $steps[] = [$title, $url];
        $trail = [
            '@type' => 'BreadcrumbList',
            'itemListElement' => array_map(fn ($step, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $step[0], 'item' => $step[1]], $steps, array_keys($steps)),
        ];
        return $this->toJsonLd($data) . $this->toJsonLd($trail);
    }

    private function toJsonLd(array $data): string
    {
        return '<script type="application/ld+json">'
            . json_encode(['@context' => 'https://schema.org'] + $data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR)
            . "</script>\n";
    }

    private function getShareImage(string $journal, Context $context): string
    {
        $file = __DIR__ . "/share/{$journal}.jpg";
        if (!is_file($file)) {
            return '';
        }
        $path = (new PublicFileManager())->getContextFilesPath($context->getId()) . '/panorama';
        $name = 'share-' . filesize($file) . '.jpg';
        if (!is_file("{$path}/{$name}") && !$this->saveFile($path, $name, file_get_contents($file))) {
            return '';
        }
        return Application::get()->getRequest()->getBaseUrl() . "/{$path}/{$name}";
    }

    /** Links that end at a missing page, on this site or by way of the old one, get the present address */
    private function correctLinks(string $body, Context $context): string
    {
        $request = Application::get()->getRequest();
        $sites = '(?:https?://grhas\.centraluniteduniversity\.de|' . preg_quote($request->getBaseUrl(), '#') . ')';
        return preg_replace_callback(
            '#(<a\b[^>]*\bhref=")' . $sites . '/(?:index\.php/)?([\w-]+/[\w/-]+?)/?(?=")#i',
            function (array $m) use ($request, $context): string {
                $page = self::MOVED_PAGES[strtolower($m[2])] ?? null;
                $journal = strtok($m[2], '/');
                if ($page === null || strcasecmp($journal, $context->getPath()) !== 0) {
                    return $m[0];
                }
                [$name, $op] = explode('/', $page) + [1 => null];
                return $m[1] . htmlspecialchars($request->getDispatcher()->url($request, Application::ROUTE_PAGE, null, $name, $op));
            },
            $body
        ) ?? $body;
    }

    private function shorten(string $text, int $length = 300): string
    {
        if (mb_strlen($text) <= $length) {
            return $text;
        }
        return rtrim(preg_replace('/\s+\S*$/u', '', mb_substr($text, 0, $length)), ' ,;:') . '…';
    }

    /**
     * The page around a PDF or HTML file, in the colours of one journal. Empty for a journal that is not in this theme.
     */
    private function getViewerBar(string $journal): string
    {
        $folder = __DIR__ . '/journals/';
        $values = json_decode(file_get_contents($folder . 'viewer.json'), true)[$journal] ?? [];
        return $values ? strtr(file_get_contents($folder . 'viewer.html'), $values) : '';
    }

    /**
     * The fonts of the journal's design, for the page around a file. It is the same file as on the other pages of
     * the journal, so the browser has it already when a reader comes from the article.
     */
    private function getDesignFonts(string $journal, Context $context): string
    {
        return preg_match('#<script id="psg-fonts".*?</script>\n?#s', $this->getDesign($journal), $m)
            ? $this->moveToFiles($m[0], $context) : '';
    }

    /** The authors stand in the bar from the first moment and do not appear after the rest of the page */
    private function addViewerData($templateMgr): void
    {
        try {
            $names = [];
            foreach ($templateMgr->getTemplateVars('galleyPublication')?->getData('authors') ?? [] as $author) {
                $names[] = $this->toPlain((string) $author->getFullName());
            }
            $data = [];
            if ($names = array_filter($names)) {
                $data['authors'] = implode(', ', $names);
            }
            $publication = $templateMgr->getTemplateVars('galleyPublication');
            if ($pages = trim((string) $publication?->getData('pages'))) {
                $data['pages'] = $pages;
            }
            $article = $templateMgr->getTemplateVars('article') ?? $templateMgr->getTemplateVars('submission');
            if ($publication && $article) {
                $path = [$article->getBestId()];
                if ($publication->getId() != $article->getData('currentPublicationId')) {
                    array_push($path, 'version', $publication->getId());
                }
                $request = Application::get()->getRequest();
                $data['articleUrl'] = $request->getDispatcher()->url($request, Application::ROUTE_PAGE, null, 'article', 'view', $path);
            }
            if ($data) {
                $this->writePageData($templateMgr, $data);
            }
        } catch (\Throwable $e) {
            // Without the data the page takes the names from the article page.
            error_log('panorama: ' . $e->getMessage());
        }
    }

    /**
     * Remove exact legacy design blocks and older versions of the same named blocks, retaining
     * everything not identified as part of the theme. No persisted settings are modified.
     */
    private function withoutLegacyDesign(string $pasted, string $design): string
    {
        $pattern = '#<(script|style)\b[^>]*>.*?</\1\s*>|<link\b[^>]*>#is';
        $id = fn (string $block) => preg_match('/^<[^>]*\s+id\s*=\s*(["\'])(.*?)\1/is', $block, $m) ? strtolower($m[2]) : '';
        preg_match_all($pattern, $design, $matches);
        $known = $ids = [];
        foreach ($matches[0] as $block) {
            $known[hash('sha256', trim($block))] = true;
            if ($name = $id($block)) {
                $ids[$name] = true;
            }
        }
        return preg_replace_callback($pattern, function (array $m) use ($known, $ids, $id): string {
            $block = $m[0];
            $name = $id($block);
            return isset($known[hash('sha256', trim($block))]) || isset($ids[$name])
                || preg_match('/^psg-(?:redesign|details)(?:-|$)/', $name) ? '' : $block;
        }, $pasted) ?? $pasted;
    }

    /**
     * Put together the code of one journal. Empty for a journal that is not in this theme.
     */
    private function getDesign(string $journal): string
    {
        $folder = __DIR__ . '/journals/';
        if (!preg_match('/^[a-z0-9_-]+$/', $journal) || !is_file($folder . $journal . '.json')) {
            return '';
        }
        $design = json_decode(file_get_contents($folder . $journal . '.json'), true);
        $base = file($folder . $design['base']);
        $code = '';
        foreach ($design['parts'] as $part) {
            $code .= is_array($part) ? implode('', array_slice($base, $part[0], $part[1])) : $part;
        }
        return $code;
    }

    /**
     * Save the long styles and scripts in the journal's public folder and link to them, so the browser
     * downloads them once and not with every page. The order stays the same. A block that cannot be
     * saved stays in the page.
     */
    private function moveToFiles(string $code, Context $context): string
    {
        $path = (new PublicFileManager())->getContextFilesPath($context->getId()) . '/panorama';
        $url = Application::get()->getRequest()->getBaseUrl() . '/' . $path;
        $result = preg_replace_callback(
            '#<(style|script)((?:\s[^>]*)?)>(.*?)</\1>#s',
            function (array $m) use ($path, $url): string {
                [$block, $tag, $attributes, $content] = $m;
                if (strlen($content) < self::FILE_FROM || str_contains($attributes, 'type=')) {
                    return $block;
                }
                $name = substr(hash('sha256', $content), 0, 16) . ($tag === 'style' ? '.css' : '.js');
                if (!$this->saveFile($path, $name, $content)) {
                    return $block;
                }
                return $tag === 'style'
                    ? "<link rel=\"stylesheet\"{$attributes} href=\"{$url}/{$name}\">"
                    : "<script{$attributes} src=\"{$url}/{$name}\"></script>";
            },
            $code
        );
        return $result ?? $code;
    }

    private function saveFile(string $path, string $name, string $content): bool
    {
        $file = "{$path}/{$name}";
        if (is_file($file) && filesize($file) === strlen($content)) {
            return true;
        }
        if (!is_dir($path) && !@mkdir($path, 0755, true) && !is_dir($path)) {
            return false;
        }
        // Written under another name first, so no visitor receives half a file.
        $draft = $file . '.' . bin2hex(random_bytes(4));
        if (@file_put_contents($draft, $content) !== strlen($content) || !@rename($draft, $file)) {
            return false;
        }
        @chmod($file, 0644);
        return true;
    }

    /**
     * Write the latest announcements and the correction and retraction notices into the page, so the
     * design does not have to load other pages to find them.
     */
    private function addPageData($templateMgr, Context $context, bool $isAnnouncement): void
    {
        try {
            $data = ['news' => [], 'notices' => []];
            foreach ($context->getData('enableAnnouncements') ? $this->getAnnouncements($context) : [] as $i => $item) {
                if ($i < 5) {
                    $data['news'][] = $this->getNewsItem($item);
                }
                if ($this->isAnnouncementNotice($item['title'])) {
                    $data['notices'][] = array_intersect_key($item, array_flip(['href', 'title', 'targetDoi', 'ambiguousDoi']));
                }
            }
            $articles = array_values($this->getArticles($context));
            $notices = array_filter($articles, fn ($item) => $this->isNotice($item['title']));
            $abstracts = $notices ? $this->getTexts('publication_settings', 'publication_id', array_column($notices, 'publication'), ['abstract'], $context) : [];
            foreach ($notices as $item) {
                $target = $this->noticeTarget($abstracts[$item['publication']]['abstract'] ?? '', $item['doi']);
                $data['notices'][] = $item + $target + ['article' => true];
            }
            // Exact-title matching is only safe against a complete journal list and a unique title.
            $data['articlesComplete'] = count($articles) < 2000;
            $shown = $templateMgr->getTemplateVars('publication');
            if (!$isAnnouncement && $shown) {
                $key = $this->titleKey($this->toPlain((string) $shown->getLocalizedFullTitle()));
                $matches = array_filter($articles, fn ($item) => $this->titleKey($item['title']) === $key);
                $data['articleTitleUnique'] = $key !== '' && $data['articlesComplete'] && count($matches) === 1
                    && (int) reset($matches)['publication'] === (int) $shown->getId();
            }
            // Only a notice page needs every title.
            $needsArticles = $isAnnouncement
                ? $this->isAnnouncementNotice((string) $templateMgr->getTemplateVars('announcement')?->getLocalizedData('title'))
                : ($shown && $this->isNotice($this->toPlain((string) $shown->getLocalizedFullTitle())));
            if ($needsArticles) {
                $data['articles'] = $articles;
            }
            if (!$isAnnouncement) {
                $data += $this->getVersions($templateMgr);
                if ($issue = $templateMgr->getTemplateVars('issue')) {
                    $data['cover'] = $this->getCoverSize($issue);
                }
                try {
                    $data['works'] = $this->getOtherWorks($templateMgr, $context);
                } catch (\Throwable $e) {
                    error_log('panorama: ' . $e->getMessage());
                }
            }
            if ($isAnnouncement && ($id = (int) $templateMgr->getTemplateVars('announcement')?->getKey())) {
                $this->countView($context, $id);
                $data['views'] = (object) $this->getViews($context, $id);
                $data['deadlines'] = (object) $this->getDeadlines($context);
            }
            $this->writePageData($templateMgr, $data);
        } catch (\Throwable $e) {
            // Without the data the page looks for the notices itself.
            error_log('panorama: ' . $e->getMessage());
        }
    }

    private function writePageData($templateMgr, array $data): void
    {
        $templateMgr->addHeader(
            'panoramaPageData',
            '<script type="application/json" id="psg-page-data">'
                . json_encode($data, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR)
                . '</script>'
        );
    }

    /**
     * The announcements of the home page or the issues of the journal, so these parts are there from the
     * first moment and do not appear after the rest of the page.
     */
    private function addListData($templateMgr, Context $context, bool $isHome): void
    {
        try {
            if (!$isHome) {
                $this->writePageData($templateMgr, ['issues' => $this->getIssues($context)]);
            } else {
                $data = [];
                if ($context->getData('enableAnnouncements')) {
                    $data['news'] = array_map($this->getNewsItem(...), array_slice($this->getAnnouncements($context), 0, 5));
                }
                try {
                    $data['popular'] = $this->getPopular($context);
                } catch (\Throwable $e) {
                    error_log('panorama: ' . $e->getMessage());
                }
                $this->writePageData($templateMgr, $data);
            }
        } catch (\Throwable $e) {
            // Without the data the page looks for these parts itself.
            error_log('panorama: ' . $e->getMessage());
        }
    }

    /** The numbers of views for the list of announcements */
    private function addViews($templateMgr, Context $context): void
    {
        try {
            $this->writePageData($templateMgr, [
                'views' => (object) $this->getViews($context),
                'deadlines' => (object) $this->getDeadlines($context),
            ]);
        } catch (\Throwable $e) {
            error_log('panorama: ' . $e->getMessage());
        }
    }

    /** Views by announcement, without the numbers that are too small to show */
    private function getViews(Context $context, ?int $id = null): array
    {
        return DB::table('plugin_settings')
            ->where('plugin_name', self::VIEWS)
            ->where('context_id', $context->getId())
            ->when($id, fn ($q) => $q->where('setting_name', (string) $id))
            ->pluck('setting_value', 'setting_name')
            ->map(fn ($n) => (int) $n)
            ->filter(fn ($n) => $n >= self::VIEWS_FROM)
            ->all();
    }

    /**
     * Count one view of an announcement: once a day for each visitor, and not for crawlers, pages a browser
     * loads in advance, or the people who run the journal. A failure never keeps the page from showing.
     */
    private function countView(Context $context, int $id): void
    {
        try {
            $request = Application::get()->getRequest();
            $purpose = ($_SERVER['HTTP_SEC_PURPOSE'] ?? '') . ($_SERVER['HTTP_PURPOSE'] ?? '') . ($_SERVER['HTTP_X_MOZ'] ?? '');
            if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET' || stripos($purpose, 'prefetch') !== false
                || $request->getUserAgent() === '' || $request->isBot()) {
                return;
            }
            $user = $request->getUser();
            if ($user && ($user->hasRole([Role::ROLE_ID_MANAGER], $context->getId())
                || $user->hasRole([Role::ROLE_ID_SITE_ADMIN], Application::SITE_CONTEXT_ID))) {
                return;
            }
            $session = $request->getSession();
            $seen = array_filter((array) $session->get(self::VIEWS, []), fn ($time) => $time > time() - 86400);
            if (isset($seen[$id])) {
                return;
            }
            $session->put(self::VIEWS, [$id => time()] + $seen);

            $row = ['plugin_name' => self::VIEWS, 'context_id' => $context->getId(), 'setting_name' => (string) $id];
            DB::table('plugin_settings')->insertOrIgnore($row + ['setting_value' => '0', 'setting_type' => 'int']);
            // Added up by the database, so that two visitors at the same moment both count.
            DB::table('plugin_settings')->where($row)->update(['setting_value' => DB::raw(
                DB::connection()->getDriverName() === 'pgsql' ? '(setting_value::bigint + 1)::text' : 'setting_value + 1'
            )]);
        } catch (\Throwable $e) {
            error_log('panorama: ' . $e->getMessage());
        }
    }

    /** Issue, date and section of the articles found; the result list of OJS does not show them */
    private function addSearchData($templateMgr): void
    {
        try {
            $found = [];
            // Read from the list itself: going through the iterator would leave none for the page.
            foreach ($templateMgr->getTemplateVars('results')?->theArray ?? [] as $result) {
                $article = $result['publishedSubmission'] ?? null;
                if (!$article) {
                    continue;
                }
                $issue = $result['issue'] ?? null;
                $found[$article->getBestId()] = [
                    'issue' => $issue ? $this->toPlain((string) $issue->getIssueSeries()) : '',
                    'href' => $issue ? $this->getPageUrl('issue', $issue->getBestIssueId()) : '',
                    'date' => substr((string) $article->getCurrentPublication()?->getData('datePublished'), 0, 10),
                    'section' => $this->toPlain((string) ($result['section'] ?? null)?->getLocalizedTitle()),
                ];
            }
            if ($found) {
                $this->writePageData($templateMgr, ['found' => $found]);
            }
        } catch (\Throwable $e) {
            error_log('panorama: ' . $e->getMessage());
        }
    }

    /** Published issues in the order of the archive page, with their number of published articles */
    private function getIssues(Context $context): array
    {
        $counts = DB::table('submissions AS s')
            ->join('publications AS p', 'p.publication_id', '=', 's.current_publication_id')
            ->where('s.context_id', $context->getId())
            ->where('p.status', 3) // published
            ->whereNotNull('p.issue_id')
            ->groupBy('p.issue_id')
            ->selectRaw('p.issue_id AS issue, COUNT(*) AS number')
            ->pluck('number', 'issue');
        $issues = Repo::issue()->getCollector()
            ->filterByContextIds([$context->getId()])
            ->filterByPublished(true)
            ->orderBy(\APP\issue\Collector::ORDERBY_SEQUENCE)
            ->getMany();
        $items = [];
        foreach ($issues as $issue) {
            $items[] = [
                'href' => $this->getPageUrl('issue', $issue->getBestIssueId()),
                'series' => $this->toPlain((string) $issue->getIssueSeries()),
                'title' => $this->toPlain((string) $issue->getLocalizedTitle()),
                'image' => (string) $issue->getLocalizedCoverImageUrl(),
                'size' => $this->getCoverSize($issue),
                'date' => substr((string) $issue->getDatePublished(), 0, 10),
                'n' => (int) ($counts[$issue->getId()] ?? 0),
            ];
        }
        return $items;
    }

    /** Width and height of the cover, so the page keeps the right place for it; null when there is none */
    private function getCoverSize($issue): ?array
    {
        $cover = (string) $issue->getLocalizedCoverImage();
        if ($cover === '') {
            return null;
        }
        $file = (new PublicFileManager())->getContextFilesPath($issue->getJournalId()) . '/' . $cover;
        $size = is_file($file) ? @getimagesize($file) : false;
        return $size && $size[0] && $size[1] ? [$size[0], $size[1]] : null;
    }

    /** The published versions of the article on this page, newest first, if there is more than one */
    private function getVersions($templateMgr): array
    {
        $article = $templateMgr->getTemplateVars('article');
        $shown = $templateMgr->getTemplateVars('publication');
        if (!$article || !$shown) {
            return [];
        }
        $published = $article->getPublishedPublications();
        $data = $shown->getData('status') == \PKP\submission\PKPSubmission::STATUS_PUBLISHED ? [] : ['preview' => true];
        if (count($published) < 2) {
            return $data;
        }
        $request = Application::get()->getRequest();
        $data['versions'] = [];
        foreach (array_reverse($published) as $publication) {
            $isLatest = $publication->getId() == $article->getData('currentPublicationId');
            $path = $isLatest ? [$article->getBestId()] : [$article->getBestId(), 'version', $publication->getId()];
            $data['versions'][] = [
                'number' => (int) $publication->getData('version'),
                'date' => substr((string) $publication->getData('datePublished'), 0, 10),
                'href' => $request->getDispatcher()->url($request, Application::ROUTE_PAGE, null, 'article', 'view', $path),
                'latest' => $isLatest,
                'shown' => $publication->getId() == $shown->getId(),
            ];
        }
        return $data;
    }

    private function isNotice(string $title): bool
    {
        return (bool) preg_match(self::NOTICE_HEADING, $title);
    }

    private function isAnnouncementNotice(string $title): bool
    {
        return $this->isNotice($title) || (bool) preg_match('/^\W*(?:retracted|corrected)\b/i', $title);
    }

    /** DOI references from a notice, without confusing its own DOI with the target. */
    private function noticeTarget(string $text, string $ownDoi = ''): array
    {
        preg_match_all('#10\.\d{4,9}/[^\s"\'<>;,)\]]+#i', html_entity_decode($text, ENT_QUOTES | ENT_HTML5, 'UTF-8'), $m);
        $dois = array_values(array_unique(array_filter(array_map(fn ($doi) => strtolower(rtrim($doi, '.')), $m[0]), fn ($doi) => $doi !== strtolower($ownDoi))));
        return ['targetDoi' => count($dois) === 1 ? $dois[0] : '', 'ambiguousDoi' => count($dois) > 1];
    }

    private function titleKey(string $title): string
    {
        return trim(mb_strtolower(preg_replace('/[^\p{L}\p{N}]+/u', ' ', $title)));
    }

    /** Announcements that have not expired, newest first */
    private function getAnnouncements(Context $context): array
    {
        $rows = DB::table('announcements')
            ->where('assoc_type', Application::getContextAssocType())
            ->where('assoc_id', $context->getId())
            ->where(fn ($q) => $q->whereNull('date_expire')->orWhere('date_expire', '>=', date('Y-m-d')))
            ->where('date_posted', '<=', date('Y-m-d H:i:s'))
            ->orderByDesc('date_posted')
            ->limit(200)
            ->pluck('date_posted', 'announcement_id');
        $texts = $this->getTexts('announcement_settings', 'announcement_id', $rows->keys()->all(), ['title', 'descriptionShort', 'description'], $context);
        $items = [];
        foreach ($rows as $id => $date) {
            $text = $texts[$id] ?? [];
            $target = $this->noticeTarget(($text['descriptionShort'] ?? '') . ' ' . ($text['description'] ?? ''));
            $items[] = [
                'href' => $this->getPageUrl('announcement', $id),
                'title' => $this->toPlain($text['title'] ?? ''),
                'date' => substr($date, 0, 10),
                'deadline' => $this->findDeadline($text),
                'id' => (int) $id,
            ] + $target;
        }
        return $items;
    }

    private function getNewsItem(array $item): array
    {
        return array_filter(['href' => $item['href'], 'title' => $item['title'], 'date' => $item['date'], 'deadline' => $item['deadline']]);
    }

    /** The last day of every call that names one, by announcement */
    private function getDeadlines(Context $context): array
    {
        return array_filter(array_column($this->getAnnouncements($context), 'deadline', 'id'));
    }

    /** The last day for submissions, as YYYY-MM-DD, when the announcement is a call and names it with its year */
    private function findDeadline(array $text): string
    {
        $title = $this->toPlain($text['title'] ?? '');
        if (!preg_match('/\bcalls?\b|\bcfp\b|deadline|submi|invit|徵稿|征稿|徵文|征文|投稿|截稿/iu', $title)) {
            return '';
        }
        $months = 'Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?';
        $date = "(?:(?<!\\d)\\d{1,2}(?:st|nd|rd|th)?\\s+(?:{$months})\\.?,?\\s+\\d{4}|(?:{$months})\\.?\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+\\d{4}|\\d{4}\\s*[-\\/.年]\\s*\\d{1,2}\\s*[-\\/.月]\\s*\\d{1,2})";
        $found = ['general' => [], 'abstract' => [], 'full' => [], 'extension' => []];
        // A date range at the end of a call's title describes the submission window.
        if (preg_match("/{$date}\s*[–—-]\s*({$date})\s*$/iu", $title, $m)) {
            $found['general'][] = $m[1];
        }
        // Only explicit submission labels, or a bare deadline at the start of a clause.
        // A generic deadline "for registration/payment/revision" is not a submission deadline.
        $label = '(?:(?:full\s+(?:paper|manuscript)s?|(?:paper|manuscript|abstract)s?|submissions?)\s+(?:submission\s+)?deadline|deadline\s+for\s+(?:submissions?|(?:full\s+)?(?:paper|manuscript|abstract)s?)|submissions?\s+(?:are\s+)?(?:close|due|window|period)|(?:full\s+)?(?:papers?|manuscripts?|abstracts?)\s+(?:must\s+be\s+submitted|are\s+due)|(?:投稿|徵稿|征稿|徵文|征文|(?:全文|摘要)\s*(?:提交|遞交|递交|投稿|送交)?)\s*截止(?:日期|時間|时间|日)?|截稿(?:日期|時間|时间|日)?|(?<![\p{L}])(?:the\s+)?deadline\s*(?:(?:is\s*)?[:：]|(?:has\s+been\s+)?extended\s+(?:to|until)|extension\s*[:：])|(?:^|[;；。])\s*截止(?:日期|時間|时间|日)?)';
        foreach (['title', 'descriptionShort', 'description'] as $name) {
            $plain = $this->toPlain(str_replace('<', ' <', $text[$name] ?? ''));
            preg_match_all("/({$label})([^.;。；]{0,40}?)({$date})(?:\s*\(?(?:extended |延長|延长)?(?:to|until|至|到|[–—-])\s*({$date}))?/iu", $plain, $matches, PREG_SET_ORDER | PREG_OFFSET_CAPTURE);
            foreach ($matches as $m) {
                $prefix = substr($plain, 0, $m[1][1]);
                $before = preg_replace('/^.*[.;。；]/us', '', $prefix);
                // Exclude an otherwise plausible label qualified by a later editorial stage.
                $unrelated = '/\b(?:revisions?|revised|reviews?|registration|payments?|fees?|notification|acceptance)\b|修訂|修订|審稿|审稿|註冊|注册|繳費|缴费|報名|报名/iu';
                $generic = (bool) preg_match('/^(?:the\s+)?deadline\s*(?:(?:is\s*)?[:：]|(?:has\s+been\s+)?extended\s+(?:to|until)|extension\s*[:：])$/iu', trim($m[1][0]));
                if (preg_match('/(?:revis(?:ion|ed)|review|registrat(?:ion|e)|payments?|fees?|notification|acceptance|修訂|修订|審稿|审稿|註冊|注册|繳費|缴费)\s*$/iu', $before)
                    || ($generic && preg_match($unrelated, $before)) || preg_match($unrelated, $m[2][0])) {
                    continue;
                }
                $kind = preg_match('/\babstract|摘要/iu', $m[1][0]) ? 'abstract'
                    : (preg_match('/\b(?:full\s+)?(?:paper|manuscript)|全文/iu', $m[1][0]) ? 'full' : 'general');
                // An explicitly extended submission deadline supersedes an earlier full-paper
                // deadline even when the later sentence has no 'full paper' qualifier.
                // An abstract-only extension must not supersede a full-paper deadline.
                $extension = '\b(?:extend(?:ed|ing)?|extension)\b|延[長长期至後后]|推[遲迟]';
                if ($kind === 'general' && preg_match('/(?:\babstract|摘要)\s*[:：]?\s*(?:extended\s*|延[長长期]\s*)?$/iu', $before)) {
                    $kind = 'abstract';
                }
                if ($kind === 'general' && !preg_match($unrelated, $before)
                    && (preg_match('/(?:' . $extension . ')\s*$/iu', $before)
                        || preg_match('/' . $extension . '/iu', $m[0][0]))) {
                    $kind = 'extension';
                }
                array_push($found[$kind], $m[3][0], $m[4][0] ?? '');
            }
        }
        $found = array_merge($found['full'] ?: ($found['general'] ?: $found['abstract']), $found['extension']);
        $days = array_map(function (string $day): string {
            if (preg_match('/^(\d{4})\D+(\d{1,2})\D+(\d{1,2})$/u', $day, $m)) {
                [, $year, $month, $day] = $m;
            } else {
                preg_match('/\d{4}$/', $day, $y);
                preg_match('/[a-z]{3}/i', preg_replace('/\d+(?:st|nd|rd|th)/i', '', $day), $name);
                preg_match('/\d{1,2}(?!\d)/', $day, $d);
                $month = 1 + (int) array_search(strtolower($name[0] ?? ''), ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']);
                [$year, $day] = [$y[0] ?? 0, $d[0] ?? 0];
            }
            return checkdate((int) $month, (int) $day, (int) $year) ? sprintf('%04d-%02d-%02d', $year, $month, $day) : '';
        }, array_filter($found));
        // An abstract is due before the paper, and an extended deadline comes after the first.
        return $days ? max($days) : '';
    }

    private function getArticles(Context $context): array
    {
        $rows = DB::table('submissions AS s')
            ->join('publications AS p', 'p.publication_id', '=', 's.current_publication_id')
            ->leftJoin('dois AS d', 'd.doi_id', '=', 'p.doi_id')
            ->where('s.context_id', $context->getId())
            ->where('p.status', 3) // published
            ->orderByDesc('s.submission_id')
            ->limit(2000)
            ->get(['s.submission_id', 'p.publication_id', 'p.url_path', 'p.date_published', 'd.doi']);
        $texts = $this->getTexts('publication_settings', 'publication_id', $rows->pluck('publication_id')->all(), ['prefix', 'title', 'subtitle'], $context);
        $items = [];
        foreach ($rows as $row) {
            $text = $texts[$row->publication_id] ?? [];
            $title = trim(($text['prefix'] ?? '') . ' ' . ($text['title'] ?? ''));
            $id = (string) ($row->url_path ?: $row->submission_id);
            $items[$row->submission_id] = [
                'id' => $id,
                'publication' => (int) $row->publication_id,
                'date' => substr((string) $row->date_published, 0, 10),
                'href' => $this->getPageUrl('article', $id),
                'title' => $this->toPlain($title . (empty($text['subtitle']) ? '' : ': ' . $text['subtitle'])),
                'doi' => strtolower((string) $row->doi),
            ];
        }
        return $items;
    }

    /** The articles read most, by the views and downloads that OJS counts without crawlers */
    private function getPopular(Context $context): array
    {
        $ids = Cache::remember("panoramaPopular.{$context->getId()}", self::POPULAR_KEEP, function () use ($context): array {
            $count = fn (?string $from) => DB::table('metrics_submission')
                ->where('context_id', $context->getId())
                ->whereIn('assoc_type', [Application::ASSOC_TYPE_SUBMISSION, Application::ASSOC_TYPE_SUBMISSION_FILE])
                ->when($from, fn ($q) => $q->where('date', '>=', $from))
                ->groupBy('submission_id')
                ->orderByRaw('SUM(metric) DESC, submission_id DESC')
                ->limit(3 * self::POPULAR)
                ->pluck('submission_id')
                ->all();
            return $count(date('Y-m-d', strtotime('-' . self::POPULAR_DAYS . ' days')));
        });
        $articles = $this->getArticles($context);
        $items = [];
        foreach ($ids as $id) {
            if (isset($articles[$id]) && !$this->isNotice($articles[$id]['title']) && !preg_match('/^\W*retracted\b/i', $articles[$id]['title']) && count($items) < self::POPULAR) {
                $items[$id] = $articles[$id];
            }
        }
        $authors = $this->getAuthors($context, array_column($items, 'publication', 'id'));
        return array_values(array_map(fn ($item) => [
            'href' => $item['href'],
            'title' => $item['title'],
            'authors' => array_column($authors[$item['publication']] ?? [], 'name'),
        ], $items));
    }

    /** What each author of this article has also published in the journal, newest first */
    private function getOtherWorks($templateMgr, Context $context): array
    {
        $publication = $templateMgr->getTemplateVars('publication') ?? $templateMgr->getTemplateVars('article')?->getCurrentPublication();
        if (!$publication) {
            return [];
        }
        $own = $this->getAuthors($context, [$publication->getId()])[$publication->getId()] ?? [];
        $articles = array_filter(
            $this->getArticles($context),
            fn ($item, $id) => $id !== (int) $publication->getData('submissionId') && !$this->isNotice($item['title']) && !preg_match('/^\W*retracted\b/i', $item['title']),
            ARRAY_FILTER_USE_BOTH
        );
        $others = $this->getAuthors($context, array_column($articles, 'publication'));
        $works = [];
        foreach ($own as $author) {
            $items = [];
            foreach ($articles as $item) {
                foreach ($others[$item['publication']] ?? [] as $other) {
                    if ($this->isSamePerson($author, $other)) {
                        $items[] = ['href' => $item['href'], 'title' => $item['title'], 'date' => $item['date']];
                        break;
                    }
                }
            }
            usort($items, fn ($a, $b) => strcmp($b['date'], $a['date']));
            $works[] = ['name' => $author['name'], 'orcid' => $author['orcid'], 'items' => array_slice($items, 0, 20)];
        }
        return $works;
    }

    /** ORCID is decisive; lacking either ORCID, require matching full name AND email. */
    private function isSamePerson(array $a, array $b): bool
    {
        if ($a['orcid'] !== '' && $b['orcid'] !== '') {
            return $a['orcid'] === $b['orcid'];
        }
        $name = $this->titleKey($a['name']);
        $email = strtolower(trim($a['email'] ?? ''));
        return $name !== '' && $email !== '' && $name === $this->titleKey($b['name'])
            && $email === strtolower(trim($b['email'] ?? ''));
    }

    /** The authors of these publications in their order, by publication */
    private function getAuthors(Context $context, array $publicationIds): array
    {
        $rows = DB::table('authors')->whereIn('publication_id', $publicationIds)->orderBy('seq')->orderBy('author_id')->get(['author_id', 'publication_id', 'email']);
        $texts = $this->getTexts('author_settings', 'author_id', $rows->pluck('author_id')->all(), ['givenName', 'familyName', 'preferredPublicName', 'orcid'], $context);
        $authors = [];
        foreach ($rows as $row) {
            $publicationId = $row->publication_id;
            $text = $texts[$row->author_id] ?? [];
            $name = $text['preferredPublicName'] ?? trim(($text['givenName'] ?? '') . ' ' . ($text['familyName'] ?? ''));
            if ($name !== '') {
                $authors[$publicationId][] = [
                    'name' => $this->toPlain($name),
                    // Server-side corroboration only; never include email in the page data.
                    'email' => (string) $row->email,
                    'orcid' => preg_match('/\d{4}-\d{4}-\d{4}-\d{3}[\dX]/i', $text['orcid'] ?? '', $m) ? strtoupper($m[0]) : '',
                ];
            }
        }
        return $authors;
    }

    /** The page language first, then the journal's main language, then any other */
    private function getTexts(string $table, string $key, array $ids, array $names, Context $context): array
    {
        $order = [\PKP\facades\Locale::getLocale(), $context->getPrimaryLocale()];
        $texts = $ranks = [];
        foreach (DB::table($table)->whereIn($key, $ids)->whereIn('setting_name', $names)->get([$key, 'locale', 'setting_name', 'setting_value']) as $row) {
            $rank = array_search($row->locale, $order);
            $rank = $rank === false ? 2 : $rank;
            $id = $row->{$key};
            if (trim((string) $row->setting_value) !== '' && $rank < ($ranks[$id][$row->setting_name] ?? 3)) {
                $ranks[$id][$row->setting_name] = $rank;
                $texts[$id][$row->setting_name] = $row->setting_value;
            }
        }
        return $texts;
    }

    private function getPageUrl(string $page, int|string $id): string
    {
        $request = Application::get()->getRequest();
        return $request->getDispatcher()->url($request, Application::ROUTE_PAGE, null, $page, 'view', [$id]);
    }

    private function toPlain(string $text): string
    {
        return trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags($text), ENT_QUOTES | ENT_HTML5, 'UTF-8')));
    }
}
