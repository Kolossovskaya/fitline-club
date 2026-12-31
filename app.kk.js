/* ---------- helpers ---------- */
const $ = s=>document.querySelector(s);
const esc = s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const byId = Object.fromEntries(P.map(p=>[p.id,p]));
const toast = t=>{const el=$("#toast");el.textContent=t;el.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("on"),2200)};
const centerIn=(box,el)=>{if(box&&el)box.scrollTo({left:el.offsetLeft-box.clientWidth/2+el.offsetWidth/2,behavior:"smooth"})};
const goTo = sel=>document.querySelector(sel)?.scrollIntoView({behavior:"smooth"});
let list = JSON.parse(localStorage.getItem("fl-list")||"[]").filter(id=>byId[id]);
let qty = JSON.parse(localStorage.getItem("fl-qty")||"{}");
const qn = id=>Math.max(1,parseInt(qty[id])||1);

/* official links */
document.querySelectorAll("[data-reg]").forEach(a=>a.href=REG_URL);
document.querySelectorAll("[data-shop]").forEach(a=>a.href=off("/products"));
document.querySelectorAll("[data-official]").forEach(a=>a.href=off("/"+a.dataset.official));

/* contacts */
document.querySelectorAll("[data-tel]").forEach(a=>a.href="tel:"+PHONE);
document.querySelectorAll("[data-phone-txt]").forEach(e=>e.textContent=PHONE_TXT);
document.querySelectorAll("[data-wa]").forEach(a=>a.href=`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.waMsg||"Сәлеметсіз бе! FitLine-Club сайтынан жазып отырмын, FitLine өнімдері бойынша кеңес алғым келеді.")}`);

/* ---------- 8 reasons ---------- */
$("#reasons").innerHTML=REASONS.map(([t,d,v],i)=>{const g=v?"a":"div",h=v?` href="${document.documentElement.lang==="kk"?"kk/":""}${v}"`:"";return `<${g} class="reason rv"${h}><i>${String(i+1).padStart(2,"0")}</i><b>${t}${v?`<span class="rs-v" role="img" title="Бейнені көру" aria-label="Бейнені көру"></span>`:""}</b><p>${d}</p></${g}>`}).join("");

/* ---------- modular system ---------- */
const sysTabs=$("#sysTabs");
sysTabs.innerHTML=SYSTEM.map((s,i)=>`<button class="tab ${i?"":"on"}" data-i="${i}" role="tab">${s.name}</button>`).join("");
function showSys(i){
  const s=SYSTEM[i];
  $("#sysPanel").innerHTML=`<div class="sys-img"><img src="img/${s.img}.jpg" alt="${esc(s.name)}"></div>
   <div class="sys-body"><span class="k">${s.k}</span><h3>${s.title}</h3><p>${s.text}</p>
   <h4 style="font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-top:18px">Өнімдер</h4>
   <div class="mini-row">${s.items.map(id=>`<button class="mini" data-open="${id}"><img src="img/${id}.jpg" alt="">${byId[id].name}</button>`).join("")}</div>
   ${s.go?`<p style="margin-top:20px"><a class="link" href="${s.go}" ${s.prog!=null?`data-prog="${s.prog}"`:""}>${s.goText}</a></p>`:""}</div>`;
  sysTabs.querySelectorAll(".tab").forEach((t,k)=>t.classList.toggle("on",k===i));
}
sysTabs.onclick=e=>{const b=e.target.closest(".tab");if(b){showSys(+b.dataset.i);centerIn(sysTabs,b)}};

/* ---------- catalog ---------- */
let curCat="all", diets=new Set(), query="";
const cats=$("#cats");
cats.innerHTML=`<button class="chip on" data-cat="all">Барлығы</button>`+Object.entries(CATS).map(([k,v])=>`<button class="chip" data-cat="${k}">${v}</button>`).join("");
cats.onclick=e=>{const b=e.target.closest(".chip");if(!b)return;curCat=b.dataset.cat;cats.querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c===b));render()};
$("#diets").insertAdjacentHTML("beforeend",Object.entries(DIETS).map(([k,v])=>`<button class="chip diet" data-d="${k}">${v}</button>`).join(""));
$("#diets").onclick=e=>{const b=e.target.closest(".chip");if(!b)return;const d=b.dataset.d;diets.has(d)?diets.delete(d):diets.add(d);b.classList.toggle("on");render()};
$("#q").oninput=e=>{query=e.target.value.trim().toLowerCase();render()};
function setDiet(d){
  diets=new Set([d]); curCat="all"; query=""; $("#q").value="";
  cats.querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c.dataset.cat==="all"));
  $("#diets").querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c.dataset.d===d));
  render(); goTo("#catalog");
}
const fmt=n=>n.toLocaleString("ru-RU").replace(/\s/g,"\u00a0");
const priceBox=id=>{const q=PRICES[id]; if(!q) return `<div class="kzp"><span class="kzp-none">Бағасын нақтылаңыз</span></div>`;
  return `<div class="kzp"><div class="kzp-main"><b>${fmt(q[2])}<sup>00</sup> <small>₸</small></b></div><span class="kzp-rt">Серіктестерге: ${fmt(q[0])} ₸ · ${q[1]} P</span></div>`};
