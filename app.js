/* ---------- helpers ---------- */
const $ = s=>document.querySelector(s);
const esc = s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const byId = Object.fromEntries(P.map(p=>[p.id,p]));
const toast = t=>{const el=$("#toast");el.textContent=t;el.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove("on"),2200)};
const centerIn=(box,el)=>{if(box&&el)box.scrollTo({left:el.offsetLeft-box.clientWidth/2+el.offsetWidth/2,behavior:"smooth"})};
const goTo = sel=>document.querySelector(sel)?.scrollIntoView({behavior:"smooth"});
let list = JSON.parse(localStorage.getItem("fl-list")||"[]").filter(id=>byId[id]);

/* official links */
document.querySelectorAll("[data-reg]").forEach(a=>a.href=REG_URL);
document.querySelectorAll("[data-shop]").forEach(a=>a.href=off("/products"));
document.querySelectorAll("[data-club]").forEach(a=>a.href=off("/fitline-club"));
document.querySelectorAll("[data-official]").forEach(a=>a.href=off("/"+a.dataset.official));

/* contacts */
document.querySelectorAll("[data-tel]").forEach(a=>a.href="tel:"+PHONE);
document.querySelectorAll("[data-phone-txt]").forEach(e=>e.textContent=PHONE_TXT);
document.querySelectorAll("[data-wa]").forEach(a=>a.href=`https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Здравствуйте! Пишу с сайта FitLine-Club, хочу получить консультацию по продуктам FitLine.")}`);

/* ---------- 8 reasons ---------- */
$("#reasons").innerHTML=REASONS.map(([t,d],i)=>`<div class="reason rv"><i>${String(i+1).padStart(2,"0")}</i><b>${t}</b><p>${d}</p></div>`).join("");

/* ---------- modular system ---------- */
const sysTabs=$("#sysTabs");
sysTabs.innerHTML=SYSTEM.map((s,i)=>`<button class="tab ${i?"":"on"}" data-i="${i}" role="tab">${s.name}</button>`).join("");
function showSys(i){
  const s=SYSTEM[i];
  $("#sysPanel").innerHTML=`<div class="sys-img"><img src="img/${s.img}.jpg" alt="${esc(s.name)}"></div>
   <div class="sys-body"><span class="k">${s.k}</span><h3>${s.title}</h3><p>${s.text}</p>${s.foot?`<p class="foot">${s.foot}</p>`:""}
   <h4 style="font-size:13px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);margin-top:18px">Продукты</h4>
   <div class="mini-row">${s.items.map(id=>`<button class="mini" data-open="${id}"><img src="img/${id}.jpg" alt="">${byId[id].name}</button>`).join("")}</div>
   ${s.go?`<p style="margin-top:20px"><a class="link" href="${s.go}" ${s.prog!=null?`data-prog="${s.prog}"`:""}>${s.goText}</a></p>`:""}</div>`;
  sysTabs.querySelectorAll(".tab").forEach((t,k)=>t.classList.toggle("on",k===i));
}
sysTabs.onclick=e=>{const b=e.target.closest(".tab");if(b){showSys(+b.dataset.i);centerIn(sysTabs,b)}};

/* ---------- catalog ---------- */
let curCat="all", diets=new Set(), query="";
const cats=$("#cats");
cats.innerHTML=`<button class="chip on" data-cat="all">Все</button>`+Object.entries(CATS).map(([k,v])=>`<button class="chip" data-cat="${k}">${v}</button>`).join("");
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
function card(p){
  const inL=list.includes(p.id);
  const tags=[...p.diet].map(d=>`<i>${{v:"Vegan",g:"GF",l:"LF"}[d]}</i>`).join("");
  return `<article class="p-card" data-open="${p.id}" tabindex="0" role="button" aria-label="${esc(p.name)}">
    <div class="img"><img src="img/${p.id}.jpg" alt="${esc(p.name)}" loading="lazy"></div>
    <div class="body"><span class="cat">${CATS[p.cats[0]]}</span><h3>${esc(p.name)}</h3><p>${esc(p.tag)}</p>
    <div class="row"><div class="diet-tags">${tags}</div><button class="add ${inL?"in":""}" data-add="${p.id}" aria-label="В список">${inL?"✓":"＋"}</button></div></div></article>`;
}
function render(){
  const res=P.filter(p=>(curCat==="all"||p.cats.includes(curCat))
    &&[...diets].every(d=>p.diet.includes(d))
    &&(!query||(p.name+" "+p.tag+" "+p.ben.join(" ")+" "+p.comp+" "+p.cats.map(c=>CATS[c]).join(" ")).toLowerCase().includes(query)));
  $("#grid").innerHTML=res.map(card).join("");
  $("#empty").style.display=res.length?"none":"block";
}

