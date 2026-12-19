/* =========================================================================
 * Rayman Legends v2 - NumWorks Edition
 * Smooth UbiArt-style painted 4bpp backdrops, 4x supersampled sprites,
 * Story Campaign (Prologue, Act beats, Epilogue), Normal/Cauchemar modes,
 * Double-Jump Spin, Air-Dash Attack, Dynamic Scarf Trail, Moving Platforms,
 * Spikes, Charging Enemies, Mid-Boss Baron Ventre-Vert (reflectable bombs),
 * 3-Phase Final Boss Roi Crapaud Cuirasse (waves, leap-slam, charge, minions).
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
#define COL_INK     RGB565(28, 16, 44)
#define COL_GOLD    RGB565(255, 210, 42)
#define COL_YELLOW  RGB565(255, 240, 124)
#define COL_ORANGE  RGB565(255, 136, 36)
#define COL_RED     RGB565(232, 48, 60)
#define COL_PINK    RGB565(255, 100, 210)
#define COL_CYAN    RGB565(82, 232, 255)
#define COL_GREEN   RGB565(82, 214, 58)
#define COL_PURPLE  RGB565(120, 62, 200)
#define COL_PANEL   RGB565(20, 15, 38)
#define COL_PANEL2  RGB565(46, 32, 82)
#define COL_GRAY    RGB565(140, 150, 175)
#define COL_LIME    RGB565(158, 255, 74)

#define P_W 16
#define P_H 24
#define P_OFF_X 6
#define P_OFF_Y 6

rl_state_t g_rl;
static uint16_t s_band[RL_SCREEN_W * RL_BAND_H];        /* 10,240 B DMA-safe */
static uint8_t  s_bg_packed[RL_BG_W * RL_BG_H / 2];     /* 23,040 B 4bpp painted vista */
static uint8_t  s_tiles[5][16 * 16];                    /*  1,280 B decoded world tiles */
static uint16_t s_bg_pal[16];

static const int8_t s_sin32[32] = {
    0, 25, 49, 71, 90, 106, 117, 125, 127, 125, 117, 106, 90, 71, 49, 25,
    0, -25, -49, -71, -90, -106, -117, -125, -127, -125, -117, -106, -90, -71, -49, -25
};

static const rl_hero_spec_t s_heroes[RL_HERO_COUNT] = {
    { "RAYMAN",  "POING LONG",  880, -2120, 300, 66, 13, 4, 4, 5, 4, RGB565(138, 86, 224), RGB565(234, 46, 52) },
    { "GLOBOX",  "GROS SAUT",   780, -2300, 355, 50, 12, 3, 5, 4, 3, RGB565(41, 148, 232), RGB565(118, 200, 255) },
    { "BARBARA", "RUSH HACHE", 1020, -2080, 345, 54, 11, 5, 4, 5, 3, RGB565(232, 77, 36),  RGB565(255, 130, 64) },
    { "MINIMUS", "PLANE MAGIE", 840, -2100, 180, 76, 14, 4, 4, 3, 5, RGB565(82, 180, 255), RGB565(122, 240, 255) },
};

static const uint16_t s_hero_bases[RL_HERO_COUNT] = {
    RL_HERO_RAYMAN_BASE, RL_HERO_GLOBOX_BASE, RL_HERO_BARBARA_BASE, RL_HERO_TEENSY_BASE
};
static const uint16_t s_hero_atk_spr[RL_HERO_COUNT] = {
    RL_SPR_ATK_RAYMAN_FIST, RL_SPR_ATK_GLOBOX_SLAP, RL_SPR_ATK_BARBARA_AXE, RL_SPR_ATK_TEENSY_ORB
};

/* Compact 5x7 Bitmap Font */
static const uint8_t s_font5x7[64][5] = {
    {0x00,0x00,0x00,0x00,0x00},{0x00,0x00,0x5F,0x00,0x00},{0x00,0x07,0x00,0x07,0x00},{0x14,0x7F,0x14,0x7F,0x14},
    {0x24,0x2A,0x7F,0x2A,0x12},{0x23,0x13,0x08,0x64,0x62},{0x36,0x49,0x55,0x22,0x50},{0x00,0x05,0x03,0x00,0x00},
    {0x00,0x1C,0x22,0x41,0x00},{0x00,0x41,0x22,0x1C,0x00},{0x14,0x08,0x3E,0x08,0x14},{0x08,0x08,0x3E,0x08,0x08},
    {0x00,0x50,0x30,0x00,0x00},{0x08,0x08,0x08,0x08,0x08},{0x00,0x60,0x60,0x00,0x00},{0x20,0x10,0x08,0x04,0x02},
    {0x3E,0x51,0x49,0x45,0x3E},{0x00,0x42,0x7F,0x40,0x00},{0x42,0x61,0x51,0x49,0x46},{0x21,0x41,0x45,0x4B,0x31},
    {0x18,0x14,0x12,0x7F,0x10},{0x27,0x45,0x45,0x45,0x39},{0x3C,0x4A,0x49,0x49,0x30},{0x01,0x71,0x09,0x05,0x03},
    {0x36,0x49,0x49,0x49,0x36},{0x06,0x49,0x49,0x29,0x1E},{0x00,0x36,0x36,0x00,0x00},{0x00,0x56,0x36,0x00,0x00},
    {0x08,0x14,0x22,0x41,0x00},{0x14,0x14,0x14,0x14,0x14},{0x00,0x41,0x22,0x14,0x08},{0x02,0x01,0x51,0x09,0x06},
    {0x32,0x49,0x79,0x41,0x3E},{0x7E,0x11,0x11,0x11,0x7E},{0x7F,0x49,0x49,0x49,0x36},{0x3E,0x41,0x41,0x41,0x22},
    {0x7F,0x41,0x41,0x22,0x1C},{0x7F,0x49,0x49,0x49,0x41},{0x7F,0x09,0x09,0x09,0x01},{0x3E,0x41,0x49,0x49,0x7A},
    {0x7F,0x08,0x08,0x08,0x7F},{0x00,0x41,0x7F,0x41,0x00},{0x20,0x40,0x41,0x3F,0x01},{0x7F,0x08,0x14,0x22,0x41},
    {0x7F,0x40,0x40,0x40,0x40},{0x7F,0x02,0x0C,0x02,0x7F},{0x7F,0x04,0x08,0x10,0x7F},{0x3E,0x41,0x41,0x41,0x3E},
    {0x7F,0x09,0x09,0x09,0x06},{0x3E,0x41,0x51,0x21,0x5E},{0x7F,0x09,0x19,0x29,0x46},{0x46,0x49,0x49,0x49,0x31},
    {0x01,0x01,0x7F,0x01,0x01},{0x3F,0x40,0x40,0x40,0x3F},{0x1F,0x20,0x40,0x20,0x1F},{0x3F,0x40,0x38,0x40,0x3F},
    {0x63,0x14,0x08,0x14,0x63},{0x07,0x08,0x70,0x08,0x07},{0x61,0x51,0x49,0x45,0x43},{0x00,0x7F,0x41,0x41,0x00},
    {0x02,0x04,0x08,0x10,0x20},{0x00,0x41,0x41,0x7F,0x00},{0x04,0x02,0x01,0x02,0x04},{0x40,0x40,0x40,0x40,0x40},
};

/* Helpers */
static uint32_t rl_rand(void) {
    uint32_t x = g_rl.rng ? g_rl.rng : 0xA3C59AC3u;
    x ^= x << 13; x ^= x >> 17; x ^= x << 5;
    g_rl.rng = x;
    return x;
}
static void rl_str_copy(char *dst, const char *src, int maxlen) {
    int i = 0; while (src[i] && i < maxlen - 1) { dst[i] = src[i]; i++; } dst[i] = '\0';
}
static void rl_u32_append(char *dst, int *pos, int maxlen, uint32_t v, int min_d) {
    char tmp[12]; int n = 0;
    if (v == 0) tmp[n++] = '0';
    while (v > 0 && n < 10) { tmp[n++] = (char)('0' + (v % 10)); v /= 10; }
    while (n < min_d && n < 10) tmp[n++] = '0';
    while (n > 0 && *pos < maxlen - 1) dst[(*pos)++] = tmp[--n];
    dst[*pos] = '\0';
}
static int rl_strlen(const char *s) { int n = 0; while (s[n]) n++; return n; }
static bool rl_overlap(int ax, int ay, int aw, int ah, int bx, int by, int bw, int bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

static void rl_decode_rle_bytes(const uint8_t *src, uint32_t comp_len, uint8_t *dst, uint32_t max_bytes) {
    const uint8_t *end = src + comp_len;
    uint32_t out = 0;
    while (src < end && out < max_bytes) {
        uint8_t tag = *src++;
        if (tag & 0x80) {
            uint32_t cnt = (uint32_t)(tag & 0x7F) + 1;
            if (src >= end) break;
            uint8_t val = *src++;
            while (cnt-- > 0 && out < max_bytes) dst[out++] = val;
        } else {
            uint32_t cnt = (uint32_t)tag + 1;
            while (cnt-- > 0 && src < end && out < max_bytes) dst[out++] = *src++;
        }
    }
    while (out < max_bytes) dst[out++] = 0;
}

static void rl_cache_world_assets(uint8_t world) {
    static const uint16_t s_tile_bases[4] = {
        RL_TILE_W0_0, RL_TILE_W1_0, RL_TILE_W2_0, RL_TILE_W3_0
    };
    const rl_bg_desc_t *bd = &g_rl_bgs[world];
    for (int i = 0; i < 16; i++) s_bg_pal[i] = bd->pal[i];
    rl_decode_rle_bytes(g_rl_bg_data + bd->offset, bd->comp_len, s_bg_packed, sizeof(s_bg_packed));
    for (int t = 0; t < 4; t++) {
        const rl_sprite_desc_t *sd = &g_rl_sprites[s_tile_bases[world] + t];
        rl_decode_rle_bytes(g_rl_sprite_data + sd->offset, sd->comp_len, s_tiles[t], 256);
    }
    const rl_sprite_desc_t *sp = &g_rl_sprites[RL_SPR_SPIKES];
    rl_decode_rle_bytes(g_rl_sprite_data + sp->offset, sp->comp_len, s_tiles[4], 256);
}

/* Band primitives */
static inline void rl_band_rect(int x, int y, int w, int h, uint16_t col, int by) {
    int y0 = y < by ? by : y;
    int y1 = y + h > by + RL_BAND_H ? by + RL_BAND_H : y + h;
    if (y0 >= y1) return;
    int x0 = x < 0 ? 0 : x;
    int x1 = x + w > RL_SCREEN_W ? RL_SCREEN_W : x + w;
    if (x0 >= x1) return;
    for (int yy = y0; yy < y1; yy++) {
        uint16_t *row = &s_band[(yy - by) * RL_SCREEN_W];
        for (int xx = x0; xx < x1; xx++) row[xx] = col;
    }
}
static void rl_band_box(int x, int y, int w, int h, uint16_t fill, uint16_t border, int by) {
    rl_band_rect(x, y, w, h, border, by);
    rl_band_rect(x + 2, y + 2, w - 4, h - 4, fill, by);
}
static void rl_blit_sprite_band(uint16_t spr_id, int dst_x, int dst_y, bool flip_x, bool flash, int by) {
    const rl_sprite_desc_t *sd = &g_rl_sprites[spr_id];
    int sw = sd->w, sh = sd->h;
    if (dst_x + sw <= 0 || dst_x >= RL_SCREEN_W || dst_y + sh <= by || dst_y >= by + RL_BAND_H) return;
    int sy_min = by - dst_y; if (sy_min < 0) sy_min = 0;
    int sy_max = by + RL_BAND_H - dst_y; if (sy_max > sh) sy_max = sh;
    int min_idx = sy_min * sw, max_idx = sy_max * sw;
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
                int s = p < min_idx ? min_idx : p, e = p_end > max_idx ? max_idx : p_end;
                uint16_t col = flash ? COL_WHITE : g_rl_palette[val];
                for (int k = s; k < e; k++) {
                    int lx = k % sw, ly = k / sw;
                    int xx = flip_x ? (dst_x + sw - 1 - lx) : (dst_x + lx);
                    if (xx >= 0 && xx < RL_SCREEN_W) s_band[(dst_y + ly - by) * RL_SCREEN_W + xx] = col;
                }
            }
            p = p_end;
        } else {
            int cnt = tag + 1, p_end = p + cnt;
            if (p_end > min_idx) {
                int s = p < min_idx ? min_idx : p, e = p_end > max_idx ? max_idx : p_end;
                for (int k = s; k < e; k++) {
                    uint8_t val = src[k - p];
                    if (val != 0) {
                        int lx = k % sw, ly = k / sw;
                        int xx = flip_x ? (dst_x + sw - 1 - lx) : (dst_x + lx);
                        if (xx >= 0 && xx < RL_SCREEN_W) s_band[(dst_y + ly - by) * RL_SCREEN_W + xx] = flash ? COL_WHITE : g_rl_palette[val];
                    }
                }
            }
            src += cnt; p = p_end;
        }
    }
}
static void rl_text_band(const char *txt, int x, int y, int scale, uint16_t fg, uint16_t sh, int by) {
    if (y + 8 * scale <= by || y >= by + RL_BAND_H) return;
    int cx = x;
    for (int i = 0; txt[i]; i++) {
        char ch = txt[i];
        if (ch >= 'a' && ch <= 'z') ch = (char)(ch - 32);
        int idx = (int)ch - 32;
        if (idx < 0 || idx >= 64) idx = 0;
        for (int c = 0; c < 5; c++) {
            uint8_t bits = s_font5x7[idx][c];
            for (int r = 0; r < 7; r++) if ((bits >> r) & 1) {
                rl_band_rect(cx + c * scale + 1, y + r * scale + 1, scale, scale, sh, by);
                rl_band_rect(cx + c * scale, y + r * scale, scale, scale, fg, by);
            }
        }
        cx += 6 * scale;
    }
}
static void rl_text_center_band(const char *txt, int y, int scale, uint16_t fg, uint16_t sh, int by) {
    rl_text_band(txt, (RL_SCREEN_W - (rl_strlen(txt) * 6 * scale - scale)) / 2, y, scale, fg, sh, by);
}

