import {load,put} from './db.js';
export const S={},A={},I={},V={},R={note:null,deck:null,q:null,edit:false,nq:'',subject:null};
export const KEYS=['prefs','decks','notes','tasks','sessions','reviews','timer','classes','assigns','tracks','results','mistakes','subjects'];
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36);
export const $=s=>document.querySelector(s);
export const DEF=()=>({prefs:{name:'',goal:30,reduce:false,sound:true,vars:null,custom:[],order:['clock','goal','due','tasks','quick','timer'],hidden:[]},decks:[],notes:[],tasks:[],sessions:[],reviews:[],classes:[],assigns:[],tracks:[],results:[],mistakes:[],subjects:[],timer:{subjectId:'',topicId:'',mode:'pomodoro',phase:'work',running:false,startedAt:0,accum:0,work:25,short:5,long:15,cd:10,count:0}});
const dirty=new Set();let tm;
export const save=k=>{dirty.add(k);clearTimeout(tm);tm=setTimeout(flush,250)};
export async function flush(){const ks=[...dirty];dirty.clear();for(const k of ks)await put(k,S[k])}
export async function init(){const d=DEF(),s=await load();for(const k of KEYS)S[k]=Array.isArray(d[k])?(s[k]||d[k]):{...d[k],...(s[k]||{})}}
export const go=()=>dispatchEvent(new Event('hashchange'));
export function nav(h){const same=location.hash===h;location.hash=h;if(same)go()}
export function toast(m,a){const t=$('#toast');t.innerHTML=esc(m)+(a?` <button id="ta">${esc(a.label)}</button>`:'');t.className='on';if(a)$('#ta').onclick=a.fn;clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='',a?15e3:3e3)}
export function download(n,text,type='application/json'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e3)}