/* ---------- needs ---------- */
$("#needsRow").innerHTML=NEEDS.map((n,i)=>`<button class="need" data-need="${i}"><span class="ic">${n.ic}</span>${n.t}${n.d?`<small>показать продукты</small>`:`<small>подробнее</small>`}</button>`).join("");
$("#needsRow").onclick=e=>{const b=e.target.closest(".need");if(!b)return;const n=NEEDS[+b.dataset.need];
  if(n.info)toast(n.info); if(n.d) setTimeout(()=>setDiet(n.d), n.info?400:0)};
document.querySelector("[data-diet-go]").onclick=e=>setDiet(e.currentTarget.dataset.dietGo);

/* ---------- product modal ---------- */
const modal=$("#modal"), overlay=$("#overlay"), drawer=$("#drawer");
function openModal(html,wide){modal.innerHTML=html;modal.classList.remove("health-m","big");modal.classList.toggle("wide",!!wide);modal.scrollTop=0;modal.classList.add("on");overlay.classList.add("on");document.body.style.overflow="hidden";modal.querySelector(".close").focus()}
function openP(id){
  const p=byId[id]; if(!p) return;
  const inL=list.includes(id);
  openModal(`<button class="close" data-close aria-label="Закрыть">×</button>
   <div class="m-img"><img src="img/${p.id}.jpg" alt="${esc(p.name)}"></div>
   <div class="m-body"><span class="eyebrow">${p.cats.map(c=>CATS[c]).join(" · ")}</span><h3>FitLine ${esc(p.name)}</h3><p class="tag">${esc(p.tag)}</p>
   ${p.diet?`<div class="diet-tags" style="margin-bottom:6px">${[...p.diet].map(d=>`<i>${DIETS[d]}</i>`).join("")}</div>`:""}
   <h4>Для чего</h4><ul>${p.ben.map(b=>`<li>${esc(b)}</li>`).join("")}</ul>
   <h4>Состав</h4><p style="font-size:15px;color:var(--ink-2)">${esc(p.comp)}</p>
   <h4>Применение</h4><div class="use">${esc(p.use)}</div>
   <div class="m-actions"><button class="btn btn-primary" data-add="${p.id}">${inL?"✓ В списке":"＋ Добавить в список"}</button><a class="btn btn-ghost" href="${off("/products")}" target="_blank" rel="noopener">В магазин ↗</a></div></div>`);
}
function closeAll(){modal.classList.remove("on");drawer.classList.remove("on");overlay.classList.remove("on");document.body.style.overflow=""}
overlay.onclick=closeAll;
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeAll();if(e.key==="Enter"&&e.target.matches(".p-card"))openP(e.target.dataset.open)});

/* ---------- my list ---------- */
function msg(){return "Здравствуйте! Пишу с сайта FitLine-Club. Хочу узнать подробнее о продуктах FitLine:\n"+list.map((id,i)=>`${i+1}. ${byId[id].name}`).join("\n")}
function waLink(text){return WHATSAPP?`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`:"#"}
function syncList(){
  localStorage.setItem("fl-list",JSON.stringify(list));
  const c=$("#listCount");c.textContent=list.length;c.classList.toggle("on",list.length>0);
  $("#dItems").innerHTML=list.length?list.map(id=>`<div class="d-item"><img src="img/${id}.jpg" alt=""><b>${esc(byId[id].name)}</b><button data-rm="${id}" aria-label="Убрать">×</button></div>`).join("")
    :`<p style="color:var(--muted);padding:20px 0">Список пуст. Нажмите ＋ на карточке продукта, чтобы добавить.</p>`;
  $("#sendList").href=waLink(msg());
  document.querySelectorAll("[data-add]").forEach(b=>{const on=list.includes(b.dataset.add);b.classList.toggle("in",on);
    b.textContent=b.classList.contains("btn")?(on?"✓ В списке":"＋ Добавить в список"):(on?"✓":"＋")});
}
function toggle(id){if(list.includes(id)){list=list.filter(x=>x!==id);toast("Убрано из списка")}else{list.push(id);toast("Добавлено в список")}syncList()}
function openDrawer(){drawer.classList.add("on");overlay.classList.add("on");document.body.style.overflow="hidden"}
$("#openList").onclick=openDrawer; $("#ctaList").onclick=openDrawer; $("#closeDrawer").onclick=closeAll;
$("#copyList").onclick=()=>{if(!list.length)return toast("Список пуст");navigator.clipboard.writeText(msg()).then(()=>toast("Скопировано"))};
function noWa(e){if(!WHATSAPP){e.preventDefault();toast("Номер WhatsApp ещё не указан")}}
$("#sendList").addEventListener("click",e=>{if(!list.length){e.preventDefault();return toast("Сначала добавьте продукты")}noWa(e)});
$("#waBtn").href=waLink("Здравствуйте! Пишу с сайта FitLine-Club, хочу получить консультацию по продуктам FitLine.");
$("#waBtn").addEventListener("click",noWa);

