(function(){
var T={ru:{p:"НЕЗАВИСИМЫЙ ПАРТНЁР",i:"Установить на телефон",c:"Каталог FitLine",w:"Не гасить экран",h:"Как установить часы",hi:"Для iPhone",ha:"Для Android",o:"Понятно",
ios:["Откройте эту страницу в Safari и нажмите «Поделиться» (квадрат со стрелкой вверх).","Выберите «На экран „Домой“».","Нажмите «Добавить». Часы появятся среди приложений."],
and:["Откройте эту страницу в Chrome и нажмите ⋮ справа вверху.","Выберите «Установить приложение» или «Добавить на главный экран».","Подтвердите. Часы появятся среди приложений."]},
kk:{p:"ТӘУЕЛСІЗ СЕРІКТЕС",i:"Телефонға орнату",c:"FitLine каталогы",w:"Экранды сөндірмеу",h:"Сағатты қалай орнатуға болады",hi:"iPhone үшін",ha:"Android үшін",o:"Түсінікті",
ios:["Бұл бетті Safari-де ашып, «Бөлісу» түймесін басыңыз (жоғары қараған көрсеткісі бар шаршы).","«Басты экранға» қосу тармағын таңдаңыз.","«Қосу» түймесін басыңыз. Сағат қолданбалар арасында пайда болады."],
and:["Бұл бетті Chrome-да ашып, жоғарғы оң жақтағы ⋮ белгісін басыңыз.","«Қолданбаны орнату» немесе «Негізгі экранға қосу» тармағын таңдаңыз.","Растаңыз. Сағат қолданбалар арасында пайда болады."]}};
var DAYS={ru:["воскресенье","понедельник","вторник","среда","четверг","пятница","суббота"],kk:["жексенбі","дүйсенбі","сейсенбі","сәрсенбі","бейсенбі","жұма","сенбі"]},
MON={ru:["января","февраля","марта","апреля","мая","июня","июля","августа","сентября","октября","ноября","декабря"],kk:["қаңтар","ақпан","наурыз","сәуір","мамыр","маусым","шілде","тамыз","қыркүйек","қазан","қараша","желтоқсан"]};
var $=function(i){return document.getElementById(i)},items=[].slice.call(document.querySelectorAll(".ck-i")),L="ru",last=-1,prompt=null,lock=null,want=false;
var ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1),alone=matchMedia("(display-mode:standalone)").matches||matchMedia("(display-mode:fullscreen)").matches||navigator.standalone===true;
function store(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function lang(l){L=l;document.documentElement.lang=l;var t=T[l];document.querySelector("link[rel=manifest]").href="/clock/manifest"+(l==="kk"?".kk":"")+".webmanifest";document.querySelectorAll("[data-t]").forEach(function(e){e.textContent=t[e.dataset.t]});$("lang").textContent=l==="kk"?"РУС":"ҚАЗ";$("home").href=l==="kk"?"/kk.html":"/";$("cat").href=l==="kk"?"/kk/products/":"/products/";
items.forEach(function(a){a.href=a.getAttribute("href").replace(/^(\/kk)?\/products/,l==="kk"?"/kk/products":"/products")});$("steps").innerHTML="";(ios?["ios","and"]:["and","ios"]).forEach(function(k){var h=document.createElement("h3"),o=document.createElement("ol");h.textContent=t[k==="ios"?"hi":"ha"];t[k].forEach(function(s){var li=document.createElement("li");li.textContent=s;o.appendChild(li)});$("steps").appendChild(h);$("steps").appendChild(o)});last=-1;tick()}
function p2(n){return("0"+n).slice(-2)}
var turn=0,ps=null;
function tick(){var d=new Date(),s=d.getSeconds();if(s===last)return;last=s;var m=d.getMinutes(),h=d.getHours();
if(ps!==null&&s<ps)turn++;ps=s;
$("sh").style.transform="rotate("+(turn*360+s*6)+"deg)";$("mh").style.transform="rotate("+(m*6+s*.1)+"deg)";$("hh").style.transform="rotate("+((h%12)*30+m*.5)+"deg)";
var k=Math.round(s/5)%12;items.forEach(function(x,i){x.classList.toggle("on",i===k)});
$("tm").textContent=p2(h)+":"+p2(m);$("dt").textContent=DAYS[L][d.getDay()]+", "+d.getDate()+" "+MON[L][d.getMonth()]}
$("lang").onclick=function(){var l=L==="ru"?"kk":"ru";store("fl-clock-lang",l);lang(l)};
if(alone)$("inst").hidden=true;
addEventListener("beforeinstallprompt",function(e){e.preventDefault();prompt=e});addEventListener("appinstalled",function(){$("inst").hidden=true});
$("inst").onclick=function(){if(prompt){prompt.prompt();prompt=null}else $("how").showModal()};$("ok").onclick=function(){$("how").close()};
function wake(){if(!want||!navigator.wakeLock)return;navigator.wakeLock.request("screen").then(function(l){if(!want){l.release();return}lock=l}).catch(function(){want=false;$("wake").setAttribute("aria-pressed","false")})}
if(!("wakeLock" in navigator)){$("wake").hidden=true;$("cat").classList.add("one")}
$("wake").onclick=function(){want=!want;this.setAttribute("aria-pressed",want);if(want)wake();else if(lock){lock.release();lock=null}};
document.addEventListener("visibilitychange",function(){if(!document.hidden){last=-1;tick();wake()}});
var P=new URLSearchParams(location.search),q=P.get("lang");if(q==="kk"||q==="ru")store("fl-clock-lang",q);else q=null;lang(q||store("fl-clock-lang")||(P.get("l")==="kk"?"kk":(/^kk/i.test(navigator.language)?"kk":"ru")));
setInterval(tick,100);
if("serviceWorker" in navigator)navigator.serviceWorker.register("/clock/sw.js",{scope:"/clock/"});
})();
