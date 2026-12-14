import {S,A,I,V,R,save,esc,uid,go,toast,$} from './state.js';
import * as C from './core.js';
const current=()=>S.subjects.find(s=>s.id===R.subject);
const total=s=>S.sessions.filter(x=>x.subjectId===s.id).reduce((a,x)=>a+x.secs,0);
const topicTotal=(s,t)=>S.sessions.filter(x=>x.topicId===t.id).reduce((a,x)=>a+x.secs,0);
const mins=n=>Math.round(n/60);
const pct=s=>s.topics.length?Math.round(s.topics.filter(t=>t.done).length/s.topics.length*100):0;
V.subjects=()=>{
 const s=current();
 if(!s)return `<div class="row"><h1 class="g">Subject hub</h1><span class="m">${S.subjects.length} subjects</span></div>
 <div class="card"><h3>Create a subject</h3><div class="row"><input id="sname" class="g" placeholder="e.g. Mathematics"><input id="scolor" type="color" value="#8b9cf7"><button data-a="sadd">Add subject</button></div><textarea id="sdesc" placeholder="What are you learning? (optional)"></textarea></div>
 <div class="wg">${S.subjects.map(x=>`<div class="w"><div class="row"><span class="dot" style="background:${x.color}"></span><b class="g">${esc(x.name)}</b><span class="m">${pct(x)}%</span></div><div class="bar"><i style="width:${pct(x)}%;background:${x.color}"></i></div><p class="m">${x.topics.length} topics · ${(total(x)/3600).toFixed(1)}h studied</p><button class="ghost" data-a="sopen" data-id="${x.id}">Open subject</button></div>`).join('')||'<p class="m">Your subjects will live here. Add your first one above.</p>'}</div>`;
 const done=s.topics.filter(t=>t.done).length;
 return `<div class="row"><button class="ghost" data-a="sback">← Subjects</button><h1 class="g">${esc(s.name)}</h1><button class="ghost" data-a="sdelete">Delete</button></div>
 <p class="m">${esc(s.description||'Build your subject into smaller, manageable topics.')} · ${(total(s)/3600).toFixed(1)}h studied</p>
 <div class="card"><div class="row"><b class="g">Topic progress</b><b>${done}/${s.topics.length}</b></div><div class="bar"><i style="width:${pct(s)}%;background:${s.color}"></i></div><div class="row"><input id="topicname" class="g" placeholder="Add a topic"><input id="topicdue" type="date"><button data-a="stopic">Add topic</button></div></div>
 ${s.topics.map(t=>`<section class="card"><div class="row"><input type="checkbox" data-a="stog" data-id="${t.id}" ${t.done?'checked':''}><b class="g ${t.done?'done':''}">${esc(t.title)}</b><span class="m">${(topicTotal(s,t)/60).toFixed(0)}m</span>${t.due?`<span class="m">${t.due}</span>`:''}<button class="ghost" data-a="ssubform" data-id="${t.id}">+ Subtopic</button><button class="ghost" data-a="stdel" data-id="${t.id}">×</button></div>
 ${t.showAdd?`<div class="row"><input id="sub-${t.id}" class="g" placeholder="Subtopic name"><button data-a="ssub" data-id="${t.id}">Add</button></div>`:''}
 ${(t.children||[]).map(c=>`<div class="row subrow"><input type="checkbox" data-a="ssubtog" data-parent="${t.id}" data-id="${c.id}" ${c.done?'checked':''}><span class="g ${c.done?'done':''}">${esc(c.title)}</span><span class="m">${(S.sessions.filter(x=>x.topicId===c.id).reduce((a,x)=>a+x.secs,0)/60).toFixed(0)}m</span><button class="ghost" data-a="ssubdel" data-parent="${t.id}" data-id="${c.id}">×</button></div>`).join('')}
 </section>`).join('')||'<p class="m">No topics yet. Add the first topic above.</p>'}
 <div class="card"><h3>Study this subject</h3><p class="m">Choose this subject on the Timer page to attach future sessions to it.</p><button data-a="sstudy">Open timer</button></div>`;
};
A.sadd=()=>{const name=$('#sname').value.trim();if(!name)return toast('Enter a subject name');S.subjects.push({id:uid(),name,color:$('#scolor').value,description:$('#sdesc').value.trim(),topics:[],created:Date.now()});save('subjects');go()};
A.sopen=t=>{R.subject=t.dataset.id;go()};
A.sback=()=>{R.subject=null;go()};
A.sdelete=()=>{const s=current();if(!s||!confirm('Delete this subject? Existing session history will remain, but its subject label will no longer appear.'))return;S.subjects=S.subjects.filter(x=>x.id!==s.id);R.subject=null;save('subjects');go()};
A.stopic=()=>{const s=current(),title=$('#topicname').value.trim();if(!title)return toast('Enter a topic name');s.topics.push({id:uid(),title,due:$('#topicdue').value,done:false,children:[]});save('subjects');go()};
A.stog=t=>{const s=current(),x=s?.topics.find(x=>x.id===t.dataset.id);if(x){x.done=!x.done;save('subjects');go()}};
A.stdel=t=>{const s=current();if(s){s.topics=s.topics.filter(x=>x.id!==t.dataset.id);save('subjects');go()}};
A.ssubform=t=>{const x=current()?.topics.find(x=>x.id===t.dataset.id);if(x){x.showAdd=!x.showAdd;go()}};
A.ssub=t=>{const s=current(),x=s?.topics.find(x=>x.id===t.dataset.id),v=$('#sub-'+t.dataset.id)?.value.trim();if(!v)return toast('Enter a subtopic');x.children=x.children||[];x.children.push({id:uid(),title:v,done:false});x.showAdd=false;save('subjects');go()};
A.ssubtog=t=>{const x=current()?.topics.find(x=>x.id===t.dataset.parent)?.children.find(x=>x.id===t.dataset.id);if(x){x.done=!x.done;save('subjects');go()}};
A.ssubdel=t=>{const x=current()?.topics.find(x=>x.id===t.dataset.parent);if(x){x.children=x.children.filter(c=>c.id!==t.dataset.id);save('subjects');go()}};
A.sstudy=()=>{const s=current();if(s){S.timer.subjectId=s.id;S.timer.topicId='';save('timer');go();location.hash='#/timer'}};
