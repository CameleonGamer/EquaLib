#!/usr/bin/env python3
"""
Generate original Rayman Legends-inspired pixel-art sprites, tilesets,
parallax backdrops, Hub icons, C asset tables (palettized RLE) and Web PNGs.

100% original procedural pixel art - zero extracted/copyrighted Ubisoft files.
"""

import json
import math
import os
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_C_DIR = os.path.join(ROOT, "games", "rayman")
OUT_WEB_DIR = os.path.join(ROOT, "web", "assets", "rayman")
OUT_ICON_WEB = os.path.join(ROOT, "web", "assets", "icons", "rayman.png")
OUT_ICON_HDR = os.path.join(ROOT, "launcher", "include", "rayman_icon_data.h")

os.makedirs(OUT_C_DIR, exist_ok=True)
os.makedirs(OUT_WEB_DIR, exist_ok=True)
os.makedirs(os.path.dirname(OUT_ICON_WEB), exist_ok=True)

# ---------------------------------------------------------------------------
# Color utilities
# ---------------------------------------------------------------------------
INK = (26, 16, 40, 255)  # Warm dark plum ink outline (Rayman Legends storybook feel)
TRANSP = (0, 0, 0, 0)


def hex_rgba(h, a=255):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), a)


def lerp_c(c1, c2, t):
    t = max(0.0, min(1.0, t))
    return (
        int(c1[0] + (c2[0] - c1[0]) * t),
        int(c1[1] + (c2[1] - c1[1]) * t),
        int(c1[2] + (c2[2] - c1[2]) * t),
        int(c1[3] + (c2[3] - c1[3]) * t) if len(c1) > 3 and len(c2) > 3 else 255,
    )


def rgb565(r, g, b):
    return ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | ((b & 0xF8) >> 3)


def add_outline(img, ink=INK):
    """Add crisp 4-neighbor ink outline around opaque pixels."""
    w, h = img.size
    src = img.load()
    out = img.copy()
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3] == 0:
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] >= 160:
                        dst[x, y] = ink
                        break
    return out


def new_canvas(w, h):
    return Image.new("RGBA", (w, h), TRANSP)


def ell(d, cx, cy, rx, ry, fill):
    d.ellipse([round(cx - rx), round(cy - ry), round(cx + rx), round(cy + ry)], fill=fill)


def poly(d, pts, fill):
    d.polygon([(round(x), round(y)) for x, y in pts], fill=fill)


def rect(d, x, y, w, h, fill):
    d.rectangle([round(x), round(y), round(x + w - 1), round(y + h - 1)], fill=fill)


def line_thick(d, p1, p2, fill, w=2):
    d.line([round(p1[0]), round(p1[1]), round(p2[0]), round(p2[1])], fill=fill, width=w)


def shaded_ball(d, cx, cy, rx, ry, base, dark, light):
    ell(d, cx, cy, rx, ry, dark)
    ell(d, cx - rx * 0.08, cy - ry * 0.1, rx * 0.86, ry * 0.84, base)
    ell(d, cx - rx * 0.25, cy - ry * 0.3, rx * 0.42, ry * 0.35, light)


# ---------------------------------------------------------------------------
# Hero 0: RAYMAN (28x32)
# ---------------------------------------------------------------------------
def draw_rayman(pose):
    img = new_canvas(28, 32)
    d = ImageDraw.Draw(img)

    # Palette
    hair_d = hex_rgba("#C87A10")
    hair_b = hex_rgba("#F7BC22")
    hair_l = hex_rgba("#FFF07C")
    skin_d = hex_rgba("#D78B56")
    skin_b = hex_rgba("#F6BD8C")
    skin_l = hex_rgba("#FFE0C2")
    purple_d = hex_rgba("#3D1E6D")
    purple_b = hex_rgba("#6E38B8")
    purple_l = hex_rgba("#9B6AE0")
    red_d = hex_rgba("#9E1B24")
    red_b = hex_rgba("#E83232")
    red_l = hex_rgba("#FF725E")
    shoe_d = hex_rgba("#C78400")
    shoe_b = hex_rgba("#FFD229")
    shoe_l = hex_rgba("#FFF499")
    white = hex_rgba("#F8FAFC")
    grey = hex_rgba("#CBD5E1")
    eye_k = hex_rgba("#181020")

    bob = 0
    foot_l = (9, 27)
    foot_r = (18, 27)
    hand_l = (4, 19)
    hand_r = (23, 18)
    scarf_wave = 0
    glide = False
    punch = False
    crouch = False
    hurt = False
    spin_phase = 0

    if pose == "idle0":
        bob = 0
    elif pose == "idle1":
        bob = 1
        hand_l = (4, 20)
        hand_r = (23, 19)
        scarf_wave = 1
    elif pose == "run0":
        bob = -1
        foot_l = (6, 25)
        foot_r = (21, 26)
        hand_l = (5, 16)
        hand_r = (22, 21)
        scarf_wave = 2
    elif pose == "run1":
        bob = 1
        foot_l = (11, 27)
        foot_r = (16, 25)
        hand_l = (8, 19)
        hand_r = (20, 17)
        scarf_wave = 3
    elif pose == "run2":
        bob = -1
        foot_l = (20, 25)
        foot_r = (7, 26)
        hand_l = (22, 16)
        hand_r = (5, 21)
        scarf_wave = 2
    elif pose == "run3":
        bob = 1
        foot_l = (16, 27)
        foot_r = (11, 25)
        hand_l = (19, 19)
        hand_r = (8, 17)
        scarf_wave = 1
    elif pose == "jump":
        bob = -2
        foot_l = (8, 24)
        foot_r = (20, 22)
        hand_l = (4, 12)
        hand_r = (23, 11)
        scarf_wave = 3
    elif pose == "fall":
        bob = -1
        foot_l = (9, 28)
        foot_r = (18, 28)
        hand_l = (3, 10)
        hand_r = (24, 10)
        scarf_wave = -2
    elif pose in ("glide0", "glide1"):
        bob = 1
        glide = True
        spin_phase = 0 if pose == "glide0" else 1
        foot_l = (10, 27)
        foot_r = (17, 28)
        hand_l = (3, 16)
        hand_r = (24, 16)
        scarf_wave = 2 if spin_phase == 0 else -1
    elif pose == "punch":
        bob = 1
        punch = True
        foot_l = (6, 27)
        foot_r = (18, 26)
        hand_l = (3, 19)
        hand_r = (25, 16)
        scarf_wave = 3
    elif pose == "crouch":
        bob = 5
        crouch = True
        foot_l = (8, 27)
        foot_r = (19, 27)
        hand_l = (4, 23)
        hand_r = (23, 23)
        scarf_wave = 2
    elif pose == "hurt":
        bob = -1
        hurt = True
        foot_l = (7, 25)
        foot_r = (21, 25)
        hand_l = (3, 13)
        hand_r = (24, 12)
        scarf_wave = -2

    # Flowing red scarf behind torso
    poly(d, [
        (10, 14 + bob), (3, 13 + bob + scarf_wave),
        (1, 17 + bob + scarf_wave), (5, 19 + bob),
        (10, 17 + bob)
    ], red_d)
    poly(d, [
        (10, 14 + bob), (3, 14 + bob + scarf_wave),
        (2, 16 + bob + scarf_wave), (10, 16 + bob)
    ], red_b)
    poly(d, [(7, 14 + bob), (4, 14 + bob + scarf_wave), (5, 15 + bob)], red_l)

    # Floating yellow sneakers (no legs - iconic Rayman!)
    for (fx, fy) in (foot_l, foot_r):
        ell(d, fx, fy, 4.0, 2.5, shoe_d)
        ell(d, fx + 0.5, fy - 0.5, 3.6, 2.0, shoe_b)
        ell(d, fx - 0.5, fy - 1.2, 2.0, 0.9, shoe_l)
        rect(d, fx - 3, fy + 1.5, 7, 1.5, white)
        rect(d, fx - 3, fy + 2.5, 7, 1, grey)

    # Purple limbless torso with white O emblem
    tx, ty = 13.5, 18.5 + (bob if not crouch else bob - 1)
    trx, try_ = (6.0, 4.8) if not crouch else (6.8, 3.8)
    shaded_ball(d, tx, ty, trx, try_, purple_b, purple_d, purple_l)
    # White Rayman ring emblem on chest
    ell(d, tx + 2.0, ty + 0.2, 2.7, 2.5, white)
    ell(d, tx + 2.0, ty + 0.2, 1.1, 1.0, purple_b)

    # Red hoodie collar
    ell(d, 13.5, 14.5 + bob, 6.2, 2.4, red_d)
    ell(d, 13.5, 13.8 + bob, 5.8, 1.8, red_b)
    ell(d, 12.5, 13.3 + bob, 3.0, 0.9, red_l)

    # Back hand (detached white glove)
    hlx, hly = hand_l
    ell(d, hlx, hly, 2.9, 2.6, grey)
    ell(d, hlx, hly - 0.4, 2.5, 2.2, white)

    # Head & iconic Rayman nose
    hx, hy = 14.0, 10.3 + bob
    shaded_ball(d, hx, hy, 5.0, 4.2, skin_b, skin_d, skin_l)

    # Big expressive eyes (drawn before nose ridge for iconic overlap)
    if hurt:
        line_thick(d, (hx - 0.2, hy - 2), (hx + 2.0, hy), eye_k, 1)
        line_thick(d, (hx + 2.0, hy - 2), (hx - 0.2, hy), eye_k, 1)
    else:
        ell(d, hx + 0.4, hy - 1.0, 1.9, 2.4, white)
        ell(d, hx + 3.0, hy - 0.9, 1.6, 2.1, white)
        d.rectangle([round(hx + 0.7), round(hy - 1.8), round(hx + 1.6), round(hy - 0.2)], fill=eye_k)
        d.rectangle([round(hx + 3.0), round(hy - 1.6), round(hx + 3.8), round(hy - 0.2)], fill=eye_k)
        d.point((round(hx + 0.8), round(hy - 1.7)), fill=white)
        d.point((round(hx + 3.1), round(hy - 1.5)), fill=white)

    # Prominent rounded bulbous nose protruding right
    shaded_ball(d, hx + 4.9, hy + 1.1, 2.9, 2.1, skin_b, skin_d, skin_l)
    d.arc([round(hx + 2.4), round(hy - 0.9), round(hx + 7.4), round(hy + 3.2)], 120, 340, fill=skin_d)

    # Cheeky grin
    d.line([round(hx - 0.2), round(hy + 2.6), round(hx + 3.6), round(hy + 2.3)], fill=eye_k, width=1)
    if pose in ("jump", "punch"):
        d.rectangle([round(hx + 1.0), round(hy + 2.1), round(hx + 3.0), round(hy + 3.0)], fill=white)

    # Iconic Rayman golden-blond parted helicopter hair (swept banana bangs, NOT a crown!)
    if glide:
        # Wide spinning golden helicopter blades
        if spin_phase == 0:
            ell(d, 13.5, 4.0 + bob, 12.2, 2.5, hair_d)
            ell(d, 13.5, 3.5 + bob, 11.4, 1.9, hair_b)
            ell(d, 8.5, 3.1 + bob, 5.2, 1.1, hair_l)
            ell(d, 18.5, 3.2 + bob, 4.6, 1.0, white)
        else:
            ell(d, 13.5, 4.2 + bob, 10.6, 2.1, hair_b)
            ell(d, 13.5, 3.6 + bob, 8.2, 1.2, hair_l)
            ell(d, 5.8, 4.0 + bob, 4.0, 1.3, white)
            ell(d, 21.2, 4.0 + bob, 4.0, 1.3, white)
        # Sleek center tuft
        ell(d, 13.5, 5.6 + bob, 3.8, 1.6, hair_b)
        d.line([10, 6 + bob, 17, 6 + bob], fill=hair_d, width=1)
    else:
        # Iconic two-lobe swept-back Rayman hair (long sweeping rear bang + bold front cowlick)
        poly(d, [(13, 6 + bob), (6, 7 + bob), (2, 4 + bob), (4, 1 + bob),
                 (10, 2 + bob), (14, 4 + bob)], hair_d)
        poly(d, [(12, 6 + bob), (6, 6 + bob), (3, 4 + bob), (5, 2 + bob),
                 (10, 3 + bob), (13, 4.5 + bob)], hair_b)
        poly(d, [(6, 4 + bob), (9, 3 + bob), (11, 4 + bob)], hair_l)
        # Bold forward-sweeping upper spike
        poly(d, [(11, 5 + bob), (15, 0 + bob), (21, 2 + bob), (18, 6 + bob),
                 (13, 6.5 + bob)], hair_d)
        poly(d, [(12, 5 + bob), (15.5, 1.2 + bob), (20, 2.5 + bob), (17.5, 5.5 + bob)], hair_b)
        poly(d, [(14, 4 + bob), (16, 2 + bob), (18.5, 2.8 + bob)], hair_l)
        # Tiny brow shadow under hair
        d.line([10, 6.5 + bob, 17, 6.5 + bob], fill=skin_d, width=1)

    # Front detached gloved hand (bigger when punching)
    hrx, hry = hand_r
    gr = 3.5 if punch else 2.8
    ell(d, hrx, hry, gr, gr * 0.88, grey)
    ell(d, hrx, hry - 0.5, gr * 0.85, gr * 0.78, white)
    if punch:
        rect(d, hrx - 3, hry - 1, 2, 3, shoe_b)  # cuff flash
        # Motion streak
        rect(d, hrx - 7, hry - 1, 4, 2, hex_rgba("#FFF07C"))

    return add_outline(img)


