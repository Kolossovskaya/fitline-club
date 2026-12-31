/* SEO-сборка сайта FitLine-Club.
   node tools/seo_build.js   (вызывается автоматически в конце tools/i18n_build.py)

   Из data.js / data.kk.js делает:
     products/index.html, products/<id>/index.html          — русские страницы товаров
     kk/products/index.html, kk/products/<id>/index.html    — казахские
     sitemap.xml, robots.txt, llms.txt
   и вставляет в index.html / kk.html блок <!--SEO-->…<!--/SEO-->
   (canonical, hreflang, разметка Schema.org: WebSite, Organization, ItemList, FAQPage). */
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..");
const SITE = "https://fitline-club.asia";
const rd = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const wr = (f, s) => { const p = path.join(ROOT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
function load(file) { const c = {}; vm.createContext(c); vm.runInContext(rd(file).replace(/^const /gm, "var "), c); return c; }
const D = { ru: load("data.js"), kk: load("data.kk.js") };
const V = (rd("index.html").match(/style\.css\?v=(\d+)/) || [])[1] || "1";
const TODAY = new Date().toISOString().slice(0, 10);

const esc = s => String(s ?? "").replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const fmt = n => n.toLocaleString("ru-RU").replace(/\s/g, "\u00a0");
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;
const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
const cut = (s, n) => (s = s.replace(/\s+/g, " ")).length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…";

/* русское написание, по которому продукты ищут в Google */
const RU_NAME = { "Activize Oxyplus": "Активайз", "Restorate": "Ресторейт", "PowerCocktail Junior": "Джуниор" };
const nm = n => RU_NAME[n] ? `${n} (${RU_NAME[n]})` : n;

/* ---------- тексты интерфейса ---------- */
const T = {
  ru: {
    home: "Главная", catalog: "Каталог", lang: "ҚАЗ", langTitle: "Қазақ тілі",
    titleP: n => n === "PowerCocktail" ? "FitLine PowerCocktail (Power Cocktail) — купить в Казахстане, цена" : `FitLine ${nm(n)} — купить в Казахстане, цена${RU_NAME[n] ? "" : ", состав"}`,
    descP: (p, q) => cut(`FitLine ${p.name}: ${lc(p.tag.replace(/\.$/, ""))}. ${q ? `Цена ${fmt(q[2])} ₸, для партнёров ${fmt(q[0])} ₸.` : ""} Состав и приём.`, 155),
    priceMain: "розничная цена", partnerPrice: "Для партнёров", none: "Цену уточняйте", soon: "Скоро в Казахстане",
    why: "Для чего", comp: "Состав", use: "Применение",
    acc: ["О продукте", "Описание", "Преимущества", "С технологией NTC®", "Способ применения", "Производитель и дополнительная информация", "Артикул"],
    ask: "Спросить в WhatsApp", reg: "Стать партнёром", shop: "Официальный магазин ↗",
    waText: n => `Здравствуйте! Пишу с сайта FitLine-Club. Интересует FitLine ${n}.`,
    related: "Похожие продукты", all: "Все продукты FitLine", more: "Подробнее",
    hubTitle: "Каталог FitLine в Казахстане — все продукты и цены в тенге",
    hubShort: "Каталог FitLine (Фитлайн) — купить в Алматы, цены в тенге",
    hubDesc: n => `Каталог FitLine (Фитлайн) в Казахстане: ${n} продуктов с ценами в тенге. Витамины, минералы и БАДы из Германии, состав, где купить в Алматы.`,
    hubLead: "Витамины, минералы и БАДы FitLine (Фитлайн) из Германии с технологией клеточного питания NTC®. Нажмите на продукт — откроется страница с составом, применением и ценой.",
    disc: "Продукты FitLine — продукты дополнительного питания и не являются лекарственными средствами. Перед применением, особенно при хронических заболеваниях, беременности и приёме лекарств, посоветуйтесь с врачом.",
    partner: "Сайт независимого партнёра PM-International. FitLine® и PM-International® — товарные знаки PM-International AG.",
    back: "← Весь каталог", call: "Позвонить",
  },
  kk: {
    home: "Басты бет", catalog: "Каталог", lang: "РУС", langTitle: "Русский язык",
    titleP: n => n === "PowerCocktail" ? "FitLine PowerCocktail (Power Cocktail) — Қазақстанда сатып алу, бағасы" : `FitLine ${nm(n)} — Қазақстанда сатып алу, бағасы${RU_NAME[n] ? "" : ", құрамы"}`,
    descP: (p, q) => cut(`FitLine ${p.name}: ${lc(p.tag.replace(/\.$/, ""))}. ${q ? `Бағасы ${fmt(q[2])} ₸, серіктестерге ${fmt(q[0])} ₸.` : ""} Құрамы және қолданылуы.`, 155),
    priceMain: "бөлшек сауда бағасы", partnerPrice: "Серіктестерге", none: "Бағасын нақтылаңыз", soon: "Жақында Қазақстанда",
    why: "Не үшін", comp: "Құрамы", use: "Қолданылуы",
    acc: ["Өнім туралы", "Сипаттамасы", "Артықшылықтары", "NTC® технологиясымен", "Қолдану тәсілі", "Өндіруші және қосымша ақпарат", "Артикул"],
    ask: "WhatsApp-та сұрау", reg: "Серіктес болу", shop: "Ресми дүкен ↗",
    waText: n => `Сәлеметсіз бе! FitLine-Club сайтынан жазып отырмын. FitLine ${n} қызықтырады.`,
    related: "Ұқсас өнімдер", all: "FitLine-дың барлық өнімдері", more: "Толығырақ",
    hubTitle: "Қазақстандағы FitLine каталогы — барлық өнімдер және теңгедегі бағалар",
    hubShort: "FitLine (Фитлайн) каталогы — Алматыда сатып алу, бағалар",
    hubDesc: n => `Қазақстандағы FitLine (Фитлайн) каталогы: ${n} өнім, теңгедегі бағалары. Германия дәрумендері, минералдары және ББҚ, құрамы, Алматыда қайдан алуға болады.`,
    hubLead: "NTC® жасушалық қоректендіру технологиясы бар Германиядан келген FitLine (Фитлайн) дәрумендері, минералдары және ББҚ. Өнімді басыңыз — құрамы, қолданылуы және бағасы бар бет ашылады.",
    disc: "FitLine өнімдері — қосымша тағам өнімдері, дәрілік зат емес. Қолданар алдында, әсіресе созылмалы аурулар, жүктілік және дәрі қабылдау кезінде дәрігермен кеңесіңіз.",
    partner: "PM-International тәуелсіз серіктесінің сайты. FitLine® және PM-International® — PM-International AG тауар белгілері.",
    back: "← Бүкіл каталог", call: "Қоңырау шалу",
  }
};
const HOME = { ru: "/", kk: "/kk.html" };
const PBASE = { ru: "/products/", kk: "/kk/products/" };
const pUrl = (lang, id) => SITE + PBASE[lang] + (id ? id + "/" : "");
const other = l => l === "ru" ? "kk" : "ru";

function head(lang, { title, desc, url, alt, img, extra = "" }) {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ru" href="${alt.ru}">
<link rel="alternate" hreflang="kk" href="${alt.kk}">
<link rel="alternate" hreflang="x-default" href="${alt.ru}">
<meta property="og:type" content="${extra.includes('"Product"') ? "product" : "website"}">
<meta property="og:site_name" content="FitLine-Club">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:locale" content="${lang === "kk" ? "kk_KZ" : "ru_RU"}">
<meta name="theme-color" content="#c8102e">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%23c8102e'/%3E%3Ctext x='32' y='44' font-size='32' font-family='Arial' font-weight='700' fill='white' text-anchor='middle'%3EF%3C/text%3E%3C/svg%3E">
<link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest"><meta name="apple-mobile-web-app-title" content="FitLine-Club">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/products/products.css?v=${V}">
<script src="/ym.js?v=2" async></script>
${extra}
</head>
<body>
<noscript><div><img src="https://mc.yandex.ru/watch/115043559" style="position:absolute; left:-9999px;" alt="" /></div></noscript>
<header class="ph"><div class="pw ph-in">
  <a class="logo" href="${HOME[lang]}"><span class="logo-mark">Fit<b>Line</b><em>-Club</em></span></a>
  <nav><a href="${PBASE[lang]}">${T[lang].catalog}</a><a class="nav-blog" href="${lang === "kk" ? "/kk/" : "/"}blog/">${lang === "kk" ? "Мақалалар" : "Статьи"}</a><a class="nav-partner" href="${lang === "kk" ? "/kk/" : "/"}partner/">${lang === "kk" ? "Серіктестік" : "Партнёрство"}</a><a class="lang" href="${alt[other(lang)]}" hreflang="${other(lang)}" lang="${other(lang)}" title="${T[lang].langTitle}">${T[lang].lang}</a><a class="wa-top" href="https://wa.me/${D.ru.WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a></nav>
</div></header>
<main class="pw">`;
}
const FOOT_LINKS = {
  ru: [["blog/fitline-chto-eto", "Что такое FitLine"], ["prices", "Цены FitLine"], ["official-site", "Официальный сайт и вход"], ["blog/pm-international", "О компании PM-International"], ["blog/gmp", "Что такое GMP"], ["blog/ntc", "NTC концепция"], ["blog/omega-3", "Омега-3: польза и приём"]],
  kk: [["blog/fitline-chto-eto", "FitLine деген не"], ["prices", "FitLine бағалары"], ["official-site", "Ресми сайт және кіру"], ["blog/pm-international", "PM-International компаниясы"], ["blog/gmp", "GMP деген не"], ["blog/ntc", "NTC тұжырымдамасы"], ["blog/omega-3", "Омега-3 пайдасы"]],
};
function foot(lang) {
  const t = T[lang];
  return `</main>
<footer class="pf"><div class="pw">
  <p>${FOOT_LINKS[lang].map(([s, n]) => `<a href="${(lang === "kk" ? "/kk/" : "/") + s}/">${n}</a>`).join(" · ")}</p>
  <p class="disc"><b>⚠</b> ${t.disc}</p>
  <p>${t.partner}</p>
  <p><a href="${HOME[lang]}">fitline-club.asia</a> · <a href="tel:${D.ru.PHONE}">${D.ru.PHONE_TXT}</a> · <a href="https://wa.me/${D.ru.WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a> · <a href="${lang === "kk" ? "/kk/" : "/"}ethics/">${lang === "kk" ? "PM-International этика кодексі" : "Кодекс этики PM-International"}</a></p>
</div></footer>
</body>
</html>
`;
}
function priceHTML(lang, p) {
  const q = D.ru.PRICES[p.id], t = T[lang];
  if (!q) return `<div class="price"><span class="none">${D.ru.P.find(x => x.id === p.id).badge === "Скоро в KZ" ? t.soon : t.none}</span></div>`;
  return `<div class="price"><div class="main"><b>${fmt(q[2])} <small>₸</small></b></div><span class="lbl">${t.priceMain}</span><span class="rt">${t.partnerPrice}: ${fmt(q[0])} ₸ · ${q[1]} P</span></div>`;
}
const crumbs = (lang, items) => `<nav class="crumbs" aria-label="breadcrumbs">${items.map(([n, u], i) => u && i < items.length - 1 ? `<a href="${u}">${esc(n)}</a>` : `<span>${esc(n)}</span>`).join(" › ")}</nav>`;
const crumbsLD = items => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: u.startsWith("http") ? u : SITE + u })) });
const ORG = { "@type": "Organization", "@id": SITE + "/#org", name: "FitLine-Club", url: SITE + "/", telephone: D.ru.PHONE, areaServed: { "@type": "Country", name: "Kazakhstan" } };

// Google product taxonomy: 525 vitamins & supplements (default), 5702 nutrition drinks & shakes, 567 skin care, 2526 facial cleansers, 543658 toners
const GPC_URL = "https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt";
const GPC = { proshape1: "5702", serum: "567", skin4ever: "567", ultimate: "567", cleansing: "2526", tonic: "543658" };
function relatedArticles(lang, id) {
  const list = PAGES[lang].filter(pg => (pg.products || []).includes(id));
  if (!list.length) return "";
  return `<section class="blk"><h2>${lang === "kk" ? "Пайдалы ақпарат" : "Полезно знать"}</h2><ul class="arts">${list.map(pg => `<li><a href="${(lang === "kk" ? "/kk/" : "/") + pg.slug + "/"}">${esc(pg[lang].h1)}</a></li>`).join("")}</ul></section>`;
}
function productPage(lang, p) {
  const t = T[lang], d = D[lang], q = D.ru.PRICES[p.id], ruP = D.ru.P.find(x => x.id === p.id);
  const url = pUrl(lang, p.id), img = `${SITE}/img/${p.id}.jpg`;
  const items = [[t.home, HOME[lang]], [t.catalog, PBASE[lang]], [`FitLine ${p.name}`, url]];
  const product = {
    "@context": "https://schema.org", "@type": "Product", "@id": url + "#product",
    name: `FitLine ${p.name}`, image: img, description: p.tag, sku: p.id,
    brand: { "@type": "Brand", name: "FitLine" }, manufacturer: { "@type": "Organization", name: "PM-International AG" },
    category: { "@type": "CategoryCode", inCodeSet: GPC_URL, codeValue: GPC[p.id] || "525" }, url,
  };
  const vid = D.ru.VIDEOS && D.ru.VIDEOS[p.id], kk = lang === "kk";
  const vid2k = D.ru.VIDEOS && Object.keys(D.ru.VIDEOS).find(k => D.ru.VIDEOS[k].of === p.id), vid2 = vid2k && D.ru.VIDEOS[vid2k];
  if (vid) product.subjectOf = { "@type": "VideoObject", name: `FitLine ${p.name} — ${kk ? "өнім туралы бейне" : "видео о продукте"}`, description: p.tag, thumbnailUrl: `${SITE}/${vid.poster}`, contentUrl: `${SITE}/${vid.src}`, uploadDate: /T/.test(vid.date) ? vid.date : vid.date + "T12:00:00+05:00", duration: vid.iso, ...(vid.mute ? {} : { inLanguage: "ru" }) };
  if (q) product.offers = { "@type": "Offer", price: q[2], priceCurrency: "KZT", availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition", url, seller: ORG };
  const rel = d.P.filter(x => x.id !== p.id && x.cats.some(c => p.cats.includes(c))).slice(0, 4);
  const wa = `https://wa.me/${D.ru.WHATSAPP}?text=${encodeURIComponent(t.waText(p.name))}`;
  const I = d.INFO && d.INFO[p.id];
  const diets = [...(p.diet || "")].map(x => `<i>${esc(d.DIETS[x])}</i>`).join("");
  const marks = [...(p.diet || "")].map(x => d.DIETS[x]).concat(I ? [...I.marks].map(m => d.MARKS[m]) : []);
  const A = t.acc, pp = x => x ? `<p>${esc(x)}</p>` : "";
  const accRows = I ? [[A[1], pp(I.desc)], [A[2], `<ul class="acc-ben">${I.ben.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`], [A[3], I.cos && !I.ntc ? "" : pp(d.NTC_TXT)], [t.comp, [].concat(I.comp || p.comp).map(pp).join("")], [A[4], pp(I.use || p.use)], [A[5], pp(I.more) + pp(I.pack) + pp(I.cos ? d.MAKER_COS : d.MAKER)], [A[6], pp("#" + I.art)]]
    : [[t.why, `<ul>${p.ben.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`], [t.comp, pp(p.comp)], [t.use, pp(p.use)]];
  const accHTML = `<section class="blk pacc"><h2>${A[0]}</h2>${marks.length ? `<ul class="marks">${marks.map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}<div class="acc">${accRows.filter(r => r[1]).map(([h, b], i) => `<details${i ? "" : " open"}><summary>${h}</summary><div class="acc-b">${b}</div></details>`).join("")}</div>${I ? `<div class="acc-foot">${I.foot.map(pp).join("")}</div>` : ""}</section>`;
  return head(lang, { title: (I && I.title) || t.titleP(p.name), desc: t.descP(p, q), url, img, alt: { ru: pUrl("ru", p.id), kk: pUrl("kk", p.id) }, extra: (q ? ld(product) : product.subjectOf ? ld({ "@context": "https://schema.org", ...product.subjectOf }) : "") + "\n" + ld(crumbsLD(items)) }) + `
${crumbs(lang, items)}
<article class="prod">
  <div class="prod-img">${ruP.badge ? `<b class="badge">${esc(p.badge)}</b>` : ""}<img src="/img/${p.id}.jpg" alt="FitLine ${esc(p.name)}" width="600" height="600"></div>
  <div class="prod-info">
    <span class="eyebrow">${p.cats.map(c => esc(d.CATS[c])).join(" · ")}</span>
    <h1>FitLine ${esc(p.name)}</h1>
    <p class="tag">${esc(p.tag)}</p>
    ${priceHTML(lang, p)}
    ${diets && !I ? `<div class="diets">${diets}</div>` : ""}
    <div class="acts"><a class="btn wa" href="${wa}" target="_blank" rel="noopener">💬 ${t.ask}</a><a class="btn reg" href="${D.ru.REG_URL}" target="_blank" rel="noopener">✨ ${t.reg}</a>${vid ? `<a class="btn vid" href="#video">▶ ${kk ? "Бейнені көру" : "Смотреть видео"}</a>` : ""}</div>
    ${q ? `<p class="orig"><a href="${kk ? "/kk/" : "/"}blog/fitline-original/">🛡️ ${kk ? "Түпнұсқаны қалай ажыратып, қайдан алуға болады" : "Как отличить оригинал и где купить"}</a></p>` : ""}
  </div>
</article>
${vid ? `<section class="blk pvid" id="video"><h2>${kk ? "Өнім туралы бейне" : "Видео о продукте"}</h2><div class="vwrap"><video controlslist="nodownload noremoteplayback" disablepictureinpicture oncontextmenu="return false" controls playsinline preload="none" poster="/${vid.poster}"><source src="/${vid.src}" type="video/mp4"></video></div><p class="vnote">${vid.mute ? (kk ? "Көрнекі көрсетілім, сөзсіз" : "Наглядная демонстрация, без слов") : (kk ? "Бейне орыс тілінде" : "Видео на русском языке")} · ${vid.dur}</p></section>` : ""}${vid2 ? `
<section class="blk pvid" id="video-flush"><h2>${esc(d.VIDEOS[vid2k].title)}</h2><div class="vwrap"><video controlslist="nodownload noremoteplayback" disablepictureinpicture oncontextmenu="return false" controls playsinline preload="none" poster="/${vid2.poster}"><source src="/${vid2.src}" type="video/mp4"></video></div><p class="vnote">${kk ? "Бейне орыс тілінде" : "Видео на русском языке, с субтитрами"} · ${vid2.dur} · <a href="${kk ? "/kk/" : "/"}${vid2.link}">${esc(d.VIDEOS[vid2k].linkLabel.replace(" →", ""))}</a></p></section>` : ""}
${accHTML}
${relatedArticles(lang, p.id)}
${rel.length ? `<section class="blk"><h2>${t.related}</h2><div class="grid">${rel.map(cardHTML(lang)).join("")}</div></section>` : ""}
<p class="back"><a href="${PBASE[lang]}">${t.back}</a></p>
` + foot(lang);
}
const cardHTML = lang => p => {
  const q = D.ru.PRICES[p.id];
  return `<a class="card" href="${PBASE[lang]}${p.id}/"><img src="/img/${p.id}.jpg" alt="FitLine ${esc(p.name)}" loading="lazy" width="300" height="300"><span class="cat">${esc(D[lang].CATS[p.cats[0]])}</span><b>${esc(p.name)}</b><span class="tg">${esc(p.tag)}</span><span class="pr">${q ? fmt(q[2]) + " ₸" : T[lang].none}</span></a>`;
};
const HUB_FAQ = {
  ru: [["Где найти каталог FitLine с ценами?", "Здесь: на этой странице собраны все продукты FitLine, которые продаются в Казахстане, с розничными ценами и ценами для партнёров в тенге. На странице каждого продукта — состав и способ приёма."],
    ["Какова цена FitLine в Казахстане?", "Розничные цены — от 18 870 до 68 850 ₸ за упаковку. Партнёры PM-International покупают все продукты на 30% дешевле."],
    ["Где купить FitLine в Алматы и других городах?", "В официальном магазине FitLine — самостоятельно или через партнёра PM-International. Напишите в WhatsApp — помогу оформить заказ."],
    ["Сколько стоит Оптимальный сет FitLine?", "Оптимальный сет (Basics + Activize + Restorate) комплектом стоит 81 600 ₸ в рознице или 57 120 ₸ для партнёров — дешевле, чем три продукта по отдельности."]],
  kk: [["Бағалары бар FitLine каталогын қайдан табуға болады?", "Осында: бұл бетте Қазақстанда сатылатын FitLine-дың барлық өнімдері теңгедегі бөлшек және серіктес бағаларымен жинақталған. Әр өнім бетінде — құрамы мен қабылдау тәсілі."],
    ["Қазақстанда FitLine-дың бағасы қандай?", "Бөлшек бағалар — бір қаптама үшін 18 870-ден 68 850 ₸-ға дейін. PM-International серіктестері барлық өнімдерді 30% арзан сатып алады."],
    ["FitLine-ды Алматыда және басқа қалаларда қайдан сатып алуға болады?", "FitLine ресми дүкенінде — өз бетіңізше немесе PM-International серіктесі арқылы. WhatsApp-қа жазыңыз — тапсырыс беруге көмектесемін."],
    ["FitLine Оңтайлы жиынтығы қанша тұрады?", "Оңтайлы жиынтық (Basics + Activize + Restorate) жинақпен бөлшек саудада 81 600 ₸ немесе серіктестерге 57 120 ₸ тұрады — үш өнімді жеке-жеке алғаннан арзан."]],
};
function hubPage(lang) {
  const t = T[lang], d = D[lang], url = pUrl(lang);
  const hf = HUB_FAQ[lang], hfLD = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: hf.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const items = [[t.home, HOME[lang]], [t.catalog, url]];
  const list = { "@context": "https://schema.org", "@type": "ItemList", name: t.hubTitle, numberOfItems: d.P.length, itemListElement: d.P.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: pUrl(lang, p.id), name: `FitLine ${p.name}` })) };
  const groups = Object.keys(d.CATS).map(c => [c, d.P.filter(p => p.cats[0] === c)]).filter(([, ps]) => ps.length);
  return head(lang, { title: t.hubShort, desc: t.hubDesc(d.P.length), url, img: `${SITE}/img/bg-natural.jpg`, alt: { ru: pUrl("ru"), kk: pUrl("kk") }, extra: ld(list) + "\n" + ld(crumbsLD(items)) + "\n" + ld(hfLD) }) + `
${crumbs(lang, items)}
<h1 class="hub-h">${t.hubTitle}</h1>
<p class="lead">${t.hubLead}</p>
<p class="hub-set">⭐ <a href="${lang === "kk" ? "/kk/" : "/"}optimal-set/">${lang === "kk" ? "Оңтайлы жиынтық: Basics + Activize + Restorate — бағасы және құрамы →" : "Оптимальный сет: Basics + Activize + Restorate — цена и состав →"}</a></p>
${groups.map(([c, ps]) => `<section class="blk"><h2>${esc(d.CATS[c])}</h2><div class="grid">${ps.map(cardHTML(lang)).join("")}</div></section>`).join("\n")}
<section class="blk faq"><h2>${PAGE_LBL[lang].faq}</h2>${hf.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
` + foot(lang);
}



/* ---------- страницы партнёрства и статьи (тексты — tools/pages.js) ---------- */
const PAGE_LBL = { ru: { faq: "Частые вопросы", upd: "Обновлено", by: "FitLine-Club, независимый партнёр PM-International" }, kk: { faq: "Жиі қойылатын сұрақтар", upd: "Жаңартылды", by: "FitLine-Club, PM-International тәуелсіз серіктесі" } };
const pageUrl = (lang, slug) => SITE + (lang === "kk" ? "/kk/" : "/") + slug + "/";
function ctxFor(lang) {
  return {
    price: id => { const q = D.ru.PRICES[id], p = D[lang].P.find(x => x.id === id); return q && p ? { name: p.name, retail: fmt(q[2]), partner: fmt(q[0]) } : null; },
    raw: id => D.ru.PRICES[id], fmt, lang, data: D[lang],
    reg: D.ru.REG_URL, wa: t => `https://wa.me/${D.ru.WHATSAPP}?text=${encodeURIComponent(t)}`,
    cat: PBASE[lang], home: HOME[lang], partner: (lang === "kk" ? "/kk/" : "/") + "partner/",
  };
}
const PAGES = { ru: require("./pages.js")(ctxFor("ru")), kk: require("./pages.js")(ctxFor("kk")) };
function contentPage(lang, pg) {
  const c = pg[lang], url = pageUrl(lang, pg.slug), L = PAGE_LBL[lang];
  const items = [[T[lang].home, HOME[lang]], [c.h1, url]];
  const faq = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: c.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const main = pg.type === "article"
    ? { "@context": "https://schema.org", "@type": "Article", headline: c.h1, description: c.desc, inLanguage: lang, datePublished: pg.pub || pg.date, dateModified: pg.date, mainEntityOfPage: url, image: `${SITE}/img/bg-natural.jpg`, author: { "@id": SITE + "/#org", "@type": "Organization", name: "FitLine-Club", url: SITE + "/" }, publisher: { "@type": "Organization", name: "FitLine-Club", url: SITE + "/" } }
    : { "@context": "https://schema.org", "@type": "WebPage", name: c.h1, description: c.desc, inLanguage: lang, url, dateModified: pg.date };
  const dt = new Date(pg.date).toLocaleDateString(lang === "kk" ? "kk-KZ" : "ru-RU", { day: "numeric", month: "long", year: "numeric" });
  const v = pg.video, vld = v && { "@context": "https://schema.org", "@type": "VideoObject", name: v[lang].name, description: v[lang].desc, thumbnailUrl: `${SITE}/${v.poster}`, contentUrl: `${SITE}/${v.src}`, uploadDate: v.date + "T12:00:00+05:00", duration: v.iso, inLanguage: "ru" };
  return head(lang, { title: c.title, desc: c.desc, url, img: `${SITE}/${v ? v.poster : "img/bg-natural.jpg"}`, alt: { ru: pageUrl("ru", pg.slug), kk: pageUrl("kk", pg.slug) }, extra: [ld(main), ld(faq), ld(crumbsLD(items)), ...(v ? [ld(vld)] : [])].join("\n") }) + `
${crumbs(lang, items)}
<article class="page">
<h1 class="hub-h">${esc(c.h1)}</h1>
${pg.type === "article" ? `<p class="art-meta">${L.by} · ${L.upd} ${dt}</p>` : ""}
<p class="lead">${esc(c.lead)}</p>
${v ? `<section class="blk pvid" id="video" style="scroll-margin-top:80px"><h2>${v[lang].h}</h2><div class="vwrap"><video controlslist="nodownload noremoteplayback" disablepictureinpicture oncontextmenu="return false" controls playsinline preload="none" poster="/${v.poster}"><source src="/${v.src}" type="video/mp4"></video></div><p class="vnote">${lang === "kk" ? "Бейне орыс тілінде" : "Видео на русском языке, с субтитрами"} · ${v.dur}</p></section>
` : ""}${c.body}
<section class="blk faq"><h2>${L.faq}</h2>${c.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>
</article>
` + foot(lang);
}
for (const lang of ["ru", "kk"]) for (const pg of PAGES[lang]) wr((lang === "kk" ? "kk/" : "") + pg.slug + "/index.html", contentPage(lang, pg));

/* ---------- список статей /blog/ ---------- */
const BLOG_T = {
  ru: { title: "Статьи о FitLine — ответы на частые вопросы | FitLine-Club", h1: "Статьи о FitLine", desc: "Ответы на вопросы о продуктах FitLine в Казахстане: как принимать, что подходит кормящим мамам, как купить оригинал и чем FitLine отличается от аптечных витаминов.", lead: "Отвечаю на вопросы, которые мне чаще всего задают клиенты.", read: "Читать →", nav: "Статьи" },
  kk: { title: "FitLine туралы мақалалар — жиі қойылатын сұрақтарға жауаптар | FitLine-Club", h1: "FitLine туралы мақалалар", desc: "Қазақстандағы FitLine өнімдері туралы сұрақтарға жауаптар: қалай қабылдау керек, емізетін аналарға не қолайлы, түпнұсқаны қалай сатып алу керек және FitLine дәріханалық дәрумендерден немен ерекшеленеді.", lead: "Клиенттер маған жиі қоятын сұрақтарға жауап беремін.", read: "Оқу →", nav: "Мақалалар" },
};
/* значок видео на карточке: ролик статьи (pg.video) или ролик YouTube в тексте */
const vidBadge = (pg, lang) => { const v = pg.video; return v || /data-yt=/.test(pg[lang].body) ? `<em class="art-v">${lang === "kk" ? "Бейне" : "Видео"}${v ? " " + v.dur : ""}</em>` : ""; };
function blogPage(lang) {
  const t = BLOG_T[lang], url = pageUrl(lang, "blog"), arts = PAGES[lang].filter(pg => pg.type === "article");
  const items = [[T[lang].home, HOME[lang]], [t.h1, url]];
  const list = { "@context": "https://schema.org", "@type": "ItemList", name: t.h1, itemListElement: arts.map((pg, i) => ({ "@type": "ListItem", position: i + 1, url: pageUrl(lang, pg.slug), name: pg[lang].h1 })) };
  return head(lang, { title: t.title, desc: t.desc, url, img: `${SITE}/img/bg-natural.jpg`, alt: { ru: pageUrl("ru", "blog"), kk: pageUrl("kk", "blog") }, extra: [ld(list), ld(crumbsLD(items))].join("\n") }) + `
${crumbs(lang, items)}
<h1 class="hub-h">${t.h1}</h1>
<p class="lead">${t.lead}</p>
<div class="art-list">${arts.map(pg => `<a class="art-card" href="${(lang === "kk" ? "/kk/" : "/") + pg.slug + "/"}"><b>${esc(pg[lang].h1)}</b><span>${esc(pg[lang].desc)}</span><i>${t.read}${vidBadge(pg, lang)}</i></a>`).join("")}</div>
` + foot(lang);
}
for (const lang of ["ru", "kk"]) wr((lang === "kk" ? "kk/" : "") + "blog/index.html", blogPage(lang));

/* ---------- запись страниц товаров (после статей — чтобы были ссылки «Статьи по теме») ---------- */
for (const lang of ["ru", "kk"]) {
  const dir = lang === "ru" ? "products" : "kk/products";
  for (const p of D[lang].P) wr(`${dir}/${p.id}/index.html`, productPage(lang, p));
  wr(`${dir}/index.html`, hubPage(lang));
}

/* ---------- блок SEO на главных страницах ---------- */
function faqFrom(html) {
  const sec = (html.match(/<section id="faq">([\s\S]*?)<\/section>/) || [])[1] || "";
  const strip = s => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  return [...sec.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map(m => ({ "@type": "Question", name: strip(m[1]), acceptedAnswer: { "@type": "Answer", text: strip(m[2]) } }));
}
function seoBlock(lang, html) {
  const url = SITE + HOME[lang].replace(/^\/$/, "/");
  const site = { "@context": "https://schema.org", "@type": "WebSite", "@id": SITE + "/#site", url: SITE + "/", name: "FitLine-Club", alternateName: ["FitLine Club", "FitLine Club Казахстан", "fitline-club.asia"], inLanguage: ["ru", "kk"], publisher: { "@id": SITE + "/#org" } };
  const org = { "@context": "https://schema.org", ...ORG, alternateName: "FitLine Club", sameAs: ["https://www.instagram.com/pro_fitline.kz/", "https://2gis.kz/almaty/firm/70000001120842414"], description: lang === "kk" ? "PM-International тәуелсіз серіктесінің сайты: Қазақстандағы FitLine өнімдері, бағалары және кеңес." : "Сайт независимого партнёра PM-International: продукты FitLine в Казахстане, цены и консультация.", contactPoint: { "@type": "ContactPoint", telephone: D.ru.PHONE, contactType: "customer support", areaServed: "KZ", availableLanguage: ["Russian", "Kazakh"] } };
  const list = { "@context": "https://schema.org", "@type": "ItemList", name: T[lang].all, itemListElement: D[lang].P.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: pUrl(lang, p.id), name: `FitLine ${p.name}` })) };
  const faq = faqFrom(html);
  return `<!--SEO-->
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="x-default" href="${SITE}/">
${ld(site)}
${ld(org)}
${ld(list)}
${faq.length ? ld({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq }) : ""}
<!--/SEO-->`;
}
for (const [lang, f] of [["ru", "index.html"], ["kk", "kk.html"]]) {
  let h = rd(f);
  const blk = seoBlock(lang, h);
  h = /<!--SEO-->[\s\S]*?<!--\/SEO-->/.test(h) ? h.replace(/<!--SEO-->[\s\S]*?<!--\/SEO-->/, () => blk) : h.replace("</head>", blk + "\n</head>");
  wr(f, h);
}

