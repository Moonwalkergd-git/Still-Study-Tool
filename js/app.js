import {S,A,I,V,R,init,flush,go,nav,toast,esc,save,uid,$} from './state.js';
import * as C from './core.js';
import {check,shown,el} from './timer.js';
import {clean} from './study.js';
import {apply} from './theme.js';import './plan.js';import './music.js';import './learn.js';import './subjects.js';import './history.js';
const mins=()=>Math.round(S.sessions.filter(s=>C.dk(s.t)===C.dk(Date.now())).reduce((a,s)=>a+s.secs,0)/60);
const W={
 clock:{n:'Welcome',h:()=>{const d=new Date(),g=d.getHours()<12?'Good morning':d.getHours()<18?'Good afternoon':'Good evening';return `<h2>${g}${S.prefs.name?', '+esc(S.prefs.name):''}</h2><p class="m">${d.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</p><div class="big" data-clk>${d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</div>`}},
 goal:{n:'Daily goal',h:()=>{const m=mins(),g=S.prefs.goal;return `<h3>Today</h3><div class="big">${m}<span class="m" style="font-size:.5em"> / ${g} min</span></div><div class="bar"><i style="width:${Math.min(100,m/g*100)}%"></i></div><p class="m">Streak: ${C.streak(S.sessions)} days<br>Total: ${(S.sessions.reduce((a,s)=>a+s.secs,0)/3600).toFixed(1)} h studied</p>`}},
 due:{n:'Cards due',h:()=>{const n=S.decks.reduce((a,d)=>a+d.cards.filter(c=>c.due&&C.isDue(c)).length,0),w=S.decks.reduce((a,d)=>a+d.cards.filter(c=>!c.due).length,0);return `<h3>Flashcards</h3><div class="big">${n}</div><p class="m">due for review, ${w} new</p><a href="#/cards"><button>${S.decks.length?'Open decks':'Make a deck'}</button></a>`}},
 tasks:{n:'Tasks',h:()=>{const o=S.tasks.filter(t=>!t.done).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1).slice(0,5);return `<h3>Tasks</h3>`+(o.map(t=>`<div class="row"><input type="checkbox" data-a="ttog" data-id="${t.id}"><span class="g">${esc(t.title)}</span><span class="m ${t.due&&t.due<C.ymd()?'late':''}">${esc(t.due||'')}</span></div>`).join('')||'<p class="m">All clear.</p>')+'<a href="#/tasks" class="m">All tasks</a>'}},
 quick:{n:'Quick note',h:()=>`<h3>Quick note</h3><textarea id="qn" placeholder="Jot something down"></textarea><button data-a="qnote">Save as note</button>`},
 classes:{n:'Today\'s classes',h:()=>{const l=S.classes.filter(c=>c.days.includes(new Date().getDay())).sort((a,b)=>a.start<b.start?-1:1);return `<h3>Today's classes</h3>`+(l.map(c=>`<div class="row"><span class="g" style="color:${c.color}">${esc(c.name)}</span><span class="m">${c.start}-${c.end}${c.room?', '+esc(c.room):''}</span></div>`).join('')||'<p class="m">No classes today.</p>')}},
 upcoming:{n:'Upcoming',h:()=>{const o=S.assigns.filter(a=>!a.done&&a.due).sort((a,b)=>a.due<b.due?-1:1).slice(0,5);return `<h3>Upcoming</h3>`+(o.map(a=>`<div class="row"><span class="g">${esc(a.title)}</span><span class="m ${a.due<C.ymd()?'late':''}">${a.kind}, ${a.due}</span></div>`).join('')||'<p class="m">Nothing due.</p>')+'<a href="#/plan" class="m">Open planner</a>'}},
 subjects:{n:'Subjects',h:()=>{const a=S.subjects.slice(0,4);return `<h3>Subjects</h3>`+(a.map(s=>`<div class="row"><span class="g">${esc(s.name)}</span><span class="m">${s.topics.filter(t=>t.done).length}/${s.topics.length} topics</span></div>`).join('')||'<p class="m">Add subjects and break them into topics.</p>')+'<a href="#/subjects" class="m">Open subject hub →</a>'}},
 timer:{n:'Timer',h:()=>`<h3>Timer</h3><div class="big" data-t>${shown()}</div><div class="row"><button data-a="ttoggle">${S.timer.running?'Pause':el()?'Resume':'Start'}</button><a href="#/timer" class="m">Open timer</a></div>`}};
V.home=()=>{const o=S.prefs.order.filter(k=>W[k]&&!S.prefs.hidden.includes(k)),h=S.prefs.order.filter(k=>W[k]&&S.prefs.hidden.includes(k));
 return `<div class="row"><h1 class="g">Home</h1><button class="ghost" data-a="wedit">${R.edit?'Done':'Customize'}</button></div><div class="wg">${o.map(k=>`<section class="w" data-w="${k}" ${R.edit?'draggable="true"':''}>${R.edit?`<div class="wt"><button class="ghost" data-a="wmove" data-id="${k}" data-d="-1">Up</button><button class="ghost" data-a="wmove" data-id="${k}" data-d="1">Down</button><button class="ghost" data-a="whide" data-id="${k}">Hide</button></div>`:''}${W[k].h()}</section>`).join('')}</div>`+
 (R.edit&&h.length?`<p class="m">Hidden: ${h.map(k=>`<button class="ghost" data-a="wshow" data-id="${k}">Show ${W[k].n}</button>`).join(' ')}</p>`:'')};
