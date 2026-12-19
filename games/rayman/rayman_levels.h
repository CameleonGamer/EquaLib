#ifndef RAYMAN_LEVELS_H
#define RAYMAN_LEVELS_H

#include <stdint.h>

/* Compact declarative level blueprints shared mentally with web/rayman_sim.js.
 * Coords are in tiles (x: 0..159, y: 0..14), where 1 tile = 16 px.
 * Ground base line is usually y = 12 (solid cap at 12, body at 13..14). */

typedef struct {
    uint8_t x, y, w, h, kind; /* kind: 1=ground(cap+body), 3=one-way plat, 4=wall column */
} rl_rect_def_t;

typedef struct {
    uint8_t type; /* rl_ent_type_t */
    uint8_t tx, ty;
    uint8_t span; /* patrol range in tiles for enemies */
} rl_ent_def_t;

typedef struct {
    uint8_t tx, ty, kind; /* 0=yellow, 1=king purple */
} rl_lum_def_t;

typedef struct {
    const char *name;
    const char *code;
    const rl_rect_def_t *rects;
    uint8_t rect_count;
    const rl_ent_def_t *ents;
    uint8_t ent_count;
    const rl_lum_def_t *lums;
    uint8_t lum_count;
    uint8_t spawn_tx, spawn_ty;
    uint8_t has_boss;
} rl_level_def_t;

/* ===================== WORLD 0: FORET ENCHANTEE ===================== */
static const rl_rect_def_t s_w0_rects[] = {
    /* Terrain segments (gaps invite jumps & glides) */
    {0, 12, 20, 3, 1},
    {22, 12, 16, 3, 1},
    {41, 12, 22, 3, 1},
    {66, 12, 16, 3, 1},
    {85, 12, 20, 3, 1},
    {108, 12, 18, 3, 1},
    {129, 12, 31, 3, 1},
    /* Elevated platforms & bridges */
    {7, 9, 5, 1, 3},
    {14, 7, 5, 1, 3},
    {26, 9, 6, 1, 3},
    {34, 6, 5, 1, 3},   /* Secret high ledge #1 */
    {45, 9, 4, 1, 3},
    {52, 7, 5, 1, 3},
    {59, 5, 5, 1, 3},   /* High cage route */
    {70, 9, 5, 1, 3},
    {77, 7, 5, 1, 3},
    {90, 9, 6, 1, 3},
    {97, 6, 6, 1, 3},   /* Bonus coin ledge */
    {112, 9, 6, 1, 3},
    {119, 6, 5, 1, 3},
    {135, 9, 5, 1, 3},
    /* Stone wall pillar for wall-jump intro */
    {80, 5, 1, 7, 4},
    {104, 6, 1, 6, 4},
};

static const rl_ent_def_t s_w0_ents[] = {
    {11, 5, 9, 0},    /* Murfy guide */
    {1, 16, 10, 4},   /* Lividstone */
    {5, 18, 11, 0},   /* Drum before first gap */
    {9, 11, 10, 0},   /* Crate */
    {4, 36, 4, 0},    /* Cage 1 (high secret) */
    {2, 47, 10, 5},   /* Darktoon */
    {1, 54, 10, 6},   /* Lividstone */
    {5, 42, 11, 0},   /* Drum to high route */
    {4, 61, 3, 0},    /* Cage 2 */
    {6, 68, 10, 0},   /* Checkpoint */
    {11, 74, 8, 0},   /* Murfy near wall-jump */
    {3, 76, 5, 5},    /* Wasp */
    {7, 100, 5, 0},   /* Skull coin */
    {2, 93, 10, 5},   /* Darktoon */
    {8, 96, 10, 0},   /* Heart */
    {5, 108, 11, 0},  /* Drum */
    {1, 115, 10, 5},  /* Lividstone */
    {3, 125, 6, 4},   /* Wasp */
    {4, 121, 4, 0},   /* Cage 3 */
    {1, 134, 10, 5},  /* Final Lividstone */
    {7, 137, 7, 0},   /* Skull coin */
    {10, 148, 8, 0},  /* Goal Liberation Gate */
};

