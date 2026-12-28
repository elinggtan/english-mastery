import {h,put,btn} from '../lib/dom.js'
import * as st from '../state.js'
import {speak} from '../ui.js'
import * as C from '../content.js'
const div=(c,...v)=>h('div',{class:c},v)

const palettes=['松林','海湾','拿铁']
export async function colors(){
 const current=(await st.kv('macaron'))||0
 document.documentElement.dataset.flavor=current
}
export function swatches(){
 const row=div('swatches'),word=h('span',{class:'flavor'})
 function update(){
 const n=Number(document.documentElement.dataset.flavor||0)
 word.textContent=palettes[n]
 put(row,word,palettes.map((t,i)=>h('button',{class:'tint c'+i,title:t,'aria-label':'换成'+t,'aria-pressed':i===n,onclick:()=>{document.documentElement.dataset.flavor=i;st.setKv('macaron',i);update();row.children[i+1].focus({preventScroll:true})}},i===n?'✓':'')))
 }
 update();return row
}
export function bear(){
 return h('span',{class:'bun','aria-hidden':'true'},h('i',{class:'ear'}),h('i',{class:'ear'}),h('b',{class:'bface'},h('i'),h('i'),h('span',null,'•')))
}
export function sparkle(el){
 if(!el||!el.isConnected||matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const r=el.getBoundingClientRect()
 for(let i=0;i<5;i++){
 const a=Math.PI*2*i/5,dist=45+38*Math.random()
 const d=div('bloom','✦')
 d.setAttribute('aria-hidden','true')
 Object.assign(d.style,{top:r.top+r.height*.49+'px',left:r.left+r.width*.5+'px',color:['#d8ad6e','#85b19b','#dfa34e','#7b96ac'][i%4]})
 document.body.append(d)
 d.animate([{transform:'scale(.3)'},{transform:'translate('+dist*Math.cos(a)+'px,'+(dist*Math.sin(a)-26)+'px) rotate(60deg)',opacity:0}],{duration:810,easing:'ease-out'}).finished.then(()=>d.remove())
 }
}
export function hero(){
 const photo=h('img',{src:'bear.jpg',alt:'穿着绿毛衣看书的小熊'})
 const pop=div('pop')
 pop.setAttribute('aria-live','polite')
 let n=0
 const touch=h('button',{class:'newscene','aria-label':'和小熊打个招呼',onclick:()=>{
 const line=['Hi, study buddy!','You’ve got this!','One step at a time.','Let’s try it together.'][n++%4]
 put(pop,line);sparkle(touch);clearTimeout(touch.wait);touch.wait=setTimeout(()=>put(pop),3500)
 }},photo,pop)
 return touch
}
const tips=['先看看对方想问什么，再选一个答案。','点开例句，听听这个结构怎么用。','读一遍整句，留意动词。','先找句子的开头，再把词块接起来。','原句也可能是对的哦。','改完以后，对照一下原来的意思。','先写你最有把握的一句。','换个情境，把刚学的用出来！']
export function buddy(step){
 const msg=h('span',{'aria-live':'polite'},tips[step])
 const pal=h('button',{class:'friend',type:'button','aria-label':'小熊的提示',onclick:()=>{sparkle(pal);msg.textContent=msg.textContent===tips[step]?'Take your time. 慢慢来，我等你。':tips[step]}},bear())
 const bar=div('buddy',pal,msg)
 bar.react=ok=>{bar.className='buddy '+(ok?'happy':'oops');msg.textContent=ok?['Nice work! 这句听起来很自然。','You’ve got it!','Good call! 选对啦。','Perfect! 句子拼好了。','Nice catch! 继续吧。','改好了，来写自己的版本。','再换个场景试试！','完成啦！看看下一段对话吧。'][step]:'Almost! 看看下面的提示，再试一次。';if(ok)sparkle(pal)}
 return bar
}
export function gift(index,example){
 const note=div('giftmsg')
 const b=btn('打开这张例句卡',()=>{put(note,div('stamp','Lesson '+(index+1)),h('strong',null,example.en),h('p',null,example.zh),speak(example.en));sparkle(note);b.remove()},'giftbtn')
 return div('gift',b,note)
}
export function album(ids,state){
 const completed=ids.filter(id=>state.book[id]?.hits.length===8),count=completed.length
 const details=h('details',{class:'album'},h('summary',null,'我的例句卡　'+count+' 张'))
 const tray=div('tray')
 const text=div('postcard')
 let seq=0
 for(const id of completed){
 const i=ids.indexOf(id)
 const b=h('button',{'aria-label':'打开第 '+(i+1)+' 课例句',onclick:async()=>{
 const n=++seq,e=(await C.grammar(id)).unit.examples[0]
 if(n!==seq)return
 put(text,h('small',null,'LESSON '+(i+1)),h('strong',null,e.en),speak(e.en),h('p',null,e.zh))
 sparkle(b)
 }},'Lesson ',h('small',null,i+1))
 tray.append(b)
 }
 details.append(count?text:h('p',null,'每学完一课，就会留下一张可以点开听的例句卡。'),tray)
 return details
}
