#!/usr/bin/env python3
"""4つのLPを、記録した確定コミットから公式サイト配下へ取り込む（切り替え用）。

  確定コミットの記録（旧URLに転送を入れる直前に1回）:
      python3 tools/import_lps.py pin  <LPのクローンを並べたフォルダ>
  取り込み（記録したコミットから。検証に通ったときだけ既存のLPを差し替える）:
      python3 tools/import_lps.py import  <フォルダ>
  旧URL用の転送ページを生成（取り込みと同じページ一覧から）:
      python3 tools/import_lps.py redirects  <フォルダ>  <出力先>
  切り替え完了後（以後はこのスクリプトを使わず、公式サイト側を直接更新する）:
      python3 tools/import_lps.py freeze

各LPは <フォルダ>/<リポジトリ名> にクローンしておく（記録したコミットを含むこと）。
取り込み元は作業ツリーではなく、記録したコミットの中身を git から直接読む。

止める条件（既存のLPは一切差し替えない）:
  - 記録したコミットが見つからない／マニフェストが凍結済み
  - 取り込み元に旧URLの転送ページ（移転のお知らせ・公式サイトへの転送）が含まれている
  - HTML・CSS・JSが参照する素材がコミット内に存在しない
  - 必須ページ（各LPのトップ・規約・12講座の詳細）が欠けている
"""
import json, os, re, shutil, subprocess, sys, tempfile, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import site_urls

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(SITE, 'tools', 'lp_sources.json')
G = 'https://noriatsu3377-hue.github.io/'
B = G + 'conditioning-japan/'
COURSES = ['hands', 'kiwami', 'foot', 'posture', 'keiraku', 'bikyaku', 'gasshuku', 'naizou', 'kansetsu-basic', 'kansetsu-advance', 'woman-aging', 'zero-recovery']

# リポジトリ名, 公式サイト内の置き場所, 取り込むHTML（None=コミット内の全HTML）, 必須ページ
LPS = [
    ('conditioning-japan-free', 'newsletter', ['index.html'], ['index.html']),
    ('okinawa-retreat', 'retreat/okinawa', ['index.html', 'legal/index.html'], ['index.html', 'legal/index.html']),
    ('conditioning-japan-instructor', 'pro-members', ['index.html', 'legal/index.html'], ['index.html', 'legal/index.html']),
    ('zero-seminar-2027', 'zero-seminar-2027', None, ['index.html', 'terms/index.html'] + [f'seminars/{c}/index.html' for c in COURSES]),
]
URLMAP = [(G + repo + '/', B + dest + '/') for repo, dest, _, _ in LPS]
URLMAP += [(B + 'seminars/', B + 'education/#courses'), (B + 'philosophy/', B + 'about/#philosophy')]
ASSET = r'(?:jpg|jpeg|png|gif|webp|svg|ico|mp4|webm|css|js|pdf)'
# 旧URLの転送ページの目印（LP内の正規の転送＝同じサイト内の相対リンクは対象外）
REDIRECT_SIGNS = [re.compile(r'ページ移転のお知らせ'), re.compile(r'(?:location\.replace|http-equiv="refresh")[^>]*(?:' + '|'.join(re.escape(b) for b in site_urls.KNOWN_BASES) + ')')]


class Stop(Exception):
    pass


def git(src, *args, binary=False):
    r = subprocess.run(['git', '-C', src] + list(args), capture_output=True)
    if r.returncode != 0:
        raise Stop(f'{os.path.basename(src)}: git {" ".join(args[:2])} に失敗しました：{r.stderr.decode().strip()}')
    return r.stdout if binary else r.stdout.decode()


def load_manifest():
    if not os.path.exists(MANIFEST):
        raise Stop('確定コミットが記録されていません。先に pin を実行してください。')
    m = json.load(open(MANIFEST))
    if m.get('frozen'):
        raise Stop(f"切り替え済みです（{m['frozen']}）。LPの更新は公式サイト（conditioning-japan）側で直接行ってください。")
    return m