static const rl_lum_def_t s_w0_lums[] = {
    {8,8,0},{9,8,0},{10,8,0},{11,8,0},
    {15,6,0},{16,5,1},{17,6,0},
    {21,9,0},{22,8,0},{23,9,0},
    {27,8,0},{28,8,0},{29,8,0},
    {34,5,0},{35,4,1},
    {46,8,0},{47,8,0},{48,8,0},
    {53,6,0},{54,5,0},{55,6,0},
    {60,4,0},{62,4,0},
    {71,8,0},{72,8,0},{73,8,0},
    {83,7,0},{84,6,1},{85,7,0},
    {91,8,0},{92,8,0},{93,8,0},
    {113,8,0},{114,8,0},{115,8,0},
    {136,8,0},{138,8,0},{142,10,0},{144,10,1},{146,10,0},
};

/* ===================== WORLD 1: HARICOT GEANT ===================== */
static const rl_rect_def_t s_w1_rects[] = {
    {0, 12, 14, 3, 1},
    {18, 11, 12, 4, 1},
    {34, 12, 14, 3, 1},
    {53, 10, 12, 5, 1},
    {70, 12, 14, 3, 1},
    {89, 11, 15, 4, 1},
    {109, 12, 14, 3, 1},
    {128, 11, 32, 3, 1},
    /* Cloud / beanstalk leaf platforms */
    {9, 9, 4, 1, 3},
    {14, 6, 4, 1, 3},
    {23, 8, 5, 1, 3},
    {29, 5, 5, 1, 3},
    {40, 9, 5, 1, 3},
    {46, 6, 5, 1, 3},
    {57, 7, 5, 1, 3},
    {63, 4, 5, 1, 3},
    {75, 8, 5, 1, 3},
    {82, 5, 6, 1, 3},
    {94, 8, 5, 1, 3},
    {101, 6, 5, 1, 3},
    {114, 9, 5, 1, 3},
    {120, 6, 5, 1, 3},
    /* Castle stone wall-jump chimneys */
    {49, 4, 1, 8, 4},
    {52, 2, 1, 6, 4},
    {99, 5, 1, 6, 4},
    {126, 4, 1, 7, 4},
};

static const rl_ent_def_t s_w1_ents[] = {
    {5, 12, 11, 0},
    {11, 14, 5, 0},
    {3, 17, 7, 5},
    {4, 31, 3, 0},    /* Cage 1 */
    {1, 22, 9, 5},
    {5, 35, 11, 0},
    {3, 42, 4, 6},
    {2, 40, 10, 4},
    {6, 55, 8, 0},    /* Checkpoint */
    {4, 65, 2, 0},    /* Cage 2 */
    {7, 62, 6, 0},
    {1, 74, 10, 5},
    {5, 82, 11, 0},
    {3, 86, 4, 5},
    {8, 92, 9, 0},    /* Heart */
    {2, 96, 9, 4},
    {5, 110, 11, 0},
    {1, 114, 10, 5},
    {4, 122, 4, 0},   /* Cage 3 */
    {3, 129, 5, 5},
    {7, 134, 8, 0},
    {1, 136, 9, 5},
    {10, 148, 7, 0},  /* Goal */
};

static const rl_lum_def_t s_w1_lums[] = {
    {10,8,0},{11,8,0},{15,5,0},{16,5,1},
    {24,7,0},{25,7,0},{26,7,0},{30,4,0},
    {36,10,0},{37,9,0},{38,10,0},
    {41,8,0},{42,8,0},{47,5,0},{48,5,1},
    {58,6,0},{59,6,0},{60,6,0},
    {64,3,0},{66,3,0},
    {76,7,0},{77,7,0},{78,7,0},{84,4,1},
    {95,7,0},{96,7,0},{102,5,0},{103,5,0},
    {115,8,0},{116,8,0},{121,5,0},
    {132,9,0},{138,9,0},{142,8,1},{144,8,0},{146,8,0},
};