# ---------------------------------------------------------------------------
# Hero 1: GLOBOX (28x32)
# ---------------------------------------------------------------------------
def draw_globox(pose):
    img = new_canvas(28, 32)
    d = ImageDraw.Draw(img)

    blue_d = hex_rgba("#125EA8")
    blue_b = hex_rgba("#2994E8")
    blue_l = hex_rgba("#76C8FF")
    spot_d = hex_rgba("#0E3E78")
    belly_b = hex_rgba("#EAF7FF")
    belly_d = hex_rgba("#B0D6EE")
    red_b = hex_rgba("#DF3038")
    eye_k = hex_rgba("#181020")
    white = hex_rgba("#FFFFFF")
    tongue = hex_rgba("#F46E7D")

    bob = 0
    foot_l, foot_r = (9, 27), (19, 27)
    hand_l, hand_r = (3, 19), (24, 19)
    glide = pose in ("glide0", "glide1")
    punch = pose == "punch"
    crouch = pose == "crouch"
    hurt = pose == "hurt"

    if pose == "idle1": bob = 1
    elif pose == "run0": bob = -1; foot_l = (6, 25); foot_r = (21, 27); hand_l = (4, 15); hand_r = (24, 22)
    elif pose == "run1": bob = 1; foot_l = (11, 27); foot_r = (17, 25)
    elif pose == "run2": bob = -1; foot_l = (20, 25); foot_r = (7, 27); hand_l = (23, 15); hand_r = (4, 22)
    elif pose == "run3": bob = 1; foot_l = (17, 27); foot_r = (11, 25)
    elif pose == "jump": bob = -2; foot_l = (8, 25); foot_r = (20, 24); hand_l = (3, 11); hand_r = (24, 11)
    elif pose == "fall": bob = -1; hand_l = (3, 9); hand_r = (24, 9)
    elif glide: bob = 1; hand_l = (2, 13 if pose == "glide0" else 16); hand_r = (25, 13 if pose == "glide0" else 16)
    elif crouch: bob = 4; hand_l = (3, 22); hand_r = (24, 22)
    elif punch: bob = 1; hand_r = (25, 17)
    elif hurt: bob = -1; hand_l = (3, 12); hand_r = (24, 12)

    # Big chunky blue webbed feet
    for fx, fy in (foot_l, foot_r):
        ell(d, fx, fy, 4.4, 2.5, blue_d)
        ell(d, fx, fy - 0.5, 3.8, 1.9, blue_b)

    # Chubby frog body
    by = 19 + bob
    rx = 8.4 if not crouch else 9.4
    ry = 7.6 if not crouch else 5.8
    shaded_ball(d, 13.5, by, rx, ry, blue_b, blue_d, blue_l)
    # Spots
    ell(d, 8.0, by - 2.0, 1.8, 1.6, spot_d)
    ell(d, 7.2, by + 1.5, 1.3, 1.2, spot_d)
    # Pale belly
    ell(d, 15.0, by + 1.2, 5.2, ry * 0.68, belly_d)
    ell(d, 15.2, by + 0.6, 4.4, ry * 0.56, belly_b)
    # Red belt stripe
    rect(d, 6, by + 3.5, 15, 2.0, red_b)

    # Goofy frog head & protruding eyes
    hy = 10 + bob
    shaded_ball(d, 14.0, hy + 1.5, 6.2, 4.5, blue_b, blue_d, blue_l)
    # Wide cheeky mouth
    ell(d, 16.5, hy + 3.2, 3.6, 1.8, eye_k)
    ell(d, 16.8, hy + 3.7, 2.2, 0.9, tongue)

    # Big raised eyes
    for ex, ey in ((11.8, hy - 2.2), (16.2, hy - 2.4)):
        ell(d, ex, ey, 2.6, 2.6, blue_d)
        ell(d, ex, ey, 2.2, 2.2, white)
        if hurt:
            line_thick(d, (ex - 1, ey - 1), (ex + 1, ey + 1), eye_k, 1)
        else:
            d.rectangle([round(ex + 0.1), round(ey - 0.8), round(ex + 1.2), round(ey + 0.8)], fill=eye_k)
            d.point((round(ex + 0.2), round(ey - 0.7)), fill=white)

    # Glide wing-like outstretched hands
    if glide:
        ell(d, 3, 12 + bob, 3.8, 2.0, blue_l)
        ell(d, 24, 12 + bob, 3.8, 2.0, blue_l)

    # Hands (floating blue)
    for (hx_, hy_, is_r) in ((hand_l[0], hand_l[1], False), (hand_r[0], hand_r[1], True)):
        hr = 3.6 if (punch and is_r) else 2.7
        ell(d, hx_, hy_, hr, hr * 0.85, blue_d)
        ell(d, hx_, hy_ - 0.4, hr * 0.82, hr * 0.72, blue_l)

    return add_outline(img)


