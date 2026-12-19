/* =========================================================================
 * Rayman Legends - NumWorks Edition (Recreated from scratch)
 * -------------------------------------------------------------------------
 * - 4 playable heroes: Rayman, Globox, Barbara, Grand Minimus (Ptizetre)
 * - 4 worlds with parallax painted backdrops & tilesets:
 *     1. Foret Enchantee (Teensies In Trouble)
 *     2. Haricot Geant (Toad Story)
 *     3. Fiesta Muertos (Fiesta de los Muertos)
 *     4. Olympus Maximus (Boss: Roi Crapaud Cuirasse)
 * - Tight platforming: coyote time, jump buffering, helicopter glide,
 *   wall-slide/wall-jump, ground pound, detached attack prop, bouncy drums,
 *   King Lum Fever (2x), secret Teensy cages, checkpoints, skull coins,
 *   Murfy guide, hitstop, screen shake, particle bursts & floating popups.
 * - DMA-safe 320x16 RGB565 SRAM band renderer (zero malloc, zero flicker).
 * ========================================================================= */

#include "rayman_game.h"
#include "rayman_assets.h"
#include "rayman_levels.h"

#ifndef RAYMAN_HOST_TEST
#include "eadk.h"
#endif

#define RGB565(r, g, b) ((uint16_t)((((r) & 0xF8) << 8) | (((g) & 0xFC) << 3) | (((b) & 0xF8) >> 3)))

#define COL_BLACK   0x0000
#define COL_WHITE   0xFFFF
#define COL_INK     RGB565(26, 16, 40)
#define COL_GOLD    RGB565(255, 210, 42)
#define COL_YELLOW  RGB565(255, 240, 124)
#define COL_ORANGE  RGB565(255, 136, 36)
#define COL_RED     RGB565(232, 48, 60)
#define COL_PINK    RGB565(255, 100, 210)
#define COL_CYAN    RGB565(82, 232, 255)
#define COL_GREEN   RGB565(82, 214, 58)
#define COL_PURPLE  RGB565(120, 62, 200)
#define COL_PANEL   RGB565(24, 18, 46)
#define COL_PANEL2  RGB565(46, 32, 82)
#define COL_GRAY    RGB565(140, 150, 175)

/* Player hitbox (centered inside 28x32 sprite) */
#define P_W 16
#define P_H 24
#define P_OFF_X 6
#define P_OFF_Y 6

/* Global state + DMA-safe band buffer + decoded active world cache */
rl_state_t g_rl;
static uint16_t s_band[RL_SCREEN_W * RL_BAND_H];
static uint8_t s_bg_far[160 * 48];
static uint8_t s_bg_mid[160 * 56];
static uint8_t s_tiles[4][16 * 16];

/* Integer sine table (scaled -127..127, 32 entries) */
static const int8_t s_sin32[32] = {
    0, 25, 49, 71, 90, 106, 117, 125, 127, 125, 117, 106, 90, 71, 49, 25,
    0, -25, -49, -71, -90, -106, -117, -125, -127, -125, -117, -106, -90, -71, -49, -25
};

static const rl_hero_spec_t s_heroes[RL_HERO_COUNT] = {
    { "RAYMAN",  "POING LONG",  860, -2100, 310, 62, 13, 4, 4, 5, 4, RGB565(138, 86, 224) },
    { "GLOBOX",  "GROS SAUT",   760, -2280, 360, 48, 12, 3, 5, 4, 3, RGB565(41, 148, 232) },
    { "BARBARA", "RUSH HACHE",  990, -2060, 350, 52, 11, 5, 4, 5, 3, RGB565(232, 77, 36) },
    { "MINIMUS", "PLANE MAGIE", 820, -2080, 185, 72, 14, 4, 4, 3, 5, RGB565(82, 180, 255) },
};

static const uint16_t s_hero_bases[RL_HERO_COUNT] = {
    RL_HERO_RAYMAN_BASE, RL_HERO_GLOBOX_BASE, RL_HERO_BARBARA_BASE, RL_HERO_TEENSY_BASE
};

static const uint16_t s_hero_atk_spr[RL_HERO_COUNT] = {
    RL_SPR_SPR_ATK_RAYMAN_FIST,
    RL_SPR_SPR_ATK_GLOBOX_SLAP,
    RL_SPR_SPR_ATK_BARBARA_AXE,
    RL_SPR_SPR_ATK_TEENSY_ORB
};

/* =========================================================================
 * Compact 5x7 Bitmap Font (ASCII 32..95, lowercase auto-uppercased)
 * ========================================================================= */
static const uint8_t s_font5x7[64][5] = {
    {0x00,0x00,0x00,0x00,0x00}, /* ' ' */
    {0x00,0x00,0x5F,0x00,0x00}, /* '!' */
    {0x00,0x07,0x00,0x07,0x00}, /* '"' */
    {0x14,0x7F,0x14,0x7F,0x14}, /* '#' */
    {0x24,0x2A,0x7F,0x2A,0x12}, /* '$' */
    {0x23,0x13,0x08,0x64,0x62}, /* '%' */
    {0x36,0x49,0x55,0x22,0x50}, /* '&' */
    {0x00,0x05,0x03,0x00,0x00}, /* ''' */
    {0x00,0x1C,0x22,0x41,0x00}, /* '(' */
    {0x00,0x41,0x22,0x1C,0x00}, /* ')' */
    {0x14,0x08,0x3E,0x08,0x14}, /* '*' */
    {0x08,0x08,0x3E,0x08,0x08}, /* '+' */
    {0x00,0x50,0x30,0x00,0x00}, /* ',' */
    {0x08,0x08,0x08,0x08,0x08}, /* '-' */
    {0x00,0x60,0x60,0x00,0x00}, /* '.' */
    {0x20,0x10,0x08,0x04,0x02}, /* '/' */
    {0x3E,0x51,0x49,0x45,0x3E}, /* '0' */
    {0x00,0x42,0x7F,0x40,0x00}, /* '1' */
    {0x42,0x61,0x51,0x49,0x46}, /* '2' */
    {0x21,0x41,0x45,0x4B,0x31}, /* '3' */
    {0x18,0x14,0x12,0x7F,0x10}, /* '4' */
    {0x27,0x45,0x45,0x45,0x39}, /* '5' */
    {0x3C,0x4A,0x49,0x49,0x30}, /* '6' */
    {0x01,0x71,0x09,0x05,0x03}, /* '7' */
    {0x36,0x49,0x49,0x49,0x36}, /* '8' */
    {0x06,0x49,0x49,0x29,0x1E}, /* '9' */
    {0x00,0x36,0x36,0x00,0x00}, /* ':' */
    {0x00,0x56,0x36,0x00,0x00}, /* ';' */
    {0x08,0x14,0x22,0x41,0x00}, /* '<' */
    {0x14,0x14,0x14,0x14,0x14}, /* '=' */
    {0x00,0x41,0x22,0x14,0x08}, /* '>' */
    {0x02,0x01,0x51,0x09,0x06}, /* '?' */
    {0x32,0x49,0x79,0x41,0x3E}, /* '@' */
    {0x7E,0x11,0x11,0x11,0x7E}, /* 'A' */
    {0x7F,0x49,0x49,0x49,0x36}, /* 'B' */
    {0x3E,0x41,0x41,0x41,0x22}, /* 'C' */
    {0x7F,0x41,0x41,0x22,0x1C}, /* 'D' */
    {0x7F,0x49,0x49,0x49,0x41}, /* 'E' */
    {0x7F,0x09,0x09,0x09,0x01}, /* 'F' */
    {0x3E,0x41,0x49,0x49,0x7A}, /* 'G' */
    {0x7F,0x08,0x08,0x08,0x7F}, /* 'H' */
    {0x00,0x41,0x7F,0x41,0x00}, /* 'I' */
    {0x20,0x40,0x41,0x3F,0x01}, /* 'J' */
    {0x7F,0x08,0x14,0x22,0x41}, /* 'K' */
    {0x7F,0x40,0x40,0x40,0x40}, /* 'L' */
    {0x7F,0x02,0x0C,0x02,0x7F}, /* 'M' */
    {0x7F,0x04,0x08,0x10,0x7F}, /* 'N' */
    {0x3E,0x41,0x41,0x41,0x3E}, /* 'O' */
    {0x7F,0x09,0x09,0x09,0x06}, /* 'P' */
    {0x3E,0x41,0x51,0x21,0x5E}, /* 'Q' */
    {0x7F,0x09,0x19,0x29,0x46}, /* 'R' */
    {0x46,0x49,0x49,0x49,0x31}, /* 'S' */
    {0x01,0x01,0x7F,0x01,0x01}, /* 'T' */
    {0x3F,0x40,0x40,0x40,0x3F}, /* 'U' */
    {0x1F,0x20,0x40,0x20,0x1F}, /* 'V' */
    {0x3F,0x40,0x38,0x40,0x3F}, /* 'W' */
    {0x63,0x14,0x08,0x14,0x63}, /* 'X' */
    {0x07,0x08,0x70,0x08,0x07}, /* 'Y' */
    {0x61,0x51,0x49,0x45,0x43}, /* 'Z' */
    {0x00,0x7F,0x41,0x41,0x00}, /* '[' */
    {0x02,0x04,0x08,0x10,0x20}, /* '\' */
    {0x00,0x41,0x41,0x7F,0x00}, /* ']' */
    {0x04,0x02,0x01,0x02,0x04}, /* '^' */
    {0x40,0x40,0x40,0x40,0x40}, /* '_' */
};

/* =========================================================================
 * Utilities
 * ========================================================================= */
static uint32_t rl_rand(void) {
    uint32_t x = g_rl.rng ? g_rl.rng : 0xA3C59AC3u;
    x ^= x << 13;
    x ^= x >> 17;
    x ^= x << 5;
    g_rl.rng = x;
    return x;
}

static uint16_t rl_lerp565(uint16_t a, uint16_t b, int num, int den) {
    if (num <= 0) return a;
    if (num >= den) return b;
    int ar = (a >> 11) & 31, ag = (a >> 5) & 63, ab = a & 31;
    int br = (b >> 11) & 31, bg = (b >> 5) & 63, bb = b & 31;
    int r = ar + ((br - ar) * num) / den;
    int g = ag + ((bg - ag) * num) / den;
    int bl = ab + ((bb - ab) * num) / den;
    return (uint16_t)((r << 11) | (g << 5) | bl);
}

static void rl_str_copy(char *dst, const char *src, int maxlen) {
    int i = 0;
    while (src[i] && i < maxlen - 1) {
        dst[i] = src[i];
        i++;
    }
    dst[i] = '\0';
}

static void rl_u32_append(char *dst, int *pos, int maxlen, uint32_t v, int min_digits) {
    char tmp[12];
    int n = 0;
    if (v == 0) tmp[n++] = '0';
    while (v > 0 && n < 10) {
        tmp[n++] = (char)('0' + (v % 10));
        v /= 10;
    }
    while (n < min_digits && n < 10) tmp[n++] = '0';
    while (n > 0 && *pos < maxlen - 1) dst[(*pos)++] = tmp[--n];
    dst[*pos] = '\0';
}

