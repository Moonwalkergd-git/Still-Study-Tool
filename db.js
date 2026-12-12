let p;const open=()=>p||(p=new Promise((ok,no)=>{const r=indexedDB.open('still',2);r.onupgradeneeded=()=>{const d=r.result;for(const n of['kv','files'])if(!d.objectStoreNames.contains(n))d.createObjectStore(n)};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
export async function load(){const db=await open();return new Promise(ok=>{const o={},c=db.transaction('kv').objectStore('kv').openCursor();c.onsuccess=e=>{const x=e.target.result;x?(o[x.key]=x.value,x.continue()):ok(o)};c.onerror=()=>ok(o)})}
export async function put(k,v){const db=await open();return new Promise((ok,no)=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(JSON.parse(JSON.stringify(v)),k);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
const tx=async(m,f)=>{const db=await open();return new Promise((ok,no)=>{const t=db.transaction('files',m);let r;f(t.objectStore('files'),x=>r=x);t.oncomplete=()=>ok(r);t.onerror=()=>no(t.error)})};
export const putFile=(k,b)=>tx('readwrite',s=>s.put(b,k));export const delFile=k=>tx('readwrite',s=>s.delete(k));
export const getFile=k=>tx('readonly',(s,set)=>{s.get(k).onsuccess=e=>set(e.target.result)});
