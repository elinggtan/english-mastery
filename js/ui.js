// 多个页面共用的部件
import {h,btn,iconBtn,icon,put,en,rich,toast} from './lib/dom.js';import * as audio from './audio.js';import * as st from './state.js';import {cancelRec} from './rec.js';
export const page=(root,title,sub,...kids)=>{document.title=title+' · English Mastery';put(root,h('header',{class:'ph'},h('h1',{tabindex:-1},title),sub&&h('p',{class:'sub'},sub)),...kids)};
export const crumb=(...a)=>h('nav',{class:'crumb','aria-label':'位置'},...a.flatMap(([t,href],i)=>[i?h('span',{class:'dim'},'/'):null,href?h('a',{href},t):h('span',null,t)]));
export const card=(href,title,sub,meta,cls='')=>h('a',{class:'card '+cls,href},h('b',null,title),sub&&h('span',{class:'dim'},sub),meta&&h('span',{class:'meta'},meta));
export const note=(t,cls='')=>h('p',{class:'note '+cls},t);
export const more=(label,body,open)=>h('details',{class:'more',open},h('summary',null,label),h('div',null,body));
// 小喇叭：播放一句，旁边不占地方；音源写在提示和全站页脚
export function speak(text,locale='en-US',id,who){const b=iconBtn('play','播放',()=>{audio.say(text,locale,id,who,(on,err)=>{b.replaceChildren(icon(on?'stop':'play'));b.classList.toggle('on',on);if(err)toast(err,6000)})},'say');const lab=()=>{const t='播放 · '+audio.sourceLabel(id,locale,who);b.title=t;b.setAttribute('aria-label',t)};lab();b.onmouseenter=b.onfocus=lab;return b}
// 音源说明：写在卡片里，不用悬停也看得到
export function srcNote(id,locale='en-US',who){const s=h('p',{class:'srcl small dim'});const f=()=>s.textContent='声音：'+audio.sourceLabel(id,locale,who);f();audio.ready().then(f);return s}
export const both=(text,id)=>h('span',{class:'nw'},speak(text,'en-GB',id),h('i',{class:'tag'},'英'),speak(text,'en-US',id),h('i',{class:'tag'},'美'));
export function exLine(enT,zh,{id,locale='en-US',ctx}={}){const z=h('span',{class:'zh',hidden:true},zh);return h('div',{class:'exl'},speak(enT,locale,id),h('button',{type:'button',class:'plain',onclick:()=>z.hidden=!z.hidden,title:'点一下看中文'},en(enT),ctx&&h('i',{class:'tag'},ctx),z))}
export function star(id,o){const b=iconBtn('mark','收藏到词库',async()=>{if(await st.bank.has(id)){await st.bank.del(id);paint(false);toast('已从词库移出')}else{await st.bank.add(id,o);paint(true);toast('已收藏，明天会请你回忆一次')}});const paint=v=>{b.classList.toggle('on',v);b.setAttribute('aria-pressed',v);b.replaceChildren(icon('mark',v))};st.bank.has(id).then(paint);return b}
/* 一步一屏。steps:[{t:标题,min?,f:()=>节点,hint?}]；onStep 记录位置 */
export function stepper(steps,{start=0,onStep,end}={}){const el=h('section',{class:'stepper'});let i=Math.min(start,steps.length-1);let cleanup=[];
 const go=n=>{cleanup.forEach(f=>f());cleanup=[];audio.stopAll();cancelRec();i=n;draw(true);onStep?.(i,steps[i])};
 function draw(focus){const s=steps[i];const body=s.f({next:()=>i<steps.length-1&&go(i+1),go,onClean:f=>cleanup.push(f)});
  put(el,h('div',{class:'st-top'},h('span',{class:'st-n'},`${i+1} / ${steps.length}`),h('h2',{tabindex:-1},s.t),h('select',{'aria-label':'跳到某一步',onchange:e=>go(+e.target.value)},steps.map((x,j)=>h('option',{value:j,selected:j===i},`${j+1}. ${x.t}`)))),
   h('div',{class:'bar'},h('i',{style:{width:(i+1)/steps.length*100+'%'}})),h('div',{class:'st-b'},body),
   h('div',{class:'st-nav'},btn([icon('left'),'上一步'],()=>go(i-1),'ghost',{disabled:!i}),i<steps.length-1?btn([s.nextLabel||'下一步',icon('right')],()=>go(i+1),'primary'):(end||h('span'))));if(focus){el.scrollIntoView({block:'start'});el.querySelector('h2').focus({preventScroll:true})}}
 draw();el.go=go;el.cleanup=()=>cleanup.forEach(f=>f());return el}
