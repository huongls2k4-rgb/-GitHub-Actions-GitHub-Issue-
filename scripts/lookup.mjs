import {lookup} from '../rules/rules.mjs';
const title = process.argv[2]?.trim();
if (!title || title === '【校規】') {
  console.error('請在標題輸入完整問題。');
  process.exitCode = 1;
} else {
  const result = lookup(title);
  console.log(result.topic + '\n' + result.answer);
}
