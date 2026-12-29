// 当前档案、设置、答题记录、复习安排
import * as db from './lib/db.js';import {uid,day,dayAdd} from './lib/dom.js';
export const S={pid:null,profile:null,set:{}};
const chan='BroadcastChannel'in self?new BroadcastChannel('english-mastery'):null;
export const emit=(type,detail)=>dispatchEvent(new CustomEvent('em-'+type,{detail}));
const tell=m=>chan?.postMessage({pid:S.pid,...m});if(chan)chan.onmessage=e=>{const m=e.data;if(m.type==='profiles')emit('profiles');else if(m.pid===S.pid)emit(m.type,{remote:true,...m})};
const K=(id)=>S.pid+'|'+id;
const DEF={goalMin:5,intervals:[1,3,7,14,30],variant:'both',rate:1,voices:{},ttsOk:true};
export async function init(){await db.open();let ps=await db.all('profiles');if(!ps.length){const p={id:uid(),name:'我的学习档案',created:Date.now()};await db.set('profiles',p.id,p);ps=[p]}
 let last=null;try{last=localStorage.getItem('em-profile')}catch{}
 const p=ps.find(x=>x.id===last)||ps.sort((a,b)=>(b.used||b.created)-(a.used||a.created))[0];await use(p.id,true)}
export const profiles=()=>db.all('profiles');
export async function use(id,first){const p=await db.get('profiles',id);if(!p)return;if(!first)emit('leave-profile');S.pid=id;S.profile=p;p.used=Date.now();await db.set('profiles',id,p);try{localStorage.setItem('em-profile',id)}catch{}
 S.set={...DEF,...(await kv('settings')||{})};if(!first)emit('profile')}
export async function addProfile(name){const p={id:uid(),name:name.trim().slice(0,24)||'新档案',created:Date.now()};await db.set('profiles',p.id,p);tell({type:'profiles'});return p}
export async function renameProfile(id,name){const p=await db.get('profiles',id);p.name=name.trim().slice(0,24)||p.name;await db.set('profiles',id,p);if(id===S.pid)S.profile=p;tell({type:'profiles'});emit('profiles')}
export async function wipe(id,removeProfile){await db.bulk((await Promise.all(db.PER_PROFILE.map(async s=>(await db.keys(s,id+'|')).map(k=>[s,k,undefined])))).flat());if(removeProfile)await db.del('profiles',id);tell({type:'profiles'})}
export const kv=async k=>(await db.get('kv',K(k)))?.v;
export const setKv=async(k,v)=>{const ok=await db.set('kv',K(k),{k,v});tell({type:'kv',k});return ok};
export const saveSettings=async o=>{Object.assign(S.set,o);await setKv('settings',S.set);emit('settings')};
// 草稿：捕获当时的档案，切换档案后迟到的保存不会写错地方
export const drafts={get:async id=>(await db.get('drafts',K(id)))?.text||'',save:(id,text,pid=S.pid)=>db.set('drafts',pid+'|'+id,{id,text,ts:Date.now()}),del:id=>db.del('drafts',K(id))};
export const list=(s)=>db.all(s,S.pid+'|');
export const one=(s,id)=>db.get(s,K(id));
export const store=async(s,id,v)=>{const ok=await db.set(s,K(id),v);tell({type:'data',store:s});return ok};
export const drop=async(s,id)=>{await db.del(s,K(id));tell({type:'data',store:s})};
export const isOk=r=>r==='ok'||r==='self-ok';
/* 一次作答。result: ok 对 / no 错 / self-ok 自评达成 / self-part 部分 / self-no 未达成 / skip 跳过。跳过不算错。 */
export async function record(a){const now=Date.now();const prev=(await list('attempts')).filter(x=>x.qid===a.qid);
 const r={id:now.toString(36).padStart(9,'0')+uid().slice(0,4),ts:now,day:day(now),conf:null,hint:0,first:!prev.some(x=>x.result!=='skip'),...a};
 await store('attempts',r.id,r);if(a.result!=='skip'&&!a.noReview)await schedule(r);emit('data',{store:'attempts'});return r}
/* 间隔复习。把握度矩阵：确定且对→拉长；没把握但对→按正常间隔；猜对→短间隔再确认；错→明天。 */
export async function schedule(r){const iv=S.set.intervals;const c=await one('srs',r.qid);const good=isOk(r.result);if(!c&&good&&r.conf!=='guess'&&!r.hint&&!r.keep&&!r.force)return;
 const s=c||{id:r.qid,step:0,lapses:0,added:r.ts};Object.assign(s,{href:r.href||s.href,label:r.label||s.label,type:r.type||s.type,lesson:r.lesson||s.lesson});
 if(!good){s.step=0;s.lapses++;s.why=r.conf==='sure'?'确定却答错':'答错';s.due=dayAdd(day(),iv[0])}
 else{if(c&&s.last===day())s.step=s.step;else s.step=Math.min(iv.length-1,s.step+(r.conf==='sure'&&!r.hint?2:r.conf==='guess'||r.hint?0:1));if(r.hint||r.conf==='guess')s.why=r.hint?'用了提示':'猜对的';else if(c)s.why='按间隔复习';s.due=dayAdd(day(),iv[s.step])}
 s.last=day();s.lastResult=r.result;await store('srs',s.id,s)}
export const addReview=async(id,o)=>{const c=await one('srs',id);if(!c)await store('srs',id,{id,step:0,lapses:0,added:Date.now(),due:dayAdd(day(),o.in??1),...o})};
export async function due(){const t=day();return(await list('srs')).filter(s=>s.due<=t&&s.href).sort((a,b)=>(b.lapses-a.lapses)||((b.why==='确定却答错')-(a.why==='确定却答错'))||a.due.localeCompare(b.due))}
/* 稳定掌握：两个不同日期、两道不同的题，都是无提示独立完成，而且至少一道是换了情境的输出题 */
export function mastery(att){const m={};for(const a of att){if(!a.lesson||a.hint||a.retry||a.ctx==='unscored'||a.conf==='guess'||!isOk(a.result))continue;(m[a.lesson]??=[]).push(a)}const o={};for(const k in m){const ds=new Set(m[k].map(a=>a.day)),qs=new Set(m[k].map(a=>a.qid)),fresh=m[k].some(a=>/transfer|open|produce|scene|clip/.test(a.type));o[k]=ds.size>1&&qs.size>1&&fresh}return o}
export const place=(href,label)=>setKv('last',{href,label,ts:Date.now()});
export const bank={add:async(id,o)=>{await store('bank',id,{id,added:Date.now(),step:0,due:dayAdd(day(),1),...o});emit('data',{store:'bank'})},has:async id=>!!(await one('bank',id)),del:id=>drop('bank',id)};
