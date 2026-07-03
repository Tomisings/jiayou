'use strict';
/* ================================================================
   团团 Tuántuan — the JiaYou panda, drawn 100% in SVG code.
   Roles are strict: the PANDA is the learning companion (greets,
   cheers, nudges); the ORB is the AI tutor's voice. Never both.
   Poses: wave · idle · happy · celebrate · think · sleepy
   Animation style modelled on Telegram greeting stickers: big arm
   wave, ear wiggles, head rock, squash-and-stretch pop-in — parts
   are grouped (<g class="p-head/p-earL/p-armW">) so CSS can move
   them independently.
   ================================================================ */
window.Panda={
  svg(pose,size){ size=size||96; pose=pose||'idle';
    const ink='#2a2d3a', inner='#454a5e';
    /* Rounder ears, higher on the head */
    const earL=`<g class="p-earL"><circle cx="50" cy="38" r="21" fill="${ink}"/><circle cx="50" cy="38" r="9.5" fill="${inner}"/></g>`;
    const earR=`<g class="p-earR"><circle cx="150" cy="38" r="21" fill="${ink}"/><circle cx="150" cy="38" r="9.5" fill="${inner}"/></g>`;
    const face=`<ellipse cx="100" cy="95" rx="64" ry="60" fill="#fff" stroke="#e8eaf1" stroke-width="2"/>`;
    /* Smaller, softer patches so the big sparkly eyes own the face */
    const patches=`<ellipse cx="71" cy="88" rx="13.5" ry="17" fill="${ink}" transform="rotate(-12 71 88)"/>
      <ellipse cx="129" cy="88" rx="13.5" ry="17" fill="${ink}" transform="rotate(12 129 88)"/>`;
    /* Big kawaii eyes: large white, big pupil, double highlight = alive, never creepy */
    const sparkleEyes=`<g class="p-eyeL"><circle cx="72" cy="87" r="8.6" fill="#fff"/><circle cx="73.5" cy="88" r="4.8" fill="${ink}"/><circle cx="75.4" cy="85.6" r="2" fill="#fff"/><circle cx="71.4" cy="90.2" r="1" fill="#fff"/></g>
      <g class="p-eyeR"><circle cx="128" cy="87" r="8.6" fill="#fff"/><circle cx="126.5" cy="88" r="4.8" fill="${ink}"/><circle cx="128.4" cy="85.6" r="2" fill="#fff"/><circle cx="124.4" cy="90.2" r="1" fill="#fff"/></g>`;
    const happyArcs=`<path d="M64 88 q8 -9 16 0" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M120 88 q8 -9 16 0" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
    const sleepyLids=`<path d="M64 87 q8 5 16 0" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round"/>
      <path d="M120 87 q8 5 16 0" stroke="#fff" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
    const nose=`<path d="M93.5 105 q6.5 -5 13 0 q-3.2 6.5 -6.5 6.5 q-3.3 0 -6.5 -6.5z" fill="${ink}"/>`;
    /* Open happy mouth with tongue (the Telegram-sticker grin) */
    const openSmile=`<path d="M85 113 q15 14 30 0 q-4.5 13 -15 13 q-10.5 0 -15 -13z" fill="#5b2d33"/>
      <path d="M92.5 121.5 q7.5 6 15 0 q-3 6.5 -7.5 6.5 q-4.5 0 -7.5 -6.5z" fill="#f5858f"/>`;
    const softSmile=`<path d="M88 113 q12 9 24 0" stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const oMouth=`<ellipse cx="100" cy="119" rx="5.5" ry="6.5" fill="#5b2d33"/>`;
    const cheeks=(op)=>`<circle cx="59" cy="106" r="8" fill="#f9b8bd" opacity="${op}"/><circle cx="141" cy="106" r="8" fill="#f9b8bd" opacity="${op}"/>`;
    const scarf=`<path d="M52 142 q48 20 96 0 l-3 11 q-45 17 -90 0 z" fill="#c02c38"/>`;
    const head=(eyes,mouth,cheekOp)=>`<g class="p-head">${earL}${earR}${face}${patches}${eyes}${nose}${mouth}${cheeks(cheekOp)}</g>`;
    /* The grass bush he pops out of — spiky blade tufts + layered greens, like the Telegram rabbit */
    const bush=`<g class="p-bush">
      <path d="M22 168 q3 -22 11 -8 q3 -18 11 -5 q5 -14 11 -1 q6 -11 11 1 l2 16 -46 4z" fill="#4e9a31"/>
      <path d="M128 166 q4 -20 12 -7 q4 -16 11 -3 q5 -12 10 -1 q5 -9 9 2 l2 14 -44 3z" fill="#4e9a31"/>
      <path d="M78 172 q3 -15 9 -4 q4 -12 10 -2 q5 -9 9 1 l1 10 -29 2z" fill="#57a338"/>
      <ellipse cx="56" cy="178" rx="52" ry="23" fill="#6dbb45"/>
      <ellipse cx="144" cy="178" rx="52" ry="23" fill="#7ec850"/>
      <ellipse cx="100" cy="187" rx="74" ry="20" fill="#8fd45e"/>
      <path d="M40 163 q1 -10 5 -3z M160 161 q2 -9 5 -2z" fill="#4e9a31"/></g>`;
    const pawOnBush=`<ellipse cx="55" cy="153" rx="12" ry="8.5" fill="${ink}"/>`;
    /* A REAL arm: one thick rounded limb from the body edge up to the paw */
    const waveArm=`<g class="p-armW"><path d="M146 122 Q172 108 176 78" stroke="${ink}" stroke-width="15" stroke-linecap="round" fill="none"/>
      <circle cx="176" cy="73" r="11" fill="${ink}"/><circle cx="176" cy="73" r="4.6" fill="${inner}"/></g>`;
    let body='';
    if(pose==='wave'){
      body=`${head(sparkleEyes,openSmile,.8)}${scarf}${waveArm}${bush}${pawOnBush}`;
    } else if(pose==='celebrate'){
      body=`<g class="p-conf"><circle cx="30" cy="24" r="4" fill="#c02c38"/><circle cx="70" cy="12" r="3.4" fill="#d4a337"/><circle cx="112" cy="16" r="4" fill="#4f46e5"/><circle cx="152" cy="10" r="3.2" fill="#16a34a"/><circle cx="180" cy="28" r="3.8" fill="#d4a337"/></g>
        <g class="p-armL"><path d="M56 120 Q32 106 28 78" stroke="${ink}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="28" cy="73" r="10.5" fill="${ink}"/></g>
        <g class="p-armR"><path d="M144 120 Q168 106 172 78" stroke="${ink}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="172" cy="73" r="10.5" fill="${ink}"/></g>
        ${head(happyArcs,openSmile,.85)}${scarf}`;
    } else if(pose==='happy'){
      body=`${head(happyArcs,openSmile,.8)}${scarf}`;
    } else if(pose==='think'){
      const thinkEyes=`<g><circle cx="72" cy="87" r="8.6" fill="#fff"/><circle cx="74" cy="85" r="4.6" fill="${ink}"/><circle cx="75.6" cy="83.4" r="1.7" fill="#fff"/></g>
        <g><circle cx="128" cy="87" r="8.6" fill="#fff"/><circle cx="130" cy="85" r="4.6" fill="${ink}"/><circle cx="131.6" cy="83.4" r="1.7" fill="#fff"/></g>`;
      body=`${head(thinkEyes,oMouth,.55)}${scarf}
        <g><path d="M138 138 Q158 132 160 116" stroke="${ink}" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="160" cy="112" r="10" fill="${ink}"/></g>`;
    } else if(pose==='sleepy'){
      body=`${head(sleepyLids,oMouth,.5)}${scarf}${bush}${pawOnBush}
        <g class="p-zz"><text x="148" y="52" font-size="20" font-weight="800" fill="#8a90a6">z</text><text x="160" y="38" font-size="15" font-weight="800" fill="#b6bac9">z</text></g>`;
    } else { // idle
      body=`${head(sparkleEyes,softSmile,.65)}${scarf}`;
    }
    return `<svg class="panda p-${pose}" viewBox="0 0 200 200" width="${size}" height="${size}" aria-hidden="true">${body}</svg>`; },
  /* Side pop-up nudge — max once per session, tap to act, auto-dismisses. */
  nudge(msg,cta,fn){ try{ if(sessionStorage.getItem('jy_nudged'))return; sessionStorage.setItem('jy_nudged','1'); }catch(e){}
    let el=document.getElementById('pandaNudge');
    if(!el){ el=document.createElement('div'); el.id='pandaNudge'; document.body.appendChild(el); }
    el.innerHTML=`<button class="pn-x" onclick="Panda.hideNudge()">✕</button>
      <div class="pn-panda">${this.svg('wave',64)}</div>
      <div class="pn-body"><div class="pn-msg">${msg}</div>
        <button class="pn-cta" onclick="Panda.hideNudge();${fn||''}">${cta||'Let\'s go'}</button></div>`;
    el.className='panda-nudge on';
    if(window.Track)Track.ev('panda_nudge');
    clearTimeout(this._nt); this._nt=setTimeout(()=>this.hideNudge(),9000); },
  hideNudge(){ const el=document.getElementById('pandaNudge'); if(el)el.className='panda-nudge'; },
  /* Contextual tutor nudge — fires from the dashboard for signed-in users. */
  maybeNudgeTutor(){ if(!window.Cloud||!Cloud.user)return;
    const t=(S.activity[todayKey()]||{t:{}}).t||{}; if(t.aitutor)return;   // already talked today
    const done=LESSONS.filter(l=>S.doneScen[l.id]).length;
    const msg=done>0
      ?'Try the AI Tutor to improve your spoken Chinese — it only counts the time you actually talk!'
      :'When you finish a lesson, come say 你好 to your AI tutor!';
    setTimeout(()=>this.nudge(msg,'Meet your tutor →',"go('aitalk')"),2500); } };
