#ifndef RAYMAN_LEVELS_H
#define RAYMAN_LEVELS_H

#include <stdint.h>

/* 0=air, 1=ground(cap+body), 3=one-way plat, 4=wall column, 5=spikes hazard */
typedef struct { uint8_t x, y, w, h, kind; } rl_rect_def_t;
typedef struct { uint8_t type, tx, ty, span; } rl_ent_def_t;
typedef struct { uint8_t tx, ty, kind; } rl_lum_def_t;

typedef struct {
    const char *name;
    const char *code;
    const char *intro_speaker;
    const char *intro_line1;
    const char *intro_line2;
    uint8_t intro_portrait; /* 0=murfy, 1=rayman, 2=midboss, 3=boss */
    const rl_rect_def_t *rects; uint8_t rect_count;
    const rl_ent_def_t *ents; uint8_t ent_count;
    const rl_lum_def_t *lums; uint8_t lum_count;
    uint8_t spawn_tx, spawn_ty;
    uint8_t boss_kind; /* 0=none, 1=midboss(Baron), 2=final(Roi Crapaud) */
    uint8_t arena_min_tx, arena_max_tx;
} rl_level_def_t;

/* ===================== WORLD 0: FORET ENCHANTEE ===================== */
static const rl_rect_def_t s_w0_rects[] = {
    {0, 12, 19, 3, 1}, {22, 12, 16, 3, 1}, {41, 12, 22, 3, 1},
    {66, 12, 16, 3, 1}, {85, 12, 20, 3, 1}, {108, 12, 18, 3, 1}, {129, 12, 31, 3, 1},
    /* Spikes hazards punishing low blind runs */
    {28, 11, 2, 1, 5}, {50, 11, 2, 1, 5}, {92, 11, 2, 1, 5}, {117, 11, 2, 1, 5},
    /* Elevated platforms */
    {7, 9, 5, 1, 3}, {14, 7, 4, 1, 3}, {26, 9, 5, 1, 3}, {33, 6, 5, 1, 3},
    {45, 9, 4, 1, 3}, {52, 7, 5, 1, 3}, {59, 5, 5, 1, 3},
    {70, 9, 5, 1, 3}, {77, 7, 5, 1, 3}, {90, 9, 5, 1, 3}, {97, 6, 6, 1, 3},
    {112, 9, 5, 1, 3}, {119, 6, 5, 1, 3}, {135, 9, 5, 1, 3},
    /* Wall-jump stone columns */
    {80, 5, 1, 7, 4}, {104, 6, 1, 6, 4},
};
static const rl_ent_def_t s_w0_ents[] = {
    {11, 5, 9, 0},    /* Murfy */
    {1, 15, 10, 4},   /* Lividstone (charges!) */
    {5, 17, 11, 0},   /* Drum */
    {9, 11, 10, 0},   /* Crate */
    {14, 19, 10, 2},  /* Moving platform over pit */
    {4, 35, 4, 0},    /* Cage 1 */
    {2, 46, 10, 4},   /* Darktoon */
    {1, 55, 10, 6},   /* Lividstone */
    {5, 42, 11, 0},   /* Drum */
    {4, 61, 3, 0},    /* Cage 2 */
    {6, 68, 10, 0},   /* Checkpoint */
    {3, 76, 5, 5},    /* Dive Wasp */
    {7, 100, 5, 0},   /* Coin */
    {2, 95, 10, 5},   /* Darktoon */
    {14, 105, 9, 2},  /* Moving platform */
    {5, 109, 11, 0},  /* Drum */
    {1, 114, 10, 5},  /* Lividstone */
    {3, 125, 6, 4},   /* Wasp */
    {4, 121, 4, 0},   /* Cage 3 */
    {1, 134, 10, 5},  /* Lividstone */
    {7, 137, 7, 0},   /* Coin */
    {10, 148, 8, 0},  /* Goal Gate */
};
static const rl_lum_def_t s_w0_lums[] = {
    {8,8,0},{9,8,0},{10,8,0},{11,8,0},{15,6,0},{16,5,1},{17,6,0},
    {21,8,0},{22,8,0},{27,8,0},{28,7,0},{29,8,0},{34,5,0},{35,4,1},
    {46,8,0},{47,8,0},{53,6,0},{54,5,0},{55,6,0},{60,4,0},{62,4,0},
    {71,8,0},{72,8,0},{83,7,0},{84,6,1},{91,8,0},{92,7,0},{93,8,0},
    {113,8,0},{114,8,0},{136,8,0},{138,8,0},{142,10,0},{144,10,1},{146,10,0},
};

