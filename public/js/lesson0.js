'use strict';
/* ================================================================
   LESSON 0 — "Pinyin & Tones", the absolute-beginner on-ramp.
   4 short units taken BEFORE Lesson 1. Playable as a guest.
   Every sound demo uses a real HSK-1 character so TTS can say it.
   ================================================================ */
window.LESSON0={units:[
 {id:'sounds',zh:'声音',title:'The sounds of Chinese',time:'3 min',
  intro:'Chinese is written with characters, but every sound can be spelled with our alphabet. That spelling is called <b>pinyin</b> — your key to reading everything in this app. Tap each sound to hear it.',
  learn:[
   {c:'八',p:'bā',hint:'b — soft, like "b" in “ball”'},
   {c:'怕',p:'pà',hint:'p — with a puff of air'},
   {c:'大',p:'dà',hint:'d — like “d” in “day”'},
   {c:'他',p:'tā',hint:'t — with a puff of air'},
   {c:'中',p:'zhōng',hint:'zh — like “j” in “judge”'},
   {c:'吃',p:'chī',hint:'ch — like “ch” in “church”'},
   {c:'是',p:'shì',hint:'sh — like “sh” in “shirt”'},
   {c:'谢',p:'xiè',hint:'x — a soft “sh”, lips spread in a smile'},
   {c:'请',p:'qǐng',hint:'q — a soft “ch”, same smile'},
   {c:'叫',p:'jiào',hint:'j — a soft “j”, same smile'}],
  quiz:[
   {play:'八',q:'Which sound did you hear?',a:'bā',w:['pà','dà']},
   {play:'吃',q:'Which sound did you hear?',a:'chī',w:['shì','xiè']},
   {play:'谢',q:'Which sound did you hear?',a:'xiè',w:['qǐng','chī']},
   {play:'他',q:'Which sound did you hear?',a:'tā',w:['dà','bā']},
   {play:'中',q:'Which sound did you hear?',a:'zhōng',w:['chī','qǐng']}]},
 {id:'tones',zh:'声调',title:'The four tones',time:'3 min',
  intro:'Here is the famous part: the SAME syllable means four different things depending on its pitch. “ma” can be mother… or a horse. Tap each one and listen closely to the melody.',
  learn:[
   {c:'妈',p:'mā',hint:'1st tone — high and flat ‾ (sing it)'},
   {c:'麻',p:'má',hint:'2nd tone — rising / (like asking “what?”)'},
   {c:'马',p:'mǎ',hint:'3rd tone — dips then rises ∨'},
   {c:'骂',p:'mà',hint:'4th tone — sharp fall \\ (like a command)'}],
  quiz:[
   {play:'妈',q:'Which tone did you hear?',a:'mā — 1st, high & flat',w:['mà — 4th, falling','má — 2nd, rising']},
   {play:'骂',q:'Which tone did you hear?',a:'mà — 4th, falling',w:['mā — 1st, high & flat','mǎ — 3rd, dip & rise']},
   {play:'麻',q:'Which tone did you hear?',a:'má — 2nd, rising',w:['mà — 4th, falling','mā — 1st, high & flat']},
   {play:'马',q:'Which tone did you hear?',a:'mǎ — 3rd, dip & rise',w:['má — 2nd, rising','mà — 4th, falling']},
   {play:'妈',q:'One more: which tone?',a:'mā — 1st, high & flat',w:['mǎ — 3rd, dip & rise','má — 2nd, rising']}]},
 {id:'marks',zh:'拼音',title:'Reading tone marks',time:'3 min',
  intro:'The little marks over pinyin vowels tell you the tone: <b>ā</b> flat, <b>á</b> rising, <b>ǎ</b> dip-rise, <b>à</b> falling. Now read your first REAL words — you will meet all of these in Lesson 1.',
  learn:[
   {c:'你好',p:'nǐ hǎo',hint:'hello — two dip-rise tones'},
   {c:'谢谢',p:'xièxie',hint:'thank you — falling, then light'},
   {c:'再见',p:'zàijiàn',hint:'goodbye — two falling tones'},
   {c:'我',p:'wǒ',hint:'I / me — dip-rise'},
   {c:'你',p:'nǐ',hint:'you — dip-rise'}],
  quiz:[
   {play:'你好',q:'You heard “hello”. Which pinyin is right?',a:'nǐ hǎo',w:['ní hào','nī hāo']},
   {play:'谢谢',q:'You heard “thank you”. Which pinyin?',a:'xièxie',w:['xiēxiē','xíexíe']},
   {play:'再见',q:'You heard “goodbye”. Which pinyin?',a:'zàijiàn',w:['zāijiān','záijián']},
   {play:'我',q:'Which pinyin did you hear?',a:'wǒ',w:['wò','wō']},
   {play:'你',q:'Which pinyin did you hear?',a:'nǐ',w:['nì','nī']}]},
 {id:'numbers',zh:'数字',title:'Numbers 1–10',time:'3 min',
  intro:'Your first characters! Chinese numbers are beautifully logical — and 一, 二, 三 are literally one, two, three strokes. After this you can already read prices, dates and phone numbers.',
  learn:[
   {c:'一',p:'yī',hint:'1 — one stroke!'},
   {c:'二',p:'èr',hint:'2 — two strokes!'},
   {c:'三',p:'sān',hint:'3 — three strokes!'},
   {c:'四',p:'sì',hint:'4'},
   {c:'五',p:'wǔ',hint:'5'},
   {c:'六',p:'liù',hint:'6 — the lucky “smooth” number'},
   {c:'七',p:'qī',hint:'7'},
   {c:'八',p:'bā',hint:'8 — the luckiest number (sounds like “get rich”)'},
   {c:'九',p:'jiǔ',hint:'9 — sounds like “long-lasting”'},
   {c:'十',p:'shí',hint:'10'}],
  quiz:[
   {show:'三',q:'What number is this?',a:'3',w:['2','5']},
   {show:'八',q:'What number is this?',a:'8',w:['6','9']},
   {play:'五',q:'Which number did you hear?',a:'五 wǔ · 5',w:['三 sān · 3','九 jiǔ · 9']},
   {play:'十',q:'Which number did you hear?',a:'十 shí · 10',w:['四 sì · 4','七 qī · 7']},
   {show:'六',q:'What number is this?',a:'6',w:['4','10']}]}
]};

