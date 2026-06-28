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
 target:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/></svg>',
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
 doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/></svg>',
 talk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a7 7 0 0 1 7 7c0 2.4-1.3 4-3 5v2a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-2c-1.7-1-3-2.6-3-5a7 7 0 0 1 7-7z"/><path d="M9.5 21h5"/></svg>',
 culture:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v2"/><ellipse cx="12" cy="12" rx="6" ry="6.5"/><path d="M8.5 5.7h7M8.5 18.3h7"/><path d="M12 19v2"/></svg>',
 compass:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
 bulb:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.2 1 2.5h6c0-1.3.3-1.8 1-2.5A6 6 0 0 0 12 3z"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg>',
 grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="5" r="1.6"/><circle cx="12" cy="5" r="1.6"/><circle cx="19" cy="5" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/><circle cx="5" cy="19" r="1.6"/><circle cx="12" cy="19" r="1.6"/><circle cx="19" cy="19" r="1.6"/></svg>'
};
function ic(n,s){return I[n]||'';}
$$('.ic[data-ic]').forEach(el=>el.innerHTML=I[el.dataset.ic]||'');

/* ---------- state ---------- */
const DEF={activity:{},srs:{},fixes:[],doneScen:{},missions:{},culture:{},settings:{py:true,en:true,voice:'',theme:'light',speed:1,ptt:true},name:'',xp:0,wk:{k:'',xp:0},questBonus:'',badges:[],freezes:2,onboarded:false,placement:'',milestones:[],profile:{cname:'',country:'',about:''}};
let S=JSON.parse(store.getItem('jiayou2')||'null')||structuredClone(DEF);
S.settings=Object.assign(structuredClone(DEF.settings),S.settings||{});
const save=()=>{store.setItem('jiayou2',JSON.stringify(S));Cloud.push();};

/* ---------- theme ---------- */
function applyTheme(){ document.documentElement.dataset.theme=S.settings.theme;
  const i=S.settings.theme==='dark'?I.sun:I.moon; $('#themeBtn').innerHTML=i; $('#themeBtnM').innerHTML=i; }
function toggleTheme(){ S.settings.theme=S.settings.theme==='dark'?'light':'dark'; save(); applyTheme(); }
$('#themeBtn').onclick=toggleTheme; $('#themeBtnM').onclick=toggleTheme;

function haptic(p){ try{ if(S.settings.vib!==false && navigator.vibrate) navigator.vibrate(p||12); }catch(e){} }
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
  click(){ this.vib(8); if(!this.on())return; this.tone(1300,0.045,'triangle',0.06); },
  flip(){ this.vib(6); if(!this.on())return; this.tone(660,0.07,'sine',0.07,0,880); },
  good(){ this.vib(25); if(!this.on())return; this.tone(523,0.09,'sine',0.10); this.tone(659,0.12,'sine',0.10,0.07); },
  bad(){ this.vib([15,40,15]); if(!this.on())return; this.tone(196,0.16,'square',0.05,0,160); },
  complete(){ this.vib([20,40,20,40,40]); if(!this.on())return; [523,659,784,1047].forEach((f,i)=>this.tone(f,0.14,'sine',0.10,i*0.09)); },
  pop(){ if(!this.on())return; this.tone(880,0.05,'sine',0.06,0,1100); }
};
// Click SFX removed — was annoying on every button tap. SFX.good/bad/complete still
// fire on specific actions (correct answer, level up, etc).

/* ---------- celebration: confetti + full-screen "win" moments ---------- */
const Celebrate={ _q:[], _busy:false,
  reduced(){ try{ return matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } },
  confetti(opts){ if(this.reduced()||!window.confetti)return;
    try{ confetti(Object.assign({particleCount:90,spread:70,startVelocity:42,gravity:0.95,ticks:200,
      origin:{y:0.62},colors:['#ef4444','#f59e0b','#10b981','#3b82f6','#e11d48','#fbbf24']},opts||{})); }catch(e){} },
  // A small celebratory shower for inline wins (lesson finished, drill cleared).
  burst(){ this.confetti({particleCount:70,spread:60});
    if(!this.reduced()&&window.confetti){ setTimeout(()=>this.confetti({particleCount:40,spread:90,startVelocity:30,origin:{x:0.2,y:0.7}}),120);
      setTimeout(()=>this.confetti({particleCount:40,spread:90,startVelocity:30,origin:{x:0.8,y:0.7}}),200); } },
  // Full-screen milestone moment. opts: {icon,title,sub,cta}
  big(opts){ this._q.push(opts||{}); this._drain(); },
  _drain(){ if(this._busy||!this._q.length)return; this._busy=true; const o=this._q.shift();
    let bg=$('#celebrateBg');
    if(!bg){ bg=document.createElement('div'); bg.id='celebrateBg'; bg.className='celebrate-bg'; document.body.appendChild(bg);
      bg.addEventListener('click',e=>{ if(e.target===bg||e.target.classList.contains('cel-cta'))this._close(); }); }
    bg.innerHTML=`<div class="celebrate" role="dialog" aria-live="polite">
        <div class="cel-icon">${o.icon||'🎉'}</div>
        <div class="cel-title">${esc(o.title||'Nice work!')}</div>
        ${o.sub?`<div class="cel-sub">${esc(o.sub)}</div>`:''}
        <button class="cel-cta">${esc(o.cta||'Keep going')}</button>
      </div>`;
    requestAnimationFrame(()=>bg.classList.add('on'));
    SFX.complete(); haptic([20,40,20,40,60]);
    this.confetti({particleCount:120,spread:80,origin:{y:0.5}});
    if(!this.reduced()&&window.confetti){ setTimeout(()=>this.confetti({angle:60,origin:{x:0,y:0.7}}),150);
      setTimeout(()=>this.confetti({angle:120,origin:{x:1,y:0.7}}),250); }
    clearTimeout(this._auto); this._auto=setTimeout(()=>this._close(),6000); },
  _close(){ const bg=$('#celebrateBg'); if(!bg)return; clearTimeout(this._auto);
    bg.classList.remove('on'); this._busy=false;
    setTimeout(()=>{ if(!this._q.length&&bg)bg.innerHTML=''; this._drain(); },260); }
};

/* ---------- milestones: point markers + streak markers (one-time popups) ---------- */
const XP_MILESTONES=[100,300,500,1000,2000,3500,5000,10000];
const STREAK_MILESTONES=[3,7,14,30,60,100,365];
function checkMilestones(){ S.milestones=S.milestones||[];
  const fire=(key,opts)=>{ if(S.milestones.includes(key))return; S.milestones.push(key); save(); Celebrate.big(opts); Track.ev('milestone',{key}); };
  for(const m of XP_MILESTONES){ if((S.xp||0)>=m) fire('xp'+m,{icon:'⭐',title:`${m} XP reached!`,sub:milestoneFlavour(m),cta:'加油 — keep going'}); }
  const st=streak();
  for(const d of STREAK_MILESTONES){ if(st>=d) fire('streak'+d,{icon:d>=30?'🏆':'🔥',title:`${d}-day streak!`,sub:d===7?'A whole week without missing. This is how fluency is built.':`${d} days in a row. You’re unstoppable.`,cta:'Don’t break it'}); }
}
function milestoneFlavour(m){ return m>=5000?'You’re in rare company now.':m>=1000?'Serious progress — you’re really learning Chinese.':m>=500?'Halfway to your first thousand. 太棒了!':m>=300?'You’re building a real habit.':'Your first big milestone. Keep the momentum.'; }

/* ---------- re-engagement notifications (daily practice reminder) ---------- */
// Client-side reminder: requests permission + schedules a daily local notification via the
// service worker (uses the Notification Triggers API on Chromium; degrades gracefully).
// NOTE: fully reliable background push needs Web Push (VAPID) + a server cron — see audit T2.6.
const Notify={ HOUR:19,
  supported(){ return ('Notification' in window); },
  async enable(){ if(!this.supported()){ toast('Notifications aren’t supported on this browser'); return false; }
    let p=Notification.permission;
    if(p==='default'){ try{ p=await Notification.requestPermission(); }catch(e){ p='denied'; } }
    if(p!=='granted'){ S.settings.notify=false; save(); return false; }
    S.settings.notify=true; save(); this.schedule();
    try{ new Notification('JiaYou 加油',{body:"Done! We’ll remind you to practise each day.",icon:'/favicon.svg'}); }catch(e){}
    Track.ev('notify_enable'); return true; },
  disable(){ S.settings.notify=false; save(); this._cancel(); Track.ev('notify_disable'); },
  _nextAt(h){ const d=new Date(); d.setHours(h,0,0,0); if(d.getTime()<=Date.now()+60000)d.setDate(d.getDate()+1); return d.getTime(); },
  async schedule(){ if(!S.settings.notify||!this.supported()||Notification.permission!=='granted')return;
    try{ const reg=await navigator.serviceWorker.getRegistration(); if(!reg||!reg.showNotification)return;
      await this._cancel();
      if('TimestampTrigger' in window){
        await reg.showNotification('Time to practise Chinese 加油',{
          body:"Keep your streak alive — even a few minutes counts.", icon:'/favicon.svg', tag:'jy-daily',
          showTrigger:new TimestampTrigger(this._nextAt(this.HOUR)), data:{url:'/'} }); }
    }catch(e){} },
  async _cancel(){ try{ const reg=await navigator.serviceWorker.getRegistration();
    if(reg&&reg.getNotifications){ const ns=await reg.getNotifications({tag:'jy-daily',includeTriggered:true}); ns.forEach(n=>n.close()); } }catch(e){} }
};
// One-time backfill: mark milestones an existing user has already passed as "seen" so
// they don't all pop at once after this feature ships. Future crossings still celebrate.
function seedMilestones(){ if(S._msSeeded)return; S.milestones=S.milestones||[];
  for(const m of XP_MILESTONES){ if((S.xp||0)>=m && !S.milestones.includes('xp'+m)) S.milestones.push('xp'+m); }
  const st=streak(); for(const d of STREAK_MILESTONES){ if(st>=d && !S.milestones.includes('streak'+d)) S.milestones.push('streak'+d); }
  S._msSeeded=true; save(); }

/* ---------- analytics (PostHog, optional — no-ops if no key) ---------- */
const Track={ ph:null, _q:[], _idData:null,
  async init(){ const c=window.BAKED_PH; if(!c||!c.key)return;
    try{ const m=await import('https://esm.sh/posthog-js@1');
      m.default.init(c.key,{api_host:c.host||'https://us.i.posthog.com',capture_pageview:false,capture_pageleave:true,person_profiles:'identified_only'});
      this.ph=m.default;
      // Apply any identity captured before the SDK finished loading (the timing fix).
      if(this._idData){ try{ this.ph.identify(this._idData[0],this._idData[1]); }catch(e){} }
      const q=this._q; this._q=null; q.forEach(([n,p])=>{try{this.ph.capture(n,p);}catch(e){}}); this.ev('app_open');
    }catch(e){} },
  ev(name,props){ try{ if(this.ph)this.ph.capture(name,props||{}); else if(this._q&&this._q.length<60)this._q.push([name,props||{}]); }catch(e){} },
  // Tie this session to the signed-in user (email + name) so replays/events are
  // attributable. Stored so it still applies if the SDK loads after sign-in.
  id(uid,props){ this._idData=[uid,props||{}]; try{ this.ph&&this.ph.identify(uid,props||{}); }catch(e){} },
  reset(){ this._idData=null; try{ this.ph&&this.ph.reset(); }catch(e){} } };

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
const TTS={voices:[], _best:null,
  load(){if(!window.speechSynthesis)return;this.voices=speechSynthesis.getVoices().filter(v=>/zh|cmn/i.test(v.lang));
    this._best=this.voices.find(v=>v.name===S.settings.voice)||this.voices.find(v=>/Xiaoxiao|Google.*中文|Tingting|普通话|Mandarin/i.test(v.name))||this.voices[0]||null;
    const sel=$('#setVoice');if(sel&&this.voices.length){sel.innerHTML='<option value="">Auto (best Chinese)</option>'+this.voices.map(v=>`<option value="${esc(v.name)}" ${v.name===S.settings.voice?'selected':''}>${esc(v.name)}</option>`).join('');}},
  speak(t,rate=0.85){if(!t)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=rate;u.volume=1.0;
    if(this._best)u.voice=this._best; speechSynthesis.speak(u);
    // Chrome bug: paused queue after tab switch. Force resume.
    if(speechSynthesis.paused)speechSynthesis.resume();}catch(e){}}
};
if(window.speechSynthesis)speechSynthesis.onvoiceschanged=()=>TTS.load();
function sayWord(zh,key){ if(key&&Player.play(key))return; TTS.speak(zh); }
function imgSrc(p){ if(!p)return null; if(window.IMG_MAP&&IMG_MAP[p])return 'data:image/jpeg;base64,'+IMG_MAP[p]; if(window.AUDIO_MAP)return null; return p; }
function unitGroups(u){ return u.groups||[{pre:u.id,img:null,lines:u.dialogue}]; }
let MG=0;
function playLine(pre,i,zh){ if(!Player.play(pre+'_d'+i)) TTS.speak(zh); }
// Slower playback to help beginners follow the pronunciation, then restore normal speed.
function playLineSlow(pre,i,zh){ const r=Player.rate; Player.rate=0.6; if(!Player.play(pre+'_d'+i)) TTS.speak(zh,0.55); Player.rate=r; }

/* ---------- speech recognition ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function listenOnce(onText,onEnd,onInterim){ if(!SR){toast('Voice needs Chrome. Just type your reply instead');onEnd&&onEnd();return null;}
  const r=new SR(); r.lang='zh-CN'; r.interimResults=true; r.maxAlternatives=1; r.continuous=false; let finalT='';
  r.onresult=e=>{ let interim=''; for(let i=e.resultIndex;i<e.results.length;i++){ const res=e.results[i]; if(res.isFinal)finalT+=res[0].transcript; else interim+=res[0].transcript; }
    if(onInterim)onInterim((finalT+interim).trim()); };
  r.onerror=ev=>{ const er=ev&&ev.error; toast(er==='not-allowed'?'Allow microphone access to talk':er==='no-speech'?'Didn\'t hear anything. Try again or type':'Mic unavailable. Type your reply instead'); };
  r.onend=()=>{ const t=finalT.trim(); if(t)onText(t); onEnd&&onEnd(); };
  try{ r.start(); }catch(e){ onEnd&&onEnd(); }
  return r; }

/* ---------- progress ---------- */
const XP_FOR={study:12,lesson:15,dialogue:15,listen:10,roleplay:20,freetalk:20,aitutor:25,review:8,write:10,game:10,mission:30,culture:14};
const DAILY_GOAL=3;
const QUESTS=['listen','roleplay','review'];   // the three daily quests
function xpLevel(xp){ return Math.floor((xp||0)/120)+1; }       // 120 XP per level
function xpInto(xp){ return (xp||0)%120; }                       // XP progress within current level
function weekKey(d){ d=d||new Date(); const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())); const day=(t.getUTCDay()+6)%7; t.setUTCDate(t.getUTCDate()-day+3);
  const first=new Date(Date.UTC(t.getUTCFullYear(),0,4)); const wn=1+Math.round(((t-first)/864e5-3+((first.getUTCDay()+6)%7))/7);
  return t.getUTCFullYear()+'-W'+String(wn).padStart(2,'0'); }
function addWeekXp(n){ const k=weekKey(); if(!S.wk||S.wk.k!==k)S.wk={k,xp:0}; S.wk.xp+=n; }
function bumpActivity(type){const d=todayKey();S.activity[d]=S.activity[d]||{n:0,t:{}};S.activity[d].n++;S.activity[d].t[type]=(S.activity[d].t[type]||0)+1;
  const lvlBefore=xpLevel(S.xp); const gain=XP_FOR[type]||10; S.xp=(S.xp||0)+gain; addWeekXp(gain);
  // Daily-quest bonus: all three quests done today
  const tt=S.activity[d].t; let questDone=false;
  if(QUESTS.every(q=>tt[q]) && S.questBonus!==d){ S.questBonus=d; S.xp+=30; addWeekXp(30); questDone=true; }
  const lvlAfter=xpLevel(S.xp);
  Track.ev('activity',{type,xp:S.xp,streak:streak()});
  save(); pushLeaderboard(); paintHome();
  if(lvlAfter>lvlBefore){ SFX.complete(); toast(`Level ${lvlAfter}! +${gain} XP`); Track.ev('level_up',{level:lvlAfter}); }
  else if(questDone){ SFX.complete(); toast('Daily quests complete! +30 XP'); Track.ev('daily_quests_done'); }
  else if(S.activity[d].n===DAILY_GOAL){ SFX.complete(); toast('Daily goal complete! 加油!'); Track.ev('daily_goal'); }
  checkBadges();
  checkMilestones();
}
/* ---------- achievements / badges ---------- */
const didActivity=t=>S.activity&&Object.values(S.activity).some(d=>d.t&&d.t[t]);
const BADGES=[
  {id:'first',  s:'bdg-sprout', e:'🌱', t:'First steps',        d:'Practise your first word',  ok:()=>wordsPracticed()>=1},
  {id:'words25',s:'bdg-books',  e:'📚', t:'Word collector',     d:'Practise 25 words',         ok:()=>wordsPracticed()>=25},
  {id:'words100',s:'bdg-brain', e:'🧠', t:'Vocabulary master',  d:'Practise 100 words',        ok:()=>wordsPracticed()>=100},
  {id:'streak3',s:'bdg-flame',  e:'🔥', t:'On a roll',          d:'3-day streak',              ok:()=>streak()>=3},
  {id:'streak7',s:'bdg-bolt',   e:'⚡', t:'Unstoppable',        d:'7-day streak',              ok:()=>streak()>=7},
  {id:'streak30',s:'bdg-trophy',e:'🏆', t:'Dedicated',          d:'30-day streak',             ok:()=>streak()>=30},
  {id:'lvl5',   s:'bdg-star',   e:'⭐', t:'Rising star',        d:'Reach Level 5',             ok:()=>xpLevel(S.xp)>=5},
  {id:'lvl10',  s:'bdg-sparkle',e:'🌟', t:'Pro learner',        d:'Reach Level 10',            ok:()=>xpLevel(S.xp)>=10},
  {id:'talk',   s:'bdg-speech', e:'🗣️', t:'First conversation', d:'Talk with the AI tutor',    ok:()=>didActivity('aitutor')},
  {id:'roleplay',s:'bdg-masks', e:'🎭', t:'Role player',        d:'Finish a roleplay',         ok:()=>didActivity('roleplay')},
  {id:'quests', s:'bdg-target', e:'🎯', t:'Quest master',       d:'Finish all daily quests',   ok:()=>!!S.questBonus},
  {id:'write',  s:'bdg-brush',  e:'✍️', t:'Calligrapher',       d:'Write a character',         ok:()=>didActivity('write')},
  {id:'mission1',s:'bdg-speech',e:'🎖️', t:'Mission cleared',    d:'Pass your first AI mission',ok:()=>Object.values(S.missions||{}).some(m=>m&&m.passed)},
  {id:'mission5',s:'bdg-trophy',e:'🥇', t:'Mission master',     d:'Pass 5 AI missions',        ok:()=>Object.values(S.missions||{}).filter(m=>m&&m.passed).length>=5},
  {id:'culture1',s:'bdg-seal',  e:'印', t:'Culture explorer',   d:'Collect your first culture seal', ok:()=>(S.culture&&Object.keys(S.culture).length>=1)},
  {id:'culture5',s:'bdg-seal',  e:'印', t:'Culture buff',       d:'Collect 5 culture seals',   ok:()=>(S.culture&&Object.keys(S.culture).length>=5)},
  {id:'cultureAll',s:'bdg-trophy',e:'文', t:'Cultural passport', d:'Collect every culture seal',ok:()=>(window.CULTURE_TOPICS&&S.culture&&Object.keys(S.culture).length>=window.CULTURE_TOPICS.length)},
];
function badgeProgress(b){ const wp=wordsPracticed(),st=streak(),lv=xpLevel(S.xp),
    mc=Object.values(S.missions||{}).filter(m=>m&&m.passed).length, cu=(S.culture?Object.keys(S.culture).length:0);
  const map={words25:[wp,25],words100:[wp,100],streak3:[st,3],streak7:[st,7],streak30:[st,30],lvl5:[lv,5],lvl10:[lv,10],mission5:[mc,5],culture5:[cu,5]};
  const m=map[b.id]; return m?(Math.min(m[0],m[1])+'/'+m[1]):''; }
function checkBadges(silent){ S.badges=S.badges||[]; const fresh=[];
  for(const b of BADGES){ if(!S.badges.includes(b.id)){ try{ if(b.ok()){ S.badges.push(b.id); fresh.push(b); } }catch(e){} } }
  if(fresh.length){ save(); if(!silent)fresh.forEach(b=>{ SFX.complete(); toast('Badge unlocked: '+b.t); Track.ev('badge',{id:b.id}); }); }
  return fresh; }
// Upsert this user's row into the public weekly leaderboard (debounced).
let _lbT=null;
function pushLeaderboard(){ if(!Cloud.sb||!Cloud.user)return; clearTimeout(_lbT);
  _lbT=setTimeout(async()=>{ try{ const u=Cloud.user; const k=weekKey(); const wxp=(S.wk&&S.wk.k===k)?S.wk.xp:0;
    // Show only a first name on the public board — never an email.
    const dn=(S.name&&!S.name.includes('@'))?S.name.trim().split(/\s+/)[0]:'Learner';
    await Cloud.sb.from('leaderboard').upsert({user_id:u.id,name:dn,avatar:(u.user_metadata||{}).avatar_url||'',xp:S.xp||0,week:k,week_xp:wxp,updated_at:new Date().toISOString()},{onConflict:'user_id'});
  }catch(e){} },1500); }
const dayOK=k=>{const a=S.activity[k];return !!(a&&(a.n>0||a.frozen));};
function streak(){let n=0;const day=864e5;let t=new Date();if(!dayOK(todayKey()))t=new Date(Date.now()-day);
  while(true){const k=t.toISOString().slice(0,10);if(dayOK(k)){n++;t=new Date(t-day);}else break;}return n;}
// Auto-use a streak freeze to cover a single missed day (so one off-day doesn't reset).
function protectStreak(){ const day=864e5;
  if(dayOK(todayKey()))return;                            // already active today
  const y=new Date(Date.now()-day).toISOString().slice(0,10);
  const dby=new Date(Date.now()-2*day).toISOString().slice(0,10);
  if(!dayOK(y) && dayOK(dby) && (S.freezes||0)>0){        // yesterday missed but a streak existed
    S.activity[y]={n:0,t:{},frozen:true}; S.freezes--; save();
    toast('Streak freeze used! Your '+streak()+'-day streak is safe!'); Track.ev('streak_freeze'); } }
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
// One primary surface = the Learn path. Lessons/Essentials/Writing/Culture are folded
// INTO Learn (as path nodes + Explore tiles), keeping the nav to 5 (Hick's/Miller's law).
const NAV=[['home','Learn','home'],['practice','Practice','cards'],['aitalk','AI Tutor','talk'],['dict','Dictionary','dict'],['profile','Profile','user']];
const NAV_MOB=[['home','Learn','home'],['practice','Practice','cards'],['aitalk','Tutor','talk'],['dict','Dictionary','dict'],['profile','Profile','user']];
function buildNav(){ const mk=NAV.map(([v,l,i])=>`<button data-v="${v}" onclick="go('${v}')">${I[i]}<span>${l}</span></button>`).join('');
  const mm=NAV_MOB.map(([v,l,i])=>`<button data-v="${v}" onclick="go('${v}')">${I[i]}<span>${l}</span></button>`).join('');
  $('#menuD').innerHTML=mk; $('#menuM').innerHTML=mm;
  $$('.ml-ic[data-ic]').forEach(el=>{el.innerHTML=I[el.dataset.ic]||'';}); }
function openMore(){ const s=$('#moreSheet'); if(s)s.hidden=false; }
function closeMore(){ const s=$('#moreSheet'); if(s)s.hidden=true; }
let RET='home';
function go(v){ if(v!=='task'&&v!=='aitalk')RET=v; Track.ev('screen',{view:v});
  const map={words:'practice',game:'write'};
  const view=map[v]||v;
  if(v!=='aitalk' && window.AITalk && AITalk.mode==='live') { AITalk.endWithReport(); return; }
  if(v!=='aitalk' && window.AITalk) AITalk.close();
  $$('.view').forEach(x=>x.classList.remove('on')); const el=$('#v-'+view); if(el)el.classList.add('on');
  // Folded views highlight their parent "Learn" tab so the user keeps their bearings.
  const navParent={lessons:'home',write:'home',culture:'home',essentials:'home',task:'home'};
  const hv=navParent[view]||view;
  $$('#menuD button,#menuM button').forEach(b=>b.classList.toggle('on',b.dataset.v===hv));
  if(view==='home'){paintHome();paintLeaderboard();} if(view==='lessons')paintLessons(); if(view==='practice'){paintLib();paintReviewHome();if(v==='words')practiceTab('review');} if(view==='dict'){dictPaint($('#dictIn').value);} if(view==='write'){HZ.ensure();GAME.ensure();if(v==='game')writeTab('complete');} if(view==='culture')Culture.open(); if(view==='essentials')Ess.open(); if(view==='profile')paintProfile(); if(view==='aitalk')AITalk.open();
  window.scrollTo({top:0}); }

/* ---------- dashboard ---------- */
function paintSmartNext(){ const el=$('#smartNext'); if(!el)return;
  if(!Cloud.user){ el.innerHTML=''; return; }
  const due=dueWords().length, fixes=(S.fixes||[]).length, nxt=nextLesson();
  const nextLessonOpen=nxt&&isLessonUnlocked(nxt)&&!S.doneScen[nxt.id];
  let c=null;
  if(due>=5) c={ic:'cards',t:`Review ${due} due word${due===1?'':'s'}`,s:'These are ready for a refresh',go:"startReview()"};
  else if(nextLessonOpen) c={ic:'book',t:`Continue Lesson ${nxt.lesson}`,s:esc(nxt.title.en),go:`openScen('${nxt.id}')`};
  else if(fixes>=1) c={ic:'target',t:`Fix ${fixes} mistake${fixes===1?'':'s'} from your tutor`,s:'Turn errors into knowledge',go:"go('practice');practiceTab('review')"};
  else if(due>=1) c={ic:'cards',t:`Review ${due} word${due===1?'':'s'}`,s:'A quick refresh',go:"startReview('rec')"};
  else { // nothing pressing — rotate between speaking and writing practice
    const wroteToday=(S.activity[todayKey()]||{t:{}}).t.write;
    c=wroteToday
      ? {ic:'talk',t:'Talk with your AI tutor',s:'5 minutes of speaking beats an hour of tapping',go:"go('aitalk')"}
      : {ic:'pen',t:'Practise writing characters',s:'Train your hand — beautiful 汉字 stroke by stroke',go:"go('write')"}; }
  el.innerHTML=`<button class="smartnext" onclick="${c.go}">
    <span class="sn-ic">${I[c.ic]||I.target}</span>
    <span class="sn-tx"><b>${c.t}</b><small>${c.s}</small></span>
    <span class="sn-go">${I.arrow}</span></button>`; }
