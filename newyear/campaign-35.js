(() => {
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
  const discounted = (amount,rate) => Math.round(amount*(100-rate)/100);
  const dues = () => Number(el("dues").querySelector(":checked").value);
  for(let n=1;n<=12;n++) months.add(new Option("",String(n),n===3,n===3));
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
    note.textContent="税込・PRO会費別。他の割引は含みません。";
    el("totals").append(note);
    el("float-count").textContent=n+"講座の内訳";
    el("float-general").textContent=money(general);
    el("float-member").textContent=money(member);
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
    const allowed=lastDate<=annual.dataset.end;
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
      needs.push("同時申込の可否は、受付後に個別に確認します。");
    }
    const terms=[...needs];
    if(ids.includes("9")&&ids.includes("10"))terms.push("通常のセット料金（440,000円）とは別の試算です。");
    el("entry-terms").hidden=terms.length===0;
    el("entry-terms").textContent=terms.join("");
    el("path-view").hidden=!active;
    el("restore-picks").hidden=undo===null;
    el("try-head").textContent=selected.length?"選択中の"+selected.length+"講座を会費込みで比較する":"この講座を会費込みで比較する";
    all("[data-course-set]").forEach(s=>s.hidden=s.dataset.courseSet!==key);
    if(!active) return;
    el("path-requires").hidden=!needs.length;
    el("path-requires").textContent=needs.join("");
  }
  bundles.forEach(btn=>btn.addEventListener("click",()=>{
    const old=currentSet();
    if(old.join(",")===btn.dataset.bundle){
      applySet(undo||[]);
      undo=null;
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
    bundles[0].focus({preventScroll:true});
  });
  el("try-pair").addEventListener("click",()=>{undo=null;applySet(["3","4"])});
  el("clear-picks").addEventListener("click",()=>{
    undo=null;
    applySet([]);
    el("try-pair").focus({preventScroll:true});
  });
  const head=subjectRows.find(r=>r.checkbox.value==="2");
  const [gen,mem]=ratesFor(1).map(rate=>discounted(head.amount,rate));
  el("example-general").textContent=money(gen);
  el("example-member").textContent=money(mem);
  el("example-gap").textContent=money(gen-mem);
  function showDuesResult(){
    const bill=el("bill");
    const diff=el("comparison").getBoundingClientRect();
    const top=bill.getBoundingClientRect().top;
    // Scroll only as far as needed to show the difference and the fee selector.
    bill.scrollTop=Math.max(0,bill.scrollTop+diff.bottom-top-bill.clientHeight+40);
  }
  function compareDues(e){
    if(lastDate>annual.dataset.end) return;
    e.preventDefault();
    if(!currentSet().length) applySet(["2"]);
    el("with-dues").open=true;
    const bill=el("bill");
    bill.focus({preventScroll:true});
    if(window.matchMedia("(min-width:801px)").matches){
      if(e.currentTarget===el("try-head")) el("estimate").scrollIntoView({behavior:"instant",block:"start"});
      showDuesResult();
    } else {
      bill.scrollIntoView({behavior:"instant",block:"start"});
      const overflow=el("comparison").getBoundingClientRect().bottom-window.innerHeight+28;
      const maxShift=el("totals").getBoundingClientRect().top-bill.getBoundingClientRect().top;
      if(overflow>0)window.scrollBy({top:Math.min(overflow,maxShift),behavior:"instant"});
    }
  }
  el("try-head").addEventListener("click",compareDues);
  document.querySelector(".path-prices a").addEventListener("click",compareDues);

  // Only one feature is eligible. The video window does not accept applications.
  function stageFor(today){
    const active=chapters.find(a=>a.dataset.start<=today && today<=a.dataset.end);
    if (active) return active.id;
    if(today>=annual.dataset.preview && today<annual.dataset.start) return "video";
    return today>annual.dataset.end?"after":"before";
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
    const wasClosed=lastDate>pro.dataset.end;
    lastDate=today;
    const stage=stageFor(today);
    const closed=today>pro.dataset.end;
    const final=stage==="after";
    all("#spotlight [data-feature]").forEach(band=>{
      band.hidden=band.dataset.feature!==stage;
      if(!band.hidden && band.querySelector("em")){
        band.querySelector("em").textContent=today===el(stage).dataset.end?"本日最終日":"受付中";
      }
    });
    for(const item of items){
      const {start,end,preview}=item.dataset;
      const active=start<=today && today<=end;
      const ended=today>end;
      const video=preview && stage==="video";
      if(active) item.setAttribute("aria-current","date");
      else item.removeAttribute("aria-current");
      const label=item.querySelector(".ticket-period dt, .hero-offer-caption");
      let tag=label.querySelector(".phase");
      if(active||ended||(video && item.matches(".hero-offer"))){
        if(!tag){tag=document.createElement("span");label.append(tag);}
        tag.className=ended?"phase ended":"phase";
        tag.textContent=ended?"受付終了":active?(today===end?"本日最終日":"受付期間中"):"講座紹介期間";
      }else if(tag) tag.remove();
    }
    for(const card of cards){
      const ended=today>card.dataset.end;
      const caption=card.querySelector(".hero-offer-note");
      if(!caption.dataset.normal)caption.dataset.normal=caption.textContent;
      card.querySelector(".hero-offer-value").hidden=ended;
      caption.textContent=ended ? (card.matches(".hero-pro")?"通常月額7,980円":"内容を見る") : caption.dataset.normal;
    }
    el("last-chance").hidden=closed;
    el("pro-ended").hidden=!closed;
    el("savings").hidden=closed;
    pro.querySelector(".calendar-file").hidden=closed;
    el("member-example").hidden=el("paths").hidden=final;
    el("dues-timing").hidden=el("pro-window").hidden=closed;
    el("founding-message").hidden=stage==="before"||final;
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
      r.checkbox.hidden=r.pair.hidden=r.single.hidden=final;
      r.cost.hidden=false;
    }
    if(init||wasClosed!==closed){
      const radio=el("dues").querySelector(closed?'[value="7980"]':'[value="5980"]');
      radio.checked=true;
    }
    if(closed) el("conditions").textContent="月額5,980円は適用中の方のみです。新規入会は月額7,980円です。月数は試算用で、会費は毎月自動更新です。優待の適用条件は先行受付時にご確認ください。";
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
    const sale=!!viewed.checkbox && lastDate<=annual.dataset.end;
    el("dialog-enrol").hidden=el("dialog-add").hidden=!sale;
    el("dialog-season").textContent=sale?"新春先行受付　1/23〜30":viewed.checkbox?"年間セミナー":"1月開催・新春割引対象外";
    el("dialog-add").textContent=viewed.checkbox?.checked?"選択中の講座に戻る":"この講座を選ぶ";
    el("lesson-direct").textContent=lastDate<annual.dataset.start?"受付開始のお知らせを希望する":viewed.checkbox?.checked?"選択中の講座を申し込む":currentSet().length?"この講座も追加して申込フォームへ":"この講座の申込フォームへ";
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
    if(!viewed.checkbox || lastDate>annual.dataset.end)return;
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


  // A preview simulates only the interface. Server acceptance is always based on JST.
  const scenarios={special:"2027-01-04",okinawa:"2027-01-08",pro:"2027-01-12",annual:"2027-01-23",after:"2027-01-31",intro:"2027-01-16"};
  const view=location.hostname==="c-japan.jp"?null:new URLSearchParams(location.search).get("preview");
  const previewDay=Object.hasOwn(scenarios,view)?scenarios[view]:"";
  const modal=el("signup-form"), form=el("cj-apply");
  const labels={"special":"動画教材 Special Test","okinawa":"沖縄リトリート","pro":"PRO members","seminars-video":"年間セミナー"};
  const actions={special:"動画教材を申し込む",okinawa:"沖縄リトリートに申し込む",pro:"月額5,980円で入会を申し込む","seminars-video":"選んだ講座を申し込む"};
  const notify="受付開始のお知らせを受け取る";
  const dayLabel=d=>Number(d.slice(5,7))+"/"+Number(d.slice(8));
  const dates=art=>dayLabel(art.dataset.start)+"〜"+dayLabel(art.dataset.end);
  const node=(type,value)=>{const n=document.createElement(type);n.textContent=value;return n};
  const currentRows=()=>subjectRows.filter(r=>r.checkbox.checked);
  const intentFor=art=>lastDate<art.dataset.start?"notify":lastDate<=art.dataset.end?"apply":"ended";
  let draft=null,pending=false,previous=null;
  if(previewDay){
    el("demo-banner").hidden=false;
    el("demo-banner").textContent=dayLabel(previewDay)+"の表示見本　送信・保存なし";
    el("demo-note").hidden=false;
  }

  function updateExtras(selected,gRate,pRate){
    const n=selected.length;
    const active=intentFor(annual)==="apply";
    const f=el("float-count");
    f.setAttribute("aria-label",n+"講座の受講料の内訳を確認する");
    el("floating-apply").hidden=!active;
    el("float-count").dataset.brief=n+"講座";
    el("annual-form").textContent=active?(n?n+"講座の申込フォームへ":"受けたい講座を選ぶ"):notify;
    el("seminar-shortcut").hidden=lastDate>annual.dataset.end||(active&&!n);
    el("seminar-shortcut").textContent=active?actions[annual.id]:notify;
    const box=el("bundle-note");
    box.replaceChildren();
    box.hidden=true;
    if(n!==3)return;
    const sum=selected.reduce((a,r)=>a+r.amount,0);
    const nextRates=ratesFor(4);
    const options=subjectRows.filter(r=>!r.checkbox.checked&&!["10","12"].includes(r.checkbox.value)).map(r=>({
      row:r, delta:[gRate,pRate].map((rate,i)=>discounted(sum+r.amount,nextRates[i])-discounted(sum,rate))
    })).filter(o=>o.delta[0]<0||o.delta[1]<0).sort((a,b)=>a.row.amount-b.row.amount);
    if(!options.length)return;
    const {row,delta}=options[0],m=row.checkbox.value;
    const describe=d=>d===0?"同額です":money(Math.abs(d))+(d<0?"下がります":"上がります");
    box.hidden=false;
    const label=node("a",m+"月 "+row.name+"の内容を見る");
    label.href="#lesson-"+m;
    box.append(node("strong",m+"月を加えると、4講座すべての割引率が上がります。"),
      node("p","今の3講座の合計と比べて、一般は"+describe(delta[0])+"。PRO会員は"+describe(delta[1])+"。"),label);
  }
  function displayActions(stage){
    const active=chapters.find(c=>intentFor(c)==="apply");
    const ended=stage==="after",cta=document.querySelector(".top .signup");
    cta.textContent=ended?"イベント":active?"申し込む":"受付案内";
    cta.href=ended?"#event":"#apply";
    if(ended){delete cta.dataset.launch;cta.removeAttribute("aria-haspopup");}
    else cta.dataset.launch=active?.id||"menu";
    for(const art of chapters){
      const status=intentFor(art),open=status==="apply",id=art.id;
      const button=art.querySelector(".offer-button[data-launch]");
      if(button){button.hidden=status==="ended";button.textContent=open?actions[id]:notify}
      const caption=document.querySelector('[data-caption="'+id+'"]');
      caption.hidden=status==="ended";
      caption.textContent=open?"送信後に受付番号を発行します。お支払いは後日です。":dayLabel(art.dataset.start)+"受付開始。今はお知らせの登録のみです。";
    }
    el("entry-guide").hidden=el("apply").hidden=ended;
    const text=active?(active===annual?"講座を選んで申し込む":actions[active.id]):"お知らせを受け取る企画を選ぶ";
    const headline=active?labels[active.id]+"　"+dayLabel(active.dataset.end)+"まで":stage==="video"?"年間セミナーは1/23から":"受付開始を見逃さないために";
    const copy=active?"このページでお申し込みいただけます。お支払い方法は受付後にメールでご案内します。":"ご希望の企画の受付開始を、メールでお知らせします。お申し込みは受付期間中にこのページからどうぞ。";
    el("routes-title").textContent=el("closing-title").textContent=headline;
    el("route-caption").textContent=el("closing-copy").textContent=copy;
    for(const id of ["primary-action","closing-action"]){
      el(id).dataset.launch=active?.id||(stage==="video"?annual.id:"menu");
      el(id).textContent=stage==="video"?notify:text;
    }
    el("pick-intro").textContent=active===annual?"気になる講座を選ぶと、受講料の合計が表示されます。選んだ講座はそのままお申し込みいただけます。":"気になる講座を選んで、一般とPRO会員の受講料を比較。1/23〜30にこのページで申し込めます。";
    if(modal.open&&!pending&&draft&&intentFor(draft.art)!==draft.intent)expired();
    if(modal.open&&!draft&& !el("entry-menu").hidden)openMenu();
  }
  function enterStep(name,section,title){
    for(const id of ["entry-menu","cj-apply","entry-done"])el(id).hidden=id!==section;
    el("entry-step").textContent=name;
    el("entry-title").textContent=title;
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    el("entry-title").focus({preventScroll:true});
  }
  function expired(){
    draft=null;
    enterStep("新春初売り 2027","entry-done","受付状況が変わりました");
    el("receipt-text").textContent="この内容は送信されていません。";
    el("next-step").textContent="ページを更新し、最新の受付状況をご確認ください。";
  }
  function openMenu(){
    const list=el("menu-items");list.replaceChildren();
    for(const art of chapters){
      const status=intentFor(art);if(status==="ended")continue;
      const button=node("button","");button.type="button";
      button.append(node("small",dates(art)),node("b",labels[art.id]),node("span",status==="apply"?"申込":"開始通知"));
      button.addEventListener("click",()=>launch(art.id));list.append(button);
    }
    if(!list.children.length){modal.close();return;}
    enterStep("新春初売り 2027","entry-menu","受付開始のお知らせ");
  }
  function fieldOn(id,on){
    const area=el(id);area.hidden=!on;
    area.querySelectorAll("input").forEach(r=>{r.disabled=!on;r.required=on});
  }
  function valueOf(key){return String(new FormData(form).get(key)||"").trim()}
  function priceFor(){
    if(draft.intent!=="apply")return null;
    if(draft.art===pro)return 5980;
    if(draft.art!==annual||!valueOf("member"))return null;
    const rate=ratesFor(draft.rows.length)[valueOf("member")==="一般"?0:1];
    return draft.rows.reduce((a,r)=>a+discounted(r.amount,rate),0);
  }
  function changePrice(){
    const amount=priceFor();
    el("form-total").hidden=amount===null||draft.art!==annual;
    if(amount!==null)el("form-total").textContent="受講料の目安　"+money(amount)+"（税込・会費別）";
  }
  form.addEventListener("change",e=>{if(e.target.name==="member")changePrice()});
  function editForm(){
    form.querySelector("#entry-input").hidden=false;
    el("entry-review").hidden=el("entry-error").hidden=true;
    const applying=draft.intent==="apply";
    enterStep(applying?"お申し込み　1 / 2":"受付開始のお知らせ　1 / 2","cj-apply",labels[draft.art.id]);
  }
  function selectLessons(){
    if(modal.open)modal.close();
    el("paths").scrollIntoView({block:"start",behavior:"instant"});
    bundles[0].focus({preventScroll:true});
  }
  const requestEntry=(data,signal)=>fetch(form.action,{method:"POST",headers:{"Content-Type":"application/json","X-CJ-Form":"2027"},
    credentials:"same-origin",body:JSON.stringify(data),signal,redirect:"error"});
  let connection;
  async function checkConnection(id){
    if(location.origin!=="https://c-japan.jp")return;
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
    if(id==="menu"){openMenu();return;}
    const art=el(id),intent=intentFor(art), apply=intent==="apply",sem=art===annual;
    if(intent==="ended"){expired();return;}
    const rows=sem?currentRows():[];
    if(apply&&sem&&!rows.length){selectLessons();return;}
    if(previous?.art!==art||previous?.intent!==intent)form.reset();
    previous=draft={art,intent,rows};
    el("offer-dates").textContent="受付期間　"+dates(art);
    const desc={
      special:"上肢編・下肢編からご希望を選べます。",
      okinawa:"4/2〜4/4　沖縄開催・2泊3日",
      pro:"月額5,980円（税込）・毎月自動更新",
      "seminars-video":rows.length?"選択した"+rows.length+"講座":"新春先行受付"
    };
    el("entry-summary").textContent=desc[id];
    const cond={
      special:"22,000円は対象の既存教材の価格例です。教材ごとの金額はお支払い前にご案内します。",
      okinawa:"一般1名の価格例は231,000円（税込・30%引き）。航空券、現地交通、宿泊、食事は別途です。",
      pro:"継続中は同じ月額です。退会のご連絡は次回決済日の7日前までにメールでお願いします。お支払い済みの月の返金はありません。",
      "seminars-video":"会員資格と受講条件の確認後に金額をご案内します。"+(rows.some(r=>r.checkbox.value==="7")?"7月合宿の交通・宿泊・食費は別途です。":"")
    };
    el("entry-policy").textContent=apply?cond[id]:dayLabel(art.dataset.start)+"の受付開始をメールでお知らせします。この登録で申込や席の確保は行われません。";
    if(!apply&&art.id==="special")el("entry-summary").textContent="評価と手技の動画教材";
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
    el("usage-note").textContent=apply?"入力情報は受付とご連絡に使用します。このフォームでの決済はありません。":"メールアドレスはこの企画の受付開始のご連絡に使用します。";
    const privacy=node("a","プライバシーポリシー");
    privacy.href="https://c-japan.jp/privacy/";privacy.target="_blank";privacy.rel="noopener";privacy.style.textDecoration="underline";
    el("usage-note").append(" ",privacy);
    changePrice();
    editForm();
    checkConnection(id);
  }
  all("[data-launch]").forEach(b=>b.addEventListener("click",e=>{
    if(!b.dataset.launch)return;
    e.preventDefault();launch(b.dataset.launch);
  }));
  el("edit-courses").addEventListener("click",selectLessons);
  el("lesson-direct").addEventListener("click",()=>{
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
    const data={intent:draft.intent,offer:draft.art.id,email,website:valueOf("website"),consent:true};
    const list=el("review-items");list.replaceChildren();
    function item(label,value){list.append(node("dt",label),node("dd",value))}
    if(apply&&draft.art.id==="special"){data.material=valueOf("material");item("希望教材",data.material)}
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
      if(data.price&&draft.art===annual)item("受講料の目安",money(data.price)+"（税込・会費別）");
      item("お名前",name);
    }
    item("メール",email);
    const payload=JSON.stringify(data);
    if(draft.payload!==payload){draft.payload=payload;draft.data={...data,requestId:crypto.randomUUID()}}
    el("review-note").textContent=apply?"送信後に受付番号を発行します。事務局が内容を確認し、手続き方法をメールでご案内します。送信時に決済や予約の確定は行いません。":"受付開始のお知らせのみを希望します。申込は受付期間中に別途必要です。";
    el("entry-send").textContent=previewDay?"完了画面を見る（送信なし）":apply?"この内容で申し込む":"お知らせを希望する";
    el("entry-input").hidden=el("entry-error").hidden=true;
    el("entry-review").hidden=false;
    enterStep(apply?"お申し込み内容の確認　2 / 2":"お知らせ登録の確認　2 / 2","cj-apply",labels[draft.art.id]);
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
      if(!previewDay){
        const res=await requestEntry(draft.data,controller.signal);
        const result=await res.json();
        if(!res.ok||!/^CJ-[A-F0-9]{12}$/.test(result.receipt)){
          if(result.error==="date"){expired();return}
          const errs={
            input:"入力内容を修正してください。メールアドレスは半角でご入力ください。",
            duplicate:"同じメールアドレスで同じ内容の受付があります。変更については、事務局までご連絡ください。",
            price:"受講料が変更されました。ページを読み直してご確認ください。",
            limit:"送信が集中しています。時間をおいてお試しください。"
          };
          showError(errs[result.error]||"受付できませんでした。時間をおいて再度お試しください。");return;
        }
        receipt=result.receipt;
      }
      const annualSent=draft.art===annual;
      form.reset();draft=previous=null;
      if(annualSent&&applying){undo=null;applySet([])}
      enterStep(previewDay?"送信なしの見本":offer,"entry-done",applying?"お申し込みを受け付けました":"お知らせ希望を受け付けました");
      el("receipt-text").textContent=(previewDay?"受付番号の見本　":"受付番号　")+receipt;
      el("next-step").textContent=applying?"受付番号をお控えください。事務局が内容を確認し、お支払いと手続きの方法をメールでご案内します。":"ご希望の企画の受付開始をメールでお知らせします。お申し込みは受付期間中にお願いします。";
    }catch{showError("受付結果を確認できませんでした。通信を確認し、この画面のままもう一度お試しください。")}
    finally{clearTimeout(timer);pending=false;el("entry-edit").disabled=btn.disabled=el("entry-close").disabled=false;btn.textContent=label;}
  });
  const directOffer=new URLSearchParams(location.search).get("entry");
  if(!previewDay&&Object.hasOwn(labels,directOffer)){
    window.addEventListener("load",()=>launch(directOffer),{once:true});
  }
  if(previewDay&&view!=="after"&&view!=="intro"){
    window.addEventListener("load",()=>{if(location.hash==="#apply")launch(view==="annual"?annual.id:view)},{once:true});
  }


  window.addEventListener("pageshow",()=>{updateSchedule(); updateMonths(); renderTotals()});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)updateSchedule()});
  window.addEventListener("focus",updateSchedule);
  updateSchedule();
})();
