import {bear,hero,swatches,buddy,gift,album} from './mochi.js'
import {h,put,btn,rich} from '../lib/dom.js'
import * as st from '../state.js'
import * as C from '../content.js'
import {question} from '../quiz.js'
import {exLine,more,speak} from '../ui.js'

const chapters=[
 ['先把一句话说完整','看清谁做什么，再补好句子里的动词。',[9,28,10,26,25,11,12,13,41]],
 ['把时间说清楚','从约见面到汇报进度，分清已发生和即将发生。',[14,15,18,27,29,38,37,30,39]],
 ['讲清事情的先后','听懂故事里的时间变化，再练习转述。',[31,32,33,34,35,36,40,42,43]],
 ['让细节更准确','数量、位置、频率和比较，让描述更具体。',[16,17,19,20,21,57,58,59,78]],
 ['把两句话接起来','解释原因，提问，礼貌地提出请求。',[23,24,22,48,49,55,56,60,54]],
 ['动词后面接什么','从日常习惯到提建议，搭配会改变原意。',[44,45,46,47,68,80,86,70,79]],
 ['如果当时……','讨论选择、条件和没发生的事。',[50,51,52,61,62,63,64,65,67]],
 ['拆开复杂长句','找出重点，分清修饰的是谁。',[53,71,72,73,74,75,76,77,82]],
 ['把握语气和分寸','在跨国团队中表达推测、请求和立场。',[66,69,81,83,84,85,94,95,100]],
 ['突出你要说的重点','通过强调、省略和重组让表达更灵活。',[87,88,89,90,91,92,93,96,97]],
 ['从清楚到精练','编辑一封邮件，读懂台词里的暗示。',[98,99,101,102,103,104,105,106,107]],
 ['说出自己的观点','切换语域，完整地表达复杂想法。',[108,109,110,111,112,113,114,115,116]]
]
const ids=chapters.flatMap(c=>c[2]).map(n=>'G'+String(n).padStart(2,'0'))
const no=n=>String(n).padStart(2,'0')
const get=i=>C.C.cat.grammar.find(x=>x.id===ids[i])
const link=(href,t,cls='')=>h('a',{href,class:cls},t)
const key='free-map-v2'
async function load(){
 const saved=await st.kv(key)
 if(saved?.book)return saved
 const old=await st.kv('guided-v1')
 const book={}
 if(old){
 ids.slice(0,old.index).forEach(id=>book[id]={step:0,hits:[0,1,2,3,4,5,6,7]})
 if(ids[old.index]&&old.step)book[ids[old.index]]={step:Math.min(7,old.step),hits:Array.from({length:Math.min(8,old.step)},(_,n)=>n)}
 }
 return {book,last:old?.index<108?old.index:null}
}
const url=i=>'#/lesson/'+ids[i]
const vo=(id,n)=>`VO-${id}-ex${n}`
const box=(cls,...kids)=>h('div',{class:cls},kids)
const label=t=>box('eyebrow',t)
const names=['看懂一句话','找出规律','选一句','拼出句子','帮同事校对','试着改写','自己表达','换个场景']
const titles={G09:'这条消息，少了什么？',G28:'到底用 has 还是 have？',G10:'聊聊你平时怎么工作',G26:'说了 did，还要用过去式吗？',G25:'怎么问才自然？',G11:'我正在处理，怎么说？',G12:'昨天发生了什么？',G13:'来电时，我正在开会',G41:'read 到底怎么读？'}
const name=i=>titles[ids[i]]||get(i).zh

