#!/usr/bin/env python3
# 生成 PWA / 主屏图标（192、512、maskable 512、apple-touch 180）
# 用法：python tools/make_icons.py
# 依赖：Pillow（只在生成图标时需要，站点本身不依赖任何库）
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets"
BLUE = (47, 109, 246, 255)
WHITE = (255, 255, 255, 255)
AMBER = (255, 176, 32, 255)


def draw_icon(size, radius_ratio=0.22, padding_ratio=0.0, bg=BLUE):
    """画一个「田字格」图标。padding_ratio>0 时给 maskable 留安全区。"""
    S = size * 4  # 4 倍超采样，缩小后边缘更干净
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * radius_ratio), fill=bg)

    pad = S * padding_ratio
    inner = S - 2 * pad
    gx, gy = pad, pad
    box = [gx + inner * 0.20, gy + inner * 0.20, gx + inner * 0.80, gy + inner * 0.80]
    lw = max(2, int(inner * 0.055))
    d.rounded_rectangle(box, radius=int(inner * 0.08), outline=WHITE, width=lw)

    # 虚线十字：手动画分段，避免依赖虚线支持
    cx, cy = S / 2, S / 2
    seg, gap = inner * 0.085, inner * 0.055
    y = box[1]
    while y < box[3]:
        y2 = min(y + seg, box[3])
        d.line([cx, y, cx, y2], fill=WHITE[:-1] + (215,), width=max(1, lw // 2))
        y = y2 + gap
    x = box[0]
    while x < box[2]:
        x2 = min(x + seg, box[2])
        d.line([x, cy, x2, cy], fill=WHITE[:-1] + (215,), width=max(1, lw // 2))
        x = x2 + gap

    d.ellipse([cx - inner * 0.075, cy - inner * 0.075, cx + inner * 0.075, cy + inner * 0.075], fill=AMBER)
    return img.resize((size, size), Image.LANCZOS)


def main():
    OUT.mkdir(exist_ok=True)
    jobs = [
        ("icon-192.png", 192, 0.22, 0.0),
        ("icon-512.png", 512, 0.22, 0.0),
        ("icon-512-maskable.png", 512, 0.0, 0.12),  # 全出血 + 安全区
        ("apple-touch-icon.png", 180, 0.0, 0.0),     # iOS 自己加圆角
    ]
    for name, size, rr, pr in jobs:
        draw_icon(size, rr, pr).save(OUT / name, optimize=True)
        print("写好了", (OUT / name).relative_to(ROOT), size)


if __name__ == "__main__":
    main()