# ---------------------------------------------------------------------------
# Hero 2: BARBARA (28x32) - Viking Princess
# ---------------------------------------------------------------------------
def draw_barbara(pose):
    img = new_canvas(28, 32)
    d = ImageDraw.Draw(img)

    helm_d = hex_rgba("#526078")
    helm_b = hex_rgba("#8A9AB8")
    helm_l = hex_rgba("#D6E4F5")
    horn_b = hex_rgba("#FFF2C9")
    horn_d = hex_rgba("#C8B07C")
    hair_d = hex_rgba("#A82A14")
    hair_b = hex_rgba("#E84D24")
    hair_l = hex_rgba("#FF9452")
    tunic_d = hex_rgba("#1C5E4E")
    tunic_b = hex_rgba("#2E997E")
    tunic_l = hex_rgba("#62CFAF")
    fur = hex_rgba("#ECE5D5")
    skin_b = hex_rgba("#F6BD8C")
    skin_d = hex_rgba("#D48A5A")
    gold = hex_rgba("#F7C42C")
    boot_d = hex_rgba("#52311A")
    boot_b = hex_rgba("#85522E")
    white = hex_rgba("#FFFFFF")
    eye_k = hex_rgba("#181020")

    bob = 0
    foot_l, foot_r = (10, 27), (18, 27)
    hand_l, hand_r = (5, 19), (22, 18)
    glide = pose in ("glide0", "glide1")
    punch = pose == "punch"
    crouch = pose == "crouch"
    hurt = pose == "hurt"
    if pose == "idle1": bob = 1
    elif pose == "run0": bob = -1; foot_l = (6, 25); foot_r = (21, 26)
    elif pose == "run1": bob = 1; foot_l = (11, 27); foot_r = (16, 25)
    elif pose == "run2": bob = -1; foot_l = (20, 25); foot_r = (7, 26)
    elif pose == "run3": bob = 1; foot_l = (16, 27); foot_r = (11, 25)
    elif pose == "jump": bob = -2; foot_l = (8, 24); foot_r = (20, 23)
    elif pose == "fall": bob = -1; foot_l = (9, 28); foot_r = (18, 28)
    elif glide: bob = 1
    elif crouch: bob = 4
    elif punch: bob = 1; hand_r = (24, 17)

    # Flowing red braids / winged cloak when gliding
    if glide:
        poly(d, [(13, 12 + bob), (1, 10 + bob + (0 if pose == "glide0" else 2)),
                 (3, 19 + bob), (12, 18 + bob)], hair_b)
        poly(d, [(14, 12 + bob), (26, 10 + bob + (0 if pose == "glide0" else 2)),
                 (24, 19 + bob), (15, 18 + bob)], hair_b)
    else:
        poly(d, [(9, 10 + bob), (3, 17 + bob), (6, 20 + bob), (11, 14 + bob)], hair_d)
        poly(d, [(9, 10 + bob), (4, 16 + bob), (6, 18 + bob), (11, 13 + bob)], hair_b)
        poly(d, [(8, 12 + bob), (5, 16 + bob), (6.5, 16.5 + bob)], hair_l)

    # Boots
    for fx, fy in (foot_l, foot_r):
        ell(d, fx, fy, 3.6, 2.6, boot_d)
        ell(d, fx + 0.3, fy - 0.5, 3.0, 2.0, boot_b)

    # Emerald Viking tunic + fur trim + gold belt
    ty = 19 + bob
    shaded_ball(d, 13.5, ty, 6.2, 5.2 if not crouch else 4.0, tunic_b, tunic_d, tunic_l)
    ell(d, 13.5, ty - 3.5, 6.2, 1.9, fur)
    rect(d, 8, ty + 1.5, 11, 2.0, boot_d)
    rect(d, 13, ty + 1.0, 3.5, 3.0, gold)

    # Face
    hy = 10.5 + bob
    shaded_ball(d, 14.0, hy, 5.0, 4.2, skin_b, skin_d, hex_rgba("#FFDDBF"))
    if hurt:
        line_thick(d, (15, hy - 1), (17, hy + 1), eye_k, 1)
    else:
        ell(d, 13.5, hy - 0.5, 1.5, 1.9, white)
        ell(d, 16.5, hy - 0.5, 1.5, 1.9, white)
        d.rectangle([13, round(hy - 1.2), 14, round(hy + 0.2)], fill=eye_k)
        d.rectangle([16, round(hy - 1.2), 17, round(hy + 0.2)], fill=eye_k)
    d.line([13, round(hy + 2.5), 17, round(hy + 2.2)], fill=eye_k, width=1)

    # Horned Viking helmet
    ell(d, 13.5, hy - 3.2, 6.0, 3.2, helm_d)
    ell(d, 13.5, hy - 3.7, 5.6, 2.7, helm_b)
    ell(d, 12.0, hy - 4.8, 3.2, 1.1, helm_l)
    rect(d, 7, hy - 2.6, 13, 1.6, gold)
    # Horns
    poly(d, [(7, hy - 3), (3, hy - 8), (6, hy - 6), (9, hy - 4)], horn_b)
    poly(d, [(7, hy - 3), (3, hy - 8), (5.5, hy - 4.5)], horn_d)
    poly(d, [(20, hy - 3), (24, hy - 8), (21, hy - 6), (18, hy - 4)], horn_b)

    # Viking battle-axe in right hand
    ax, ay = hand_r
    line_thick(d, (ax - 1, ay + 4), (ax + 1, ay - 6), boot_b, 2)
    if punch:
        poly(d, [(ax + 1, ay - 6), (ax + 6, ay - 8), (ax + 6, ay + 1), (ax + 1, ay - 1)], helm_l)
    else:
        poly(d, [(ax, ay - 5), (ax + 4, ay - 7), (ax + 4, ay - 1), (ax, ay - 3)], helm_b)
        d.line([round(ax + 4), round(ay - 6), round(ax + 4), round(ay - 1)], fill=white, width=1)
    ell(d, hand_l[0], hand_l[1], 2.2, 2.0, skin_b)
    ell(d, ax, ay, 2.2, 2.0, skin_b)

    return add_outline(img)


# ---------------------------------------------------------------------------
# Hero 3: GRAND MINIMUS (Ptizêtre / Teensy, 28x32)
# ---------------------------------------------------------------------------
def draw_teensy(pose):
    img = new_canvas(28, 32)
    d = ImageDraw.Draw(img)

    robe_d = hex_rgba("#1A3C8A")
    robe_b = hex_rgba("#3068D8")
    robe_l = hex_rgba("#6BA3FF")
    skin_d = hex_rgba("#3868A8")
    skin_b = hex_rgba("#6EA8E8")
    skin_l = hex_rgba("#A6D4FF")
    gold_d = hex_rgba("#B87A08")
    gold_b = hex_rgba("#FFD22A")
    gold_l = hex_rgba("#FFF5A0")
    ruby = hex_rgba("#F2385A")
    white = hex_rgba("#FFFFFF")
    eye_k = hex_rgba("#181020")

    bob = 0
    foot_l, foot_r = (10, 27), (17, 27)
    hand_l, hand_r = (6, 20), (21, 19)
    glide = pose in ("glide0", "glide1")
    punch = pose == "punch"
    crouch = pose == "crouch"
    hurt = pose == "hurt"

    if pose == "idle1": bob = 1
    elif pose == "run0": bob = -1; foot_l = (7, 26); foot_r = (20, 26)
    elif pose == "run1": bob = 1; foot_l = (11, 27); foot_r = (16, 26)
    elif pose == "run2": bob = -1; foot_l = (19, 26); foot_r = (8, 26)
    elif pose == "run3": bob = 1; foot_l = (16, 27); foot_r = (11, 26)
    elif pose == "jump": bob = -2
    elif glide: bob = 0; hand_l = (3, 16); hand_r = (24, 16)
    elif crouch: bob = 4
    elif punch: bob = 1; hand_r = (24, 17)

    # Feet
    for fx, fy in (foot_l, foot_r):
        ell(d, fx, fy, 3.0, 2.0, gold_d)
        ell(d, fx, fy - 0.4, 2.4, 1.5, gold_b)

    # Royal blue Teensy robe + gold hem
    ty = 20 + bob
    poly(d, [(9, ty - 4), (18, ty - 4), (21, ty + 6), (6, ty + 6)], robe_d)
    poly(d, [(10, ty - 4), (17, ty - 4), (19.5, ty + 5), (7.5, ty + 5)], robe_b)
    poly(d, [(10.5, ty - 3), (14, ty - 3), (13, ty + 4), (9, ty + 4)], robe_l)
    rect(d, 7, ty + 4, 13, 2, gold_b)
    ell(d, 13.5, ty - 4, 5.2, 1.8, gold_b)

    # Teensy glow halo when gliding
    if glide:
        ell(d, 13.5, ty + 7, 9.0 + (2 if pose == "glide0" else 0), 2.8, hex_rgba("#7AE7FF", 190))
        ell(d, 13.5, ty + 7, 6.0, 1.6, white)

    # Iconic Teensy head with long curved snout
    hy = 12 + bob
    shaded_ball(d, 12.5, hy, 4.8, 4.2, skin_b, skin_d, skin_l)
    # Curved snout pointing right
    shaded_ball(d, 18.0, hy + 1.0, 4.2, 2.4, skin_b, skin_d, skin_l)
    ell(d, 21.5, hy + 1.2, 1.5, 1.4, skin_l)
    # Big glowing eyes
    if hurt:
        line_thick(d, (13, hy - 2), (15, hy), eye_k, 1)
    else:
        ell(d, 13.8, hy - 1.0, 1.8, 2.2, white)
        d.rectangle([14, round(hy - 1.6), 15, round(hy - 0.1)], fill=eye_k)
        d.point((14, round(hy - 1.5)), fill=white)

    # Tall Golden Crown with ruby jewel
    poly(d, [(8, hy - 3), (7, hy - 10), (11, hy - 6), (13, hy - 11),
             (15, hy - 6), (18, hy - 9), (17, hy - 3)], gold_d)
    poly(d, [(8.5, hy - 3.5), (8, hy - 9), (11, hy - 5.5), (13, hy - 9.8),
             (15, hy - 5.5), (17.2, hy - 8), (16.5, hy - 3.5)], gold_b)
    rect(d, 9, hy - 4.5, 7, 1.2, gold_l)
    rect(d, 12, hy - 5.5, 2, 2, ruby)

    # Detached floating hands (glow orb on punch)
    ell(d, hand_l[0], hand_l[1], 2.2, 2.0, skin_b)
    if punch:
        ell(d, hand_r[0], hand_r[1], 3.8, 3.8, hex_rgba("#52E8FF"))
        ell(d, hand_r[0], hand_r[1], 2.2, 2.2, white)
    else:
        ell(d, hand_r[0], hand_r[1], 2.2, 2.0, skin_b)

    return add_outline(img)


# ---------------------------------------------------------------------------
# Detached attack projectiles (16x14)
# ---------------------------------------------------------------------------
def draw_attack_prop(kind):
    img = new_canvas(16, 14)
    d = ImageDraw.Draw(img)
    white = hex_rgba("#FFFFFF")
    if kind == "rayman_fist":
        ell(d, 9, 7, 5.8, 4.8, hex_rgba("#CBD5E1"))
        ell(d, 9, 6.2, 5.2, 4.2, white)
        rect(d, 1, 5, 4, 4, hex_rgba("#FFD229"))
        line_thick(d, (8, 4), (11, 4), hex_rgba("#94A3B8"), 1)
        line_thick(d, (8, 8), (11, 8), hex_rgba("#94A3B8"), 1)
        ell(d, 12, 5, 1.5, 1.2, white)
    elif kind == "globox_slap":
        ell(d, 8, 7, 6.2, 5.2, hex_rgba("#125EA8"))
        ell(d, 8, 6.2, 5.5, 4.4, hex_rgba("#2994E8"))
        ell(d, 7, 4.5, 3.0, 1.8, hex_rgba("#76C8FF"))
        ell(d, 12, 7, 2.0, 1.4, white)
    elif kind == "barbara_axe":
        line_thick(d, (2, 11), (11, 2), hex_rgba("#85522E"), 2)
        poly(d, [(7, 2), (14, 1), (14, 9), (8, 7)], hex_rgba("#8A9AB8"))
        poly(d, [(10, 2), (14, 2), (14, 8), (11, 6)], hex_rgba("#D6E4F5"))
        line_thick(d, (14, 2), (14, 8), white, 1)
    elif kind == "teensy_orb":
        ell(d, 8, 7, 6.0, 5.5, hex_rgba("#2D8BFF"))
        ell(d, 8, 7, 4.4, 4.0, hex_rgba("#6CF0FF"))
        ell(d, 8, 7, 2.4, 2.2, white)
    return add_outline(img)