/* VFX */
static void rl_spawn_part(int x, int y, int vx, int vy, uint16_t col, uint8_t life, uint8_t sz) {
    for (int i = 0; i < RL_MAX_PARTICLES; i++) if (!g_rl.parts[i].active) {
        g_rl.parts[i] = (rl_particle_t){1, (int16_t)(x << 4), (int16_t)(y << 4), (int16_t)vx, (int16_t)vy, life, sz, col};
        return;
    }
}
static void rl_burst(int x, int y, uint16_t c1, uint16_t c2, int n) {
    for (int i = 0; i < n; i++) {
        rl_spawn_part(x, y, (int)(rl_rand() % 96) - 48, -((int)(rl_rand() % 70) + 14),
                      (i & 1) ? c1 : c2, (uint8_t)(12 + (rl_rand() % 14)), (uint8_t)(2 + (i & 1)));
    }
}
static void rl_popup(int x, int y, const char *txt, uint16_t col) {
    for (int i = 0; i < RL_MAX_POPUPS; i++) if (!g_rl.pops[i].active) {
        g_rl.pops[i].active = 1; g_rl.pops[i].x = (int16_t)x; g_rl.pops[i].y = (int16_t)y;
        g_rl.pops[i].life = 36; g_rl.pops[i].color = col;
        rl_str_copy(g_rl.pops[i].text, txt, 14);
        return;
    }
}
static void rl_spawn_bomb(int x, int y, int16_t vx, int16_t vy) {
    for (int i = 0; i < RL_MAX_BOMBS; i++) if (!g_rl.bombs[i].active) {
        g_rl.bombs[i] = (rl_bomb_t){1, 0, (int32_t)x << 8, (int32_t)y << 8, vx, vy, 130};
        return;
    }
}
static void rl_spawn_wave(int x, int y, int8_t vx) {
    for (int i = 0; i < RL_MAX_WAVES; i++) if (!g_rl.waves[i].active) {
        g_rl.waves[i] = (rl_wave_t){1, (int16_t)x, (int16_t)y, vx, 56};
        return;
    }
}

static void rl_reset_player_transient(void) {
    g_rl.pvx = 0; g_rl.pvy = 0; g_rl.grounded = 0; g_rl.gliding = 0;
    g_rl.wall_slide = 0; g_rl.crouching = 0; g_rl.pounding = 0;
    g_rl.air_jumped = 0; g_rl.spin_timer = 0; g_rl.coyote = 0;
    g_rl.jump_buf = 0; g_rl.hurt_timer = 0; g_rl.atk_timer = 0;
    g_rl.atk_cd = 0; g_rl.atk_hit_id = 0xFF; g_rl.squash_timer = 0;
    for (int i = 0; i < RL_TRAIL_LEN; i++) {
        g_rl.trail_x[i] = (int16_t)(g_rl.px >> 8);
        g_rl.trail_y[i] = (int16_t)(g_rl.py >> 8);
    }
}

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
        for (int dy = 0; dy < r->h; dy++)
            for (int dx = 0; dx < r->w; dx++)
                if (r->x + dx < RL_LVL_W && r->y + dy < RL_LVL_H)
                    g_rl.tiles[r->y + dy][r->x + dx] = (r->kind == 1) ? (dy == 0 ? 1 : 2) : r->kind;
    }

    g_rl.ent_count = 0;
    g_rl.boss_kind = lv->boss_kind;
    g_rl.boss_active = 0;
    g_rl.boss_dead = 0;
    g_rl.boss_warn_timer = 0;
    g_rl.arena_min_tx = lv->arena_min_tx;
    g_rl.arena_max_tx = lv->arena_max_tx;
    for (int i = 0; i < RL_MAX_ENTITIES; i++) g_rl.ents[i].active = 0;
    for (int i = 0; i < RL_MAX_BOMBS; i++) g_rl.bombs[i].active = 0;
    for (int i = 0; i < RL_MAX_WAVES; i++) g_rl.waves[i].active = 0;

    int mid_hp = g_rl.hard_mode ? 8 : 6;
    int fin_hp = g_rl.hard_mode ? 11 : 9;
    g_rl.boss_max_hp = (int8_t)(lv->boss_kind == 1 ? mid_hp : (lv->boss_kind == 2 ? fin_hp : 0));
    g_rl.boss_hp = g_rl.boss_max_hp;

    for (int i = 0; i < lv->ent_count && g_rl.ent_count < RL_MAX_ENTITIES; i++) {
        const rl_ent_def_t *ed = &lv->ents[i];
        rl_entity_t *e = &g_rl.ents[g_rl.ent_count++];
        e->type = ed->type; e->active = 1; e->state = 0; e->dir = 0; e->timer = (uint16_t)(i * 11);
        e->base_x = (int16_t)(ed->tx * 16); e->base_y = (int16_t)(ed->ty * 16);
        e->last_dx = 0; e->vx = 0; e->vy = 0; e->hp = 1;
        if (ed->type == RL_ENT_DRUM) e->base_y -= 4;
        else if (ed->type == RL_ENT_CHECKPOINT) e->base_y += 2;
        else if (ed->type == RL_ENT_GATE) e->base_y += 12;
        else if (ed->type == RL_ENT_MIDBOSS) { e->base_y = 12 * 16 - 40; e->hp = (int8_t)mid_hp; }
        else if (ed->type == RL_ENT_BOSS) { e->base_y = 12 * 16 - 48; e->hp = (int8_t)fin_hp; }
        e->x = e->base_x; e->y = e->base_y;
        e->min_x = (int16_t)((ed->tx - (int)ed->span) * 16);
        e->max_x = (int16_t)((ed->tx + (int)ed->span) * 16);
        if (e->min_x < 0) e->min_x = 0;
    }

    g_rl.lum_count = 0;
    for (int i = 0; i < RL_MAX_LUMS; i++) g_rl.lums[i].active = 0;
    for (int i = 0; i < lv->lum_count && g_rl.lum_count < RL_MAX_LUMS; i++) {
        g_rl.lums[g_rl.lum_count++] = (rl_lum_t){1, lv->lums[i].kind, (int16_t)(lv->lums[i].tx * 16 + 1), (int16_t)(lv->lums[i].ty * 16 + 1), (uint16_t)(i * 7)};
    }

    g_rl.level_len_px = (uint16_t)(RL_LVL_W * RL_TILE_SZ);
    g_rl.cp_x = (int16_t)(lv->spawn_tx * 16);
    g_rl.cp_y = (int16_t)(lv->spawn_ty * 16);
    g_rl.cp_lit = 0;
    g_rl.px = (int32_t)g_rl.cp_x << 8;
    g_rl.py = (int32_t)g_rl.cp_y << 8;
    rl_reset_player_transient();
    g_rl.invuln = 0;
    g_rl.max_hp = g_rl.hard_mode ? 2 : 3;
    g_rl.hp = g_rl.max_hp;
    g_rl.cam_x = 0; g_rl.lums_got = 0; g_rl.lums_total = (uint8_t)lv->lum_count;
    g_rl.teensies_got = 0; g_rl.coins_got = 0; g_rl.fever_timer = 0;
    g_rl.hitstop = 0; g_rl.shake = 0; g_rl.flash_timer = 0; g_rl.level_frames = 0;
    for (int i = 0; i < RL_MAX_PARTICLES; i++) g_rl.parts[i].active = 0;
    for (int i = 0; i < RL_MAX_POPUPS; i++) g_rl.pops[i].active = 0;
    for (int i = 0; i < RL_MAX_ATMOS; i++) {
        g_rl.atmos[i] = (rl_atmos_t){(int16_t)(rl_rand() % RL_SCREEN_W), (int16_t)(rl_rand() % RL_SCREEN_H),
                                     (uint8_t)(1 + (rl_rand() % 2)), (uint8_t)(1 + (i % 2))};
    }
}

void rl_init(void) {
    g_rl.rng = 0x517CC1B7u;
    g_rl.mode = RL_MODE_TITLE;
    g_rl.hero = RL_HERO_RAYMAN;
    g_rl.world = 0;
    g_rl.menu_idx = 0;
    g_rl.hard_mode = 0;
    g_rl.story_mode = 0;
    g_rl.story_idx = 0;
    g_rl.tick = 0;
    for (int i = 0; i < RL_WORLD_COUNT; i++) {
        g_rl.best_teensies[i] = 0; g_rl.best_lums[i] = 0; g_rl.best_medal[i] = 0;
    }
    g_rl.prev_up = g_rl.prev_atk = g_rl.prev_ok = g_rl.prev_back = 0;
    g_rl.prev_left = g_rl.prev_right = g_rl.prev_down = 0;
    rl_load_level(0);
}

static uint8_t rl_tile_at(int tx, int ty) {
    if (tx < 0 || tx >= RL_LVL_W) return 4;
    if (ty < 0 || ty >= RL_LVL_H) return 0;
    return g_rl.tiles[ty][tx];
}
static bool rl_is_solid(uint8_t t) { return t == 1 || t == 2 || t == 4; }

static void rl_damage_player(int knock_dir) {
    if (g_rl.invuln > 0 || g_rl.mode != RL_MODE_PLAY) return;
    g_rl.hp--; g_rl.invuln = 60; g_rl.hurt_timer = 16; g_rl.hitstop = 3; g_rl.shake = 6;
    g_rl.pounding = 0; g_rl.pvx = knock_dir * 720; g_rl.pvy = -1250; g_rl.grounded = 0;
    rl_burst((g_rl.px >> 8) + 14, (g_rl.py >> 8) + 14, COL_RED, COL_YELLOW, 10);
    if (g_rl.hp == 0) { g_rl.mode = RL_MODE_GAMEOVER; g_rl.menu_idx = 0; }
}

