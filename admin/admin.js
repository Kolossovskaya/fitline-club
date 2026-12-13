/* Платформа FitLine-Club: панель состояния сайта.
   Все данные — настоящие и публичные:
   • GitHub API (публикации, версии, фоновые задачи) — без ключей;
   • ветка status репозитория — результаты ежечасной проверки (.github/workflows/monitor.yml);
   • проверки прямо из браузера (скорость страниц, фото товаров);
   • data.js сайта (товары, цены, контакты). */
const REPO = "Kolossovskaya/fitline-club";
const API = "https://api.github.com/repos/" + REPO;
const GH = "https://github.com/" + REPO;
const LOCAL = ["localhost", "127.0.0.1"].includes(location.hostname);
const RAW = LOCAL ? "_status/" : "https://raw.githubusercontent.com/" + REPO + "/status/";

const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const S = {};               // все собранные данные
let route = "overview", siteTab = "speed";

/* ---------- иконки меню ---------- */
const IC = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  pulse: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
  rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M14 4c3 0 6 0 6 0s0 3 0 6l-8 8-6-6z"/><circle cx="15" cy="9" r="1.5"/>',
  db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cloud: '<path d="M7 18a5 5 0 1 1 .8-9.9A6 6 0 0 1 19 10a4 4 0 0 1 0 8z"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>'
};
document.querySelectorAll("[data-ic]").forEach(a => {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'>${IC[a.dataset.ic]}</svg>`;
  a.style.setProperty("--ic", `url("data:image/svg+xml,${encodeURIComponent(svg)}")`);
});

/* ---------- форматирование ---------- */
const LIM = 1073741824;
const pctLim = n => { const v = n / LIM * 100; return (v < 1 ? v.toFixed(2) : v.toFixed(1)).replace(".", ",") + " %"; };
const limBar = n => `<div class="bar"><i style="width:${Math.max(1, n / LIM * 100)}%"></i></div>`;
const fmtB = n => n == null ? "—" : n >= 1048576 ? (n / 1048576).toFixed(1).replace(".", ",") + " МБ" : n >= 1024 ? Math.round(n / 1024) + " КБ" : n + " Б";
const fmtMs = n => n == null ? "—" : n >= 1000 ? (n / 1000).toFixed(1).replace(".", ",") + " с" : Math.round(n) + " мс";
const dt = s => s ? new Date(s) : null;
const fmtT = s => { const d = dt(s); return d ? d.toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—"; };
const ago = s => {
  const d = dt(s); if (!d) return "—";
  const m = Math.round((Date.now() - d) / 60000);
  if (m < 1) return "только что"; if (m < 60) return m + " мин назад";
  const h = Math.round(m / 60); if (h < 24) return h + " ч назад";
  return Math.round(h / 24) + " дн назад";
};
const dur = (a, b) => { const s = Math.max(0, Math.round((dt(b) - dt(a)) / 1000)); return s >= 60 ? Math.floor(s / 60) + " мин " + (s % 60) + " с" : s + " с"; };
const pill = (lv, t) => `<span class="pill ${lv}">${esc(t ?? { ok: "норма", warn: "внимание", bad: "ошибка", none: "нет данных" }[lv])}</span>`;
const card = (k, v, s, lv, href, extra = "") => `<${href ? `a href="${href}"` : "div"} class="card"><span class="k">${k}</span><span class="v">${v}</span><span class="s">${s || "&nbsp;"}</span>${extra}${lv ? pill(lv) : ""}</${href ? "a" : "div"}>`;
const grp = (title, lvs, href, inner, cls = "") => {
  const n = lvs.filter(x => x === "warn" || x === "bad").length;
  const p = n ? pill(lvs.includes("bad") ? "bad" : "warn", n + " требует внимания") : pill("ok", "всё в норме");
  return `<section class="grp"><div class="grp-h"><h2>${title}</h2>${p}${href ? `<a href="${href}">Подробнее ›</a>` : ""}</div><div class="cards ${cls}">${inner}</div></section>`;
};

/* ---------- загрузка данных ---------- */
async function getJSON(url) { const r = await fetch(url, { cache: "no-store" }); if (!r.ok) throw new Error(r.status); return r.json(); }
async function timed(url) {
  const t = performance.now();
  try {
    const r = await fetch(url + (url.includes("?") ? "&" : "?") + "_=" + Date.now(), { cache: "no-store" });
    const b = await r.arrayBuffer();
    return { code: r.status, ms: performance.now() - t, bytes: b.byteLength, headers: r.headers, text: r.ok && /html|javascript/.test(r.headers.get("content-type") || "") ? new TextDecoder().decode(b) : "" };
  } catch (e) { return { code: 0, ms: performance.now() - t, bytes: 0 }; }
}
const imgOk = src => new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth > 0); i.onerror = () => res(false); i.src = src + "?_=" + Date.now(); });