const PROD=document.documentElement.lang==="kk"?"kk/products/":"products/";
function vidLang(v){return v.mute?"сөзсіз":"орыс тілінде"}
function vidLangLong(v){return v.mute?"Көрнекі көрсетілім, сөзсіз":"Бейне орыс тілінде"}
function vidBtn(id){if(!VIDEOS[id])return "";return `<button type="button" class="p-vid" data-video="${id}" title="Бейнені көру"><i>▶</i>Бейне</button>`}
function vidMore(id,big){return Object.keys(VIDEOS).filter(k=>VIDEOS[k].of===id).map(k=>{const v=VIDEOS[k];return big?`<button type="button" class="m-vid" data-video="${k}"><i>▶</i><span><b>${esc(v.big)}</b><small>${vidLang(v)} · ${v.dur}</small></span></button>`:`<button type="button" class="p-vid p-vid2" data-video="${k}" title="Бейнені көру"><i>▶</i>${esc(v.btn)}</button>`}).join("")}
function vidBig(id){if(!VIDEOS[id])return "";return `<button type="button" class="m-vid" data-video="${id}"><i>▶</i><span><b>Өнім туралы бейнені көру</b><small>${vidLang(VIDEOS[id])} · ${VIDEOS[id].dur}</small></span></button>`}
const SAVE_TXT="Жинақпен үнемдеу:";
function setSum(s){if(s.price)return s.price;let a=0,b=0,c=0;for(const id of s.items){const q=PRICES[id];if(q){a+=q[0];b+=q[1];c+=q[2]}}return [a,b,c]}
function setPrice(s){const q=setSum(s);return `<div class="kzp"><div class="kzp-main"><b>${fmt(q[2])}<sup>00</sup> <small>₸</small></b></div><span class="kzp-rt">Серіктестерге: ${fmt(q[0])} ₸ · ${q[1]} P</span>${s.price?`<span class="kzp-save">${SAVE_TXT} ${fmt(s.items.reduce((a,id)=>a+(PRICES[id]?PRICES[id][2]:0),0)-q[2])} ₸</span>`:""}</div>`}
/* ---------- раскрывающиеся разделы карточки (как в официальном магазине) ---------- */
function acc(rows){return `<div class="acc">${rows.filter(r=>r[1]).map(([t,h],i)=>`<details${i?"":" open"}><summary>${t}</summary><div class="acc-b">${h}</div></details>`).join("")}</div>`}
const pp=s=>s?`<p>${esc(s)}</p>`:"";
function marksHTML(p){const I=INFO[p.id];const a=[...(p.diet||"")].map(d=>DIETS[d]).concat(I?[...I.marks].map(m=>MARKS[m]):[]);return a.length?`<ul class="marks">${a.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}
function prodAcc(p){const I=INFO[p.id];
  if(!I)return acc([["Не үшін",`<ul>${p.ben.map(b=>`<li>${esc(b)}</li>`).join("")}</ul>`],["Құрамы",pp(p.comp)],["Қолданылуы",pp(p.use)]]);
  return acc([["Сипаттамасы",pp(I.desc)],["Артықшылықтары",`<ul class="acc-ben">${I.ben.map(b=>`<li>${esc(b)}</li>`).join("")}</ul>`],["NTC® технологиясымен",I.cos&&!I.ntc?"":pp(NTC_TXT)],["Құрамы",[].concat(I.comp||p.comp).map(pp).join("")],["Қолдану тәсілі",pp(I.use||p.use)],["Өндіруші және қосымша ақпарат",pp(I.more)+pp(I.pack)+pp(I.cos?MAKER_COS:MAKER)],["Артикул",pp("#"+I.art)]])+`<div class="acc-foot">${I.foot.map(pp).join("")}</div>`}
function setAcc(s){const its=s.items.filter(i=>INFO[i]);if(!its.length)return "";
  const per=(f,wrap)=>its.map(i=>`<h5>FitLine ${esc(byId[i].name)}</h5>${wrap(INFO[i][f],i)}`).join("");
  return acc([["Сипаттамасы",per("desc",pp)],["Артықшылықтары",per("ben",(b,i)=>`<ul class="acc-ben">${b.map(x=>`<li>${esc(x)}</li>`).join("")}</ul><div class="acc-foot">${INFO[i].foot.map(pp).join("")}</div>`)],["NTC® технологиясымен",pp(NTC_TXT)],["Құрамы",per("comp",(c,i)=>pp(c||byId[i].comp))],["Қолдану тәсілі",per("use",(u,i)=>pp(u||byId[i].use))],["Өндіруші және қосымша ақпарат",its.map(i=>`<h5>FitLine ${esc(byId[i].name)}</h5>${pp(INFO[i].more)}${pp(INFO[i].pack)}`).join("")+pp(MAKER)],["Артикул",s.art?pp("#"+s.art):""]])}
function setCard(s){
  const tags=[...s.diet].map(d=>`<i>${{v:"Vegan",g:"GF",l:"LF"}[d]}</i>`).join("");
  return `<article class="p-card p-set" data-set="${s.id}" tabindex="0" role="button" aria-label="${esc(s.name)}">
    <div class="img"><b class="p-badge set">Жиынтық</b><img src="${s.img}" alt="${esc(s.name)}" loading="lazy"></div>
    <div class="body"><span class="cat">Жиынтық · ${s.items.length} қаптама</span><div class="p-head"><h3>${esc(s.name)}</h3>${vidBtn(s.video)}</div><p>${esc(s.tag)}</p>
    ${setPrice(s)}<div class="row"><div class="diet-tags">${tags}</div></div></div></article>`;
}
function setMatch(s){return (curCat==="all"||curCat==="base")&&[...diets].every(d=>s.diet.includes(d))&&(!query||(s.name+" "+s.tag+" "+s.items.map(i=>byId[i].name).join(" ")).toLowerCase().includes(query))}
function setDetailBtn(s){return '<button class="btn btn-primary" data-set="'+s.id+'">Жиынтық туралы толығырақ</button>'}
function prodDetailBtn(id){return '<button class="btn btn-primary" data-open="'+id+'">Өнім туралы толығырақ</button>'}
/* Метрика: какие карточки открывают (отчёт «Параметры визитов» + цель card_open) */
function cardStat(id){if(window.ym){ym(115043559,"params",{card:id});ym(115043559,"reachGoal","card_open",{card:id})}}
function setVidBig(s){const v=VIDEOS[s.video];if(!v)return "";return `<button type="button" class="m-vid" data-video="${s.video}"><i>▶</i><span><b>Жиынтық туралы бейнені көру</b><small>${vidLang(v)} · ${v.dur}</small></span></button>`}
function openSet(id){cardStat(id);
  const s=SETS.find(x=>x.id===id); if(!s) return;
  openModal(`<button class="close" data-close aria-label="Жабу">×</button>
   <div class="rh pv"><span class="eyebrow">FitLine жиынтығы</span><h3>${esc(s.name)}</h3><p class="rh-sub">${esc(s.tag)}</p>
   <div class="set-photo"><img src="${s.img}" alt="${esc(s.name)}"></div>
   ${setVidBig(s)}
   <div class="set-items">${s.items.map(i=>`<button class="mini" data-open="${i}"><img src="img/${i}.jpg" alt="">${byId[i].name}</button>`).join("")}</div>
   <div class="m-pr">${setPrice(s)}</div>
   ${setAcc(s)}
   <div class="m-actions"><button class="btn btn-primary" data-addset="${s.id}">＋ Жиынтықты тізімге қосу</button><a class="btn btn-ghost" href="${(document.documentElement.lang==="kk"?"kk/":"")+s.page}">Жиынтық туралы толығырақ →</a></div></div>`,true);
}
/* кнопка «Тест для кожи» на карточках косметики */
const SKIN_IDS=["cleansing","tonic","serum","skin4ever","ultimate"], SKIN_URL=(document.documentElement.lang==="kk"?"kk/":"")+"skin-test/";
const skinBtn=id=>SKIN_IDS.includes(id)?`<a class="p-skin" href="${SKIN_URL}"><i aria-hidden="true">🌸</i>Тері тесті</a>`:"";
function card(p){
  const inL=list.includes(p.id);
  const tags=[...p.diet].map(d=>`<i>${{v:"Vegan",g:"GF",l:"LF"}[d]}</i>`).join("");
  return `<article class="p-card" data-open="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}">
    <div class="img">${p.badge?`<b class="p-badge${p.badge==="Шектеулі"?" lim":""}">${p.badge}</b>`:""}<img src="img/${p.id}.jpg" alt="${esc(p.name)}" loading="lazy"></div>
    <div class="body"><span class="cat">${CATS[p.cats[0]]}</span><div class="p-head"><h3><a class="p-link" href="${PROD}${p.id}/" tabindex="-1">${esc(p.name)}</a></h3>${vidBtn(p.id)}</div><p>${esc(p.tag)}</p>${vidMore(p.id)}
    ${priceBox(p.id)}<div class="row"><div class="diet-tags">${tags}</div></div>${skinBtn(p.id)}</div></article>`;
}
function render(){
  const res=P.filter(p=>(curCat==="all"||p.cats.includes(curCat))
    &&[...diets].every(d=>p.diet.includes(d))
    &&(!query||(p.name+" "+p.tag+" "+p.ben.join(" ")+" "+p.comp+" "+p.cats.map(c=>CATS[c]).join(" ")).toLowerCase().includes(query)));
  const sets=SETS.filter(setMatch);
  $("#grid").innerHTML=sets.map(setCard).join("")+res.map(card).join("");
  $("#empty").style.display=(res.length+sets.length)?"none":"block";
}

/* ---------- needs ---------- */
$("#needsRow").innerHTML=NEEDS.map((n,i)=>`<button class="need" data-need="${i}"><span class="ic">${n.ic}</span>${n.t}${n.d?`<small>өнімдерді көрсету</small>`:`<small>толығырақ</small>`}</button>`).join("");
$("#needsRow").onclick=e=>{const b=e.target.closest(".need");if(!b)return;const n=NEEDS[+b.dataset.need];
  if(n.info)toast(n.info); if(n.d) setTimeout(()=>setDiet(n.d), n.info?400:0)};
document.querySelector("[data-diet-go]").onclick=e=>setDiet(e.currentTarget.dataset.dietGo);

/* ---------- product modal ---------- */
const modal=$("#modal"), overlay=$("#overlay"), drawer=$("#drawer");
function openModal(html,wide){modal.innerHTML=html;modal.classList.remove("health-m","health-c","quiz-m","big");modal.classList.toggle("wide",!!wide);modal.scrollTop=0;modal.classList.add("on");overlay.classList.add("on");document.body.style.overflow="hidden";modal.querySelector(".close").focus()}
function openP(id){cardStat(id);
  const p=byId[id]; if(!p) return;
  const inL=list.includes(id);
  openModal(`<button class="close" data-close aria-label="Жабу">×</button>
   <div class="m-img"><img src="img/${p.id}.jpg" alt="${esc(p.name)}"></div>
   <div class="m-body"><span class="eyebrow">${p.cats.map(c=>CATS[c]).join(" · ")}</span><h3>FitLine ${esc(p.name)}</h3><p class="tag">${esc(p.tag)}</p>${vidBig(id)}${vidMore(id,1)}<div class="m-pr">${priceBox(p.id)}</div>
   ${marksHTML(p)}
   ${prodAcc(p)}
   <div class="m-actions"><button class="btn btn-primary" data-add="${p.id}">${inL?"✓ Тізімде":"＋ Тізімге қосу"}</button><a class="btn btn-ghost" href="${off("/products")}" target="_blank" rel="noopener">Дүкенге ↗</a><a class="btn btn-ghost" href="${PROD}${p.id}/">Өнім беті →</a></div></div>`);
}
function closeAll(){modal.querySelectorAll("video").forEach(v=>v.pause());modal.classList.remove("on");drawer.classList.remove("on");overlay.classList.remove("on");document.body.style.overflow=""}
overlay.onclick=closeAll;
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeAll();if(e.key==="Enter"&&e.target.matches(".p-card")){if(e.target.dataset.set)openSet(e.target.dataset.set);else openP(e.target.dataset.open)}});

/* ---------- my list ---------- */
function totals(){let p=0,r=0,pt=0,miss=0;list.forEach(id=>{const q=PRICES[id],k=qn(id);if(q){p+=q[0]*k;r+=q[2]*k;pt+=q[1]*k}else miss++});return {p,r,pt,miss}}
function msgLine(id,i){const q=PRICES[id],k=qn(id);return `${i+1}. ${byId[id].name} — ${k} дана`+(q?" — "+fmt(q[2]*k)+" ₸":"")}
function msg(){const t=totals();return "Сәлеметсіз бе! FitLine-Club сайтынан жазып отырмын. FitLine өнімдері туралы толығырақ білгім келеді:\n"+list.map(msgLine).join("\n")+(t.p?"\n"+`Барлығы: ${fmt(t.r)} ₸ бөлшек бағамен (серіктестерге: ${fmt(t.p)} ₸, ${t.pt} P)`:"")}
function waLink(text){return WHATSAPP?`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`:"#"}
function dItem(id){const q=PRICES[id],k=qn(id);
  const unit=q?fmt(q[2])+" ₸":"Бағасын нақтылаңыз";
  const tot=q?fmt(q[2]*k)+" ₸":"—";
  return `<div class="d-item"><img src="img/${id}.jpg" alt=""><div class="d-info"><b>${esc(byId[id].name)}</b><span>${unit}</span></div><div class="d-right"><strong>${tot}</strong><div class="d-qty"><button data-dec="${id}" aria-label="Азырақ">−</button><i>${k}</i><button data-inc="${id}" aria-label="Көбірек">+</button></div></div><button class="d-rm" data-rm="${id}" aria-label="Алып тастау">×</button></div>`}
function dSum(){const t=totals();
  const save=t.r>t.p?`<a class="ds-save" href="${REG_URL}" target="_blank" rel="noopener">💡 Клубқа тіркелсеңіз, үнемдеу ${fmt(t.r-t.p)} ₸ →</a>`:"";
  const miss=t.miss?`<small class="ds-miss">Бағасын нақтылау керек тауарлар есептелмеген: ${t.miss}</small>`:"";
  return `<div class="ds-row ds-main"><span>Барлығы</span><b>${fmt(t.r)} ₸</b></div><div class="ds-row"><span>Серіктестерге</span><span>${fmt(t.p)} ₸ · ${t.pt} P</span></div>`+save+miss}
function syncList(){
  localStorage.setItem("fl-list",JSON.stringify(list));
  Object.keys(qty).forEach(k=>{if(!list.includes(k))delete qty[k]});
  localStorage.setItem("fl-qty",JSON.stringify(qty));
  const n=list.reduce((s,id)=>s+qn(id),0);
  const c=$("#listCount");c.textContent=n;c.classList.toggle("on",n>0);
  $("#dItems").innerHTML=list.length?list.map(dItem).join("")
    :`<p style="color:var(--muted);padding:20px 0">Тізім бос. Қосу үшін өнім карточкасындағы ＋ белгісін басыңыз.</p>`;
  $("#dSum").innerHTML=list.length?dSum():"";
  $("#sendList").href=waLink(msg());
  document.querySelectorAll("[data-add]").forEach(b=>{const on=list.includes(b.dataset.add);b.classList.toggle("in",on);
    b.textContent=b.classList.contains("btn")?(on?"✓ Тізімде":"＋ Тізімге қосу"):(on?"✓":"＋")});
}
function toggle(id){if(list.includes(id)){list=list.filter(x=>x!==id);toast("Тізімнен алынды")}else{list.push(id);syncList();const t=totals();return toast(t.p?`Тізімге қосылды · барлығы ${fmt(t.r)} ₸`:"Тізімге қосылды")}syncList()}
function openDrawer(){drawer.classList.add("on");overlay.classList.add("on");document.body.style.overflow="hidden"}
$("#openList").onclick=openDrawer; if($("#ctaList"))$("#ctaList").onclick=openDrawer; $("#closeDrawer").onclick=closeAll;
$("#copyList").onclick=()=>{if(!list.length)return toast("Тізім бос");navigator.clipboard.writeText(msg()).then(()=>toast("Көшірілді"))};
function noWa(e){if(!WHATSAPP){e.preventDefault();toast("WhatsApp нөмірі әлі көрсетілмеген")}}
$("#sendList").addEventListener("click",e=>{if(!list.length){e.preventDefault();return toast("Алдымен өнімдерді қосыңыз")}noWa(e)});
$("#waBtn").href=waLink("Сәлеметсіз бе! FitLine-Club сайтынан жазып отырмын, FitLine өнімдері бойынша кеңес алғым келеді.");
$("#waBtn").addEventListener("click",noWa);

/* ---------- programs ---------- */
const progTabs=$("#progTabs");
progTabs.innerHTML=PROGRAMS.map((p,i)=>`<button class="prog-tab ${i?"":"on"}" role="tab" data-i="${i}"><span class="e">${p.e}</span>${p.name}</button>`).join("");
function showProg(i){
  const p=PROGRAMS[i];
  $("#progPanel").innerHTML=`<h3>${p.e} ${p.name}</h3><p class="sub">${p.sub}</p>
   <div class="steps">${p.items.map(([id,how])=>`<button class="step" data-open="${id}"><img src="img/${id}.jpg" alt=""><div><b>${byId[id].name}</b><span>${how}</span></div></button>`).join("")}</div>
   <div class="gives"><h4>Бағдарлама нені қамтамасыз етеді</h4><ul>${p.gives.map(g=>`<li>${g}</li>`).join("")}</ul></div>${p.note?`<p class="note">${p.note}</p>`:""}`;
  progTabs.querySelectorAll(".prog-tab").forEach((t,k)=>t.classList.toggle("on",k===i));
  centerIn(progTabs,progTabs.children[i]);
}
progTabs.onclick=e=>{const b=e.target.closest(".prog-tab");if(b)showProg(+b.dataset.i)};

/* ---------- athletes (на главной — 4 карточки, полный список на /sport/) ---------- */
$("#athGrid").innerHTML=ATHLETES.slice(0,4).map(([n,c,s,d])=>`<div class="ath"><div class="av">${SPORT_IC[s]||"🏅"}</div><div><span class="meta">${s} · ${c}</span><b>${n}</b><p>${d}</p></div></div>`).join("");

/* ---------- lifestyle ---------- */
const lifeTabs=$("#lifeTabs");
function showLife(name){
  lifeTabs.querySelectorAll(".tab").forEach(t=>t.classList.toggle("on",t.dataset.life===name));
  ["recipes","workouts","blog"].forEach(n=>$("#life-"+n).hidden=n!==name);
}
lifeTabs.onclick=e=>{const b=e.target.closest(".tab");if(b)showLife(b.dataset.life)};
const REC_F=["Барлығы","Вегетариандық","Таңғы ас","Түскі ас","Жеңіл тамақ","Аз калориялы"];
let recF="Барлығы";
$("#recChips").innerHTML=REC_F.map((f,i)=>`<button class="chip ${i?"":"on"}" data-f="${f}">${f==="Вегетариандық"?"🥕 ":""}${f}</button>`).join("");
$("#recChips").onclick=e=>{const b=e.target.closest(".chip");if(!b)return;recF=b.dataset.f;renderRec()};
function renderRec(){
  $("#recChips").querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c.dataset.f===recF));
  const res=RECIPES.filter(r=>recF==="Барлығы"||(recF==="Вегетариандық"?r.veg:r.tags.includes(recF)));
  $("#recGrid").innerHTML=res.map(r=>`<button class="rec" data-rec="${r.id}"><div class="pic" style="background:${r.bg}">${r.e}<div class="tags">${r.veg?`<i class="veg">Вегетариандық</i>`:""}${r.tags.map(t=>`<i>${t}</i>`).join("")}</div></div>
    <div class="body"><h3>${r.name}</h3><p>${r.desc}</p><div class="facts-row"><span>⏱ ${r.min} мин</span><span>🔥 ${r.kcal} ккал</span>${r.product?`<span style="color:var(--red)">+ FitLine</span>`:""}</div></div></button>`).join("");
}
function openRec(id){
  const r=RECIPES.find(x=>x.id===id);
  openModal(`<button class="close" data-close aria-label="Жабу">×</button>
   <div class="m-hero" style="background:${r.bg}">${r.e}</div>
   <div class="m-body"><span class="eyebrow">${r.veg?"Вегетариандық · ":""}${r.tags.join(" · ")}</span><h3>${r.name}</h3>
   <p class="tag">⏱ ${r.min} мин · 🔥 ${r.kcal} ккал бір порцияда</p><p style="color:var(--ink-2)">${r.desc}</p>
   <div class="m-cols"><div><h4>Ингредиенттер</h4><ul>${r.ing.map(i=>`<li>${i}</li>`).join("")}</ul></div>
   <div><h4>Дайындау</h4><ol>${r.steps.map(s=>`<li>${s}</li>`).join("")}</ol></div></div>
   ${r.product?`<div class="m-actions"><button class="btn btn-ghost" data-open="${r.product}">${byId[r.product].name} өнімі туралы</button></div>`:""}
   <p class="small" style="margin-top:18px">Дереккөзі: fitline.com (аударма).</p></div>`,true);
}
$("#recGrid").onclick=e=>{const b=e.target.closest(".rec");if(b)openRec(b.dataset.rec)};
document.querySelector("[data-recipes-veg]").onclick=()=>{showLife("recipes");recF="Вегетариандық";renderRec();goTo("#lifestyle")};
{const WB=(document.documentElement.lang==="kk"?"kk/":"")+"workouts/",TOP=["abs-workout","glutes-workout","low-impact-cardio","morning-yoga-flow","lower-abs-workout","stretching","chair-yoga","full-body-workout"];
$("#woGrid").innerHTML=TOP.map(sl=>WORKOUTS.find(w=>w[4]===sl)).filter(Boolean).map(([ic,t,c,m,sl,yt])=>`<a class="wo wo-v" href="${WB}#${sl}"><span class="th"><img src="https://i.ytimg.com/vi/${yt}/mqdefault.jpg" alt="${t}" loading="lazy" width="320" height="180"><i></i><em>${m} ${MIN_TXT}</em></span><b>${t}</b><span>${c}</span></a>`).join("")+`<a class="wo-all" href="${WB}">${ALL_WO_TXT}</a>`;}
$("#blogGrid").innerHTML=BLOG.map(([c,t,a])=>a?`<button class="post post-in" data-art="${a}"><span>${c}</span><b>${t}</b><em>Мақаланы оқу →</em></button>`:`<a class="post" href="${off("/blogs")}" target="_blank" rel="noopener"><span>${c}</span><b>${t}</b><em>fitline.com-да оқу ↗</em></a>`).join("");
function openArt(id){const a=ARTICLES[id];if(!a)return;const p=a.prod&&byId[a.prod];
  openModal(`<button class="close" data-close aria-label="Жабу">×</button><article class="art"><span class="eyebrow">${a.cat}</span><h3>${a.title}</h3><p class="art-lead">${a.lead}</p>${a.body}
  ${p?`<button class="art-prod" data-open="${p.id}"><img src="img/${p.id}.jpg" alt=""><div><b>FitLine ${esc(p.name)}</b><span>${esc(p.tag)}</span></div><i>Толығырақ →</i></button>`:""}</article>`,true);}

/* ---------- health ---------- */
/* мягкие переносы: длинное слово переносится по слогам и с дефисом, только если не помещается */
const SHY={"Тромбоцитопения":"Тромбо­цито­пения","Аутоиммундық":"Ауто­иммундық","Жүктілік":"Жүк­тілік","Атеросклероз":"Атеро­склероз","Қалқанша":"Қалқан­ша","Коновалов":"Коно­валов","химиотерапия":"химио­терапия","Альцгеймер":"Альц­геймер"};
const shy=s=>s.replace(/[А-Яа-яЁё]+/g,w=>SHY[w]||w);
const renderHealth=q=>{const r=HEALTH.filter(h=>!q||(h.name+" "+h.sub).toLowerCase().includes(q));$("#healthGrid").innerHTML=r.map((h,i)=>`<button class="h-card" style="--i:${i};--hc:${h.c}" data-health="${h.id}"><span class="hic">${h.ic}</span><span><b>${shy(h.name)}</b><small>${h.sub}</small></span><span class="go">›</span></button>`).join("")||`<p class="h-none">Ештеңе табылмады. WhatsApp-қа жазыңыз — кеңес береміз.</p>`};
renderHealth("");
$("#healthQ").oninput=e=>renderHealth(e.target.value.trim().toLowerCase());
const prName=id=>id==="hd"?"Heart DUO":"FitLine "+byId[id].name;
const prImg=id=>id==="hd"?`<span class="pi duo"><img src="img/omega.jpg" alt=""><img src="img/q10.jpg" alt=""></span>`:`<span class="pi"><img src="img/${id}.jpg" alt=""></span>`;
const prRow=([id,dose])=>`<div class="pr">${prImg(id)}<div><b>${prName(id)}${id==="hd"?" <small style=\"font-weight:500;color:var(--muted)\">(Омега 3+E + Q10)</small>":""}</b><span>${dose}</span></div></div>`;
function healthProducts(h){return [...new Set([...h.am,...h.noon,...h.pm,...(h.extra||[])].flatMap(([id])=>id==="hd"?["omega","q10"]:[id]))]}
/* компактная карточка: продукт → почему → советы (для программ с полем card) */
function openHealthCard(h){const c=h.card;
  openModal(`<button class="close" data-close aria-label="Жабу">×</button>
   <div class="hc"><div class="hc-h"><i style="background:${h.c}">${h.ic}</i><div><h3>${h.name}</h3><small>${h.sub}</small></div></div>
   <div class="hc-g">${c.items.map(([id,when,what])=>`<button data-open="${id}"><img src="img/${id}.jpg" alt=""><b>${byId[id].name}</b><em>${when}</em><span>${what}</span></button>`).join("")}</div>
   ${c.alt?`<p class="hc-a">${c.alt[0]} <button data-open="${c.alt[1]}">${byId[c.alt[1]].name}</button>: ${c.alt[2]}</p>`:""}
   <p class="hc-w"><b>Неге?</b> ${c.why}</p>
   <div class="hc-t">${c.tips.map(t=>`<span>${t}</span>`).join("")}</div>
   <a class="btn btn-primary" href="${waLink("Сәлеметсіз бе! FitLine-Club сайтынан жазып отырмын. Мына сызба қызықтырады: «"+h.name+"».")}" target="_blank" rel="noopener" data-wa-h>WhatsApp арқылы таңдау</a>
   <p class="hc-s">${c.doc}</p></div>`,true);
  modal.classList.add("health-c");
}
function openHealth(id){
  const h=HEALTH.find(x=>x.id===id);
  if(h.card)return openHealthCard(h);
  const slot=(cls,ic,t,arr,i)=>`<div class="slot ${cls}" style="--i:${i}"><h4><i>${ic}</i>${t}</h4>${arr.map(prRow).join("")}</div>`;
  openModal(`<button class="close" data-close aria-label="Жабу">×</button><button class="font-btn" data-bigfont aria-label="Үлкенірек қаріп">A+</button>
   <div class="hm-head" style="--hc:${h.c}"><span class="hic">${h.ic}</span><div><small>Күнге арналған сызба</small><h3>${h.name}</h3></div></div>
   <div class="hm"><p class="about">${h.about}</p>${h.warn?`<p class="warn">⚠️ ${h.warn}</p>`:""}
   ${h.tips?`<div class="tips">${h.tips.map(t=>`<span>✓ ${t}</span>`).join("")}</div>`:""}
   <div class="day">${slot("am","☀️","Таңертең",h.am,0)}${h.noon.length?slot("noon","🌤️","Түсте",h.noon,1):""}${h.pm.length?slot("pm","🌙","Кешке",h.pm,2):""}</div>
   ${h.extra?`<h5>Қосымша</h5>${h.extra.map(prRow).join("")}`:""}
   ${h.note?`<p class="note">💡 ${h.note}</p>`:""}
   <p class="disc">Бұл дәрі емес және емдеуді алмастырмайды. Қабылдар алдында дәрігермен кеңесіңіз.</p>
   <div class="m-actions"><a class="btn btn-primary" href="${waLink("Сәлеметсіз бе! FitLine-Club сайтынан жазып отырмын. Мына сызба қызықтырады: «"+h.name+"».")}" target="_blank" rel="noopener" data-wa-h>💬 WhatsApp-та сұрау</a>
   <button class="btn btn-ghost" data-addall="${h.id}">🛍 Барлығын тізіміме</button><button class="btn btn-ghost" onclick="print()">🖨 Басып шығару</button></div></div>`,true);
  modal.classList.add("health-m");
}
$("#healthGrid").onclick=e=>{const b=e.target.closest(".h-card");if(b)openHealth(b.dataset.health)};

/* ---------- health quiz ---------- */
const QS=["ас қорыту","тағамды көтере алмау","жиі суық тию","аллергия","шаршау","зейін және есте сақтау","бас ауыруы","жүйке және көңіл-күй","ұйқы","буындар мен бұлшықеттер","тері, шаш, тырнақ","теріде бөртпе","көздің шаршауы","көкөніс аз","дайын тағам","су аз","кофе көп","темекі немесе алкоголь","салмақ","қозғалыс аз","жас","дәрілер"];
const quiz={i:0,ans:[],done:false};
function openQuiz(restart,intro){
  if(restart||!quiz.done&&quiz.i===0){quiz.i=0;quiz.ans=[];quiz.done=false}
  if(quiz.done) return showQuizResult();
  openModal(`<button class="close" data-close aria-label="Жабу">×</button><div class="qz" id="qz"></div>`,true);
  modal.classList.add("quiz-m"); intro?quizIntro():renderQ(false);
}
function quizIntro(){
  $("#qz").innerHTML=`<div class="qz-q qz-intro"><span class="qz-tag">FitLine-Club</span>
   <div class="qz-ic">🩺</div><h3>Денсаулық тесті</h3>
   <p>Қарапайым сұрақтарға «иә» немесе «жоқ» деп жауап беріңіз — және бүкіл&nbsp;күнге&nbsp;жеке ұсыныстар алыңыз.</p>
   <div class="qz-chips"><span>⏱ 3 минут</span><span>✅ 22 сұрақ</span><span>🎁 Тегін</span></div>
   <button class="qz-go" data-qstart>Тестті өту →</button></div>`;
}
function renderQ(back){
  const q=QUIZ[quiz.i], n=QUIZ.length, cur=quiz.ans[quiz.i];
  const btns=q.age?[["40","40-қа дейін"],["55","40–55"],["99","55-тен жоғары"]].map(([v,t])=>`<button class="age ${cur===v?"sel":""}" data-qa="${v}">${t}</button>`).join("")
    :`<button class="yes ${cur===true?"sel":""}" data-qa="1">Иә</button><button class="no ${cur===false?"sel":""}" data-qa="0">Жоқ</button>`;
  $("#qz").innerHTML=`<div class="qz-top"><span>${q.part}</span><span>Сұрақ <b>${quiz.i+1}</b> / ${n}</span></div>
   <div class="qz-bar"><i style="width:${quiz.i/n*100}%"></i></div>
   <div class="qz-q ${back?"back":""}"><div class="qz-ic">${q.ic}</div><h3>${q.q}</h3><div class="qz-ans">${btns}</div></div>
   <button class="qz-back" data-qback ${quiz.i?"":"hidden"}>← Артқа</button>`;
  requestAnimationFrame(()=>{const i=$("#qz .qz-bar i");if(i)i.style.width=`${quiz.i/n*100}%`});
}
function quizAnswer(v){
  const q=QUIZ[quiz.i]; quiz.ans[quiz.i]=q.age?v:v==="1";
  $("#qz").querySelectorAll("[data-qa]").forEach(b=>b.classList.toggle("sel",b.dataset.qa===v));
  setTimeout(()=>{ if(quiz.i<QUIZ.length-1){quiz.i++;renderQ(false)} else {quiz.done=true;showQuizResult()} },220);
}
function quizCalc(){
  const yes=i=>quiz.ans[i]===true, score={}, why={};
  const add=(id,pts,i)=>{score[id]=(score[id]||0)+pts;(why[id]=why[id]||new Set()).add(QUIZ[i].good?"спортпен шұғылданасыз":QS[i])};
  QUIZ.forEach((q,i)=>{
    const hit=q.good?quiz.ans[i]===true:yes(i);
    if(hit&&q.p) Object.entries(q.p).forEach(([id,pts])=>add(id,pts,i));
  });
  const ageI=QUIZ.findIndex(q=>q.age), age=+(quiz.ans[ageI]||0);
  if(age>=55){add("gen50",5,ageI);add("q10",2,ageI);add("omega",2,ageI);add("gelenk",1,ageI)}
  else if(age>=40){add("q10",2,ageI);add("omega",2,ageI)}
  let extras=Object.keys(score).filter(id=>byId[id]&&!["basics","activize","restorate"].includes(id)&&score[id]>=2).sort((x,y)=>score[y]-score[x]);
  if(extras.includes("gen50")){ // Generation 50+ уже содержит омегу, Q10 и лютеин
    ["omega","q10","lutein"].forEach(id=>{(why[id]||[]).forEach(w=>why.gen50.add(w))});
    extras=["gen50",...extras.filter(id=>!["gen50","omega","q10","lutein"].includes(id))];
  }
  extras=extras.slice(0,4);
  const areas=Object.entries(QUIZ_AREAS).map(([k,a])=>{
    const qs=QUIZ.map((q,i)=>[q,i]).filter(([q])=>q.area===k), n=qs.length, y=qs.filter(([q,i])=>yes(i)).length;
    const r=n?y/n:0; return {k,...a,r,lv:y===0?"ok":(y>=2&&r>.5)?"hi":"mid"}; // один ответ «да» — «стоит поддержать», а не «нужна поддержка»
  });
  const schemes=[...new Set(QUIZ.map((q,i)=>yes(i)&&q.scheme).filter(Boolean))];
  const tips=Object.entries(QUIZ_TIPS).filter(([i])=>yes(+i)).map(([,t])=>t);
  const sportI=QUIZ.findIndex(q=>q.good); if(quiz.ans[sportI]===false) tips.push("Күніне 15 минут жаяу жүруден бастап, біртіндеп 30–40 минутқа дейін арттырыңыз.");
  const meds=quiz.ans[QUIZ.findIndex(q=>q.meds)]===true;
  const yesCount=quiz.ans.filter(v=>v===true).length;
  return {extras,why,areas,schemes,tips,meds,yesCount,age};
}
function showQuizResult(){
  const r=quizCalc(), lvT={ok:"тәртіпте",mid:"қолдау керек",hi:"қолдау қажет"};
  const need=r.areas.filter(a=>a.lv!=="ok").length;
  const card=(id,i,txt,small)=>`<div class="qp" style="--i:${i}"><img src="img/${id}.jpg" alt=""><div><b>FitLine ${byId[id].name}</b><span>${txt}</span>${small?`<small>${small}</small>`:""}</div></div>`;
  openModal(`<button class="close" data-close aria-label="Жабу">×</button><div class="qr">
   <div class="qr-head"><div class="big">${need?"🌱":"🎉"}</div><h3>Сіздің нәтижеңіз</h3>
   <p>${need?`Ағзаңыздың ${need} саласына назар аударған жөн (барлығы ${r.areas.length}). Төменде — не көмектеседі.`:"Тамаша көңіл-күй! Оны дұрыс тамақтану мен өмір салтымен қолдаңыз."}</p></div>
   <h4>📊 Сіздің көңіл-күйіңіз</h4>
   <div class="areas">${r.areas.map(a=>`<div class="ar ${a.lv}"><span class="ic">${a.ic}</span><div>${a.n}<div class="tr"><i data-w="${a.lv==="ok"?100:a.lv==="mid"?55:25}"></i></div></div><span class="lv">${lvT[a.lv]}</span></div>`).join("")}</div>
   ${r.meds?`<p class="warn">⚠️ Сіз дәрі қабылдайсыз — өнімдерді қабылдауды дәрігеріңізбен талқылаңыз және оларды дәрілерден бөлек қабылдаңыз.</p>`:""}
   <h4>⭐ Сіздің негізіңіз — Оңтайлы жиынтық</h4>
   <div class="base">${card("basics",0,QUIZ_WHY.basics,"☀️ Таңертең")}${card("activize",1,QUIZ_WHY.activize,"☀️ Таңертең")}${card("restorate",2,QUIZ_WHY.restorate,"🌙 Кешке")}</div>
   ${r.extras.length?`<h4>➕ Сізге қосымша</h4><div class="extras">${r.extras.map((id,i)=>card(id,i+3,QUIZ_WHY[id]||byId[id].tag,"Сіз белгіледіңіз: "+[...r.why[id]].join(", "))).join("")}</div>`:""}
   ${r.schemes.length?`<h4>🩺 Сізге арналған толық сызбалар</h4><div class="schemes">${r.schemes.map(id=>`<button data-qscheme="${id}">Сызба: ${HEALTH.find(h=>h.id===id).name} →</button>`).join("")}</div>`:""}
   ${r.tips.length?`<h4>💚 Сізге арналған жеке кеңестер</h4><ul class="tips-l">${r.tips.map(t=>`<li>${t}</li>`).join("")}</ul>`:""}
   <h4>🌟 Денсаулықтың 6 қарапайым ережесі</h4>
   <div class="basics">${QUIZ_BASICS.map(([i,b,s])=>`<div><i>${i}</i><b>${b}</b><span>${s}</span></div>`).join("")}</div>
   <p class="disc">Тест медициналық диагностика емес. FitLine өнімдері — дәрі емес, тамақ. Аурулар кезінде дәрігермен кеңесіңіз.</p>
   <div class="m-actions"><a class="btn btn-primary" href="${waLink(quizMsg(r))}" target="_blank" rel="noopener">💬 Нәтижені WhatsApp-қа жіберу</a>
   <button class="btn btn-reg" data-qreg>✨ Тіркелу</button>
   <button class="btn btn-ghost" data-qall>🛍 Барлығын тізіміме</button><button class="btn btn-ghost" data-qrestart>↺ Қайта өту</button></div></div>`,true);
  modal.classList.add("quiz-m");
  setTimeout(()=>modal.querySelectorAll(".ar .tr i").forEach(i=>i.style.width=i.dataset.w+"%"),120);
  quiz.last=r;
}
function quizMsg(r){
  return "Сәлеметсіз бе! Мен FitLine-Club сайтында денсаулық тестін өттім.\n"+
   "Қолдау қажет: "+(r.areas.filter(a=>a.lv!=="ok").map(a=>a.n).join(", ")||"бәрі тәртіпте")+"\n"+
   "Ұсыныстар: Оңтайлы жиынтық"+(r.extras.length?", "+r.extras.map(id=>byId[id].name).join(", "):"")+"\nКеңес алғым келеді.";
}
document.addEventListener("click",e=>{
  if(e.target.closest("[data-quiz]")){openQuiz(false);return}
  const qa=e.target.closest("[data-qa]"); if(qa){quizAnswer(qa.dataset.qa);return}
  if(e.target.closest("[data-qback]")){if(quiz.i>0){quiz.i--;renderQ(true)}return}
  if(e.target.closest("[data-qrestart]")){openQuiz(true);return}
  if(e.target.closest("[data-qstart]")){renderQ(false);return}
  if(e.target.closest("[data-qreg]")){open(REG_URL,"_blank","noopener");return}
  if(e.target.closest("[data-qall]")){["basics","activize","restorate",...quiz.last.extras].forEach(id=>{if(!list.includes(id))list.push(id)});syncList();toast("Ұсыныстар тізімге қосылды");return}
  const qs=e.target.closest("[data-qscheme]"); if(qs){openHealth(qs.dataset.qscheme);modal.insertAdjacentHTML("afterbegin",`<button class="back-res" data-quiz>← Тест нәтижесіне оралу</button>`);return}
});
document.addEventListener("keydown",e=>{
  if(!modal.classList.contains("quiz-m")||!$("#qz")) return;
  const q=QUIZ[quiz.i]; if(q.age) return;
  if(e.key==="1"||e.key.toLowerCase()==="и"||e.key.toLowerCase()==="y") quizAnswer("1");
  if(e.key==="2"||e.key.toLowerCase()==="ж"||e.key.toLowerCase()==="n") quizAnswer("0");
});

/* ---------- premium quiz banner demo ---------- */
(function(){
  const qb=$("#qb"); if(!qb) return;
  const bar=$("#qgBar"), num=$("#qgN"), orb=[...qb.querySelectorAll(".qo")], rows=[...qb.querySelectorAll(".qm-row")], C=502.65, N=22;
  const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
  // результаты заполняются вместе с кругом: каждая строка — свой отрезок пути
  const set=n=>{
    bar.style.strokeDashoffset=C*(1-n/N); num.textContent=Math.max(1,Math.floor(n));
    orb.forEach((o,i)=>o.classList.toggle("lit",n>=(i+1)*N/7-0.01));
    rows.forEach((r,i)=>{const a=1+i*N/rows.length*0.85, len=N*0.38, f=Math.max(0,Math.min(1,(n-a)/len)), to=+r.querySelector("em").dataset.p;
      r.classList.toggle("on",f>0); r.style.setProperty("--f",(to*f).toFixed(1)+"%"); r.querySelector("em").textContent=Math.round(to*f)+"%"});
  };
  let t=null, started=false;
  function cycle(){
    qb.classList.remove("done"); let n=0; set(0);
    t=setInterval(()=>{ n+=0.5; set(n); if(n>=N){clearInterval(t); qb.classList.add("done"); t=setTimeout(cycle,4200)} },90);
  }
  function counters(){
    qb.querySelectorAll("[data-cnt]").forEach(b=>{const to=+b.dataset.cnt,t0=performance.now();
      (function f(now){const p=Math.min(1,(now-t0)/1200);b.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(t0)});
  }
  if(reduce){set(N);qb.classList.add("done");qb.querySelectorAll("[data-cnt]").forEach(b=>b.textContent=b.dataset.cnt);return}
  new IntersectionObserver(es=>es.forEach(e=>{
    if(e.isIntersecting&&!started){started=true;counters();cycle()}
    else if(!e.isIntersecting&&started){started=false;clearInterval(t);clearTimeout(t)}
  }),{threshold:.35}).observe(qb);
})();

/* ---------- hero product stage: параллакс за мышкой ---------- */
(function(){
  const st=$("#heroStage"), hero=document.querySelector(".hero"); if(!st||!hero||matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const cs=[...st.querySelectorAll(".hs-c")]; let raf=0;
  hero.addEventListener("mousemove",e=>{ if(innerWidth<1100) return; cancelAnimationFrame(raf);
    raf=requestAnimationFrame(()=>{const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      cs.forEach(c=>{const d=+c.dataset.depth;c.style.setProperty("--mx",(-x*d).toFixed(1)+"px");c.style.setProperty("--my",(-y*d).toFixed(1)+"px")})})});
  hero.addEventListener("mouseleave",()=>cs.forEach(c=>{c.style.setProperty("--mx","0px");c.style.setProperty("--my","0px")}));
})();

/* ---------- hero title: буквы окрашиваются со скоростью чтения, по кругу ---------- */
(function(){
  const t=$("#heroTitle"); if(!t) return;
  const chars=[];
  const wrap=node=>{
    [...node.childNodes].forEach(n=>{
      if(n.nodeType===3){
        const frag=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part=>{
          if(!part) return;
          if(/^\s+$/.test(part)){frag.appendChild(document.createTextNode(" "));return}
          const w=document.createElement("span");w.className="w";w.setAttribute("aria-hidden","true");
          [...part].forEach(ch=>{const s=document.createElement("span");s.className="ch";s.textContent=ch;w.appendChild(s);chars.push(s)});
          frag.appendChild(w);
        });
        n.replaceWith(frag);
      } else if(n.nodeType===1&&!n.classList.contains("h1-top")) wrap(n);
    });
  };
  wrap(t);
  if(matchMedia("(prefers-reduced-motion:reduce)").matches){chars.forEach(c=>c.classList.add("on"));return}
  const STEP=75, HOLD=3000; let i=0, timer=null, prev=null;
  function tick(){
    if(prev) prev.classList.remove("cur");
    if(i<chars.length){const c=chars[i++];c.classList.add("on","cur");prev=c;
      const pause=/[—,.]/.test(c.textContent)?STEP*4:(c.nextSibling?STEP:STEP*2.2); timer=setTimeout(tick,pause)}
    else{prev=null;timer=setTimeout(()=>{t.classList.add("fade");chars.forEach(c=>c.classList.remove("on"));
      timer=setTimeout(()=>{t.classList.remove("fade");i=0;tick()},1300)},HOLD)}
  }
  timer=setTimeout(tick,500);
  document.addEventListener("visibilitychange",()=>{if(document.hidden){clearTimeout(timer)}else{clearTimeout(timer);timer=setTimeout(tick,300)}});
})();

/* ---------- золотые галочки на плашках с цифрами: одна в секунду, один раз ---------- */
(function(){
  const box=document.querySelector(".stats"); if(!box) return;
  const ok=[...box.querySelectorAll(".st-ok")];
  const io=new IntersectionObserver(es=>{ if(!es.some(e=>e.isIntersecting)) return; io.disconnect();
    ok.forEach((o,i)=>setTimeout(()=>{o.classList.add("on");o.parentElement.classList.add("done")},400+i*1000)); },{threshold:.5});
  io.observe(box);
})();

/* ---------- global clicks ---------- */
document.addEventListener("click",e=>{
  const bf=e.target.closest("[data-bigfont]"); if(bf){const on=modal.classList.toggle("big");bf.textContent=on?"A−":"A+";return}
  const aa=e.target.closest("[data-addall]"); if(aa){const ids=healthProducts(HEALTH.find(x=>x.id===aa.dataset.addall)).filter(id=>byId[id].badge!=="Жақында KZ-те");ids.forEach(id=>{if(!list.includes(id))list.push(id)});syncList();toast("Сызбадағы өнімдер тізімге қосылды");return}
  const add=e.target.closest("[data-add]"); if(add){e.stopPropagation();toggle(add.dataset.add);return}
  const rm=e.target.closest("[data-rm]"); if(rm){toggle(rm.dataset.rm);return}
  const inc=e.target.closest("[data-inc]"); if(inc){const id=inc.dataset.inc;qty[id]=Math.min(99,qn(id)+1);syncList();return}
  const dec=e.target.closest("[data-dec]"); if(dec){const id=dec.dataset.dec;if(qn(id)>1){qty[id]=qn(id)-1;syncList()}return}
  const pr=e.target.closest("[data-prog]"); if(pr){showProg(+pr.dataset.prog)}
  if(e.target.closest("[data-close]")){closeAll();return}
  const ar=e.target.closest("[data-art]"); if(ar){openArt(ar.dataset.art);return}
  const vd=e.target.closest("[data-video]"); if(vd){openVideo(vd.dataset.video);return}
  const ast=e.target.closest("[data-addset]"); if(ast){const s=SETS.find(x=>x.id===ast.dataset.addset);s.items.forEach(id=>{if(!list.includes(id))list.push(id)});syncList();toast("Жиынтық тізімге қосылды");return}
  const st=e.target.closest("[data-set]"); if(st){openSet(st.dataset.set);return}
  const op=!e.target.closest(".p-skin")&&e.target.closest("[data-open]"); if(op){if(e.target.closest(".p-link")&&!(e.ctrlKey||e.metaKey||e.shiftKey))e.preventDefault();openP(op.dataset.open)}
});

/* ---------- horizontal scrollers: arrows, fades, wheel & drag ---------- */
function makeScroller(el){
  const box=document.createElement("div"); box.className="hscroll";
  el.parentNode.insertBefore(box,el); box.appendChild(el);
  const mk=(dir)=>{const b=document.createElement("button");b.className="hs-btn hs-"+dir;b.setAttribute("aria-label",dir==="l"?"Солға айналдыру":"Оңға айналдыру");
    b.innerHTML=dir==="l"?"‹":"›";b.onclick=()=>el.scrollBy({left:(dir==="l"?-1:1)*el.clientWidth*.7,behavior:"smooth"});box.appendChild(b);return b};
  mk("l"); mk("r");
  const upd=()=>{const max=el.scrollWidth-el.clientWidth-2;box.classList.toggle("can-l",el.scrollLeft>2);box.classList.toggle("can-r",el.scrollLeft<max);box.classList.toggle("scrollable",max>0)};
  el.addEventListener("scroll",upd,{passive:true}); new ResizeObserver(upd).observe(el); upd();
  el.addEventListener("wheel",e=>{if(el.scrollWidth<=el.clientWidth||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    const max=el.scrollWidth-el.clientWidth; if((e.deltaY<0&&el.scrollLeft<=0)||(e.deltaY>0&&el.scrollLeft>=max))return;
    e.preventDefault(); el.scrollLeft+=e.deltaY},{passive:false});
  let down=false,sx=0,sl=0,moved=false;
  el.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse")return;down=true;moved=false;sx=e.clientX;sl=el.scrollLeft});
  addEventListener("pointermove",e=>{if(!down)return;const dx=e.clientX-sx;if(Math.abs(dx)>5){moved=true;el.classList.add("dragging")}el.scrollLeft=sl-dx});
  addEventListener("pointerup",()=>{down=false;setTimeout(()=>el.classList.remove("dragging"),0)});
  el.addEventListener("click",e=>{if(moved){e.stopPropagation();e.preventDefault();moved=false}},true);
}
["#progTabs","#sysTabs","#lifeTabs","#cats","#diets","#recChips"].forEach(s=>makeScroller($(s)));

/* ---------- science council orbit ---------- */
const orbit=$("#orbit"), oc=$("#orbitCenter");
orbit.innerHTML=TEAM.map(([id,ru,la],i)=>`<button class="face" style="--a:${(360/TEAM.length*i).toFixed(2)}deg" data-i="${i}" aria-label="${ru} (${la})"><span><img src="img/team/${id}.jpg" alt="${ru}" loading="lazy"></span></button>`).join("");
const faces=[...orbit.querySelectorAll(".face")];
let rot=0, paused=false, pinned=-1, last=performance.now();
const still=matchMedia("(prefers-reduced-motion:reduce)").matches;
function showPerson(i){
  if(i<0){oc.classList.remove("show");orbit.classList.remove("dim");faces.forEach(f=>f.classList.remove("on"));return}
  const [id,ru,la]=TEAM[i];
  $("#ocImg").src=`img/team/${id}.jpg`; $("#ocName").textContent=ru; $("#ocLatin").textContent=la;
  oc.classList.add("show"); orbit.classList.add("dim"); faces.forEach((f,k)=>f.classList.toggle("on",k===i));
}
orbit.addEventListener("pointerover",e=>{const f=e.target.closest(".face");if(f&&e.pointerType==="mouse"){paused=true;showPerson(+f.dataset.i)}});
orbit.addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&pinned<0){paused=false;showPerson(-1)}});
orbit.addEventListener("click",e=>{const f=e.target.closest(".face");if(!f)return;const i=+f.dataset.i;
  if(pinned===i){pinned=-1;paused=false;showPerson(-1)}else{pinned=i;paused=true;showPerson(i)}});
document.addEventListener("click",e=>{if(pinned>=0&&!e.target.closest(".orbit")){pinned=-1;paused=false;showPerson(-1)}});
let orbitVisible=false;
new IntersectionObserver(es=>orbitVisible=es[0].isIntersecting).observe(orbit);
(function spin(t){
  const dt=Math.min(t-last,50); last=t;
  if(!paused&&!still&&orbitVisible){rot=(rot+dt*0.006)%360;orbit.style.setProperty("--rot",rot.toFixed(2)+"deg")}
  requestAnimationFrame(spin);
})(performance.now());

/* ---------- video ---------- */
document.querySelectorAll(".video-box[data-yt]").forEach(b=>b.onclick=()=>{if(b.querySelector("iframe"))return;const s=b.dataset.start?`&start=${b.dataset.start}`:"";b.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&rel=0${s}" title="${b.dataset.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`});