static void rl_respawn_cp(void) {
    g_rl.px = (int32_t)g_rl.cp_x << 8;
    g_rl.py = (int32_t)g_rl.cp_y << 8;
    rl_reset_player_transient();
    g_rl.invuln = 55;
    g_rl.hp--;
    if (g_rl.hp == 0) { g_rl.mode = RL_MODE_GAMEOVER; g_rl.menu_idx = 0; }
}

static void rl_trigger_clear(void) {
    uint8_t w = g_rl.world;
    if (g_rl.teensies_got > g_rl.best_teensies[w]) g_rl.best_teensies[w] = g_rl.teensies_got;
    if (g_rl.lums_got > g_rl.best_lums[w]) g_rl.best_lums[w] = g_rl.lums_got;
    int mult = g_rl.hard_mode ? 2 : 1;
    int sc = (int)g_rl.teensies_got * 25 + ((int)g_rl.lums_got * 100 * mult) / (g_rl.lums_total ? g_rl.lums_total : 1) + (int)g_rl.coins_got * 15;
    uint8_t m = (sc >= 175) ? 4 : (sc >= 125) ? 3 : (sc >= 75) ? 2 : 1;
    if (m > g_rl.best_medal[w]) g_rl.best_medal[w] = m;
    if (g_rl.story_mode && w == 3) {
        g_rl.mode = RL_MODE_EPILOGUE; g_rl.story_idx = 0; g_rl.story_timer = 0;
    } else {
        g_rl.mode = RL_MODE_CLEAR;
    }
    g_rl.menu_idx = 0;
}

static void rl_summon_darktoon(int x, int y) {
    if (g_rl.ent_count >= RL_MAX_ENTITIES) return;
    rl_entity_t *e = &g_rl.ents[g_rl.ent_count++];
    e->type = RL_ENT_DARKTOON; e->active = 1; e->state = 0; e->dir = 0; e->timer = 0;
    e->x = (int16_t)x; e->y = (int16_t)y; e->base_x = e->x; e->base_y = e->y;
    e->min_x = (int16_t)(g_rl.arena_min_tx * 16 + 16);
    e->max_x = (int16_t)(g_rl.arena_max_tx * 16 - 16);
    e->hp = 1; e->vx = 0; e->vy = 0; e->last_dx = 0;
}

static void rl_hit_entity(int idx, bool from_pound, bool reflected_bomb) {
    rl_entity_t *e = &g_rl.ents[idx];
    if (!e->active) return;

    if (e->type == RL_ENT_CAGE && e->state == 0) {
        e->state = 1; e->timer = 0; g_rl.teensies_got++;
        g_rl.hitstop = 4; g_rl.shake = 5;
        rl_burst(e->x + 14, e->y + 14, COL_GOLD, COL_CYAN, 18);
        rl_popup(e->x, e->y - 6, "PTIZETRE!", COL_CYAN);
        return;
    }
    if (e->type == RL_ENT_CRATE) {
        e->active = 0; g_rl.lums_got = (uint8_t)(g_rl.lums_got + (g_rl.hard_mode ? 4 : 2));
        g_rl.hitstop = 2; g_rl.shake = 3;
        rl_burst(e->x + 10, e->y + 10, RGB565(186, 120, 56), COL_GOLD, 10);
        rl_popup(e->x, e->y - 4, "+2 LUM", COL_GOLD);
        return;
    }
    if (e->type == RL_ENT_LIVIDSTONE || e->type == RL_ENT_DARKTOON || e->type == RL_ENT_WASP) {
        if (e->state == 2) return;
        e->state = 2; e->timer = 26; e->vy = -1250; e->vx = g_rl.facing * 920;
        g_rl.hitstop = 3; g_rl.shake = 4;
        uint8_t bonus = (uint8_t)((g_rl.fever_timer > 0 ? 4 : 2) * (g_rl.hard_mode ? 2 : 1));
        g_rl.lums_got = (uint8_t)(g_rl.lums_got + bonus);
        rl_burst(e->x + 12, e->y + 12, COL_YELLOW, COL_WHITE, 12);
        rl_popup(e->x, e->y - 6, bonus >= 4 ? "+4 KO!" : "+2 KO!", COL_YELLOW);
        if (from_pound) g_rl.pvy = -1680;
        return;
    }
    if (e->type == RL_ENT_MIDBOSS && !g_rl.boss_dead && e->state != 3) {
        int dmg = reflected_bomb ? 2 : 1;
        e->hp = (int8_t)(e->hp - dmg); g_rl.boss_hp = e->hp;
        e->state = 3; e->timer = 28; g_rl.hitstop = 4; g_rl.shake = 7;
        rl_burst(e->x + 20, e->y + 20, COL_LIME, COL_GOLD, 16);
        rl_popup(e->x, e->y - 8, reflected_bomb ? "RETOUR -2!" : "BAM!", COL_LIME);
        if (from_pound) g_rl.pvy = -1880;
        if (e->hp <= 0) {
            g_rl.boss_dead = 1; e->active = 0; g_rl.lums_got = (uint8_t)(g_rl.lums_got + 12);
            for (int b = 0; b < RL_MAX_BOMBS; b++) g_rl.bombs[b].active = 0;
            rl_burst(e->x + 20, e->y + 20, COL_GOLD, COL_LIME, 28);
            rl_popup(e->x - 8, e->y, "BARON KO!", COL_GOLD);
        }
        return;
    }
    if (e->type == RL_ENT_BOSS && !g_rl.boss_dead && e->state != 3) {
        /* Phase 3 armor deflects frontal punches while boss is walking/charging (state 0 or 5)! */
        if (e->hp <= 3 && (e->state == 0 || e->state == 5) && !from_pound && !reflected_bomb) {
            rl_popup(e->x + 4, e->y - 6, "BLINDE!", COL_GRAY);
            g_rl.shake = 3;
            return;
        }
        int dmg = reflected_bomb ? 2 : 1;
        e->hp = (int8_t)(e->hp - dmg); g_rl.boss_hp = e->hp;
        e->state = 3; e->timer = 30; g_rl.hitstop = 5; g_rl.shake = 9;
        rl_burst(e->x + 24, e->y + 22, COL_RED, COL_GOLD, 18);
        rl_popup(e->x + 8, e->y - 8, reflected_bomb ? "BOUM -2!" : "BAM!", COL_ORANGE);
        if (from_pound) g_rl.pvy = -1950;
        if (e->hp <= 0) {
            g_rl.boss_dead = 1; e->active = 0;
            for (int w = 0; w < RL_MAX_WAVES; w++) g_rl.waves[w].active = 0;
            for (int b = 0; b < RL_MAX_BOMBS; b++) g_rl.bombs[b].active = 0;
            g_rl.lums_got = (uint8_t)(g_rl.lums_got + 20);
            g_rl.flash_timer = 14;
            rl_burst(e->x + 24, e->y + 24, COL_GOLD, COL_PINK, 32);
            rl_popup(e->x - 6, e->y, "VICTOIRE!", COL_GOLD);
        }
    }
}

static void rl_step_vfx(void) {
    for (int i = 0; i < RL_MAX_ATMOS; i++) {
        g_rl.atmos[i].x -= g_rl.atmos[i].spd;
        if (g_rl.world == 3) {
            g_rl.atmos[i].y -= 1;
            if (g_rl.atmos[i].y < 0) g_rl.atmos[i].y = RL_SCREEN_H - 1;
        } else if ((g_rl.tick + i) & 1) {
            g_rl.atmos[i].y += (s_sin32[(g_rl.tick + i * 3) & 31] > 0) ? 1 : -1;
            if (g_rl.atmos[i].y < 0) g_rl.atmos[i].y = RL_SCREEN_H - 1;
            if (g_rl.atmos[i].y >= RL_SCREEN_H) g_rl.atmos[i].y = 0;
        }
        if (g_rl.atmos[i].x < 0) g_rl.atmos[i].x += RL_SCREEN_W;
    }
    for (int i = 0; i < RL_MAX_PARTICLES; i++) {
        rl_particle_t *p = &g_rl.parts[i]; if (!p->active) continue;
        p->x += p->vx; p->y += p->vy; p->vy += 4;
        if (--p->life == 0) p->active = 0;
    }
    for (int i = 0; i < RL_MAX_POPUPS; i++) {
        rl_popup_t *po = &g_rl.pops[i]; if (!po->active) continue;
        po->y -= 1; if (--po->life == 0) po->active = 0;
    }
    if (g_rl.flash_timer > 0) g_rl.flash_timer--;
    if (g_rl.boss_warn_timer > 0) g_rl.boss_warn_timer--;
}