# ---------------------------------------------------------------------------
# NPCs, Collectibles, Enemies & Boss
# ---------------------------------------------------------------------------
def draw_murfy(frame):
    img = new_canvas(20, 18)
    d = ImageDraw.Draw(img)
    wy = 2 if frame == 0 else 6
    # Translucent buzzing wings
    ell(d, 6, wy + 3, 4.5, 2.6, hex_rgba("#C8F7FF"))
    ell(d, 14, wy + 3, 4.5, 2.6, hex_rgba("#C8F7FF"))
    ell(d, 6, wy + 2.5, 3.2, 1.6, hex_rgba("#FFFFFF"))
    # Green fairy body
    shaded_ball(d, 10, 10, 5.0, 4.8, hex_rgba("#52D63A"), hex_rgba("#2B8A1E"), hex_rgba("#9EFF7A"))
    # Big yellow mischievous eyes
    ell(d, 8.2, 9.2, 1.8, 2.2, hex_rgba("#FFE84D"))
    ell(d, 11.8, 9.2, 1.8, 2.2, hex_rgba("#FFE84D"))
    d.rectangle([8, 8, 9, 10], fill=INK)
    d.rectangle([11, 8, 12, 10], fill=INK)
    # Grin + antennae
    d.line([8, 13, 12, 13], fill=INK, width=1)
    line_thick(d, (8, 5), (6, 2), hex_rgba("#2B8A1E"), 1)
    line_thick(d, (12, 5), (14, 2), hex_rgba("#2B8A1E"), 1)
    ell(d, 6, 2, 1.2, 1.2, hex_rgba("#FF4E50"))
    ell(d, 14, 2, 1.2, 1.2, hex_rgba("#FF4E50"))
    return add_outline(img)


def draw_lum(kind, frame):
    sz = 16 if kind == "king" else 14
    img = new_canvas(sz, sz)
    d = ImageDraw.Draw(img)
    cx = cy = sz // 2
    wy = -2 if frame in (0, 2) else 1
    if kind == "yellow":
        core_d, core_b, core_l = hex_rgba("#E08A00"), hex_rgba("#FFD928"), hex_rgba("#FFF9B0")
    else:
        core_d, core_b, core_l = hex_rgba("#7A1EA8"), hex_rgba("#E03CFF"), hex_rgba("#FFB8FF")
    # Wings
    ell(d, cx - 4.5, cy + wy, 2.8, 1.8, hex_rgba("#FFFFFF"))
    ell(d, cx + 4.5, cy + wy, 2.8, 1.8, hex_rgba("#FFFFFF"))
    # Glowing body
    shaded_ball(d, cx, cy + 0.5, 4.2 if kind == "yellow" else 4.8, 4.0 if kind == "yellow" else 4.6, core_b, core_d, core_l)
    # Tiny happy eyes
    d.rectangle([cx - 2, cy, cx - 1, cy + 1], fill=INK)
    d.rectangle([cx + 1, cy, cx + 2, cy + 1], fill=INK)
    # Crown for King Lum
    if kind == "king":
        poly(d, [(cx - 3, cy - 3), (cx - 3, cy - 7), (cx, cy - 5), (cx + 3, cy - 7), (cx + 3, cy - 3)], hex_rgba("#FFD22A"))
    return add_outline(img)


def draw_cage(broken):
    img = new_canvas(28, 28)
    d = ImageDraw.Draw(img)
    iron_d, iron_b, iron_l = hex_rgba("#383E4F"), hex_rgba("#6E7891"), hex_rgba("#AAB4CC")
    wood_d, wood_b = hex_rgba("#5E3618"), hex_rgba("#9A5E2B")
    gold = hex_rgba("#FFD22A")
    if broken:
        rect(d, 3, 21, 22, 5, wood_d)
        rect(d, 4, 21, 20, 3, wood_b)
        poly(d, [(4, 21), (8, 14), (10, 21)], iron_b)
        poly(d, [(11, 21), (13, 17), (14, 21)], iron_d)
        poly(d, [(20, 21), (22, 13), (24, 21)], iron_b)
        ell(d, 15, 22, 2.1, 2.1, gold)
        return add_outline(img)
    # Hanging chain ring
    ell(d, 14, 2, 2.5, 2.0, iron_b)
    # Base & cap
    rect(d, 4, 5, 20, 4, iron_d)
    rect(d, 5, 5, 18, 2, iron_l)
    rect(d, 4, 22, 20, 4, wood_d)
    rect(d, 5, 22, 18, 2, wood_b)
    # Dark interior
    rect(d, 6, 9, 16, 13, hex_rgba("#1A1828"))
    # Peeking Teensy inside!
    ell(d, 14, 16, 4.5, 4.2, hex_rgba("#5AA2F0"))
    ell(d, 17, 17, 2.5, 1.5, hex_rgba("#8AC2FF"))
    ell(d, 13, 15, 1.3, 1.5, hex_rgba("#FFFFFF"))
    ell(d, 15.5, 15, 1.3, 1.5, hex_rgba("#FFFFFF"))
    d.point((13, 15), fill=INK)
    d.point((15, 15), fill=INK)
    poly(d, [(11, 12), (11, 9), (14, 11), (16, 9), (16, 12)], gold)
    # Iron bars
    for bx in (6, 11, 16, 20):
        rect(d, bx, 9, 2, 13, iron_b)
    # Golden padlock
    rect(d, 12, 18, 4, 4, gold)
    d.point((13, 20), fill=INK)
    return add_outline(img)


def draw_freed_teensy(frame):
    img = new_canvas(18, 24)
    d = ImageDraw.Draw(img)
    by = 0 if frame == 0 else -2
    ell(d, 9, 16 + by, 4.5, 5.2, hex_rgba("#2A62D0"))
    ell(d, 8.5, 15 + by, 3.6, 4.2, hex_rgba("#4E8DF0"))
    ell(d, 9, 9 + by, 3.8, 3.4, hex_rgba("#76B4FF"))
    ell(d, 12.5, 9.5 + by, 2.2, 1.3, hex_rgba("#A2D4FF"))
    d.rectangle([9, 7 + by, 10, 9 + by], fill=hex_rgba("#FFFFFF"))
    d.point((10, 8 + by), fill=INK)
    poly(d, [(6, 6 + by), (6, 2 + by), (9, 4 + by), (11, 1 + by), (12, 6 + by)], hex_rgba("#FFD22A"))
    # Cheering arms up
    ell(d, 3, 10 + by if frame == 0 else 8 + by, 1.8, 1.8, hex_rgba("#76B4FF"))
    ell(d, 15, 10 + by if frame == 0 else 8 + by, 1.8, 1.8, hex_rgba("#76B4FF"))
    return add_outline(img)


def draw_lividstone(frame):
    img = new_canvas(26, 28)
    d = ImageDraw.Draw(img)
    gob_d, gob_b, gob_l = hex_rgba("#386E1A"), hex_rgba("#64B02E"), hex_rgba("#A2E05E")
    helm_d, helm_b, helm_l = hex_rgba("#444D5E"), hex_rgba("#7A869B"), hex_rgba("#C2CDE0")
    horn = hex_rgba("#FFF0C4")
    wood = hex_rgba("#8A5428")
    white = hex_rgba("#FFFFFF")

    bob = 0 if frame != 1 else 1
    if frame == 2:  # KO squashed/spinning
        ell(d, 13, 18, 8.5, 5.5, gob_b)
        ell(d, 13, 15, 7.0, 3.2, helm_b)
        d.line([9, 17, 11, 19], fill=INK, width=1)
        d.line([11, 17, 9, 19], fill=INK, width=1)
        d.line([15, 17, 17, 19], fill=INK, width=1)
        d.line([17, 17, 15, 19], fill=INK, width=1)
        return add_outline(img)

    # Legs
    fx0 = 8 if frame == 0 else 10
    fx1 = 18 if frame == 0 else 16
    rect(d, fx0, 21, 3, 5, gob_d)
    rect(d, fx1, 21, 3, 5, gob_d)
    # Chunky green body + loincloth
    shaded_ball(d, 13, 16 + bob, 6.8, 6.2, gob_b, gob_d, gob_l)
    rect(d, 7, 18 + bob, 12, 4, wood)
    # Big toothy grin facing left
    ell(d, 11, 16 + bob, 4.5, 2.5, INK)
    for tx in (8, 10, 12, 14):
        rect(d, tx, 14 + bob, 1.5, 2.0, white)
    # Wide crazy eyes
    ell(d, 9.5, 12 + bob, 2.2, 2.2, hex_rgba("#FFF27A"))
    ell(d, 14.0, 12 + bob, 1.8, 2.0, hex_rgba("#FFF27A"))
    d.point((9, 12 + bob), fill=INK)
    d.point((13, 12 + bob), fill=INK)
    # Viking Helmet & horns
    ell(d, 13, 8 + bob, 6.8, 3.6, helm_d)
    ell(d, 13, 7.5 + bob, 6.2, 3.0, helm_b)
    ell(d, 12, 6 + bob, 3.5, 1.2, helm_l)
    poly(d, [(7, 8 + bob), (3, 3 + bob), (7, 5 + bob)], horn)
    poly(d, [(19, 8 + bob), (23, 3 + bob), (19, 5 + bob)], horn)
    # Spear pointing left
    line_thick(d, (2, 18 + bob), (20, 12 + bob), wood, 2)
    poly(d, [(0, 19 + bob), (4, 15 + bob), (5, 20 + bob)], helm_l)
    return add_outline(img)


def draw_darktoon(frame):
    img = new_canvas(20, 20)
    d = ImageDraw.Draw(img)
    cx, cy = 10, 11 if frame == 1 else 9
    # Spiky hair silhouette
    for a_deg in range(0, 360, 40):
        a = math.radians(a_deg + (15 if frame == 1 else 0))
        poly(d, [
            (cx + math.cos(a - 0.3) * 5, cy + math.sin(a - 0.3) * 5),
            (cx + math.cos(a) * 9.0, cy + math.sin(a) * 9.0),
            (cx + math.cos(a + 0.3) * 5, cy + math.sin(a + 0.3) * 5),
        ], hex_rgba("#2B1142"))
    shaded_ball(d, cx, cy, 5.8, 5.2, hex_rgba("#522078"), hex_rgba("#240A38"), hex_rgba("#8A3AC2"))
    # Angry glowing yellow-orange eyes
    ell(d, cx - 2.3, cy - 0.5, 1.8, 1.5, hex_rgba("#FF9E1B"))
    ell(d, cx + 2.3, cy - 0.5, 1.8, 1.5, hex_rgba("#FF9E1B"))
    d.point((cx - 2, cy - 1), fill=hex_rgba("#FFFFFF"))
    d.point((cx + 2, cy - 1), fill=hex_rgba("#FFFFFF"))
    # Jagged teeth
    poly(d, [(cx - 3, cy + 2), (cx - 1, cy + 4), (cx, cy + 2), (cx + 1, cy + 4), (cx + 3, cy + 2)], hex_rgba("#FFFFFF"))
    return add_outline(img)


