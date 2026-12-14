const V='still-v4'; // bump this on every deploy so users get the update
const F=['./','index.html','style.css','manifest.webmanifest','icon-192.png','icon-512.png','js/app.js','js/state.js','js/db.js','js/core.js','js/timer.js','js/study.js','js/theme.js','js/plan.js','js/music.js','js/learn.js','js/subjects.js','js/history.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('message',e=>e.data==='skip'&&self.skipWaiting());
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(x=>{const c=x.clone();caches.open(V).then(k=>k.put(e.request,c));return x}).catch(()=>caches.match('index.html'))))});
