// 离线缓存：联网时一律用新的，断网时用上次打开过的。录音单独存：点过的才下载，听过的断网也能听。
const CACHE='english-mastery-r2-3',AUDIO='em-audio-v1',AMAX=400,
// 缺了就打不开网站的，一个都不能少：存不齐就不启用这一版，继续用旧版，浏览器下次会再试
MUST=['./','index.html','config.js','css/app.css','css/trip.css','content/catalog.json','content/exercise-index.json',

 ...['app','state','content','audio','rec','ui','quiz','mail','backup','lib/dom','lib/db','lib/text','lib/pack','views/learn','views/cases','views/verbs','views/drama','views/tests','views/me','views/listen','views/trip','views/mochi'].map(f=>'js/'+f+'.js')],
// 有更好，没存成也不影响打开
MAY=['manifest.webmanifest','icon.svg','bear.jpg','audio/index.json','audio/r2/index.json','content/search.json','content/quick.json','content/curriculum.json','content/verbs/index.json','content/verbs/extras.json','content/packs/index.json','content/audio-register.json'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);const get=u=>c.add(new Request(u,{cache:'reload'}));const r=await Promise.allSettled(MUST.map(get));const bad=MUST.filter((u,i)=>r[i].status==='rejected');if(bad.length){for(const w of await self.clients.matchAll({includeUncontrolled:true}))w.postMessage({type:'sw-missing',files:bad});await caches.delete(CACHE);throw new Error('必要文件没有存齐：'+bad.join('、'))}await Promise.allSettled(MAY.map(get));await self.skipWaiting()})())});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('english-mastery-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
// 浏览器放录音时常常只要一段（Range）。取整个文件存好，再切出它要的那段
async function audio(r,wait){const c=await caches.open(AUDIO);let x=await c.match(r.url);if(!x){x=await fetch(r.url);if(x.status!==200)return x;const k=x.clone();wait(c.put(r.url,k).then(async()=>{const l=await c.keys();if(l.length>AMAX)await Promise.all(l.slice(0,l.length-AMAX).map(q=>c.delete(q)))}).catch(()=>{}))}
 const m=(r.headers.get('range')||'').match(/^bytes=(\d*)-(\d*)$/);if(!m)return x;const b=await x.arrayBuffer(),n=b.byteLength;let s=m[1]?+m[1]:n-m[2],z=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;s=Math.max(0,s);if(s>z||s>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
 return new Response(b.slice(s,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':`bytes ${s}-${z}/${n}`,'Content-Length':String(z-s+1)}})}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;if(/\/audio\/.*\.mp3$/.test(u.pathname))return e.respondWith(audio(r,p=>e.waitUntil(p)));if(r.headers.has('range'))return;
 // no-cache：每次向服务器确认有没有更新（没变就是很小的 304），避免新旧文件混用
 e.respondWith((async()=>{const c=await caches.open(CACHE);try{const x=await fetch(r.mode==='navigate'?r.url:r,{cache:'no-cache'});if(x.ok&&x.status===200)e.waitUntil(c.put(r,x.clone()).catch(()=>{}));return x}catch(err){const m=await c.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&await c.match('index.html'));if(m)return m;throw err}})())});