static void rl_step_play(uint8_t left, uint8_t right, uint8_t up, uint8_t down,
                         uint8_t ok, uint8_t p_up, uint8_t p_ok, uint8_t p_atk, uint8_t p_back) {
    if (p_back) { g_rl.mode = RL_MODE_PAUSE; g_rl.menu_idx = 0; return; }
    if (g_rl.hitstop > 0) { g_rl.hitstop--; if (g_rl.shake > 0) g_rl.shake--; return; }
    if (g_rl.shake > 0) g_rl.shake--;
    if (g_rl.invuln > 0) g_rl.invuln--;
    if (g_rl.hurt_timer > 0) g_rl.hurt_timer--;
    if (g_rl.fever_timer > 0) g_rl.fever_timer--;
    if (g_rl.atk_cd > 0) g_rl.atk_cd--;
    if (g_rl.spin_timer > 0) g_rl.spin_timer--;
    if (g_rl.squash_timer > 0) g_rl.squash_timer--;
    g_rl.level_frames++;

    const rl_hero_spec_t *hs = &s_heroes[g_rl.hero];
    uint8_t j_press = (uint8_t)(p_up | p_ok);
    uint8_t j_hold  = (uint8_t)(up | ok);
    if (j_press) g_rl.jump_buf = 6; else if (g_rl.jump_buf > 0) g_rl.jump_buf--;

    /* Update flowing dynamic trail ribbon */
    if ((g_rl.tick & 1) == 0) {
        for (int i = RL_TRAIL_LEN - 1; i > 0; i--) {
            g_rl.trail_x[i] = g_rl.trail_x[i - 1];
            g_rl.trail_y[i] = g_rl.trail_y[i - 1];
        }
        g_rl.trail_x[0] = (int16_t)((g_rl.px >> 8) + (g_rl.facing > 0 ? 7 : 18));
        g_rl.trail_y[0] = (int16_t)((g_rl.py >> 8) + 15);
    }

    if (g_rl.hurt_timer == 0) {
        int32_t acc = g_rl.grounded ? 200 : 150;
        int32_t max_s = (down && g_rl.grounded) ? hs->max_speed / 2 : hs->max_speed;
        g_rl.crouching = (uint8_t)(down && g_rl.grounded);
        if (left) { g_rl.pvx -= acc; if (g_rl.pvx < -max_s) g_rl.pvx = -max_s; g_rl.facing = -1; }
        else if (right) { g_rl.pvx += acc; if (g_rl.pvx > max_s) g_rl.pvx = max_s; g_rl.facing = 1; }
        else {
            int32_t dec = g_rl.grounded ? 220 : 65;
            if (g_rl.pvx > dec) g_rl.pvx -= dec;
            else if (g_rl.pvx < -dec) g_rl.pvx += dec;
            else g_rl.pvx = 0;
        }
    }

    /* Ground pound */
    if (!g_rl.grounded && down && !g_rl.prev_down && !g_rl.pounding && g_rl.hurt_timer == 0) {
        g_rl.pounding = 1; g_rl.gliding = 0; g_rl.pvy = 2450; g_rl.pvx /= 3;
    }

    /* Attack + Air-Dash Lunge! */
    if (p_atk && g_rl.atk_cd == 0 && g_rl.hurt_timer == 0) {
        g_rl.atk_timer = (uint8_t)hs->atk_frames;
        g_rl.atk_cd = (uint8_t)(hs->atk_frames + 5);
        g_rl.atk_dir = g_rl.facing;
        g_rl.atk_hit_id = 0xFF;
        if (!g_rl.grounded && !g_rl.pounding) {
            g_rl.pvx = g_rl.facing * (hs->max_speed + 260);
            g_rl.pvy = g_rl.pvy > 0 ? -180 : g_rl.pvy;
            rl_burst((g_rl.px >> 8) + 14, (g_rl.py >> 8) + 16, hs->trail_col, COL_WHITE, 5);
        }
    }
    if (g_rl.atk_timer > 0) {
        g_rl.atk_timer--;
        int el = hs->atk_frames - g_rl.atk_timer, half = hs->atk_frames / 2;
        int dist = (el <= half) ? (el * hs->atk_range) / (half ? half : 1) : (g_rl.atk_timer * hs->atk_range) / (half ? half : 1);
        g_rl.atk_x = (int16_t)((g_rl.px >> 8) + 6 + g_rl.atk_dir * (10 + dist));
        g_rl.atk_y = (int16_t)((g_rl.py >> 8) + 10);
    }

    /* Jump / Wall-Jump / Double-Jump Spin Flip! */
    if (g_rl.grounded) { g_rl.coyote = 6; g_rl.air_jumped = 0; }
    else if (g_rl.coyote > 0) g_rl.coyote--;

    if (g_rl.jump_buf > 0) {
        if (g_rl.coyote > 0) {
            g_rl.pvy = hs->jump_vel; g_rl.grounded = 0; g_rl.coyote = 0; g_rl.jump_buf = 0;
            g_rl.pounding = 0; g_rl.squash_timer = 5;
            rl_burst((g_rl.px >> 8) + 14, (g_rl.py >> 8) + 28, COL_WHITE, COL_YELLOW, 5);
        } else if (g_rl.wall_slide != 0) {
            g_rl.pvy = hs->jump_vel + 100; g_rl.pvx = -g_rl.wall_slide * (hs->max_speed + 140);
            g_rl.facing = (int8_t)(-g_rl.wall_slide); g_rl.wall_slide = 0; g_rl.jump_buf = 0;
            g_rl.air_jumped = 0;
            rl_burst((g_rl.px >> 8) + 14, (g_rl.py >> 8) + 16, COL_WHITE, COL_CYAN, 6);
        } else if (!g_rl.air_jumped && !g_rl.pounding) {
            g_rl.air_jumped = 1; g_rl.spin_timer = 14; g_rl.pvy = hs->jump_vel + 340;
            g_rl.jump_buf = 0;
            rl_burst((g_rl.px >> 8) + 14, (g_rl.py >> 8) + 20, hs->trail_col, COL_WHITE, 7);
        }
    }

    if (!j_hold && g_rl.pvy < -750 && !g_rl.pounding) g_rl.pvy = -750;
    g_rl.gliding = (uint8_t)(!g_rl.grounded && !g_rl.pounding && g_rl.pvy > 120 && j_hold);
    if (g_rl.pounding) g_rl.pvy = 2450;
    else if (g_rl.gliding) { g_rl.pvy += 120; if (g_rl.pvy > hs->glide_fall) g_rl.pvy = hs->glide_fall; }
    else { g_rl.pvy += 165; int32_t mf = g_rl.wall_slide ? 500 : 2200; if (g_rl.pvy > mf) g_rl.pvy = mf; }

    /* Move moving platforms first */
    for (int i = 0; i < g_rl.ent_count; i++) {
        rl_entity_t *e = &g_rl.ents[i];
        if (!e->active || e->type != RL_ENT_MOVPLAT) continue;
        int16_t ox = e->x;
        e->x += e->dir ? 1 : -1;
        if (e->x <= e->min_x) { e->x = e->min_x; e->dir = 1; }
        if (e->x >= e->max_x) { e->x = e->max_x; e->dir = 0; }
        e->last_dx = (int8_t)(e->x - ox);
    }

    /* Move player X & collide walls */
    g_rl.px += g_rl.pvx;
    if (g_rl.px < 0) g_rl.px = 0;
    if (g_rl.boss_kind > 0 && g_rl.boss_active && !g_rl.boss_dead) {
        int32_t min_ax = (int32_t)(g_rl.arena_min_tx * 16) << 8;
        int32_t max_ax = (int32_t)(g_rl.arena_max_tx * 16) << 8;
        if (g_rl.px < min_ax) g_rl.px = min_ax;
        if (g_rl.px > max_ax) g_rl.px = max_ax;
    }
    int bx = (g_rl.px >> 8) + P_OFF_X, by_ = (g_rl.py >> 8) + P_OFF_Y;
    g_rl.wall_slide = 0;
    if (g_rl.pvx > 0) {
        int tx = (bx + P_W - 1) / RL_TILE_SZ;
        if (rl_is_solid(rl_tile_at(tx, by_ / 16)) || rl_is_solid(rl_tile_at(tx, (by_ + P_H - 1) / 16))) {
            g_rl.px = (int32_t)(tx * 16 - P_OFF_X - P_W) << 8; g_rl.pvx = 0;
            if (!g_rl.grounded && right) g_rl.wall_slide = 1;
        }
    } else if (g_rl.pvx < 0) {
        int tx = bx / RL_TILE_SZ;
        if (rl_is_solid(rl_tile_at(tx, by_ / 16)) || rl_is_solid(rl_tile_at(tx, (by_ + P_H - 1) / 16))) {
            g_rl.px = (int32_t)((tx + 1) * 16 - P_OFF_X) << 8; g_rl.pvx = 0;
            if (!g_rl.grounded && left) g_rl.wall_slide = -1;
        }
    }

    /* Move player Y & collide floors / one-way / moving platforms / crates! */
    int old_bot = (g_rl.py >> 8) + P_OFF_Y + P_H;
    g_rl.py += g_rl.pvy;
    bx = (g_rl.px >> 8) + P_OFF_X; by_ = (g_rl.py >> 8) + P_OFF_Y;
    bool was_pound = g_rl.pounding;
    g_rl.grounded = 0;

    if (g_rl.pvy >= 0) {
        int ty = (by_ + P_H) / 16;
        uint8_t t0 = rl_tile_at(bx / 16, ty), t1 = rl_tile_at((bx + P_W - 1) / 16, ty);
        bool hit_solid = rl_is_solid(t0) || rl_is_solid(t1);
        bool hit_plat = ((t0 == 3) || (t1 == 3)) && old_bot <= ty * 16 + 5;
        if (hit_solid || hit_plat) {
            g_rl.py = (int32_t)(ty * 16 - P_OFF_Y - P_H) << 8;
            g_rl.pvy = 0; g_rl.grounded = 1; g_rl.pounding = 0; g_rl.gliding = 0;
            if (was_pound) { g_rl.shake = 5; g_rl.squash_timer = 5; rl_burst(bx + 8, ty * 16, COL_WHITE, COL_YELLOW, 9); }
        }
        /* Moving platform landing + carry */
        for (int i = 0; i < g_rl.ent_count; i++) {
            const rl_entity_t *e = &g_rl.ents[i];
            if (!e->active || e->type != RL_ENT_MOVPLAT) continue;
            if (old_bot <= e->y + 6 && by_ + P_H >= e->y && bx + P_W > e->x && bx < e->x + 48) {
                g_rl.py = (int32_t)(e->y - P_OFF_Y - P_H) << 8;
                g_rl.px += (int32_t)e->last_dx << 8;
                g_rl.pvy = 0; g_rl.grounded = 1; g_rl.pounding = 0; g_rl.gliding = 0;
            }
        }
        /* Standable crates on top! (smash if pounding) */
        for (int i = 0; i < g_rl.ent_count; i++) {
            const rl_entity_t *e = &g_rl.ents[i];
            if (!e->active || e->type != RL_ENT_CRATE) continue;
            if (old_bot <= e->y + 6 && by_ + P_H >= e->y && bx + P_W > e->x && bx < e->x + 20) {
                if (was_pound) rl_hit_entity(i, true, false);
                else { g_rl.py = (int32_t)(e->y - P_OFF_Y - P_H) << 8; g_rl.pvy = 0; g_rl.grounded = 1; }
            }
        }
    } else {
        int ty = by_ / 16;
        if (rl_is_solid(rl_tile_at(bx / 16, ty)) || rl_is_solid(rl_tile_at((bx + P_W - 1) / 16, ty))) {
            g_rl.py = (int32_t)((ty + 1) * 16 - P_OFF_Y) << 8; g_rl.pvy = 0;
        }
    }

    bx = (g_rl.px >> 8) + P_OFF_X; by_ = (g_rl.py >> 8) + P_OFF_Y;
    /* Spike hazard check */
    if (rl_tile_at((bx + 4) / 16, (by_ + P_H - 4) / 16) == 5 ||
        rl_tile_at((bx + P_W - 5) / 16, (by_ + P_H - 4) / 16) == 5) {
        rl_damage_player(-g_rl.facing);
    }
    if ((g_rl.py >> 8) > RL_SCREEN_H + 10) rl_respawn_cp();
    if (g_rl.grounded && (g_rl.pvx > 300 || g_rl.pvx < -300) && (g_rl.tick % 4 == 0)) {
        rl_spawn_part(bx + 8, by_ + P_H - 2, -(g_rl.pvx >> 6), -12, COL_WHITE, 9, 2);
    }

    /* Collect Lums */
    for (int i = 0; i < g_rl.lum_count; i++) {
        rl_lum_t *l = &g_rl.lums[i]; if (!l->active) continue;
        int ly = l->y + (s_sin32[(g_rl.tick + l->phase) & 31] >> 5);
        if (rl_overlap(bx - 2, by_ - 2, P_W + 4, P_H + 4, l->x, ly, 14, 14)) {
            l->active = 0;
            uint8_t gain = (uint8_t)((l->kind ? 2 : (g_rl.fever_timer > 0 ? 2 : 1)) * (g_rl.hard_mode ? 2 : 1));
            g_rl.lums_got = (uint8_t)(g_rl.lums_got + gain);
            if (l->kind) {
                g_rl.fever_timer = 150; rl_popup(l->x - 8, ly - 6, "FEVER X2!", COL_PINK);
                rl_burst(l->x + 7, ly + 7, COL_PINK, COL_GOLD, 12);
            } else {
                rl_popup(l->x, ly - 4, gain >= 2 ? "+2" : "+1", COL_YELLOW);
                rl_burst(l->x + 7, ly + 7, COL_YELLOW, COL_WHITE, 5);
            }
        }
    }

    /* Update shockwaves */
    for (int w = 0; w < RL_MAX_WAVES; w++) {
        rl_wave_t *wv = &g_rl.waves[w]; if (!wv->active) continue;
        wv->x += wv->vx;
        if (--wv->life == 0) wv->active = 0;
        if (rl_overlap(bx, by_, P_W, P_H, wv->x, wv->y - 11, 14, 12)) rl_damage_player(wv->vx > 0 ? 1 : -1);
    }

    /* Update bombs (punch to REFLECT back at Boss!!) */
    for (int b = 0; b < RL_MAX_BOMBS; b++) {
        rl_bomb_t *bm = &g_rl.bombs[b]; if (!bm->active) continue;
        bm->x += bm->vx; bm->y += bm->vy; bm->vy += 58;
        int bpx = bm->x >> 8, bpy = bm->y >> 8;
        if (--bm->life == 0 || bpy > 12 * 16 + 4) {
            bm->active = 0;
            rl_burst(bpx + 7, bpy + 7, COL_LIME, COL_ORANGE, 8);
            continue;
        }
        /* Deflect bomb with attack! */
        if (!bm->reflected && g_rl.atk_timer > 0 && rl_overlap(g_rl.atk_x, g_rl.atk_y, 18, 16, bpx, bpy, 14, 14)) {
            bm->reflected = 1; bm->vx = (int16_t)(g_rl.atk_dir * 950); bm->vy = -650; bm->life = 80;
            g_rl.hitstop = 3; g_rl.shake = 4;
            rl_popup(bpx, bpy - 8, "PARADE!", COL_CYAN);
            continue;
        }
        if (bm->reflected) {
            for (int i = 0; i < g_rl.ent_count; i++) {
                rl_entity_t *e = &g_rl.ents[i];
                if (!e->active || (e->type != RL_ENT_MIDBOSS && e->type != RL_ENT_BOSS)) continue;
                int sz = e->type == RL_ENT_BOSS ? 46 : 40;
                if (rl_overlap(bpx, bpy, 14, 14, e->x, e->y, sz, sz)) {
                    bm->active = 0; rl_hit_entity(i, false, true); break;
                }
            }
        } else if (rl_overlap(bx, by_, P_W, P_H, bpx + 1, bpy + 1, 12, 12)) {
            bm->active = 0; rl_burst(bpx + 7, bpy + 7, COL_LIME, COL_RED, 10);
            rl_damage_player(bm->vx > 0 ? 1 : -1);
        }
    }

    /* Update entities */
    int spd_boost = g_rl.hard_mode ? 1 : 0;
    for (int i = 0; i < g_rl.ent_count; i++) {
        rl_entity_t *e = &g_rl.ents[i]; if (!e->active) continue;
        e->timer++;

        /* Attack hit check (bugfix: skip already-KO enemies!) */
        if (g_rl.atk_timer > 0 && g_rl.atk_hit_id != i && e->state != 2 &&
            (e->type == RL_ENT_LIVIDSTONE || e->type == RL_ENT_DARKTOON || e->type == RL_ENT_WASP ||
             e->type == RL_ENT_CAGE || e->type == RL_ENT_CRATE || e->type == RL_ENT_BOSS || e->type == RL_ENT_MIDBOSS)) {
            int ew = e->type == RL_ENT_BOSS ? 44 : (e->type == RL_ENT_MIDBOSS ? 38 : (e->type == RL_ENT_CAGE ? 28 : 22));
            if (rl_overlap(g_rl.atk_x, g_rl.atk_y, 16, 14, e->x, e->y, ew, ew)) {
                g_rl.atk_hit_id = (uint8_t)i; rl_hit_entity(i, false, false); continue;
            }
        }

        if (e->type == RL_ENT_LIVIDSTONE || e->type == RL_ENT_DARKTOON) {
            if (e->state == 2) {
                e->x += e->vx >> 8; e->y += e->vy >> 8; e->vy += 120;
                if (--e->timer == 0) e->active = 0;
                continue;
            }
            int dxp = bx - e->x;
            int chasing = (e->type == RL_ENT_LIVIDSTONE && dxp > -96 && dxp < 96 && (by_ - e->y > -30 && by_ - e->y < 30));
            if (chasing) e->dir = (dxp > 0) ? 1 : 0;
            int spd = (e->type == RL_ENT_DARKTOON ? 2 : 1) + spd_boost + (chasing ? 1 : 0);
            e->x += e->dir ? spd : -spd;
            if (e->x <= e->min_x) { e->x = e->min_x; e->dir = 1; }
            if (e->x >= e->max_x) { e->x = e->max_x; e->dir = 0; }
            if (rl_overlap(bx, by_, P_W, P_H, e->x + 3, e->y + 4, 18, 20)) {
                if ((g_rl.pvy > 100 && by_ + P_H - 8 < e->y + 12) || g_rl.pounding) {
                    rl_hit_entity(i, true, false); if (!g_rl.pounding) g_rl.pvy = -1750;
                } else rl_damage_player(bx < e->x ? -1 : 1);
            }
        } else if (e->type == RL_ENT_WASP) {
            if (e->state == 2) { e->y += e->vy >> 8; e->vy += 130; if (--e->timer == 0) e->active = 0; continue; }
            e->x += e->dir ? (2 + spd_boost) : -(2 + spd_boost);
            if (e->x <= e->min_x) { e->x = e->min_x; e->dir = 1; }
            if (e->x >= e->max_x) { e->x = e->max_x; e->dir = 0; }
            int dive = (bx > e->x - 36 && bx < e->x + 56 && by_ > e->base_y + 18) ? 24 : 0;
            int target_y = e->base_y + (s_sin32[e->timer & 31] >> 3) + dive;
            e->y = (int16_t)(e->y + (target_y - e->y) / 4);
            if (rl_overlap(bx, by_, P_W, P_H, e->x + 2, e->y + 3, 20, 14)) {
                if (g_rl.pvy > 80 && by_ + P_H - 6 < e->y + 10) { rl_hit_entity(i, true, false); g_rl.pvy = -1750; }
                else rl_damage_player(bx < e->x ? -1 : 1);
            }
        } else if (e->type == RL_ENT_CAGE && e->state == 0) {
            if (rl_overlap(bx, by_, P_W, P_H, e->x, e->y, 28, 28)) rl_hit_entity(i, g_rl.pounding, false);
        } else if (e->type == RL_ENT_DRUM) {
            if (e->state == 1 && e->timer > 10) e->state = 0;
            if (g_rl.pvy >= 0 && rl_overlap(bx, by_ + P_H - 8, P_W, 10, e->x, e->y, 32, 16)) {
                g_rl.pvy = g_rl.pounding ? -3120 : -2700; g_rl.grounded = 0; g_rl.pounding = 0;
                g_rl.air_jumped = 0; e->state = 1; e->timer = 0; g_rl.shake = 2;
                rl_burst(e->x + 16, e->y + 6, COL_GOLD, COL_WHITE, 7);
            }
        } else if (e->type == RL_ENT_CHECKPOINT && e->state == 0) {
            if (rl_overlap(bx, by_, P_W, P_H, e->x - 4, e->y - 8, 28, 38)) {
                e->state = 1; g_rl.cp_x = (int16_t)(e->x - 4); g_rl.cp_y = (int16_t)(e->y - 8); g_rl.cp_lit = 1;
                rl_burst(e->x + 10, e->y + 6, COL_CYAN, COL_GOLD, 14); rl_popup(e->x - 10, e->y - 10, "CHECKPOINT", COL_CYAN);
            }
        } else if (e->type == RL_ENT_COIN && rl_overlap(bx, by_, P_W, P_H, e->x, e->y, 16, 16)) {
            e->active = 0; g_rl.coins_got++; g_rl.lums_got = (uint8_t)(g_rl.lums_got + 5);
            rl_burst(e->x + 8, e->y + 8, COL_GOLD, COL_WHITE, 12); rl_popup(e->x - 6, e->y - 6, "PIECE +5!", COL_GOLD);
        } else if (e->type == RL_ENT_HEART && rl_overlap(bx, by_, P_W, P_H, e->x, e->y, 14, 14)) {
            e->active = 0; if (g_rl.hp < g_rl.max_hp) g_rl.hp++; else g_rl.lums_got = (uint8_t)(g_rl.lums_got + 3);
            rl_burst(e->x + 7, e->y + 7, COL_RED, COL_WHITE, 8); rl_popup(e->x - 4, e->y - 6, "+1 VIE", COL_RED);
        } else if (e->type == RL_ENT_CRATE && rl_overlap(bx, by_, P_W, P_H, e->x, e->y + 4, 20, 16)) {
            if (g_rl.atk_timer > 0 || g_rl.pounding) rl_hit_entity(i, g_rl.pounding, false);
            else g_rl.px = (int32_t)((bx < e->x ? e->x - P_OFF_X - P_W : e->x + 20 - P_OFF_X)) << 8;
        } else if (e->type == RL_ENT_GATE) {
            bool open = (g_rl.boss_kind == 0 || g_rl.boss_dead);
            if (open && rl_overlap(bx, by_, P_W, P_H, e->x + 6, e->y + 6, 32, 42)) { rl_trigger_clear(); return; }
        } else if (e->type == RL_ENT_MIDBOSS && !g_rl.boss_dead) {
            /* Mid-Boss: Baron Ventre-Vert (2 phases, hopping + reflectable toxic bombs!) */
            if (bx >= (g_rl.arena_min_tx + 1) * 16) g_rl.boss_active = 1;
            if (!g_rl.boss_active) continue;
            bool p2 = (e->hp <= 3);
            int cd = g_rl.hard_mode ? (p2 ? 26 : 38) : (p2 ? 36 : 52);
            e->dir = (bx > e->x + 18) ? 1 : 0;
            if (e->state == 3) {
                if (e->timer > 28) { e->state = 0; e->timer = 0; }
            } else if (e->state == 0) {
                e->x += e->dir ? (p2 ? 2 : 1) : -(p2 ? 2 : 1);
                if (e->x < (g_rl.arena_min_tx + 1) * 16) e->x = (int16_t)((g_rl.arena_min_tx + 1) * 16);
                if (e->x > (g_rl.arena_max_tx - 1) * 16) e->x = (int16_t)((g_rl.arena_max_tx - 1) * 16);
                if (e->timer > (uint16_t)cd) { e->state = (e->timer & 1) ? 1 : 2; e->timer = 0; e->vy = -1950; }
            } else if (e->state == 1) { /* Throw bomb(s) */
                if (e->timer == 10) {
                    int16_t dir = (int16_t)(bx < e->x ? -1 : 1);
                    rl_spawn_bomb(e->x + 10, e->y + 4, (int16_t)(dir * 620), -1100);
                    if (p2) rl_spawn_bomb(e->x + 10, e->y + 4, (int16_t)(dir * 380), -1450);
                }
                if (e->timer > 26) { e->state = 0; e->timer = 0; }
            } else if (e->state == 2) { /* Hop lunge */
                e->y += e->vy >> 8; e->vy += 170;
                e->x += e->dir ? 2 : -2;
                if (e->y >= e->base_y) {
                    e->y = e->base_y; e->state = 0; e->timer = 0;
                    if (p2) rl_spawn_bomb(e->x + 12, e->y + 4, (int16_t)((bx < e->x ? -1 : 1) * 520), -980);
                }
            }
            if (rl_overlap(bx, by_, P_W, P_H, e->x + 5, e->y + 6, 30, 32)) {
                if ((g_rl.pvy > 100 && by_ + P_H - 10 < e->y + 16) || g_rl.pounding) {
                    rl_hit_entity(i, true, false); g_rl.pvy = -1900;
                } else rl_damage_player(bx < e->x + 20 ? -1 : 1);
            }
        } else if (e->type == RL_ENT_BOSS && !g_rl.boss_dead) {
            /* Final Boss: Roi Crapaud Cuirasse (3 phases!) */
            if (bx >= (g_rl.arena_min_tx + 1) * 16) g_rl.boss_active = 1;
            if (!g_rl.boss_active) continue;
            int phase = (e->hp <= 3) ? 3 : (e->hp <= 6 ? 2 : 1);
            int cd = g_rl.hard_mode ? (44 - phase * 9) : (58 - phase * 10);
            if (phase == 3 && (g_rl.tick % 90 == 0)) g_rl.flash_timer = 5;

            if (e->state == 3) {
                if (e->timer > 30) { e->state = 0; e->timer = 0; }
            } else if (e->state == 0) {
                e->dir = (bx > e->x + 22) ? 1 : 0;
                e->x += e->dir ? phase : -phase;
                if (e->x < (g_rl.arena_min_tx + 1) * 16) e->x = (int16_t)((g_rl.arena_min_tx + 1) * 16);
                if (e->x > (g_rl.arena_max_tx - 2) * 16) e->x = (int16_t)((g_rl.arena_max_tx - 2) * 16);
                if (e->timer > (uint16_t)cd) {
                    uint32_t r = rl_rand() % 3;
                    if (phase == 3 && r == 0) { e->state = 5; e->dir = (bx > e->x + 20) ? 1 : 0; } /* bull charge */
                    else if (phase >= 2 && r == 1) { e->state = 4; g_rl.boss_warn_x = (int16_t)bx; g_rl.boss_warn_timer = 26; e->vy = -2250; } /* leap-slam */
                    else e->state = 1; /* mace slam */
                    e->timer = 0;
                }
            } else if (e->state == 1) { /* Telegraph mace */
                if (e->timer > (uint16_t)(phase == 3 ? 16 : 22)) {
                    e->state = 2; e->timer = 0; g_rl.shake = 8;
                    int w_spd = 3 + phase + spd_boost;
                    if (phase == 1) rl_spawn_wave(e->x + (bx < e->x ? -4 : 38), 12 * 16, (int8_t)(bx < e->x ? -w_spd : w_spd));
                    else {
                        rl_spawn_wave(e->x - 4, 12 * 16, (int8_t)(-w_spd));
                        rl_spawn_wave(e->x + 38, 12 * 16, (int8_t)w_spd);
                    }
                    if (phase == 2 && (rl_rand() & 1)) rl_summon_darktoon(e->x + 12, 12 * 16 - 24);
                    if (phase == 3) rl_spawn_bomb(e->x + 16, e->y, (int16_t)((bx < e->x ? -1 : 1) * 520), -1250);
                    rl_burst(e->x + 24, 12 * 16 - 2, COL_ORANGE, COL_YELLOW, 12);
                }
            } else if (e->state == 2) { /* Stagger / vulnerable! */
                if (e->timer > 24) { e->state = 0; e->timer = 0; }
            } else if (e->state == 4) { /* High targeted leap slam */
                e->y += e->vy >> 8; e->vy += 170;
                e->x = (int16_t)(e->x + (g_rl.boss_warn_x - 16 - e->x) / 10);
                if (e->y >= e->base_y) {
                    e->y = e->base_y; e->state = 2; e->timer = 0; g_rl.shake = 9;
                    int ws = 4 + spd_boost;
                    rl_spawn_wave(e->x - 4, 12 * 16, (int8_t)(-ws));
                    rl_spawn_wave(e->x + 38, 12 * 16, (int8_t)ws);
                    rl_burst(e->x + 24, 12 * 16 - 2, COL_RED, COL_GOLD, 14);
                }
            } else if (e->state == 5) { /* Bull charge dash across arena! */
                e->x += e->dir ? (4 + spd_boost) : -(4 + spd_boost);
                if (e->x <= (g_rl.arena_min_tx + 1) * 16 || e->x >= (g_rl.arena_max_tx - 2) * 16 || e->timer > 42) {
                    e->state = 2; e->timer = 0; g_rl.shake = 7;
                    rl_burst(e->x + 24, e->y + 24, COL_YELLOW, COL_ORANGE, 10);
                }
            }
            if (rl_overlap(bx, by_, P_W, P_H, e->x + 6, e->y + 8, 36, 38)) {
                if ((g_rl.pvy > 100 && by_ + P_H - 10 < e->y + 18) || g_rl.pounding) {
                    rl_hit_entity(i, true, false); g_rl.pvy = -1980;
                } else rl_damage_player(bx < e->x + 24 ? -1 : 1);
            }
        }
    }

    int target_cam = (g_rl.px >> 8) - 108 + g_rl.facing * 26;
    if (g_rl.boss_kind > 0 && g_rl.boss_active && !g_rl.boss_dead) target_cam = g_rl.arena_min_tx * 16;
    if (target_cam < 0) target_cam = 0;
    if (target_cam > g_rl.level_len_px - RL_SCREEN_W) target_cam = g_rl.level_len_px - RL_SCREEN_W;
    g_rl.cam_x = (int16_t)(g_rl.cam_x + (target_cam - g_rl.cam_x) / 4);
}

