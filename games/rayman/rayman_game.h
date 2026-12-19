#ifndef RAYMAN_GAME_H
#define RAYMAN_GAME_H

#include <stdbool.h>
#include <stdint.h>

#define RL_SCREEN_W 320
#define RL_SCREEN_H 240
#define RL_BAND_H   16
#define RL_TILE_SZ  16
#define RL_LVL_W    160 /* 160 * 16 = 2560 px wide */
#define RL_LVL_H    15  /* 15 * 16 = 240 px tall */
#define RL_WORLD_COUNT 4
#define RL_HERO_COUNT  4

#define RL_MAX_ENTITIES   28
#define RL_MAX_LUMS       48
#define RL_MAX_PARTICLES  32
#define RL_MAX_POPUPS     8
#define RL_MAX_ATMOS      18

typedef enum {
    RL_MODE_TITLE = 0,
    RL_MODE_HERO_SELECT,
    RL_MODE_WORLD_SELECT,
    RL_MODE_PLAY,
    RL_MODE_PAUSE,
    RL_MODE_CLEAR,
    RL_MODE_GAMEOVER
} rl_mode_t;

typedef enum {
    RL_HERO_RAYMAN = 0,
    RL_HERO_GLOBOX,
    RL_HERO_BARBARA,
    RL_HERO_TEENSY
} rl_hero_id_t;

typedef enum {
    RL_ENT_NONE = 0,
    RL_ENT_LIVIDSTONE,
    RL_ENT_DARKTOON,
    RL_ENT_WASP,
    RL_ENT_CAGE,
    RL_ENT_DRUM,
    RL_ENT_CHECKPOINT,
    RL_ENT_COIN,
    RL_ENT_HEART,
    RL_ENT_CRATE,
    RL_ENT_GATE,
    RL_ENT_MURFY,
    RL_ENT_BOSS
} rl_ent_type_t;

typedef struct {
    const char *name;
    const char *perk;
    int16_t max_speed;     /* Q8 px/frame */
    int16_t jump_vel;      /* Q8 px/frame (negative) */
    int16_t glide_fall;    /* Q8 max fall speed while gliding */
    int16_t atk_range;     /* px */
    int16_t atk_frames;
    uint8_t stat_spd, stat_jmp, stat_atk, stat_vol; /* 1..5 */
    uint16_t accent;
} rl_hero_spec_t;

typedef struct {
    uint8_t type;
    uint8_t active;
    uint8_t state;
    uint8_t dir;       /* 0 = left, 1 = right */
    int16_t x, y;      /* world px (top-left) */
    int16_t base_x, base_y;
    int16_t vx, vy;    /* Q8 */
    int16_t min_x, max_x;
    uint16_t timer;
    int8_t hp;
} rl_entity_t;

typedef struct {
    uint8_t active;
    uint8_t kind;      /* 0 = yellow, 1 = king purple */
    int16_t x, y;
    uint16_t phase;
} rl_lum_t;

typedef struct {
    uint8_t active;
    int16_t x, y;      /* Q8 */
    int16_t vx, vy;    /* Q8 */
    uint8_t life;
    uint8_t size;
    uint16_t color;
} rl_particle_t;

typedef struct {
    uint8_t active;
    int16_t x, y;
    uint8_t life;
    char text[12];
    uint16_t color;
} rl_popup_t;

typedef struct {
    int16_t x, y;
    uint8_t spd;
    uint8_t sz;
} rl_atmos_t;

typedef struct {
    rl_mode_t mode;
    uint8_t hero;
    uint8_t world;
    uint8_t menu_idx;
    uint8_t unlocked_worlds;
    uint8_t best_teensies[RL_WORLD_COUNT];
    uint8_t best_lums[RL_WORLD_COUNT];
    uint8_t best_medal[RL_WORLD_COUNT]; /* 0=none,1=bronze,2=silver,3=gold,4=diamond */

    /* Active level tilemap (0=air, 1=cap, 2=body, 3=one-way plat, 4=wall) */
    uint8_t tiles[RL_LVL_H][RL_LVL_W];
    uint16_t level_len_px;
    uint16_t tick;
    uint16_t level_frames;
    uint32_t rng;

    /* Player physics (Q8 subpixels) */
    int32_t px, py;
    int32_t pvx, pvy;
    int8_t facing;          /* 1 right, -1 left */
    uint8_t grounded;
    uint8_t gliding;
    uint8_t wall_slide;     /* -1 left, 1 right, 0 none */
    uint8_t crouching;
    uint8_t pounding;
    uint8_t coyote;
    uint8_t jump_buf;
    uint8_t invuln;
    uint8_t hp;
    uint8_t max_hp;
    uint8_t hurt_timer;

    /* Detached attack projectile */
    uint8_t atk_timer;
    uint8_t atk_cd;
    int16_t atk_x, atk_y;
    int8_t atk_dir;
    uint8_t atk_hit_id;

    /* Progression & juice */
    int16_t cam_x;
    int16_t cp_x, cp_y;
    uint8_t cp_lit;
    uint8_t lums_got;
    uint8_t lums_total;
    uint8_t teensies_got;
    uint8_t coins_got;
    uint8_t fever_timer;    /* King Lum 2x score fever */
    uint8_t hitstop;
    uint8_t shake;
    uint8_t boss_active;
    uint8_t boss_dead;
    int8_t boss_hp;
    int8_t boss_max_hp;
    uint8_t shock_active;
    int16_t shock_x, shock_vx, shock_y;
    uint8_t shock_life;

    /* Entities & VFX */
    rl_entity_t ents[RL_MAX_ENTITIES];
    uint8_t ent_count;
    rl_lum_t lums[RL_MAX_LUMS];
    uint8_t lum_count;
    rl_particle_t parts[RL_MAX_PARTICLES];
    rl_popup_t pops[RL_MAX_POPUPS];
    rl_atmos_t atmos[RL_MAX_ATMOS];

    /* Input edge detection */
    uint8_t prev_up, prev_atk, prev_ok, prev_back, prev_left, prev_right, prev_down;
} rl_state_t;

extern rl_state_t g_rl;

void rl_init(void);
void rl_load_level(uint8_t world);
void rl_step_frame(uint8_t left, uint8_t right, uint8_t up, uint8_t down,
                   uint8_t ok, uint8_t atk, uint8_t back);
void rl_render_frame(void);
void run_rayman_app(void);

#endif /* RAYMAN_GAME_H */
