"""Собирает казахскую версию сайта из русской.

    python tools/i18n_build.py

Берёт index.html, data.js, app.js и словарь tools/kk.json ({"русская строка": "қазақша"}),
пишет kk.html, data.kk.js, app.kk.js. Русские файлы не меняются.
Если в русской версии появился текст, которого нет в словаре, скрипт выводит его
и записывает в tools/kk-missing.json — его нужно перевести и добавить в kk.json.
"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from i18n_extract import CYR, ATTR, TAG_SPLIT, js_literals, pieces, strip_code

os.chdir(os.path.join(os.path.dirname(__file__), '..'))
KK = json.load(open('tools/kk.json', encoding='utf-8'))
missing = []


def tr(text):
    """Переводит кусок, сохраняя пробелы по краям."""
    core = text.strip()
    if not CYR.search(core):
        return text
    if core not in KK:
        if core not in missing:
            missing.append(core)
        return text
    lead = text[:len(text) - len(text.lstrip())]
    trail = text[len(text.rstrip()):]
    return lead + KK[core] + trail


TPL_EXPR = re.compile(r'\$\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}')
ATTR_VAL = re.compile(r'(=")([^"$]*)(")')


def build_skipped(seg):
    """Пропущенный кусок шаблона: ${...} или html-тег. Переводит строки внутри ${...}
    (рекурсивно) и значения атрибутов вида aria-label="..." в тегах."""
    if seg.startswith('${'):
        return '${' + build_js(seg[2:-1]) + '}'
    out, p = [], 0
    for m in TPL_EXPR.finditer(seg):
        out.append(ATTR_VAL.sub(lambda a: a.group(1) + tr(a.group(2)) + a.group(3), seg[p:m.start()]))
        out.append('${' + build_js(m.group(0)[2:-1]) + '}')
        p = m.end()
    out.append(ATTR_VAL.sub(lambda a: a.group(1) + tr(a.group(2)) + a.group(3), seg[p:]))
    return ''.join(out)


def build_js(src):
    out, pos = [], 0
    for a, b, text, kind in js_literals(src):
        new, p = [], 0
        for x, y in pieces(text, kind):
            gap = text[p:x]
            new.append(build_skipped(gap) if kind == '`' and gap else gap)
            piece = tr(text[x:y])
            if kind in '"\'' and kind in piece and kind not in text[x:y]:
                raise SystemExit(f'Кавычка {kind} в переводе: {piece!r}')
            new.append(piece)
            p = y
        new.append(text[p:])
        out.append(src[pos:a])
        out.append(''.join(new))
        pos = b
    out.append(src[pos:])
    return ''.join(out)


def build_html(src):
    mask = strip_code(src)          # те же позиции, но без script/style/комментариев
    edits = []
    for m in ATTR.finditer(mask):
        if CYR.search(m.group(1)):
            edits.append((m.start(1), m.end(1), tr(m.group(1))))
    pos = 0
    for m in TAG_SPLIT.finditer(mask + '<x>'):
        seg = mask[pos:m.start()]
        if CYR.search(seg):
            edits.append((pos, m.start(), tr(src[pos:m.start()])))
        pos = m.end()
    edits.sort()
    out, p = [], 0
    for a, b, t in edits:
        out.append(src[p:a]); out.append(t); p = b
    out.append(src[p:])
    return ''.join(out)


html = open('index.html', encoding='utf-8').read()
kk = build_html(html)
kk = kk.replace('<html lang="ru">', '<html lang="kk">', 1)
kk = kk.replace('content="https://fitline-club.asia/"', 'content="https://fitline-club.asia/kk.html"', 1)
kk = re.sub(r'src="data\.js\?', 'src="data.kk.js?', kk)
kk = re.sub(r'src="app\.js\?', 'src="app.kk.js?', kk)
# переключатель языка: на казахской странице ведёт на русскую
kk = kk.replace('<a class="lang-btn" data-lang href="kk.html" hreflang="kk" lang="kk" title="Қазақ тілі">ҚАЗ</a>',
                '<a class="lang-btn" data-lang href="./" hreflang="ru" lang="ru" title="Русский язык">РУС</a>', 1)
kk = re.sub(r'href="((?:products|partner|blog|optimal-set|workouts|sport|skin-test|ethics|prices|official-site|fitline-pravda)/[^"]*)"', r'href="kk/\1"', kk)
open('kk.html', 'w', encoding='utf-8', newline='').write(kk)
open('data.kk.js', 'w', encoding='utf-8', newline='').write(build_js(open('data.js', encoding='utf-8').read()))
app = build_js(open('app.js', encoding='utf-8').read())
# Вложенные шаблоны `...${`...`}...`, которые разбор выше не видит: точные замены.
# Если такой фрагмент в app.js изменится, скрипт сообщит об этом.
POST = {
    'p.badge==="Лимитировано"': 'p.badge==="Шектеулі"',
    '<small>показать продукты</small>': '<small>өнімдерді көрсету</small>',
    '<small>подробнее</small>': '<small>толығырақ</small>',
    '<i class="veg">Вегетарианское</i>': '<i class="veg">Вегетариандық</i>',
    '<i>Подробнее →</i>': '<i>Толығырақ →</i>',
    '<h5>Дополнительно</h5>': '<h5>Қосымша</h5>',
    'Вашему организму стоит уделить внимание в ${need} ${need===1?"саласына":need<5?"саласына":"саласына"} из ${r.areas.length}. Ниже — что поможет.':
        'Ағзаңыздың ${need} саласына назар аударған жөн (барлығы ${r.areas.length}). Төменде — не көмектеседі.',
    '<h4>➕ Дополнительно для вас</h4>': '<h4>➕ Сізге қосымша</h4>',
    '<h4>🩺 Подробные схемы для вас</h4>': '<h4>🩺 Сізге арналған толық сызбалар</h4>',
    '<h4>💚 Советы лично для вас</h4>': '<h4>💚 Сізге арналған жеке кеңестер</h4>',
    '⚠️ Вы принимаете лекарства — обсудите приём продуктов с вашим врачом и принимайте их отдельно от лекарств.':
        '⚠️ Сіз дәрі қабылдайсыз — өнімдерді қабылдауды дәрігеріңізбен талқылаңыз және оларды дәрілерден бөлек қабылдаңыз.',
    '>О продукте ${byId[r.product].name}<': '>${byId[r.product].name} өнімі туралы<',
}
for k, v in POST.items():
    if k not in app:
        print('ВНИМАНИЕ: в app.js не найден фрагмент для перевода:', k[:70])
    app = app.replace(k, v)
open('app.kk.js', 'w', encoding='utf-8', newline='').write(app)

json.dump(missing, open('tools/kk-missing.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(f'Готово. Без перевода: {len(missing)} строк' + (' (см. tools/kk-missing.json)' if missing else ''))


# SEO: страницы товаров, sitemap, разметка (нужен Node.js)
import shutil, subprocess
if shutil.which('node'):
    subprocess.run(['node', 'tools/seo_build.js'], check=True)
else:
    print('Node.js не найден — SEO-сборка пропущена')