/* ---------- programs ---------- */
const progTabs=$("#progTabs");
progTabs.innerHTML=PROGRAMS.map((p,i)=>`<button class="prog-tab ${i?"":"on"}" role="tab" data-i="${i}"><span class="e">${p.e}</span>${p.name}</button>`).join("");
function showProg(i){
  const p=PROGRAMS[i];
  $("#progPanel").innerHTML=`<h3>${p.e} ${p.name}</h3><p class="sub">${p.sub}</p>
   <div class="steps">${p.items.map(([id,how])=>`<button class="step" data-open="${id}"><img src="img/${id}.jpg" alt=""><div><b>${byId[id].name}</b><span>${how}</span></div></button>`).join("")}</div>
   <div class="gives"><h4>Программа обеспечивает</h4><ul>${p.gives.map(g=>`<li>${g}</li>`).join("")}</ul></div>${p.note?`<p class="note">${p.note}</p>`:""}`;
  progTabs.querySelectorAll(".prog-tab").forEach((t,k)=>t.classList.toggle("on",k===i));
  centerIn(progTabs,progTabs.children[i]);
}
progTabs.onclick=e=>{const b=e.target.closest(".prog-tab");if(b)showProg(+b.dataset.i)};

/* ---------- athletes ---------- */
$("#feds").innerHTML=FEDS.map(([a,n])=>`<span><b>${a}</b>${n}</span>`).join("");
const sports=[...new Set(ATHLETES.map(a=>a[2]))].sort((a,b)=>a.localeCompare(b,"ru"));
const countries=[...new Set(ATHLETES.map(a=>a[1]))].sort((a,b)=>a.localeCompare(b,"ru"));
$("#athSport").innerHTML=`<option value="">Все виды спорта</option>`+sports.map(s=>`<option>${s}</option>`).join("");
$("#athCountry").innerHTML=`<option value="">Все страны</option>`+countries.map(s=>`<option>${s}</option>`).join("");
let athShown=12;
function renderAth(){
  const sp=$("#athSport").value, co=$("#athCountry").value;
  const res=ATHLETES.filter(a=>(!sp||a[2]===sp)&&(!co||a[1]===co));
  $("#athGrid").innerHTML=res.slice(0,athShown).map(([n,c,s,d])=>`<div class="ath"><div class="av">${SPORT_IC[s]||"🏅"}</div><div><span class="meta">${s} · ${c}</span><b>${n}</b><p>${d}</p></div></div>`).join("")||`<p class="muted">Нет спортсменов по этому фильтру.</p>`;
  $("#athMore").hidden=res.length<=athShown;
}
$("#athSport").onchange=$("#athCountry").onchange=()=>{athShown=12;renderAth()};
$("#athMore").onclick=()=>{athShown+=12;renderAth()};