const done=(s,i)=>s.book[ids[i]]?.hits.length===8
const count=(s,c)=>ids.slice(c*9,c*9+9).filter(id=>s.book[id]?.hits.length===8).length
const total=s=>ids.filter((id,i)=>done(s,i)).length
// 「继续」只看真正作答过的课：只翻看过、只读过第 2 步讲解的都不算。没有就按地图找第一节没完成的
const real=(s,i)=>!!s.book[ids[i]]?.hits.some(n=>n!==1)
const recommend=s=>{const w=s.work??s.last;return w!=null&&real(s,w)&&!done(s,w)?w:Math.max(0,ids.findIndex((_,i)=>!done(s,i)))}
function garden(s,c){
 const start=9*c
 return box('mapbox',
 box('triphead chapter',box('ctitle',label('CHAPTER '+no(c+1)),h('h2',null,chapters[c][0])),box('arrows',c>0&&link('#/path/'+c,'‹'),h('span',null,count(s,c)+' / 9 课'),c<11&&link('#/path/'+(c+2),'›'))),
 h('p',{class:'guide'},chapters[c][1]+'　每一课都可以直接点开。'),
 box('trail',ids.slice(start,start+9).map((id,j)=>{
 const i=start+j,l=s.book[id]?.hits.length?s.book[id]:null,ok=done(s,i),next=i===recommend(s)&&!ok
 return h('a',{href:url(i),class:'stop '+(ok?'learned':next?'now':l?'part':'')},
 box('island',h('span',null,ok?'✓':no(j+1))),
 h('strong',null,name(i)),h('small',null,ok?'已完成 · 重温':l?'已学 '+l.hits.length+'/8 步':next?'建议从这里开始':'去看看'))
 })),
 box('triphead',link('#/path','全部 12 章  ↗'),link('#/story/'+c,'章末对话  →')))
}
export async function story(root,[c]){
 c=Number(c)||0
 if(!chapters[c])return
 root.classList.add('trip')
 const foot=box('tripactions')
 put(root,link('#/path/'+(c+1),'← 回到地图'),h('h1',null,chapters[c][0]),scene(c,()=>put(foot,link(c<11?'#/path/'+(c+2):'#/path','继续探索  →','fly'))),foot)
}
export async function home(root){
 const s=await load(),i=recommend(s),c=Math.floor(i/9),end=total(s)===108
 const g=get(i),l=real(s,i)?s.book[ids[i]]:null,seen=s.seen
 document.title='我的课程 · English Mastery'
 root.classList.add('trip','orchard')
 put(root,box('triphead welcome',box('hello',h('b',null,st.S.profile.name==='我的学习档案'?'English Studio':'Hello, '+st.S.profile.name)),swatches()),
 box('boarding',hero(),box('headline',
 box('tagline',end?'全程完成':(l?'上次学到':'按地图继续')+'　·　第 '+(c+1)+' 章 第 '+(i%9+1)+' 课'),
 h('h1',null,end?'给未来的自己写封信':name(i)),h('p',null,end?'试试用英文讲一讲，你现在能做什么。':i===0?'Mia 问文件准备好了没。选一个词，把你的回复补完整。':g.outcome),
 end?link('#/writing','去写一段  →','fly'):link(url(i),l?'继续第 '+(l.step+1)+' 步  →':i===0?'开始第一课  →':'开始这一课  →','fly'))),
 seen!=null&&seen!==i&&box('triphead lastseen',link(url(seen),'最近看过：'+name(seen)+'　→')),box('triphead soundlinks',link('#/listen','▶　美式听音跟读'),link('#/listen/1','高分剧练听力　→')),box('triphead section',h('h2',null,'我的学习地图'),link('#/path','已完成 '+total(s)+' / 108 课　查看全图 ↗')),
 garden(s,c),album(ids,s),
 box('triphead',link('#/quick','需要马上回消息？'),link('#/warmup','附加情境练习')))
}
export async function path(root,[n]){
 const s=await load(),c=Number(n)-1
 root.classList.add('trip')
 document.title='学习地图 · English Mastery'
 if(chapters[c]){put(root,link('#/path','← 全部章节'),garden(s,c));return}
 put(root,label('MY JOURNEY   /   '+total(s)+' OF 108'),h('h1',null,'我的学习地图'),h('p',{class:'dim'},'顺着走，或任选一章。圆点代表每课的进度，琥珀色表示学过一部分，绿色表示完成。'),
 box('world',chapters.map(([title,tip],j)=>link('#/path/'+(j+1),[box('triphead',label('CHAPTER '+no(j+1)),h('span',null,count(s,j)+' / 9')),h('h2',null,title),h('p',null,tip),box('beads',ids.slice(9*j,9*j+9).map(id=>h('i',{class:s.book[id]?.hits.length===8?'full':s.book[id]?.hits.length?'partial':''})))],'country'))),album(ids,s))
}
const chats={
 G28:['Mia  ·  How many people are coming?','人数变了。空格里应该用哪个词？','The number of guests ___ changed.','has','have','主语的中心词是单数 number。','guests 虽然离空格近，但 of guests 只是说明谁的数量。'],
 G10:['Kit  ·  Does Jo usually work from home?','Jo 每周五在家办公。','She ___ from home on Fridays.','works','work','规律性的习惯用一般现在时，she 后面用 works。','主语换成 they 才用 work。这里是一位同事。'],
 G26:['Mia  ·  I can’t find the link.','问她有没有查过收件箱。','Did you ___ your inbox?','check','checked','Did 已经表示过去，后面的动词保留原形。','I checked 是陈述句。问句开头已经有 Did 了。'],
 G25:['Sam  ·  Are we all set for tonight?','你想说餐厅还没确认预订。','The restaurant ___ confirmed our booking yet.','hasn’t','doesn’t','hasn’t 后接过去分词 confirmed，表示到现在还没确认。','doesn’t 后要接原形，不能接 confirmed。'],
 G11:['Jo  ·  Can you look at the draft now?','你手上就在修改这份草稿。','I ___ it right now.','am editing','edit','正在进行的动作可以用 am + editing。','I edit 更适合讲日常工作。这里强调正在做。'],
 G12:['Kit  ·  When did you get back?','你昨晚回来了。','I ___ back last night.','came','have come','last night 指已经结束的过去时间，用 came。','有明确结束的时间 last night，试试一般过去时。'],
 G13:['Sam  ·  Why didn’t you pick up?','来电时你正在主持会议。','I ___ a meeting when you called.','was leading','am leading','电话打来是过去的一个时点，当时正在做的事用 was leading。','am leading 说的是现在，看看 called 指的时间。'],
 G41:['Mia  ·  Did you read the email?','选择 read 在这句问话里的读音。','Did you read the email?','/riːd/','/red/','Did 后用原形 /riːd/。回答 I read it yesterday 时才读 /red/。','别只看过去时间。Did 后面的 read 是原形。']
}
function message(text){
 const [who,body]=text.split(/\s*·\s*/)
 if(!body)return box('incoming',who)
 return box('mailrow',box('initial',who[0]),box('sender',h('small',null,who),box('incoming',body)))
}
function chat(u,enable){
 const [who,task,template,right,wrong,good,bad]=chats[u.id]
 const note=box('reply'),line=box('bubble',template),opts=box('crumbs')
 note.setAttribute('role','status')
 for(const word of Math.random()<.5?[right,wrong]:[wrong,right])opts.append(btn(word,()=>{
 const ok=word===right
 line.textContent=template.replace('___',word)
 put(note,ok?good:bad)
 if(ok){note.classList.add('right');opts.querySelectorAll('button').forEach(b=>b.disabled=true);if(u.id!=='G41')line.append(speak(line.textContent));enable()}
 },'pick'))
 return [h('p',null,task),message(who),line,opts,note]
}