def refs(text, rel):
    out = set()
    pats = [r'(?:src|href|poster|content)="([^"#?:]+\.' + ASSET + r')(?:\?[^"]*)?"',
            r"url\(['\"]?([^'\")?#]+\." + ASSET + r")(?:\?[^'\")]*)?['\"]?\)"]
    for p in pats:
        for u in re.findall(p, text):
            if not u.startswith(('http', 'data:', '//')):
                out.add(os.path.normpath(os.path.join(os.path.dirname(rel), u)))
    for s in re.findall(r'srcset="([^"]+)"', text):
        for part in s.split(','):
            u = part.strip().split(' ')[0]
            if u and not u.startswith(('http', 'data:', '//')):
                out.add(os.path.normpath(os.path.join(os.path.dirname(rel), u)))
    return out


def collect(src, sha, repo, pages, required):
    """確定コミットから取り込むファイル一覧を作り、問題があれば Stop。"""
    tree = set(git(src, 'ls-tree', '-r', '--name-only', sha).split('\n')) - {''}
    if pages is None:
        pages = sorted(f for f in tree if f.endswith('.html'))
    problems = []
    for r in required:
        if r not in tree:
            problems.append(f'必須ページがありません：{r}')
    files, todo, missing = set(pages), list(pages), set()
    while todo:
        f = todo.pop()
        if f not in tree:
            missing.add(f); continue
        if f.endswith(('.html', '.css', '.js')):
            t = git(src, 'show', f'{sha}:{f}', binary=True).decode('utf-8', 'ignore')
            if f.endswith('.html') and any(p.search(t) for p in REDIRECT_SIGNS):
                problems.append(f'旧URLの転送ページが含まれています：{f}（転送を入れる前のコミットを記録してください）')
            for r in refs(t, f):
                if r not in files:
                    files.add(r); todo.append(r)
    # 共有画像（絶対URLで指定）
    for p in pages:
        if p in tree:
            t = git(src, 'show', f'{sha}:{p}', binary=True).decode('utf-8', 'ignore')
            for og in re.findall(re.escape(G + repo + '/') + r'([^"]+\.(?:png|jpg))', t):
                (files.add(og) if og in tree else missing.add(og))
    for m in sorted(missing):
        problems.append(f'参照されている素材がコミット内にありません：{m}')
    if problems:
        raise Stop(f'{repo} @ {sha[:7]}\n  - ' + '\n  - '.join(problems))
    return pages, sorted(files)


def footer_link(h):
    link = f'<a href="{B}">CJ公式サイトへ</a>'
    if 'CJ公式サイトへ' in h:
        return h
    if f'<li><a href="{B}">公式サイト</a></li>' in h:
        return h.replace(f'<li><a href="{B}">公式サイト</a></li>', f'<li>{link}</li>', 1)
    m = re.search(r'(<footer class="site-footer">\s*<p>.*?)(</p>)', h, re.S)
    if m:
        return h[:m.start(2)] + ' ／ ' + link + h[m.start(2):]
    m = re.search(r'</footer>', h)
    if m:
        return h[:m.start()] + f'<p class="foot-links">{link}</p>\n' + h[m.start():]
    return h.replace('</body>', f'<footer style="text-align:center;padding:28px 16px;font-size:14px">{link}</footer>\n</body>', 1)


def build(src, sha, dest, pages, files, out):
    for f in files:
        d = os.path.join(out, f); os.makedirs(os.path.dirname(d), exist_ok=True)
        open(d, 'wb').write(git(src, 'show', f'{sha}:{f}', binary=True))
    for p in pages:
        fp = os.path.join(out, p); h = open(fp, encoding='utf-8').read()
        for old, new in URLMAP:
            h = h.replace(old, new)
        url = B + dest + '/' + (os.path.dirname(p) + '/' if os.path.dirname(p) else '')
        if 'rel="canonical"' not in h:
            h = h.replace('</title>', '</title>\n<link rel="canonical" href="' + url + '">', 1)
        open(fp, 'w', encoding='utf-8').write(footer_link(h))