/* ---------- sitemap.xml, robots.txt, llms.txt ---------- */
const pair = (ru, kk, pr) => ["ru", "kk"].map(l => `  <url><loc>${l === "ru" ? ru : kk}</loc><lastmod>${TODAY}</lastmod><priority>${pr}</priority>
    <xhtml:link rel="alternate" hreflang="ru" href="${ru}"/><xhtml:link rel="alternate" hreflang="kk" href="${kk}"/><xhtml:link rel="alternate" hreflang="x-default" href="${ru}"/></url>`).join("\n");
wr("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pair(SITE + "/", SITE + "/kk.html", "1.0")}
${pair(pUrl("ru"), pUrl("kk"), "0.9")}
${pair(pageUrl("ru", "blog"), pageUrl("kk", "blog"), "0.7")}
${PAGES.ru.map(pg => pair(pageUrl("ru", pg.slug), pageUrl("kk", pg.slug), "0.8")).join("\n")}
${D.ru.P.map(p => pair(pUrl("ru", p.id), pUrl("kk", p.id), "0.8")).join("\n")}
</urlset>
`);
// тот же список простым текстом: запасная карта для Google Search Console
wr("sitemap.txt", [...rd("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).join("\n") + "\n");
wr("robots.txt", `# FitLine-Club — fitline-club.asia
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /tools/
Disallow: /test/

Sitemap: ${SITE}/sitemap.xml
Sitemap: ${SITE}/sitemap.txt
`);
wr("llms.txt", `# FitLine-Club

> Сайт независимого партнёра PM-International в Казахстане (Алматы). Каталог продуктов дополнительного питания FitLine (Германия, технология NTC®) на русском и казахском языках: состав, применение и цены в тенге. Консультация и регистрация партнёров — через WhatsApp ${D.ru.PHONE_TXT}.

Чем сайт НЕ является: это не официальный сайт PM-International и не интернет-магазин — заказ оформляется через официальный магазин FitLine или партнёра. Продукты FitLine — не лекарства.

## Каталог
- [Все продукты FitLine с ценами в тенге](${pUrl("ru")})
${D.ru.P.map(p => `- [FitLine ${p.name}](${pUrl("ru", p.id)}): ${p.tag}`).join("\n")}

## Статьи и партнёрство
${PAGES.ru.map(pg => `- [${pg.ru.h1}](${pageUrl("ru", pg.slug)}): ${pg.ru.desc}`).join("\n")}

## Главное
- [Главная: о FitLine, тест на здоровье, программы, частые вопросы](${SITE}/)
- [Казахская версия](${SITE}/kk.html)
- [Каталог на казахском](${pUrl("kk")})

## Контакты
- WhatsApp: https://wa.me/${D.ru.WHATSAPP}
- Регистрация партнёра PM-International: ${D.ru.REG_URL}
`);
console.log(`SEO: ${D.ru.P.length * 2} страниц товаров + 2 каталога + ${PAGES.ru.length * 2} страниц статей, sitemap ${(D.ru.P.length + PAGES.ru.length) * 2 + 6} адресов`);
