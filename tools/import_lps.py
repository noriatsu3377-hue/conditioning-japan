#!/usr/bin/env python3
"""各LPリポジトリの最新版を、公式サイト配下の専用ページへ取り込む（切り替え前に再実行して本番差分を取り込む）。

使い方:  python3 tools/import_lps.py <LPのクローンを並べたフォルダ>
  例    python3 tools/import_lps.py /home/claude
  各LPは <フォルダ>/<リポジトリ名> に main ブランチの最新をクローンしておく。

- LPの本文・デザイン・写真・動画・フォーム・決済・計測はそのまま。HTMLが参照するファイルだけを複製する。
- 書き換えるのは「そのページ自身の絶対URL（canonical・OGP）」「旧URLへの内部リンク」「フッターの『CJ公式サイトへ』」だけ。
"""
import os, re, shutil, sys

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = 'https://noriatsu3377-hue.github.io/'
B = G + 'conditioning-japan/'

# リポジトリ名, 公式サイト内の置き場所, 取り込むHTML
LPS = [
    ('conditioning-japan-free', 'newsletter', ['index.html']),
    ('okinawa-retreat', 'retreat/okinawa', ['index.html', 'legal/index.html']),
    ('conditioning-japan-instructor', 'pro-members', ['index.html', 'legal/index.html']),
    ('zero-seminar-2027', 'zero-seminar-2027', None),  # None = リポジトリ内の全HTML
]
# 旧URL → 新URL（LP本文中のリンクも新URLへ）
URLMAP = [(G + repo + '/', B + dest + '/') for repo, dest, _ in LPS]
URLMAP += [(B + 'seminars/', B + 'education/#courses'), (B + 'philosophy/', B + 'about/#philosophy')]

ASSET = r'(?:jpg|jpeg|png|gif|webp|svg|ico|mp4|webm|css|js|pdf)'

def refs(root, rel):
    t = open(os.path.join(root, rel), errors='ignore').read()
    out = set()
    pats = [r'(?:src|href|poster|content)="([^"#?:]+\.' + ASSET + r')(?:\?[^"]*)?"',
            r"url\(['\"]?([^'\")?#]+\." + ASSET + r")(?:\?[^'\")]*)?['\"]?\)",
            r'srcset="([^"]+)"']
    for p in pats:
        for m in re.findall(p, t):
            for part in (m.split(',') if 'srcset' in p else [m]):
                u = part.strip().split(' ')[0]
                if u and not u.startswith(('http', 'data:', '//')):
                    out.add(os.path.normpath(os.path.join(os.path.dirname(rel), u)))
    return out

def import_lp(src, repo, dest, pages):
    if pages is None:
        pages = [os.path.relpath(os.path.join(r, f), src) for r, d, fs in os.walk(src) if '.git' not in r for f in fs if f.endswith('.html')]
    files = set(pages)
    todo = [p for p in files]
    while todo:
        f = todo.pop()
        if f.endswith(('.html', '.css', '.js')) and os.path.exists(os.path.join(src, f)):
            for r in refs(src, f):
                if r not in files:
                    files.add(r); todo.append(r)
    out = os.path.join(SITE, dest)
    if os.path.exists(out):
        shutil.rmtree(out)
    missing = []
    for f in sorted(files):
        s = os.path.join(src, f)
        if not os.path.exists(s):
            missing.append(f); continue
        d = os.path.join(out, f); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy2(s, d)
    # 共有画像（絶対URLで指定されている ogp）
    for og in re.findall(G + re.escape(repo) + r'/([^"]+\.(?:png|jpg))', ''.join(open(os.path.join(src, p)).read() for p in pages)):
        if os.path.exists(os.path.join(src, og)):
            d = os.path.join(out, og); os.makedirs(os.path.dirname(d), exist_ok=True); shutil.copy2(os.path.join(src, og), d)
    for p in pages:
        fp = os.path.join(out, p); h = open(fp).read()
        for old, new in URLMAP:
            h = h.replace(old, new)
        url = B + dest + '/' + (os.path.dirname(p) + '/' if os.path.dirname(p) else '')
        if 'rel="canonical"' not in h:
            h = h.replace('</title>', '</title>\n<link rel="canonical" href="' + url + '">', 1)
        h = footer_link(h, p)
        open(fp, 'w').write(h)
    print(f'{repo:32s} -> /{dest}/  {len(files) - len(missing)} files' + (f'  missing: {missing}' if missing else ''))

def footer_link(h, page):
    link = f'<a href="{B}">CJ公式サイトへ</a>'
    if 'CJ公式サイトへ' in h:
        return h
    # 無料メルマガ・PRO members：フッターの「公式サイト」を差し替え
    if f'<li><a href="{B}">公式サイト</a></li>' in h:
        return h.replace(f'<li><a href="{B}">公式サイト</a></li>', f'<li>{link}</li>', 1)
    # 年間セミナー：フッター1行目に追加
    m = re.search(r'(<footer class="site-footer">\s*<p>.*?)(</p>)', h, re.S)
    if m:
        return h[:m.start(2)] + ' ／ ' + link + h[m.start(2):]
    # 沖縄：フッターの最後に追加
    m = re.search(r'</footer>', h)
    if m:
        return h[:m.start()] + f'<p class="foot-links">{link}</p>\n' + h[m.start():]
    # フッターがないページ（規約など）
    return h.replace('</body>', f'<footer style="text-align:center;padding:28px 16px;font-size:14px">{link}</footer>\n</body>', 1)

if __name__ == '__main__':
    root = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(SITE)
    for repo, dest, pages in LPS:
        import_lp(os.path.join(root, repo), repo, dest, pages)
