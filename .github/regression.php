<?php
/** Offline tests of the production class with minimal OJS stand-ins. */
namespace PKP\plugins {
    class ThemePlugin {}
}
namespace APP\core {
    class Application {
        const ROUTE_PAGE = 1;
        static function get() { return new self(); }
        function getRequest() { return $this; }
        function getDispatcher() { return $this; }
        function url($request, $route, $context, $page, $op, $path) {
            return 'https://journal.example/afs/' . $page . '/' . $op . '/' . implode('/', $path);
        }
    }
}
namespace {
    require dirname(__DIR__) . '/PanoramaPlugin.php';
    $theme = new \APP\plugins\themes\panorama\PanoramaPlugin();
    $tests = 0;
    function same($expected, $actual, string $message): void {
        global $tests;
        ++$tests;
        if ($expected !== $actual) {
            throw new \RuntimeException($message . ': expected ' . json_encode($expected, JSON_UNESCAPED_UNICODE)
                . ', got ' . json_encode($actual, JSON_UNESCAPED_UNICODE));
        }
    }
    function call($name, ...$args) {
        global $theme;
        return (new \ReflectionMethod($theme, $name))->invoke($theme, ...$args);
    }
    $deadlines = [
        ['Call for Papers', 'Submission deadline: 31 June 2027', ''],
        ['Call for Papers', 'Submission deadline: 15 March 2027. Deadline for registration: 1 May 2027.', '2027-03-15'],
        ['Call for Papers', 'Submission deadline: January 15, 2027; deadline for author payments: March 1, 2027.', '2027-01-15'],
        ['Call for Papers', 'Full papers must be submitted by 15 March 2027.', '2027-03-15'],
        ['Call for Papers', 'Registration deadline: 1 May 2027.', ''],
        ['Call for Papers', 'Registration period deadline: 1 May 2027.', ''],
        ['Call for Papers', 'Author payment period deadline: 1 May 2027.', ''],
        ['征稿启事', '投稿截止：2027年3月15日', '2027-03-15'],
        ['徵稿啟事', '全文截止日期：2027年3月15日', '2027-03-15'],
        ['Call for Papers', 'Abstract deadline: 15 March 2027; 全文提交截止日期：2027年6月30日', '2027-06-30'],
        ['徵稿啟事', '摘要提交截止日期：2027年3月15日；全文遞交截止日期：2027年6月30日', '2027-06-30'],
        ['征稿启事', '摘要递交截止日期：2027年3月15日；全文投稿截止日期：2027年6月30日', '2027-06-30'],
        ['Call for Papers', 'Abstract submission deadline: 31 January 2027. Full paper deadline: 30 June 2027.', '2027-06-30'],
        ['Call for Papers', 'Submission deadline: 15 March 2027 (extended to 15 April 2027).', '2027-04-15'],
        ['Call for Papers', 'Full paper deadline: 15 March 2027. Extended submission deadline: 15 April 2027.', '2027-04-15'],
        ['Call for Papers', 'Full paper deadline: 15 March 2027. Submission deadline extended to 15 April 2027.', '2027-04-15'],
        ['徵稿啟事', '全文截止日期：2027年3月15日。投稿截止日期延長至2027年4月15日。', '2027-04-15'],
        ['Call for Papers', 'Full paper deadline: 15 March 2027. Extended abstract submission deadline: 15 April 2027.', '2027-03-15'],
        ['Call for Papers', 'Full paper deadline: 15 March 2027. Abstract: extended submission deadline: 15 April 2027.', '2027-03-15'],
        ['Call for Papers', 'Full paper deadline: 15 March 2027. Extended registration deadline: 15 April 2027.', '2027-03-15'],
        ['Call for Papers', 'Full paper deadline: 15 March 2027. Deadline has been extended to 15 April 2027.', '2027-04-15'],
        ['Call for Papers', 'Full paper deadline: 15 March 2027. Deadline extension: 15 April 2027.', '2027-04-15'],
        ['Call for Papers', 'Full paper deadline: 15 March 2027. Registration period deadline extended to 15 April 2027.', '2027-03-15'],
        ['Call for Papers', 'Full paper deadline: 15 March 2027. Submission window: 1 April 2027 – 30 April 2027.', '2027-03-15'],
        ['Call for Papers', 'Full paper deadline: 15 March 2027. Extended submission deadline: 31 April 2027.', '2027-03-15'],
        ['Call for Papers', 'Submission window: 1 January 2027 – 30 June 2027.', '2027-06-30'],
        ['Call for Mini Reviews | 20 November 2026–20 November 2027', '', '2027-11-20'],
        ['Call for Papers', 'The deadline for submissions is 31 December 2027.', '2027-12-31'],
        ['Call for Papers', 'Submission deadline: 15 March 2027. Revised submission deadline: 1 May 2027.', '2027-03-15'],
        ['Call for Papers', 'Submissions are due by 15 March 2027.', '2027-03-15'],
        ['Regular research news', 'Submission deadline: 1 May 2027.', ''],
    ];
    foreach ($deadlines as [$title, $desc, $expected]) {
        same($expected, call('findDeadline', ['title' => $title, 'description' => $desc]), $title . ' ' . $desc);
    }
    foreach (['Antidepressant withdrawal among adolescents', 'Currency corrections and market returns', 'Correctness of the algorithm', 'Correction of optical aberrations'] as $title) {
        same(false, call('isNotice', $title), $title);
    }
    foreach (['Correction to: A Study', 'Retraction: A Study', 'Retraction notice: A Study', 'Retraction note: A Study', 'Retraction note to: A Study', '撤稿公告：某研究'] as $title) {
        same(true, call('isNotice', $title), $title);
    }
    $a = ['name' => 'Wei Wang', 'orcid' => '0000-0001-1111-1111', 'email' => 'one@example.org'];
    same(false, call('isSamePerson', $a, ['name' => 'Wei Wang', 'orcid' => '', 'email' => 'two@example.org']), 'homonyms');
    same(false, call('isSamePerson', $a, ['name' => 'Wei Wang', 'orcid' => '', 'email' => '']), 'unverified match');
    same(false, call('isSamePerson', $a, ['name' => 'Wei Wang', 'orcid' => '0000-0002-2222-2222', 'email' => 'one@example.org']), 'conflicting ORCID');
    same(true, call('isSamePerson', $a, ['name' => 'Wang Wei', 'orcid' => $a['orcid'], 'email' => 'two@example.org']), 'matching ORCID');
    same(true, call('isSamePerson', $a, ['name' => 'Wei Wang', 'orcid' => '', 'email' => 'ONE@example.org']), 'corroborated name and email');
    same(false, call('isSamePerson', ['name'=>'Ann A','orcid'=>'','email'=>'shared@example.org'], ['name'=>'Anna','orcid'=>'','email'=>'shared@example.org']), 'word boundaries');
    same(['targetDoi'=>'10.63802/target','ambiguousDoi'=>false], call('noticeTarget', '10.63802/own and https://doi.org/10.63802/target', '10.63802/own'), 'notice own DOI');
    same(['targetDoi'=>'','ambiguousDoi'=>true], call('noticeTarget', '10.63802/one; 10.63802/two'), 'multiple targets');
    $custom = '<meta name="verification" content="keep"><script id="analytics">keep()</script><style id="independent">.box{color:red}</style>';
    $legacy = "<script id='psg-redesign'>oldTheme()</script><script id=\"psg-details-script\">old()</script>";
    $design = '<script id="psg-details-script">new()</script><style id="psg-boot-style">known</style>';
    same($custom, call('withoutLegacyDesign', $legacy . $custom . '<style id="psg-boot-style">older</style>', $design), 'keep independent header');
    same($custom, call('withoutLegacyDesign', $custom . $design, $design), 'remove duplicate exact design');
    $publication = new class {
        function getId() { return 8; }
        function getData($key) { return $key === 'pages' ? '27–37' : []; }
    };
    $article = new class {
        function getBestId() { return 17; }
        function getData($key) { return 9; }
    };
    $template = new class($article, $publication) {
        public $header = '';
        function __construct(private $article, private $publication) {}
        function getTemplateVars($key) { return ['submission'=>$this->article, 'galleyPublication'=>$this->publication][$key] ?? null; }
        function addHeader($key, $html) { $this->header = $html; }
    };
    call('addViewerData', $template);
    preg_match('#<script[^>]+>(.*)</script>#s', $template->header, $m);
    same('https://journal.example/afs/article/view/17/version/8', json_decode($m[1] ?? '', true)['articleUrl'] ?? null, 'old viewer server path');
    same('27–37', json_decode($m[1] ?? '', true)['pages'] ?? null, 'viewer page numbers');
    echo "PHP regression checks: {$tests} passed\n";
}