A.wedit=()=>{R.edit=!R.edit;go()};A.whide=t=>{S.prefs.hidden.push(t.dataset.id);save('prefs');go()};A.wshow=t=>{S.prefs.hidden=S.prefs.hidden.filter(k=>k!==t.dataset.id);save('prefs');go()};
const mv=(id,to)=>{const o=S.prefs.order,i=o.indexOf(id);o.splice(i,1);o.splice(Math.max(0,Math.min(o.length,to)),0,id);save('prefs');go()};
A.wmove=t=>{const o=S.prefs.order;mv(t.dataset.id,o.indexOf(t.dataset.id)+ +t.dataset.d)};
A.qnote=()=>{const v=$('#qn').value.trim();if(!v)return toast('Write something first');S.notes.push({id:uid(),title:v.slice(0,40),html:'<p>'+esc(v)+'</p>',t:Date.now(),pin:false});save('notes');toast('Saved to Notes');go()};
let drag;document.addEventListener('dragstart',e=>{drag=e.target.closest?.('[data-w]')?.dataset.w});
document.addEventListener('dragover',e=>{if(drag&&e.target.closest('[data-w]'))e.preventDefault()});
document.addEventListener('drop',e=>{const t=e.target.closest('[data-w]');if(drag&&t&&t.dataset.w!==drag){e.preventDefault();mv(drag,S.prefs.order.indexOf(t.dataset.w))}drag=null});
// ---------- Search ----------
A.srch=(t,e)=>{e?.preventDefault();$('#modal').innerHTML='<div class="card"><input id="sq" data-i="srch" placeholder="Search notes, decks, cards, tasks" autocomplete="off"><div id="sr"></div></div>';$('#sq').focus()};
I.srch=x=>{const q=x.value.toLowerCase().trim(),r=[];if(q){S.notes.forEach(n=>(n.title+n.html).toLowerCase().includes(q)&&r.push(['note',n.id,'Note: '+(n.title||'Untitled')]));S.decks.forEach(d=>{d.name.toLowerCase().includes(q)&&r.push(['deck',d.id,'Deck: '+d.name]);d.cards.forEach(c=>(c.f+c.b).toLowerCase().includes(q)&&r.push(['deck',d.id,'Card: '+c.f]))});S.tasks.forEach(t=>t.title.toLowerCase().includes(q)&&r.push(['task',t.id,'Task: '+t.title]))}
 $('#sr').innerHTML=r.slice(0,12).map(([k,id,l])=>`<div class="ni" data-a="open" data-k="${k}" data-id="${id}">${esc(l)}</div>`).join('')||(q?'<p class="m">No results.</p>':'')};
A.open=t=>{const{k,id}=t.dataset;$('#modal').innerHTML='';if(k==='note'){R.note=id;nav('#/notes')}else if(k==='deck'){R.deck=id;R.q=null;nav('#/cards')}else nav('#/tasks')};
// ---------- Shell ----------
const render=()=>{const r=location.hash.slice(2),v=V[r]?r:'home';document.querySelectorAll('nav a[href]').forEach(a=>a.classList.toggle('on',a.hash==='#/'+v));$('#main').innerHTML=V[v]();V[v].after?.($('#main'))};
addEventListener('hashchange',render);
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&A[t.dataset.a])A[t.dataset.a](t,e);if(e.target.id==='modal')e.target.innerHTML=''});
document.addEventListener('mousedown',e=>e.target.closest('[data-keep]')&&e.preventDefault());
for(const ev of['input','change'])document.addEventListener(ev,e=>{const t=e.target.closest?.('[data-i]');if(t&&I[t.dataset.i])I[t.dataset.i](t)});
document.addEventListener('keydown',e=>{const t=e.target,typing=/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable,m=e.ctrlKey||e.metaKey;
 if(e.key==='Escape')return void($('#modal').innerHTML='');
 if(m&&e.key.toLowerCase()==='k'){e.preventDefault();return A.srch()}
 if(typing)return;const r=location.hash.slice(2);
 if(e.altKey&&e.key==='n'){nav('#/notes');setTimeout(()=>A.nnew(),0)}
 else if(e.altKey&&e.key==='t'){nav('#/tasks');setTimeout(()=>$('#tt')?.focus(),0)}
 else if(r==='timer'&&e.key===' '){e.preventDefault();A.ttoggle()}
 else if(r==='cards'&&R.q){if(e.key===' '&&!R.q.show){e.preventDefault();A.show()}else if(R.q.show&&'1234'.includes(e.key)&&e.key.length===1)A.rate({dataset:{r:+e.key-1}})}});
setInterval(()=>{if(check())go();document.querySelectorAll('[data-t]').forEach(e=>e.textContent=shown());document.querySelectorAll('[data-clk]').forEach(e=>e.textContent=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}));document.title=S.timer.running?shown()+' · Still':'Still'},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();else if(check())go()});addEventListener('pagehide',flush);
(async()=>{try{await init()}catch(e){$('#main').innerHTML='<div class="card"><h2>Storage unavailable</h2><p class="m">Still could not open browser storage. Check that site data is not blocked, then reload.</p></div>';return}
 self.Still={S};S.subjects=S.subjects||[];S.prefs.order=[...S.prefs.order,...Object.keys(W).filter(k=>!S.prefs.order.includes(k))];apply();navigator.storage?.persist?.();check();render();
 if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').then(r=>r.addEventListener('updatefound',()=>{const w=r.installing;w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)toast('Update ready',{label:'Reload',fn:()=>w.postMessage('skip')})})}));
 let rl;navigator.serviceWorker?.addEventListener('controllerchange',()=>{if(!rl){rl=1;location.reload()}})})();
