/* ============================================================
   JiaYou — Essentials (实用) : the practical day-one toolkit
   The survival stuff textbooks bury — numbers, time, money,
   measure words, directions, emergencies — with audio + an
   interactive number trainer.
   ============================================================ */

// Thin-line SVG icons for the toolkit (no emojis).
window.EICONS = {
  number:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 7 20M17 4l-2 16M5 9h15M4 15h15"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  coin:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h3.2a1.8 1.8 0 0 1 0 3.6H9.5M9.5 13.1h5"/></svg>',
  grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
  compass:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
  life:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.6 5.6L20.5 9.4l-4.3 4 1 6L12 16.8 6.8 19.4l1-6-4.3-4 5.9-.8z"/></svg>',
  grammar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M4 12h10M4 17h7"/><path d="M15.5 15.5l2 2 3.5-3.5"/></svg>'
};

// Numerals -> Chinese (handles 0 .. 99,999). The single most useful utility
// here: lets us drill ANY number, not a fixed list.
window.numToCN = function(n){
  n = Math.floor(Math.abs(+n||0));
  const d=['零','一','二','三','四','五','六','七','八','九'];
  const units=['','十','百','千'];
  if(n===0) return '零';
  // Build a 0..9999 group with correct 零/十 placement (no leading-unit).
  function group(num){ let s=''; const digs=String(num).split('').map(Number); const len=digs.length; let zero=false;
    for(let i=0;i<len;i++){ const dig=digs[i], pos=len-1-i;
      if(dig===0){ zero=true; }
      else{ if(zero){ s+='零'; zero=false; } s += d[dig] + units[pos]; } }
    return s; }
  if(n<10000){ return group(n).replace(/^一十/,'十'); }   // standalone 10-19 -> 十X not 一十X
  const wan=Math.floor(n/10000), rest=n%10000;
  let s=group(wan).replace(/^一十/,'十')+'万';
  if(rest>0){ if(rest<1000) s+='零'; s+=group(rest); }
  return s;
};

