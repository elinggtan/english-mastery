// 文本工具：构建脚本（Node）和网页共用
export const norm=s=>String(s??'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[“”"]/g,'').replace(/(\d)[,](?=\d{3})/g,'$1').replace(/(\d)\.(?=\d)/g,'$1·').replace(/(\d):(?=\d)/g,'$1∶').replace(/[.,!?;:—–…()/，。！？；：、（）]/g,' ').replace(/(\s|^)-+(?=\s|$)/g,' ').replace(/\s+/g,' ').trim();
const CON={"i'm":'i am',"you're":'you are',"we're":'we are',"they're":'they are',"i've":'i have',"you've":'you have',"we've":'we have',"they've":'they have',"i'll":'i will',"you'll":'you will',"he'll":'he will',"she'll":'she will',"it'll":'it will',"we'll":'we will',"they'll":'they will',"can't":'can not',cannot:'can not',"won't":'will not',"shan't":'shall not',"let's":'let us'};
// 展开没有歧义的缩写；'s 和 'd 有两种可能，不展开，避免误判
export const expand=s=>norm(s).split(' ').map(w=>CON[w]||(/^(is|are|was|were|do|does|did|has|have|had|could|would|should|must|might|need)n't$/.test(w)?w.slice(0,-3)+' not':w)).join(' ');
export const same=(a,b)=>expand(a)===expand(b);
// 英美拼写只差写法，不算错。两边都先换成同一种写法再比
const SP={tyre:'tire',tyres:'tires',centre:'center',centres:'centers',centred:'centered',metre:'meter',metres:'meters',litre:'liter',litres:'liters',theatre:'theater',theatres:'theaters',fibre:'fiber',grey:'gray',greyer:'grayer',defence:'defense',offence:'offense',licence:'license',practise:'practice',practised:'practiced',practising:'practicing',programme:'program',programmes:'programs',sceptical:'skeptical',sceptic:'skeptic',scepticism:'skepticism',burnt:'burned',learnt:'learned',dreamt:'dreamed',spelt:'spelled',spoilt:'spoiled',leant:'leaned',leapt:'leaped',plough:'plow',ploughed:'plowed',ploughing:'plowing',mum:'mom',mums:'moms',judgement:'judgment',ageing:'aging',catalogue:'catalog',dialogue:'dialog',analyse:'analyze',analysed:'analyzed',analysing:'analyzing',fulfil:'fulfill',fulfils:'fulfills',enrol:'enroll',enrols:'enrolls',enrolment:'enrollment',instalment:'installment',instalments:'installments',skilful:'skillful',cosy:'cozy',kerb:'curb',jewellery:'jewelry',pyjamas:'pajamas',towards:'toward',whilst:'while',aeroplane:'airplane',draught:'draft'};
export const variant=s=>String(s).replace(/[a-z]+/g,w=>SP[w]||w.replace(/^((?:cancel|travel|label|model|signal|counsel|level|fuel|total))l(ed|ing|er|ers)$/,'$1$2').replace(/^([a-z]{3,})our(s|ed|ing|ite|ites|able|hood|hoods|ful|ly)?$/,'$1or$2').replace(/^([a-z]{4,})is(e|es|ed|ing|ation|ations)$/,'$1iz$2'));
export const sameV=(a,b)=>variant(expand(a))===variant(expand(b));
/* 自动提醒：只提示去看一眼，不算判分。原句和所有参考都有、你却没有，才提醒；参考自己也改掉的说法不提醒 */
const NW={two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,fifteen:15,twenty:20,thirty:30,forty:40,fifty:50,hundred:100};
const plainQ=s=>String(s||'').replace(/[’‘]/g,"'").replace(/\s+/g,' ');
const nums=(s,loose)=>{const t=plainQ(s).toLowerCase().replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/(\d+):00\b/g,'$1').replace(/\b12 (?:noon|midnight)\b/g,'12').replace(/\b(?:noon|midday|midnight)\b/g,' 12 ').replace(/\b[a-z]+\b/g,w=>NW[w]?' '+NW[w]+' ':loose&&w==='one'?' 1 ':w);return new Set(t.match(/\d+(?:[.:]\d+)*/g)||[])};
const digits=s=>new Set(plainQ(s).replace(/(\d),(?=\d{3}\b)/g,'$1').replace(/(\d+):00\b/g,'$1').match(/\d+(?:[.:]\d+)*/g)||[]);
const hasN=(set,x)=>set.has(x)||/^\d+$/.test(x)&&(+x>12&&+x<24&&set.has(String(+x-12))||+x<12&&set.has(String(+x+12))||x==='12'&&(set.has('0')||set.has('00')));
const NEGS=/\b(not|never|no|none|neither|nor|without|unable|cannot|nobody|nothing|nowhere|isnt)\b|n't\b|\bun(?:signed|paid|confirmed|verified|approved|resolved|finished|answered|clear|available|changed)\b/i;
const NEGI=/\b(unless|hardly|rarely|seldom|barely|scarcely|unlikely|impossible|fail(?:s|ed|ing)?|lack(?:s|ed|ing)?|miss(?:es|ed|ing)?|refus\w+|forg[eo]t\w*|declin\w+|reject\w+|avoid\w*|prevent\w*|stop(?:s|ped)?|instead of|rather than|yet to|have yet|pending|still waiting|waiting for|too \w+ to|far from|only|out of|closed|off|disagree\w*|doubt\w*|sorry|afraid|difficult|hard|against|keep \w+ from|wish)\b/i;
// 附加问句、固定说法里的否定不算意思上的否定
const calm=s=>plainQ(s).replace(/,\s*(?:\w+n't|can't|won't)\s+(?:i|you|he|she|it|we|they|there)\s*\?/gi,'?').replace(/,\s*(?:is|are|was|were|do|does|did|has|have|had|can|could|will|would|should) (?:i|you|he|she|it|we|they|there) not\s*\?/gi,'?').replace(/\bno later than\b/gi,'by').replace(/\bnot only\b/gi,'both').replace(/\b(?:don't|do not|not) forget\b/gi,'remember').replace(/\b(?:don't|do not) hesitate\b/gi,'feel free').replace(/\bcan't wait\b/gi,'look forward').replace(/\bno (?:problem|worries)\b/gi,'fine').replace(/\b(?:why don't|wouldn't it|couldn't you|can't you|won't you|don't you|didn't you|isn't it|aren't you)\b/gi,'why').replace(/\bif not\b/gi,'otherwise');
const HEDGE=/\b(may|might|could|probably|possibly|likely|unlikely|seems?|seemed|appears?|should|about|around|expect\w*|try\w*|hope\w*|hopefully|perhaps|maybe|potential\w*|approximately|roughly|nearly|almost|suggest\w*|indicat\w*|plan\w*|aim\w*|think|believe|estimate\w*|provisional\w*|tentative\w*|would|if|unless|chance|looks? like|sounds? like|can't (?:confirm|say|promise|guarantee)|not (?:sure|certain|confirmed)|or so|as far as|in theory|supposed|due to|some|tends?|usually|often|in principle|apparently|reportedly|let's|shall|recommend\w*|propose\w*|worth|better|ought|need\w*|must)\b/i;
const FIRM=/\b(definitely|certainly|guarantee\w*|promise\w*|for sure|surely|absolutely|100%|without (?:a )?doubt|undoubtedly)\b/i;
const firm=s=>FIRM.test(plainQ(s).replace(/(?:n't|\bnot|\bcannot|\bunable to|\bno) (?:\w+ )?(?:definitely|certainly|guarantee\w*|promise\w*|absolutely)/gi,' '));
const TIME='(?:\\d{1,2}(?:[:.]\\d\\d)?(?: ?[ap]\\.?m\\.?)?|noon|midnight|monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|tonight)';
const SWAP=[[/\bupdate\b/i,/\b(?:deliver\w*|finish\w*|complete\w*|be ready)\b/i,'原文说的是更新进度，你写成了交付或完成'],[/\bsent\b/i,/\breceived\b/i,'原文是「发出」，你写成了「收到」'],[/\breceived\b/i,/\bsent\b/i,'原文是「收到」，你写成了「发出」'],[/\b(?:pending|waiting for|under review|hasn't been approved|not (?:yet )?approved|not been approved)\b/i,/\b(?:rejected|declined|turned down|refused)\b/i,'原文是还在等，你写成了被拒绝'],[/\bnot (?:all|every\w*)\b/i,/\b(?:none|no one|nobody|nothing|no (?!problem|worries|doubt|longer|later)\w+s)\b/i,'原文是「不是全部」，你写成了「全都没有」']];
export function alerts(src,mine,refs=[]){const o=[];src=plainQ(src);mine=plainQ(mine);refs=[].concat(refs||[]).filter(r=>/[a-z]{3}/i.test(r)).map(plainQ);if(!src.trim()||!mine.trim())return o;const every=f=>refs.every(f);
 const a=[...nums(src)],b=nums(mine,1),rn=refs.map(r=>nums(r,1));const lost=a.filter(x=>!hasN(b,x)&&rn.every(r=>hasN(r,x)));if(lost.length)o.push('原文里的数字没有出现：'+lost.join('、'));
 const all=nums(src,1);const extra=[...digits(mine)].filter(x=>!hasN(all,x)&&!rn.some(r=>hasN(r,x)));if(extra.length&&refs.length)o.push('你的句子里有原文没有的数字：'+extra.join('、'));
 const neg=s=>NEGS.test(calm(s)),any=s=>neg(s)||NEGI.test(calm(s));if(neg(src)&&every(any)&&!any(mine))o.push('原文有否定，你的句子里没看到');if(!any(src)&&!refs.some(any)&&neg(mine))o.push('你的句子多了否定');
 const hd=s=>HEDGE.test(s);const strict=/\b(may|might|could|probably|possibly|likely|seems?|appears?|perhaps|maybe|about|around|hope|try|expect\w*)\b/i;if(strict.test(src)&&every(hd)&&!hd(mine))o.push('原文留了余地（可能／大概），你的句子听起来是确定的');
 if(!firm(src)&&!refs.some(firm)&&firm(mine))o.push('你的句子多了保证');
 const zero=/\b(?:midnight|12(?::00)? ?a\.?m)\b/i,twelve=/\b(?:noon|midday|12(?::00)? ?p\.?m)\b/i;if(zero.test(src)&&!zero.test(mine)&&twelve.test(mine)||twelve.test(src)&&!twelve.test(mine)&&zero.test(mine))o.push('正午和午夜弄反了：12 am 是午夜，12 pm 是正午');
 for(const [x,y,t] of SWAP)if(x.test(src)&&!x.test(mine)&&y.test(mine)&&!y.test(src)&&!refs.some(r=>y.test(r)))o.push(t);
 const by=src.match(new RegExp('\\bby ('+TIME+')','i'));if(by){const T=by[1].replace(/[.+*?]/g,'\\$&');const has=s=>new RegExp('\\b(?:by|before|no later than|until|deadline|due)\\b[^.]*'+T,'i').test(s);if(every(has)&&!has(mine)&&new RegExp('\\b(?:at|on|after)\\s+(?:\\w+\\s+)?'+T,'i').test(mine))o.push('原文是「在 '+by[1]+' 之前」，你写成了那个时间点')}
 return o}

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
