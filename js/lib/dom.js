// 极小的 DOM 工具。字符串一律当文本插入，不用 innerHTML，避免导入的内容包带进脚本。
export function h(tag,props,...kids){const e=document.createElement(tag);
 if(props&&(typeof props!=='object'||Array.isArray(props)||props instanceof Node)){kids.unshift(props);props=null}
 for(const k in props||{}){let v=props[k];if(k.startsWith('aria-')&&typeof v==='boolean')v=String(v);if(v==null||v===false)continue;
  if(k==='class')e.className=v;else if(k==='style'&&typeof v==='object')for(const p in v)p.startsWith('--')?e.style.setProperty(p,v[p]):e.style[p]=v[p];else if(k.startsWith('on')&&typeof v==='function')e.addEventListener(k.slice(2),v);
  else if(k==='value')e.value=v;else if(k==='checked'||k==='disabled'||k==='selected'||k==='open'||k==='hidden')e[k]=!!v;else if(k==='aria-hidden'&&v==='false')continue;else if(k==='href'&&/^\s*javascript:/i.test(v))continue;else e.setAttribute(k,v===true?'':v)}
 add(e,kids);return e}
function add(e,kids){for(const k of kids){if(k==null||k===false)continue;if(Array.isArray(k))add(e,k);else e.append(k instanceof Node?k:document.createTextNode(String(k)))}}
export const put=(el,...kids)=>{el.replaceChildren();add(el,kids);return el};
export const $=(s,r=document)=>r.querySelector(s);
const P={play:'M7 4l13 8-13 8z',pause:'M7 4h4v16H7zM14 4h4v16h-4z',stop:'M6 6h12v12H6z',mic:'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4',search:'M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13zM15.5 15.5L20 20',star:'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z',home:'M4 11l8-7 8 7v9h-5v-6H9v6H4z',book:'M5 4h10a4 4 0 0 1 4 4v12H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',film:'M4 5h16v14H4zM4 9h16M8 5v4M13 5v4',loop:'M5 12a7 7 0 0 1 12-5l2 2M19 4v5h-5M19 12a7 7 0 0 1-12 5l-2-2M5 20v-5h5',me:'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 21a8 8 0 0 1 16 0',left:'M14 5l-7 7 7 7',right:'M10 5l7 7-7 7',x:'M6 6l12 12M18 6L6 18',mark:'M6 3h12v18l-6-4-6 4z',back:'M4 12h15M4 12l6-6M4 12l6 6',copy:'M9 9h11v11H9zM5 15H4V4h11v1',down:'M12 4v11M7 11l5 5 5-5M5 20h14',eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',msg:'M4 5h16v11H9l-5 4z',circle:'M8 8a3 3 0 1 1 0 6M16 8a3 3 0 1 0 0 6M3 20a5 5 0 0 1 9-3M21 20a5 5 0 0 0-9-3'};
export function icon(n,fill){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('class','ic');s.setAttribute('aria-hidden','true');const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',P[n]||'');const solid=fill||['play','pause','stop'].includes(n);p.setAttribute('fill',solid?'currentColor':'none');p.setAttribute('stroke',solid?'none':'currentColor');s.append(p);return s}
export const btn=(label,onclick,cls='',props={})=>h('button',{type:'button',class:'btn '+cls,onclick,...props},label);
export const iconBtn=(ic,label,onclick,cls='',props={})=>h('button',{type:'button',class:'ibtn '+cls,'aria-label':label,title:label,onclick,...props},icon(ic));
export const en=(t,cls='')=>h('span',{class:'en '+cls,lang:'en'},rich(t));
// 正文里的单元编号变成链接；**粗体** 变粗
import {hrefOf} from './text.js';
export function rich(t){const o=[];String(t??'').split(/(\*\*[^*]+\*\*|\b(?:G(?:09|1?\d\d)|[VBDSW]\d\d|(?:UK|US)-[ET]\d\d)\b(?!-))/).forEach((p,i)=>{if(!p)return;if(i%2){if(p.startsWith('**'))o.push(h('b',null,p.slice(2,-2)));else o.push(h('a',{href:hrefOf(p),class:'ref'},p))}else o.push(p)});return o}
let tt;export function toast(m,ms=3200){let t=$('#toast');if(!t){t=h('div',{id:'toast',role:'status','aria-live':'polite'});document.body.append(t)}put(t,m);t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)}
export function dialog(title,body,actions=[]){return new Promise(res=>{const d=h('dialog',{class:'dlg','aria-label':title});const close=v=>{d.close();d.remove();res(v)};
 put(d,h('h2',null,title),h('div',{class:'dlg-b'},body),h('div',{class:'row end'},...actions.map(([l,v,c])=>btn(l,()=>close(v),c||''))));d.addEventListener('cancel',e=>{e.preventDefault();close(null)});document.body.append(d);d.showModal()})}
export const confirmBox=(t,b,yes='确定',danger)=>dialog(t,b,[['取消',false,'ghost'],[yes,true,danger?'danger':'primary']]);
export const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
export const uid=()=>crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g,()=>(Math.random()*16|0).toString(16));
export const day=(t=Date.now())=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
export const dayAdd=(s,n)=>{const[y,m,d]=s.split('-').map(Number);return day(new Date(y,m-1,d+n,12))};
export function save(name,data,type='application/json'){const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data],{type}));const a=h('a',{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}
export const pickFiles=(accept,multiple)=>new Promise(r=>{const i=h('input',{type:'file',accept,multiple,style:{display:'none'}});i.onchange=()=>{r([...i.files]);i.remove()};i.addEventListener('cancel',()=>{r([]);i.remove()});document.body.append(i);i.click()});