/* ---------- nav ---------- */
$("#burger").onclick=()=>$("#menu").classList.toggle("open");
$("#menu").onclick=e=>{if(e.target.closest("a"))$("#menu").classList.remove("open")};
const links=[...document.querySelectorAll('.menu a[href^="#"]')]; // только разделы этой страницы, не ссылки на другие
const secObs=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)links.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+en.target.id))}),{rootMargin:"-45% 0px -50% 0px"});
links.forEach(a=>{const s=document.querySelector(a.getAttribute("href"));if(s)secObs.observe(s)});
addEventListener("scroll",()=>document.querySelector("header").classList.toggle("scrolled",scrollY>10),{passive:true});

/* reveal + animated bars */
const rvObs=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add("in");rvObs.unobserve(en.target)}}),{threshold:.15});
document.querySelectorAll(".rv,.ntc,.study").forEach(el=>rvObs.observe(el));

render(); showSys(0); showProg(0); renderRec(); syncList();

/* ---------- видео о продукте ---------- */
function vidEyebrow(v,p){return v.eyebrow?v.eyebrow:p?"Өнім туралы бейне":"Жиынтық туралы бейне"}
function vidNote(v){return v.note?esc(v.note)+" · ":""}
function vidLinkBtn(v){return '<a class="btn btn-primary" href="'+(document.documentElement.lang==="kk"?"kk/":"")+v.link+'">'+esc(v.linkLabel)+'</a>'}
function openVideo(id){
  const v=VIDEOS[id]; if(!v) return; const p=byId[id], s=SETS.find(x=>x.video===id); if(!p&&!s&&!v.name) return;
  const name=p?"FitLine "+p.name:s?s.name:v.name;
  openModal(`<button class="close" data-close aria-label="Жабу">×</button>
   <div class="rh pv"><span class="eyebrow">${vidEyebrow(v,p)}</span><h3>${esc(name)}</h3>
   <div class="rh-video"><video controlslist="nodownload noremoteplayback" disablepictureinpicture oncontextmenu="return false" controls playsinline autoplay preload="metadata" poster="${v.poster}"><source src="${v.src}" type="video/mp4"></video></div>
   <p class="rh-lang">${vidNote(v)}${vidLangLong(v)} · ${v.dur}</p>
   <div class="m-actions">${p?prodDetailBtn(id):s?setDetailBtn(s):vidLinkBtn(v)}
   <a class="btn btn-ghost" href="${waLink("Сәлеметсіз бе! FitLine-Club сайтынан бейнені көрдім: "+name+". Толығырақ білгім келеді.")}" target="_blank" rel="noopener">💬 WhatsApp-та сұрау</a></div></div>`,true);
  if(window.ym)ym(115043559,"reachGoal","product_video",{product:id});
}

