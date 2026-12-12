/* Яндекс Метрика (счётчик 115043559) + цели.
   Цели в Метрике — тип «JavaScript-событие» с идентификаторами:
   whatsapp — нажатие на WhatsApp, call — на телефон, registration — на регистрацию PM-International,
   shop — переход в магазин FitLine, product_page — открытие страницы товара из каталога. */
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