/* ===================== WORLD 2: FIESTA DE LOS MUERTOS ===================== */
static const rl_rect_def_t s_w2_rects[] = {
    {0, 12, 16, 3, 1},
    {19, 12, 12, 3, 1},
    {35, 11, 16, 4, 1},
    {54, 12, 14, 3, 1},
    {71, 10, 12, 5, 1},
    {86, 12, 18, 3, 1},
    {107, 12, 15, 3, 1},
    {126, 12, 34, 3, 1},
    /* Festive turquoise bridges */
    {8, 9, 5, 1, 3},
    {22, 8, 6, 1, 3},
    {30, 6, 4, 1, 3},
    {40, 8, 5, 1, 3},
    {47, 5, 6, 1, 3},
    {59, 9, 5, 1, 3},
    {65, 6, 5, 1, 3},
    {75, 7, 5, 1, 3},
    {82, 4, 5, 1, 3},
    {92, 9, 6, 1, 3},
    {100, 7, 5, 1, 3},
    {112, 8, 6, 1, 3},
    {120, 5, 5, 1, 3},
    {134, 9, 5, 1, 3},
    {140, 6, 5, 1, 3},
    /* Adobe walls */
    {33, 6, 1, 6, 4},
    {84, 5, 1, 7, 4},
    {124, 6, 1, 6, 4},
};

static const rl_ent_def_t s_w2_ents[] = {
    {5, 14, 11, 0},
    {9, 12, 10, 0},   /* Crate */
    {2, 23, 10, 4},
    {4, 31, 4, 0},    /* Cage 1 */
    {1, 39, 9, 5},
    {3, 44, 4, 5},
    {5, 49, 10, 0},
    {2, 58, 10, 5},
    {6, 72, 8, 0},    /* Checkpoint */
    {9, 77, 8, 0},    /* Crate */
    {7, 79, 5, 0},    /* Coin */
    {4, 83, 2, 0},    /* Cage 2 */
    {1, 91, 10, 6},
    {2, 97, 10, 5},
    {8, 95, 7, 0},    /* Heart */
    {3, 104, 5, 5},
    {5, 108, 11, 0},
    {1, 113, 10, 5},
    {4, 122, 3, 0},   /* Cage 3 */
    {2, 130, 10, 5},
    {3, 138, 5, 5},
    {7, 142, 4, 0},
    {10, 148, 8, 0},  /* Goal */
};

static const rl_lum_def_t s_w2_lums[] = {
    {9,8,0},{10,8,0},{11,8,0},{17,7,1},
    {23,7,0},{24,7,0},{25,7,0},{26,7,0},
    {36,9,0},{41,7,0},{42,7,0},{48,4,1},{50,4,0},
    {60,8,0},{61,8,0},{66,5,0},{67,5,0},
    {76,6,0},{78,6,0},{83,3,1},
    {93,8,0},{94,8,0},{101,6,0},{102,6,0},
    {113,7,0},{114,7,0},{115,7,0},
    {135,8,0},{136,8,0},{141,5,0},{143,5,1},{145,10,0},
};

/* ===================== WORLD 3: OLYMPUS MAXIMUS (BOSS!) ===================== */
static const rl_rect_def_t s_w3_rects[] = {
    {0, 12, 16, 3, 1},
    {20, 12, 14, 3, 1},
    {38, 11, 14, 4, 1},
    {56, 12, 14, 3, 1},
    {74, 11, 16, 4, 1},
    {94, 12, 14, 3, 1},
    /* Grand Boss Arena: x = 112..159 (flat marble floor + 2 side spring ledges + wall edges) */
    {112, 12, 48, 3, 1},
    /* Elevated platforms */
    {8, 9, 5, 1, 3},
    {14, 6, 4, 1, 3},
    {25, 8, 5, 1, 3},
    {43, 7, 5, 1, 3},
    {50, 4, 4, 1, 3},
    {62, 8, 5, 1, 3},
    {79, 7, 5, 1, 3},
    {86, 4, 5, 1, 3},
    {100, 8, 5, 1, 3},
    /* Arena aerial ledges for dodging boss shockwaves */
    {117, 8, 5, 1, 3},
    {125, 8, 5, 1, 3},
    /* Columns (arena entrance arch opens below y=6 so player walks right into boss fight!) */
    {36, 5, 1, 7, 4},
    {72, 4, 1, 7, 4},
    {112, 0, 1, 6, 4},
    {155, 2, 1, 10, 4},
};

