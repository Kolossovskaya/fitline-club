/* Страница «Спортсмены FitLine» (/sport/). Спортсмены и федерации — из data.js (ATHLETES, FEDS).
   Подключается в tools/pages.js. */
module.exports = ctx => {
  const { cat, wa, data, price, lang } = ctx;
  const P = id => cat + id + "/";
  const kk = lang === "kk";
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const A = data.ATHLETES || [], F = data.FEDS || [], IC = data.SPORT_IC || {};
  const sports = [...new Set(A.map(a => a[2]))].sort((a, b) => a.localeCompare(b, "ru"));
  const athCards = A.map(([n, c, s, d]) => `<div class="ath2" data-s="${esc(s)}"><span class="av">${IC[s] || "🏅"}</span><div><small>${esc(s)} · ${esc(c)}</small><b>${esc(n)}</b><p>${esc(d)}</p></div></div>`).join("");
  const chips = `<div class="sp-chips"><button type="button" class="on" data-s="">${kk ? "Барлығы" : "Все"} · ${A.length}</button>${sports.map(s => `<button type="button" data-s="${esc(s)}">${IC[s] || ""} ${esc(s)}</button>`).join("")}</div>`;
  const feds = `<div class="sp-feds">${F.map(([a, n]) => `<span><b>${esc(a)}</b>${esc(n)}</span>`).join("")}</div>`;
  const prod = (id, ru, kz) => { const p = price(id); return p ? `<li><a href="${P(id)}">${p.name}</a> — ${kk ? kz : ru} <span class="muted">· ${p.retail} ₸</span></li>` : ""; };
  const script = `<script>document.querySelector(".sp-chips").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;document.querySelectorAll(".sp-chips button").forEach(x=>x.classList.toggle("on",x===b));const s=b.dataset.s;document.querySelectorAll(".ath2").forEach(c=>c.hidden=!!s&&c.dataset.s!==s)});document.addEventListener("click",e=>{const v=e.target.closest(".yt");if(!v||v.querySelector("iframe"))return;const f=document.createElement("iframe");f.src="https://www.youtube-nocookie.com/embed/"+v.dataset.yt+"?autoplay=1&rel=0";f.allow="autoplay; encrypted-media; picture-in-picture";f.allowFullscreen=true;f.title="FitLine in Sport";v.innerHTML="";v.appendChild(f)});</script>`;
  const VID = "wk2cuyjDGNE";
  const video = `<div class="yt sp-video" data-yt="${VID}"><img src="https://i.ytimg.com/vi/${VID}/hqdefault.jpg" alt="${kk ? "FitLine спортта — бейне" : "FitLine в спорте — видео"}" loading="lazy" width="480" height="360"><button type="button" aria-label="${kk ? "Бейнені қосу" : "Смотреть видео"}"></button></div>`;

  const study = kk
    ? `<div class="sp-study"><div class="sp-study-t"><small>Анықтамалықтағы зерттеу</small><b>Munogen + Activize: төзімділік</b><p>14 әуесқой велосипедші (40–55 жас), 4 апта: Munogen жаттығудан 30 минут бұрын, Activize таңертең және жаттығу алдында.</p></div><div class="sp-num"><b>+24%</b><span>максималды май жағу</span></div><div class="sp-num"><b>+7,2%</b><span>лактат шегі</span></div></div>
<p class="sp-quote">«Бір айдан кейін эргометрдегі тест көрсеткіштерімнің бұрынғыдан әлдеқайда жоғары екенін көрсетті». <span>— Йенс Рот, кросс-триатлоннан Еуропа вице-чемпионы (анықтамалықтан)</span></p>`
    : `<div class="sp-study"><div class="sp-study-t"><small>Исследование из справочника</small><b>Munogen + Activize: выносливость</b><p>14 велолюбителей 40–55 лет, 4 недели: Munogen за 30 минут до тренировки, Activize утром и перед тренировкой.</p></div><div class="sp-num"><b>+24%</b><span>максимальное жиросжигание</span></div><div class="sp-num"><b>+7,2%</b><span>лактатный порог</span></div></div>
<p class="sp-quote">«Через месяц тест на эргометре показал, что мои показатели намного превосходят прежние». <span>— Йенс Рот, вице-чемпион Европы по кросс-триатлону (из справочника)</span></p>`;

  const stats = kk
    ? [["25+", "халықаралық спорт федерациясының тамақтану серіктесі"], ["1000+", "спортшы күнделікті FitLine қолданады"], ["20+ жыл", "жоғары жетістіктер спортында"], ["Кёльн тізімі®", "допингке тексерілген өнімдер"]]
    : [["25+", "международных федераций — официальный партнёр по питанию"], ["1000+", "спортсменов ежедневно используют FitLine"], ["20+ лет", "в спорте высших достижений"], ["Кёльнский список®", "продукты проверены на допинг"]];
  const statHTML = `<div class="sp-stats">${stats.map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join("")}</div>`;

  const ru = {
    title: "FitLine в спорте: спортсмены, федерации, Кёльнский список",
    desc: `FitLine для спортсменов: ${A.length} чемпионов и призёров, 25+ спортивных федераций, Кёльнский список® — проверка на допинг. Спортивное питание FitLine в Казахстане: Activize, Munogen, ProShape.`,
    h1: "FitLine в спорте: спортсмены и федерации",
    lead: `Короткий ответ: FitLine — официальный партнёр по питанию более 25 международных спортивных федераций, продукты внесены в Кёльнский список® (проверка на допинговые вещества). Ниже — ${A.length} спортсменов FitLine: олимпийские чемпионы, чемпионы мира и Европы, а также продукты, которые они используют.`,
    body: `
${statHTML}
${video}
<section class="blk pvid" id="video"><h2>Спортсмены о FitLine</h2><div class="vwrap"><video controlslist="nodownload noremoteplayback" disablepictureinpicture oncontextmenu="return false" controls playsinline preload="none" poster="/img/video-athletes.jpg"><source src="/video/athletes-ru.mp4?v=2" type="video/mp4"></video></div><p class="vnote">Личный опыт спортсменов · видео на русском языке · 3:52</p></section>

<section class="blk"><h2>Спортсмены FitLine</h2>
${chips}
<div class="ath2-grid">${athCards}</div>
</section>

<section class="blk"><h2>Федерации и клубы</h2>
<p>FitLine — партнёр по питанию национальных федераций и профессиональных клубов:</p>
${feds}
</section>

<section class="blk"><h2>Что такое Кёльнский список® и зачем он спортсменам</h2>
<p>Кёльнский список® — это перечень пищевых добавок, партии которых проверены независимой лабораторией на допинговые вещества. Спортсмены, которые проходят допинг-контроль, выбирают добавки из этого списка, чтобы не рисковать карьерой. Для обычного покупателя это знак чистоты и контроля качества.</p>
<p>Продукты FitLine производятся по стандарту GMP, а результаты независимых проверок можно открыть по QR-коду на упаковке. Подробнее о науке — в статье <a href="/blog/fitline-science/">«Научные исследования FitLine»</a>.</p>
</section>

<section class="blk"><h2>Исследование: выносливость</h2>
${study}
</section>

<section class="blk"><h2>Спортивное питание FitLine</h2>
<p>Программа «Фитнес» — продукты, которые FitLine рекомендует при тренировках:</p><ul class="sp-prod">
${prod("activize", "энергия и концентрация, утром и перед тренировкой", "")}
${prod("munogen", "2 капсулы за 30–60 минут до тренировки", "")}
${prod("proshape", "8 незаменимых аминокислот: 3 капсулы до и 3 после тренировки", "")}
${prod("gelenk", "для подвижности суставов при нагрузках", "")}
${prod("q10", "энергия клеток при нагрузках и усталости", "")}
</ul>
<p>Тренируетесь дома? Смотрите <a href="/workouts/">22 видеотренировки FitLine на 4–10 минут</a>.</p>
<div class="acts"><a class="btn wa" href="${wa("Здравствуйте! Пишу с сайта FitLine-Club, со страницы о спорте. Хочу подобрать спортивное питание.")}" target="_blank" rel="noopener">💬 Подобрать спортивное питание</a><a class="btn ghost" href="${cat}">Каталог и цены</a></div>
</section>
${script}`,
    faq: [
      ["Можно ли FitLine спортсменам, которые проходят допинг-контроль?", "Продукты FitLine внесены в Кёльнский список® — их партии проверяет независимая лаборатория на допинговые вещества. Поэтому FitLine выбирают профессиональные спортсмены и федерации."],
      ["Какие спортсмены используют FitLine?", `На этой странице — ${A.length} спортсменов FitLine: олимпийские чемпионы по бобслею, призёры Игр по дзюдо и биатлону, чемпионы мира по сноуборду, триатлону, ушу и другие.`],
      ["Что принимать перед тренировкой?", "FitLine рекомендует Activize утром и перед тренировкой, Munogen за 30–60 минут до нагрузки и ProShape Amino до и после тренировки. При хронических заболеваниях посоветуйтесь с врачом."],
      ["Что такое Кёльнский список?", "Это список пищевых добавок, партии которых проверены независимой лабораторией на допинговые вещества. Он помогает спортсменам выбирать безопасные добавки."],
      ["Где купить спортивное питание FitLine в Казахстане?", "В официальном магазине FitLine — самостоятельно или через партнёра PM-International, с доставкой по Казахстану. Цены — в каталоге на этом сайте."],
    ],
  };
  const kz = {
    title: "FitLine спортта: спортшылар, федерациялар, Кёльн тізімі",
    desc: `Спортшыларға арналған FitLine: ${A.length} чемпион мен жүлдегер, 25+ спорт федерациясы, Кёльн тізімі® — допингке тексеру. Қазақстандағы FitLine спорттық тамақтануы: Activize, Munogen, ProShape.`,
    h1: "FitLine спортта: спортшылар және федерациялар",
    lead: `Қысқа жауап: FitLine — 25-тен астам халықаралық спорт федерациясының ресми тамақтану серіктесі, өнімдері Кёльн тізіміне® енгізілген (допинг заттарына тексеру). Төменде — ${A.length} FitLine спортшысы: олимпиада чемпиондары, әлем және Еуропа чемпиондары, сондай-ақ олар қолданатын өнімдер.`,
    body: `
${statHTML}
${video}
<section class="blk pvid" id="video"><h2>Спортшылар FitLine туралы</h2><div class="vwrap"><video controlslist="nodownload noremoteplayback" disablepictureinpicture oncontextmenu="return false" controls playsinline preload="none" poster="/img/video-athletes.jpg"><source src="/video/athletes-ru.mp4?v=2" type="video/mp4"></video></div><p class="vnote">Спортшылардың жеке тәжірибесі · бейне орыс тілінде · 3:52</p></section>

<section class="blk"><h2>FitLine спортшылары</h2>
${chips}
<div class="ath2-grid">${athCards}</div>
</section>

<section class="blk"><h2>Федерациялар мен клубтар</h2>
<p>FitLine — ұлттық федерациялар мен кәсіби клубтардың тамақтану серіктесі:</p>
${feds}
</section>

<section class="blk"><h2>Кёльн тізімі® деген не және ол спортшыларға не үшін керек</h2>
<p>Кёльн тізімі® — партиялары тәуелсіз зертханада допинг заттарына тексерілген тағамдық қоспалардың тізімі. Допинг-бақылаудан өтетін спортшылар мансабын тәуекелге салмау үшін осы тізімнен қоспа таңдайды. Қарапайым сатып алушы үшін бұл — тазалық пен сапа бақылауының белгісі.</p>
<p>FitLine өнімдері GMP стандарты бойынша өндіріледі, тәуелсіз тексеру нәтижелерін қаптамадағы QR-код арқылы ашуға болады. Ғылым туралы толығырақ — <a href="/kk/blog/fitline-science/">«FitLine ғылыми зерттеулері»</a> мақаласында.</p>
</section>

<section class="blk"><h2>Зерттеу: төзімділік</h2>
${study}
</section>

<section class="blk"><h2>FitLine спорттық тамақтануы</h2>
<p>«Фитнес» бағдарламасы — FitLine жаттығу кезінде ұсынатын өнімдер:</p><ul class="sp-prod">
${prod("activize", "", "қуат пен зейін, таңертең және жаттығу алдында")}
${prod("munogen", "", "жаттығудан 30–60 минут бұрын 2 капсула")}
${prod("proshape", "", "8 алмастырылмайтын аминқышқылы: жаттығу алдында 3 және кейін 3 капсула")}
${prod("gelenk", "", "жүктеме кезінде буындардың қозғалғыштығы үшін")}
${prod("q10", "", "жүктеме мен шаршау кезінде жасуша қуаты")}
</ul>
<p>Үйде жаттығасыз ба? <a href="/kk/workouts/">4–10 минуттық 22 FitLine бейнежаттығуын</a> қараңыз.</p>
<div class="acts"><a class="btn wa" href="${wa("Сәлеметсіз бе! FitLine-Club сайтынан, спорт бетінен жазып отырмын. Спорттық тамақтану таңдағым келеді.")}" target="_blank" rel="noopener">💬 Спорттық тамақтану таңдау</a><a class="btn ghost" href="${cat}">Каталог және бағалар</a></div>
</section>
${script}`,
    faq: [
      ["Допинг-бақылаудан өтетін спортшыларға FitLine-ға бола ма?", "FitLine өнімдері Кёльн тізіміне® енгізілген — олардың партияларын тәуелсіз зертхана допинг заттарына тексереді. Сондықтан FitLine-ды кәсіби спортшылар мен федерациялар таңдайды."],
      ["FitLine-ды қандай спортшылар қолданады?", `Бұл бетте — ${A.length} FitLine спортшысы: бобслейден олимпиада чемпиондары, дзюдо мен биатлоннан Ойындар жүлдегерлері, сноуборд, триатлон, ушу және басқа спорт түрлерінен әлем чемпиондары.`],
      ["Жаттығу алдында не қабылдау керек?", "FitLine таңертең және жаттығу алдында Activize, жүктемеден 30–60 минут бұрын Munogen және жаттығу алдында және кейін ProShape Amino ұсынады. Созылмалы аурулар кезінде дәрігермен кеңесіңіз."],
      ["Кёльн тізімі деген не?", "Бұл партиялары тәуелсіз зертханада допинг заттарына тексерілген тағамдық қоспалардың тізімі. Ол спортшыларға қауіпсіз қоспаларды таңдауға көмектеседі."],
      ["Қазақстанда FitLine спорттық тамақтануын қайдан сатып алуға болады?", "FitLine ресми дүкенінде — өз бетіңізше немесе PM-International серіктесі арқылы, Қазақстан бойынша жеткізумен. Бағалар — осы сайттағы каталогта."],
    ],
  };
  return [{ slug: "sport", type: "page", date: "2026-12-13", products: ["activize", "munogen", "proshape", "gelenk"], [lang]: kk ? kz : ru }];
};
