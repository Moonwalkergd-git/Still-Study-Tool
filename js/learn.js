import {S,A,I,V,R,save,esc,uid,go,toast,$} from './state.js';
import * as C from './core.js';
const norm=s=>s.trim().toLowerCase().replace(/\s+/g,' '),shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const build=(cards,n,type)=>shuf(cards).slice(0,n).map(c=>{const o=shuf(cards.filter(x=>x.b!==c.b)).slice(0,3).map(x=>x.b),mc=type==='mc'||(type==='mixed'&&Math.random()<.5);return mc&&o.length>=3?{f:c.f,b:c.b,opts:shuf([c.b,...o])}:{f:c.f,b:c.b}});
const open=()=>S.mistakes.filter(m=>!m.fixed);
// ---------- Practice tests ----------
V.tests=()=>{const z=R.qz;if(z)return z.i>=z.qs.length?results(z):question(z);
 return `<h1>Practice tests</h1><div class="card"><div class="row"><label>Deck <select id="qd">${S.decks.map(d=>`<option value="${d.id}">${esc(d.name)} (${d.cards.length})</option>`).join('')}</select></label><label>Questions <input id="qn" type="number" min="2" max="100" value="10" style="width:70px"></label><label>Type <select id="qt"><option value="mixed">Mixed</option><option value="mc">Multiple choice</option><option value="written">Written</option></select></label><button data-a="qstart">Start test</button></div>${S.decks.length?'':'<p class="m">Make a flashcard deck first.</p>'}</div>
 <div class="card"><div class="row"><h3 class="g" style="margin:0">Mistake bank</h3><button class="ghost" data-a="qmist" ${open().length>1?'':'disabled'}>Retest my mistakes</button></div>${S.mistakes.map(m=>`<div class="card ${m.fixed?'done':''}"><div><span>${esc(m.f)}</span> <span class="m">answer: ${esc(m.b)}, you wrote: ${esc(m.given||'(blank)')}</span></div><div class="row"><input data-i="mnote" data-id="${m.id}" class="g" placeholder="Why did you miss it?" value="${esc(m.note)}"><button class="ghost" data-a="mcard" data-id="${m.id}">Make flashcard</button><button class="ghost" data-a="mdel2" data-id="${m.id}">Delete</button></div></div>`).join('')||'<p class="m">Wrong answers from tests are saved here automatically.</p>'}</div>
 <div class="card"><h3>History</h3>${S.results.slice(-8).reverse().map(r=>`<div class="row"><span class="g">${esc(r.name)}</span><span>${r.score}/${r.total}</span><span class="m">${new Date(r.t).toLocaleDateString()}, ${Math.round(r.secs)}s</span></div>`).join('')||'<p class="m">No tests taken yet.</p>'}</div>`};
const question=z=>{const q=z.qs[z.i],a=z.res[z.i];
 return `<div class="row"><span class="m g">Question ${z.i+1} of ${z.qs.length}</span><button class="ghost" data-a="qquit">Quit</button></div><div class="card flash">${esc(q.f)}</div>`+
 (a?`<p class="${a.ok?'ok':'bad'}">${a.ok?'Correct':'Not quite. Answer: '+esc(q.b)}</p><button data-a="qnext">${z.i+1<z.qs.length?'Next':'See results'}</button>`
 :q.opts?q.opts.map((o,i)=>`<button class="opt" data-a="qans" data-o="${i}">${esc(o)}</button>`).join(''):`<div class="row"><input id="qa" class="g" placeholder="Your answer" autofocus><button data-a="qsub">Check</button></div>`)};
const results=z=>{const ok=z.res.filter(r=>r.ok).length;return `<div class="card tc"><h2>${ok} / ${z.qs.length}</h2><p class="m">${Math.round(ok/z.qs.length*100)}% in ${Math.round((Date.now()-z.t0)/1e3)}s</p>${z.res.filter(r=>!r.ok).map(r=>`<p class="bad">${esc(r.f)}: ${esc(r.b)}</p>`).join('')}<button data-a="qquit">Done</button></div>`};
const begin=(cards,name,type,n)=>{const qs=build(cards,n,type);if(qs.length<2)return toast('Need at least 2 cards');R.qz={qs,i:0,res:[],t0:Date.now(),name};go()};
A.qstart=()=>{const d=S.decks.find(x=>x.id===$('#qd')?.value);if(!d)return toast('Pick a deck');begin(d.cards,d.name,$('#qt').value,Math.max(2,+$('#qn').value||10))};
A.qmist=()=>begin(open(),'Mistakes','mixed',open().length);
const ans=g=>{const z=R.qz,q=z.qs[z.i],ok=norm(g)===norm(q.b);z.res[z.i]={ok,given:g};
 const m=S.mistakes.find(x=>x.f===q.f&&x.b===q.b);if(!ok){if(m)m.fixed=false;else S.mistakes.push({id:uid(),f:q.f,b:q.b,given:g,note:'',t:Date.now(),fixed:false})}else if(m&&z.name==='Mistakes')m.fixed=true;save('mistakes');go()};