def draw_wasp(frame):
    img = new_canvas(24, 20)
    d = ImageDraw.Draw(img)
    wy = 2 if frame == 0 else 6
    ell(d, 10, wy + 2, 4.5, 2.8, hex_rgba("#D8F4FF"))
    ell(d, 16, wy + 3, 3.8, 2.4, hex_rgba("#FFFFFF"))
    # Striped body
    shaded_ball(d, 13, 11, 7.2, 4.6, hex_rgba("#FFB81C"), hex_rgba("#9E5400"), hex_rgba("#FFF07C"))
    for sx in (11, 15, 18):
        rect(d, sx, 7, 2, 8, hex_rgba("#2B1424"))
    # Stinger
    poly(d, [(20, 11), (23, 13), (19, 13)], hex_rgba("#2B1424"))
    # Head + angry red eye
    shaded_ball(d, 6, 11, 3.8, 3.6, hex_rgba("#E02C38"), hex_rgba("#7A0D18"), hex_rgba("#FF7D82"))
    ell(d, 5, 10, 1.7, 1.5, hex_rgba("#FFE84D"))
    d.point((4, 10), fill=INK)
    return add_outline(img)


def draw_boss(frame):
    img = new_canvas(48, 48)
    d = ImageDraw.Draw(img)
    armor_d, armor_b, armor_l = hex_rgba("#2A3042"), hex_rgba("#525E7A"), hex_rgba("#9EB0D0")
    toad_d, toad_b, toad_l = hex_rgba("#1E5924"), hex_rgba("#3CA832"), hex_rgba("#8EFF68")
    gold_d, gold_b, gold_l = hex_rgba("#9E6800"), hex_rgba("#F7C22A"), hex_rgba("#FFF499")
    crimson = hex_rgba("#FF2E44")
    white = hex_rgba("#FFFFFF")

    bob = 0 if frame == "idle" else (-3 if frame == "telegraph" else (4 if frame == "slam" else -1))
    if frame == "hurt":
        armor_b = hex_rgba("#FF8282")
        toad_b = hex_rgba("#FFE28A")

    # Massive armored boots
    rect(d, 10, 38, 10, 7, armor_d)
    rect(d, 11, 38, 8, 4, armor_b)
    rect(d, 28, 38, 10, 7, armor_d)
    rect(d, 29, 38, 8, 4, armor_b)

    # Huge toad torso + golden chestplate
    shaded_ball(d, 24, 28 + bob, 15.0, 12.5, armor_b, armor_d, armor_l)
    ell(d, 24, 30 + bob, 10.5, 7.5, toad_d)
    ell(d, 24, 29 + bob, 8.8, 6.2, toad_b)
    rect(d, 13, 22 + bob, 22, 3, gold_b)

    # Golden spiked shoulder pauldrons
    shaded_ball(d, 9, 21 + bob, 6.5, 5.5, gold_b, gold_d, gold_l)
    shaded_ball(d, 39, 21 + bob, 6.5, 5.5, gold_b, gold_d, gold_l)
    poly(d, [(4, 18 + bob), (2, 11 + bob), (8, 16 + bob)], white)
    poly(d, [(44, 18 + bob), (46, 11 + bob), (40, 16 + bob)], white)

    # Horned Toad Knight Head
    shaded_ball(d, 24, 15 + bob, 11.5, 9.0, toad_b, toad_d, toad_l)
    ell(d, 24, 10 + bob, 12.0, 5.5, armor_d)
    ell(d, 24, 9.5 + bob, 11.0, 4.8, armor_b)
    poly(d, [(13, 9 + bob), (7, 1 + bob), (15, 6 + bob)], gold_l)
    poly(d, [(35, 9 + bob), (41, 1 + bob), (33, 6 + bob)], gold_l)
    # Crown center spike
    poly(d, [(20, 7 + bob), (24, 1 + bob), (28, 7 + bob)], gold_b)
    # Glowing crimson angry eyes
    ell(d, 19, 15 + bob, 3.0, 2.2, crimson)
    ell(d, 29, 15 + bob, 3.0, 2.2, crimson)
    ell(d, 19, 14.5 + bob, 1.2, 1.0, white)
    ell(d, 29, 14.5 + bob, 1.2, 1.0, white)
    # Wide toothy menacing jaw
    ell(d, 24, 20.5 + bob, 7.2, 2.6, INK)
    for tx in range(18, 31, 3):
        poly(d, [(tx, 18 + bob), (tx + 1.5, 21 + bob), (tx + 3, 18 + bob)], white)

    # Spiked iron mace
    mx, my = (6, 12 + bob) if frame == "telegraph" else ((5, 36) if frame == "slam" else (4, 27 + bob))
    line_thick(d, (10, 25 + bob), (mx, my), hex_rgba("#6E4424"), 3)
    shaded_ball(d, mx, my, 5.0, 5.0, armor_b, armor_d, armor_l)
    for a_deg in range(0, 360, 60):
        a = math.radians(a_deg)
        poly(d, [
            (mx + math.cos(a - 0.3) * 3.5, my + math.sin(a - 0.3) * 3.5),
            (mx + math.cos(a) * 7.0, my + math.sin(a) * 7.0),
            (mx + math.cos(a + 0.3) * 3.5, my + math.sin(a + 0.3) * 3.5),
        ], white)

    return add_outline(img)


def draw_drum(theme_idx, squashed):
    img = new_canvas(32, 20)
    d = ImageDraw.Draw(img)
    themes = [
        (hex_rgba("#9E1B24"), hex_rgba("#EE3840"), hex_rgba("#FFF2C9")),  # Forest mushroom
        (hex_rgba("#1A6B2A"), hex_rgba("#4CD948"), hex_rgba("#B6FF94")),  # Beanstalk leaf
        (hex_rgba("#A81872"), hex_rgba("#FF4EB5"), hex_rgba("#FFD62E")),  # Fiesta pinata
        (hex_rgba("#8C5D00"), hex_rgba("#F7C42C"), hex_rgba("#FFF9C4")),  # Olympus gold spring
    ]
    cd, cb, cl = themes[theme_idx]
    h_off = 5 if squashed else 0
    # Stem / pedestal
    rect(d, 10, 10 + h_off, 12, 9 - h_off, hex_rgba("#D6B68A"))
    rect(d, 12, 10 + h_off, 4, 9 - h_off, hex_rgba("#F5E2C2"))
    # Bouncy cap
    ell(d, 16, 8 + h_off, 14.5, 6.2 - (1.8 if squashed else 0), cd)
    ell(d, 16, 7 + h_off, 13.8, 5.2 - (1.5 if squashed else 0), cb)
    # Spots / trim
    for sx in (8, 16, 24):
        ell(d, sx, 6 + h_off, 2.2, 1.5, cl)
    return add_outline(img)


def draw_checkpoint(lit):
    img = new_canvas(20, 30)
    d = ImageDraw.Draw(img)
    rect(d, 5, 8, 10, 20, hex_rgba("#5A6274"))
    rect(d, 6, 9, 4, 18, hex_rgba("#8D97AC"))
    rect(d, 3, 25, 14, 4, hex_rgba("#3E4554"))
    ell(d, 10, 7, 6.0, 4.0, hex_rgba("#768098"))
    if lit:
        ell(d, 10, 6, 4.5, 4.5, hex_rgba("#2EE8FF"))
        ell(d, 10, 5, 2.8, 3.0, hex_rgba("#FFFFFF"))
        rect(d, 7, 13, 6, 2, hex_rgba("#2EE8FF"))
        rect(d, 8, 18, 4, 3, hex_rgba("#FFD22A"))
    else:
        rect(d, 7, 13, 6, 2, hex_rgba("#2E3342"))
        rect(d, 8, 18, 4, 3, hex_rgba("#2E3342"))
    return add_outline(img)


def draw_skull_coin(frame):
    img = new_canvas(16, 16)
    d = ImageDraw.Draw(img)
    rx = 6.2 if frame == 0 else 4.2
    ell(d, 8, 8, rx, 6.5, hex_rgba("#B87A08"))
    ell(d, 8, 8, rx - 1.0, 5.5, hex_rgba("#FFD82E"))
    ell(d, 7.5, 7, max(1.5, rx - 2.2), 3.6, hex_rgba("#FFF5A0"))
    # Mini skull face
    if frame == 0:
        d.rectangle([6, 6, 7, 8], fill=INK)
        d.rectangle([9, 6, 10, 8], fill=INK)
        d.rectangle([7, 10, 9, 11], fill=INK)
    else:
        d.rectangle([7, 6, 9, 8], fill=INK)
    return add_outline(img)


def draw_heart():
    img = new_canvas(14, 14)
    d = ImageDraw.Draw(img)
    ell(d, 4.8, 5.2, 3.0, 2.8, hex_rgba("#E82644"))
    ell(d, 9.2, 5.2, 3.0, 2.8, hex_rgba("#E82644"))
    poly(d, [(2, 6), (12, 6), (7, 12.2)], hex_rgba("#D61C3A"))
    ell(d, 4.2, 4.5, 1.2, 1.0, hex_rgba("#FFB0BE"))
    return add_outline(img)


def draw_crate():
    img = new_canvas(20, 20)
    d = ImageDraw.Draw(img)
    rect(d, 1, 1, 18, 18, hex_rgba("#6E3D19"))
    rect(d, 2, 2, 16, 16, hex_rgba("#B06D32"))
    rect(d, 3, 3, 14, 14, hex_rgba("#C98344"))
    # Frame + diagonal plank
    rect(d, 2, 2, 16, 2, hex_rgba("#8A4E22"))
    rect(d, 2, 16, 16, 2, hex_rgba("#8A4E22"))
    line_thick(d, (3, 3), (16, 16), hex_rgba("#7A441C"), 2)
    line_thick(d, (16, 3), (3, 16), hex_rgba("#522B10"), 1)
    # Iron nails
    for nx, ny in ((3, 3), (15, 3), (3, 15), (15, 15)):
        rect(d, nx, ny, 2, 2, hex_rgba("#C2CDE0"))
    return add_outline(img)