/* ---------- помощь в регистрации (видео + шаги) ---------- */
const REG_STEPS=["«Тіркелу» сілтемесін ашыңыз — онда демеушіңіздің нөмірі бар","Бастапқы жиынтықты таңдаңыз — мысалы, Manager Quickstart","Таңдалған өнімдерді автотапсырысқа қосыңыз (қалауыңыз бойынша)","Жеке деректерді толтырыңыз: аты-жөні, мекенжай, телефон және e-mail","Жеткізу тәсілін таңдаңыз","Тапсырыс қорытындысын тексеріңіз","Төлем тәсілін таңдап, тапсырысты растаңыз","Дайын: сіз серіктестің жеке нөмірін аласыз"];
function openRegHelp(){
  openModal('<button class="close" data-close aria-label="Закрыть">×</button>'+
   '<div class="rh"><span class="eyebrow">Тіркелуге көмек</span><h3>PM-International-ға қалай тіркелуге болады</h3>'+
   '<p class="rh-sub">2 минуттық бейненұсқаулық: сілтемеден серіктестің жеке нөміріне дейінгі бүкіл жол.</p>'+
   '<div class="rh-video"><video controlslist="nodownload noremoteplayback" disablepictureinpicture oncontextmenu="return false" controls playsinline preload="none" poster="img/reg-video-poster.jpg"><source src="video/registration-ru.mp4?v=2" type="video/mp4"></video></div>'+
   '<p class="rh-lang">Бейне орыс тілінде</p>'+
   '<ol class="rh-steps">'+REG_STEPS.map(t=>"<li>"+t+"</li>").join("")+'</ol>'+
   '<p class="rh-note">💬 Бірдеңе шықпай жатыр ма? Маған жазыңыз — тіркелуден қадам-қадаммен өтуге көмектесемін.</p>'+
   '<div class="m-actions"><a class="btn btn-reg" href="'+REG_URL+'" target="_blank" rel="noopener">✨ Тіркелуге өту</a>'+
   '<a class="btn btn-primary" href="'+waLink("Сәлеметсіз бе! FitLine-Club сайтынан жазып отырмын. PM-International-ға тіркелуге көмектесіңізші.")+'" target="_blank" rel="noopener">💬 Көмек керек — WhatsApp</a></div></div>',true);
  if(window.ym)ym(115043559,"reachGoal","reg_help");
}
document.addEventListener("click",e=>{if(e.target.closest("[data-reghelp]")){e.preventDefault();openRegHelp()}});
if(location.hash==="#reg-help")setTimeout(openRegHelp,300);
addEventListener("hashchange",()=>{if(location.hash==="#reg-help")openRegHelp()});

