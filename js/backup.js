// 备份与恢复。恢复一律先预览，写进新档案，不会动原来的。
import * as db from './lib/db.js';import * as st from './state.js';import {uid} from './lib/dom.js';
const toB64=b=>new Promise((r,n)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=n;f.readAsDataURL(b)});const fromB64=async s=>{if(!/^data:audio\/[\w.+;=-]+,/.test(s)&&!/^data:audio\/[^,]{1,60},/.test(s))throw new Error('录音格式不对');return(await fetch(s)).blob()};
const STORES=['kv','attempts','drafts','srs','intervals','bank','recs'];const SKIP=new Set(['sc','sc-circle','sc-board','sc-fold']);
const sum=async s=>{const b=new TextEncoder().encode(s);if(crypto.subtle)return[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('');let h=0x811c9dc5;for(const c of b)h=Math.imul(h^c,0x01000193)>>>0;return'f'+h};
export async function dump(withRec){const d={};for(const s of STORES){if(s==='recs'&&!withRec)continue;const ks=await db.keys(s,st.S.pid+'|');const vs=await db.all(s,st.S.pid+'|');d[s]=[];for(let i=0;i<ks.length;i++){const k=ks[i].slice(st.S.pid.length+1);if(s==='kv'&&SKIP.has(k))continue;let v=vs[i];if(s==='recs')v={...v,blob:await toB64(v.blob)};d[s].push([k,v])}}
 const body=JSON.stringify(d);return JSON.stringify({format:'english-mastery-backup',version:1,made:new Date().toISOString(),name:st.S.profile.name,profile:st.S.pid,check:await sum(body),data:body})}
export async function read(text){let o;try{o=JSON.parse(text)}catch{throw new Error('这个文件不是完整的备份，可能没下载完。现在的资料没有改动。')}
 if(o?.format!=='english-mastery-backup'||typeof o.data!=='string')throw new Error('这不是 English Mastery 的备份文件。现在的资料没有改动。');if(o.version>1)throw new Error('备份来自更新的版本，请先更新网站。');if((await sum(o.data)).slice(0,1)==='f'===(o.check||'').startsWith('f')&&await sum(o.data)!==o.check)throw new Error('备份内容和校验码对不上，文件可能损坏了。现在的资料没有改动。');
 const d=JSON.parse(o.data);for(const s in d){if(!STORES.includes(s)||!Array.isArray(d[s])||d[s].some(r=>!Array.isArray(r)||typeof r[0]!=='string'||r[0].includes('|')||r[1]==null||typeof r[1]!=='object'))throw new Error('备份里的「'+s+'」读不出来。现在的资料没有改动。')}
 return{name:String(o.name||'备份').slice(0,24),made:o.made,profile:o.profile,d}}
export const count=b=>({作答:b.d.attempts?.length||0,草稿:b.d.drafts?.length||0,复习:b.d.srs?.length||0,收藏:b.d.bank?.length||0,录音:b.d.recs?.length||0,学习分钟:Math.round((b.d.intervals||[]).reduce((n,[,v])=>n+(v.end-v.start),0)/60e3)});
/* mode: new 新建档案；merge 合并进现在的档案（同一条目保留较新的，作答和时长按编号去重） */
export async function restore(b,mode){const ops=[];let pid=st.S.pid;const conf=[];if(mode==='new'){pid=uid();ops.push(['profiles',pid,{id:pid,name:(b.name+'（恢复）').slice(0,24),created:Date.now()}])}
 for(const s in b.d)for(const[k,v0]of b.d[s]){if(s==='kv'&&SKIP.has(k))continue;let v=v0;const key=pid+'|'+k;if(mode==='merge'){const c=await db.get(s,key);if(c){if(s==='attempts'||s==='intervals'||s==='recs')continue;const T=x=>x.ts||x.added||0;if(s==='srs'){if((c.last||'')>=(v.last||''))continue}else if(s==='kv'){conf.push(k);const a=c.v,z=v.v;if(a&&z&&typeof a==='object'&&!Array.isArray(a)&&k!=='settings'&&k!=='last')v={k,v:{...z,...a}};else continue}else if(T(c)>=T(v))continue}}
  if(s==='recs')v={...v,blob:await fromB64(v.blob)};if(s==='intervals')v={...v,open:undefined,sent:v.sent||(mode==='new'?-1:0)};ops.push([s,key,v])}
 await db.bulk(ops);return{pid,n:ops.length}}
export async function clash(b){let same=0,diff=0;for(const s of['drafts','srs','bank'])for(const[k,v]of b.d[s]||[]){const c=await db.get(s,st.S.pid+'|'+k);if(c)JSON.stringify(c)===JSON.stringify(v)?same++:diff++}return{same,diff}}