// A friendly, context-aware greeting from 小李 the tutor — a small chat bubble that
// nudges the right next action (review due / keep streak / come talk).
function paintAiGreet(){ const el=$('#aiGreet'); if(!el)return;
  if(!Cloud.user){ el.innerHTML=''; return; }
  const nm=(S.name&&!S.name.includes('@'))?S.name.split(' ')[0]:'';
  const due=(typeof dueWords==='function'?dueWords().length:0); const st=streak();
  const activeToday=(S.activity[todayKey()]||{n:0}).n>0;
  let msg;
  if(!activeToday && st>=1) msg={zh:'别忘了今天的练习！',py:'Bié wàng le jīntiān de liànxí!',en:`Keep your ${st}-day streak alive — a few minutes is enough.`};
  else if(due>=5) msg={zh:'我们来复习吧！',py:'Wǒmen lái fùxí ba!',en:`You have ${due} words ready to review.`};
  else if(!activeToday) msg={zh:`你好${nm?'，'+nm:''}！`,py:'Nǐ hǎo!',en:'Ready for some Chinese today? Tap to talk with me.'};
  else msg={zh:'做得好！',py:'Zuò de hǎo!',en:'Great work today. Want to practise speaking?'};
  el.innerHTML=`<button class="ai-greet" onclick="go('aitalk')" aria-label="Talk with your AI tutor 小李">
    <span class="siri-orb mini is-idle"></span>
    <span class="ai-greet-bubble"><span class="agz han">${esc(msg.zh)}</span><span class="agp">${esc(msg.py)}</span><span class="age">${esc(msg.en)}</span></span>
    <span class="ai-greet-go">${I.arrow||'→'}</span></button>`; }
function paintHome(){
  const h=new Date().getHours(); const nm=S.name?`, ${S.name.split(' ')[0]}`:'';
  $('#greetSub').textContent=(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+nm+', 加油! You\'ve got this.';
  paintAiGreet();
  paintSmartNext();
  $('#kStreak').innerHTML=`${streak()} <small>days</small>`;
  $('#kWords').innerHTML=`Lv ${xpLevel(S.xp)} <small>${xpInto(S.xp)}/120 XP</small>`;
  const n=Math.min(3,(S.activity[todayKey()]||{n:0}).n);
  $('#donutTx').textContent=`${n}/3`;
  $('#donutArc').setAttribute('stroke-dasharray',`${188.5*n/3} 188.5`);
  $('#goalLbl').textContent=n>=3?'Complete!':'';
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
  const items=[['listen','Listening drill','Lesson '+(nxt?nxt.lesson:1)+': tap the words you hear','ear',0],
               ['roleplay','Roleplay','Lesson '+(nxt?nxt.lesson:1)+': speak or type your side','mic',1],
               ['review','Word review','10 quick flashcards','cards',2]];
  const qd=QUESTS.filter(q=>t[q]).length;
  $('#todayPlan').innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
      <span style="font-size:13.5px;color:var(--mut);font-weight:600">Daily quests</span>
      <span style="font-size:12px;font-weight:700;color:${qd>=3?'var(--ok)':'var(--mut)'}">${qd>=3?'+30 XP 🏅':qd+'/3 · +30 XP bonus'}</span></div>`+
    items.map(([k,b,s,icn],idx)=>`<div class="row"><span class="pic">${I[icn]}</span><span class="pt"><b>${b}</b><span>${s}</span></span>
      ${t[k]?`<span class="done">${I.check} done</span>`:`<button class="btn ghost sm" onclick="PLAN[${idx}]()">Start</button>`}</div>`).join('');
  // the learning path (vertical spine) + explore tiles + daily review ritual
  $$('#pathLevelSeg button').forEach(b=>b.classList.toggle('on',+b.dataset.lv===curLevel()));
  paintPath(); paintExplore(); paintReviewRitual();
  // scenarios strip
  $('#dashScen').innerHTML=SCEN.slice(0,4).map(scCard).join('');
  paintTopNote();
}
async function paintLeaderboard(){ const el=$('#lboard'); if(!el)return;
  if(!Cloud.sb||!Cloud.user){ el.innerHTML='<div class="lb-empty">Sign in to join the weekly leaderboard and compete with classmates.</div>'; return; }
  if(!el.innerHTML)el.innerHTML='<div class="lb-empty">Loading…</div>';
  try{ const k=weekKey(), me=Cloud.user.id;
    const {data}=await Cloud.sb.from('leaderboard').select('user_id,name,avatar,week_xp').eq('week',k).order('week_xp',{ascending:false}).limit(10);
    if(!data||!data.length){ el.innerHTML='<div class="lb-empty">Be the first this week! Earn XP to top the board. 加油</div>'; return; }
    el.innerHTML=data.map((r,i)=>`<div class="lb-row${r.user_id===me?' me':''}">
      <span class="lb-rank r${i+1}">${i+1}</span>
      <span class="tb-av lb-av">${avHtml(r.name,r.avatar)}</span>
      <span class="lb-name">${esc(r.name||'Learner')}${r.user_id===me?' <small>(you)</small>':''}</span>
      <span class="lb-xp">${r.week_xp} XP</span></div>`).join('');
  }catch(e){ el.innerHTML='<div class="lb-empty">Leaderboard unavailable right now.</div>'; } }
function isLessonUnlocked(l){ // Unlock by the lesson's OWN level, so it's correct regardless
  // of which level is currently selected (e.g. the AI Tutor's level toggle).
  const ll=LESSONS.filter(x=>x.level===l.level).sort((a,b)=>a.lesson-b.lesson);
  const i=ll.findIndex(x=>x.id===l.id);
  if(l.level===2 && i===0){ const h1=LESSONS.filter(x=>x.level===1); return h1.every(x=>S.doneScen[x.id]); }
  if(i<=0)return true;
  return !!S.doneScen[ll[i-1].id]; }
function lessonLocked(prevNum){ toast('Finish Lesson '+prevNum+' first to unlock this one.'); }
function lessonCard(l){
  if(!Cloud.user){
    return '<button class="scen guest-lock" onclick="guestLock()">'
     +'<span style="display:flex;align-items:center;gap:9px;margin-bottom:10px"><span class="lesson-num">'+l.lesson+'</span><span class="tile" style="width:38px;height:38px;margin:0;font-size:19px">'+l.emoji+'</span></span>'
     +'<span class="tz han">'+esc(l.title.zh)+'</span><span class="te">'+esc(l.title.en)+'</span>'
     +'<span class="meta">🔒 Sign in to access<span class="go">'+I.arrow+'</span></span></button>'; }
  const done=S.doneScen[l.id];
  if(!isLessonUnlocked(l)){ const ll=levelLessons(); const i=ll.findIndex(x=>x.id===l.id); const prev=ll[i-1];
    return '<button class="scen locked" onclick="lessonLocked('+(prev?prev.lesson:l.lesson-1)+')">'
     +'<span style="display:flex;align-items:center;gap:9px;margin-bottom:10px"><span class="lesson-num">'+l.lesson+'</span><span class="tile" style="width:38px;height:38px;margin:0;font-size:17px">🔒</span></span>'
     +'<span class="tz han">'+esc(l.title.zh)+'</span><span class="te">'+esc(l.title.en)+'</span>'
     +'<span class="meta">Locked · finish Lesson '+(prev?prev.lesson:l.lesson-1)+'<span class="go">'+I.arrow+'</span></span></button>'; }
  return '<button class="scen" onclick="openScen(\''+l.id+'\')">'
   +'<span style="display:flex;align-items:center;gap:9px;margin-bottom:10px"><span class="lesson-num">'+l.lesson+'</span><span class="tile" style="width:38px;height:38px;margin:0;font-size:19px">'+l.emoji+'</span></span>'
   +'<span class="tz han">'+esc(l.title.zh)+'</span><span class="te">'+esc(l.title.en)+'</span>'
   +'<span class="meta">'+(l.groups&&l.groups.length>1?l.groups.length+' dialogues · ':'')+l.words.length+' words '+(done?'<span class="ok">· done ✓</span>':'')+'<span class="go">'+I.arrow+'</span></span></button>'; }
function guestLock(){ openAuth(); }

/* ---------- the learning path (Learn hub) ---------- */
// Rough time estimate, word count and difficulty for a lesson node (audit T2.9).
function lessonEst(l){ const groups=(l.groups&&l.groups.length)||1; const words=(l.words||[]).length;
  const min=Math.max(2,Math.round(groups*1.5+words*0.2));
  const diff=l.level===1?(l.lesson<=5?'Easy':'Medium'):(l.lesson<=5?'Medium':'Harder');
  return {min,words,diff}; }
// One node on the vertical learning path: done / current / open / locked.
function pathNode(l){ const e=lessonEst(l);
  if(!Cloud.user){ return `<button class="path-node guest" onclick="openAuth()">
      <span class="pn-dot">${l.lesson}</span>
      <span class="pn-body"><span class="pn-title"><span class="pn-emoji">${l.emoji}</span><span class="han">${esc(l.title.zh)}</span></span>
        <span class="pn-sub">${esc(l.title.en)}</span>
        <span class="pn-meta">🔒 Sign in to start · ≈${e.min} min</span></span>
      <span class="pn-go">${I.arrow}</span></button>`; }
  const done=S.doneScen[l.id]; const unlocked=isLessonUnlocked(l);
  const nx=nextLesson(); const cur=unlocked&&!done&&!!nx&&l.id===nx.id;
  const cls=done?'done':cur?'current':unlocked?'open':'locked';
  const ll=levelLessons(); const i=ll.findIndex(x=>x.id===l.id); const prev=ll[i-1];
  const onclick=unlocked?`openScen('${l.id}')`:`lessonLocked(${prev?prev.lesson:l.lesson-1})`;
  const status=done?'<span class="pn-badge ok">Done ✓</span>':cur?'<span class="pn-badge cur">Start here</span>':'';
  const dot=done?(I.check||'✓'):(!unlocked?'🔒':l.lesson);
  return `<button class="path-node ${cls}" onclick="${onclick}">
      <span class="pn-dot">${dot}</span>
      <span class="pn-body"><span class="pn-title"><span class="pn-emoji">${l.emoji}</span><span class="han">${esc(l.title.zh)}</span> ${status}</span>
        <span class="pn-sub">${esc(l.title.en)}</span>
        <span class="pn-meta">${unlocked?`≈${e.min} min · ${e.words} words · ${e.diff}`:`Locked · finish Lesson ${prev?prev.lesson:l.lesson-1} first`}</span></span>
      <span class="pn-go">${I.arrow}</span></button>`; }
function paintPath(){ const el=$('#learnPath'); if(!el)return; const ll=levelLessons();
  if(!ll.length){ el.innerHTML='<div class="empty">No lessons in this level yet.</div>'; return; }
  el.innerHTML=ll.map(pathNode).join(''); }
// Explore tiles fold Writing / Culture / Essentials into the Learn hub (not top-level nav).
function paintExplore(){ const el=$('#exploreRow'); if(!el)return;
  const tiles=[['tones','🎵','Tones','Train your ear on the 4 tones','ToneTrainer.start()'],
               ['read','📖','Reading','Short graded stories you can understand','Reader.open()'],
               ['write','✍️','Writing','Trace & complete characters',"go('write')"],
               ['culture','🏮','Culture','Festivals, food & customs',"go('culture')"],
               ['essentials','🧭','Essentials','Numbers, time, money, measure words',"go('essentials')"]];
  el.innerHTML=tiles.map(([id,emo,t,s,act])=>`<button class="explore-tile" onclick="${act}">
      <span class="xt-emoji">${emo}</span><span class="xt-t">${t}</span><span class="xt-s">${esc(s)}</span></button>`).join(''); }
// Daily review ritual banner — surfaces due SRS cards prominently (audit T2.8).
function paintReviewRitual(){ const el=$('#reviewRitual'); if(!el)return;
  if(!Cloud.user){ el.innerHTML=''; return; }
  const due=(typeof dueWords==='function'?dueWords().length:0);
  if(due<1){ el.innerHTML=''; return; }
  el.innerHTML=`<button class="review-ritual" onclick="startReview()">
      <span class="rr-ic">${I.cards||''}</span>
      <span class="rr-tx"><b>${due} word${due===1?'':'s'} ready to review</b><small>2-minute refresh — the fastest way to remember</small></span>
      <span class="rr-go">Review →</span></button>`; }
function paintLessons(){
  $$('#levelSeg button').forEach(b=>b.classList.toggle('on',+b.dataset.lv===curLevel()));
  const guest=!Cloud.user;
  if(guest){ $('#lessonsSub').textContent='Create a free account to unlock all lessons and save your progress.'; }
  else { const done=levelLessons().filter(l=>S.doneScen[l.id]).length;
    $('#lessonsSub').textContent='Level '+curLevel()+' · 15 chapters · '+done+' done. Follow the textbook chapter by chapter.'; }
  const banner=guest?`<div class="guest-banner"><div class="gb-txt"><b>Sign in to access lessons</b><span>New here? Create a free account. Already have one? Sign in.</span></div><button class="btn black" onclick="openAuth()">Sign in / Create account</button></div>`:'';
  $('#lessonGrid').innerHTML=banner+levelLessons().map(lessonCard).join('');
}
const PLAN=[()=>startListen(nextLesson().id),()=>startRole(nextLesson().id),()=>startReview()];
function scCard(s){ const guest=!Cloud.user; return `<button class="scen${guest?' guest-lock':''}" onclick="${guest?'guestLock()':`openScen('${s.id}')`}">
  <span class="tile">${s.emoji}</span>
  <span class="tz han">${esc(s.title.zh)}</span>
  <span class="te">${esc(s.title.en)}</span>
  <span class="meta">${guest?'🔒 Sign in to access':(s.words.length+' words '+(S.doneScen[s.id]?'<span class="ok">· done ✓</span>':''))}<span class="go">${I.arrow}</span></span>
</button>`; }

/* ---------- practice ---------- */
function paintLib(){ const cats={};SCEN.forEach(s=>{(cats[s.cat]=cats[s.cat]||[]).push(s);});
  $('#catList').innerHTML=Object.entries(cats).map(([c,l])=>`<div class="cat-h">${esc(c)}</div><div class="sc-grid">${l.map(scCard).join('')}</div>`).join(''); }
function openScen(id){ const s=findUnit(id); if(!s)return;
  if(!Cloud.user){ openAuth(); return; }
  if(LESSONS.indexOf(s)>=0 && !isLessonUnlocked(s)){ const ll=levelLessons(); const i=ll.findIndex(x=>x.id===s.id); lessonLocked(ll[i-1]?ll[i-1].lesson:s.lesson-1); return; }
  $('#modal').innerHTML=`<button class="mx" onclick="closeModal()">${I.x}</button>
    <h3><span style="font-size:24px">${s.emoji}</span><span class="han">${esc(s.title.zh)}</span>
      <button class="spk-btn" id="titleSpk" onclick="speakTitle('${s.id}')">${I.spk}</button></h3>
    <p class="sub">${s.lesson?('Level '+s.level+' · Lesson '+s.lesson+': '):''}${esc(s.title.py)} · ${esc(s.title.en)}</p>
    <div id="mGroups"></div>
    <button class="btn black lg start-lesson" onclick="LessonFlow.start('${s.id}')">${I.play||''} Start lesson <span class="sl-steps">Dialogue → Listening → Roleplay</span></button>
    <div class="modes-label">Or practise one part on its own</div>
    <div class="modes">
      <button class="mode" onclick="startStudy('${s.id}',MG)">${I.doc}Dialogue</button>
      <button class="mode" onclick="startListen('${s.id}',MG)">${I.ear}Listening</button>
      <button class="mode" onclick="startRole('${s.id}',MG)">${I.mic}Roleplay</button>
    </div>
    ${s.lesson?`<button class="btn ghost lg tutor-practice" onclick="AITalk.launchLesson('${s.id}')">${I.mic||''} Speak this lesson with your tutor — get pronunciation feedback</button>`:''}
    <div class="wl">${s.words.map((w,i)=>`<div class="wl-i" onclick="sayWord('${esc(w.zh)}','${s.id}_w${i}')">
      <span class="z han">${esc(w.zh)}</span><span class="p">${esc(w.py)}</span><span class="e">${esc(w.en)}</span><span class="spk">${I.spk}</span></div>`).join('')}</div>
    ${(s.gp&&s.gp.length)?`<div class="h-row" style="margin:18px 0 8px"><h2 style="font-size:15px;margin:0">Grammar points</h2><span class="pill gold">语言点</span></div>
      <div class="gplist">${s.gp.map(g=>`<div class="gp-i"><div class="gp-t">${esc(g.t)}</div>${g.e?`<div class="gp-e han">${esc(g.e)}</div>`:''}</div>`).join('')}</div>`:''}`;
  MG=0; paintGroups(s); $('#modalBg').classList.add('on'); }
function paintGroups(s){ const gs=unitGroups(s); const el=$('#mGroups'); if(!el)return;
  const img=imgSrc(gs[MG].img);
  el.innerHTML=(gs.length>1?('<div class="gchips">'+gs.map((g,i)=>'<button class="gchip '+(i===MG?'on':'')+'" onclick="MG='+i+';paintGroups(findUnit(\''+s.id+'\'))">Dialogue '+(i+1)+'</button>').join('')+'</div>'):'')
    +(img?'<img class="scene" src="'+img+'" alt="scene" loading="lazy" decoding="async">':''); }
function closeModal(){ $('#modalBg').classList.remove('on'); }
function speakTitle(id){ const s=findUnit(id); if(!s)return; const b=$('#titleSpk'); if(b){b.classList.add('playing');setTimeout(()=>b.classList.remove('playing'),1600);}
  const g0=unitGroups(s)[0];
  const hit=g0.lines.findIndex(d=>d.zh.replace(/[！？。，]/g,'')===s.title.zh.replace(/[！？。，]/g,''));
  if(hit>=0&&Player.play(g0.pre+'_d'+hit))return; TTS.speak(s.title.zh); }

/* ---------- guided lesson flow (Study → Listen → Roleplay → done) ---------- */
// When a learner taps a lesson node we run a single linear flow instead of a menu of
// equal modes. taskDone() is the chaining hook: it advances the flow if one is active,
// otherwise it falls back to the standalone "return to where you were" behaviour.
let _afterTask=null;
function taskDone(){ const f=_afterTask; _afterTask=null; if(f)f(); else go(RET); }
function taskExit(){ _afterTask=null; LessonFlow.active=false; go(RET); }   // X / cancel
const LessonFlow={ active:false, id:null, steps:['study','listen','role'], i:-1,
  start(id){ const s=findUnit(id); if(!s)return;
    if(!Cloud.user){ openAuth(); return; }
    if(LESSONS.indexOf(s)>=0 && !isLessonUnlocked(s)){ const ll=levelLessons(); const k=ll.findIndex(x=>x.id===s.id); lessonLocked(ll[k-1]?ll[k-1].lesson:s.lesson-1); return; }
    closeModal(); this.active=true; this.id=id; this.i=-1; Track.ev('lesson_flow_start',{id}); this.advance(); },
  stepName(i){ return {study:'Dialogue',listen:'Listening',role:'Roleplay'}[this.steps[i]]||''; },
  nextLabel(){ return this.active&&this.i+1<this.steps.length?('Continue · next: '+this.stepName(this.i+1)+' →'):'Continue →'; },
  advance(){ if(!this.active)return; this.i++;
    if(this.i>=this.steps.length){ return this.finish(); }
    const st=this.steps[this.i]; _afterTask=()=>LessonFlow.advance();
    if(st==='study') startStudy(this.id,0);
    else if(st==='listen') startListen(this.id,0);
    else if(st==='role') startRole(this.id,0); },
  finish(){ const s=findUnit(this.id); this.active=false; _afterTask=null;
    if(s){ S.doneScen[s.id]=true; save(); }
    Track.ev('lesson_flow_done',{id:this.id});
    Celebrate.big({icon:'🎉',title:'Lesson complete!',sub:s&&s.title?('You finished “'+s.title.en+'”. The next lesson is unlocked.'):'Great work — next lesson unlocked.',cta:'Continue'});
    go('home'); } };
/* ---------- task host ---------- */
function taskShell(title,inner){ closeModal(); go('task');
  $('#taskRoot').innerHTML=`<div class="task-top"><button class="x" onclick="taskExit()">${I.x}</button>
    <span class="t">${esc(title)}</span><div class="bar"><i id="taskProg" style="width:0%"></i></div></div>${inner}`; }
function setProg(p){ const el=$('#taskProg'); if(el)el.style.width=(p*100)+'%'; }
function burst(){ Celebrate.burst(); }

/* ---------- listening ---------- */
let LD=null;
function startListen(id,g){ const s=findUnit(id); const grp=unitGroups(s)[g||0];
  LD={s,grp,i:0,score:0,total:grp.lines.length};
  taskShell(`Listening · ${s.title.en}`,`<div id="ldRoot"></div>`); ldRound(); }
function ldRound(){ const {s,grp,i}=LD; if(i>=grp.lines.length)return ldDone();
  setProg(i/grp.lines.length);
  const line=grp.lines[i];
  const inWords=s.words.filter(w=>line.zh.includes(w.zh));
  const distract=shuffle(s.words.filter(w=>!line.zh.includes(w.zh))).slice(0,Math.max(2,6-inWords.length));
  const chips=shuffle([...inWords.map(w=>({...w,ok:true})),...distract.map(w=>({...w,ok:false}))]);
  $('#ldRoot').innerHTML=`<div class="center" style="padding:14px 0 4px">
      <button class="orb" id="ldPlay">${I.play}</button>
      <div class="speed"><button class="btn ghost sm" data-r="0.7">Slow</button><button class="btn ghost sm" data-r="1">Normal</button></div>
      <div class="note">Tap the words you hear. ${inWords.length} correct</div></div>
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
    $('#ldFb').innerHTML=perfect?'Perfect! 很好!':`Answer: <span class="han">${esc(line.zh)}</span> · ${esc(line.en)}`;
    $('#ldCheck').textContent=(LD.i<grp.lines.length-1)?'Next →':'Finish';
    $('#ldCheck').onclick=()=>{LD.i++;ldRound();}; };
}
function ldDone(){ setProg(1); SFX.complete(); Celebrate.burst(); bumpActivity('listen'); S.doneScen[LD.s.id]=true; save();
  $('#ldRoot').innerHTML=`<div class="center" style="padding:40px 0">
    <div class="donut" style="width:90px;height:90px"><svg width="90" height="90"><circle cx="45" cy="45" r="37" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="45" cy="45" r="37" fill="none" stroke="var(--ok)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${232*LD.score/LD.total} 232" transform="rotate(-90 45 45)"/></svg><div class="tx" style="font-size:17px">${LD.score}/${LD.total}</div></div>
    <h2 class="s" style="margin:6px 0 0">Listening complete</h2>
    <div class="note">It counts toward today's goal.</div>
    <div style="display:flex;gap:9px;margin-top:8px">${LessonFlow.active
      ?`<button class="btn black lg" onclick="taskDone()">${esc(LessonFlow.nextLabel())}</button>`
      :`<button class="btn black" onclick="startRole('${LD.s.id}')">Try the roleplay</button><button class="btn ghost" onclick="go(RET)">Done</button>`}</div></div>`; }

/* ---------- dialogue study ---------- */
function startStudy(id,g){ const s=findUnit(id); const gs=unitGroups(s); const gi=Math.max(0,Math.min((g||0),gs.length-1)); const grp=gs[gi];
  const sceneImg=imgSrc(grp.img); const multi=gs.length>1;
  const topNav=multi?`<div class="dlg-nav">
      <button class="dlg-arrow" ${gi===0?'disabled':''} onclick="startStudy('${id}',${gi-1})">${I.arrowL} Back</button>
      <span class="dlg-pos">Dialogue ${gi+1} / ${gs.length}</span>
      <button class="dlg-arrow" ${gi===gs.length-1?'disabled':''} onclick="startStudy('${id}',${gi+1})">Next ${I.arrow}</button>
    </div>`:'';
  const lastG=gi===gs.length-1;
  const flowCont=`<button class="btn black lg" onclick="bumpActivity('study');taskDone()">${esc(LessonFlow.nextLabel())}</button>`;
  const bottom=`<div class="task-cta">`+(LessonFlow.active
    ? ((multi&&!lastG)?`<button class="btn ghost" onclick="startStudy('${id}',${gi+1})">Next dialogue ${I.arrow}</button>`+flowCont : flowCont)
    : (multi&&!lastG
      ?`<button class="btn black lg" onclick="bumpActivity('study');startStudy('${id}',${gi+1})">Next dialogue ${I.arrow}</button><button class="btn ghost" onclick="bumpActivity('study');toast('Dialogue studied');go(RET)">Done</button>`
      :`<button class="btn black lg" onclick="bumpActivity('study');toast('Dialogue studied');go(RET)">Done studying</button>`))+`</div>`;
  taskShell(`Dialogue · ${s.title.en}`,topNav+(sceneImg?`<img class="scene-sm" src="${sceneImg}" alt="scene" loading="lazy" decoding="async">`:'')+`<div class="chat" style="min-height:unset">${grp.lines.map((d,i)=>`
    <div class="msg ${d.r==='A'?'a':'b'}"><div class="zh">${esc(d.zh)}</div>
      ${S.settings.py?`<div class="py">${esc(d.py)}</div>`:''}${S.settings.en?`<div class="en">${esc(d.en)}</div>`:''}
      <div class="pl"><button onclick="playLine('${grp.pre}',${i},'${esc(d.zh)}')">${I.play} Play</button><button onclick="playLineSlow('${grp.pre}',${i},'${esc(d.zh)}')">${I.play} Slow</button></div></div>`).join('')}</div>`+bottom);
  setProg((gi+1)/gs.length); }