window.ESSENTIALS = [
  { id:'numbers', icon:'number', zh:'数字', py:'Shùzì', en:'Numbers & Counting',
    blurb:'Count to a million. The whole system, then drill any number out loud.',
    trainer:'numbers',
    intro:[
      'Chinese numbers are wonderfully logical once you see the pattern. Learn 0–10 and you can build almost everything else.',
      'Tens are just “(digit) ten”: 二十 (èrshí) = “two-ten” = 20. Then add the ones: 二十一 = 21. Hundreds, thousands and 万 (10,000) work the same way.'
    ],
    rows:[
      {z:'零',p:'líng',e:'0'},{z:'一',p:'yī',e:'1'},{z:'二',p:'èr',e:'2'},{z:'三',p:'sān',e:'3'},
      {z:'四',p:'sì',e:'4'},{z:'五',p:'wǔ',e:'5'},{z:'六',p:'liù',e:'6'},{z:'七',p:'qī',e:'7'},
      {z:'八',p:'bā',e:'8'},{z:'九',p:'jiǔ',e:'9'},{z:'十',p:'shí',e:'10'},
      {z:'二十',p:'èrshí',e:'20 (“two-ten”)'},{z:'一百',p:'yìbǎi',e:'100'},
      {z:'一千',p:'yìqiān',e:'1,000'},{z:'一万',p:'yíwàn',e:'10,000'} ],
    tip:'Tip: 一 (yī) changes tone in speech — yìbǎi, yìqiān — but stays 一 in writing.' },

  { id:'time', icon:'clock', zh:'时间', py:'Shíjiān', en:'Time & Dates', trainer:'time',
    blurb:'Tell the time, name the days, say today / tomorrow / yesterday.',
    intro:[
      'Time uses 点 (diǎn, “o’clock”) and 分 (fēn, “minutes”). 三点 = 3:00, 三点十五分 = 3:15. “Half past” is 半 (bàn): 三点半 = 3:30.',
      'Days of the week are 星期 (xīngqī) + a number: 星期一 = Monday … 星期六 = Saturday, and 星期天 = Sunday. Dates are 月 (month) + 号 (day): 五月十号 = May 10th.'
    ],
    rows:[
      {z:'现在几点',p:'xiànzài jǐ diǎn',e:'What time is it?'},
      {z:'三点',p:'sān diǎn',e:'3 o’clock'},
      {z:'三点半',p:'sān diǎn bàn',e:'3:30 (half past 3)'},
      {z:'三点十五分',p:'sān diǎn shíwǔ fēn',e:'3:15'},
      {z:'今天',p:'jīntiān',e:'today'},{z:'明天',p:'míngtiān',e:'tomorrow'},{z:'昨天',p:'zuótiān',e:'yesterday'},
      {z:'星期一',p:'xīngqīyī',e:'Monday'},{z:'星期天',p:'xīngqītiān',e:'Sunday'},
      {z:'几月几号',p:'jǐ yuè jǐ hào',e:'What’s the date?'} ],
    tip:'Tip: the week is literally numbered — 星期一 “week-one” = Monday. Easy!' },

  { id:'money', icon:'coin', zh:'钱', py:'Qián', en:'Money & Shopping', trainer:'money',
    blurb:'Ask the price, understand it, and say it’s too expensive.',
    intro:[
      'Prices use 块 (kuài) in speech for the main unit (元 yuán in writing): 五块 = ¥5. Small change is 毛 (máo): 五块五 = ¥5.50.',
      'The magic question is 多少钱 (duōshao qián) — “how much money?”. If it’s too dear, say 太贵了 (tài guì le). Ask for cheaper with 便宜一点 (piányi yìdiǎn).'
    ],
    rows:[
      {z:'多少钱',p:'duōshao qián',e:'How much?'},
      {z:'五块',p:'wǔ kuài',e:'¥5'},{z:'十块五',p:'shí kuài wǔ',e:'¥10.50'},
      {z:'太贵了',p:'tài guì le',e:'Too expensive!'},
      {z:'便宜一点',p:'piányi yìdiǎn',e:'A bit cheaper, please'},
      {z:'我要这个',p:'wǒ yào zhège',e:'I’ll take this one'},
      {z:'可以刷卡吗',p:'kěyǐ shuākǎ ma',e:'Can I pay by card?'},
      {z:'微信还是支付宝',p:'wēixìn háishi zhīfùbǎo',e:'WeChat or Alipay?'} ],
    tip:'Tip: in China you’ll mostly pay by phone — 微信 (WeChat) and 支付宝 (Alipay) rule.' },

  { id:'measure', icon:'grid', zh:'量词', py:'Liàngcí', en:'Measure Words',
    blurb:'The little words between a number and a noun — “a [cup] of tea”.',
    intro:[
      'Chinese puts a “measure word” between a number and a noun, like “two SHEETS of paper”. The safe all-purpose one is 个 (ge): 一个人 = one person, 三个苹果 = three apples.',
      'Specific nouns take specific measure words — 杯 (bēi) for cups of drink, 本 (běn) for books, 张 (zhāng) for flat things, 只 (zhī) for animals. When unsure, 个 usually passes.'
    ],
    rows:[
      {z:'一个人',p:'yí ge rén',e:'one person (general 个)'},
      {z:'一杯茶',p:'yì bēi chá',e:'a cup of tea (杯)'},
      {z:'两本书',p:'liǎng běn shū',e:'two books (本)'},
      {z:'三张票',p:'sān zhāng piào',e:'three tickets (张, flat)'},
      {z:'一只猫',p:'yì zhī māo',e:'one cat (只, animals)'},
      {z:'一件衣服',p:'yí jiàn yīfu',e:'one piece of clothing (件)'} ],
    tip:'Tip: “two” before a measure word is 两 (liǎng), not 二 — 两个 not 二个.' },

  { id:'directions', icon:'compass', zh:'方向', py:'Fāngxiàng', en:'Directions & Places',
    blurb:'Left, right, here, there, and “where is…?”.',
    intro:[
      'The key question is 在哪儿 (zài nǎr) — “where is…?”. 厕所在哪儿 = where’s the toilet. Point with 这儿 (zhèr, here) and 那儿 (nàr, there).',
      'Turn 左 (zuǒ, left) or 右 (yòu, right); go 前 (qián, ahead) or 后 (hòu, back). 直走 (zhí zǒu) means “go straight”.'
    ],
    rows:[
      {z:'在哪儿',p:'zài nǎr',e:'Where is it?'},
      {z:'厕所在哪儿',p:'cèsuǒ zài nǎr',e:'Where’s the toilet?'},
      {z:'左',p:'zuǒ',e:'left'},{z:'右',p:'yòu',e:'right'},
      {z:'直走',p:'zhí zǒu',e:'go straight'},
      {z:'这儿',p:'zhèr',e:'here'},{z:'那儿',p:'nàr',e:'there'},
      {z:'离这儿远吗',p:'lí zhèr yuǎn ma',e:'Is it far from here?'} ],
    tip:'Tip: 儿 (-r) is the Beijing sound — 这儿/那儿. In the south you’ll hear 这里/那里.' },

  { id:'survival', icon:'life', zh:'救急', py:'Jiùjí', en:'Survival Phrases',
    blurb:'The lines that get you unstuck when you’re lost for words.',
    intro:[
      'When you don’t understand, say 我不懂 (wǒ bù dǒng) — “I don’t understand” — or ask them to slow down: 请说慢一点 (qǐng shuō màn yìdiǎn).',
      'These few lines buy you time and goodwill anywhere. Learn them cold.'
    ],
    rows:[
      {z:'我不懂',p:'wǒ bù dǒng',e:'I don’t understand'},
      {z:'请说慢一点',p:'qǐng shuō màn yìdiǎn',e:'Please speak slower'},
      {z:'再说一遍',p:'zài shuō yí biàn',e:'Say it again, please'},
      {z:'你会说英语吗',p:'nǐ huì shuō yīngyǔ ma',e:'Do you speak English?'},
      {z:'这个用中文怎么说',p:'zhège yòng zhōngwén zěnme shuō',e:'How do you say this in Chinese?'},
      {z:'救命',p:'jiùmìng',e:'Help! (emergency)'},
      {z:'我需要帮助',p:'wǒ xūyào bāngzhù',e:'I need help'} ],
    tip:'Tip: 怎么说 (zěnme shuō, “how to say”) turns the world into your dictionary — point and ask.' },

  { id:'grammar', icon:'grammar', zh:'语法', py:'Yǔfǎ', en:'Grammar Basics',
    blurb:'The handful of patterns that unlock HSK 1–2 sentences.',
    intro:[
      'Chinese grammar is refreshingly simple: no verb conjugation, no plurals, no tenses. You just put words in the right ORDER and add small particles. Master these few patterns and you can build most beginner sentences.',
      'The core order is Subject + Time + Place + Verb + Object: 我明天在家吃饭 = “I tomorrow at-home eat”.'
    ],
    rows:[
      {z:'我是学生',p:'wǒ shì xuéshēng',e:'A 是 B — “A is B”. 是 (shì) links two nouns: I am a student.'},
      {z:'这是我的书',p:'zhè shì wǒ de shū',e:'的 (de) shows possession: 我的 = my. wǒ-de shū = my book.'},
      {z:'你好吗？',p:'nǐ hǎo ma?',e:'吗 (ma) turns a statement into a yes/no question. Add it to the end.'},
      {z:'我不喝茶',p:'wǒ bù hē chá',e:'不 (bù) negates: “I don’t drink tea”. Use 没 (méi) for the past.'},
      {z:'我吃了',p:'wǒ chī le',e:'了 (le) marks a completed action: “I ate / I’ve eaten”.'},
      {z:'你叫什么名字？',p:'nǐ jiào shénme míngzi?',e:'Question words (什么 what, 谁 who, 哪儿 where) sit where the answer goes — no reordering.'},
      {z:'我有两个朋友',p:'wǒ yǒu liǎng ge péngyou',e:'Number + measure word + noun: 两个朋友. Use 两 (not 二) before measure words.'},
      {z:'我想去中国',p:'wǒ xiǎng qù zhōngguó',e:'想 (xiǎng) + verb = “want to …”. 我想去 = I want to go.'} ],
    tip:'Tip: there are no tenses — time words (今天/明天/昨天) do the job. Put them right after the subject.' }
];