function opener(u,enable){
 if(chats[u.id])return chat(u,enable)
 const first=u.id==='G09'
 const e=u.examples[0]
 const line=box('bubble',first?'The file ___ ready.':e.en)
 const reply=box('reply')
 reply.setAttribute('role','status')
 const opts=box('crumbs')
 if(first){
 for(const w of ['has','is','does'])opts.append(btn(w,()=>{
 line.textContent='The file '+w+' ready.'
 const good=w==='is'
 put(reply,good?'对！ready 说的是文件的状态。用 is 把文件和状态连起来。':w==='has'?'has 可以表示「有」，但 ready 不是文件拥有的东西。试试把它说成「文件是准备好的」。':'does 后可以接动作原形。ready 在这里是形容词，换一个连接状态的词。')
 reply.classList.toggle('right',good)
 if(good){opts.querySelectorAll('button').forEach(b=>b.disabled=true);line.append(speak('The file is ready.'));line.after(message('Mia · Thanks! Could you send me the link?'));enable()}
 },'pick'))
 }else{
 line.append(speak(e.en,'en-US',vo(u.id,0)))
 const choices=u.examples.slice(0,2)
 if(Math.random()<.5)choices.reverse()
 for(const a of choices)opts.append(btn(a.zh,()=>{
 const ok=a.zh===e.zh
 put(reply,ok?'对，这就是这句话的意思。':'你选的意思对应这句：'+a.en+' 再听听原句。')
 if(ok){reply.classList.add('right');enable();opts.querySelectorAll('button').forEach(b=>b.disabled=true)}
 },'pick'))
 }
 return [h('p',null,first?'同事问你文件准备好了吗。点一个词，把回复补完整。':'先听或读这句话。它最接近哪个意思？'),first&&message('Mia · Is the file ready?'),line,opts,reply]
}
function rule(u){
 const first=u.id==='G09',show=k=>u.steps.find(x=>x.key===k)?.text
 const list=k=>[].concat(show(k)||[]).map(t=>h('p',null,rich(t)))
 const tip=box('reply','点一块，看它在句子里做什么。')
 return [first&&box('crumbs',[['The file','主语 · 我们说的是文件。'],['is','系动词 · 把主语和状态连起来。'],['ready.','补语 · 告诉对方文件处于什么状态。']].map(([t,v])=>btn(t,()=>put(tip,v),'pick'))),first&&tip,
 h('p',{class:'lead'},rich(show('intuition'))),box('formula',list('form')),more('在什么情况下用？',list('use')),
 more('再听几个例子',u.examples.map((e,n)=>exLine(e.en,e.zh,{id:vo(u.id,n)}))),u.contrasts.length>0&&more('比较两种说法',u.contrasts.map(a=>h('p',null,a.a,h('br'),a.b,h('br'),a.difference))),more('听的时候留意',list('listen'))]
}
export async function lesson(root,[id]){
 const pid=st.S.pid,state=await load(),i=ids.indexOf(id)
 if(i<0)return put(root,link('#/path','回到学习地图'))
 const {unit:u,exercises,extra}=await C.grammar(id)
 const entry=state.book[id]??={step:0,hits:[]}
 let step=entry.step,version=0
 document.title=u.titleZh+' · English Mastery'
 root.classList.add('trip')
 function save(){
 if(pid!==st.S.pid)return
 state.seen=i;entry.step=step
 return st.setKv(key,state)
 }
 function covered(){if(!entry.hits.includes(step))entry.hits.push(step);if(step!==1)state.work=i}
 function jump(to){
 if(pid!==st.S.pid)return
 version++
 step=to;save();draw();scrollTo(0,0)
 }
 function draw(){
 const pass=++version
 const coach=buddy(step),controls=box('tripactions'),content=box('paper')
 const meter=box('meter')
 function paint(){put(meter,names.map((t,n)=>h('button',{type:'button',title:t,class:(n===step?'selected ':'')+(entry.hits.includes(n)?'covered':''),'aria-label':'第 '+(n+1)+' 步 '+t,'aria-current':n===step?'step':null,onclick:()=>jump(n)},entry.hits.includes(n)?'✓':n+1)))}
 paint()
 function advance(skip=false){
 if(pass!==version||st.S.pid!==pid)return
 if(!skip)covered()
 if(step<7){jump(step+1);return}
 version++
 const missed=names.findIndex((_,j)=>!entry.hits.includes(j))
 const complete=missed<0
 step=complete?0:missed
 save()
 put(root,box('paper arrived',bear(),label('LESSON '+no(i+1)+'   /   '+entry.hits.length+' OF 8'),
 h('h1',null,complete?(i===0?'这条消息写好了':'本课例句已收藏'):'这课先学到这里'),
 complete?[box('bubble',i===0?'The file is ready.':u.examples[0].en),h('p',null,i===0?'Mia  ·  Great, thanks! I’ll take a look now.':u.examples[0].zh),gift(i,u.examples[0])]:[h('p',null,'跳过的步骤都留着。可以以后再回来。'),btn('补第 '+(missed+1)+' 步 · '+names[missed],()=>jump(missed),'ghost'),h('br')],
 i<107?link(url(i+1),'下一课 · '+name(i+1)+' →','fly'):link('#/path','继续探索','fly'),
 h('p',null,link('#/story/'+Math.floor(i/9),'选练 · 章末对话')),link('#/path/'+(Math.floor(i/9)+1),'回到本章地图')))
 scrollTo(0,0)
 }
 const skip=()=>btn(step===7?'先学到这里':'跳过这一步 →',()=>advance(true),'ghost')
 const enable=()=>{if(pass!==version)return
 if(step!==1){coach.react(true);covered();paint();save()}
 put(controls,btn(step===7?'看看本课进度  →':'下一步  →',()=>advance(),'fly'))}
 const back=btn('← 上一步',()=>jump(step-1),'ghost',{disabled:!step})
 put(controls,skip())
 put(root,box('triphead',link('#/path/'+(Math.floor(i/9)+1),'← 本章地图'),link('#/path','全部章节 ↗')),
 meter,box('stepinfo','第 '+(step+1)+' / 8 步　·　'+u.titleZh+'　·　点上方数字可跳步'),h('h1',null,names[step]),coach,link('#/listen/'+id,'▶ 听本课例句 · 开麦跟读'),content,box('triphead foot',back,controls),
 more('需要提示？查看本课笔记',[h('p',null,u.outcome),u.errors.map(a=>h('p',null,a.right,'　',a.why)),link('#/grammar/'+id,'打开完整语法讲义 ↗')]),
 box('triphead',link('#/','回首页'),i<107&&link(url(i+1),'直接去下一课 →')))
 if(step===0){put(content,opener(u,enable));content.addEventListener('click',e=>{if(e.target.closest('.pick')&&!controls.querySelector('.fly'))coach.react(false)})}
 else if(step===1){put(content,rule(u));enable()}
 else{
 const q=exercises[[0,2,1,3,4,5][step-2]]
 const help=box('tryagain')
 put(content,step===3&&i===0&&h('p',null,'Mia 需要新的链接。试着用「动作 + 给谁 + 给什么」提问。'),
 extra&&(q.material||/补充材料/.test(q.prompt||''))&&link('#/grammar/'+id+'/extra','打开配套材料 ↗'),
 question(q,{lesson:id,href:'#/grammar/'+id+'/practice/'+q.id,onDone:r=>{
 if(pass!==version)return
 if(st.isOk(r.result)){put(help);enable()}
 else coach.react(false),put(controls,btn('再试一次',()=>jump(step),'primary'),skip()),
 put(help,h('p',null,'回头看一个例子，再试一次。'),exLine(u.examples[0].en,u.examples[0].zh,{id:vo(id,0)}),more('展开这条规律',rule(u)))
 }}),help)
 }
 }
 save();draw()
}

