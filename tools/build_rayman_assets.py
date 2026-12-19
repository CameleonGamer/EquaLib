#!/usr/bin/env python3
"""
Build Rayman Legends v2 assets:
  - Fixed bit-packed 20x20 Hub icon (50-byte mask!) from painted key art
  - Smooth 128x128 Web icon & 55x56 Epsilon OS icon
  - Seamless painted UbiArt-style backdrops:
      w0 Enchanted Forest (generated painting)
      w1 Cloud Castle & Giant Beanstalk (digital gouache synthesis)
      w2 Fiesta de los Muertos (generated painting)
      w3 Olympus Maximus Stormy Citadel (digital gouache synthesis)
  - 4x supersampled smooth cel-shaded characters, mid-boss Baron Ventre-Vert,
    3-phase Boss Roi Crapaud, enemies, hazards, bombs, portraits & painted tiles
  - Export HD smooth Web atlas + JPEGs AND compact NumWorks C RLE/4bpp assets.
"""

import json
import math
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ART_DIR = r"C:\Users\noear\.gemini\antigravity\brain\9128d42b-05c1-41c7-8760-3ef88f4c4366"
ICON_SRC = os.path.join(ART_DIR, "app_icon_hero_1797678600341.jpg")
BG_FOREST_SRC = os.path.join(ART_DIR, "enchanted_forest_background_1797678635385.jpg")
BG_FIESTA_SRC = os.path.join(ART_DIR, "mexican_fiesta_canyon_bg_1797678603879.jpg")

OUT_C_DIR = os.path.join(ROOT, "games", "rayman")
OUT_WEB_DIR = os.path.join(ROOT, "web", "assets", "rayman")
OUT_ICON_WEB = os.path.join(ROOT, "web", "assets", "icons", "rayman.png")
OUT_ICON_HDR = os.path.join(ROOT, "launcher", "include", "rayman_icon_data.h")

os.makedirs(OUT_C_DIR, exist_ok=True)
os.makedirs(OUT_WEB_DIR, exist_ok=True)
os.makedirs(os.path.dirname(OUT_ICON_WEB), exist_ok=True)

INK = (30, 18, 44, 255)
TRANSP = (0, 0, 0, 0)
SS = 4  # 4x supersampling for silky smooth anti-aliased cel-shaded sprites!


def hex_rgba(h, a=255):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def rgb565(r, g, b):
    return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | ((b & 0xF8) >> 3)


def make_seamless_horiz(img, blend_ratio=0.14):
    """Crossfade mirrored halves into a seamless wide panoramic tile."""
    w, h = img.size
    arr = np.array(img.convert("RGB"), dtype=np.float32)
    # Mirror-stitch horizontally (2x width -> seamless periodic wrap!)
    mir = arr[:, ::-1, :]
    seam = int(w * blend_ratio)
    out = np.concatenate([arr, mir], axis=1)
    # Soften join at w and edges
    for k in range(seam):
        t = 0.5 - 0.5 * math.cos(math.pi * k / seam)
        out[:, w - seam + k] = (1 - t) * arr[:, w - seam + k] + t * mir[:, k]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGB")