def cmd_pin(root, ref='origin/main'):
    m = json.load(open(MANIFEST)) if os.path.exists(MANIFEST) else {}
    if m.get('frozen'):
        raise Stop('切り替え済みのため記録を変更できません。')
    lps = {}
    for repo, dest, _, _ in LPS:
        src = os.path.join(root, repo)
        if ref == 'origin/main':
            git(src, 'fetch', '-q', '--depth=20', 'origin', 'main')
        try:
            sha = git(src, 'rev-parse', '--verify', '-q', ref + '^{commit}').strip()
        except Exception:
            sha = git(src, 'rev-parse', 'origin/main').strip()   # 確認用ブランチがないLPは本番のまま
        msg = git(src, 'log', '-1', '--format=%cI %s', sha).strip()
        lps[repo] = {'dest': dest, 'commit': sha, 'committed': msg}
    m = {'pinned_at': datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat(timespec='seconds'), 'lps': lps}
    if ref != 'origin/main':
        m['preview_ref'] = ref   # 確認用。本番に出す前に、各LPのmainへ反映してから origin/main で記録し直す
    # 記録する前に、取り込めるかを検証する（転送ページ・欠落があればここで止まる）
    for repo, dest, pages, required in LPS:
        collect(os.path.join(root, repo), lps[repo]['commit'], repo, pages, required)
    json.dump(m, open(MANIFEST, 'w'), ensure_ascii=False, indent=2)
    for repo, v in lps.items():
        print(f"{repo:32s} {v['commit'][:7]}  {v['committed']}")
    print('記録しました：tools/lp_sources.json')


def cmd_import(root):
    m = load_manifest()
    plan = []
    for repo, dest, pages, required in LPS:          # 1) 全LPを先に検証
        src = os.path.join(root, repo)
        sha = m['lps'][repo]['commit']
        git(src, 'cat-file', '-e', sha + '^{commit}')
        pg, files = collect(src, sha, repo, pages, required)
        plan.append((repo, dest, src, sha, pg, files))
    tmp = tempfile.mkdtemp(prefix='lp_import_')     # 2) 一時フォルダに組み立て
    try:
        for repo, dest, src, sha, pg, files in plan:
            build(src, sha, dest, pg, files, os.path.join(tmp, dest))
        for repo, dest, src, sha, pg, files in plan:  # 3) すべて通ったら差し替え
            out = os.path.join(SITE, dest)
            if os.path.exists(out):
                shutil.rmtree(out)
            shutil.copytree(os.path.join(tmp, dest), out)
            print(f'{repo:32s} {sha[:7]} -> /{dest}/  {len(files)} files')
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    # 4) 内部リンク・素材を相対パスに、正規URLを tools/site_origin.txt にそろえ、古いURLが戻っていないか点検
    site_urls.apply()
    site_urls.check()


def cmd_redirects(root, outdir):
    m = load_manifest()
    for repo, dest, pages, required in LPS:
        src = os.path.join(root, repo); sha = m['lps'][repo]['commit']
        pg, _ = collect(src, sha, repo, pages, required)
        for p in pg:
            sub = os.path.dirname(p)
            target = site_urls.origin() + dest + '/' + (sub + '/' if sub else '')
            t = git(src, 'show', f'{sha}:{p}', binary=True).decode('utf-8', 'ignore')
            mt = re.search(r'<title>([^<]*)</title>', t)
            label = (mt.group(1).split('｜')[0] if mt else dest).strip()
            html = f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{label}｜ページ移転のお知らせ</title><meta name="robots" content="noindex"><link rel="canonical" href="{target}"><script>location.replace("{target}"+location.search+location.hash);</script><meta http-equiv="refresh" content="0;url={target}"></head><body style="font-family:sans-serif;line-height:1.9;padding:24px"><p>「{label}」のページは、CONDITIONING JAPAN公式サイト内に移りました。</p><p><a href="{target}">新しいページを開く</a></p></body></html>
'''
            d = os.path.join(outdir, repo, p); os.makedirs(os.path.dirname(d), exist_ok=True)
            open(d, 'w', encoding='utf-8').write(html)
        print(f'{repo:32s} {len(pg)} pages -> {os.path.join(outdir, repo)}')


def cmd_freeze():
    m = load_manifest()
    m['frozen'] = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).isoformat(timespec='seconds')
    json.dump(m, open(MANIFEST, 'w'), ensure_ascii=False, indent=2)
    print('凍結しました。以後、LPの更新は公式サイト側で直接行ってください。')


if __name__ == '__main__':
    try:
        a = sys.argv[1:]
        if not a:
            raise Stop(__doc__)
        root = a[1] if len(a) > 1 else os.path.dirname(SITE)
        {'pin': lambda: cmd_pin(root, a[2] if len(a) > 2 else 'origin/main'), 'import': lambda: cmd_import(root),
         'redirects': lambda: cmd_redirects(root, a[2]), 'freeze': cmd_freeze}[a[0]]()
    except Stop as e:
        print('停止しました：' + str(e), file=sys.stderr); sys.exit(1)