/* ---- the Lesson 0 engine (uses the shared task shell + celebrate) ---- */
window.L0={ u:null, qi:0, score:0,
  isDone(){ return (LESSON0.units||[]).every(x=>(S.lesson0||{})[x.id]); },
  nextUnit(){ return (LESSON0.units||[]).find(x=>!(S.lesson0||{})[x.id]); },
  doneCount(){ return (LESSON0.units||[]).filter(x=>(S.lesson0||{})[x.id]).length; },
  // Card shown on top of the Lessons grid (and used by the beginner dashboard).
  card(){ const nx=this.nextUnit(); if(!nx)return'';
    return `<button class="scen l0-card" onclick="L0.start('${nx.id}')">
      <span style="display:flex;align-items:center;gap:9px;margin-bottom:10px"><span class="lesson-num" style="background:var(--accent);color:#fff">0</span><span class="tile" style="width:38px;height:38px;margin:0;font-size:19px">🔊</span></span>
      <span class="tz">Start here: Pinyin &amp; Tones</span>
      <span class="te">${esc(nx.title)} · ${nx.time} · unit ${this.doneCount()+1} of ${LESSON0.units.length}</span>
      <span class="meta">For brand-new beginners<span class="go">${I.arrow}</span></span></button>`; },
  start(uid){ this.u=LESSON0.units.find(x=>x.id===uid)||this.nextUnit()||LESSON0.units[0];
    this.qi=0; this.score=0; Track.ev('lesson0_start',{unit:this.u.id});
    taskShell('Lesson 0 · '+this.u.title,'<div id="l0Root" class="l0"></div>');
    this.renderLearn(); },
  say(c){ TTS.speak(c,0.72); },
  renderLearn(){ setProg(0.1); const u=this.u;
    $('#l0Root').innerHTML=`
      <div class="l0-head"><div class="l0-zh han">${esc(u.zh)}</div><h2>${esc(u.title)}</h2>
        <p class="l0-intro">${u.intro}</p></div>
      <div class="l0-grid">${u.learn.map((r,i)=>`<button class="l0-tile" onclick="L0.say('${esc(r.c)}');this.classList.add('heard')">
        <span class="z han">${esc(r.c)}</span><span class="p">${esc(r.p)}</span><span class="h">${esc(r.hint)}</span></button>`).join('')}</div>
      <div class="task-cta"><button class="btn black lg" onclick="L0.renderQ()">I've listened — quiz me →</button></div>`; },
  renderQ(){ const u=this.u; if(this.qi>=u.quiz.length)return this.finish();
    const q=u.quiz[this.qi]; setProg(0.15+0.85*(this.qi/u.quiz.length));
    const opts=shuffle([q.a,...q.w]);
    $('#l0Root').innerHTML=`
      <div class="l0-prog">${this.qi+1} / ${u.quiz.length}</div>
      <div class="l0-q">
        ${q.show?`<div class="l0-show han">${esc(q.show)}</div>`:''}
        ${q.play?`<button class="orb l0-play" onclick="L0.say('${esc(q.play)}')">${I.play}</button>`:''}
        <h2>${esc(q.q)}</h2>
        <div class="ob-opts">${opts.map(o=>`<button class="ob-opt" onclick="L0.answer(this,'${esc(o)}')">${esc(o)}</button>`).join('')}</div>
      </div>`;
    if(q.play)setTimeout(()=>this.say(q.play),400); },
  answer(btn,pick){ const q=this.u.quiz[this.qi]; const ok=pick===q.a;
    $$('#l0Root .ob-opt').forEach(b=>{ b.disabled=true; if(b.textContent===q.a)b.classList.add('correct'); });
    if(ok){ this.score++; SFX.good(); } else { btn.classList.add('wrong'); SFX.bad(); }
    setTimeout(()=>{ this.qi++; this.renderQ(); }, ok?650:1400); },
  finish(){ setProg(1); const u=this.u; S.lesson0=S.lesson0||{}; const first=!S.lesson0[u.id];
    S.lesson0[u.id]=true; save(); if(first)bumpActivity('study');
    Track.ev('lesson0_done',{unit:u.id,score:this.score});
    const nx=this.nextUnit();
    const btns=[];
    if(nx) btns.push({t:'Continue: '+nx.title+' →',fn:`L0.start('${nx.id}')`});
    else { const l1=LESSONS.filter(l=>l.level===1).sort((a,b)=>a.lesson-b.lesson)[0];
      btns.push({t:'Start Lesson 1 →',fn:l1?`openScen('${l1.id}')`:"go('lessons')"}); }
    if(!Cloud.user) btns.push({t:'Sign in to save your progress',fn:'openAuth()'});
    btns.push({t:'Done for now',fn:"go('home')"});
    celebrate({mark:u.zh,title:u.title+' — done!',
      sub:`You got ${this.score}/${u.quiz.length}${nx?'':' · You are ready for Lesson 1! 加油!'}`,
      xp:15,btns}); } };
