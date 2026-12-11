import test from 'node:test';
import assert from 'node:assert/strict';
import {lookup} from '../rules/rules.mjs';

for (const [question, expected] of [
  ['【校規】可以申請雙主修嗎？', '第57條 · 第6頁'],
  ['選課時兩門課衝堂怎麼辦？', '第18條 · 第2頁'],
  ['宿舍可以養貓嗎？', '第2頁 · 伍、八'],
  ['宿舍養貓罰多少錢？', null],
  ['學則第999條', null],
]) {
  test(question, () => assert.equal(lookup(question).ref, expected));
}