/* ---------- lifestyle ---------- */
const lifeTabs=$("#lifeTabs");
function showLife(name){
  lifeTabs.querySelectorAll(".tab").forEach(t=>t.classList.toggle("on",t.dataset.life===name));
  ["recipes","workouts","blog"].forEach(n=>$("#life-"+n).hidden=n!==name);
}
lifeTabs.onclick=e=>{const b=e.target.closest(".tab");if(b)showLife(b.dataset.life)};
const REC_F=["Все","Вегетарианские","Завтрак","Обед","Перекус","Низкокалорийно"];
let recF="Все";
$("#recChips").innerHTML=REC_F.map((f,i)=>`<button class="chip ${i?"":"on"}" data-f="${f}">${f==="Вегетарианские"?"🥕 ":""}${f}</button>`).join("");
$("#recChips").onclick=e=>{const b=e.target.closest(".chip");if(!b)return;recF=b.dataset.f;renderRec()};
function renderRec(){
  $("#recChips").querySelectorAll(".chip").forEach(c=>c.classList.toggle("on",c.dataset.f===recF));
  const res=RECIPES.filter(r=>recF==="Все"||(recF==="Вегетарианские"?r.veg:r.tags.includes(recF)));
  $("#recGrid").innerHTML=res.map(r=>`<button class="rec" data-rec="${r.id}"><div class="pic" style="background:${r.bg}">${r.e}<div class="tags">${r.veg?`<i class="veg">Вегетарианское</i>`:""}${r.tags.map(t=>`<i>${t}</i>`).join("")}</div></div>
    <div class="body"><h3>${r.name}</h3><p>${r.desc}</p><div class="facts-row"><span>⏱ ${r.min} мин</span><span>🔥 ${r.kcal} ккал</span>${r.product?`<span style="color:var(--red)">+ FitLine</span>`:""}</div></div></button>`).join("");
}
function openRec(id){
  const r=RECIPES.find(x=>x.id===id);
  openModal(`<button class="close" data-close aria-label="Закрыть">×</button>
   <div class="m-hero" style="background:${r.bg}">${r.e}</div>
   <div class="m-body"><span class="eyebrow">${r.veg?"Вегетарианское · ":""}${r.tags.join(" · ")}</span><h3>${r.name}</h3>
   <p class="tag">⏱ ${r.min} мин · 🔥 ${r.kcal} ккал на порцию</p><p style="color:var(--ink-2)">${r.desc}</p>
   <div class="m-cols"><div><h4>Ингредиенты</h4><ul>${r.ing.map(i=>`<li>${i}</li>`).join("")}</ul></div>
   <div><h4>Приготовление</h4><ol>${r.steps.map(s=>`<li>${s}</li>`).join("")}</ol></div></div>
   ${r.product?`<div class="m-actions"><button class="btn btn-ghost" data-open="${r.product}">О продукте ${byId[r.product].name}</button></div>`:""}
   <p class="small" style="margin-top:18px">Источник: fitline.com (перевод).</p></div>`,true);
}
$("#recGrid").onclick=e=>{const b=e.target.closest(".rec");if(b)openRec(b.dataset.rec)};
document.querySelector("[data-recipes-veg]").onclick=()=>{showLife("recipes");recF="Вегетарианские";renderRec();goTo("#lifestyle")};
$("#woGrid").innerHTML=WORKOUTS.map(([ic,t,c,m])=>`<a class="wo" href="${off("/workouts")}" target="_blank" rel="noopener"><div class="top"><span class="ic">${ic}</span><span class="min">${m} мин</span></div><b>${t}</b><span>${c}</span></a>`).join("");
$("#blogGrid").innerHTML=BLOG.map(([c,t])=>`<a class="post" href="${off("/blogs")}" target="_blank" rel="noopener"><span>${c}</span><b>${t}</b><em>Читать на fitline.com ↗</em></a>`).join("");

