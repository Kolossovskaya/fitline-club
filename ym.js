/* Яндекс Метрика (счётчик 115043559) + цели.
   Цели в Метрике — тип «JavaScript-событие» с идентификаторами:
   whatsapp — нажатие на WhatsApp, call — на телефон, registration — на регистрацию PM-International,
   shop — переход в магазин FitLine, product_page — открытие страницы товара из каталога.
   Свои визиты не считаются: откройте сайт один раз с ?nostat=1 (вернуть учёт — ?nostat=0).
   Просмотр копии сайта на компьютере разработчика тоже не считается. */
(function () {
  var off = false, note = '';
  try {
    var q = (location.search.match(/[?&]nostat=([01])/) || [])[1];
    if (q === '1') { localStorage.setItem('nostat', '1'); note = 'Готово: ваши визиты в этом браузере больше не считаются'; }
    if (q === '0') { localStorage.removeItem('nostat'); note = 'Визиты в этом браузере снова считаются'; }
    off = localStorage.getItem('nostat') === '1';
  } catch (e) {}
  if (window.top !== window) off = false; /* карты Метрики открывают сайт во фрейме */
  if (note) addEventListener('DOMContentLoaded', say);
  if (note && document.readyState !== 'loading') say();
  function say() {
    if (!note) return;
    var d = document.createElement('div');
    d.textContent = note; note = '';
    d.style.cssText = 'position:fixed;left:50%;top:90px;transform:translateX(-50%);z-index:9999;max-width:88vw;padding:14px 20px;border-radius:14px;background:#1d1d1f;color:#fff;font:600 15px/1.4 sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25)';
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 6000);
  }
  if (off || !/(^|\.)fitline-club\.asia$/.test(location.hostname)) return;

(function(m,e,t,r,i,k,a){
    m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
    m[i].l=1*new Date();
    for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
    k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
})(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=115043559', 'ym');

ym(115043559, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});

document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href]');
  if (!a) return;
  var h = a.href || '';
  var goal = /wa\.me|whatsapp/i.test(h) ? 'whatsapp'
    : /^tel:/i.test(h) ? 'call'
    : /registration\.pm-international/i.test(h) ? 'registration'
    : /fitline\.com/i.test(h) ? 'shop'
    : /\/products\/[a-z0-9]+\/?$/.test(h) ? 'product_page' : '';
  if (goal) ym(115043559, 'reachGoal', goal, { page: location.pathname });
}, true);
})();
