import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {lessonSchema,validateLessons} from '../src/lib/schema.mjs';
const taxonomy=JSON.parse(fs.readFileSync('src/data/taxonomy.json','utf8'));
const dir='src/content/lessons';
const entries=fs.readdirSync(dir).filter(f=>f.endsWith('.md')).map(f=>{
  const raw=fs.readFileSync(`${dir}/${f}`,'utf8');
  const [,front,body]=raw.split(/^---\n/m);
  const data=Object.fromEntries(front.trim().split('\n').map(line=>{const p=line.indexOf(': ');return [line.slice(0,p),JSON.parse(line.slice(p+2))];}));
  return {id:f.slice(0,-3),data:lessonSchema.parse(data),body};
});
const lessonIds=taxonomy.chapters.flatMap(c=>c.lessons.map(l=>l.id));
test('48 個單元導覽齊全，ID 與課綱一致，正式建置驗證通過',()=>{
  assert.equal(entries.length,48);
  assert.deepEqual(entries.map(e=>e.id).sort(),[...lessonIds].sort());
  assert.doesNotThrow(()=>validateLessons(entries,taxonomy,'production'));
  for(const e of entries){
    assert.match(e.data.unitCode,/^C\d-\d{1,2}$/,e.id);
    const [,chapter,order]=e.id.match(/^ch(\d{2})-(\d{2})$/);
    assert.equal(e.data.unitCode,`C${Number(chapter)}-${Number(order)}`,`${e.id} 單元代號要對應檔名`);
    assert.ok(e.body.trim().length>=60,`${e.id} 導覽正文太短`);
  }
});
test('單元導覽只放公開安全內容：沒有雲端講義連結、群組密碼、分號或破折號',()=>{
  for(const e of entries){
    const text=fs.readFileSync(`${dir}/${e.id}.md`,'utf8');
    for(const banned of ['drive.google.com','docs.google.com','line.me/ti/g2','加入密碼：1','；','——'])assert.ok(!text.includes(banned),`${e.id} 含 ${banned}`);
  }
});
test('缺單元或 ID 不在課綱時正式建置會失敗',()=>{
  assert.throws(()=>validateLessons(entries.slice(1),taxonomy,'production'),/缺少單元導覽/);
  assert.throws(()=>validateLessons([{...entries[0],id:'ch99-01'}],taxonomy,'demo'),/課綱裡沒有這個單元/);
  assert.doesNotThrow(()=>validateLessons(entries.slice(1),taxonomy,'demo'));
});