/* ===================== WORLD 1: HARICOT GEANT (MID-BOSS: BARON!) ===================== */
static const rl_rect_def_t s_w1_rects[] = {
    {0, 12, 14, 3, 1}, {18, 11, 12, 4, 1}, {35, 12, 14, 3, 1},
    {54, 10, 12, 5, 1}, {71, 12, 14, 3, 1}, {90, 11, 15, 4, 1},
    /* Cloud Arena for Baron Ventre-Vert (110..158) */
    {110, 12, 48, 3, 1},
    {22, 10, 2, 1, 5}, {40, 11, 2, 1, 5}, {76, 11, 2, 1, 5},
    {9, 9, 4, 1, 3}, {14, 6, 4, 1, 3}, {23, 8, 5, 1, 3}, {29, 5, 5, 1, 3},
    {41, 8, 5, 1, 3}, {47, 5, 5, 1, 3}, {58, 7, 5, 1, 3}, {64, 4, 5, 1, 3},
    {76, 8, 5, 1, 3}, {83, 5, 6, 1, 3}, {95, 8, 5, 1, 3}, {101, 6, 5, 1, 3},
    /* Arena cloud ledges */
    {115, 8, 4, 1, 3}, {122, 6, 4, 1, 3},
    {50, 4, 1, 8, 4}, {110, 0, 1, 6, 4}, {155, 2, 1, 10, 4},
};
static const rl_ent_def_t s_w1_ents[] = {
    {5, 12, 11, 0}, {14, 15, 9, 2}, {3, 17, 6, 5}, {4, 31, 3, 0},
    {1, 24, 9, 4}, {5, 36, 11, 0}, {3, 42, 4, 6}, {2, 43, 10, 4},
    {6, 56, 8, 0}, {4, 66, 2, 0}, {7, 63, 6, 0},
    {1, 73, 10, 4}, {14, 86, 8, 2}, {3, 87, 4, 5}, {8, 93, 9, 0},
    {2, 98, 9, 4}, {4, 103, 4, 0},
    {5, 112, 11, 0}, {5, 126, 11, 0},
    {13, 123, 9, 6},  /* MID-BOSS: Baron Ventre-Vert! */
    {4, 138, 10, 0},  /* Cage 3 behind Baron */
    {10, 148, 8, 0},  /* Goal Gate */
};
static const rl_lum_def_t s_w1_lums[] = {
    {10,8,0},{11,8,0},{15,5,0},{16,5,1},{24,7,0},{25,7,0},{30,4,0},
    {36,10,0},{37,9,0},{42,7,0},{48,4,1},{59,6,0},{60,6,0},{65,3,0},
    {77,7,0},{78,7,0},{84,4,1},{96,7,0},{102,5,0},
    {116,7,0},{117,7,0},{123,5,1},{124,5,0},{134,10,0},{142,10,0},
};

