// 内容读取 + 内容包合并。新增内容只要放进 content/packs/ 或在应用里导入，不需要重建。
import * as db from './lib/db.js';import {searchDocs,norm} from './lib/text.js';import {normPack} from './lib/pack.js';
const cache=new Map();
export async function json(p){if(!cache.has(p)){const j=fetch(new URL('../content/'+p,import.meta.url)).then(r=>{if(!r.ok)throw new Error('读取失败 '+p+'（'+r.status+'）');return r.json()});cache.set(p,j);j.catch(()=>cache.delete(p))}return cache.get(p)}
export const C={cat:null,packs:[],errors:[]};
export async function loadCatalog(){const c=structuredClone(await json('catalog.json'));C.errors=[];C.packs=[];let ix={packs:[]};try{ix=await (await fetch(new URL('../content/packs/index.json',import.meta.url),{cache:'no-cache'})).json()}catch{}
 for(const p of ix.packs||[])try{C.packs.push({...normPack(await(await fetch(new URL('../content/packs/'+p.file,import.meta.url),{cache:'no-cache'})).json()),from:'site'})}catch(e){C.errors.push(`内容包 ${p.file} 没有载入：${e.message}`)}
 for(const p of await db.all('packs'))try{C.packs.push({...normPack(p.data),from:'import'})}catch(e){C.errors.push(`导入的内容包没有载入：${e.message}`)}
 C.cat=c;for(const p of C.packs)merge(c,p)}
const up=(list,row)=>{const i=list.findIndex(x=>x.id===row.id);if(i<0)list.push(row);else list[i]={...list[i],...row}};
function merge(c,p){const a=p.add;
 for(const g of a.grammar||[])up(c.grammar,{id:g.unit.id,zh:g.unit.titleZh,en:g.unit.titleEn,group:g.unit.group||'style',level:g.unit.levelHint||'',outcome:g.unit.outcome||'',see:g.unit.see||[],pack:p.id});
 for(const t of a.vocab||[]){const o=c.vocab.find(x=>x.id===t.id);const ids=t.items.map(i=>i.id);if(o){o.items=[...new Set([...o.items,...ids])];o.n=o.items.length}else c.vocab.push({id:t.id,zh:t.titleZh||t.id,en:t.titleEn||'',n:ids.length,items:ids,pack:p.id})}
 for(const v of a.verbs||[])up(c.verbs,{id:v.id,b:v.base});
 for(const b of a.business||[]){const o=c.business.find(x=>x.id===b.id);const cs=b.cases.map(k=>({id:k.id,zh:k.titleZh,en:k.titleEn,rel:k.relationship}));if(o)cs.forEach(k=>up(o.cases,k));else c.business.push({id:b.id,cases:cs,pack:p.id})}
 for(const t of a.daily||[])up(c.daily,{id:t.id,zh:t.titleZh,en:t.titleEn,scenes:t.scenes.map(s=>({id:s.id,who:s.who,setting:s.setting})),pack:p.id});
 for(const u of a.speaking||[])up(c.speaking,{id:u.id,zh:u.zh,en:u.en,goal:u.goal,ex:u.ex.map(e=>[e.id,e.type,e.mode]),pack:p.id});
 for(const u of a.writing||[])up(c.writing,{id:u.id,zh:u.zh,en:u.en,mats:u.mats.map(m=>({id:m.id,title:m.title,genre:m.genre})),pack:p.id});
 for(const e of a.episodes||[]){const E=e.episode;up(c.episodes,{id:E.id,series:E.series,n:E.num,title:E.title,anchor:E.anchor,focus:E.focus,lines:E.lines.length,transfer:e.transfer?.id,pack:p.id})}}
