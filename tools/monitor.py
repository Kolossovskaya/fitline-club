"""Фоновая проверка сайта fitline-club.asia (запускается GitHub Actions каждый час).

    python tools/monitor.py prev.json out/

prev.json — прошлая история (может отсутствовать). В out/ пишет:
  latest.json  — подробный результат этой проверки;
  history.json — короткие записи за последние 30 дней (для графиков на /admin).
Секретов не использует: проверяет только то, что видно любому посетителю.
"""
import datetime, json, os, re, socket, ssl, subprocess, sys, time, urllib.error, urllib.request

HOST = 'fitline-club.asia'
BASE = f'https://{HOST}'
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
UA = {'User-Agent': 'fitline-club-monitor (+https://fitline-club.asia/admin/)'}


def fetch(url, method='GET'):
    t = time.time()
    try:
        req = urllib.request.Request(url, method=method, headers=UA)
        with urllib.request.urlopen(req, timeout=25) as r:
            body = r.read() if method == 'GET' else b''
            return {'code': r.status, 'ms': round((time.time() - t) * 1000), 'bytes': len(body)}
    except urllib.error.HTTPError as e:
        return {'code': e.code, 'ms': round((time.time() - t) * 1000), 'bytes': 0}
    except Exception as e:  # сеть, таймаут, DNS
        return {'code': 0, 'ms': round((time.time() - t) * 1000), 'bytes': 0, 'error': type(e).__name__}


def cert_info():
    try:
        ctx = ssl.create_default_context()
        with socket.create_connection((HOST, 443), timeout=15) as s:
            with ctx.wrap_socket(s, server_hostname=HOST) as ss:
                c = ss.getpeercert()
        end = ssl.cert_time_to_seconds(c['notAfter'])
        issuer = dict(x[0] for x in c['issuer'])
        return {'ok': True, 'days_left': int((end - time.time()) // 86400),
                'until': datetime.datetime.fromtimestamp(end, datetime.timezone.utc).strftime('%Y-%m-%d'),
                'issuer': issuer.get('organizationName', issuer.get('commonName', '?'))}
    except Exception as e:
        return {'ok': False, 'error': type(e).__name__}


def read(p):
    return open(os.path.join(ROOT, p), encoding='utf-8').read()


def disk():
    cats = {'Фото товаров и сайта': 0, 'Страницы (HTML)': 0, 'Скрипты и данные (JS)': 0, 'Стили (CSS)': 0, 'Прочее': 0}
    files = 0
    # только файлы, которые лежат в репозитории (то, что реально опубликовано)
    names = subprocess.run(['git', 'ls-files', '-z'], cwd=ROOT, capture_output=True).stdout.decode('utf-8').split(chr(0))
    for f in names:
        if not f or f.split('/')[0] in ('.github', 'tools', 'test') or f.startswith('.'):
            continue
        path = os.path.join(ROOT, f)
        if not os.path.exists(path):
            continue
        n = os.path.getsize(path); files += 1
        ext = f.rsplit('.', 1)[-1].lower()
        k = ('Фото товаров и сайта' if ext in ('jpg', 'jpeg', 'png', 'webp', 'svg', 'gif') else
             'Страницы (HTML)' if ext == 'html' else 'Скрипты и данные (JS)' if ext == 'js' else
             'Стили (CSS)' if ext == 'css' else 'Прочее')
        cats[k] += n
    return {'total': sum(cats.values()), 'files': files, 'cats': cats}


def content():
    data = read('data.js')
    prods = re.findall(r'\{id:"([a-z0-9]+)",name:"([^"]+)"', data)
    prices = re.search(r'const PRICES=\{(.*?)\};', data, re.S)
    priced = set(re.findall(r'([a-z0-9]+):\[', prices.group(1))) if prices else set()
    photos = [p for p, _ in prods if os.path.exists(os.path.join(ROOT, 'img', p + '.jpg'))]
    return {'products': len(prods), 'with_price': len([p for p, _ in prods if p in priced]),
            'with_photo': len(photos), 'no_price': [n for p, n in prods if p not in priced]}


def translation():
    """Пересобирает казахскую версию и смотрит, совпадает ли она с опубликованной."""
    try:
        out = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'i18n_build.py')],
                             capture_output=True, text=True, encoding='utf-8', cwd=ROOT, timeout=120,
                             env={**os.environ, 'PYTHONIOENCODING': 'utf-8'}).stdout
        m = re.search(r'Без перевода: (\d+)', out)
        missing = int(m.group(1)) if m else -1
        diff = subprocess.run(['git', 'diff', '--quiet', '--', 'kk.html', 'data.kk.js', 'app.kk.js'], cwd=ROOT)
        fresh = diff.returncode == 0
        subprocess.run(['git', 'checkout', '--', 'kk.html', 'data.kk.js', 'app.kk.js'], cwd=ROOT)
        return {'missing': missing, 'fresh': fresh}
    except Exception as e:
        return {'missing': -1, 'fresh': None, 'error': type(e).__name__}


def main(prev_path, out_dir):
    data = read('data.js')
    reg = re.search(r'const REG_URL\s*=\s*"([^"]+)"', data).group(1)
    wa = re.search(r'const WHATSAPP\s*=\s*"(\d+)"', data).group(1)
    now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    pages = {p: fetch(BASE + p) for p in ('/', '/kk.html', '/admin/', '/data.js', '/img/activize.jpg')}
    links = {
        'Регистрация PM-International': {'url': reg, **fetch(reg)},
        'WhatsApp': {'url': f'https://wa.me/{wa}', **fetch(f'https://wa.me/{wa}')},
        'Магазин FitLine KZ': {'url': 'https://www.fitline.com/kz/ru-ru', **fetch('https://www.fitline.com/kz/ru-ru')},
    }
    ok = all(v['code'] == 200 for v in pages.values())
    latest = {'time': now, 'ok': ok, 'pages': pages, 'cert': cert_info(), 'links': links,
              'disk': disk(), 'content': content(), 'kk': translation(),
              'run': {'id': os.environ.get('GITHUB_RUN_ID'), 'sha': os.environ.get('GITHUB_SHA', '')[:7]}}
    try:
        hist = json.load(open(prev_path, encoding='utf-8'))
    except Exception:
        hist = []
    hist.append({'t': now, 'ok': ok, 'ru': pages['/']['ms'], 'kk': pages['/kk.html']['ms'],
                 'size': latest['disk']['total'], 'cert': latest['cert'].get('days_left')})
    hist = hist[-720:]  # 30 дней по часу
    os.makedirs(out_dir, exist_ok=True)
    json.dump(latest, open(os.path.join(out_dir, 'latest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    json.dump(hist, open(os.path.join(out_dir, 'history.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print(json.dumps({'ok': ok, 'ru_ms': pages['/']['ms'], 'cert': latest['cert'], 'kk': latest['kk']}, ensure_ascii=False))


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