/* прямая ссылка на тест: fitline-club.asia/test или /#test */
function quizFromLink(){
  if(location.hash==="#test"){
    document.getElementById("qb")?.scrollIntoView({behavior:"instant",block:"center"});
    setTimeout(()=>openQuiz(true,true),300);
  }
}
quizFromLink(); addEventListener("hashchange",quizFromLink);

// Переключатель языка: сохраняем место на странице
document.querySelectorAll("[data-lang]").forEach(l=>l.addEventListener("click",()=>{l.href=l.getAttribute("href").split("#")[0]+location.hash}));

document.addEventListener("play",e=>{if(e.target.id==="mpVideo")e.target.parentNode.classList.add("on")},true);
/* видео «Маркетинг план»: плашки и главы открывают видео с нужного момента */
document.addEventListener("click",e=>{const b=e.target.closest("[data-mp]");if(!b)return;const v=document.getElementById("mpVideo");if(!v)return;e.preventDefault();
  v.parentNode.scrollIntoView({behavior:"smooth",block:"center"});
  const t=+b.dataset.mp||0;v.parentNode.classList.add("on");const go=()=>{try{v.currentTime=t}catch(_){};v.play().catch(()=>{})};
  if(v.readyState>=1)go();else{v.preload="metadata";v.addEventListener("loadedmetadata",go,{once:true});v.load()}
  if(window.ym)ym(115043559,"reachGoal","marketing_plan",{t})});

