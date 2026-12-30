import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const folder = new URL('../journals/', import.meta.url);
const read = name => fs.readFileSync(new URL(name, folder), 'utf8');
const fixtures = fs.readdirSync(folder).filter(name => name.endsWith('.json') && name !== 'viewer.json');
const assemble = name => {
    const config = JSON.parse(read(name));
    const lines = read(config.base).match(/[^\n]*\n|[^\n]+$/g);
    return config.parts.map(part => Array.isArray(part) ? lines.slice(part[0], part[0] + part[1]).join('') : part).join('');
};
const snippet = (text, start, end) => {
    const a = text.indexOf(start), b = text.indexOf(end, a);
    assert.ok(a >= 0 && b > a, start);
    return text.slice(a, b);
};
class Element {
    constructor() { this.children = []; this.classList = {add(){}, remove(){}}; this.textContent = ''; }
    appendChild(child) { this.children.push(child); return child; }
    insertBefore(child) { this.children.unshift(child); return child; }
    querySelector() { return null; }
}
const title = 'The Effects of Formalism on Job Satisfaction';
const doi = '10.63802/actual';
for (const fixture of fixtures) {
    const html = assemble(fixture);
    const script = snippet(html, '  var NOTICES=', '  /* The recommendations come from');
    const box = new Element(), badges = new Element();
    const state = {
        main: box,
        location: {pathname: '/afs/article/view/1'},
        window: {fetch(){}},
        document: {
            createTextNode: text => ({textContent: text}),
            querySelector: () => badges,
        },
        el: () => new Element(),
        row: (parent, _tag, _cls, text) => parent.appendChild({textContent: text}),
        link: (href, text) => ({href, textContent: text}),
        pageData: () => state.data,
        title, doi,
    };
    vm.createContext(state);
    vm.runInContext(script, state);
    async function check(notice, unique, expected) {
        box.children = []; badges.children = [];
        state.data = {articleTitleUnique: unique, notices: [notice]};
        vm.runInContext('linkNotices(main,title,false,doi,"")', state);
        await new Promise(resolve => setImmediate(resolve));
        assert.equal(box.children.length, expected, fixture + ': ' + notice.title);
    }
    const notice = {id:'2', article:true, href:'/afs/article/view/2'};
    await check({...notice,title:'Retraction: '+title+' in China',targetDoi:'10.63802/different'},true,0);
    await check({...notice,title:'Retraction: '+title,targetDoi:'10.63802/different'},true,0);
    await check({...notice,title:'Retraction: '+title+' in China',targetDoi:doi},true,0);
    await check({...notice,title:'Retraction: '+title,targetDoi:doi},false,1);
    await check({...notice,title:'Retraction note: '+title,targetDoi:doi},false,1);
    await check({...notice,title:'Retraction note to: '+title,targetDoi:doi},false,1);
    await check({...notice,title:'Retraction: '+title,targetDoi:'',ambiguousDoi:true},true,0);
    await check({...notice,title:'Retraction: '+title,targetDoi:''},true,1);
    await check({...notice,title:'Retraction: '+title,targetDoi:''},false,0);
    await check({title:'RETRACTED ARTICLE',href:'/afs/announcement/view/3',targetDoi:doi},false,1);
    state.data = {articlesComplete:true,articles:[{id:'1',title,doi,href:'/afs/article/view/1'},{id:'2',title,doi:'10.63802/other',href:'/afs/article/view/2'}]};
    assert.equal(await vm.runInContext('findArticle(title,"")',state),null,fixture+' duplicate title');
    assert.equal(await vm.runInContext('findArticle(title,"10.63802/does-not-match")',state),null,fixture+' different DOI');
    assert.equal((await vm.runInContext('findArticle(title,doi)',state)).id,'1',fixture+' exact DOI');
    assert.equal(await vm.runInContext('findArticle(title+" in China",doi)',state),null,fixture+' conflicting target title');
    // A routine v2 is not automatically a correction; an explicitly corrected title is.
    const correction = snippet(html,'    var noticeOf=retracted?', '    if(retracted)row(tag');
    const vars = {retracted:false,title:'An ordinary research article',shown:{number:2},first:{number:1},clean:()=>'',info:{},noticeKind:()=>''};
    vars.latest=vars.shown;
    assert.equal(vm.runInNewContext(correction+'\ncorrected',vars),false,fixture+' neutral new version');
    vars.title='[Corrected] Research article';
    assert.equal(vm.runInNewContext(correction+'\ncorrected',vars),true,fixture+' explicit correction');
    // UI names do not silently select another author with the same name or position.
    const works = snippet(html,'  function worksOf(list){','  function works(a){');
    const authors = [{name:'Wei Wang',orcid:'https://orcid.org/0000-0001-1111-1111'},{name:'Wei Wang'}];
    const matchContext = {authors,pageData:()=>({works:[{name:'Wei Wang',orcid:'0000-0002-2222-2222',items:['wrong']},{name:'Wei Wang',orcid:'0000-0001-1111-1111',items:['right']}]})};
    vm.runInNewContext(works+'\nworksOf(authors)',matchContext);
    assert.deepEqual(authors[0].works,['right']);
    assert.equal(authors[1].works.length,0);
}
const viewer = read('viewer.html');
const viewerLines = snippet(viewer,'    var dataUrl=','    function copyOf');
for (const [href,known,expected] of [
    ['https://journal.example/afs/article/view/17/version/8/1',{},'https://journal.example/afs/article/view/17/version/8'],
    ['https://journal.example/afs/article/view/17/version/8/1',{articleUrl:'https://journal.example/afs/article/view/17/version/8'},'https://journal.example/afs/article/view/17/version/8'],
    ['https://journal.example/afs/article/view/17/1',{},'https://journal.example/afs/article/view/17'],
]) {
    let requested;
    vm.runInNewContext(viewerLines,{known,title:{href:'https://journal.example/afs/article/view/17'},location:new URL(href),URL,isIssue:false,fetch(url){requested=url;return Promise.resolve({ok:false});}});
    assert.equal(requested,expected);
}
assert.equal(fixtures.length,24);
console.log('JS regressions passed in all 24 journals and version-specific viewer paths.');
