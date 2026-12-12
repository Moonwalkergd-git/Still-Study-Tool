import {S,A,I,V,R,save,esc,uid,go,toast,$} from './state.js';
import {putFile,getFile,delFile} from './db.js';
const au=new Audio();let cur=null,url=null,shuf=false,rep=false,fr=null;
const fmt=s=>isFinite(s)?Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'):'0:00';
async function play(id){const f=await getFile(id);if(!f){toast('That file is missing. Delete the track and upload it again.');return}if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(f);au.src=url;cur=id;au.play().catch(()=>toast('Press play to start'));go()}
const step=d=>{const t=S.tracks;if(!t.length)return;let i=t.findIndex(x=>x.id===cur);i=shuf&&t.length>1?(i+1+Math.floor(Math.random()*(t.length-1)))%t.length:i+d;if(i>=t.length){if(!rep){cur=null;au.pause();return go()}i=0}if(i<0)i=t.length-1;play(t[i].id)};
au.onended=()=>step(1);
au.ontimeupdate=()=>{const s=$('[data-i=seek]');if(s){s.max=au.duration||0;s.value=au.currentTime}const p=$('[data-pt]');if(p)p.textContent=fmt(au.currentTime)+' / '+fmt(au.duration)};
// ---- ambient sounds (generated with Web Audio, works offline) ----
let ctx;const AM=['white','pink','brown','rain','ocean'],AN={};
function noise(type){const n=ctx.sampleRate*4,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let l=0,a=0,c=0,e=0,f=0,g=0,h=0,k=0;
 for(let i=0;i<n;i++){const w=Math.random()*2-1;if(type==='white')d[i]=w*.5;else if(type==='brown'){l=(l+.02*w)/1.02;d[i]=l*3.5}else{a=.99886*a+w*.0555179;c=.99332*c+w*.0750759;e=.969*e+w*.153852;f=.8665*f+w*.3104856;g=.55*g+w*.5329522;h=-.7616*h-w*.016898;d[i]=(a+c+e+f+g+h+k+w*.5362)*.11;k=w*.115926}}return b}
function mk(k){const s=ctx.createBufferSource();s.buffer=noise(k==='white'?'white':k==='pink'||k==='rain'?'pink':'brown');s.loop=true;const g=ctx.createGain();let n=s;
 if(k==='rain'){const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=900;n.connect(f);n=f}
 if(k==='ocean'){const m=ctx.createGain(),o=ctx.createOscillator(),l=ctx.createGain();m.gain.value=.7;o.frequency.value=.1;l.gain.value=.3;o.connect(l);l.connect(m.gain);o.start();n.connect(m);n=m}
 n.connect(g);g.connect(ctx.destination);s.start();return g}
