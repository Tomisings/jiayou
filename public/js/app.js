'use strict';
/* ================================================================
   JiaYou — app logic
   Engines: bundled studio audio → browser TTS fallback · Web Speech
   STT · scripted roleplay (+ AI free talk via server proxy) ·
   SRS-lite reviews · HanziWriter quizzes · Supabase sync
   ================================================================ */
const store=(()=>{try{const k="__t";localStorage.setItem(k,"1");localStorage.removeItem(k);return localStorage;}catch(e){const m={};return{getItem:k=>(k in m?m[k]:null),setItem:(k,v)=>{m[k]=String(v);},removeItem:k=>{delete m[k];}};}})();
// Public Supabase config is injected by public/js/config.js (loaded before app.js).
// The anon key is PUBLIC by design (RLS protects data). Falls back to guest-only mode.
const BAKED_SB = (window.BAKED_SB && window.BAKED_SB.url) ? window.BAKED_SB : { url: "", anon: "" };

/* ---------- utils ---------- */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const todayKey=()=>new Date().toISOString().slice(0,10);
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t._x);t._x=setTimeout(()=>t.classList.remove('on'),2600);};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};

/* ---------- icons (thin-line, whale style) ---------- */
const I={
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/></svg>',
 puzzle:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4a2 2 0 0 1 4 0v1h3a1 1 0 0 1 1 1v3h1a2 2 0 0 1 0 4h-1v3a1 1 0 0 1-1 1h-3v-1a2 2 0 0 0-4 0v1H5a1 1 0 0 1-1-1v-3H3a2 2 0 0 1 0-4h1V6a1 1 0 0 1 1-1h3z"/></svg>',
 chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5c0 4.1-4 7.5-9 7.5-1 0-2-.13-2.9-.38L4 20l1.1-3.3C3.8 15.4 3 13.5 3 11.5 3 7.4 7 4 12 4s9 3.4 9 7.5z"/></svg>',
 cards:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/></svg>',
 pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c.8-3.5 4-5.5 8-5.5s7.2 2 8 5.5"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5.5v13l11-6.5z"/></svg>',
 spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6.5 9H3v6h3.5L11 19z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9.5 9.5 0 0 1 0 13"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>',
 send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12 16-7-5 16-3.5-6.5z"/><path d="m20 5-8.5 8.5"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 12.5 5 5 10-11"/></svg>',
 arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
 arrowL:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
 moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20 13A8 8 0 0 1 11 4a8 8 0 1 0 9 9z"/></svg>',
 sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/></svg>',
 flame:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c4 0 6.5-2.6 6.5-6.2 0-3.2-2-5-3.6-6.8C13.4 6.4 12.6 4.8 13 3c-3.4 1.4-5 4-5 6.5-1-.6-1.6-1.4-1.9-2.5-1.2 1.5-1.6 3-1.6 4.8C4.5 18.4 8 21 12 21z"/></svg>',
 book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z"/><path d="M4 19a2 2 0 0 0 2 2h14"/></svg>',
 dict:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.6C10.4 5.1 7.9 4.6 4 5.1v13c3.9-.5 6.4 0 8 1.5 1.6-1.5 4.1-2 8-1.5v-13c-3.9-.5-6.4 0-8 1.5z"/><path d="M12 6.6V20"/></svg>',
 chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V9M10 20V4M16 20v-8M21 20H3.5"/></svg>',
 ear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10a6 6 0 1 1 12 0c0 3-2 3.5-3.2 5.3-.8 1.2-.8 2.7-2.3 3.5A3.2 3.2 0 0 1 8 17"/><path d="M9.5 10a2.5 2.5 0 0 1 5 0"/></svg>',
 doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/></svg>'
};
function ic(n,s){return I[n]||'';}
$$('.ic[data-ic]').forEach(el=>el.innerHTML=I[el.dataset.ic]||'');

/* ---------- state ---------- */
const DEF={activity:{},srs:{},doneScen:{},settings:{py:true,en:true,voice:'',theme:'light',speed:1},name:''};
let S=JSON.parse(store.getItem('jiayou2')||'null')||structuredClone(DEF);
S.settings=Object.assign(structuredClone(DEF.settings),S.settings||{});
const save=()=>{store.setItem('jiayou2',JSON.stringify(S));Cloud.push();};

/* ---------- theme ---------- */
function applyTheme(){ document.documentElement.dataset.theme=S.settings.theme;
  const i=S.settings.theme==='dark'?I.sun:I.moon; $('#themeBtn').innerHTML=i; $('#themeBtnM').innerHTML=i; }
function toggleTheme(){ S.settings.theme=S.settings.theme==='dark'?'light':'dark'; save(); applyTheme(); }
$('#themeBtn').onclick=toggleTheme; $('#themeBtnM').onclick=toggleTheme;

/* ---------- sfx: tiny WebAudio synth + haptics (zero assets) ---------- */
const SFX={ctx:null,
  on(){ return S.settings.sfx!==false; },
  vib(p){ if(S.settings.vib!==false && navigator.vibrate) try{navigator.vibrate(p);}catch(e){} },
  ac(){ if(!this.ctx){ try{ this.ctx=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } 
    if(this.ctx&&this.ctx.state==='suspended') this.ctx.resume(); return this.ctx; },
  tone(f,dur,type,vol,when,slide){ const c=this.ac(); if(!c)return;
    const t0=c.currentTime+(when||0); const o=c.createOscillator(),g=c.createGain();
    o.type=type||'sine'; o.frequency.setValueAtTime(f,t0);
    if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+dur);
    g.gain.setValueAtTime(0.0001,t0); g.gain.exponentialRampToValueAtTime(vol||0.12,t0+0.012);
    g.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(g).connect(c.destination); o.start(t0); o.stop(t0+dur+0.05); },
  click(){ if(!this.on())return; this.tone(1300,0.045,'triangle',0.06); this.vib(8); },
  flip(){ if(!this.on())return; this.tone(660,0.07,'sine',0.07,0,880); this.vib(6); },
  good(){ if(!this.on())return; this.tone(523,0.09,'sine',0.10); this.tone(659,0.12,'sine',0.10,0.07); this.vib(25); },
  bad(){ if(!this.on())return; this.tone(196,0.16,'square',0.05,0,160); this.vib([15,40,15]); },
  complete(){ if(!this.on())return; [523,659,784,1047].forEach((f,i)=>this.tone(f,0.14,'sine',0.10,i*0.09)); this.vib([20,40,20,40,40]); },
  pop(){ if(!this.on())return; this.tone(880,0.05,'sine',0.06,0,1100); }
};
document.addEventListener('pointerdown',e=>{ const b=e.target.closest('button'); if(b) SFX.click(); },{passive:true});