def draw_goal_gate(frame):
    img = new_canvas(44, 52)
    d = ImageDraw.Draw(img)
    st_d, st_b, st_l = hex_rgba("#3D465C"), hex_rgba("#6A7691"), hex_rgba("#9AA8C4")
    # Swirling golden-cyan vortex portal
    ell(d, 22, 30, 14, 18, hex_rgba("#0A2C5E"))
    ell(d, 22, 30, 12, 15, hex_rgba("#22A8FF") if frame == 0 else hex_rgba("#FFD22A"))
    ell(d, 22, 30, 9, 11, hex_rgba("#7EF0FF") if frame == 0 else hex_rgba("#FFE875"))
    ell(d, 22, 30, 5, 6, hex_rgba("#FFFFFF"))
    # Stone arch pillars
    rect(d, 4, 16, 8, 34, st_d)
    rect(d, 5, 16, 4, 34, st_b)
    rect(d, 32, 16, 8, 34, st_d)
    rect(d, 33, 16, 4, 34, st_b)
    # Arch top
    ell(d, 22, 16, 20, 12, st_d)
    ell(d, 22, 15, 18, 10, st_b)
    ell(d, 22, 22, 11, 10, hex_rgba("#000000", 0))  # punched by vortex redraw below
    # Re-draw vortex cleanly inside arch
    ell(d, 22, 30, 10, 16, hex_rgba("#1C8AFF") if frame == 0 else hex_rgba("#FFB81C"))
    ell(d, 22, 30, 7, 11, hex_rgba("#8CF4FF") if frame == 0 else hex_rgba("#FFF07C"))
    ell(d, 22, 30, 3.5, 5.5, hex_rgba("#FFFFFF"))
    # Golden keystone crest
    poly(d, [(17, 8), (22, 2), (27, 8), (22, 13)], hex_rgba("#FFD22A"))
    ell(d, 22, 8, 2.2, 2.2, hex_rgba("#FFFFFF"))
    return add_outline(img)


# ---------------------------------------------------------------------------
# Tilesets: 4 worlds x 4 tiles (16x16)
#   0 = surface top (grass/cloud/terracotta/marble)
#   1 = deep solid fill
#   2 = one-way platform / bridge plank
#   3 = vertical wall / column
# ---------------------------------------------------------------------------
WORLD_PALETTES = [
    # 0: Teensies In Trouble (Enchanted Forest)
    {
        "name": "Foret Enchantee",
        "sky_top": "#1A5F7A", "sky_mid": "#4DA89E", "sky_bot": "#BCE896",
        "far_fill": "#2D7A6E", "far_hi": "#4FA88B",
        "mid_fill": "#1F573C", "mid_hi": "#3D8E4A", "mid_acc": "#6BC959",
        "tile_cap": ("#2B7A1E", "#52C42E", "#A8F058"),
        "tile_body": ("#3D2414", "#6B4124", "#8F5E38"),
        "tile_plat": ("#5E3418", "#9E5E2A", "#D49654"),
        "tile_wall": ("#3A4652", "#5F7080", "#8CA2B2"),
        "particle": "#FFF5A0",
    },
    # 1: Toad Story (Giant Beanstalk & Cloud Castle)
    {
        "name": "Haricot Geant",
        "sky_top": "#1D6CE0", "sky_mid": "#52B2FF", "sky_bot": "#D8F4FF",
        "far_fill": "#B0DEFF", "far_hi": "#FFFFFF",
        "mid_fill": "#268A3E", "mid_hi": "#4AC454", "mid_acc": "#98F068",
        "tile_cap": ("#1E7E2E", "#46D64E", "#B2FF88"),
        "tile_body": ("#3E4D6B", "#62769B", "#94AACC"),
        "tile_plat": ("#2E7E36", "#58C952", "#A8F794"),
        "tile_wall": ("#4A5878", "#7486AA", "#B0C4E8"),
        "particle": "#FFFFFF",
    },
    # 2: Fiesta de los Muertos (Festive Sunset Desert)
    {
        "name": "Fiesta Muertos",
        "sky_top": "#52145A", "sky_mid": "#D8425E", "sky_bot": "#FFB84D",
        "far_fill": "#7A2852", "far_hi": "#C44D68",
        "mid_fill": "#4F1938", "mid_hi": "#8C2C48", "mid_acc": "#FF7A45",
        "tile_cap": ("#A82848", "#E84C6E", "#FF9EAA"),
        "tile_body": ("#5E241E", "#9E462E", "#D67A48"),
        "tile_plat": ("#1C6B68", "#2EC4B6", "#9BF6FF"),
        "tile_wall": ("#6B2C24", "#A84E38", "#E08858"),
        "particle": "#FFCA3A",
    },
    # 3: Olympus Maximus (Stormy Marble Citadel & Boss)
    {
        "name": "Olympus Maximus",
        "sky_top": "#120E36", "sky_mid": "#3E1E5C", "sky_bot": "#C84E38",
        "far_fill": "#2A184A", "far_hi": "#5A2E7A",
        "mid_fill": "#1E1838", "mid_hi": "#483A68", "mid_acc": "#FF8C42",
        "tile_cap": ("#B88400", "#FFD22E", "#FFF5A8"),
        "tile_body": ("#3D3D5C", "#6C6E91", "#B0B4D0"),
        "tile_plat": ("#8C6400", "#D9A82E", "#FFE888"),
        "tile_wall": ("#545478", "#9094B8", "#DCE0F5"),
        "particle": "#FF7B2E",
    },
]


def draw_tile(w_idx, t_idx):
    p = WORLD_PALETTES[w_idx]
    img = new_canvas(16, 16)
    d = ImageDraw.Draw(img)
    bd, bm, bl = [hex_rgba(c) for c in p["tile_body"]]
    cd, cm, cl = [hex_rgba(c) for c in p["tile_cap"]]
    pd, pm, pl = [hex_rgba(c) for c in p["tile_plat"]]
    wd, wm, wl = [hex_rgba(c) for c in p["tile_wall"]]

    if t_idx == 0:  # Surface cap tile
        rect(d, 0, 5, 16, 11, bd)
        rect(d, 0, 6, 16, 9, bm)
        # Stone/dirt pebbles
        for (px, py, pw, ph) in ((2, 8, 4, 3), (9, 10, 5, 3), (12, 7, 3, 2), (1, 13, 5, 2)):
            rect(d, px, py, pw, ph, bl if py < 10 else bd)
        # Lush cap overhang
        rect(d, 0, 0, 16, 6, cd)
        rect(d, 0, 0, 16, 4, cm)
        rect(d, 0, 0, 16, 2, cl)
        for tx in (1, 5, 9, 13):
            rect(d, tx, 5, 2, 2 + (tx % 2), cd)
            d.point((tx, 5), fill=cm)
        if w_idx == 0:  # Little forest flowers
            d.point((4, 2), fill=hex_rgba("#FFF27A"))
            d.point((12, 1), fill=hex_rgba("#FF9EAA"))
        elif w_idx == 2:  # Fiesta geometric trim
            for gx in range(0, 16, 4):
                rect(d, gx + 1, 3, 2, 1, hex_rgba("#FFD22A"))
        elif w_idx == 3:  # Greek key gold trim
            for gx in range(0, 16, 4):
                rect(d, gx, 4, 3, 1, hex_rgba("#FFF5A8"))
    elif t_idx == 1:  # Deep solid fill
        rect(d, 0, 0, 16, 16, bd)
        rect(d, 1, 1, 6, 6, bm)
        rect(d, 9, 1, 6, 6, bm)
        rect(d, 0, 9, 4, 6, bm)
        rect(d, 6, 9, 8, 6, bm)
        rect(d, 2, 2, 3, 1, bl)
        rect(d, 10, 2, 3, 1, bl)
        rect(d, 7, 10, 4, 1, bl)
    elif t_idx == 2:  # One-way bridge / plank / floating leaf / cloud platform
        rect(d, 0, 0, 16, 9, pd)
        rect(d, 0, 1, 16, 6, pm)
        rect(d, 0, 1, 16, 2, pl)
        rect(d, 7, 1, 1, 7, pd)
        rect(d, 15, 1, 1, 7, pd)
        if w_idx == 2:  # Festive bunting dots
            for bx, bc in ((2, "#FF4EB5"), (6, "#FFD22A"), (10, "#FF9E1B"), (14, "#FFFFFF")):
                rect(d, bx, 6, 2, 2, hex_rgba(bc))
        elif w_idx == 1:  # Leaf veins
            line_thick(d, (2, 4), (13, 4), hex_rgba("#B2FF88"), 1)
    elif t_idx == 3:  # Vertical wall / marble column
        rect(d, 0, 0, 16, 16, wd)
        rect(d, 1, 0, 4, 16, wm)
        rect(d, 6, 0, 4, 16, wl if w_idx == 3 else wm)
        rect(d, 11, 0, 4, 16, wm)
        rect(d, 0, 7, 16, 1, wd)
        rect(d, 2, 1, 2, 5, wl)
        rect(d, 7, 9, 2, 5, wl)
    return img


# ---------------------------------------------------------------------------
# Parallax background silhouette strips (160 x 56 each, 2 layers x 4 worlds)
# ---------------------------------------------------------------------------
def draw_parallax_far(w_idx):
    p = WORLD_PALETTES[w_idx]
    img = new_canvas(160, 48)
    d = ImageDraw.Draw(img)
    ff = hex_rgba(p["far_fill"])
    fh = hex_rgba(p["far_hi"])
    if w_idx == 0:  # Misty mountain peaks & distant spire
        pts = [(0, 48), (0, 32), (24, 12), (48, 28), (74, 8), (104, 30), (132, 16), (160, 32), (160, 48)]
        poly(d, pts, ff)
        poly(d, [(24, 12), (34, 24), (20, 26)], fh)
        poly(d, [(74, 8), (88, 24), (66, 24)], fh)
        # Distant castle turret + battlements & windows
        rect(d, 118, 10, 14, 22, ff)
        rect(d, 116, 8, 4, 4, fh)
        rect(d, 123, 8, 4, 4, fh)
        rect(d, 130, 8, 4, 4, fh)
        rect(d, 123, 16, 3, 5, hex_rgba("#FFF2A6"))
        poly(d, [(117, 8), (125, 0), (133, 8)], fh)
        # Waterfall shimmer on mountain
        rect(d, 46, 26, 4, 22, hex_rgba("#8CF4FF"))
        rect(d, 47, 26, 1, 22, hex_rgba("#FFFFFF"))
    elif w_idx == 1:  # Fluffy sunlit cumulus clouds + distant castle spires
        for (cx, cy, rx, ry) in ((20, 28, 22, 14), (48, 22, 20, 16), (92, 30, 26, 14), (135, 24, 24, 16)):
            ell(d, cx, cy, rx, ry, ff)
            ell(d, cx - 2, cy - 4, rx * 0.85, ry * 0.72, fh)
        # Distant soaring castle silhouette with battlements & flags
        rect(d, 62, 10, 16, 22, hex_rgba("#6BA4E8"))
        rect(d, 64, 4, 8, 10, hex_rgba("#80B4EB"))
        poly(d, [(62, 5), (68, 0), (74, 5)], hex_rgba("#E84C6E"))
        rect(d, 74, 14, 12, 18, hex_rgba("#80B4EB"))
        poly(d, [(73, 14), (80, 7), (87, 14)], hex_rgba("#4878C8"))
        rect(d, 68, 16, 3, 5, hex_rgba("#FFF499"))
        rect(d, 78, 19, 3, 5, hex_rgba("#FFF499"))
    elif w_idx == 2:  # Desert mesas & sugar-skull mountain arches
        poly(d, [(0, 48), (0, 30), (16, 18), (44, 18), (58, 34), (84, 34),
                 (98, 10), (130, 10), (144, 30), (160, 30), (160, 48)], ff)
        rect(d, 18, 18, 26, 4, fh)
        rect(d, 100, 10, 30, 4, fh)
        # Distant giant saguaro silhouettes
        rect(d, 70, 20, 4, 20, ff)
        rect(d, 65, 24, 5, 3, ff)
        rect(d, 65, 19, 3, 6, ff)
    elif w_idx == 3:  # Stormy Olympus mountain ridge & temple silhouettes
        poly(d, [(0, 48), (0, 26), (30, 10), (58, 24), (88, 6), (120, 22), (146, 12), (160, 26), (160, 48)], ff)
        # Temple pediment
        rect(d, 68, 12, 34, 4, fh)
        for cx in range(72, 102, 6):
            rect(d, cx, 16, 3, 20, fh)
        poly(d, [(66, 12), (85, 3), (104, 12)], fh)
    return img


