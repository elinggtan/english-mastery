// 声音：导入的录音 > 网站自带录音 > 浏览器合成音。永远告诉学习者听到的是哪一种。
import * as db from './lib/db.js';import {speakable} from './lib/text.js';import {S,emit} from './state.js';
let index={files:{}};const urls=new Map();let imported=new Map();
let r2=null,r2p=null;const V={US:'en-US',GB:'en-GB'};
// Kokoro 录音索引（约 140 KB）。只读索引，录音本身点了才下载
export const ready=()=>r2p??=fetch(new URL('../audio/r2/index.json',import.meta.url),{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(x=>{r2=x;tried=true;emit('voices')}).catch(()=>{tried=true;emit('voices');setTimeout(()=>r2p=null,3000)});let tried=false;export const settled=()=>tried;
export const scriptOnly=id=>r2?.script?.[id]||null;export const r2Index=()=>r2;
const VB=['base','3sg','past','pp','ing'];
function r2of(id){if(!r2||!id)return null;let m;const mk=(dir,file,st,loc,o={})=>+st?{kind:'file',from:'r2',type:'tts',reviewed:false,src:`r2/${dir}/${file}.mp3?v=${r2.v}`,status:+st,loc:V[loc],...o}:null;
 const [b,key]=id.split('#'),g=r2.reg[b];if(g){const c=Array.isArray(g[2])?g[2]:null;if(key){const q=c?.find(x=>x[0]===key);return q?mk('register',b,g[0],q[3],{seg:[q[1],q[2]]}):null}return mk('register',b,g[0],g[1],{near:g[2]===1,cues:c?.map(x=>({id:x[0],start:x[1],end:x[2],loc:V[x[3]]}))})}
 if(m=id.match(/^VO-(V\d\d-\d+|R2-V-\d+)-(us|w|l)$/)){const o=r2.vocab[m[1]];if(!o)return null;const a=o[6]||m[1],file='AU-'+(a.startsWith('R2-')?a:'R2-'+a);const seg=m[2]==='us'?o[2]&&[o[1],o[2]]:o[4]&&o[5]===m[2]&&[o[3],o[4]];return seg?mk('vocab',file,o[0],'US',{seg}):null}
 if(m=id.match(/^VO-VD-read-(\d+)$/))return mk('verbs',`AU-R2-VD-read-${m[1].padStart(2,'0')}`,r2.drill[m[1]-1],'US');
 if(m=id.match(/^VO-(VB-[a-z]+(?:-\d)?)(?:-(us|ex|(?:base|3sg|past|pp|ing)-(?:GB|US)))?$/)){const s=r2.verbs[m[1]];if(!s)return null;if(m[2]==='ex')return mk('verbs',`AU-R2-${m[1]}-ex`,s[10],'US');const [k,L]=!m[2]?['base','GB']:m[2]==='us'?['base','US']:m[2].split('-');return mk('verbs',`AU-R2-${m[1]}-${k}-${L}`,s[VB.indexOf(k)*2+(L==='US')],L)}return null}
export async function initAudio(){try{index=await(await fetch(new URL('../audio/index.json',import.meta.url),{cache:'no-cache'})).json()}catch{}index.files??={};await refreshImported();emit('voices');const v=()=>{voices=speechSynthesis.getVoices();emit('voices')};if('speechSynthesis'in self){v();speechSynthesis.addEventListener?.('voiceschanged',v)}}
let voices=[];
export async function refreshImported(){imported=new Map((await db.all('audio')).map(a=>[a.id,{...a,blob:undefined}]));for(const u of urls.values())URL.revokeObjectURL(u);urls.clear()}
export const importedList=()=>[...imported.values()];
export const siteFiles=()=>index.files;
const SRC={human:'真人录音',tts:'合成示范',flite:'合成示范 · CMU Flite',sample:'试听样本'};
const GRAM={heart:'合成示范 · Kokoro 美式 · 未听审',mix:'合成示范 · Kokoro 英式与美式对照 · 未听审'};
const r2Label=i=>`合成示范 · Kokoro ${accentName(i.loc)} · ${i.status===2?'待复听':'未听审'}`+(i.near?'（没有做出地区口音）':'');
export function info(id){const i=id&&imported.get(id);if(i)return{kind:'file',from:'import',label:(SRC[i.type]||'导入录音')+(i.reviewed?'':' · 未听审'),cues:i.cues,type:i.type,reviewed:i.reviewed};const f=id&&index.files[id];if(f?.src&&f.type==='gram')return{kind:'file',from:'site',type:'tts',reviewed:false,src:f.src,loc:'en-US',label:GRAM[f.voice]};if(f?.src&&f.seg){const k={kind:'file',from:'r2',type:'tts',reviewed:false,src:f.src,seg:f.seg,loc:'en-US',status:1};k.label=r2Label(k);return k}if(f?.src)return{kind:'file',from:'site',label:(SRC[f.type]||'录音')+(f.reviewed?'':' · 未听审'),cues:f.cues,type:f.type,reviewed:f.reviewed,src:f.src};const k=r2of(id);if(k){k.label=r2Label(k);return k}return{kind:'tts'}}
async function urlOf(id){const i=info(id);if(i.from==='import'){if(!urls.has(id)){const r=await db.get('audio',id);if(!r?.blob)return null;urls.set(id,URL.createObjectURL(r.blob))}return urls.get(id)}return i.src?new URL('../audio/'+i.src,import.meta.url).href:null}
// 这段是不是经过听审的真人录音（只有它才计入首听正确率）
export const scored=ids=>[].concat(ids).every(id=>{const i=info(id);return i.kind==='file'&&i.type==='human'&&i.reviewed});
const NAME={'en-US':'美式','en-GB':'英式','en-AU':'澳洲','en-IN':'印度','en-IE':'爱尔兰','en-CA':'加拿大','en-NZ':'新西兰','en-ZA':'南非','en-SG':'新加坡','en-MY':'马来西亚','en-ES':'西班牙','de-DE':'德国','fr-FR':'法国','ja-JP':'日本','es-ES':'西班牙'};export const accentName=l=>NAME[l]||l;
const lang=v=>v.lang.replace('_','-');
export const enVoices=()=>voices.filter(v=>/^en/i.test(v.lang)).sort((a,b)=>lang(a).localeCompare(lang(b)));
export function voiceFor(locale='en-US',who=''){const all=enVoices();if(!all.length)return null;const chosen=S.set.voices?.[locale];if(chosen){const v=all.find(v=>v.voiceURI===chosen&&lang(v)===locale);if(v&&!who)return v}
 // 只用口音相符的语音，绝不拿别的口音代替
 const l0=all.filter(v=>lang(v)===locale);if(!l0.length)return null;let l=l0;
 const good=l.filter(v=>/natural|online|neural|google|siri|enhanced|premium/i.test(v.name));if(good.length)l=good;if(chosen&&l.some(v=>v.voiceURI===chosen)&&!who)return l.find(v=>v.voiceURI===chosen);let n=0;for(const c of who)n=(n*31+c.charCodeAt(0))>>>0;return l[n%l.length]}
export function ttsLabel(locale,who){if(!('speechSynthesis'in self))return'这个浏览器不支持朗读';const v=voiceFor(locale,who);if(!v)return'这句没有示范，只看文字';const real=lang(v);return'设备朗读 · 非真人 · '+v.name.replace(/Microsoft |Google |Online \(Natural\) ?-? ?/g,'').split(' - ')[0]+'（'+accentName(real)+'）'}
export const sourceLabel=(id,locale,who)=>{const i=info(id);return i.kind==='file'?i.label+(i.loc&&locale&&i.loc!==locale?`（场景设定是${accentName(locale)}口音，这条不是）`:''):(r2?.bad.includes(id)||r2?.bad.includes(String(id).replace(/^VO-(R2-)?/,'AU-R2-').replace(/-(us|w|l)$/,''))?'原示范没通过检查，已停用 · ':'')+ttsLabel(locale,who)};
export const canPlay=(id,locale='en-US',who='')=>info(id).kind==='file'||'speechSynthesis'in self&&!!voiceFor(locale,who);
/* ---------- 播放器 ---------- */
let current=null;export const stopAll=()=>{current?.stop();current=null;if('speechSynthesis'in self)speechSynthesis.cancel()};
export const active=()=>!!current?.playing;
const split=t=>{const o=[];for(const s of t.match(/[^.!?;—]+[.!?;—]*\s*/g)||[t]){if(o.length&&(o.at(-1)+s).length<180)o[o.length-1]+=s;else o.push(s)}return o};
// 专门练口音差别的单元：录音口音和角色不符，而设备刚好有对的语音时，用设备的
const swap=(id,c,l)=>/^AU-S0[78]-/.test(id)&&c.loc!==l.locale&&!!voiceFor(l.locale,l.speaker);
export class Player{
 /* lines:[{id,speaker,locale,en,audio?}]，whole：整段录音编号（一整个文件，可带 cues） */
 constructor(lines,whole){this.lines=lines;this.want=whole;this.whole=whole&&info(whole).kind==='file'?whole:null;this.i=0;this.playing=false;this.rate=S.set.rate||1;this.a=null;this.b=null;this.loop=false;this.mute=null;this.gap=0;this.on=()=>{};this.token=0;this.el=null;this.played=0;this.heard=new Set()}
 /* 每一句都真的播完过（静音给自己说的不算） */
 get complete(){return this.lines.length>0&&this.lines.every(l=>this.heard.has(l.id))}
 playable(i=this.i){const l=this.lines[i];if(!l)return false;if(this.whole){const c=info(this.whole).cues;if(!c||c.some(c=>c.id===l.id))return true}return canPlay(l.audio,l.locale,l.speaker)}
 kindAt(i=this.i){return this.whole?'file':info(this.lines[i]?.audio).kind}
 canSeek(){return this.kindAt()==='file'}
 label(i=this.i){const l=this.lines[i];if(this.whole){const w=info(this.whole),c=w.cues?.find(c=>c.id===l?.id);if(c?.loc&&!swap(this.whole,c,l))return r2Label({...w,loc:c.loc})+(l.locale&&c.loc!==l.locale?`（这个角色设定是${accentName(l.locale)}口音，这条不是）`:'');if(!w.cues||c&&!c.loc)return w.label}return sourceLabel(l?.audio,l?.locale,l?.speaker)}
 set(p,v){this[p]=v;if(p==='rate'){if(this.el)this.el.playbackRate=v;else if(this.playing)this.play(this.i)}this.on('change')}
 async play(i=this.i,{only=false}={}){if(current&&current!==this)current.stop();current=this;const t=++this.token;this.halt();this.i=Math.max(0,Math.min(i,this.lines.length-1));this.playing=true;this.err='';this.on('change');await ready();if(t!==this.token)return;if(!this.whole&&this.want&&info(this.want).kind==='file')this.whole=this.want;
  if(this.whole&&!info(this.whole).cues){const ok=await this.file(this.whole,t);if(t!==this.token)return;this.playing=false;if(!ok)return this.on('error',this.err);this.lines.forEach(l=>this.heard.add(l.id));this.on('end');return}
  const start=this.i;while(t===this.token){const l=this.lines[this.i];this.on('line',this.i);
   if(this.mute&&l.speaker===this.mute){this.on('yourturn',this.i);await wait(Math.max(1800,l.en.split(' ').length*430)/this.rate,()=>t!==this.token)}
   else{const ok=await this.one(l,t);if(t!==this.token)return;if(!ok){this.playing=false;this.on('error',this.err);return}this.heard.add(l.id)}
   if(t!==this.token)return;this.played++;if(this.gap){await wait(this.gap,()=>t!==this.token);if(t!==this.token)return}
   if(only&&!this.loop)break;if(this.loop&&this.a==null){await wait(350,()=>t!==this.token);continue}
   if(this.b!=null&&this.i>=this.b){this.i=this.a??0;await wait(400,()=>t!==this.token);continue}
   if(this.i>=this.lines.length-1)break;this.i++;await wait(220,()=>t!==this.token)}
  if(t!==this.token)return;this.playing=false;this.on(only&&start===this.i&&this.lines.length>1?'change':'end')}
 async one(l,t){if(this.whole){const c=info(this.whole).cues?.find(c=>c.id===l.id);if(c&&!(c.loc&&swap(this.whole,c,l))){if(await this.file(this.whole,t,c.start,c.end))return true;if(t!==this.token)return false}}const f=info(l.audio);if(f.kind==='file'){if(await this.file(l.audio,t,...(f.seg||[])))return true;if(t!==this.token)return false}return this.tts(l,t)}
 async file(id,t,from,to){const u=await urlOf(id);if(!u||t!==this.token)return false;return new Promise(ok=>{const e=this.el=new Audio(u);e.preservesPitch=true;let end;const done=r=>{clearInterval(end);e.onended=e.onerror=null;e.pause();if(this.el===e)this.el=null;this.resolve=null;if(r)this.err='';ok(r)};this.resolve=()=>done(false);e.onloadedmetadata=()=>{if(from)e.currentTime=from};e.onended=()=>done(true);e.onerror=()=>{this.err='录音没有打开，可能是网络断了。可以重试，或先看文字练习。';done(false)};if(to)end=setInterval(()=>{if(e.currentTime>=to)done(true)},40);e.playbackRate=this.rate;e.play().then(()=>{e.playbackRate=this.rate}).catch(()=>{this.err='浏览器没有允许播放，请再点一次播放';done(false)})})}
 tts(l,t){return new Promise(async ok=>{if(!('speechSynthesis'in self)){this.err='这个浏览器不支持朗读，可以直接看文字练习';return ok(false)}const v=voiceFor(l.locale,l.speaker);if(!v&&!voices.length)await wait(400);if(!voiceFor(l.locale,l.speaker)&&speakable(l.en).trim()){this.err=this.err||'这句放不出示范。可以先看文字练习。';return ok(false)}
  const parts=split(speakable(l.en));if(!parts[0]?.trim())return ok(true);speechSynthesis.cancel();let n=0;let done=false;let dog;const fin=r=>{if(done)return;done=true;clearTimeout(dog);clearInterval(keep);this.resolve=null;ok(r)};this.resolve=()=>fin(false);const keep=setInterval(()=>{if(speechSynthesis.speaking&&!speechSynthesis.paused){speechSynthesis.pause();speechSynthesis.resume()}},9000);
  const next=()=>{if(t!==this.token)return fin(false);if(n>=parts.length)return fin(true);const p=parts[n++];const u=new SpeechSynthesisUtterance(p);const vv=voiceFor(l.locale,l.speaker);if(vv){u.voice=vv;u.lang=vv.lang}else u.lang=l.locale||'en-US';u.rate=this.rate;this.utt=u;const arm=ms=>{clearTimeout(dog);dog=setTimeout(()=>{this.err='设备朗读没有发出声音。可以在「设置 → 声音」换一个语音，或直接看文字练习';speechSynthesis.cancel();fin(false)},ms)};arm(6000);u.onstart=()=>arm(6000+p.length*180/this.rate);const t0=performance.now();u.onend=()=>{clearTimeout(dog);/* 正常说话不可能这么快：说明浏览器没有真的出声 */if(p.length>2&&performance.now()-t0<Math.max(120,p.length*12)){this.err='设备朗读没有发出声音。可以在「设置 → 声音」换一个语音，或直接看文字练习';return fin(false)}next()};u.onerror=e=>{if(e.error==='canceled'||e.error==='interrupted')return fin(false);this.err='设备朗读出错（'+e.error+'），可以换一个语音再试';fin(false)};speechSynthesis.speak(u)};setTimeout(next,30)})}
 halt(){if(this.el){this.el.pause()}this.resolve?.();if('speechSynthesis'in self&&speechSynthesis.speaking)speechSynthesis.cancel()}
 pause(){this.token++;this.playing=false;if(this.el&&this.canSeek()){const e=this.el;this.held={i:this.i,at:e.currentTime}}this.halt();this.on('change')}
 stop(){this.token++;this.playing=false;this.halt();this.on('change')}
 skip(s){if(this.el){this.el.currentTime=Math.max(0,Math.min(this.el.duration||1e9,this.el.currentTime+s));return true}return false}
 go(d){const i=Math.max(0,Math.min(this.lines.length-1,this.i+d));if(this.playing)this.play(i);else{this.i=i;this.on('line',i)}}
}
export const wait=(ms,cancel)=>new Promise(r=>{const t0=performance.now();const f=()=>{if(cancel?.()||performance.now()-t0>=ms)return r();setTimeout(f,Math.min(60,ms))};f()});
// 单句小喇叭
// 放一遍示范，播完才回来。true=正常播完；字符串=为什么放不了；false=被停止
export function demo(text,locale,audio,who='',rate=1){return new Promise(r=>{stopAll();const p=new Player([{id:'x',speaker:who,locale,en:text,audio}]);p.rate=rate;let ran=false;p.on=(e,x)=>{if(e==='error')r(x||'示范放不出来');else if(e==='end')r(true);else if(e==='change'){if(p.playing)ran=true;else if(ran)setTimeout(()=>r(false),80)}};p.play(0)})}
let mini=null;export function say(text,locale='en-US',audio,who='',onstate){const again=mini&&mini.key===text&&mini.playing;stopAll();if(again){mini=null;return}const p=new Player([{id:'x',speaker:who,locale,en:text,audio}]);p.key=text;mini=p;p.on=(e,x)=>{onstate?.(p.playing,e==='error'?x:'')};p.play(0)}