/* Часы на первом экране и скидка 10 % на одну минуту. Минута настоящая: даётся один раз, начало хранится в браузере. */
(()=>{
  const ck=$("#ck"),of=$("#of"),btn=$("#ofb"),num=$("#ofs"); if(!ck||!of) return;
  const KEY="fl10",MIN=60000,items=[...ck.querySelectorAll(".ck-i")],p2=n=>("0"+n).slice(-2);
  let mem=null,last=-1;
  const get=()=>{try{return JSON.parse(localStorage.getItem(KEY))||mem}catch(e){return mem}}, put=v=>{mem=v;try{localStorage.setItem(KEY,JSON.stringify(v))}catch(e){}};
  const st=get()||{s:Date.now()}; put(st);
  const code=()=>{const d=new Date();return "FL10-"+p2(d.getDate())+p2(d.getMonth()+1)+"-"+p2(d.getHours())+p2(d.getMinutes())+p2(d.getSeconds())};
  const link=c=>"https://wa.me/"+WHATSAPP+"?text="+encodeURIComponent("Сәлеметсіз бе! 10 % жеңілдікпен тапсырыс бергім келеді. Менің кодым: "+c);
  const taken=()=>{of.hidden=false;num.hidden=true;btn.classList.remove("last");btn.classList.add("got");$("#off").style.transform="none";$("#oft").textContent="10 % жеңілдік сіздікі: WhatsApp-ты ашу";btn.href=link(st.c);$("#ofn").textContent="Үлгердіңіз! "+st.c+" коды хабарламада тұр, 24 сағат жарамды"};
  btn.addEventListener("click",e=>{if(st.c)return;if(Date.now()-st.s>=MIN){e.preventDefault();return}st.c=code();st.t=Date.now();put(st);btn.href=link(st.c);setTimeout(taken,50)});
  if(st.c){if(Date.now()-st.t<864e5)taken()}else if(Date.now()-st.s<MIN)of.hidden=false;
  const tick=()=>{
    const el=Math.max(0,Date.now()-st.s),n=Math.floor(el/1000); if(n===last)return; last=n;
    $("#ckh").style.transform="rotate("+6*n+"deg)"; const a=Math.round((n%60)/5)%12; items.forEach((x,i)=>x.classList.toggle("on",i===a));
    if(st.c||of.hidden)return; const l=Math.ceil((MIN-el)/1000);
    if(l<=0){of.classList.add("gone");setTimeout(()=>{of.hidden=true},650)}
    else{num.textContent=l>=60?"1:00":"0:"+p2(l);$("#off").style.transform="scaleX("+l/60+")";btn.classList.toggle("last",l<=10)}
  };
  tick();setInterval(tick,200);
})();
