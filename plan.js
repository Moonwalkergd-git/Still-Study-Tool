import {S,A,I,V,R,save,esc,uid,go,toast,$} from './state.js';
import * as C from './core.js';
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],KIND=['Assignment','Exam','Quiz','Project','Event'],pad=n=>String(n).padStart(2,'0'),cl=id=>S.classes.find(c=>c.id===id);
const arow=a=>{const c=cl(a.cls),late=!a.done&&a.due&&a.due<C.ymd();return `<div class="card row ${a.done?'done':''}"><input type="checkbox" data-a="atog" data-id="${a.id}" ${a.done?'checked':''}><span class="g"><span>${esc(a.title)}</span> <span class="m">${a.kind}${c?', '+esc(c.name):''}${a.est?', '+a.est+' min':''}</span></span>${a.due?`<span class="${late?'late':'m'}">${late?'Overdue ':''}${a.due}</span>`:''}<button class="ghost" data-a="adel" data-id="${a.id}">Delete</button></div>`};
V.plan=()=>{const now=new Date(),cm=R.cm||(R.cm={y:now.getFullYear(),m:now.getMonth()}),today=C.ymd();
 const open=S.assigns.filter(a=>!a.done).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1),done=S.assigns.filter(a=>a.done);
 const first=new Date(cm.y,cm.m,1).getDay(),n=new Date(cm.y,cm.m+1,0).getDate();
 let cells=DN.map(d=>`<b class="m">${d}</b>`).join('')+'<i></i>'.repeat(first);
 for(let d=1;d<=n;d++){const k=`${cm.y}-${pad(cm.m+1)}-${pad(d)}`,it=S.assigns.filter(a=>a.due===k);cells+=`<div class="cd ${k===today?'today':''}"><span>${d}</span>${it.slice(0,3).map(a=>`<div class="ci ${a.done?'done':''}" style="border-color:${cl(a.cls)?.color||'var(--accent)'}">${esc(a.title)}</div>`).join('')}${it.length>3?`<span class="m">+${it.length-3} more</span>`:''}</div>`}
 const tt=DN.map((dn,i)=>({dn,l:S.classes.filter(c=>c.days.includes(i)).sort((a,b)=>a.start<b.start?-1:1)})).filter(x=>x.l.length);
 return `<h1>Planner</h1><div class="card"><h3>Weekly timetable</h3>${tt.map(x=>`<div class="row"><b style="width:40px">${x.dn}</b>${x.l.map(c=>`<span class="tag" style="border-color:${c.color}">${c.start}-${c.end} ${esc(c.name)}${c.room?' ('+esc(c.room)+')':''}</span>`).join('')}</div>`).join('')||'<p class="m">No classes yet. Add one below.</p>'}
 <details><summary>Add a class</summary><div class="row"><input id="cn" placeholder="Class name"><input id="ct" placeholder="Teacher"><input id="cr" placeholder="Room" style="width:90px"><input id="cs" type="time" value="09:00"><input id="ce" type="time" value="10:00"><input id="cc" type="color" value="#8b9cf7"></div>
 <div class="row">${DN.map((d,i)=>`<label><input type="checkbox" class="dy" value="${i}" ${i>0&&i<6?'checked':''}> ${d}</label>`).join('')}<button data-a="cladd">Add class</button></div></details>
 ${S.classes.map(c=>`<div class="row"><span class="g" style="color:${c.color}">${esc(c.name)} <span class="m">${esc(c.teacher)}</span></span><button class="ghost" data-a="cldel" data-id="${c.id}">Delete</button></div>`).join('')}</div>
 <div class="card"><div class="row"><button class="ghost" data-a="cmv" data-d="-1">Previous</button><h3 class="g" style="text-align:center;margin:0">${new Date(cm.y,cm.m,1).toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h3><button class="ghost" data-a="cmv" data-d="1">Next</button></div><div class="cal">${cells}</div></div>
 <h3>Assignments, exams and events</h3><div class="row"><input id="an" placeholder="Title" class="g"><select id="ac"><option value="">No class</option>${S.classes.map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select><select id="ak">${KIND.map(k=>`<option>${k}</option>`).join('')}</select><input id="ad" type="date"><input id="ae" type="number" min="5" placeholder="Minutes" style="width:90px"><button data-a="aadd">Add</button></div>`+
 (open.map(arow).join('')||'<p class="m">Nothing due. Add an item above.</p>')+(done.length?'<h3 class="m">Completed</h3>'+done.map(arow).join(''):'')};
A.cladd=()=>{const name=$('#cn').value.trim(),days=[...document.querySelectorAll('.dy:checked')].map(x=>+x.value);if(!name||!days.length)return toast('Add a name and at least one day');
 S.classes.push({id:uid(),name,teacher:$('#ct').value.trim(),room:$('#cr').value.trim(),start:$('#cs').value,end:$('#ce').value,color:$('#cc').value,days});save('classes');go()};
A.cldel=t=>{if(!confirm('Delete this class? Its assignments stay.'))return;S.classes=S.classes.filter(c=>c.id!==t.dataset.id);save('classes');go()};
A.cmv=t=>{const c=R.cm,d=new Date(c.y,c.m+ +t.dataset.d,1);R.cm={y:d.getFullYear(),m:d.getMonth()};go()};
A.aadd=()=>{const title=$('#an').value.trim();if(!title)return toast('Enter a title');S.assigns.push({id:uid(),title,cls:$('#ac').value,kind:$('#ak').value,due:$('#ad').value,est:+$('#ae').value||0,done:false});save('assigns');go()};
A.atog=t=>{const a=S.assigns.find(x=>x.id===t.dataset.id);a.done=!a.done;save('assigns');go()};
A.adel=t=>{S.assigns=S.assigns.filter(a=>a.id!==t.dataset.id);save('assigns');go()};
