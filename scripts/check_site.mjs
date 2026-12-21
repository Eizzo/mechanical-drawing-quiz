import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const directory=path.resolve(process.argv[2]||'dist');
const file=p=>fs.readFileSync(path.join(directory,p));
const sandbox={document:{getElementById:()=>({addEventListener(){}})}};
vm.createContext(sandbox);
for(const n of ['bank.js','course-assets.js','course-topics.js']) new vm.Script(file(n).toString('utf8'),{filename:n}).runInContext(sandbox);
const data=vm.runInContext('({bank, courseAssets, topics: bank.map(q=>courseTopics.get(q))})',sandbox);
assert.equal(data.bank.length,599);
assert.equal(new Set(data.bank.map(q=>q.i)).size,599);
const base='https://eizzo.github.io/mechanical-drawing-quiz/';
const hrefs=new Set(), checkedDecks=new Set();
for(const [index,q] of data.bank.entries()){
  assert.equal(q.i,index,'Question numbering changed');
  assert.ok(file('q/'+q.i+'.webp').length>0);
  assert.ok(file('q/'+q.i+'a.webp').length>0);
  assert.ok(data.topics[index].length>0,'Question '+(index+1)+' has no tags');
  for(const t of data.topics[index]){
    const a=data.courseAssets[t.deckId];
    assert.ok(a&&Number.isInteger(t.page)&&t.page>=1&&t.page<=a.pages, 'Invalid page: '+(index+1));
    const pdf=new URL(a.pdf+'#page='+t.page,base).href;
    assert.ok(pdf.startsWith(base)&&/^slides\/ME2[1-5]\.pdf$/.test(a.pdf));
    if (!checkedDecks.has(t.deckId)) {
    assert.ok(file(a.pdf).subarray(0,5).equals(Buffer.from('%PDF-')));
    if(a.pptx){
      assert.ok(/^slides\/ME2[1-5]\.pptx$/.test(a.pptx));
      assert.equal(file(a.pptx).readUInt32LE(0),0x04034b50);
    }
      checkedDecks.add(t.deckId);
    }
    hrefs.add(pdf);
  }
}
const html=file('index.html').toString('utf8');
const assets=html.indexOf('src="course-assets.js"'),topics=html.indexOf('src="course-topics.js"');
assert.ok(assets>=0&&assets<topics&&html.includes('renderCourseTags(q, !!ex)'));
assert.ok(!html.includes('file:///Users/')&&!file('course-topics.js').toString().includes('授课PPT-20261221'));
console.log('Validated all '+data.bank.length+' questions and '+hrefs.size+' unique slide anchors under the project subpath.');
