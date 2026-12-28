// 文本工具：构建脚本（Node）和网页共用
export const norm=s=>String(s??'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[“”"]/g,'').replace(/(\d)[,](?=\d{3})/g,'$1').replace(/(\d)\.(?=\d)/g,'$1·').replace(/(\d):(?=\d)/g,'$1∶').replace(/[.,!?;:—–…()/，。！？；：、（）]/g,' ').replace(/(\s|^)-+(?=\s|$)/g,' ').replace(/\s+/g,' ').trim();
const CON={"i'm":'i am',"you're":'you are',"we're":'we are',"they're":'they are',"i've":'i have',"you've":'you have',"we've":'we have',"they've":'they have',"i'll":'i will',"you'll":'you will',"he'll":'he will',"she'll":'she will',"it'll":'it will',"we'll":'we will',"they'll":'they will',"can't":'can not',cannot:'can not',"won't":'will not',"shan't":'shall not',"let's":'let us'};
// 展开没有歧义的缩写；'s 和 'd 有两种可能，不展开，避免误判
export const expand=s=>norm(s).split(' ').map(w=>CON[w]||(/^(is|are|was|were|do|does|did|has|have|had|could|would|should|must|might|need)n't$/.test(w)?w.slice(0,-3)+' not':w)).join(' ');
export const same=(a,b)=>expand(a)===expand(b);
// 朗读前去掉舞台说明、音标、中文和词性标注
export const speakable=s=>String(s??'').replace(/\((?:[^()]*)\)/g,m=>/^\((from|on|to|whisper|quiet|laugh|sigh|pause|phone|chat|text|later|next|reading|beat|v|n|adj|verb|noun|adjective|life|home|knock|door|calling|voice|off|aside|typing|shout|muffled|into|over|after|before|both|together|smil|walk|look|hang|hold|enter|leav|open|clos|dial|check|half|under|trail|mock|deadpan|sarcas|joking|serious|soft|loud|slow|fast|warm|cold|nerv|excit|panic|thinking|silence|clears|cough|history|formal|informal|UK|US|British|American|Mon|Tue|Wed|Thu|Fri|Sat|Sun|\d)/i.test(m)?' ':m).replace(/\/[^\/\s][^\/]*[ˈˌəɪʊæɑɒɔɜʌθðʃʒŋː][^\/]*\//g,' ').replace(/[\u4e00-\u9fff（）「」→]+/g,' ').replace(/[*_]{2,}/g,' ').replace(/\s+/g,' ').trim();
export const lemmaGuess=w=>{const o=[w];if(/ies$/.test(w))o.push(w.slice(0,-3)+'y');if(/es$/.test(w))o.push(w.slice(0,-2));if(/s$/.test(w)&&!/ss$/.test(w))o.push(w.slice(0,-1));if(/ied$/.test(w))o.push(w.slice(0,-3)+'y');if(/ed$/.test(w)){o.push(w.slice(0,-2),w.slice(0,-1));if(/(.)\1ed$/.test(w))o.push(w.slice(0,-3))}if(/ing$/.test(w)){o.push(w.slice(0,-3),w.slice(0,-3)+'e');if(/(.)\1ing$/.test(w))o.push(w.slice(0,-4))}return o};
export function editDistance(a,b,max=2){if(Math.abs(a.length-b.length)>max)return max+1;let p=[...Array(b.length+1).keys()],pp;for(let i=1;i<=a.length;i++){const c=[i];let lo=i;for(let j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1);lo=Math.min(lo,c[j])}if(lo>max)return max+1;pp=p;p=c}return p[b.length]}
// 编号 → 页面地址
export function hrefOf(id){if(!id)return null;let m;
 if(m=id.match(/^(G\d+)(?:-Q(\d+))?/))return m[2]?`#/grammar/${m[1]}/practice/${id}`:`#/grammar/${m[1]}`;
 if(m=id.match(/^(V\d\d)(?:-(D?\d+))?$/))return m[2]?.startsWith("D")?`#/vocab/${m[1]}/quiz`:m[2]?`#/vocab/${m[1]}/${id}`:`#/vocab/${m[1]}`;
 if(m=id.match(/^(B\d\d)(?:-C\d)?$/))return id.includes('-')?`#/business/${m[1]}/${id}`:`#/business/${m[1]}`;
 if(m=id.match(/^(D\d\d)(?:-S\d)?$/))return id.includes('-')?`#/daily/${m[1]}/${id}`:`#/daily/${m[1]}`;
 if(m=id.match(/^(S\d\d)(?:-E\d)?$/))return id.includes('-')?`#/speaking/${m[1]}/${id}`:`#/speaking/${m[1]}`;
 if(m=id.match(/^(W\d\d)(?:-M\d)?$/))return id.includes('-')?`#/writing/${m[1]}/${id}`:`#/writing/${m[1]}`;
 if(m=id.match(/^((?:UK|US)-E\d\d)(?:[#-](L\d+[a-z]?))?$/))return `#/drama/${m[1]}`+(m[2]?`/${m[2]}`:'');
 if(m=id.match(/^((?:UK|US)-T\d\d)/))return `#/transfer/${m[1]}`;
 if(/^VB-/.test(id))return `#/verbs/${encodeURIComponent(id)}`;if(/^VC\d/.test(id))return '#/verbs/contrasts';
 if(m=id.match(/^(ST\d)/))return `#/test/${m[1]}`;if(m=id.match(/^(G[AB])(?:-\d)?/))return `#/test/${m[1]}`;if(/^PL/.test(id))return '#/placement';
 const F={F01:'#/grammar',F02:'#/timeline',F03:'#/exercises/order',F04:'#/exercises/keep',F05:'#/exercises/contrast',F06:'#/writing',F07:'#/writing/W14',F08:'#/grammar/G108',F09:'#/business',F10:'#/business',F11:'#/speaking/S17',F12:'#/business',F13:'#/daily',F14:'#/thinking',F15:'#/drama',F16:'#/recordings',F17:'#/mistakes',F18:'#/wordbank',F19:'#/review',F20:'#/placement',F21:'#/progress',F22:'#/tests',F23:'#/daily-challenge',F24:'#/thinking',F25:'#/quick'};
 return F[id]||null}
// 学习内容 → 搜索条目；内容包在浏览器里也走同一套
export const searchDocs={
 grammar:u=>({k:'语法',id:u.id,t:u.titleZh,s:u.titleEn+' · '+u.outcome,x:[...(u.examples||[]).map(e=>e.en+' '+e.zh),...(u.errors||[]).map(e=>e.wrong+' '+e.right)].join(' · '),h:hrefOf(u.id)}),
 vocab:(i,t)=>({k:'词汇',id:i.id,t:i.term,s:i.zh,x:[t.titleZh,(i.collocations||[]).join(' '),i.boundary,i.work?.en,i.work?.zh,i.life?.en,i.life?.zh].filter(Boolean).join(' · '),h:hrefOf(i.id)||`#/vocab/${t.id}/${i.id}`}),
 verb:v=>({k:'动词',id:v.id,t:v.base,s:v.sense,x:[v.thirdPerson,v.past,v.pastParticiple,v.ing,v.example?.en,v.example?.zh].join(' · '),f:[...new Set([v.thirdPerson,v.past,v.pastParticiple,v.ing].join(' / ').toLowerCase().split(/[^a-z]+/).filter(Boolean))],h:hrefOf(v.id)}),
 business:c=>({k:'商务',id:c.id,t:c.titleZh,s:c.titleEn,x:[c.message,c.task,c.shortVersion,...c.nodes.map(n=>n.text)].join(' · '),h:hrefOf(c.id)||`#/business/${c.topic}/${c.id}`}),
 daily:t=>[{k:'生活',id:t.id,t:t.titleZh,s:t.titleEn,x:t.phrases.map(p=>p.en+' '+p.zh).join(' · '),h:hrefOf(t.id)},...t.scenes.map(s=>({k:'生活',id:s.id,t:t.titleZh+' · '+s.who,s:s.setting,x:s.lines.map(l=>l.en+' '+l.zh).join(' · '),h:hrefOf(s.id)}))],
 speaking:u=>({k:'听说',id:u.id,t:u.zh,s:u.en+' · '+u.goal,x:u.points.map(p=>p.title+' '+p.zh).join(' · '),h:hrefOf(u.id)}),
 writing:u=>[{k:'读写',id:u.id,t:u.zh,s:u.en,x:u.points.join(' · '),h:hrefOf(u.id)},...u.mats.map(m=>({k:'读写',id:m.id,t:m.title,s:m.genre,x:m.text.slice(0,600),h:hrefOf(m.id)}))],
 episode:e=>[{k:'短剧',id:e.id,t:e.title,s:e.anchor+' · '+e.focus,x:'',h:hrefOf(e.id)},...e.lines.map(l=>({k:'台词',id:e.id+'#'+l.id,t:l.en,s:l.zh,x:l.speaker+' · '+e.title,h:`#/drama/${e.id}/${l.id}`}))],
 transfer:t=>({k:'迁移片',id:t.id,t:t.title,s:t.setting,x:'',h:hrefOf(t.id)}),
 quick:q=>q.items.map((i,n)=>({k:'急用',id:q.id+'-'+n,t:i.en,s:i.zh,x:q.intent+' '+(i.misread||''),h:'#/quick/'+q.id})),
};
