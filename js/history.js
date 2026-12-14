import {S,V} from './state.js';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>{const m=Math.round(n/60);return m>=60?Math.floor(m/60)+'h '+m%60+'m':m+'m'};
const history=()=>{
 const list=[...S.sessions].sort((a,b)=>b.t-a.t),total=list.reduce((a,s)=>a+s.secs,0);
 const by={};list.forEach(x=>{const name=S.subjects.find(s=>s.id===x.subjectId)?.name||'Unassigned';by[name]=(by[name]||0)+x.secs});
 return `<h1>Session history</h1><div class="wg"><div class="w"><span class="m">Total focus time</span><div class="big">${(total/3600).toFixed(1)}h</div></div><div class="w"><span class="m">Sessions recorded</span><div class="big">${list.length}</div></div><div class="w"><span class="m">Average session</span><div class="big">${list.length?fmt(total/list.length):'0m'}</div></div></div>
 <div class="card"><h3>Time by subject</h3>${Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div class="row"><span class="g">${esc(n)}</span><b>${fmt(v)}</b></div><div class="bar"><i style="width:${total?v/total*100:0}%"></i></div>`).join('')||'<p class="m">Complete a study session to start building your history.</p>'}</div>
 <div class="card"><h3>Recent sessions</h3>${list.slice(0,60).map(x=>{const s=S.subjects.find(s=>s.id===x.subjectId),t=s?.topics.find(t=>t.id===x.topicId)||s?.topics.flatMap(t=>t.children||[]).find(t=>t.id===x.topicId);return `<div class="row history-row"><div class="g"><b>${esc(s?.name||'Independent study')}</b><div class="m">${t?.title||x.mode||'Focus'} · ${new Date(x.t).toLocaleString()}</div></div><b>${fmt(x.secs)}</b></div>`}).join('')||'<p class="m">No sessions recorded yet.</p>'}</div>`;
};