static void rl_start_world_with_story(uint8_t w) {
    rl_load_level(w);
    if (g_rl.story_mode) {
        g_rl.mode = RL_MODE_STORY; g_rl.story_idx = 2; /* act intro beat */
        g_rl.story_next_mode = RL_MODE_PLAY; g_rl.story_timer = 0;
    } else {
        g_rl.mode = RL_MODE_PLAY;
    }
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
        g_rl.cam_x = (int16_t)(g_rl.tick % 640);
        if (p_up) g_rl.menu_idx = (uint8_t)((g_rl.menu_idx + 3) % 4);
        if (p_down) g_rl.menu_idx = (uint8_t)((g_rl.menu_idx + 1) % 4);
        if (p_ok || p_atk) {
            if (g_rl.menu_idx == 0) {
                g_rl.story_mode = 1; g_rl.world = 0; g_rl.story_idx = 0; g_rl.story_timer = 0;
                rl_cache_world_assets(g_rl_prologue[0].world_bg);
                g_rl.mode = RL_MODE_STORY;
            } else if (g_rl.menu_idx == 1) { g_rl.mode = RL_MODE_HERO_SELECT; }
            else if (g_rl.menu_idx == 2) { g_rl.story_mode = 0; g_rl.mode = RL_MODE_WORLD_SELECT; }
            else { g_rl.hard_mode = (uint8_t)!g_rl.hard_mode; }
        }
    } else if (g_rl.mode == RL_MODE_STORY) {
        g_rl.story_timer++;
        if (p_ok || p_atk) {
            if (g_rl.story_idx == 0) { g_rl.story_idx = 1; g_rl.story_timer = 0; rl_cache_world_assets(g_rl_prologue[1].world_bg); }
            else if (g_rl.story_idx == 1) { rl_start_world_with_story(0); }
            else { rl_load_level(g_rl.world); g_rl.mode = RL_MODE_PLAY; }
        }
        if (p_back) { g_rl.mode = RL_MODE_TITLE; g_rl.menu_idx = 0; }
    } else if (g_rl.mode == RL_MODE_EPILOGUE) {
        g_rl.story_timer++;
        if ((g_rl.tick & 7) == 0) rl_burst((int)(rl_rand() % 280) + 20, (int)(rl_rand() % 90) + 20, COL_GOLD, COL_CYAN, 8);
        if (p_ok || p_atk) {
            if (g_rl.story_idx == 0) { g_rl.story_idx = 1; g_rl.story_timer = 0; rl_cache_world_assets(g_rl_epilogue[1].world_bg); }
            else { g_rl.mode = RL_MODE_TITLE; g_rl.menu_idx = 0; }
        }
    } else if (g_rl.mode == RL_MODE_HERO_SELECT) {
        g_rl.cam_x = (int16_t)((g_rl.tick / 2) % 640);
        if (p_left) g_rl.hero = (uint8_t)((g_rl.hero + RL_HERO_COUNT - 1) % RL_HERO_COUNT);
        if (p_right) g_rl.hero = (uint8_t)((g_rl.hero + 1) % RL_HERO_COUNT);
        if (p_ok || p_atk) { rl_load_level(g_rl.world); g_rl.mode = RL_MODE_PLAY; }
        if (p_back) { g_rl.mode = RL_MODE_TITLE; g_rl.menu_idx = 0; }
    } else if (g_rl.mode == RL_MODE_WORLD_SELECT) {
        g_rl.cam_x = (int16_t)(g_rl.tick % 640);
        if (p_left) { g_rl.world = (uint8_t)((g_rl.world + 3) % 4); rl_cache_world_assets(g_rl.world); }
        if (p_right) { g_rl.world = (uint8_t)((g_rl.world + 1) % 4); rl_cache_world_assets(g_rl.world); }
        if (p_ok || p_atk) { rl_start_world_with_story(g_rl.world); }
        if (p_back) { g_rl.mode = RL_MODE_TITLE; g_rl.menu_idx = 0; }
    } else if (g_rl.mode == RL_MODE_PLAY) {
        rl_step_play(left, right, up, down, ok, p_up, p_ok, p_atk, p_back);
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
        if (p_ok || p_atk) rl_start_world_with_story((uint8_t)((g_rl.world + 1) % 4));
        if (p_back) g_rl.mode = RL_MODE_WORLD_SELECT;
    } else if (g_rl.mode == RL_MODE_GAMEOVER) {
        if (p_ok || p_atk) {
            if (g_rl.cp_lit) {
                g_rl.hp = g_rl.max_hp;
                g_rl.px = (int32_t)g_rl.cp_x << 8; g_rl.py = (int32_t)g_rl.cp_y << 8;
                rl_reset_player_transient(); g_rl.invuln = 60; g_rl.boss_active = 0;
                for (int b = 0; b < RL_MAX_BOMBS; b++) g_rl.bombs[b].active = 0;
                for (int w = 0; w < RL_MAX_WAVES; w++) g_rl.waves[w].active = 0;
                g_rl.mode = RL_MODE_PLAY;
            } else { rl_load_level(g_rl.world); g_rl.mode = RL_MODE_PLAY; }
        }
        if (p_back) { g_rl.mode = RL_MODE_TITLE; g_rl.menu_idx = 0; }
    }

    g_rl.prev_up = up; g_rl.prev_ok = ok; g_rl.prev_atk = atk;
    g_rl.prev_back = back; g_rl.prev_left = left; g_rl.prev_right = right; g_rl.prev_down = down;
}

