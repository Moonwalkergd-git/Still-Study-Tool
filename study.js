import {S,A,I,V,R,save,esc,uid,go,toast,download,$} from './state.js';
import * as C from './core.js';
const NEW=20,now=()=>Date.now();
const deck=()=>S.decks.find(d=>d.id===R.deck);
const dueN=d=>d.cards.filter(c=>c.due&&C.isDue(c)).length,newN=d=>Math.min(NEW,d.cards.filter(c=>!c.due).length);
// ---------- Flashcards ----------
V.cards=()=>{if(R.q)return study();const d=deck();if(d)return deckView(d);
 return `<h1>Flashcards</h1><div class="row"><input id="dn" placeholder="New deck name"><button data-a="dadd">Create deck</button></div>`+
 (S.decks.length?S.decks.map(x=>`<div class="card row"><div class="g"><b>${esc(x.name)}</b><div class="m">${x.cards.length} cards, ${dueN(x)} due, ${newN(x)} new</div></div><button class="ghost" data-a="dopen" data-id="${x.id}">Open</button><button data-a="dstudy" data-id="${x.id}" ${dueN(x)+newN(x)?'':'disabled'}>Study</button></div>`).join(''):'<p class="m">No decks yet. Name one above to start.</p>')};
const deckView=d=>{const m=d.cards.filter(c=>c.interval>=21).length,l=d.cards.filter(c=>c.due&&c.interval<21).length;
 return `<div class="row"><button class="ghost" data-a="dback">Back</button><h1 class="g">${esc(d.name)}</h1><button class="ghost" data-a="dexp" data-id="${d.id}">Export JSON</button><button class="ghost" data-a="ddel" data-id="${d.id}">Delete deck</button></div>
 <p class="m">${d.cards.length} cards: ${m} mastered, ${l} learning, ${newN(d)} new, ${dueN(d)} due</p>
 <div class="card"><div class="row"><input id="cf" placeholder="Front" class="g"><input id="cb" placeholder="Back" class="g"><button data-a="cadd">Add card</button></div>
 <textarea id="imp" placeholder="Or paste cards, one per line: front, back (tab or comma separated)"></textarea><button class="ghost" data-a="cimp">Import pasted cards</button></div>`+
 d.cards.map(c=>`<div class="card row"><div class="g">${esc(c.f)} <span class="m">/ ${esc(c.b)}</span></div><button class="ghost" data-a="cdel" data-id="${c.id}">Delete</button></div>`).join('')};
const study=()=>{const q=R.q,d=deck(),id=q.ids[q.i];
 if(!id)return `<div class="card tc"><h2>Session complete</h2><p class="m">${q.done} cards reviewed.</p><button data-a="dclose">Done</button></div>`;
 const c=d.cards.find(x=>x.id===id);
 return `<div class="row"><span class="m g">${q.done} done, ${q.ids.length-q.i} left</span><button class="ghost" data-a="dclose">End session</button></div><div class="card flash">${esc(c.f)}${q.show?`<hr style="border-color:var(--border)">${esc(c.b)}`:''}</div>`+
 (q.show?`<div class="row" style="justify-content:center">${['Again','Hard','Good','Easy'].map((n,r)=>`<button data-a="rate" data-r="${r}">${n}<small>${C.label(c,r)}</small></button>`).join('')}</div>`:`<div class="row" style="justify-content:center"><button data-a="show">Show answer (Space)</button></div>`)};
A.dadd=()=>{const n=$('#dn').value.trim();if(!n)return toast('Enter a deck name');S.decks.push({id:uid(),name:n,cards:[]});save('decks');go()};
A.dopen=t=>{R.deck=t.dataset.id;go()};A.dback=()=>{R.deck=null;go()};
A.ddel=t=>{if(confirm('Delete this deck and its cards?')){S.decks=S.decks.filter(d=>d.id!==t.dataset.id);R.deck=null;save('decks');go()}};
A.dexp=t=>{const d=S.decks.find(x=>x.id===t.dataset.id);download(d.name+'.json',JSON.stringify(d,null,1))};
A.cadd=()=>{const f=$('#cf').value.trim(),b=$('#cb').value.trim();if(!f||!b)return toast('Fill in both sides');deck().cards.push({id:uid(),f,b});save('decks');go();$('#cf').focus()};
A.cimp=()=>{const l=C.parseCards($('#imp').value);if(!l.length)return toast('No valid lines found');deck().cards.push(...l.map(c=>({id:uid(),...c})));save('decks');toast(l.length+' cards imported');go()};
A.cdel=t=>{const d=deck();d.cards=d.cards.filter(c=>c.id!==t.dataset.id);save('decks');go()};
A.dstudy=t=>{R.deck=t.dataset.id;const d=deck(),due=d.cards.filter(c=>c.due&&C.isDue(c)),nw=d.cards.filter(c=>!c.due).slice(0,NEW);R.q={ids:[...due,...nw].map(c=>c.id),i:0,show:false,done:0};go()};
A.dclose=()=>{R.q=null;go()};A.show=()=>{R.q.show=true;go()};
A.rate=t=>{const q=R.q,d=deck(),r=+t.dataset.r,i=d.cards.findIndex(x=>x.id===q.ids[q.i]);d.cards[i]=C.schedule(d.cards[i],r);
 S.reviews.push({t:now(),r,d:d.id});if(S.reviews.length>5e3)S.reviews.splice(0,S.reviews.length-5e3);
 r===0?q.ids.push(q.ids[q.i]):q.done++;q.i++;q.show=false;save('decks');save('reviews');go()};
