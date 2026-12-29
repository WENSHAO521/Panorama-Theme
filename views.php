<?php // The theme's own counting code on a real database; only the OJS request and user are stand-ins.
namespace PKP\plugins { class ThemePlugin{} class Hook{const CONTINUE=false;const SEQUENCE_LAST=1;} class PluginRegistry{} }
namespace PKP\context { class Context{function getId(){return 7;}} }
namespace PKP\security { class Role{const ROLE_ID_MANAGER=16;const ROLE_ID_SITE_ADMIN=1;} }
namespace APP\core { class Application{const SITE_CONTEXT_ID=null;static $r;static function get(){return new self;}function getRequest(){return self::$r;}} }
namespace {
require 'vendor/autoload.php'; require 'theme/PanoramaPlugin.php';
use Illuminate\Database\Capsule\Manager; use Illuminate\Support\Facades\Facade; use Illuminate\Support\Facades\DB;
class S{public $d=[];function get($k,$x=null){return $this->d[$k]??$x;}function put($k,$v){$this->d[$k]=$v;}}
class U{function __construct(public $r){}function hasRole($r,$c){return (bool)array_intersect($r,$this->r[(int)$c]??[]);}}
class R{public $ua='Mozilla/5.0',$bot=false,$u=null,$s;function __construct(){$this->s=new S;}function getUserAgent(){return $this->ua;}function isBot(){return $this->bot;}function getUser(){return $this->u;}function getSession(){return $this->s;}}
$bad=0;function ok($n,$a,$b){global $bad;$x=$a===$b;if(!$x)$bad++;echo ($x?'ok   ':'FAIL ').$n.' '.json_encode($a).($x?'':' expected '.json_encode($b))."\n";}
foreach([['mysql',3306,'root'],['pgsql',5432,'postgres']] as [$d,$port,$user]){
  echo "== $d\n";$m=new Manager;$m->addConnection(['driver'=>$d,'host'=>'127.0.0.1','port'=>$port,'database'=>'ojs','username'=>$user,'password'=>'x','charset'=>'utf8']);$m->setAsGlobal();
  $app=$m->getContainer();$app->instance('db',$m->getDatabaseManager());Facade::clearResolvedInstances();Facade::setFacadeApplication($app);
  $m->schema()->dropIfExists('plugin_settings');$m->schema()->create('plugin_settings',function($t){$t->bigIncrements('plugin_setting_id');$t->string('plugin_name',80);$t->bigInteger('context_id')->nullable();$t->string('setting_name',80);$t->mediumText('setting_value')->nullable();$t->string('setting_type',6);$t->unique(['plugin_name','context_id','setting_name'],'plugin_settings_unique');});
  $p=(new ReflectionClass('APP\plugins\themes\panorama\PanoramaPlugin'))->newInstanceWithoutConstructor();$c=new PKP\context\Context;
  $count=function($r,$id=12)use($p,$c){APP\core\Application::$r=$r;(new ReflectionMethod($p,'countView'))->invoke($p,$c,$id);};
  $views=fn($id=null)=>(new ReflectionMethod($p,'getViews'))->invoke($p,$c,$id);
  $raw=fn($id=12)=>DB::table('plugin_settings')->where('setting_name',(string)$id)->value('setting_value');
  $_SERVER['REQUEST_METHOD']='GET';
  $r=new R;$count($r);ok('first visit',$raw(),'1');$count($r);ok('same visitor again',$raw(),'1');
  $r->s->d['panoramaannouncementviews'][12]-=90000;$count($r);ok('next day',$raw(),'2');$count($r,13);ok('another announcement',$raw(13),'1');
  $b=new R;$b->bot=true;$count($b);$b=new R;$b->ua='';$count($b);ok('crawler, no browser name',$raw(),'2');
  $u=new R;$u->u=new U([7=>[16]]);$count($u);$u=new R;$u->u=new U([0=>[1]]);$count($u);ok('manager, administrator',$raw(),'2');
  $u=new R;$u->u=new U([7=>[65536]]);$count($u);ok('author signed in',$raw(),'3');
  $_SERVER['HTTP_SEC_PURPOSE']='prefetch;prerender';$count(new R);unset($_SERVER['HTTP_SEC_PURPOSE']);ok('loaded in advance',$raw(),'3');
  $_SERVER['REQUEST_METHOD']='HEAD';$count(new R);$_SERVER['REQUEST_METHOD']='GET';ok('HEAD',$raw(),'3');
  for($i=0;$i<46;$i++)$count(new R);ok('49 is not shown',[$raw(),$views()],['49',[]]);$count(new R);ok('50 is shown',[$views(),$views(12),$views(13)],[[12=>50],[12=>50],[]]);
  ok('page data',json_encode(['views'=>(object)$views()]),'{"views":{"12":50}}');ok('page data, none',json_encode(['views'=>(object)$views(13)]),'{"views":{}}');
}
exit($bad?1:0);}