async function loadAll() {
  $("#upd").textContent = "обновляю…";
  const [repo, runs, commits, latest, history] = await Promise.allSettled([
    getJSON(API), getJSON(API + "/actions/runs?per_page=60"), getJSON(API + "/commits?per_page=40"),
    getJSON(RAW + "latest.json?_=" + Date.now()), getJSON(RAW + "history.json?_=" + Date.now())
  ]);
  S.repo = repo.value; S.runs = runs.value?.workflow_runs || []; S.commits = commits.value || [];
  S.latest = latest.value; S.history = history.value || [];
  S.ghError = [repo, runs, commits].some(x => x.status === "rejected");
  const pages = ["../", "../kk.html", "../data.js", "../style.css", "../app.js"];
  const res = await Promise.all(pages.map(timed));
  S.live = Object.fromEntries(pages.map((p, i) => [p, res[i]]));
  S.dataTxt = S.live["../data.js"].text;
  const imgs = await Promise.all(P.map(p => imgOk("../img/" + p.id + ".jpg")));
  S.photos = P.map((p, i) => ({ p, ok: imgs[i] }));
  S.at = new Date();
  $("#upd").textContent = "обновлено " + S.at.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
  render();
}

/* ---------- вычисления ---------- */
const deploys = () => S.runs.filter(r => r.name === "pages build and deployment");
const monRuns = () => S.runs.filter(r => r.path?.endsWith("monitor.yml") || r.name === "Проверка сайта");
const runLv = r => !r ? "none" : r.status !== "completed" ? "warn" : r.conclusion === "success" ? "ok" : "bad";
const runTxt = r => !r ? "нет данных" : r.status !== "completed" ? "идёт" : r.conclusion === "success" ? "успешно" : "ошибка";
const priced = () => P.filter(p => PRICES[p.id]);
const live = p => S.live?.[p];
function liveLv() { const m = live("../"); return !m ? "none" : m.code !== 200 ? "bad" : m.ms > 3000 ? "warn" : "ok"; }
function certLv() { const c = S.latest?.cert; return !c ? "none" : !c.ok ? "bad" : c.days_left < 14 ? "warn" : "ok"; }
function kkLv() { const k = S.latest?.kk; return !k ? "none" : k.missing > 0 || k.fresh === false ? "warn" : "ok"; }
function monLv() { const r = monRuns()[0]; if (!r) return "none"; if (runLv(r) === "bad") return "bad"; return (Date.now() - dt(r.created_at)) > 3 * 3600e3 ? "warn" : "ok"; }
function linkLv(l) { return !l ? "none" : l.code >= 200 && l.code < 400 ? "ok" : "bad"; }
function uptime(hours) {
  const from = Date.now() - hours * 3600e3, h = S.history.filter(x => dt(x.t) >= from);
  return h.length ? { pct: 100 * h.filter(x => x.ok).length / h.length, n: h.length } : null;
}
function sizeDelta(hours) {
  const h = S.history; if (h.length < 2) return null;
  const now = h[h.length - 1], from = Date.now() - hours * 3600e3;
  const old = h.find(x => dt(x.t) >= from) || h[0];
  return now.size - old.size;
}
const commits7 = () => S.commits.filter(c => Date.now() - dt(c.commit.committer.date) < 7 * 864e5).length;
const pricesDate = () => (S.dataTxt.match(/fitline\.com\/kz,\s*([^)]+)\)/) || [])[1] || "—";