/* ---------- roleplay ---------- */
let RP=null;
function startRole(id,g){ const s=findUnit(id); const grp=unitGroups(s)[g||0]; RP={s,grp,lines:grp.lines,pre:grp.pre,step:0,tries:0,wait:false};
  const ai=` · <button class="hint" style="border-style:solid" onclick="startFree('${s.id}')">Free talk (AI)</button>`;
  taskShell(`Roleplay · ${s.title.en}`,`
    <div class="sysline">You're the learner. Reply by voice or typing. Pinyin or characters both work.${ai}</div>
    <div class="chat" id="rpChat"></div>
    <div class="hints" id="rpHints"></div>
    <div class="composer">
      <button class="cbtn" id="rpMic">${I.mic}</button>
      <input id="rpIn" placeholder="Say it in Chinese…" autocomplete="off">
      <button class="cbtn send" id="rpSend">${I.send}</button>
    </div>`);
  $('#rpSend').onclick=()=>rpUser($('#rpIn').value);
  $('#rpIn').addEventListener('keydown',e=>{if(e.key==='Enter')rpUser($('#rpIn').value);});
  $('#rpMic').onclick=()=>{const b=$('#rpMic'); if(b.classList.contains('rec'))return; b.classList.add('rec'); const inp=$('#rpIn'); inp.placeholder='Listening… (or type)';
    listenOnce(t=>{inp.value=t;rpUser(t);},()=>{b.classList.remove('rec');inp.placeholder='Say it in Chinese…';},t=>{inp.value=t;});};
  Track.ev('roleplay_start',{id:s.id}); rpAdvance(); }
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
    if(good){ SFX.good(); rpSys('<b style="color:var(--ok)">Great! 很好!</b> Model answer:'); rpMsg('A',t,RP.pre,RP.step);
      if(!Player.play(`${RP.pre}_d${RP.step}`))TTS.speak(t.zh);
      RP.s.words.forEach(w=>{if(t.zh.includes(w.zh))srsTouch(w.zh,true);});
      RP.step++;RP.tries=0;RP.wait=false;setTimeout(rpAdvance,850); }
    else{ RP.tries++;RP.wait=false;
      if(RP.tries>=2){ rpSys('Close! Here\'s the model answer. Listen and repeat:'); rpMsg('A',t,RP.pre,RP.step);
        if(!Player.play(`${RP.pre}_d${RP.step}`))TTS.speak(t.zh); RP.step++;RP.tries=0;setTimeout(rpAdvance,1100); }
      else rpSys(`Almost! Try again. Hint: <b>${esc(t.hint||t.py)}</b>`); } },380); }
function rpDone(){ setProg(1); SFX.complete(); Track.ev('roleplay_done',{id:RP.s.id}); bumpActivity('roleplay'); S.doneScen[RP.s.id]=true; save();
  rpSys('<b>Scenario complete! 加油!</b>'); Celebrate.burst();
  const d=document.createElement('div');d.style.cssText='display:flex;gap:9px;justify-content:center;padding:10px 0';
  d.innerHTML=LessonFlow.active
    ?`<button class="btn black" onclick="taskDone()">Finish lesson 🎉</button>`
    :`<button class="btn black" onclick="go(RET)">Done</button><button class="btn ghost" onclick="startListen('${RP.s.id}')">Listening drill</button>`;
  $('#rpChat').appendChild(d); }

/* ---------- free talk (AI via /api/chat server proxy) ---------- */
let FT=null;
function startFree(id){ const s=findUnit(id);
  if(!Cloud.user){ openAuth(); return; }
  FT={s,hist:[],busy:false};
  taskShell(`Free talk · ${s.title.en}`,`
    <div class="sysline">Open AI conversation, powered by your tutor's AI. HSK 1-2 level.</div>
    <div class="chat" id="rpChat"></div>
    <div class="composer">
      <button class="cbtn" id="rpMic">${I.mic}</button>
      <input id="rpIn" placeholder="Say it in Chinese…" autocomplete="off">
      <button class="cbtn send" id="rpSend">${I.send}</button>
    </div>`);
  $('#rpSend').onclick=()=>ftUser($('#rpIn').value);
  $('#rpIn').addEventListener('keydown',e=>{if(e.key==='Enter')ftUser($('#rpIn').value);});
  $('#rpMic').onclick=()=>{const b=$('#rpMic'); if(b.classList.contains('rec'))return; b.classList.add('rec'); const inp=$('#rpIn'); inp.placeholder='Listening… (or type)';
    listenOnce(t=>{inp.value=t;ftUser(t);},()=>{b.classList.remove('rec');inp.placeholder='Say it in Chinese…';},t=>{inp.value=t;});};
  Track.ev('freetalk_start',{id:s.id}); setProg(.5); ftAI(`(start) Greet the learner and open the scenario "${s.title.en}" with one short question.`); }
function ftUser(t){ t=(t||'').trim(); if(!t||FT.busy)return; $('#rpIn').value=''; rpMsg('B',{zh:t}); ftAI(t); }
// Build headers for /api/chat. The server requires a logged-in Supabase user,
// so we attach the current access token as a Bearer credential when available.
async function aiHeaders(){ const h={'Content-Type':'application/json'};
  try{ if(Cloud.sb){ const {data}=await Cloud.sb.auth.getSession();
    const t=data&&data.session&&data.session.access_token; if(t)h['Authorization']='Bearer '+t; } }catch(e){}
  return h; }
async function ftAI(userText){ FT.busy=true; rpSys('<i>thinking…</i>');
  FT.hist.push({role:'user',parts:[{text:userText}]});
  const sys=`You are 小李, a warm Mandarin tutor for an HSK 1-2 beginner. Scenario: ${FT.s.title.en}. RULES: reply with ONE short simplified-Chinese sentence (max ~12 characters) using ONLY HSK1-2 vocabulary, then pinyin, then a short English gloss. If the learner errs, first show the corrected sentence. Always end with a simple question. Format exactly (do NOT use markdown bolding like **ZH**):\nZH: ...\nPY: ...\nEN: ...`;
  // All AI calls go through our server proxy (/api/chat) — the Gemini key
  // lives only on the server and is never exposed to the browser.
  let out=null;
  try{
    const r=await fetch('/api/chat',{
      method:'POST',
      headers:await aiHeaders(),
      body:JSON.stringify({system:sys,contents:FT.hist.slice(-12)}),
    });
    if(r.ok){ const j=await r.json(); out=j.text||''; }
  }catch(e){ out=null; }
  $$('#rpChat .sysline').forEach(x=>{if(x.innerHTML.includes('thinking'))x.remove();});
  if(!out){ rpSys('AI is unavailable right now. Scripted roleplay always works.'); FT.busy=false; return; }
  FT.hist.push({role:'model',parts:[{text:out}]});
  const cleanOut = out.replace(/\*\*/g, '').replace(/\*/g, '').trim();
  const zh=((cleanOut.match(/ZH[:：]\s*(.+)/i)||[])[1]||cleanOut.split('\n')[0]).trim();
  const py=((cleanOut.match(/PY[:：]\s*(.+)/i)||[])[1]||'').trim();
  const en=((cleanOut.match(/EN[:：]\s*(.+)/i)||[])[1]||'').trim();
  rpMsg('A',{zh,py,en}); TTS.speak(zh); FT.busy=false; }

/* ---------- Conversation Missions (graded AI scenarios) ---------- */
let MISSION=null;
function missionList(){ return SCEN; }
function missionPassed(id){ return !!(S.missions&&S.missions[id]&&S.missions[id].passed); }
function missionUnlocked(i){ const l=missionList(); return i<=0 || missionPassed(l[i-1].id); }
function missionBrief(s){ return `Have a short conversation to ${s.title.en.toLowerCase()}. Reply in Chinese, use the words below, and reach the goal to pass.`; }
function startMission(id){ const s=findUnit(id); if(!s)return;
  if(!Cloud.user){ openAuth(); return; }
  const words=(s.words||[]).map(w=>w.zh);
  MISSION={s,goal:s.title.en,words,hist:[],busy:false,turns:0};
  const chips=(s.words||[]).slice(0,8).map(w=>`<span class="mw">${esc(w.zh)}<i>${esc(w.py)}</i></span>`).join('');
  taskShell(`Mission · ${s.title.en}`,`
    <div class="mgoal"><div class="mgoal-h">🎯 Mission</div><div class="mgoal-t">${esc(missionBrief(s))}</div>
      <div class="mwords">${chips}</div></div>
    <div class="chat" id="rpChat"></div>
    <div class="composer">
      <button class="cbtn" id="rpMic">${I.mic}</button>
      <input id="rpIn" placeholder="Reply in Chinese…" autocomplete="off">
      <button class="cbtn send" id="rpSend">${I.send}</button>
    </div>
    <div class="task-cta"><button class="btn black" id="mFinish" onclick="gradeMission()">✅ Finish &amp; check</button></div>`);
  $('#rpSend').onclick=()=>missionUser($('#rpIn').value);
  $('#rpIn').addEventListener('keydown',e=>{if(e.key==='Enter')missionUser($('#rpIn').value);});
  $('#rpMic').onclick=()=>{const b=$('#rpMic'); if(b.classList.contains('rec'))return; b.classList.add('rec'); const inp=$('#rpIn'); inp.placeholder='Listening… (or type)';
    listenOnce(t=>{inp.value=t;missionUser(t);},()=>{b.classList.remove('rec');inp.placeholder='Reply in Chinese…';},t=>{inp.value=t;});};
  Track.ev('mission_start',{id:s.id}); setProg(.1);
  missionAI('(start) Greet the learner in character for this scenario and open with one short, simple question to begin the task.'); }
function missionUser(t){ t=(t||'').trim(); if(!t||!MISSION||MISSION.busy)return; $('#rpIn').value=''; rpMsg('B',{zh:t}); MISSION.turns++; setProg(Math.min(.9,.1+MISSION.turns*0.15)); missionAI(t); }
async function missionAI(userText){ MISSION.busy=true; rpSys('<i>thinking…</i>'); MISSION.hist.push({role:'user',parts:[{text:userText}]});
  const sys=`You are 小李, a warm Mandarin tutor running a guided MISSION for an English-speaking HSK 1-2 beginner. Mission goal: ${MISSION.goal}. Play the role for the scenario (shopkeeper, waiter, etc.). Words to practise: ${MISSION.words.join(' ')}. Guide them step by step to complete the goal. RULES: reply with ONE short simplified-Chinese sentence (HSK 1-2 only, max ~12 characters), then pinyin, then a short English gloss. If they make a mistake, gently show the corrected sentence. Keep nudging toward the goal; end with a simple question. Format exactly (no markdown):\nZH: ...\nPY: ...\nEN: ...`;
  let out=null; try{ const r=await fetch('/api/chat',{method:'POST',headers:await aiHeaders(),body:JSON.stringify({system:sys,contents:MISSION.hist.slice(-12)})}); if(r.ok){const j=await r.json();out=j.text||'';} }catch(e){}
  $$('#rpChat .sysline').forEach(x=>{if(x.innerHTML.includes('thinking'))x.remove();});
  if(!out){ rpSys('AI is unavailable right now. Try again in a moment.'); MISSION.busy=false; return; }
  MISSION.hist.push({role:'model',parts:[{text:out}]});
  const c=out.replace(/\*+/g,'').trim();
  const zh=((c.match(/ZH[:：]\s*(.+)/i)||[])[1]||c.split('\n')[0]).trim();
  const py=((c.match(/PY[:：]\s*(.+)/i)||[])[1]||'').trim();
  const en=((c.match(/EN[:：]\s*(.+)/i)||[])[1]||'').trim();
  rpMsg('A',{zh,py,en}); TTS.speak(zh); MISSION.busy=false; }
async function gradeMission(){ if(!MISSION)return;
  const userTurns=MISSION.hist.filter(h=>h.role==='user').length-1;  // exclude the (start) trigger
  if(userTurns<2){ toast('Say a bit more first. Have a short chat, then finish.'); return; }
  const btn=$('#mFinish'); if(btn){btn.disabled=true;btn.textContent='Checking…';}
  rpSys('<i>Checking your conversation…</i>');
  const transcript=MISSION.hist.slice(1).map(h=>{const t=(h.parts&&h.parts[0]&&h.parts[0].text)||''; return (h.role==='user'?'Learner: ':'Tutor: ')+t;}).join('\n').slice(0,3000);
  const sys=`You grade a short Mandarin practice conversation for an English-speaking HSK 1-2 BEGINNER. Be encouraging and lenient — they are still learning; do NOT require perfection. They PASS if they made a genuine effort in Mandarin and broadly accomplished the goal. GOAL: ${MISSION.goal}. TARGET WORDS: ${MISSION.words.join(' ')}. Reply with ONLY compact JSON, no markdown, no extra text: {"pass":true or false,"score":0-100,"used":["汉字"],"feedback":"one short encouraging sentence in English"}`;
  let v=null;
  try{ const r=await fetch('/api/chat',{method:'POST',headers:await aiHeaders(),body:JSON.stringify({system:sys,contents:[{role:'user',parts:[{text:transcript}]}]})});
    if(r.ok){ const j=await r.json(); const m=(j.text||'').match(/\{[\s\S]*\}/); if(m)v=JSON.parse(m[0]); } }catch(e){}
  $$('#rpChat .sysline').forEach(x=>{if(x.innerHTML.includes('Checking'))x.remove();});
  if(!v){ v={pass:userTurns>=3, score:userTurns>=3?70:55, used:[], feedback:userTurns>=3?'Nice effort! You kept the conversation going.':'Have a little more conversation, then try again.'}; }
  missionResult(v); }
function missionResult(v){ const s=MISSION.s, pass=!!v.pass; Track.ev('mission_done',{id:s.id,pass,score:v.score});
  if(pass){ if(!missionPassed(s.id)){ S.missions[s.id]={passed:true,score:v.score||0,date:todayKey()}; S.doneScen[s.id]=true; bumpActivity('mission'); checkBadges(); } save(); SFX.complete(); }
  const li=missionList(); const next=li[li.findIndex(m=>m.id===s.id)+1];
  const medal=(window.BADGE_SVG&&window.BADGE_SVG['bdg-trophy'])||'';
  $('#taskRoot').innerHTML=`<div class="task-top"><button class="x" onclick="go('missions')">${I.x}</button><span class="t">Mission result</span><div class="bar"><i style="width:100%"></i></div></div>
    <div class="mresult ${pass?'pass':'fail'}">
      <div class="mres-badge">${pass?(medal?`<span class="bsvg" style="width:104px;height:104px;margin:0 auto;display:block">${medal}</span>`:'🏆'):'💪'}</div>
      <h2>${pass?'Mission complete! 太棒了!':'Almost there!'}</h2>
      <div class="mres-score">${pass?('+'+(XP_FOR.mission||30)+' XP · score '+(v.score||0)+'/100'):'Keep going, you will get it!'}</div>
      <p class="mres-fb">${esc(v.feedback||'')}</p>
      <div class="mres-btns">${pass&&next?`<button class="btn black" onclick="startMission('${next.id}')">Next mission →</button>`:''}
        <button class="btn ghost" onclick="startMission('${s.id}')">${pass?'Replay':'Try again'}</button>
        <button class="btn ghost" onclick="go('missions')">All missions</button></div>
    </div>`; }
function paintMissions(){ const el=$('#missionGrid'); if(!el)return; const list=missionList();
  if(!Cloud.user){ $('#missionsSub').textContent='Sign in to start AI missions.'; }
  const passed=list.filter(m=>missionPassed(m.id)).length;
  if(Cloud.user)$('#missionsSub').textContent=`${passed}/${list.length} passed · talk your way through real scenarios with your AI tutor`;
  el.innerHTML=list.map((m,i)=>{ const done=missionPassed(m.id), open=missionUnlocked(i);
    if(!open) return `<button class="scen locked" onclick="toast('🔒 Pass the previous mission to unlock this one.')"><span class="tile" style="font-size:18px">🔒</span><span class="tz han">${esc(m.title.zh)}</span><span class="te">${esc(m.title.en)}</span><span class="meta">Locked<span class="go">${I.arrow}</span></span></button>`;
    return `<button class="scen mission${done?' done':''}" onclick="startMission('${m.id}')"><span class="tile">${m.emoji}</span><span class="tz han">${esc(m.title.zh)}</span><span class="te">${esc(m.title.en)}</span><span class="meta">${done?'<span class="ok">Passed ✓</span>':'Start →'}<span class="go">${I.arrow}</span></span></button>`;
  }).join(''); }

/* ---------- dictionary (built-in words + public CC-CEDICT) ---------- */
let lastDictQuery='',dictSearchTimeout=null;
function practiceTab(m){ const tabs={scenarios:'ptScenarios',review:'ptReview',speak:'ptSpeak'};
  Object.entries(tabs).forEach(([k,id])=>{const e=$('#'+id);if(e)e.style.display=k===m?'':'none';});
  $$('#practiceTabs .vtab').forEach(b=>b.classList.toggle('on',b.dataset.pt===m));
  const t=$('#practiceTitle'),sub=$('#practiceSub');
  if(m==='review'){if(t)t.textContent='Word Review';if(sub)sub.textContent="Spaced review of your level's word list.";paintReviewHome();}
  else if(m==='speak'){if(t)t.textContent='Speaking';if(sub)sub.textContent='Hear it, then say it back. Build the muscle memory.';SPK.start();}
  else{if(t)t.textContent='Practice';if(sub)sub.textContent='Bonus everyday scenarios. Level 1-2 vocabulary only.';} }
// Repeat-after-me pronunciation drill. Each phrase is said TWICE to lock it in
// (active repetition is how pronunciation sticks), with a slow-playback option.
const SPK={ pool:[], i:0, reps:0, TARGET:2,
  _pool(){ const phr=(window.ESSENTIALS||[]).flatMap(t=>(t.rows||[]).filter(r=>r.z&&r.z.length<=6));
    const words=(WORDLEVEL()||[]).filter(w=>w.w&&w.w.length<=4).map(w=>({z:w.w,p:w.p||'',e:(w.m||'').split(';')[0]}));
    return shuffle(phr.concat(words)).slice(0,40); },
  start(){ this.pool=this._pool(); this.i=0; this.reps=0; this.render(); },
  cur(){ return this.pool[this.i%(this.pool.length||1)]; },
  render(){ const root=$('#spkRoot'); if(!root)return; const c=this.cur(); if(!c){root.innerHTML='<div class="empty">No phrases yet.</div>';return;}
    const dots=Array.from({length:this.TARGET},(_,k)=>`<i class="spk-dot${k<this.reps?' on':''}"></i>`).join('');
    root.innerHTML=`<div class="card pad center spk-card">
      <div class="spk-prog">${(this.i%this.pool.length)+1} / ${this.pool.length}</div>
      <div class="spk-zh han">${esc(c.z)}</div><div class="spk-py">${esc(c.p)}</div><div class="spk-en">${esc(c.e)}</div>
      <div class="spk-reps" title="Say it ${this.TARGET} times">${dots}</div>
      <div class="spk-hearrow">
        <button class="btn ghost sm" onclick="SPK.hear()">${I.spk}Hear it</button>
        <button class="btn ghost sm" onclick="SPK.hear(true)">${I.spk}Slowly</button></div>
      <button class="btn black lg" id="spkRec" onclick="SPK.rec()">${I.mic}Say it</button>
      <div class="spk-fb" id="spkFb"></div>
      <button class="btn ghost sm" onclick="SPK.next()">Skip →</button></div>`; },
  hear(slow){ TTS.speak(this.cur().z, slow?0.55:0.85); },
  rec(){ const c=this.cur(); const btn=$('#spkRec'), fb=$('#spkFb');
    if(!SR){ this._fallback(); return; }
    if(btn){btn.innerHTML=I.mic+'Listening…';btn.disabled=true;} if(fb){fb.textContent='';fb.className='spk-fb';}
    let got='';
    listenOnce(t=>{got=(t||'').trim();},()=>{ if(btn){btn.innerHTML=I.mic+'Say it';btn.disabled=false;}
      const ok=got&&(got.includes(c.z)||c.z.includes(got)||norm(got)===norm(c.z));
      if(ok){ this._good(); }
      else if(got){ if(fb){fb.textContent='Heard "'+got+'". Try again.';fb.className='spk-fb wrong';} }
      else { this._fallback(); } },null); },
  _good(){ this.reps++; SFX.good();
    const last=this.reps>=this.TARGET; const fb=$('#spkFb');
    if(fb){ fb.textContent=last?'Perfect — you’ve got it! 很好':'Nice! One more time to lock it in…'; fb.className='spk-fb correct'; }
    const dts=$$('.spk-dot'); if(dts[this.reps-1])dts[this.reps-1].classList.add('on');
    if(last){ bumpActivity('study'); setTimeout(()=>this.next(),1100); }
    else { setTimeout(()=>{ const b=$('#spkRec'); if(b)b.innerHTML=I.mic+'Say it again'; },300); } },
  _fallback(){ const fb=$('#spkFb'); if(fb){ fb.className='spk-fb'; fb.innerHTML='<div class="ob-fb-msg">Could not hear you clearly.</div><button class="btn ghost sm" onclick="SPK.selfOk()">I said it</button>'; } },
  selfOk(){ this._good(); },
  next(){ this.i++; this.reps=0; this.render(); } };

/* ---------- tone trainer: hear a tone, identify it, 3-in-a-row to master ---------- */
const ToneTrainer={
  CONTOUR:{1:'M6 13 L66 13',2:'M6 27 L66 7',3:'M6 9 C22 30,46 30,66 13',4:'M6 7 L66 27'},
  NAMES:['','1st · high & flat','2nd · rising','3rd · dip then rise','4th · sharp fall'],
  POOL:[{t:['妈','麻','马','骂'],g:['mother','hemp','horse','scold']},
        {t:['衣','姨','椅','意'],g:['clothes','aunt','chair','meaning']},
        {t:['夫','服','斧','父'],g:['husband','clothes','axe','father']},
        {t:['汤','糖','躺','烫'],g:['soup','sugar','lie down','scald']}],
  i:0, streak:0, ans:0, cur:null,
  start(){ this.streak=0; taskShell('Tone trainer · 声调',`<div id="ttRoot"></div>`); this.round(); Track.ev('tone_trainer_start'); },
  round(){ const set=this.POOL[Math.floor(Math.random()*this.POOL.length)]; const tone=1+Math.floor(Math.random()*4);
    this.ans=tone; this.cur={set,tone}; const root=$('#ttRoot'); if(!root)return;
    setProg(this.streak/3);
    root.innerHTML=`<div class="tt-wrap">
      <div class="tt-streak">${'●'.repeat(this.streak)}${'○'.repeat(Math.max(0,3-this.streak))}<span>${this.streak}/3 in a row</span></div>
      <button class="tt-play" onclick="ToneTrainer.play()">${I.spk||'▶'} Hear the tone</button>
      <div class="tt-q">Which tone did you hear?</div>
      <div class="tt-opts">${[1,2,3,4].map(n=>`<button class="tt-opt" data-n="${n}" onclick="ToneTrainer.pick(${n})">
         <svg viewBox="0 0 72 34" aria-hidden="true"><path d="${this.CONTOUR[n]}"/></svg><span>Tone ${n}</span></button>`).join('')}</div>
      <div class="tt-fb" id="ttFb"></div></div>`;
    setTimeout(()=>this.play(),350); },
  play(){ const c=this.cur; if(!c)return; TTS.speak(c.set.t[c.tone-1],0.7); },
  pick(n){ const c=this.cur; if(!c)return; const fb=$('#ttFb'); const ok=n===this.ans; const z=c.set.t[c.tone-1];
    $$('.tt-opt').forEach(b=>{ b.disabled=true; if(+b.dataset.n===this.ans)b.classList.add('ok'); else if(+b.dataset.n===n)b.classList.add('no'); });
    if(ok){ SFX.good(); this.streak++;
      if(fb)fb.innerHTML=`<b class="ok">Correct!</b> ${this.NAMES[this.ans]} · <span class="han">${esc(z)}</span> (${esc(c.set.g[c.tone-1])})`;
      if(this.streak>=3){ SFX.complete(); Celebrate.burst(); bumpActivity('study'); this.streak=0;
        if(fb)fb.innerHTML+=`<div class="tt-win">3 in a row! 太棒了 🎉</div>`; }
      setTimeout(()=>this.round(),1250); }
    else { SFX.bad(); this.streak=0;
      if(fb)fb.innerHTML=`<b class="no">It was Tone ${this.ans}</b> — ${this.NAMES[this.ans]}. Listen for the pitch.`;
      setTimeout(()=>this.round(),1900); } }
};

/* ---------- graded reader: comprehensible input (i+1) with tap-to-look-up ---------- */
const READER_STORIES=[
 {id:'day',emoji:'🌅',title:'我的一天',en:'My Day',level:'HSK 1',lines:[
   {zh:'我叫小明。',py:'Wǒ jiào Xiǎo Míng.',en:'My name is Xiao Ming.'},
   {zh:'我是学生。',py:'Wǒ shì xuésheng.',en:'I am a student.'},
   {zh:'我每天喝茶。',py:'Wǒ měitiān hē chá.',en:'I drink tea every day.'},
   {zh:'我喜欢吃米饭。',py:'Wǒ xǐhuan chī mǐfàn.',en:'I like to eat rice.'},
   {zh:'晚上我看书。',py:'Wǎnshang wǒ kàn shū.',en:'In the evening I read.'} ]},
 {id:'family',emoji:'👨‍👩‍👧',title:'我的家',en:'My Family',level:'HSK 1',lines:[
   {zh:'我家有四个人。',py:'Wǒ jiā yǒu sì ge rén.',en:'There are four people in my family.'},
   {zh:'爸爸是老师。',py:'Bàba shì lǎoshī.',en:'My dad is a teacher.'},
   {zh:'妈妈喜欢喝咖啡。',py:'Māma xǐhuan hē kāfēi.',en:'My mom likes coffee.'},
   {zh:'我有一个妹妹。',py:'Wǒ yǒu yí ge mèimei.',en:'I have a younger sister.'},
   {zh:'我们都很高兴。',py:'Wǒmen dōu hěn gāoxìng.',en:'We are all very happy.'} ]},
 {id:'cafe',emoji:'☕',title:'在咖啡店',en:'At the Cafe',level:'HSK 2',lines:[
   {zh:'今天天气很好。',py:'Jīntiān tiānqì hěn hǎo.',en:'The weather is nice today.'},
   {zh:'我去咖啡店。',py:'Wǒ qù kāfēi diàn.',en:'I go to the cafe.'},
   {zh:'我要一杯热咖啡。',py:'Wǒ yào yì bēi rè kāfēi.',en:'I want a cup of hot coffee.'},
   {zh:'咖啡很好喝。',py:'Kāfēi hěn hǎohē.',en:'The coffee is delicious.'},
   {zh:'我在那儿看书。',py:'Wǒ zài nàr kàn shū.',en:'I read there.'} ]} ];
