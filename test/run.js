/* Tiny zero-dependency test runner for JiaYou's pure logic.
   Run with: npm test  */
let pass = 0, fail = 0;
function eq(actual, expected, label) {
  if (actual === expected) { pass++; }
  else { fail++; console.error(`  ✗ ${label}\n      expected: ${expected}\n      actual:   ${actual}`); }
}
function section(name){ console.log('\n' + name); }

// ---- load the number engine (browser file that assigns to window.*) ----
global.window = {};
require('../public/js/essentials.js');
const numToCN = global.window.numToCN;

section('numToCN — basic');
[[0,'零'],[5,'五'],[10,'十'],[11,'十一'],[15,'十五'],[20,'二十'],[21,'二十一'],[47,'四十七'],[99,'九十九']]
  .forEach(([n,e]) => eq(numToCN(n), e, `numToCN(${n})`));

section('numToCN — hundreds / thousands / 万 (zero & 十 placement)');
[[100,'一百'],[101,'一百零一'],[110,'一百一十'],[115,'一百一十五'],[200,'二百'],[999,'九百九十九'],
 [1000,'一千'],[1001,'一千零一'],[1010,'一千零一十'],[1100,'一千一百'],
 [10000,'一万'],[10001,'一万零一'],[12345,'一万二千三百四十五'],[99999,'九万九千九百九十九']]
  .forEach(([n,e]) => eq(numToCN(n), e, `numToCN(${n})`));

// ---- time / money formatting (mirrors the logic in Ess) ----
const d = numToCN;
const timeCN = (h,m) => { let s=d(h)+'点'; if(m===0)return s; if(m===30)return s+'半'; return s+(m<10?'零'+d(m):d(m))+'分'; };
const moneyCN = (y,mao) => { let s=d(y)+'块'; if(mao)s+=d(mao)+'毛'; return s; };

section('time trainer formatting');
[[3,0,'三点'],[3,30,'三点半'],[3,5,'三点零五分'],[10,45,'十点四十五分'],[12,15,'十二点十五分']]
  .forEach(([h,m,e]) => eq(timeCN(h,m), e, `timeCN(${h}:${m})`));

section('money trainer formatting');
[[45,0,'四十五块'],[8,5,'八块五毛'],[100,0,'一百块'],[1,0,'一块']]
  .forEach(([y,mao,e]) => eq(moneyCN(y,mao), e, `moneyCN(${y}.${mao})`));

// ---- content sanity: every culture/essentials topic well-formed ----
require('../public/js/culture.js');
section('content integrity');
const topics = global.window.CULTURE_TOPICS || [];
eq(topics.length > 0, true, 'culture topics exist');
eq(topics.every(t => t.id && t.zh && t.en && Array.isArray(t.phrases)), true, 'every culture topic has id/zh/en/phrases');
const ess = global.window.ESSENTIALS || [];
eq(ess.length > 0, true, 'essentials topics exist');
eq(ess.every(t => t.id && t.zh && Array.isArray(t.rows)), true, 'every essentials topic has id/zh/rows');

console.log(`\n${fail === 0 ? 'ALL PASS' : 'FAILURES'} — ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);
