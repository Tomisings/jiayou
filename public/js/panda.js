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
    const earL=`<g class="p-earL"><circle cx="52" cy="46" r="24" fill="#20222c"/><circle cx="52" cy="46" r="11" fill="#3a3d4d"/></g>`;
    const earR=`<g class="p-earR"><circle cx="148" cy="46" r="24" fill="#20222c"/><circle cx="148" cy="46" r="11" fill="#3a3d4d"/></g>`;
    const face=`<ellipse cx="100" cy="106" rx="74" ry="66" fill="#fff" stroke="#e3e5ee" stroke-width="2"/>`;
    const scarf=`<path d="M46 158 q54 26 108 0 l-4 12 q-50 20 -100 0 z" fill="#c02c38"/>`;
    const patches=`<ellipse cx="70" cy="94" rx="17" ry="23" fill="#20222c" transform="rotate(-14 70 94)"/>
      <ellipse cx="130" cy="94" rx="17" ry="23" fill="#20222c" transform="rotate(14 130 94)"/>`;
    const nose=`<ellipse cx="100" cy="120" rx="8" ry="5.6" fill="#20222c"/>`;
    const cheeks=(op)=>`<circle cx="58" cy="122" r="7.5" fill="#f6b1b7" opacity="${op}"/><circle cx="142" cy="122" r="7.5" fill="#f6b1b7" opacity="${op}"/>`;
    const openEyes=`<g class="p-eyeL"><circle cx="73" cy="92" r="7" fill="#fff"/><circle cx="74.5" cy="93" r="3.4" fill="#20222c"/><circle cx="76" cy="91" r="1.3" fill="#fff"/></g>
      <g class="p-eyeR"><circle cx="127" cy="92" r="7" fill="#fff"/><circle cx="125.5" cy="93" r="3.4" fill="#20222c"/><circle cx="127" cy="91" r="1.3" fill="#fff"/></g>`;
    const happyEyes=`<path d="M66 94 q7 -8 14 0" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M120 94 q7 -8 14 0" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    const sleepyEyes=`<path d="M66 93 q7 4 14 0" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>
      <path d="M120 93 q7 4 14 0" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    const smile=`<path d="M86 127 q14 10 28 0" stroke="#20222c" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const bigSmile=`<path d="M84 128 q16 15 32 0" stroke="#20222c" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M88 130 q12 9 24 0 l0 3 q-12 8 -24 0 z" fill="#e77"/>`;
    // Head group = ears + face + features, so the whole head can rock as one part.
    const head=(eyes,mouth,cheekOp)=>`<g class="p-head">${earL}${earR}${face}${patches}${eyes}${nose}${mouth}${cheeks(cheekOp)}</g>`;
    let body='';
    if(pose==='wave'){
      // The greeting: head rocks, ears wiggle, arm waves big, open happy mouth.
      body=`${head(happyEyes,bigSmile,.75)}${scarf}
        <g class="p-armW"><ellipse cx="168" cy="112" rx="12" ry="24" fill="#20222c" transform="rotate(-28 168 112)"/>
        <circle cx="178" cy="92" r="10" fill="#20222c"/><circle cx="178" cy="92" r="4.5" fill="#3a3d4d"/></g>`;
    } else if(pose==='celebrate'){
      body=`<g class="p-conf"><circle cx="30" cy="26" r="4" fill="#c02c38"/><circle cx="70" cy="14" r="3.4" fill="#d4a337"/><circle cx="112" cy="18" r="4" fill="#4f46e5"/><circle cx="152" cy="12" r="3.2" fill="#16a34a"/><circle cx="180" cy="30" r="3.8" fill="#d4a337"/></g>
        <g class="p-armL"><ellipse cx="30" cy="96" rx="13" ry="20" fill="#20222c" transform="rotate(38 30 96)"/></g>
        <g class="p-armR"><ellipse cx="170" cy="96" rx="13" ry="20" fill="#20222c" transform="rotate(-38 170 96)"/></g>
        ${head(happyEyes,bigSmile,.8)}${scarf}`;
    } else if(pose==='happy'){
      body=`${head(happyEyes,smile,.75)}${scarf}`;
    } else if(pose==='think'){
      const thinkEyes=`<g><circle cx="73" cy="92" r="7" fill="#fff"/><circle cx="75" cy="90" r="3.4" fill="#20222c"/></g>
        <g><circle cx="127" cy="92" r="7" fill="#fff"/><circle cx="129" cy="90" r="3.4" fill="#20222c"/></g>`;
      const hmm=`<path d="M90 130 q10 -4 20 0" stroke="#20222c" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
      body=`${head(thinkEyes,hmm,.5)}${scarf}<ellipse cx="152" cy="140" rx="14" ry="11" fill="#20222c" transform="rotate(-20 152 140)"/>`;
    } else if(pose==='sleepy'){
      const yawn=`<path d="M92 130 q8 5 16 0" stroke="#20222c" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
      body=`${head(sleepyEyes,yawn,.45)}${scarf}
        <g class="p-zz"><text x="146" y="60" font-size="20" font-weight="800" fill="#8a90a6">z</text><text x="158" y="46" font-size="15" font-weight="800" fill="#b6bac9">z</text></g>`;
    } else { // idle — still gets ear wiggles + blink + bob from CSS
      body=`${head(openEyes,smile,.6)}${scarf}`;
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