const Reader={ _gloss:null, _pt:null,
  gloss(){ if(this._gloss)return this._gloss; const m={};
    const add=arr=>arr&&arr.forEach(w=>{ if(w&&w.zh&&!m[w.zh])m[w.zh]={py:w.py||'',en:(w.en||'').split(';')[0]}; });
    (window.LESSONS||[]).forEach(l=>add(l.words)); (window.SCEN||[]).forEach(s=>add(s.words));
    this._gloss=m; return m; },
  open(){ taskShell('Reading · 阅读',`<div class="rd-wrap"><p class="h-sub" style="text-align:center">Short stories you can actually read. Tap a line to hear it, tap a word to look it up.</p><div class="rd-list" id="rdList"></div></div>`);
    const el=$('#rdList'); if(el)el.innerHTML=READER_STORIES.map(s=>`<button class="rd-card" onclick="Reader.read('${s.id}')">
       <span class="rd-emoji">${s.emoji}</span><span class="rd-cbody"><span class="rd-ct">${esc(s.title)} · ${esc(s.en)}</span><span class="rd-cs">${s.lines.length} lines</span></span><span class="rd-level">${esc(s.level)}</span></button>`).join('');
    Track.ev('reader_open'); },
  read(id){ const s=READER_STORIES.find(x=>x.id===id); if(!s)return;
    taskShell('Reading · '+s.title, `<div class="rd-story">${s.lines.map((ln,i)=>`<div class="rd-line" onclick="Reader.line('${id}',${i})">
       <div class="rd-zh">${this.seg(ln.zh)}</div><div class="rd-py">${esc(ln.py)}</div><div class="rd-en">${esc(ln.en)}</div></div>`).join('')}
       <div class="task-cta"><button class="btn black lg" onclick="bumpActivity('study');Celebrate.burst();go('home')">Finish reading</button></div></div>
       <div class="rd-pop" id="rdPop"></div>`);
    setProg(1); Track.ev('reader_read',{id}); },
  seg(zh){ const g=this.gloss(); let out=''; const chars=[...zh];
    for(let i=0;i<chars.length;){ let m=null;
      for(let L=Math.min(4,chars.length-i);L>=1;L--){ const sub=chars.slice(i,i+L).join(''); if(g[sub]){ m={sub,L}; break; } }
      if(m){ out+=`<span class="w" onclick="event.stopPropagation();Reader.word('${esc(m.sub)}')">${esc(m.sub)}</span>`; i+=m.L; }
      else { out+=esc(chars[i]); i++; } }
    return out; },
  line(id,i){ const s=READER_STORIES.find(x=>x.id===id); if(!s||!s.lines[i])return; TTS.speak(s.lines[i].zh,0.8); },
  word(zh){ const g=this.gloss()[zh]; TTS.speak(zh,0.7); const pop=$('#rdPop'); if(!pop)return;
    pop.innerHTML=`<div class="z han">${esc(zh)}</div>${g?`<div class="p">${esc(g.py)}</div><div class="e">${esc(g.en)}</div>`:'<div class="e">Tap to hear it</div>'}`;
    pop.classList.add('on'); clearTimeout(this._pt); this._pt=setTimeout(()=>pop.classList.remove('on'),2600); } };
function writeTab(m){ const show=(id,v)=>{const e=$('#'+id);if(e)e.style.display=v?'':'none';};
  show('wtStroke',m==='stroke'); show('wtComplete',m==='complete');
  $$('#writeTabs .vtab').forEach(b=>b.classList.toggle('on',b.dataset.wt===m));
  if(m==='complete')GAME.ensure(); else HZ.ensure(); }
function pyMarks(s){ const M={a:'āáǎà',e:'ēéěè',i:'īíǐì',o:'ōóǒò',u:'ūúǔù','ü':'ǖǘǚǜ'};
  return (s||'').split(' ').map(w=>{ let m=w.match(/^([a-zü:]+)([1-5])$/i); if(!m)return w;
    let b=m[1].replace(/u:/g,'ü').toLowerCase(),n=+m[2]; if(n===5)return b;
    for(const v of ['a','e','o']) if(b.includes(v)) return b.replace(v,M[v][n-1]);
    const iu=b.lastIndexOf('iu'); if(iu>=0) return b.slice(0,iu+1)+M.u[n-1]+b.slice(iu+2);
    for(const v of ['i','u','ü']) if(b.includes(v)) return b.replace(v,M[v][n-1]);
    return b; }).join(' '); }
function dictRow(r){ const saved=!!(S.srs&&S.srs[r.z]);
  return `<div class="dict-r"><span class="z" onclick="TTS.speak('${esc(r.z)}')">${esc(r.z)}</span><span class="p">${esc(r.p||'')}</span><span class="e">${esc(r.e||'')}</span><button class="dict-save${saved?' on':''}" title="Save to review" onclick="event.stopPropagation();saveDictWord('${esc(r.z)}',this)">${saved?I.check:I.plus}</button><span class="spk-btn" style="width:26px;height:26px" onclick="TTS.speak('${esc(r.z)}')">${I.spk}</span></div>`; }
async function dictPaint(q){
  q=(q||'').trim(); const res=$('#dictRes'),meta=$('#dictMeta');
  if(!q){ res.innerHTML=''; meta.innerHTML='Search 124,000+ words from CC-CEDICT. Type 汉字, pinyin or English.'; return; }
  lastDictQuery=q;
  if(!Cloud.sb){ meta.textContent=''; res.innerHTML='<div class="empty">Dictionary is unavailable right now.</div>'; return; }
  meta.textContent='Searching…'; res.innerHTML='<div class="empty">Searching…</div>';
  clearTimeout(dictSearchTimeout);
  dictSearchTimeout=setTimeout(async()=>{
    try{
      if(lastDictQuery!==q)return;
      const {data,error}=await Cloud.sb.rpc('search_dictionary',{query_text:q,max_results:30});
      if(error)throw error;
      if(lastDictQuery!==q)return;               // a newer keystroke superseded this one
      // De-duplicate by 汉字 (CC-CEDICT often has several entries per word).
      const seen=new Set(), rows=[];
      for(const e of (data||[])){ if(seen.has(e.simplified))continue; seen.add(e.simplified);
        rows.push({z:e.simplified,p:pyMarks(e.pinyin),e:e.english}); }
      meta.textContent=rows.length?`${rows.length} result${rows.length>1?'s':''}`:'No results found';
      res.innerHTML=rows.length?rows.map(dictRow).join(''):`<div class="empty">No matches for "${esc(q)}". Try a different spelling, 汉字 or English word.</div>`;
    }catch(err){ if(lastDictQuery===q){ meta.textContent=''; res.innerHTML='<div class="empty">Could not search the dictionary. Check your connection and try again.</div>'; } }
  },150);
}
document.addEventListener('input',e=>{ if(e.target.id==='dictIn') dictPaint(e.target.value); });
function saveDictWord(zh,btn){ if(!zh)return; S.srs=S.srs||{};
  if(S.srs[zh]){ toast('Already in your review deck'); return; }
  S.srs[zh]={box:0,due:Date.now()}; save();
  if(btn){ btn.classList.add('on'); btn.innerHTML=I.check; } toast('Saved to review · 加油'); Track.ev('dict_save',{w:zh}); }

/* ---------- words / SRS ---------- */
const ALLWORDS=(window.HSK&&HSK.words?HSK.words:[]).filter(w=>w.w&&w.p);
function WORDLEVEL(){ return curLevel()===1?ALLWORDS.filter(w=>(w.lv||w.h)===1):ALLWORDS; }
function srsTouch(zh,good){ const r=S.srs[zh]=S.srs[zh]||{box:0,due:0};
  r.box=good?Math.min(5,r.box+1):0; r.due=Date.now()+[0,1,2,4,8,16][r.box]*864e5; save(); }
function dueWords(){ const now=Date.now(); return Object.entries(S.srs).filter(([k,v])=>v.due<=now).map(([k])=>k); }
let RV=null;
function paintReviewHome(){ const due=dueWords();
  const sub=$('#revSub')||$('#practiceSub'); if(sub&&$('#ptReview')&&$('#ptReview').style.display!=='none') sub.textContent=`Level ${curLevel()} · ${due.length} due · ${wordsPracticed()} learning · ${WORDLEVEL().length} words`;
  const root=$('#revRoot'); if(!root)return;
  const fixes=(S.fixes||[]);
  const mistakesCard=fixes.length?`<div class="card pad" style="margin-top:14px;display:flex;align-items:center;gap:14px">
    <div class="mistakes-ic">${I.target}</div>
    <div style="flex:1"><b style="font-size:15px">Your mistakes</b><div class="note">${fixes.length} correction${fixes.length===1?'':'s'} from your AI tutor chats</div></div>
    <button class="btn black sm" onclick="startFixes()">Review</button></div>`:'';
  root.innerHTML=`<div class="card pad center" style="padding:38px 20px">
    <div class="donut" style="width:84px;height:84px"><svg width="84" height="84"><circle cx="42" cy="42" r="34" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="42" cy="42" r="34" fill="none" stroke="var(--ink)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${Math.min(1,wordsPracticed()/60)*213} 213" transform="rotate(-90 42 42)"/></svg><div class="tx" style="font-size:13px">${wordsPracticed()}</div></div>
    <h2 class="s" style="margin:4px 0 0">Review session</h2>
    <div class="note">${due.length?due.length+' words due now':'Nothing due. Learn 10 new words'}</div>
    <div style="display:flex;gap:9px;justify-content:center;flex-wrap:wrap;margin-top:6px">
      <button class="btn black" onclick="startReview('rec')">Recognise →</button>
      <button class="btn ghost" onclick="startReview('recall')">Recall (harder)</button></div>
    <div class="note" style="margin-top:8px;font-size:12px">Recognise: see the character. Recall: see the meaning, remember the character.</div></div>${mistakesCard}`; }
// Review the corrections the AI tutor captured (their real mistakes).
let FIX=null;
function startFixes(){ const f=(S.fixes||[]).slice(); if(!f.length){toast('No mistakes to review');return;}
  FIX={q:shuffle(f),i:0}; fixRound(); }
function fixRound(){ if(!FIX||FIX.i>=FIX.q.length)return fixDone();
  const c=FIX.q[FIX.i]; const root=$('#revRoot'); if(!root)return;
  root.innerHTML=`<div class="note" style="text-align:center">${FIX.i+1} / ${FIX.q.length}</div>
    <div class="fcstage"><div class="fcard" id="fixc" onclick="this.classList.toggle('flip')">
      <div class="fface"><div class="fix-tag">You said</div><div class="fix-said">${esc(c.said||'(your line)')}</div><div class="note">tap to see the fix</div></div>
      <div class="fface back"><div class="fix-tag ok">Better</div><div class="bigzh han" style="font-size:30px">${esc(c.should)}</div>
        ${c.note?`<div class="fix-note">${esc(c.note)}</div>`:''}
        <button class="btn ghost sm" onclick="event.stopPropagation();TTS.speak('${esc(c.should)}')">${I.spk}Hear it</button></div></div></div>
    <div class="srs"><button class="again" onclick="fixMark(false)">Practice again</button><button class="good" onclick="fixMark(true)">Got it</button></div>`; }
function fixMark(good){ if(good){ SFX.good(); const c=FIX.q[FIX.i]; S.fixes=(S.fixes||[]).filter(f=>f.should!==c.should); save(); }
  else SFX.bad(); FIX.i++; fixRound(); }
function fixDone(){ SFX.complete(); bumpActivity('review'); FIX=null; const root=$('#revRoot'); if(root)root.innerHTML=`<div class="card pad center" style="padding:38px 20px">
    <h2 class="s">Mistakes reviewed!</h2><div class="note">Fixing your own errors is the fastest way to improve. 加油!</div>
    <button class="btn black" onclick="paintReviewHome()">Done</button></div>`; }
// Weak words = due, with the lowest SRS box (most-failed) first.
function weakFirst(words){ return words.slice().sort((a,b)=>((S.srs[a]||{box:0}).box)-((S.srs[b]||{box:0}).box)); }
function startReview(mode){ go('practice'); practiceTab('review');
  const due=weakFirst(dueWords()); let q=due.slice(0,10);
  if(q.length<10)q=q.concat(WORDLEVEL().filter(w=>!S.srs[w.w]).slice(0,10-q.length).map(w=>w.w));
  if(!q.length){toast('All caught up!');return;}
  RV={q,i:0,good:0,mode:(mode==='recall'?'recall':'rec')}; rvRound(); }
function rvRound(){ if(RV.i>=RV.q.length)return rvDone();
  const zh=RV.q[RV.i],w=ALLWORDS.find(x=>x.w===zh)||{w:zh,p:'',m:''};
  const recall=RV.mode==='recall';
  // Recall: show meaning first, learner recalls the character. Recognise: show character first.
  const front=recall
    ? `<div class="fface"><div class="ben" style="font-size:20px;color:var(--ink)">${esc(w.m)}</div><div class="note">what's the character? tap to flip</div></div>`
    : `<div class="fface"><div class="bigzh">${esc(w.w)}</div><div class="fc-hint">${esc(w.p)}</div><div class="note">tap to flip</div>
        <button class="btn ghost sm" onclick="event.stopPropagation();TTS.speak('${esc(w.w)}')">Hear it</button></div>`;
  $('#revRoot').innerHTML=`<div class="note" style="text-align:center">${RV.i+1} / ${RV.q.length} · ${recall?'Recall':'Recognise'}</div>
    <div class="fcstage"><div class="fcard" id="fc" onclick="this.classList.toggle('flip');SFX.flip()">
      ${front}
      <div class="fface back"><div class="bigzh" style="font-size:38px">${esc(w.w)}</div>
        <div class="bpy">${esc(w.p)}</div><div class="ben">${esc(w.m)}</div>
        <button class="btn ghost sm" onclick="event.stopPropagation();TTS.speak('${esc(w.w)}')">${I.spk}Hear it</button></div></div></div>
    <div class="srs"><button class="again" onclick="rvMark(false)">Again</button><button class="good" onclick="rvMark(true)">Got it</button></div>`; }
function rvMark(g){ if(g)SFX.good();else SFX.bad(); srsTouch(RV.q[RV.i],g); if(g)RV.good++; RV.i++; rvRound(); }
function rvDone(){ SFX.complete(); bumpActivity('review');
  $('#revRoot').innerHTML=`<div class="card pad center" style="padding:38px 20px">
    <div class="donut" style="width:84px;height:84px"><svg width="84" height="84"><circle cx="42" cy="42" r="34" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="42" cy="42" r="34" fill="none" stroke="var(--ok)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${213*RV.good/RV.q.length} 213" transform="rotate(-90 42 42)"/></svg><div class="tx" style="font-size:15px">${RV.good}/${RV.q.length}</div></div>
    <h2 class="s" style="margin:4px 0 0">Review complete</h2>
    <div class="note">Counts toward today's goal.</div>
    <div style="display:flex;gap:9px"><button class="btn black" onclick="startReview('${RV.mode}')">10 more</button><button class="btn ghost" onclick="paintReviewHome()">Done</button></div></div>`; }

/* ---------- writing ---------- */
// Stroke-matching leniency for the quizzes. HanziWriter default is 1.0 (strict —
// "write like a computer"). Higher = accepts more natural handwriting variation in
// each stroke's shape/length/position. Tune here if it feels too strict / too loose.
const HZ_LENIENCY=1.6;
const HZ={w:null,list:[],i:0,started:false,
  ensure(){ if(!this.started){this.list=shuffle((window.HSK&&HSK.chars?HSK.chars:[]).map(c=>c.c));this.started=true;this.load();} },
  cur(){ return this.list[this.i%this.list.length]; },
  load(){ const ch=this.cur(),meta=(HSK.chars||[]).find(c=>c.c===ch)||{};
    $('#hzPy').textContent=meta.py||'';
    const hostWord=(meta.w&&meta.w[0])?ALLWORDS.find(x=>x.w===meta.w[0]):null;
    $('#hzEn').textContent=hostWord?`${hostWord.w} ${hostWord.p} · ${(hostWord.m||'').split(';')[0]}`:((meta.w&&meta.w[0])?`appears in ${meta.w[0]}`:'');
    $('#hzTarget').innerHTML='';
    const ink=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim();
    try{ this.w=HanziWriter.create('hzTarget',ch,{width:246,height:246,padding:10,showCharacter:false,showOutline:false,showHintAfterMisses:2,leniency:HZ_LENIENCY,strokeColor:ink,drawingColor:ink,drawingWidth:16,
      onLoadCharDataError:()=>{this.i++;this.load();}});
      this.w.quiz({onComplete:()=>{SFX.complete();toast('Character complete! 好!');bumpActivity('write');setTimeout(()=>this.next(),800);}});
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
    $('#gLessonSel').innerHTML=ll.map(l=>'<option value="'+l.lesson+'">Lesson '+l.lesson+' · '+esc(l.title.zh)+' · '+esc(l.title.en)+'</option>').join(''); },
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
        strokeColor:ink,drawingColor:acc,drawingWidth:18,showHintAfterMisses:3,leniency:HZ_LENIENCY,
        charDataLoader:(c,onC)=>onC(dataQ)}));
      this.wQ.quiz({ onCorrectStroke:()=>SFX.pop(), onMistake:()=>SFX.bad(),
        onComplete:()=>{ SFX.complete(); bumpActivity('write'); toast('完成! Character complete'); setTimeout(()=>this.next(),900); } });
    }).catch(fail); },
  outline(){ if(this.wQ)this.wQ.showOutline(); },
  reveal(){ if(this.wQ){ this.wQ.showCharacter(); this.wQ.animateCharacter(); } },
  speak(){ TTS.speak(this.cur()); },
  shuffle(){ if(this.chars.length<2)return; this.chars=shuffle(this.chars.slice()); this.i=0; this.load(); toast('Shuffled'); },
  skip(){ this.i++; this.load(); },
  next(){ this.i++; this.load(); } };

/* ============================================================
   CULTURE (文化) — the Cultural Passport experience
   ============================================================ */
const ZODIAC=[
  {a:'鼠',n:'Rat',py:'shǔ',t:'Quick-witted, resourceful and charming.'},
  {a:'牛',n:'Ox',py:'niú',t:'Diligent, dependable and strong-willed.'},
  {a:'虎',n:'Tiger',py:'hǔ',t:'Brave, confident and competitive.'},
  {a:'兔',n:'Rabbit',py:'tù',t:'Gentle, elegant and kind-hearted.'},
  {a:'龙',n:'Dragon',py:'lóng',t:'Bold, ambitious and full of energy — the luckiest sign.'},
  {a:'蛇',n:'Snake',py:'shé',t:'Wise, graceful and deeply intuitive.'},
  {a:'马',n:'Horse',py:'mǎ',t:'Free-spirited, energetic and warm.'},
  {a:'羊',n:'Goat',py:'yáng',t:'Calm, creative and compassionate.'},
  {a:'猴',n:'Monkey',py:'hóu',t:'Clever, playful and curious.'},
  {a:'鸡',n:'Rooster',py:'jī',t:'Observant, hard-working and honest.'},
  {a:'狗',n:'Dog',py:'gǒu',t:'Loyal, sincere and protective.'},
  {a:'猪',n:'Pig',py:'zhū',t:'Generous, easy-going and sincere.'} ];
const NUMS={1:['ok','一 yī — neutral, just “one”.'],2:['lucky','二 èr — “good things come in pairs”. 好事成双!'],
  3:['ok','三 sān — fine; sounds a little like 生 (life/growth).'],
  4:['unlucky','<b>四 sì</b> sounds like 死 (sǐ, “death”) — widely avoided. Many buildings skip the 4th floor.'],
  5:['ok','五 wǔ — neutral; appears in 我 (wǒ) puns like 520 “I love you”.'],
  6:['lucky','<b>六 liù</b> sounds like 溜 (smooth) — everything goes smoothly. 六六大顺!'],
  7:['ok','七 qī — okay; linked to togetherness and the Qixi “Chinese Valentine’s”.'],
  8:['lucky','<b>八 bā</b> sounds like 发 (fā, “to get rich”) — the luckiest number of all.'],
  9:['lucky','九 jiǔ sounds like 久 (long-lasting) — loved for weddings.'],
  0:['ok','零 líng — neutral, completeness.'] };

const Culture={ topic:null,
  done(){ return S.culture||(S.culture={}); },
  count(){ return Object.keys(this.done()).length; },
  open(){ $('#cultureTopic').hidden=true; const h=$('#cultureHome'); h.hidden=false; this.renderHome(); window.scrollTo({top:0}); },
  renderHome(){
    const total=(window.CULTURE_TOPICS||[]).length, got=this.count();
    const seals=(window.CULTURE_TOPICS||[]).map(t=>`<div class="pseal ${this.done()[t.id]?'on':''}" title="${esc(t.en)}">${this.done()[t.id]?esc(t.seal):'·'}</div>`).join('');
    const hero=`<div class="cult-hero">
      <div class="han-watermark">文化</div>
      <div class="eyebrow">文化 · Culture</div>
      <h1>The Cultural Passport</h1>
      <p>China isn’t just a language — it’s festivals, food, customs and stories. Explore each one, collect its seal, then talk about it with your tutor.</p>
      <div class="passport">
        <div class="passport-stat"><b>${got}<span style="opacity:.6;font-size:14px">/${total}</span></b><span>Seals collected</span></div>
        <div class="passport-seals">${seals}</div>
      </div></div>`;
    const chapters=(window.CULTURE_CHAPTERS||[]).map(ch=>{
      const topics=(window.CULTURE_TOPICS||[]).filter(t=>t.ch===ch.id);
      if(!topics.length)return'';
      const cards=topics.map(t=>{
        const d=this.done()[t.id];
        return `<button class="ctopic" onclick="Culture.openTopic('${t.id}')">
          ${d?`<div class="ct-done">${esc(t.seal)}</div>`:''}
          <div class="ct-ic">${(window.CICONS[t.icon]||'')}</div>
          <div class="ct-zh">${esc(t.zh)}<span class="py">${esc(t.py)}</span></div>
          <div class="ct-en">${esc(t.en)}</div>
          <div class="ct-hook">${esc(t.hook)}</div></button>`;
      }).join('');
      return `<div class="cult-chapter">
        <div class="cult-chead">
          <div class="chic">${(window.CICONS[ch.icon]||'')}</div>
          <div><h2>${esc(ch.zh)}<span class="py">${esc(ch.py)} · ${esc(ch.en)}</span></h2><p>${esc(ch.blurb)}</p></div>
        </div>
        <div class="ctopic-grid">${cards}</div></div>`;
    }).join('');
    $('#cultureHome').innerHTML=hero+chapters;
  },
  openTopic(id){ const t=(window.CULTURE_TOPICS||[]).find(x=>x.id===id); if(!t)return; this.topic=t; this._quizOk=false;
    Track.ev('culture_open',{topic:id});
    $('#cultureHome').hidden=true; const v=$('#cultureTopic'); v.hidden=false;
    const d=this.done()[id]; const needsQuiz=t.hands&&t.hands.type==='quiz'&&!d;
    const story=t.story.map(p=>`<p>${this._mark(p)}</p>`).join('');
    const phrases=t.phrases.map(ph=>`<div class="cphrase" onclick="TTS.speak('${esc(ph.z)}')">
      <div class="z">${esc(ph.z)}</div><div class="meta"><div class="p">${esc(ph.p)}</div><div class="e">${esc(ph.e)}</div></div>
      <div class="play">${I.spk}</div></div>`).join('');
    const facts=t.facts.map(f=>`<div class="cfact"><div class="dot">知</div><div>${this._mark(f)}</div></div>`).join('');
    v.innerHTML=`<div class="ctv">
      <button class="ctv-back" onclick="Culture.open()">${I.arrowL}<span>Back to passport</span></button>
      <div class="ctv-hero">
        <div class="han-watermark">${esc(t.seal)}</div>
        <div class="ct-ic">${(window.CICONS[t.icon]||'')}</div>
        <div class="zh">${esc(t.zh)}</div><div class="py">${esc(t.py)}</div><div class="en">${esc(t.en)}</div>
        <div class="hook">${esc(t.hook)}</div>
      </div>
      <div class="ctv-sec ctv-story"><div class="lbl">The Story</div>${story}</div>
      <div class="ctv-sec"><div class="lbl">Say it</div>${phrases}</div>
      <div class="ctv-sec"><div class="lbl">Did you know</div>${facts}</div>
      <div class="ctv-sec"><div class="lbl">Try it</div><div id="cHands">${this._hands(t)}</div></div>
      <div class="ctalk" onclick="Culture.talk('${t.id}')">
        <div class="tk-ic">${(window.CICONS.chat)}</div>
        <div><b>Talk about it with your tutor</b><span>Have a simple Chinese chat about ${esc(t.en)}</span></div>
        <div class="tk-go">Start →</div></div>
      <button class="cdone-btn ${d?'is-done':''} ${needsQuiz?'locked':''}" id="cDoneBtn" onclick="Culture.complete('${t.id}')">
        ${d?I.check+'<span>Seal collected</span>':(needsQuiz?'<span>Pass the quiz above to collect the seal</span>':'<span>Mark explored · stamp my passport</span>')}</button>
    </div>`;
    this._wireHands(t); window.scrollTo({top:0});
  },
  _mark(s){ // bold any CJK runs and **bold** markers for emphasis
    let h=esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
    h=h.replace(/([一-鿿]+)/g,'<span class="han">$1</span>');
    return h; },
  _hands(t){ const h=t.hands||{type:'none'};
    if(h.type==='envelope') return `<div class="chands"><div class="ch-title">Tap the red envelope to open it</div>
      <div class="envelope" id="envEl"><div class="env-body"><div class="seal-coin">福</div></div><div class="env-amt" id="envAmt"></div><div class="env-flap"></div></div>
      <div class="env-note" id="envNote">A 红包 is given with both hands. It’s the blessing that counts — not the amount.</div></div>`;
    if(h.type==='numbers') return `<div class="chands"><div class="ch-title">Tap a number — is it lucky?</div>
      <div class="numgrid" id="numGrid">${[1,2,3,4,5,6,7,8,9].map(n=>`<button class="numbtn" data-n="${n}">${n}</button>`).join('')}</div>
      <div class="num-note" id="numNote">In China, numbers carry luck through how they <i>sound</i>. Tap one to find out.</div></div>`;
    if(h.type==='zodiac') return `<div class="chands"><div class="ch-title">Which animal are you? Enter your birth year</div>
      <div class="zod-row"><input id="zodYear" type="number" inputmode="numeric" placeholder="e.g. 1998" value=""><button class="btn black" onclick="Culture.zodiac()">Reveal</button></div>
      <div class="zod-result" id="zodRes"><div class="zod-animal" id="zodAnimal"></div><div class="zod-name" id="zodName"></div><div class="zod-traits" id="zodTraits"></div></div></div>`;
    if(h.type==='fu') return `<div class="chands"><div class="ch-title">Tap 福 to flip it — and learn the trick</div>
      <div class="envelope" id="fuEl" style="height:130px"><div class="env-body" style="background:linear-gradient(160deg,var(--cred),var(--cred-deep))"><div class="seal-coin" id="fuChar" style="width:64px;height:64px;font-size:34px;transition:transform .4s">福</div></div></div>
      <div class="env-note" id="fuNote">Many families paste 福 (fú, “fortune”) <b>upside-down</b> on the door. Tap it.</div></div>`;
    if(h.type==='quiz') return `<div class="chands" style="text-align:left">
      <div class="cquiz-q">${esc(h.q)}</div>
      <div class="cquiz-opts" id="quizOpts">${h.opts.map((o,i)=>`<button class="cqopt" data-i="${i}">${esc(o)}</button>`).join('')}</div>
      <div class="cquiz-ok" id="quizOk">${esc(h.ok||'对!')}</div></div>`;
    return ''; },
  _wireHands(t){ const h=t.hands||{};
    if(h.type==='envelope'){ const el=$('#envEl'); if(el)el.onclick=()=>{ if(el.classList.contains('open'))return; el.classList.add('open');
      const amts=['¥88','¥168','¥520','¥666','¥888']; const a=amts[Math.floor(Math.random()*amts.length)];
      $('#envAmt').textContent=a; $('#envNote').innerHTML='You got <b>'+a+'</b>! Notice — lucky amounts with <b class="han">8</b> (发, wealth). Never an amount with <b class="han">4</b>. Say <b class="han">谢谢</b>!'; SFX&&SFX.pop&&SFX.pop(); }; }
    if(h.type==='fu'){ const el=$('#fuEl'),c=$('#fuChar'); if(el)el.onclick=()=>{ const f=c.style.transform==='rotate(180deg)'; c.style.transform=f?'rotate(0deg)':'rotate(180deg)';
      $('#fuNote').innerHTML=f?'Tap it again to flip 福 upside-down.':'Upside-down 福 = 福<b>倒</b> (dào), and 倒 sounds like 到 (dào, “arrives”). So fortune has <b>arrived</b>! 福到了!'; SFX&&SFX.pop&&SFX.pop(); }; }
    if(h.type==='numbers'){ const g=$('#numGrid'); if(g)g.querySelectorAll('.numbtn').forEach(b=>b.onclick=()=>{
      const n=+b.dataset.n, info=NUMS[n]||['ok','']; g.querySelectorAll('.numbtn').forEach(x=>x.classList.remove('lucky','unlucky'));
      b.classList.add(info[0]==='lucky'?'lucky':info[0]==='unlucky'?'unlucky':''); $('#numNote').innerHTML=info[1]; TTS.speak(b.textContent); }); }
    if(h.type==='quiz'){ const box=$('#quizOpts'); if(box)box.querySelectorAll('.cqopt').forEach(b=>b.onclick=()=>{
      if(box.dataset.done)return; const i=+b.dataset.i; if(i===h.a){ b.classList.add('right'); box.dataset.done='1'; $('#quizOk').classList.add('on'); this._quizOk=true; SFX&&SFX.good&&SFX.good();
        const db=$('#cDoneBtn'); if(db&&!this.done()[t.id]){ db.classList.remove('locked'); db.innerHTML='<span>Mark explored · stamp my passport</span>'; } }
      else { b.classList.add('wrong'); SFX&&SFX.bad&&SFX.bad(); } }); }
  },
  zodiac(){ const y=parseInt($('#zodYear').value,10); if(!y||y<1900||y>2100){toast('Enter a year like 1998');return;}
    const z=ZODIAC[((y-4)%12+12)%12]; $('#zodAnimal').textContent=z.a;
    $('#zodName').innerHTML=`${z.n} <span class="han">${z.a}</span><span class="py">${z.py}</span>`;
    $('#zodTraits').innerHTML=`<b>我属${z.a}</b> · Wǒ shǔ ${z.py}. ${esc(z.t)}`;
    $('#zodRes').classList.add('on'); TTS.speak('我属'+z.a); },
  talk(id){ const t=(window.CULTURE_TOPICS||[]).find(x=>x.id===id); if(!t)return;
    if(!Cloud.user){ openAuth(); return; }
    Track.ev('culture_talk',{topic:id}); AITalk.launchCulture(t); },
  complete(id){
    if(this.done()[id]){ toast('Already in your passport'); return; }
    if(!Cloud.user){ openAuth(); return; }
    const t=(window.CULTURE_TOPICS||[]).find(x=>x.id===id);
    if(t&&t.hands&&t.hands.type==='quiz'&&!this._quizOk){ toast('Answer the quiz above first'); return; }
    this.done()[id]=true;
    bumpActivity('culture');               // awards XP, runs checkBadges, saves
    Track.ev('culture_done',{topic:id});
    const btn=$('#cDoneBtn'); if(btn){btn.classList.add('is-done'); btn.innerHTML=I.check+'<span>Seal collected · +14 XP</span>';}
    if(window.confetti)try{confetti({particleCount:90,spread:70,origin:{y:.7},colors:['#C8362E','#B8923D','#fff']});}catch(e){}
    toast('印 Seal collected · +14 XP');
  }
};

