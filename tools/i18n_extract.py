"""Собирает все русские строки сайта (index.html, data.js, app.js).

Используется скриптом i18n_build.py: каждая строка ищется в словаре tools/kk.json.
Запуск отдельно: python tools/i18n_extract.py out.json  — выведет все строки для перевода.
"""
import re, json, sys

CYR = re.compile('[А-Яа-яЁё]')
JS_STR = re.compile(r'"((?:[^"\\\n]|\\.)*)"|\'((?:[^\'\\\n]|\\.)*)\'|`((?:[^`\\]|\\.)*)`', re.S)
TPL_SPLIT = re.compile(r'\$\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}|<[^>]+>')
TAG_SPLIT = re.compile(r'<[^>]+>')
ATTR = re.compile(r'\s(?:alt|title|aria-label|placeholder|content|data-[a-z-]+)="([^"]*)"')


def js_literals(src):
    """(start, end, text, kind) для каждого строкового литерала."""
    for m in JS_STR.finditer(src):
        if m.group(1) is not None:
            yield m.start(1), m.end(1), m.group(1), '"'
        elif m.group(2) is not None:
            yield m.start(2), m.end(2), m.group(2), "'"
        else:
            yield m.start(3), m.end(3), m.group(3), '`'


def pieces(text, kind):
    """Куски текста внутри литерала (без ${...} и html-тегов)."""
    rx = TPL_SPLIT if kind == '`' else TAG_SPLIT
    pos = 0
    for m in rx.finditer(text):
        yield pos, m.start()
        pos = m.end()
    yield pos, len(text)


def js_strings(src):
    out = []
    for _, _, text, kind in js_literals(src):
        for a, b in pieces(text, kind):
            p = text[a:b].strip()
            if CYR.search(p):
                out.append(p)
    return out


def strip_code(src):
    src = re.sub(r'<script\b[^>]*>.*?</script>', lambda m: ' ' * len(m.group(0)), src, flags=re.S)
    src = re.sub(r'<style\b[^>]*>.*?</style>', lambda m: ' ' * len(m.group(0)), src, flags=re.S)
    src = re.sub(r'<!--.*?-->', lambda m: ' ' * len(m.group(0)), src, flags=re.S)
    return src


def html_strings(src):
    src = strip_code(src)
    out = []
    for m in ATTR.finditer(src):
        if CYR.search(m.group(1)):
            out.append(m.group(1).strip())
    for t in TAG_SPLIT.split(src):
        t = t.strip()
        if CYR.search(t):
            out.append(t)
    return out


def all_strings():
    seen, s = [], set()
    for f, fn in (('index.html', html_strings), ('data.js', js_strings), ('app.js', js_strings)):
        for x in fn(open(f, encoding='utf-8').read()):
            if x not in s:
                s.add(x)
                seen.append(x)
    return seen


if __name__ == '__main__':
    seen = all_strings()
    json.dump(seen, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(len(seen), sum(len(x) for x in seen))
