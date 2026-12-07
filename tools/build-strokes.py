# -*- coding: utf-8 -*-
"""把常用汉字的笔顺数据从 hanzi-writer-data 包里挑出来，切成本地分包。

字帖生成器原本每个字都要去 CDN（jsdelivr/unpkg）现拉 <char>.json；国内经常连不上，
file:// 双击打开时更是看运气。这里把「常用 N 字 + 站内已在用的字」的笔顺数据预生成
成 tianzige/strokes/part-NNN.js（按需 <script> 注入），CDN 只当冷门字的兜底。

包的内容 = 以下并集：
  1. 字频表前 N 字（默认 1000）：hanziDB.csv（MIT，基于 Jun Da《现代汉语字频表》，简体）
  2. data/hanzi.js 里已有的字（站内老本地数据，保持同形 {s,m} 一起带走）
  3. tianzige/app.js 的 DEFAULT_CHARS（16 字）
  4. BIHUA_PICK 对照表里的例字（基础笔画模板要画它们）
  5. 教材数据（textbook-zh / textbook / lesson / zh-detail）里的全部汉字——
     「填入本单元」按钮填的就是这些字，主场景必须离线可用

数据来源与许可：
  - 笔顺 path / 中线：hanzi-writer-data@2.0.1（Arphic Public License，文鼎科技）
  - 字频排序：hanziDB.csv（MIT，Rudd Fawcett；底层字频为 Jun Da 现代汉语字频表，事实数据）

重建命令（.preview 下先备好 hwd.tgz 与 hanzi_db.csv）：
  python tools/build-strokes.py --tarball ../.preview/hwd.tgz --csv ../.preview/hanziDB.csv
"""
import argparse
import json
import os
import re
import tarfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def pack_chars(csv_path, top_n):
    """字频表前 top_n 字，保持频率序。"""
    chars = []
    seen = set()
    with open(csv_path, encoding='utf-8') as f:
        header = f.readline()
        assert header.startswith('frequency_rank,character,'), header
        for line in f:
            rank, ch = line.split(',', 2)[:2]
            if ch not in seen:
                seen.add(ch)
                chars.append(ch)
            if len(chars) >= top_n:
                break
    return chars


def extra_chars():
    """站内已在用的字：hanzi.js 的键、DEFAULT_CHARS、BIHUA_PICK 例字。"""
    extra = []

    def add(ch):
        if ch not in extra:
            extra.append(ch)

    hanzi_js = open(os.path.join(ROOT, 'data', 'hanzi.js'), encoding='utf-8').read()
    for ch in re.findall(r'"(.)"\s*:\s*\{', hanzi_js):
        add(ch)
    app_js = open(os.path.join(ROOT, 'tianzige', 'app.js'), encoding='utf-8').read()
    m = re.search(r"var DEFAULT_CHARS = '([^']+)';", app_js)
    if m:
        for ch in m.group(1):
            add(ch)
    for ex in re.findall(r"'[^|']*\|(.)'", app_js):
        add(ex)
    # 「填入本单元」直接从教材数据填字：这些字必须离线可用，全量并进来
    for name in ('textbook-zh.js', 'textbook.js', 'lesson.js', 'zh-detail.js'):
        p = os.path.join(ROOT, 'data', name)
        if os.path.exists(p):
            for ch in re.findall(r'[一-鿿]', open(p, encoding='utf-8').read()):
                add(ch)
    return extra


def load_from_tarball(tar_path, chars):
    """tarball 里是 package/<char>.json（{strokes, medians}）。python tarfile 认 UTF-8 名。"""
    out = {}
    with tarfile.open(tar_path, 'r:gz') as tf:
        for ch in chars:
            member = tf.extractfile('package/%s.json' % ch)
            if member is None:
                print('  ! tarball 里没有 %s，跳过' % ch)
                continue
            d = json.loads(member.read().decode('utf-8'))
            out[ch] = {'s': d.get('strokes', []), 'm': d.get('medians', [])}
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--tarball', required=True)
    ap.add_argument('--csv', required=True)
    ap.add_argument('--top', type=int, default=1000)
    ap.add_argument('--per', type=int, default=100, help='每个分包多少字')
    ap.add_argument('--out', default=os.path.join(ROOT, 'tianzige', 'strokes'))
    args = ap.parse_args()

    freq = pack_chars(args.csv, args.top)
    pack = list(freq)
    for ch in extra_chars():
        if ch not in pack:
            pack.append(ch)
    data = load_from_tarball(args.tarball, pack)
    pack = [ch for ch in pack if ch in data]          # tarball 缺的不进包
    os.makedirs(args.out, exist_ok=True)

    head = ('/* 字帖笔顺本地分包 · 由 tools/build-strokes.py 生成，别手改。\n'
            '   笔顺数据：hanzi-writer-data@2.0.1（Arphic Public License，文鼎科技）\n'
            '   选字依据：hanziDB.csv 字频前 %d 字（MIT，Jun Da 现代汉语字频表）+ 站内在用字。\n'
            '   重建：python tools/build-strokes.py --tarball … --csv … */\n' % args.top)

    index = {}
    parts = [pack[i:i + args.per] for i in range(0, len(pack), args.per)]
    for pi, group in enumerate(parts):
        lines = [head, 'window.HW_LOCAL=window.HW_LOCAL||{};']
        for ch in group:
            d = data[ch]
            lines.append('HW_LOCAL[%s]=%s;' % (json.dumps(ch), json.dumps(d, ensure_ascii=False, separators=(',', ':'))))
            index[ch] = pi
        with open(os.path.join(args.out, 'part-%03d.js' % pi), 'w', encoding='utf-8', newline='\n') as f:
            f.write('\n'.join(lines) + '\n')

    idx_lines = [head, 'window.HW_INDEX=%s;' % json.dumps(index, ensure_ascii=False, separators=(',', ':'))]
    with open(os.path.join(args.out, 'index.js'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(idx_lines) + '\n')

    total = sum(os.path.getsize(os.path.join(args.out, n)) for n in os.listdir(args.out))
    print('分包 %d 个（每个 %d 字），共 %d 字，%d KB' % (len(parts), args.per, len(pack), total // 1024))
    # 覆盖度参考： textbook-zh.js 里的汉字有多少进了包
    tb = open(os.path.join(ROOT, 'data', 'textbook-zh.js'), encoding='utf-8').read()
    tb_chars = set(re.findall(r'[一-鿿]', tb))
    hit = sum(1 for ch in tb_chars if ch in data)
    print('textbook-zh.js 汉字 %d 个，包覆盖 %d 个（%s 其余走 CDN 兜底）'
          % (len(tb_chars), hit, '%.0f%%' % (100.0 * hit / max(1, len(tb_chars)))))


if __name__ == '__main__':
    main()