import {h,put,btn,toast} from '../lib/dom.js'
import {page,more} from '../ui.js'
import {Player,demo,stopAll,enVoices,accentName,info,sourceLabel} from '../audio.js'
import {recorder,recording} from '../rec.js'
import {grammar} from '../content.js'
const cards=[
 ['Mia · 工作消息','回复同事','听清 ready 和 sent 的区别。',[
 ['Is the file ready?','文件准备好了吗？','把 file 和 ready 读清楚，句尾自然上扬。'],
 ['The file is ready, but I haven’t sent it yet.','文件准备好了，但我还没发。','在 ready 后停一下，强调 haven’t 和 yet。'],
 ['Could you send me the link?','能把链接发给我吗？','先慢读 could you，再听这两个词连在一起的声音。'],
 ['I’ll give you an update by three, but I can’t promise it’ll be ready.','我会在三点前给你进度，但不能保证到时就做好。','注意 update 和 ready 表示两件事。']]],
 ['Modern Family · 摩登家庭','美式日常','找一段家人商量安排的对话，记下最初计划和最后决定。',[
 ['Are we still on for dinner tonight?','今晚还按原计划一起吃饭吗？','把 still on 当成一组，for 轻读。'],
 ['I thought you were picking me up.','我以为你会来接我。','注意 thought 后的 you，重音放在 picking 和 up。'],
 ['Let’s meet there instead.','那我们改成在那里见吧。','强调 there 和 instead，再换地点说一遍。']],'modern_family/s01','第 1 季 · 100%'],
 ['The Office (US) · 办公室','美式职场','找一段会议，分清谁在开玩笑，谁真的作了承诺。把一句调侃改成正式回复。',[
 ['Can we go over the numbers before the meeting?','开会前我们能核对一下数字吗？','把 go over 连起来，突出 numbers。'],
 ['Just to be clear, who’s sending the final version?','确认一下，最终版由谁发送？','clear 后短暂停顿，强调 who。'],
 ['I can review it today, but I’ll need until Friday to finish it.','我今天能审阅，但需要到周五才能完成。','强调 today 和 Friday，别漏听 until。']],'the_office/s02','第 2 季 · 100%'],
 ['Brooklyn Nine-Nine · 神烦警探','快速美式对话','选一段有插话的对话，先听是谁打断谁，再试着接回话题。',[
 ['Hang on, did you say fifteen or fifty?','等等，你说的是十五还是五十？','分别强调 fifTEEN 与 FIFty。'],
 ['Sorry, I didn’t catch the last part.','抱歉，最后那段我没听清。','听 didn’t 里的否定，再分组跟读。'],
 ['Okay, let me try that again.','好，让我再试一次。','听 let me 的弱读，先清楚后提速。']],'brooklyn_nine_nine/s01','第 1 季 · 90%'],
 ['Ted Lasso · 足球教练','英美口音对照','听教练和队员互动，选一句表达鼓励的话，比较不同人的节奏。',[
 ['We’ve got time to turn this around.','我们还有时间扭转局面。','突出 time 和 around，试着切换英美口音。'],
 ['What do you think we should try next?','你觉得我们接下来该试什么？','把 what do you 当成一个听觉单位。'],
 ['You handled that better than you think.','你处理得比自己想的好。','试着强调 better，体会鼓励的语气。']],'ted_lasso/s01','第 1 季 · 92%'],
 ['Fleabag · 伦敦生活','英式语气进阶','找一处话语和表情不一致的片段，解释为什么可能是反话。含成人话题。',[
 ['Well, that went exactly as planned.','嗯，完全按计划进行。','分别带着真心和反讽读两次，合成音未必能演出差异。'],
 ['I was hoping we could talk about it later.','我希望我们能晚些时候再谈。','注意 was hoping 怎样缓和语气。'],
 ['That’s a bit awkward, isn’t it?','这有点尴尬，对吧？','比较句尾上扬和下降。']],'fleabag/s01','第 1 季 · 100%']
]
const link=(to,t)=>h('a',{href:to},t)
export async function listen(root,[key]){
 let i=Number(key)||0,unit
 if(/^G\d+$/.test(key||'')){
 const d=await grammar(key)
 if(d)unit=[d.unit.titleZh,'语法例句','读完后，换一个主语再说一遍。',d.unit.examples.map(e=>[e.en,e.zh,'听清句子的主要动作和时间。'])]
 }
 if(!cards[i])i=0
 const a=unit||cards[i],back=unit?'#/lesson/'+key:'#/'
 const section=h('div',{class:'listenbox'})
 const label=h('p',{class:'dim small','aria-live':'polite'})
 const control=h('div')
 const deck=h('div',{class:'practice'})
 const feedback=h('span',{'aria-live':'polite',class:'small'})
 let idx=0,src='',r,tools
 // 内置美式示范排第一；后面只列设备上真有的口音。一个都没有就不出现播放键，只留文字和录音
 const file=n=>unit?'VO-'+key+'-ex'+n:'US-demo-'+i+'-'+n
 const lang=v=>v.lang.replace('_','-')
 function sources(){
 const o=[]
 if(info(file(idx)).kind==='file')o.push(['file','美式 · 内置示范'])
 const all=[...new Set(enVoices().map(lang))]
 for(const l of all.filter(l=>l!=='en-US'||!o.length).sort((x,y)=>(y==='en-US')-(x==='en-US')||(y==='en-GB')-(x==='en-GB')))o.push([l,accentName(l)+' · 设备朗读'])
 return o
 }
 const now=()=>{const o=sources();return o.find(x=>x[0]===src)||o[0]||null}
 const locOf=x=>x==='file'?'en-US':x
 function sync(){
 const o=sources(),cur=now()
 put(control,o.length>1?h('label',null,'示范口音　',h('select',{'aria-label':'选择口音',onchange:e=>{stopAll();src=e.target.value;put(feedback);sync()}},o.map(x=>h('option',{value:x[0],selected:x[0]===cur[0]},x[1])))):cur?h('p',null,'示范口音　',h('b',null,cur[1])):null,cur&&label)
 label.textContent=cur?sourceLabel(cur[0]==='file'?file(idx):null,locOf(cur[0])):''
 if(tools)tools.hidden=!cur
 }
 addEventListener('em-voices',sync)
 function play(rate){
 const cur=now()
 if(!cur)return
 if(recording())return toast('请先停止录音，再听示范。')
 section.querySelectorAll('audio').forEach(a=>a.pause())
 stopAll()
 const p=new Player([{id:'demo',en:a[3][idx][0],locale:locOf(cur[0]),audio:cur[0]==='file'?file(idx):null}])
 p.rate=rate
 p.on=(event,msg)=>{if(event==='error')put(feedback,msg||'这次没有放出来，可以再点一次，或先照着文字念。');if(event==='end')put(feedback,'轮到你了，按「开始录音」跟读。')}
 put(feedback,cur[1]+' · '+rate+'×')
 p.play(0)
 }
 function draw(){
 const [en,zh,tip]=a[3][idx],n=idx
 put(feedback)
 if(!r)r=[]
 if(!r[idx])r[idx]=recorder({id:'shadow-'+(unit?key:i)+'-'+idx,label:'跟读 · '+en,ref:en,max:60,can:()=>!!now(),demo:()=>{const c=now();return demo(en,locOf(c[0]),c[0]==='file'?file(n):null)}})
 tools=h('div',{class:'row wrap'},btn('▶ 正常听',()=>play(1),'primary'),btn('慢速 0.8×',()=>play(.8)),btn('停止朗读',()=>{stopAll();put(feedback)}))
 put(deck,h('small',null,'第 '+(idx+1)+' / '+a[3].length+' 句'),h('h2',{class:'en',lang:'en'},en),more('看中文',h('p',null,zh)),h('p',null,tip),tools,feedback,h('h3',null,'跟着念，再听自己的声音'),r[idx],h('div',{class:'row wrap'},btn('上一句',()=>go(-1),'ghost',{disabled:idx===0}),btn('下一句 →',()=>go(1),'ghost',{disabled:idx===a[3].length-1})))
 sync()
 }
 function go(n){if(recording())return toast('请先停止录音。');section.querySelectorAll('audio').forEach(x=>x.pause());stopAll();idx+=n;draw()}
 const nav=h('div',{class:'row wrap'},cards.map((c,n)=>h('a',{class:!unit&&i===n?'btn primary small':'btn small',href:'#/listen/'+n},c[0].split(' · ')[0])))
 put(section,nav,h('section',{class:'brief'},h('small',null,a[1]),h('h2',null,a[0]),h('p',null,a[2]),a[4]&&[h('a',{href:'https://www.rottentomatoes.com/tv/'+a[4],target:'_blank',rel:'noopener noreferrer'},'Rotten Tomatoes 影评人好评率 · '+a[5]+' ↗'),h('p',{class:'small dim'},'下方为原创同场景练习。看正片时请在自己的播放平台选一小段，先不看字幕，再用英文字幕核对。')],control,deck),h('div',{class:'row wrap'},link(back,unit?'回本课':'回首页'),link('#/speaking/S08','美式口音课'),link('#/speaking/S13','影子跟读'),link('#/drama','原创短剧'),link('#/recordings','我的录音')))
 page(root,'听音跟读','先听示范，再开麦跟读。录完按停止，用播放器回听，想留着对比再点「保留」。',section)
 draw()
 return ()=>{removeEventListener('em-voices',sync);r?.forEach(v=>v?.cleanup())}
}
