export const modelId = 'onnx-community/Qwen2.5-0.5B-Instruct';
export const revision = '22942cb7d7ba4cc81bb4673549ca4d4614469b5e';

// Show complete source sentences so exceptions within a sentence stay attached.
export async function explain(generator, question, result) {
  if (!result.ref) return null;
  const source = result.answer.split('\n依據：')[0];
  const sentences = source.match(/[^。！？]+[。！？]?/gu) || [source];
  const letters=sentences.map((_,i)=>String.fromCharCode(65+i));
  const labels=[...letters,'?'];
  const messages=[
    {role:'system',content:'Read the school rule excerpts. Select the letter of the most relevant excerpt for the question. Answer ? if none apply. Return one letter only.'},
    {role:'user',content:question+'\n'+sentences.map((s,i)=>letters[i]+'. '+s).join('\n')}
  ];
  // Constrain the model to choosing an excerpt or abstaining.
  const tokenIds=labels.map(label=>generator.tokenizer.encode(label,{add_special_tokens:false})[0]);
  const onlyLabels=(_ids,logits)=>{
    const scores=tokenIds.map(id=>logits.data[id]);
    logits.data.fill(-Infinity);
    tokenIds.forEach((id,i)=>{logits.data[id]=scores[i];});
    return logits;
  };
  const output=await generator(messages,{max_new_tokens:1, do_sample:false, return_full_text:false,logits_processor:[onlyLabels]});
  const generated=output?.[0]?.generated_text;
  const raw=Array.isArray(generated)?generated.at(-1)?.content:generated;
  const sentence=sentences[letters.indexOf(String(raw||'').trim())];
  return sentence ? '條文重點：'+sentence.trim() : '模型無法確認適用的句子，請核對完整條文或洽承辦單位。';
}
