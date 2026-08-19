#!/usr/bin/env python3
"""Build Chrome Web Store listing images (exact pixel sizes).

Run from the repo root:  python3 store/make-assets.py
"""
from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
STORE = Path(__file__).resolve().parent
SHOTS = STORE / "screenshots"
PROMO = STORE / "promo"
RAW_POPUP = STORE / "raw-popup.png"

SHOT_SIZE = (1280, 800)
TILE_SIZE = (440, 280)
MARQUEE_SIZE = (1400, 560)

ACCENT = (47, 111, 78)
ACCENT_SOFT = (62, 175, 124)
BG = (233, 241, 236)
INK = (27, 45, 36)
MUTED = (90, 110, 98)
WHITE = (255, 255, 255)
SHADOW = (20, 40, 30)


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    path = "/System/Library/Fonts/Hiragino Sans GB.ttc"
    index = 2 if bold else 0
    try:
        return ImageFont.truetype(path, size, index=index)
    except OSError:
        return ImageFont.load_default()


def cover_crop(im: Image.Image, size: tuple[int, int], bias: tuple[float, float] = (0.12, 0.88)) -> Image.Image:
    tw, th = size
    im = im.convert("RGB")
    scale = max(tw / im.width, th / im.height)
    nw = max(tw, round(im.width * scale))
    nh = max(th, round(im.height * scale))
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = min(max(0, round((nw - tw) * bias[0])), nw - tw)
    top = min(max(0, round((nh - th) * bias[1])), nh - th)
    return im.crop((left, top, left + tw, top + th))


def rounded(im: Image.Image, radius: int) -> Image.Image:
    im = im.convert("RGBA")
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, *im.size), radius, fill=255)
    im.putalpha(mask)
    return im


def shadow_behind(canvas: Image.Image, im: Image.Image, xy: tuple[int, int], blur: int = 22) -> None:
    x, y = xy
    pad = blur * 2
    layer = Image.new("RGBA", (im.width + pad * 2, im.height + pad * 2), (0, 0, 0, 0))
    sh = Image.new("RGBA", im.size, SHADOW + (90,))
    sh.putalpha(im.getchannel("A") if im.mode == "RGBA" else Image.new("L", im.size, 255))
    layer.paste(sh, (pad, pad + 8), sh)
    layer = layer.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(layer, (x - pad, y - pad))
    canvas.alpha_composite(im.convert("RGBA"), (x, y))


def paper() -> Image.Image:
    bg = Image.open(ROOT / "public/bg.png")
    return cover_crop(bg, SHOT_SIZE).convert("RGBA")