def draw_parallax_mid(w_idx):
    p = WORLD_PALETTES[w_idx]
    img = new_canvas(160, 56)
    d = ImageDraw.Draw(img)
    mf = hex_rgba(p["mid_fill"])
    mh = hex_rgba(p["mid_hi"])
    ma = hex_rgba(p["mid_acc"])
    if w_idx == 0:  # Enchanted giant trees, mossy arches, hanging vines
        for tx in (12, 68, 126):
            rect(d, tx, 14, 14, 42, mf)
            rect(d, tx + 2, 14, 4, 42, mh)
            ell(d, tx + 7, 14, 22, 14, mf)
            ell(d, tx + 5, 11, 18, 10, mh)
            ell(d, tx + 2, 8, 10, 5, ma)
        # Hanging vines
        for vx in (36, 48, 96, 112, 148):
            line_thick(d, (vx, 8), (vx, 30 + (vx % 12)), ma, 2)
        # Low canopy bushes
        for bx in (0, 32, 60, 96, 132):
            ell(d, bx + 16, 52, 20, 12, mh)
            ell(d, bx + 14, 49, 12, 7, ma)
    elif w_idx == 1:  # Giant twisting beanstalks & leafy platforms
        for sx in (24, 104):
            for yy in range(0, 56, 4):
                ox = int(math.sin(yy * 0.14) * 5)
                rect(d, sx + ox, yy, 10, 5, mf)
                rect(d, sx + ox + 2, yy, 4, 5, mh)
            ell(d, sx - 12, 18, 14, 6, ma)
            ell(d, sx + 18, 36, 15, 6, mh)
        # Floating stone island
        ell(d, 72, 26, 16, 7, hex_rgba("#52688C"))
        ell(d, 72, 22, 16, 4, ma)
        poly(d, [(58, 28), (72, 42), (86, 28)], hex_rgba("#384866"))
    elif w_idx == 2:  # Festive cactus, skull lanterns & papel picado flags
        for cx in (20, 95, 140):
            rect(d, cx, 22, 8, 34, mf)
            rect(d, cx + 2, 22, 3, 34, mh)
            rect(d, cx - 7, 30, 8, 5, mf)
            rect(d, cx - 7, 23, 5, 10, mh)
            rect(d, cx + 7, 34, 7, 5, mf)
            rect(d, cx + 10, 26, 4, 11, mh)
        # String of colorful papel picado bunting flags
        line_thick(d, (0, 12), (160, 12), hex_rgba("#FFE8D6"), 1)
        colors = ["#FF4EB5", "#FFD22A", "#2EC4B6", "#FF7A45", "#9B5DE5"]
        for i in range(10):
            fx = i * 16 + 2
            fc = hex_rgba(colors[i % len(colors)])
            poly(d, [(fx, 12), (fx + 12, 12), (fx + 10, 22), (fx + 6, 18), (fx + 2, 22)], fc)
        # Glowing warm adobe silhouette hills
        for bx in (0, 50, 110):
            ell(d, bx + 25, 54, 30, 12, mh)
    elif w_idx == 3:  # Broken Greek columns, glowing braziers & ruined arches
        for cx in (16, 56, 102, 136):
            ch = 36 if cx in (16, 102) else 24
            rect(d, cx, 56 - ch, 12, ch, mf)
            rect(d, cx + 2, 56 - ch, 4, ch, mh)
            rect(d, cx - 2, 56 - ch, 16, 4, mh)
        # Glowing ember braziers
        for bx in (40, 120):
            rect(d, bx, 40, 10, 16, mf)
            ell(d, bx + 5, 37, 6, 5, ma)
            ell(d, bx + 5, 36, 3.5, 3, hex_rgba("#FFF499"))
        # Distant ruined arch (punch real transparent opening!)
        ell(d, 80, 32, 20, 18, mf)
        ell(d, 80, 28, 18, 14, mh)
        # Clear opening pixel-by-pixel using alpha=0 mask
        px = img.load()
        for ay in range(24, 56):
            for ax in range(66, 95):
                dx = (ax - 80) / 11.0
                dy = (ay - 36) / 13.0
                if (dx * dx + dy * dy <= 1.0) or (ay >= 36 and abs(ax - 80) <= 10):
                    px[ax, ay] = TRANSP
    return img


# ---------------------------------------------------------------------------
# Assemble all sprites & compress to 8-bit global palette + RLE for C
# ---------------------------------------------------------------------------
HERO_POSES = ["idle0", "idle1", "run0", "run1", "run2", "run3",
              "jump", "fall", "glide0", "glide1", "punch", "crouch", "hurt"]