/* ===================== WORLD 2: FIESTA MUERTOS ===================== */
static const rl_rect_def_t s_w2_rects[] = {
    {0, 12, 15, 3, 1}, {19, 12, 12, 3, 1}, {35, 11, 15, 4, 1},
    {54, 12, 14, 3, 1}, {71, 10, 12, 5, 1}, {87, 12, 17, 3, 1},
    {108, 12, 14, 3, 1}, {126, 12, 34, 3, 1},
    /* Spikes across fiesta gauntlet */
    {23, 11, 2, 1, 5}, {41, 10, 2, 1, 5}, {60, 11, 2, 1, 5},
    {93, 11, 2, 1, 5}, {113, 11, 2, 1, 5}, {132, 11, 2, 1, 5},
    {8, 9, 5, 1, 3}, {22, 8, 5, 1, 3}, {30, 6, 4, 1, 3},
    {40, 7, 5, 1, 3}, {47, 5, 5, 1, 3}, {59, 9, 5, 1, 3}, {65, 6, 5, 1, 3},
    {75, 7, 5, 1, 3}, {82, 4, 5, 1, 3}, {92, 8, 6, 1, 3}, {100, 6, 5, 1, 3},
    {112, 8, 5, 1, 3}, {120, 5, 5, 1, 3}, {134, 8, 5, 1, 3}, {140, 6, 5, 1, 3},
    {33, 6, 1, 6, 4}, {84, 5, 1, 7, 4}, {124, 5, 1, 7, 4},
};
static const rl_ent_def_t s_w2_ents[] = {
    {5, 13, 11, 0}, {9, 11, 10, 0}, {14, 16, 10, 2},
    {2, 26, 10, 4}, {4, 31, 4, 0}, {1, 38, 9, 4}, {3, 44, 4, 5},
    {5, 48, 10, 0}, {2, 57, 10, 4}, {6, 72, 8, 0}, {9, 77, 8, 0},
    {7, 79, 5, 0}, {4, 83, 2, 0}, {14, 85, 8, 2},
    {1, 90, 10, 5}, {2, 98, 10, 4}, {8, 95, 6, 0}, {3, 104, 5, 5},
    {5, 109, 11, 0}, {1, 116, 10, 4}, {4, 122, 3, 0},
    {2, 130, 10, 4}, {3, 138, 5, 5}, {7, 142, 4, 0}, {10, 148, 8, 0},
};
static const rl_lum_def_t s_w2_lums[] = {
    {9,8,0},{10,8,0},{17,7,1},{23,7,0},{24,7,0},{25,7,0},
    {36,9,0},{41,6,0},{48,4,1},{50,4,0},{60,8,0},{66,5,0},
    {76,6,0},{78,6,0},{83,3,1},{93,7,0},{94,7,0},{101,5,0},
    {113,7,0},{114,7,0},{135,7,0},{136,7,0},{141,5,0},{143,5,1},{145,10,0},
};

/* ===================== WORLD 3: OLYMPUS MAXIMUS (3-PHASE FINAL BOSS!) ===================== */
static const rl_rect_def_t s_w3_rects[] = {
    {0, 12, 15, 3, 1}, {20, 12, 14, 3, 1}, {38, 11, 14, 4, 1},
    {56, 12, 14, 3, 1}, {74, 11, 16, 4, 1}, {94, 12, 14, 3, 1},
    {112, 12, 48, 3, 1},
    {24, 11, 2, 1, 5}, {44, 10, 2, 1, 5}, {63, 11, 2, 1, 5}, {99, 11, 2, 1, 5},
    {8, 9, 5, 1, 3}, {14, 6, 4, 1, 3}, {25, 8, 5, 1, 3},
    {43, 7, 5, 1, 3}, {50, 4, 4, 1, 3}, {62, 8, 5, 1, 3},
    {79, 7, 5, 1, 3}, {86, 4, 5, 1, 3}, {100, 8, 5, 1, 3},
    /* Boss Arena aerial dodge ledges */
    {117, 8, 5, 1, 3}, {125, 8, 5, 1, 3},
    {36, 5, 1, 7, 4}, {72, 4, 1, 7, 4}, {112, 0, 1, 6, 4}, {155, 2, 1, 10, 4},
};
static const rl_ent_def_t s_w3_ents[] = {
    {11, 6, 8, 0}, {1, 11, 10, 4}, {5, 14, 11, 0}, {14, 17, 9, 2},
    {2, 26, 10, 5}, {3, 30, 5, 5}, {4, 51, 2, 0},
    {1, 41, 9, 4}, {5, 58, 11, 0}, {3, 66, 5, 5}, {2, 65, 10, 4},
    {6, 76, 9, 0}, {8, 80, 9, 0}, {4, 88, 2, 0},
    {1, 96, 10, 4}, {7, 102, 6, 0}, {14, 109, 9, 2},
    {5, 115, 11, 0}, {5, 128, 11, 0},
    {12, 125, 9, 6},  /* FINAL BOSS: Roi Crapaud Cuirasse (3 phases!) */
    {4, 138, 10, 0},  /* Final Cage */
    {10, 148, 8, 0},  /* Goal Gate */
};
static const rl_lum_def_t s_w3_lums[] = {
    {9,8,0},{10,8,0},{15,5,0},{16,5,1},{26,7,0},{27,7,0},
    {44,6,0},{45,6,0},{52,3,1},{63,7,0},{64,7,0},
    {80,6,0},{81,6,0},{87,3,1},{101,7,0},{102,7,0},
    {118,7,0},{119,7,0},{120,7,0},{126,7,0},{127,7,0},{128,7,0},{122,9,1},
};

