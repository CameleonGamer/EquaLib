#ifndef RAYMAN_GAME_H
#define RAYMAN_GAME_H

#include <stdbool.h>
#include <stdint.h>

#define RL_SCREEN_W 320
#define RL_SCREEN_H 240
#define RL_BAND_H   16
#define RL_TILE_SZ  16
#define RL_LVL_W    160
#define RL_LVL_H    15
#define RL_WORLD_COUNT 4
#define RL_HERO_COUNT  4

#define RL_MAX_ENTITIES   32
#define RL_MAX_LUMS       48
#define RL_MAX_BOMBS      8
#define RL_MAX_WAVES      4
#define RL_MAX_PARTICLES  36
#define RL_MAX_POPUPS     8
#define RL_MAX_ATMOS      18
#define RL_TRAIL_LEN      4

typedef enum {
    RL_MODE_TITLE = 0,
    RL_MODE_STORY,
    RL_MODE_HERO_SELECT,
    RL_MODE_WORLD_SELECT,
    RL_MODE_PLAY,
    RL_MODE_PAUSE,
    RL_MODE_CLEAR,
    RL_MODE_EPILOGUE,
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
    RL_ENT_LIVIDSTONE = 1,
    RL_ENT_DARKTOON   = 2,
    RL_ENT_WASP       = 3,
    RL_ENT_CAGE       = 4,
    RL_ENT_DRUM       = 5,
    RL_ENT_CHECKPOINT = 6,
    RL_ENT_COIN       = 7,
    RL_ENT_HEART      = 8,
    RL_ENT_CRATE      = 9,
    RL_ENT_GATE       = 10,
    RL_ENT_MURFY      = 11,
    RL_ENT_BOSS       = 12,
    RL_ENT_MIDBOSS    = 13,
    RL_ENT_MOVPLAT    = 14
} rl_ent_type_t;

typedef struct {
    const char *name;
    const char *perk;
    int16_t max_speed;
    int16_t jump_vel;
    int16_t glide_fall;
    int16_t atk_range;
    int16_t atk_frames;
    uint8_t stat_spd, stat_jmp, stat_atk, stat_vol;
    uint16_t accent;
    uint16_t trail_col;
} rl_hero_spec_t;

typedef struct {
    uint8_t type;
    uint8_t active;
    uint8_t state;
    uint8_t dir;
    int16_t x, y;
    int16_t base_x, base_y;
    int16_t vx, vy;
    int16_t min_x, max_x;
    uint16_t timer;
    int8_t hp;
    int8_t last_dx; /* for moving platform carry */
} rl_entity_t;

typedef struct {
    uint8_t active;
    uint8_t reflected; /* 1 if hero punched it back at boss! */
    int32_t x, y;      /* Q8 */
    int16_t vx, vy;    /* Q8 */
    uint8_t life;
} rl_bomb_t;

typedef struct {
    uint8_t active;
    int16_t x, y;
    int8_t vx;
    uint8_t life;
} rl_wave_t;

typedef struct {
    uint8_t active;
    uint8_t kind;
    int16_t x, y;
    uint16_t phase;
} rl_lum_t;

typedef struct {
    uint8_t active;
    int16_t x, y;
    int16_t vx, vy;
    uint8_t life;
    uint8_t size;
    uint16_t color;
} rl_particle_t;

typedef struct {
    uint8_t active;
    int16_t x, y;
    uint8_t life;
    char text[14];
    uint16_t color;
} rl_popup_t;

typedef struct {
    int16_t x, y;
    uint8_t spd, sz;
} rl_atmos_t;

typedef struct {
    rl_mode_t mode;
    uint8_t hero;
    uint8_t world;
    uint8_t menu_idx;
    uint8_t hard_mode;       /* 0 = NORMAL, 1 = CAUCHEMAR */
    uint8_t story_mode;      /* 1 when playing story campaign */
    uint8_t story_idx;       /* active cutscene beat */
    uint8_t story_next_mode; /* mode to enter after cutscene */
    uint8_t story_timer;
    uint8_t best_teensies[RL_WORLD_COUNT];
    uint8_t best_lums[RL_WORLD_COUNT];
    uint8_t best_medal[RL_WORLD_COUNT];

    uint8_t tiles[RL_LVL_H][RL_LVL_W]; /* 0=air,1=cap,2=body,3=plat,4=wall,5=spikes */
    uint16_t level_len_px;
    uint16_t tick;
    uint16_t level_frames;
    uint32_t rng;

    /* Player physics (Q8) */
    int32_t px, py;
    int32_t pvx, pvy;
    int8_t facing;
    uint8_t grounded;
    uint8_t gliding;
    uint8_t wall_slide;
    uint8_t crouching;
    uint8_t pounding;
    uint8_t air_jumped;
    uint8_t spin_timer;
    uint8_t coyote;
    uint8_t jump_buf;
    uint8_t invuln;
    uint8_t hp, max_hp;
    uint8_t hurt_timer;
    uint8_t squash_timer;

    /* Dynamic trail ribbon / dash ghosts */
    int16_t trail_x[RL_TRAIL_LEN];
    int16_t trail_y[RL_TRAIL_LEN];

    /* Attack prop */
    uint8_t atk_timer;
    uint8_t atk_cd;
    int16_t atk_x, atk_y;
    int8_t atk_dir;
    uint8_t atk_hit_id;

    /* Progression & boss state */
    int16_t cam_x;
    int16_t cp_x, cp_y;
    uint8_t cp_lit;
    uint8_t lums_got, lums_total;
    uint8_t teensies_got, coins_got;
    uint8_t fever_timer;
    uint8_t hitstop, shake, flash_timer;
    uint8_t boss_active, boss_dead, boss_kind; /* 0=none, 1=midboss, 2=final */
    int8_t boss_hp, boss_max_hp;
    int16_t boss_warn_x;
    uint8_t boss_warn_timer;
    int16_t arena_min_tx, arena_max_tx;

    /* Entities & VFX */
    rl_entity_t ents[RL_MAX_ENTITIES];
    uint8_t ent_count;
    rl_lum_t lums[RL_MAX_LUMS];
    uint8_t lum_count;
    rl_bomb_t bombs[RL_MAX_BOMBS];
    rl_wave_t waves[RL_MAX_WAVES];
    rl_particle_t parts[RL_MAX_PARTICLES];
    rl_popup_t pops[RL_MAX_POPUPS];
    rl_atmos_t atmos[RL_MAX_ATMOS];

    /* Input edges */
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
