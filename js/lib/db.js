// IndexedDB。所有学习数据的键都是「档案id|条目id」，按前缀读取，档案之间互不可见。
const STORES=['profiles','kv','attempts','drafts','srs','intervals','recs','bank','audio','packs'];
export const PER_PROFILE=['kv','attempts','drafts','srs','intervals','recs','bank'];
let db=null;const mem=Object.fromEntries(STORES.map(s=>[s,new Map()]));export const status={mode:'idb',error:''};
const fail=(e)=>{status.error=String(e?.name||e);dispatchEvent(new CustomEvent('em-storage',{detail:status}))};
export async function open(name='english-mastery-v1'){
 try{db=await new Promise((ok,no)=>{if(!self.indexedDB)return no(new Error('no-idb'));const r=indexedDB.open(name,1);const t=setTimeout(()=>no(new Error('timeout')),6000);r.onupgradeneeded=()=>STORES.forEach(s=>r.result.objectStoreNames.contains(s)||r.result.createObjectStore(s));r.onsuccess=()=>{clearTimeout(t);ok(r.result)};r.onerror=()=>{clearTimeout(t);no(r.error)}});db.onversionchange=()=>db.close()}
 catch(e){db=null;status.mode='memory';fail(e)}}
const tx=(store,mode,fn)=>new Promise((ok,no)=>{const t=db.transaction(store,mode);let r;try{r=fn(t.objectStore(store))}catch(e){return no(e)}t.oncomplete=()=>ok(r?.result);t.onabort=t.onerror=()=>no(t.error||new Error('abort'))});
export async function get(s,k){return db?tx(s,'readonly',o=>o.get(k)):structuredClone(mem[s].get(k))}
export async function set(s,k,v){if(!db){mem[s].set(k,structuredClone(v));return true}try{await tx(s,'readwrite',o=>o.put(v,k));return true}catch(e){fail(e);return false}}
export async function del(s,k){if(!db)return mem[s].delete(k);return tx(s,'readwrite',o=>o.delete(k))}
const range=p=>p==null?null:IDBKeyRange.bound(p,p+'\uffff');
export async function all(s,prefix){if(!db)return[...mem[s]].filter(([k])=>prefix==null||k.startsWith(prefix)).map(([,v])=>structuredClone(v));return tx(s,'readonly',o=>o.getAll(range(prefix)))}
export async function keys(s,prefix){if(!db)return[...mem[s].keys()].filter(k=>prefix==null||k.startsWith(prefix));return tx(s,'readonly',o=>o.getAllKeys(range(prefix)))}
export async function clear(s,prefix){if(!db){for(const k of[...mem[s].keys()])if(prefix==null||k.startsWith(prefix))mem[s].delete(k);return}return tx(s,'readwrite',o=>prefix==null?o.clear():o.delete(range(prefix)))}
// 多条一起写：要么全成功，要么全部不动
export async function bulk(ops){if(!db){for(const[s,k,v]of ops)v===undefined?mem[s].delete(k):mem[s].set(k,structuredClone(v));return true}
 const ss=[...new Set(ops.map(o=>o[0]))];if(!ss.length)return true;return new Promise((ok,no)=>{const t=db.transaction(ss,'readwrite');t.oncomplete=()=>ok(true);t.onabort=t.onerror=()=>{fail(t.error);no(t.error)};for(const[s,k,v]of ops)v===undefined?t.objectStore(s).delete(k):t.objectStore(s).put(v,k)})}