/* Band Renderer */
static void rl_render_bg_band(int by, int cam_x) {
    if (g_rl.flash_timer > 0 && (g_rl.flash_timer & 1)) {
        rl_band_rect(0, by, RL_SCREEN_W, RL_BAND_H, COL_WHITE, by);
        return;
    }
    int scroll = (cam_x / 3) % RL_BG_W;
    if (scroll < 0) scroll += RL_BG_W;
    for (int y = by; y < by + RL_BAND_H; y++) {
        uint16_t *dr = &s_band[(y - by) * RL_SCREEN_W];
        int sy = y - 16; /* align horizon cleanly beneath HUD */
        if (sy < 0) sy = 0;
        if (sy >= RL_BG_H) sy = RL_BG_H - 1;
        const uint8_t *sr = &s_bg_packed[sy * (RL_BG_W / 2)];
        int sx = scroll;
        for (int x = 0; x < RL_SCREEN_W; x++) {
            uint8_t b = sr[sx >> 1];
            dr[x] = s_bg_pal[(sx & 1) ? (b & 0x0F) : (b >> 4)];
            if (++sx >= RL_BG_W) sx = 0;
        }
    }
    for (int i = 0; i < RL_MAX_ATMOS; i++) {
        rl_band_rect(g_rl.atmos[i].x, g_rl.atmos[i].y, g_rl.atmos[i].sz, g_rl.atmos[i].sz, COL_YELLOW, by);
    }
}

static void rl_render_tiles_band(int by, int cam_x) {
    int ty0 = by / 16, ty1 = (by + RL_BAND_H - 1) / 16;
    if (ty0 < 0) ty0 = 0;
    if (ty1 >= RL_LVL_H) ty1 = RL_LVL_H - 1;
    int tx0 = cam_x / 16, tx1 = (cam_x + RL_SCREEN_W) / 16 + 1;
    if (tx0 < 0) tx0 = 0;
    if (tx1 >= RL_LVL_W) tx1 = RL_LVL_W - 1;
    for (int ty = ty0; ty <= ty1; ty++) {
        int sy = ty * 16;
        int ys = sy < by ? by : sy, ye = sy + 16 > by + RL_BAND_H ? by + RL_BAND_H : sy + 16;
        for (int tx = tx0; tx <= tx1; tx++) {
            uint8_t tk = g_rl.tiles[ty][tx]; if (!tk) continue;
            int sx = tx * 16 - cam_x;
            const uint8_t *tile = s_tiles[tk - 1];
            int xs = sx < 0 ? 0 : sx, xe = sx + 16 > RL_SCREEN_W ? RL_SCREEN_W : sx + 16;
            for (int yy = ys; yy < ye; yy++) {
                const uint8_t *tr = &tile[(yy - sy) * 16];
                uint16_t *dr = &s_band[(yy - by) * RL_SCREEN_W];
                for (int xx = xs; xx < xe; xx++) if (tr[xx - sx]) dr[xx] = g_rl_palette[tr[xx - sx]];
            }
        }
    }
}

