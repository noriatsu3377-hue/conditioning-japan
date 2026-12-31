function startCampaign(c,editorPreview,clock) {
  "use strict";
  const el = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const pro = el("pro");
  const annual = el("seminars-video");
  const items = all(".schedule-item");
  const chapters = all(".program .schedule-item");
  const cards = all(".hero-offers .schedule-item");
  const months = el("months");
  const format = new Intl.NumberFormat("ja-JP");
  const money = n => format.format(n) + "円";
  const jst = new Intl.DateTimeFormat("en-CA", {
    timeZone:"Asia/Tokyo", year:"numeric", month:"2-digit", day:"2-digit"
  });
  const discounted = (amount,rate) => Math.round(amount*(100-rate)/100);
  const pick=selector=>document.querySelector(selector);
  const write=(selector,value)=>{const tag=pick(selector);if(tag)tag.textContent=value};
// Store only the six instructional item codes in this tab. Prices always come from the current offer.
function selection52(codes,preview){
 const storageKey='cj-st52.'+(preview?'preview':'official');
 let cache;
 function read(){
   try{
     const saved=JSON.parse(sessionStorage.getItem(storageKey)||'null');
     if(saved&&Number.isFinite(saved.at)&&Date.now()-saved.at<7200000&&Array.isArray(saved.items))return codes.filter(k=>saved.items.includes(k));
     return [];
   }catch{return cache||[]}
 }
 function write(picks){
   cache=codes.filter(k=>picks.includes(k));
   try{
     if(cache.length)sessionStorage.setItem(storageKey,JSON.stringify({at:Date.now(),items:cache}));
     else sessionStorage.removeItem(storageKey);
   }catch{}
 }
 return {read,write};
}
// Recommend the missing title only when the visitor explicitly says it isn't already owned.
function offer52(box,cart,prices,add,format,preview){
 const key='cj-st52.owned.'+(preview?'preview':'official');
 const limit=2*3600000;
 const clear=()=>{box.hidden=true;box.replaceChildren()};
 const diff=prices.specialTriple-2*prices.specialSingle;
 if(cart.length!==2||!cart.includes('upper-case')||!cart.includes('upper-technique')||diff<=0||diff>=prices.specialSingle){clear();return}
 let answer='';
 try{const d=JSON.parse(sessionStorage.getItem(key)||'null');if(d&&Date.now()-d.at<limit)answer=d.value}catch{}
 const make=(tag,t)=>{const a=document.createElement(tag);a.textContent=t;return a};
 function button(t,fn){const b=make('button',t);b.type='button';b.onclick=fn;return b}
 function select(v){
   answer=v;
   try{sessionStorage.setItem(key,JSON.stringify({at:Date.now(),value:v}))}catch{}
   draw();
   box.querySelector('button')?.focus({preventScroll:true});
 }
 function draw(){
   box.replaceChildren();box.hidden=false;
   if(!answer){
     box.append(make('p','上肢の評価法パターン集編はお持ちですか？'));
     const group=make('div','');group.append(button('持っている',()=>select('yes')),button('持っていない',()=>select('no')));box.append(group);
   }else{
     if(answer==='no'){
       box.append(make('p','あと'+format(diff)+'で、上肢の評価法パターン集編も含む3本セットに。'));
       const b=button('上肢3本に変更　'+format(prices.specialTriple)+'（税込）',add);b.className='switch52';box.append(b);
     }else box.append(make('p','評価法パターン集編を除いた、新作2本の選択です。'));
     const reset=button('回答を変更',()=>select(''));reset.className='undo52';box.append(reset);
   }
 }
 draw();
}

  const review52=false;
  const canBrowse52=!editorPreview||review52;
  function page52(id){
    const [,side,index]=id.split("-");
    return "st-"+side+"-"+["","test","case","technique"][Number(index)]+".html";
  }
  const specialCheckout=c.specialCheckout===true;
  const sale=c.offers, sub=sale.pro, lessons=sale["seminars-video"];
  const jan=day=>"2027-01-"+String(day).padStart(2,"0");
  const weekday=day=>"日月火水木金土"[new Date(Date.UTC(2027,0,day)).getUTCDay()];
  const range=({start,end})=>"1/"+start+(start===end?"":"〜"+end);
  const monthRange=({start,end})=>"1月"+start+"日"+(start===end?"":"〜"+end+"日");
  const shortRates=a=>a[0]===a[3]?String(a[0]):a[0]+"〜"+a[3];
  const materials=[{"code":"upper-test","label":"上肢編｜評価法パターン集編","tier":"specialSingle"},{"code":"upper-case","label":"上肢編｜問題集編","tier":"specialSingle"},{"code":"upper-technique","label":"上肢編｜手技編","tier":"specialSingle"},{"code":"lower-test","label":"下肢編｜評価法パターン集編","tier":"specialSingle"},{"code":"lower-case","label":"下肢編｜問題集編","tier":"specialSingle"},{"code":"lower-technique","label":"下肢編｜手技編","tier":"specialSingle"},{"code":"upper-set","label":"上肢編（3本セット）","tier":"specialTriple"},{"code":"lower-set","label":"下肢編（3本セット）","tier":"specialTriple"},{"code":"complete","label":"上肢編＋下肢編（全6本セット）","tier":"specialComplete"}];
  const deadline="1月"+sub.end+"日 23:59（日本時間）";
  const promised="期間内に受付が完了した方は、後日の決済でも月額"+money(c.pro)+"が適用されます。";
  const transfer=el("zero-switch-note").textContent;
  const pay="事務局から届くメールに沿ってお支払いください。初回決済の完了で入会が確定します。";
  const okPrice=discounted(c.okinawaBase,c.okinawaRate);
  const benefit=c.regular-c.pro;
  const video={start:sub.end+1,end:lessons.start-1};
  const hasPreview=video.start<=video.end;
  const first=sale.special.start, last=lessons.end;
  const specialOffer=(item)=>sale[item.id||item.getAttribute("href").slice(1)];
  const locked=item=>specialOffer(item).state!=="auto";
  const isEnded=(item,date)=>locked(item)||date>item.dataset.end;
  const markDate=(item,day,value)=>{item.dateTime=jan(day);item.textContent=value};
  const setDates=(selector,dates)=>{
    const [from,to]=all(selector+" time");
    markDate(from,dates.start,"1/"+dates.start);
    markDate(to,dates.end,String(dates.end));
    if(dates.start===dates.end)from.parentElement.replaceChildren(from);
  };
  for(const meta of all('meta[name="description"],meta[property="og:description"]')){
    meta.content=meta.content.replace("1月4日から","1月"+first+"日から");
  }
  for(const [index,t] of all(".hero-period time").entries()){
    const day=index?last:first,small=document.createElement("small");
    markDate(t,day,"1."+day);small.textContent=weekday(day);t.append(small);
  }
  const feature=(id,part)=>'[data-feature="'+id+'"] '+part;
  write(feature("before",".focus-kicker span:nth-child(2)"),monthRange({start:first,end:last}));
  write(feature("after",".focus-kicker span:nth-child(2)"),"1月"+last+"日終了");
  for(const item of items){
    const o=specialOffer(item);
    item.dataset.start=jan(o.start);item.dataset.end=jan(o.end);
    if(item.dataset.preview)item.dataset.preview=jan(video.start);
    if(item.matches(".hero-offer")){
      item.querySelector(".hero-offer-date").textContent=range(o).replace("〜"," – ");
    }else{
      setDates("#"+item.id+" .ticket-period",o);
      write(feature(item.id,".focus-kicker span:nth-child(2)"),monthRange(o));
    }
  }
  if(hasPreview){
    write(feature("video",".focus-kicker span:nth-child(2)"),monthRange(video));
    write(feature("video",".focus-action strong"),"1月"+lessons.start+"日");
    setDates(".milestones div:first-child",video);
  }else{
    pick(".milestones div:first-child").hidden=true;
    pick('[data-feature="video"]').remove();
  }
  write(".milestones div:nth-child(2) dt",range(lessons));
  for(const [i,t] of all("#annual-entry .booking-note time").entries()){
    const day=i?lessons.end:lessons.start;
    markDate(t,day,"1/"+day+"（"+weekday(day)+"）");
  }
  if(lessons.start===lessons.end)write("#annual-entry .booking-note","先行受付　1/"+lessons.start+"（"+weekday(lessons.start)+"）");
  write("#dialog-enrol p","通常募集の受付状況にかかわらず、新春先行受付は"+range(lessons)+"です。");
  write(feature("special","h2 strong"),format.format(c.specialSingle));
  write(".hero-video .hero-offer-value b",format.format(c.specialSingle));
  for(const [id,price] of [["one",c.specialSingle],["three",c.specialTriple],["six",c.specialComplete]]){
    el("st-"+id).textContent=money(price);
    if(id==="six")el("choice-six").textContent=money(price);
  }
  function stDiscount(amount,count) {
    const full=44000*count;
    if(!Number.isInteger(amount)||amount<=0||amount>=full)return "";
    const units=Math.floor((full-amount)*1000/full);
    return units>0?(units%10?"約":"")+(units/10)+"%OFF":"";
  }
  const cuts={specialSingle:stDiscount(c.specialSingle,1),specialTriple:stDiscount(c.specialTriple,3),specialComplete:stDiscount(c.specialComplete,6)};
  const rates=Object.values(cuts);
  ["one","three","six"].forEach((id,index)=>{
    const rate=rates[index];
    all('[data-rate="'+id+'"]').forEach(tag=>{tag.textContent=rate;tag.hidden=!rate});
    el("st-"+id).previousElementSibling.hidden=!rate;
  });
  const maxCut=rates.reduce((a,b)=>(parseFloat(b.replace("約",""))||0)>(parseFloat(a.replace("約",""))||0)?b:a,"");
  write(".hero-video .hero-offer-note",maxCut?"動画教材 最大"+maxCut:"動画教材 全6本");
  const priority="このフォームでは新春割引を優先します。通常のZERO会員割引・再受講割引・セット料金との併用はできません。";
  const newItems=new Set(["upper-case","upper-technique"]);
  const delta63=2*c.specialTriple-c.specialComplete;
  if(delta63>0){
    const label63=el("ny-six-saving");
    label63.textContent="上肢・下肢の3本セットを別々に買うと"+money(2*c.specialTriple)+"。全6本なら"+money(c.specialComplete)+"で、"+money(delta63)+"お得です。";
    label63.hidden=false;
  }
  const stSaving=3*c.specialSingle-c.specialTriple;
  el("st-saving").hidden=stSaving<=0;
  const compare62=document.createElement("a");
  compare62.href="special-test.html#sets";
  compare62.textContent="教材を組み合わせて合計を見る";
  compare62.className="text-link";
  compare62.style.cssText="display:inline-flex;align-items:center;min-height:44px";
  el("st-saving").parentElement.append(compare62);
  el("st-saving").textContent="同じ部位の3本セットは、新春単品3本の合計より"+money(stSaving)+"お得です。";
  el("fresh-total").textContent=el("choice-new").textContent=money(newItems.size*c.specialSingle);
  function materialInfo(p){
    if(!p)return "";
    if(!p.newCount)return "";
    return "上肢編の新作"+p.newCount+"本は1月4日から視聴可能です。";
  }
  write(".hero-okinawa .hero-offer-value b",format.format(okPrice));
  write(".hero-okinawa .hero-offer-note","全員一律 "+c.okinawaRate+"%OFF");
  function example(id,label,amount,regular){
    write("#"+id+" .price-label",label);
    const strong=pick("#"+id+" .amount strong"),unit=document.createElement("small");
    unit.textContent="円";
    strong.replaceChildren(format.format(amount),unit);
    write("#"+id+" .amount span",regular);
  }

  example("okinawa","新春価格（1名・税込）"+c.okinawaRate+"%OFF",okPrice,"通常 "+money(c.okinawaBase));
  write(feature("pro","h2 strong"),format.format(c.pro));
  write(feature("pro",".focus-action strong"),"年間"+money(benefit*12));
  write(".hero-pro .hero-offer-value b",format.format(c.pro));
  write(".last-price strong",format.format(c.pro));
  write("#last-chance .saving span","通常月額"+money(c.regular)+"より");
  write("#last-chance .saving b","年間"+money(benefit*12)+"お得");
  const applyBy=document.createElement("strong");
  applyBy.textContent=deadline+"までに申込受付が完了";
  pick("#pro-flow .limit").replaceChildren(applyBy,"すれば、後日の決済でも月額"+money(c.pro)+"を適用します。継続中は同額で毎月自動更新です。");
  pick("#pro-ended h4").replaceChildren("月額"+money(c.pro)+"での",document.createElement("br"),sub.state==="full"?"新春受付は満席です。":"新春受付は終了しました。");
  write("#pro-ended p",promised+"受付終了後の新規申込は月額"+money(c.regular)+"（税込）です。");
  const endNotice=document.createElement("strong"),startNotice=document.createElement("strong");
  endNotice.textContent="1/"+sub.end+"までに月額"+money(c.pro)+"で入会申込";
  startNotice.textContent="講座の受付は1/"+lessons.start+"から";
  el("pro-window").replaceChildren(endNotice,"。",document.createElement("br"),startNotice,"。その時点での新規入会は月額"+money(c.regular)+"です。講座の申込時に会員の方が対象です。");
  all("#savings dd").forEach((d,i)=>d.textContent=money(benefit*12*[1,3,5][i]));
  write("#savings p","通常月額"+money(c.regular)+"と新春月額"+money(c.pro)+"で、それぞれ同じ期間継続した場合の会費の差額です。");
  all("#dues input").forEach((input,i)=>{
    const amount=i?c.regular:c.pro;
    input.value=String(amount);
    input.nextElementSibling.textContent=(i?"通常 ":"新春 ")+money(amount);
  });
  write("#conditions","月額"+money(c.pro)+"の新春入会は"+range(sub)+"。会費は毎月自動更新です。月数は試算用です。");
  write("#dues-timing a","月額"+money(c.pro)+"の申込受付は1/"+sub.end+"まで");
  const icDate=d=>jan(d).replaceAll("-","");
  const stamp=new Date().toISOString().slice(0,19).replace(/[-:]/g,"")+"Z";
  const calendar=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//CONDITIONING JAPAN//New Year 2027//JA",
    "CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:pro-members-20270112@c-japan.jp","DTSTAMP:"+stamp,
    "DTSTART;VALUE=DATE:"+icDate(sub.start),"DTEND;VALUE=DATE:"+icDate(sub.end+1),
    "SUMMARY:CJ PRO members｜月額"+money(c.pro).replaceAll(",","\\,")+"の最終受付",
    "DESCRIPTION:"+monthRange(sub)+"（日本時間）","URL:https://c-japan.jp/newyear/#pro","TRANSP:TRANSPARENT",
    "END:VEVENT","END:VCALENDAR",""].join("\r\n");
  pick("#pro .calendar-file").href="data:text/calendar;charset=utf-8,"+encodeURIComponent(calendar);
  const rateLabels=[c.general,c.member].map(shortRates);
  all(feature("seminars-video",".focus-action strong")).forEach((t,i)=>t.textContent=rateLabels[i]+"%OFF");
  write(".hero-seminars .hero-offer-value b",rateLabels[0]);
  write(".hero-seminars .hero-offer-note","PRO会員 "+rateLabels[1]+"%OFF");
  write(".breaks>p","対象は2〜12月の11講座。2講座なら、どちらも一般は"+c.general[1]+"％引き、PRO会員は"+c.member[1]+"％引きです。");
  all("#tiers tbody tr").forEach((tr,i)=>tr.querySelectorAll("td").forEach((td,j)=>td.textContent=(i?c.member:c.general)[j]+"%"));
  for(const li of all(".session")){
    const amount=c.fees[li.querySelector("input").value];
    li.dataset.base=String(amount);
    li.querySelector(".base-cost .money").textContent=money(amount);
  }
  let lastDate = "";
  let midnightTimer;
  const subjectRows = all(".session").map(li => {
    const checkbox = li.querySelector("input");
    const cost = li.querySelector(".base-cost");
    const single = document.createElement("small");
    single.className = "price-context";
    const pair = li.querySelector(".sale-cost");
    pair.before(single);
    return {checkbox, cost, single, pair, name: li.querySelector(".course-meta strong").textContent,
      prices: [...pair.querySelectorAll("b")], amount: Number(li.dataset.base)};
  });
  const discountRows = all("#tiers tbody tr").map(row =>
    [...row.querySelectorAll("td")].map(cell => parseInt(cell.textContent,10)));
  const ratesFor = n => discountRows.map(values => values[Math.max(0,Math.min(n,4)-1)]);
  const dues = () => Number(el("dues").querySelector(":checked").value);
  for(let n=1;n<=12;n++) months.add(new Option("",String(n),n===12,n===12));
  function updateMonths(){
    for(const opt of months.options) opt.textContent = opt.value+"か月分　"+money(Number(opt.value)*dues());
  }
  function costLine(title,value,style){
    const row=document.createElement("p");
    row.className=style;
    const label=document.createElement("span");
    label.textContent=title;
    const amount=document.createElement("strong");
    amount.textContent=money(value);
    row.append(label,amount);
    return row;
  }
  let savedChoices=false;
  const pickKey="cj.newyear.2027.subjects";
  function restoreChoices(){
    if(editorPreview)return;
    try{
      const ids=JSON.parse(localStorage.getItem(pickKey)||"[]");
      if(Array.isArray(ids)) for(const r of subjectRows)r.checkbox.checked=ids.includes(r.checkbox.value);
    }catch{}
  }
  function rememberChoices(selected){
    const hint=el("keep-selection");
    savedChoices=false;
    hint.hidden=true;
    if(editorPreview)return;
    try{
      if(!selected.length){localStorage.removeItem(pickKey);return}
      localStorage.setItem(pickKey,JSON.stringify(selected.map(r=>r.checkbox.value)));
      savedChoices=true;
      hint.textContent="このブラウザに候補を保存しました。別のアプリで開く場合は、講座名をお控えください。お申し込みは別途必要です。";
      hint.hidden=false;
    }catch{}
  }
  function renderTotals(){
    const selected = subjectRows.filter(r=>r.checkbox.checked);
    const n=selected.length;
    const [gRate,pRate]=ratesFor(n);
    subjectRows.forEach(r=>{
      const count=r.checkbox.checked ? n : 1;
      const rates=ratesFor(count);
      r.prices.forEach((b,i)=>{b.textContent=money(discounted(r.amount,rates[i]));});
      r.single.textContent=count>1 ? count+"講座の新春価格" : "1講座の新春価格";
    });
    const floating=document.querySelector(".floating-totals");
    el("breakdown").hidden = el("clear-picks").hidden = floating.hidden = !n;
    el("bill-intro").hidden=!!n;
    el("chosen-subjects").replaceChildren();
    el("totals").replaceChildren();
    el("comparison").replaceChildren();
    updatePath(selected);
    renderRoute48(selected);
    if(el("empty48")&&selected.length)el("empty48").hidden=true;
    if(planPreview&&(planPreview.saved!==currentSet().join()||intentFor(pro)==="apply"||isEnded(pro,lastDate)))planPreview=null;
    updateExample(exampleCount,planPreview?planPreview.rows:selected);
    updateExtras(selected,gRate,pRate);
    notes63();
    rememberChoices(selected);
    const shortcut=pick(feature("seminars-video",".focus-action a"));
    if(shortcut){
      shortcut.href=savedChoices&&n?"#bill":"#seminars-video";
      shortcut.textContent=savedChoices&&n?"保存した"+n+"講座を見る":"日程と受講料を見る";
    }
    const resume=el("resume44");
    resume.hidden=!n||isEnded(annual,lastDate);
    resume.textContent=(savedChoices?"保存した":"選択した")+n+"講座の受講候補を見る";
    const result=el("season-diff");
    result.hidden=!n||isEnded(pro,lastDate);
    const cross=pick("#dues-timing a");
    const taking=intentFor(pro)==="apply";
    cross.href="#pro";
    cross.textContent=taking?"1/"+sub.end+"まで　月額"+money(c.pro)+"で入会申込":"PRO新春入会　"+range(sub)+"の詳細を見る";
    if(taking)cross.setAttribute("aria-haspopup","dialog");else cross.removeAttribute("aria-haspopup");
    if(!n) {
      el("with-dues").open=false;
      return;
    }
    el("chosen-count").textContent=n+"講座を選択中";
    for(const r of selected){
      const token=document.createElement("button");
      token.type="button";
      const closeIcon=node("span","×");
      closeIcon.setAttribute("aria-hidden","true");
      token.append(closeIcon);
      const choice=node("div","");
      choice.className="choice43";
      choice.append(node("span",r.checkbox.value+"月"),courseTitle42("b",r.checkbox.closest("li")),token);
      token.setAttribute('aria-label',r.checkbox.value+"月 "+r.name+"を外す");
      token.title=r.name+"を外す";
      token.addEventListener("click",()=>{
        const index=selected.indexOf(r);
        undo=null;
        r.checkbox.checked=false;
        renderTotals();
        (el("chosen-subjects").children[Math.min(index,n-2)]?.querySelector("button") || el("try-pair")).focus({preventScroll:true});
      });
      el("chosen-subjects").append(choice);
    }
    const sum=rate=>selected.reduce((acc,r)=>acc+discounted(r.amount,rate),0);
    const general=sum(gRate), member=sum(pRate);
    el("totals").append(costLine("単講座の通常料金合計",sum(0),"list-total"),
      costLine("一般　"+gRate+"%OFF",general,"general-total"),
      costLine("PRO会員　"+pRate+"%OFF",member,"pro-total"));
    const note=document.createElement("p");
    note.className="fee-note";
    note.textContent="税込・PRO会費別。新春割引を優先し、他の割引と併用しません。";
    el("totals").append(note);
    el("float-count").textContent=n+"講座の内訳";
    el("float-general").textContent=money(general);
    el("float-member").textContent=money(member);
    const delta=general-member-dues()*12;
    result.hidden=result.hidden||Number(months.value)!==12;
    result.textContent="PROは月額"+money(dues())+"の会費12か月分を含めて"+annualComparison(delta)+"です。"+(delta<0?perks44()+"。":"");
    const fees=Number(months.value)*dues();
    const total=member+fees;
    const diff=general-total;
    const diffText=document.createElement("p");
    diffText.className="estimate-diff";
    diffText.textContent=diff===0?"合計は同額です。":(diff>0?"PRO会費込み":"一般")+"の方が"+money(Math.abs(diff))+"安くなります。";
    const zeroLine=node("p",zeroSummary(general,member,dues(),Number(months.value)));
    zeroLine.className="ny-zero-estimate";
    el("comparison").append(costLine("PRO会費込み",total,"pro-total"),diffText,zeroLine);
  }
  el("estimate").addEventListener("change",e=>{
    if(e.target.name==="dues") updateMonths();
    else if(e.target.name==="subject") undo=null;
    else if(e.target!==months) return;
    renderTotals();
  });
  // A preset changes only the comparison. Keep the previous choice available for undo.
  const bundles=all("[data-bundle]");
  const currentSet=()=>subjectRows.filter(r=>r.checkbox.checked).map(r=>r.checkbox.value);
  let undo=null;
  function applySet(values){
    const allowed=!isEnded(annual,lastDate);
    subjectRows.forEach(r=>{r.checkbox.checked=allowed&&values.includes(r.checkbox.value)});
    renderTotals();
    el("bill").scrollTop=0;
  }
  // A link never changes the customer's choices. Add a sample only on an explicit click.
  const practice48=["3","6","9"];
  function renderRoute48(selected){
    const rows=subjectRows.filter(r=>practice48.includes(r.checkbox.value));
    const [g,p]=ratesFor(rows.length);
    const total=rate=>rows.reduce((sum,r)=>sum+discounted(r.amount,rate),0);
    const gen=total(g),mem=total(p),intro=mem+c.pro*12,normal=mem+c.regular*12;
    const past=isEnded(pro,lastDate);
    const price=(name,amount)=>costLine(name,amount,"");
    el("route48-label").textContent="3講座を同時に申し込む場合（税込）";
    const list=el("route48-prices");
    list.replaceChildren(price("一般",gen),price("PRO会員の受講料",mem));
    if(!past)list.append(price("新春会費12か月込み",intro),price("通常会費12か月込み",normal));
    const gap=gen-intro;
    const result=gap===0?"一般と同額。":"一般より"+money(Math.abs(gap))+(gap>0?"安くなります。":"高くなります。");
    el("route48-note").textContent=past?"会費別。講座申込時にPRO会員の方が対象です。":range(sub)+"に月額"+money(c.pro)+"で入会申込し、12か月継続すると"+result+"通常は月額"+money(c.regular)+"。初回決済後、"+range(lessons)+"に講座を別途お申し込みください。";
    el("route48-pro").hidden=past;
    el("route48-pro").textContent=intentFor(pro)==="apply"?"PROの詳細と入会申込へ →":"PROの入会条件を見る →";
    const extra=rows.filter(r=>!selected.includes(r)).length;
    el("route48-add").textContent=!extra?"選んだ講座の合計を見る":selected.length?"未選択の"+extra+"講座を候補に追加する":"この3講座を候補に追加する";
  }
  el("route48-add").addEventListener("click",()=>{
    updateSchedule();
    if(isEnded(annual,lastDate))return;
    const old=currentSet(),merged=[...new Set([...old,...practice48])];
    if(merged.length!==old.length){undo=old;applySet(merged)}
    if(!isEnded(pro,lastDate))el("with-dues").open=true;
    directTo(el("bill"));
  });
  function updatePath(selected){
    const key=selected.map(r=>r.checkbox.value).join(",");
    const active=bundles.find(btn=>btn.dataset.bundle===key);
    const ids=key.split(",");
    bundles.forEach(btn=>btn.setAttribute("aria-pressed",String(btn===active)));
    const needs=[];
    if(ids.includes("10")) needs.push("10月は関節調整法 BASICの修了が必要です。");
    if(ids.includes("12")) needs.push("12月はヘッドコンディショニング極の修了が必要です。");
    if(ids.includes("10")&&ids.includes("9")||ids.includes("12")&&ids.includes("2")){
      needs.push("同時受講の可否は事務局が確認します。両方受講できる場合の試算です。");
    }
    const terms=[...needs];
    if(ids.includes("9")&&ids.includes("10"))terms.push("通常のセット料金（440,000円）とは別の試算です。");
    el("entry-terms").hidden=terms.length===0;
    el("entry-terms").textContent=terms.join("");
    el("path-view").hidden=!active;
    el("bill-undo").hidden=el("restore-picks").hidden=undo===null;
    all("[data-course-set]").forEach(s=>s.hidden=s.dataset.courseSet!==key);
    if(!active) return;
    el("path-requires").hidden=!needs.length;
    el("path-requires").textContent=needs.join("");
  }
  bundles.forEach(btn=>btn.addEventListener("click",()=>{
    const old=currentSet();
    if(old.join(",")===btn.dataset.bundle){
      const fallback=undo||[];undo=null;
      applySet(fallback);
      el("restore-picks").hidden=true;
    }else{
      if(!undo || !bundles.some(b=>b.dataset.bundle===old.join(","))) undo=old;
      applySet(btn.dataset.bundle.split(","));
      if(btn.getBoundingClientRect().bottom>window.innerHeight*.53) el("paths").scrollIntoView({block:"start",behavior:"instant"});
    }
  }));
  el("restore-picks").addEventListener("click",()=>{
    const prior=undo || [];
    undo=null;
    applySet(prior);
    el("quick-plans").querySelector("summary").focus({preventScroll:true});
  });
  el("try-pair").addEventListener("click",()=>{undo=null;applySet(practice48)});
  el("clear-picks").addEventListener("click",()=>{
    undo=null;
    applySet([]);
    el("try-pair").focus({preventScroll:true});
  });
  const examples={
    1:[["2"],"2月 ヘッド"],
    2:[["2","8"],"2月 ヘッド ＋ 8月 内臓調整"],
    3:[practice48,"3講座を同時申込"],
    4:[["2","3","4","8"],"2月 ヘッド・3月 フット・4月 美姿勢・8月 内臓調整"]
  };
  function zeroQuote63(raw,proFee,general,member,period=12){
    const input=raw.normalize("NFKC").trim();
    if(!input)return {hint:"現在の月額会費を入力してください。"};
    if(!/^(?:[0-9]{1,7}|[0-9]{1,3}(?:,[0-9]{3}){1,2})$/.test(input)||input.replace(/,/g,"").length>7)return {hint:"月額は7桁以内の整数で入力してください。",invalid:true};
    const due=Number(input.replace(/,/g,"")),delta=proFee-due;
    return {due,delta,year:12*delta,zero:general+period*due,pro:member+period*proFee};
  }
  const zeroInput63=el("ny-zero-fee");
  let zeroTuition63, planPreview=null;
  // Previewing a diagnosis never changes the customer's selected or saved courses.
  const clearPreview=document.createElement("button");
  clearPreview.type="button";
  clearPreview.hidden=true;
  clearPreview.className="ny-clear-preview";
  el("pro-compare42").before(clearPreview);
  clearPreview.addEventListener("click",()=>{
    planPreview=null;
    updateExample(exampleCount);
    directTo(el("my-compare46"));
  });
  function compareZero(q){
    if(q.hint)return q.hint;
    const gap=q.zero-q.pro;
    return "ZERO継続（月額"+money(q.due)+"）なら"+money(q.zero)+"。"+
      (gap===0?"PROと同額です。":(gap>0?"PROが":"ZERO継続が")+money(Math.abs(gap))+"安くなります。");
  }
  function zeroSummary(gen,mem,fee,period=12){
    const q=zeroQuote63(zeroInput63.value,fee,gen,mem,period);
    return q.hint?"ZEROとの比較にはPRO欄で現在の月額を入力してください。":compareZero(q);
  }
  function refreshZeroEstimate(){
    const info=el("comparison").querySelector(".ny-zero-estimate");
    if(!info)return;
    const rows=currentRows(),[g,p]=ratesFor(rows.length);
    const sum=rate=>rows.reduce((v,r)=>v+discounted(r.amount,rate),0);
    info.textContent=zeroSummary(sum(g),sum(p),dues(),Number(months.value));
  }
  function showZero63(){
    if(!zeroTuition63)return;
    const {gen,mem,restricted}=zeroTuition63;
    const q=zeroQuote63(zeroInput63.value,c.pro,gen,mem);
    const line=el("ny-zero-cost"),total=el("ny-zero-total");
    zeroInput63.setAttribute("aria-invalid",String(!!q.invalid));
    if(q.hint){line.textContent=q.hint;total.textContent="";return}
    const change=v=>money(Math.abs(v))+(v>0?"増":"減");
    line.textContent="現在の月額が"+money(q.due)+"なら、新春PRO（月額"+money(c.pro)+"）への切替で"+(q.delta?"会費は月"+change(q.delta)+"、12か月で"+change(q.year)+"です。":"会費は同額です。");
    total.textContent="受講料と会費12か月分で"+compareZero(q)+(restricted?"修了条件を満たす場合の試算です。":"");
  }
  zeroInput63.addEventListener("input",()=>{showZero63();refreshZeroEstimate()});
  let pairMonths,exampleCount=3;
  function updateExample(count,selection=currentRows()){
    exampleCount=count;
    const [ids,label]=examples[count];
    const personal=selection.length>0&&!isEnded(pro,lastDate)&&!isEnded(annual,lastDate);
    const block=el("price-example46"),parent=el("my-compare46");
    parent.hidden=isEnded(pro,lastDate)||isEnded(annual,lastDate);
    if(block.parentElement!==parent){
      el("pro-compare42").open=false;
      parent.prepend(block);
    }
    const sample=personal?selection:subjectRows.filter(r=>ids.includes(r.checkbox.value));
    const n=sample.length;
    const preview=personal&&planPreview?.rows===selection;
    clearPreview.hidden=!preview;
    if(preview)clearPreview.textContent=currentSet().length?"選択中の受講候補に戻す":"試算を閉じて料金例に戻る";
    pairMonths=sample.map(r=>r.checkbox.value);
    pick("#pro-pair .fee-tabs").hidden=personal;
    pick("#pro-compare42 > summary").textContent=personal?"選んだ講座の内訳を見る":"内訳を見る・講座数を変える";
    const restricted=personal&&pairMonths.some(m=>m==="10"||m==="12");
    el("pair-terms46").hidden=!restricted;
    el("pair-terms46").textContent=pairMonths.filter(m=>m==="10"||m==="12").map(m=>m==="10"?"10月は関節調整法 BASICの修了が必要です。":"12月はヘッドコンディショニング極の修了が必要です。").join("");
    const [g,p]=ratesFor(n);
    const sum=rate=>sample.reduce((s,r)=>s+discounted(r.amount,rate),0);
    const gen=sum(g),mem=sum(p),fee=c.pro*12,gap=gen-mem-fee;
    all("#pro-pair [data-count]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.count)===n)));
    const monthsText=n>4?"":("（"+pairMonths.join("・")+"月）");
    el("pair-names").textContent=personal?(preview?"診断の試算・未保存　":"選択中の")+n+"講座"+monthsText+(restricted?" ※条件あり":""):"例　"+label+(n>1?"を同時申込":"を受講");
    if(!personal&&n===3)el("pair-names").replaceChildren(...["例　3月 足と歩行","6月 膝とスクワット","9月 関節調整"].map(t=>node("span",t)),node("span",label));
    el("pair-gap").classList.toggle("negative46",gap<0);
    el("pair-gap").dataset.net=String(gap);
    zeroTuition63={gen,mem,restricted};showZero63();
    el("general66").textContent=money(gen);
    el("member66").textContent=money(mem+fee);
    el("regular66").textContent=money(mem+c.regular*12);
    el("example-fee43").textContent=money(fee);
    el("example-total43").textContent=money(mem+fee);
    el("gen-label").textContent="一般（"+g+"%OFF）";
    el("mem-label").textContent="PRO会員（"+p+"%OFF）";
    el("example-general").textContent=money(gen);
    el("example-member").textContent=money(mem);
    el("tuition-save").textContent="新春は月額"+money(c.pro)+"、通常は月額"+money(c.regular)+"。どちらも会費12か月分を含みます。";
    const outcome=node("strong",gap===0?"一般とPROは同額":"PROは一般より");
    if(gap)outcome.append(node("b",money(Math.abs(gap))),gap>0?"お得":"高くなります");
    el("pair-gap").replaceChildren(outcome);
    if(personal&&restricted)el("pair-gap").append(node("small","修了条件を満たした場合の試算です。"));
    el("pair-detail").textContent=sample.map(r=>r.checkbox.value+"月　"+r.name+"　"+money(r.amount)).join("\n");
    el("pair-math").textContent="通常受講料 "+money(sum(0))+"（税込）\n新春の一般価格 "+money(gen)+"\nPRO会員価格 "+money(mem)+"\n会費 "+money(c.pro)+" × 12か月 ＝ "+money(fee)+"\nPROの総額 "+money(mem+fee)+"\n"+(n>1?n+"講座同時申込の例。":"")+"会費は月ごとの自動更新です。";
    el("try-head").textContent=preview&&currentSet().length?"今の候補をこの"+n+"講座に変更して比較する":currentSet().length?"選択中の"+currentSet().length+"講座を会費込みで比較する":"この"+n+"講座を選んで料金を比較する";
  }
  all("#pro-pair [data-count]").forEach(b=>b.addEventListener("click",()=>updateExample(Number(b.dataset.count))));
  all("#dues-timing a,#pair-join").forEach(link=>link.addEventListener("click",e=>{
    updateSchedule();
    if(intentFor(pro)==="apply"){e.preventDefault();launch("pro")}
  }));
  function revealPro(){
    const closed=isEnded(pro,lastDate);
    el("member-example").hidden=closed||isEnded(annual,lastDate);
    el("pro-resources-note").textContent=closed
      ?"新春月額の受付は終了しました。年間講座のお申し込みは入会とは別です。"
      :"12月の入会特典は対象外です。";
    const banner=el("annual-warning");
    banner.hidden=isEnded(annual,lastDate);
    banner.textContent=closed
      ?"PRO会員価格は講座のお申し込み時に会員の方が対象です。"
      :"月額"+money(c.pro)+"での入会は"+range(sub)+"限定。講座受付時の新規入会は月額"+money(c.regular)+"です。";
    const first=pick("#dues input");
    first.nextElementSibling.textContent=(closed?"適用中 ":"新春 ")+money(c.pro);
    el("deadline42").hidden=closed;
    el("pair-join").hidden=closed;el("pair-join").textContent=intentFor(pro)==="apply"?"PROの入会申込へ":"新春の入会条件を見る";
    el("deadline42").textContent="1/"+sub.end+" 23:59（日本時間）までの受付で、後日の決済も対象。継続中は同額で毎月自動更新。";
    el("pro-flow").hidden=false;
    pick("#pro-flow .limit").hidden=closed;
    pick(".themes").hidden=!isEnded(annual,lastDate);
  }
  function showDuesResult(){
    const bill=el("bill");
    const diff=el("comparison").getBoundingClientRect();
    const top=bill.getBoundingClientRect().top;
    // Scroll only as far as needed to show the difference and the fee selector.
    bill.scrollTop=Math.max(0,bill.scrollTop+diff.bottom-top-bill.clientHeight+40);
  }
  function compareDues(e){
    if(isEnded(annual,lastDate)) return;
    e.preventDefault();
    if(e.currentTarget===el("try-head")&&!isEnded(pro,lastDate)){
      months.value="12";pick("#dues input").checked=true;updateMonths();
    }
    if(planPreview&&e.currentTarget===el("try-head")){
      undo=currentSet();planPreview=null;applySet(pairMonths);
    }else if(!currentSet().length)applySet(planPreview?examples[exampleCount][0]:pairMonths);
    else renderTotals();
    el("with-dues").open=true;
    const bill=el("bill");
    bill.focus({preventScroll:true});
    if(window.matchMedia("(min-width:801px)").matches){
      if(e.currentTarget===el("try-head")) el("estimate").scrollIntoView({behavior:"instant",block:"start"});
      showDuesResult();
    } else {
      bill.scrollIntoView({behavior:"instant",block:"start"});
      const goal=isEnded(pro,lastDate)?el("comparison"):el("dues-timing");
      const overflow=goal.getBoundingClientRect().bottom-window.innerHeight+17;
      const maxShift=el("totals").getBoundingClientRect().top-bill.getBoundingClientRect().top;
      if(overflow>0)window.scrollBy({top:Math.min(overflow,Math.max(0,maxShift-60)),behavior:"instant"});
    }
  }
  el("try-head").addEventListener("click",compareDues);
  document.querySelector(".path-prices a").addEventListener("click",compareDues);

  // Only one feature is eligible. The video window does not accept applications.
  function stageFor(today){
    const active=chapters.find(a=>!locked(a)&&a.dataset.start<=today && today<=a.dataset.end);
    if (active) return active.id;
    if(!locked(annual)&&today>=annual.dataset.preview && today<annual.dataset.start) return "video";
    return chapters.every(a=>isEnded(a,today))?"after":"before";
  }
  function foundingNote66(today,final,stage){
    const dateNote=el("cj-date47"),lead=pick(feature("before",".focus-action p"));
    const founded=today>="2027-01-19"&&c.parts?.intro_founded==="1月19日設立を確認済み";
    lead.hidden=today>="2027-01-19";
    dateNote.classList.toggle("confirmed66",founded);
    dateNote.hidden=final||(lead.hidden?!founded:stage==="before");
    if(founded){
      const when=today==="2027-01-19"?"本日、":"1月19日、";
      dateNote.replaceChildren(when,node("span","CONDITIONING JAPAN"),node("span","が誕生しました。"));
    }else if(lead.hidden)dateNote.replaceChildren();
    else dateNote.replaceChildren(...Array.from(lead.childNodes,n=>n.cloneNode(true)));
  }
  function updateSchedule(){
    const now=previewDay?new Date(previewDay+"T12:00:00+09:00"):new Date();
    const parts=Object.fromEntries(jst.formatToParts(now).map(p=>[p.type,p.value]));
    const today=[parts.year,parts.month,parts.day].join("-");
    // Re-evaluate at the next Japanese midnight, and when a sleeping tab returns.
    clearTimeout(midnightTimer);
    const next=Date.parse(today+"T00:00:00+09:00")+86400000;
    if(!previewDay)midnightTimer=setTimeout(updateSchedule,Math.max(150,next-now.getTime()+50));
    if(today===lastDate) return;
    const init=!lastDate;
    const wasClosed=isEnded(pro,lastDate);
    lastDate=today;
    const stage=stageFor(today);
    const closed=isEnded(pro,today);
    const final=isEnded(annual,today);
    if(stage==="after"&&today<annual.dataset.end)write(feature("after",".focus-kicker span:nth-child(2)"),"受付終了");
    all("#spotlight [data-feature]").forEach(band=>{
      band.hidden=band.dataset.feature!==stage;
      if(!band.hidden && band.querySelector("em")){
        band.querySelector("em").textContent=today===el(stage).dataset.end?"本日最終日":"受付中";
      }
    });
    for(const item of items){
      const {start,end,preview}=item.dataset;
      const active=!locked(item)&&start<=today && today<=end;
      const ended=isEnded(item,today);
      const video=preview && stage==="video";
      if(active) item.setAttribute("aria-current","date");
      else item.removeAttribute("aria-current");
      const label=item.querySelector(".ticket-period dt, .hero-offer-caption");
      let tag=label.querySelector(".phase");
      if(active||ended||(video && item.matches(".hero-offer"))){
        if(!tag){tag=document.createElement("span");label.append(tag);}
        tag.className=ended?"phase ended":"phase";
        tag.textContent=ended?(specialOffer(item).state==="full"?"満席":"受付終了"):active?(today===end?"本日最終日":"受付期間中"):"講座紹介期間";
      }else if(tag) tag.remove();
    }
    for(const card of cards){
      const ended=isEnded(card,today);
      const caption=card.querySelector(".hero-offer-note");
      if(!caption.dataset.normal)caption.dataset.normal=caption.textContent;
      card.querySelector(".hero-offer-value").hidden=ended;
      caption.textContent=ended ? (card.matches(".hero-pro")?"通常月額"+money(c.regular):card.matches(".hero-video")?"動画教材を見る":"内容を見る") : caption.dataset.normal;
    }
    el("last-chance").hidden=closed;
    el("pro-ended").hidden=!closed;
    el("savings").hidden=closed;
    pro.querySelector(".calendar-file").hidden=closed;
    el("paths").hidden=final;
    revealPro();
    syncPlan();
    el("dues-timing").hidden=el("pro-window").hidden=closed;
    el("founding-message").hidden=final;
    foundingNote66(today,final,stage);
    displayActions(stage);
    const lineup=document.querySelector(".milestones");
    lineup.hidden=annual.querySelector(".breaks").hidden=final;
    lineup.children[0].classList.toggle("current",stage==="video");
    lineup.children[1].classList.toggle("current",stage===annual.id);
    annual.querySelector(".offer-button").textContent=final?"年間講座の日程を見る":"講座を選んで受講料を比べる";
    el("sale-note").hidden=final;
    el("pick-intro").hidden=final;
    el("bill").hidden=final;
    el("estimate").classList.toggle("ended",final);
    for(const r of subjectRows){
      r.checkbox.disabled=r.checkbox.hidden=r.pair.hidden=r.single.hidden=final;
      r.cost.hidden=false;
    }
    if(init||wasClosed!==closed){
      const radio=all("#dues input")[closed?1:0];
      radio.checked=true;
    }
    if(closed) el("conditions").textContent="月額"+money(c.pro)+"は適用中の方のみです。新規入会は月額"+money(c.regular)+"です。月数は試算用で、会費は毎月自動更新です。通常の割引より新春割引を優先します。";
    if(final){
      for(const r of subjectRows) r.checkbox.checked=false;
      undo=null;
    }
    if(el("course-dialog").open) showLessonState();
    updateMonths();
    renderTotals();
  }
  el("with-dues").addEventListener("toggle",()=>{
    if (el("with-dues").open && window.matchMedia("(min-width:801px)").matches){
      showDuesResult();
    }
  });
  // Both views use the same inputs so that pricing and the current selection stay in sync.
  const list=document.querySelector(".months");
  const jumps=el("jump-course");
  const toolbar=document.querySelector(".catalog-tools");
  const entries=all(".lessons li, .january");
  const days63=[0,0,2,1,2,2,1,3,2,2,2,1,2];
  let duration63=0;
  function matches63(month){return !duration63||days63[Number(month)]===duration63}
  function order63(goal){return routes41[goal].order.filter(matches63)}
  function notes63(){
    const allIds=currentSet(),other=allIds.filter(m=>!matches63(m));
    const count=subjectRows.filter(r=>matches63(r.checkbox.value)).length;
    const msg=other.length?"絞り込みで非表示の"+other.join("・")+"月も、選択と合計に含まれています。":"";
    el("ny-days-count").textContent=(duration63?"新春対象の"+count+"講座を表示。":"新春対象11講座と、対象外の1月を表示。")+msg;
    el("ny-day-note").hidden=!other.length;
    el("ny-day-note").textContent=msg;
  }
  function setDays63(value){
    duration63=Number(value);
    for(const id of ["ny-days","ny-plan-days"])el(id).value=String(duration63);
    for(const row of entries)row.hidden=!matches63(row.id.slice(7));
    notes63();
    const cur=currentRows();
    updateExtras(cur,...ratesFor(cur.length));
    plan42=null;
    answers42=guide.open?answers42.slice(0,1):[];
    step42=answers42.length;
    if(guide.open)renderQuestion42(step42);
  }
  for(const id of ["ny-days","ny-plan-days"])el(id).addEventListener("change",e=>setDays63(e.target.value));
  el("ny-filter").hidden=false;
  toolbar.hidden=false;
  function display(compact){
    el("pick-intro").textContent=compact?"受講したい講座にチェックを入れてください。":"講座名をタップすると、内容と受講料が開きます。";
    const edge=toolbar.getBoundingClientRect().bottom;
    const visible=entries.find(row=>!row.hidden&&row.getBoundingClientRect().bottom>edge+35);
    const before=visible?.getBoundingClientRect().top;
    list.classList.toggle("compact",compact);
    el("story-mode").setAttribute("aria-pressed",String(!compact));
    el("list-mode").setAttribute("aria-pressed",String(compact));
    if(!visible || visible===entries[0] && before>=edge) return;
    // Keep the same lesson under the toolbar when the list changes height.
    const offset=visible.getBoundingClientRect().top-Math.max(before,edge+10);
    window.scrollBy({top:offset,behavior:"instant"});
  }
  el("story-mode").addEventListener("click",()=>display(false));
  el("list-mode").addEventListener("click",()=>display(true));
  jumps.addEventListener("change",()=>{
    if(!jumps.value) return;
    const row=el(jumps.value);
    jumps.selectedIndex=0;
    expandLesson42(row);
    row.focus({preventScroll:true});
    row.scrollIntoView({behavior:"instant",block:"start"});
  });

  // Show curriculum locally first. The ordinary enrolment pages have independent deadlines.
  const dialog=el("course-dialog");
  let viewed=null;
  function showLessonState(){
    const sale=!!viewed.checkbox && !isEnded(annual,lastDate);
    el("dialog-enrol").hidden=el("dialog-add").hidden=!sale;
    el("dialog-source").hidden=sale;
    el("dialog-season").textContent=sale?"新春先行受付　"+range(lessons):viewed.checkbox?"年間セミナー":"1月開催・新春割引対象外";
    el("dialog-add").textContent=viewed.checkbox?.checked?"選択中の講座に戻る":"この講座を選ぶ";
    route(el("lesson-direct"),intentFor(annual)==="apply");
    el("lesson-direct").textContent=lastDate<annual.dataset.start?notify:viewed.checkbox?.checked?"選択中の講座を申し込む":currentSet().length?"この講座も追加して申込フォームへ":"この講座の申込フォームへ";
  }
  if(typeof dialog.showModal==="function") for(const entry of entries){
    const open=entry.querySelector(".lesson-open");
    const original=entry.querySelector(".lesson-copy a");
    open.hidden=false;
    original.hidden=true;
    open.addEventListener("click",()=>{
      const t=entry.querySelector("template").content;
      const need=entry.querySelector(".prereq");
      viewed={entry,checkbox:entry.querySelector("input")};
      el("dialog-title").textContent=entry.querySelector(".course-meta strong").textContent;
      el("dialog-date").textContent=entry.querySelector("time").textContent+"　"+entry.querySelector(".course-day > span").textContent;
      el("dialog-hour").textContent=t.querySelector("span").textContent;
      el("dialog-need").hidden=!need;
      el("dialog-need").textContent=need?.textContent||"";
      el("dialog-steps").replaceChildren(t.querySelector("ol").cloneNode(true));
      el("dialog-source").href=original.href;
      showLessonState();
      dialog.showModal();
      dialog.scrollTop=0;
    });
  }
  el("dialog-close").addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",e=>{
    if(e.target!==dialog) return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
  el("dialog-add").addEventListener("click",()=>{
    if(!viewed.checkbox || isEnded(annual,lastDate))return;
    if(!viewed.checkbox.checked){
      undo=null;
      viewed.checkbox.checked=true;
      renderTotals();
    }
    dialog.close();
    viewed.checkbox.focus({preventScroll:true});
    const y=viewed.checkbox.getBoundingClientRect().bottom;
    if(y>innerHeight-95 || y<150)viewed.checkbox.scrollIntoView({block:"center",behavior:"instant"});
  });


  // Only authenticated editor previews provide a simulated date; they cannot submit.
  const previewDay=editorPreview&&/^2027-01-(?:0[1-9]|[12][0-9]|3[01])$/.test(clock)?clock:"";
  const modal=el("signup-form"), form=el("cj-apply");
  const labels={"special":"動画教材 Special Test","okinawa":"沖縄リトリート","pro":"PRO members","seminars-video":"年間セミナー"};
  const actions={special:specialCheckout?"教材を選んで購入する":"教材を選んで申し込む",okinawa:"沖縄リトリートに申し込む",pro:"月額"+money(c.pro)+"で入会を申し込む","seminars-video":"選んだ講座を申し込む"};
  const newsletter="https://c-japan.jp/newsletter/";
  const notify="無料メルマガと特典を見る";
  function route(link,open){
    if(link.tagName==="A")link.href=open?"#apply":newsletter;
    if(open)link.setAttribute("aria-haspopup","dialog");
    else link.removeAttribute("aria-haspopup");
  }
  const dayLabel=d=>Number(d.slice(5,7))+"/"+Number(d.slice(8));
  const dates=art=>art.dataset.start===art.dataset.end?dayLabel(art.dataset.start):dayLabel(art.dataset.start)+"〜"+dayLabel(art.dataset.end);
  const node=(type,value)=>{const n=document.createElement(type);n.textContent=value;return n};
  const currentRows=()=>subjectRows.filter(r=>r.checkbox.checked);
  const intentFor=art=>isEnded(art,lastDate)?"ended":lastDate<art.dataset.start?"notify":"apply";
  let draft=null,pending=false,previous=null;
  if(editorPreview){
    el("demo-banner").hidden=false;
    el("demo-banner").textContent=(previewDay?dayLabel(previewDay):"今日")+"の表示見本　送信・保存なし";
    el("demo-note").hidden=false;
  }

  function updateExtras(selected,gRate,pRate){
    const n=selected.length;
    const active=intentFor(annual)==="apply";
    const f=el("float-count");
    f.setAttribute("aria-label",n+"講座の受講料の内訳を確認する");
    el("floating-apply").hidden=!active;
    el("float-count").dataset.brief=n+"講座";
    route(el("annual-form"),active);route(el("seminar-shortcut"),active);
    el("annual-form").textContent=active?(n?n+"講座の申込フォームへ":"受けたい講座を選ぶ"):notify;
    el("seminar-shortcut").hidden=isEnded(annual,lastDate)||(active&&!n);
    el("seminar-shortcut").textContent=active?actions[annual.id]:notify;
    const box=el("bundle-note");
    box.replaceChildren();
    box.hidden=true;
    if(n!==3)return;
    const sum=rate=>selected.reduce((a,r)=>a+discounted(r.amount,rate),0);
    const nextRates=ratesFor(4);
    const options=subjectRows.filter(r=>matches63(r.checkbox.value)&&!r.checkbox.checked&&!["10","12"].includes(r.checkbox.value)).map(r=>({
      row:r, delta:[gRate,pRate].map((rate,i)=>sum(nextRates[i])+discounted(r.amount,nextRates[i])-sum(rate))
    })).filter(o=>o.delta[0]<0||o.delta[1]<0).sort((a,b)=>a.row.amount-b.row.amount);
    if(!options.length)return;
    const {row,delta}=options[0],m=row.checkbox.value;
    const describe=d=>d===0?"同額です":money(Math.abs(d))+(d<0?"下がります":"上がります");
    box.hidden=false;
    const label=node("a",m+"月 "+row.name+"の内容を見る");
    label.href="#lesson-"+m;
    box.append(node("strong",m+"月を加えると、4講座分の割引率が適用されます。"),
      node("p","今の3講座の合計と比べて、一般は"+describe(delta[0])+"。PRO会員は"+describe(delta[1])+"。"),label);
  }
  const sticky=pick(".top .signup");
  function contextAction(){
    if(!lastDate||!sticky.hasAttribute("data-launch"))return;
    const line=Math.min(innerHeight*0.30,204);
    let here=chapters.find(x=>{const r=x.getBoundingClientRect();return r.top<=line&&r.bottom>line});
    const catalog=el("annual").getBoundingClientRect();
    if(catalog.top<=line && catalog.bottom>line)here=annual;
    if(!here||intentFor(here)==="ended")here=chapters.find(c=>intentFor(c)==="apply");
    const open=here&&intentFor(here)==="apply";
    const target=open?here.id:"newsletter";
    const title=open?actions[target]:notify;
    if(sticky.dataset.launch!==target||sticky.getAttribute("aria-label")!==title){
      sticky.textContent=open?({pro:"PRO申込",special:"教材申込",okinawa:"沖縄申込","seminars-video":"講座申込"})[target]:"メルマガ";
      sticky.dataset.launch=target;
      sticky.setAttribute("aria-label",title);
      route(sticky,open);
    }
  }
  let scrollQueued=false;
  function queueHeader(){
    if(!scrollQueued){scrollQueued=true;requestAnimationFrame(()=>{scrollQueued=false;contextAction()})}
  }
  window.addEventListener("scroll",queueHeader,{passive:true});
  window.addEventListener("resize",queueHeader,{passive:true});
  window.addEventListener("load",queueHeader);
  function displayActions(stage){
    const active=chapters.find(c=>intentFor(c)==="apply");
    const ended=stage==="after",cta=document.querySelector(".top .signup");
    cta.textContent=ended?"イベント":active?"申し込む":"受付案内";
    cta.href=ended?"#event":"#apply";
    if(ended){delete cta.dataset.launch;cta.removeAttribute("aria-haspopup");}
    else cta.dataset.launch="menu";
    if(ended)cta.removeAttribute("aria-label");
    else {contextAction();queueHeader()}
    for(const art of chapters){
      const status=intentFor(art),open=status==="apply",id=art.id;
      const button=art.querySelector(".offer-button[data-launch]");
      if(button){route(button,open);button.hidden=status==="ended";button.textContent=open?actions[id]:notify}
      const caption=document.querySelector('[data-caption="'+id+'"]');
      caption.hidden=status==="ended";
      caption.textContent=open?(id==="special"&&specialCheckout?"内容を確認後、Stripeの決済画面に進みます。":art===pro?"24時間以内に決済案内をメールでお届けします。":"受付後24時間以内に、メールでお支払いをご案内します。"):
        dayLabel(art.dataset.start)+(art===pro?"から別途、入会申込が必要です。":"受付開始。お申し込みは受付期間中にこのページから。");
      if(id==="special"){
        el("fresh-pick").hidden=!open;
        el("ny-pair-link").hidden=open||status==="ended";
        el("ny-six-saving").hidden=delta63<=0||status==="ended";
        el("fresh-title").hidden=open;
        el("fresh-price").hidden=status==="ended";
      }
      if(id==="okinawa"){
        el("trip-finish").hidden=status!=="ended";
        el("trip-finish").textContent=sale.okinawa.state==="full"?"沖縄リトリートは満席です。":"沖縄リトリートの新春受付は終了しました。";
      }
    }
    el("entry-guide").hidden=el("apply").hidden=ended;
    el("next49").hidden=stage!=="okinawa"||isEnded(pro,lastDate)||isEnded(annual,lastDate);
    const text=active?(active===annual?"講座を選んで申し込む":actions[active.id]):notify;
    const headline=active?labels[active.id]+"　"+dayLabel(active.dataset.end)+"まで":stage==="video"?"年間セミナーは1/"+lessons.start+"から":"初回の問診、何から聞きますか？";
    const copy=active?.id==="special"&&specialCheckout?"教材と合計金額を確認して、そのままStripeでお支払いいただけます。":active===pro?deadline+"までの申込受付で、後日の決済でも月額"+money(c.pro)+"に。お支払いはメールでご案内します。":active?"このページでお申し込みいただけます。お支払い方法は受付後にメールでご案内します。":stage==="video"?"無料メルマガで受付開始をお知らせします。ご登録済みの方は再登録不要です。":"初回15分の問診・肩・腰・姿勢のPDF4冊と、受付のお知らせを無料メルマガでお届けします。";
    el("routes-title").textContent=el("closing-title").textContent=headline;
    el("route-caption").textContent=el("closing-copy").textContent=copy;
    for(const id of ["primary-action","closing-action"]){
      el(id).dataset.launch=active?.id||"newsletter";
      route(el(id),!!active);
      el(id).textContent=stage==="video"?notify:text;
    }
    el("pick-intro").textContent=list.classList.contains("compact")?"受講したい講座にチェックを入れてください。":"講座名をタップすると、内容と受講料が開きます。";
    if(modal.open&&!pending&&draft&&intentFor(draft.art)!==draft.intent)expired();
  }
  function enterStep(name,section,title){
    for(const id of ["cj-apply","entry-done"])el(id).hidden=id!==section;
    el("entry-step").textContent=name;
    if(section==="cj-apply"&&draft?.art.id==="special"&&!el("entry-input").hidden)stickyPrice46();
    el("entry-title").textContent=title;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    el("entry-title").focus({preventScroll:true});
  }
  // Only link to the next relevant offer after the receipt and payment instructions.
  function receiptNext(id,product){
    const area=el("after46");
    area.replaceChildren();area.hidden=true;
    let target,caption,action;
    if((id==="special"||id==="okinawa")&&!isEnded(pro,lastDate)){
      target=pro;
      caption=range(sub)+"　PRO members 新春入会";
      action="月額"+money(c.pro)+"の入会条件を見る";
      if(id==="special"&&product?.lines.length){
        const side=product.lines.every(t=>t.code.startsWith("upper-"))?"shoulder":product.lines.every(t=>t.code.startsWith("lower-"))?"foot":null;
        target=el(side?"pro-"+side+"46":"learn42");
        action=side==="shoulder"?"肩の動きを学べるPROの講座例を見る":side==="foot"?"足の動きを学べるPROの講座例を見る":"肩と足を学べるPROの講座例を見る";
      }
    }else if(id==="pro"&&!isEnded(annual,lastDate)){
      const n=currentRows().length;
      target=el(n?"bill":"paths");
      caption=range(lessons)+"　年間セミナー先行受付";
      action=n?"候補の"+n+"講座と受講料を確認する":"受けたい講座を探す";
    }else if(id==="seminars-video"){
      target=el("event");
      caption="4月24日（土）　東京・渋谷";
      action="設立記念イベントの予告を見る";
    }
    if(!target)return;
    const next=node("button",action);
    next.className="minor";next.type="button";
    next.addEventListener("click",()=>{
      updateSchedule();
      if(target.hidden||(id==="special"&&isEnded(pro,lastDate))){area.hidden=true;return}
      if(id==="special")el("pro-library46").open=true;
      modal.close();
      if(!target.hasAttribute("tabindex"))target.tabIndex=-1;
      directTo(target);
    });
    const intro=node("p",caption);
    if(id==="special"||id==="okinawa"){
      intro.append(document.createElement("br"),id==="special"?"評価の学びを月2回の勉強会で深める。":"運動後のケアを会員動画で学ぶ。");
    }
    area.append(intro,next);area.hidden=false;
  }
  function expired(){
    el("after46").hidden=true;
    draft=null;el("receipt-help").hidden=true;
    enterStep("新春初売り 2027","entry-done","受付状況が変わりました");
    el("receipt-text").textContent="この内容は送信されていません。";
    el("next-step").textContent="ページを更新し、最新の受付状況をご確認ください。";
  }
  function fieldOn(id,on){
    const area=el(id);area.hidden=!on;
    area.querySelectorAll("input").forEach(r=>{r.disabled=!on;r.required=on&&r.type!=="checkbox"});
  }
  function valueOf(key){return String(new FormData(form).get(key)||"").trim()}
  // Every shortcut edits the same six checkboxes. A set never adds extra items.
  const singles=materials.filter(p=>p.tier==="specialSingle");
  const held52=selection52(singles.map(x=>x.code),editorPreview);
  const itemInputs=new Map();
  for(const [side,title] of [["upper","上肢編"],["lower","下肢編"]]){
    const group=node("div","");
    group.className="unit46";
    group.setAttribute("role","group");
    group.setAttribute("aria-label",title);
    el("choice-"+side).textContent=money(c.specialTriple);
    const heading=node("div","");
    heading.append(node("strong",title));group.append(heading);
    for(const p of singles.filter(p=>p.code.startsWith(side+"-"))){
      const input=node("input",""),label=node("label","");
      input.type="checkbox";input.name="stPart";input.value=p.code;
      const fresh=newItems.has(p.code);
      input.setAttribute("aria-label",p.label+(fresh?" 新作":""));
      label.append(input,node("span",p.label.split("｜")[1]));
      if(fresh)label.append(node("em","新作"));
      itemInputs.set(p.code,input);
      group.append(label);
    }
    el("st-parts").append(group);
  }
  const packButtons=all("#material-choice [data-pack]");
  function packParts(group){
    return singles.filter(p=>group==="all"||(group==="new"?newItems.has(p.code):p.code.startsWith(group+"-"))).map(p=>itemInputs.get(p.code));
  }
  function refreshPacks(){
    const complete=packParts("all").every(input=>input.checked);
    const upper=packParts("upper").every(input=>input.checked);
    for(const b of packButtons){
      const key=b.dataset.pack, group=packParts(key);
      b.setAttribute("aria-pressed",String(group.every(input=>input.checked)));
      // Included titles are still toggles, never a second charge.
      const includedIn66=complete&&key!=="all"?"全6本に含む":upper&&key==="new"?"上肢3本に含む":"";
      const label=b.querySelector("b");
      if(!label.dataset.price)label.dataset.price=label.textContent;
      b.dataset.included=String(!!includedIn66);
      label.textContent=includedIn66||label.dataset.price;
    }
  }
  for(const b of packButtons)b.addEventListener("click",()=>{
    const group=packParts(b.dataset.pack),check=!group.every(input=>input.checked);
    group.forEach(input=>input.checked=check);
    changePrice();
  });
  function chosenMaterial(){
    const items=singles.filter(p=>itemInputs.get(p.code).checked);
    if(!items.length)return null;
    const byCode=code=>materials.find(p=>p.code===code);
    const lines=items.length===6?[byCode("complete")]:["upper","lower"].flatMap(side=>{
      const chosen=items.filter(p=>p.code.startsWith(side+"-"));
      return chosen.length===3?[byCode(side+"-set")]:chosen;
    });
    return {
      code:lines.length===1?lines[0].code:items.map(p=>p.code),
      price:lines.reduce((sum,p)=>sum+c[p.tier],0),
      label:lines.map(p=>p.label).join("\n"),
      newCount:items.filter(p=>newItems.has(p.code)).length,
      count:items.length,lines
    };
  }
  function priceLines(choice){
    const rows=[];
    for(const tier of ["specialComplete","specialTriple","specialSingle"]){
      const n=choice.lines.filter(p=>p.tier===tier).length;
      if(!n)continue;
      const name=tier==="specialSingle"?"単品"+n+"本":tier==="specialTriple"?"3本セット":"全6本セット";
      rows.push(name+(cuts[tier]?" "+cuts[tier]:"")+(choice.lines.some(line=>line.tier!==tier)?"　"+money(n*c[tier]):""));
    }
    return rows.join("\n");
  }
  function priceFor(){
    if(draft.intent!=="apply")return null;
    if(draft.art===pro)return c.pro;
    if(draft.art.id==="okinawa")return okPrice;
    if(draft.art.id==="special"){const choice=chosenMaterial();return choice?choice.price:null}
    if(draft.art!==annual||!valueOf("member"))return null;
    const rate=ratesFor(draft.rows.length)[valueOf("member")==="一般"?0:1];
    return draft.rows.reduce((a,r)=>a+discounted(r.amount,rate),0);
  }
  function stickyPrice46(){
    const choice=chosenMaterial();
    el("entry-step").textContent=choice?choice.count+"本　"+money(choice.price)+"（税込）":"お申し込み　1 / 2";
  }
  function changePrice(){
    const amount=priceFor();
    const selectedST=draft.art.id==="special"&&draft.intent==="apply"?chosenMaterial():null;
    if(draft.art.id==="special"){
      refreshPacks();
      stickyPrice46();
      el("st-explain").textContent=selectedST?priceLines(selectedST):"上肢・下肢の各3本、全6本にはセット価格を自動で適用します。";
      el("st-error46").hidden=true;
    }
    if(selectedST){
      const codes52=singles.filter(x=>itemInputs.get(x.code).checked).map(x=>x.code);
      held52.write(codes52);
      offer52(el("formUpgrade52"),codes52,c,()=>{
        itemInputs.get("upper-test").checked=true;
        changePrice();
        if(!el("st-ready").hidden){
          el("st-ready-text").textContent=chosenMaterial().label;
          el("entry-summary").textContent="選択した教材　3本";
        }
        el("entry-check").focus({preventScroll:true});
      },money,editorPreview);
    }else{
      el("formUpgrade52").hidden=true;
      if(draft.art.id==="special")held52.write([]);
    }
    el("new-status").hidden=!selectedST?.newCount;
    el("new-status").textContent=materialInfo(selectedST);
    el("form-total").hidden=amount===null||draft.art===pro;
    if(selectedST)el("form-total").replaceChildren(node("span",selectedST.count+"本合計（税込）"),node("strong",money(amount)));
    else if(amount!==null)el("form-total").textContent=draft.art!==annual?"お支払い額　"+money(amount)+"（税込）":"受講料の目安　"+money(amount)+"（税込・会費別）";
  }
  form.addEventListener("change",e=>{
    if(["stPart","member"].includes(e.target.name))changePrice();
  });
  function validateMaterial(){
    if(draft.art.id!=="special"||chosenMaterial())return true;
    const error=el("st-error46");
    error.hidden=false;
    itemInputs.values().next().value.focus({preventScroll:true});
    el("material-choice").scrollIntoView({behavior:"instant",block:"start"});
    return false;
  }
  el("entry-check").addEventListener("click",e=>{if(!validateMaterial())e.preventDefault()});
  function editForm(){
    form.querySelector("#entry-input").hidden=false;
    el("entry-review").hidden=el("entry-error").hidden=true;
    const applying=draft.intent==="apply";
    enterStep("お申し込み　1 / 2","cj-apply",labels[draft.art.id]);
  }
  function selectLessons(){
    if(modal.open)modal.close();
    el("paths").scrollIntoView({block:"start",behavior:"instant"});
    el("quick-plans").querySelector("summary").focus({preventScroll:true});
  }
  const requestEntry=(data,signal)=>fetch(form.action,{method:"POST",headers:{"Content-Type":"application/json","X-CJ-Form":"2027"},
    credentials:"same-origin",body:JSON.stringify(data),signal,redirect:"error"});
  let connection;
  async function checkConnection(id){
    if(editorPreview||location.origin!=="https://c-japan.jp")return;
    const offline=el("form-offline");
    el("form-alternative").href="https://cj-new-year-2027.betterbracelet129.chatgpt.site/?entry="+encodeURIComponent(id)+"#"+id;
    if(form.dataset.connection==="ready")return;
    connection?.abort();
    const controller=connection=new AbortController(), timer=setTimeout(()=>controller.abort(),10000);
    form.dataset.connection="checking";
    offline.hidden=true;
    try{
      const res=await requestEntry({action:"availability"},controller.signal);
      if(!res.ok||(await res.json()).ready!==true)throw new Error();
      if(connection===controller)form.dataset.connection="ready";
    }catch{
      if(connection===controller){offline.hidden=false;form.dataset.connection="unavailable";}
    }finally{clearTimeout(timer);}
  }
  function candidateNote(){
    if(!currentSet().length||isEnded(annual,lastDate))return "";
    const when="講座は"+range(lessons)+"に別途お申し込みください。";
    const which=currentSet().join("・")+"月";
    if(editorPreview)return "表示見本　受講候補は"+which+"（保存なし）。"+when;
    return (savedChoices?which+"の受講候補をこのブラウザに保存しました。":which+"の受講候補を保存できません。講座名をお控えください。")+when;
  }
  el("fresh-pick").addEventListener("click",()=>launch("special","new"));
  el("st-adjust").onclick=()=>{
    el("st-ready").hidden=true;el("material-choice").hidden=false;el("entry-summary").textContent="単品は1本"+money(c.specialSingle)+"（税込）";
    el("material-choice").scrollIntoView({block:"nearest"});
  };
  function launch(id,preset){
    updateSchedule();
    if(id==="newsletter")return;
    const art=el(id),intent=intentFor(art), apply=intent==="apply",sem=art===annual;
    if(intent!=="apply"){
      if(!editorPreview)art.scrollIntoView({block:"start"});
      return;
    }
    const rows=sem?currentRows():[];
    if(apply&&sem&&!rows.length){selectLessons();return;}
    if(previous?.art!==art||previous?.intent!==intent)form.reset();
    el("entry-check").textContent=id==="special"&&specialCheckout?"教材とお支払い額を確認する":"入力内容を確認する";
    if(id==="special"&&!preset){
      const last=held52.read();
      for(const [code,input] of itemInputs)input.checked=last.includes(code);
    }
    if(id==="special"&&preset==="new"){
      for(const [code,input] of itemInputs)input.checked=newItems.has(code);
    }
    el("st-ready").hidden=true;
    const picks=new URLSearchParams(location.search);
    const requested=(picks.get("pick")||"").split(",");
    const loaded=id==="special"&&preset==="catalog"&&requested.length<=6&&
      requested.every(code=>itemInputs.has(code))&&new Set(requested).size===requested.length;
    if(loaded)for(const [code,input] of itemInputs)input.checked=requested.includes(code);
    previous=draft={art,intent,rows};
    el("offer-dates").textContent="受付期間　"+dates(art);
    const desc={
      special:"単品は1本"+money(c.specialSingle)+"（税込）",
      okinawa:"4/2〜4/4　沖縄開催・2泊3日",
      pro:"月額"+money(c.pro)+"（税込）・毎月自動更新",
      "seminars-video":rows.length?"選択した"+rows.length+"講座":"新春先行受付"
    };
    el("entry-summary").textContent=desc[id];
    modal.classList.toggle("st-order46",id==="special");
    const note=el("entry-saved44");
    note.textContent=id==="pro"?candidateNote():"";
    if(note.textContent&&!isEnded(pro,lastDate)){
      const diff=Number(el("pair-gap").dataset.net);
      note.textContent+="\n受講料と新春会費12か月分の合計は、"+(diff<0?"一般より"+money(-diff)+"高くなります":annualComparison(diff)+"です")+"（試算）。";
      if(zeroTuition63&&!zeroQuote63(zeroInput63.value,c.pro,0,0).hint)note.textContent+="\n"+zeroSummary(zeroTuition63.gen,zeroTuition63.mem,c.pro);
    }
    note.hidden=!note.textContent;
    const cond={
      special:specialCheckout?"内容を確認後、Stripeでお支払いください。入金確認後、視聴方法をメールでご案内します。":"お支払いは受付後のメールでご案内します。",
      okinawa:"全員一律 "+money(okPrice)+"（税込・"+c.okinawaRate+"%OFF）。ZERO有料会員の追加割引はありません。航空券・現地交通・宿泊・食事は別途です。",
      pro:deadline+"までに申込受付が完了すれば、後日の決済でもこの月額を適用します。"+pay+" 継続中は同じ月額です。退会は次回決済日の7日前までにメールでご連絡ください。お支払い済みの月の返金はありません。",
      "seminars-video":priority+"会員資格と受講条件の確認後に金額をご案内します。"+(rows.some(r=>r.checkbox.value==="7")?"7月合宿の交通・宿泊・食費は別途です。":"")
    };
    el("entry-policy").textContent=cond[id];
    if(id==="pro"){
      const termsLink=node("a","自動更新・退会・お支払いの条件");
      termsLink.href="/pro-members/legal/";termsLink.target="_blank";termsLink.rel="noopener noreferrer";termsLink.style.textDecoration="underline";
      el("entry-policy").append(document.createElement("br"),termsLink);
    }
    if(id==="pro")el("entry-policy").append(document.createElement("br"),node("strong","ZERO MEMBERSの方へ　"),transfer);
    if(id==="okinawa"){
      const policy=node("a","参加条件・キャンセル規定を確認する");
      policy.href="https://c-japan.jp/retreat/okinawa/legal/#terms";
      policy.target="_blank";policy.rel="noopener noreferrer";policy.style.textDecoration="underline";
      el("entry-policy").append(document.createElement("br"),policy);
    }
    el("course-list").hidden=!rows.length;
    el("form-picks").replaceChildren(...rows.map(r=>{
      const row=r.checkbox.closest("li"),li=node("li","");
      li.append(node("strong",r.name),node("span",row.querySelector("time").textContent+"　"+row.querySelector(".course-day > span").textContent));return li;
    }));
    fieldOn("name-row",apply);fieldOn("member-choice",apply&&sem);
    fieldOn("material-choice",apply&&id==="special");
    const eligibility=el("eligibility");eligibility.replaceChildren();
    if(apply&&sem)for(const r of rows){
      const m=r.checkbox.value;if(m!=="10"&&m!=="12")continue;
      const f=node("fieldset",""),legend=(m==="10"?"関節調整法 BASIC":"ヘッドコンディショニング極")+"の修了状況";
      f.append(node("legend",legend));const options=node("div","");options.className="radio-options";
      for(const val of ["修了済み","未修了・要確認"]){
        const l=node("label",""),radio=node("input","");radio.type="radio";radio.name="prior"+m;radio.required=true;radio.value=val;l.append(radio,val);options.append(l);
      }
      f.append(options,node("small","未修了の方は、受講や同時申込の可否を事務局からご連絡します。"));eligibility.append(f);
    }
    el("usage-note").textContent=id==="special"&&specialCheckout?"入力情報は受付・決済・視聴案内に使用します。":"入力情報は受付とご連絡に使用します。このフォームでの決済はありません。";
    const privacy=node("a","プライバシーポリシー");
    privacy.href="https://c-japan.jp/privacy/";privacy.target="_blank";privacy.rel="noopener";privacy.style.textDecoration="underline";
    el("usage-note").append(" ",privacy);
    changePrice();
    editForm();
    if(loaded){
      const choice=chosenMaterial();
      if(choice.price===Number(picks.get("quote"))){
        el("st-ready").hidden=false;el("material-choice").hidden=true;
        el("st-ready-text").textContent=choice.label;
        el("entry-summary").textContent="選択した教材　"+choice.count+"本";
      }else showError("教材の金額をもう一度ご確認ください。");
    }
    checkConnection(id);
  }
  all("[data-launch]").forEach(b=>b.addEventListener("click",e=>{
    const old=b.dataset.launch;
    updateSchedule();
    if(b===sticky)contextAction();
    const id=b.dataset.launch;
    if(!id)return;
    if(old!==id){e.preventDefault();if(el(old))el(old).scrollIntoView({block:"start"});return}
    if(id==="newsletter"||intentFor(el(id))==="notify"){
      if(editorPreview)e.preventDefault();
      return;
    }
    e.preventDefault();if(intentFor(el(id))==="apply")launch(id);
  }));
  el("edit-courses").addEventListener("click",selectLessons);
  el("lesson-direct").addEventListener("click",e=>{
    updateSchedule();
    if(intentFor(annual)!=="apply"){if(editorPreview||isEnded(annual,lastDate))e.preventDefault();return;}
    e.preventDefault();
    if(!viewed?.checkbox)return;
    const r=viewed.checkbox;
    dialog.close();
    if(!r.checked){r.checked=true;undo=null;renderTotals()}
    launch(annual.id);
  });
  function closeForm(){if(!pending)modal.close()}
  el("entry-close").addEventListener("click",closeForm);
  el("entry-return").addEventListener("click",closeForm);
  modal.addEventListener("cancel",e=>{if(pending)e.preventDefault()});
  modal.addEventListener("close",()=>{draft=null});
  el("entry-edit").addEventListener("click",editForm);
  function showError(text){
    el("entry-error").textContent=text;
    el("entry-error").hidden=false;
    el("entry-error").scrollIntoView({behavior:"instant",block:"nearest"});
  }
  // Reuse only an opaque retry token for the same cart and buyer within this tab.
  // The server also checks the saved order; no customer fields go into storage.
  async function checkoutRetryId(data){
    if(editorPreview||data.pay!=="stripe")return data.requestId;
    try{
      const bytes=new TextEncoder().encode(JSON.stringify([data.material,data.email.toLowerCase(),data.name,data.price,data.revision]));
      const digest=new Uint8Array(await crypto.subtle.digest("SHA-256",bytes));
      const key="cj.2027.retry."+Array.from(digest,n=>n.toString(16).padStart(2,"0")).join("");
      const last=JSON.parse(sessionStorage.getItem(key)||"null");
      if(last&&/^[a-f0-9-]{36}$/.test(last.id)&&Date.now()-last.date<86400000)return last.id;
      sessionStorage.setItem(key,JSON.stringify({id:data.requestId,date:Date.now()}));
    }catch{}
    return data.requestId;
  }
  function review(){
    const apply=draft.intent==="apply";
    const name=valueOf("name"),email=valueOf("email");
    if(apply&&(!name||/[<>\u0000-\u001f\u007f]/.test(name))){showError("お名前を確認してください。");form.elements.namedItem("name").focus();return}
    if(!/^[^@\s]+@[^@\s.]+(?:\.[^@\s.]+)+$/.test(email)||email.includes("..")||email.startsWith(".")||email.includes(".@")||email.split("@")[0].length>64){showError("メールアドレスを確認してください。");form.elements.namedItem("email").focus();return}
    const data={revision:c.revision,intent:draft.intent,offer:draft.art.id,email,website:valueOf("website"),consent:true};
    const list=el("review-items");list.replaceChildren();
    function item(label,value){list.append(node("dt",label),node("dd",value))}
    if(apply&&draft.art.id==="special"){
      const choice=chosenMaterial();
      if(!choice){validateMaterial();return}
      data.material=choice.code;item("希望教材（"+choice.count+"本）",choice.label);
      list.lastElementChild.className="review46";
      item("料金の内訳",priceLines(choice));
    }
    if(draft.art===annual){
      data.months=draft.rows.map(r=>Number(r.checkbox.value));
      if(apply){
        data.member=valueOf("member");item("会員区分",data.member);
        for(const m of [10,12])if(data.months.includes(m)){
          data["prior"+m]=valueOf("prior"+m);item(m+"月の前提講座",data["prior"+m]);
        }
      }
    }
    if(apply){
      data.name=name;data.price=priceFor();
      if(["special","okinawa"].includes(draft.art.id))item("お支払い額",money(data.price)+"（税込）");
      if(draft.art===pro)item("適用月額",money(data.price)+"（税込・毎月自動更新）");
      if(data.price&&draft.art===annual)item("受講料の目安",money(data.price)+"（税込・会費別）");
      item("お名前",name);
    }
    item("メール",email);
    if(apply&&draft.art.id==="special"&&specialCheckout)data.pay="stripe";
    const payload=JSON.stringify(data);
    if(draft.payload!==payload){draft.payload=payload;draft.data={...data,requestId:crypto.randomUUID()}}
    el("review-note").textContent="送信後に受付番号を発行します。送信時に決済や予約の確定は行いません。";
    if(apply&&draft.art===pro)el("review-note").textContent=deadline+"までの受付完了で、後日決済でも月額"+money(c.pro)+"を適用します。送信時に決済は行いません。初回決済で入会が確定します。";
    if(apply&&draft.art===annual)el("review-note").textContent=priority+"受講条件と金額の確認後にご案内します。送信時に決済や予約の確定は行いません。";
    if(apply&&draft.art.id==="special")el("review-note").textContent=materialInfo(chosenMaterial())+"送信後に受付番号を発行します。視聴にはメールの案内に沿ったお支払いが必要です。";
    el("pre-send").textContent=apply?"お支払いの案内は受付から24時間以内にメールで届きます。":"";
    el("entry-send").textContent=editorPreview?"完了画面を見る（送信なし）":"この内容で申し込む";
    if(data.pay==="stripe"){
      el("review-note").textContent="次のStripe画面で決済を完了すると購入が確定します。予約済みの教材との重複にご注意ください。";
      el("pre-send").textContent="入金確認後、ご入力のメールアドレスに視聴方法をご案内します。";
      el("entry-send").textContent=editorPreview?"決済後の見本を見る（請求なし）":money(data.price)+" のお支払いへ";
    }
    el("entry-input").hidden=el("entry-error").hidden=true;
    el("entry-review").hidden=false;
    enterStep("内容の確認　2 / 2","cj-apply",labels[draft.art.id]);
  }
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    if(!draft||pending)return;
    if(el("entry-review").hidden){review();return}
    if(!draft.data||e.submitter!==el("entry-send"))return;
    if(intentFor(draft.art)!==draft.intent){expired();return}
    const btn=el("entry-send"),label=btn.textContent;
    const applying=draft.intent==="apply",offer=labels[draft.art.id];
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),draft.data.pay==="stripe"?26000:15000);
    try{
      pending=true;el("entry-error").hidden=true;
      el("entry-edit").disabled=btn.disabled=el("entry-close").disabled=true;
      btn.textContent=draft.data.pay==="stripe"?"Stripeに接続中…":"受付中…";
      let receipt="CJ-SAMPLE";
      if(!editorPreview){
        draft.data.requestId=await checkoutRetryId(draft.data);
        const res=await requestEntry(draft.data,controller.signal);
        const result=await res.json();
        if(!res.ok||!/^CJ-[A-F0-9]{12}$/.test(result.receipt)){
          if(result.error==="date"){expired();return}
          if(draft.data.pay==="stripe"&&/^CJ-[A-F0-9]{12}$/.test(result.receipt)){
            const message={processing:"決済の確認中です。再度のお支払いはお控えください。",checkout:"決済画面に接続できませんでした。内容を変えずにもう一度お試しください。",paid:"お支払い済みです。視聴のご案内をお待ちください。",expired:"決済画面の有効期限が切れました。受付番号を添えて事務局にお問い合わせください。"}[result.error];
            if(message){showError("受付番号 "+result.receipt+"　"+message);return}
          }
          const errs={
            changed:"受付内容が更新されました。ページを再読み込みして、最新の受付日程と料金をご確認ください。",
            input:"入力内容を修正してください。メールアドレスは半角でご入力ください。",
            duplicate:"同じメールアドレスで同じ内容の受付があります。変更については、事務局までご連絡ください。",
            price:"金額が変更されました。ページを読み直してご確認ください。",
            limit:"送信が集中しています。時間をおいてお試しください。"
          };
          showError(errs[result.error]||"受付できませんでした。時間をおいて再度お試しください。");return;
        }
        receipt=result.receipt;
        if(draft.data.pay==="stripe"){
          const url=new URL(result.checkoutUrl);
          if(url.origin!=="https://checkout.stripe.com"||url.username||url.password||!url.pathname.startsWith("/c/pay/cs_live_"))throw Error();
          try{sessionStorage.setItem("cj.2027.stripe."+receipt,JSON.stringify({receipt,requestId:draft.data.requestId,url:url.href,date:Date.now(),items:chosenMaterial().label,amount:draft.data.price}))}catch{}
          location.assign(url.href);return;
        }
      }
      const proSent=draft.art===pro,product=applying&&draft.art.id==="special"?chosenMaterial():null;
      const annualSent=draft.art===annual,okinawaSent=draft.art.id==="okinawa";
      const chosen=draft.rows.map(r=>r.checkbox.value+"月　"+r.name).join("\n");
      const bookedPrice=draft.data.price, bookedMember=draft.data.member;
      const completedId=draft.art.id,entryLabel=labels[completedId],formDates=dates(draft.art);
      if(product)held52.write([]);
      form.reset();draft=previous=null;
      if(annualSent&&applying){undo=null;applySet([])}
      enterStep(editorPreview?"送信なしの見本":offer,"entry-done","お申し込みを受け付けました");
      el("receipt-text").textContent=(editorPreview?"受付番号の見本　":"受付番号　")+receipt;
      let details=entryLabel;
      if(!applying)details+="\n受付期間　"+formDates+(chosen?"\n"+chosen:"");
      else if(product)details+="\n"+product.label+"\n"+money(bookedPrice)+"（税込）\n"+materialInfo(product);
      else if(proSent)details+="\n後日の決済でも月額"+money(bookedPrice)+"（税込）を適用します。初回決済で入会が確定します。\n"+transfer+(candidateNote()?"\n"+candidateNote():"");
      else if(okinawaSent)details+="\n4月2〜4日　"+money(bookedPrice)+"（税込・旅費別）\n参加確定のご連絡をお待ちください。";
      else if(annualSent)details+="\n"+chosen+"\n"+bookedMember+"　受講料の目安 "+money(bookedPrice)+"（税込・会費別）\n受講条件の確認後に金額をご案内します。";
      el("next-step").textContent=details;
      el("payment-timing").textContent="受付から24時間以内に、事務局がメールでお支払いをご案内します。届かない場合は迷惑メールフォルダを確認し、受付番号を添えてお問い合わせください。";
      if(product&&editorPreview&&specialCheckout){
        el("entry-title").textContent="決済後の表示見本";
        el("payment-timing").textContent="実際の決済・メール送信はありません。本番では事務局が入金を確認後、視聴方法をメールでご案内します。";
      }
      el("copy-status").textContent="";
      el("receipt-help").hidden=false;
      if(applying)receiptNext(completedId,product);
      pick("#receipt-help .cj-contact").href="mailto:noriatsu3377@gmail.com?subject="+encodeURIComponent("新春初売り　受付番号 "+receipt);
    }catch{showError("受付結果を確認できませんでした。通信を確認し、この画面のままもう一度お試しください。")}
    finally{clearTimeout(timer);pending=false;el("entry-edit").disabled=btn.disabled=el("entry-close").disabled=false;btn.textContent=label;}
  });
  el("copy-receipt").addEventListener("click",async()=>{
    const receipt=["CJ 新春初売り 2027",...["entry-title","receipt-text","next-step","payment-timing"].map(id=>el(id).textContent),"お問い合わせ　noriatsu3377@gmail.com","https://c-japan.jp/newyear/"].join("\n");
    try{
      await navigator.clipboard.writeText(receipt);
      el("copy-status").textContent="コピーしました。メモなどに貼り付けて保存してください。";
    }catch{
      const range=document.createRange();
      range.setStartBefore(el("entry-title"));range.setEndAfter(el("next-step"));
      const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
      el("copy-status").textContent="選択範囲をコピーするか、画面を保存してください。";
    }
  });
  // A suggestion stays separate from the saved choices until the visitor explicitly applies it.
  const routes41=[
    {goal:"姿勢・歩き方を見直す",order:[4,3,6,11]},
    {goal:"施術メニューを増やす",order:[2,8,5,9]},
    {goal:"筋トレの指導を深める",order:[6,7,3,4]},
    {goal:"関節の動きを見極める",order:[9,5,3,4]},
    {goal:"中高年女性の運動を支える",order:[11,4,3,6]}
  ];
  const reasons41={
    2:"施術の最後に取り入れられる、10分のヘッドケア。",
    3:"足の形と歩く姿を見比べ、手技と運動を選ぶ。",
    4:"立ち姿のどこを見て、何を伝えるかを実習。",
    5:"手足のストレッチ前後で、首の動きの変化を追う。",
    6:"スクワットで前ももに偏るときの足裏と膝の見方。",
    7:"足幅やテンポを変え、指導プランを組んで講評を受ける。",
    8:"お腹の張りを訴える方に、触れる前に何を聞くか。",
    9:"しゃがみにくさに関わる関節を一つずつ確かめる。",
    11:"片脚立ちや椅子からの立ち上がりを見て、運動を選ぶ。"
  };
  const questions42=[{title:"現場で、何を変えたいですか？",options:routes41.map(r=>r.goal)},
    {title:"今年は何講座、受けたいですか？",options:["1講座","2講座","3講座","4講座"]}];
  function recommend42([goal, index]){
    const route=routes41[goal],order=order63(goal),primary=order[0];
    if(primary===undefined)return null;
    return {primary,extras:order.slice(1),count:Math.min(order.length,index+1),context:route.goal+"　",reason:reasons41[primary]};
  }

  const guide=el("cj-planner"),cinema=el("cj-player"),film=el("cj-screen");
  const openGuide=all("[data-plan41]");
  let step42=0,answers42=[],plan42=null,filmKind="";
  function directTo(target){
    if(target.matches(".session, .january"))expandLesson42(target);
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"start",behavior:"instant"});
  }
  function renderQuestion42(index){
    step42=index;
    el("plan-progress").textContent=(index+1)+" / 2";
    el("plan-back").hidden=index===0;
    el("plan-result").hidden=true;
    el("plan-questions").hidden=false;
    const q=questions42[index];
    el("plan-question").textContent=q.title;
    const host=el("plan-answers");
    host.replaceChildren();
    const options=index?q.options.slice(0,order63(answers42[0]).length):q.options;
    if(!options.length){
      el("plan-question").textContent="この目的と日数に合うおすすめはありません";
      const reset=node("button","日数の条件を外す"),browse=node("button","この日数の講座一覧を見る");
      reset.type=browse.type="button";
      reset.addEventListener("click",()=>setDays63(0));
      browse.addEventListener("click",()=>{guide.close();directTo(el("ny-filter"))});
      host.append(reset,browse);
    }
    options.forEach((answer,id)=>{
      const btn=node("button",answer);
      btn.type="button";
      btn.setAttribute("aria-pressed",String(answers42[index]===id));
      btn.addEventListener("click",()=>{
        updateSchedule();if(!guide.open)return;
        if(answers42[index]!==id){answers42=answers42.slice(0,index);answers42.push(id)}
        if(index<1){renderQuestion42(index+1);return}
        plan42=recommend42(answers42);
        if(!plan42){renderQuestion42(1);return}
        renderPlan42();
      });
      host.append(btn);
    });
    el("plan-question").focus({preventScroll:true});guide.scrollTop=0;
  }
  function selectedPlan42(){
    const chosen=[String(plan42.primary),...all("#plan-others input:checked").map(x=>x.value)];
    return subjectRows.filter(r=>chosen.includes(r.checkbox.value));
  }
  // A positive value means the dues are more than covered by the tuition difference.
  function annualComparison(net){
    if(!net)return "一般と同額";
    return net>0?"一般より"+money(net)+"お得":"一般料金に＋"+money(-net);
  }
  function perks44(){
    const labels=all("#learn42 p span").map(n=>n.textContent);
    if(labels.join("/") === "147本の講座動画が見放題/月2回のZoom勉強会（録画あり）")
      return "動画147本と月2回のZoom勉強会付き";
    return labels.join("・");
  }
  function planPrices42(){
    const rows=selectedPlan42(), n=rows.length;
    const [g,p]=ratesFor(n);
    const sum=rate=>rows.reduce((s,r)=>s+discounted(r.amount,rate),0);
    const closed=isEnded(pro,lastDate),fee=closed?c.regular:c.pro;
    const gen=sum(g),mem=sum(p),net=gen-mem-fee*12;
    el("plan-trip").hidden=!rows.some(r=>r.checkbox.value==="7");
    el("cost42").replaceChildren(node("small",n+"講座の新春受講料（税込）"),
       costLine("一般",gen,"plan-row"),costLine("PRO会員（会費別）",mem,"plan-row"));
    el("plan-calc").replaceChildren(costLine("月額"+money(fee)+" × 12か月",fee*12,"plan-row"),
      costLine("PRO会費込み",mem+fee*12,"plan-row plan-full"));
    el("plan-basis43").textContent=gen===mem?"受講料は同額":(gen>mem?"PRO":"一般")+"は受講料が"+money(Math.abs(gen-mem))+"お得";
    el("plan-net44").textContent="会費12か月込みで"+(net===0?"一般と同額":"一般より"+money(Math.abs(net))+(net>0?"安い":"高い"));
    el("plan-perks44").textContent=perks44();
    el("plan-benefits").textContent="ZEROは一般受講料と今の会費12か月分で試算。年間セミナーは別途お申し込みください。";
    el("plan-gap").textContent=net===0?"一般とPROは同額です。":(net>0?"PRO":"一般")+"が"+money(Math.abs(net))+"安くなります。";
    const zeroPlan=node("p",zeroSummary(gen,mem,fee));
    zeroPlan.className="ny-zero-plan";
    const prevZero=el("plan-compare").querySelector(".ny-zero-plan");
    if(prevZero)prevZero.remove();
    el("plan-gap").after(zeroPlan);
    el("plan-conditions").textContent=(n>1?"同時申込の":"")+"税込試算です。"+(closed?"新規入会は通常月額で計算。":range(sub)+"の新春入会を想定。")+"講座申込時にPRO会員の方が対象です。会費は毎月自動更新です。";
    const old=currentSet(),same=old.join()===rows.map(r=>r.checkbox.value).join();
    el("plan-commit").textContent=same?"選択した講座の料金表を見る":old.length?"選択をこの"+n+"講座に変更する":"この"+n+"講座を選ぶ";
    el("plan-intent").textContent=range(lessons)+"に別途お申し込みください。";
    if(intentFor(annual)==="apply")el("plan-intent").textContent="次に料金表から申込フォームへ進めます。";
    el("plan-join").hidden=closed;
    const applying=intentFor(pro)==="apply";
    const merge=old.some(id=>!rows.some(r=>r.checkbox.value===id));
    el("plan-join").textContent=applying?(merge?"候補に追加してPRO申込へ":"受講候補を保存してPRO申込へ"):range(sub)+"のPRO入会条件を見る";
    el("plan-result").classList.toggle("can-join44",applying);
    if(applying){
      el("plan-join").setAttribute("aria-haspopup","dialog");
      let prefix="このブラウザに候補を保存します。";
      if(merge){
        const union=subjectRows.filter(r=>old.includes(r.checkbox.value)||rows.includes(r));
        const [gr,pr]=ratesFor(union.length);
        const sums=rate=>union.reduce((v,r)=>v+discounted(r.amount,rate),0);
        prefix="保存中の候補と合わせると"+union.length+"講座。一般は"+money(sums(gr))+"、PROは会費12か月込みで"+money(sums(pr)+fee*12)+"。"+zeroSummary(sums(gr),sums(pr),fee);
      }
      el("plan-intent").textContent=prefix+range(lessons)+"に講座を別途お申し込みください。";
    }else el("plan-join").removeAttribute("aria-haspopup");
  }
  function renderPlan42(){
    step42=3;el("plan-progress").textContent="おすすめの講座";
    el("plan-back").hidden=false;el("plan-questions").hidden=true;el("plan-result").hidden=false;
    const lesson=el("lesson-"+plan42.primary);
    const photo=lesson.querySelector("img").cloneNode();photo.alt="";photo.loading="eager";
    const body=node("div","");
    const dayLabel63=row=>row.querySelector("time").textContent+"　"+row.querySelector(".course-day>span").textContent;
    body.append(node("small",dayLabel63(lesson)),courseTitle42("b",lesson));
    el("plan-main").replaceChildren(photo,body);
    const context=node("span",plan42.context);
    context.className="answer43";
    el("plan-reason").replaceChildren(context,plan42.reason);
    const link=node("button","実習の詳細を見る");
    link.type="button";link.className="inspect42";
    link.addEventListener("click",()=>{
      guide.close();if(list.classList.contains("compact"))display(false);
      directTo(lesson);
    });
    el("plan-reason").append(" ",link);
    const rest=el("plan-others");rest.replaceChildren();
    el("plan-more").hidden=!plan42.extras.length;
    el("plan-more").open=plan42.count>1;el("plan-compare").open=true;
    for(const month of plan42.extras){
      const article=el("lesson-"+month),label=node("label",""),cb=document.createElement("input");
      cb.type="checkbox";cb.value=String(month);cb.checked=plan42.extras.indexOf(month)<plan42.count-1;
      const text=node("span","");
      text.append(node("small",dayLabel63(article)),courseTitle42("b",article),
        node("span",article.querySelector(".lesson-copy h4").textContent));
      label.append(cb,text);rest.append(label);
    }
    planPrices42();
    el("plan-title").focus({preventScroll:true});guide.scrollTop=0;
  }
  el("plan-others").addEventListener("change",planPrices42);
  el("plan-back").addEventListener("click",()=>renderQuestion42(step42===3?1:0));
  el("plan-reset").addEventListener("click",()=>{answers42=[];plan42=null;renderQuestion42(0)});
  function startGuide(){
    updateSchedule();if(isEnded(annual,lastDate))return;
    if(cinema.open)cinema.close();
    guide.showModal();
    if(step42===3&&plan42){planPrices42();guide.scrollTop=0;el("plan-title").focus({preventScroll:true});return}
    renderQuestion42(step42);
  }
  openGuide.forEach(b=>b.addEventListener("click",startGuide));
  function syncPlan(){
    const over=isEnded(annual,lastDate);
    openGuide.forEach(b=>b.hidden=over||(cinema.contains(b)&&filmKind!=="annual"));
    if(over&&guide.open)guide.close();
    if(!over&&guide.open&&step42===3)planPrices42();
    el("annual-nudge").hidden=over||isEnded(pro,lastDate);
    el("annual-nudge").replaceChildren(
      node("b",range(sub)),node("span","PRO入会申込（初回決済で入会）"),
      node("b",range(lessons)),node("span","会員価格で講座を別途申込")
    );
    el("pro-discount42").hidden=over;
    el("pro-discount42").textContent="対象の年間講座が最大"+Math.max(...c.member)+"%OFF";
    el("rates42").textContent="一般 "+shortRates(c.general)+"%OFF　PRO "+shortRates(c.member)+"%OFF";
    el("tier42").hidden=over;
    el("pro-compare42").hidden=isEnded(pro,lastDate)||over;
  }
  el("plan-commit").addEventListener("click",()=>{
    updateSchedule();
    if(!guide.open||isEnded(annual,lastDate))return;
    const ids=selectedPlan42().map(r=>r.checkbox.value);
    if(currentSet().join()!==ids.join())undo=currentSet();
    months.value="12";all("#dues input")[isEnded(pro,lastDate)?1:0].checked=true;
    updateMonths();guide.close();applySet(ids);el("with-dues").open=el("plan-compare").open;
    el("bill-undo").hidden=undo===null;
    directTo(el("bill"));
  });
  el("bill-undo").addEventListener("click",()=>{
    if(undo===null)return;
    const prior=undo;undo=null;applySet(prior);
    directTo(el("paths"));
  });
  el("resume44").addEventListener("click",()=>directTo(el("bill")));
  el("plan-join").addEventListener("click",()=>{
    const wasOpen=intentFor(pro)==="apply";
    updateSchedule();
    if(!guide.open||!plan42||step42!==3||isEnded(pro,lastDate))return;
    if(!wasOpen&&intentFor(pro)==="apply")return;
    guide.close();
    if(intentFor(pro)!=="apply"){
      const rows=selectedPlan42();
      planPreview=currentSet().join()===rows.map(r=>r.checkbox.value).join()?null:{rows,saved:currentSet().join()};
      updateExample(exampleCount,rows);
      directTo(el("my-compare46"));
      return;
    }
    const old=currentSet();
    const ids=[...new Set([...old,...selectedPlan42().map(r=>r.checkbox.value)])];
    if(ids.length!==old.length)undo=old;
    applySet(ids);
    launch("pro");
  });
  for(const d of [guide,cinema]){
    d.querySelector("[data-dismiss]").addEventListener("click",()=>d.close());
    d.addEventListener("click",e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
    });
  }
  function activeLesson(){
    return Math.min(12,1+Math.floor(film.currentTime/4));
  }
  function updateScene(){
    if(filmKind!=="annual")return;
    el("film-course").textContent=activeLesson()+"月の講座を見る";
  }
  film.addEventListener("timeupdate",updateScene);
  const filmStatus=el("film-status"),filmRetry=el("film-retry");
  let playingLink=null;
  function filmFeedback(message=""){
    if(!filmStatus||!filmRetry)return;
    filmStatus.textContent=message;
    filmStatus.hidden=filmRetry.hidden=!message;
    const fallback=message&&film.error&&playingLink?.dataset.backup;
    if(playingLink)el("film-link").href=fallback||playingLink.href;
    el("film-link").textContent=fallback?"予備の動画を開く":"動画を別画面で開く";
  }
  function playbackIssue(){
    if(!playingLink||!cinema.open)return;
    filmFeedback(film.error?"動画を読み込めませんでした。":"映像の再生ボタンをタップしてください。");
  }
  function startFilm(){
    const current=playingLink;
    if(!current||!cinema.open)return;
    filmFeedback();
    film.src=current.href;
    film.play()?.catch(err=>{
      if(playingLink===current&&err.name!=="AbortError")playbackIssue();
    });
  }
  film.addEventListener("error",()=>{if(film.error)playbackIssue()});
  film.addEventListener("playing",()=>filmFeedback());
  filmRetry?.addEventListener("click",startFilm);
  all("[data-reel]").forEach(b=>b.addEventListener("click",e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||!cinema.showModal)return;
    e.preventDefault();
    filmKind=b.dataset.reel;
    const trip=filmKind==="okinawa",upper=filmKind==="upper",seminars=filmKind==="annual";
    el("film-title").textContent=upper?"上肢・問題集編　肩の評価":trip?"原口慶篤が語る、沖縄の3日間":"年間12講座のダイジェスト";
    el("film-course").hidden=!seminars;
    pick("#cj-player [data-plan41]").hidden=!seminars||isEnded(annual,lastDate);
    el("film-info").textContent=upper?"問題集編の解説から抜粋。映像には音声と字幕があります。":trip?"一部にイメージ映像を含みます。":"講座写真と字幕による紹介です。音声はありません。";
    el("film-link").href=b.href;
    cinema.classList.toggle("is-trip",trip);
    cinema.classList.toggle("is-sample44",upper);
    film.muted=seminars;
    playingLink=b;
    cinema.showModal();cinema.scrollTop=0;
    startFilm();updateScene();
  }));
  cinema.addEventListener("close",()=>{
    if(cinema.open)return;
    playingLink=null;filmFeedback();
    film.pause();film.removeAttribute("src");film.load();filmKind="";
  });
  el("film-course").addEventListener("click",()=>{
    const target=el("lesson-"+activeLesson());
    cinema.close();if(list.classList.contains("compact"))display(false);directTo(target);
  });

  // Build the short list from the rendered CMS content. Keep one checkbox and
  // one set of fees per course, shared by both views and the order form.
  function courseTitle42(tag,article){
    const title=node(tag,"");
    const name=article.querySelector(".course-meta strong").textContent;
    const split=name.indexOf("コンディショニング")>0?name.indexOf("コンディショニング"):name.indexOf("神経アプローチ");
    if(split>0){
      const prefix=node("span",name.slice(0,split)),suffix=node("span",name.slice(split));
      prefix.className=suffix.className="course-word42";
      title.append(prefix,suffix);
    }else title.textContent=name;
    return title;
  }
  function setLesson42(entry,open){
    const btn=entry?.querySelector(".lesson-toggle42");
    if(!btn)return;
    btn.setAttribute("aria-expanded",String(open));
    entry.classList.toggle("lesson-expanded42",open);
  }
  function expandLesson42(entry){
    if(entry?.hidden&&duration63)setDays63(0);
    setLesson42(entry,true);
  }
  for(const entry of entries){
    const story=entry.querySelector(".lesson");
    const price=entry.querySelector(".pick, .course-amount");
    const panel=node("div","");
    panel.id=entry.id+"-content";
    panel.className="lesson-panel42";
    const btn=node("button","");
    btn.type="button";
    btn.className="lesson-toggle42";
    btn.setAttribute("aria-expanded","false");
    btn.setAttribute("aria-controls",panel.id);
    const thumb=node("span","");
    thumb.className="lesson-thumb42";
    const photo=story.querySelector(".practice img").cloneNode();
    photo.alt="";
    thumb.append(photo);
    if(entry.querySelector(".pick")){
      const badge=node("span","選択中");
      badge.className="lesson-selected42";
      thumb.append(badge);
    }
    const text=node("span","");
    text.className="lesson-short42";
    const when=node("span",story.querySelector("time").textContent);
    when.className="lesson-date42";
    const venue=node("span",story.querySelector(".course-day>span").textContent);
    venue.className="lesson-place42";
    when.append(venue);
    const title=courseTitle42("strong",story);
    const hook=node("span",story.querySelector(".lesson-copy h4").textContent);
    hook.className="lesson-hook42";
    text.append(when,title,hook);
    const sign=node("span","");
    sign.className="lesson-sign42";
    sign.setAttribute("aria-hidden","true");
    btn.append(thumb,text,sign);
    btn.addEventListener("click",()=>{
      const open=btn.getAttribute("aria-expanded")!=="true";
      setLesson42(entry,open);
      if(open){
        const bounds=btn.getBoundingClientRect();
        const visibleBottom=innerHeight-(el("float-count").closest(".floating-totals").getBoundingClientRect().height||0);
        if(visibleBottom-bounds.bottom<180||bounds.top<toolbar.getBoundingClientRect().bottom){
          entry.scrollIntoView({block:"start",behavior:"instant"});
        }
      }
    });
    story.before(btn,panel);
    panel.append(story,price);
    entry.classList.add("lesson-row42");
  }
  function followLesson42(hash){
    if(/^#lesson-(?:[1-9]|1[0-2])$/.test(hash))expandLesson42(el(hash.slice(1)));
  }
  // Handle direct links, repeated clicks on the same hash and editor preview.
  followLesson42(location.hash);
  window.addEventListener("hashchange",()=>followLesson42(location.hash));
  document.addEventListener("click",e=>{
    const a=e.target.closest('a[href^="#lesson-"]');
    if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)followLesson42(a.hash);
  },true);
  // Use the current editor values. The six original descriptions keep their CMS selectors.
  {
    const root=el("special"), copy=root.querySelector(".chapter-copy"), title=copy.querySelector("h4");
    const grid=root.querySelector(".st-course");
    const label=node("div","コンディショニング動画教材");
    label.className="st42-kind";
    title.before(label);
    const split=title.querySelector("br");
    if(split){
      const subtitle=node("span","");
      while(split.nextSibling)subtitle.append(split.nextSibling);
      split.replaceWith(subtitle);
    }
    const tip=node("p",canBrowse52?"教材名をタップして詳しく見る":"教材名をタップして内容を見る");
    tip.className="st42-tip";
    grid.prepend(tip);
    const panel=node("div","");
    panel.id="st42-info";
    panel.setAttribute("role","region");
    panel.setAttribute("aria-live","polite");
    panel.setAttribute("aria-atomic","true");
    panel.hidden=true;
    grid.querySelector(".st-view").before(panel);
    const buttons=new Map();
    function reveal(id,force=false){
      const current=buttons.get(id);
      if(!current)return;
      const show=force||current.getAttribute("aria-expanded")!=="true";
      if(!canBrowse52)buttons.forEach(b=>b.setAttribute("aria-expanded",String(show&&b===current)));
      panel.replaceChildren();
      panel.hidden=!show;
      if(!show)return;
      const description=el(id);
      const heading=node("strong",current.getAttribute("aria-label"));
      const body=node("p","");
      body.append(...Array.from(description.childNodes,n=>n.cloneNode(true)));
      panel.append(heading,body);
      if(canBrowse52){
        const link=node("a","この教材の収録内容を詳しく見る");
        link.href=page52(id);link.className="st-next47";panel.append(link);
      }
      // Surface only the next step for the topic the reader opened. Nothing is enrolled.
      const related={
        "st-upper-1":["pro-shoulder46","肩の動きを学ぶ｜PROの動画講座例"],
        "st-upper-2":["pro-shoulder46","肩の動きを学ぶ｜PROの動画講座例"],
        "st-upper-3":["lesson-9","肩の調整を練習する｜9月の実技講座"],
        "st-lower-1":["pro-foot46","足の動きを学ぶ｜PROの動画講座例"],
        "st-lower-2":["lesson-6","膝の動きを見極める｜6月の実技講座"],
        "st-lower-3":["lesson-3","足の手技を練習する｜3月の実技講座"]
      }[id];
      if(related){
        const [dest,label]=related,link=node("a",label);
        link.className="st-next47";
        link.href="#"+dest;
        if(dest==="pro-shoulder46"||dest==="pro-foot46")link.addEventListener("click",e=>{
          if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
          el("pro-library46").open=true;
          if(editorPreview)el(dest).scrollIntoView({block:"start",behavior:"instant"});
        });
        panel.append(link);
      }
      if(!force&&panel.getBoundingClientRect().bottom>window.innerHeight-20){
        if(grid.offsetHeight<window.innerHeight-110)grid.scrollIntoView({block:"nearest",behavior:"instant"});
        else panel.scrollIntoView({block:"nearest",behavior:"instant"});
      }
    }
    for(const dt of grid.querySelectorAll(".st-side dt")){
      const description=dt.nextElementSibling;
      const title=dt.closest(".st-side").querySelector("h5").firstChild.textContent;
      const b=node(canBrowse52?"a":"button","");
      b.className="st42-unit";
      if(canBrowse52)b.href=page52(description.id);
      else{
        b.type="button";
        b.setAttribute("aria-controls",panel.id);
        b.setAttribute("aria-expanded","false");
      }
      b.setAttribute("aria-label",title+"　"+dt.firstChild.textContent+(dt.querySelector("em")?"（新作）":""));
      const name=node("span",dt.firstChild.textContent);
      if(name.textContent==="評価法パターン集編")name.replaceChildren(node("span","評価法"),node("span","パターン集編"));
      b.append(name);
      const badge=dt.querySelector("em");
      if(badge)b.append(badge);
      const metric=description.id.endsWith("-2")?/全[0-9０-９]+問/:description.id==="st-upper-3"?/約[0-9０-９]+種類/:description.id==="st-lower-3"?/[0-9０-９]+種類/:null;
      const amount=metric&&description.textContent.match(metric)?.[0];
      if(amount){
        const count=node("small",amount);
        count.className="st-count43";
        b.append(count);
        b.setAttribute("aria-label",b.getAttribute("aria-label")+"（"+amount+"）");
      }
      dt.replaceChildren(b);
      description.hidden=true;
      buttons.set(description.id,b);
      if(canBrowse52)b.setAttribute("aria-label",b.getAttribute("aria-label")+"の詳細を見る");
      else b.addEventListener("click",()=>reveal(description.id));
    }
    const help=root.querySelector(".supplement"),notes=node("div","");
    notes.className="st42-notes";
    notes.append(root.querySelector(".price-note"));
    help.querySelector("summary").after(notes);
    // The shared details handler below opens the video section for deep links.
    function openHash42(){
      const id=location.hash.slice(1);
      if(buttons.has(id)){
        reveal(id,true);grid.scrollIntoView({block:"start",behavior:"instant"});
      }
    }
    window.addEventListener("hashchange",openHash42);
    if(location.hash)openHash42();
    root.classList.add("st42");
  }
  // Use individual lines from the editor for the two membership benefits.
  const learn42=pick("#learn42 p");
  const parts42=Array.from(learn42.childNodes).filter(n=>n.nodeName!=="BR"&&n.textContent.trim());
  learn42.replaceChildren(...parts42.map(piece=>node("span",piece.textContent)));
  const jumpDetails42=()=>{
    const key=location.hash.slice(1);
    if(["review48","route48","paths","bill"].includes(key)&&lastDate&&isEnded(annual,lastDate)){directTo(annual);return}
    if(key==="review48"){
      if(lastDate){
        const hasPicks=!!currentSet().length;
        if(!hasPicks){
          const hint=el("empty48")||node("p","このブラウザに保存した候補はありません。受けたい講座を選ぶと、ここで料金を比べられます。");
          hint.id="empty48";hint.hidden=false;
          el("paths").prepend(hint);
        }
        directTo(el(hasPicks?"bill":"paths"));
      }
      return;
    }
    const dest=document.getElementById(key);
    if(!dest)return;
    for(let parent=dest.parentElement;parent;parent=parent.parentElement){
      if(parent.tagName==="DETAILS")parent.open=true;
    }
    if(dest.closest("details"))dest.scrollIntoView({block:"start",behavior:"instant"});
  };
  window.addEventListener("hashchange",jumpDetails42);
  if(location.hash)jumpDetails42();

  restoreChoices();
  const directOffer=new URLSearchParams(location.search).get("entry");
  if(!editorPreview&&Object.hasOwn(labels,directOffer)){
    if(document.readyState==="complete")queueMicrotask(()=>launch(directOffer,"catalog"));
    else window.addEventListener("load",()=>launch(directOffer,"catalog"),{once:true});
  }
  window.addEventListener("pageshow",()=>{updateSchedule(); updateMonths(); renderTotals()});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)updateSchedule()});
  window.addEventListener("focus",updateSchedule);
  updateSchedule();
  if(["#route48","#paths","#review48","#bill"].includes(location.hash))jumpDetails42();
}