/* ---------- audio ---------- */
const Player={cur:null,rate:(S.settings.speed||1),
  key(k){ if(window.AUDIO_MAP){const b=window.AUDIO_MAP[k];return b?('data:audio/mp3;base64,'+b):null;}
          if(window.AUDIO_KEYS&&window.AUDIO_KEYS.indexOf(k)>=0)return 'audio/'+k+'.mp3'; return null; },
  play(k,el){const src=this.key(k);if(!src)return false;
    if(this.cur)this.cur.pause();
    const a=new Audio(src);a.playbackRate=this.rate;this.cur=a;
    if(el){el.classList.add('playing');const off=()=>el.classList.remove('playing');a.onended=off;a.onpause=off;}
    a.play().catch(()=>{});return true;},
  stop(){if(this.cur)this.cur.pause();}
};
const TTS={voices:[],
  load(){if(!window.speechSynthesis)return;this.voices=speechSynthesis.getVoices().filter(v=>/zh|cmn/i.test(v.lang));
    const sel=$('#setVoice');if(sel&&this.voices.length){sel.innerHTML='<option value="">Auto (best Chinese)</option>'+this.voices.map(v=>`<option value="${esc(v.name)}" ${v.name===S.settings.voice?'selected':''}>${esc(v.name)}</option>`).join('');}},
  speak(t,rate=0.85){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=rate;
    const v=this.voices.find(v=>v.name===S.settings.voice)||this.voices.find(v=>/Xiaoxiao|Google.*中文|Tingting|普通话/i.test(v.name))||this.voices[0];
    if(v)u.voice=v;speechSynthesis.speak(u);}catch(e){}}
};
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>TTS.load();
function sayWord(zh,key){ if(key&&Player.play(key))return; TTS.speak(zh); }
function imgSrc(p){ if(!p)return null; if(window.IMG_MAP&&IMG_MAP[p])return 'data:image/jpeg;base64,'+IMG_MAP[p]; if(window.AUDIO_MAP)return null; return p; }
function unitGroups(u){ return u.groups||[{pre:u.id,img:null,lines:u.dialogue}]; }
let MG=0;
function playLine(pre,i,zh){ if(!Player.play(pre+'_d'+i)) TTS.speak(zh); }

/* ---------- speech recognition ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function listenOnce(onText,onEnd){ if(!SR){toast('Voice input needs Chrome or Edge — type instead');onEnd&&onEnd();return;}
  const r=new SR();r.lang='zh-CN';r.interimResults=false;r.maxAlternatives=3;
  r.onresult=e=>onText([...e.results[0]].map(a=>a.transcript)[0]);
  r.onerror=()=>toast('Didn\'t catch that — try again or type');
  r.onend=()=>onEnd&&onEnd();
  r.start(); }

/* ---------- progress ---------- */
function bumpActivity(type){const d=todayKey();S.activity[d]=S.activity[d]||{n:0,t:{}};S.activity[d].n++;S.activity[d].t[type]=(S.activity[d].t[type]||0)+1;save();paintHome();}
function streak(){let n=0;const day=864e5;let t=new Date();if(!S.activity[todayKey()])t=new Date(Date.now()-day);
  while(true){const k=t.toISOString().slice(0,10);if(S.activity[k]&&S.activity[k].n>0){n++;t=new Date(t-day);}else break;}return n;}
const wordsPracticed=()=>Object.keys(S.srs).length;

/* ---------- units: lessons + scenarios share the same engines ---------- */
const LESSONS=window.LESSONS||[];
function findUnit(id){ return LESSONS.find(x=>x.id===id)||SCEN.find(x=>x.id===id); }
function curLevel(){ return +(S.settings.level||1); }
function levelLessons(){ return LESSONS.filter(l=>l.level===curLevel()); }
function nextLesson(){ return levelLessons().find(l=>!S.doneScen[l.id])||levelLessons()[0]; }
function setLevel(n){ S.settings.level=n; save(); paintLessons(); paintHome(); toast('Level '+n+' selected'); }
function paintTopNote(){ const el=$('#tbNote'); if(!el)return; const nx=nextLesson();
  el.innerHTML='<b>'+streak()+'</b>&nbsp;day streak <span class="dotsep"></span> Level '+curLevel()+' · Lesson '+(nx?nx.lesson:1); }

/* ---------- nav ---------- */
const NAV=[['home','Dashboard','home'],['lessons','Lessons','book'],['practice','Practice','chat'],['words','Words','cards'],['dict','Dictionary','dict'],['write','Writing','pen'],['game','Complete','puzzle'],['profile','Profile','user']];
function buildNav(){ const mk=NAV.map(([v,l,i])=>`<button data-v="${v}" onclick="go('${v}')">${I[i]}<span>${l}</span></button>`).join('');
  $('#menuD').innerHTML=mk; $('#menuM').innerHTML=mk; }