const scenes=[
 ['Mia','Is the draft ready?','文件已准备好，但还没发。','It’s ready. I haven’t sent it yet.','I sent it just now.','ready 描述状态，sent 表示发出。','Great, I’ll wait for your email.'],
 ['Jo','Did they approve it?','只知道昨天提交了，审批还没下来。','I submitted it yesterday. It hasn’t been approved yet.','They didn’t approve it yesterday, so I gave up.','昨天是提交时间，至今未批不等于被拒。','Got it. Let me know when you hear back.'],
 ['Sam','Did you see Kim at the party?','你到达之前她已经离开。','She’d already left when I arrived.','She left after I arrived.','较早的离开用 had left，after 会改变顺序。','Ah, you just missed her!'],
 ['Nina','How was the workshop?','你收到了几条有用的反馈。','I got some useful feedback.','I got a few useful feedbacks.','feedback 指这类反馈时通常不可数。','Anything we can use for next time?'],
 ['Ari','I’ll find out when it starts.','礼貌请对方查到后告诉你。','Could you let me know when it starts?','Could you let me know when does it start?','嵌入的疑问句使用陈述语序。','Of course. I’ll text you.'],
 ['Jo','Should we call the hotel?','你记得自己已经打过了。','I remember calling them.','I must remember to call them.','remember doing 是记得做过，remember to do 是记得要做。','Right, let’s wait for their reply.'],
 ['Max','Why didn’t you come?','你当时不知道聚会的事。','If I’d known, I would have come.','If I knew, I’d come tomorrow.','过去没有实现的假设用 had known 和 would have come。','Sorry, I thought you knew!'],
 ['Mia','Which files should I send?','只发昨天更新的那些。','Send the files that were updated yesterday.','Send all the files, including yesterday’s updates.','that 引出的部分限定了文件范围。','Okay, just those three.'],
 ['Nell','So it’s definitely fixed?','目前只是推测。','It seems to be working now.','It’s definitely fixed.','seems 保留不确定性，definitely 是很强的肯定。','Let’s run one more test.'],
 ['Kim','Do we need more staff?','强调缺的是时间。','What we need is more time.','We need more time and more people.','把要强调的内容放在 is 后，别增加新要求。','I’ll see if we can move the deadline.'],
 ['Kit','Perfect. Another delay.','对方刚错过末班车。选一句贴合语境的回应。','That’s frustrating. Want a lift?','Glad you’re enjoying the wait!','结合错过末班车的背景，Perfect 很可能是反话。','That would be lovely, thanks.'],
 ['Jo','Should we roll this out everywhere?','只测了一支团队。给出有依据的建议。','It worked for one team. Let’s try a second before we decide.','It worked once, so it’ll work for everyone.','别把有限证据扩大成普遍结论。','Great. Let’s pick another team.']
]
function scene(n,done){
 const [who,line,task,yes,no,why,reply]=scenes[n]
 const out=box('reply'),opts=box('crumbs')
 out.setAttribute('aria-live','polite')
 for(const v of n%2?[yes,no]:[no,yes])opts.append(btn(v,()=>{
 if(v===yes){put(out,why,box('incoming',who+'  ·  '+reply,speak(reply)));opts.querySelectorAll('button').forEach(b=>b.disabled=true);done()}
 else put(out,why+' 再选一次。')
 },'pick'))
 return box('paper',label('CHAPTER FINALE   /   轮到你回消息'),box('incoming',who+'  ·  '+line,speak(line)),h('p',null,task),opts,out)
}