def popup_card(scale: int = 2) -> Image.Image:
    if RAW_POPUP.exists():
        im = Image.open(RAW_POPUP).convert("RGBA")
        w = 328 * scale
        h = max(1, round(im.height * (w / im.width)))
        im = im.resize((w, h), Image.Resampling.LANCZOS)
        return rounded(im, 18 * scale // 2)
    raise FileNotFoundError(f"Missing {RAW_POPUP}. Capture store/preview.html first.")


def copy_icon() -> None:
    dest = STORE / "icon-128.png"
    Image.open(ROOT / "icons/icon-128.png").save(dest, "PNG")
    print(f"icon {dest.relative_to(ROOT)} {Image.open(dest).size}")


def shot_hero() -> None:
    canvas = paper()
    d = ImageDraw.Draw(canvas)
    icon = Image.open(ROOT / "icons/icon-128.png").convert("RGBA").resize((72, 72), Image.Resampling.LANCZOS)
    canvas.alpha_composite(icon, (88, 118))
    d.text((88, 214), "网页收纳器", font=font(48, bold=True), fill=INK)
    d.text((88, 284), "把当前网页收进本机。", font=font(24), fill=MUTED)
    d.text((88, 328), "整页截图 · PDF · Markdown", font=font(18), fill=ACCENT)
    popup = popup_card(2)
    shadow_behind(canvas, popup, (760, (SHOT_SIZE[1] - popup.height) // 2), blur=28)
    save_shot("01-popup.png", canvas)


def shot_feature(filename: str, kicker: str, title: str, body: str) -> None:
    canvas = paper()
    d = ImageDraw.Draw(canvas)
    d.text((88, 168), kicker, font=font(16), fill=ACCENT)
    d.text((88, 208), title, font=font(42, bold=True), fill=INK)
    d.text((88, 278), body, font=font(22), fill=MUTED)
    popup = popup_card(2)
    shadow_behind(canvas, popup, (760, (SHOT_SIZE[1] - popup.height) // 2), blur=28)
    save_shot(filename, canvas)


def save_shot(name: str, canvas: Image.Image) -> None:
    SHOTS.mkdir(parents=True, exist_ok=True)
    dest = SHOTS / name
    canvas.convert("RGB").save(dest, "PNG", optimize=True)
    print(f"screenshot {dest.relative_to(ROOT)} {canvas.size}")


def make_tile() -> None:
    PROMO.mkdir(parents=True, exist_ok=True)
    im = cover_crop(Image.open(ROOT / "public/bg.png"), TILE_SIZE).convert("RGBA")
    d = ImageDraw.Draw(im)
    icon = Image.open(ROOT / "icons/icon-128.png").convert("RGBA").resize((64, 64), Image.Resampling.LANCZOS)
    im.alpha_composite(icon, (28, 36))
    d.text((104, 44), "网页收纳器", font=font(26, bold=True), fill=INK)
    d.text((104, 82), "截图 · PDF · Markdown", font=font(14), fill=MUTED)
    d.text((28, 214), "文件只留在本机", font=font(16), fill=ACCENT)
    dest = PROMO / "小型宣传图块-440x280.png"
    im.convert("RGB").save(dest, "PNG", optimize=True)
    print(f"promo {dest.relative_to(ROOT)} {im.size}")


def make_marquee() -> None:
    PROMO.mkdir(parents=True, exist_ok=True)
    w, h = MARQUEE_SIZE
    im = cover_crop(Image.open(ROOT / "public/bg.png"), MARQUEE_SIZE, bias=(0.08, 0.9)).convert("RGBA")
    d = ImageDraw.Draw(im)

    icon = Image.open(ROOT / "icons/icon-128.png").convert("RGBA").resize((96, 96), Image.Resampling.LANCZOS)
    im.alpha_composite(icon, (72, 84))
    d.text((72, 204), "网页收纳器", font=font(46, bold=True), fill=INK)
    d.text((72, 270), "把当前网页收进本机。", font=font(22), fill=MUTED)
    d.text((72, 314), "整页截图 · PDF · 带链接的 Markdown", font=font(18), fill=ACCENT)

    chips = ["不上传文件", "点击后才访问当前页", "Chrome 116+"]
    x = 72
    y = 392
    for label in chips:
        tw = font(14).getlength(label)
        box = (x, y, int(x + tw + 28), y + 36)
        d.rounded_rectangle(box, 18, fill=WHITE, outline=(200, 214, 206))
        d.text((x + 14, y + 8), label, font=font(14), fill=INK)
        x = box[2] + 10

    popup = popup_card(2)
    max_h = 488
    if popup.height > max_h:
        ratio = max_h / popup.height
        popup = popup.resize((round(popup.width * ratio), max_h), Image.Resampling.LANCZOS)
        popup = rounded(popup, 16)
    shadow_behind(im, popup, (820, (h - popup.height) // 2), blur=24)

    dest = PROMO / "顶部宣传图块-1400x560.png"
    im.convert("RGB").save(dest, "PNG", optimize=True)
    print(f"promo {dest.relative_to(ROOT)} {im.size}")


def main() -> None:
    copy_icon()
    shot_hero()
    shot_feature("02-screenshot.png", "保存 PNG", "整页一张图", "滚动拼接，藏起吸顶栏。")
    shot_feature("03-pdf.png", "保存 PDF", "交给系统打印", "选择「另存为 PDF」即可。")
    shot_feature("04-markdown.png", "导出 MD", "标题、正文、链接", "相对地址会转成绝对 URL。")
    make_tile()
    make_marquee()


if __name__ == "__main__":
    main()