let RET='home';
function go(v){ if(v!=='task')RET=v; const view=(v==='dict')?'words':v;
  $$('.view').forEach(x=>x.classList.remove('on')); $('#v-'+view).classList.add('on');
  $$('#menuD button,#menuM button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  if(view==='home')paintHome(); if(view==='lessons')paintLessons(); if(view==='practice')paintLib(); if(view==='words')paintReviewHome(); if(view==='write')HZ.ensure(); if(view==='game')GAME.ensure(); if(view==='profile')paintProfile();
  if(v==='dict')wTab('dict'); else if(v==='words')wTab('rev');
  window.scrollTo({top:0}); }

/* ---------- dashboard ---------- */
function paintHome(){
  const h=new Date().getHours(); const nm=S.name?`, ${S.name.split(' ')[0]}`:'';
  $('#greetSub').textContent=(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+nm+' — 加油, you\'ve got this.';
  $('#kStreak').innerHTML=`${streak()} <small>days</small>`;
  $('#kWords').textContent=wordsPracticed();
  const n=Math.min(3,(S.activity[todayKey()]||{n:0}).n);
  $('#donutTx').textContent=`${n}/3`;
  $('#donutArc').setAttribute('stroke-dasharray',`${188.5*n/3} 188.5`);
  $('#goalLbl').textContent=n>=3?'done for today 🎉':'activities today';
  if(n>=3&&!S._goalCelebrated){S._goalCelebrated=todayKey();}
  if(S._goalCelebrated===todayKey()&&n>=3){const d=$('#donutArc');if(d&&!d._pulsed){d._pulsed=1;d.closest('.donut').classList.add('pulse-ok');}}
  // weekly bars
  const days=[];let wk=0;
  for(let i=6;i>=0;i--){const d=new Date(Date.now()-i*864e5);const k=d.toISOString().slice(0,10);
    const v=(S.activity[k]||{n:0}).n;wk+=v;days.push({d:'SMTWTFS'[d.getDay()]==='S'&&d.getDay()===0?'Su':['Su','Mo','Tu','We','Th','Fr','Sa'][d.getDay()],v,today:i===0});}
  const mx=Math.max(3,...days.map(x=>x.v));
  $('#weekTotal').innerHTML=`${wk} <small>activities this week</small>`;
  $('#weekBars').innerHTML=days.map(x=>`<div class="b ${x.v?'':'dim'} ${x.today?'today':''}"><div class="bar" style="height:${Math.max(5,x.v/mx*100)}%"></div><span class="d">${x.d}</span></div>`).join('');
  // plan
  const t=(S.activity[todayKey()]||{t:{}}).t||{};
  const nxt=nextLesson();
  const items=[['listen','Listening drill','Lesson '+(nxt?nxt.lesson:1)+' — tap the words you hear','ear',0],
               ['roleplay','Roleplay','Lesson '+(nxt?nxt.lesson:1)+' — speak or type your side','mic',1],
               ['review','Word review','10 quick flashcards','cards',2]];
  $('#todayPlan').innerHTML=`<div style="font-size:13.5px;color:var(--mut);font-weight:500;margin-bottom:4px">Today's plan</div>`+
    items.map(([k,b,s,icn],idx)=>`<div class="row"><span class="pic">${I[icn]}</span><span class="pt"><b>${b}</b><span>${s}</span></span>
      ${t[k]?`<span class="done">${I.check} done</span>`:`<button class="btn ghost sm" onclick="PLAN[${idx}]()">Start</button>`}</div>`).join('');
  // lessons strip (selected level)
  const ll=levelLessons(); const nx=nextLesson();
  const strip=[nx,...ll.filter(l=>l!==nx)].slice(0,4);
  $('#dashLessons').innerHTML=strip.map(lessonCard).join('');
  // scenarios strip
  $('#dashScen').innerHTML=SCEN.slice(0,4).map(scCard).join('');
  paintTopNote();
}
function lessonCard(l){ const done=S.doneScen[l.id];
  return '<button class="scen" onclick="openScen(\''+l.id+'\')">'
   +'<span style="display:flex;align-items:center;gap:9px;margin-bottom:10px"><span class="lesson-num">'+l.lesson+'</span><span class="tile" style="width:38px;height:38px;margin:0;font-size:19px">'+l.emoji+'</span></span>'
   +'<span class="tz han">'+esc(l.title.zh)+'</span><span class="te">'+esc(l.title.en)+'</span>'
   +'<span class="meta">'+(l.groups&&l.groups.length>1?l.groups.length+' dialogues · ':'')+l.words.length+' words '+(done?'<span class="ok">· done ✓</span>':'')+'<span class="go">'+I.arrow+'</span></span></button>'; }
function paintLessons(){
  $$('#levelSeg button').forEach(b=>b.classList.toggle('on',+b.dataset.lv===curLevel()));
  const done=levelLessons().filter(l=>S.doneScen[l.id]).length;
  $('#lessonsSub').textContent='Level '+curLevel()+' · 15 chapters · '+done+' done — follow the textbook chapter by chapter.';
  $('#lessonGrid').innerHTML=levelLessons().map(lessonCard).join('');
}
const PLAN=[()=>startListen(nextLesson().id),()=>startRole(nextLesson().id),()=>startReview()];
function scCard(s){ return `<button class="scen" onclick="openScen('${s.id}')">
  <span class="tile">${s.emoji}</span>
  <span class="tz han">${esc(s.title.zh)}</span>
  <span class="te">${esc(s.title.en)}</span>
  <span class="meta">${s.words.length} words ${S.doneScen[s.id]?'<span class="ok">· done ✓</span>':''}<span class="go">${I.arrow}</span></span>
</button>`; }

/* ---------- practice ---------- */
function paintLib(){ const cats={};SCEN.forEach(s=>{(cats[s.cat]=cats[s.cat]||[]).push(s);});
  $('#catList').innerHTML=Object.entries(cats).map(([c,l])=>`<div class="cat-h">${esc(c)}</div><div class="sc-grid">${l.map(scCard).join('')}</div>`).join(''); }
function openScen(id){ const s=findUnit(id);
  $('#modal').innerHTML=`<button class="mx" onclick="closeModal()">${I.x}</button>
    <h3><span style="font-size:24px">${s.emoji}</span><span class="han">${esc(s.title.zh)}</span>
      <button class="spk-btn" id="titleSpk" onclick="speakTitle('${s.id}')">${I.spk}</button></h3>
    <p class="sub">${s.lesson?('Level '+s.level+' · Lesson '+s.lesson+' — '):''}${esc(s.title.py)} — ${esc(s.title.en)}</p>
    <div id="mGroups"></div>
    <div class="modes">
      <button class="mode" onclick="startListen('${s.id}',MG)">${I.ear}Listening</button>
      <button class="mode" onclick="startRole('${s.id}',MG)">${I.mic}Roleplay</button>
      <button class="mode" onclick="startStudy('${s.id}',MG)">${I.doc}Dialogue</button>
    </div>
    <div class="wl">${s.words.map((w,i)=>`<div class="wl-i" onclick="sayWord('${esc(w.zh)}','${s.id}_w${i}')">
      <span class="z han">${esc(w.zh)}</span><span class="p">${esc(w.py)}</span><span class="e">${esc(w.en)}</span><span class="spk">${I.spk}</span></div>`).join('')}</div>
    ${(s.gp&&s.gp.length)?`<div class="h-row" style="margin:18px 0 8px"><h2 style="font-size:15px;margin:0">Grammar points</h2><span class="pill gold">语言点</span></div>
      <div class="gplist">${s.gp.map(g=>`<div class="gp-i"><div class="gp-t">${esc(g.t)}</div>${g.e?`<div class="gp-e han">${esc(g.e)}</div>`:''}</div>`).join('')}</div>`:''}`;
  MG=0; paintGroups(s); $('#modalBg').classList.add('on'); }
function paintGroups(s){ const gs=unitGroups(s); const el=$('#mGroups'); if(!el)return;
  const img=imgSrc(gs[MG].img);
  el.innerHTML=(gs.length>1?('<div class="gchips">'+gs.map((g,i)=>'<button class="gchip '+(i===MG?'on':'')+'" onclick="MG='+i+';paintGroups(findUnit(\''+s.id+'\'))">Dialogue '+(i+1)+'</button>').join('')+'</div>'):'')
    +(img?'<img class="scene" src="'+img+'" alt="scene">':''); }
function closeModal(){ $('#modalBg').classList.remove('on'); }
function speakTitle(id){ const s=findUnit(id); if(!s)return; const b=$('#titleSpk'); if(b){b.classList.add('playing');setTimeout(()=>b.classList.remove('playing'),1600);}
  const g0=unitGroups(s)[0];
  const hit=g0.lines.findIndex(d=>d.zh.replace(/[！？。，]/g,'')===s.title.zh.replace(/[！？。，]/g,''));
  if(hit>=0&&Player.play(g0.pre+'_d'+hit))return; TTS.speak(s.title.zh); }

/* ---------- task host ---------- */
function taskShell(title,inner){ closeModal(); go('task');
  $('#taskRoot').innerHTML=`<div class="task-top"><button class="x" onclick="go(RET)">${I.x}</button>
    <span class="t">${esc(title)}</span><div class="bar"><i id="taskProg" style="width:0%"></i></div></div>${inner}`; }
function setProg(p){ const el=$('#taskProg'); if(el)el.style.width=(p*100)+'%'; }
function burst(){ /* subtle: no confetti in this design; flash the donut instead */ }

/* ---------- listening ---------- */
let LD=null;
function startListen(id,g){ const s=findUnit(id); const grp=unitGroups(s)[g||0];
  LD={s,grp,i:0,score:0,total:grp.lines.length};
  taskShell(`Listening — ${s.title.en}`,`<div id="ldRoot"></div>`); ldRound(); }
function ldRound(){ const {s,grp,i}=LD; if(i>=grp.lines.length)return ldDone();
  setProg(i/grp.lines.length);
  const line=grp.lines[i];
  const inWords=s.words.filter(w=>line.zh.includes(w.zh));
  const distract=shuffle(s.words.filter(w=>!line.zh.includes(w.zh))).slice(0,Math.max(2,6-inWords.length));
  const chips=shuffle([...inWords.map(w=>({...w,ok:true})),...distract.map(w=>({...w,ok:false}))]);
  $('#ldRoot').innerHTML=`<div class="center" style="padding:14px 0 4px">
      <button class="orb" id="ldPlay">${I.play}</button>
      <div class="speed"><button class="btn ghost sm" data-r="0.7">Slow</button><button class="btn ghost sm" data-r="1">Normal</button></div>
      <div class="note">Tap the words you hear — ${inWords.length} correct</div></div>
    <div class="chips">${chips.map((c,ci)=>`<button class="chip" data-i="${ci}">${esc(c.zh)}</button>`).join('')}</div>
    <div class="fb" id="ldFb"></div>
    <div class="task-cta"><button class="btn black lg" id="ldCheck">Check</button></div>`;
  const key=`${grp.pre}_d${i}`,btn=$('#ldPlay');
  const doPlay=()=>{ if(!Player.play(key,btn)) TTS.speak(line.zh); };
  btn.onclick=doPlay; setTimeout(doPlay,300);
  $$('#ldRoot .speed button').forEach(b=>b.onclick=()=>{Player.rate=+b.dataset.r;doPlay();});
  $$('#ldRoot .chip').forEach(ch=>ch.onclick=()=>ch.classList.toggle('sel'));
  $('#ldCheck').onclick=()=>{
    let right=0,wrong=0;
    $$('#ldRoot .chip').forEach((ch,ci)=>{const c=chips[ci],sel=ch.classList.contains('sel');
      if(c.ok&&sel){ch.classList.add('ok');right++;} else if(!c.ok&&sel){ch.classList.add('no');wrong++;}
      else if(c.ok&&!sel)ch.classList.add('miss'); ch.disabled=true;});
    const perfect=right===inWords.length&&wrong===0; if(perfect)LD.score++;
    if(perfect){SFX.good();}else{SFX.bad();const fb=$('#ldFb');fb.classList.add('shake');setTimeout(()=>fb.classList.remove('shake'),350);}
    inWords.forEach(w=>srsTouch(w.zh,perfect));
    $('#ldFb').className='fb '+(perfect?'ok':'no');
    $('#ldFb').innerHTML=perfect?'Perfect — 很好!':`Answer: <span class="han">${esc(line.zh)}</span> — ${esc(line.en)}`;
    $('#ldCheck').textContent=(LD.i<grp.lines.length-1)?'Next →':'Finish';
    $('#ldCheck').onclick=()=>{LD.i++;ldRound();}; };
}
function ldDone(){ setProg(1); SFX.complete(); bumpActivity('listen'); S.doneScen[LD.s.id]=true; save();
  $('#ldRoot').innerHTML=`<div class="center" style="padding:40px 0">
    <div class="donut" style="width:90px;height:90px"><svg width="90" height="90"><circle cx="45" cy="45" r="37" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="45" cy="45" r="37" fill="none" stroke="var(--ok)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${232*LD.score/LD.total} 232" transform="rotate(-90 45 45)"/></svg><div class="tx" style="font-size:17px">${LD.score}/${LD.total}</div></div>
    <h2 class="s" style="margin:6px 0 0">Listening complete</h2>
    <div class="note">It counts toward today's goal.</div>
    <div style="display:flex;gap:9px;margin-top:8px"><button class="btn black" onclick="startRole('${LD.s.id}')">Try the roleplay</button>
    <button class="btn ghost" onclick="go(RET)">Done</button></div></div>`; }

/* ---------- dialogue study ---------- */
function startStudy(id,g){ const s=findUnit(id); const gs=unitGroups(s); const gi=Math.max(0,Math.min((g||0),gs.length-1)); const grp=gs[gi];
  const sceneImg=imgSrc(grp.img); const multi=gs.length>1;
  const topNav=multi?`<div class="dlg-nav">
      <button class="dlg-arrow" ${gi===0?'disabled':''} onclick="startStudy('${id}',${gi-1})">${I.arrowL} Back</button>
      <span class="dlg-pos">Dialogue ${gi+1} / ${gs.length}</span>
      <button class="dlg-arrow" ${gi===gs.length-1?'disabled':''} onclick="startStudy('${id}',${gi+1})">Next ${I.arrow}</button>
    </div>`:'';
  const lastG=gi===gs.length-1;
  const bottom=`<div class="task-cta">`+(multi&&!lastG
    ?`<button class="btn black lg" onclick="bumpActivity('study');startStudy('${id}',${gi+1})">Next dialogue ${I.arrow}</button><button class="btn ghost" onclick="bumpActivity('study');toast('Dialogue studied ✓');go(RET)">Done</button>`
    :`<button class="btn black lg" onclick="bumpActivity('study');toast('Dialogue studied ✓');go(RET)">Done studying</button>`)+`</div>`;
  taskShell(`Dialogue — ${s.title.en}`,topNav+(sceneImg?`<img class="scene-sm" src="${sceneImg}" alt="scene">`:'')+`<div class="chat" style="min-height:unset">${grp.lines.map((d,i)=>`
    <div class="msg ${d.r==='A'?'a':'b'}"><div class="zh">${esc(d.zh)}</div>
      ${S.settings.py?`<div class="py">${esc(d.py)}</div>`:''}${S.settings.en?`<div class="en">${esc(d.en)}</div>`:''}
      <div class="pl"><button onclick="playLine('${grp.pre}',${i},'${esc(d.zh)}')">${I.play} Play</button></div></div>`).join('')}</div>`+bottom);
  setProg((gi+1)/gs.length); }

/* ---------- roleplay ---------- */
let RP=null;
function startRole(id,g){ const s=findUnit(id); const grp=unitGroups(s)[g||0]; RP={s,grp,lines:grp.lines,pre:grp.pre,step:0,tries:0,wait:false};
  const ai=` · <button class="hint" style="border-style:solid" onclick="startFree('${s.id}')">✨ Free talk (AI)</button>`;
  taskShell(`Roleplay — ${s.title.en}`,`
    <div class="sysline">You're the learner — reply by voice or typing. Pinyin or characters both work.${ai}</div>
    <div class="chat" id="rpChat"></div>
    <div class="hints" id="rpHints"></div>
    <div class="composer">
      <button class="cbtn" id="rpMic">${I.mic}</button>
      <input id="rpIn" placeholder="Say it in Chinese…" autocomplete="off">
      <button class="cbtn send" id="rpSend">${I.send}</button>
    </div>`);
  $('#rpSend').onclick=()=>rpUser($('#rpIn').value);
  $('#rpIn').addEventListener('keydown',e=>{if(e.key==='Enter')rpUser($('#rpIn').value);});
  $('#rpMic').onclick=()=>{const b=$('#rpMic');b.classList.add('rec');
    listenOnce(t=>{$('#rpIn').value=t;rpUser(t);},()=>b.classList.remove('rec'));};
  rpAdvance(); }
function rpMsg(role,d,sid,idx){ const c=$('#rpChat'),div=document.createElement('div');
  div.className='msg '+(role==='A'?'a':'b');
  div.innerHTML=`<div class="zh">${esc(d.zh)}</div>${S.settings.py&&d.py?`<div class="py">${esc(d.py)}</div>`:''}${S.settings.en&&d.en?`<div class="en">${esc(d.en)}</div>`:''}
    ${idx!=null?`<div class="pl"><button onclick="playLine('${sid}',${idx},'${esc(d.zh)}')">${I.play} Play</button></div>`:''}`;
  c.appendChild(div); div.scrollIntoView({block:'end',behavior:'smooth'}); }
function rpSys(t){ const d=document.createElement('div');d.className='sysline';d.innerHTML=t;$('#rpChat').appendChild(d); }
function rpAdvance(){ const {lines,pre}=RP;
  while(RP.step<lines.length&&lines[RP.step].r==='A'){
    const i=RP.step,d=lines[i]; rpMsg('A',d,pre,i);
    setTimeout(()=>{if(!Player.play(`${pre}_d${i}`))TTS.speak(d.zh);},350); RP.step++; }
  setProg(RP.step/lines.length);
  if(RP.step>=lines.length)return rpDone();
  const t=lines[RP.step];
  $('#rpHints').innerHTML=`<span class="hint">${esc(t.hint||'Reply in Chinese')}</span>
    <span class="hint" onclick="this.textContent='${esc(t.py)}'">Show pinyin</span>
    <span class="hint" onclick="$('#rpIn').value='${esc(t.zh)}'">Show answer</span>`; }
function norm(t){return (t||'').toLowerCase().replace(/[\s,，。.!！?？'’\-·]/g,'').replace(/[āáǎà]/g,'a').replace(/[ēéěè]/g,'e').replace(/[īíǐì]/g,'i').replace(/[ōóǒò]/g,'o').replace(/[ūúǔùǖǘǚǜü]/g,'u');}
function rpUser(text){ if(RP.wait)return; text=(text||'').trim(); if(!text)return; $('#rpIn').value='';
  const t=RP.lines[RP.step]; rpMsg('B',{zh:text});
  const a=norm(text),zh=norm(t.zh),py=norm(t.py);
  let hit=0;const chars=[...new Set(zh.split(''))];chars.forEach(c=>{if(a.includes(c))hit++;});
  const good=hit/Math.max(1,chars.length)>=0.55||(py&&a.length>3&&a.includes(py.slice(0,Math.min(8,py.length))))||a===zh;
  RP.wait=true;
  setTimeout(()=>{
    if(good){ SFX.good(); rpSys('<b style="color:var(--ok)">Great — 很好!</b> Model answer:'); rpMsg('A',t,RP.pre,RP.step);
      if(!Player.play(`${RP.pre}_d${RP.step}`))TTS.speak(t.zh);
      RP.s.words.forEach(w=>{if(t.zh.includes(w.zh))srsTouch(w.zh,true);});
      RP.step++;RP.tries=0;RP.wait=false;setTimeout(rpAdvance,850); }
    else{ RP.tries++;RP.wait=false;
      if(RP.tries>=2){ rpSys('Close — here\'s the model answer. Listen and repeat:'); rpMsg('A',t,RP.pre,RP.step);
        if(!Player.play(`${RP.pre}_d${RP.step}`))TTS.speak(t.zh); RP.step++;RP.tries=0;setTimeout(rpAdvance,1100); }
      else rpSys(`Almost — try again. Hint: <b>${esc(t.hint||t.py)}</b>`); } },380); }
function rpDone(){ setProg(1); SFX.complete(); bumpActivity('roleplay'); S.doneScen[RP.s.id]=true; save();
  rpSys('<b>Scenario complete — 加油!</b>');
  const d=document.createElement('div');d.style.cssText='display:flex;gap:9px;justify-content:center;padding:10px 0';
  d.innerHTML=`<button class="btn black" onclick="go(RET)">Done</button><button class="btn ghost" onclick="startListen('${RP.s.id}')">Listening drill</button>`;
  $('#rpChat').appendChild(d); }

/* ---------- free talk (AI via /api/chat server proxy) ---------- */
let FT=null;
function startFree(id){ const s=findUnit(id);
  FT={s,hist:[],busy:false};
  taskShell(`Free talk — ${s.title.en}`,`
    <div class="sysline">Open AI conversation — powered by your tutor's AI, HSK 1–2 level.</div>
    <div class="chat" id="rpChat"></div>
    <div class="composer">
      <button class="cbtn" id="rpMic">${I.mic}</button>
      <input id="rpIn" placeholder="Say it in Chinese…" autocomplete="off">
      <button class="cbtn send" id="rpSend">${I.send}</button>
    </div>`);
  $('#rpSend').onclick=()=>ftUser($('#rpIn').value);
  $('#rpIn').addEventListener('keydown',e=>{if(e.key==='Enter')ftUser($('#rpIn').value);});
  $('#rpMic').onclick=()=>{const b=$('#rpMic');b.classList.add('rec');
    listenOnce(t=>{$('#rpIn').value=t;ftUser(t);},()=>b.classList.remove('rec'));};
  setProg(.5); ftAI(`(start) Greet the learner and open the scenario "${s.title.en}" with one short question.`); }
function ftUser(t){ t=(t||'').trim(); if(!t||FT.busy)return; $('#rpIn').value=''; rpMsg('B',{zh:t}); ftAI(t); }
async function ftAI(userText){ FT.busy=true; rpSys('<i>thinking…</i>');
  FT.hist.push({role:'user',parts:[{text:userText}]});
  const sys=`You are 小李, a warm Mandarin tutor for an HSK 1-2 beginner. Scenario: ${FT.s.title.en}. RULES: reply with ONE short simplified-Chinese sentence (max ~12 characters) using ONLY HSK1-2 vocabulary, then pinyin, then a short English gloss. If the learner errs, first show the corrected sentence. Always end with a simple question. Format exactly:\nZH: ...\nPY: ...\nEN: ...`;
  // All AI calls go through our server proxy (/api/chat) — the Gemini key
  // lives only on the server and is never exposed to the browser.
  let out=null;
  try{
    const r=await fetch('/api/chat',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({system:sys,contents:FT.hist.slice(-12)}),
    });
    if(r.ok){ const j=await r.json(); out=j.text||''; }
  }catch(e){ out=null; }
  $$('#rpChat .sysline').forEach(x=>{if(x.innerHTML.includes('thinking'))x.remove();});
  if(!out){ rpSys('AI call failed — check the key or quota. Scripted roleplay always works.'); FT.busy=false; return; }
  FT.hist.push({role:'model',parts:[{text:out}]});
  const zh=((out.match(/ZH[:：]\s*(.+)/i)||[])[1]||out.split('\n')[0]).trim();
  const py=((out.match(/PY[:：]\s*(.+)/i)||[])[1]||'').trim();
  const en=((out.match(/EN[:：]\s*(.+)/i)||[])[1]||'').trim();
  rpMsg('A',{zh,py,en}); TTS.speak(zh); FT.busy=false; }

/* ---------- dictionary (built-in words + public CC-CEDICT) ---------- */
let CEDICT=null,CEDICT_LOADING=false;
function wTab(m){
  $('#revRoot').style.display=m==='rev'?'':'none'; $('#dictRoot').style.display=m==='dict'?'':'none';
  const t=$('#wordsTitle'), sub=$('#revSub');
  if(m==='dict'){ if(t)t.textContent='Dictionary'; if(sub)sub.textContent='Look up any course word — search 汉字, pinyin or English.'; $('#dictIn').focus(); dictPaint($('#dictIn').value); }
  else { if(t)t.textContent='Words'; if(sub)sub.textContent="Spaced review of your level's word list."; } }
function pyMarks(s){ const M={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};
  return (s||'').split(' ').map(w=>{ let m=w.match(/^([a-zü:]+)([1-5])$/i); if(!m)return w;
    let b=m[1].replace(/u:/g,'ü').toLowerCase(),n=+m[2]; if(n===5)return b;
    for(const v of ['a','e','o']) if(b.includes(v)) return b.replace(v,M[v][n-1]);
    const iu=b.lastIndexOf('iu'); if(iu>=0) return b.slice(0,iu+1)+M.u[n-1]+b.slice(iu+2);
    for(const v of ['i','u','ü']) if(b.includes(v)) return b.replace(v,M[v][n-1]);
    return b; }).join(' '); }
function dictPaint(q){ q=(q||'').trim(); const res=$('#dictRes'),meta=$('#dictMeta');
  if(!q){ res.innerHTML=''; meta.innerHTML=CEDICT?`Full CC-CEDICT loaded — ${CEDICT.length.toLocaleString()} entries`:`Searching the built-in ${ALLWORDS.length}-word course list. <button class="btn ghost sm" onclick="loadCedict()" ${CEDICT_LOADING?'disabled':''}>${CEDICT_LOADING?'Loading…':'Load full dictionary (CC-CEDICT, ~16 MB)'}</button>`; return; }
  const ql=q.toLowerCase();
  let rows=ALLWORDS.filter(w=>w.w.includes(q)||(w.p||'').toLowerCase().replace(/[āáǎà]/g,'a').replace(/[ēéěè]/g,'e').replace(/[īíǐì]/g,'i').replace(/[ōóǒò]/g,'o').replace(/[ūúǔù]/g,'u').includes(ql)||(w.m||'').toLowerCase().includes(ql))
    .slice(0,8).map(w=>({z:w.w,p:w.p,e:w.m,local:true}));
  if(CEDICT){ const seen=new Set(rows.map(r=>r.z));
    for(const e of CEDICT){ if(rows.length>=30)break;
      if(e.simplified.includes(q)||e.pinyin.toLowerCase().replace(/[0-9]/g,'').includes(ql)||e.english.some(x=>x.toLowerCase().includes(ql))){
        if(seen.has(e.simplified))continue; seen.add(e.simplified);
        rows.push({z:e.simplified,p:pyMarks(e.pinyin),e:e.english.slice(0,2).join('; ')}); } } }
  meta.textContent=rows.length?`${rows.length} result${rows.length>1?'s':''}${CEDICT?'':' · built-in list'+(CEDICT_LOADING?' · loading full dictionary…':'')}`:'No results'+(CEDICT?'':' in the course list — load the full dictionary below');
  if(!rows.length&&!CEDICT) meta.innerHTML+=` <button class="btn ghost sm" onclick="loadCedict()">Load CC-CEDICT</button>`;
  res.innerHTML=rows.map(r=>`<div class="dict-r" onclick="TTS.speak('${esc(r.z)}')"><span class="z">${esc(r.z)}</span><span class="p">${esc(r.p||'')}</span><span class="e">${esc(r.e||'')}</span><span class="spk-btn" style="width:26px;height:26px">${I.spk}</span></div>`).join(''); }
async function loadCedict(){ if(CEDICT||CEDICT_LOADING)return; CEDICT_LOADING=true; dictPaint($('#dictIn').value);
  try{ const r=await fetch('https://cdn.jsdelivr.net/npm/cedict-json@1.3.20251213/cedict.json');
    CEDICT=await r.json(); toast(`Dictionary loaded — ${CEDICT.length.toLocaleString()} entries 📖`); }
  catch(e){ toast('Could not load the dictionary — check connection'); }
  CEDICT_LOADING=false; dictPaint($('#dictIn').value); }
document.addEventListener('input',e=>{ if(e.target.id==='dictIn') dictPaint(e.target.value); });

/* ---------- words / SRS ---------- */
const ALLWORDS=(window.HSK&&HSK.words?HSK.words:[]).filter(w=>w.w&&w.p);
function WORDLEVEL(){ return curLevel()===1?ALLWORDS.filter(w=>(w.lv||w.h)===1):ALLWORDS; }
function srsTouch(zh,good){ const r=S.srs[zh]=S.srs[zh]||{box:0,due:0};
  r.box=good?Math.min(5,r.box+1):0; r.due=Date.now()+[0,1,2,4,8,16][r.box]*864e5; save(); }
function dueWords(){ const now=Date.now(); return Object.entries(S.srs).filter(([k,v])=>v.due<=now).map(([k])=>k); }
let RV=null;
function paintReviewHome(){ const due=dueWords();
  $('#revSub').textContent=`Level ${curLevel()} · ${due.length} due · ${wordsPracticed()} learning · ${WORDLEVEL().length} words`;
  $('#revRoot').innerHTML=`<div class="card pad center" style="padding:38px 20px">
    <div class="donut" style="width:84px;height:84px"><svg width="84" height="84"><circle cx="42" cy="42" r="34" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="42" cy="42" r="34" fill="none" stroke="var(--ink)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${Math.min(1,wordsPracticed()/60)*213} 213" transform="rotate(-90 42 42)"/></svg><div class="tx" style="font-size:13px">${wordsPracticed()}</div></div>
    <h2 class="s" style="margin:4px 0 0">Review session</h2>
    <div class="note">${due.length?due.length+' words due now':'Nothing due — learn 10 new words'}</div>
    <button class="btn black lg" onclick="startReview()">Start · 10 cards</button></div>`; }
function startReview(){ go('words');
  const due=dueWords(); let q=due.slice(0,10);
  if(q.length<10)q=q.concat(WORDLEVEL().filter(w=>!S.srs[w.w]).slice(0,10-q.length).map(w=>w.w));
  if(!q.length){toast('All caught up 🎉');return;}
  RV={q,i:0,good:0}; rvRound(); }
function rvRound(){ if(RV.i>=RV.q.length)return rvDone();
  const zh=RV.q[RV.i],w=ALLWORDS.find(x=>x.w===zh)||{w:zh,p:'',m:''};
  $('#revRoot').innerHTML=`<div class="note" style="text-align:center">${RV.i+1} / ${RV.q.length}</div>
    <div class="fcstage"><div class="fcard" id="fc" onclick="this.classList.toggle('flip');SFX.flip()">
      <div class="fface"><div class="bigzh">${esc(w.w)}</div><div class="note">tap to flip</div>
        <button class="btn ghost sm" onclick="event.stopPropagation();TTS.speak('${esc(w.w)}')">Hear it</button></div>
      <div class="fface back"><div class="bigzh" style="font-size:38px">${esc(w.w)}</div>
        <div class="bpy">${esc(w.p)}</div><div class="ben">${esc(w.m)}</div></div></div></div>
    <div class="srs"><button class="again" onclick="rvMark(false)">Again</button><button class="good" onclick="rvMark(true)">Got it</button></div>`; }
function rvMark(g){ if(g)SFX.good();else SFX.bad(); srsTouch(RV.q[RV.i],g); if(g)RV.good++; RV.i++; rvRound(); }
function rvDone(){ SFX.complete(); bumpActivity('review');
  $('#revRoot').innerHTML=`<div class="card pad center" style="padding:38px 20px">
    <div class="donut" style="width:84px;height:84px"><svg width="84" height="84"><circle cx="42" cy="42" r="34" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="42" cy="42" r="34" fill="none" stroke="var(--ok)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${213*RV.good/RV.q.length} 213" transform="rotate(-90 42 42)"/></svg><div class="tx" style="font-size:15px">${RV.good}/${RV.q.length}</div></div>
    <h2 class="s" style="margin:4px 0 0">Review complete</h2>
    <div class="note">Counts toward today's goal.</div>
    <div style="display:flex;gap:9px"><button class="btn black" onclick="startReview()">10 more</button><button class="btn ghost" onclick="go(RET)">Done</button></div></div>`; }

/* ---------- writing ---------- */
const HZ={w:null,list:[],i:0,started:false,
  ensure(){ if(!this.started){this.list=shuffle((window.HSK&&HSK.chars?HSK.chars:[]).map(c=>c.c));this.started=true;this.load();} },
  cur(){ return this.list[this.i%this.list.length]; },
  load(){ const ch=this.cur(),meta=(HSK.chars||[]).find(c=>c.c===ch)||{};
    $('#hzPy').textContent=meta.py||'';
    const hostWord=(meta.w&&meta.w[0])?ALLWORDS.find(x=>x.w===meta.w[0]):null;
    $('#hzEn').textContent=hostWord?`${hostWord.w} ${hostWord.p} — ${(hostWord.m||'').split(';')[0]}`:((meta.w&&meta.w[0])?`appears in ${meta.w[0]}`:'');
    $('#hzTarget').innerHTML='';
    const ink=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
    try{ this.w=HanziWriter.create('hzTarget',ch,{width:246,height:246,padding:10,showCharacter:false,showOutline:false,showHintAfterMisses:2,strokeColor:ink,drawingColor:ink,drawingWidth:16,
      onLoadCharDataError:()=>{this.i++;this.load();}});
      this.w.quiz({onComplete:()=>{SFX.complete();toast('Character complete — 好!');bumpActivity('write');setTimeout(()=>this.next(),800);}});
    }catch(e){ $('#hzTarget').innerHTML='<div class="han" style="display:flex;align-items:center;justify-content:center;height:100%;font-size:84px">'+ch+'</div>'; } },
  hint(){ this.w&&this.w.showOutline(); },
  animate(){ const self=this; if(!self.w)return; self.w.showCharacter(); self.w.animateCharacter({onComplete:()=>setTimeout(()=>{self.w.hideCharacter();self.w.quiz({onComplete:()=>{toast('Complete!');bumpActivity('write');setTimeout(()=>self.next(),800);}});},500)}); },
  speak(){ TTS.speak(this.cur()); },
  next(){ this.i++; this.load(); } };

/* ---------- Complete-the-Character game ---------- */
const GAME={lv:1,lesson:1,chars:[],i:0,given:0,wG:null,wQ:null,started:false,busy:false,
  ensure(){ if(!this.started){ this.started=true; this.lv=curLevel(); this.fillLessons(); this.pickLesson(this.firstLesson()); } },
  firstLesson(){ const ll=LESSONS.filter(l=>l.level===this.lv); return ll.length?ll[0].lesson:1; },
  fillLessons(){ $$('#gLevelSeg button').forEach(b=>b.classList.toggle('on',+b.dataset.lv===this.lv));
    const ll=LESSONS.filter(l=>l.level===this.lv);
    $('#gLessonSel').innerHTML=ll.map(l=>'<option value="'+l.lesson+'">Lesson '+l.lesson+' · '+esc(l.title.zh)+' — '+esc(l.title.en)+'</option>').join(''); },
  setLevel(n){ this.lv=n; this.fillLessons(); this.pickLesson(this.firstLesson()); },
  setLesson(n){ this.pickLesson(n); },
  pickLesson(n){ this.lesson=n; $('#gLessonSel').value=String(n);
    const les=LESSONS.find(l=>l.level===this.lv&&l.lesson===n)||{words:[]};
    const set=new Set(); const out=[];
    les.words.forEach(w=>{ for(const c of w.zh){ if(/[一-鿿]/.test(c)&&!set.has(c)){ set.add(c); out.push(c); } } });
    this.chars=out; this.i=0; this.load(); },
  meta(ch){ const m=(window.HSK&&HSK.chars?HSK.chars.find(x=>x.c===ch):null)||{}; let host=null;
    if(m.w&&m.w[0]) host=ALLWORDS.find(x=>x.w===m.w[0]); if(!host) host=ALLWORDS.find(x=>x.w===ch);
    return {py:m.py||(host?host.p:''), en:host?(host.m||'').split(';')[0]:''}; },
  cur(){ return this.chars[this.i%(this.chars.length||1)]; },
  load(){ if(this.busy)return; if(!this.chars.length){ $('#gStage').innerHTML='<div class="note">No characters in this lesson.</div>'; return; }
    const ch=this.cur(); const mt=this.meta(ch);
    $('#gPy').textContent=mt.py||''; $('#gEn').textContent=mt.en||'';
    $('#gProgress').textContent=(this.i%this.chars.length+1)+' / '+this.chars.length+' · Lesson '+this.lesson;
    $('#gGiven').innerHTML=''; $('#gQuiz').innerHTML='';
    if(typeof HanziWriter==='undefined'){ $('#gQuiz').innerHTML='<div class="bigzh han" style="font-size:80px">'+ch+'</div>'; return; }
    this.busy=true;
    const opts={width:250,height:250,padding:10};
    let p; try{ p=HanziWriter.loadCharacterData(ch); }catch(e){ p=null; }
    const fail=()=>{ this.busy=false; this.i++; if(this.i%this.chars.length!==0||this.chars.length===1) this.load(); };
    if(!p||!p.then){ fail(); return; }
    p.then(data=>{ this.busy=false;
      const n=data.strokes.length;
      const ink=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()||'#171a23';
      const acc=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#4f46e5';
      const sl=(a,b)=>({strokes:data.strokes.slice(a,b),medians:data.medians.slice(a,b)});
      // Vary which part the learner completes so they don't get stuck on one side.
      // ~40% of multi-stroke characters: write the FIRST strokes (top/left); otherwise the LAST (bottom/right).
      // Deterministic per character so it stays stable on re-render.
      const writeFirst = n>=4 && (ch.charCodeAt(0)%5 < 2);
      let dataG, dataQ;
      if(writeFirst){ const q=Math.floor(n/2); dataQ=sl(0,q); dataG=sl(q,n); }
      else { const g=Math.floor(n/2); dataG=sl(0,g); dataQ=sl(g,n); }
      this.given=dataG.strokes.length;
      if(dataG.strokes.length>0){
        this.wG=HanziWriter.create('gGiven','G_'+ch,Object.assign({},opts,{showCharacter:true,showOutline:false,strokeColor:ink,
          charDataLoader:(c,onC)=>onC(dataG)}));
      }
      this.wQ=HanziWriter.create('gQuiz','Q_'+ch,Object.assign({},opts,{showCharacter:false,showOutline:false,outlineColor:'#d2d6e2',
        strokeColor:ink,drawingColor:acc,drawingWidth:18,showHintAfterMisses:3,
        charDataLoader:(c,onC)=>onC(dataQ)}));
      this.wQ.quiz({ onCorrectStroke:()=>SFX.pop(), onMistake:()=>SFX.bad(),
        onComplete:()=>{ SFX.complete(); bumpActivity('write'); toast('完成! Character complete'); setTimeout(()=>this.next(),900); } });
    }).catch(fail); },
  outline(){ if(this.wQ)this.wQ.showOutline(); },
  reveal(){ if(this.wQ){ this.wQ.showCharacter(); this.wQ.animateCharacter(); } },
  speak(){ TTS.speak(this.cur()); },
  shuffle(){ if(this.chars.length<2)return; this.chars=shuffle(this.chars.slice()); this.i=0; this.load(); toast('Shuffled 🔀'); },
  skip(){ this.i++; this.load(); },
  next(){ this.i++; this.load(); } };

/* ---------- supabase ---------- */
const Cloud={ sb:null,user:null,t:null,
  cfg(){ const u=store.getItem('jy_sb_url')||BAKED_SB.url,k=store.getItem('jy_sb_key')||BAKED_SB.anon; return (u&&k)?{u,k}:null; },
  init(){ const c=this.cfg(); if(!c||!window.supabase)return;
    try{ this.sb=window.supabase.createClient(c.u,c.k);
      this.sb.auth.onAuthStateChange((_e,s)=>{this.user=(s&&s.user)||null;this.onAuth();});
    }catch(e){} },
  async onAuth(){ if(this.user){ S.name=(this.user.user_metadata&&this.user.user_metadata.full_name)||this.user.email||''; await this.pull(); this.ensureProfile(); }
    save(); paintTop(); paintProfile(); paintHome(); },
  async ensureProfile(){ try{ await this.sb.from('profiles').upsert({id:this.user.id,display_name:S.name,avatar_url:(this.user.user_metadata||{}).avatar_url||null},{onConflict:'id'});}catch(e){} },
  async pull(){ try{ const {data}=await this.sb.from('progress').select('data').eq('user_id',this.user.id).maybeSingle();
      if(data&&data.data&&(data.data.savedAt||0)>(S.savedAt||0)){ S=Object.assign(structuredClone(DEF),data.data); toast('Progress loaded from cloud'); } }catch(e){} },
  push(){ if(!this.sb||!this.user)return; clearTimeout(this.t);
    this.t=setTimeout(async()=>{S.savedAt=Date.now();
      try{ await this.sb.from('progress').upsert({user_id:this.user.id,data:S,updated_at:new Date().toISOString()},{onConflict:'user_id'});}catch(e){} },1200); },
  async google(){ if(!this.sb){toast('Connect Supabase first — see Profile');go('profile');return;}
    await this.sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.href.split('#')[0]}}); },
  async email(){ if(!this.sb){toast('Connect Supabase first — see Profile');go('profile');return;}
    const em=prompt('Email for a magic sign-in link:'); if(!em)return;
    const {error}=await this.sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.href.split('#')[0]}});
    toast(error?('Error: '+error.message):'Magic link sent — check your inbox'); },
  async out(){ if(this.sb)await this.sb.auth.signOut(); this.user=null; paintTop(); paintProfile(); } };
