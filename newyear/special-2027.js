"use strict";
const lessons=[["upper-test","上肢｜評価法パターン集編"],["upper-case","上肢｜問題集編"],["upper-technique","上肢｜手技編"],["lower-test","下肢｜評価法パターン集編"],["lower-case","下肢｜問題集編"],["lower-technique","下肢｜手技編"]];
function quote(mask,rates) {
  if (!Number.isInteger(mask)||mask<0||mask>63) throw Error("invalid selection");
  const out=[];
  if(mask===63)out.push(["complete","上肢＋下肢 全6本",rates.specialComplete]);
  else for(const offset of [0,3]){
    if(((mask>>offset)&7)===7){
      out.push(offset===0?["upper-set","上肢3本セット",rates.specialTriple]:["lower-set","下肢3本セット",rates.specialTriple]);
    }else{
      for(let i=offset;i<offset+3;i++)if(mask&(1<<i))out.push([...lessons[i],rates.specialSingle]);
    }
  }
  return {items:out,total:out.reduce((s,a)=>s+a[2],0)};
}
function status(offer,now){
  const t=now+9*3600*1000;
  if(offer.state!=="auto"||t>=Date.UTC(2027,0,offer.end+1))return "closed";
  return t<Date.UTC(2027,0,offer.start)?"before":"open";
}
function checkoutURL(mask,prices){
  const quoteTotal=quote(mask,prices).total;
  if(!mask||!Number.isSafeInteger(quoteTotal)||quoteTotal<=0)throw Error("empty cart");
  const pick=lessons.filter((_,i)=>mask&(1<<i)).map(row=>row[0]).join(",");
  return "https://cj-new-year-2027.betterbracelet129.chatgpt.site/?entry=special&pick="+encodeURIComponent(pick)+"&quote="+quoteTotal+"#special";
}
const money=n=>n.toLocaleString("ja-JP")+"円";
const get=id=>document.getElementById(id);
const checks=[...document.querySelectorAll("[data-choice]")];
const presets=[...document.querySelectorAll("[data-set]")];
let rates={specialSingle:26400,specialTriple:72600,specialComplete:132000};
let offer=null;
function draw(save=false){
  const mask=checks.reduce((m,b,i)=>b.checked?m|(1<<i):m,0);
  const count=checks.filter(b=>b.checked).length;
  const result=quote(mask,rates);
  const state=offer?status(offer,Date.now()):"offline";
  const slots=get("lines");slots.replaceChildren();
  for(const item of presets)item.setAttribute("aria-pressed",String(mask===Number(item.dataset.set)));
  get("total").textContent=count?count+"本　"+money(result.total)+"（税込）":"教材を選択してください";
  get("selection").textContent=mask===63?"上肢と下肢の全6本が選択されています。":mask===6?"上肢の新作2本です。評価法パターン集編は含まれません。":count?result.items.map(i=>i[1]).join(" ＋ "):"";
  get("saving").textContent=result.total<count*rates.specialSingle?"単品で選ぶより"+money(count*rates.specialSingle-result.total)+"お得です。":"";
  get("process").textContent="選択した教材をまとめて1件のお申し込みとして受け付けます。";
  get("process").hidden=count<2||state!=="open";
  get("status").textContent=state==="open"?"受付中　1/"+offer.end+" 23:59まで。内容を確認してからお申し込みください。":state==="before"?"1/"+offer.start+"から受付開始。今は組み合わせと料金を確認できます。":state==="closed"?"現在、新春のお申し込みは受け付けていません。":"最新の受付状況と金額は新春ページでご確認ください。";
  for(const [code,label,cost] of result.items){
    const li=document.createElement("li"),desc=document.createElement("span");
    desc.textContent=label+"　"+money(cost);
    li.append(desc);
    slots.append(li);
  }
  if(state==="open"&&mask){
    const li=document.createElement("li"),a=document.createElement("a");
    a.className="link";
    a.textContent=count+"本・"+money(result.total)+"の申込へ";
    a.href=checkoutURL(mask,rates);
    a.addEventListener("click",e=>{if(!offer||status(offer,Date.now())!=="open"){e.preventDefault();draw()}});
    li.append(a);slots.append(li);
  }
  if(save===true)try{history.replaceState(null,"",location.pathname+location.search+"#choose-"+mask)}catch{}
}
function apply(mask){checks.forEach((b,i)=>{b.checked=Boolean(mask&(1<<i))})}
presets.forEach(b=>b.addEventListener("click",()=>{apply(Number(b.dataset.set));draw(true)}));
checks.forEach(b=>b.addEventListener("change",()=>draw(true)));
get("clear").addEventListener("click",()=>{apply(0);draw(true);checks[0].focus()});
const prev=location.hash.match(/^#choose-([0-9]{1,2})$/);
if(prev&&Number(prev[1])<=63){apply(Number(prev[1]));get("choose").scrollIntoView()}
function repaint(){draw()}
async function refresh(){
  try{
    const r=await fetch("https://cj-new-year-2027.betterbracelet129.chatgpt.site/api/content?page=newyear&schema=41",{credentials:"omit",cache:"no-store"});
    if(!r.ok)throw Error();
    const c=await r.json(),o=c.offers.special;
    if(!Number.isInteger(o.start)||!Number.isInteger(o.end)||o.start>o.end||o.start<1||o.end>31)throw Error();
    if(!Object.keys(rates).every(k=>Number.isSafeInteger(c[k])&&c[k]>0))throw Error();
    offer=o;rates={specialSingle:c.specialSingle,specialTriple:c.specialTriple,specialComplete:c.specialComplete};
    for(const [k,v] of Object.entries(rates))get(k).textContent=money(v);
    get("both").textContent=money(2*c.specialSingle);
    get("calendar").textContent="1/"+o.start+" – 1/"+o.end;
    for(const el of document.querySelectorAll("[data-rate]")){
      const rate=(1-rates[el.dataset.rate]/(44000*Number(el.dataset.count)))*100;
      el.textContent=rate>0?Number(rate.toFixed(1))+"%OFF":"";
    }
  }catch{offer=null}
  repaint();
}
repaint();
window.addEventListener("pageshow",refresh);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
let lastDay=Math.floor((Date.now()+32400000)/86400000);
setInterval(()=>{const day=Math.floor((Date.now()+32400000)/86400000);if(day!==lastDay){lastDay=day;refresh()}},15000);