// ---------- Notes ----------
export const clean=h=>{const d=new DOMParser().parseFromString(h||'','text/html');d.querySelectorAll('script,iframe,object,embed,style,link,meta').forEach(n=>n.remove());d.body.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||/javascript:/i.test(a.value))n.removeAttribute(a.name)}));return d.body.innerHTML};
const nlist=()=>{const q=R.nq.toLowerCase();return S.notes.filter(n=>!q||(n.title+n.html).toLowerCase().includes(q)).sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.t-a.t).map(x=>`<div class="ni ${x.id===R.note?'on':''}" data-a="nsel" data-id="${x.id}">${x.pin?'★ ':''}${esc(x.title||'Untitled')}</div>`).join('')||'<p class="m">No notes found.</p>'};
V.notes=()=>{const n=S.notes.find(x=>x.id===R.note);
 return `<h1>Notes</h1><div class="nb"><div><div class="row"><button data-a="nnew">New note</button></div><input id="nq" data-i="nq" placeholder="Search notes" value="${esc(R.nq)}" style="width:100%;margin-bottom:8px"><div id="nlist">${nlist()}</div></div><div class="card">`+
 (n?`<div class="row">${[['bold','B'],['italic','I'],['underline','U'],['strikeThrough','S'],['insertUnorderedList','List'],['insertOrderedList','1.2.3.']].map(([c,l])=>`<button class="ghost" data-keep data-a="fmt" data-c="${c}">${l}</button>`).join('')}<button class="ghost" data-keep data-a="fmt" data-c="formatBlock" data-v="h2">Heading</button><span class="g"></span><button class="ghost" data-a="npin">${n.pin?'Unpin':'Pin'}</button><button class="ghost" data-a="nexp">Export</button><button class="ghost" data-a="ndel">Delete</button></div>
 <input id="ntitle" data-i="ntitle" placeholder="Title" value="${esc(n.title)}"><div id="nbody" data-i="nbody" contenteditable="true">${clean(n.html)}</div>`:'<p class="m">Select a note or create a new one. Notes save automatically.</p>')+`</div></div>`};
const cur=()=>S.notes.find(x=>x.id===R.note);
A.nnew=()=>{const n={id:uid(),title:'',html:'',t:now(),pin:false};S.notes.push(n);R.note=n.id;save('notes');go();$('#ntitle')?.focus()};
A.nsel=t=>{R.note=t.dataset.id;go()};
A.ndel=()=>{if(confirm('Delete this note?')){S.notes=S.notes.filter(n=>n.id!==R.note);R.note=null;save('notes');go()}};
A.npin=()=>{const n=cur();n.pin=!n.pin;save('notes');go()};
A.nexp=()=>{const n=cur(),e=document.createElement('div');e.innerHTML=clean(n.html);download((n.title||'note')+'.md','# '+n.title+'\n\n'+e.innerText,'text/markdown')};
A.fmt=t=>{document.execCommand(t.dataset.c,false,t.dataset.v||null)};
I.nq=x=>{R.nq=x.value;$('#nlist').innerHTML=nlist()};
I.ntitle=x=>{const n=cur();n.title=x.value;n.t=now();save('notes');const o=$('.ni.on');if(o)o.textContent=(n.pin?'★ ':'')+(n.title||'Untitled')};
I.nbody=x=>{const n=cur();n.html=x.innerHTML;n.t=now();save('notes')};
// ---------- Tasks ----------
V.tasks=()=>{const today=C.ymd(),open=S.tasks.filter(t=>!t.done).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1),done=S.tasks.filter(t=>t.done);
 const row=t=>`<div class="card row ${t.done?'done':''}"><input type="checkbox" data-a="ttog" data-id="${t.id}" ${t.done?'checked':''}><span class="g">${esc(t.title)}</span>${t.due?`<span class="m ${!t.done&&t.due<today?'late':''}">${t.due<today&&!t.done?'Overdue ':''}${t.due}</span>`:''}<span class="m">${['','Low','Medium','High'][t.pri||0]}</span><button class="ghost" data-a="tdel" data-id="${t.id}">Delete</button></div>`;
 return `<h1>Tasks</h1><div class="row"><input id="tt" placeholder="New task" class="g"><input id="td" type="date"><select id="tp"><option value="2">Medium</option><option value="3">High</option><option value="1">Low</option></select><button data-a="tadd">Add task</button></div>`+(open.map(row).join('')||'<p class="m">Nothing to do. Add a task above.</p>')+(done.length?`<h3 class="m">Completed</h3>`+done.map(row).join(''):'')};
A.tadd=()=>{const t=$('#tt').value.trim();if(!t)return toast('Enter a task');S.tasks.push({id:uid(),title:t,due:$('#td').value,pri:+$('#tp').value,done:false});save('tasks');go()};
A.ttog=t=>{const k=S.tasks.find(x=>x.id===t.dataset.id);k.done=!k.done;save('tasks');go()};
A.tdel=t=>{S.tasks=S.tasks.filter(x=>x.id!==t.dataset.id);save('tasks');go()};