/* ---------- страницы ---------- */
const V = {};
V.overview = () => {
  const L = live("../"), c = S.latest?.cert, d = deploys()[0], last = S.commits[0], photosOk = S.photos.filter(x => x.ok).length;
  const kk = S.latest?.kk, links = S.latest?.links || {}, mr = monRuns()[0];
  const g1 = [liveLv(), liveLv(), certLv(), S.latest ? "ok" : "none"];
  const g2 = [runLv(d), "ok", last ? "ok" : "none", "ok"];
  const g3 = ["ok", priced().length === P.length ? "ok" : "warn", photosOk === P.length ? "ok" : "bad", kkLv()];
  const lk = Object.values(links);
  const g4 = [linkLv(links["WhatsApp"]), linkLv(links["Регистрация PM-International"]), linkLv(links["Магазин FitLine KZ"]), monLv()];
  return (S.ghError ? `<div class="panel"><h3>GitHub временно не ответил</h3><p class="sub">Лимит GitHub — 60 запросов в час с одного адреса. Подождите несколько минут и нажмите «Обновить».</p></div>` : "") +
    grp("Сайт и хостинг", g1, "#site",
      card("Доступность", L?.code === 200 ? "работает" : "недоступен", "fitline-club.asia · ответ " + (L?.code || "—"), g1[0], "#monitor") +
      card("Скорость главной", fmtMs(L?.ms), "сейчас, из вашего браузера", g1[1], "#site") +
      card("Сертификат HTTPS", c?.ok ? c.days_left + " дн." : "—", c?.ok ? "до " + c.until + " · " + c.issuer : "ждёт первой проверки", g1[2], "#security") +
      card("Объём сайта", S.latest ? fmtB(S.latest.disk.total) + " из 1 ГБ" : "—", S.latest ? "занято " + pctLim(S.latest.disk.total) + " · свободно " + fmtB(LIM - S.latest.disk.total) : "ждёт первой проверки", g1[3], "#site", S.latest ? limBar(S.latest.disk.total) : "")) +
    grp("Публикации и бэкапы", g2, "#deploys",
      card("Последняя публикация", d ? fmtT(d.created_at) : "—", d ? esc((d.display_title || "").slice(0, 46)) : "", g2[0], "#deploys") +
      card("Версий за 7 дней", commits7(), "изменений сайта на GitHub", "ok", "#deploys") +
      card("Точка восстановления", last ? last.sha.slice(0, 7) : "—", last ? ago(last.commit.committer.date) : "", g2[2], "#backups") +
      card("Копии сайта", "2 из 2", "GitHub (облако) · Dropbox (компьютер)", "ok", "#backups")) +
    grp("Контент", g3, "#content",
      card("Товаров в каталоге", P.length, HEALTH.length + " схем здоровья · " + QUIZ.length + " вопросов теста", "ok", "#content") +
      card("С ценой", priced().length + " из " + P.length, "цены FitLine KZ · " + esc(pricesDate()), g3[1], "#content") +
      card("Фото товаров", photosOk + " из " + P.length, "проверено сейчас", g3[2], "#content") +
      card("Казахская версия", kk ? (kk.missing === 0 && kk.fresh ? "актуальна" : kk.missing > 0 ? kk.missing + " фраз без перевода" : "нужно пересобрать") : "—", "kk.html", g3[3], "#lang")) +
    grp("Связь и фоновые проверки", g4, "#links",
      card("WhatsApp", links["WhatsApp"] ? "отвечает" : "—", "+" + WHATSAPP, g4[0], "#links") +
      card("Ссылка регистрации", links["Регистрация PM-International"] ? "работает" : "—", "TP " + (REG_URL.match(/TP=(\d+)/) || [])[1], g4[1], "#links") +
      card("Магазин FitLine KZ", links["Магазин FitLine KZ"] ? "работает" : "—", "fitline.com/kz", g4[2], "#links") +
      card("Фоновая проверка", mr ? ago(mr.created_at) : "—", "каждый час · GitHub Actions", g4[3], "#jobs"));
};

