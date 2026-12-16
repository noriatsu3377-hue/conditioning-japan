#!/usr/bin/env python3
"""公式サイトのURLを、配信場所に依存しない形にそろえる。

  python3 tools/site_urls.py apply            内部リンク・素材を相対パスに、正規URL（canonical・OGP・サイトマップ）を tools/site_origin.txt の値に
  python3 tools/site_urls.py check            古いURL・絶対パスの内部リンクが残っていないかを点検（残っていれば終了コード1）
  python3 tools/site_urls.py origin <URL>     正規URLを切り替えて apply（例：https://c-japan.jp/）

内部リンクと素材は相対パスなので、同じファイルが
  https://noriatsu3377-hue.github.io/conditioning-japan/ 配下でも
  https://c-japan.jp/ 直下でも動く。
正規URL（canonical・og:url・og:image・twitter:image・sitemap.xml・robots.txt）だけは絶対URLで、
独自ドメインへの切り替え時に origin で一度に書き換える。
404.html は、どの深さのURLから表示されても動くよう、表示位置から <base> を決める。
"""
import glob, os, re, sys

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIGIN_FILE = os.path.join(SITE, 'tools', 'site_origin.txt')
GH = 'https://noriatsu3377-hue.github.io/'
KNOWN_BASES = [GH + 'conditioning-japan/', 'https://c-japan.jp/', 'https://www.c-japan.jp/', 'http://c-japan.jp/']
OLD_LP = ['conditioning-japan-free/', 'okinawa-retreat/', 'conditioning-japan-instructor/', 'zero-seminar-2027/']
META = re.compile(r'<link rel="canonical"[^>]*>|<meta (?:property|name)="(?:og:[a-z:]+|twitter:[a-z]+)"[^>]*>')
BASE404 = ('<script>document.write(\'<base href="\'+(/^\\/conditioning-japan\\//.test(location.pathname)'
           '?"/conditioning-japan/":"/")+\'">\')</script>')


def origin():
    o = open(ORIGIN_FILE).read().strip() if os.path.exists(ORIGIN_FILE) else GH + 'conditioning-japan/'
    return o if o.endswith('/') else o + '/'


def pages():
    return sorted(p for p in glob.glob(os.path.join(SITE, '**', '*.html'), recursive=True)
                  if '/tools/' not in p and '/.git/' not in p)


def rel_prefix(path):
    depth = os.path.relpath(path, SITE).count(os.sep)
    return '../' * depth if depth else './'


def fix_html(path, o):
    h = open(path, encoding='utf-8').read()
    is404 = os.path.relpath(path, SITE) == '404.html'
    prefix = '' if is404 else rel_prefix(path)
    keep = []

    def stash(m):
        t = m.group(0)
        for b in KNOWN_BASES:
            t = t.replace(b, o)
        keep.append(t)
        return f'\x00{len(keep) - 1}\x00'

    h = META.sub(stash, h)
    for b in KNOWN_BASES:
        h = h.replace(b, prefix)
    h = h.replace('href="./"', 'href="./"')
    h = re.sub(r'\x00(\d+)\x00', lambda m: keep[int(m.group(1))], h)
    if is404:
        h = re.sub(r'<script>document\.write\(\'<base href=.*?</script>\n?', '', h)
        h = h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + BASE404, 1)
        h = re.sub(r'(href|src)="(?:\./|\.\./)+', r'\1="', h)
    return h


def apply():
    o = origin()
    n = 0
    for p in pages():
        old = open(p, encoding='utf-8').read()
        new = fix_html(p, o)
        if new != old:
            open(p, 'w', encoding='utf-8').write(new); n += 1
    for f in ('sitemap.xml', 'robots.txt'):
        fp = os.path.join(SITE, f)
        if os.path.exists(fp):
            t = open(fp, encoding='utf-8').read(); t2 = t
            for b in KNOWN_BASES:
                t2 = t2.replace(b, o)
            if t2 != t:
                open(fp, 'w', encoding='utf-8').write(t2); n += 1
    print(f'正規URL：{o}　更新したファイル：{n}')


def check():
    o = origin()
    problems = []
    for p in pages():
        rel = os.path.relpath(p, SITE)
        h = open(p, encoding='utf-8').read()
        body = META.sub('', h)
        for lp in OLD_LP:
            if (GH + lp) in h:
                problems.append(f'{rel}：旧LPのURL {GH + lp}')
        for b in KNOWN_BASES:
            if b in body:
                problems.append(f'{rel}：内部リンク・素材が絶対URL（{b}）')
        for m in META.finditer(h):
            if any(b in m.group(0) for b in KNOWN_BASES if b != o):
                problems.append(f'{rel}：正規URLが {o} 以外 → {m.group(0)[:90]}')
        if re.search(r'(?:href|src|action)="/(?!/)', body) and rel != '404.html':
            problems.append(f'{rel}：ルートからの絶対パス（/〜）は配信場所によって壊れる')
    for f in ('sitemap.xml', 'robots.txt'):
        fp = os.path.join(SITE, f)
        if os.path.exists(fp):
            t = open(fp, encoding='utf-8').read()
            if any(b in t for b in KNOWN_BASES if b != o):
                problems.append(f'{f}：正規URLが {o} 以外')
    # LPを取り込み直しても戻ってはいけない、12/16に直した内容
    for pg in pages():
        rel = os.path.relpath(pg, SITE)
        h = open(pg, encoding='utf-8').read()
        if 'G-KQJGGSBCJQ' not in h:
            problems.append(f'{rel}：GA4タグ（G-KQJGGSBCJQ）がない')
        if 'rel="icon"' not in h:
            problems.append(f'{rel}：ファビコンの設定がない')
    def has(rel, text, why):
        fp = os.path.join(SITE, rel)
        if os.path.exists(fp) and text not in open(fp, encoding='utf-8').read():
            problems.append(f'{rel}：{why}（取り込み直しで戻った可能性）')
    has('retreat/okinawa/index.html', '初日13:00現地集合', '初日13:00現地集合の表記がない')
    has('education/index.html', '事前の受講条件なし（2日間とも参加できる方）', '極・美姿勢・内臓調整の受講条件の表記がない')
    has('education/index.html', 'BASIC修了者（2日間とも参加できる方）', 'ADVANCEの受講条件の表記がない')
    has('privacy/index.html', 'サイト内のページでは', 'プライバシーポリシーのGoogleアナリティクス記載が古い')
    if problems:
        print('点検で問題が見つかりました：\n  - ' + '\n  - '.join(problems), file=sys.stderr)
        sys.exit(1)
    print(f'点検OK（{len(pages())}ページ、正規URL {o}）')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['apply']:
        apply()
    elif a[:1] == ['check']:
        check()
    elif a[:1] == ['origin'] and len(a) == 2:
        u = a[1] if a[1].endswith('/') else a[1] + '/'
        open(ORIGIN_FILE, 'w').write(u + '\n'); apply()
    else:
        print(__doc__); sys.exit(1)