/* ============================================================
   ESSENTIALS (实用) — the practical day-one toolkit
   ============================================================ */
const Ess={ topic:null, range:99, num:0,
  open(){ $('#essTopic').hidden=true; const h=$('#essHome'); h.hidden=false; this.renderHome(); window.scrollTo({top:0}); },
  renderHome(){
    const cards=(window.ESSENTIALS||[]).map(t=>`<button class="ctopic" onclick="Ess.openTopic('${t.id}')">
      <div class="ct-ic ess-ic">${(window.EICONS[t.icon]||'')}</div>
      <div class="ct-zh">${esc(t.zh)}<span class="py">${esc(t.py)}</span></div>
      <div class="ct-en">${esc(t.en)}</div>
      <div class="ct-hook">${esc(t.blurb)}</div></button>`).join('');
    $('#essHome').innerHTML=`<div class="ess-hero">
        <div class="eyebrow">实用 · Essentials</div>
        <h1>Survival toolkit</h1>
        <p>The day-one practical Chinese most apps skip: counting, time, money, directions and the lines that get you unstuck. Tap any card to learn it with audio.</p>
      </div>
      <div class="ctopic-grid">${cards}</div>`;
  },
  openTopic(id){ const t=(window.ESSENTIALS||[]).find(x=>x.id===id); if(!t)return; this.topic=t;
    Track.ev('ess_open',{topic:id}); bumpActivity('study');
    $('#essHome').hidden=true; const v=$('#essTopic'); v.hidden=false;
    const intro=(t.intro||[]).map(p=>`<p>${this._mark(p)}</p>`).join('');
    const rows=(t.rows||[]).map(r=>`<div class="cphrase" onclick="TTS.speak('${esc(r.z)}')">
      <div class="z">${esc(r.z)}</div><div class="meta"><div class="p">${esc(r.p)}</div><div class="e">${esc(r.e)}</div></div>
      <div class="play">${I.spk}</div></div>`).join('');
    const trainer=t.trainer==='numbers'?this._numberTrainer():t.trainer==='time'?this._revealTrainer('time','Time trainer · read any clock time'):t.trainer==='money'?this._revealTrainer('money','Price trainer · read any price'):'';
    v.innerHTML=`<div class="ctv">
      <button class="ctv-back" onclick="Ess.open()">${I.arrowL}<span>Back to Essentials</span></button>
      <div class="ess-tv-hero">
        <div class="ct-ic">${(window.EICONS[t.icon]||'')}</div>
        <div><div class="zh">${esc(t.zh)}</div><div class="py">${esc(t.py)} · ${esc(t.en)}</div></div>
      </div>
      <div class="ctv-sec ctv-story">${intro}</div>
      ${trainer}
      <div class="ctv-sec"><div class="lbl">Key words · tap to hear</div>${rows}</div>
      ${t.tip?`<div class="ess-tip">${this._mark(t.tip)}</div>`:''}
    </div>`;
    if(t.trainer==='numbers') this.newNum();
    else if(t.trainer==='time') this.newReveal('time');
    else if(t.trainer==='money') this.newReveal('money');
    window.scrollTo({top:0});
  },
  _mark(s){ let h=esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>'); h=h.replace(/([一-鿿]+)/g,'<span class="han">$1</span>'); return h; },
  _numberTrainer(){ const ranges=[[10,'0–10'],[99,'0–99'],[999,'0–999'],[9999,'0–9,999']];
    return `<div class="ctv-sec"><div class="lbl">Number trainer · drill any number</div>
      <div class="ess-numwrap">
        <div class="ess-numseg" id="essNumSeg">${ranges.map(r=>`<button class="${r[0]===this.range?'on':''}" onclick="Ess.setRange(${r[0]})">${r[1]}</button>`).join('')}</div>
        <div class="ess-num" id="essNumNumeral">—</div>
        <div class="ess-num-cn han" id="essNumCN">—</div>
        <div class="ess-num-btns">
          <button class="btn ghost" onclick="Ess.speakNum()">${I.spk}Hear it</button>
          <button class="btn black" onclick="Ess.newNum()">New number ${I.arrow}</button>
        </div>
        <div class="ess-num-hint">See the number, say it out loud in Chinese, then check.</div>
      </div></div>`;
  },
  setRange(r){ this.range=r;
    $$('#essNumSeg button').forEach(b=>{ const v=+((b.getAttribute('onclick')||'').match(/\d+/)||[0])[0]; b.classList.toggle('on',v===r); });
    this.newNum(); },
  newNum(){ const max=this.range; this.num=Math.floor(Math.random()*(max+1));
    const cn=window.numToCN(this.num); const ne=$('#essNumNumeral'), ce=$('#essNumCN');
    if(ne)ne.textContent=this.num.toLocaleString('en-US'); if(ce)ce.textContent=cn; },
  speakNum(){ TTS.speak(window.numToCN(this.num)); },
  // Time/price "see it -> say it -> reveal" trainer.
  _revealTrainer(kind,label){ return `<div class="ctv-sec"><div class="lbl">${esc(label)}</div>
    <div class="ess-numwrap">
      <div class="ess-num" id="essRevQ">—</div>
      <div class="ess-num-cn han" id="essRevA" style="opacity:0">—</div>
      <div class="ess-num-btns">
        <button class="btn ghost" id="essRevShow" onclick="Ess.revealAns()">Show answer</button>
        <button class="btn ghost" onclick="Ess.speakReveal()">${I.spk}Hear it</button>
        <button class="btn black" onclick="Ess.newReveal('${kind}')">Next ${I.arrow}</button>
      </div>
      <div class="ess-num-hint">Read it aloud in Chinese, then check.</div>
    </div></div>`; },
  _timeCN(h,m){ const d=window.numToCN; let s=d(h)+'点'; if(m===0)return s; if(m===30)return s+'半';
    return s+(m<10?'零'+d(m):d(m))+'分'; },
  _moneyCN(y,mao){ const d=window.numToCN; let s=d(y)+'块'; if(mao)s+=d(mao)+'毛'; return s; },
  newReveal(kind){ this._revKind=kind;
    if(kind==='time'){ const h=1+Math.floor(Math.random()*12); const mins=[0,5,10,15,20,30,40,45,50]; const m=mins[Math.floor(Math.random()*mins.length)];
      this._revAns=this._timeCN(h,m); this._revQ=h+':'+String(m).padStart(2,'0'); }
    else { const y=1+Math.floor(Math.random()*200); const mao=Math.random()<0.4?(1+Math.floor(Math.random()*9)):0;
      this._revAns=this._moneyCN(y,mao); this._revQ='¥'+y+(mao?('.'+mao):''); }
    const q=$('#essRevQ'),a=$('#essRevA'); if(q)q.textContent=this._revQ; if(a){a.textContent=this._revAns;a.style.opacity='0';} },
  revealAns(){ const a=$('#essRevA'); if(a)a.style.opacity='1'; },
  speakReveal(){ const a=$('#essRevA'); if(a)a.style.opacity='1'; if(this._revAns)TTS.speak(this._revAns); }
};

/* ---------- supabase ---------- */
const Cloud={ sb:null,user:null,t:null,authResolved:false,
  cfg(){ const u=store.getItem('jy_sb_url')||BAKED_SB.url,k=store.getItem('jy_sb_key')||BAKED_SB.anon; return (u&&k)?{u,k}:null; },
  init(){ const c=this.cfg(); if(!c||!window.supabase)return;
    try{ this.sb=window.supabase.createClient(c.u,c.k);
      this.sb.auth.onAuthStateChange((_e,s)=>{this.user=(s&&s.user)||null;this.onAuth();});
    }catch(e){} },
  async onAuth(){ this.authResolved=true; try{closeAuth();}catch(e){} if(this.user){ S.name=(this.user.user_metadata&&this.user.user_metadata.full_name)||this.user.email||'';
      try{ store.setItem('jy_profile',JSON.stringify({name:S.name,email:this.user.email||'',avatar:(this.user.user_metadata||{}).avatar_url||''})); }catch(e){}
      // Preserve local progress (onboarding, placement, XP) — merge into cloud data
      const localOnboarded=S.onboarded, localMissions=S.missions, localDone=S.doneScen, localXp=S.xp, localBadges=S.badges, localCulture=S.culture;
      await this.pull();
      // Always merge any local culture seals into cloud (collected before sign-in)
      if(localCulture){ S.culture=S.culture||{}; Object.assign(S.culture,localCulture); }
      // If cloud doesn't have onboarding done but local does, keep local placement progress
      if(localOnboarded&&!S.onboarded){ S.onboarded=true; S.xp=Math.max(S.xp||0,localXp||0);
        Object.assign(S.doneScen,localDone||{}); Object.assign(S.missions||{},localMissions||{});
        if(localBadges)localBadges.forEach(b=>{if(!S.badges.includes(b))S.badges.push(b);}); }
      this.ensureProfile();
      Track.id(this.user.id,{email:this.user.email||'',name:S.name||(this.user.email||''),level:xpLevel(S.xp),streak:streak()});
      Track.ev('sign_in'); pushLeaderboard();
      // Trigger onboarding only after a user's FIRST sign-in (not for returning users)
      if(!S.onboarded) setTimeout(()=>Onboard.open(),400); }
    save(); paintTop(); paintProfile(); paintHome(); paintLeaderboard(); },
  async ensureProfile(){ try{ await this.sb.from('profiles').upsert({id:this.user.id,display_name:S.name,avatar_url:(this.user.user_metadata||{}).avatar_url||null},{onConflict:'id'});}catch(e){} },
  async pull(){ try{ const {data}=await this.sb.from('progress').select('data').eq('user_id',this.user.id).maybeSingle();
      if(data&&data.data&&(data.data.savedAt||0)>(S.savedAt||0)){ S=Object.assign(structuredClone(DEF),data.data); } }catch(e){} },
  push(){ if(!this.sb||!this.user)return; clearTimeout(this.t);
    this.t=setTimeout(async()=>{S.savedAt=Date.now();
      try{ await this.sb.from('progress').upsert({user_id:this.user.id,data:S,updated_at:new Date().toISOString()},{onConflict:'user_id'});}catch(e){} },1200); },
  async google(){ if(!this.sb){toast('Sign-in is not configured yet');return;}
    await this.sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.href.split('#')[0]}}); },
  async out(){ if(this.sb)await this.sb.auth.signOut(); this.user=null; this.authResolved=true; try{store.removeItem('jy_profile');}catch(e){} Track.ev('sign_out'); Track.reset(); paintTop(); paintProfile(); } };
function cachedProfile(){ try{ return JSON.parse(store.getItem('jy_profile')||'null'); }catch(e){ return null; } }
function hasLocalSession(){ try{ return Object.keys(localStorage).some(k=>k.startsWith('sb-')&&k.endsWith('-auth-token')); }catch(e){ return false; } }
// Avatar markup: photo > initials > a neutral person icon (never an emoji).
function avHtml(name,avatar){ return avatar?`<img src="${esc(avatar)}">`:(name?esc(String(name).trim()[0].toUpperCase()):I.user); }
function authClick(){ Cloud.user?go('profile'):openAuth(); }
function openAuth(){ $('#authBg').hidden=false; Track.ev('auth_open'); }
function closeAuth(){ $('#authBg').hidden=true; }
document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&!$('#authBg').hidden)closeAuth(); });
function paintTop(){ const u=Cloud.user;
  const tbAuth=$('#tbAuth'), tbAv=$('#tbAv');
  const isLoggingIn = hasLocalSession() && !Cloud.authResolved;
  const cp = (!u && isLoggingIn) ? cachedProfile() : null;
  // Show the account look for a live user OR while a saved session is restoring.
  const loggedLook = !!u || (isLoggingIn && !!cp);
  const name = u ? (S.name||'') : (cp ? (cp.name||'') : '');
  const avatar = (u && u.user_metadata && u.user_metadata.avatar_url) || (cp && cp.avatar) || '';
  const tbAuthM=$('#tbAuthM'), tbAvM=$('#tbAvM');
  if(loggedLook){ tbAuth.style.display='none'; tbAv.style.display='flex';
    if(tbAuthM)tbAuthM.style.display='none'; if(tbAvM)tbAvM.style.display='flex'; }
  else if(isLoggingIn){ tbAuth.style.display='none'; tbAv.style.display='none';
    if(tbAuthM)tbAuthM.style.display='none'; if(tbAvM)tbAvM.style.display='none'; }
  else { tbAuth.style.display=''; tbAuth.textContent='Sign in'; tbAv.style.display='none';
    if(tbAuthM)tbAuthM.style.display=''; if(tbAvM)tbAvM.style.display='none'; }
  const html=avHtml(name,avatar);
  tbAv.innerHTML=html; if(tbAvM)tbAvM.innerHTML=html; }
function paintProfile(){ $('#pStreak').textContent=streak();
  $('#pActs').innerHTML=`${S.xp||0} <small style="font-size:14px;color:var(--mut);font-weight:500">Lv ${xpLevel(S.xp)}</small>`;
  $('#pWords').textContent=wordsPracticed();
  const u=Cloud.user;
  const restoring = !u && hasLocalSession() && !Cloud.authResolved;
  const cp = restoring ? cachedProfile() : null;
  $('#profMail').textContent=u?(u.email||'Signed in'):(cp?(cp.email||'Signed in'):'Progress is saved on this device');
  $('#authBox').innerHTML=u
    ?`<div style="display:flex;align-items:center;gap:12px"><div class="tb-av" style="width:44px;height:44px">${avHtml(S.name,(u.user_metadata&&u.user_metadata.avatar_url))}</div>
       <div style="flex:1"><b>${esc(S.name||'Learner')}</b><div class="note">${esc(u.email||'')}</div></div>
       <button class="btn ghost sm" onclick="Cloud.out()">Sign out</button></div>`
    :restoring
    ?`<div style="display:flex;align-items:center;gap:12px"><div class="tb-av" style="width:44px;height:44px">${avHtml(cp&&cp.name,cp&&cp.avatar)}</div>
       <div style="flex:1"><b>${esc((cp&&cp.name)||'Learner')}</b><div class="note">Restoring your account…</div></div></div>`
    :`<div style="display:flex;flex-direction:column;gap:9px">
       <button class="btn black" onclick="openAuth()">Sign in / Create account</button>
       <div class="note" style="text-align:center">Sign in to sync your progress across devices — guest mode needs nothing.</div></div>`;
  const bel=$('#badges'); if(bel){ checkBadges(true); const got=S.badges||[]; const SVG=window.BADGE_SVG||{};
    bel.innerHTML=BADGES.map(b=>{const u=got.includes(b.id); const icon=SVG[b.s]?`<span class="bsvg">${SVG[b.s]}</span>`:`<span class="be">${b.e}</span>`;
      const prog=u?'':badgeProgress(b); const sub=u?'Unlocked':(prog?(prog+' · '+esc(b.d)):esc(b.d));
      return `<div class="badge${u?' got':''}">${icon}<span class="bt">${esc(b.t)}</span><span class="bd">${sub}</span></div>`;}).join('')
      +`<div class="badge-note">${S.freezes||0} streak freeze${(S.freezes||0)===1?'':'s'} available · protects a missed day</div>`; }
  paintTutorCard();
  $('#setPy').checked=!!S.settings.py; $('#setEn').checked=!!S.settings.en; $('#setSpeed').value=String(S.settings.speed||1);
  $('#setSfx').checked=S.settings.sfx!==false; $('#setVib').checked=S.settings.vib!==false;
  if($('#setDark'))$('#setDark').checked=S.settings.theme==='dark';
  if($('#setNotify'))$('#setNotify').checked=!!S.settings.notify && (!('Notification' in window)||Notification.permission==='granted');
  if($('#setMic'))$('#setMic').value=(S.settings.ptt!==false)?'ptt':'free';
  if($('#setAiSpeed'))$('#setAiSpeed').value=S.settings.aiSpeed||'slow';
  if($('#setAiVoice'))$('#setAiVoice').value=S.settings.aiVoice||'Aoede';
  const lv=$('#setLevel'); if(lv)lv.value=String(curLevel());
  const dr=$('#delAcctRow'); if(dr)dr.style.display=Cloud.user?'flex':'none'; }
// Level 2 is only selectable once HSK 1 is complete (placement pass or all lessons done).
function level2Unlocked(){ const h1=LESSONS.filter(x=>x.level===1); return h1.length>0 && h1.every(x=>S.doneScen[x.id]); }
function exportData(){ try{ const blob=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='jiayou-progress.json'; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000); toast('Your data was exported'); }catch(e){ toast('Export failed'); } }
function resetProgress(){ if(!confirm('Reset ALL progress on this device? This cannot be undone.'))return;
  S=structuredClone(DEF); S.settings=Object.assign(structuredClone(DEF.settings),{theme:document.documentElement.dataset.theme}); save();
  toast('Progress reset'); paintProfile(); paintHome(); paintLessons(); go('home'); }
async function deleteAccount(){ if(!Cloud.user){toast('Not signed in');return;}
  if(!confirm('Permanently delete your account and all saved data? This cannot be undone.'))return;
  try{ if(Cloud.sb){ await Cloud.sb.from('progress').delete().eq('user_id', Cloud.user.id);
    try{ await Cloud.sb.from('leaderboard').delete().eq('user_id',Cloud.user.id); }catch(e){}
    try{ await Cloud.sb.from('profiles').delete().eq('id',Cloud.user.id); }catch(e){} }
    S=structuredClone(DEF); try{store.removeItem('jiayou2');}catch(e){}
    await Cloud.out(); toast('Account data deleted'); go('home');
  }catch(e){ toast('Could not delete. Please email support'); } }
const FAQ=[
  ['How do I use the AI Tutor?','Tap AI Tutor, pick Free talk or Lessons, then Start. Hold or tap the mic to speak. Stuck? Tap Hint for suggested replies. When you finish, you get a report card of words used and corrections.'],
  ['What do the corrections become?','Every correction the tutor makes can be added to your review deck (Practice → Word Review → Your mistakes), so you drill your own real errors.'],
  ['How does Review work?','Spaced repetition: words you find hard come back sooner. Recognise mode shows the character; Recall mode shows the meaning and you remember the character.'],
  ['How do I unlock the next lesson?','Finish the current lesson (dialogue + roleplay). Level 2 unlocks once all Level 1 lessons are done, or by passing the placement test.'],
  ['Is my progress saved?','Yes — sign in with Google and it syncs across devices. You can export or delete your data anytime in Profile → Account.'],
  ['Can I install JiaYou like an app?','Yes. In your browser menu choose "Add to Home screen" — it opens full-screen and works offline for the basics.']
];
function showPolicy(which){ if(which==='help'){ openModalCard('How to use JiaYou', FAQ.map(q=>'Q: '+q[0]+'\n'+q[1]).join('\n\n'), true); return; }
  const t=which==='privacy'
  ? {h:'Privacy', b:'JiaYou stores your learning progress (lessons, words, streak, AI-tutor history) to sync it across your devices. We use Google sign-in for your account and PostHog for anonymous product analytics. Your AI-tutor audio is processed by Google Gemini to power the conversation and is not sold or shared. You can export or delete your data anytime from Settings. Questions: todukoya704@gmail.com.'}
  : {h:'Terms', b:'JiaYou is an educational app for learning Mandarin, provided as-is during beta with no warranty. The AI tutor can make mistakes — verify important information. Don\'t misuse the service or attempt to disrupt it. Beta features may change. By using JiaYou you accept these terms. Contact: todukoya704@gmail.com.'};
  openModalCard(t.h, t.b); }
function openModalCard(title, body, preserveLines){ // reuse the modal shell
  const card=document.createElement('div'); card.className='auth-bg'; card.id='policyBg';
  const bodyHtml=preserveLines?esc(body).replace(/\n/g,'<br>'):esc(body);
  card.innerHTML=`<div class="auth-card" style="text-align:left;max-width:440px;max-height:82vh;overflow-y:auto"><button class="auth-x" onclick="this.closest('.auth-bg').remove()"><span class="ic" data-ic="x"></span></button>
    <h2 class="auth-h" style="margin-bottom:12px">${esc(title)}</h2><p style="font-size:13.5px;line-height:1.6;color:var(--ink2);margin:0">${bodyHtml}</p></div>`;
  card.onclick=(e)=>{if(e.target===card)card.remove();};
  document.body.appendChild(card); card.querySelector('[data-ic]').innerHTML=I.x; }
function profTab(m){ const tabs={stats:'pfStats',tutor:'pfTutor',settings:'pfSettings',account:'pfAccount'};
  Object.entries(tabs).forEach(([k,id])=>{const e=$('#'+id);if(e)e.style.display=k===m?'':'none';});
  $$('#profTabs .vtab').forEach(b=>b.classList.toggle('on',b.dataset.pf===m)); }
function paintTutorCard(){ const tc=$('#tutorCard'); if(!tc)return;
  const p=S.profile||{}; const hasSaved=!!(p.cname||p.country||p.about);
  if(hasSaved&&!tc.dataset.editing){
    tc.innerHTML=`<div class="tp-saved">
      <div class="tp-header"><span class="note">Your tutor 小李 knows you as:</span><button class="btn ghost sm" onclick="editTutorProfile()">${I.pen} Edit</button></div>
      ${p.cname?`<div class="tp-row"><span class="tp-label">Name</span><span class="tp-val">${esc(p.cname)}</span></div>`:''}
      ${p.country?`<div class="tp-row"><span class="tp-label">Country</span><span class="tp-val">${esc(p.country)}</span></div>`:''}
      ${p.about?`<div class="tp-row"><span class="tp-label">About</span><span class="tp-val">${esc(p.about)}</span></div>`:''}
    </div>`; }
  else { tc.dataset.editing='1';
    tc.innerHTML=`<p class="note" style="margin:0 0 12px">Tell 小李 about you so lessons feel personal. All optional.</p>
      <div class="pfields">
        <label class="pf"><span>Your name</span><input type="text" id="pfName" placeholder="e.g. 小明 / Tomisin" maxlength="40" autocomplete="off" value="${esc(p.cname||'')}"></label>
        <label class="pf"><span>Where you live</span><input type="text" id="pfCountry" placeholder="e.g. Lagos, Nigeria" maxlength="50" autocomplete="off" value="${esc(p.country||'')}"></label>
        <label class="pf"><span>About you</span><input type="text" id="pfAbout" placeholder="e.g. a student who loves football" maxlength="120" autocomplete="off" value="${esc(p.about||'')}"></label>
        <button class="btn black" onclick="saveTutorProfile()">Save</button>
      </div>`; } }
