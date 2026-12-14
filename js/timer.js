import {S,A,I,V,save,go,toast,uid,esc} from './state.js';
import * as C from './core.js';
const T=()=>S.timer;
export const el=(n=Date.now())=>C.elapsed(T(),n);
export const fmt=ms=>{const s=Math.max(0,Math.floor(ms/1e3)),h=s/3600|0,m=(s%3600)/60|0;return(h?h+':':'')+String(m).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
export const shown=()=>{const d=C.dur(T());return fmt(d==null?el():d-el())};
function log(secs,done){S.sessions.push({id:uid(),t:Date.now(),secs:Math.round(secs),mode:T().mode,done,subjectId:T().subjectId||'',topicId:T().topicId||''});save('sessions')}
function beep(){if(!S.prefs.sound)return;try{const a=new AudioContext(),o=a.createOscillator();o.connect(a.destination);o.frequency.value=880;o.start();o.stop(a.currentTime+.4)}catch{}}
export function check(){const t=T(),d=C.dur(t);if(d==null||!t.running||el()<d)return false;
 if(t.mode==='countdown'||t.phase==='work')log(d/1e3,true);
 if(t.mode==='pomodoro'){if(t.phase==='work')t.count++;t.phase=C.nextPhase(t.phase,t.count)}
 t.running=false;t.accum=0;save('timer');beep();toast('Timer finished');
 try{if(self.Notification?.permission==='granted')new Notification('Still','Timer finished')}catch{}return true}
A.ttoggle=()=>{const t=T();if(t.running){t.accum=el();t.running=false}else{t.startedAt=Date.now();t.running=true;self.Notification?.permission==='default'&&Notification.requestPermission()}save('timer');go()};
A.treset=()=>{const t=T(),e=el(),work=t.mode!=='pomodoro'||t.phase==='work';if(work&&e>=6e4)log(e/1e3,t.mode==='stopwatch');t.running=false;t.accum=0;save('timer');go()};
I.tsubject=x=>{T().subjectId=x.value;T().topicId='';save('timer');go()};
I.ttopic=x=>{T().topicId=x.value;save('timer')};
I.tmode=x=>{if(!T().running){T().mode=x.value;T().accum=0;save('timer')}go()};
I.tdur=x=>{T()[x.dataset.k]=Math.max(1,+x.value||1);save('timer');const d=document.querySelector('[data-t]');if(d&&!T().running)d.textContent=shown()};
V.timer=()=>{const t=T(),ss=S.sessions,td=ss.filter(s=>C.dk(s.t)===C.dk(Date.now())),sum=a=>a.reduce((x,s)=>x+s.secs,0);
 const name=t.mode==='pomodoro'?{work:'Focus',short:'Short break',long:'Long break'}[t.phase]:t.mode,subject=S.subjects.find(s=>s.id===t.subjectId),topics=subject?.topics||[];
 return `<h1>Timer</h1><div class="card tc"><div class="m">${name}</div><div class="huge" data-t>${shown()}</div><div class="row" style="justify-content:center"><button data-a="ttoggle">${t.running?'Pause':el()?'Resume':'Start'}</button><button class="ghost" data-a="treset">${t.mode==='stopwatch'?'Stop and save':'Reset'}</button></div></div>
 <div class="card"><div class="row"><label>Subject <select data-i="tsubject"><option value="">Independent study</option>${S.subjects.map(s=>`<option value="${s.id}" ${s.id===t.subjectId?'selected':''}>${esc(s.name)}</option>`).join('')}</select></label><label>Topic <select data-i="ttopic" ${subject?'':'disabled'}><option value="">General</option>${topics.map(x=>`<option value="${x.id}" ${x.id===t.topicId?'selected':''}>${esc(x.title)}</option>${(x.children||[]).map(y=>`<option value="${y.id}" ${y.id===t.topicId?'selected':''}>↳ ${esc(y.title)}</option>`).join('')}`).join('')}</select></label></div><div class="row"><label>Mode <select data-i="tmode">${['pomodoro','countdown','stopwatch'].map(m=>`<option ${m===t.mode?'selected':''}>${m}</option>`).join('')}</select></label>
 ${[['work','Focus'],['short','Break'],['long','Long break'],['cd','Countdown']].map(([k,n])=>`<label>${n} (min) <input type="number" min="1" max="300" value="${t[k]}" data-i="tdur" data-k="${k}" style="width:70px"></label>`).join('')}</div></div>
 <div class="card"><h3>Stats</h3><p class="m">Today: ${Math.round(sum(td)/60)} min in ${td.length} sessions<br>All time: ${(sum(ss)/3600).toFixed(1)} h in ${ss.length} sessions (${ss.filter(s=>s.done).length} completed, ${ss.filter(s=>!s.done).length} stopped early)<br>Average: ${ss.length?Math.round(sum(ss)/ss.length/60):0} min</p></div>`};
