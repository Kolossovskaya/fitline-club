/* Тест «Подбор ухода за кожей» (/skin-test/, /kk/skin-test/).
   Ответы остаются в браузере посетителя. Правила подбора — по типам кожи из официального магазина FitLine (KZ):
   4ever — нормальная/сухая/комбинированная кожа с 30 лет и зрелая; Activize Serum — все типы, кроме чувствительной (не указана);
   Cleansing Lotion, Tonic, Ultimate Young — все типы кожи. */
(function (root) {
"use strict";

/* [значение, эмодзи, RU, KK] */
const Q = [
  { id: "age", st: 0, req: 1, ic: "🎂", ru: "Сколько вам лет?", kk: "Жасыңыз нешеде?", o: [["17", "🌱", "До 18", "18-ге дейін"], ["18", "🌿", "18–29", "18–29"], ["30", "🌸", "30–39", "30–39"], ["40", "🌺", "40–49", "40–49"], ["50", "🌹", "50 и старше", "50 және одан жоғары"]] },
  { id: "wash", st: 0, ic: "💧", ru: "Вы умылись и не нанесли крем. Что чувствует кожа через час?", kk: "Бетіңізді жуып, крем жақпадыңыз. Бір сағаттан кейін теріңіз қандай?", o: [["tight", "🏜️", "Стянутость, хочется крема", "Тартылады, крем жаққым келеді"], ["ok", "😌", "Комфортно", "Жайлы"], ["zone", "✨", "Блестят лоб и нос", "Маңдай мен мұрын жылтырайды"], ["shine", "🌟", "Блестит всё лицо", "Бүкіл бет жылтырайды"]] },
  { id: "mid", st: 0, ic: "🕑", ru: "Как выглядит кожа к середине дня?", kk: "Түс ауа теріңіз қалай көрінеді?", o: [["dry", "🍂", "Сухая, тусклая", "Құрғақ, күңгірт"], ["ok", "🌼", "Почти как утром", "Таңертеңгідей дерлік"], ["zone", "🔆", "Блеск на лбу, носу, подбородке", "Маңдай, мұрын, иек жылтырайды"], ["shine", "💦", "Жирный блеск везде", "Барлық жері майлы жылтыр"]] },
  { id: "pore", st: 0, ic: "🔍", ru: "Посмотрите в зеркало: видны ли поры?", kk: "Айнаға қараңыз: тері тесіктері көріне ме?", o: [["no", "🪞", "Почти не видны", "Көрінбейді дерлік"], ["zone", "👃", "Только на носу и рядом", "Тек мұрында және айналасында"], ["all", "🔎", "Видны по всему лицу", "Бүкіл бетте көрінеді"]] },
  { id: "flake", st: 0, ic: "❄️", ru: "Бывает ли шелушение?", kk: "Тері қабыршақтана ма?", o: [["often", "🥶", "Часто", "Жиі"], ["cold", "🌬️", "Иногда, в холод или ветер", "Кейде, суықта немесе желде"], ["no", "👌", "Почти никогда", "Ешқашан дерлік"]] },
  { id: "react", st: 0, ic: "🌷", ru: "Как кожа принимает новую косметику?", kk: "Теріңіз жаңа косметиканы қалай қабылдайды?", o: [["often", "😣", "Часто краснеет или щиплет", "Жиі қызарады немесе ашытады"], ["some", "🤔", "Иногда бывает", "Кейде болады"], ["no", "😊", "Спокойно", "Сабырлы"]] },
  { id: "spot", st: 0, ic: "🫧", ru: "Появляются ли высыпания?", kk: "Бөртпелер шыға ма?", o: [["often", "😟", "Часто", "Жиі"], ["some", "🙂", "Изредка", "Анда-санда"], ["no", "🎉", "Нет", "Жоқ"]] },

  { id: "goal", st: 1, multi: 3, ic: "🎯", ru: "Что хочется улучшить в первую очередь?", kk: "Ең алдымен нені жақсартқыңыз келеді?", o: [["moist", "💧", "Увлажнение", "Ылғалдылық"], ["lines", "〰️", "Мелкие морщинки", "Ұсақ әжімдер"], ["glow", "🌞", "Сияние и ровный тон", "Жарқырау және біркелкі рең"], ["pores", "🔍", "Заметные поры", "Көрінетін тесіктер"], ["firm", "💪", "Упругость", "Серпімділік"], ["fresh", "🥱", "Уставший вид", "Шаршаңқы көрініс"]] },
  { id: "line", st: 1, ic: "🙂", ru: "Заметны ли морщинки?", kk: "Әжімдер байқала ма?", o: [["no", "🌱", "Нет", "Жоқ"], ["smile", "😄", "Только когда улыбаюсь", "Тек күлгенде"], ["yes", "🌾", "Да, и в покое тоже", "Иә, тыныш қалыпта да"]] },
  { id: "event", st: 1, ic: "🥂", ru: "Нужен ли быстрый эффект перед встречей или праздником?", kk: "Кездесу не той алдында жылдам әсер керек пе?", o: [["yes", "✨", "Да, это важно", "Иә, маңызды"], ["some", "📅", "Иногда пригодится", "Кейде керек болады"], ["no", "🏡", "Нет", "Жоқ"]] },

  { id: "care", st: 2, ic: "🧴", ru: "Как вы ухаживаете за кожей сейчас?", kk: "Қазір теріңізге қалай күтім жасайсыз?", o: [["none", "🚰", "Умываюсь водой или мылом", "Сумен немесе сабынмен жуамын"], ["clean", "🧼", "Есть средство для умывания", "Жууға арналған құралым бар"], ["cream", "🧴", "Умывание и крем", "Жуу құралы және крем"], ["full", "👑", "Полный уход: тоник, сыворотка, крем", "Толық күтім: тоник, сарысу, крем"]] },
  { id: "makeup", st: 2, ic: "💄", ru: "Пользуетесь ли макияжем или солнцезащитным кремом?", kk: "Макияж немесе күннен қорғайтын крем қолданасыз ба?", o: [["day", "💋", "Почти каждый день", "Күн сайын дерлік"], ["some", "🌙", "Иногда", "Кейде"], ["no", "🍃", "Нет", "Жоқ"]] },
  { id: "time", st: 2, ic: "⏱️", ru: "Сколько времени готовы уделять уходу утром?", kk: "Таңертең күтімге қанша уақыт бөле аласыз?", o: [["2", "⚡", "1–2 минуты", "1–2 минут"], ["5", "☕", "Около 5 минут", "Шамамен 5 минут"], ["10", "🛁", "10 минут, это моё время", "10 минут, бұл менің уақытым"]] },

  { id: "env", st: 3, ic: "🌍", ru: "Где вы проводите больше времени?", kk: "Көбіне қайда боласыз?", o: [["sun", "☀️", "На улице, на солнце", "Далада, күн астында"], ["city", "🏙️", "В городе, в дороге", "Қалада, жолда"], ["office", "❄️", "В помещении с кондиционером или отоплением", "Кондиционері не жылытуы бар бөлмеде"]] },
  { id: "water", st: 3, ic: "🥛", ru: "Сколько стаканов воды выпиваете в день?", kk: "Күніне неше стақан су ішесіз?", o: [["low", "🥤", "До 4", "4-ке дейін"], ["mid", "🚰", "5–7", "5–7"], ["ok", "🌊", "8 и больше", "8 және одан көп"]] },
  { id: "sleep", st: 3, ic: "😴", ru: "Сколько часов вы обычно спите?", kk: "Әдетте неше сағат ұйықтайсыз?", o: [["low", "🌃", "Меньше 6", "6-дан аз"], ["mid", "🌙", "6–7", "6–7"], ["ok", "🛌", "7 и больше", "7 және одан көп"]] },
  { id: "hair", st: 3, ic: "💇‍♀️", ru: "А как волосы и ногти?", kk: "Ал шаш пен тырнақ қалай?", o: [["weak", "🥀", "Хочу крепче и красивее", "Мықтырақ әрі әдемірек болса екен"], ["ok", "💅", "Всё хорошо", "Бәрі жақсы"]] },
  { id: "note", st: 3, multi: 5, none: "0", ic: "🤍", ru: "Последний вопрос: что нам важно учесть?", kk: "Соңғы сұрақ: нені ескеруіміз керек?", o: [["preg", "🤰", "Беременность или кормление", "Жүктілік немесе емізу"], ["allergy", "🌼", "Аллергия на косметику или ароматы", "Косметикаға не иіске аллергия"], ["derm", "🩺", "Кожное заболевание или лечение у дерматолога", "Тері ауруы немесе дерматологта емделу"], ["beef", "🌱", "Не употребляю продукты из говядины", "Сиыр етінен жасалған өнімдерді қолданбаймын"], ["0", "👍", "Ничего из этого", "Бұлардың ешқайсысы"]] },
];

/* ---------- расчёт ---------- */
function calc(a) {
  const is = (k, ...v) => v.includes(a[k]), has = (k, v) => (a[k] || []).includes(v);
  let dry = 0, oil = 0, zone = 0;
  if (is("wash", "tight")) dry += 3; if (is("wash", "zone")) zone += 2; if (is("wash", "shine")) oil += 3;
  if (is("mid", "dry")) dry += 2; if (is("mid", "zone")) zone += 2; if (is("mid", "shine")) oil += 3;
  if (is("pore", "no")) dry += 1; if (is("pore", "zone")) zone += 1; if (is("pore", "all")) oil += 2;
  if (is("flake", "often")) dry += 2; if (is("flake", "cold")) dry += 1;
  if (is("spot", "often")) oil += 1;
  const type = oil >= 5 && dry < 4 ? "oily" : zone + oil >= 3 ? "combi" : dry >= 4 ? "dry" : "normal";
  const sens = is("react", "often") || (is("react", "some") && is("flake", "often"));
  const known = ["wash", "mid", "pore", "flake"].filter(k => a[k]).length;
  const age = +a.age, minor = age < 18;
  const preg = has("note", "preg"), allergy = has("note", "allergy"), derm = has("note", "derm"), beef = has("note", "beef");
  const goal = a.goal || [];
  const p = {}; // id -> причины (ключи R)
  const why = (id, ...k) => { p[id] = (p[id] || []).concat(k.filter(Boolean)); };
  let ownCream = "";
  if (!minor) {
    why("cleansing", "clean_all", is("makeup", "day", "some") && "clean_makeup", type === "dry" && "clean_dry", sens && "clean_sens", (type === "oily" || type === "combi") && "clean_oil");
    why("tonic", "tonic_all", goal.includes("pores") && "tonic_pores");
    if (!sens) why("serum", goal.includes("glow") && "serum_glow", goal.includes("fresh") && "serum_fresh", goal.includes("pores") && "serum_pores", "serum_all");
    if (age < 30) ownCream = "young";
    else if (type === "oily" && age < 50) ownCream = "oily";
    else why("skin4ever", "cream_type", (goal.includes("moist") || type === "dry") && "cream_moist", (goal.includes("lines") || is("line", "smile", "yes")) && "cream_lines", goal.includes("firm") && "cream_firm", is("env", "city") && "cream_city");
    if (is("line", "smile", "yes") && is("event", "yes", "some")) why("ultimate", "ultimate");
    if (!preg && !beef && (is("hair", "weak") || goal.includes("firm") || goal.includes("lines") || goal.includes("glow"))) why("beauty", "beauty_skin", is("hair", "weak") && "beauty_hair");
    if (!preg && !p.beauty && is("hair", "weak")) why("restorate", "restorate");
  }
  // с чего начать
  let first = null;
  if (!minor) first = is("care", "none") || !a.care ? "cleansing" : p.skin4ever ? "skin4ever" : p.serum ? "serum" : "cleansing";
  if (first && is("care", "full") && p.skin4ever) first = "skin4ever";
  const quick = is("time", "2");
  const tips = [
    is("env", "sun") && "t_sun", is("env", "office") && "t_air", is("env", "city") && "t_city",
    is("water", "low") && "t_water", is("sleep", "low") && "t_sleep", is("makeup", "day") && "t_makeup",
    is("spot", "often") && "t_spot", type === "oily" && "t_oily", !minor && "t_patch"
  ].filter(Boolean).slice(0, 5);
  const warn = [minor && "w_minor", preg && "w_preg", derm && "w_derm", allergy && "w_allergy", sens && "w_sens", !minor && known < 2 && "w_few"].filter(Boolean);
  const cap = (v, m) => Math.max(8, Math.min(100, Math.round(v / m * 100)));
  return { type, sens, age, minor, products: p, first, ownCream, quick, tips, warn, goal,
    scale: { dry: cap(dry, 8), oil: cap(oil + zone, 8), sens: cap(is("react", "often") ? 9 : is("react", "some") ? 5 : 1, 10) } };
}

/* ---------- тексты ---------- */
const T = {
ru: {
  stages: ["Ваша кожа", "Ваши пожелания", "Ваш уход", "Образ жизни"],
  tag: "Бесплатно · без фото и регистрации", h: "Какой уход подходит вашей коже?", p: "Ответьте на простые вопросы — в конце увидите свой тип кожи и готовый уход на утро и вечер.",
  chips: ["⏱ 2 минуты", "👆 Ответ одним касанием", "🔒 Ответы видите только вы"], go: "Начать тест", cont: "Продолжить тест", anew: "Начать заново",
  skip: "Пропустить", back: "← Назад", next: "Дальше →", upto: n => `Можно выбрать до ${n}`, many: "Можно выбрать несколько",
  cheer: ["", "Отлично! Тип кожи почти понятен 👏", "Больше половины позади 💪", "Последний шаг — и результат готов ✨"],
  calc: ["Определяем тип кожи…", "Подбираем средства…", "Составляем уход на утро и вечер…"],
  your: "Ваш результат", types: {
    normal: ["Нормальная кожа", "🌼", "Коже комфортно, без заметной сухости и блеска. Главное — сохранить этот баланс: мягко очищать и увлажнять."],
    dry: ["Сухая кожа", "💧", "Коже не хватает влаги, поэтому бывает стянутость. Ей нужны бережное очищение без пересушивания и хорошее увлажнение."],
    combi: ["Комбинированная кожа", "🌗", "Лоб, нос и подбородок блестят больше, чем щёки. Важно очищать, но не пересушивать, и увлажнять всё лицо."],
    oily: ["Жирная кожа", "✨", "Кожа вырабатывает больше себума, поэтому заметны блеск и поры. Ей нужны регулярное мягкое очищение и лёгкое увлажнение."] },
  sensT: "склонна к чувствительности", sc: { dry: "Сухость", oil: "Блеск", sens: "Чувствительность" },
  startH: "Начните с одного средства", startP: "Не нужно покупать всё сразу. Для вас первым шагом будет:",
  am: "☀️ Утром", pm: "🌙 Вечером", extra: "Дополнительно для вас", tipsH: "Советы именно для вас", sum: "Остальные средства из подбора",
  step: { cleansing: "Очистить", tonic: "Протереть тоником", serum: "Нанести сыворотку", skin4ever: "Нанести крем", own: "Нанести свой крем" },
  use: { cleansing: "Помассировать лицо и шею, смыть тёплой водой", tonic: "Ватным диском по лицу, шее и декольте", serum: "2 нажатия, затем подождать 1–2 минуты", skin4ever: "Лицо, шея и декольте" },
  later: "когда есть время", own: { young: "4ever рассчитан на кожу с 30 лет, поэтому пока подойдёт ваш обычный увлажняющий крем.", oily: "Крем 4ever рассчитан на нормальную, сухую и комбинированную кожу. Для жирной подойдёт ваш лёгкий увлажняющий крем." },
  when: { ultimate: "Перед важной встречей: эффект за 3 минуты, до 6 часов", beauty: "1 раз в день: 6,5 г на 150 мл воды", restorate: "Вечером, растворить в воде" },
  R: { clean_all: "Мягко очищает, подходит для всех типов кожи", clean_makeup: "снимает макияж", clean_dry: "без ощущения сухости", clean_sens: "в том числе для чувствительной", clean_oil: "убирает излишки кожного сала",
    tonic_all: "Освежает, увлажняет и готовит кожу к следующему шагу", tonic_pores: "поры выглядят чище",
    serum_glow: "Даёт естественное сияние и более ровный тон", serum_fresh: "Придаёт коже свежесть", serum_pores: "Делает поры менее заметными", serum_all: "усиливает результат ухода",
    cream_type: "Подходит вашему типу кожи и возрасту", cream_moist: "интенсивно увлажняет", cream_lines: "помогает уменьшить видимость мелких морщин", cream_firm: "кожа более гладкая и упругая", cream_city: "фильтр против городских загрязнений",
    ultimate: "Быстро делает морщинки менее заметными, можно наносить поверх макияжа", beauty_skin: "Витамин C способствует образованию коллагена для нормального состояния кожи", beauty_hair: "биотин и цинк — для волос и ногтей", restorate: "Цинк способствует поддержанию нормального состояния волос, ногтей и кожи" },
  tip: { t_sun: "Вы много бываете на солнце. В креме 4ever есть SPF 15, но для активного солнца возьмите отдельный крем SPF 30–50.", t_air: "Кондиционер и отопление сушат воздух. Поможет увлажнитель и крем утром и вечером.", t_city: "После города обязательно умывайтесь вечером, даже если не было макияжа.", t_water: "Держите рядом бутылку воды: пить чаще небольшими порциями проще, чем много сразу.", t_sleep: "Постарайтесь спать 7–8 часов: после отдыха и кожа выглядит свежее.", t_makeup: "Всегда смывайте макияж перед сном.", t_spot: "Если высыпания появляются часто, покажитесь дерматологу: он найдёт причину.", t_oily: "Не пересушивайте кожу мылом и спиртом: увлажнение нужно и жирной коже.", t_patch: "Новое средство сначала попробуйте на сгибе локтя и подождите сутки." },
  warnT: { w_minor: "До 18 лет достаточно мягкого умывания, лёгкого увлажняющего крема и защиты от солнца. Антивозрастной уход пока не нужен. Если беспокоят высыпания, покажитесь дерматологу вместе с родителями.", w_preg: "При беременности и кормлении согласуйте уход с врачом. Напитки и добавки мы в подбор не включили.", w_derm: "Вы отметили кожное заболевание или лечение. Покажите подбор дерматологу до начала ухода.", w_allergy: "У вас бывает аллергия. Проверьте состав на странице средства: в нём есть ароматизаторы.", w_sens: "Кожа чувствительная, поэтому сыворотку мы не включили: в магазине FitLine она указана для других типов кожи. В тонике есть спирт — начните с пробы на локте.", w_few: "Вы пропустили несколько вопросов о коже, поэтому тип определён примерно." },
  more: "Подробнее", wa: "💬 Обсудить результат в WhatsApp", list: "🛍 Добавить в мой список", listOk: "✓ Добавлено — открыть сайт", again: "↺ Пройти заново", noPrice: "цену уточняйте",
  disc: "Это подсказка по уходу, а не диагноз. Она составлена по вашим ответам и по данным официального магазина FitLine. Косметика и питание не заменяют лечение.",
  msg: (t, a, g, l) => `Здравствуйте! Пишу с сайта FitLine-Club, прошла (прошёл) тест для кожи.\nТип кожи: ${t}\nВозраст: ${a}${g ? "\nХочу улучшить: " + g : ""}${l ? "\nПодобрано: " + l : ""}\nПомогите, пожалуйста, с выбором.`
},
kk: {
  stages: ["Сіздің теріңіз", "Сіздің қалауыңыз", "Сіздің күтіміңіз", "Өмір салты"],
  tag: "Тегін · фотосыз және тіркелусіз", h: "Теріңізге қандай күтім қолайлы?", p: "Қарапайым сұрақтарға жауап беріңіз — соңында тері түріңізді және таңғы, кешкі дайын күтімді көресіз.",
  chips: ["⏱ 2 минут", "👆 Бір рет басып жауап беру", "🔒 Жауаптарды тек сіз көресіз"], go: "Тестті бастау", cont: "Тестті жалғастыру", anew: "Қайта бастау",
  skip: "Өткізіп жіберу", back: "← Артқа", next: "Әрі қарай →", upto: n => `${n}-ке дейін таңдауға болады`, many: "Бірнешеуін таңдауға болады",
  cheer: ["", "Тамаша! Тері түрі анықталып қалды 👏", "Жартысынан көбі артта қалды 💪", "Соңғы қадам — нәтиже дайын болады ✨"],
  calc: ["Тері түрін анықтап жатырмыз…", "Құралдарды таңдап жатырмыз…", "Таңғы және кешкі күтімді құрып жатырмыз…"],
  your: "Сіздің нәтижеңіз", types: {
    normal: ["Қалыпты тері", "🌼", "Теріңіз жайлы, айқын құрғақтық та, жылтыр да жоқ. Ең бастысы — осы тепе-теңдікті сақтау: жұмсақ тазарту және ылғалдандыру."],
    dry: ["Құрғақ тері", "💧", "Теріге ылғал жетіспейді, сондықтан тартылу сезіледі. Оған кептірмейтін жұмсақ тазарту және жақсы ылғалдандыру керек."],
    combi: ["Аралас тері", "🌗", "Маңдай, мұрын және иек беттің ұшынан көбірек жылтырайды. Тазартып, бірақ кептіріп жібермей, бүкіл бетті ылғалдандыру маңызды."],
    oily: ["Майлы тері", "✨", "Тері майды көбірек бөледі, сондықтан жылтыр мен тесіктер байқалады. Оған жүйелі жұмсақ тазарту және жеңіл ылғалдандыру керек."] },
  sensT: "сезімталдыққа бейім", sc: { dry: "Құрғақтық", oil: "Жылтыр", sens: "Сезімталдық" },
  startH: "Бір құралдан бастаңыз", startP: "Барлығын бірден сатып алудың қажеті жоқ. Сіз үшін алғашқы қадам:",
  am: "☀️ Таңертең", pm: "🌙 Кешке", extra: "Сізге қосымша", tipsH: "Дәл сізге арналған кеңестер", sum: "Таңдалған басқа құралдар",
  step: { cleansing: "Тазарту", tonic: "Тоникпен сүрту", serum: "Сарысу жағу", skin4ever: "Крем жағу", own: "Өз креміңізді жағу" },
  use: { cleansing: "Бет пен мойынды уқалап, жылы сумен шаю", tonic: "Мақта дискімен бетті, мойынды және декольтені сүрту", serum: "2 рет басып жағып, 1–2 минут күту", skin4ever: "Бет, мойын және декольте" },
  later: "уақыт болғанда", own: { young: "4ever 30 жастан бастап теріге арналған, сондықтан әзірге өзіңіздің ылғалдандыратын креміңіз жарайды.", oily: "4ever кремі қалыпты, құрғақ және аралас теріге арналған. Майлы теріге өзіңіздің жеңіл ылғалдандыратын креміңіз жарайды." },
  when: { ultimate: "Маңызды кездесу алдында: әсері 3 минутта, 6 сағатқа дейін", beauty: "Күніне 1 рет: 150 мл суға 6,5 г", restorate: "Кешке, суға ерітіп ішу" },
  R: { clean_all: "Жұмсақ тазартады, барлық тері түріне қолайлы", clean_makeup: "макияжды кетіреді", clean_dry: "құрғақтық сезімін қалдырмайды", clean_sens: "соның ішінде сезімтал теріге", clean_oil: "артық тері майын кетіреді",
    tonic_all: "Сергітеді, ылғалдандырады және теріні келесі қадамға дайындайды", tonic_pores: "тесіктер тазарақ көрінеді",
    serum_glow: "Табиғи жарқырау мен біркелкі рең береді", serum_fresh: "Теріге сергектік береді", serum_pores: "Тесіктерді аз байқалатын етеді", serum_all: "күтім нәтижесін күшейтеді",
    cream_type: "Тері түріңізге және жасыңызға қолайлы", cream_moist: "қарқынды ылғалдандырады", cream_lines: "ұсақ әжімдердің көрінуін азайтуға көмектеседі", cream_firm: "тері тегісірек әрі серпімдірек", cream_city: "қала ластануына қарсы сүзгі",
    ultimate: "Әжімдерді тез арада аз байқалатын етеді, макияж үстіне жағуға болады", beauty_skin: "С дәрумені терінің қалыпты күйі үшін коллаген түзілуіне ықпал етеді", beauty_hair: "биотин мен мырыш — шаш пен тырнаққа", restorate: "Мырыш шаштың, тырнақтың және терінің қалыпты күйін сақтауға ықпал етеді" },
  tip: { t_sun: "Сіз күн астында көп боласыз. 4ever кремінде SPF 15 бар, бірақ күн қатты болса, бөлек SPF 30–50 кремін алыңыз.", t_air: "Кондиционер мен жылыту ауаны құрғатады. Ылғалдандырғыш және таңертең, кешке жағылатын крем көмектеседі.", t_city: "Қаладан келген соң макияж болмаса да, кешке міндетті түрде бетіңізді жуыңыз.", t_water: "Қасыңызда су құйылған бөтелке ұстаңыз: аз-аздан жиі ішу бірден көп ішкеннен оңай.", t_sleep: "7–8 сағат ұйықтауға тырысыңыз: демалғаннан кейін тері де сергек көрінеді.", t_makeup: "Ұйықтар алдында макияжды міндетті түрде кетіріңіз.", t_spot: "Бөртпелер жиі шықса, дерматологқа көрініңіз: ол себебін анықтайды.", t_oily: "Теріні сабынмен және спиртпен кептірмеңіз: майлы теріге де ылғал керек.", t_patch: "Жаңа құралды алдымен шынтақтың ішкі жағына жағып, бір тәулік күтіңіз." },
  warnT: { w_minor: "18 жасқа дейін жұмсақ жуу, жеңіл ылғалдандыратын крем және күннен қорғану жеткілікті. Қартаюға қарсы күтім әзірге қажет емес. Бөртпелер мазаласа, ата-анаңызбен бірге дерматологқа көрініңіз.", w_preg: "Жүктілік және емізу кезінде күтімді дәрігермен келісіңіз. Сусындар мен қоспаларды таңдауға қоспадық.", w_derm: "Сіз тері ауруын немесе емді белгіледіңіз. Күтімді бастамас бұрын таңдауды дерматологқа көрсетіңіз.", w_allergy: "Сізде аллергия болады. Құрал бетінен құрамын тексеріңіз: онда хош иістендіргіштер бар.", w_sens: "Теріңіз сезімтал, сондықтан сарысуды қоспадық: FitLine дүкенінде ол басқа тері түрлеріне көрсетілген. Тоникте спирт бар — алдымен шынтақта сынап көріңіз.", w_few: "Тері туралы бірнеше сұрақты өткізіп жібердіңіз, сондықтан тері түрі шамамен анықталды." },
  more: "Толығырақ", wa: "💬 Нәтижені WhatsApp-та талқылау", list: "🛍 Тізіміме қосу", listOk: "✓ Қосылды — сайтты ашу", again: "↺ Қайта өту", noPrice: "бағасын нақтылаңыз",
  disc: "Бұл — күтім бойынша кеңес, диагноз емес. Ол сіздің жауаптарыңыз бен FitLine ресми дүкенінің деректері негізінде құрылған. Косметика мен тамақтану емді алмастырмайды.",
  msg: (t, a, g, l) => `Сәлеметсіз бе! FitLine-Club сайтынан жазып отырмын, тері тестінен өттім.\nТері түрі: ${t}\nЖасым: ${a}${g ? "\nЖақсартқым келеді: " + g : ""}${l ? "\nТаңдалды: " + l : ""}\nТаңдауға көмектесіңізші.`
} };

if (typeof module !== "undefined" && module.exports) { module.exports = { Q, calc, T }; return; }

/* ---------- интерфейс ---------- */
const box = document.getElementById("skt"); if (!box) return;
const L = document.documentElement.lang === "kk" ? "kk" : "ru", t = T[L], li = L === "kk" ? 3 : 2;
const D = JSON.parse(document.getElementById("skt-data").textContent); // {products:{id:{name,price}}, wa, cat, home}
const KEY = "fl-skin", store = { get() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (_) {} } };
let S = Object.assign({ i: 0, a: {}, done: false }, store.get()), lock = false;
const goal = n => { if (window.ym) ym(115043559, "reachGoal", n); };
const save = () => store.set(S);
const top = () => { const hd = document.querySelector(".ph"), h = (hd ? hd.offsetHeight : 0) + 12, y = box.getBoundingClientRect().top; if (y < h - 4 || y > h + 40) scrollTo({ top: scrollY + y - h, behavior: "smooth" }); };
const focusH = () => { const h = box.querySelector("[data-h]"); if (h) h.focus({ preventScroll: true }); };

function intro() {
  const mid = S.i > 0 && !S.done;
  box.innerHTML = `<div class="sk-in sk-c"><span class="sk-tag">${t.tag}</span><div class="sk-big">🌸</div><h2 data-h tabindex="-1">${t.h}</h2>
  <div class="sk-chips">${t.chips.map(c => `<span>${c}</span>`).join("")}</div>
  <button class="sk-go" data-a="${mid ? "cont" : "start"}">${mid ? t.cont : t.go}</button>${mid ? `<button class="sk-link" data-a="start">${t.anew}</button>` : ""}</div>`;
}
function render(back) {
  const q = Q[S.i], cur = S.a[q.id], sel = v => q.multi ? (cur || []).includes(v) : cur === v;
  const first = S.i > 0 && Q[S.i - 1].st !== q.st, seg = t.stages.map((n, k) => { const qs = Q.filter(x => x.st === k), d = qs.filter(x => Q.indexOf(x) < S.i).length; return `<i class="${k === q.st ? "on" : ""}"><b style="width:${d / qs.length * 100}%"></b></i>`; }).join("");
  box.innerHTML = `<div class="sk-top"><b>${t.stages[q.st]}</b><span>${q.st + 1}/4</span></div><div class="sk-seg">${seg}</div>
  <div class="sk-in sk-c ${back ? "bk" : ""}">${first && !back && t.cheer[q.st] ? `<div class="sk-cheer">${t.cheer[q.st]}</div>` : ""}<div class="sk-ic">${q.ic}</div><h2 data-h tabindex="-1">${q[L]}</h2>${q.multi ? `<p class="sk-hint">${q.none ? t.many : t.upto(q.multi)}</p>` : ""}
  <div class="sk-ans ${q.o.length > 4 && !q.none ? "two" : ""}">${q.o.map(o => `<button data-v="${o[0]}" aria-pressed="${sel(o[0])}"><i>${o[1]}</i><span>${o[li]}</span></button>`).join("")}</div>
  ${q.multi ? `<button class="sk-go sm" data-a="next" ${cur && cur.length ? "" : "disabled"}>${t.next}</button>` : ""}</div>
  <div class="sk-bot"><button class="sk-link" data-a="back">${t.back}</button>${q.req ? "" : `<button class="sk-link" data-a="skip">${t.skip}</button>`}</div>`;
}
function next() { if (S.i < Q.length - 1) { S.i++; save(); render(); top(); focusH(); } else finish(); }
function finish() {
  S.done = true; save(); goal("skin_test_done");
  const quiet = matchMedia("(prefers-reduced-motion:reduce)").matches;
  box.innerHTML = `<div class="sk-in sk-c sk-calc"><div class="sk-spin">🌸</div><h2 id="skCalc" aria-live="polite">${t.calc[0]}</h2></div>`; top();
  let k = 0; const iv = setInterval(() => { k++; if (k < 3 && !quiet) document.getElementById("skCalc").textContent = t.calc[k]; else { clearInterval(iv); result(); top(); focusH(); } }, quiet ? 100 : 650);
}
function result() {
  const r = calc(S.a), [name, ic, txt] = t.types[r.type], P = r.products, pr = id => D.products[id];
  const url = id => D.cat + id + "/", price = id => pr(id).price ? pr(id).price + " ₸" : t.noPrice, reason = id => { const s = P[id].map(k => t.R[k]).slice(0, 3).join(", "); return s[0] + s.slice(1).replace(/, ([А-ЯӘҒҚҢӨҰҮҺІЁ])(?=[а-яәғқңөұүһіё])/g, (m, c) => ", " + c.toLowerCase()); };
  const row = (id, n) => `<li><em>${n}</em><img src="/img/${id}.jpg" alt="" loading="lazy" width="56" height="56"><div><b>${t.step[id]}${r.quick && (id === "tonic" || id === "serum") ? ` <small>${t.later}</small>` : ""}</b><a href="${url(id)}">${pr(id).name}</a><span>${t.use[id]}</span></div></li>`;
  const own = n => `<li><em>${n}</em><span class="sk-own">🧴</span><div><b>${t.step.own}</b><span>${t.own[r.ownCream]}</span></div></li>`;
  const steps = () => { let n = 0; return ["cleansing", "tonic", "serum", "skin4ever"].filter(id => P[id]).map(id => row(id, ++n)).join("") + (r.ownCream ? own(++n) : ""); };
  const card = id => `<div class="sk-card"><img src="/img/${id}.jpg" alt="FitLine ${pr(id).name}" loading="lazy" width="88" height="88"><div><b>FitLine ${pr(id).name}</b><span>${reason(id)}</span>${t.when[id] ? `<span class="sk-when">${t.when[id]}</span>` : ""}<p><strong>${price(id)}</strong><a href="${url(id)}">${t.more} →</a></p></div></div>`;
  const ids = ["cleansing", "tonic", "serum", "skin4ever", "ultimate", "beauty", "restorate"].filter(id => P[id] && pr(id)), ex = ids.filter(id => t.when[id]), rest = ids.filter(id => !t.when[id] && id !== r.first);
  const ageT = Q[0].o.find(o => o[0] === S.a.age)[li], goalT = r.goal.map(g => Q.find(q => q.id === "goal").o.find(o => o[0] === g)[li].toLowerCase()).join(", ");
  const full = name + (r.sens ? ", " + t.sensT : "");
  const msg = t.msg(full, ageT, goalT, ids.map(id => pr(id).name).join(", "));
  box.innerHTML = `<div class="sk-res"><div class="sk-head"><span class="sk-tag">${t.your}</span><div class="sk-big">${r.minor ? "🌱" : ic}</div><h2 data-h tabindex="-1">${name}</h2>${r.sens ? `<span class="sk-sens">${t.sensT}</span>` : ""}<p>${txt}</p>
   <div class="sk-sc">${Object.keys(t.sc).map(k => `<div><span>${t.sc[k]}</span><i><b style="width:${r.scale[k]}%"></b></i></div>`).join("")}</div></div>
  ${r.warn.map(w => `<p class="sk-warn">${t.warnT[w]}</p>`).join("")}
  ${r.first ? `<h3>${t.startH}</h3><p class="sk-sub">${t.startP}</p><div class="sk-first">${card(r.first)}</div>
  <div class="sk-day"><div><h3>${t.am}</h3><ol>${steps()}</ol></div><div class="pm"><h3>${t.pm}</h3><ol>${steps()}</ol></div></div>` : ""}
  ${ex.length ? `<h3>${t.extra}</h3><div class="sk-cards">${ex.map(card).join("")}</div>` : ""}
  ${rest.length ? `<h3>${t.sum}</h3><div class="sk-cards">${rest.map(card).join("")}</div>` : ""}
  ${r.tips.length ? `<h3>${t.tipsH}</h3><ul class="sk-tips">${r.tips.map(k => `<li>${t.tip[k]}</li>`).join("")}</ul>` : ""}
  <div class="sk-act"><a class="sk-go" href="${D.wa}${encodeURIComponent(msg)}" target="_blank" rel="noopener" data-a="wa">${t.wa}</a>${ids.length ? `<button class="sk-btn" data-a="list" data-ids="${ids.join()}">${t.list}</button>` : ""}<button class="sk-link" data-a="start">${t.again}</button></div>
  <p class="sk-disc">${t.disc}</p></div>`;
}
box.addEventListener("click", e => {
  const b = e.target.closest("button,a[data-a]"); if (!b || lock) return;
  const q = Q[S.i], act = b.dataset.a;
  if (act === "start") { S = { i: 0, a: {}, done: false }; save(); goal("skin_test_start"); render(); top(); focusH(); }
  else if (act === "cont") { render(); top(); focusH(); }
  else if (act === "back") { if (S.i > 0) { S.i--; save(); render(true); focusH(); } else intro(); }
  else if (act === "skip") { delete S.a[q.id]; next(); }
  else if (act === "next") next();
  else if (act === "wa") goal("skin_test_wa");
  else if (act === "list") {
    let l = []; try { l = JSON.parse(localStorage.getItem("fl-list") || "[]"); } catch (_) {}
    b.dataset.ids.split(",").forEach(id => { if (!l.includes(id)) l.push(id); });
    localStorage.setItem("fl-list", JSON.stringify(l)); goal("skin_test_list");
    b.outerHTML = `<a class="sk-btn ok" href="${D.home}">${t.listOk}</a>`;
  }
  else if (b.dataset.v) {
    const v = b.dataset.v;
    if (q.multi) {
      let c = S.a[q.id] || [];
      if (c.includes(v)) c = c.filter(x => x !== v);
      else if (q.none && v === q.none) c = [v];
      else { c = c.filter(x => x !== q.none); if (c.length >= q.multi) return; c = [...c, v]; }
      S.a[q.id] = c; save();
      box.querySelectorAll("[data-v]").forEach(x => x.setAttribute("aria-pressed", c.includes(x.dataset.v)));
      box.querySelector('[data-a="next"]').disabled = !c.length;
    } else {
      S.a[q.id] = v; save(); lock = true;
      box.querySelectorAll("[data-v]").forEach(x => x.setAttribute("aria-pressed", x === b));
      setTimeout(() => { lock = false; next(); }, 260);
    }
  }
});
if (S.done && S.a.age) result(); else { if (S.i >= Q.length) S.i = 0; intro(); }
})(this);
