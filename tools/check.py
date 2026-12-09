#!/usr/bin/env python3
"""小朋友工具箱 · 零依赖自检（只用 Python 标准库）。

    python3 tools/check.py

查什么：
  1. 每个 HTML：doctype / lang / head / title / description / viewport /
     canonical / favicon / theme-color
  2. 站内链接和资源（href/src）都真的有这个文件
  3. 没有外链资源（本站原则：不依赖 CDN，断网可用）
  4. 重复 id、标签闭合（配对的结束标签写错会算错误）
  5. 有 @page 的页面必须有 @media print，并且设置过分页
  6. manifest.webmanifest 是合法 JSON，图标文件存在
  7. 每个工具目录都在首页 TOOLS 清单里，清单里的路径也真实存在
  8. 单文件别大得离谱

退出码 0 = 全过；1 = 有错误。
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://teruss38.github.io/kid-toolbox"
SITE_PATH = urlparse(SITE).path.rstrip("/")

# Windows 控制台默认 GBK，遇到底就炸；强制 UTF-8 输出
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass

VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
        "meta", "param", "source", "track", "wbr"}
OPTIONAL_CLOSE = {"p", "li", "td", "th", "tr", "option", "thead", "tbody",
                  "tfoot", "dt", "dd", "colgroup", "caption", "optgroup"}
SKIP_DIRS = {".git", ".github", "node_modules", "tools", "docs", ".preview"}

# 深链页豁免：夜十三合并壳时，模式伙伴页（kongbi/kebiao/dictation/koujue）
# 留原 URL 当深链（老书签、cuoti/week 里的链接不失效），真工具移进同目录
# <名>.html；这些目录不再上看板 TOOLS，但 index.html 还在 → 不算漏登记。
DEEP_LINK_DIRS = {"kongbi", "kebiao", "dictation", "koujue"}

errors, warnings, notes = [], [], []


def err(f, msg):
    errors.append("%s: %s" % (f, msg))


def warn(f, msg):
    warnings.append("%s: %s" % (f, msg))


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path = path
        self.tags = []          # 所有出现过的标签名
        self.stack = []         # (tag, line)
        self.ids = {}
        self.dup_ids = []
        self.refs = []          # (tag, attr, value, line)
        self.metas = []         # (name/property, content)
        self.has_doctype = False
        self.html_lang = None
        self.title = []
        self._in_title = False
        self._in_style = False
        self.inline_css = []
        self.mismatch = []

    def handle_decl(self, decl):
        if decl.lower().startswith("doctype"):
            self.has_doctype = True

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append(tag)
        if tag == "html":
            self.html_lang = a.get("lang")
        if tag == "meta":
            if "charset" in a:
                self.metas.append(("charset", a["charset"]))
            key = a.get("name") or a.get("property")
            if key:
                self.metas.append((key, a.get("content")))
        if tag == "title":
            self._in_title = True
        if tag == "style":
            self._in_style = True
        if "id" in a:
            if a["id"] in self.ids:
                self.dup_ids.append(a["id"])
            self.ids[a["id"]] = self.getpos()[0]
        for k in ("href", "src", "poster", "data"):
            if k in a and a[k] is not None:
                self.refs.append((tag, k, a[k], self.getpos()[0]))
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0]))

    def handle_startendtag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append(tag)
        if "id" in a:
            if a["id"] in self.ids:
                self.dup_ids.append(a["id"])
            self.ids[a["id"]] = self.getpos()[0]
        for k in ("href", "src"):
            if k in a and a[k] is not None:
                self.refs.append((tag, k, a[k], self.getpos()[0]))

    def handle_endtag(self, tag):
        if tag == "style":
            self._in_style = False
        if tag == "title":
            self._in_title = False
        if tag in VOID:
            return
        # 找到最近的同名开标签；中间那些就是没闭合的
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                for t, line in self.stack[i + 1:]:
                    if t not in OPTIONAL_CLOSE:
                        warn(self.path, "第 %d 行 <%s> 没有闭合（在第 %d 行 </%s> 之前）"
                             % (line, t, self.getpos()[0], tag))
                del self.stack[i:]
                return
        self.mismatch.append((tag, self.getpos()[0]))

    def handle_data(self, data):
        if self._in_title:
            self.title.append(data)
        if self._in_style:
            self.inline_css.append(data)


def load_pages():
    pages = []
    for p in sorted(ROOT.rglob("*.html")):
        rel = p.relative_to(ROOT)
        if any(part in SKIP_DIRS for part in rel.parts[:-1]):
            continue
        pages.append(p)
    return pages


def check_page(p):
    raw = p.read_text(encoding="utf-8", errors="replace")
    rel = p.relative_to(ROOT).as_posix()
    page = Page(rel)
    page.feed(raw)
    page.close()

    if not page.has_doctype:
        err(rel, "缺 <!doctype html>")
    if page.html_lang is None:
        err(rel, "缺 <html lang=\"zh-CN\">")
    elif not page.html_lang.lower().startswith("zh"):
        warn(rel, "html lang 不是中文：%s" % page.html_lang)

    names = [n for n, _ in page.metas]
    if "charset" not in names:
        err(rel, "缺 <meta charset>")
    if "viewport" not in names:
        err(rel, "缺 <meta name=viewport>")
    if not "".join(page.title).strip():
        err(rel, "缺 <title>")
    desc = dict(page.metas).get("description")
    if not desc:
        err(rel, "缺 <meta name=description>")
    elif not (30 <= len(desc) <= 200):
        warn(rel, "description 长度 %d，建议 30~200 字" % len(desc))
    if "theme-color" not in names:
        warn(rel, "缺 <meta name=theme-color>（手机地址栏配色）")
    if not any(k.startswith("og:") for k in names):
        warn(rel, "缺 og:* 分享信息")

    noindex = bool(re.search(r'<meta[^>]+name="robots"[^>]+content="[^"]*noindex', raw))
    canon = re.search(r'<link[^>]+rel="canonical"[^>]*href="([^"]+)"', raw)
    if not canon and not noindex:
        err(rel, "缺 canonical")
    elif canon and not canon.group(1).startswith(SITE):
        warn(rel, "canonical 不是本站正式域名：%s" % canon.group(1))

    # og:image 应该真的存在（不然分享出去是空白卡）
    ogimg = re.search(r'property="og:image"[^>]*content="([^"]+)"', raw)
    if ogimg and ogimg.group(1).startswith(SITE):
        ogp = urlparse(ogimg.group(1)).path
        if SITE_PATH and ogp.startswith(SITE_PATH):
            ogp = ogp[len(SITE_PATH):] or "/"
        local = ROOT / unquote(ogp).lstrip("/")
        if not local.exists():
            err(rel, "og:image 指向的文件不存在：%s" % ogimg.group(1))

    if 'rel="icon"' not in raw:
        warn(rel, "缺 favicon（rel=icon）")

    if page.dup_ids:
        err(rel, "重复 id：%s" % ", ".join(sorted(set(page.dup_ids))))
    if page.mismatch:
        for tag, line in page.mismatch:
            err(rel, "第 %d 行多了一个 </%s>" % (line, tag))

    # 站内引用
    for tag, attr, val, line in page.refs:
        v = val.strip()
        if not v or v.startswith(("http://", "https://", "mailto:", "tel:", "javascript:", "#", "data:")):
            if v.startswith(("http://", "https://")) and tag in ("script", "img", "link", "source", "iframe"):
                if not (tag == "link" and re.search(r'rel="(canonical|alternate)"', raw)):
                    err(rel, "第 %d 行引用了外链资源（断网就废了）：%s" % (line, v))
            continue
        target = unquote(urlparse(v).path)
        if SITE_PATH and (target == SITE_PATH or target.startswith(SITE_PATH + "/")):
            target = target[len(SITE_PATH):] or "/"
        if target.startswith("/"):
            # 站根绝对路径（404.html 用这种，因为它在任意层级被请求）
            base = ROOT if target == "/" else (ROOT / target.lstrip("/")).resolve()
        else:
            base = (p.parent / target).resolve()
        if target.endswith("/") or base.is_dir():
            if not (base / "index.html").exists():
                err(rel, "第 %d 行链接指向的目录没有 index.html：%s" % (line, v))
        elif not base.exists():
            err(rel, "第 %d 行链接/资源不存在：%s" % (line, v))

    # 打印样式（内联 <style> + 本地引用的 .css 一起看）
    css = "\n".join(page.inline_css) + raw
    for href in re.findall(r'<link[^>]+rel="stylesheet"[^>]*href="([^"]+)"', raw):
        if href.startswith(("http://", "https://", "//")):
            continue
        sheet = (ROOT / href.lstrip("/")) if href.startswith("/") else (p.parent / href)
        if sheet.exists():
            css += "\n" + sheet.read_text(encoding="utf-8", errors="replace")
    if "@page" in css and "@media print" not in css:
        err(rel, "有 @page 但没有 @media print（打印会带上页面外壳）")
    if "@page" in css and "@media print" in css and not re.search(r"break-after|page-break-after", css):
        warn(rel, "声明了 @page 但没有分页规则（break-after / page-break-after）")
    if rel not in ("index.html", "404.html") and "<h1" not in raw:
        warn(rel, "页面里没有 <h1>")

    return page


def check_manifest():
    mf = ROOT / "manifest.webmanifest"
    if not mf.exists():
        err("manifest.webmanifest", "文件不存在")
        return
    try:
        data = json.loads(mf.read_text(encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        err("manifest.webmanifest", "JSON 解析失败：%s" % e)
        return
    for key in ("name", "short_name", "start_url", "display", "theme_color", "icons"):
        if key not in data:
            err("manifest.webmanifest", "缺字段 %s" % key)
    for icon in data.get("icons", []):
        if not (ROOT / icon["src"]).exists():
            err("manifest.webmanifest", "图标不存在：%s" % icon["src"])


def check_tools_registry():
    home = (ROOT / "index.html").read_text(encoding="utf-8")
    listed = set(re.findall(r"path:\s*'([^']+)'", home))
    dirs = set()
    for p in ROOT.glob("*/index.html"):
        if p.parent.name in SKIP_DIRS or p.parent.name.startswith("."):
            continue
        dirs.add(p.relative_to(ROOT).as_posix())
    for d in sorted(dirs - {"tools"}):
        if d.split("/")[0] in DEEP_LINK_DIRS:
            continue
        if d not in listed:
            err("index.html", "工具目录 %s 没有登记到 TOOLS 清单里（用户找不到）" % d)
    for path in sorted(listed):
        if not (ROOT / path).exists():
            err("index.html", "TOOLS 里的路径不存在：%s" % path)


def check_sizes():
    for p in ROOT.rglob("*"):
        if not p.is_file() or any(part in SKIP_DIRS for part in p.relative_to(ROOT).parts[:-1]):
            continue
        size = p.stat().st_size
        rel = p.relative_to(ROOT).as_posix()
        if size > 800 * 1024:
            warn(rel, "文件 %.0f KB，偏大（GitHub Pages 单站上限 1 GB）" % (size / 1024))
        if rel.endswith((".html", ".js", ".css")) and size > 60 * 1024 and "data/" not in rel:
            warn(rel, "代码文件 %.0f KB，考虑拆开" % (size / 1024))


def main():
    pages = load_pages()
    notes.append("扫了 %d 个 HTML 页面" % len(pages))
    for p in pages:
        check_page(p)
    check_manifest()
    check_tools_registry()
    check_sizes()

    print("小朋友工具箱 · 自检")
    print("=" * 46)
    for n in notes:
        print("· " + n)
    if errors:
        print("\n错误 %d 个：" % len(errors))
        for e in errors:
            print("  ✗ " + e)
    if warnings:
        print("\n提醒 %d 个：" % len(warnings))
        for w in warnings:
            print("  ! " + w)
    if not errors and not warnings:
        print("\n全部通过 ✓")
    elif not errors:
        print("\n没有错误 ✓")
    print("=" * 46)
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