static const rl_level_def_t g_rl_levels[4] = {
    { "FORET ENCHANTEE", "1-1", "MURFY",
      "Les Ptizetres sont prisonniers !", "Ecrase les caisses et gare aux ronces.",
      0, s_w0_rects, (uint8_t)(sizeof(s_w0_rects)/sizeof(s_w0_rects[0])),
      s_w0_ents, (uint8_t)(sizeof(s_w0_ents)/sizeof(s_w0_ents[0])),
      s_w0_lums, (uint8_t)(sizeof(s_w0_lums)/sizeof(s_w0_lums[0])), 2, 9, 0, 0, 159 },
    { "HARICOT GEANT", "2-1", "BARON VENTRE-VERT",
      "Tu veux monter au chateau ?", "Mes bombes vont te renvoyer en bas !",
      2, s_w1_rects, (uint8_t)(sizeof(s_w1_rects)/sizeof(s_w1_rects[0])),
      s_w1_ents, (uint8_t)(sizeof(s_w1_ents)/sizeof(s_w1_ents[0])),
      s_w1_lums, (uint8_t)(sizeof(s_w1_lums)/sizeof(s_w1_lums[0])), 2, 9, 1, 110, 128 },
    { "FIESTA MUERTOS", "3-1", "MURFY",
      "Le canyon grouille de guepes !", "Sers-toi du double-saut et des tambours.",
      0, s_w2_rects, (uint8_t)(sizeof(s_w2_rects)/sizeof(s_w2_rects[0])),
      s_w2_ents, (uint8_t)(sizeof(s_w2_ents)/sizeof(s_w2_ents[0])),
      s_w2_lums, (uint8_t)(sizeof(s_w2_lums)/sizeof(s_w2_lums[0])), 2, 9, 0, 0, 159 },
    { "OLYMPUS MAXIMUS", "4-1", "ROI CRAPAUD",
      "Inutile de te battre, heros !", "3 phases d'acier et de foudre t'attendent !",
      3, s_w3_rects, (uint8_t)(sizeof(s_w3_rects)/sizeof(s_w3_rects[0])),
      s_w3_ents, (uint8_t)(sizeof(s_w3_ents)/sizeof(s_w3_ents[0])),
      s_w3_lums, (uint8_t)(sizeof(s_w3_lums)/sizeof(s_w3_lums[0])), 2, 9, 2, 112, 130 },
};

typedef struct {
    const char *speaker;
    const char *line1;
    const char *line2;
    uint8_t portrait; /* 0=murfy, 1=rayman, 2=midboss, 3=boss */
    uint8_t world_bg;
} rl_story_beat_t;

static const rl_story_beat_t g_rl_prologue[2] = {
    { "MURFY", "Alerte ! Le Cauchemar des Bulles", "a capture les 12 Ptizetres !", 0, 0 },
    { "RAYMAN", "Pas question de laisser faire ca !", "En route vers le Roi Crapaud !", 1, 3 },
};

static const rl_story_beat_t g_rl_epilogue[2] = {
    { "MURFY", "Incroyable ! Le Roi Crapaud est KO", "et la Croisee des Reves brille !", 0, 0 },
    { "RAYMAN", "Bravo ! Les Ptizetres sont libres !", "Essaie le mode Cauchemar !", 1, 1 },
};

#endif /* RAYMAN_LEVELS_H */