/* ---------- health ---------- */
const renderHealth=q=>{const r=HEALTH.filter(h=>!q||(h.name+" "+h.sub).toLowerCase().includes(q));$("#healthGrid").innerHTML=r.map((h,i)=>`<button class="h-card" style="--i:${i};--hc:${h.c}" data-health="${h.id}"><span class="hic">${h.ic}</span><span><b>${h.name}</b><small>${h.sub}</small></span><span class="go">›</span></button>`).join("")||`<p class="h-none">Ничего не нашлось. Напишите нам в WhatsApp — подскажем.</p>`};
renderHealth("");
$("#healthQ").oninput=e=>renderHealth(e.target.value.trim().toLowerCase());
const prName=id=>id==="hd"?"Heart DUO":"FitLine "+byId[id].name;
const prImg=id=>id==="hd"?`<span class="pi duo"><img src="img/omega.jpg" alt=""><img src="img/q10.jpg" alt=""></span>`:`<span class="pi"><img src="img/${id}.jpg" alt=""></span>`;
const prRow=([id,dose])=>`<div class="pr">${prImg(id)}<div><b>${prName(id)}${id==="hd"?" <small style=\"font-weight:500;color:var(--muted)\">(Омега 3+E + Q10)</small>":""}</b><span>${dose}</span></div></div>`;
function healthProducts(h){return [...new Set([...h.am,...h.noon,...h.pm,...(h.extra||[])].flatMap(([id])=>id==="hd"?["omega","q10"]:[id]))]}
function openHealth(id){
  const h=HEALTH.find(x=>x.id===id);
  const slot=(cls,ic,t,arr,i)=>`<div class="slot ${cls}" style="--i:${i}"><h4><i>${ic}</i>${t}</h4>${arr.map(prRow).join("")}</div>`;
  openModal(`<button class="close" data-close aria-label="Закрыть">×</button><button class="font-btn" data-bigfont aria-label="Крупнее шрифт">A+</button>
   <div class="hm-head" style="--hc:${h.c}"><span class="hic">${h.ic}</span><div><small>Схема на день</small><h3>${h.name}</h3></div></div>
   <div class="hm"><p class="about">${h.about}</p>${h.warn?`<p class="warn">⚠️ ${h.warn}</p>`:""}
   ${h.tips?`<div class="tips">${h.tips.map(t=>`<span>✓ ${t}</span>`).join("")}</div>`:""}
   <div class="day">${slot("am","☀️","Утром",h.am,0)}${h.noon.length?slot("noon","🌤️","Днём",h.noon,1):""}${slot("pm","🌙","Вечером",h.pm,2)}</div>
   ${h.extra?`<h5>Дополнительно</h5>${h.extra.map(prRow).join("")}`:""}
   ${h.note?`<p class="note">💡 ${h.note}</p>`:""}
   <p class="disc">Это не лекарство и не замена лечению. Перед приёмом посоветуйтесь с врачом.</p>
   <div class="m-actions"><a class="btn btn-primary" href="${waLink("Здравствуйте! Пишу с сайта FitLine-Club. Интересует схема: «"+h.name+"».")}" target="_blank" rel="noopener" data-wa-h>💬 Спросить в WhatsApp</a>
   <button class="btn btn-ghost" data-addall="${h.id}">🛍 Всё в мой список</button><button class="btn btn-ghost" onclick="print()">🖨 Распечатать</button></div></div>`,true);
  modal.classList.add("health-m");
}
$("#healthGrid").onclick=e=>{const b=e.target.closest(".h-card");if(b)openHealth(b.dataset.health)};

/* ---------- global clicks ---------- */
document.addEventListener("click",e=>{
  const bf=e.target.closest("[data-bigfont]"); if(bf){const on=modal.classList.toggle("big");bf.textContent=on?"A−":"A+";return}
  const aa=e.target.closest("[data-addall]"); if(aa){const ids=healthProducts(HEALTH.find(x=>x.id===aa.dataset.addall));ids.forEach(id=>{if(!list.includes(id))list.push(id)});syncList();toast("Продукты схемы добавлены в список");return}
  const add=e.target.closest("[data-add]"); if(add){e.stopPropagation();toggle(add.dataset.add);return}
  const rm=e.target.closest("[data-rm]"); if(rm){toggle(rm.dataset.rm);return}
  const pr=e.target.closest("[data-prog]"); if(pr){showProg(+pr.dataset.prog)}
  if(e.target.closest("[data-close]")){closeAll();return}
  const op=e.target.closest("[data-open]"); if(op){openP(op.dataset.open)}
});

/* ---------- horizontal scrollers: arrows, fades, wheel & drag ---------- */
function makeScroller(el){
  const box=document.createElement("div"); box.className="hscroll";
  el.parentNode.insertBefore(box,el); box.appendChild(el);
  const mk=(dir)=>{const b=document.createElement("button");b.className="hs-btn hs-"+dir;b.setAttribute("aria-label",dir==="l"?"Прокрутить влево":"Прокрутить вправо");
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
$("#playBtn").onclick=()=>{$("#videoBox").innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/GmEKKDF1YJ8?autoplay=1&rel=0" title="Бизнес-презентация PM-International" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`};

/* ---------- nav ---------- */
$("#burger").onclick=()=>$("#menu").classList.toggle("open");
$("#menu").onclick=e=>{if(e.target.tagName==="A")$("#menu").classList.remove("open")};
const links=[...document.querySelectorAll(".menu a")];
const secObs=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)links.forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+en.target.id))}),{rootMargin:"-45% 0px -50% 0px"});
links.forEach(a=>{const s=document.querySelector(a.getAttribute("href"));if(s)secObs.observe(s)});
addEventListener("scroll",()=>document.querySelector("header").classList.toggle("scrolled",scrollY>10),{passive:true});

/* reveal + animated bars */
const rvObs=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add("in");rvObs.unobserve(en.target)}}),{threshold:.15});
document.querySelectorAll(".rv,.ntc,.study").forEach(el=>rvObs.observe(el));

render(); showSys(0); showProg(0); renderAth(); renderRec(); syncList();