function editTutorProfile(){ const tc=$('#tutorCard'); if(tc){tc.dataset.editing='1';paintTutorCard();} }
function saveTutorProfile(){ const cl=(s,n)=>String(s||'').replace(/\s+/g,' ').trim().slice(0,n);
  S.profile={cname:cl($('#pfName').value,40),country:cl($('#pfCountry').value,50),about:cl($('#pfAbout').value,120)};
  save(); const tc=$('#tutorCard'); if(tc)delete tc.dataset.editing; paintTutorCard(); toast('Saved'); }
// Note: the old saveSb()/saveGem() key-entry handlers were removed — Supabase config
// is baked in via js/config.js and the Gemini key lives server-side behind /api/chat.
document.addEventListener('change',e=>{
  if(e.target.id==='setLevel'){ const n=+e.target.value;
    if(n===2 && !level2Unlocked()){ e.target.value='1'; toast('Finish all Level 1 lessons to unlock Level 2'); return; }
    setLevel(n); }
  if(e.target.id==='setDark'){ S.settings.theme=e.target.checked?'dark':'light'; save(); applyTheme(); }
  if(e.target.id==='setSfx'){S.settings.sfx=e.target.checked;save();}
  if(e.target.id==='setVib'){S.settings.vib=e.target.checked;save(); if(e.target.checked)haptic();}
  if(e.target.id==='setNotify'){ if(e.target.checked){ Notify.enable().then(ok=>{ e.target.checked=ok; toast(ok?'Daily reminders on 加油':'Allow notifications in your browser to enable reminders'); }); } else { Notify.disable(); toast('Reminders off'); } }
  if(e.target.id==='setPy'){S.settings.py=e.target.checked;save();}
  if(e.target.id==='setEn'){S.settings.en=e.target.checked;save();}
  if(e.target.id==='setVoice'){S.settings.voice=e.target.value;save();}
  if(e.target.id==='setMic'){S.settings.ptt=(e.target.value==='ptt');save();if(window.AITalk){AITalk.ptt=S.settings.ptt;}toast('AI Tutor mic: '+(S.settings.ptt?'Push to talk':'Hands-free'));}
  if(e.target.id==='setSpeed'){S.settings.speed=+e.target.value;Player.rate=S.settings.speed;save();toast('Voice speed: '+(e.target.selectedOptions[0].textContent));}
  if(e.target.id==='setAiSpeed'){S.settings.aiSpeed=e.target.value;save();toast('Tutor speed: '+e.target.selectedOptions[0].textContent);}
  if(e.target.id==='setAiVoice'){S.settings.aiVoice=e.target.value;save();toast('Tutor voice: '+e.target.selectedOptions[0].textContent);} });
/* ---------- AI Talk Controller (immersive voice tutor) ---------- */
async function askTutor(system,contents){
  try{ const r=await fetch('/api/chat',{method:'POST',headers:await aiHeaders(),body:JSON.stringify({system,contents})});
    if(r.ok){ const j=await r.json(); if(j&&j.text) return j.text; } }catch(e){}
  return null;
}

/* ---------- AI Talk history + memory (stored on-device, no backend cost) ---------- */
const Hist={ KEY:'jy_ait_sessions', MEM:'jy_ait_memory',
  sessions(){ try{ return JSON.parse(store.getItem(this.KEY)||'[]'); }catch(e){ return []; } },
  add(s){ const a=this.sessions(); a.unshift(s); store.setItem(this.KEY,JSON.stringify(a.slice(0,20))); },
  clear(){ store.removeItem(this.KEY); store.removeItem(this.MEM); },
  memory(){ return store.getItem(this.MEM)||''; },
  setMemory(m){ if(m) store.setItem(this.MEM,String(m).slice(0,600)); } };