const cjFields=[{"id":"intro_portrait","selector":".portrait-frame img","kind":"image"},{"id":"intro_portrait_alt","selector":".portrait-frame img","kind":"text","attr":"alt"},{"id":"intro_headline","selector":"#hero-title .founding","kind":"text"},{"id":"intro_campaign","selector":"#hero-title .newyear","kind":"text"},{"id":"intro_focus_1","selector":"[data-feature=\"before\"] h2 span:nth-of-type(1)","kind":"text"},{"id":"intro_focus_2","selector":"[data-feature=\"before\"] h2 span:nth-of-type(2)","kind":"text"},{"id":"intro_lead","selector":"[data-feature=\"before\"] .focus-action p","kind":"text"},{"id":"intro_about","selector":"#founding-message","kind":"text"},{"id":"intro_thanks","selector":"[data-feature=\"after\"] .focus-action p","kind":"text"},{"id":"special_headline","selector":"#special .chapter-copy h4","kind":"text"},{"id":"special_body","selector":"#special .chapter-copy > p:nth-of-type(1)","kind":"text"},{"id":"special_description","selector":"#special .chapter-copy > p:nth-of-type(2)","kind":"text"},{"id":"special_photo","selector":"#special .chapter-photo img","kind":"image"},{"id":"special_photo_alt","selector":"#special .chapter-photo img","kind":"text","attr":"alt"},{"id":"special_caption","selector":"#special .chapter-photo figcaption","kind":"text"},{"id":"st-upper-1","selector":"#st-upper-1","kind":"text"},{"id":"st-upper-2","selector":"#st-upper-2","kind":"text"},{"id":"st-upper-3","selector":"#st-upper-3","kind":"text"},{"id":"st-lower-1","selector":"#st-lower-1","kind":"text"},{"id":"st-lower-2","selector":"#st-lower-2","kind":"text"},{"id":"st-lower-3","selector":"#st-lower-3","kind":"text"},{"id":"special_information","selector":"#special .price-note","kind":"text"},{"id":"special_thumbnail","selector":".hero-video .offer-cover img","kind":"image"},{"id":"special_focus_1","selector":"[data-feature=\"special\"] h2 span:nth-of-type(1)","kind":"text"},{"id":"special_lead","selector":"[data-feature=\"special\"] .focus-action p","kind":"text"},{"id":"special_guide","selector":"#special .supplement > p","kind":"text"},{"id":"special_guide_1","selector":"#special .guide dt:nth-of-type(1)","kind":"text"},{"id":"special_guide_2","selector":"#special .guide dt:nth-of-type(2)","kind":"text"},{"id":"special_guide_3","selector":"#special .guide dt:nth-of-type(3)","kind":"text"},{"id":"special_sample","selector":"#special .supplement img","kind":"image"},{"id":"special_sample_alt","selector":"#special .supplement img","kind":"text","attr":"alt"},{"id":"special_sample_caption","selector":"#special .supplement figcaption","kind":"text"},{"id":"okinawa_headline","selector":"#okinawa .chapter-copy h4","kind":"text"},{"id":"okinawa_body","selector":"#okinawa .chapter-copy > p:nth-of-type(1)","kind":"text"},{"id":"okinawa_description","selector":"#okinawa .chapter-copy > p:nth-of-type(2)","kind":"text"},{"id":"okinawa_photo","selector":"#okinawa .okinawa-scene img","kind":"image"},{"id":"okinawa_photo_alt","selector":"#okinawa .okinawa-scene img","kind":"text","attr":"alt"},{"id":"okinawa_photo2","selector":"#okinawa .trip-album > img:nth-of-type(1)","kind":"image"},{"id":"okinawa_photo2_alt","selector":"#okinawa .trip-album > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"okinawa_photo3","selector":"#okinawa .trip-album > img:nth-of-type(2)","kind":"image"},{"id":"okinawa_photo3_alt","selector":"#okinawa .trip-album > img:nth-of-type(2)","kind":"text","attr":"alt"},{"id":"okinawa_thumbnail","selector":".hero-okinawa .offer-cover img","kind":"image"},{"id":"okinawa_focus_1","selector":"[data-feature=\"okinawa\"] h2 span:nth-of-type(1)","kind":"text"},{"id":"pro_headline_1","selector":"#last-chance h4 span:nth-of-type(1)","kind":"text"},{"id":"pro_headline_2","selector":"#last-chance h4 span:nth-of-type(2)","kind":"text"},{"id":"pro_intro","selector":"#pro .learn p","kind":"text"},{"id":"pro_video_shoulder","selector":"#pro-shoulder46","kind":"text"},{"id":"pro_video_back","selector":"#pro-back46","kind":"text"},{"id":"pro_video_foot","selector":"#pro-foot46","kind":"text"},{"id":"pro_photo","selector":"#pro .chapter-photo img","kind":"image"},{"id":"pro_photo_alt","selector":"#pro .chapter-photo img","kind":"text","attr":"alt"},{"id":"pro_caption","selector":"#pro .chapter-photo figcaption","kind":"text"},{"id":"pro_thumbnail","selector":".hero-pro .offer-cover img","kind":"image"},{"id":"pro_focus_2","selector":"[data-feature=\"pro\"] h2 span:nth-of-type(2)","kind":"text"},{"id":"pro_seminars","selector":"#member-example h5","kind":"text"},{"id":"pro_transfer","selector":"#zero-switch-note","kind":"text"},{"id":"seminars_video_headline","selector":"#seminars-video .chapter-copy h4","kind":"text"},{"id":"seminars_video_intro","selector":"#seminars-video .chapter-copy > p","kind":"text"},{"id":"seminars_video_photo","selector":"#seminars-video .chapter-photo img","kind":"image"},{"id":"seminars_video_photo_alt","selector":"#seminars-video .chapter-photo img","kind":"text","attr":"alt"},{"id":"seminars_video_caption","selector":"#seminars-video .chapter-photo figcaption","kind":"text"},{"id":"seminars_video_thumbnail","selector":".hero-seminars .offer-cover img","kind":"image"},{"id":"seminars_video_intro_1","selector":"[data-feature=\"video\"] h2 span:nth-of-type(1)","kind":"text"},{"id":"seminars_video_intro_2","selector":"[data-feature=\"video\"] h2 span:nth-of-type(2)","kind":"text"},{"id":"seminars_video_focus_1","selector":"[data-feature=\"seminars-video\"] h2 span:nth-of-type(1)","kind":"text"},{"id":"seminars_video_posture_title","selector":"[data-course-set=\"3,4,6\"] h4","kind":"text"},{"id":"seminars_video_posture_body","selector":"[data-course-set=\"3,4,6\"] > p","kind":"text"},{"id":"seminars_video_hands_title","selector":"[data-course-set=\"2,8,12\"] h4","kind":"text"},{"id":"seminars_video_hands_body","selector":"[data-course-set=\"2,8,12\"] > p","kind":"text"},{"id":"seminars_video_joints_title","selector":"[data-course-set=\"9,10\"] h4","kind":"text"},{"id":"seminars_video_joints_body","selector":"[data-course-set=\"9,10\"] > p","kind":"text"},{"id":"lesson_1_headline","selector":"#lesson-1 .lesson-copy h4","kind":"text"},{"id":"lesson_1_summary","selector":"#lesson-1 .lesson-copy .scene","kind":"text"},{"id":"lesson_1_photo1","selector":"#lesson-1 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_1_photo1_alt","selector":"#lesson-1 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_2_headline","selector":"#lesson-2 .lesson-copy h4","kind":"text"},{"id":"lesson_2_summary","selector":"#lesson-2 .lesson-copy .scene","kind":"text"},{"id":"lesson_2_photo1","selector":"#lesson-2 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_2_photo1_alt","selector":"#lesson-2 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_3_headline","selector":"#lesson-3 .lesson-copy h4","kind":"text"},{"id":"lesson_3_summary","selector":"#lesson-3 .lesson-copy .scene","kind":"text"},{"id":"lesson_3_photo1","selector":"#lesson-3 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_3_photo1_alt","selector":"#lesson-3 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_3_photo2","selector":"#lesson-3 .practice > img:nth-of-type(2)","kind":"image"},{"id":"lesson_3_photo2_alt","selector":"#lesson-3 .practice > img:nth-of-type(2)","kind":"text","attr":"alt"},{"id":"lesson_4_headline","selector":"#lesson-4 .lesson-copy h4","kind":"text"},{"id":"lesson_4_summary","selector":"#lesson-4 .lesson-copy .scene","kind":"text"},{"id":"lesson_4_photo1","selector":"#lesson-4 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_4_photo1_alt","selector":"#lesson-4 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_5_headline","selector":"#lesson-5 .lesson-copy h4","kind":"text"},{"id":"lesson_5_summary","selector":"#lesson-5 .lesson-copy .scene","kind":"text"},{"id":"lesson_5_photo1","selector":"#lesson-5 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_5_photo1_alt","selector":"#lesson-5 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_5_photo2","selector":"#lesson-5 .practice > img:nth-of-type(2)","kind":"image"},{"id":"lesson_5_photo2_alt","selector":"#lesson-5 .practice > img:nth-of-type(2)","kind":"text","attr":"alt"},{"id":"lesson_6_headline","selector":"#lesson-6 .lesson-copy h4","kind":"text"},{"id":"lesson_6_summary","selector":"#lesson-6 .lesson-copy .scene","kind":"text"},{"id":"lesson_6_photo1","selector":"#lesson-6 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_6_photo1_alt","selector":"#lesson-6 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_7_headline","selector":"#lesson-7 .lesson-copy h4","kind":"text"},{"id":"lesson_7_summary","selector":"#lesson-7 .lesson-copy .scene","kind":"text"},{"id":"lesson_7_photo1","selector":"#lesson-7 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_7_photo1_alt","selector":"#lesson-7 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_8_headline","selector":"#lesson-8 .lesson-copy h4","kind":"text"},{"id":"lesson_8_summary","selector":"#lesson-8 .lesson-copy .scene","kind":"text"},{"id":"lesson_8_photo1","selector":"#lesson-8 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_8_photo1_alt","selector":"#lesson-8 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_8_photo2","selector":"#lesson-8 .practice > img:nth-of-type(2)","kind":"image"},{"id":"lesson_8_photo2_alt","selector":"#lesson-8 .practice > img:nth-of-type(2)","kind":"text","attr":"alt"},{"id":"lesson_8_caption","selector":"#lesson-8 .practice figcaption","kind":"text"},{"id":"lesson_9_headline","selector":"#lesson-9 .lesson-copy h4","kind":"text"},{"id":"lesson_9_summary","selector":"#lesson-9 .lesson-copy .scene","kind":"text"},{"id":"lesson_9_photo1","selector":"#lesson-9 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_9_photo1_alt","selector":"#lesson-9 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_9_caption","selector":"#lesson-9 .practice figcaption","kind":"text"},{"id":"lesson_10_headline","selector":"#lesson-10 .lesson-copy h4","kind":"text"},{"id":"lesson_10_summary","selector":"#lesson-10 .lesson-copy .scene","kind":"text"},{"id":"lesson_10_photo1","selector":"#lesson-10 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_10_photo1_alt","selector":"#lesson-10 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_10_photo2","selector":"#lesson-10 .practice > img:nth-of-type(2)","kind":"image"},{"id":"lesson_10_photo2_alt","selector":"#lesson-10 .practice > img:nth-of-type(2)","kind":"text","attr":"alt"},{"id":"lesson_10_caption","selector":"#lesson-10 .practice figcaption","kind":"text"},{"id":"lesson_11_headline","selector":"#lesson-11 .lesson-copy h4","kind":"text"},{"id":"lesson_11_summary","selector":"#lesson-11 .lesson-copy .scene","kind":"text"},{"id":"lesson_11_photo1","selector":"#lesson-11 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_11_photo1_alt","selector":"#lesson-11 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_11_caption","selector":"#lesson-11 .practice figcaption","kind":"text"},{"id":"lesson_12_headline","selector":"#lesson-12 .lesson-copy h4","kind":"text"},{"id":"lesson_12_summary","selector":"#lesson-12 .lesson-copy .scene","kind":"text"},{"id":"lesson_12_photo1","selector":"#lesson-12 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_12_photo1_alt","selector":"#lesson-12 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_12_caption","selector":"#lesson-12 .practice figcaption","kind":"text"},{"id":"event_venue","selector":"#event .event-copy > p:nth-of-type(2)","kind":"text"},{"id":"intro_founded","selector":"#cj-founded66","kind":"text"}];
(async()=>{
 const demo=document.documentElement.dataset.editorPreview==="1"&&window.parent!==window;
 const base=location.hostname==="c-japan.jp"?"https://cj-new-year-2027.betterbracelet129.chatgpt.site":"";
 const signal=new AbortController(),timer=setTimeout(()=>signal.abort(),11000);
 try{
  let config,day="";
  if(demo){
    const state=window.parent.cjPreview();
    config=state.data;day=state.day;
    document.addEventListener("submit",e=>e.preventDefault(),true);
    document.addEventListener("click",e=>{
      const a=e.target.closest("a");
      if(!a)return;
      e.preventDefault();
      const h=a.getAttribute("href");
      if(h?.startsWith("#")&&!a.dataset.launch)document.getElementById(h.substring(1))?.scrollIntoView();
    },true);
  }else{
   const res=await fetch(base+"/api/content?page=newyear&schema=52",{credentials:"omit",cache:"no-store",signal:signal.signal});
   if(!res.ok)throw Error();
   config=await res.json();
  }
  const c={specialSingle:26400,specialTriple:72600,specialComplete:132000,...config};
  for(const f of cjFields){
    if(!Object.hasOwn(c.parts,f.id))continue;
    const node=document.querySelector(f.selector),value=c.parts[f.id];
    if(!node)continue;
    if(f.kind==="image"){node.src=base+"/api/photo/"+encodeURIComponent(value)}
    else if(f.attr==="alt")node.alt=value;
    else{
      const pieces=value.split("\n");
      node.replaceChildren(...pieces.flatMap((line,i)=>i?[document.createElement("br"),line]:[line]));
    }
  }
  startCampaign(c,demo,day);
  document.documentElement.dataset.cjRevision=String(c.revision);
  if(demo)window.parent.cjMounted(window);
  else if(location.hash.length>1&&!/^#st-(upper|lower)-[123]$/.test(location.hash))document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:"instant"});
 }catch{
   if(demo){window.parent.cjFailed();return}
   const message=document.createElement("section");
   message.style.cssText="background:#fff8ed;text-align:center;padding:32px 16px;line-height:2";
   const retry=document.createElement("button");
   retry.className="button";retry.textContent="再読み込みする";retry.onclick=()=>location.reload();
   message.append("最新の料金・受付状況を確認できません。通信環境をご確認ください。",document.createElement("br"),retry);
   const home=document.createElement("a");
   home.href="https://c-japan.jp/";home.textContent="CJ公式サイトへ";home.style.display="block";
   message.append(home);
   document.body.replaceChildren(document.querySelector(".cover")||document.createElement("div"),message);
 }finally{clearTimeout(timer)}
})();
