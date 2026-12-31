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
    el("st-"+id).textContent=el("choice-"+id).textContent=money(price);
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
  write(".hero-video .hero-offer-note",maxCut?"最大"+maxCut:"単品・3本・全6本");
  const priority="このフォームでは新春割引を優先します。通常のZERO会員割引・再受講割引・セット料金との併用はできません。";
  const newItems=new Set(["upper-case","upper-technique"]);
  function materialInfo(p){
    if(!p)return "";
    if(newItems.has(p.code))return "新作です。1月4日から視聴できます。";
    if(p.code==="complete"||p.code==="upper-set")return "上肢編の新作「問題集編」「手技編」は1月4日から視聴できます。";
    return p.code==="lower-set"?"下肢編の3本はすべて既発売です。":"既発売の教材です。";
  }
  write("#st-new-pair",money(2*c.specialSingle));
  const saved=c.specialSingle*3-c.specialTriple;
  el("st-saving").hidden=saved<=0;
  el("st-saving").replaceChildren("3本セットは新春単品3本の合計より",nodeSaving()); function nodeSaving(){const strong=document.createElement("strong");strong.style.whiteSpace="nowrap";strong.textContent=money(saved)+"お得。";return strong;}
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
  write("#last-chance .saving b","毎月"+money(benefit)+"お得。");
  const applyBy=document.createElement("strong");
  applyBy.textContent=deadline+"までに申込受付が完了";
  pick("#last-chance .limit").replaceChildren(applyBy,"すれば、後日の決済でも月額"+money(c.pro)+"を適用します。継続中は同額で毎月自動更新です。");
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
    hint.hidden=true;
    if(editorPreview)return;
    try{
      if(!selected.length){localStorage.removeItem(pickKey);return}
      localStorage.setItem(pickKey,JSON.stringify(selected.map(r=>r.checkbox.value)));
      hint.textContent="このブラウザに講座の選択を保存しました。お申し込みは別途必要です。";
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
    updateExtras(selected,gRate,pRate);
    rememberChoices(selected);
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
      token.textContent=r.checkbox.value+"月 ×";
      token.setAttribute('aria-label',r.checkbox.value+"月 "+r.name+"を外す");
      token.title=r.name+"を外す";
      token.addEventListener("click",()=>{
        const index=selected.indexOf(r);
        undo=null;
        r.checkbox.checked=false;
        renderTotals();
        (el("chosen-subjects").children[Math.min(index,n-2)] || el("try-pair")).focus({preventScroll:true});
      });
      el("chosen-subjects").append(token);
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
    result.textContent="月額"+money(dues())+"の会費12か月分を含めると、"+(delta>0?"PROが"+money(delta)+"お得です。":delta<0?"一般が"+money(-delta)+"お得です。":"同額です。");
    const fees=Number(months.value)*dues();
    const total=member+fees;
    const diff=general-total;
    const diffText=document.createElement("p");
    diffText.className="estimate-diff";
    diffText.textContent=diff===0?"合計は同額です。":(diff>0?"PRO会費込み":"一般")+"の方が"+money(Math.abs(diff))+"安くなります。";
    el("comparison").append(costLine("PRO会費込み",total,"pro-total"),diffText);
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
    el("try-head").textContent=selected.length?"選択中の"+selected.length+"講座を会費込みで比較する":"この"+pairMonths.length+"講座を選んで料金を比較する";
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
  el("try-pair").addEventListener("click",()=>{undo=null;applySet(["3","4"])});
  el("clear-picks").addEventListener("click",()=>{
    undo=null;
    applySet([]);
    el("try-pair").focus({preventScroll:true});
  });
  const examples={
    1:[["3"],"3月 フット"],
    2:[["3","6"],"3月 フット ＋ 6月 美脚美尻"],
    3:[["3","6","9"],"3月 フット・6月 美脚美尻・9月 関節調整法 BASIC"],
    4:[["3","4","6","9"],"3月 フット・4月 美姿勢・6月 美脚美尻・9月 関節調整法 BASIC"]
  };
  let pairMonths;
  function updateExample(n){
    const [ids,label]=examples[n];
    pairMonths=ids;
    const sample=subjectRows.filter(r=>ids.includes(r.checkbox.value));
    const [g,p]=ratesFor(n);
    const sum=rate=>sample.reduce((s,r)=>s+discounted(r.amount,rate),0);
    const gen=sum(g),mem=sum(p),fee=c.pro*12,gap=gen-mem-fee;
    all("#pro-pair [data-count]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.count)===n)));
    el("pair-names").textContent="例　"+label;
    el("gen-label").textContent="一般（"+g+"%OFF）";
    el("mem-label").textContent="新春PRO（会費込み）";
    el("example-general").textContent=money(gen);
    el("example-member").textContent=money(mem+fee);
    el("tuition-save").replaceChildren(node("strong",gap>0?"PROが"+money(gap)+"お得":gap<0?"一般が"+money(-gap)+"お得":"合計は同額"));
    el("pair-gap").textContent="会員受講料 "+money(mem)+"（"+p+"%OFF）＋ 会費 "+money(fee)+"。通常月額で入会すると総額"+money(mem+c.regular*12)+"です。";
    el("pair-detail").textContent=sample.map(r=>r.checkbox.value+"月　"+r.name+"　"+money(r.amount)).join("\n");
    el("pair-math").textContent="通常受講料 "+money(sum(0))+"（税込）\n新春の一般価格 "+money(gen)+"\nPRO会員価格 "+money(mem)+"\n会費 "+money(c.pro)+" × 12か月 ＝ "+money(fee)+"\nPROの総額 "+money(mem+fee)+"\n"+(n>1?n+"講座同時申込の例。":"")+"会費は月ごとの自動更新です。";
    el("try-head").textContent=currentSet().length?"選択中の"+currentSet().length+"講座を会費込みで比較する":"この"+n+"講座を選んで料金を比較する";
  }
  all("#pro-pair [data-count]").forEach(b=>b.addEventListener("click",()=>updateExample(Number(b.dataset.count))));
  all("#dues-timing a,#pair-join").forEach(link=>link.addEventListener("click",e=>{
    updateSchedule();
    if(intentFor(pro)==="apply"){e.preventDefault();launch("pro")}
  }));
  function revealPro(){
    const closed=isEnded(pro,lastDate);
    el("member-example").hidden=closed||isEnded(annual,lastDate);
    const pairJoin=el("pair-join");
    pairJoin.hidden=closed||isEnded(annual,lastDate);
    pairJoin.textContent=intentFor(pro)==="apply"?"月額"+money(c.pro)+"で入会を申し込む":range(sub)+"の入会条件を確認する";
    if(intentFor(pro)==="apply")pairJoin.setAttribute("aria-haspopup","dialog");
    else pairJoin.removeAttribute("aria-haspopup");
    el("pro-resources-note").textContent=closed
      ?"新春月額の受付は終了しました。年間講座のお申し込みは入会とは別です。"
      :"新春入会はこのページで受け付けます。講座は別途お申し込みください。12月の特典は対象外です。";
    const banner=el("annual-warning");
    banner.hidden=isEnded(annual,lastDate);
    banner.textContent=closed
      ?"PRO会員価格は講座のお申し込み時に会員の方が対象です。"
      :"月額"+money(c.pro)+"での入会は"+range(sub)+"限定。講座受付時の新規入会は月額"+money(c.regular)+"です。";
    const first=pick("#dues input");
    first.nextElementSibling.textContent=(closed?"適用中 ":"新春 ")+money(c.pro);
    el("pro-flow").hidden=closed;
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
    if(!currentSet().length){
      if(e.currentTarget===el("try-head")){months.value="12"; pick("#dues input").checked=true;updateMonths()}
      applySet(pairMonths);
    }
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
      caption.textContent=ended ? (card.matches(".hero-pro")?"通常月額"+money(c.regular):"内容を見る") : caption.dataset.normal;
    }
    el("last-chance").hidden=closed;
    el("pro-ended").hidden=!closed;
    el("savings").hidden=closed;
    pro.querySelector(".calendar-file").hidden=closed;
    el("paths").hidden=final;
    revealPro();
    syncPlan();
    el("dues-timing").hidden=el("pro-window").hidden=closed;
    el("founding-message").hidden=stage==="before"||final;
    if(today>="2027-01-19"&&el("founding-message").textContent.includes("1月19日に設立予定")){
      el("founding-message").textContent="コンディショニングジャパン協会から、トレーナー・施術家の皆さんへ、4つの新春企画をお届けします。";
    }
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
  toolbar.hidden=false;
  function display(compact){
    const edge=toolbar.getBoundingClientRect().bottom;
    const visible=entries.find(row=>row.getBoundingClientRect().bottom>edge+35);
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
  const actions={special:"教材を選んで申し込む",okinawa:"沖縄リトリートに申し込む",pro:"月額"+money(c.pro)+"で入会を申し込む","seminars-video":"選んだ講座を申し込む"};
  const newsletter="https://76auto.biz/bal-academy/registp/entryform130.htm";
  const notify="無料メルマガに登録する";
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
    const options=subjectRows.filter(r=>!r.checkbox.checked&&!["10","12"].includes(r.checkbox.value)).map(r=>({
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
      caption.textContent=open?(art===pro?"受付後24時間以内に、メールで決済をご案内します。":"受付後24時間以内に、メールでお支払いをご案内します。"):
        dayLabel(art.dataset.start)+"受付開始。"+(art===pro?"月額"+money(c.pro)+"の適用には、期間中に別途お申し込みください。":"お申し込みは受付期間中にこのページから。");
      if(id==="okinawa"){
        el("trip-finish").hidden=status!=="ended";
        el("trip-finish").textContent=sale.okinawa.state==="full"?"沖縄リトリートは満席です。":"沖縄リトリートの新春受付は終了しました。";
      }
    }
    el("entry-guide").hidden=el("apply").hidden=ended;
    const text=active?(active===annual?"講座を選んで申し込む":actions[active.id]):notify;
    const headline=active?labels[active.id]+"　"+dayLabel(active.dataset.end)+"まで":stage==="video"?"年間セミナーは1/"+lessons.start+"から":"受付開始を見逃さないために";
    const copy=active===pro?deadline+"までの申込受付で、後日の決済でも月額"+money(c.pro)+"に。お支払いはメールでご案内します。":active?"このページでお申し込みいただけます。お支払い方法は受付後にメールでご案内します。":"新春初売りの受付情報をCJの無料メルマガでお届けします。ご登録済みの方は再登録不要です。";
    el("routes-title").textContent=el("closing-title").textContent=headline;
    el("route-caption").textContent=el("closing-copy").textContent=copy;
    for(const id of ["primary-action","closing-action"]){
      el(id).dataset.launch=active?.id||"newsletter";
      route(el(id),!!active);
      el(id).textContent=stage==="video"?notify:text;
    }
    el("pick-intro").textContent=active===annual?"気になる講座を選ぶと、受講料の合計が表示されます。選んだ講座はそのままお申し込みいただけます。":"気になる講座を選んで、一般とPRO会員の受講料を比較。"+range(lessons)+"にこのページで申し込めます。";
    if(modal.open&&!pending&&draft&&intentFor(draft.art)!==draft.intent)expired();
  }
  function enterStep(name,section,title){
    for(const id of ["cj-apply","entry-done"])el(id).hidden=id!==section;
    el("entry-step").textContent=name;
    el("entry-title").textContent=title;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    el("entry-title").focus({preventScroll:true});
  }
  function expired(){
    draft=null;el("receipt-help").hidden=true;
    enterStep("新春初売り 2027","entry-done","受付状況が変わりました");
    el("receipt-text").textContent="この内容は送信されていません。";
    el("next-step").textContent="ページを更新し、最新の受付状況をご確認ください。";
  }
  function fieldOn(id,on){
    const area=el(id);area.hidden=!on;
    area.querySelectorAll("input").forEach(r=>{r.disabled=!on;r.required=on});
  }
  function valueOf(key){return String(new FormData(form).get(key)||"").trim()}
  function chosenMaterial(){
    const tier=valueOf("stTier");
    const code=tier==="specialComplete"?"complete":valueOf("stItem");
    return materials.find(p=>p.tier===tier&&p.code===code);
  }
  function selectMaterial(preserve=false){
    const field=el("st-item"),tier=valueOf("stTier"),previous=field.value;
    const available=materials.filter(p=>p.tier===tier);
    const need=available.length>1;
    field.disabled=el("st-picker").hidden=!need;
    field.required=need;
    field.replaceChildren(new Option(tier==="specialTriple"?"上肢編または下肢編を選択":"教材を選択してください",""));
    for(const p of available)field.add(new Option((tier==="specialSingle"?(newItems.has(p.code)?"新作　":"既発売　"):"")+p.label,p.code));
    if(preserve&&need&&available.some(p=>p.code===previous))field.value=previous;
    el("st-question").textContent=tier==="specialTriple"?"どちらのセットにしますか？":"希望する教材";
    el("st-explain").hidden=!tier||tier==="specialSingle";
    el("st-explain").textContent=tier==="specialTriple"?"選んだ部位の評価法パターン集編・問題集編・手技編の3本です。":"上肢編と下肢編の評価法パターン集編・問題集編・手技編をすべて含みます。";
  }
  function priceFor(){
    if(draft.intent!=="apply")return null;
    if(draft.art===pro)return c.pro;
    if(draft.art.id==="okinawa")return okPrice;
    if(draft.art.id==="special"){const choice=chosenMaterial();return choice?c[choice.tier]:null}
    if(draft.art!==annual||!valueOf("member"))return null;
    const rate=ratesFor(draft.rows.length)[valueOf("member")==="一般"?0:1];
    return draft.rows.reduce((a,r)=>a+discounted(r.amount,rate),0);
  }
  function changePrice(){
    const amount=priceFor();
    const selectedST=draft.art.id==="special"&&draft.intent==="apply"?chosenMaterial():null;
    const live=el("st-current");
    live.hidden=!selectedST;
    live.textContent=selectedST?selectedST.label+"　"+money(amount)+"（税込）"+(selectedST.code==="complete"?"\n上肢3本と下肢3本、両方を購入する選択です。":""):"";
    el("new-status").hidden=!selectedST;
    el("new-status").textContent=materialInfo(selectedST);
    el("form-total").hidden=amount===null||draft.art===pro;
    if(amount!==null)el("form-total").textContent=draft.art!==annual?"お支払い額　"+money(amount)+"（税込）":"受講料の目安　"+money(amount)+"（税込・会費別）";
  }
  form.addEventListener("change",e=>{
    if(["stTier","stItem"].includes(e.target.name))el("st-choice-note").hidden=true;
    if(e.target.name==="stTier"){
      selectMaterial();
      draft.data=null;
      draft.payload=null;
    }
    if(["stTier","stItem","member"].includes(e.target.name))changePrice()
  });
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
  function launch(id){
    updateSchedule();
    if(id==="newsletter")return;
    const art=el(id),intent=intentFor(art), apply=intent==="apply",sem=art===annual;
    if(intent!=="apply"){
      if(!editorPreview)art.scrollIntoView({block:"start"});
      return;
    }
    if(id==="special"&&!editorPreview){
      const code=new URLSearchParams(location.search).get("material");
      const mask=({ "upper-test":1,"upper-case":2,"upper-technique":4,"lower-test":8,"lower-case":16,"lower-technique":32,"upper-set":7,"lower-set":56,complete:63 })[code];
      location.assign("./special-test.html"+(Number.isInteger(mask)?"#choose-"+mask:"#choose"));
      return;
    }
    const rows=sem?currentRows():[];
    if(apply&&sem&&!rows.length){selectLessons();return;}
    if(previous?.art!==art||previous?.intent!==intent)form.reset();
    if(id==="special"&&previous?.art===art){
      for(const r of all('#material-choice input[name="stTier"]'))r.checked=false;
      el("st-item").value="";
    }
    previous=draft={art,intent,rows};
    el("offer-dates").textContent="受付期間　"+dates(art);
    const desc={
      special:"評価法パターン集編・問題集編・手技編",
      okinawa:"4/2〜4/4　沖縄開催・2泊3日",
      pro:"月額"+money(c.pro)+"（税込）・毎月自動更新",
      "seminars-video":rows.length?"選択した"+rows.length+"講座":"新春先行受付"
    };
    el("entry-summary").textContent=desc[id];
    const cond={
      special:"受付後にメールでお支払いをご案内します。視聴には決済が必要です。",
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
    el("st-choice-note").hidden=true;
    fieldOn("material-choice",apply&&id==="special");
    selectMaterial(true);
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
    el("usage-note").textContent="入力情報は受付とご連絡に使用します。このフォームでの決済はありません。";
    const privacy=node("a","プライバシーポリシー");
    privacy.href="https://c-japan.jp/privacy/";privacy.target="_blank";privacy.rel="noopener";privacy.style.textDecoration="underline";
    el("usage-note").append(" ",privacy);
    changePrice();
    editForm();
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
      if(!choice){showError("希望する教材またはセットを選択してください。");return}
      data.material=choice.code;item("希望教材",choice.label);
      if(cuts[choice.tier])item("新春割引",cuts[choice.tier]);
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
    const payload=JSON.stringify(data);
    if(draft.payload!==payload){draft.payload=payload;draft.data={...data,requestId:crypto.randomUUID()}}
    el("review-note").textContent="送信後に受付番号を発行します。送信時に決済や予約の確定は行いません。";
    if(apply&&draft.art===pro)el("review-note").textContent=deadline+"までの受付完了で、後日決済でも月額"+money(c.pro)+"を適用します。送信時に決済は行いません。初回決済で入会が確定します。";
    if(apply&&draft.art===annual)el("review-note").textContent=priority+"受講条件と金額の確認後にご案内します。送信時に決済や予約の確定は行いません。";
    if(apply&&draft.art.id==="special"){
      const choice=chosenMaterial();
      const full=choice.code==="complete";
      el("review-note").textContent=(full?"全6本（上肢3本と下肢3本）を選択中です。片方だけをご希望の場合は、入力内容を修正してください。":"")+materialInfo(choice)+"送信後に受付番号を発行します。この画面では決済されません。";
    }
    el("pre-send").textContent=apply?"お支払いの案内は受付から24時間以内にメールで届きます。":"";
    el("entry-send").textContent=editorPreview?"完了画面を見る（送信なし）":apply&&draft.art.id==="special"?(data.material==="complete"?"全6本":data.material==="upper-set"?"上肢3本":data.material==="lower-set"?"下肢3本":"単品")+"・"+money(data.price)+"で申し込む":"この内容で申し込む";
    el("entry-input").hidden=el("entry-error").hidden=true;
    el("entry-review").hidden=false;
    enterStep("お申し込み内容の確認　2 / 2","cj-apply",labels[draft.art.id]);
  }
  form.addEventListener("submit",async e=>{
    e.preventDefault();
    if(!draft||pending)return;
    if(el("entry-review").hidden){review();return}
    if(!draft.data||e.submitter!==el("entry-send"))return;
    if(intentFor(draft.art)!==draft.intent){expired();return}
    const btn=el("entry-send"),label=btn.textContent;
    const applying=draft.intent==="apply",offer=labels[draft.art.id];
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
    try{
      pending=true;el("entry-error").hidden=true;
      el("entry-edit").disabled=btn.disabled=el("entry-close").disabled=true;
      btn.textContent="受付中…";
      let receipt="CJ-SAMPLE";
      if(!editorPreview){
        const res=await requestEntry(draft.data,controller.signal);
        const result=await res.json();
        if(!res.ok||!/^CJ-[A-F0-9]{12}$/.test(result.receipt)){
          if(result.error==="date"){expired();return}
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
      }
      const proSent=draft.art===pro,product=applying&&draft.art.id==="special"?chosenMaterial():null;
      const annualSent=draft.art===annual,okinawaSent=draft.art.id==="okinawa";
      const chosen=draft.rows.map(r=>r.checkbox.value+"月　"+r.name).join("\n");
      const bookedPrice=draft.data.price, bookedMember=draft.data.member;
      const entryLabel=labels[draft.art.id],formDates=dates(draft.art);
      form.reset();draft=previous=null;
      if(annualSent&&applying){undo=null;applySet([])}
      enterStep(editorPreview?"送信なしの見本":offer,"entry-done","お申し込みを受け付けました");
      el("receipt-text").textContent=(editorPreview?"受付番号の見本　":"受付番号　")+receipt;
      let details=entryLabel;
      if(!applying)details+="\n受付期間　"+formDates+(chosen?"\n"+chosen:"");
      else if(product)details+="\n"+product.label+"\n"+money(bookedPrice)+"（税込）\n"+materialInfo(product);
      else if(proSent)details+="\n後日の決済でも月額"+money(bookedPrice)+"（税込）を適用します。初回決済で入会が確定します。\n"+transfer;
      else if(okinawaSent)details+="\n4月2〜4日　"+money(bookedPrice)+"（税込・旅費別）\n参加確定のご連絡をお待ちください。";
      else if(annualSent)details+="\n"+chosen+"\n"+bookedMember+"　受講料の目安 "+money(bookedPrice)+"（税込・会費別）\n受講条件の確認後に金額をご案内します。";
      el("next-step").textContent=details;
      el("payment-timing").textContent="受付から24時間以内に、事務局がメールでお支払いをご案内します。届かない場合は迷惑メールフォルダを確認し、受付番号を添えてお問い合わせください。";
      el("copy-status").textContent="";
      el("receipt-help").hidden=false;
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
  const guide=el("cj-planner"), cinema=el("cj-player"), film=el("cj-screen");
  const openGuide=all("[data-plan41]");
  let goal41=-1, size41=0, proposed=[], filmKind="";
  function directTo(target){
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"start",behavior:"instant"});
  }
  function planStep(step,focus=true){
    all("#cj-planner [data-step]").forEach(e=>e.hidden=e.dataset.step!==step);
    el("plan-progress").textContent=step==="goal"?"1 / 2":step==="size"?"2 / 2":"受講プラン";
    el("plan-back").hidden=step==="goal";
    el("plan-selected").textContent=goal41>=0?routes41[goal41].goal:"";
    if(focus)pick('#cj-planner [data-step="'+step+'"] h3').focus({preventScroll:true});
    guide.scrollTop=0;
  }
  function startGuide(){
    updateSchedule();
    if(isEnded(annual,lastDate))return;
    if(cinema.open)cinema.close();
    goal41=-1;size41=0;proposed=[];
    planStep("goal",false);
    guide.showModal();
    planStep("goal");
  }
  openGuide.forEach(b=>b.addEventListener("click",startGuide));
  routes41.forEach(({goal},i)=>{
    const b=node("button",goal);b.type="button";
    b.addEventListener("click",()=>{goal41=i;planStep("size")});
    el("plan-goals").append(b);
  });
  el("plan-back").addEventListener("click",()=>planStep(el("plan-result").hidden?"goal":"size"));
  function computePlan(){
    const ids=routes41[goal41].order.slice(0,size41).map(String);
    proposed=subjectRows.filter(r=>ids.includes(r.checkbox.value));
    const [g,p]=ratesFor(proposed.length);
    const sum=rate=>proposed.reduce((s,r)=>s+discounted(r.amount,rate),0);
    const closed=isEnded(pro,lastDate),fee=closed?c.regular:c.pro;
    const gen=sum(g),mem=sum(p),net=gen-mem-fee*12;
    el("plan-title").textContent=routes41[goal41].goal+"　"+proposed.length+"講座";
    const courses=el("plan-lessons");
    courses.replaceChildren();
    for(const r of proposed){
      const id=r.checkbox.value,lesson=el("lesson-"+id);
      const li=node("li","");
      const b=node("button","");b.type="button";b.title="講座の詳細を見る";
      const photo=lesson.querySelector("img").cloneNode();photo.alt="";
      const label=node("span","");
      label.append(node("small",lesson.querySelector("time").textContent),node("strong",r.name),node("span",reasons41[id]));
      b.append(photo,label);
      b.addEventListener("click",()=>{guide.close();if(list.classList.contains("compact"))display(false);directTo(lesson)});
      li.append(b);courses.append(li);
    }
    el("plan-trip").hidden=!ids.includes("7");
    el("plan-calc").replaceChildren(costLine("一般（"+g+"%OFF）",gen,"plan-row"),
      costLine("PRO受講料（"+p+"%OFF）",mem,"plan-row"),
      costLine("月額"+money(fee)+" × 12か月",fee*12,"plan-row"),
      costLine("PRO会費込みの合計",mem+fee*12,"plan-row plan-full"));
    el("plan-gap").textContent=net===0?"会費込みで同額":(net>0?"PRO":"一般")+"の方が"+money(Math.abs(net))+"お得";
    el("plan-conditions").textContent=(size41>1?"同時申込の":"")+"税込試算です。"+(closed?"新規入会は通常月額で計算。":range(sub)+"の新春月額で計算。")+"講座申込時にPRO会員の方が対象です。会費は毎月自動更新です。";
    el("plan-benefits").hidden=closed;
    el("plan-benefits").textContent=(net<0?"この組み合わせなら受講と会費の合計は一般の方が安くなります。":"")+"PROでは147本の講座動画で復習し、月2回のZoom勉強会でも学べます。新春月額の受付は1/"+sub.end+"まで。";
    const old=currentSet();
    el("plan-commit").textContent=old.length?"選択中の"+old.length+"講座をこのプランに変更":"このプランを料金表に反映する";
    el("plan-intent").textContent="講座の受付は"+range(lessons)+"です。料金表への反映だけでは申し込みは完了しません。";
    const taking=intentFor(pro)==="apply";
    el("plan-join").hidden=closed;
    el("plan-join").textContent=taking?"月額"+money(c.pro)+"でPRO入会を申し込む":range(sub)+"のPRO入会条件を見る";
  }
  function syncPlan(){
    const over=isEnded(annual,lastDate);
    openGuide.forEach(b=>b.hidden=over||(cinema.contains(b)&&filmKind==="okinawa"));
    if(over&&guide.open)guide.close();
    if(!over&&guide.open&&!el("plan-result").hidden)computePlan();
    el("annual-nudge").hidden=over||isEnded(pro,lastDate);
    el("annual-nudge").textContent="入会は"+range(sub)+"、講座の先行受付は"+range(lessons)+"。受けたい講座は今から選べます。";
  }
  all("[data-plan-size]").forEach(btn=>btn.addEventListener("click",()=>{
    updateSchedule();
    if(!guide.open)return;
    size41=Number(btn.dataset.planSize);computePlan();planStep("result");
  }));
  el("plan-commit").addEventListener("click",()=>{
    updateSchedule();
    if(!guide.open||isEnded(annual,lastDate))return;
    const ids=proposed.map(r=>r.checkbox.value);
    if(currentSet().join()!==ids.join())undo=currentSet();
    months.value="12";all("#dues input")[isEnded(pro,lastDate)?1:0].checked=true;
    updateMonths();
    guide.close();applySet(ids);el("with-dues").open=true;
    el("bill-undo").hidden=undo===null;
    directTo(el("bill"));
  });
  el("bill-undo").addEventListener("click",()=>{
    if(undo===null)return;
    const prior=undo;undo=null;applySet(prior);
    directTo(el("paths"));
  });
  el("plan-join").addEventListener("click",()=>{
    updateSchedule();guide.close();
    if(intentFor(pro)==="apply")launch("pro");else directTo(pro);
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
  all("[data-reel]").forEach(b=>b.addEventListener("click",e=>{
    if(e.metaKey||e.ctrlKey||e.shiftKey||!cinema.showModal)return;
    e.preventDefault();
    filmKind=b.dataset.reel;
    const ok=filmKind==="okinawa";
    el("film-title").textContent=ok?"原口慶篤が語る、沖縄の3日間":"年間12講座のダイジェスト";
    el("film-course").hidden=ok;
    pick("#cj-player [data-plan41]").hidden=ok||isEnded(annual,lastDate);
    el("film-info").textContent=ok?"一部にイメージ映像を含みます。":"講座写真と字幕による紹介です。音声はありません。";
    el("film-link").href=b.href;
    cinema.classList.toggle("is-trip",ok);
    film.muted=!ok;
    film.src=b.href;
    updateScene();cinema.showModal();cinema.scrollTop=0;
    film.play().catch(()=>{});
  }));
  cinema.addEventListener("close",()=>{
    film.pause();film.removeAttribute("src");film.load();filmKind="";
  });
  el("film-course").addEventListener("click",()=>{
    const target=el("lesson-"+activeLesson());
    cinema.close();if(list.classList.contains("compact"))display(false);directTo(target);
  });

  updateExample(3);
  restoreChoices();
  const directParams=new URLSearchParams(location.search);
  const directOffer=directParams.get("entry");
  function launchFromLink(){
    launch(directOffer);
    if(directOffer!=="special"||!draft||draft.art.id!=="special"||!modal.open||draft.intent!=="apply")return;
    const selected=materials.find(p=>p.code===directParams.get("material"));
    if(!selected)return;
    const radio=all('#material-choice input[name="stTier"]').find(r=>r.value===selected.tier);
    if(!radio||radio.disabled)return;
    radio.checked=true;
    selectMaterial();
    if(selected.tier!=="specialComplete")el("st-item").value=selected.code;
    changePrice();
    const hint=el("st-choice-note");
    hint.hidden=false;
    hint.textContent="選択した教材を反映しました。今回の受付内容と合計をご確認ください。";
  }
  if(!editorPreview&&Object.hasOwn(labels,directOffer)){
    if(document.readyState==="complete")queueMicrotask(launchFromLink);
    else window.addEventListener("load",launchFromLink,{once:true});
  }
  window.addEventListener("pageshow",()=>{updateSchedule(); updateMonths(); renderTotals()});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)updateSchedule()});
  window.addEventListener("focus",updateSchedule);
  updateSchedule();
}

const cjFields=[{"id":"intro_portrait","selector":".portrait-frame img","kind":"image"},{"id":"intro_portrait_alt","selector":".portrait-frame img","kind":"text","attr":"alt"},{"id":"intro_headline","selector":"#hero-title .founding","kind":"text"},{"id":"intro_campaign","selector":"#hero-title .newyear","kind":"text"},{"id":"intro_focus_1","selector":"[data-feature=\"before\"] h2 span:nth-of-type(1)","kind":"text"},{"id":"intro_focus_2","selector":"[data-feature=\"before\"] h2 span:nth-of-type(2)","kind":"text"},{"id":"intro_lead","selector":"[data-feature=\"before\"] .focus-action p","kind":"text"},{"id":"intro_about","selector":"#founding-message","kind":"text"},{"id":"intro_thanks","selector":"[data-feature=\"after\"] .focus-action p","kind":"text"},{"id":"special_headline","selector":"#special .chapter-copy h4","kind":"text"},{"id":"special_body","selector":"#special .chapter-copy > p:nth-of-type(1)","kind":"text"},{"id":"special_description","selector":"#special .chapter-copy > p:nth-of-type(2)","kind":"text"},{"id":"special_photo","selector":"#special .chapter-photo img","kind":"image"},{"id":"special_photo_alt","selector":"#special .chapter-photo img","kind":"text","attr":"alt"},{"id":"special_caption","selector":"#special .chapter-photo figcaption","kind":"text"},{"id":"st-upper-1","selector":"#st-upper-1","kind":"text"},{"id":"st-upper-2","selector":"#st-upper-2","kind":"text"},{"id":"st-upper-3","selector":"#st-upper-3","kind":"text"},{"id":"st-lower-1","selector":"#st-lower-1","kind":"text"},{"id":"st-lower-2","selector":"#st-lower-2","kind":"text"},{"id":"st-lower-3","selector":"#st-lower-3","kind":"text"},{"id":"special_information","selector":"#special .price-note","kind":"text"},{"id":"special_thumbnail","selector":".hero-video .offer-cover img","kind":"image"},{"id":"special_focus_1","selector":"[data-feature=\"special\"] h2 span:nth-of-type(1)","kind":"text"},{"id":"special_lead","selector":"[data-feature=\"special\"] .focus-action p","kind":"text"},{"id":"special_guide","selector":"#special .supplement > p","kind":"text"},{"id":"special_guide_1","selector":"#special .guide dt:nth-of-type(1)","kind":"text"},{"id":"special_guide_2","selector":"#special .guide dt:nth-of-type(2)","kind":"text"},{"id":"special_guide_3","selector":"#special .guide dt:nth-of-type(3)","kind":"text"},{"id":"special_sample","selector":"#special .supplement img","kind":"image"},{"id":"special_sample_alt","selector":"#special .supplement img","kind":"text","attr":"alt"},{"id":"special_sample_caption","selector":"#special .supplement figcaption","kind":"text"},{"id":"okinawa_headline","selector":"#okinawa .chapter-copy h4","kind":"text"},{"id":"okinawa_body","selector":"#okinawa .chapter-copy > p:nth-of-type(1)","kind":"text"},{"id":"okinawa_description","selector":"#okinawa .chapter-copy > p:nth-of-type(2)","kind":"text"},{"id":"okinawa_photo","selector":"#okinawa .okinawa-scene img","kind":"image"},{"id":"okinawa_photo_alt","selector":"#okinawa .okinawa-scene img","kind":"text","attr":"alt"},{"id":"okinawa_photo2","selector":"#okinawa .trip-album > img:nth-of-type(1)","kind":"image"},{"id":"okinawa_photo2_alt","selector":"#okinawa .trip-album > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"okinawa_photo3","selector":"#okinawa .trip-album > img:nth-of-type(2)","kind":"image"},{"id":"okinawa_photo3_alt","selector":"#okinawa .trip-album > img:nth-of-type(2)","kind":"text","attr":"alt"},{"id":"okinawa_thumbnail","selector":".hero-okinawa .offer-cover img","kind":"image"},{"id":"okinawa_focus_1","selector":"[data-feature=\"okinawa\"] h2 span:nth-of-type(1)","kind":"text"},{"id":"pro_headline_1","selector":"#last-chance h4 span:nth-of-type(1)","kind":"text"},{"id":"pro_headline_2","selector":"#last-chance h4 span:nth-of-type(2)","kind":"text"},{"id":"pro_intro","selector":"#pro .learn p","kind":"text"},{"id":"pro_photo","selector":"#pro .chapter-photo img","kind":"image"},{"id":"pro_photo_alt","selector":"#pro .chapter-photo img","kind":"text","attr":"alt"},{"id":"pro_caption","selector":"#pro .chapter-photo figcaption","kind":"text"},{"id":"pro_thumbnail","selector":".hero-pro .offer-cover img","kind":"image"},{"id":"pro_focus_2","selector":"[data-feature=\"pro\"] h2 span:nth-of-type(2)","kind":"text"},{"id":"pro_seminars","selector":"#member-example h5","kind":"text"},{"id":"pro_transfer","selector":"#zero-switch-note","kind":"text"},{"id":"seminars_video_headline","selector":"#seminars-video .chapter-copy h4","kind":"text"},{"id":"seminars_video_intro","selector":"#seminars-video .chapter-copy > p","kind":"text"},{"id":"seminars_video_photo","selector":"#seminars-video .chapter-photo img","kind":"image"},{"id":"seminars_video_photo_alt","selector":"#seminars-video .chapter-photo img","kind":"text","attr":"alt"},{"id":"seminars_video_caption","selector":"#seminars-video .chapter-photo figcaption","kind":"text"},{"id":"seminars_video_thumbnail","selector":".hero-seminars .offer-cover img","kind":"image"},{"id":"seminars_video_intro_1","selector":"[data-feature=\"video\"] h2 span:nth-of-type(1)","kind":"text"},{"id":"seminars_video_intro_2","selector":"[data-feature=\"video\"] h2 span:nth-of-type(2)","kind":"text"},{"id":"seminars_video_focus_1","selector":"[data-feature=\"seminars-video\"] h2 span:nth-of-type(1)","kind":"text"},{"id":"seminars_video_posture_title","selector":"[data-course-set=\"3,4,6\"] h4","kind":"text"},{"id":"seminars_video_posture_body","selector":"[data-course-set=\"3,4,6\"] > p","kind":"text"},{"id":"seminars_video_hands_title","selector":"[data-course-set=\"2,8,12\"] h4","kind":"text"},{"id":"seminars_video_hands_body","selector":"[data-course-set=\"2,8,12\"] > p","kind":"text"},{"id":"seminars_video_joints_title","selector":"[data-course-set=\"9,10\"] h4","kind":"text"},{"id":"seminars_video_joints_body","selector":"[data-course-set=\"9,10\"] > p","kind":"text"},{"id":"lesson_1_headline","selector":"#lesson-1 .lesson-copy h4","kind":"text"},{"id":"lesson_1_summary","selector":"#lesson-1 .lesson-copy .scene","kind":"text"},{"id":"lesson_1_photo1","selector":"#lesson-1 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_1_photo1_alt","selector":"#lesson-1 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_2_headline","selector":"#lesson-2 .lesson-copy h4","kind":"text"},{"id":"lesson_2_summary","selector":"#lesson-2 .lesson-copy .scene","kind":"text"},{"id":"lesson_2_photo1","selector":"#lesson-2 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_2_photo1_alt","selector":"#lesson-2 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_3_headline","selector":"#lesson-3 .lesson-copy h4","kind":"text"},{"id":"lesson_3_summary","selector":"#lesson-3 .lesson-copy .scene","kind":"text"},{"id":"lesson_3_photo1","selector":"#lesson-3 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_3_photo1_alt","selector":"#lesson-3 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_3_photo2","selector":"#lesson-3 .practice > img:nth-of-type(2)","kind":"image"},{"id":"lesson_3_photo2_alt","selector":"#lesson-3 .practice > img:nth-of-type(2)","kind":"text","attr":"alt"},{"id":"lesson_4_headline","selector":"#lesson-4 .lesson-copy h4","kind":"text"},{"id":"lesson_4_summary","selector":"#lesson-4 .lesson-copy .scene","kind":"text"},{"id":"lesson_4_photo1","selector":"#lesson-4 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_4_photo1_alt","selector":"#lesson-4 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_5_headline","selector":"#lesson-5 .lesson-copy h4","kind":"text"},{"id":"lesson_5_summary","selector":"#lesson-5 .lesson-copy .scene","kind":"text"},{"id":"lesson_5_photo1","selector":"#lesson-5 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_5_photo1_alt","selector":"#lesson-5 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_5_photo2","selector":"#lesson-5 .practice > img:nth-of-type(2)","kind":"image"},{"id":"lesson_5_photo2_alt","selector":"#lesson-5 .practice > img:nth-of-type(2)","kind":"text","attr":"alt"},{"id":"lesson_6_headline","selector":"#lesson-6 .lesson-copy h4","kind":"text"},{"id":"lesson_6_summary","selector":"#lesson-6 .lesson-copy .scene","kind":"text"},{"id":"lesson_6_photo1","selector":"#lesson-6 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_6_photo1_alt","selector":"#lesson-6 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_7_headline","selector":"#lesson-7 .lesson-copy h4","kind":"text"},{"id":"lesson_7_summary","selector":"#lesson-7 .lesson-copy .scene","kind":"text"},{"id":"lesson_7_photo1","selector":"#lesson-7 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_7_photo1_alt","selector":"#lesson-7 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_8_headline","selector":"#lesson-8 .lesson-copy h4","kind":"text"},{"id":"lesson_8_summary","selector":"#lesson-8 .lesson-copy .scene","kind":"text"},{"id":"lesson_8_photo1","selector":"#lesson-8 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_8_photo1_alt","selector":"#lesson-8 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_8_photo2","selector":"#lesson-8 .practice > img:nth-of-type(2)","kind":"image"},{"id":"lesson_8_photo2_alt","selector":"#lesson-8 .practice > img:nth-of-type(2)","kind":"text","attr":"alt"},{"id":"lesson_8_caption","selector":"#lesson-8 .practice figcaption","kind":"text"},{"id":"lesson_9_headline","selector":"#lesson-9 .lesson-copy h4","kind":"text"},{"id":"lesson_9_summary","selector":"#lesson-9 .lesson-copy .scene","kind":"text"},{"id":"lesson_9_photo1","selector":"#lesson-9 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_9_photo1_alt","selector":"#lesson-9 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_9_caption","selector":"#lesson-9 .practice figcaption","kind":"text"},{"id":"lesson_10_headline","selector":"#lesson-10 .lesson-copy h4","kind":"text"},{"id":"lesson_10_summary","selector":"#lesson-10 .lesson-copy .scene","kind":"text"},{"id":"lesson_10_photo1","selector":"#lesson-10 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_10_photo1_alt","selector":"#lesson-10 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_10_photo2","selector":"#lesson-10 .practice > img:nth-of-type(2)","kind":"image"},{"id":"lesson_10_photo2_alt","selector":"#lesson-10 .practice > img:nth-of-type(2)","kind":"text","attr":"alt"},{"id":"lesson_10_caption","selector":"#lesson-10 .practice figcaption","kind":"text"},{"id":"lesson_11_headline","selector":"#lesson-11 .lesson-copy h4","kind":"text"},{"id":"lesson_11_summary","selector":"#lesson-11 .lesson-copy .scene","kind":"text"},{"id":"lesson_11_photo1","selector":"#lesson-11 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_11_photo1_alt","selector":"#lesson-11 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_11_caption","selector":"#lesson-11 .practice figcaption","kind":"text"},{"id":"lesson_12_headline","selector":"#lesson-12 .lesson-copy h4","kind":"text"},{"id":"lesson_12_summary","selector":"#lesson-12 .lesson-copy .scene","kind":"text"},{"id":"lesson_12_photo1","selector":"#lesson-12 .practice > img:nth-of-type(1)","kind":"image"},{"id":"lesson_12_photo1_alt","selector":"#lesson-12 .practice > img:nth-of-type(1)","kind":"text","attr":"alt"},{"id":"lesson_12_caption","selector":"#lesson-12 .practice figcaption","kind":"text"},{"id":"event_venue","selector":"#event .event-copy > p:nth-of-type(2)","kind":"text"}];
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
   const res=await fetch(base+"/api/content?page=newyear&schema=41",{credentials:"omit",cache:"no-store",signal:signal.signal});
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
  else if(location.hash.length>1){
    const id=location.hash.slice(1);
    const anchor=document.getElementById(id);
    if(anchor&&!anchor.closest("dialog")){
      const target=id==="route48"&&!anchor.getClientRects().length?document.getElementById("pro"):anchor;
      target.scrollIntoView({behavior:"instant"});
    }
  }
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