static uint16_t rl_hero_sprite_id(uint8_t hero) {
    uint16_t base = s_hero_bases[hero];
    if (g_rl.hurt_timer > 0) return (uint16_t)(base + RL_POSE_HURT);
    if (g_rl.spin_timer > 0) return (uint16_t)(base + RL_POSE_SPIN);
    if (g_rl.atk_timer > 0) return (uint16_t)(base + RL_POSE_PUNCH);
    if (g_rl.gliding) return (uint16_t)(base + (((g_rl.tick >> 1) & 1) ? RL_POSE_GLIDE1 : RL_POSE_GLIDE0));
    if (!g_rl.grounded) return (uint16_t)(base + (g_rl.pvy < 0 ? RL_POSE_JUMP : RL_POSE_FALL));
    if (g_rl.crouching) return (uint16_t)(base + RL_POSE_CROUCH);
    if (g_rl.pvx > 160 || g_rl.pvx < -160) return (uint16_t)(base + RL_POSE_RUN0 + ((g_rl.tick >> 1) & 3));
    return (uint16_t)(base + (((g_rl.tick >> 3) & 1) ? RL_POSE_IDLE1 : RL_POSE_IDLE0));
}

static void rl_render_band_gameplay(int by, int cam_x) {
    rl_render_bg_band(by, cam_x);
    rl_render_tiles_band(by, cam_x);

    /* Lums */
    for (int i = 0; i < g_rl.lum_count; i++) {
        const rl_lum_t *l = &g_rl.lums[i]; if (!l->active) continue;
        int sx = l->x - cam_x; if (sx < -16 || sx > RL_SCREEN_W) continue;
        int sy = l->y + (s_sin32[(g_rl.tick + l->phase) & 31] >> 5);
        rl_blit_sprite_band((uint16_t)((l->kind ? RL_SPR_LUM_P_0 : RL_SPR_LUM_Y_0) + ((g_rl.tick >> 2) & 1)), sx, sy, false, false, by);
    }

    static const uint16_t s_drums[4] = { RL_SPR_DRUM_W0_0, RL_SPR_DRUM_W1_0, RL_SPR_DRUM_W2_0, RL_SPR_DRUM_W3_0 };
    static const uint16_t s_mplat[4] = { RL_SPR_MOVPLAT_0, RL_SPR_MOVPLAT_1, RL_SPR_MOVPLAT_2, RL_SPR_MOVPLAT_3 };
    for (int i = 0; i < g_rl.ent_count; i++) {
        const rl_entity_t *e = &g_rl.ents[i]; if (!e->active) continue;
        int sx = e->x - cam_x; if (sx < -52 || sx > RL_SCREEN_W + 4) continue;
        switch (e->type) {
            case RL_ENT_LIVIDSTONE: rl_blit_sprite_band((uint16_t)(e->state == 2 ? RL_SPR_LIVID_KO : RL_SPR_LIVID_0 + ((e->timer >> 3) & 1)), sx, e->y, e->dir == 1, false, by); break;
            case RL_ENT_DARKTOON:   rl_blit_sprite_band((uint16_t)(RL_SPR_DARKTOON_0 + ((e->timer >> 2) & 1)), sx, e->y + 4, false, false, by); break;
            case RL_ENT_WASP:       rl_blit_sprite_band((uint16_t)(RL_SPR_WASP_0 + ((e->timer >> 1) & 1)), sx, e->y, e->dir == 1, false, by); break;
            case RL_ENT_CAGE:
                if (e->state == 0) rl_blit_sprite_band(RL_SPR_CAGE_INTACT, sx, e->y, false, false, by);
                else {
                    rl_blit_sprite_band(RL_SPR_CAGE_BROKEN, sx, e->y, false, false, by);
                    rl_blit_sprite_band((uint16_t)(RL_SPR_TEENSY_FREE_0 + ((g_rl.tick >> 2) & 1)), sx + 5, e->y - 4 + (s_sin32[(g_rl.tick * 2) & 31] >> 5), false, false, by);
                } break;
            case RL_ENT_DRUM:       rl_blit_sprite_band((uint16_t)(s_drums[g_rl.world] + (e->state ? 1 : 0)), sx, e->y, false, false, by); break;
            case RL_ENT_MOVPLAT:    rl_blit_sprite_band(s_mplat[g_rl.world], sx, e->y, false, false, by); break;
            case RL_ENT_CHECKPOINT: rl_blit_sprite_band((uint16_t)(RL_SPR_CHECKPOINT_0 + (e->state ? 1 : 0)), sx, e->y, false, false, by); break;
            case RL_ENT_COIN:       rl_blit_sprite_band((uint16_t)(RL_SPR_COIN_0 + ((g_rl.tick >> 3) & 1)), sx, e->y + (s_sin32[(g_rl.tick + i) & 31] >> 5), false, false, by); break;
            case RL_ENT_HEART:      rl_blit_sprite_band(RL_SPR_HEART, sx, e->y + (s_sin32[(g_rl.tick + i) & 31] >> 5), false, false, by); break;
            case RL_ENT_CRATE:      rl_blit_sprite_band(RL_SPR_CRATE, sx, e->y, false, false, by); break;
            case RL_ENT_GATE:       rl_blit_sprite_band((uint16_t)((g_rl.boss_kind == 0 || g_rl.boss_dead) ? RL_SPR_GATE_0 + ((g_rl.tick >> 3) & 1) : RL_SPR_GATE_0), sx, e->y, false, g_rl.boss_kind > 0 && !g_rl.boss_dead && (g_rl.tick & 8), by); break;
            case RL_ENT_MURFY:      rl_blit_sprite_band((uint16_t)(RL_SPR_MURFY_0 + ((g_rl.tick >> 1) & 1)), sx, e->y + (s_sin32[(g_rl.tick * 2) & 31] >> 4), false, false, by); break;
            case RL_ENT_MIDBOSS: {
                uint16_t spr = e->state == 3 ? RL_SPR_MIDBOSS_HURT : (e->state == 1 ? RL_SPR_MIDBOSS_THROW : (e->state == 2 ? RL_SPR_MIDBOSS_JUMP : RL_SPR_MIDBOSS_IDLE));
                rl_blit_sprite_band(spr, sx, e->y, e->dir == 1, e->state == 3 && ((e->timer >> 1) & 1), by);
                break;
            }
            case RL_ENT_BOSS: {
                uint16_t spr = RL_SPR_BOSS_IDLE;
                if (e->state == 3) spr = RL_SPR_BOSS_HURT;
                else if (e->state == 1 || e->state == 4) spr = RL_SPR_BOSS_TELEGRAPH;
                else if (e->state == 2 || e->state == 5) spr = RL_SPR_BOSS_SLAM;
                else if (e->hp <= 6) spr = RL_SPR_BOSS_RAGE;
                rl_blit_sprite_band(spr, sx, e->y, e->dir == 1, e->state == 3 && ((e->timer >> 1) & 1), by);
                break;
            }
            default: break;
        }
    }

    /* Leap-slam floor warning marker */
    if (g_rl.boss_warn_timer > 0) {
        int wx = g_rl.boss_warn_x - cam_x;
        rl_band_rect(wx - 18, 12 * 16 - 4, 36, 4, (g_rl.tick & 2) ? COL_RED : COL_YELLOW, by);
    }
    /* Waves & Bombs */
    for (int w = 0; w < RL_MAX_WAVES; w++) if (g_rl.waves[w].active) {
        int sx = g_rl.waves[w].x - cam_x;
        rl_band_rect(sx, g_rl.waves[w].y - 11, 14, 11, COL_ORANGE, by);
        rl_band_rect(sx + 2, g_rl.waves[w].y - 8, 10, 6, COL_YELLOW, by);
    }
    for (int b = 0; b < RL_MAX_BOMBS; b++) if (g_rl.bombs[b].active) {
        rl_blit_sprite_band(RL_SPR_BOMB, (g_rl.bombs[b].x >> 8) - cam_x, g_rl.bombs[b].y >> 8, false, g_rl.bombs[b].reflected != 0, by);
    }

    /* Dynamic Scarf / Magic Trail Ribbon */
    uint16_t tcol = s_heroes[g_rl.hero].trail_col;
    for (int i = 0; i < RL_TRAIL_LEN; i++) {
        int sz = 5 - i; if (sz < 2) sz = 2;
        rl_band_rect(g_rl.trail_x[i] - cam_x, g_rl.trail_y[i], sz, sz, tcol, by);
    }

    /* Hero + Attack */
    if ((g_rl.invuln == 0) || ((g_rl.invuln >> 1) & 1)) {
        int sy = (g_rl.py >> 8) + (g_rl.squash_timer > 0 ? 2 : 0);
        rl_blit_sprite_band(rl_hero_sprite_id(g_rl.hero), (g_rl.px >> 8) - cam_x, sy, g_rl.facing < 0, g_rl.hurt_timer > 10, by);
    }
    if (g_rl.atk_timer > 0) rl_blit_sprite_band(s_hero_atk_spr[g_rl.hero], g_rl.atk_x - cam_x, g_rl.atk_y, g_rl.atk_dir < 0, false, by);

    for (int i = 0; i < RL_MAX_PARTICLES; i++) if (g_rl.parts[i].active)
        rl_band_rect((g_rl.parts[i].x >> 4) - cam_x, g_rl.parts[i].y >> 4, g_rl.parts[i].size, g_rl.parts[i].size, g_rl.parts[i].color, by);
    for (int i = 0; i < RL_MAX_POPUPS; i++) if (g_rl.pops[i].active)
        rl_text_band(g_rl.pops[i].text, g_rl.pops[i].x - cam_x, g_rl.pops[i].y, 1, g_rl.pops[i].color, COL_INK, by);

    /* HUD */
    if (by < 22) {
        rl_band_rect(0, 0, RL_SCREEN_W, 18, COL_PANEL, by);
        rl_band_rect(0, 18, RL_SCREEN_W, 2, g_rl.hard_mode ? COL_RED : COL_GOLD, by);
        for (int h = 0; h < g_rl.max_hp; h++) {
            if (h < g_rl.hp) rl_blit_sprite_band(RL_SPR_HEART, 4 + h * 15, 2, false, false, by);
            else rl_band_rect(7 + h * 15, 6, 8, 6, COL_PANEL2, by);
        }
        rl_text_band(g_rl_levels[g_rl.world].code, 54, 5, 1, COL_CYAN, COL_INK, by);
        rl_blit_sprite_band(RL_SPR_LUM_Y_0, 82, 2, false, false, by);
        char buf[12] = ""; int bp = 0; rl_u32_append(buf, &bp, 12, g_rl.lums_got, 2);
        rl_text_band(buf, 98, 5, 1, g_rl.fever_timer > 0 ? COL_PINK : COL_YELLOW, COL_INK, by);
        char tb[12] = "PTZ:"; int tp = 4; rl_u32_append(tb, &tp, 12, g_rl.teensies_got, 1);
        tb[tp++] = '/'; tb[tp++] = '3'; tb[tp] = '\0';
        rl_text_band(tb, 130, 5, 1, COL_CYAN, COL_INK, by);
        rl_text_band(g_rl.hard_mode ? "CAUCH." : "NORM.", 184, 5, 1, g_rl.hard_mode ? COL_RED : COL_GREEN, COL_INK, by);
        rl_text_band(s_heroes[g_rl.hero].name, 236, 5, 1, s_heroes[g_rl.hero].accent, COL_INK, by);
    }
    if (g_rl.boss_active && !g_rl.boss_dead && by >= 208) {
        rl_band_box(48, 214, 224, 18, COL_PANEL, g_rl.boss_hp <= 3 ? COL_RED : COL_GOLD, by);
        rl_text_band(g_rl.boss_kind == 1 ? "BARON VERT" : "ROI CRAPAUD", 56, 219, 1, COL_GOLD, COL_INK, by);
        int bw = (g_rl.boss_hp * 124) / (g_rl.boss_max_hp ? g_rl.boss_max_hp : 1);
        rl_band_rect(140, 219, 124, 8, COL_PANEL2, by);
        rl_band_rect(140, 219, bw, 8, g_rl.boss_hp <= 3 ? COL_PINK : COL_RED, by);
        rl_band_rect(140, 219, bw, 3, COL_ORANGE, by);
    }
}