static const rl_ent_def_t s_w3_ents[] = {
    {11, 6, 8, 0},    /* Murfy */
    {1, 11, 10, 4},
    {5, 15, 11, 0},
    {2, 24, 10, 5},
    {3, 30, 5, 5},
    {4, 51, 2, 0},    /* Cage 1 */
    {1, 42, 9, 5},
    {5, 58, 11, 0},
    {3, 66, 5, 5},
    {2, 62, 10, 4},
    {6, 76, 9, 0},    /* Checkpoint before Boss */
    {8, 80, 9, 0},    /* Heart */
    {4, 88, 2, 0},    /* Cage 2 */
    {1, 98, 10, 5},
    {7, 102, 6, 0},
    {5, 115, 11, 0},  /* Arena bounce drum L */
    {5, 128, 11, 0},  /* Arena bounce drum R (inside locked camera) */
    {12, 125, 9, 6},  /* BOSS: Roi Crapaud Cuirasse! */
    {4, 138, 10, 0},  /* Cage 3 (behind Boss once arena unlocks!) */
    {10, 148, 8, 0},  /* Goal Liberation Gate (unlocks when boss defeated) */
};

static const rl_lum_def_t s_w3_lums[] = {
    {9,8,0},{10,8,0},{15,5,0},{16,5,1},
    {26,7,0},{27,7,0},{32,9,0},
    {44,6,0},{45,6,0},{52,3,1},
    {63,7,0},{64,7,0},{68,9,0},
    {80,6,0},{81,6,0},{87,3,1},{89,3,0},
    {101,7,0},{102,7,0},{103,7,0},
    {119,7,0},{120,7,0},{121,7,0},
    {124,7,0},{125,7,0},{126,7,0},
    {117,9,0},{122,9,1},{127,9,0},
};

static const rl_level_def_t g_rl_levels[4] = {
    { "FORET ENCHANTEE", "1-1", s_w0_rects, (uint8_t)(sizeof(s_w0_rects)/sizeof(s_w0_rects[0])),
      s_w0_ents, (uint8_t)(sizeof(s_w0_ents)/sizeof(s_w0_ents[0])),
      s_w0_lums, (uint8_t)(sizeof(s_w0_lums)/sizeof(s_w0_lums[0])), 2, 9, 0 },
    { "HARICOT GEANT", "2-1", s_w1_rects, (uint8_t)(sizeof(s_w1_rects)/sizeof(s_w1_rects[0])),
      s_w1_ents, (uint8_t)(sizeof(s_w1_ents)/sizeof(s_w1_ents[0])),
      s_w1_lums, (uint8_t)(sizeof(s_w1_lums)/sizeof(s_w1_lums[0])), 2, 9, 0 },
    { "FIESTA MUERTOS", "3-1", s_w2_rects, (uint8_t)(sizeof(s_w2_rects)/sizeof(s_w2_rects[0])),
      s_w2_ents, (uint8_t)(sizeof(s_w2_ents)/sizeof(s_w2_ents[0])),
      s_w2_lums, (uint8_t)(sizeof(s_w2_lums)/sizeof(s_w2_lums[0])), 2, 9, 0 },
    { "OLYMPUS MAXIMUS", "4-1", s_w3_rects, (uint8_t)(sizeof(s_w3_rects)/sizeof(s_w3_rects[0])),
      s_w3_ents, (uint8_t)(sizeof(s_w3_ents)/sizeof(s_w3_ents[0])),
      s_w3_lums, (uint8_t)(sizeof(s_w3_lums)/sizeof(s_w3_lums[0])), 2, 9, 1 },
};

#endif /* RAYMAN_LEVELS_H */