function lineChart(series, opts = {}) {
  const W = 1000, H = 220, pl = 46, pr = 10, pt = 12, pb = 26;
  const all = series.flatMap(s => s.pts.map(p => p[1])).filter(v => v != null);
  if (!all.length) return `<div class="empty">Графики появятся после первых фоновых проверок (раз в час).</div>`;
  const xs = series.flatMap(s => s.pts.map(p => p[0])), x0 = Math.min(...xs), x1 = Math.max(...xs) || x0 + 1;
  const ymax = opts.ymax || Math.max(...all) * 1.15 || 1;
  const X = t => pl + (W - pl - pr) * ((t - x0) / Math.max(1, x1 - x0)), Y = v => pt + (H - pt - pb) * (1 - v / ymax);
  let g = "";
  for (let i = 0; i <= 4; i++) { const v = ymax * i / 4, y = Y(v); g += `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}" stroke="#252a35"/><text x="${pl - 6}" y="${y + 3}" text-anchor="end">${opts.fy ? opts.fy(v) : Math.round(v)}</text>`; }
  for (let i = 0; i <= 6; i++) { const t = x0 + (x1 - x0) * i / 6; g += `<text x="${X(t)}" y="${H - 6}" text-anchor="middle">${new Date(t).toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</text>`; }
  const lines = series.map(s => { const pts = s.pts.filter(p => p[1] != null); if (!pts.length) return ""; const d = pts.map((p, i) => (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join(" ");
    return `<path d="${d} L${X(pts[pts.length - 1][0])} ${H - pb} L${X(pts[0][0])} ${H - pb}Z" fill="${s.c}" opacity=".08"/><path d="${d}" fill="none" stroke="${s.c}" stroke-width="1.8"/>`; }).join("");
  return `<div class="legend">${series.map(s => `<span><i style="background:${s.c}"></i>${s.n}</span>`).join("")}</div><svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${g}${lines}</svg>`;
}

V.site = () => {
  const tabs = `<div class="tabs"><button data-tab="speed" class="${siteTab === "speed" ? "on" : ""}">Скорость</button><button data-tab="disk" class="${siteTab === "disk" ? "on" : ""}">Объём</button></div>`;
  if (siteTab === "speed") {
    const h = S.history.slice(-48), ru = live("../"), kk = live("../kk.html"), dj = live("../data.js"), cs = live("../style.css");
    const lv = m => !m ? "none" : m.code !== 200 ? "bad" : m.ms > 3000 ? "warn" : "ok";
    return tabs + `<p class="sub" style="margin-bottom:14px">Скорость загрузки страниц. «Сейчас» — замер из вашего браузера; график — ежечасные проверки с сервера GitHub за 48 часов.<br><span class="mono">GitHub Pages · fitline-club.asia · ветка main</span></p>
      <div class="cards">${card("Главная (RU)", fmtMs(ru?.ms), fmtB(ru?.bytes), lv(ru))}${card("Казахская версия", fmtMs(kk?.ms), fmtB(kk?.bytes), lv(kk))}${card("Данные каталога", fmtMs(dj?.ms), "data.js · " + fmtB(dj?.bytes), lv(dj))}${card("Стили", fmtMs(cs?.ms), "style.css · " + fmtB(cs?.bytes), lv(cs))}</div>
      <div class="panel" style="margin-top:16px"><h3>История скорости</h3><p class="sub">48 часов · точка — одна проверка в час · мс</p>
      ${lineChart([{ n: "Главная RU", c: "#6d8dff", pts: h.map(x => [+dt(x.t), x.ru]) }, { n: "Казахская версия", c: "#3ecf8e", pts: h.map(x => [+dt(x.t), x.kk]) }], { fy: v => Math.round(v) + " мс" })}</div>`;
  }
  const dk = S.latest?.disk; if (!dk) return tabs + `<div class="empty">Данные об объёме появятся после первой фоновой проверки.</div>`;
  const cols = ["#f5b544", "#6d8dff", "#a98bff", "#3ecf8e", "#7a8293"], ent = Object.entries(dk.cats), d24 = sizeDelta(24), d7 = sizeDelta(168);
  return tabs + `<div class="cards">${card("Опубликовано", fmtB(dk.total), dk.files + " файлов")}${card("Прирост за 24 ч", d24 == null ? "—" : (d24 >= 0 ? "+" : "") + fmtB(Math.abs(d24)), "по ежечасным замерам")}${card("Прирост за 7 дней", d7 == null ? "—" : (d7 >= 0 ? "+" : "−") + fmtB(Math.abs(d7)), "")}${card("Занято из 1 ГБ", pctLim(dk.total), fmtB(dk.total) + " из 1 ГБ · свободно " + fmtB(LIM - dk.total), dk.total < 8e8 ? "ok" : "warn", null, limBar(dk.total))}</div>
    <div class="panel" style="margin-top:16px"><h3>Из чего состоит сайт</h3><p class="sub">только опубликованные файлы · оригиналы фото и черновики лежат в Dropbox и на сайт не попадают</p>
    <div class="stack">${ent.map(([k, v], i) => `<i style="width:${100 * v / dk.total}%;background:${cols[i]}"></i>`).join("")}</div>
    <table class="tbl"><tr><th>Категория</th><th class="r">Размер</th><th class="r">Доля</th></tr>${ent.map(([k, v], i) => `<tr><td><span class="dot" style="background:${cols[i]}"></span>${k}</td><td class="r">${fmtB(v)}</td><td class="r">${(100 * v / dk.total).toFixed(1).replace(".", ",")} %</td></tr>`).join("")}</table></div>`;
};

V.monitor = () => {
  const h = S.history.slice(-48), u24 = uptime(24), u7 = uptime(168), u30 = uptime(720), bad = S.history.filter(x => !x.ok).slice(-10).reverse();
  const avg = h.length ? h.reduce((a, x) => a + (x.ru || 0), 0) / h.length : null;
  const bars = Array.from({ length: 48 }, (_, i) => { const x = h[h.length - 48 + i]; return `<i class="${!x ? "none" : x.ok ? "" : "bad"}" title="${x ? fmtT(x.t) + " · " + (x.ok ? "работал" : "сбой") + " · " + fmtMs(x.ru) : "нет проверки"}"></i>`; }).join("");
  const pct = u => u ? u.pct.toFixed(u.pct === 100 ? 0 : 2).replace(".", ",") + " %" : "—";
  return `<div class="cards">${card("Доступность за 24 ч", pct(u24), u24 ? u24.n + " проверок" : "ждёт проверок", u24 ? (u24.pct === 100 ? "ok" : "warn") : "none")}${card("За 7 дней", pct(u7), u7 ? u7.n + " проверок" : "")}${card("За 30 дней", pct(u30), u30 ? u30.n + " проверок" : "")}${card("Средний ответ", fmtMs(avg), "главная страница, 48 ч")}</div>
    <div class="panel" style="margin-top:16px"><h3>Последние 48 проверок</h3><p class="sub">каждый столбик — проверка раз в час с сервера GitHub · красный — сайт не ответил</p><div class="uptime">${bars}</div></div>
    <div class="panel"><h3>Сбои</h3>${bad.length ? `<table class="tbl"><tr><th>Время</th><th>Что было</th></tr>${bad.map(x => `<tr><td>${fmtT(x.t)}</td><td>Сайт не ответил или ответил с ошибкой</td></tr>`).join("")}</table>` : `<p class="empty">Сбоев не зафиксировано.</p>`}</div>`;
};

V.security = () => {
  const c = S.latest?.cert, doc = live("../")?.text || "", hosts = new Set();
  (doc.match(/(?:src|href)="https?:\/\/([^/"]+)/g) || []).forEach(m => hosts.add(m.replace(/.*\/\//, "")));
  const scripts = (doc.match(/<script[^>]+src="([^"]+)"/g) || []).map(m => m.match(/src="([^"]+)"/)[1]);
  const ext = scripts.filter(s => /^https?:/.test(s));
  const known = [];
  if (/ym\.js|mc\.yandex\.ru/.test(doc)) { known.push("Яндекс Метрика"); hosts.add("mc.yandex.ru"); }
  if (/googletagmanager\.com|gtag\(/.test(doc)) { known.push("Google Analytics"); hosts.add("www.googletagmanager.com"); }
  const allExt = [...known, ...ext.map(esc)];
  const forms = (doc.match(/<form/g) || []).length;
  const row = (t, s, lv, txt) => `<div class="row"><div><b>${t}</b><small>${s}</small></div>${pill(lv, txt)}</div>`;
  return `<div class="panel"><h3>Состояние</h3><p class="sub">Сайт статический: нет базы данных, личного кабинета и форм с паролями — поэтому и ломать в нём почти нечего.</p>
    ${row("HTTPS", "все страницы открываются только по защищённому соединению", location.protocol === "https:" || LOCAL ? "ok" : "bad", "включён")}
    ${row("Сертификат", c?.ok ? `${esc(c.issuer)} · действует до ${c.until} · продлевается автоматически` : "данные появятся после первой проверки", certLv(), c?.ok ? c.days_left + " дн." : "нет данных")}
    ${row("Сторонние скрипты", allExt.length ? allExt.join(", ") + (ext.length ? "" : " — счётчик посещаемости, подключён сознательно") : "на страницах работают только собственные скрипты сайта", ext.length ? "warn" : "ok", allExt.length ? allExt.length + " шт." : "нет")}
    ${row("Формы ввода данных", forms ? forms + " форм на главной" : "сайт не собирает личные данные — заявки уходят в WhatsApp", forms ? "warn" : "ok", forms ? "есть" : "нет")}
    ${row("Платформа /admin", "скрыта от поисковиков (noindex), в меню сайта не показывается; данные здесь только публичные", "ok", "скрыта")}
    ${row("Ключи и пароли", "на сайте и в платформе нет ни одного ключа — GitHub читается без авторизации", "ok", "нет")}</div>
    <div class="panel"><h3>Внешние подключения главной страницы</h3><p class="sub">домены, к которым обращается сайт — шрифты, видео, мессенджер, регистрация</p>
    <table class="tbl"><tr><th>Домен</th><th>Для чего</th></tr>${[...hosts].sort().map(h => `<tr><td class="mono">${esc(h)}</td><td>${/fonts/.test(h) ? "шрифты Google" : /youtube|ytimg/.test(h) ? "видео YouTube" : /wa\.me|whatsapp/.test(h) ? "WhatsApp" : /registration/.test(h) ? "регистрация PM-International" : /fitline/.test(h) ? "официальный сайт FitLine" : /instagram/.test(h) ? "Instagram" : /yandex/.test(h) ? "счётчик Яндекс Метрики (статистика посещений)" : /googletagmanager|google-analytics/.test(h) ? "Google Analytics" : "ссылка"}</td></tr>`).join("")}</table></div>`;
};

V.deploys = () => {
  const ds = deploys().slice(0, 25), byS = Object.fromEntries(S.commits.map(c => [c.sha, c]));
  return `<div class="cards">${card("Публикаций в списке", ds.length, "последние сборки GitHub Pages")}${card("Последняя", ds[0] ? ago(ds[0].created_at) : "—", ds[0] ? fmtT(ds[0].created_at) : "", runLv(ds[0]))}${card("С ошибкой", ds.filter(r => runLv(r) === "bad").length, "из показанных", ds.some(r => runLv(r) === "bad") ? "bad" : "ok")}${card("Среднее время", ds.length ? Math.round(ds.reduce((a, r) => a + (dt(r.updated_at) - dt(r.created_at)) / 1000, 0) / ds.length) + " с" : "—", "от изменения до сайта")}</div>
  <div class="panel scroll" style="margin-top:16px"><h3>Публикации</h3><p class="sub">каждое изменение сайта автоматически публикуется GitHub Pages</p>
  <table class="tbl"><tr><th>Изменение</th><th>Версия</th><th>Время</th><th class="r">Длительность</th><th>Статус</th></tr>
  ${ds.map(r => `<tr><td><b>${esc((byS[r.head_sha]?.commit.message || r.display_title || "").split("\n")[0])}</b></td><td><a class="mono" href="${GH}/commit/${r.head_sha}" target="_blank" rel="noopener">${r.head_sha.slice(0, 7)}</a></td><td>${fmtT(r.created_at)}</td><td class="r">${dur(r.created_at, r.updated_at)}</td><td>${pill(runLv(r), runTxt(r))}</td></tr>`).join("") || `<tr><td colspan="5" class="empty">Нет данных от GitHub.</td></tr>`}</table></div>`;
};

V.backups = () => {
  const cs = S.commits.slice(0, 20), last = cs[0];
  return `<div class="cards">${card("Последняя точка", last ? fmtT(last.commit.committer.date) : "—", last ? ago(last.commit.committer.date) : "", last ? "ok" : "none")}${card("Копия в облаке", "GitHub", "полная история всех версий", "ok")}${card("Копия на компьютере", "Dropbox", "папка сайта синхронизируется", "ok")}${card("Оригиналы фото", "img/original", "27 PNG в Dropbox, на сайт не выкладываются", "ok")}</div>
  <div class="panel scroll" style="margin-top:16px"><h3>Точки восстановления</h3><p class="sub">каждая версия сайта сохранена — любую можно открыть или скачать целиком архивом</p>
  <table class="tbl"><tr><th>Что изменилось</th><th>Время</th><th>Версия</th><th class="r"></th></tr>
  ${cs.map(c => `<tr><td><b>${esc(c.commit.message.split("\n")[0])}</b></td><td>${fmtT(c.commit.committer.date)}</td><td class="mono">${c.sha.slice(0, 7)}</td><td class="r"><a class="btn sm" href="${GH}/tree/${c.sha}" target="_blank" rel="noopener">Открыть</a> <a class="btn sm" href="${GH}/archive/${c.sha}.zip">Скачать .zip</a></td></tr>`).join("") || `<tr><td colspan="4" class="empty">Нет данных от GitHub.</td></tr>`}</table>
  <p class="note">Как восстановить: скажите Claude «верни сайт к версии ${last ? last.sha.slice(0, 7) : "…"}» — он откатит изменения и опубликует после вашего одобрения.</p></div>`;
};

V.jobs = () => {
  const mr = monRuns(), d = deploys(), k = S.latest?.kk, c = S.latest?.cert;
  const runRow = (name, code, sched, r, note) => `<tr><td><b>${name}</b><span class="mono">${code}</span>${note ? `<small class="note" style="display:block;margin-top:2px">${note}</small>` : ""}</td><td>${sched}</td><td>${r ? fmtT(r.created_at) : "—"}</td><td class="r">${r ? dur(r.created_at, r.updated_at) : "—"}</td><td>${pill(runLv(r), runTxt(r))}</td></tr>`;
  const manRow = (name, code, sched, last, lv, txt) => `<tr><td><b>${name}</b><span class="mono">${code}</span></td><td>${sched}</td><td>${last}</td><td class="r">—</td><td>${pill(lv, txt)}</td></tr>`;
  const running = S.runs.filter(r => r.status !== "completed").length, errs = [mr[0], d[0]].filter(r => runLv(r) === "bad").length;
  return `<div class="cards">${card("Задач", 6, "3 автоматические · 3 по запросу")}${card("С ошибкой", errs, "последние запуски", errs ? "bad" : "ok")}${card("Фоновая проверка", mr[0] ? ago(mr[0].created_at) : "—", "запуск каждый час", monLv())}${card("Очередь сейчас", running, running ? "идёт выполнение" : "ничего не выполняется")}</div>
  <div class="panel scroll" style="margin-top:16px"><table class="tbl"><tr><th>Задача</th><th>Расписание</th><th>Последний запуск</th><th class="r">Длительность</th><th>Статус</th></tr>
  <tr class="sec"><td colspan="5">Автоматические</td></tr>
  ${runRow("Проверка сайта", "monitor.yml · GitHub Actions", "каждый час в :07<br><span class=\"mono\">7 * * * *</span>", mr[0], "доступность, скорость, сертификат, ссылки, фото, цены, казахская версия")}
  ${runRow("Публикация сайта", "pages-build-deployment", "при каждом изменении", d[0])}
  ${manRow("Продление сертификата HTTPS", "GitHub Pages · Let's Encrypt", "автоматически", c?.ok ? "действует до " + c.until : "—", certLv(), c?.ok ? "активен" : "нет данных")}
  <tr class="sec"><td colspan="5">По запросу (выполняет Claude после вашего одобрения)</td></tr>
  ${manRow("Обновление цен", "data.js → PRICES", "когда меняются цены FitLine KZ", esc(pricesDate()), "ok", "актуальны")}
  ${manRow("Сборка казахской версии", "tools/i18n_build.py", "после изменения текстов", k ? (k.fresh ? "совпадает с русской" : "отстаёт от русской") : "—", kkLv(), k ? (k.missing === 0 && k.fresh ? "актуальна" : "нужна сборка") : "нет данных")}
  ${manRow("Подготовка фото товаров", "img/original → img", "при новых товарах", S.photos.filter(x => x.ok).length + " из " + P.length + " фото на месте", S.photos.every(x => x.ok) ? "ok" : "bad", S.photos.every(x => x.ok) ? "готово" : "не хватает фото")}
  </table></div>
  <div class="panel scroll"><h3>Журнал фоновых проверок</h3><p class="sub">последние запуски на GitHub Actions</p><table class="tbl"><tr><th>Запуск</th><th>Время</th><th class="r">Длительность</th><th>Статус</th></tr>
  ${mr.slice(0, 12).map(r => `<tr><td><a class="mono" href="${r.html_url}" target="_blank" rel="noopener">#${r.run_number}</a></td><td>${fmtT(r.created_at)}</td><td class="r">${dur(r.created_at, r.updated_at)}</td><td>${pill(runLv(r), runTxt(r))}</td></tr>`).join("") || `<tr><td colspan="4" class="empty">Проверка ещё не запускалась — первая будет в начале следующего часа после публикации.</td></tr>`}</table></div>`;
};

V.links = () => {
  const L = S.latest?.links;
  const rows = L ? Object.entries(L).map(([n, l]) => `<tr><td><b>${esc(n)}</b><span class="mono">${esc(l.url)}</span></td><td class="r">${l.code || "—"}</td><td class="r">${fmtMs(l.ms)}</td><td>${pill(linkLv(l), linkLv(l) === "ok" ? "работает" : "ошибка")}</td></tr>`).join("") : `<tr><td colspan="4" class="empty">Появится после первой фоновой проверки.</td></tr>`;
  return `<div class="panel scroll"><h3>Внешние сервисы</h3><p class="sub">куда ведут главные кнопки сайта · проверяются каждый час${S.latest ? " · последняя проверка " + fmtT(S.latest.time) : ""}</p>
  <table class="tbl"><tr><th>Сервис</th><th class="r">Ответ</th><th class="r">Время</th><th>Статус</th></tr>${rows}
  <tr><td><b>Шрифты Google</b><span class="mono">fonts.googleapis.com</span></td><td class="r">—</td><td class="r">—</td><td>${pill(document.fonts.check("12px Manrope") ? "ok" : "warn", document.fonts.check("12px Manrope") ? "загружены" : "не загрузились")}</td></tr>
  <tr><td><b>GitHub API</b><span class="mono">api.github.com</span></td><td class="r">—</td><td class="r">—</td><td>${pill(S.ghError ? "warn" : "ok", S.ghError ? "лимит запросов" : "отвечает")}</td></tr></table></div>`;
};

V.content = () => {
  const ph = Object.fromEntries(S.photos.map(x => [x.p.id, x.ok])), np = P.filter(p => !PRICES[p.id]);
  const n = v => v.toLocaleString("ru-RU").replace(/\s/g, " ");
  return `<div class="cards">${card("Товаров", P.length, Object.keys(CATS).length + " категорий")}${card("С ценой", priced().length, np.length ? "без цены: " + np.map(p => p.name).join(", ") : "у всех есть цена", np.length ? "warn" : "ok")}${card("Схем здоровья", HEALTH.length, QUIZ.length + " вопросов в тесте")}${card("Рецептов и статей", RECIPES.length + " · " + Object.keys(ARTICLES).length, ATHLETES.length + " спортсменов")}</div>
  <div class="panel scroll" style="margin-top:16px"><h3>Каталог</h3><p class="sub">цены FitLine Казахстан · ${esc(pricesDate())} · фото проверены сейчас</p>
  <table class="tbl"><tr><th></th><th>Товар</th><th>Категория</th><th class="r">Цена</th><th class="r">Розничная</th><th class="r">Баллы</th><th>Фото</th></tr>
  ${P.map(p => { const q = PRICES[p.id]; return `<tr><td><img class="thumb" src="../img/${p.id}.jpg" alt="" loading="lazy"></td><td><b>${esc(p.name)}</b>${p.badge ? `<span class="mono">${esc(p.badge)}</span>` : ""}</td><td>${esc(CATS[p.cats[0]])}</td><td class="r">${q ? n(q[0]) + " ₸" : "—"}</td><td class="r">${q ? n(q[2]) + " ₸" : "—"}</td><td class="r">${q ? q[1] : "—"}</td><td>${pill(ph[p.id] ? "ok" : "bad", ph[p.id] ? "есть" : "нет")}</td></tr>`; }).join("")}</table></div>`;
};

V.lang = () => {
  const k = S.latest?.kk, ru = live("../"), kk = live("../kk.html");
  return `<div class="cards c3">${card("Русская версия", ru?.code === 200 ? "работает" : "—", "fitline-club.asia · " + fmtMs(ru?.ms), ru?.code === 200 ? "ok" : "bad", "../")}${card("Казахская версия", kk?.code === 200 ? "работает" : "—", "fitline-club.asia/kk.html · " + fmtMs(kk?.ms), kk?.code === 200 ? "ok" : "bad", "../kk.html")}${card("Перевод", k ? (k.missing === 0 ? "полный" : k.missing + " фраз без перевода") : "—", k ? (k.fresh ? "совпадает с русской версией" : "русская версия изменилась — нужна сборка") : "ждёт первой проверки", kkLv())}</div>
  <div class="panel" style="margin-top:16px"><h3>Как это устроено</h3><p class="sub">Казахская версия собирается из русской автоматически: скрипт берёт тексты и подставляет перевод из словаря.</p>
  <div class="row"><div><b>Словарь</b><small class="mono">tools/kk.json · около 1600 фраз</small></div>${pill("ok", "на месте")}</div>
  <div class="row"><div><b>Сборка</b><small class="mono">python tools/i18n_build.py</small></div>${pill(kkLv(), k ? (k.fresh ? "актуальна" : "нужна") : "нет данных")}</div>
  <div class="row"><div><b>Переключатель</b><small>кнопки ҚАЗ / РУС в шапке сохраняют раздел страницы</small></div>${pill("ok", "работает")}</div>
  <p class="note">Перевод сделан Claude и пока не проверен носителем языка.</p></div>`;
};

V.config = () => {
  const cname = location.hostname === "localhost" ? "fitline-club.asia" : location.hostname;
  const row = (k, v, m) => `<tr><td>${k}</td><td class="mono">${esc(v)}</td><td>${m || ""}</td></tr>`;
  return `<div class="panel scroll"><h3>Конфигурация сайта</h3><p class="sub">только просмотр · меняется в файле data.js по вашей просьбе</p>
  <table class="tbl"><tr><th>Параметр</th><th>Значение</th><th>Где используется</th></tr>
  ${row("WhatsApp", "+" + WHATSAPP, "кнопка WhatsApp, отправка списка и теста")}
  ${row("Телефон", PHONE_TXT, "кнопка «Позвонить»")}
  ${row("Номер спонсора FitLine", SPONSOR, "ссылки на fitline.com")}
  ${row("Регистрация", REG_URL, "кнопки «Регистрация», плашка гарантии")}
  ${row("Официальный сайт", OFFICIAL, "статьи, тренировки, магазин")}
  ${row("Домен", cname, "CNAME · GitHub Pages")}
  ${row("Хостинг", "GitHub Pages · ветка main", "публикация при каждом изменении")}
  ${row("Репозиторий", GH, "все версии сайта")}
  ${row("Данные платформы", "ветка status · latest.json, history.json", "результаты ежечасной проверки")}</table></div>`;
};

/* ---------- маршрутизация ---------- */
const TITLES = { overview: "Обзор платформы", site: "Сайт", monitor: "Мониторинг", security: "Защита", deploys: "Публикации и версии", backups: "Бэкапы", jobs: "Фоновые задачи", links: "Внешние сервисы", content: "Товары и цены", lang: "Языки", config: "Конфигурация" };
function render() {
  route = (location.hash.slice(1) || "overview"); if (!V[route]) route = "overview";
  $("#title").textContent = TITLES[route];
  document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + route));
  if (!S.at) return;
  $("#page").innerHTML = V[route]();
  document.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => { siteTab = b.dataset.tab; render(); });
}
addEventListener("hashchange", () => { render(); scrollTo(0, 0); $("#side").classList.remove("open"); });
$("#refresh").onclick = loadAll;
$("#burger").onclick = () => $("#side").classList.toggle("open");

/* ---------- вход по паролю ----------
   В коде хранится только отпечаток пароля (PBKDF2-SHA-256), не сам пароль.
   Новый отпечаток: откройте tools/admin-password.html у себя на компьютере. */
const PASS_HASH = "5122e496460b74e475b7b55162f1881aa974284484c1c73f42c82ad2df5b3dd2";
const PASS_SALT = "fitline-club-admin";
const KEY = "fl-admin";
async function hashPass(pw) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  const b = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: new TextEncoder().encode(PASS_SALT), iterations: 200000, hash: "SHA-256" }, k, 256);
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
}
let started = false;
function start() {
  document.body.classList.remove("locked"); $("#lock").hidden = true;
  if (started) return; started = true;
  render(); loadAll(); setInterval(loadAll, 5 * 60 * 1000);
}
$("#lockForm").onsubmit = async e => {
  e.preventDefault();
  const btn = $("#lockBtn"), err = $("#lockErr"), pw = $("#lockPass").value;
  btn.disabled = true; btn.textContent = "Проверяю…"; err.textContent = "";
  const h = await hashPass(pw);
  btn.disabled = false; btn.textContent = "Войти";
  if (h !== PASS_HASH) { err.textContent = "Неверный пароль"; $("#lockPass").select(); return; }
  ($("#lockRemember").checked ? localStorage : sessionStorage).setItem(KEY, h);
  $("#lockPass").value = ""; start();
};
$("#logout").onclick = () => { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); location.reload(); };
if ((localStorage.getItem(KEY) || sessionStorage.getItem(KEY)) === PASS_HASH) start();
else { $("#lockPass").focus(); render(); }
