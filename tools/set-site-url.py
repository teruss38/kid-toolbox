#!/usr/bin/env python3
"""把站点里写死的域名换成你自己的（部署到别处时用）。

    python tools/set-site-url.py https://yourname.github.io
    python tools/set-site-url.py https://yourname.github.io/kid-toolbox   # 项目站（带路径）
    python tools/set-site-url.py https://example.com --repo https://github.com/you/repo

会改：所有 HTML 的 canonical / og:url / og:image、sitemap.xml、robots.txt、
README / ROADMAP 里的链接。改完跑一遍 python tools/check.py 确认。
"""
import argparse
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OLD = "https://kid-toolbox.github.io"
OLD_REPO = "https://github.com/kid-toolbox/kid-toolbox.github.io"

TEXT_EXT = {".html", ".md", ".xml", ".txt", ".js", ".webmanifest"}


def main():
    ap = argparse.ArgumentParser(description="换站点域名")
    ap.add_argument("base", help="新站点根地址，例如 https://yourname.github.io")
    ap.add_argument("--repo", help="仓库地址（可选，会替换页脚的「开源仓库」链接）")
    args = ap.parse_args()

    base = args.base.rstrip("/")
    if not base.startswith("https://"):
        print("地址要以 https:// 开头", file=sys.stderr)
        return 1

    changed = []
    for p in ROOT.rglob("*"):
        if not p.is_file() or p.suffix.lower() not in TEXT_EXT:
            continue
        if any(part in {".git", "node_modules", "vendor"} for part in p.parts):
            continue
        s = p.read_text(encoding="utf-8", errors="replace")
        new = s.replace(OLD, base)
        if args.repo:
            new = new.replace(OLD_REPO, args.repo.rstrip("/"))
        if new != s:
            p.write_text(new, encoding="utf-8", newline="\n")
            changed.append(p.relative_to(ROOT).as_posix())

    print("改了 %d 个文件 → %s" % (len(changed), base))
    for c in changed:
        print("  " + c)
    print("\n接着跑：python tools/check.py")
    return 0


if __name__ == "__main__":
    sys.exit(main())
