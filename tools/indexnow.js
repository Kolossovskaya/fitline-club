/* IndexNow: сообщает Bing, Яндексу и другим поисковикам об изменённых страницах.
   Запуск после публикации (из папки site):
     node tools/indexnow.js          — страницы, изменённые в последнем коммите
     node tools/indexnow.js --all    — все адреса из sitemap.xml
   Ключ лежит в корне сайта: <KEY>.txt (файл должен быть опубликован). */
const fs = require("fs"), path = require("path"), { execSync } = require("child_process");
const ROOT = path.join(__dirname, "..");
const HOST = "fitline-club.asia", BASE = "https://" + HOST + "/";
const keyFile = fs.readdirSync(ROOT).find(f => /^[0-9a-f]{32}\.txt$/.test(f));
if (!keyFile) { console.log("IndexNow: файл-ключ не найден"); process.exit(0); }
const KEY = fs.readFileSync(path.join(ROOT, keyFile), "utf8").trim();

const all = () => [...fs.readFileSync(path.join(ROOT, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
function changed() {
  let files = [];
  try { files = execSync("git diff --name-only HEAD~1 HEAD", { cwd: ROOT, encoding: "utf8" }).split("\n").filter(Boolean); } catch (e) { return []; }
  const known = new Set(all());
  const urls = new Set();
  for (const f of files) {
    if (/^(admin|tools|test|drafts)\//.test(f)) continue;
    let u = null;
    if (f === "index.html") u = BASE;
    else if (f === "kk.html") u = BASE + "kk.html";
    else if (f.endsWith("/index.html")) u = BASE + f.slice(0, -"index.html".length);
    if (u && known.has(u)) urls.add(u);
    // общие файлы главной (скрипты, стили, данные) — значит, изменилась главная
    if (/^(app|data)(\.kk)?\.js$|^style\.css$/.test(f)) { urls.add(BASE); urls.add(BASE + "kk.html"); }
  }
  return [...urls].filter(u => known.has(u));
}

const urlList = process.argv.includes("--all") ? all() : changed();
if (!urlList.length) { console.log("IndexNow: изменённых страниц нет"); process.exit(0); }
fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: BASE + keyFile, urlList: urlList.slice(0, 10000) }),
}).then(r => console.log(`IndexNow: отправлено ${urlList.length} адр., ответ ${r.status}` + (r.status === 200 || r.status === 202 ? " (принято)" : "")))
  .catch(e => console.log("IndexNow: ошибка сети —", e.message));