A.qans=t=>ans(R.qz.qs[R.qz.i].opts[+t.dataset.o]);A.qsub=()=>ans($('#qa').value);
A.qnext=()=>{const z=R.qz;z.i++;if(z.i>=z.qs.length){S.results.push({t:Date.now(),name:z.name,score:z.res.filter(r=>r.ok).length,total:z.qs.length,secs:(Date.now()-z.t0)/1e3});save('results')}go()};
A.qquit=()=>{R.qz=null;go()};
I.mnote=x=>{S.mistakes.find(m=>m.id===x.dataset.id).note=x.value;save('mistakes')};
A.mdel2=t=>{S.mistakes=S.mistakes.filter(m=>m.id!==t.dataset.id);save('mistakes');go()};
A.mcard=t=>{const m=S.mistakes.find(x=>x.id===t.dataset.id);let d=S.decks.find(x=>x.name==='Mistake bank');if(!d)S.decks.push(d={id:uid(),name:'Mistake bank',cards:[]});if(d.cards.some(c=>c.f===m.f))return toast('Already a flashcard');d.cards.push({id:uid(),f:m.f,b:m.b});save('decks');toast('Added to deck "Mistake bank"')};
// ---------- Progress & achievements ----------
V.stats=()=>{const per={};S.sessions.forEach(s=>per[C.dk(s.t)]=(per[C.dk(s.t)]||0)+s.secs/60);
 const back=n=>{const d=new Date();d.setDate(d.getDate()-n);return d},w=[6,5,4,3,2,1,0].map(n=>({l:back(n).toLocaleDateString(undefined,{weekday:'short'}),m:Math.round(per[C.dk(back(n))]||0)})),mx=Math.max(30,...w.map(x=>x.m));
 const hm=[...Array(35)].map((_,i)=>per[C.dk(back(34-i))]||0),tot=S.sessions.reduce((a,s)=>a+s.secs,0)/3600,rv=S.reviews,ok=rv.filter(r=>r.r>0).length,str=C.streak(S.sessions);
 const mon=S.sessions.filter(s=>Date.now()-s.t<30*864e5).reduce((a,s)=>a+s.secs,0)/3600;
 const ach=[['First study session',S.sessions.length>=1],['10 study sessions',S.sessions.length>=10],['100 flashcards reviewed',rv.length>=100],['3-day streak',str>=3],['7-day streak',str>=7],['30-day streak',str>=30],['First practice test',S.results.length>=1],['First deck with 10 cards',S.decks.some(d=>d.cards.length>=10)],['10 hours studied',tot>=10]];
 return `<h1>Progress</h1><div class="wg"><div class="w"><h3>This week</h3><div class="bars">${w.map(x=>`<div><i style="height:${x.m/mx*80}px"></i>${x.l}<br><span class="m">${x.m}m</span></div>`).join('')}</div></div>
 <div class="w"><h3>Totals</h3><p>Study time: ${tot.toFixed(1)} h (${mon.toFixed(1)} h last 30 days)<br>Sessions: ${S.sessions.length}<br>Current streak: ${str} days<br>Cards reviewed: ${rv.length}${rv.length?` (${Math.round(ok/rv.length*100)}% recalled)`:''}<br>Tests taken: ${S.results.length}${S.results.length?`, average ${Math.round(S.results.reduce((a,r)=>a+r.score/r.total,0)/S.results.length*100)}%`:''}<br>Tasks done: ${S.tasks.filter(t=>t.done).length}</p></div>
 <div class="w"><h3>Last 5 weeks</h3><div class="hm">${hm.map(m=>`<i style="opacity:${m?Math.min(1,.25+m/60):.08}" title="${Math.round(m)} min"></i>`).join('')}</div></div></div>
 <h3>Achievements</h3><p class="m">Missing a day never resets these.</p>${ach.map(([n,u])=>`<div class="card row ${u?'':'m'}"><span class="g">${n}</span><span>${u?'Unlocked':'Locked'}</span></div>`).join('')}`};