static int rl_strlen(const char *s) {
    int n = 0;
    while (s[n]) n++;
    return n;
}

static bool rl_overlap(int ax, int ay, int aw, int ah, int bx, int by, int bw, int bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

/* =========================================================================
 * RLE Decoder & World Asset Cache
 * ========================================================================= */
static void rl_decode_sprite_raw(uint16_t spr_id, uint8_t *dst, int max_pixels) {
    const rl_sprite_desc_t *sd = &g_rl_sprites[spr_id];
    const uint8_t *src = g_rl_sprite_data + sd->offset;
    const uint8_t *end = src + sd->comp_len;
    int out = 0;
    int total = (int)sd->w * (int)sd->h;
    if (total > max_pixels) total = max_pixels;
    while (src < end && out < total) {
        uint8_t tag = *src++;
        if (tag & 0x80) {
            int cnt = (tag & 0x7F) + 1;
            if (src >= end) break;
            uint8_t val = *src++;
            while (cnt-- > 0 && out < total) dst[out++] = val;
        } else {
            int cnt = tag + 1;
            while (cnt-- > 0 && src < end && out < total) dst[out++] = *src++;
        }
    }
    while (out < total) dst[out++] = 0;
}

static void rl_cache_world_assets(uint8_t world) {
    static const uint16_t s_far_ids[4] = {
        RL_SPR_BG_FAR_W0, RL_SPR_BG_FAR_W1, RL_SPR_BG_FAR_W2, RL_SPR_BG_FAR_W3
    };
    static const uint16_t s_mid_ids[4] = {
        RL_SPR_BG_MID_W0, RL_SPR_BG_MID_W1, RL_SPR_BG_MID_W2, RL_SPR_BG_MID_W3
    };
    static const uint16_t s_tile_bases[4] = {
        RL_SPR_TILE_W0_0, RL_SPR_TILE_W1_0, RL_SPR_TILE_W2_0, RL_SPR_TILE_W3_0
    };
    rl_decode_sprite_raw(s_far_ids[world], s_bg_far, 160 * 48);
    rl_decode_sprite_raw(s_mid_ids[world], s_bg_mid, 160 * 56);
    for (int t = 0; t < 4; t++) {
        rl_decode_sprite_raw((uint16_t)(s_tile_bases[world] + t), s_tiles[t], 16 * 16);
    }
}

/* =========================================================================
 * Band-Buffer Drawing Primitives (zero flicker!)
 * ========================================================================= */
static inline void rl_band_rect(int x, int y, int w, int h, uint16_t col, int by) {
    int y0 = y;
    int y1 = y + h;
    if (y0 < by) y0 = by;
    if (y1 > by + RL_BAND_H) y1 = by + RL_BAND_H;
    if (y0 >= y1) return;
    int x0 = x < 0 ? 0 : x;
    int x1 = x + w > RL_SCREEN_W ? RL_SCREEN_W : x + w;
    if (x0 >= x1) return;
    for (int yy = y0; yy < y1; yy++) {
        uint16_t *row = &s_band[(yy - by) * RL_SCREEN_W];
        for (int xx = x0; xx < x1; xx++) row[xx] = col;
    }
}

static void rl_band_border_box(int x, int y, int w, int h, uint16_t fill, uint16_t border, int by) {
    rl_band_rect(x, y, w, h, border, by);
    rl_band_rect(x + 2, y + 2, w - 4, h - 4, fill, by);
}

static void rl_band_circle_solid(int cx, int cy, int r, uint16_t col, int by) {
    int r2 = r * r;
    int y0 = cy - r; if (y0 < by) y0 = by;
    int y1 = cy + r + 1; if (y1 > by + RL_BAND_H) y1 = by + RL_BAND_H;
    for (int yy = y0; yy < y1; yy++) {
        int dy = yy - cy;
        uint16_t *row = &s_band[(yy - by) * RL_SCREEN_W];
        int x0 = cx - r; if (x0 < 0) x0 = 0;
        int x1 = cx + r + 1; if (x1 > RL_SCREEN_W) x1 = RL_SCREEN_W;
        for (int xx = x0; xx < x1; xx++) {
            int dx = xx - cx;
            if (dx * dx + dy * dy <= r2) row[xx] = col;
        }
    }
}

static void rl_blit_sprite_band(uint16_t spr_id, int dst_x, int dst_y, bool flip_x, bool flash, int by) {
    const rl_sprite_desc_t *sd = &g_rl_sprites[spr_id];
    int sw = sd->w, sh = sd->h;
    if (dst_x + sw <= 0 || dst_x >= RL_SCREEN_W) return;
    if (dst_y + sh <= by || dst_y >= by + RL_BAND_H) return;

    int sy_min = by - dst_y; if (sy_min < 0) sy_min = 0;
    int sy_max = by + RL_BAND_H - dst_y; if (sy_max > sh) sy_max = sh;
    int min_idx = sy_min * sw;
    int max_idx = sy_max * sw;

    const uint8_t *src = g_rl_sprite_data + sd->offset;
    const uint8_t *end = src + sd->comp_len;
    int p = 0;
    while (src < end && p < max_idx) {
        uint8_t tag = *src++;
        if (tag & 0x80) {
            int cnt = (tag & 0x7F) + 1;
            if (src >= end) break;
            uint8_t val = *src++;
            int p_end = p + cnt;
            if (p_end > min_idx && val != 0) {
                int s = p < min_idx ? min_idx : p;
                int e = p_end > max_idx ? max_idx : p_end;
                uint16_t col = flash ? COL_WHITE : g_rl_palette[val];
                for (int k = s; k < e; k++) {
                    int lx = k % sw;
                    int ly = k / sw;
                    int xx = flip_x ? (dst_x + sw - 1 - lx) : (dst_x + lx);
                    if (xx >= 0 && xx < RL_SCREEN_W) {
                        s_band[(dst_y + ly - by) * RL_SCREEN_W + xx] = col;
                    }
                }
            }
            p = p_end;
        } else {
            int cnt = tag + 1;
            int p_end = p + cnt;
            if (p_end > min_idx) {
                int s = p < min_idx ? min_idx : p;
                int e = p_end > max_idx ? max_idx : p_end;
                for (int k = s; k < e; k++) {
                    uint8_t val = src[k - p];
                    if (val != 0) {
                        int lx = k % sw;
                        int ly = k / sw;
                        int xx = flip_x ? (dst_x + sw - 1 - lx) : (dst_x + lx);
                        if (xx >= 0 && xx < RL_SCREEN_W) {
                            s_band[(dst_y + ly - by) * RL_SCREEN_W + xx] = flash ? COL_WHITE : g_rl_palette[val];
                        }
                    }
                }
            }
            src += cnt;
            p = p_end;
        }
    }
}

static void rl_blit_strip_band(const uint8_t *strip, int sw, int sh, int scroll_x, int top_y, int by) {
    int y0 = top_y < by ? by : top_y;
    int y1 = top_y + sh;
    if (y1 > by + RL_BAND_H) y1 = by + RL_BAND_H;
    if (y0 >= y1) return;
    int off = scroll_x % sw;
    if (off < 0) off += sw;
    for (int yy = y0; yy < y1; yy++) {
        const uint8_t *sr = &strip[(yy - top_y) * sw];
        uint16_t *dr = &s_band[(yy - by) * RL_SCREEN_W];
        int sx = off;
        for (int xx = 0; xx < RL_SCREEN_W; xx++) {
            uint8_t v = sr[sx];
            if (v) dr[xx] = g_rl_palette[v];
            if (++sx >= sw) sx = 0;
        }
    }
}

static void rl_text_band(const char *txt, int x, int y, int scale, uint16_t fg, uint16_t shadow, bool use_shadow, int by) {
    int h = 7 * scale;
    if (y + h + (use_shadow ? scale : 0) <= by || y >= by + RL_BAND_H) return;
    int cx = x;
    for (int i = 0; txt[i]; i++) {
        char ch = txt[i];
        if (ch >= 'a' && ch <= 'z') ch = (char)(ch - 32);
        int idx = (int)ch - 32;
        if (idx < 0 || idx >= 64) idx = 0;
        for (int c = 0; c < 5; c++) {
            uint8_t col_bits = s_font5x7[idx][c];
            for (int r = 0; r < 7; r++) {
                if ((col_bits >> r) & 1) {
                    if (use_shadow) {
                        rl_band_rect(cx + c * scale + 1, y + r * scale + 1, scale, scale, shadow, by);
                    }
                    rl_band_rect(cx + c * scale, y + r * scale, scale, scale, fg, by);
                }
            }
        }
        cx += 6 * scale;
    }
}

static void rl_text_center_band(const char *txt, int y, int scale, uint16_t fg, uint16_t shadow, int by) {
    int w = rl_strlen(txt) * 6 * scale - scale;
    rl_text_band(txt, (RL_SCREEN_W - w) / 2, y, scale, fg, shadow, true, by);
}

/* =========================================================================
 * VFX Spawners
 * ========================================================================= */
static void rl_spawn_part(int x, int y, int vx, int vy, uint16_t col, uint8_t life, uint8_t sz) {
    for (int i = 0; i < RL_MAX_PARTICLES; i++) {
        if (!g_rl.parts[i].active) {
            g_rl.parts[i].active = 1;
            g_rl.parts[i].x = (int16_t)(x << 4);
            g_rl.parts[i].y = (int16_t)(y << 4);
            g_rl.parts[i].vx = (int16_t)vx;
            g_rl.parts[i].vy = (int16_t)vy;
            g_rl.parts[i].color = col;
            g_rl.parts[i].life = life;
            g_rl.parts[i].size = sz;
            return;
        }
    }
}

static void rl_burst(int x, int y, uint16_t col1, uint16_t col2, int count) {
    for (int i = 0; i < count; i++) {
        int vx = (int)(rl_rand() % 90) - 45;
        int vy = -((int)(rl_rand() % 65) + 15);
        rl_spawn_part(x, y, vx, vy, (i & 1) ? col1 : col2, (uint8_t)(12 + (rl_rand() % 14)), (uint8_t)(2 + (i & 1)));
    }
}

static void rl_spawn_popup(int x, int y, const char *txt, uint16_t col) {
    for (int i = 0; i < RL_MAX_POPUPS; i++) {
        if (!g_rl.pops[i].active) {
            g_rl.pops[i].active = 1;
            g_rl.pops[i].x = (int16_t)x;
            g_rl.pops[i].y = (int16_t)y;
            g_rl.pops[i].life = 36;
            g_rl.pops[i].color = col;
            rl_str_copy(g_rl.pops[i].text, txt, 12);
            return;
        }
    }
}

/* =========================================================================
 * Level Loading & Reset
 * ========================================================================= */
void rl_load_level(uint8_t world) {
    if (world >= RL_WORLD_COUNT) world = 0;
    g_rl.world = world;
    rl_cache_world_assets(world);

    const rl_level_def_t *lv = &g_rl_levels[world];
    for (int y = 0; y < RL_LVL_H; y++)
        for (int x = 0; x < RL_LVL_W; x++)
            g_rl.tiles[y][x] = 0;

    for (int i = 0; i < lv->rect_count; i++) {
        const rl_rect_def_t *r = &lv->rects[i];
        for (int dy = 0; dy < r->h; dy++) {
            for (int dx = 0; dx < r->w; dx++) {
                int tx = r->x + dx;
                int ty = r->y + dy;
                if (tx < RL_LVL_W && ty < RL_LVL_H) {
                    if (r->kind == 1) g_rl.tiles[ty][tx] = (dy == 0) ? 1 : 2;
                    else g_rl.tiles[ty][tx] = r->kind;
                }
            }
        }
    }

    g_rl.ent_count = 0;
    g_rl.boss_active = 0;
    g_rl.boss_dead = 0;
    g_rl.boss_hp = 5;
    g_rl.boss_max_hp = 5;
    g_rl.shock_active = 0;
    for (int i = 0; i < RL_MAX_ENTITIES; i++) g_rl.ents[i].active = 0;

    for (int i = 0; i < lv->ent_count && g_rl.ent_count < RL_MAX_ENTITIES; i++) {
        const rl_ent_def_t *ed = &lv->ents[i];
        rl_entity_t *e = &g_rl.ents[g_rl.ent_count++];
        e->type = ed->type;
        e->active = 1;
        e->state = 0;
        e->dir = 0;
        e->timer = (uint16_t)(i * 11);
        e->base_x = (int16_t)(ed->tx * 16);
        e->base_y = (int16_t)(ed->ty * 16);
        if (ed->type == RL_ENT_DRUM) e->base_y = (int16_t)(ed->ty * 16 - 4);
        if (ed->type == RL_ENT_CHECKPOINT) e->base_y = (int16_t)(ed->ty * 16 + 2);
        if (ed->type == RL_ENT_GATE) e->base_y = (int16_t)(ed->ty * 16 + 12);
        if (ed->type == RL_ENT_BOSS) {
            e->base_y = (int16_t)(12 * 16 - 48);
            e->hp = 5;
        } else {
            e->hp = 1;
        }
        e->x = e->base_x;
        e->y = e->base_y;
        e->vx = 0;
        e->vy = 0;
        e->min_x = (int16_t)((ed->tx - (int)ed->span) * 16);
        e->max_x = (int16_t)((ed->tx + (int)ed->span) * 16);
        if (e->min_x < 0) e->min_x = 0;
    }

    g_rl.lum_count = 0;
    for (int i = 0; i < RL_MAX_LUMS; i++) g_rl.lums[i].active = 0;
    for (int i = 0; i < lv->lum_count && g_rl.lum_count < RL_MAX_LUMS; i++) {
        rl_lum_t *l = &g_rl.lums[g_rl.lum_count++];
        l->active = 1;
        l->kind = lv->lums[i].kind;
        l->x = (int16_t)(lv->lums[i].tx * 16 + 1);
        l->y = (int16_t)(lv->lums[i].ty * 16 + 1);
        l->phase = (uint16_t)(i * 7);
    }

    g_rl.level_len_px = (uint16_t)(RL_LVL_W * RL_TILE_SZ);
    g_rl.cp_x = (int16_t)(lv->spawn_tx * 16);
    g_rl.cp_y = (int16_t)(lv->spawn_ty * 16);
    g_rl.cp_lit = 0;
    g_rl.px = (int32_t)g_rl.cp_x << 8;
    g_rl.py = (int32_t)g_rl.cp_y << 8;
    g_rl.pvx = 0;
    g_rl.pvy = 0;
    g_rl.facing = 1;
    g_rl.grounded = 0;
    g_rl.gliding = 0;
    g_rl.wall_slide = 0;
    g_rl.crouching = 0;
    g_rl.pounding = 0;
    g_rl.coyote = 0;
    g_rl.jump_buf = 0;
    g_rl.invuln = 0;
    g_rl.hurt_timer = 0;
    g_rl.atk_timer = 0;
    g_rl.atk_cd = 0;
    g_rl.atk_hit_id = 0xFF;
    g_rl.hp = 3;
    g_rl.max_hp = 3;
    g_rl.cam_x = 0;
    g_rl.lums_got = 0;
    g_rl.lums_total = (uint8_t)lv->lum_count;
    g_rl.teensies_got = 0;
    g_rl.coins_got = 0;
    g_rl.fever_timer = 0;
    g_rl.hitstop = 0;
    g_rl.shake = 0;
    g_rl.level_frames = 0;

    for (int i = 0; i < RL_MAX_PARTICLES; i++) g_rl.parts[i].active = 0;
    for (int i = 0; i < RL_MAX_POPUPS; i++) g_rl.pops[i].active = 0;
    for (int i = 0; i < RL_MAX_ATMOS; i++) {
        g_rl.atmos[i].x = (int16_t)(rl_rand() % RL_SCREEN_W);
        g_rl.atmos[i].y = (int16_t)(rl_rand() % RL_SCREEN_H);
        g_rl.atmos[i].spd = (uint8_t)(1 + (rl_rand() % 2));
        g_rl.atmos[i].sz = (uint8_t)(1 + (i % 2));
    }
}

void rl_init(void) {
    g_rl.rng = 0x517CC1B7u;
    g_rl.mode = RL_MODE_TITLE;
    g_rl.hero = RL_HERO_RAYMAN;
    g_rl.world = 0;
    g_rl.menu_idx = 0;
    g_rl.unlocked_worlds = 4; /* All 4 worlds selectable so players can explore freely! */
    g_rl.tick = 0;
    for (int i = 0; i < RL_WORLD_COUNT; i++) {
        g_rl.best_teensies[i] = 0;
        g_rl.best_lums[i] = 0;
        g_rl.best_medal[i] = 0;
    }
    g_rl.prev_up = g_rl.prev_atk = g_rl.prev_ok = g_rl.prev_back = 0;
    g_rl.prev_left = g_rl.prev_right = g_rl.prev_down = 0;
    rl_load_level(0);
}

/* =========================================================================
 * Collision Helpers
 * ========================================================================= */
static uint8_t rl_tile_at(int tx, int ty) {
    if (tx < 0 || tx >= RL_LVL_W) return 4;
    if (ty < 0) return 0;
    if (ty >= RL_LVL_H) return 0;
    return g_rl.tiles[ty][tx];
}

static bool rl_is_solid(uint8_t t) {
    return t == 1 || t == 2 || t == 4;
}

static void rl_damage_player(int knock_dir) {
    if (g_rl.invuln > 0 || g_rl.mode != RL_MODE_PLAY) return;
    g_rl.hp--;
    g_rl.invuln = 55;
    g_rl.hurt_timer = 16;
    g_rl.hitstop = 3;
    g_rl.shake = 6;
    g_rl.pounding = 0;
    g_rl.pvx = knock_dir * 700;
    g_rl.pvy = -1250;
    g_rl.grounded = 0;
    rl_burst((g_rl.px >> 8) + 14, (g_rl.py >> 8) + 14, COL_RED, COL_YELLOW, 10);
    if (g_rl.hp == 0) {
        g_rl.mode = RL_MODE_GAMEOVER;
        g_rl.menu_idx = 0;
    }
}

static void rl_respawn_cp(void) {
    g_rl.px = (int32_t)g_rl.cp_x << 8;
    g_rl.py = (int32_t)g_rl.cp_y << 8;
    g_rl.pvx = 0;
    g_rl.pvy = 0;
    g_rl.pounding = 0;
    g_rl.gliding = 0;
    g_rl.invuln = 50;
    g_rl.hp--;
    if (g_rl.hp == 0) {
        g_rl.mode = RL_MODE_GAMEOVER;
        g_rl.menu_idx = 0;
    }
}

static void rl_trigger_clear(void) {
    g_rl.mode = RL_MODE_CLEAR;
    g_rl.menu_idx = 0;
    uint8_t w = g_rl.world;
    if (g_rl.teensies_got > g_rl.best_teensies[w]) g_rl.best_teensies[w] = g_rl.teensies_got;
    if (g_rl.lums_got > g_rl.best_lums[w]) g_rl.best_lums[w] = g_rl.lums_got;
    int score = (int)g_rl.teensies_got * 25 + ((int)g_rl.lums_got * 100) / (g_rl.lums_total ? g_rl.lums_total : 1) + (int)g_rl.coins_got * 15;
    uint8_t medal = (score >= 165) ? 4 : (score >= 120) ? 3 : (score >= 70) ? 2 : 1;
    if (medal > g_rl.best_medal[w]) g_rl.best_medal[w] = medal;
}

static void rl_hit_entity(int idx, bool from_pound) {
    rl_entity_t *e = &g_rl.ents[idx];
    if (!e->active) return;

    if (e->type == RL_ENT_CAGE && e->state == 0) {
        e->state = 1;
        e->timer = 0;
        g_rl.teensies_got++;
        g_rl.hitstop = 4;
        g_rl.shake = 5;
        rl_burst(e->x + 14, e->y + 14, COL_GOLD, COL_CYAN, 16);
        rl_spawn_popup(e->x, e->y - 6, "PTIZETRE!", COL_CYAN);
        return;
    }
    if (e->type == RL_ENT_CRATE) {
        e->active = 0;
        g_rl.lums_got = (uint8_t)(g_rl.lums_got + 2);
        g_rl.hitstop = 2;
        g_rl.shake = 3;
        rl_burst(e->x + 10, e->y + 10, RGB565(186, 120, 56), COL_GOLD, 10);
        rl_spawn_popup(e->x, e->y - 4, "+2 LUM", COL_GOLD);
        return;
    }
    if (e->type == RL_ENT_LIVIDSTONE || e->type == RL_ENT_DARKTOON || e->type == RL_ENT_WASP) {
        if (e->state == 2) return;
        e->state = 2; /* KO flying animation */
        e->timer = 26;
        e->vy = -1200;
        e->vx = g_rl.facing * 900;
        g_rl.hitstop = 3;
        g_rl.shake = 4;
        uint8_t bonus = g_rl.fever_timer > 0 ? 4 : 2;
        g_rl.lums_got = (uint8_t)(g_rl.lums_got + bonus);
        rl_burst(e->x + 12, e->y + 12, COL_YELLOW, COL_WHITE, 12);
        rl_spawn_popup(e->x, e->y - 6, bonus == 4 ? "+4 KO!" : "+2 KO!", COL_YELLOW);
        if (from_pound) g_rl.pvy = -1650;
        return;
    }
    if (e->type == RL_ENT_BOSS && !g_rl.boss_dead && e->state != 3) {
        e->hp--;
        g_rl.boss_hp = e->hp;
        e->state = 3; /* hurt invuln */
        e->timer = 32;
        g_rl.hitstop = 5;
        g_rl.shake = 8;
        rl_burst(e->x + 24, e->y + 20, COL_RED, COL_GOLD, 16);
        rl_spawn_popup(e->x + 10, e->y - 8, "BAM!", COL_ORANGE);
        if (from_pound) g_rl.pvy = -1850;
        if (e->hp <= 0) {
            g_rl.boss_dead = 1;
            e->active = 0;
            g_rl.shock_active = 0;
            g_rl.lums_got = (uint8_t)(g_rl.lums_got + 10);
            rl_burst(e->x + 24, e->y + 24, COL_GOLD, COL_PINK, 26);
            rl_spawn_popup(e->x, e->y, "VICTOIRE!", COL_GOLD);
        }
    }
}

/* =========================================================================
 * Simulation Step (fixed 30 Hz feel, crisp physics!)
 * ========================================================================= */
static void rl_step_vfx(void) {
    for (int i = 0; i < RL_MAX_ATMOS; i++) {
        g_rl.atmos[i].x -= g_rl.atmos[i].spd;
        if (g_rl.world == 3) {
            g_rl.atmos[i].y -= 1; /* rising embers */
            if (g_rl.atmos[i].y < 0) g_rl.atmos[i].y = RL_SCREEN_H - 1;
        } else {
            if ((g_rl.tick + i) & 1) g_rl.atmos[i].y += (s_sin32[(g_rl.tick + i * 3) & 31] > 0) ? 1 : -1;
            if (g_rl.atmos[i].y < 0) g_rl.atmos[i].y = RL_SCREEN_H - 1;
            if (g_rl.atmos[i].y >= RL_SCREEN_H) g_rl.atmos[i].y = 0;
        }
        if (g_rl.atmos[i].x < 0) g_rl.atmos[i].x += RL_SCREEN_W;
    }

    for (int i = 0; i < RL_MAX_PARTICLES; i++) {
        rl_particle_t *p = &g_rl.parts[i];
        if (!p->active) continue;
        p->x += p->vx;
        p->y += p->vy;
        p->vy += 4;
        if (--p->life == 0) p->active = 0;
    }
    for (int i = 0; i < RL_MAX_POPUPS; i++) {
        rl_popup_t *po = &g_rl.pops[i];
        if (!po->active) continue;
        po->y -= 1;
        if (--po->life == 0) po->active = 0;
    }
}

static void rl_step_play(uint8_t left, uint8_t right, uint8_t up, uint8_t down,
                         uint8_t ok, uint8_t atk, uint8_t back,
                         uint8_t p_up, uint8_t p_ok, uint8_t p_atk, uint8_t p_back) {
    (void)atk; (void)back;
    if (p_back) {
        g_rl.mode = RL_MODE_PAUSE;
        g_rl.menu_idx = 0;
        return;
    }
    if (g_rl.hitstop > 0) {
        g_rl.hitstop--;
        if (g_rl.shake > 0) g_rl.shake--;
        return;
    }
    if (g_rl.shake > 0) g_rl.shake--;
    if (g_rl.invuln > 0) g_rl.invuln--;
    if (g_rl.hurt_timer > 0) g_rl.hurt_timer--;
    if (g_rl.fever_timer > 0) g_rl.fever_timer--;
    if (g_rl.atk_cd > 0) g_rl.atk_cd--;
    g_rl.level_frames++;

    const rl_hero_spec_t *hs = &s_heroes[g_rl.hero];
    uint8_t jump_press = (uint8_t)(p_up | p_ok);
    uint8_t jump_hold = (uint8_t)(up | ok);

    if (jump_press) g_rl.jump_buf = 6;
    else if (g_rl.jump_buf > 0) g_rl.jump_buf--;

    /* Horizontal movement */
    if (g_rl.hurt_timer == 0) {
        int32_t accel = g_rl.grounded ? 190 : 145;
        int32_t max_spd = hs->max_speed;
        if (down && g_rl.grounded) {
            g_rl.crouching = 1;
            max_spd = max_spd / 2;
        } else {
            g_rl.crouching = 0;
        }
        if (left) {
            g_rl.pvx -= accel;
            if (g_rl.pvx < -max_spd) g_rl.pvx = -max_spd;
            g_rl.facing = -1;
        } else if (right) {
            g_rl.pvx += accel;
            if (g_rl.pvx > max_spd) g_rl.pvx = max_spd;
            g_rl.facing = 1;
        } else {
            int32_t dec = g_rl.grounded ? 210 : 60;
            if (g_rl.pvx > dec) g_rl.pvx -= dec;
            else if (g_rl.pvx < -dec) g_rl.pvx += dec;
            else g_rl.pvx = 0;
        }
    }

    /* Mid-air ground pound (Down pressed while airborne) */
    if (!g_rl.grounded && down && !g_rl.prev_down && !g_rl.pounding && g_rl.hurt_timer == 0) {
        g_rl.pounding = 1;
        g_rl.gliding = 0;
        g_rl.pvy = 2400;
        g_rl.pvx /= 3;
    }

    /* Attack (detached Rayman fist / Globox slap / Barbara axe / Teensy orb) */
    if (p_atk && g_rl.atk_cd == 0 && g_rl.hurt_timer == 0) {
        g_rl.atk_timer = (uint8_t)hs->atk_frames;
        g_rl.atk_cd = (uint8_t)(hs->atk_frames + 5);
        g_rl.atk_dir = g_rl.facing;
        g_rl.atk_hit_id = 0xFF;
    }

    if (g_rl.atk_timer > 0) {
        g_rl.atk_timer--;
        int elapsed = hs->atk_frames - g_rl.atk_timer;
        int half = hs->atk_frames / 2;
        int dist = (elapsed <= half)
            ? (elapsed * hs->atk_range) / (half ? half : 1)
            : (g_rl.atk_timer * hs->atk_range) / (half ? half : 1);
        g_rl.atk_x = (int16_t)((g_rl.px >> 8) + 6 + g_rl.atk_dir * (10 + dist));
        g_rl.atk_y = (int16_t)((g_rl.py >> 8) + 10);
    }

    /* Jump / Wall-jump / Coyote time */
    if (g_rl.grounded) g_rl.coyote = 6;
    else if (g_rl.coyote > 0) g_rl.coyote--;

    if (g_rl.jump_buf > 0) {
        if (g_rl.coyote > 0) {
            g_rl.pvy = hs->jump_vel;
            g_rl.grounded = 0;
            g_rl.coyote = 0;
            g_rl.jump_buf = 0;
            g_rl.pounding = 0;
            rl_burst((g_rl.px >> 8) + 14, (g_rl.py >> 8) + 28, COL_WHITE, COL_YELLOW, 5);
        } else if (g_rl.wall_slide != 0) {
            g_rl.pvy = hs->jump_vel + 120;
            g_rl.pvx = -g_rl.wall_slide * (hs->max_speed + 120);
            g_rl.facing = (int8_t)(-g_rl.wall_slide);
            g_rl.wall_slide = 0;
            g_rl.jump_buf = 0;
            rl_burst((g_rl.px >> 8) + 14, (g_rl.py >> 8) + 16, COL_WHITE, COL_CYAN, 6);
        }
    }

    /* Variable jump height + helicopter glide */
    if (!jump_hold && g_rl.pvy < -750 && !g_rl.pounding) g_rl.pvy = -750;
    if (!g_rl.grounded && !g_rl.pounding && g_rl.pvy > 120 && jump_hold) {
        g_rl.gliding = 1;
    } else if (!jump_hold || g_rl.grounded) {
        g_rl.gliding = 0;
    }

    /* Gravity */
    if (g_rl.pounding) {
        g_rl.pvy = 2400;
    } else if (g_rl.gliding) {
        g_rl.pvy += 120;
        if (g_rl.pvy > hs->glide_fall) g_rl.pvy = hs->glide_fall;
    } else {
        g_rl.pvy += 165;
        int32_t max_fall = (g_rl.wall_slide != 0) ? 520 : 2150;
        if (g_rl.pvy > max_fall) g_rl.pvy = max_fall;
    }

    /* Move X & collide solid walls */
    g_rl.px += g_rl.pvx;
    if (g_rl.px < 0) g_rl.px = 0;
    if (g_rl.world == 3 && g_rl.boss_active && !g_rl.boss_dead) {
        int32_t min_ax = (int32_t)(112 * 16) << 8;
        int32_t max_ax = (int32_t)(130 * 16) << 8;
        if (g_rl.px < min_ax) g_rl.px = min_ax;
        if (g_rl.px > max_ax) g_rl.px = max_ax;
    }
    int bx = (g_rl.px >> 8) + P_OFF_X;
    int by_ = (g_rl.py >> 8) + P_OFF_Y;
    g_rl.wall_slide = 0;

    if (g_rl.pvx > 0) {
        int tx = (bx + P_W - 1) / RL_TILE_SZ;
        int ty0 = by_ / RL_TILE_SZ;
        int ty1 = (by_ + P_H - 1) / RL_TILE_SZ;
        if (rl_is_solid(rl_tile_at(tx, ty0)) || rl_is_solid(rl_tile_at(tx, ty1))) {
            g_rl.px = (int32_t)(tx * RL_TILE_SZ - P_OFF_X - P_W) << 8;
            g_rl.pvx = 0;
            if (!g_rl.grounded && right) g_rl.wall_slide = 1;
        }
    } else if (g_rl.pvx < 0) {
        int tx = bx / RL_TILE_SZ;
        int ty0 = by_ / RL_TILE_SZ;
        int ty1 = (by_ + P_H - 1) / RL_TILE_SZ;
        if (rl_is_solid(rl_tile_at(tx, ty0)) || rl_is_solid(rl_tile_at(tx, ty1))) {
            g_rl.px = (int32_t)((tx + 1) * RL_TILE_SZ - P_OFF_X) << 8;
            g_rl.pvx = 0;
            if (!g_rl.grounded && left) g_rl.wall_slide = -1;
        }
    }

    /* Move Y & collide floors/one-way platforms */
    int old_bot = (g_rl.py >> 8) + P_OFF_Y + P_H;
    g_rl.py += g_rl.pvy;
    bx = (g_rl.px >> 8) + P_OFF_X;
    by_ = (g_rl.py >> 8) + P_OFF_Y;
    bool was_pound = g_rl.pounding;
    g_rl.grounded = 0;

    if (g_rl.pvy >= 0) {
        int bot = by_ + P_H;
        int ty = bot / RL_TILE_SZ;
        int tx0 = bx / RL_TILE_SZ;
        int tx1 = (bx + P_W - 1) / RL_TILE_SZ;
        uint8_t t0 = rl_tile_at(tx0, ty);
        uint8_t t1 = rl_tile_at(tx1, ty);
        bool hit_solid = rl_is_solid(t0) || rl_is_solid(t1);
        bool hit_plat = ((t0 == 3) || (t1 == 3)) && old_bot <= ty * RL_TILE_SZ + 5;
        if (hit_solid || hit_plat) {
            g_rl.py = (int32_t)(ty * RL_TILE_SZ - P_OFF_Y - P_H) << 8;
            g_rl.pvy = 0;
            g_rl.grounded = 1;
            g_rl.pounding = 0;
            g_rl.gliding = 0;
            if (was_pound) {
                g_rl.shake = 5;
                rl_burst(bx + 8, ty * RL_TILE_SZ, COL_WHITE, COL_YELLOW, 9);
            }
        }
    } else if (g_rl.pvy < 0) {
        int ty = by_ / RL_TILE_SZ;
        int tx0 = bx / RL_TILE_SZ;
        int tx1 = (bx + P_W - 1) / RL_TILE_SZ;
        if (rl_is_solid(rl_tile_at(tx0, ty)) || rl_is_solid(rl_tile_at(tx1, ty))) {
            g_rl.py = (int32_t)((ty + 1) * RL_TILE_SZ - P_OFF_Y) << 8;
            g_rl.pvy = 0;
        }
    }

    if ((g_rl.py >> 8) > RL_SCREEN_H + 10) {
        rl_respawn_cp();
    }

    /* Recompute player box for entity/lum checks */
    bx = (g_rl.px >> 8) + P_OFF_X;
    by_ = (g_rl.py >> 8) + P_OFF_Y;

    /* Run dust puffs */
    if (g_rl.grounded && (g_rl.pvx > 300 || g_rl.pvx < -300) && (g_rl.tick % 5 == 0)) {
        rl_spawn_part(bx + 8, by_ + P_H - 2, -(g_rl.pvx >> 6), -12, COL_WHITE, 10, 2);
    }

    /* Collect Lums */
    for (int i = 0; i < g_rl.lum_count; i++) {
        rl_lum_t *l = &g_rl.lums[i];
        if (!l->active) continue;
        int ly = l->y + (s_sin32[(g_rl.tick + l->phase) & 31] >> 5);
        if (rl_overlap(bx - 2, by_ - 2, P_W + 4, P_H + 4, l->x, ly, 14, 14)) {
            l->active = 0;
            uint8_t gain = l->kind ? 2 : (g_rl.fever_timer > 0 ? 2 : 1);
            g_rl.lums_got = (uint8_t)(g_rl.lums_got + gain);
            if (l->kind) {
                g_rl.fever_timer = 150;
                rl_spawn_popup(l->x - 6, ly - 6, "FEVER X2!", COL_PINK);
                rl_burst(l->x + 7, ly + 7, COL_PINK, COL_GOLD, 12);
            } else {
                rl_spawn_popup(l->x, ly - 4, gain == 2 ? "+2" : "+1", COL_YELLOW);
                rl_burst(l->x + 7, ly + 7, COL_YELLOW, COL_WHITE, 5);
            }
        }
    }

    /* Boss shockwave update */
    if (g_rl.shock_active) {
        g_rl.shock_x += g_rl.shock_vx;
        if (--g_rl.shock_life == 0) g_rl.shock_active = 0;
        if (rl_overlap(bx, by_, P_W, P_H, g_rl.shock_x, g_rl.shock_y - 10, 14, 12)) {
            rl_damage_player(g_rl.shock_vx > 0 ? 1 : -1);
        }
    }

    /* Update entities & interactions */
    for (int i = 0; i < g_rl.ent_count; i++) {
        rl_entity_t *e = &g_rl.ents[i];
        if (!e->active) continue;
        e->timer++;

        /* Attack prop collision */
        if (g_rl.atk_timer > 0 && g_rl.atk_hit_id != i) {
            int ew = (e->type == RL_ENT_BOSS) ? 44 : (e->type == RL_ENT_CAGE ? 28 : 22);
            int eh = (e->type == RL_ENT_BOSS) ? 44 : (e->type == RL_ENT_CAGE ? 28 : 22);
            if (e->type == RL_ENT_LIVIDSTONE || e->type == RL_ENT_DARKTOON || e->type == RL_ENT_WASP ||
                e->type == RL_ENT_CAGE || e->type == RL_ENT_CRATE || e->type == RL_ENT_BOSS) {
                if (rl_overlap(g_rl.atk_x, g_rl.atk_y, 16, 14, e->x, e->y, ew, eh)) {
                    g_rl.atk_hit_id = (uint8_t)i;
                    rl_hit_entity(i, false);
                    continue;
                }
            }
        }

        if (e->type == RL_ENT_LIVIDSTONE || e->type == RL_ENT_DARKTOON) {
            if (e->state == 2) {
                e->x += e->vx >> 8;
                e->y += e->vy >> 8;
                e->vy += 120;
                if (--e->timer == 0) e->active = 0;
                continue;
            }
            int spd = (e->type == RL_ENT_DARKTOON) ? 2 : 1;
            e->x += e->dir ? spd : -spd;
            if (e->x <= e->min_x) { e->x = e->min_x; e->dir = 1; }
            if (e->x >= e->max_x) { e->x = e->max_x; e->dir = 0; }
            if (rl_overlap(bx, by_, P_W, P_H, e->x + 3, e->y + 4, 18, 20)) {
                if ((g_rl.pvy > 100 && by_ + P_H - 8 < e->y + 12) || g_rl.pounding) {
                    rl_hit_entity(i, true);
                    if (!g_rl.pounding) g_rl.pvy = -1750;
                } else {
                    rl_damage_player(bx < e->x ? -1 : 1);
                }
            }
        } else if (e->type == RL_ENT_WASP) {
            if (e->state == 2) {
                e->y += e->vy >> 8;
                e->vy += 130;
                if (--e->timer == 0) e->active = 0;
                continue;
            }
            e->x += e->dir ? 2 : -2;
            if (e->x <= e->min_x) { e->x = e->min_x; e->dir = 1; }
            if (e->x >= e->max_x) { e->x = e->max_x; e->dir = 0; }
            e->y = (int16_t)(e->base_y + (s_sin32[e->timer & 31] >> 3));
            if (rl_overlap(bx, by_, P_W, P_H, e->x + 2, e->y + 3, 20, 14)) {
                if (g_rl.pvy > 80 && by_ + P_H - 6 < e->y + 10) {
                    rl_hit_entity(i, true);
                    g_rl.pvy = -1750;
                } else {
                    rl_damage_player(bx < e->x ? -1 : 1);
                }
            }
        } else if (e->type == RL_ENT_CAGE && e->state == 0) {
            if (rl_overlap(bx, by_, P_W, P_H, e->x, e->y, 28, 28)) {
                rl_hit_entity(i, g_rl.pounding);
            }
        } else if (e->type == RL_ENT_DRUM) {
            if (e->timer > 0 && e->state == 1) {
                if (e->timer > 10) e->state = 0;
            }
            if (g_rl.pvy >= 0 && rl_overlap(bx, by_ + P_H - 8, P_W, 10, e->x, e->y, 32, 16)) {
                g_rl.pvy = g_rl.pounding ? -3100 : -2680;
                g_rl.grounded = 0;
                g_rl.pounding = 0;
                e->state = 1;
                e->timer = 0;
                g_rl.shake = 2;
                rl_burst(e->x + 16, e->y + 6, COL_GOLD, COL_WHITE, 7);
            }
        } else if (e->type == RL_ENT_CHECKPOINT && e->state == 0) {
            if (rl_overlap(bx, by_, P_W, P_H, e->x - 4, e->y - 8, 28, 38)) {
                e->state = 1;
                g_rl.cp_x = (int16_t)(e->x - 4);
                g_rl.cp_y = (int16_t)(e->y - 8);
                g_rl.cp_lit = 1;
                rl_burst(e->x + 10, e->y + 6, COL_CYAN, COL_GOLD, 14);
                rl_spawn_popup(e->x - 10, e->y - 10, "CHECKPOINT", COL_CYAN);
            }
        } else if (e->type == RL_ENT_COIN) {
            if (rl_overlap(bx, by_, P_W, P_H, e->x, e->y, 16, 16)) {
                e->active = 0;
                g_rl.coins_got++;
                g_rl.lums_got = (uint8_t)(g_rl.lums_got + 5);
                rl_burst(e->x + 8, e->y + 8, COL_GOLD, COL_WHITE, 12);
                rl_spawn_popup(e->x - 6, e->y - 6, "PIECE +5!", COL_GOLD);
            }
        } else if (e->type == RL_ENT_HEART) {
            if (rl_overlap(bx, by_, P_W, P_H, e->x, e->y, 14, 14)) {
                e->active = 0;
                if (g_rl.hp < g_rl.max_hp) g_rl.hp++;
                else g_rl.lums_got = (uint8_t)(g_rl.lums_got + 3);
                rl_burst(e->x + 7, e->y + 7, COL_RED, COL_WHITE, 8);
                rl_spawn_popup(e->x - 4, e->y - 6, "+1 VIE", COL_RED);
            }
        } else if (e->type == RL_ENT_CRATE) {
            if (rl_overlap(bx, by_, P_W, P_H, e->x, e->y, 20, 20)) {
                if (g_rl.pounding || g_rl.atk_timer > 0) rl_hit_entity(i, g_rl.pounding);
                else if (bx < e->x) g_rl.px = (int32_t)(e->x - P_OFF_X - P_W) << 8;
                else g_rl.px = (int32_t)(e->x + 20 - P_OFF_X) << 8;
            }
        } else if (e->type == RL_ENT_GATE) {
            bool open = (g_rl.world != 3 || g_rl.boss_dead);
            if (open && rl_overlap(bx, by_, P_W, P_H, e->x + 6, e->y + 6, 32, 42)) {
                rl_trigger_clear();
                return;
            }
        } else if (e->type == RL_ENT_BOSS && !g_rl.boss_dead) {
            if (bx >= 113 * 16) g_rl.boss_active = 1;
            if (!g_rl.boss_active) continue;
            if (e->state == 3) {
                if (e->timer > 32) { e->state = 0; e->timer = 0; }
            } else if (e->state == 0) {
                /* Stalk player */
                e->dir = (bx > e->x + 20) ? 1 : 0;
                e->x += e->dir ? 1 : -1;
                if (e->x < 114 * 16) e->x = 114 * 16;
                if (e->x > 128 * 16) e->x = 128 * 16;
                if (e->timer > 55) { e->state = 1; e->timer = 0; }
            } else if (e->state == 1) {
                /* Telegraph raised mace! */
                if (e->timer > 24) {
                    e->state = 2;
                    e->timer = 0;
                    g_rl.shake = 7;
                    g_rl.shock_active = 1;
                    g_rl.shock_x = (int16_t)(e->x + (bx < e->x ? -4 : 38));
                    g_rl.shock_vx = (bx < e->x) ? -4 : 4;
                    g_rl.shock_y = (int16_t)(12 * 16);
                    g_rl.shock_life = 48;
                    rl_burst(e->x + 24, 12 * 16 - 2, COL_ORANGE, COL_YELLOW, 10);
                }
            } else if (e->state == 2) {
                if (e->timer > 22) { e->state = 0; e->timer = 0; }
            }
            if (rl_overlap(bx, by_, P_W, P_H, e->x + 6, e->y + 8, 36, 38)) {
                if ((g_rl.pvy > 100 && by_ + P_H - 10 < e->y + 18) || g_rl.pounding) {
                    rl_hit_entity(i, true);
                    g_rl.pvy = -1950;
                } else {
                    rl_damage_player(bx < e->x + 24 ? -1 : 1);
                }
            }
        }
    }

    /* Smooth camera follow with look-ahead & boss lock */
    int target_cam = (g_rl.px >> 8) - 108 + g_rl.facing * 26;
    if (g_rl.world == 3 && g_rl.boss_active && !g_rl.boss_dead) {
        target_cam = 112 * 16;
    }
    if (target_cam < 0) target_cam = 0;
    if (target_cam > g_rl.level_len_px - RL_SCREEN_W) target_cam = g_rl.level_len_px - RL_SCREEN_W;
    g_rl.cam_x = (int16_t)(g_rl.cam_x + (target_cam - g_rl.cam_x) / 4);
}

void rl_step_frame(uint8_t left, uint8_t right, uint8_t up, uint8_t down,
                   uint8_t ok, uint8_t atk, uint8_t back) {
    uint8_t p_up = (uint8_t)(up && !g_rl.prev_up);
    uint8_t p_ok = (uint8_t)(ok && !g_rl.prev_ok);
    uint8_t p_atk = (uint8_t)(atk && !g_rl.prev_atk);
    uint8_t p_back = (uint8_t)(back && !g_rl.prev_back);
    uint8_t p_left = (uint8_t)(left && !g_rl.prev_left);
    uint8_t p_right = (uint8_t)(right && !g_rl.prev_right);
    uint8_t p_down = (uint8_t)(down && !g_rl.prev_down);

    g_rl.tick++;
    rl_step_vfx();

    if (g_rl.mode == RL_MODE_TITLE) {
        g_rl.cam_x = (int16_t)((g_rl.tick) % 640);
        if (p_up) g_rl.menu_idx = (uint8_t)((g_rl.menu_idx + 2) % 3);
        if (p_down) g_rl.menu_idx = (uint8_t)((g_rl.menu_idx + 1) % 3);
        if (p_ok || p_atk) {
            if (g_rl.menu_idx == 0) { rl_load_level(g_rl.world); g_rl.mode = RL_MODE_PLAY; }
            else if (g_rl.menu_idx == 1) { g_rl.mode = RL_MODE_HERO_SELECT; }
            else { g_rl.mode = RL_MODE_WORLD_SELECT; }
        }
    } else if (g_rl.mode == RL_MODE_HERO_SELECT) {
        g_rl.cam_x = (int16_t)((g_rl.tick / 2) % 640);
        if (p_left) g_rl.hero = (uint8_t)((g_rl.hero + RL_HERO_COUNT - 1) % RL_HERO_COUNT);
        if (p_right) g_rl.hero = (uint8_t)((g_rl.hero + 1) % RL_HERO_COUNT);
        if (p_ok || p_atk) { rl_load_level(g_rl.world); g_rl.mode = RL_MODE_PLAY; }
        if (p_back) { g_rl.mode = RL_MODE_TITLE; g_rl.menu_idx = 0; }
    } else if (g_rl.mode == RL_MODE_WORLD_SELECT) {
        g_rl.cam_x = (int16_t)((g_rl.tick) % 640);
        if (p_left) {
            g_rl.world = (uint8_t)((g_rl.world + RL_WORLD_COUNT - 1) % RL_WORLD_COUNT);
            rl_cache_world_assets(g_rl.world);
        }
        if (p_right) {
            g_rl.world = (uint8_t)((g_rl.world + 1) % RL_WORLD_COUNT);
            rl_cache_world_assets(g_rl.world);
        }
        if (p_ok || p_atk) { rl_load_level(g_rl.world); g_rl.mode = RL_MODE_PLAY; }
        if (p_back) { g_rl.mode = RL_MODE_TITLE; g_rl.menu_idx = 0; }
    } else if (g_rl.mode == RL_MODE_PLAY) {
        rl_step_play(left, right, up, down, ok, atk, back, p_up, p_ok, p_atk, p_back);
    } else if (g_rl.mode == RL_MODE_PAUSE) {
        if (p_up) g_rl.menu_idx = (uint8_t)((g_rl.menu_idx + 2) % 3);
        if (p_down) g_rl.menu_idx = (uint8_t)((g_rl.menu_idx + 1) % 3);
        if (p_back) g_rl.mode = RL_MODE_PLAY;
        if (p_ok || p_atk) {
            if (g_rl.menu_idx == 0) g_rl.mode = RL_MODE_PLAY;
            else if (g_rl.menu_idx == 1) { rl_load_level(g_rl.world); g_rl.mode = RL_MODE_PLAY; }
            else { g_rl.mode = RL_MODE_TITLE; g_rl.menu_idx = 0; }
        }
    } else if (g_rl.mode == RL_MODE_CLEAR) {
        if (p_ok || p_atk) {
            uint8_t nw = (uint8_t)((g_rl.world + 1) % RL_WORLD_COUNT);
            rl_load_level(nw);
            g_rl.mode = RL_MODE_PLAY;
        }
        if (p_back) { g_rl.mode = RL_MODE_WORLD_SELECT; }
    } else if (g_rl.mode == RL_MODE_GAMEOVER) {
        if (p_ok || p_atk) {
            if (g_rl.cp_lit) {
                g_rl.hp = 3;
                g_rl.px = (int32_t)g_rl.cp_x << 8;
                g_rl.py = (int32_t)g_rl.cp_y << 8;
                g_rl.pvx = g_rl.pvy = 0;
                g_rl.invuln = 60;
                g_rl.boss_active = 0;
                g_rl.shock_active = 0;
                g_rl.mode = RL_MODE_PLAY;
            } else {
                rl_load_level(g_rl.world);
                g_rl.mode = RL_MODE_PLAY;
            }
        }
        if (p_back) { g_rl.mode = RL_MODE_TITLE; g_rl.menu_idx = 0; }
    }

    g_rl.prev_up = up;
    g_rl.prev_ok = ok;
    g_rl.prev_atk = atk;
    g_rl.prev_back = back;
    g_rl.prev_left = left;
    g_rl.prev_right = right;
    g_rl.prev_down = down;
}

/* =========================================================================
 * Band-by-Band Rendering
 * ========================================================================= */
static void rl_render_bg_band(int by, int cam_x) {
    const rl_world_pal_t *wp = &g_rl_world_pal[g_rl.world];
    for (int y = by; y < by + RL_BAND_H; y++) {
        uint16_t sc = (y < 120)
            ? rl_lerp565(wp->sky_top, wp->sky_mid, y, 120)
            : rl_lerp565(wp->sky_mid, wp->sky_bot, y - 120, 120);
        uint16_t *row = &s_band[(y - by) * RL_SCREEN_W];
        for (int x = 0; x < RL_SCREEN_W; x++) row[x] = sc;
    }

    /* Sun / glowing orb in sky */
    int sun_x = (g_rl.world == 3) ? 240 : 258;
    int sun_y = (g_rl.world == 2) ? 112 : 52;
    uint16_t sun_c = (g_rl.world == 3) ? COL_ORANGE : (g_rl.world == 2 ? COL_GOLD : COL_YELLOW);
    rl_band_circle_solid(sun_x, sun_y, 26, rl_lerp565(wp->sky_mid, sun_c, 1, 2), by);
    rl_band_circle_solid(sun_x, sun_y, 17, sun_c, by);
    rl_band_circle_solid(sun_x, sun_y, 10, COL_WHITE, by);

    /* Parallax far & mid painted strips */
    rl_blit_strip_band(s_bg_far, 160, 48, cam_x / 4, 126, by);
    rl_blit_strip_band(s_bg_mid, 160, 56, cam_x / 2, 138, by);

    /* Atmospheric motes / embers */
    for (int i = 0; i < RL_MAX_ATMOS; i++) {
        rl_band_rect(g_rl.atmos[i].x, g_rl.atmos[i].y, g_rl.atmos[i].sz, g_rl.atmos[i].sz, wp->particle_col, by);
    }
}

static void rl_render_tiles_band(int by, int cam_x) {
    int ty0 = by / RL_TILE_SZ;
    int ty1 = (by + RL_BAND_H - 1) / RL_TILE_SZ;
    if (ty0 < 0) ty0 = 0;
    if (ty1 >= RL_LVL_H) ty1 = RL_LVL_H - 1;
    int tx0 = cam_x / RL_TILE_SZ;
    int tx1 = (cam_x + RL_SCREEN_W) / RL_TILE_SZ + 1;
    if (tx0 < 0) tx0 = 0;
    if (tx1 >= RL_LVL_W) tx1 = RL_LVL_W - 1;

    for (int ty = ty0; ty <= ty1; ty++) {
        int sy = ty * RL_TILE_SZ;
        int y_start = sy < by ? by : sy;
        int y_end = sy + RL_TILE_SZ;
        if (y_end > by + RL_BAND_H) y_end = by + RL_BAND_H;
        for (int tx = tx0; tx <= tx1; tx++) {
            uint8_t tk = g_rl.tiles[ty][tx];
            if (tk == 0) continue;
            int sx = tx * RL_TILE_SZ - cam_x;
            const uint8_t *tile = s_tiles[tk - 1];
            int x_start = sx < 0 ? 0 : sx;
            int x_end = sx + RL_TILE_SZ;
            if (x_end > RL_SCREEN_W) x_end = RL_SCREEN_W;
            for (int yy = y_start; yy < y_end; yy++) {
                const uint8_t *tr = &tile[(yy - sy) * 16];
                uint16_t *dr = &s_band[(yy - by) * RL_SCREEN_W];
                for (int xx = x_start; xx < x_end; xx++) {
                    uint8_t v = tr[xx - sx];
                    if (v) dr[xx] = g_rl_palette[v];
                }
            }
        }
    }
}

static uint16_t rl_hero_sprite_id(uint8_t hero) {
    uint16_t base = s_hero_bases[hero];
    if (g_rl.hurt_timer > 0) return (uint16_t)(base + RL_POSE_HURT);
    if (g_rl.atk_timer > 0) return (uint16_t)(base + RL_POSE_PUNCH);
    if (g_rl.gliding) return (uint16_t)(base + (((g_rl.tick >> 1) & 1) ? RL_POSE_GLIDE1 : RL_POSE_GLIDE0));
    if (!g_rl.grounded) return (uint16_t)(base + (g_rl.pvy < 0 ? RL_POSE_JUMP : RL_POSE_FALL));
    if (g_rl.crouching) return (uint16_t)(base + RL_POSE_CROUCH);
    if (g_rl.pvx > 160 || g_rl.pvx < -160) {
        return (uint16_t)(base + RL_POSE_RUN0 + ((g_rl.tick >> 1) & 3));
    }
    return (uint16_t)(base + (((g_rl.tick >> 3) & 1) ? RL_POSE_IDLE1 : RL_POSE_IDLE0));
}

static void rl_render_band_gameplay(int by, int cam_x) {
    rl_render_bg_band(by, cam_x);
    rl_render_tiles_band(by, cam_x);

    /* Lums */
    for (int i = 0; i < g_rl.lum_count; i++) {
        const rl_lum_t *l = &g_rl.lums[i];
        if (!l->active) continue;
        int sx = l->x - cam_x;
        if (sx < -16 || sx > RL_SCREEN_W) continue;
        int sy = l->y + (s_sin32[(g_rl.tick + l->phase) & 31] >> 5);
        uint16_t spr = l->kind
            ? (uint16_t)(RL_SPR_SPR_LUM_P_0 + ((g_rl.tick >> 2) & 1))
            : (uint16_t)(RL_SPR_SPR_LUM_Y_0 + ((g_rl.tick >> 2) & 1));
        rl_blit_sprite_band(spr, sx, sy, false, false, by);
    }

    /* Entities */
    static const uint16_t s_drum_base[4] = {
        RL_SPR_SPR_DRUM_W0_0, RL_SPR_SPR_DRUM_W1_0, RL_SPR_SPR_DRUM_W2_0, RL_SPR_SPR_DRUM_W3_0
    };
    for (int i = 0; i < g_rl.ent_count; i++) {
        const rl_entity_t *e = &g_rl.ents[i];
        if (!e->active) continue;
        int sx = e->x - cam_x;
        if (sx < -52 || sx > RL_SCREEN_W + 4) continue;
        switch (e->type) {
            case RL_ENT_LIVIDSTONE: {
                uint16_t spr = (e->state == 2) ? RL_SPR_SPR_LIVID_KO : (uint16_t)(RL_SPR_SPR_LIVID_0 + ((e->timer >> 3) & 1));
                rl_blit_sprite_band(spr, sx, e->y, e->dir == 1, false, by);
                break;
            }
            case RL_ENT_DARKTOON:
                rl_blit_sprite_band((uint16_t)(RL_SPR_SPR_DARKTOON_0 + ((e->timer >> 2) & 1)), sx, e->y + 4, false, false, by);
                break;
            case RL_ENT_WASP:
                rl_blit_sprite_band((uint16_t)(RL_SPR_SPR_WASP_0 + ((e->timer >> 1) & 1)), sx, e->y, e->dir == 1, false, by);
                break;
            case RL_ENT_CAGE:
                if (e->state == 0) {
                    rl_blit_sprite_band(RL_SPR_SPR_CAGE_INTACT, sx, e->y, false, false, by);
                } else {
                    rl_blit_sprite_band(RL_SPR_SPR_CAGE_BROKEN, sx, e->y, false, false, by);
                    rl_blit_sprite_band((uint16_t)(RL_SPR_SPR_TEENSY_FREE_0 + ((g_rl.tick >> 2) & 1)),
                                        sx + 5, e->y - 4 + (s_sin32[(g_rl.tick * 2) & 31] >> 5), false, false, by);
                }
                break;
            case RL_ENT_DRUM:
                rl_blit_sprite_band((uint16_t)(s_drum_base[g_rl.world] + (e->state ? 1 : 0)), sx, e->y, false, false, by);
                break;
            case RL_ENT_CHECKPOINT:
                rl_blit_sprite_band((uint16_t)(RL_SPR_SPR_CHECKPOINT_0 + (e->state ? 1 : 0)), sx, e->y, false, false, by);
                break;
            case RL_ENT_COIN:
                rl_blit_sprite_band((uint16_t)(RL_SPR_SPR_COIN_0 + ((g_rl.tick >> 3) & 1)),
                                    sx, e->y + (s_sin32[(g_rl.tick + i) & 31] >> 5), false, false, by);
                break;
            case RL_ENT_HEART:
                rl_blit_sprite_band(RL_SPR_SPR_HEART, sx, e->y + (s_sin32[(g_rl.tick + i) & 31] >> 5), false, false, by);
                break;
            case RL_ENT_CRATE:
                rl_blit_sprite_band(RL_SPR_SPR_CRATE, sx, e->y, false, false, by);
                break;
            case RL_ENT_GATE: {
                bool open = (g_rl.world != 3 || g_rl.boss_dead);
                uint16_t spr = open ? (uint16_t)(RL_SPR_SPR_GATE_0 + ((g_rl.tick >> 3) & 1)) : RL_SPR_SPR_GATE_0;
                rl_blit_sprite_band(spr, sx, e->y, false, !open && (g_rl.tick & 8), by);
                break;
            }
            case RL_ENT_MURFY:
                rl_blit_sprite_band((uint16_t)(RL_SPR_SPR_MURFY_0 + ((g_rl.tick >> 1) & 1)),
                                    sx, e->y + (s_sin32[(g_rl.tick * 2) & 31] >> 4), false, false, by);
                break;
            case RL_ENT_BOSS: {
                uint16_t spr = RL_SPR_SPR_BOSS_IDLE;
                if (e->state == 1) spr = RL_SPR_SPR_BOSS_TELEGRAPH;
                else if (e->state == 2) spr = RL_SPR_SPR_BOSS_SLAM;
                else if (e->state == 3) spr = RL_SPR_SPR_BOSS_HURT;
                rl_blit_sprite_band(spr, sx, e->y, e->dir == 1, e->state == 3 && ((e->timer >> 1) & 1), by);
                break;
            }
            default: break;
        }
    }

    /* Boss shockwave */
    if (g_rl.shock_active) {
        int sx = g_rl.shock_x - cam_x;
        rl_band_rect(sx, g_rl.shock_y - 10, 14, 10, COL_ORANGE, by);
        rl_band_rect(sx + 2, g_rl.shock_y - 8, 10, 6, COL_YELLOW, by);
    }

    /* Player + detached attack */
    if ((g_rl.invuln == 0) || ((g_rl.invuln >> 1) & 1)) {
        rl_blit_sprite_band(rl_hero_sprite_id(g_rl.hero), (g_rl.px >> 8) - cam_x, g_rl.py >> 8,
                            g_rl.facing < 0, g_rl.hurt_timer > 10, by);
    }
    if (g_rl.atk_timer > 0) {
        rl_blit_sprite_band(s_hero_atk_spr[g_rl.hero], g_rl.atk_x - cam_x, g_rl.atk_y,
                            g_rl.atk_dir < 0, false, by);
    }

    /* Particles */
    for (int i = 0; i < RL_MAX_PARTICLES; i++) {
        const rl_particle_t *p = &g_rl.parts[i];
        if (!p->active) continue;
        rl_band_rect((p->x >> 4) - cam_x, p->y >> 4, p->size, p->size, p->color, by);
    }

    /* Floating score popups */
    for (int i = 0; i < RL_MAX_POPUPS; i++) {
        const rl_popup_t *po = &g_rl.pops[i];
        if (!po->active) continue;
        rl_text_band(po->text, po->x - cam_x, po->y, 1, po->color, COL_INK, true, by);
    }

    /* Crisp compact HUD strip (top 20px) */
    if (by < 22) {
        rl_band_rect(0, 0, RL_SCREEN_W, 18, COL_PANEL, by);
        rl_band_rect(0, 18, RL_SCREEN_W, 2, COL_GOLD, by);
        /* Hearts */
        for (int h = 0; h < g_rl.max_hp; h++) {
            if (h < g_rl.hp) rl_blit_sprite_band(RL_SPR_SPR_HEART, 4 + h * 15, 2, false, false, by);
            else rl_band_rect(7 + h * 15, 6, 8, 6, COL_PANEL2, by);
        }
        /* World & Hero tag */
        rl_text_band(g_rl_levels[g_rl.world].code, 54, 5, 1, COL_CYAN, COL_INK, true, by);
        /* Lums counter */
        rl_blit_sprite_band(RL_SPR_SPR_LUM_Y_0, 84, 2, false, false, by);
        char buf[16]; int bp = 0; buf[0] = '\0';
        rl_u32_append(buf, &bp, 16, g_rl.lums_got, 2);
        rl_text_band(buf, 100, 5, 1, g_rl.fever_timer > 0 ? COL_PINK : COL_YELLOW, COL_INK, true, by);
        /* Teensies counter */
        char tbuf[12] = "PTZ:"; int tp = 4;
        rl_u32_append(tbuf, &tp, 12, g_rl.teensies_got, 1);
        tbuf[tp++] = '/'; tbuf[tp++] = '3'; tbuf[tp] = '\0';
        rl_text_band(tbuf, 134, 5, 1, COL_CYAN, COL_INK, true, by);
        /* Skull coins */
        rl_blit_sprite_band(RL_SPR_SPR_COIN_0, 188, 1, false, false, by);
        char cbuf[8]; int cp = 0; cbuf[0] = '\0';
        rl_u32_append(cbuf, &cp, 8, g_rl.coins_got, 1);
        rl_text_band(cbuf, 206, 5, 1, COL_GOLD, COL_INK, true, by);
        /* Hero name right */
        rl_text_band(s_heroes[g_rl.hero].name, 238, 5, 1, s_heroes[g_rl.hero].accent, COL_INK, true, by);
    }

    /* Boss HP bar inside arena */
    if (g_rl.boss_active && !g_rl.boss_dead && by >= 208) {
        rl_band_border_box(60, 214, 200, 18, COL_PANEL, COL_GOLD, by);
        rl_text_band("ROI CRAPAUD", 68, 219, 1, COL_GOLD, COL_INK, true, by);
        int bw = (g_rl.boss_hp * 116) / (g_rl.boss_max_hp ? g_rl.boss_max_hp : 1);
        rl_band_rect(138, 219, 116, 8, COL_PANEL2, by);
        rl_band_rect(138, 219, bw, 8, COL_RED, by);
        rl_band_rect(138, 219, bw, 3, COL_ORANGE, by);
    }
}

static void rl_render_band_title(int by) {
    rl_render_bg_band(by, g_rl.cam_x);
    /* Decorative forest floor strip */
    for (int tx = 0; tx < 21; tx++) {
        int sx = tx * 16 - (g_rl.cam_x & 15);
        for (int ty = 12; ty < 15; ty++) {
            int sy = ty * 16;
            if (sy + 16 <= by || sy >= by + RL_BAND_H) continue;
            const uint8_t *tile = s_tiles[ty == 12 ? 0 : 1];
            int y0 = sy < by ? by : sy;
            int y1 = sy + 16 > by + RL_BAND_H ? by + RL_BAND_H : sy + 16;
            for (int yy = y0; yy < y1; yy++) {
                uint16_t *dr = &s_band[(yy - by) * RL_SCREEN_W];
                const uint8_t *tr = &tile[(yy - sy) * 16];
                for (int x = 0; x < 16; x++) {
                    int xx = sx + x;
                    if (xx >= 0 && xx < RL_SCREEN_W && tr[x]) dr[xx] = g_rl_palette[tr[x]];
                }
            }
        }
    }

    /* Animated hero showcase & Murfy */
    int bob = s_sin32[(g_rl.tick * 2) & 31] >> 4;
    rl_blit_sprite_band((uint16_t)(s_hero_bases[g_rl.hero] + (((g_rl.tick >> 2) & 1) ? RL_POSE_GLIDE1 : RL_POSE_GLIDE0)),
                        28, 128 + bob, false, false, by);
    rl_blit_sprite_band((uint16_t)(RL_SPR_SPR_MURFY_0 + ((g_rl.tick >> 1) & 1)),
                        266, 92 - bob, false, false, by);
    rl_blit_sprite_band((uint16_t)(RL_SPR_SPR_LUM_Y_0 + ((g_rl.tick >> 2) & 1)),
                        244, 134 + (bob >> 1), false, false, by);
    rl_blit_sprite_band(RL_SPR_SPR_CAGE_INTACT, 258, 158, false, false, by);

    /* Bold iconic logo */
    rl_text_center_band("RAYMAN", 18, 3, COL_GOLD, COL_INK, by);
    rl_text_center_band("LEGENDS", 44, 2, COL_ORANGE, COL_INK, by);
    rl_text_center_band("NUMWORKS EDITION", 64, 1, COL_WHITE, COL_INK, by);

    /* Menu panel */
    static const char *s_menu[3] = { "JOUER", "HEROS", "MONDES" };
    rl_band_border_box(84, 88, 152, 86, COL_PANEL, COL_GOLD, by);
    for (int i = 0; i < 3; i++) {
        int my = 99 + i * 24;
        bool sel = (g_rl.menu_idx == i);
        if (sel) rl_band_rect(94, my - 3, 132, 18, COL_PURPLE, by);
        rl_text_center_band(s_menu[i], my, 1, sel ? COL_GOLD : COL_WHITE, COL_INK, by);
    }

    rl_band_rect(0, 198, RL_SCREEN_W, 34, COL_PANEL, by);
    rl_band_rect(0, 198, RL_SCREEN_W, 2, COL_GOLD, by);
    rl_text_center_band("OK:VALIDER  SHIFT:POING", 204, 1, COL_WHITE, COL_INK, by);
    rl_text_center_band("FLECHES:BOUGER  BAS:ECRASE", 218, 1, COL_YELLOW, COL_INK, by);
}

static void rl_render_band_hero_select(int by) {
    rl_render_bg_band(by, g_rl.cam_x);
    rl_text_center_band("CHOISIS TON HEROS", 14, 2, COL_GOLD, COL_INK, by);
    for (int i = 0; i < RL_HERO_COUNT; i++) {
        int cx = 14 + i * 74;
        bool sel = (g_rl.hero == i);
        rl_band_border_box(cx, 48, 68, 84, sel ? COL_PANEL2 : COL_PANEL, sel ? COL_GOLD : COL_GRAY, by);
        uint16_t pose = sel ? (uint16_t)(((g_rl.tick >> 2) & 1) ? RL_POSE_GLIDE1 : RL_POSE_GLIDE0) : RL_POSE_IDLE0;
        rl_blit_sprite_band((uint16_t)(s_hero_bases[i] + pose), cx + 20, 62, false, false, by);
        rl_text_band(s_heroes[i].name, cx + 10, 108, 1, sel ? COL_GOLD : COL_WHITE, COL_INK, true, by);
    }

    /* Stats box for active hero */
    const rl_hero_spec_t *hs = &s_heroes[g_rl.hero];
    rl_band_border_box(24, 144, 272, 66, COL_PANEL, hs->accent, by);
    rl_text_band(hs->name, 36, 152, 1, COL_GOLD, COL_INK, true, by);
    rl_text_band(hs->perk, 154, 152, 1, COL_CYAN, COL_INK, true, by);
    static const char *labels[4] = { "VIT", "SAUT", "ATQ", "VOL" };
    uint8_t vals[4] = { hs->stat_spd, hs->stat_jmp, hs->stat_atk, hs->stat_vol };
    for (int s = 0; s < 4; s++) {
        int lx = 36 + (s & 1) * 134;
        int ly = 172 + (s >> 1) * 16;
        rl_text_band(labels[s], lx, ly, 1, COL_WHITE, COL_INK, true, by);
        for (int b = 0; b < 5; b++) {
            rl_band_rect(lx + 34 + b * 14, ly + 1, 11, 6, (b < vals[s]) ? hs->accent : COL_PANEL2, by);
        }
    }
    rl_text_center_band("</> CHANGER  OK:JOUER  BACK:RETOUR", 220, 1, COL_YELLOW, COL_INK, by);
}

static void rl_render_band_world_select(int by) {
    rl_render_bg_band(by, g_rl.cam_x);
    rl_text_center_band("CHOISIS UN MONDE", 14, 2, COL_GOLD, COL_INK, by);
    rl_band_border_box(28, 52, 264, 134, COL_PANEL, COL_GOLD, by);
    const rl_level_def_t *lv = &g_rl_levels[g_rl.world];
    rl_text_center_band(lv->code, 68, 2, COL_CYAN, COL_INK, by);
    rl_text_center_band(lv->name, 94, 2, COL_GOLD, COL_INK, by);
    rl_blit_sprite_band((uint16_t)(RL_SPR_SPR_GATE_0 + ((g_rl.tick >> 3) & 1)), 138, 114, false, false, by);
    char b[24] = "PTZ:"; int p = 4;
    rl_u32_append(b, &p, 24, g_rl.best_teensies[g_rl.world], 1);
    b[p++] = '/'; b[p++] = '3'; b[p++] = ' '; b[p++] = ' ';
    b[p++] = 'L'; b[p++] = 'U'; b[p++] = 'M'; b[p++] = ':'; b[p] = '\0';
    rl_u32_append(b, &p, 24, g_rl.best_lums[g_rl.world], 2);
    rl_text_center_band(b, 168, 1, COL_WHITE, COL_INK, by);
    rl_text_center_band("< MONDE >   OK:JOUER   BACK:RETOUR", 214, 1, COL_YELLOW, COL_INK, by);
}

static void rl_render_band_overlay(int by) {
    if (g_rl.mode == RL_MODE_PAUSE) {
        rl_band_border_box(76, 54, 168, 128, COL_PANEL, COL_GOLD, by);
        rl_text_center_band("PAUSE", 66, 2, COL_GOLD, COL_INK, by);
        static const char *pm[3] = { "REPRENDRE", "RECOMMENCER", "MENU" };
        for (int i = 0; i < 3; i++) {
            int my = 96 + i * 24;
            bool sel = (g_rl.menu_idx == i);
            if (sel) rl_band_rect(88, my - 3, 144, 18, COL_PURPLE, by);
            rl_text_center_band(pm[i], my, 1, sel ? COL_GOLD : COL_WHITE, COL_INK, by);
        }
    } else if (g_rl.mode == RL_MODE_CLEAR) {
        rl_band_border_box(40, 36, 240, 166, COL_PANEL, COL_GOLD, by);
        rl_text_center_band("NIVEAU TERMINE !", 50, 2, COL_GOLD, COL_INK, by);
        char b[28] = "LUMS : "; int p = 7;
        rl_u32_append(b, &p, 28, g_rl.lums_got, 2);
        b[p++] = '/'; b[p] = '\0';
        rl_u32_append(b, &p, 28, g_rl.lums_total, 2);
        rl_text_center_band(b, 84, 1, COL_YELLOW, COL_INK, by);
        char t[24] = "PTIZETRES : "; int tp = 12;
        rl_u32_append(t, &tp, 24, g_rl.teensies_got, 1);
        t[tp++] = '/'; t[tp++] = '3'; t[tp] = '\0';
        rl_text_center_band(t, 104, 1, COL_CYAN, COL_INK, by);
        uint8_t m = g_rl.best_medal[g_rl.world];
        const char *mname = (m >= 4) ? "MEDAILLE : DIAMANT" : (m == 3) ? "MEDAILLE : OR" : (m == 2) ? "MEDAILLE : ARGENT" : "MEDAILLE : BRONZE";
        rl_text_center_band(mname, 128, 1, (m >= 4) ? COL_CYAN : COL_GOLD, COL_INK, by);
        rl_text_center_band("OK : MONDE SUIVANT", 162, 1, COL_GREEN, COL_INK, by);
        rl_text_center_band("BACK : CHOIX MONDES", 178, 1, COL_WHITE, COL_INK, by);
    } else if (g_rl.mode == RL_MODE_GAMEOVER) {
        rl_band_border_box(56, 62, 208, 114, COL_PANEL, COL_RED, by);
        rl_text_center_band("PERDU !", 78, 2, COL_RED, COL_INK, by);
        rl_text_center_band(g_rl.cp_lit ? "OK : CHECKPOINT" : "OK : RECOMMENCER", 118, 1, COL_GOLD, COL_INK, by);
        rl_text_center_band("BACK : MENU", 142, 1, COL_WHITE, COL_INK, by);
    }
}

static void rl_push_band(int by) {
#ifndef RAYMAN_HOST_TEST
    eadk_rect_t r = { 0, (uint16_t)by, RL_SCREEN_W, RL_BAND_H };
    eadk_display_push_rect(r, s_band);
#else
    extern void rl_host_capture_band(int by, const uint16_t *pixels);
    rl_host_capture_band(by, s_band);
#endif
}

void rl_render_frame(void) {
    int shake_x = (g_rl.shake > 0) ? ((int)(rl_rand() % (g_rl.shake * 2 + 1)) - g_rl.shake) : 0;
    int cam = g_rl.cam_x + shake_x;
    if (cam < 0) cam = 0;

    for (int by = 0; by < RL_SCREEN_H; by += RL_BAND_H) {
        if (g_rl.mode == RL_MODE_TITLE) {
            rl_render_band_title(by);
        } else if (g_rl.mode == RL_MODE_HERO_SELECT) {
            rl_render_band_hero_select(by);
        } else if (g_rl.mode == RL_MODE_WORLD_SELECT) {
            rl_render_band_world_select(by);
        } else {
            rl_render_band_gameplay(by, cam);
            if (g_rl.mode == RL_MODE_PAUSE || g_rl.mode == RL_MODE_CLEAR || g_rl.mode == RL_MODE_GAMEOVER) {
                rl_render_band_overlay(by);
            }
        }
        rl_push_band(by);
    }
}

#ifndef RAYMAN_HOST_TEST
void run_rayman_app(void) {
    while (eadk_keyboard_scan() != 0) eadk_timing_msleep(16);
    rl_init();
    while (true) {
        eadk_keyboard_state_t k = eadk_keyboard_scan();
        if (eadk_keyboard_key_down(k, eadk_key_home) || eadk_keyboard_key_down(k, eadk_key_on_off)) break;

        uint8_t left  = eadk_keyboard_key_down(k, eadk_key_left);
        uint8_t right = eadk_keyboard_key_down(k, eadk_key_right);
        uint8_t up    = eadk_keyboard_key_down(k, eadk_key_up);
        uint8_t down  = eadk_keyboard_key_down(k, eadk_key_down);
        uint8_t ok    = eadk_keyboard_key_down(k, eadk_key_ok) || eadk_keyboard_key_down(k, eadk_key_exe);
        uint8_t atk   = eadk_keyboard_key_down(k, eadk_key_shift) || eadk_keyboard_key_down(k, eadk_key_var) ||
                        eadk_keyboard_key_down(k, eadk_key_xnt) || eadk_keyboard_key_down(k, eadk_key_alpha);
        uint8_t back  = eadk_keyboard_key_down(k, eadk_key_back);

        if (back && !g_rl.prev_back && g_rl.mode == RL_MODE_TITLE) break;

        rl_step_frame(left, right, up, down, ok, atk, back);
        eadk_display_wait_for_vblank();
        rl_render_frame();
        eadk_timing_msleep(20);
    }
}
#endif