const ROLEPLAYS=[
  {id:'rp_coffee',zh:'咖啡店',en:'Order at a coffee shop',role:'You are a friendly barista at a Chinese coffee shop. Greet the customer and help them order a drink, ask hot or cold, take payment.',goal:'Order a drink and ask the price',words:['咖啡','茶','多少钱','谢谢','要','热','冰']},
  {id:'rp_directions',zh:'问路',en:'Ask for directions',role:'You are a helpful local on the street. The learner is lost and asks you how to get somewhere (e.g. the station, toilet, a shop). Give simple directions.',goal:'Ask where a place is and understand left/right/straight',words:['在哪儿','怎么走','左','右','直走','谢谢','请问']},
  {id:'rp_restaurant',zh:'餐厅',en:'Order food at a restaurant',role:'You are a waiter at a small Chinese restaurant. Greet the diner, recommend a dish, take their order, ask spicy or not.',goal:'Order food and a drink',words:['菜单','我要','米饭','水','好吃','辣','买单']},
  {id:'rp_shopping',zh:'买东西',en:'Buy something at a shop',role:'You are a shopkeeper. The learner wants to buy something (fruit, clothes). State prices, let them bargain a little.',goal:'Ask the price and buy an item',words:['多少钱','太贵了','便宜一点','我要','这个','谢谢']},
  {id:'rp_friend',zh:'交朋友',en:'Meet a new friend',role:'You are a friendly Chinese student meeting the learner for the first time. Ask their name, where they are from, what they like.',goal:'Introduce yourself and ask their name',words:['你好','你叫什么名字','我叫','你是哪国人','认识你很高兴']},
  {id:'rp_hotel',zh:'酒店',en:'Check in at a hotel',role:'You are a hotel receptionist. Help the guest check in, ask their name, give them a room number, mention breakfast time.',goal:'Check in and ask about breakfast',words:['你好','我要','房间','几号','早饭','几点','谢谢']}
];
const AITalk={ topic:'free', customTopic:'', level:2, englishHelp:true, ptt:false, _talking:false, talkMode:'free', lessonId:null, scenId:null, speed:'slow', voice:'Aoede', cultureCtx:'', cultureVocab:null, _pendingCulture:null, _pendingLesson:null, hist:[], _log:[], speaking:false, listening:false, busy:false, muted:false, ended:true, raf:null, sys:'', empties:0, _wired:false,
  TOPICS:[['free','Free chat'],['greet','Greetings'],['family','Family'],['food','Food & drink'],['shop','Shopping'],['way','Directions']],
  open(){ this.ended=false; this.level=curLevel(); this.hist=[]; this.empties=0;
    this.speed=S.settings.aiSpeed||'slow'; this.voice=S.settings.aiVoice||'Aoede';
    { const rep=$('#atReport'); if(rep)rep.hidden=true; }
    this.ptt = S.settings.ptt!==false; // default push-to-talk
    this._wire(); this.closeHistory(); this._showChooser(true); this._renderTopics(); this._color('idle');
    $('#atStatus').textContent=''; $('#atAi').innerHTML=''; $('#atUser').hidden=true; this._setBadge(null); this._startWave(); this._renderHistory();
    const signedIn=!!Cloud.user;
    if(signedIn){
      $('#atNote').innerHTML='Free voice tutor: 10 minutes a day. Just talk, it listens and replies.';
      const st=$('#atStart'); if(st){st.disabled=false;st.style.opacity='';st.style.display='';}
      const gb=$('#atGuestBanner'); if(gb)gb.style.display='none';
    } else {
      $('#atNote').innerHTML='';
      const st=$('#atStart'); if(st){st.disabled=true;st.style.display='none';}
      const gb=$('#atGuestBanner'); if(gb)gb.style.display='';
    }
    // A culture "Talk about it" launch jumps straight into the conversation.
    if(this._pendingCulture){ const t=this._pendingCulture; this._pendingCulture=null;
      this.cultureCtx=t.ai+' Use ONLY simple HSK 1 words and keep each turn to one short sentence.';
      this.cultureVocab=(t.phrases||[]).map(p=>p.z); this.talkMode='free'; this.topic='free';
      if(signedIn){ this._showChooser(false); $('#atNote').innerHTML='文化 · '+esc(t.en); setTimeout(()=>this.start(),250); }
    } else { this.cultureCtx=''; this.cultureVocab=null; }
    // A lesson "Practice with your tutor" launch jumps straight into mission mode for it.
    if(this._pendingLesson){ const l=findUnit(this._pendingLesson); this._pendingLesson=null;
      if(signedIn && l){ this.cultureCtx=''; this.talkMode='mission'; this.lessonId=l.id; this.level=l.level||curLevel();
        this._showChooser(false); $('#atNote').innerHTML='练习 · Lesson '+(l.lesson||'')+': '+esc(l.title.en); setTimeout(()=>this.start(),250); } } },
  launchLesson(id){ if(!Cloud.user){ openAuth(); return; } this._pendingLesson=id; go('aitalk'); },
  _wire(){ if(this._wired)return; this._wired=true;
    $('#atBack').onclick=()=>this.endWithReport(); $('#atEnd').onclick=()=>this.endWithReport();
    $('#atCapToggle').onclick=()=>$('#v-aitalk').classList.toggle('nocaps');
    $('#atInterrupt').onclick=()=>this.interrupt();
    { const sb=$('#atSuggestBtn'); if(sb)sb.onclick=()=>this.suggest(); }
    $('#atStart').onclick=()=>this.start();
    // Mic button: TAP to talk. First tap = AI listens; tap again = send & it replies.
    // Uses pointerdown (same reliable event hold-to-talk used), toggling each tap.
    const mic=$('#atMic');
    const toggleMic=(e)=>{
      if(this.mode!=='live'||!this.session){ if(!this.ptt) this.toggleMute(); return; }
      if(!this.ptt){ this.toggleMute(); return; }            // hands-free: tap = mute
      if(e&&e.preventDefault)e.preventDefault();
      if(!this._talking){                                     // ---- start my turn ----
        { const sg=$('#atSuggest'); if(sg)sg.hidden=true; }
        try{this._stopPlayback();}catch(_){} this.speaking=false;
        try{ this.session.sendRealtimeInput({activityStart:{}}); }catch(_){}
        this._talking=true; mic.classList.add('hold'); this.listening=true; this._color('listening');
        $('#atStatus').textContent='Listening… tap to send';
      } else {                                                // ---- end my turn -> AI replies right away ----
        try{ this.session.sendRealtimeInput({activityEnd:{}}); }catch(_){}
        this._talking=false; mic.classList.remove('hold'); this.listening=false;
        $('#atStatus').textContent='';                        // Live API replies immediately — no "thinking" step
      }
    };
    mic.addEventListener('pointerdown',toggleMic);
    $('#atSend').onclick=()=>{ const v=$('#atType').value.trim(); if(v){$('#atType').value='';this.userTurn(v);} };
    $('#atType').addEventListener('keydown',e=>{ if(e.key==='Enter'){const v=e.target.value.trim();if(v){e.target.value='';this.userTurn(v);}} });
    this._renderTopics();
    $$('#atLevelSeg button').forEach(b=>b.onclick=()=>{ this.level=+b.dataset.lv; $$('#atLevelSeg button').forEach(x=>x.classList.toggle('on',x===b)); this._renderTopics(); });
    $$('#atEngSeg button').forEach(b=>b.onclick=()=>{ this.englishHelp=b.dataset.en==='1'; $$('#atEngSeg button').forEach(x=>x.classList.toggle('on',x===b)); });
    $$('#atModeSeg button').forEach(b=>b.onclick=()=>{ this.talkMode=b.dataset.mode; $$('#atModeSeg button').forEach(x=>x.classList.toggle('on',x===b)); this._modeRows(); });
    const ls=$('#atLessonSel'); if(ls) ls.onchange=()=>{this.lessonId=ls.value;};
    const hb=$('#atHistBack'),hc=$('#atHistClose'); if(hb)hb.onclick=()=>this._renderHistList(); if(hc)hc.onclick=()=>this.closeHistory(); },
  _fillLessons(){ const sel=$('#atLessonSel'); if(!sel)return; const ll=LESSONS.filter(l=>l.level===this.level&&isLessonUnlocked(l));
    sel.innerHTML=ll.map(l=>`<option value="${l.id}">L${l.lesson}: ${esc(l.title.en)}</option>`).join('');
    if(ll.length) this.lessonId=sel.value; },
  // Topic chips = suggested (from lessons you've finished) + presets + "your own".
  _allTopics(){ const out=[];
    const done=LESSONS.filter(l=>S.doneScen[l.id]).sort((a,b)=>(b.level-a.level)||(b.lesson-a.lesson)).slice(0,3);
    done.forEach(l=>out.push(['sug:'+l.id,'🆕 '+l.title.en]));
    this.TOPICS.forEach(t=>out.push(t));
    out.push(['custom','✏️ My own topic']);
    return out; }
  ,_renderTopics(){ const el=$('#atTopics'); if(!el)return; const list=this._allTopics();
    if(!list.some(t=>t[0]===this.topic)) this.topic='free';
    el.innerHTML=list.map(t=>`<button class="at-topic ${t[0]===this.topic?'on':''}" data-t="${esc(t[0])}">${esc(t[1])}</button>`).join('')
      +`<div class="at-custom-wrap" id="atCustomWrap" style="display:${this.topic==='custom'?'flex':'none'}"><input id="atCustomIn" class="at-sel" maxlength="80" autocomplete="off" placeholder="What do you want to talk about? e.g. my weekend, food I like…" value="${esc(this.customTopic||'')}"></div>`;
    $$('#atTopics .at-topic').forEach(b=>b.onclick=()=>{ this.topic=b.dataset.t; $$('#atTopics .at-topic').forEach(x=>x.classList.toggle('on',x===b));
      const cw=$('#atCustomWrap'); if(cw)cw.style.display=this.topic==='custom'?'flex':'none'; if(this.topic==='custom'){ const ci=$('#atCustomIn'); if(ci)setTimeout(()=>ci.focus(),30); } });
    const ci=$('#atCustomIn'); if(ci)ci.oninput=()=>{ this.customTopic=ci.value; }; }
  // Human-readable description of the chosen topic, fed into the tutor's system prompt.
  ,_topicText(){ const t=this.topic||'free';
    if(t==='custom'){ return (this.customTopic||'').replace(/\s+/g,' ').trim().slice(0,80)||'free chat'; }
    if(t.indexOf('sug:')===0){ const l=LESSONS.find(x=>x.id===t.slice(4));
      if(l) return l.title.en+' (practise these words: '+l.words.slice(0,8).map(w=>w.zh).join(' ')+')'; }
    return ((this.TOPICS.find(x=>x[0]===t)||[])[1]||'free chat').replace(/^[^ ]+ /,''); }
  ,_modeRows(){ const m=this.talkMode; const lr=$('#atLessonRow'),tp=$('#atTopics');
    if(lr)lr.style.display=m==='mission'?'flex':'none'; if(tp)tp.style.display=m==='free'?'flex':'none';
    if(m==='mission')this._fillLessons(); },
  _showChooser(b){ $$('#atLevelSeg button').forEach(x=>x.classList.toggle('on',+x.dataset.lv===this.level));
    $$('#atEngSeg button').forEach(x=>x.classList.toggle('on',(x.dataset.en==='1')===this.englishHelp));
    $$('#atModeSeg button').forEach(x=>x.classList.toggle('on',x.dataset.mode===this.talkMode));
    this._modeRows();
    $('#atChooser').style.display=b?'':'none'; $('#atLive').style.display=b?'none':'flex';
    const wv=$('#atWave'); if(wv){ if(b)wv.classList.remove('hidden'); else wv.classList.add('hidden'); } },
  _setBadge(mode){ const el=$('#atBadge'); if(!el)return;
    if(mode==='live'){ el.hidden=false; el.className='at-badge live'; el.textContent='● Live'; }
    else if(mode==='text'){ el.hidden=false; el.className='at-badge text'; el.textContent='Text mode'; }
    else { el.hidden=true; } },
  // Word-segment the Chinese (spaces between words) for readability, like the reference UI.
  _segZh(zh){ try{ if(window.Intl&&Intl.Segmenter){ const s=this._zhSeg||(this._zhSeg=new Intl.Segmenter('zh',{granularity:'word'}));
    return [...s.segment(zh)].map(x=>x.segment).join(' ').replace(/\s+([，。！？、；：「」『』…—）])/g,'$1').replace(/（\s+/g,'（').trim(); } }catch(e){} return zh; },
  _color(s){ this.state=s; const c={idle:'#3a4a6a',connecting:'#3a4a6a',listening:'#3766b8',thinking:'#7a5bd0',speaking:'#2f8f5e'}[s]||'#3a4a6a'; this._stateCol=c;
    const v=$('#v-aitalk'); v.style.setProperty('--at-c',c); const g=v.querySelector('.at-glow'); if(g)g.style.opacity=(s==='idle')?'.3':'.5';
    const orb=$('#atOrb'); if(orb){ const st={listening:'is-listening',thinking:'is-thinking',speaking:'is-speaking'}[s]||'is-idle';
      orb.className='siri-orb '+st; }
    $('#atStatus').textContent={idle:'',connecting:'Connecting',listening:'Listening',thinking:'Thinking',speaking:'Speaking'}[s]||'';
    if(this.ptt && this.mode==='live' && s==='listening' && !this._talking) $('#atStatus').textContent='Tap to talk';
    $('#atInterrupt').hidden=(s!=='speaking'); },
  _a(hex,al){ const n=parseInt(hex.slice(1),16); return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${al})`; },
  _startWave(){ const c=$('#atWave'); if(!c)return; const x=c.getContext('2d'); const DPR=Math.min(2,window.devicePixelRatio||1);
    const resize=()=>{ c.width=Math.max(1,Math.floor(c.clientWidth*DPR)); c.height=Math.max(1,Math.floor(c.clientHeight*DPR)); };
    resize(); if(!this._waveBound){ this._waveBound=true; addEventListener('resize',()=>{ if(!this.ended)resize(); }); }
    c.classList.remove('hidden');
    const self=this,t0=performance.now(); if(this._sm==null)this._sm=0;
    const layers=[{f:1.1,s:0.5,col:'#1e3a8f',a:.55,base:.46},{f:1.7,s:-0.8,col:'#2f6fe0',a:.5,base:.58},
                  {f:2.5,s:1.2,col:'#38bdf8',a:.42,base:.68},{f:3.5,s:-1.6,col:'#7dd3fc',a:.3,base:.78}];
    cancelAnimationFrame(this.raf);
    (function draw(now){ if(self.ended)return; const t=(now-t0)/1000;
      self._outLvl=(self._outLvl||0)*0.9; self._micLvl=(self._micLvl||0)*0.9;
      const real = self.speaking ? (self._outLvl||0) : self.listening ? (self._micLvl||0) : 0;
      const target = self.speaking ? Math.min(0.96, 0.5+real*0.55+0.22*Math.abs(Math.sin(t*5)))
                   : self.listening ? Math.min(0.85, 0.24+real*0.6+0.05*Math.sin(t*2))
                   : self.busy ? 0.34 : 0.12;
      self._sm += (target-self._sm)*0.09; const lv=self._sm;
      const orb=document.getElementById('atOrb'); if(orb)orb.style.setProperty('--lvl',lv.toFixed(3));
      // Draw the ambient wave only on the chooser screen (not during live session)
      if(!c.classList.contains('hidden')){
        const w=c.width,h=c.height;
        x.clearRect(0,0,w,h); x.globalCompositeOperation='screen';
        for(let i=0;i<layers.length;i++){
          const L=layers[i]; const amp = (0.04+0.06*lv)*h * (0.6+0.4*Math.sin(t*0.5+i));
          const yb = h*(L.base);
          x.beginPath(); x.moveTo(0,h);
          for(let px=0;px<=w;px+=Math.max(6,8*DPR)){ const k=px/w*Math.PI*2*L.f;
            const y=yb - Math.sin(k+t*L.s+i)*amp - Math.sin(k*0.5 - t*L.s*0.7 + i)*amp*0.4; x.lineTo(px,y); }
          x.lineTo(w,h); x.closePath();
          let g=x.createLinearGradient(0,yb-amp*2.2,0,h); g.addColorStop(0,self._a(L.col,0)); g.addColorStop(1,self._a(L.col,L.a*0.55));
          x.fillStyle=g; x.fill(); }
        x.globalCompositeOperation='source-over'; }
      self.raf=requestAnimationFrame(draw); })(t0); },
  start(){ if(!Cloud.user){ openAuth(); return; }
    this._showChooser(false); this.hist=[]; this.busy=false; this.muted=false; this.speaking=false; this.listening=false; this._talking=false; this.empties=0;
    this._failed=false; this.mode=null; this._aiText=''; this._userText=''; this._micLvl=0; this._outLvl=0; this._turnPending=false; this._turnId=0;
    this._resumeHandle=null; this._reconnecting=false; this._reconnects=0; this._log=[];
    this._admin=false; this._remaining=null; this._reportedSec=0; this._activeSec=0; this._lastTick=0; clearInterval(this._usageTimer);
    // Resolve mission lesson words if in mission mode
    this._missionLesson=null; this._missionWords=[]; this._roleplay=null;
    if(this.talkMode==='mission'&&this.lessonId){ const ls=findUnit(this.lessonId);
      if(ls){ this._missionLesson=ls; this._missionWords=(ls.words||[]).map(w=>w.zh); } }
    $('#atMic').classList.remove('muted'); $('#atUser').hidden=true; $('#atAi').innerHTML=''; $('#atNote').textContent=''; { const sg=$('#atSuggest'); if(sg){sg.hidden=true;sg.innerHTML='';} }
    $('#atTypeRow').style.display='none';
    // Create + unlock the AudioContext NOW, inside the user-gesture (the Start tap),
    // so browser autoplay policy lets us play/capture audio after the async setup.
    try{ this._actx=new (window.AudioContext||window.webkitAudioContext)(); if(this._actx.resume)this._actx.resume(); this._unlock(); }catch(e){ this._actx=null; }
    this.sys=this._sys(); this._color('connecting'); this.startLive(); },

  /* ===== Real-time Gemini Live engine (native audio over WebSocket) ===== */
  async startLive(){ this.mode='live';
    // Lazy-load pinyin-pro so we can show pinyin under the tutor's Chinese captions.
    if(!this._pyFn){ import('https://esm.sh/pinyin-pro@3').then(pp=>{ this._pyFn=pp.pinyin; }).catch(()=>{}); }
    try{
      // 1) Mic permission first (so a denial fails fast into the fallback).
      // IMPORTANT (mobile): echoCancellation/noiseSuppression put the mic stream into the
      // phone's "voice-call" audio mode, which routes the tutor's voice to the quiet EARPIECE
      // instead of the loud main speaker. Push-to-talk doesn't need that processing (the mic is
      // gated and playback stops while you hold to talk), so we turn it OFF to keep the loud
      // speaker. Hands-free keeps it on (it needs echo cancellation to avoid hearing itself).
      const micProc = this.ptt
        ? { channelCount:1, echoCancellation:false, noiseSuppression:false, autoGainControl:false }
        : { channelCount:1, echoCancellation:true,  noiseSuppression:true,  autoGainControl:true  };
      this.stream=await navigator.mediaDevices.getUserMedia({audio:micProc});
      if(this.ended)return this._teardownAudio();
      this._initPlayback();
      // 2) Open the Live session. Retry across keys (attempt++) if a connect is
      //    rate-limited, so a momentarily-full project fails over to another one.
      let err=null; this._keyAttempt=0;
      for(let attempt=0; attempt<3 && !this.ended; attempt++){
        try{ this.session=await this._openSession(null,attempt); this._keyAttempt=attempt; err=null; break; }
        catch(e){ if(e&&e.quota){ this._teardownAudio(); this._quotaReached(); return; } err=e; this.session=null; }
      }
      if(this.ended)return this.close();
      if(!this.session){ throw err||new Error('connect failed'); }
      this._startCapture();
      // Make sure the speaker output is truly running BEFORE the greeting audio arrives,
      // otherwise the first reply gets scheduled into a suspended clock and is never heard.
      await this._ensureRunning();
      if(this.ended)return this.close();
      // Kick off: ask the tutor to greet first.
      const greet=this.talkMode==='roleplay'&&this._roleplay
        ?`(Begin the role-play) Stay in character and open the scene in ONE short, simple Mandarin sentence to get the learner started.`
        :this.talkMode==='mission'&&this._missionLesson
        ?`(Begin lesson practice) The learner is practising Lesson ${this._missionLesson.lesson}: ${this._missionLesson.title.en}. Greet them in ONE short sentence, then IMMEDIATELY ask your first simple, direct question that makes them answer using one of this lesson's target words. Keep it short and clear.`
        :'(Begin the lesson) Greet me warmly in simple Mandarin and ask one short opening question about the topic.';
      try{ this.session.sendClientContent({turns:[{role:'user',parts:[{text:greet}]}], turnComplete:true}); }catch(e){}
      this._setBadge('live'); this.listening=false; this._color('idle'); $('#atStatus').textContent='';
      Track.ev('ai_tutor_start',{topic:this.topic,level:this.level,ptt:this.ptt});
      this._startUsageTimer();
    }catch(e){ if(e&&e.quota){ this._teardownAudio(); this._quotaReached(); return; } this._liveFail(e); }
  },
  /* ---- daily free-time quota (admins unlimited) ---- */
  // Only "active" time counts against the daily quota: AI responding (audio out) or the
  // learner actually talking (holding PTT, or hands-free mic open). Idle/thinking is free.
  _isActive(){ if(this.mode!=='live')return false;
    if(this.state==='speaking')return true;                              // AI is responding
    if(this._talking)return true;                                        // user holding to talk
    if(!this.ptt && this.state==='listening' && !this.muted)return true; // hands-free mic streaming
    return false; },
  _startUsageTimer(){ this._activeSec=0; this._reportedSec=0; this._lastTick=Date.now(); clearInterval(this._usageTimer);
    this._usageTimer=setInterval(()=>this._tickUsage(),2000); this._tickUsage(); },
  _tickUsage(){ if(this.ended||this.mode!=='live'){ clearInterval(this._usageTimer); return; }
    const now=Date.now(); const dt=(now-(this._lastTick||now))/1000; this._lastTick=now;
    if(this._isActive()) this._activeSec=(this._activeSec||0)+dt;
    const used=Math.floor(this._activeSec||0);
    const el=$('#atBadge');
    if(el){ el.hidden=false; el.className='at-badge live';
      el.textContent=this._admin?'● Live · ∞':('● Live · '+this._fmt(Math.max(0,(this._remaining||0)-used))+' left'); }
    if(!this._admin && this._remaining!=null && used>=this._remaining){ this._flushUsage(); this._limitReached(); return; }
    if(used-(this._reportedSec||0)>=20){ const d=used-this._reportedSec; this._reportedSec=used; this._reportUsage(d); } },
  async _reportUsage(delta){ if(this._admin||delta<=0)return; try{ await fetch('/api/usage',{method:'POST',headers:await aiHeaders(),body:JSON.stringify({seconds:delta})}); }catch(e){} },
  _flushUsage(){ clearInterval(this._usageTimer); if(this._admin)return;
    const used=Math.floor(this._activeSec||0); const d=used-(this._reportedSec||0); this._reportedSec=used; if(d>0)this._reportUsage(d); },
  // Tell the learner how much AI-tutor time they have left today (called when a session ends).
  _remainingNotice(){ if(this._admin||this._remaining==null)return;
    const rem=Math.max(0,Math.floor((this._remaining||0)-(this._activeSec||0)));
    if(rem<=0){ toast("That's your AI tutor time for today — see you tomorrow!"); return; }
    const m=Math.floor(rem/60), s=rem%60;
    toast('AI tutor: '+(m?m+' min ':'')+(s||!m?s+' sec ':'')+'left today'); },
  _fmt(s){ s=Math.max(0,s|0); const m=Math.floor(s/60),ss=s%60; return m+':'+(ss<10?'0':'')+ss; },
  _limitReached(){ this._teardownAudio(); this.mode=null; this.speaking=false; this.listening=false; this._setBadge(null); this._color('idle');
    $('#atStatus').textContent='Daily limit reached'; $('#atUser').hidden=true;
    $('#atAi').innerHTML='<span class="ai-zh han">时间到了！</span><span class="ai-py">shíjiān dào le!</span><span class="ai-en">That\'s your 10 free minutes of AI Tutor for today — great work! Come back tomorrow to keep practising.</span>'; },
  _quotaReached(){ this.mode=null; this.speaking=false; this.listening=false; this._setBadge(null); this._color('idle');
    $('#atStatus').textContent='Daily limit reached'; $('#atUser').hidden=true;
    $('#atAi').innerHTML='<span class="ai-zh han">明天见！</span><span class="ai-py">míngtiān jiàn!</span><span class="ai-en">You\'ve used your 10 free minutes of AI Tutor today. It resets tomorrow — see you then!</span>'; },
  // The HSK words the learner is studying — sent so the tutor grounds in their vocab.
  _vocab(){ try{
    // Culture "talk about it": focus on that topic's key phrases
    if(this.cultureCtx&&this.cultureVocab&&this.cultureVocab.length) return this.cultureVocab;
    // In mission mode, focus on the lesson's new words
    if(this.talkMode==='mission'&&this._missionWords&&this._missionWords.length) return this._missionWords;
    if(this.talkMode==='roleplay'&&this._roleplay) return this._roleplay.words;
    const all=(window.HSK&&HSK.words)?HSK.words:[]; const seen={},out=[];
    for(const w of all){ if(!w.w)continue; if(this.level===1&&(w.lv||w.h)!==1)continue; if(!seen[w.w]){ seen[w.w]=1; out.push(w.w); } }
    return out.slice(0,400); }catch(e){ return []; } },
  // Launch the tutor straight into a culture conversation about a topic.
  launchCulture(t){ this._pendingCulture=t; go('aitalk'); },
  _missionContext(){ if(this.cultureCtx) return this.cultureCtx;
    if(this.talkMode==='roleplay'&&this._roleplay){ const r=this._roleplay;
      return `ROLE-PLAY MODE. ${r.role}\nStay fully in character the whole time — do NOT break role to teach. The learner's GOAL is: ${r.goal}. Helpful words: ${r.words.join(' ')}. Keep your Mandarin to HSK ${this.level===1?'1':'1-2'} and ONE short sentence per turn. Gently guide them toward the goal; if they make a real mistake, model the correct line briefly in character, then continue. When they complete the goal, react naturally and warmly wrap up the scene.`; }
    if(this.talkMode!=='mission'||!this._missionLesson)return '';
    const l=this._missionLesson; const wds=(l.words||[]).map(w=>w.zh+' ('+w.py+') '+w.en).join('; ');
    return `LESSON PRACTICE MODE (strict). You are quizzing the learner on Lesson ${l.lesson}: ${l.title.en} (${l.title.zh}). Below are the EXACT new words they just learned. Your ONE job is to make them actively PRODUCE each of these words by asking simple, direct questions, one at a time:
TARGET WORDS: ${wds}

HOW TO RUN IT:
- Go through the target words ONE BY ONE. For each, ask a short, clear question (HSK ${this.level===1?'1':'1-2'} only) that naturally requires that word in the answer.
- After they answer: confirm if correct, or gently say the correct version once, then praise briefly and move to the NEXT target word with a new question.
- If they are stuck or silent, give them the word + a one-line example, ask them to repeat it, then continue.
- Keep YOUR turns to one short sentence. Do NOT drift into unrelated chit-chat. Stay focused on drilling these specific words.
- When every target word has been used or practised, warmly congratulate them, say they have completed the lesson practice, and recap the words they used. Then you may offer a tiny free chat.`; },
  // Mint a token + open a Live session. resumeHandle != null reconnects; attempt
  // shifts which Gemini key/project is used (for connect-time failover).
  async _openSession(resumeHandle,attempt){
    const mc=this._missionContext();
    const r=await fetch('/api/live-token',{method:'POST',headers:await aiHeaders(),body:JSON.stringify({topic:this.topic,level:this.level,vocab:this._vocab(),englishHelp:this.englishHelp,memory:Hist.memory(),profile:(S.profile||{}),ptt:this.ptt,speed:this.speed,voice:this.voice,mission:mc||undefined,attempt:attempt||0})});
    if(r.status===403){ const e=new Error('quota'); e.quota=true; throw e; }
    if(!r.ok) throw new Error('token '+r.status);
    const j=await r.json(); const token=j.token, model=j.model;
    this._admin=!!j.admin; if(typeof j.remaining==='number') this._remaining=j.remaining;
    const mod=await import('https://esm.sh/@google/genai@2.9.0'); this._Modality=mod.Modality;
    const ai=new mod.GoogleGenAI({apiKey:token, httpOptions:{apiVersion:'v1alpha'}});
    const cfg={ responseModalities:[mod.Modality.AUDIO] };
    if(resumeHandle) cfg.sessionResumption={handle:resumeHandle};
    return await ai.live.connect({ model,
      callbacks:{
        onopen:()=>{},
        onmessage:(m)=>this._onLive(m),
        onerror:()=>this._liveFail('connection error'),
        onclose:()=>{ if(this.ended||this.mode!=='live'||this._failed)return;
          if(this._resumeHandle&&!this._reconnecting) this._reconnect(); else this._liveFail('connection closed'); },
      },
      config:cfg,
    });
  },
  // Seamlessly reconnect a dropped session (network blip or the ~10-min connection cap),
  // restoring context via the resumption handle. No re-greeting.
  async _reconnect(){ if(this.ended||this._reconnecting)return; this._reconnecting=true;
    this._reconnects=(this._reconnects||0)+1; if(this._reconnects>5){ this._reconnecting=false; return this._liveFail('reconnect limit'); }
    // Reuse the SAME key the session connected on — the resumption handle is tied to it.
    try{ this.session=await this._openSession(this._resumeHandle,this._keyAttempt||0); this._reconnecting=false; }
    catch(e){ this._reconnecting=false; this._liveFail('reconnect failed'); }
  },
  _onLive(m){ if(this.ended)return; const sc=m.serverContent;
    // Save the latest resumption handle; reconnect proactively before a forced GoAway.
    if(m.sessionResumptionUpdate){ const u=m.sessionResumptionUpdate; if(u.resumable&&u.newHandle) this._resumeHandle=u.newHandle; }
    if(m.goAway&&!this._reconnecting&&this._resumeHandle) this._reconnect();
    if(sc){
      if(sc.outputTranscription&&sc.outputTranscription.text){ this._aiText+=sc.outputTranscription.text; this._renderAI(); }
      if(sc.inputTranscription&&sc.inputTranscription.text){ this._userText+=sc.inputTranscription.text; const el=$('#atUser'); el.hidden=false; el.textContent=this._userText; }
    }
    let audio=m.data;
    if(!audio&&sc&&sc.modelTurn&&sc.modelTurn.parts){ for(const p of sc.modelTurn.parts){ if(p.inlineData&&p.inlineData.data){ audio=p.inlineData.data; break; } } }
    if(audio){ if(!this.speaking){ this.speaking=true; this.listening=false; this._color('speaking'); } this._enqueue(audio); }
    // Honour a barge-in only when it's real: in push-to-talk that means the user is
    // actually holding the mic. Otherwise it's the model hearing itself — ignore it so
    // it doesn't cut its own sentence (text shows but audio stops).
    if(sc&&sc.interrupted && !(this.ptt && !this._talking)){ this._stopPlayback(); this.speaking=false; this.listening=true; this._color('listening'); }
    if(sc&&sc.turnComplete){ this._turnPending=true;
      const sp=this._splitZhEn(this._aiText);
      if(this._userText&&this._userText.trim()) (this._log||(this._log=[])).push({r:'u',t:this._userText.trim()});
      if(sp.zh||sp.en) (this._log||(this._log=[])).push({r:'a',zh:sp.zh,en:sp.en});
      this._userText='';
      const el=$('#atAi'); if(el&&el.dataset.en!=='1') this._translate(sp.zh,this._turnId||0);
      if(this._srcs&&this._srcs.size===0) this._toListening(); }
  },
  _hasHan(s){ return /[一-鿿]/.test(s||''); },
  // Split the tutor's line into the Chinese part (top + pinyin) and any English it spoke.
  _splitZhEn(raw){ raw=String(raw||'').replace(/[\(（]|[\)）]/g,' ');
    const zh=raw.replace(/[A-Za-z][A-Za-z0-9'’.,!?;:\-& ]*/g,' ').replace(/\s{2,}/g,' ').trim();
    const en=(raw.match(/[A-Za-z][A-Za-z0-9'’.,!?;:\-& ]*/g)||[]).join(' ').replace(/\s{2,}/g,' ').trim();
    return {zh,en}; },
  _renderAI(){ const {zh,en}=this._splitZhEn(this._aiText); const han=this._hasHan(zh); let py='';
    try{ if(this._pyFn&&han) py=this._pyFn(zh,{toneType:'symbol'}); }catch(e){}
    const el=$('#atAi'); const zhDisp=han?this._segZh(zh):zh;
    el.innerHTML=`<span class="ai-zh han">${esc(zhDisp)}</span>${py?`<span class="ai-py">${esc(py)}</span>`:''}${en?`<span class="ai-en">${esc(en)}</span>`:''}`;
    el.dataset.turn=String(this._turnId||0); el.dataset.en=en?'1':''; },
  // Translate each finished Chinese line to English (only if it actually contains Chinese).
  async _translate(zh,id){ if(!zh||!zh.trim()||!this._hasHan(zh))return;
    try{ const r=await fetch('/api/chat',{method:'POST',headers:await aiHeaders(),
        body:JSON.stringify({system:'You translate Mandarin Chinese into short, natural English. Reply with ONLY the English translation — no quotes, no pinyin, no notes.',contents:[{role:'user',parts:[{text:zh}]}]})});
      if(!r.ok)return; const j=await r.json(); const en=((j&&j.text)||'').trim().replace(/^["']|["']$/g,'');
      if(!en)return; const el=$('#atAi');
      if(el&&el.dataset.turn===String(id)&&!el.querySelector('.ai-en')) el.insertAdjacentHTML('beforeend',`<span class="ai-en">${esc(en)}</span>`);
    }catch(e){} },
  _toListening(){ this._turnPending=false; this._aiText=''; this._turnId=(this._turnId||0)+1; if(this.ended)return; this.speaking=false; this.listening=true; this._color('listening'); },
  // ---- playback: base64 PCM16 @24kHz mono, gapless scheduler ----
  _initPlayback(){ try{ if(!this._actx)this._actx=new (window.AudioContext||window.webkitAudioContext)(); if(this._actx.resume)this._actx.resume(); this._playHead=0; this._srcs=new Set(); }catch(e){} },
  // Play one silent sample to fully unlock audio on mobile (must run inside a gesture).
  _unlock(){ try{ const ctx=this._actx; if(!ctx)return; const b=ctx.createBuffer(1,1,22050); const s=ctx.createBufferSource(); s.buffer=b; s.connect(ctx.destination); s.start(0); }catch(e){} },
  // Resume the context and wait (briefly) until it's actually 'running'.
  async _ensureRunning(){ const ctx=this._actx; if(!ctx)return;
    for(let i=0;i<25 && ctx.state!=='running' && !this.ended;i++){ try{ await ctx.resume(); }catch(e){} if(ctx.state==='running')break; await new Promise(r=>setTimeout(r,40)); } },
  _enqueue(b64){ const ctx=this._actx; if(!ctx)return; if(ctx.state==='suspended'&&ctx.resume)ctx.resume(); const i16=this._b64ToI16(b64); if(!i16.length)return;
    const f=new Float32Array(i16.length); let sum=0; for(let i=0;i<i16.length;i++){ const v=i16[i]/32768; f[i]=v; sum+=v*v; }
    this._outLvl=Math.max(this._outLvl,Math.min(1,Math.sqrt(sum/i16.length)*3.5));
    const ab=ctx.createBuffer(1,f.length,24000); ab.getChannelData(0).set(f);
    const src=ctx.createBufferSource(); src.buffer=ab; src.connect(ctx.destination);
    // Cushion the first chunk of each reply ~60ms into the future so the audio engine
    // doesn't clip the start (which dropped words like the user's name); stays gapless
    // because once playHead is ahead of now, max() keeps the back-to-back scheduling.
    const now=ctx.currentTime; const at=Math.max(now+0.06,this._playHead); try{ src.start(at); }catch(e){} this._playHead=at+ab.duration;
    this._srcs.add(src); src.onended=()=>{ this._srcs.delete(src); if(this._srcs.size===0&&!this.ended){ if(this._turnPending)this._toListening(); } }; },
  _stopPlayback(){ if(this._srcs){ this._srcs.forEach(s=>{try{s.stop();}catch(e){}}); this._srcs.clear(); } if(this._actx)this._playHead=this._actx.currentTime; this._turnPending=false; },
  // ---- mic capture: downsample to 16kHz PCM16, base64, stream ----
  _startCapture(){ try{
    const ctx=this._actx; if(!ctx)return; if(ctx.state==='suspended'&&ctx.resume)ctx.resume();
    const src=ctx.createMediaStreamSource(this.stream); const sp=ctx.createScriptProcessor(2048,1,1); this._sp=sp;
    const sink=ctx.createGain(); sink.gain.value=0; src.connect(sp); sp.connect(sink); sink.connect(ctx.destination);
    const inRate=ctx.sampleRate;
    sp.onaudioprocess=(e)=>{ if(this.ended||!this.session)return;
      // Push-to-talk: only send while the mic button is held. Hands-free: send unless muted.
      if(this.ptt){ if(!this._talking)return; } else if(this.muted){ return; }
      const inp=e.inputBuffer.getChannelData(0); let sum=0; for(let i=0;i<inp.length;i++)sum+=inp[i]*inp[i];
      const rms=Math.sqrt(sum/inp.length); this._micLvl=Math.max(this._micLvl,Math.min(1,rms*4));
      // Hands-free soft echo gate (suppresses the tutor's own voice leaking back through
      // the speaker): while the tutor speaks, only send clearly-louder speech. PTT skips this.
      if(!this.ptt && this.speaking && rms < 0.085) return;
      const pcm=this._down(inp,inRate,16000); if(!pcm.length)return;
      try{ this.session.sendRealtimeInput({audio:{data:this._i16ToB64(pcm),mimeType:'audio/pcm;rate=16000'}}); }catch(e){} };
  }catch(e){} },
  _down(input,inRate,outRate){ if(outRate>=inRate){ const o=new Int16Array(input.length); for(let i=0;i<input.length;i++){ const s=Math.max(-1,Math.min(1,input[i])); o[i]=s<0?s*32768:s*32767; } return o; }
    // Averaging (anti-alias) downsample — cleaner 16kHz audio than nearest-neighbour,
    // which the model transcribes more reliably.
    const ratio=inRate/outRate, n=Math.floor(input.length/ratio), o=new Int16Array(n);
    for(let i=0;i<n;i++){ const a=Math.floor(i*ratio), b=Math.min(input.length,Math.floor((i+1)*ratio)); let sum=0,c=0;
      for(let j=a;j<b;j++){ sum+=input[j]; c++; } let s=c?sum/c:(input[a]||0); s=Math.max(-1,Math.min(1,s)); o[i]=s<0?s*32768:s*32767; } return o; },
  _i16ToB64(i16){ const b=new Uint8Array(i16.buffer,i16.byteOffset,i16.byteLength); let s=''; const C=0x8000; for(let i=0;i<b.length;i+=C)s+=String.fromCharCode.apply(null,b.subarray(i,i+C)); return btoa(s); },
  _b64ToI16(b64){ const bin=atob(b64),n=bin.length,by=new Uint8Array(n); for(let i=0;i<n;i++)by[i]=bin.charCodeAt(i); return new Int16Array(by.buffer,0,n>>1); },
  _teardownAudio(){ try{ this._sp&&(this._sp.onaudioprocess=null,this._sp.disconnect()); }catch(e){}
    try{ this._stopPlayback(); }catch(e){} try{ this._actx&&this._actx.close(); }catch(e){}
    try{ this.stream&&this.stream.getTracks().forEach(t=>t.stop()); }catch(e){}
    this._sp=null; this._actx=null; this.stream=null;
    try{ this.session&&this.session.close&&this.session.close(); }catch(e){} this.session=null; },
  _liveFail(why){ if(this._failed||this.ended||this.mode!=='live')return; this._failed=true;
    this._teardownAudio(); this.mode='fallback'; this.speaking=false; this.listening=false;
    this._setBadge('text'); $('#atTypeRow').style.display = SR ? 'none' : 'flex'; this._aiText=''; this._userText='';
    $('#atUser').hidden=true; this._color('thinking'); this.greet(); },
  _sys(){ const tp=this._topicText(); const lv=this.level;
    return `You are 小李 (Xiǎo Lǐ), a fun, patient Mandarin tutor for an English speaker at HSK ${lv===1?'1':'1—2'} level. Topic: ${tp}.\nRULES: Reply with ONE short simplified-Chinese sentence (${lv===1?'max ~8 characters, ONLY HSK1 words':'max ~12 characters, ONLY HSK1—2 words'}), then its pinyin, then a short English gloss. Speak slowly and simply. If the learner makes a mistake or uses English, kindly correct them and explicitly ask them to repeat the correct Chinese phrase out loud. Teach them by introducing one new simple word related to the topic naturally. Always keep the conversation going by asking a simple question or prompting them to repeat. Format EXACTLY:\nZH: ...\nPY: ...\nEN: ...`; },
  _parse(out){ const zh=((out.match(/ZH[:：]\s*(.+)/i)||[])[1]||(out||'').split('\n')[0]||'').trim();
    const py=((out.match(/PY[:：]\s*(.+)/i)||[])[1]||'').trim(); const en=((out.match(/EN[:：]\s*(.+)/i)||[])[1]||'').trim(); return {zh,py,en}; },
  async greet(){ this.busy=true; this._color('thinking');
    const out=await askTutor(this.sys,[{role:'user',parts:[{text:'(start) Greet me warmly and ask one simple opening question about the topic.'}]}]);
    if(this.ended)return;
    if(out){ this.hist.push({role:'model',parts:[{text:out}]}); this.aiSay(this._parse(out)); }
    else { const d=this.level===1?{zh:'你好！你叫什么名字？',py:'Nǐ hǎo! Nǐ jiào shénme míngzi?',en:"Hello! What's your name?"}:{zh:'你好！今天怎么样？',py:'Nǐ hǎo! Jīntiān zěnmeyàng?',en:'Hello! How are you today?'};
      this.aiSay(d,true); } },
  aiSay(d,demo){ this.busy=false; this.speaking=true; this.listening=false; this._color('speaking');
    if(d&&d.zh&&!demo) (this._log||(this._log=[])).push({r:'a',zh:d.zh,en:d.en});
    $('#atAi').innerHTML=`<span class="ai-zh han">${esc(d.zh)}</span>${d.py?`<span class="ai-py">${esc(d.py)}</span>`:''}${d.en?`<span class="ai-en">${esc(d.en)}</span>`:''}`;
    const after=()=>{ this.speaking=false; if(this.ended)return; if(demo) this._aiDown(); else this.listen(); };
    this._speak(d.zh, after); },
  _speak(zh,after){ try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(zh); u.lang='zh-CN'; u.rate=(this.level===1?0.78:0.86)*(S.settings.speed||1);
      if(TTS._best)u.voice=TTS._best;
      let done=false; const fin=()=>{ if(done)return; done=true; after&&after(); }; u.onend=fin; u.onerror=fin;
      speechSynthesis.speak(u); setTimeout(fin, 1400+zh.length*430); }catch(e){ after&&after(); } },
  _aiDown(){ this.busy=false; this._color('idle');
    $('#atNote') && ($('#atNote').textContent='');
    $('#atUser').hidden=false; $('#atUser').innerHTML='AI tutor is unavailable right now. <button class="btn black sm" onclick="AITalk.start()">Retry</button>'; },
  listen(){ if(this.ended||this.muted)return; this.speaking=false; this.busy=false; this.listening=true; this._color('listening');
    if(!SR){ this.listening=false; this._color('idle'); $('#atTypeRow').style.display='flex'; $('#atStatus').textContent='Type your reply'; return; }
    listenOnce(t=>{ if(t){ this.empties=0; this.userTurn(t); } },
      ()=>{ if(this.ended||this.muted||this.busy||this.speaking||!this.listening)return;
        if(++this.empties<=3){ setTimeout(()=>{ if(this.listening&&!this.busy&&!this.speaking&&!this.muted&&!this.ended) this.listen(); },350); }
        else { this.listening=false; this._color('idle'); $('#atStatus').textContent='Tap mic to talk'; } }); },
  userTurn(text){ if(this.ended)return; this.listening=false; this.busy=true; this._color('thinking');
    (this._log||(this._log=[])).push({r:'u',t:text});
    $('#atUser').hidden=false; $('#atUser').textContent=text; this.hist.push({role:'user',parts:[{text}]});
    askTutor(this.sys,this.hist).then(out=>{ if(this.ended)return;
      if(out){ this.hist.push({role:'model',parts:[{text:out}]}); this.aiSay(this._parse(out)); }
      else { this.busy=false; this._color('idle');
        $('#atAi').innerHTML='<span class="ai-zh">连接失败</span><span class="ai-en">AI tutor is unavailable right now. Please try again in a moment.</span>'; } }); },
  toggleMute(){ this.muted=!this.muted; $('#atMic').classList.toggle('muted',this.muted);
    if(this.mode==='live'){ $('#atStatus').textContent=this.muted?'Mic muted':({speaking:'Speaking',listening:'Listening'}[this.state]||''); return; }
    // fallback engine
    if(this.muted){ this.listening=false; this.empties=0; try{speechSynthesis.cancel();}catch(e){} this._color('idle'); $('#atStatus').textContent='Paused'; }
    else { this.empties=0; this.listen(); } },
  interrupt(){ if(this.mode==='live'){ this._stopPlayback(); this.speaking=false; this.listening=true; this._color('listening'); return; }
    try{speechSynthesis.cancel();}catch(e){} this.speaking=false; this.empties=0; this.listen(); },
  _halt(){ this.listening=false; this.speaking=false; this.busy=false; try{speechSynthesis.cancel();}catch(e){}
    if(this.mode==='live'){ try{this._teardownAudio();}catch(e){} } },
  close(){ this._flushUsage(); this._persist(); this.ended=true; this.mode=null; this._halt(); cancelAnimationFrame(this.raf); this.raf=null;
    const rep=$('#atReport'); if(rep)rep.hidden=true; if(typeof go==='function')go('home'); },
  // End the conversation and show a learning report card (words used, corrections,
  // what to practice next) instead of just dropping the user back home.
  async endWithReport(){
    const log=(this._log||[]).slice(); const rp=this._roleplay;
    if(this.mode!=='live' || log.length<2){ if(this.mode==='live'){ this._flushUsage(); this._remainingNotice(); } this.close(); return; }
    // Stop the live session + audio, but stay on the AI screen to show the card.
    this._flushUsage(); this._remainingNotice();
    Hist.add({t:Date.now(),topic:this.topic,level:this.level,turns:log}); this._summarize(log);
    Track.ev('ai_tutor_end',{turns:log.length,topic:this.topic,level:this.level});
    bumpActivity('aitutor');
    this._log=[]; this.ended=true; this.mode=null; this._halt(); cancelAnimationFrame(this.raf); this.raf=null;
    const rep=$('#atReport'); if(!rep){ go('home'); return; }
    rep.hidden=false;
    rep.innerHTML=`<div class="atr-inner"><div class="atr-loading"><div class="atr-spin"></div><p>Reviewing your conversation…</p></div></div>`;
    let data=null; try{ data=await this._analyze(log, rp); }catch(e){ data=null; }
    this._renderReport(data, log, rp);
  },
  async _analyze(log, rp){
    const text=log.map(x=>x.r==='u'?('Learner: '+x.t):('Tutor: '+(x.zh||'')+(x.en?(' ('+x.en+')'):''))).join('\n').slice(0,3000);
    const goalLine=rp?`\nThis was a ROLE-PLAY. The learner's goal was: "${rp.goal}". Also return "passed": true if they broadly achieved the goal in Mandarin (be encouraging/lenient for a beginner), else false.`:'';
    const sys=`You are a Mandarin tutor reviewing a short HSK 1-2 practice conversation. The "Learner" lines are the student (a beginner). Analyse ONLY the learner's Mandarin. Reply with ONLY compact JSON, no markdown:
{"words":["汉字 the learner USED correctly, max 8"],
 "corrections":[{"said":"what the learner said wrong (their words)","should":"the corrected Mandarin","note":"one short English reason (e.g. word order, wrong measure word, tone)"}],
 "practice":"one short, specific, encouraging English tip on what to practise next"${rp?',\n "passed": true or false':''}}
Only include REAL mistakes in corrections (max 4); if they spoke well, return an empty corrections array. Keep everything short.${goalLine}`;
    const r=await fetch('/api/chat',{method:'POST',headers:await aiHeaders(),body:JSON.stringify({system:sys,maxTokens:900,contents:[{role:'user',parts:[{text}]}]})});
    if(!r.ok) throw new Error('analyze'); const j=await r.json();
    const m=(j.text||'').match(/\{[\s\S]*\}/); if(!m) throw new Error('parse');
    return JSON.parse(m[0]);
  },
  _renderReport(data, log, rp){ const rep=$('#atReport'); if(!rep)return;
    const userTurns=log.filter(x=>x.r==='u').length;
    // Role-play: grade pass/fail on the goal, award + mark done.
    let rpBanner='';
    if(rp){ const passed=!!(data&&data.passed);
      if(passed && !(S.missions&&S.missions[rp.id]&&S.missions[rp.id].passed)){ S.missions=S.missions||{}; S.missions[rp.id]={passed:true,date:todayKey()}; bumpActivity('mission'); checkBadges(); save(); if(window.confetti)try{confetti({particleCount:80,spread:65,origin:{y:.6}});}catch(e){} }
      rpBanner=`<div class="atr-rp ${passed?'pass':'fail'}">
        <div class="atr-rp-tag">${passed?'Mission complete':'Almost there'}</div>
        <div class="atr-rp-goal">Goal: ${esc(rp.en)}</div>
        <div class="atr-rp-msg">${passed?'You reached the goal — '+(XP_FOR.mission||30)+' XP!':'Not quite — give it another go!'}</div></div>`; }
    const words=(data&&Array.isArray(data.words))?data.words.filter(w=>this._hasHan(w)).slice(0,8):[];
    const fixes=(data&&Array.isArray(data.corrections))?data.corrections.filter(c=>c&&c.should).slice(0,4):[];
    this._lastFixes=fixes;
    const wordChips=words.length?`<div class="atr-sec"><div class="atr-lbl">Words you used</div>
      <div class="atr-chips">${words.map(w=>`<button class="atr-chip han" onclick="TTS.speak('${esc(w)}')">${esc(w)}</button>`).join('')}</div></div>`:'';
    const fixList=fixes.length?`<div class="atr-sec"><div class="atr-lbl">Corrections (${fixes.length})</div>
      ${fixes.map(c=>`<div class="atr-fix">
        <div class="atr-fix-said">${esc(c.said||'')}</div>
        <div class="atr-fix-should han" onclick="TTS.speak('${esc(c.should)}')">${esc(c.should)} ${I.spk}</div>
        ${c.note?`<div class="atr-fix-note">${esc(c.note)}</div>`:''}</div>`).join('')}
      <button class="btn black sm atr-addfix" onclick="AITalk.addFixes()">Add these to my review deck</button></div>`
      :`<div class="atr-sec"><div class="atr-clean">Clean run! No corrections this time. 太好了!</div></div>`;
    const practice=(data&&data.practice)?`<div class="atr-practice"><span class="atr-lbl">Practise next</span>${esc(data.practice)}</div>`:'';
    rep.innerHTML=`<div class="atr-inner">
      <div class="atr-top"><div class="atr-badge"><div class="atr-badge-ic">${I.talk}</div></div>
        <h2>${rp?esc(rp.en):'Nice conversation!'}</h2>
        <p class="atr-meta">${userTurns} turns spoken · +${XP_FOR.aitutor||25} XP</p></div>
      ${rpBanner}${wordChips}${fixList}${practice}
      <button class="btn black lg atr-done" onclick="AITalk.close()">Done</button>
    </div>`;
  },
  addFixes(){ const fixes=this._lastFixes||[]; if(!fixes.length)return;
    S.fixes=S.fixes||[]; let added=0;
    fixes.forEach(c=>{ if(!c||!c.should)return;
      if(!S.fixes.some(f=>f.should===c.should)){ S.fixes.unshift({said:c.said||'',should:c.should,note:c.note||'',t:Date.now()}); added++; } });
    S.fixes=S.fixes.slice(0,60); save();
    const btn=$('.atr-addfix'); if(btn){ btn.textContent='Added to your review deck'; btn.disabled=true; }
    toast('Added '+added+' to your review deck'); Track.ev('fixes_added',{n:added}); },
  // Scaffolding: when stuck, suggest 2-3 short things the learner could say next.
  _suggFallback:[{zh:'我不知道',py:'wǒ bù zhīdào',en:"I don't know"},{zh:'我不明白',py:'wǒ bù míngbái',en:"I don't understand"},{zh:'请再说一遍',py:'qǐng zài shuō yí biàn',en:'Please say it again'}],
  _renderSugg(arr,box){ this._sugg=arr.slice(0,3);
    box.innerHTML=`<button class="at-sug-close" onclick="document.getElementById('atSuggest').hidden=true">${I.x}</button>`
      +this._sugg.map((s,i)=>`<button class="at-sug" onclick="AITalk.useSuggestion(${i})"><span class="han">${esc(s.zh||'')}</span><span class="sg-py">${esc(s.py||'')}</span><span class="sg-en">${esc(s.en||'')}</span></button>`).join(''); },
  async suggest(){ if(this._suggesting||this.ended)return; const box=$('#atSuggest'); if(!box)return;
    this._suggesting=true; box.hidden=false; box.innerHTML='<div class="at-sug-load">Finding suggestions…</div>';
    let arr=[];
    try{
      const recent=(this._log||[]).slice(-6).map(x=>x.r==='u'?('Learner: '+x.t):('Tutor: '+(x.zh||''))).join('\n');
      const sys=`Help an HSK ${this.level===1?'1':'1-2'} beginner who is stuck in a Mandarin conversation. Suggest 3 SHORT, natural things THEY (the learner) could say next, in simple HSK ${this.level===1?'1':'1-2'} Chinese. Reply ONLY compact JSON: [{"zh":"汉字","py":"pinyin","en":"english"}]`;
      const r=await fetch('/api/chat',{method:'POST',headers:await aiHeaders(),body:JSON.stringify({system:sys,maxTokens:700,contents:[{role:'user',parts:[{text:recent||'(the tutor just greeted them)'}]}]})});
      if(r.ok){ const j=await r.json(); const mm=(j.text||'').match(/\[[\s\S]*\]/); if(mm){ try{const p=JSON.parse(mm[0]); if(Array.isArray(p))arr=p.filter(s=>s&&s.zh);}catch(_){} } }
    }catch(e){}
    // Always show SOMETHING — fall back to universal "stuck" phrases if the AI call failed.
    if(!arr.length) arr=this._suggFallback;
    this._renderSugg(arr,box);
    this._suggesting=false; },
  useSuggestion(i){ const s=(this._sugg||[])[i]; if(!s)return; const zh=String(s.zh||''); if(!zh)return;
    const box=$('#atSuggest'); if(box)box.hidden=true;
    $('#atUser').hidden=false; $('#atUser').textContent=zh; (this._log||(this._log=[])).push({r:'u',t:zh});
    if(this.mode==='live'&&this.session){ try{ this._stopPlayback(); }catch(_){} this.speaking=false;
      try{ this.session.sendClientContent({turns:[{role:'user',parts:[{text:zh}]}],turnComplete:true}); }catch(_){}
      this._color('listening'); }
    else { this.userTurn(zh); }
    Track.ev('suggestion_used'); },
  // ---- on-device history + rolling memory ----
  _persist(){ const log=this._log||[]; this._log=[]; if(log.length<2)return;
    Hist.add({t:Date.now(),topic:this.topic,level:this.level,turns:log}); this._summarize(log);
    Track.ev('ai_tutor_end',{turns:log.length,topic:this.topic,level:this.level});
    bumpActivity('aitutor'); /* talking with the tutor keeps your streak + earns XP */ },
  async _summarize(log){ try{
    const text=log.map(x=>x.r==='u'?('Learner said: '+x.t):('Tutor: '+(x.zh||'')+(x.en?(' — '+x.en):''))).join('\n').slice(0,2800);
    const prev=Hist.memory();
    const sys='You keep a short running memory of a Mandarin learner for their tutor. In 1-2 short sentences, note what they practiced and anything they struggled with, so the tutor can continue next time. Reply with ONLY the note.';
    const r=await fetch('/api/chat',{method:'POST',headers:await aiHeaders(),body:JSON.stringify({system:sys,contents:[{role:'user',parts:[{text:(prev?('Earlier memory: '+prev+'\n\n'):'')+'Latest session:\n'+text}]}]})});
    if(r.ok){ const j=await r.json(); const m=(j.text||'').trim(); if(m) Hist.setMemory(m); }
  }catch(e){} },
  _topicLabel(t){ if(t==='custom')return 'My topic'; if((t||'').indexOf('sug:')===0){ const l=LESSONS.find(x=>x.id===t.slice(4)); return l?l.title.en:'Lesson'; } return ((this.TOPICS.find(x=>x[0]===t)||[])[1]||'Conversation'); },
  _itemRow(s,i,cls){ const d=new Date(s.t), turns=(s.turns||[]).length;
    return `<button class="${cls}" onclick="AITalk.openSession(${i})"><span><span class="hl">${esc(this._topicLabel(s.topic))} · Level ${s.level}</span><span class="hs">${d.toLocaleDateString()} · ${d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})} · ${turns} lines</span></span><span class="hgo">›</span></button>`; },
  // Compact recent list on the chooser panel; "See all" opens the full sheet.
  _renderHistory(){ const el=$('#atHistory'); if(!el)return; const ss=Hist.sessions();
    if(!ss.length){ el.innerHTML=''; return; }
    el.innerHTML=`<div class="ath-h"><span>Recent conversations</span>${ss.length>3?'<button class="ath-seeall" onclick="AITalk.openHistory()">See all ('+ss.length+') →</button>':''}</div>`
      + ss.slice(0,3).map((s,i)=>this._itemRow(s,i,'ath-item')).join(''); },
  openHistory(){ const sh=$('#atHistSheet'); if(!sh)return; sh.hidden=false; this._renderHistList(); },
  openSession(i){ const sh=$('#atHistSheet'); if(!sh)return; sh.hidden=false; this.viewSession(i); },
  closeHistory(){ const sh=$('#atHistSheet'); if(sh)sh.hidden=true; },
  _renderHistList(){ $('#atHistBack').hidden=true; $('#atHistTitle').textContent='Past conversations';
    const ss=Hist.sessions(), body=$('#atHistBody');
    if(!ss.length){ body.innerHTML='<div class="ath-empty">No conversations yet.<br>Start talking and they\'ll show up here.</div>'; return; }
    body.innerHTML=ss.map((s,i)=>{ const d=new Date(s.t), turns=(s.turns||[]).length;
      return `<button class="ath-item" onclick="AITalk.viewSession(${i})"><span><span class="hl">${esc(this._topicLabel(s.topic))} · Level ${s.level}</span><span class="hs">${d.toLocaleDateString()} · ${d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})} · ${turns} lines</span></span><span class="hgo">›</span></button>`;
    }).join('')+`<button class="ath-clear" onclick="AITalk.clearHistory()">Clear all history</button>`; },
  viewSession(i){ const s=Hist.sessions()[i]; if(!s)return;
    $('#atHistBack').hidden=false; $('#atHistTitle').textContent=this._topicLabel(s.topic)+' · L'+s.level;
    const body=$('#atHistBody');
    body.innerHTML=(s.turns||[]).map(x=>x.r==='u'
      ? `<div class="ath-msg u"><span class="zh">${esc(x.t)}</span></div>`
      : `<div class="ath-msg a"><span class="zh han">${esc(x.zh||'')}</span>${x.en?`<span class="en">${esc(x.en)}</span>`:''}</div>`).join('')
      || '<div class="ath-empty">No transcript saved for this one.</div>'; },
  clearHistory(){ Hist.clear(); this._renderHistory(); this._renderHistList(); toast('History cleared'); }
};;

/* ---------- onboarding + placement test ---------- */
const Onboard={ step:0, qi:0, score:0, path:'', qs:null, _speaking:false,
  POOL:[
    {type:'mean',q:'What does 你好 mean?',a:'Hello',w:['Goodbye','Thank you','Sorry']},
    {type:'mean',q:'What does 谢谢 mean?',a:'Thank you',w:['Hello','Sorry','Goodbye']},
    {type:'mean',q:'What does 老师 mean?',a:'Teacher',w:['Student','Doctor','Friend']},
    {type:'mean',q:'What does 水果 mean?',a:'Fruit',w:['Water','Vegetable','Rice']},
    {type:'mean',q:'What does 医院 mean?',a:'Hospital',w:['School','Hotel','Restaurant']},
    {type:'mean',q:'What does 飞机 mean?',a:'Airplane',w:['Train','Taxi','Bus']},
    {type:'mean',q:'What does 朋友 mean?',a:'Friend',w:['Family','Classmate','Person']},
    {type:'pin',q:'Which character is "chī" (to eat)?',a:'吃',w:['七','茶','车']},
    {type:'pin',q:'Which character is "shuǐ" (water)?',a:'水',w:['火','木','土']},
    {type:'pin',q:'Which character is "rén" (person)?',a:'人',w:['大','入','八']},
    {type:'pin',q:'Which character is "xuéshēng" (student)?',a:'学生',w:['先生','医生','老师']},
    {type:'sent',q:'What does this mean?<br><span class="ob-zh han">我想喝茶。</span>',a:'I want to drink tea.',w:['I want to eat rice.','I like coffee.','I can speak Chinese.']},
    {type:'sent',q:'What does this mean?<br><span class="ob-zh han">今天天气很好。</span>',a:'The weather is nice today.',w:['Today is Monday.','I am very happy.','It is very cold today.']},
    {type:'sent',q:'What does this mean?<br><span class="ob-zh han">她是我的朋友。</span>',a:'She is my friend.',w:['She is my teacher.','She is my mother.','She is my classmate.']},
    {type:'sent',q:'What does this mean?<br><span class="ob-zh han">我在学校学习。</span>',a:'I study at school.',w:['I work at school.','I live at school.','I eat at school.']},
    {type:'listen',q:'Listen and pick the correct meaning.',zh:'你叫什么名字？',a:'What is your name?',w:['How old are you?','Where are you from?','How are you?']},
    {type:'listen',q:'Listen and pick the correct meaning.',zh:'这个多少钱？',a:'How much does this cost?',w:['What is this?','Where is this?','Do you have this?']},
    {type:'listen',q:'Listen and pick the correct meaning.',zh:'我喜欢吃苹果。',a:'I like to eat apples.',w:['I want to buy apples.','I have an apple.','Apples are expensive.']},
    {type:'speak',q:'Say this in Chinese (tap to start recording):',zh:'你好',e:'Hello',a:'你好'},
    {type:'speak',q:'Say this in Chinese (tap to start recording):',zh:'谢谢',e:'Thank you',a:'谢谢'},
  ],
  TONES:[{z:'妈',p:'mā',e:'mother',d:'1st tone: high & flat ‾'},{z:'麻',p:'má',e:'hemp',d:'2nd tone: rising /'},{z:'马',p:'mǎ',e:'horse',d:'3rd tone: dip then rise ∨'},{z:'骂',p:'mà',e:'scold',d:'4th tone: sharp fall \\'}],
  PHR:[{z:'你好',p:'nǐ hǎo',e:'Hello'},{z:'谢谢',p:'xiè xie',e:'Thank you'},{z:'对不起',p:'duì bu qǐ',e:'Sorry'},{z:'没关系',p:'méi guān xi',e:"It's okay"},{z:'再见',p:'zài jiàn',e:'Goodbye'},{z:'多少钱',p:'duō shao qián',e:'How much?'},{z:'我不懂',p:'wǒ bù dǒng',e:"I don't understand"},{z:'加油',p:'jiā yóu',e:'You can do it!'}],
  PKEY:'jy_onboard_prog',
  // Persist in-progress onboarding so backgrounding/closing the app (common on iOS Safari)
  // doesn't restart the placement test from the beginning.
  _save(){ try{ store.setItem(this.PKEY,JSON.stringify({step:this.step,qi:this.qi,score:this.score,path:this.path,qs:this.qs})); }catch(e){} },
  _clear(){ try{ store.removeItem(this.PKEY); }catch(e){} },
  _restore(){ try{ const p=JSON.parse(store.getItem(this.PKEY)||'null');
    if(p&&typeof p.step==='number'){ this.step=p.step; this.qi=p.qi||0; this.score=p.score||0; this.path=p.path||''; this.qs=p.qs||null; return true; } }catch(e){} return false; },
  open(force){ if(!force && S.onboarded) return; this.step=0; this.qi=0; this.score=0; this.path=''; this.qs=null;
    if(!force) this._restore();   // resume where they left off if they came back mid-flow
    const bg=$('#onboardBg'); if(bg){ bg.hidden=false; this.render(); } Track.ev('onboard_open',{force:!!force,resumed:this.step>0}); },
  close(done){ const bg=$('#onboardBg'); if(bg)bg.hidden=true; this._clear();
    if(done && !S.onboarded){ S.onboarded=true; S.xp=(S.xp||0)+25; save(); toast('+25 XP · Welcome to JiaYou!'); checkBadges(); Track.ev('onboard_done',{path:this.path,score:this.score}); }
    try{ paintHome(); paintProfile(); paintLessons(); }catch(e){} },
  // "Look around first": let a new user explore before committing to the primer/test.
  // Doesn't mark them onboarded, so the quick setup is still offered later.
  preview(){ Track.ev('onboard_preview'); this.close(false);
    toast('Look around! Tap Profile → Beginner intro anytime to do the quick setup.'); go('home'); },
  sayLoud(z){ if(this._speaking)return; this._speaking=true;
    try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(z); u.lang='zh-CN'; u.rate=0.72; u.volume=1.0;
      if(TTS._best)u.voice=TTS._best;
      u.onend=()=>{this._speaking=false;}; u.onerror=()=>{this._speaking=false;};
      speechSynthesis.speak(u); setTimeout(()=>{this._speaking=false;},3000);
    }catch(e){ this._speaking=false; } },
  shuffle(arr){ const a=[...arr]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; },
  pickQs(){ this.qs=this.shuffle(this.POOL).slice(0,10); },
  go(s){ this.step=s; this.render(); },
  answer(pick){ if(this._answering)return; this._answering=true;
    const q=this.qs[this.qi]; const correct=(pick===q.a); if(correct)this.score++;
    $$('#onboardCard .ob-opt').forEach(b=>{ b.disabled=true;
      if(b.textContent===q.a) b.classList.add('correct');
      else if(b.textContent===pick && !correct) b.classList.add('wrong'); });
    setTimeout(()=>{ this._answering=false; this.qi++; if(this.qi>=this.qs.length) this.showResult(); else this.renderQ(); },correct?700:1400); },
  // Pronunciation question: use browser STT to check (with a graceful fallback for
  // phones/browsers where Chinese speech recognition isn't available or fails).
  listenSpeak(){ const q=this.qs[this.qi]; const btn=$('#obRecBtn'); const fb=$('#obSpeakFb');
    if(!SR){ this._speakFallback("Your browser can't record voice here."); return; }
    if(btn){ btn.innerHTML=I.mic+'Listening…'; btn.disabled=true; }
    if(fb){ fb.textContent=''; fb.className='ob-speak-fb'; }
    let got='';
    listenOnce(
      t=>{ got=(t||'').trim(); },
      ()=>{ if(btn){ btn.innerHTML=I.mic+'Tap to record'; btn.disabled=false; }
        const ok=got&&(got.includes(q.a)||q.a.includes(got)||norm(got)===norm(q.a));
        if(ok){ this.score++; if(fb){ fb.textContent='Nice — you said it!'; fb.className='ob-speak-fb correct'; } this._advanceSpeak(1100); }
        else if(got){ if(fb){ fb.textContent='Heard "'+got+'". Tap to try again.'; fb.className='ob-speak-fb wrong'; } }
        else { this._speakFallback("Didn't catch that."); }
      },
      null); },
  _speakFallback(msg){ const fb=$('#obSpeakFb'); const btn=$('#obRecBtn'); if(btn){ btn.innerHTML=I.mic+'Tap to record'; btn.disabled=false; }
    if(fb){ fb.className='ob-speak-fb'; fb.innerHTML=`<div class="ob-fb-msg">${esc(msg)}</div>
      <button class="btn ghost sm" onclick="Onboard._selfConfirm()">Yes, I said it</button>`; } },
  _selfConfirm(){ this.score++; const fb=$('#obSpeakFb'); if(fb){ fb.textContent='Great!'; fb.className='ob-speak-fb correct'; } this._advanceSpeak(500); },
  _advanceSpeak(d){ setTimeout(()=>{ this.qi++; if(this.qi>=this.qs.length)this.showResult(); else this.renderQ(); },d); },
  showResult(){ const total=this.qs?this.qs.length:(this.path==='new'?0:10);
    const pass=this.path==='test'&&this.score>=7; const c=$('#onboardCard'); if(!c)return;
    if(pass){ this.unlockAllHSK1(); setLevel(2); }
    Track.ev('placement_result',{score:this.score,total,pass,path:this.path});
    const isTest=this.path==='test';
    c.innerHTML=`<div class="ob-mark han">${pass?'太棒了！':isTest?'加油！':'你会说中文了！'}</div>
      <h2>${pass?'Level 2 unlocked!':(isTest?'Start with Level 1':'Welcome aboard!')}</h2>
      <p class="ob-sub">${isTest
        ?(pass?'You scored <b>'+this.score+'/'+total+'</b> — you already know HSK 1! All HSK 1 lessons are open, and HSK 2 Lesson 1 is unlocked.'
              :'You scored <b>'+this.score+'/'+total+'</b> — no worries! Level 1 will teach you everything step by step.')
        :'You just learned the tones and survival phrases — great start! Level 1 lessons are ready for you.'}</p>
      <div class="ob-result-badge">${(window.BADGE_SVG&&window.BADGE_SVG[pass?'bdg-trophy':'bdg-sprout'])||''}</div>
      <button class="btn black lg" onclick="Onboard.close(true);go('home')">Start learning →</button>
      <button class="btn ghost" onclick="Onboard.close(true);go('aitalk')">Try the AI Tutor</button>`; },
  // When the test is passed: mark all HSK1 lessons as done so they're all unlocked.
  unlockAllHSK1(){ const h1=LESSONS.filter(l=>l.level===1); h1.forEach(l=>{S.doneScen[l.id]=true;}); save(); },
  renderQ(){ const c=$('#onboardCard'); if(!c||!this.qs)return;
    const q=this.qs[this.qi]; const total=this.qs.length;
    const progress=`<div class="ob-prog"><span>${this.qi+1}/${total}</span><div class="ob-bar"><i style="width:${(this.qi/total)*100}%"></i></div><span class="ob-sc">${I.check}${this.score}</span></div>`;
    const labels={mean:'Character meaning',pin:'Pinyin match',sent:'Sentence comprehension',listen:'Listening',speak:'Pronunciation'};
    if(q.type==='speak'){
      c.innerHTML=`${progress}<div class="ob-qtype">${labels[q.type]}</div>
        <h2 class="ob-question">${q.q}</h2>
        <div class="ob-speak-target"><span class="ob-zh han">${q.zh}</span><span class="ob-en">${q.e}</span></div>
        <button class="btn ghost ob-listen" onclick="Onboard.sayLoud('${esc(q.zh)}')">${I.spk}Hear it first</button>
        <button class="btn black lg" id="obRecBtn" onclick="Onboard.listenSpeak()">${I.mic}Tap to record</button>
        <div id="obSpeakFb" class="ob-speak-fb"></div>
        <button class="ob-skip-q" onclick="Onboard.qi++;if(Onboard.qi>=Onboard.qs.length)Onboard.showResult();else Onboard.renderQ();">Skip this question</button>`;
      return; }
    let extra='';
    if(q.type==='listen') extra=`<button class="btn ghost ob-listen" onclick="Onboard.sayLoud('${esc(q.zh)}')">${I.spk}Play audio</button>`;
    const opts=this.shuffle([q.a,...q.w]);
    c.innerHTML=`${progress}<div class="ob-qtype">${labels[q.type]}</div>
      <h2 class="ob-question">${q.q}</h2>${extra}
      <div class="ob-opts">${opts.map(o=>`<button class="ob-opt" onclick="Onboard.answer('${esc(o)}')">${esc(o)}</button>`).join('')}</div>`;
    if(q.type==='listen') setTimeout(()=>this.sayLoud(q.zh),500); },
  render(){ const c=$('#onboardCard'); if(!c)return; const st=this.step; this._save();
    if(st===0){ c.innerHTML=`<div class="ob-skip"><button onclick="Onboard.close(false)">Skip</button></div>
      <div class="ob-mascot">🐼</div>
      <div class="ob-mark han">加油</div><h2>Hi! I'm Pàng Pàng 🐼</h2>
      <p class="ob-sub">I'll be your guide. Learn Mandarin Chinese (HSK 1–2) with guided lessons, a live AI tutor, and real culture.</p>
      <p class="ob-sub"><b>How much Chinese do you know?</b></p>
      <div class="ob-choices">
        <button class="btn black lg" onclick="Onboard.path='new';Onboard.go(1)">I'm brand new to Chinese</button>
        <button class="btn ghost lg" onclick="Onboard.path='test';Onboard.pickQs();Onboard.go(3)">I know some — test me!</button>
        <button class="ob-preview" onclick="Onboard.preview()">Just let me look around first →</button>
      </div>`; }
    else if(st===1){ c.innerHTML=`<div class="ob-skip"><button onclick="Onboard.go(2)">Skip →</button></div>
      <h2>The 4 tones of Mandarin</h2>
      <p class="ob-sub">The same syllable "ma" means 4 different things depending on the tone. <b>Tap each to hear it:</b></p>
      <div class="ob-tones">${this.TONES.map(t=>`<button class="ob-tone" onclick="Onboard.sayLoud('${t.z}')">
        <span class="z han">${t.z}</span><span class="p">${t.p}</span><span class="e">${t.e}</span><span class="d">${t.d}</span></button>`).join('')}</div>
      <button class="btn black lg" onclick="Onboard.go(2)">Next: survival phrases →</button>`; }
    else if(st===2){ c.innerHTML=`<div class="ob-skip"><button onclick="Onboard.close(true)">Skip →</button></div>
      <h2>8 survival phrases</h2>
      <p class="ob-sub">These will carry you far. <b>Tap to hear, then try saying them:</b></p>
      <div class="ob-phrases">${this.PHR.map(p=>`<button class="ob-phr" onclick="Onboard.sayLoud('${p.z}')">
        <span class="z han">${p.z}</span><span class="p">${p.p}</span><span class="e">${p.e}</span><span class="spk">${I.spk}</span></button>`).join('')}</div>
      <button class="btn black lg" onclick="Onboard.showResult()">I'm ready — start learning →</button>`; }
    else if(st===3){ this.renderQ(); } } };

/* ---------- boot ---------- */
protectStreak(); checkBadges(true); seedMilestones();
if(S.settings.notify){ try{ Notify.schedule(); }catch(e){} }   // keep the daily reminder rolling
buildNav(); applyTheme(); TTS.load(); Track.init(); Cloud.init(); paintTop(); paintHome(); paintLessons(); paintLib(); paintReviewHome(); paintProfile();
go('home');