static void rl_render_band_story(int by, const rl_story_beat_t *beat) {
    rl_render_bg_band(by, g_rl.tick / 2);
    uint16_t port = RL_SPR_MURFY_0;
    if (beat->portrait == 1) port = (uint16_t)(s_hero_bases[g_rl.hero] + RL_POSE_IDLE0);
    else if (beat->portrait == 2) port = RL_SPR_MIDBOSS_THROW;
    else if (beat->portrait == 3) port = RL_SPR_BOSS_RAGE;
    rl_band_box(16, 132, 288, 92, COL_PANEL, COL_GOLD, by);
    rl_blit_sprite_band(port, 28, beat->portrait == 0 ? 156 : (beat->portrait == 3 ? 138 : 148), false, false, by);
    rl_text_band(beat->speaker, 88, 142, 1, COL_GOLD, COL_INK, by);
    rl_text_band(beat->line1, 88, 162, 1, COL_WHITE, COL_INK, by);
    rl_text_band(beat->line2, 88, 178, 1, COL_YELLOW, COL_INK, by);
    rl_text_band("OK : CONTINUER", 196, 206, 1, COL_CYAN, COL_INK, by);
}

static void rl_render_band_title(int by) {
    rl_render_bg_band(by, g_rl.cam_x);
    int bob = s_sin32[(g_rl.tick * 2) & 31] >> 4;
    rl_blit_sprite_band((uint16_t)(s_hero_bases[g_rl.hero] + (((g_rl.tick >> 2) & 1) ? RL_POSE_GLIDE1 : RL_POSE_GLIDE0)), 28, 120 + bob, false, false, by);
    rl_blit_sprite_band((uint16_t)(RL_SPR_MURFY_0 + ((g_rl.tick >> 1) & 1)), 266, 86 - bob, false, false, by);
    rl_blit_sprite_band(RL_SPR_CAGE_INTACT, 258, 152, false, false, by);
    rl_text_center_band("RAYMAN", 16, 3, COL_GOLD, COL_INK, by);
    rl_text_center_band("LEGENDS", 42, 2, COL_ORANGE, COL_INK, by);
    rl_text_center_band("EDITION HISTOIRE", 62, 1, COL_WHITE, COL_INK, by);

    const char *diff_lbl = g_rl.hard_mode ? "MODE : CAUCHEMAR" : "MODE : NORMAL";
    const char *menu[4] = { "HISTOIRE", "HEROS", "MONDES", diff_lbl };
    rl_band_box(76, 82, 168, 108, COL_PANEL, COL_GOLD, by);
    for (int i = 0; i < 4; i++) {
        int my = 93 + i * 23;
        bool sel = (g_rl.menu_idx == i);
        if (sel) rl_band_rect(86, my - 3, 148, 18, COL_PURPLE, by);
        rl_text_center_band(menu[i], my, 1, sel ? COL_GOLD : (i == 3 && g_rl.hard_mode ? COL_RED : COL_WHITE), COL_INK, by);
    }
    rl_band_rect(0, 204, RL_SCREEN_W, 36, COL_PANEL, by);
    rl_band_rect(0, 204, RL_SCREEN_W, 2, COL_GOLD, by);
    rl_text_center_band("OK:VALIDER  SHIFT:POING/DASH", 211, 1, COL_WHITE, COL_INK, by);
    rl_text_center_band("2X SAUT:SPIN  BAS:ECRASE", 224, 1, COL_YELLOW, COL_INK, by);
}

static void rl_render_band_hero_select(int by) {
    rl_render_bg_band(by, g_rl.cam_x);
    rl_text_center_band("CHOISIS TON HEROS", 14, 2, COL_GOLD, COL_INK, by);
    for (int i = 0; i < RL_HERO_COUNT; i++) {
        int cx = 14 + i * 74; bool sel = (g_rl.hero == i);
        rl_band_box(cx, 48, 68, 84, sel ? COL_PANEL2 : COL_PANEL, sel ? COL_GOLD : COL_GRAY, by);
        uint16_t pose = sel ? (uint16_t)(((g_rl.tick >> 2) & 1) ? RL_POSE_GLIDE1 : RL_POSE_GLIDE0) : RL_POSE_IDLE0;
        rl_blit_sprite_band((uint16_t)(s_hero_bases[i] + pose), cx + 20, 62, false, false, by);
        rl_text_band(s_heroes[i].name, cx + 10, 108, 1, sel ? COL_GOLD : COL_WHITE, COL_INK, by);
    }
    const rl_hero_spec_t *hs = &s_heroes[g_rl.hero];
    rl_band_box(24, 144, 272, 66, COL_PANEL, hs->accent, by);
    rl_text_band(hs->name, 36, 152, 1, COL_GOLD, COL_INK, by);
    rl_text_band(hs->perk, 154, 152, 1, COL_CYAN, COL_INK, by);
    static const char *labels[4] = { "VIT", "SAUT", "ATQ", "VOL" };
    uint8_t vals[4] = { hs->stat_spd, hs->stat_jmp, hs->stat_atk, hs->stat_vol };
    for (int s = 0; s < 4; s++) {
        int lx = 36 + (s & 1) * 134, ly = 172 + (s >> 1) * 16;
        rl_text_band(labels[s], lx, ly, 1, COL_WHITE, COL_INK, by);
        for (int b = 0; b < 5; b++) rl_band_rect(lx + 34 + b * 14, ly + 1, 11, 6, b < vals[s] ? hs->accent : COL_PANEL2, by);
    }
    rl_text_center_band("</> CHANGER  OK:JOUER  BACK:RETOUR", 220, 1, COL_YELLOW, COL_INK, by);
}

static void rl_render_band_world_select(int by) {
    rl_render_bg_band(by, g_rl.cam_x);
    rl_text_center_band("CHOISIS UN MONDE", 14, 2, COL_GOLD, COL_INK, by);
    rl_band_box(28, 52, 264, 134, COL_PANEL, COL_GOLD, by);
    const rl_level_def_t *lv = &g_rl_levels[g_rl.world];
    rl_text_center_band(lv->code, 68, 2, COL_CYAN, COL_INK, by);
    rl_text_center_band(lv->name, 94, 2, COL_GOLD, COL_INK, by);
    rl_blit_sprite_band((uint16_t)(RL_SPR_GATE_0 + ((g_rl.tick >> 3) & 1)), 138, 114, false, false, by);
    char b[28] = "PTZ:"; int p = 4;
    rl_u32_append(b, &p, 28, g_rl.best_teensies[g_rl.world], 1);
    b[p++] = '/'; b[p++] = '3'; b[p++] = ' '; b[p++] = ' ';
    b[p++] = 'L'; b[p++] = 'U'; b[p++] = 'M'; b[p++] = ':'; b[p] = '\0';
    rl_u32_append(b, &p, 28, g_rl.best_lums[g_rl.world], 2);
    rl_text_center_band(b, 168, 1, COL_WHITE, COL_INK, by);
    rl_text_center_band("< MONDE >   OK:JOUER   BACK:RETOUR", 214, 1, COL_YELLOW, COL_INK, by);
}

static void rl_render_band_overlay(int by) {
    if (g_rl.mode == RL_MODE_PAUSE) {
        rl_band_box(76, 54, 168, 128, COL_PANEL, COL_GOLD, by);
        rl_text_center_band("PAUSE", 66, 2, COL_GOLD, COL_INK, by);
        static const char *pm[3] = { "REPRENDRE", "RECOMMENCER", "MENU" };
        for (int i = 0; i < 3; i++) {
            int my = 96 + i * 24; bool sel = (g_rl.menu_idx == i);
            if (sel) rl_band_rect(88, my - 3, 144, 18, COL_PURPLE, by);
            rl_text_center_band(pm[i], my, 1, sel ? COL_GOLD : COL_WHITE, COL_INK, by);
        }
    } else if (g_rl.mode == RL_MODE_CLEAR) {
        rl_band_box(40, 36, 240, 166, COL_PANEL, COL_GOLD, by);
        rl_text_center_band("NIVEAU TERMINE !", 50, 2, COL_GOLD, COL_INK, by);
        char b[28] = "LUMS : "; int p = 7; rl_u32_append(b, &p, 28, g_rl.lums_got, 2);
        b[p++] = '/'; b[p] = '\0'; rl_u32_append(b, &p, 28, g_rl.lums_total, 2);
        rl_text_center_band(b, 84, 1, COL_YELLOW, COL_INK, by);
        char t[24] = "PTIZETRES : "; int tp = 12; rl_u32_append(t, &tp, 24, g_rl.teensies_got, 1);
        t[tp++] = '/'; t[tp++] = '3'; t[tp] = '\0';
        rl_text_center_band(t, 104, 1, COL_CYAN, COL_INK, by);
        uint8_t m = g_rl.best_medal[g_rl.world];
        const char *mn = (m >= 4) ? "MEDAILLE : DIAMANT" : (m == 3) ? "MEDAILLE : OR" : (m == 2) ? "MEDAILLE : ARGENT" : "MEDAILLE : BRONZE";
        rl_text_center_band(mn, 128, 1, m >= 4 ? COL_CYAN : COL_GOLD, COL_INK, by);
        rl_text_center_band("OK : SUITE", 162, 1, COL_GREEN, COL_INK, by);
        rl_text_center_band("BACK : MONDES", 178, 1, COL_WHITE, COL_INK, by);
    } else if (g_rl.mode == RL_MODE_GAMEOVER) {
        rl_band_box(56, 62, 208, 114, COL_PANEL, COL_RED, by);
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
    int cam = g_rl.cam_x + shake_x; if (cam < 0) cam = 0;

    for (int by = 0; by < RL_SCREEN_H; by += RL_BAND_H) {
        if (g_rl.mode == RL_MODE_TITLE) rl_render_band_title(by);
        else if (g_rl.mode == RL_MODE_STORY) {
            if (g_rl.story_idx < 2) rl_render_band_story(by, &g_rl_prologue[g_rl.story_idx]);
            else {
                const rl_level_def_t *lv = &g_rl_levels[g_rl.world];
                rl_story_beat_t b = { lv->intro_speaker, lv->intro_line1, lv->intro_line2, lv->intro_portrait, g_rl.world };
                rl_render_band_story(by, &b);
            }
        } else if (g_rl.mode == RL_MODE_EPILOGUE) {
            rl_render_band_story(by, &g_rl_epilogue[g_rl.story_idx & 1]);
        } else if (g_rl.mode == RL_MODE_HERO_SELECT) rl_render_band_hero_select(by);
        else if (g_rl.mode == RL_MODE_WORLD_SELECT) rl_render_band_world_select(by);
        else {
            rl_render_band_gameplay(by, cam);
            if (g_rl.mode == RL_MODE_PAUSE || g_rl.mode == RL_MODE_CLEAR || g_rl.mode == RL_MODE_GAMEOVER) rl_render_band_overlay(by);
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
        uint8_t left = eadk_keyboard_key_down(k, eadk_key_left);
        uint8_t right = eadk_keyboard_key_down(k, eadk_key_right);
        uint8_t up = eadk_keyboard_key_down(k, eadk_key_up);
        uint8_t down = eadk_keyboard_key_down(k, eadk_key_down);
        uint8_t ok = eadk_keyboard_key_down(k, eadk_key_ok) || eadk_keyboard_key_down(k, eadk_key_exe);
        uint8_t atk = eadk_keyboard_key_down(k, eadk_key_shift) || eadk_keyboard_key_down(k, eadk_key_var) ||
                      eadk_keyboard_key_down(k, eadk_key_xnt) || eadk_keyboard_key_down(k, eadk_key_alpha);
        uint8_t back = eadk_keyboard_key_down(k, eadk_key_back);
        if (back && !g_rl.prev_back && g_rl.mode == RL_MODE_TITLE) break;
        rl_step_frame(left, right, up, down, ok, atk, back);
        eadk_display_wait_for_vblank();
        rl_render_frame();
        eadk_timing_msleep(20);
    }
}
#endif
