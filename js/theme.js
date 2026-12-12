import {S,A,I,V,R,save,esc,uid,go,toast,download,$,DEF,KEYS,flush} from './state.js';
const FONTS={system:'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif',serif:'Georgia,"Times New Roman",serif',mono:'ui-monospace,Menlo,Consolas,monospace'};
const D={bg:'#16171a',card:'#1f2023',side:'#121315',text:'#f2f2f3',muted:'#9a9ca3',accent:'#8b9cf7',border:'#2d2e33',radius:14,font:'system',size:15};
export const PRESETS={Dark:D,'OLED black':{...D,bg:'#000000',card:'#0c0c0d',side:'#000000',border:'#222224'},Midnight:{...D,bg:'#0d1321',card:'#141c30',side:'#0a0f1c',accent:'#6ea8fe',border:'#222d47'},Light:{...D,bg:'#f5f5f7',card:'#ffffff',side:'#ebebee',text:'#1a1a1c',muted:'#6b6b73',accent:'#4f5fe0',border:'#dcdce0'},Minimal:{...D,bg:'#1a1a1a',card:'#1a1a1a',side:'#1a1a1a',accent:'#ffffff',border:'#333333',radius:4}};
export const cur=()=>({...D,...(S.prefs.vars||{})});
export function apply(v=cur()){const s=document.documentElement.style;for(const k of['bg','card','side','text','muted','accent','border'])s.setProperty('--'+k,v[k]);s.setProperty('--r',v.radius+'px');s.setProperty('--fs',v.size+'px');s.setProperty('--font',FONTS[v.font]||FONTS.system);document.documentElement.classList.toggle('rm',!!S.prefs.reduce);document.querySelector('meta[name=theme-color]')?.setAttribute('content',v.bg)}
const set=v=>{S.prefs.vars=v;save('prefs');apply()};
V.theme=()=>{const v=cur(),cs=[['bg','Background'],['card','Cards'],['side','Sidebar'],['text','Text'],['muted','Secondary text'],['accent','Accent'],['border','Borders']];
 return `<h1>Theme Studio</h1><div class="card"><h3>Presets</h3><div class="row">${Object.keys(PRESETS).map(n=>`<button class="ghost" data-a="tpre" data-n="${esc(n)}">${esc(n)}</button>`).join('')}</div></div>
 <div class="card"><h3>Customize (changes apply live)</h3>${cs.map(([k,n])=>`<div class="row"><input type="color" data-i="tv" data-k="${k}" value="${v[k]}"><span>${n}</span></div>`).join('')}
 <div class="row"><span>Corner radius</span><input type="range" min="0" max="28" value="${v.radius}" data-i="tv" data-k="radius"></div><div class="row"><span>Font size</span><input type="range" min="13" max="19" value="${v.size}" data-i="tv" data-k="size"></div>
 <div class="row"><span>Font</span><select data-i="tv" data-k="font">${Object.keys(FONTS).map(f=>`<option ${f===v.font?'selected':''}>${f}</option>`).join('')}</select></div></div>
 <div class="card"><h3>My themes</h3><div class="row"><input id="tn" placeholder="Theme name"><button data-a="tsave">Save current</button><button class="ghost" data-a="texp">Export current</button><label class="ghost" style="padding:8px 14px;border:1px solid var(--border);border-radius:var(--r);cursor:pointer">Import<input type="file" accept=".json" data-i="timp" hidden></label><button class="ghost" data-a="trst">Reset</button></div>
 ${S.prefs.custom.map(t=>`<div class="row"><span class="g">${esc(t.name)}</span><button class="ghost" data-a="tuse" data-id="${t.id}">Apply</button><button class="ghost" data-a="tdel2" data-id="${t.id}">Delete</button></div>`).join('')||'<p class="m">No saved themes yet.</p>'}</div>`};
I.tv=x=>{const k=x.dataset.k;set({...cur(),[k]:x.type==='range'?+x.value:x.value})};
A.tpre=t=>{set({...PRESETS[t.dataset.n]});go()};A.trst=()=>{set(null);go()};
A.tsave=()=>{const n=$('#tn').value.trim();if(!n)return toast('Name your theme');S.prefs.custom.push({id:uid(),name:n,vars:cur()});save('prefs');go()};
A.tuse=t=>{set(S.prefs.custom.find(x=>x.id===t.dataset.id).vars);go()};
A.tdel2=t=>{S.prefs.custom=S.prefs.custom.filter(x=>x.id!==t.dataset.id);save('prefs');go()};
A.texp=()=>download('still-theme.json',JSON.stringify(cur(),null,1));
I.timp=async x=>{try{const v=JSON.parse(await x.files[0].text());if(typeof v.bg!=='string')throw 0;set({...D,...v});go()}catch{toast('Not a valid theme file')}};
// ---------- Settings & backup ----------
V.settings=()=>{const p=S.prefs;V.settings.after=()=>navigator.storage?.estimate?.().then(e=>{const o=$('#sinfo');if(o)o.textContent=`Using ${(e.usage/1048576).toFixed(1)} MB of ${(e.quota/1048576).toFixed(0)} MB`});
 return `<h1>Settings</h1><div class="card"><h3>Study</h3><div class="row"><label>Your name <input data-i="pset" data-k="name" value="${esc(p.name)}"></label><label>Daily goal (min) <input type="number" min="5" max="600" data-i="pset" data-k="goal" value="${p.goal}" style="width:80px"></label></div>
 <div class="row"><label><input type="checkbox" data-i="pset" data-k="sound" ${p.sound?'checked':''}> Timer sound</label><label><input type="checkbox" data-i="pset" data-k="reduce" ${p.reduce?'checked':''}> Reduce motion</label></div></div>
 <div class="card"><h3>Data</h3><p class="m" id="sinfo"></p><div class="row"><button data-a="bexp">Export backup (JSON)</button><label class="ghost" style="padding:8px 14px;border:1px solid var(--border);border-radius:var(--r);cursor:pointer">Import backup<input type="file" accept=".json" data-i="bimp" hidden></label><button class="ghost" data-a="wipe">Erase all data</button></div></div>
 <div class="card"><h3>About</h3><p class="m">Still 0.3. Shortcuts: Ctrl/Cmd+K search, Alt+N new note, Alt+T new task, Space starts or pauses the timer on the Timer page.</p></div>`};
I.pset=x=>{const k=x.dataset.k;S.prefs[k]=x.type==='checkbox'?x.checked:x.type==='number'?Math.max(5,+x.value||30):x.value;save('prefs');apply()};
A.bexp=()=>download('still-backup-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(Object.fromEntries(KEYS.map(k=>[k,S[k]])),null,1));
I.bimp=async x=>{try{const d=JSON.parse(await x.files[0].text());if(!Array.isArray(d.decks)||!Array.isArray(d.notes)||!Array.isArray(d.tasks))throw 0;if(!confirm('Replace current data with this backup? Export a backup first if unsure.'))return;const df=DEF();for(const k of KEYS)if(d[k]!==undefined)S[k]=d[k];S.prefs={...df.prefs,...S.prefs};S.timer={...df.timer,...S.timer};KEYS.forEach(save);await flush();location.reload()}catch{toast('Not a valid Still backup')}};
A.wipe=async()=>{if(!confirm('Erase ALL Still data on this device? This cannot be undone.'))return;const d=DEF();KEYS.forEach(k=>{S[k]=d[k];save(k)});await flush();location.reload()};
