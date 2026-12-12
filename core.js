// Pure logic (no DOM) so it can be unit-tested.
export const DAY=864e5;
export const dk=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
export const ymd=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
export const isDue=(c,n=Date.now())=>!c.due||c.due<=n;
// SM-2-style spaced repetition. r: 0 Again, 1 Hard, 2 Good, 3 Easy
export function schedule(c,r,n=Date.now()){let{ease=2.5,interval=0,reps=0,lapses=0}=c;
 if(r===0)return{...c,ease:Math.max(1.3,ease-.2),interval:0,reps:0,lapses:lapses+1,due:n+6e5,last:n};
 ease=Math.max(1.3,ease+[0,-.15,0,.15][r]);
 interval=reps===0?[0,1,1,3][r]:Math.max(1,Math.round(interval*[0,1.2,ease,ease*1.3][r]));
 return{...c,ease,interval,reps:reps+1,lapses,due:n+interval*DAY,last:n}}
export const label=(c,r)=>r===0?'10m':schedule(c,r,0).due/DAY+'d';
export function streak(sessions,n=Date.now()){const s=new Set(sessions.filter(x=>x.secs>=60).map(x=>dk(x.t)));const d=new Date(n);let c=0;
 if(!s.has(dk(d)))d.setDate(d.getDate()-1); // today not studied yet: don't break the streak
 while(s.has(dk(d))){c++;d.setDate(d.getDate()-1)}return c}
export function parseCards(t){return t.split(/\r?\n/).map(l=>{const i=l.includes('\t')?l.indexOf('\t'):l.indexOf(',');return i<1?null:{f:l.slice(0,i).trim(),b:l.slice(i+1).trim()}}).filter(x=>x&&x.f&&x.b)}
// Timer works from timestamps, never from counting ticks.
export const elapsed=(T,n=Date.now())=>T.accum+(T.running?n-T.startedAt:0);
export const dur=T=>T.mode==='pomodoro'?T[T.phase]*6e4:T.mode==='countdown'?T.cd*6e4:null;
export const nextPhase=(p,count)=>p==='work'?(count%4===0?'long':'short'):'work';