def fbm_noise(h, w, octaves=4, seed=42):
    rng = np.random.default_rng(seed)
    acc = np.zeros((h, w), dtype=np.float32)
    amp = 1.0
    norm = 0.0
    for o in range(octaves):
        sh = max(2, h // (2 ** (octaves - o + 1)))
        sw = max(2, w // (2 ** (octaves - o + 1)))
        grid = rng.random((sh, sw), dtype=np.float32)
        im = Image.fromarray((grid * 255).astype(np.uint8), "L").resize((w, h), Image.Resampling.BICUBIC)
        acc += (np.array(im, dtype=np.float32) / 255.0) * amp
        norm += amp
        amp *= 0.5
    return acc / norm


def paint_cloud_world_bg(w=640, h=240):
    """Digital gouache painting: Toad Story soaring beanstalk & cloud castle."""
    y_grad = np.linspace(0, 1, h)[:, None]
    top = np.array([22, 102, 212], dtype=np.float32)
    mid = np.array([82, 182, 250], dtype=np.float32)
    bot = np.array([220, 246, 255], dtype=np.float32)
    sky = np.where(y_grad < 0.55,
                   top + (mid - top) * (y_grad / 0.55),
                   mid + (bot - mid) * ((y_grad - 0.55) / 0.45))
    sky = np.repeat(sky[:, None, :], w, axis=1)
    # Soft sunlit radial glow
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.sqrt(((xx - w * 0.72) / 1.3) ** 2 + (yy - h * 0.25) ** 2)
    glow = np.exp(-(dist / 130.0) ** 2)[:, :, None]
    sky = sky * (1 - glow * 0.45) + np.array([255, 250, 210]) * (glow * 0.45)
    # Subtle cloud haze
    n = fbm_noise(h, w, 4, seed=7)
    sky += (n[:, :, None] - 0.5) * 18
    img = Image.fromarray(np.clip(sky, 0, 255).astype(np.uint8), "RGB").convert("RGBA")

    # Diagonal golden rays
    rays = Image.new("RGBA", (w, h), TRANSP)
    rd = ImageDraw.Draw(rays)
    for rx in (360, 420, 480, 520):
        rd.polygon([(rx, 0), (rx + 28, 0), (rx - 140, h), (rx - 190, h)], fill=(255, 252, 210, 32))
    img = Image.alpha_composite(img, rays.filter(ImageFilter.GaussianBlur(8)))

    # Far layered volumetric clouds
    cl = Image.new("RGBA", (w, h), TRANSP)
    cd = ImageDraw.Draw(cl)
    for (cx, cy, rx, ry) in [(70, 148, 86, 40), (195, 134, 96, 48), (340, 152, 108, 44),
                             (490, 128, 98, 52), (600, 150, 82, 38), (120, 185, 130, 52), (410, 190, 145, 56)]:
        cd.ellipse([cx - rx, cy - ry + 6, cx + rx, cy + ry + 6], fill=(166, 206, 240, 235))
        cd.ellipse([cx - rx + 4, cy - ry, cx + rx - 4, cy + ry - 4], fill=(235, 247, 255, 250))
        cd.ellipse([cx - rx * 0.7, cy - ry * 0.9, cx + rx * 0.5, cy], fill=(255, 255, 255, 255))
    img = Image.alpha_composite(img, cl.filter(ImageFilter.GaussianBlur(2.2)))

    # Soaring floating rock islands & medieval stone castles
    cast = Image.new("RGBA", (w, h), TRANSP)
    kd = ImageDraw.Draw(cast)
    for (ix, iy, sc) in [(175, 118, 1.0), (470, 104, 1.15)]:
        # Floating rock underside
        kd.polygon([(ix - int(46 * sc), iy), (ix + int(46 * sc), iy),
                    (ix + int(16 * sc), iy + int(56 * sc)), (ix - int(18 * sc), iy + int(46 * sc))], fill=(92, 108, 142, 240))
        kd.polygon([(ix - int(46 * sc), iy), (ix, iy + int(12 * sc)),
                    (ix - int(18 * sc), iy + int(46 * sc))], fill=(122, 142, 178, 240))
        kd.ellipse([ix - int(48 * sc), iy - int(10 * sc), ix + int(48 * sc), iy + int(10 * sc)], fill=(64, 168, 72, 255))
        kd.ellipse([ix - int(44 * sc), iy - int(10 * sc), ix + int(40 * sc), iy + int(2 * sc)], fill=(126, 224, 96, 255))
        # Castle towers
        kd.rectangle([ix - int(26 * sc), iy - int(48 * sc), ix + int(26 * sc), iy - 2], fill=(176, 194, 222, 255))
        kd.rectangle([ix - int(12 * sc), iy - int(72 * sc), ix + int(12 * sc), iy - 2], fill=(198, 214, 238, 255))
        kd.polygon([(ix - int(16 * sc), iy - int(70 * sc)), (ix, iy - int(100 * sc)), (ix + int(16 * sc), iy - int(70 * sc))], fill=(214, 72, 92, 255))
        kd.polygon([(ix - int(32 * sc), iy - int(46 * sc)), (ix - int(20 * sc), iy - int(68 * sc)), (ix - int(8 * sc), iy - int(46 * sc))], fill=(62, 118, 206, 255))
        kd.polygon([(ix + int(8 * sc), iy - int(46 * sc)), (ix + int(20 * sc), iy - int(68 * sc)), (ix + int(32 * sc), iy - int(46 * sc))], fill=(62, 118, 206, 255))
        # Warm lit windows
        for wx, wy in ((-4, -56), (2, -56), (-18, -32), (14, -32)):
            kd.rectangle([ix + int(wx * sc), iy + int(wy * sc), ix + int((wx + 5) * sc), iy + int((wy + 9) * sc)], fill=(255, 232, 128, 255))
    img = Image.alpha_composite(img, cast.filter(ImageFilter.GaussianBlur(0.6)))

    # Giant twisting emerald beanstalk vines sweeping up the sides
    vine = Image.new("RGBA", (w, h), TRANSP)
    vd = ImageDraw.Draw(vine)
    for bx in (54, 326, 588):
        for y in range(0, h, 3):
            ox = int(math.sin(y * 0.032 + bx) * 20)
            vd.ellipse([bx + ox - 14, y - 5, bx + ox + 14, y + 7], fill=(28, 108, 42, 255))
            vd.ellipse([bx + ox - 9, y - 5, bx + ox + 7, y + 6], fill=(66, 186, 72, 255))
            vd.ellipse([bx + ox - 7, y - 4, bx + ox - 1, y + 5], fill=(150, 238, 108, 255))
        # Broad painted leaves
        for ly, side in ((58, -1), (112, 1), (168, -1), (205, 1)):
            ox = int(math.sin(ly * 0.032 + bx) * 20)
            lx = bx + ox + side * 34
            vd.ellipse([lx - 32, ly - 12, lx + 32, ly + 12], fill=(38, 148, 52, 245))
            vd.ellipse([lx - 26, ly - 10, lx + 24, ly + 6], fill=(116, 224, 88, 245))
            vd.line([bx + ox, ly, lx + side * 22, ly - 2], fill=(186, 255, 138, 255), width=2)
    img = Image.alpha_composite(img, vine)

    # Soft mist ribbon at bottom
    mist = Image.new("RGBA", (w, h), TRANSP)
    md = ImageDraw.Draw(mist)
    for mx in range(-40, w + 80, 95):
        md.ellipse([mx - 70, 188, mx + 70, 260], fill=(242, 252, 255, 180))
    img = Image.alpha_composite(img, mist.filter(ImageFilter.GaussianBlur(10)))
    return img.convert("RGB")


def paint_olympus_bg(w=640, h=240):
    """Digital gouache painting: Olympus Maximus stormy marble citadel."""
    y_grad = np.linspace(0, 1, h)[:, None]
    c0 = np.array([16, 12, 46], dtype=np.float32)
    c1 = np.array([74, 28, 88], dtype=np.float32)
    c2 = np.array([218, 76, 48], dtype=np.float32)
    sky = np.where(y_grad < 0.55,
                   c0 + (c1 - c0) * (y_grad / 0.55),
                   c1 + (c2 - c1) * ((y_grad - 0.55) / 0.45))
    sky = np.repeat(sky[:, None, :], w, axis=1)
    # Dramatic storm clouds via fbm
    n = fbm_noise(h, w, 5, seed=19)
    cloud_mask = np.clip((n - 0.42) * 2.2, 0, 1) * np.clip(1.0 - y_grad * 0.9, 0, 1)
    sky = sky * (1 - cloud_mask[:, :, None] * 0.45) + np.array([32, 18, 62]) * (cloud_mask[:, :, None] * 0.45)
    # Molten horizon glow
    yy, xx = np.mgrid[0:h, 0:w]
    d = np.sqrt(((xx - w * 0.5) / 2.2) ** 2 + (yy - h * 0.72) ** 2)
    bloom = np.exp(-(d / 110.0) ** 2)[:, :, None]
    sky = sky + np.array([255, 162, 60]) * (bloom * 0.55)
    img = Image.fromarray(np.clip(sky, 0, 255).astype(np.uint8), "RGB").convert("RGBA")

    # Distant lightning forks
    bolt = Image.new("RGBA", (w, h), TRANSP)
    bd = ImageDraw.Draw(bolt)
    for pts in [
        [(130, 0), (146, 40), (132, 72), (154, 128)],
        [(508, 0), (492, 46), (512, 82), (488, 132)],
    ]:
        bd.line(pts, fill=(195, 224, 255, 160), width=5)
        bd.line(pts, fill=(255, 255, 255, 240), width=2)
    img = Image.alpha_composite(img, bolt.filter(ImageFilter.GaussianBlur(1.5)))

    # Layered dramatic mountain ridges + Parthenon temple silhouette
    mtn = Image.new("RGBA", (w, h), TRANSP)
    md = ImageDraw.Draw(mtn)
    md.polygon([(0, h), (0, 152), (82, 86), (170, 138), (275, 76), (390, 132), (495, 70), (580, 126), (w, 108), (w, h)],
               fill=(40, 22, 62, 245))
    # Rim highlights
    md.line([(0, 152), (82, 86), (170, 138), (275, 76), (390, 132), (495, 70), (580, 126), (w, 108)],
            fill=(255, 134, 82, 160), width=2)
    # Grand Greek temple on central peak
    tx, ty = 266, 78
    md.polygon([(tx - 48, ty + 18), (tx + 54, ty - 6), (tx + 156, ty + 18)], fill=(120, 96, 138, 255))
    md.polygon([(tx - 48, ty + 18), (tx + 54, ty - 6), (tx + 156, ty + 18)], outline=(255, 188, 106, 200), width=2)
    md.rectangle([tx - 44, ty + 18, tx + 152, ty + 28], fill=(166, 146, 182, 255))
    for cx in range(tx - 36, tx + 148, 22):
        md.rectangle([cx, ty + 28, cx + 11, ty + 96], fill=(142, 126, 162, 255))
        md.rectangle([cx + 1, ty + 28, cx + 4, ty + 96], fill=(235, 198, 174, 210))
    img = Image.alpha_composite(img, mtn)

    # Foreground marble ruins & glowing ember braziers
    fg = Image.new("RGBA", (w, h), TRANSP)
    fd = ImageDraw.Draw(fg)
    for cx, ch in ((48, 126), (146, 86), (470, 118), (586, 98)):
        fd.rectangle([cx, h - ch, cx + 24, h], fill=(56, 46, 74, 255))
        fd.rectangle([cx + 3, h - ch, cx + 9, h], fill=(118, 104, 144, 255))
        fd.rectangle([cx - 5, h - ch, cx + 29, h - ch + 10], fill=(144, 128, 168, 255))
        fd.line([cx - 5, h - ch, cx + 29, h - ch], fill=(255, 196, 104, 230), width=2)
    for bx in (110, 220, 418, 535):
        fd.rectangle([bx - 8, 192, bx + 8, h], fill=(42, 32, 54, 255))
        fd.polygon([(bx - 16, 192), (bx + 16, 192), (bx + 10, 206), (bx - 10, 206)], fill=(194, 138, 42, 255))
        fd.ellipse([bx - 16, 164, bx + 16, 198], fill=(255, 118, 28, 190))
        fd.ellipse([bx - 9, 172, bx + 9, 192], fill=(255, 240, 138, 255))
    img = Image.alpha_composite(img, fg)

    # Floating glowing embers
    em = Image.new("RGBA", (w, h), TRANSP)
    ed = ImageDraw.Draw(em)
    rng = np.random.default_rng(77)
    for _ in range(42):
        ex, ey = int(rng.integers(0, w)), int(rng.integers(20, h - 10))
        er = int(rng.integers(2, 5))
        ed.ellipse([ex - er, ey - er, ex + er, ey + er], fill=(255, 186, 68, 210))
    img = Image.alpha_composite(img, em.filter(ImageFilter.GaussianBlur(1.2)))
    return img.convert("RGB")


# ---------------------------------------------------------------------------
# 4x Supersampled Smooth Cel-Shaded Sprite Helpers
# ---------------------------------------------------------------------------
def ss_canvas(w, h):
    return Image.new("RGBA", (w * SS, h * SS), TRANSP)


def finish_ss(img, target_w, target_h, outline_px=3):
    """Smooth anti-aliased ink outline at high-res, then Lanczos downsample (zero blocky pixels!)."""
    w, h = img.size
    arr = np.array(img, dtype=np.uint8)
    alpha = arr[:, :, 3]
    # Soft circular dilation for smooth ink outline
    a_im = Image.fromarray(alpha, "L").filter(ImageFilter.MaxFilter(outline_px * 2 + 1))
    out_arr = np.zeros_like(arr)
    mask = np.array(a_im) > 100
    out_arr[mask, 0] = INK[0]
    out_arr[mask, 1] = INK[1]
    out_arr[mask, 2] = INK[2]
    out_arr[mask, 3] = np.array(a_im)[mask]
    outline = Image.fromarray(out_arr, "RGBA")
    comp = Image.alpha_composite(outline, img)
    return comp.resize((target_w, target_h), Image.Resampling.LANCZOS)


def se(d, cx, cy, rx, ry, fill):
    d.ellipse([(cx - rx) * SS, (cy - ry) * SS, (cx + rx) * SS, (cy + ry) * SS], fill=fill)


def sp(d, pts, fill):
    d.polygon([(x * SS, y * SS) for x, y in pts], fill=fill)


def sr(d, x, y, w, h, fill, rad=0):
    if rad > 0:
        d.rounded_rectangle([x * SS, y * SS, (x + w) * SS, (y + h) * SS], radius=rad * SS, fill=fill)
    else:
        d.rectangle([x * SS, y * SS, (x + w) * SS, (y + h) * SS], fill=fill)


def sl(d, p1, p2, fill, w=1.5):
    d.line([(p1[0] * SS, p1[1] * SS), (p2[0] * SS, p2[1] * SS)], fill=fill, width=max(1, int(w * SS)))


def sball(d, cx, cy, rx, ry, base, dark, light):
    se(d, cx, cy, rx, ry, dark)
    se(d, cx - rx * 0.06, cy - ry * 0.09, rx * 0.88, ry * 0.86, base)
    se(d, cx - rx * 0.25, cy - ry * 0.30, rx * 0.44, ry * 0.36, light)


HERO_POSES = ["idle0", "idle1", "run0", "run1", "run2", "run3",
              "jump", "fall", "spin", "glide0", "glide1", "punch", "crouch", "hurt"]


def draw_hero_ss(kind, pose):
    w, h = 28, 32
    img = ss_canvas(w, h)
    d = ImageDraw.Draw(img)

    bob = 0
    fl, fr = (9.5, 27), (18.5, 27)
    hl, hr = (4.2, 19), (23.5, 18.5)
    scarf = 0
    glide = pose in ("glide0", "glide1")
    spin = pose == "spin"
    punch = pose == "punch"
    crouch = pose == "crouch"
    hurt = pose == "hurt"

    if pose == "idle1": bob = 1.0; hl = (4.2, 20); hr = (23.5, 19.5); scarf = 1.2
    elif pose == "run0": bob = -1.2; fl = (6, 25); fr = (21.5, 26.5); hl = (5, 15.5); hr = (22.5, 21.5); scarf = 2.4
    elif pose == "run1": bob = 0.8; fl = (11.5, 27.5); fr = (16.5, 25.2); hl = (8, 19); hr = (20.5, 17); scarf = 3.0
    elif pose == "run2": bob = -1.2; fl = (21, 25); fr = (6.5, 26.5); hl = (22.5, 15.5); hr = (5, 21.5); scarf = 2.0
    elif pose == "run3": bob = 0.8; fl = (16.5, 27.5); fr = (11.5, 25.2); hl = (20, 19); hr = (8, 17); scarf = 1.0
    elif pose == "jump": bob = -2.2; fl = (8.5, 24); fr = (19.5, 22.5); hl = (4, 12); hr = (23.5, 11); scarf = 3.2
    elif pose == "fall": bob = -0.8; fl = (9.5, 28); fr = (18.5, 28); hl = (3.5, 10); hr = (24.5, 10); scarf = -2.2
    elif spin: bob = 0; fl = (11, 24); fr = (17, 25); hl = (3, 18); hr = (25, 18); scarf = 2.8
    elif glide: bob = 0.6; hl = (3.2, 15.5); hr = (24.5, 15.5); scarf = 2.2 if pose == "glide0" else -1.4
    elif punch: bob = 0.8; fl = (6.5, 27); fr = (18.5, 26.5); hl = (3, 19); hr = (25.2, 16.5); scarf = 3.2
    elif crouch: bob = 4.6; hl = (4, 23); hr = (24, 23); scarf = 2.0
    elif hurt: bob = -1.2; fl = (7, 25); fr = (21, 25); hl = (3.5, 13); hr = (24.5, 12); scarf = -2.2

    white = hex_rgba("#FFFFFF")
    grey = hex_rgba("#CBD5E1")

    if kind == "rayman":
        # Flowing red scarf ribbon
        sp(d, [(10, 14 + bob), (2.5, 13 + bob + scarf), (0.8, 17.5 + bob + scarf), (5.5, 19.5 + bob), (10, 17.5 + bob)], hex_rgba("#9E1824"))
        sp(d, [(10, 14.3 + bob), (2.8, 14 + bob + scarf), (1.8, 16.5 + bob + scarf), (10, 16.5 + bob)], hex_rgba("#EA2E34"))
        sp(d, [(7.5, 14.5 + bob), (4, 14.2 + bob + scarf), (5, 15.4 + bob)], hex_rgba("#FF7B64"))
        # Yellow floating sneakers
        for fx, fy in (fl, fr):
            se(d, fx, fy, 4.1, 2.5, hex_rgba("#C47C00"))
            se(d, fx + 0.3, fy - 0.5, 3.7, 2.0, hex_rgba("#FFD229"))
            se(d, fx - 0.6, fy - 1.1, 2.0, 0.9, hex_rgba("#FFF5A6"))
            sr(d, fx - 3.3, fy + 1.4, 6.8, 1.3, white, 0.5)
        # Purple limbless hoodie with white ring
        sball(d, 13.5, 18.5 + (bob if not crouch else bob - 1), 6.0, 4.8 if not crouch else 3.7,
              hex_rgba("#763CC4"), hex_rgba("#401B76"), hex_rgba("#A876EC"))
        se(d, 15.6, 18.8 + (bob if not crouch else bob - 1), 2.7, 2.5, white)
        se(d, 15.6, 18.8 + (bob if not crouch else bob - 1), 1.15, 1.05, hex_rgba("#763CC4"))
        # Crimson collar
        sball(d, 13.5, 14.2 + bob, 6.2, 2.2, hex_rgba("#EA2E34"), hex_rgba("#9E1824"), hex_rgba("#FF7D68"))
        # Back detached glove
        sball(d, hl[0], hl[1], 2.9, 2.6, white, grey, white)
        # Smooth head & expressive eyes + iconic big nose
        hx, hy = 13.8, 10.2 + bob
        sball(d, hx, hy, 5.1, 4.3, hex_rgba("#F8C291"), hex_rgba("#D68C58"), hex_rgba("#FFE5CB"))
        if hurt:
            sl(d, (hx - 0.3, hy - 2.0), (hx + 2.0, hy + 0.1), INK, 1.0)
            sl(d, (hx + 2.0, hy - 2.0), (hx - 0.3, hy + 0.1), INK, 1.0)
        else:
            se(d, hx + 0.5, hy - 0.9, 2.0, 2.5, white)
            se(d, hx + 3.0, hy - 0.8, 1.65, 2.2, white)
            se(d, hx + 1.1, hy - 0.9, 0.75, 1.1, INK)
            se(d, hx + 3.3, hy - 0.8, 0.65, 0.95, INK)
            se(d, hx + 0.9, hy - 1.4, 0.35, 0.35, white)
            se(d, hx + 3.1, hy - 1.3, 0.3, 0.3, white)
        sball(d, hx + 4.9, hy + 1.1, 3.0, 2.2, hex_rgba("#F8C291"), hex_rgba("#D88E5A"), hex_rgba("#FFE8CE"))
        d.arc([(hx - 0.4) * SS, (hy + 1.1) * SS, (hx + 4.2) * SS, (hy + 3.4) * SS], 10, 170, fill=INK, width=SS)
        # Iconic swept golden banana hair / spinning blades
        if glide or spin:
            rx = 12.2 if (pose == "glide0" or spin) else 10.4
            se(d, 13.5, 4.0 + bob, rx, 2.3, hex_rgba("#C47A0E"))
            se(d, 13.5, 3.6 + bob, rx - 0.7, 1.7, hex_rgba("#FBC024"))
            se(d, 8.8, 3.2 + bob, 4.8, 1.0, hex_rgba("#FFF5A6"))
            se(d, 18.8, 3.4 + bob, 4.2, 0.9, white)
            se(d, 13.5, 5.7 + bob, 3.8, 1.5, hex_rgba("#FBC024"))
        else:
            sp(d, [(13, 6.2 + bob), (5.5, 7.2 + bob), (1.8, 3.6 + bob), (4.2, 0.9 + bob), (10.5, 2.2 + bob), (14, 4.4 + bob)], hex_rgba("#C47A0E"))
            sp(d, [(12.2, 5.8 + bob), (6.0, 6.4 + bob), (2.8, 3.8 + bob), (5.0, 1.8 + bob), (10.2, 2.8 + bob), (13.2, 4.6 + bob)], hex_rgba("#FBC024"))
            sp(d, [(11, 5.0 + bob), (15.2, 0.3 + bob), (21.2, 2.0 + bob), (18.2, 6.0 + bob), (13.2, 6.5 + bob)], hex_rgba("#C47A0E"))
            sp(d, [(12, 4.8 + bob), (15.6, 1.3 + bob), (20.0, 2.5 + bob), (17.5, 5.4 + bob)], hex_rgba("#FBC024"))
            sp(d, [(14.2, 3.8 + bob), (16.2, 1.9 + bob), (18.5, 2.7 + bob)], hex_rgba("#FFF5A6"))
        # Front detached glove
        gr = 3.5 if punch else 2.85
        sball(d, hr[0], hr[1], gr, gr * 0.88, white, grey, white)
        if punch:
            sr(d, hr[0] - 5.5, hr[1] - 1.2, 3.5, 2.4, hex_rgba("#FFF27A"), 1)

    elif kind == "globox":
        for fx, fy in (fl, fr):
            sball(d, fx, fy, 4.3, 2.4, hex_rgba("#2994E8"), hex_rgba("#125EA8"), hex_rgba("#76C8FF"))
        by = 19 + bob
        sball(d, 13.5, by, 8.6 if not crouch else 9.4, 7.6 if not crouch else 5.8,
              hex_rgba("#2994E8"), hex_rgba("#125EA8"), hex_rgba("#76C8FF"))
        se(d, 7.8, by - 2, 1.8, 1.5, hex_rgba("#0E3E78"))
        se(d, 15.2, by + 1.0, 5.0, 5.0 if not crouch else 3.6, hex_rgba("#B6DDF5"))
        se(d, 15.4, by + 0.5, 4.2, 4.2 if not crouch else 3.0, hex_rgba("#F0FAFF"))
        sr(d, 6.2, by + 3.2, 14.6, 1.9, hex_rgba("#E02E38"), 0.8)
        hy = 10.5 + bob
        sball(d, 14, hy + 1.3, 6.2, 4.5, hex_rgba("#2994E8"), hex_rgba("#125EA8"), hex_rgba("#76C8FF"))
        se(d, 16.5, hy + 3.2, 3.6, 1.8, INK)
        se(d, 16.8, hy + 3.8, 2.2, 0.9, hex_rgba("#F46E7D"))
        for ex, ey in ((11.7, hy - 2.2), (16.3, hy - 2.4)):
            se(d, ex, ey, 2.6, 2.6, hex_rgba("#125EA8"))
            se(d, ex, ey, 2.2, 2.2, white)
            se(d, ex + 0.5, ey, 0.75, 0.95, INK)
            se(d, ex + 0.3, ey - 0.5, 0.3, 0.3, white)
        if glide or spin:
            se(d, 2.8, 12.5 + bob, 4.0, 2.0, hex_rgba("#76C8FF"))
            se(d, 25.0, 12.5 + bob, 4.0, 2.0, hex_rgba("#76C8FF"))
        sball(d, hl[0], hl[1], 2.7, 2.4, hex_rgba("#2994E8"), hex_rgba("#125EA8"), hex_rgba("#76C8FF"))
        sball(d, hr[0], hr[1], 3.5 if punch else 2.7, 3.0 if punch else 2.4, hex_rgba("#2994E8"), hex_rgba("#125EA8"), hex_rgba("#76C8FF"))

    elif kind == "barbara":
        if glide or spin:
            sp(d, [(13, 12 + bob), (1, 10 + bob), (3, 19 + bob), (12, 18 + bob)], hex_rgba("#E84D24"))
            sp(d, [(14, 12 + bob), (26.5, 10 + bob), (24.5, 19 + bob), (15, 18 + bob)], hex_rgba("#E84D24"))
        else:
            sp(d, [(9, 10 + bob), (2.5, 17.5 + bob), (6, 20.5 + bob), (11, 14 + bob)], hex_rgba("#A82A14"))
            sp(d, [(9, 10 + bob), (3.8, 16.5 + bob), (6.2, 18.8 + bob), (11, 13.5 + bob)], hex_rgba("#E84D24"))
        for fx, fy in (fl, fr):
            sball(d, fx, fy, 3.6, 2.5, hex_rgba("#85522E"), hex_rgba("#52311A"), hex_rgba("#B4764A"))
        ty = 19 + bob
        sball(d, 13.5, ty, 6.2, 5.2 if not crouch else 4.0, hex_rgba("#2E997E"), hex_rgba("#1C5E4E"), hex_rgba("#68D6B6"))
        se(d, 13.5, ty - 3.5, 6.2, 1.9, hex_rgba("#F2ECE0"))
        sr(d, 7.8, ty + 1.5, 11.4, 1.9, hex_rgba("#52311A"), 0.5)
        sr(d, 12.2, ty + 0.9, 3.6, 3.0, hex_rgba("#F7C42C"), 0.5)
        hy = 10.5 + bob
        sball(d, 14, hy, 5.0, 4.2, hex_rgba("#F8C291"), hex_rgba("#D68C58"), hex_rgba("#FFE5CB"))
        se(d, 13.3, hy - 0.5, 1.55, 1.95, white); se(d, 16.6, hy - 0.5, 1.55, 1.95, white)
        se(d, 13.6, hy - 0.5, 0.6, 0.85, INK); se(d, 16.9, hy - 0.5, 0.6, 0.85, INK)
        sl(d, (13, hy + 2.5), (17, hy + 2.2), INK, 0.9)
        sball(d, 13.5, hy - 3.4, 6.1, 3.1, hex_rgba("#8A9AB8"), hex_rgba("#526078"), hex_rgba("#DAE6F7"))
        sr(d, 7.2, hy - 2.6, 12.6, 1.5, hex_rgba("#F7C42C"), 0.5)
        sp(d, [(7.2, hy - 3), (2.5, hy - 8.5), (6.0, hy - 6.0), (9.0, hy - 4)], hex_rgba("#FFF2C9"))
        sp(d, [(19.8, hy - 3), (24.5, hy - 8.5), (21.0, hy - 6.0), (18.0, hy - 4)], hex_rgba("#FFF2C9"))
        # Viking axe
        sl(d, (hr[0] - 1, hr[1] + 4), (hr[0] + 1, hr[1] - 6), hex_rgba("#85522E"), 1.6)
        sp(d, [(hr[0], hr[1] - 5.5), (hr[0] + 5.2, hr[1] - 7.5), (hr[0] + 5.5, hr[1] + 0.5), (hr[0] + 0.5, hr[1] - 1.5)], hex_rgba("#DCE8F8"))
        se(d, hl[0], hl[1], 2.2, 2.0, hex_rgba("#F8C291"))
        se(d, hr[0], hr[1], 2.2, 2.0, hex_rgba("#F8C291"))

    else:  # Grand Minimus (Teensy)
        for fx, fy in (fl, fr):
            sball(d, fx, fy, 3.1, 2.0, hex_rgba("#FFD22A"), hex_rgba("#B87A08"), hex_rgba("#FFF5A0"))
        ty = 20 + bob
        sp(d, [(9, ty - 4), (18, ty - 4), (21.5, ty + 6.2), (5.5, ty + 6.2)], hex_rgba("#1A3C8A"))
        sp(d, [(10, ty - 3.8), (17, ty - 3.8), (19.8, ty + 5.2), (7.2, ty + 5.2)], hex_rgba("#3068D8"))
        sp(d, [(10.5, ty - 3.2), (14, ty - 3.2), (13.2, ty + 4.2), (8.8, ty + 4.2)], hex_rgba("#6BA3FF"))
        sr(d, 6.8, ty + 4.0, 13.4, 2.0, hex_rgba("#FFD22A"), 0.5)
        se(d, 13.5, ty - 4.0, 5.2, 1.8, hex_rgba("#FFD22A"))
        if glide or spin:
            se(d, 13.5, ty + 7.0, 9.5, 2.6, hex_rgba("#7AE7FF", 210))
            se(d, 13.5, ty + 7.0, 6.2, 1.5, white)
        hy = 12 + bob
        sball(d, 12.5, hy, 4.9, 4.2, hex_rgba("#6EA8E8"), hex_rgba("#3868A8"), hex_rgba("#AED8FF"))
        sball(d, 18.2, hy + 1.0, 4.3, 2.4, hex_rgba("#6EA8E8"), hex_rgba("#3868A8"), hex_rgba("#AED8FF"))
        se(d, 13.8, hy - 1.0, 1.8, 2.2, white)
        se(d, 14.3, hy - 0.9, 0.7, 0.95, INK)
        sp(d, [(8, hy - 3), (7, hy - 10), (11, hy - 6), (13.2, hy - 11), (15.2, hy - 6), (18, hy - 9.2), (17, hy - 3)], hex_rgba("#B87A08"))
        sp(d, [(8.5, hy - 3.4), (7.8, hy - 8.8), (11, hy - 5.4), (13.2, hy - 9.6), (15.2, hy - 5.4), (17.2, hy - 7.8), (16.5, hy - 3.4)], hex_rgba("#FFD22A"))
        se(d, 13.0, hy - 4.5, 1.2, 1.2, hex_rgba("#F2385A"))
        se(d, hl[0], hl[1], 2.2, 2.0, hex_rgba("#6EA8E8"))
        if punch:
            se(d, hr[0], hr[1], 4.0, 4.0, hex_rgba("#52E8FF"))
            se(d, hr[0], hr[1], 2.2, 2.2, white)
        else:
            se(d, hr[0], hr[1], 2.2, 2.0, hex_rgba("#6EA8E8"))

    return img


def draw_sprite_ss(name):
    if name.startswith("atk_"):
        img = ss_canvas(16, 14); d = ImageDraw.Draw(img)
        if name == "atk_rayman_fist":
            sball(d, 9, 7, 5.8, 4.8, hex_rgba("#FFFFFF"), hex_rgba("#CBD5E1"), hex_rgba("#FFFFFF"))
            sr(d, 1, 4.8, 4.2, 4.2, hex_rgba("#FFD229"), 1.0)
        elif name == "atk_globox_slap":
            sball(d, 8, 7, 6.2, 5.2, hex_rgba("#2994E8"), hex_rgba("#125EA8"), hex_rgba("#76C8FF"))
        elif name == "atk_barbara_axe":
            sl(d, (2, 11), (11, 2), hex_rgba("#85522E"), 2.0)
            sp(d, [(7, 2), (14.5, 1), (14.5, 9.5), (8.2, 7.2)], hex_rgba("#D6E4F5"))
        else:
            se(d, 8, 7, 6.0, 5.5, hex_rgba("#2D8BFF"))
            se(d, 8, 7, 4.2, 3.8, hex_rgba("#7AF2FF"))
            se(d, 8, 7, 2.2, 2.0, hex_rgba("#FFFFFF"))
        return img, 16, 14

    if name.startswith("murfy_"):
        f = int(name[-1])
        img = ss_canvas(20, 18); d = ImageDraw.Draw(img)
        wy = 2 if f == 0 else 6
        se(d, 6, wy + 3, 4.8, 2.6, hex_rgba("#D6FAFF"))
        se(d, 14, wy + 3, 4.8, 2.6, hex_rgba("#FFFFFF"))
        sball(d, 10, 10, 5.2, 4.8, hex_rgba("#52D63A"), hex_rgba("#2B8A1E"), hex_rgba("#A8FF7E"))
        se(d, 8.2, 9.2, 1.8, 2.2, hex_rgba("#FFE84D"))
        se(d, 11.8, 9.2, 1.8, 2.2, hex_rgba("#FFE84D"))
        se(d, 8.5, 9.2, 0.7, 1.0, INK); se(d, 11.5, 9.2, 0.7, 1.0, INK)
        sl(d, (8, 5), (5.5, 2), hex_rgba("#2B8A1E"), 1.0); sl(d, (12, 5), (14.5, 2), hex_rgba("#2B8A1E"), 1.0)
        se(d, 5.5, 2, 1.3, 1.3, hex_rgba("#FF4E50")); se(d, 14.5, 2, 1.3, 1.3, hex_rgba("#FF4E50"))
        return img, 20, 18

    if name.startswith("lum_"):
        kind = name[4]; f = int(name[-1])
        sz = 16 if kind == "p" else 14
        img = ss_canvas(sz, sz); d = ImageDraw.Draw(img)
        cx = cy = sz / 2
        wy = -1.8 if f == 0 else 1.2
        se(d, cx - 4.6, cy + wy, 2.8, 1.8, hex_rgba("#FFFFFF"))
        se(d, cx + 4.6, cy + wy, 2.8, 1.8, hex_rgba("#FFFFFF"))
        if kind == "y":
            sball(d, cx, cy + 0.4, 4.3, 4.1, hex_rgba("#FFD928"), hex_rgba("#E08A00"), hex_rgba("#FFFAD0"))
        else:
            sball(d, cx, cy + 0.4, 4.8, 4.6, hex_rgba("#E03CFF"), hex_rgba("#7A1EA8"), hex_rgba("#FFC4FF"))
            sp(d, [(cx - 3, cy - 3), (cx - 3.2, cy - 7), (cx, cy - 4.8), (cx + 3.2, cy - 7), (cx + 3, cy - 3)], hex_rgba("#FFD22A"))
        se(d, cx - 1.5, cy + 0.5, 0.7, 0.9, INK); se(d, cx + 1.5, cy + 0.5, 0.7, 0.9, INK)
        return img, sz, sz

    if name in ("cage_intact", "cage_broken"):
        img = ss_canvas(28, 28); d = ImageDraw.Draw(img)
        if name == "cage_broken":
            sr(d, 3, 21, 22, 5, hex_rgba("#6E3D19"), 1)
            sr(d, 4, 21, 20, 3, hex_rgba("#B06D32"), 1)
            sp(d, [(4, 21), (8, 14), (10, 21)], hex_rgba("#8A9AB8"))
            sp(d, [(20, 21), (22, 13), (24, 21)], hex_rgba("#8A9AB8"))
            se(d, 15, 22, 2.2, 2.2, hex_rgba("#FFD22A"))
            return img, 28, 28
        se(d, 14, 2.2, 2.6, 2.0, hex_rgba("#8A9AB8"))
        sr(d, 4, 5, 20, 4, hex_rgba("#3D465C"), 1)
        sr(d, 5, 5, 18, 2, hex_rgba("#AAB4CC"), 1)
        sr(d, 4, 22, 20, 4, hex_rgba("#6E3D19"), 1)
        sr(d, 6, 9, 16, 13, hex_rgba("#1A1628"))
        sball(d, 14, 16, 4.5, 4.2, hex_rgba("#5AA2F0"), hex_rgba("#2A62D0"), hex_rgba("#9ECEFF"))
        se(d, 13, 15, 1.3, 1.5, hex_rgba("#FFFFFF")); se(d, 15.8, 15, 1.3, 1.5, hex_rgba("#FFFFFF"))
        se(d, 13.2, 15, 0.5, 0.7, INK); se(d, 16, 15, 0.5, 0.7, INK)
        sp(d, [(11, 12), (11, 9), (14, 11), (16.5, 9), (16.5, 12)], hex_rgba("#FFD22A"))
        for bx in (6, 11, 16, 20):
            sr(d, bx, 9, 2, 13, hex_rgba("#8A9AB8"))
        sr(d, 12, 18, 4.5, 4.5, hex_rgba("#FFD22A"), 0.8)
        return img, 28, 28

    if name.startswith("teensy_free_"):
        f = int(name[-1]); by = 0 if f == 0 else -2
        img = ss_canvas(18, 24); d = ImageDraw.Draw(img)
        sball(d, 9, 16 + by, 4.5, 5.2, hex_rgba("#4E8DF0"), hex_rgba("#2A62D0"), hex_rgba("#8CC2FF"))
        sball(d, 9, 9 + by, 3.8, 3.4, hex_rgba("#76B4FF"), hex_rgba("#4078C8"), hex_rgba("#C2E4FF"))
        sball(d, 12.8, 9.5 + by, 2.2, 1.3, hex_rgba("#98CCFF"), hex_rgba("#5A90D8"), hex_rgba("#FFFFFF"))
        sp(d, [(6, 6 + by), (5.8, 2 + by), (9, 4 + by), (11, 1 + by), (12.2, 6 + by)], hex_rgba("#FFD22A"))
        se(d, 3.2, 9 + by - f * 2, 1.8, 1.8, hex_rgba("#76B4FF"))
        se(d, 14.8, 9 + by - f * 2, 1.8, 1.8, hex_rgba("#76B4FF"))
        return img, 18, 24

    if name.startswith("livid_"):
        img = ss_canvas(26, 28); d = ImageDraw.Draw(img)
        if name == "livid_ko":
            sball(d, 13, 18, 8.5, 5.5, hex_rgba("#64B02E"), hex_rgba("#386E1A"), hex_rgba("#A2E05E"))
            sball(d, 13, 14.5, 7.0, 3.0, hex_rgba("#8A9AB8"), hex_rgba("#444D5E"), hex_rgba("#D6E4F5"))
            sl(d, (9, 16.5), (11.5, 19), INK, 1.0); sl(d, (11.5, 16.5), (9, 19), INK, 1.0)
            sl(d, (15, 16.5), (17.5, 19), INK, 1.0); sl(d, (17.5, 16.5), (15, 19), INK, 1.0)
            return img, 26, 28
        f = int(name[-1]); bob = f
        sr(d, 8 + f * 2, 21, 3.5, 5.5, hex_rgba("#386E1A"), 1)
        sr(d, 18 - f * 2, 21, 3.5, 5.5, hex_rgba("#386E1A"), 1)
        sball(d, 13, 16 + bob, 6.8, 6.2, hex_rgba("#64B02E"), hex_rgba("#386E1A"), hex_rgba("#A8E864"))
        sr(d, 7, 18 + bob, 12, 4, hex_rgba("#8A5428"), 1)
        se(d, 11, 16 + bob, 4.6, 2.5, INK)
        for tx in (8, 10.5, 13):
            sr(d, tx, 14 + bob, 1.8, 2.1, hex_rgba("#FFFFFF"), 0.3)
        se(d, 9.4, 11.8 + bob, 2.3, 2.3, hex_rgba("#FFF27A"))
        se(d, 14.1, 11.8 + bob, 1.9, 2.1, hex_rgba("#FFF27A"))
        se(d, 9.0, 11.8 + bob, 0.8, 0.9, INK); se(d, 13.7, 11.8 + bob, 0.7, 0.8, INK)
        sball(d, 13, 7.6 + bob, 6.6, 3.5, hex_rgba("#8A9AB8"), hex_rgba("#444D5E"), hex_rgba("#DAE6F7"))
        sp(d, [(7, 8 + bob), (2.5, 2.5 + bob), (7, 5 + bob)], hex_rgba("#FFF0C4"))
        sp(d, [(19, 8 + bob), (23.5, 2.5 + bob), (19, 5 + bob)], hex_rgba("#FFF0C4"))
        sl(d, (2, 18 + bob), (20, 12 + bob), hex_rgba("#8A5428"), 1.6)
        sp(d, [(0, 19 + bob), (4.5, 14.8 + bob), (5.5, 20.5 + bob)], hex_rgba("#DCE6F5"))
        return img, 26, 28

    if name.startswith("darktoon_"):
        f = int(name[-1]); cy = 11 if f == 1 else 9
        img = ss_canvas(20, 20); d = ImageDraw.Draw(img)
        for ad in range(0, 360, 40):
            a = math.radians(ad + f * 15)
            sp(d, [(10 + math.cos(a - 0.3) * 5, cy + math.sin(a - 0.3) * 5),
                   (10 + math.cos(a) * 9.0, cy + math.sin(a) * 9.0),
                   (10 + math.cos(a + 0.3) * 5, cy + math.sin(a + 0.3) * 5)], hex_rgba("#2B1142"))
        sball(d, 10, cy, 5.9, 5.3, hex_rgba("#5A2284"), hex_rgba("#240A38"), hex_rgba("#9E48D8"))
        se(d, 7.7, cy - 0.5, 1.9, 1.6, hex_rgba("#FFA41B"))
        se(d, 12.3, cy - 0.5, 1.9, 1.6, hex_rgba("#FFA41B"))
        se(d, 8, cy - 0.8, 0.7, 0.7, hex_rgba("#FFFFFF")); se(d, 12, cy - 0.8, 0.7, 0.7, hex_rgba("#FFFFFF"))
        sp(d, [(7, cy + 2), (8.8, cy + 4.2), (10, cy + 2), (11.2, cy + 4.2), (13, cy + 2)], hex_rgba("#FFFFFF"))
        return img, 20, 20

    if name.startswith("wasp_"):
        f = int(name[-1]); wy = 2 if f == 0 else 6
        img = ss_canvas(24, 20); d = ImageDraw.Draw(img)
        se(d, 10, wy + 2.5, 4.8, 2.8, hex_rgba("#D8F4FF"))
        se(d, 16, wy + 3.2, 4.0, 2.4, hex_rgba("#FFFFFF"))
        sball(d, 13, 11, 7.2, 4.7, hex_rgba("#FFB81C"), hex_rgba("#9E5400"), hex_rgba("#FFF288"))
        for sx in (11, 15, 18):
            sr(d, sx, 7.2, 1.9, 7.6, hex_rgba("#2B1424"))
        sp(d, [(20, 11), (23.5, 13), (19, 13)], hex_rgba("#2B1424"))
        sball(d, 6, 11, 3.9, 3.7, hex_rgba("#E02C38"), hex_rgba("#7A0D18"), hex_rgba("#FF888C"))
        se(d, 5, 10, 1.8, 1.6, hex_rgba("#FFE84D"))
        se(d, 4.4, 10, 0.6, 0.7, INK)
        return img, 24, 20

    if name.startswith("midboss_"):
        # Baron Ventre-Vert (World 2 Cloud Toad Mage Mid-Boss, 40x40)
        pose = name[8:]
        img = ss_canvas(40, 40); d = ImageDraw.Draw(img)
        bob = -2 if pose == "jump" else (2 if pose == "throw" else 0)
        toad_b = hex_rgba("#FFE28A") if pose == "hurt" else hex_rgba("#3EC44C")
        cape = hex_rgba("#FF8080") if pose == "hurt" else hex_rgba("#7A28B8")
        # Royal cape
        sp(d, [(12, 16 + bob), (3, 34 + bob), (37, 34 + bob), (28, 16 + bob)], cape)
        # Round plump frog body + gold sash
        sball(d, 20, 24 + bob, 12.0, 10.5, toad_b, hex_rgba("#1E6B2A"), hex_rgba("#9EFF8A"))
        se(d, 20, 26 + bob, 7.8, 6.2, hex_rgba("#E8F8D8"))
        sr(d, 10, 20 + bob, 20, 2.8, hex_rgba("#FFD22A"), 0.8)
        # Head, top hat & monocle
        sball(d, 20, 13 + bob, 9.2, 6.8, toad_b, hex_rgba("#1E6B2A"), hex_rgba("#9EFF8A"))
        sr(d, 10, 6 + bob, 20, 2.4, hex_rgba("#2B1848"), 1)
        sr(d, 13, 0 + bob, 14, 7, hex_rgba("#4E2680"), 1)
        sr(d, 13, 5 + bob, 14, 1.8, hex_rgba("#FFD22A"))
        se(d, 16, 13 + bob, 2.5, 2.4, hex_rgba("#FFFFFF"))
        se(d, 24, 13 + bob, 2.5, 2.4, hex_rgba("#FFFFFF"))
        se(d, 16, 13 + bob, 1.0, 1.1, hex_rgba("#FF2E44"))
        se(d, 24, 13 + bob, 1.0, 1.1, hex_rgba("#FF2E44"))
        se(d, 20, 17.5 + bob, 5.5, 1.8, INK)
        # Bomb held up on throw
        if pose == "throw":
            sball(d, 6, 13, 4.5, 4.5, hex_rgba("#3D3D5C"), INK, hex_rgba("#8A8EB8"))
            se(d, 6, 8, 2.0, 2.0, hex_rgba("#9EFF4A"))
        return img, 40, 40

    if name.startswith("boss_"):
        pose = name[5:]
        img = ss_canvas(48, 48); d = ImageDraw.Draw(img)
        bob = 0 if pose == "idle" else (-3 if pose == "telegraph" else (4 if pose == "slam" else -1))
        armor_b = hex_rgba("#FF8282") if pose == "hurt" else (hex_rgba("#8A2438") if pose == "rage" else hex_rgba("#525E7A"))
        toad_b = hex_rgba("#FFE28A") if pose == "hurt" else hex_rgba("#3CA832")
        gold_b = hex_rgba("#F7C22A")
        sr(d, 10, 38, 10, 7, hex_rgba("#2A3042"), 1.5); sr(d, 28, 38, 10, 7, hex_rgba("#2A3042"), 1.5)
        sball(d, 24, 28 + bob, 15.0, 12.5, armor_b, hex_rgba("#2A3042"), hex_rgba("#A8BAD8"))
        se(d, 24, 29.5 + bob, 9.2, 6.6, toad_b)
        sr(d, 13, 22 + bob, 22, 3, gold_b, 1)
        sball(d, 9, 21 + bob, 6.6, 5.6, gold_b, hex_rgba("#9E6800"), hex_rgba("#FFF5A6"))
        sball(d, 39, 21 + bob, 6.6, 5.6, gold_b, hex_rgba("#9E6800"), hex_rgba("#FFF5A6"))
        sp(d, [(4, 18 + bob), (2, 10.5 + bob), (8, 16 + bob)], hex_rgba("#FFFFFF"))
        sp(d, [(44, 18 + bob), (46, 10.5 + bob), (40, 16 + bob)], hex_rgba("#FFFFFF"))
        sball(d, 24, 15 + bob, 11.5, 9.0, toad_b, hex_rgba("#1E5924"), hex_rgba("#98FF74"))
        sball(d, 24, 9.5 + bob, 11.6, 5.0, armor_b, hex_rgba("#2A3042"), hex_rgba("#A8BAD8"))
        sp(d, [(13, 9 + bob), (7, 1 + bob), (15, 6 + bob)], hex_rgba("#FFF499"))
        sp(d, [(35, 9 + bob), (41, 1 + bob), (33, 6 + bob)], hex_rgba("#FFF499"))
        sp(d, [(20, 7 + bob), (24, 0.8 + bob), (28, 7 + bob)], gold_b)
        se(d, 19, 15 + bob, 3.0, 2.2, hex_rgba("#FF2E44"))
        se(d, 29, 15 + bob, 3.0, 2.2, hex_rgba("#FF2E44"))
        se(d, 19, 14.5 + bob, 1.1, 0.9, hex_rgba("#FFFFFF"))
        se(d, 29, 14.5 + bob, 1.1, 0.9, hex_rgba("#FFFFFF"))
        se(d, 24, 20.5 + bob, 7.2, 2.6, INK)
        for tx in range(18, 31, 3):
            sp(d, [(tx, 18 + bob), (tx + 1.5, 21.5 + bob), (tx + 3, 18 + bob)], hex_rgba("#FFFFFF"))
        mx, my = (6, 12 + bob) if pose == "telegraph" else ((5, 36) if pose == "slam" else (4, 27 + bob))
        sl(d, (10, 25 + bob), (mx, my), hex_rgba("#6E4424"), 2.6)
        sball(d, mx, my, 5.2, 5.2, armor_b, hex_rgba("#2A3042"), hex_rgba("#DAE6F7"))
        for ad in range(0, 360, 60):
            a = math.radians(ad)
            sp(d, [(mx + math.cos(a - 0.3) * 3.5, my + math.sin(a - 0.3) * 3.5),
                   (mx + math.cos(a) * 7.2, my + math.sin(a) * 7.2),
                   (mx + math.cos(a + 0.3) * 3.5, my + math.sin(a + 0.3) * 3.5)], hex_rgba("#FFFFFF"))
        return img, 48, 48

    if name == "bomb":
        img = ss_canvas(14, 14); d = ImageDraw.Draw(img)
        sball(d, 7, 8, 5.0, 5.0, hex_rgba("#3D3D5C"), hex_rgba("#1A1828"), hex_rgba("#8A90B8"))
        se(d, 7, 8, 2.2, 2.2, hex_rgba("#9EFF4A"))
        sl(d, (7, 3), (9, 1), hex_rgba("#FFD22A"), 1.2)
        se(d, 10, 1.5, 1.8, 1.8, hex_rgba("#FF6432"))
        return img, 14, 14

    if name.startswith("drum_w"):
        wi = int(name[6]); sq = int(name[-1])
        pal = [("#9E1B24", "#EE3840", "#FFF2C9"), ("#1A6B2A", "#4CD948", "#B6FF94"),
               ("#A81872", "#FF4EB5", "#FFD62E"), ("#8C5D00", "#F7C42C", "#FFF9C4")][wi]
        img = ss_canvas(32, 20); d = ImageDraw.Draw(img)
        hoff = 5 if sq else 0
        sr(d, 10, 10 + hoff, 12, 9 - hoff, hex_rgba("#D6B68A"), 1.5)
        sr(d, 12, 10 + hoff, 4, 9 - hoff, hex_rgba("#F5E2C2"), 1)
        sball(d, 16, 7.5 + hoff, 14.2, 5.8 - (1.8 if sq else 0), hex_rgba(pal[1]), hex_rgba(pal[0]), hex_rgba(pal[1]))
        for sx in (8, 16, 24):
            se(d, sx, 6 + hoff, 2.3, 1.5, hex_rgba(pal[2]))
        return img, 32, 20

    if name.startswith("checkpoint_"):
        lit = int(name[-1])
        img = ss_canvas(20, 30); d = ImageDraw.Draw(img)
        sr(d, 5, 8, 10, 20, hex_rgba("#5A6274"), 1.5)
        sr(d, 6, 9, 4, 18, hex_rgba("#9AA4B8"), 1)
        sr(d, 3, 25, 14, 4, hex_rgba("#3E4554"), 1)
        se(d, 10, 7, 6.2, 4.0, hex_rgba("#768098"))
        if lit:
            se(d, 10, 6, 4.8, 4.8, hex_rgba("#2EE8FF"))
            se(d, 10, 5, 2.8, 3.0, hex_rgba("#FFFFFF"))
        return img, 20, 30

    if name.startswith("coin_"):
        f = int(name[-1]); rx = 6.2 if f == 0 else 4.0
        img = ss_canvas(16, 16); d = ImageDraw.Draw(img)
        sball(d, 8, 8, rx, 6.5, hex_rgba("#FFD82E"), hex_rgba("#B87A08"), hex_rgba("#FFF5A6"))
        if f == 0:
            se(d, 6.2, 7.2, 1.1, 1.3, INK); se(d, 9.8, 7.2, 1.1, 1.3, INK)
            sr(d, 7, 10.2, 2, 1.5, INK)
        return img, 16, 16

    if name == "heart":
        img = ss_canvas(14, 14); d = ImageDraw.Draw(img)
        se(d, 4.8, 5.2, 3.0, 2.8, hex_rgba("#E82644"))
        se(d, 9.2, 5.2, 3.0, 2.8, hex_rgba("#E82644"))
        sp(d, [(2, 6), (12, 6), (7, 12.2)], hex_rgba("#D61C3A"))
        se(d, 4.2, 4.4, 1.2, 1.0, hex_rgba("#FFC0CC"))
        return img, 14, 14

    if name == "crate":
        img = ss_canvas(20, 20); d = ImageDraw.Draw(img)
        sr(d, 1, 1, 18, 18, hex_rgba("#6E3D19"), 1.5)
        sr(d, 2.5, 2.5, 15, 15, hex_rgba("#C27E3E"), 1)
        sl(d, (3, 3), (17, 17), hex_rgba("#7A441C"), 2.0)
        sl(d, (17, 3), (3, 17), hex_rgba("#522B10"), 1.4)
        for nx, ny in ((4, 4), (16, 4), (4, 16), (16, 16)):
            se(d, nx, ny, 1.0, 1.0, hex_rgba("#DCE6F5"))
        return img, 20, 20

    if name.startswith("gate_"):
        f = int(name[-1])
        img = ss_canvas(44, 52); d = ImageDraw.Draw(img)
        sr(d, 4, 16, 8, 34, hex_rgba("#4A546A"), 1.5)
        sr(d, 5, 16, 4, 34, hex_rgba("#8A96AE"), 1)
        sr(d, 32, 16, 8, 34, hex_rgba("#4A546A"), 1.5)
        sr(d, 33, 16, 4, 34, hex_rgba("#8A96AE"), 1)
        se(d, 22, 16, 20, 12, hex_rgba("#4A546A"))
        se(d, 22, 15, 18, 10, hex_rgba("#8A96AE"))
        se(d, 22, 30, 10.5, 16.5, hex_rgba("#1C8AFF") if f == 0 else hex_rgba("#FFB81C"))
        se(d, 22, 30, 7.2, 11.5, hex_rgba("#8CF4FF") if f == 0 else hex_rgba("#FFF07C"))
        se(d, 22, 30, 3.6, 5.8, hex_rgba("#FFFFFF"))
        sp(d, [(17, 8), (22, 2), (27, 8), (22, 13)], hex_rgba("#FFD22A"))
        return img, 44, 52

    if name.startswith("movplat_"):
        wi = int(name[-1])
        col = [("#8A5428", "#C88446", "#FFE09A"), ("#2C7C36", "#58C952", "#B6FF94"),
               ("#1C6B68", "#2EC4B6", "#A6F6FF"), ("#8C6400", "#D9A82E", "#FFF5A8")][wi]
        img = ss_canvas(48, 12); d = ImageDraw.Draw(img)
        sr(d, 1, 2, 46, 8, hex_rgba(col[0]), 3)
        sr(d, 2, 2, 44, 5.5, hex_rgba(col[1]), 2.5)
        sr(d, 4, 2.5, 40, 2, hex_rgba(col[2]), 1)
        return img, 48, 12

    if name == "spikes":
        img = ss_canvas(16, 16); d = ImageDraw.Draw(img)
        for sx in (0, 5.5, 11):
            sp(d, [(sx, 16), (sx + 2.8, 3), (sx + 5.6, 16)], hex_rgba("#4A1828"))
            sp(d, [(sx + 1, 16), (sx + 2.8, 5), (sx + 4.4, 16)], hex_rgba("#D63048"))
            sl(d, (sx + 2.2, 6), (sx + 1.5, 14), hex_rgba("#FFC2CC"), 0.8)
        return img, 16, 16

    raise ValueError(name)


WORLD_TILES = [
    {"cap": ("#2B7A1E", "#52C42E", "#B2F764"), "body": ("#3D2414", "#6B4124", "#9E6A42"), "plat": ("#5E3418", "#9E5E2A", "#E0A464"), "wall": ("#3A4652", "#5F7080", "#9AB0C0")},
    {"cap": ("#1E7E2E", "#46D64E", "#B8FF94"), "body": ("#3E4D6B", "#62769B", "#A2B8DC"), "plat": ("#2E7E36", "#58C952", "#B2FF9E"), "wall": ("#4A5878", "#7486AA", "#BDD0F0")},
    {"cap": ("#A82848", "#E84C6E", "#FFABB8"), "body": ("#5E241E", "#9E462E", "#DF8450"), "plat": ("#1C6B68", "#2EC4B6", "#A6F8FF"), "wall": ("#6B2C24", "#A84E38", "#E89260")},
    {"cap": ("#B88400", "#FFD22E", "#FFF7B2"), "body": ("#3D3D5C", "#6C6E91", "#B8BCD8"), "plat": ("#8C6400", "#D9A82E", "#FFEA94"), "wall": ("#545478", "#9094B8", "#E4E8FA")},
]


def draw_tile_ss(wi, ti):
    p = WORLD_TILES[wi]
    img = ss_canvas(16, 16); d = ImageDraw.Draw(img)
    bd, bm, bl = [hex_rgba(c) for c in p["body"]]
    cd, cm, cl = [hex_rgba(c) for c in p["cap"]]
    pd, pm, pl = [hex_rgba(c) for c in p["plat"]]
    wd, wm, wl = [hex_rgba(c) for c in p["wall"]]
    if ti == 0:
        sr(d, 0, 5, 16, 11, bd)
        sr(d, 0.5, 5.5, 15, 9.5, bm, 1.5)
        for px, py, pw, ph in ((2, 8.5, 4.5, 2.8), (8.5, 10.5, 5, 2.6), (11, 7, 3.5, 2.2)):
            sr(d, px, py, pw, ph, bl, 1)
        sr(d, 0, 0, 16, 6, cd, 1)
        sr(d, 0, 0, 16, 4.2, cm, 1)
        sr(d, 0, 0, 16, 2.0, cl, 0.8)
        for tx in (1.5, 5.5, 9.5, 13.5):
            se(d, tx + 0.5, 5.8, 2.0, 1.8, cm)
            se(d, tx + 0.5, 6.4, 1.8, 1.2, cd)
        if wi == 0:
            se(d, 4, 2.5, 1.1, 1.1, hex_rgba("#FFF27A"))
            se(d, 12, 1.8, 1.0, 1.0, hex_rgba("#FF9EAA"))
    elif ti == 1:
        sr(d, 0, 0, 16, 16, bd)
        for sx, sy, sw, sh in ((0.8, 0.8, 6.8, 6.8), (8.4, 0.8, 6.8, 6.8), (0.8, 8.4, 4.5, 6.8), (6.2, 8.4, 9.0, 6.8)):
            sr(d, sx, sy, sw, sh, bm, 1.5)
            sr(d, sx + 0.8, sy + 0.6, sw - 2.2, 1.6, bl, 0.8)
    elif ti == 2:
        sr(d, 0, 0.5, 16, 8.5, pd, 2)
        sr(d, 0.4, 1.0, 15.2, 6.0, pm, 1.8)
        sr(d, 0.8, 1.4, 14.4, 2.2, pl, 1)
        if wi == 2:
            for bx, bc in ((2.5, "#FF4EB5"), (6.5, "#FFD22A"), (10.5, "#FF9E1B"), (14, "#FFFFFF")):
                se(d, bx, 7, 1.3, 1.3, hex_rgba(bc))
    else:
        sr(d, 0, 0, 16, 16, wd)
        for cx in (1, 6, 11):
            sr(d, cx, 0, 4, 16, wm, 0.8)
            sr(d, cx + 0.5, 0.5, 1.5, 15, wl, 0.5)
        sr(d, 0, 7.2, 16, 1.2, wd)
    return img.resize((32, 32), Image.Resampling.LANCZOS)


def encode_rle(indices):
    out = bytearray()
    i, n = 0, len(indices)
    while i < n:
        run = 1
        while i + run < n and run < 128 and indices[i + run] == indices[i]:
            run += 1
        if run >= 3:
            out.append(0x80 | (run - 1))
            out.append(indices[i])
            i += run
        else:
            st, ll = i, 0
            while i < n and ll < 128:
                r2 = 1
                while i + r2 < n and r2 < 3 and indices[i + r2] == indices[i]:
                    r2 += 1
                if r2 >= 3:
                    break
                i += 1
                ll += 1
            out.append(ll - 1)
            out.extend(indices[st:st + ll])
    return bytes(out)


def build_all():
    # 1. Process painted hero icon -> smooth Web 128x128 + Epsilon 55x56 + FIXED bit-packed 20x20 Hub header!
    icon_src = Image.open(ICON_SRC).convert("RGBA")
    icon_web = icon_src.resize((128, 128), Image.Resampling.LANCZOS)
    icon_web.save(OUT_ICON_WEB)
    icon55 = icon_src.resize((55, 56), Image.Resampling.LANCZOS)
    icon55.save(os.path.join(OUT_C_DIR, "rayman_icon.png"))

    icon20 = icon_src.resize((20, 20), Image.Resampling.LANCZOS)
    p20 = icon20.load()
    cols20 = []
    mask_packed = [0] * 50  # 400 bits packed LSB-first -> EXACT contract for draw_bitmap_icon_20x20!
    for y in range(20):
        for x in range(20):
            idx = y * 20 + x
            r, g, b, a = p20[x, y]
            # Clean rounded corners
            dx = min(x, 19 - x)
            dy = min(y, 19 - y)
            opaque = not (dx == 0 and dy == 0) and a >= 128
            if opaque:
                cols20.append(rgb565(r, g, b))
                mask_packed[idx // 8] |= (1 << (idx % 8))
            else:
                cols20.append(0x0000)

    with open(OUT_ICON_HDR, "w", encoding="utf-8") as f:
        f.write("/* Auto-generated 20x20 Rayman Legends Hub icon (bit-packed 50-byte mask!) */\n")
        f.write("#ifndef RAYMAN_ICON_DATA_H\n#define RAYMAN_ICON_DATA_H\n#include <stdint.h>\n\n")
        f.write("static const uint16_t s_icon_rayman_rgb[400] = {\n")
        for i in range(0, 400, 10):
            f.write("    " + ", ".join(f"0x{v:04X}" for v in cols20[i:i + 10]) + ",\n")
        f.write("};\n\nstatic const uint8_t s_icon_rayman_mask[50] = {\n")
        for i in range(0, 50, 10):
            f.write("    " + ", ".join(f"0x{v:02X}" for v in mask_packed[i:i + 10]) + ",\n")
        f.write("};\n\n#endif /* RAYMAN_ICON_DATA_H */\n")

    # 2. Prepare 4 seamless painted HD backdrops (640x240 JPEG for Web, 320x160 4bpp dithered for NumWorks C!)
    bg_raws = [
        ImageEnhance.Contrast(Image.open(BG_FOREST_SRC).convert("RGB")).enhance(1.08),
        paint_cloud_world_bg(640, 240),
        ImageEnhance.Contrast(Image.open(BG_FIESTA_SRC).convert("RGB")).enhance(1.06),
        paint_olympus_bg(640, 240),
    ]
    bg_pals_c = []
    bg_blobs_c = []
    for wi, im in enumerate(bg_raws):
        # Crop vertical band cleanly to 16:6-ish aspect then mirror-seamless 640x240 for smooth scrolling
        iw, ih = im.size
        half = im.resize((320, 240), Image.Resampling.LANCZOS)
        seamless = make_seamless_horiz(half, blend_ratio=0.12)
        seamless.save(os.path.join(OUT_WEB_DIR, f"bg_w{wi}.jpg"), "JPEG", quality=88)

        # Compact 16-color per-world Floyd-Steinberg dithered 320x144 backdrop for NumWorks C
        small = seamless.crop((0, 0, 640, 216)).resize((320, 144), Image.Resampling.LANCZOS)
        q = small.quantize(colors=16, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG)
        pal_raw = q.getpalette()[:48]
        bg_pals_c.append([rgb565(pal_raw[i * 3], pal_raw[i * 3 + 1], pal_raw[i * 3 + 2]) for i in range(16)])
        idx_arr = list(q.getdata())
        packed = bytes(((idx_arr[i] & 0x0F) << 4) | (idx_arr[i + 1] & 0x0F) for i in range(0, len(idx_arr), 2))
        comp = encode_rle(packed)
        bg_blobs_c.append(comp)
        print(f"World {wi} backdrop: 640x240 JPEG + NumWorks 320x144 4bpp RLE = {len(comp)} B")

    # 3. Generate all 4x supersampled smooth sprites & tiles
    sprites_hd = []  # (c_name, web_name, hd_PIL (2x), c_PIL (1x))
    for hname in ("rayman", "globox", "barbara", "teensy"):
        for pose in HERO_POSES:
            ss = draw_hero_ss(hname, pose)
            hd = finish_ss(ss, 56, 64, outline_px=3)
            c1 = finish_ss(ss, 28, 32, outline_px=3)
            sprites_hd.append((f"spr_{hname}_{pose}", f"{hname}_{pose}", hd, c1))

    extra_names = (
        ["atk_rayman_fist", "atk_globox_slap", "atk_barbara_axe", "atk_teensy_orb",
         "murfy_0", "murfy_1", "lum_y_0", "lum_y_1", "lum_p_0", "lum_p_1",
         "cage_intact", "cage_broken", "teensy_free_0", "teensy_free_1",
         "livid_0", "livid_1", "livid_ko", "darktoon_0", "darktoon_1",
         "wasp_0", "wasp_1",
         "midboss_idle", "midboss_jump", "midboss_throw", "midboss_hurt",
         "boss_idle", "boss_telegraph", "boss_slam", "boss_hurt", "boss_rage",
         "bomb", "checkpoint_0", "checkpoint_1", "coin_0", "coin_1",
         "heart", "crate", "gate_0", "gate_1", "spikes"]
        + [f"drum_w{w}_{s}" for w in range(4) for s in (0, 1)]
        + [f"movplat_{w}" for w in range(4)]
    )
    for en in extra_names:
        ss, tw, th = draw_sprite_ss(en)
        hd = finish_ss(ss, tw * 2, th * 2, outline_px=3)
        c1 = finish_ss(ss, tw, th, outline_px=3)
        sprites_hd.append((f"spr_{en}", en, hd, c1))

    for wi in range(4):
        for ti in range(4):
            hd_t = draw_tile_ss(wi, ti)
            c1_t = hd_t.resize((16, 16), Image.Resampling.LANCZOS)
            sprites_hd.append((f"tile_w{wi}_{ti}", f"tile_w{wi}_{ti}", hd_t, c1_t))

    # Build HD Web Atlas (2x smooth PNG — zero pixelation!)
    atlas_w = 1024
    cx = cy = row_h = 0
    placements = []
    for cname, wname, hd, c1 in sprites_hd:
        w, h = hd.size
        if cx + w > atlas_w:
            cx = 0; cy += row_h + 2; row_h = 0
        placements.append((cname, wname, hd, c1, cx, cy, w, h))
        cx += w + 2; row_h = max(row_h, h)
    atlas_h = cy + row_h + 2
    atlas_im = Image.new("RGBA", (atlas_w, atlas_h), TRANSP)
    meta = {"width": atlas_w, "height": atlas_h, "scale": 2, "sprites": {}, "heroPoses": HERO_POSES}
    for cname, wname, hd, c1, px, py, w, h in placements:
        atlas_im.paste(hd, (px, py))
        meta["sprites"][wname] = {"x": px, "y": py, "w": w, "h": h}
    atlas_im.save(os.path.join(OUT_WEB_DIR, "atlas.png"))
    with open(os.path.join(OUT_WEB_DIR, "atlas.json"), "w", encoding="utf-8") as f:
        json.dump(meta, f, indent=2)

    # Build compact 255-color global palette + RLE sprites for NumWorks C
    opaque_px = []
    for _, _, _, c1 in sprites_hd:
        a = np.array(c1)
        m = a[:, :, 3] >= 120
        if np.any(m):
            opaque_px.append(a[m][:, :3])
    all_rgb = np.concatenate(opaque_px, axis=0)
    strip_h = 16
    strip_w = (len(all_rgb) + strip_h - 1) // strip_h
    pad = np.zeros((strip_h * strip_w, 3), dtype=np.uint8)
    pad[:len(all_rgb)] = all_rgb
    strip = Image.fromarray(pad.reshape(strip_h, strip_w, 3), "RGB")
    q_spr = strip.quantize(colors=255, method=Image.Quantize.MEDIANCUT)
    pr = q_spr.getpalette()[:255 * 3]
    pal_rgb = [(pr[i * 3], pr[i * 3 + 1], pr[i * 3 + 2]) for i in range(255)]
    pal_np = np.array(pal_rgb, dtype=np.int32)

    def map_img_to_idx(im):
        a = np.array(im)
        h_, w_ = a.shape[:2]
        out = np.zeros(h_ * w_, dtype=np.uint8)
        flat = a.reshape(-1, 4)
        mask = flat[:, 3] >= 110
        if np.any(mask):
            rgb = flat[mask, :3].astype(np.int32)
            # Vectorized nearest color (weighted RGB)
            diff = rgb[:, None, :] - pal_np[None, :, :]
            d2 = diff[:, :, 0] ** 2 * 3 + diff[:, :, 1] ** 2 * 4 + diff[:, :, 2] ** 2 * 2
            out[mask] = (np.argmin(d2, axis=1) + 1).astype(np.uint8)
        return out.tolist()

    sprite_blob = bytearray()
    sprite_entries = []
    name_to_id = {}
    for idx, (cname, wname, hd, c1) in enumerate(sprites_hd):
        comp = encode_rle(map_img_to_idx(c1))
        off = len(sprite_blob)
        sprite_blob.extend(comp)
        sprite_entries.append((cname, idx, c1.width, c1.height, off, len(comp)))
        name_to_id[wname] = idx

    # Append 4 world painted backdrops into bg blob array
    bg_off = []
    bg_len = []
    bg_total = bytearray()
    for comp in bg_blobs_c:
        bg_off.append(len(bg_total))
        bg_len.append(len(comp))
        bg_total.extend(comp)

    hdr_path = os.path.join(OUT_C_DIR, "rayman_assets.h")
    src_path = os.path.join(OUT_C_DIR, "rayman_assets.c")
    with open(hdr_path, "w", encoding="utf-8") as f:
        f.write("/* Auto-generated by tools/build_rayman_assets.py - DO NOT EDIT */\n")
        f.write("#ifndef RAYMAN_ASSETS_H\n#define RAYMAN_ASSETS_H\n#include <stdint.h>\n\n")
        f.write("typedef struct { uint16_t w, h; uint32_t offset; uint16_t comp_len; } rl_sprite_desc_t;\n")
        f.write("typedef struct { uint32_t offset; uint16_t comp_len; uint16_t pal[16]; } rl_bg_desc_t;\n")
        f.write(f"#define RL_PALETTE_SIZE {len(pal_rgb) + 1}\n")
        f.write(f"#define RL_SPRITE_COUNT {len(sprite_entries)}\n")
        f.write(f"#define RL_HERO_POSE_COUNT {len(HERO_POSES)}\n")
        f.write("#define RL_BG_W 320\n#define RL_BG_H 144\n\n")
        f.write("extern const uint16_t g_rl_palette[RL_PALETTE_SIZE];\n")
        f.write("extern const rl_sprite_desc_t g_rl_sprites[RL_SPRITE_COUNT];\n")
        f.write(f"extern const uint8_t g_rl_sprite_data[{len(sprite_blob)}];\n")
        f.write("extern const rl_bg_desc_t g_rl_bgs[4];\n")
        f.write(f"extern const uint8_t g_rl_bg_data[{len(bg_total)}];\n\n")
        for cname, idx, *_ in sprite_entries:
            f.write(f"#define RL_{cname.upper()} {idx}\n")
        f.write("\n")
        for hn in ("rayman", "globox", "barbara", "teensy"):
            f.write(f"#define RL_HERO_{hn.upper()}_BASE {name_to_id[hn + '_idle0']}\n")
        for pi, pn in enumerate(HERO_POSES):
            f.write(f"#define RL_POSE_{pn.upper()} {pi}\n")
        f.write("\n#endif /* RAYMAN_ASSETS_H */\n")

    with open(src_path, "w", encoding="utf-8") as f:
        f.write("/* Auto-generated by tools/build_rayman_assets.py - DO NOT EDIT */\n")
        f.write('#include "rayman_assets.h"\n\n')
        f.write("const uint16_t g_rl_palette[RL_PALETTE_SIZE] = {\n    0x0000,\n")
        pv = [f"0x{rgb565(*c):04X}" for c in pal_rgb]
        for i in range(0, len(pv), 12):
            f.write("    " + ", ".join(pv[i:i + 12]) + ",\n")
        f.write("};\n\nconst rl_sprite_desc_t g_rl_sprites[RL_SPRITE_COUNT] = {\n")
        for cname, idx, w, h, off, clen in sprite_entries:
            f.write(f"    {{ {w}, {h}, {off}, {clen} }}, /* {idx}: {cname} */\n")
        f.write(f"}};\n\nconst uint8_t g_rl_sprite_data[{len(sprite_blob)}] = {{\n")
        for i in range(0, len(sprite_blob), 20):
            f.write("    " + ", ".join(f"0x{b:02X}" for b in sprite_blob[i:i + 20]) + ",\n")
        f.write("};\n\nconst rl_bg_desc_t g_rl_bgs[4] = {\n")
        for wi in range(4):
            ps = ", ".join(f"0x{v:04X}" for v in bg_pals_c[wi])
            f.write(f"    {{ {bg_off[wi]}, {bg_len[wi]}, {{ {ps} }} }},\n")
        f.write(f"}};\n\nconst uint8_t g_rl_bg_data[{len(bg_total)}] = {{\n")
        for i in range(0, len(bg_total), 20):
            f.write("    " + ", ".join(f"0x{b:02X}" for b in bg_total[i:i + 20]) + ",\n")
        f.write("};\n")

    print(f"Sprites: {len(sprites_hd)} | Sprite RLE: {len(sprite_blob)/1024:.1f} KB | BG 4bpp RLE: {len(bg_total)/1024:.1f} KB | Total C assets: {(len(sprite_blob)+len(bg_total))/1024:.1f} KB")
    print(f"HD Web Atlas: {atlas_w}x{atlas_h} -> {OUT_WEB_DIR}/atlas.png")
    print(f"Hub Icon Header: {OUT_ICON_HDR} (mask packed 50 bytes!)")


if __name__ == "__main__":
    build_all()
