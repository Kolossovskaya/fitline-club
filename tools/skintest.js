/* Страница «Тест для кожи» (/skin-test/). Логика и вопросы — /skintest.js. Подключается в tools/pages.js. */
module.exports = ctx => {
  const { price, cat, home, lang, wa } = ctx, kk = lang === "kk";
  const ids = ["cleansing", "tonic", "serum", "skin4ever", "ultimate", "beauty", "restorate"];
  const data = { products: Object.fromEntries(ids.map(id => [id, price(id)]).filter(x => x[1]).map(([id, p]) => [id, { name: p.name, price: p.retail }])), wa: wa(""), cat, home };
  const css = `<style>
#skt{background:#fff;border:1px solid #eee;border-radius:26px;box-shadow:0 18px 50px -24px rgba(120,20,40,.28);padding:24px;margin:22px 0 34px;min-height:440px;font-size:17px;line-height:1.5;display:flex;flex-direction:column}
#skt h2{font-family:Montserrat,sans-serif;font-size:clamp(22px,4.4vw,29px);line-height:1.28;margin:0;outline:none;max-width:600px}
#skt h3{font-family:Montserrat,sans-serif;font-size:21px;margin:30px 0 10px}#skt p{margin:10px 0 0}
#skt button{font:inherit;cursor:pointer}#skt button:focus-visible,#skt a:focus-visible{outline:3px solid #f0a3b0;outline-offset:2px}
.sk-c{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.sk-in{animation:skIn .35s ease}.sk-in.bk{animation-name:skBk}@keyframes skIn{from{opacity:0;transform:translateX(22px)}}@keyframes skBk{from{opacity:0;transform:translateX(-22px)}}
.sk-tag{font-size:14px;font-weight:700;color:#c8102e;background:#fdecee;border-radius:99px;padding:6px 14px}.sk-big{font-size:58px;line-height:1.2;margin:14px 0 6px}
.sk-chips{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:18px}.sk-chips span{background:#f6f3ee;border-radius:99px;padding:7px 14px;font-size:15px;font-weight:600}
#skt .sk-go{margin-top:24px;border:0;background:#c8102e;color:#fff;font-weight:800;font-size:19px;padding:16px 34px;border-radius:99px;text-decoration:none;text-align:center}#skt .sk-go:hover{background:#a90d26}#skt .sk-go:disabled{background:#e3e0e0;color:#777;cursor:default}#skt .sk-go.sm{font-size:17px;padding:14px 32px;margin-top:18px}
#skt .sk-link{border:0;background:none;color:#5d5d66;font-weight:600;padding:12px 8px;min-height:44px}#skt .sk-link:hover{color:#c8102e}
.sk-top{display:flex;justify-content:space-between;font-size:15px;color:#5d5d66}.sk-top b{color:#c8102e}.sk-seg{display:flex;gap:6px;margin:8px 0 18px}.sk-seg i{flex:1;height:7px;border-radius:9px;background:#f0eeee;overflow:hidden}.sk-seg i.on{background:#f7d5db}.sk-seg b{display:block;height:100%;background:#c8102e;border-radius:9px}
.sk-cheer{background:#e9f6ec;color:#1d6b34;border-radius:14px;padding:8px 16px;font-weight:700;font-size:15.5px;margin-bottom:14px}
.sk-ic{font-size:46px;line-height:1.2;margin-bottom:8px}#skt .sk-hint{margin:6px 0 0;font-size:15.5px;color:#5d5d66}
.sk-ans{display:grid;gap:10px;width:100%;max-width:520px;margin-top:20px}.sk-ans.two{grid-template-columns:repeat(2,minmax(0,1fr));max-width:620px}.sk-ans span{min-width:0;overflow-wrap:anywhere}
#skt .sk-ans button{display:flex;align-items:center;gap:12px;text-align:left;border:2px solid #ebe7e7;background:#fff;color:#1d1d22;border-radius:18px;padding:13px 16px;font-size:17px;font-weight:600;line-height:1.3;min-height:58px;transition:border-color .15s,background .15s}.sk-ans i{font-style:normal;font-size:25px;flex:none}
@media(hover:hover){#skt .sk-ans button:hover{border-color:#e79aa7}}#skt .sk-ans button[aria-pressed=true]{border-color:#c8102e;background:#fdecee}
.sk-bot{display:flex;justify-content:space-between;margin-top:12px}.sk-spin{font-size:60px;animation:skSp 1.6s linear infinite}@keyframes skSp{to{transform:rotate(360deg)}}.sk-calc h2{margin-top:18px!important}
.sk-head{text-align:center;display:flex;flex-direction:column;align-items:center}.sk-head p{max-width:560px}.sk-sens{margin-top:8px;background:#fff1da;color:#7a4b00;border-radius:99px;padding:5px 14px;font-weight:700;font-size:15px}
.sk-sc{width:100%;max-width:460px;margin-top:18px;display:grid;gap:9px}.sk-sc div{display:grid;grid-template-columns:140px 1fr;align-items:center;gap:10px;text-align:left;font-size:15.5px;font-weight:600}.sk-sc i{height:9px;border-radius:9px;background:#f0eeee;overflow:hidden}.sk-sc b{display:block;height:100%;border-radius:9px;background:#e2607a}
#skt .sk-warn{background:#fff6e0;border-radius:16px;padding:13px 16px;margin-top:14px;font-size:16px}#skt .sk-sub{margin:0 0 12px}
.sk-card{display:flex;gap:14px;align-items:flex-start;background:#faf8f7;border-radius:18px;padding:14px}.sk-card img{border-radius:14px;object-fit:cover;flex:none;background:#fff}.sk-card div{min-width:0;flex:1}.sk-card b{display:block;font-size:17.5px}.sk-card span{display:block;font-size:15.5px;color:#4b4b53}.sk-card .sk-when{color:#1d6b34;font-weight:600;margin-top:4px}#skt .sk-card p{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:8px}.sk-card a{color:#c8102e;font-weight:700;text-decoration:none}
.sk-first .sk-card{background:#fdecee}.sk-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:12px}
.sk-day{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:26px}.sk-day>div{background:#fffaf0;border-radius:20px;padding:18px}.sk-day>.pm{background:#f1f2fb}#skt .sk-day h3{margin-top:0}.sk-day ol{list-style:none;margin:0;padding:0;display:grid;gap:14px}.sk-day li{display:flex;gap:10px;align-items:flex-start;margin:0}.sk-day em{font-style:normal;font-weight:800;color:#c8102e;width:16px;flex:none}.sk-day img,.sk-own{width:56px;height:56px;border-radius:12px;object-fit:cover;flex:none;background:#fff;display:grid;place-items:center;font-size:28px}.sk-day li b{display:block;line-height:1.3}.sk-day small{font-weight:600;color:#6a6a72;font-size:14px}.sk-day li a{color:#c8102e;font-weight:600;font-size:15.5px}.sk-day li div>span{display:block;font-size:15px;color:#4b4b53;line-height:1.4}
.sk-tips{margin:0;padding-left:20px;display:grid;gap:8px}.sk-act{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:center;margin-top:28px}#skt .sk-act .sk-go{margin:0;font-size:17.5px;padding:15px 26px}#skt .sk-btn{border:2px solid #c8102e;background:#fff;color:#c8102e;border-radius:99px;padding:13px 22px;font-weight:700;text-decoration:none}#skt .sk-btn.ok{border-color:#1d6b34;color:#1d6b34}
#skt .sk-disc{font-size:14.5px;color:#5d5d66;margin-top:20px;text-align:center}
@media(max-width:640px){#skt{padding:18px 15px;border-radius:22px}.sk-day{grid-template-columns:1fr}.sk-ans.two{gap:9px}#skt .sk-ans.two button{padding:10px 6px;gap:4px;font-size:15.5px;flex-direction:column;justify-content:center;text-align:center}.sk-ans.two i{font-size:23px}.sk-big{font-size:46px;margin:8px 0 2px}.sk-act>*{width:100%;box-sizing:border-box}}
@media(max-width:350px){.sk-ans.two{grid-template-columns:1fr}}
@media(prefers-reduced-motion:reduce){.sk-in,.sk-spin{animation:none}}
</style>`;
  const app = `${css}<div id="skt"><noscript>${kk ? "Тест үшін браузерде JavaScript қосулы болуы керек." : "Для теста включите JavaScript в браузере."}</noscript></div>
<script type="application/json" id="skt-data">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script src="/skintest.js?v=1"></script>`;
  const link = (id, txt) => { const p = price(id); return p ? `<li><a href="${cat}${id}/">${p.name}</a> — ${txt}</li>` : ""; };
  return [{
    slug: "skin-test", type: "page", date: "2026-12-21", products: ["cleansing", "tonic", "serum", "skin4ever", "ultimate"],
    ru: {
      title: "Тест: какой у вас тип кожи и уход — бесплатно, без фото",
      desc: "Бесплатный тест за 2 минуты: определите тип кожи и получите уход на утро и вечер со средствами FitLine. Без фото и регистрации. Цены в тенге.",
      h1: "Тест для кожи: определите тип и подберите уход",
      lead: "Узнайте свой тип кожи и получите простой уход на утро и вечер. Фото и телефон не нужны.",
      body: `${app}
<section class="blk"><h2>Как определить тип кожи дома</h2>
<p>Умойтесь мягким средством, не наносите крем и посмотрите на кожу через час:</p>
<ul><li><b>Сухая:</b> стянутость, бывает шелушение, поры почти не видны.</li><li><b>Нормальная:</b> комфортно, нет ни блеска, ни сухости.</li><li><b>Комбинированная:</b> блестят лоб, нос и подбородок, а щёки обычные или сухие.</li><li><b>Жирная:</b> блеск по всему лицу, поры заметны.</li></ul>
<p>Чувствительность — это не тип, а особенность: кожа любого типа может краснеть или щипать от новых средств.</p></section>
<section class="blk"><h2>Из чего тест подбирает уход</h2><ul>
${link("cleansing", "очищающее молочко, для всех типов кожи")}${link("tonic", "тоник, для всех типов кожи")}${link("serum", "сыворотка для нормальной, сухой, комбинированной и жирной кожи")}${link("skin4ever", "крем для лица на 24 часа, для кожи с 30 лет")}${link("ultimate", "эликсир с быстрым эффектом, для всех типов кожи")}
</ul><p>Типы кожи указаны по данным официального магазина FitLine в Казахстане.</p></section>`,
      faq: [
        ["Сколько времени занимает тест?", "Около двух минут. Почти все ответы — одним касанием, вопросы можно пропускать, а начатый тест сохраняется в вашем браузере."],
        ["Нужно ли загружать фото лица?", "Нет. Тест работает только по вашим ответам. Они остаются в вашем браузере, пока вы сами не отправите результат в WhatsApp."],
        ["Насколько точен результат?", "Тест даёт ориентир по типу кожи и уходу, но не ставит диагноз. Чем больше вопросов вы ответите, тем точнее подбор. При кожных заболеваниях обратитесь к дерматологу."],
        ["Это AI-сканер FitLine?", "Нет. AI-сканер — отдельная функция официального приложения FitLine, он анализирует фото. Здесь — обычный опрос от независимого партнёра."],
        ["Обязательно покупать все средства?", "Нет. В результате мы подсказываем, с какого одного средства начать именно вам."],
      ],
    },
    kk: {
      title: "Тест: теріңіздің түрі және күтім — тегін, фотосыз",
      desc: "2 минуттық тегін тест: тері түріңізді анықтап, FitLine құралдарымен таңғы және кешкі күтім алыңыз. Фотосыз және тіркелусіз. Бағалар теңгемен.",
      h1: "Тері тесті: түрін анықтап, күтім таңдаңыз",
      lead: "Тері түріңізді біліп, таңғы және кешкі қарапайым күтім алыңыз. Фото да, телефон да керек емес.",
      body: `${app}
<section class="blk"><h2>Тері түрін үйде қалай анықтауға болады</h2>
<p>Бетіңізді жұмсақ құралмен жуып, крем жақпай, бір сағаттан кейін теріңізге қараңыз:</p>
<ul><li><b>Құрғақ:</b> тартылады, кейде қабыршақтанады, тесіктер көрінбейді дерлік.</li><li><b>Қалыпты:</b> жайлы, жылтыр да, құрғақтық та жоқ.</li><li><b>Аралас:</b> маңдай, мұрын және иек жылтырайды, ал беттің ұшы қалыпты немесе құрғақ.</li><li><b>Майлы:</b> бүкіл бет жылтырайды, тесіктер байқалады.</li></ul>
<p>Сезімталдық — тері түрі емес, ерекшелігі: кез келген тері жаңа құралдан қызаруы немесе ашуы мүмкін.</p></section>
<section class="blk"><h2>Тест күтімді неден таңдайды</h2><ul>
${link("cleansing", "тазартатын сүтше, барлық тері түріне")}${link("tonic", "тоник, барлық тері түріне")}${link("serum", "қалыпты, құрғақ, аралас және майлы теріге арналған сарысу")}${link("skin4ever", "24 сағаттық бет кремі, 30 жастан бастап")}${link("ultimate", "жылдам әсерлі эликсир, барлық тері түріне")}
</ul><p>Тері түрлері Қазақстандағы FitLine ресми дүкенінің деректері бойынша көрсетілген.</p></section>`,
      faq: [
        ["Тестке қанша уақыт кетеді?", "Шамамен екі минут. Жауаптардың көбі бір рет басумен беріледі, сұрақтарды өткізіп жіберуге болады, ал басталған тест браузеріңізде сақталады."],
        ["Бет фотосын жүктеу керек пе?", "Жоқ. Тест тек сіздің жауаптарыңыз бойынша жұмыс істейді. Нәтижені WhatsApp-қа өзіңіз жібермейінше, олар браузеріңізде қалады."],
        ["Нәтиже қаншалықты дәл?", "Тест тері түрі мен күтім бойынша бағыт береді, бірақ диагноз қоймайды. Неғұрлым көп сұраққа жауап берсеңіз, таңдау соғұрлым дәл болады. Тері аурулары болса, дерматологқа қаралыңыз."],
        ["Бұл FitLine AI-сканері ме?", "Жоқ. AI-сканер — FitLine ресми қосымшасының бөлек функциясы, ол фотоны талдайды. Мұнда — тәуелсіз серіктестің қарапайым сауалнамасы."],
        ["Барлық құралды сатып алу міндетті ме?", "Жоқ. Нәтижеде сізге дәл қай құралдан бастау керегін айтамыз."],
      ],
    },
  }];
};