function authClick(){ Cloud.user?go('profile'):Cloud.google(); }
function paintTop(){ const u=Cloud.user;
  $('#tbAuth').textContent=u?(S.name?S.name.split(' ')[0]:'Account'):'Sign in';
  const av=(u&&u.user_metadata&&u.user_metadata.avatar_url)||null;
  const html=av?`<img src="${esc(av)}">`:(S.name?esc(S.name[0].toUpperCase()):'🙂');
  $('#tbAv').innerHTML=html; $('#tbAvM').innerHTML=html; }
function paintProfile(){ $('#pStreak').textContent=streak();
  $('#pActs').textContent=Object.values(S.activity).reduce((a,d)=>a+d.n,0);
  $('#pWords').textContent=wordsPracticed();
  const u=Cloud.user;
  $('#profMail').textContent=u?(u.email||'Signed in'):'Progress is saved on this device';
  $('#authBox').innerHTML=u
    ?`<div style="display:flex;align-items:center;gap:12px"><div class="tb-av" style="width:44px;height:44px">${(u.user_metadata&&u.user_metadata.avatar_url)?`<img src="${esc(u.user_metadata.avatar_url)}">`:'🙂'}</div>
       <div style="flex:1"><b>${esc(S.name||'Learner')}</b><div class="note">${esc(u.email||'')}</div></div>
       <button class="btn ghost sm" onclick="Cloud.out()">Sign out</button></div>`
    :`<div style="display:flex;flex-direction:column;gap:9px">
       <button class="btn black" onclick="Cloud.google()">Continue with Google</button>
       <button class="btn ghost" onclick="Cloud.email()">Email magic link</button>
       <div class="note" style="text-align:center">Sign in to sync your progress across devices — guest mode needs nothing.</div></div>`;
  $('#setPy').checked=!!S.settings.py; $('#setEn').checked=!!S.settings.en; $('#setSpeed').value=String(S.settings.speed||1);
  $('#setSfx').checked=S.settings.sfx!==false; $('#setVib').checked=S.settings.vib!==false;
  const lv=$('#setLevel'); if(lv)lv.value=String(curLevel()); }
// Note: the old saveSb()/saveGem() key-entry handlers were removed — Supabase config
// is baked in via js/config.js and the Gemini key lives server-side behind /api/chat.
document.addEventListener('change',e=>{
  if(e.target.id==='setLevel'){setLevel(+e.target.value);}
  if(e.target.id==='setSfx'){S.settings.sfx=e.target.checked;save();}
  if(e.target.id==='setVib'){S.settings.vib=e.target.checked;save();}
  if(e.target.id==='setPy'){S.settings.py=e.target.checked;save();}
  if(e.target.id==='setEn'){S.settings.en=e.target.checked;save();}
  if(e.target.id==='setVoice'){S.settings.voice=e.target.value;save();}
  if(e.target.id==='setSpeed'){S.settings.speed=+e.target.value;Player.rate=S.settings.speed;save();toast('Voice speed: '+(e.target.selectedOptions[0].textContent));} });

/* ---------- boot ---------- */
buildNav(); applyTheme(); TTS.load(); Cloud.init(); paintTop(); paintHome(); paintLessons(); paintLib(); paintProfile();
go('home');