I.amb=x=>{if(!self.AudioContext)return toast('Audio is not supported here');ctx=ctx||new AudioContext();ctx.resume();const k=x.dataset.k;(AN[k]=AN[k]||mk(k)).gain.value=+x.value};
// ---- YouTube (official embed only) ----
const yt=u=>{try{const x=new URL(u),l=x.searchParams.get('list'),v=x.searchParams.get('v')||(x.hostname==='youtu.be'?x.pathname.slice(1):'');return l?'videoseries?list='+encodeURIComponent(l):/^[\w-]{11}$/.test(v)?v:null}catch{return null}};
A.ytset=()=>{const u=$('#yu').value.trim(),id=yt(u);if(!id)return toast('Paste a YouTube video or playlist link');S.prefs.yt=u;fr=null;save('prefs');go()};
A.ytclr=()=>{S.prefs.yt='';fr=null;save('prefs');go()};
V.music=()=>{const t=S.tracks,c=t.find(x=>x.id===cur);
 return `<h1>Music</h1><div class="card"><div class="row"><b class="g">${c?esc(c.name):'Nothing playing'}</b><span class="m" data-pt>0:00 / 0:00</span></div><input type="range" data-i="seek" min="0" max="${au.duration||0}" value="${au.currentTime||0}" step="1" style="width:100%">
 <div class="row"><button class="ghost" data-a="mprev">Previous</button><button data-a="mpp">${!au.paused&&cur?'Pause':'Play'}</button><button class="ghost" data-a="mnext">Next</button><button class="${shuf?'':'ghost'}" data-a="mshuf">Shuffle</button><button class="${rep?'':'ghost'}" data-a="mrep">Repeat</button><label class="m">Volume <input type="range" min="0" max="1" step=".05" value="${au.volume}" data-i="mvol"></label></div></div>
 <div class="card"><div class="row"><h3 class="g" style="margin:0">Your music</h3><label class="ghost" style="padding:8px 14px;border:1px solid var(--border);border-radius:var(--r);cursor:pointer">Add audio files<input type="file" accept="audio/*" multiple data-i="mup" hidden></label></div>
 ${t.map(x=>`<div class="row ${x.id===cur?'':'m'}"><span class="g">${esc(x.name)}</span><button class="ghost" data-a="mfav" data-id="${x.id}">${x.fav?'Unfavorite':'Favorite'}</button><button class="ghost" data-a="mplay" data-id="${x.id}">Play</button><button class="ghost" data-a="mdel" data-id="${x.id}">Delete</button></div>`).join('')||'<p class="m">No tracks yet. Files stay on this device and play offline.</p>'}</div>
 <div class="card"><h3>Ambient sounds</h3>${AM.map(k=>`<div class="row"><span style="width:70px">${k}</span><input type="range" min="0" max="1" step=".05" value="${AN[k]?.gain.value||0}" data-i="amb" data-k="${k}"></div>`).join('')}</div>
 <div class="card"><h3>YouTube</h3><p class="m">Needs internet. Playback restarts if you reload the page.</p><div class="row"><input id="yu" class="g" placeholder="YouTube video or playlist link" value="${esc(S.prefs.yt||'')}"><button data-a="ytset">Load</button>${S.prefs.yt?'<button class="ghost" data-a="ytclr">Remove</button>':''}</div><div id="yt"></div></div>`};
V.music.after=()=>{const id=S.prefs.yt&&yt(S.prefs.yt);if(!id)return;if(!fr){fr=document.createElement('iframe');fr.src='https://www.youtube-nocookie.com/embed/'+id;fr.allow='autoplay; encrypted-media; picture-in-picture';fr.allowFullscreen=true;fr.style.cssText='width:100%;aspect-ratio:16/9;border:0;border-radius:var(--r)'}$('#yt').appendChild(fr)};
A.mpp=()=>{if(!cur&&S.tracks.length)return play(S.tracks[0].id);au.paused?au.play():au.pause();go()};
A.mplay=t=>play(t.dataset.id);A.mnext=()=>step(1);A.mprev=()=>step(-1);A.mshuf=()=>{shuf=!shuf;go()};A.mrep=()=>{rep=!rep;go()};
A.mfav=t=>{const x=S.tracks.find(y=>y.id===t.dataset.id);x.fav=!x.fav;S.tracks.sort((a,b)=>(b.fav?1:0)-(a.fav?1:0));save('tracks');go()};
A.mdel=async t=>{const id=t.dataset.id;if(cur===id){au.pause();cur=null}S.tracks=S.tracks.filter(x=>x.id!==id);save('tracks');await delFile(id);go()};
I.mvol=x=>{au.volume=+x.value};I.seek=x=>{au.currentTime=+x.value};
I.mup=async x=>{let n=0;for(const f of x.files){try{const id=uid();await putFile(id,f);S.tracks.push({id,name:f.name.replace(/\.[^.]+$/,''),fav:false});n++}catch{toast('Could not store '+f.name)}}save('tracks');if(n)toast(n+' track(s) added');go()};
