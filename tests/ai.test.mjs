import test from 'node:test';
import assert from 'node:assert/strict';
import {explain} from '../ai/ai-guide.mjs';
import {lookup,publicReply} from '../rules/rules.mjs';

const q='宿舍可以養貓嗎？';
test('同步與站內使用已核對的解說',()=>{
  assert.match(publicReply(q).answer,/AI 白話解說（已核對）/u);
  assert.equal(publicReply('宿舍養貓罰多少錢？').ref,null);
});
test('僅輸出完整原句，保留條件與例外',async()=>{
  const result=lookup(q);
  const model=async()=>[{generated_text:[{role:'assistant',content:'A'}]}];
  model.tokenizer={encode:label=>[label.charCodeAt(0)]};
  assert.equal(await explain(model,q,result),'條文重點：'+result.answer.split('\n依據：')[0]);
  const invalid=async()=>[{generated_text:'自己編寫的規定'}];
  invalid.tokenizer=model.tokenizer;
  assert.match(await explain(invalid,q,result),/無法確認/u);
  assert.equal(await explain(null,'?',{ref:null}),null);
});
