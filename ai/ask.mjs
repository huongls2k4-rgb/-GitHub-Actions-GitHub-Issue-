import {lookup} from '../rules/rules.mjs';
import {modelId, revision, explain} from './ai-guide.mjs';
const question = process.argv.slice(2).join(' ').trim();
if (!question) throw Error('請輸入校規問題。');
const result = lookup(question);
console.log(result.answer);
if (result.ref) {
  const {pipeline} = await import('@huggingface/transformers');
  const generator = await pipeline('text-generation',modelId,{revision,dtype:'q4',device:'cpu',session_options:{intraOpNumThreads:2}});
  try { console.log('\nAI 草稿（請核對條文）\n'+await explain(generator,question,result)); }
  finally { await generator.dispose(); }
}