/* 对话播放器。sub: 0 无字幕 1 关键词 2 英文 3 英文+单句中文 */
const STOP=new Set('about after again also been before being could does doing done down from have here into just like more much only other over really should some than that thats their them then there these they this those very want well were what when where which will with would your youre dont didnt cant'.split(' '));
export const keywords=t=>t.replace(/\([^)]*\)/g,'').split(/(\s+)/).map(w=>/^\s+$/.test(w)?w:(/\d/.test(w)||(w.replace(/[^a-z]/gi,'').length>3&&!STOP.has(w.toLowerCase().replace(/[^a-z]/g,''))))?w:'·').join('');
export function dialogue(lines,{whole,sub=0,maxSub=3,onEnd,onMark,marks,names=true,roles,line0=0,href,saveAs,shadow,note:nt}={}){
 const p=new audio.Player(lines,whole);p.i=line0;let mode=sub;const m=marks||new Set();const src=h('span',{class:'src'});const pos=h('span',{class:'dim small'});const list=h('ol',{class:'dlg-lines'});const msg=h('p',{class:'warn-t','aria-live':'polite'});let zhOpen=new Set();
 const pb=h('button',{type:'button',class:'btn primary playb',onclick:()=>{msg.textContent='';p.playing?p.pause():p.play(p.i>=lines.length-1&&p.played?0:p.i)}});
 const seek=s=>()=>{if(!p.skip(s))toast(p.canSeek()?'先点播放，再用前后 3 秒':'设备朗读不能跳秒，请用上一句／下一句')};
 const rate=h('select',{'aria-label':'速度',onchange:e=>p.set('rate',+e.target.value)},[...new Set([.8,.9,1,1.1,p.rate])].sort().map(r=>h('option',{value:r,selected:r===p.rate},r+' 倍')));
 const ab=h('span',{class:'dim small'});const role=h('select',{'aria-label':'静音一个角色，轮到你说',onchange:e=>p.set('mute',e.target.value||null)},h('option',{value:''},'所有角色都播放'),[...new Set(lines.map(l=>l.speaker))].map(n=>h('option',{value:n},'我来说 '+n)));
 const subs=h('div',{class:'seg',role:'group','aria-label':'字幕'},['无字幕','关键词','英文','英文＋中文'].slice(0,maxSub+1).map((t,i)=>h('button',{type:'button','aria-pressed':i===mode,onclick:()=>{mode=i;zhOpen=new Set();paint()}},t)));
 const loopB=btn('循环这一句',()=>{const on=!(p.loop&&p.a==null);p.a=p.b=null;p.loop=on;paint();if(on)p.play(p.i,{only:true})},'small');
 const a1=btn('设起点 A',()=>{p.a=p.i;if(p.b!=null&&p.b<p.a)p.b=null;p.loop=p.b!=null;paint()},'small'),b1=btn('设终点 B',()=>{p.a??=0;p.b=Math.max(p.i,p.a);p.loop=true;paint();p.play(p.a)},'small'),c1=btn('取消循环',()=>{p.a=p.b=null;p.loop=false;paint()},'small ghost');
 function paint(){[...subs.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===mode));loopB.classList.toggle('on',p.loop&&p.a==null);ab.textContent=p.a!=null||p.b!=null?`循环：第 ${(p.a??0)+1} 句 → ${p.b==null?'？':'第 '+(p.b+1)+' 句'}`:p.loop?'正在循环一句':'';
  put(list,lines.map((l,i)=>{const show=mode===0?null:mode===1?en(keywords(l.en),'kw'):en(l.en);return h('li',{class:(i===p.i?'cur ':'')+(m.has(l.id)?'marked':''),'data-i':i},
   h('button',{type:'button',class:'ln','aria-label':`播放第 ${i+1} 句`,onclick:()=>{p.i=i;msg.textContent='';p.play(i)}},h('i',{class:'no'},i+1),names&&mode?h('b',null,l.label||l.speaker):null,show||h('span',{class:'dots','aria-hidden':'true'},'· · ·')),
   mode===3?h('button',{type:'button',class:'plain zhb',onclick:()=>{zhOpen.has(i)?zhOpen.delete(i):zhOpen.add(i);paint()}},zhOpen.has(i)?l.zh||'（这句没有中文）':'看中文'):null,
   h('span',{class:'lt'},onMark?iconBtn('mark',m.has(l.id)?'取消标记':'没听清，圈出来',()=>{m.has(l.id)?m.delete(l.id):m.add(l.id);onMark(m);paint()},m.has(l.id)?'on':''):null,mode>1&&saveAs?star(saveAs+'#'+l.id,{kind:'line',en:l.en,zh:l.zh,href:`${href}/${l.id}`,from:l.speaker,audio:l.audio,locale:l.locale}):null,mode>1&&shadow?btn('跟读',()=>shadow(l,i),'small'):null))}));state()}
 function state(){put(pb,icon(p.playing?'pause':'play'),p.playing?'暂停':'播放');src.textContent=p.label();pos.textContent=p.whole&&!audio.info(p.whole).cues?'整段播放（没有逐句时间）':`第 ${p.i+1} / ${lines.length} 句`}
 audio.ready().then(()=>{if(whole&&!p.whole&&audio.info(whole).kind==='file')p.whole=whole;state()});
 p.on=(e,x)=>{if(e==='line'||e==='yourturn'){list.querySelectorAll('.cur').forEach(n=>n.classList.remove('cur'));const li=list.children[p.i];li?.classList.add('cur');msg.textContent=e==='yourturn'?`轮到你说（${lines[p.i].speaker}）`:'';if(li&&p.playing){const r=li.getBoundingClientRect();if(r.top<120||r.bottom>innerHeight-90)li.scrollIntoView({block:'center',behavior:'smooth'})}}if(e==='error'&&x)msg.textContent=x;if(e==='end')onEnd?.(p);state()};
 paint();
 const el=h('div',{class:'player'},h('div',{class:'pl-top'},pb,iconBtn('left','上一句',()=>p.go(-1)),iconBtn('right','下一句',()=>p.go(1)),rate,pos),h('div',{class:'srcl'},src),msg,
  maxSub?subs:null,more('更多播放控制',[h('div',{class:'row wrap'},btn('后退 3 秒',seek(-3),'small'),btn('前进 3 秒',seek(3),'small'),loopB,a1,b1,c1,ab),h('div',{class:'row wrap'},role)]),nt&&note(nt),list);
 el.player=p;el.setSub=n=>{mode=n;paint()};return el}
export function lineShadow(l,i,host,mk){put(host,h('div',{class:'panel'},h('h3',null,`跟读第 ${i+1} 句`),h('p',{class:'big'},en(l.en)),h('div',{class:'row'},speak(l.en,l.locale,l.audio,l.speaker),h('span',{class:'dim small'},'先听 2 遍，再录。然后把两段连着听。')),mk));host.scrollIntoView({block:'nearest'})}
export const VERDICT={ok:['合适','ok'],weak:['还不够','weak'],shift:['意思变了','no']};
export const table=(head,rows,cls='')=>h('div',{class:'tw'},h('table',{class:cls},head&&h('thead',null,h('tr',null,head.map(c=>h('th',{scope:'col'},c)))),h('tbody',null,rows.map(r=>h('tr',null,r.map(c=>h('td',null,c)))))));
export const copy=async t=>{try{await navigator.clipboard.writeText(t);toast('已复制')}catch{const a=h('textarea',{value:t});document.body.append(a);a.select();document.execCommand('copy');a.remove();toast('已复制')}};