const fromPacks=(kind,f)=>C.packs.flatMap(p=>p.add[kind]||[]).filter(f);
const base=async(p)=>{try{return await json(p)}catch(e){return null}};
const known=(kind,id)=>C.cat[kind].find(x=>x.id===id);
async function entity(kind,id,file,key=x=>x.id){const row=known(kind,id);if(!row)return null;const add=fromPacks(kind,x=>key(x)===id);const b=row.pack?null:await json(file);return{b,add}}
export const grammar=async id=>{const r=await entity('grammar',id,`grammar/${id}.json`,x=>x.unit.id);if(!r)return null;let o=r.b;for(const a of r.add)o=o&&!a.replace?{...o,exercises:[...o.exercises,...a.exercises.filter(e=>!o.exercises.some(x=>x.id===e.id))]}:a;return o};
export const vocab=async id=>{const r=await entity('vocab',id,`vocab/${id}.json`);if(!r)return null;let o=r.b?structuredClone(r.b):{id,titleZh:known('vocab',id).zh,titleEn:known('vocab',id).en,items:[],discrimination:[]};for(const a of r.add){a.items.forEach(i=>up(o.items,i));(a.discrimination||[]).forEach(d=>up(o.discrimination,d))}return o};
export const verbs=async()=>{const l=[...await json('verbs/index.json')];fromPacks('verbs',()=>true).forEach(v=>up(l,v));return l};
export const business=async id=>{const r=await entity('business',id,`business/${id}.json`);if(!r)return null;const o=r.b?structuredClone(r.b):{id,cases:[]};r.add.forEach(a=>a.cases.forEach(c=>up(o.cases,c)));return o};
const simple=kind=>async id=>{const r=await entity(kind,id,`${kind}/${id}.json`);return r&&(r.add.at(-1)||r.b)};
export const daily=simple('daily'),speaking=simple('speaking'),writing=simple('writing');
export const episode=async id=>{const r=await entity('episodes',id,`series/${id}.json`,x=>x.episode.id);return r&&(r.add.at(-1)||r.b)};
export const transfer=async id=>{const e=C.cat.episodes.find(x=>x.transfer===id);return e?(await episode(e.id)).transfer:null};
// 回忆题：从词条里的 recall 生成
export function recallQ(i,topic){const r=i.recall;if(!r)return null;const o={id:i.id+'-RC',lesson:topic,prompt:r.prompt+(r.hint?`\n（在 ${r.hint.join(' / ')} 里选，注意词形）`:''),explanation:r.explanation};if(r.choices)return{...o,type:'single',choices:r.choices.map((t,n)=>({id:'abcdef'[n],text:t})),accepted:r.choices.map((t,n)=>r.answer.some(a=>norm(a)===norm(t))?'abcdef'[n]:0).filter(Boolean)};return r.type==='translate'?{...o,type:'open',reference:r.answer,rows:2,check:['意思没变','用上了这个词块']}:{...o,type:'fill',answer:r.answer}}
export async function findEx(qid){if(/-RC$/.test(qid)||/^R2-DIS-/.test(qid)){const rc=/-RC$/.test(qid),k=rc?qid.slice(0,-3):qid;const t=C.cat.vocab.find(t=>(rc?t.items:t.dis||[]).includes(k));if(!t)return null;const v=await vocab(t.id);return rc?recallQ(v.items.find(i=>i.id===k)||{},t.id):{...v.discrimination.find(d=>d.id===k),lesson:t.id}}
 let m=qid.match(/^(G\d+)-Q/);if(m){const g=await grammar(m[1]);return g?.exercises.find(e=>e.id===qid)}if(m=qid.match(/^(V[\w]+)-D/)){const v=await vocab(m[1]);return v?.discrimination.find(e=>e.id===qid)}
 for(const p of C.packs){for(const g of p.add.grammar||[]){const e=g.exercises.find(e=>e.id===qid);if(e)return e}for(const v of p.add.vocab||[]){const e=(v.discrimination||[]).find(e=>e.id===qid);if(e)return e}}return null}
export async function search(){const l=[...await json('search.json')];const ids=new Set(l.map(d=>d.id));for(const p of C.packs){const a=p.add;const D=[...(a.grammar||[]).map(g=>searchDocs.grammar(g.unit)),...(a.vocab||[]).flatMap(t=>t.items.map(i=>searchDocs.vocab(i,{id:t.id,titleZh:known('vocab',t.id)?.zh||''}))),...(a.verbs||[]).map(searchDocs.verb),...(a.business||[]).flatMap(b=>b.cases.map(searchDocs.business)),...(a.daily||[]).flatMap(searchDocs.daily),...(a.speaking||[]).map(searchDocs.speaking),...(a.writing||[]).flatMap(searchDocs.writing),...(a.episodes||[]).flatMap(e=>[...searchDocs.episode(e.episode),...(e.transfer?[searchDocs.transfer(e.transfer)]:[])])];D.forEach(d=>{if(!ids.has(d.id)){ids.add(d.id);l.push(d)}})}return l}
// 音频登记：原 936 条 + 内容包带来的短剧台词
export async function register(){const l=[...await json('audio-register.json')];for(const p of C.packs)for(const e of p.add.episodes||[]){for(const x of e.episode.lines)l.push({id:x.audio,href:`#/drama/${e.episode.id}/${x.id}`,speaker:x.speaker,locale:x.locale,text:x.en,kind:'短剧',pack:p.id});for(const x of e.transfer?.lines||[])l.push({id:x.audio,href:'#/transfer/'+e.transfer.id,speaker:x.speaker,locale:x.locale,text:x.en,kind:'迁移片',pack:p.id})}return l}

// 把全部课文存进离线缓存。missingOnly=true 时只补还没存的
export async function saveAll(on,missingOnly=true){const c=C.cat;let l=['catalog','search','exercise-index','quick','curriculum','features','corrections','verify','audio-register','verbs/index','verbs/extras','series/characters','assess/placement','assess/rubric',...c.tests.map(t=>'assess/'+t.id),...['grammar','vocab','business','daily','speaking','writing'].flatMap(k=>c[k].filter(x=>!x.pack).map(x=>k+'/'+x.id)),...c.episodes.filter(x=>!x.pack).map(x=>'series/'+x.id)].map(x=>x+'.json');
 try{l.push(...(await(await fetch(new URL('../content/packs/index.json',import.meta.url))).json()).packs.map(p=>'packs/'+p.file))}catch{}
 l=l.map(x=>new URL('../content/'+x,import.meta.url).href);if(missingOnly&&self.caches){const has=await Promise.all(l.map(u=>caches.match(u)));l=l.filter((_,i)=>!has[i])}
 let n=0,bad=0;for(let i=0;i<l.length;i+=8){await Promise.all(l.slice(i,i+8).map(u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(()=>bad++)));n=Math.min(l.length,i+8);on?.(n,l.length);if(missingOnly&&bad>8)break}return bad}