def build_all():
    sprites = []  # list of (c_name, web_name, PIL Image)

    hero_builders = [
        ("rayman", draw_rayman),
        ("globox", draw_globox),
        ("barbara", draw_barbara),
        ("teensy", draw_teensy),
    ]
    for hname, fn in hero_builders:
        for pose in HERO_POSES:
            sprites.append((f"spr_{hname}_{pose}", f"{hname}_{pose}", fn(pose)))

    for k in ("rayman_fist", "globox_slap", "barbara_axe", "teensy_orb"):
        sprites.append((f"spr_atk_{k}", f"atk_{k}", draw_attack_prop(k)))

    sprites.append(("spr_murfy_0", "murfy_0", draw_murfy(0)))
    sprites.append(("spr_murfy_1", "murfy_1", draw_murfy(1)))
    for i in range(2):
        sprites.append((f"spr_lum_y_{i}", f"lum_y_{i}", draw_lum("yellow", i)))
        sprites.append((f"spr_lum_p_{i}", f"lum_p_{i}", draw_lum("king", i)))
    sprites.append(("spr_cage_intact", "cage_intact", draw_cage(False)))
    sprites.append(("spr_cage_broken", "cage_broken", draw_cage(True)))
    sprites.append(("spr_teensy_free_0", "teensy_free_0", draw_freed_teensy(0)))
    sprites.append(("spr_teensy_free_1", "teensy_free_1", draw_freed_teensy(1)))
    sprites.append(("spr_livid_0", "livid_0", draw_lividstone(0)))
    sprites.append(("spr_livid_1", "livid_1", draw_lividstone(1)))
    sprites.append(("spr_livid_ko", "livid_ko", draw_lividstone(2)))
    sprites.append(("spr_darktoon_0", "darktoon_0", draw_darktoon(0)))
    sprites.append(("spr_darktoon_1", "darktoon_1", draw_darktoon(1)))
    sprites.append(("spr_wasp_0", "wasp_0", draw_wasp(0)))
    sprites.append(("spr_wasp_1", "wasp_1", draw_wasp(1)))
    for f in ("idle", "telegraph", "slam", "hurt"):
        sprites.append((f"spr_boss_{f}", f"boss_{f}", draw_boss(f)))
    for wi in range(4):
        sprites.append((f"spr_drum_w{wi}_0", f"drum_w{wi}_0", draw_drum(wi, False)))
        sprites.append((f"spr_drum_w{wi}_1", f"drum_w{wi}_1", draw_drum(wi, True)))
    sprites.append(("spr_checkpoint_0", "checkpoint_0", draw_checkpoint(False)))
    sprites.append(("spr_checkpoint_1", "checkpoint_1", draw_checkpoint(True)))
    sprites.append(("spr_coin_0", "coin_0", draw_skull_coin(0)))
    sprites.append(("spr_coin_1", "coin_1", draw_skull_coin(1)))
    sprites.append(("spr_heart", "heart", draw_heart()))
    sprites.append(("spr_crate", "crate", draw_crate()))
    sprites.append(("spr_gate_0", "gate_0", draw_goal_gate(0)))
    sprites.append(("spr_gate_1", "gate_1", draw_goal_gate(1)))

    # Tiles (4 worlds x 4 tiles)
    for wi in range(4):
        for ti in range(4):
            sprites.append((f"tile_w{wi}_{ti}", f"tile_w{wi}_{ti}", draw_tile(wi, ti)))

    # Parallax strips
    for wi in range(4):
        sprites.append((f"bg_far_w{wi}", f"bg_far_w{wi}", draw_parallax_far(wi)))
        sprites.append((f"bg_mid_w{wi}", f"bg_mid_w{wi}", draw_parallax_mid(wi)))

    # Build master palette of <= 255 colors (index 0 = transparent)
    # Quantize unique RGB colors by exact count or PIL MEDIANCUT if > 255.
    color_set = set()
    for _, _, im in sprites:
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b, a = px[x, y]
                if a >= 128:
                    color_set.add((r, g, b))

    print(f"Unique opaque RGB colors across all assets: {len(color_set)}")
    if len(color_set) <= 255:
        pal_rgb = sorted(color_set)
    else:
        # Pack all opaque pixels into one strip and quantize to 255 colors
        all_rgb = list(color_set)
        strip = Image.new("RGB", (len(all_rgb), 1))
        strip.putdata(all_rgb)
        q = strip.quantize(colors=255, method=Image.Quantize.MEDIANCUT)
        raw_p = q.getpalette()[:255 * 3]
        pal_rgb = [(raw_p[i * 3], raw_p[i * 3 + 1], raw_p[i * 3 + 2]) for i in range(255)]

    # Fast nearest-color lookup cache
    pal_cache = {}
    def map_color(rgb):
        if rgb in pal_cache:
            return pal_cache[rgb]
        best_i = 1
        best_d = 1e18
        r, g, b = rgb
        for idx, (pr, pg, pb) in enumerate(pal_rgb, start=1):
            dd = (r - pr) ** 2 * 3 + (g - pg) ** 2 * 4 + (b - pb) ** 2 * 2
            if dd < best_d:
                best_d = dd
                best_i = idx
        pal_cache[rgb] = best_i
        return best_i

    # Pack sprite sheet PNG for Web Simulator (row-packed atlas)
    atlas_w = 512
    cx, cy, row_h = 0, 0, 0
    placements = []
    for cname, wname, im in sprites:
        w, h = im.size
        if cx + w > atlas_w:
            cx = 0
            cy += row_h + 1
            row_h = 0
        placements.append((cname, wname, im, cx, cy, w, h))
        cx += w + 1
        row_h = max(row_h, h)
    atlas_h = cy + row_h + 1

    atlas_img = new_canvas(atlas_w, atlas_h)
    atlas_meta = {"width": atlas_w, "height": atlas_h, "sprites": {}, "worlds": WORLD_PALETTES, "heroPoses": HERO_POSES}
    for cname, wname, im, px_, py_, w, h in placements:
        atlas_img.paste(im, (px_, py_))
        atlas_meta["sprites"][wname] = {"x": px_, "y": py_, "w": w, "h": h}

    atlas_img.save(os.path.join(OUT_WEB_DIR, "atlas.png"))
    with open(os.path.join(OUT_WEB_DIR, "atlas.json"), "w", encoding="utf-8") as f:
        json.dump(atlas_meta, f, indent=2)

    # Save 4x visual preview sheet for human inspection
    prev = atlas_img.resize((atlas_w * 2, atlas_h * 2), Image.Resampling.NEAREST)
    bg_prev = Image.new("RGBA", prev.size, hex_rgba("#2B3550"))
    bg_prev.alpha_composite(prev)
    bg_prev.convert("RGB").save(os.path.join(OUT_WEB_DIR, "preview_sheet.png"))

    # Generate Web Catalog Icon (64x64) + Hub 20x20 RGB565 header + 55x56 icon PNG for nwlink
    icon64 = Image.new("RGBA", (64, 64), TRANSP)
    idraw = ImageDraw.Draw(icon64)
    # Vibrant sunburst forest backdrop
    for y in range(64):
        c = lerp_c(hex_rgba("#241252"), hex_rgba("#FF9E1B"), y / 63.0)
        idraw.line([(0, y), (63, y)], fill=c)
    ell(idraw, 32, 30, 27, 27, hex_rgba("#FFD22A", 140))
    ell(idraw, 32, 30, 20, 20, hex_rgba("#FFF294", 190))
    ray_icon = draw_rayman("jump").resize((50, 56), Image.Resampling.NEAREST)
    icon64.alpha_composite(ray_icon, (8, 7))
    # Tiny glowing Lum in top-left corner (never obscures face!)
    lum_icon = draw_lum("yellow", 0).resize((18, 18), Image.Resampling.NEAREST)
    icon64.alpha_composite(lum_icon, (3, 3))
    icon64.save(OUT_ICON_WEB)

    # Also save 55x56 PNG for Epsilon OS nwlink icon
    icon55 = icon64.resize((55, 56), Image.Resampling.LANCZOS)
    icon55.save(os.path.join(OUT_C_DIR, "rayman_icon.png"))

    # Hub 20x20 RGB565 + mask header
    icon20 = icon64.resize((20, 20), Image.Resampling.LANCZOS)
    p20 = icon20.load()
    cols20, mask20 = [], []
    for y in range(20):
        for x in range(20):
            r, g, b, a = p20[x, y]
            # Rounded corner mask
            dx = min(x, 19 - x)
            dy = min(y, 19 - y)
            if (dx == 0 and dy == 0) or a < 128:
                mask20.append(0)
                cols20.append(0)
            else:
                mask20.append(1)
                cols20.append(rgb565(r, g, b))
    with open(OUT_ICON_HDR, "w", encoding="utf-8") as f:
        f.write("/* Auto-generated 20x20 Rayman Legends Hub icon */\n")
        f.write("#ifndef RAYMAN_ICON_DATA_H\n#define RAYMAN_ICON_DATA_H\n#include <stdint.h>\n\n")
        f.write("static const uint16_t s_icon_rayman_rgb[400] = {\n")
        for i in range(0, 400, 10):
            f.write("    " + ", ".join(f"0x{v:04X}" for v in cols20[i:i + 10]) + ",\n")
        f.write("};\n\nstatic const uint8_t s_icon_rayman_mask[400] = {\n")
        for i in range(0, 400, 20):
            f.write("    " + ", ".join(str(v) for v in mask20[i:i + 20]) + ",\n")
        f.write("};\n\n#endif /* RAYMAN_ICON_DATA_H */\n")

    # -----------------------------------------------------------------------
    # Encode sprites as PackBits-like byte RLE over 8-bit palette indices
    # Format per stream:
    #   if tag & 0x80: repeat next byte (count = (tag & 0x7F) + 1)
    #   else: literal run of (tag + 1) bytes
    # -----------------------------------------------------------------------
    def encode_rle(indices):
        out = bytearray()
        i = 0
        n = len(indices)
        while i < n:
            run = 1
            while i + run < n and run < 128 and indices[i + run] == indices[i]:
                run += 1
            if run >= 3:
                out.append(0x80 | (run - 1))
                out.append(indices[i])
                i += run
            else:
                lit_start = i
                lit_len = 0
                while i < n and lit_len < 128:
                    r2 = 1
                    while i + r2 < n and r2 < 3 and indices[i + r2] == indices[i]:
                        r2 += 1
                    if r2 >= 3:
                        break
                    i += 1
                    lit_len += 1
                out.append(lit_len - 1)
                out.extend(indices[lit_start:lit_start + lit_len])
        return bytes(out)

    sprite_blob = bytearray()
    sprite_entries = []
    name_to_id = {}
    for idx, (cname, wname, im) in enumerate(sprites):
        w, h = im.size
        px = im.load()
        raw = [0 if px[x, y][3] < 128 else map_color(px[x, y][:3]) for y in range(h) for x in range(w)]
        comp = encode_rle(raw)
        off = len(sprite_blob)
        sprite_blob.extend(comp)
        sprite_entries.append((cname, idx, w, h, off, len(comp)))
        name_to_id[wname] = idx

    # Write C header & C source
    hdr_path = os.path.join(OUT_C_DIR, "rayman_assets.h")
    src_path = os.path.join(OUT_C_DIR, "rayman_assets.c")

    with open(hdr_path, "w", encoding="utf-8") as f:
        f.write("/* Auto-generated by tools/build_rayman_assets.py - DO NOT EDIT */\n")
        f.write("#ifndef RAYMAN_ASSETS_H\n#define RAYMAN_ASSETS_H\n\n")
        f.write("#include <stdint.h>\n\n")
        f.write("typedef struct {\n    uint16_t w;\n    uint16_t h;\n    uint32_t offset;\n    uint16_t comp_len;\n} rl_sprite_desc_t;\n\n")
        f.write("typedef struct {\n    uint16_t sky_top, sky_mid, sky_bot;\n    uint16_t particle_col;\n} rl_world_pal_t;\n\n")
        f.write(f"#define RL_PALETTE_SIZE {len(pal_rgb) + 1}\n")
        f.write(f"#define RL_SPRITE_COUNT {len(sprite_entries)}\n")
        f.write(f"#define RL_HERO_POSE_COUNT {len(HERO_POSES)}\n\n")
        f.write("extern const uint16_t g_rl_palette[RL_PALETTE_SIZE];\n")
        f.write("extern const rl_sprite_desc_t g_rl_sprites[RL_SPRITE_COUNT];\n")
        f.write(f"extern const uint8_t g_rl_sprite_data[{len(sprite_blob)}];\n")
        f.write("extern const rl_world_pal_t g_rl_world_pal[4];\n\n")
        for cname, idx, w, h, off, clen in sprite_entries:
            f.write(f"#define RL_SPR_{cname.upper()} {idx}\n")
        f.write("\n/* Convenience hero/pose base IDs */\n")
        for hi, (hname, _) in enumerate(hero_builders):
            f.write(f"#define RL_HERO_{hname.upper()}_BASE {name_to_id[hname + '_idle0']}\n")
        for pi, pname in enumerate(HERO_POSES):
            f.write(f"#define RL_POSE_{pname.upper()} {pi}\n")
        f.write("\n#endif /* RAYMAN_ASSETS_H */\n")

    with open(src_path, "w", encoding="utf-8") as f:
        f.write("/* Auto-generated by tools/build_rayman_assets.py - DO NOT EDIT */\n")
        f.write('#include "rayman_assets.h"\n\n')
        f.write("const uint16_t g_rl_palette[RL_PALETTE_SIZE] = {\n    0x0000, /* 0 = transparent */\n")
        p_vals = [f"0x{rgb565(r, g, b):04X}" for (r, g, b) in pal_rgb]
        for i in range(0, len(p_vals), 12):
            f.write("    " + ", ".join(p_vals[i:i + 12]) + ",\n")
        f.write("};\n\n")
        f.write("const rl_world_pal_t g_rl_world_pal[4] = {\n")
        for wp in WORLD_PALETTES:
            st = rgb565(*hex_rgba(wp["sky_top"])[:3])
            sm = rgb565(*hex_rgba(wp["sky_mid"])[:3])
            sb = rgb565(*hex_rgba(wp["sky_bot"])[:3])
            pt = rgb565(*hex_rgba(wp["particle"])[:3])
            f.write(f"    {{ 0x{st:04X}, 0x{sm:04X}, 0x{sb:04X}, 0x{pt:04X} }}, /* {wp['name']} */\n")
        f.write("};\n\n")
        f.write("const rl_sprite_desc_t g_rl_sprites[RL_SPRITE_COUNT] = {\n")
        for cname, idx, w, h, off, clen in sprite_entries:
            f.write(f"    {{ {w}, {h}, {off}, {clen} }}, /* {idx}: {cname} */\n")
        f.write("};\n\n")
        f.write(f"const uint8_t g_rl_sprite_data[{len(sprite_blob)}] = {{\n")
        for i in range(0, len(sprite_blob), 20):
            f.write("    " + ", ".join(f"0x{b:02X}" for b in sprite_blob[i:i + 20]) + ",\n")
        f.write("};\n")

    print(f"Sprites: {len(sprites)} | Palette: {len(pal_rgb) + 1} | Compressed RLE blob: {len(sprite_blob)} bytes ({len(sprite_blob)/1024:.1f} KB)")
    print(f"Atlas PNG: {atlas_w}x{atlas_h} -> {OUT_WEB_DIR}/atlas.png")
    print(f"Web Icon: {OUT_ICON_WEB}")
    print(f"Hub Icon Header: {OUT_ICON_HDR}")


if __name__ == "__main__":
    build_all()
