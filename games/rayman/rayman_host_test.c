#include <stdio.h>
#include <stdint.h>
#include <string.h>
#include <assert.h>
#include "rayman_game.h"

static uint16_t s_fb[RL_SCREEN_W * RL_SCREEN_H];

void rl_host_capture_band(int by, const uint16_t *pixels) {
    memcpy(&s_fb[by * RL_SCREEN_W], pixels, RL_SCREEN_W * RL_BAND_H * sizeof(uint16_t));
}

static void dump_ppm(const char *path) {
    FILE *f = fopen(path, "wb");
    assert(f != NULL);
    fprintf(f, "P6\n%d %d\n255\n", RL_SCREEN_W, RL_SCREEN_H);
    for (int i = 0; i < RL_SCREEN_W * RL_SCREEN_H; i++) {
        uint16_t c = s_fb[i];
        fputc((uint8_t)(((c >> 11) & 31) * 255 / 31), f);
        fputc((uint8_t)(((c >> 5) & 63) * 255 / 63), f);
        fputc((uint8_t)((c & 31) * 255 / 31), f);
    }
    fclose(f);
    printf("Saved %s\n", path);
}

int main(void) {
    rl_init();
    for (int i = 0; i < 10; i++) rl_step_frame(0, 0, 0, 0, 0, 0, 0);
    rl_render_frame();
    dump_ppm("games/rayman/tmp_v2_title.ppm");

    /* Story Prologue */
    rl_step_frame(0, 0, 0, 0, 1, 0, 0);
    assert(g_rl.mode == RL_MODE_STORY);
    rl_render_frame();
    dump_ppm("games/rayman/tmp_v2_story.ppm");
    rl_step_frame(0, 0, 0, 0, 0, 0, 0);
    rl_step_frame(0, 0, 0, 0, 1, 0, 0);
    assert(g_rl.story_idx == 1);
    rl_step_frame(0, 0, 0, 0, 0, 0, 0);
    rl_step_frame(0, 0, 0, 0, 1, 0, 0);
    assert(g_rl.story_idx == 2); /* act 1 intro */
    rl_step_frame(0, 0, 0, 0, 0, 0, 0);
    rl_step_frame(0, 0, 0, 0, 1, 0, 0);
    assert(g_rl.mode == RL_MODE_PLAY && g_rl.world == 0);

    /* World 0 play + double-jump spin + attack */
    for (int i = 0; i < 28; i++) rl_step_frame(0, 1, 0, 0, 0, 0, 0);
    rl_step_frame(0, 1, 1, 0, 0, 0, 0);
    rl_step_frame(0, 1, 0, 0, 0, 0, 0);
    rl_step_frame(0, 1, 1, 0, 0, 1, 0);
    assert(g_rl.air_jumped == 1);
    for (int i = 0; i < 4; i++) rl_step_frame(0, 1, 1, 0, 0, 0, 0);
    rl_render_frame();
    dump_ppm("games/rayman/tmp_v2_w0.ppm");

    /* World 1 Mid-Boss Baron Ventre-Vert */
    rl_load_level(1); g_rl.mode = RL_MODE_PLAY; g_rl.px = (116 * 16) << 8; g_rl.py = (10 * 16) << 8; g_rl.cam_x = 110 * 16;
    for (int i = 0; i < 65; i++) rl_step_frame(0, 0, 0, 0, 0, 0, 0);
    assert(g_rl.boss_active == 1 && g_rl.boss_kind == 1);
    rl_render_frame();
    dump_ppm("games/rayman/tmp_v2_w1_midboss.ppm");

    /* World 2 Fiesta */
    rl_load_level(2); g_rl.mode = RL_MODE_PLAY; g_rl.hero = RL_HERO_GLOBOX;
    for (int i = 0; i < 18; i++) rl_step_frame(0, 1, 0, 0, 0, 0, 0);
    rl_render_frame();
    dump_ppm("games/rayman/tmp_v2_w2.ppm");

    /* World 3 Final Boss Phase 2/3 */
    rl_load_level(3); g_rl.mode = RL_MODE_PLAY; g_rl.hero = RL_HERO_RAYMAN;
    g_rl.px = (119 * 16) << 8; g_rl.py = (10 * 16) << 8; g_rl.cam_x = 112 * 16;
    for (int i = 0; i < 18; i++) rl_step_frame(0, 0, 0, 0, 0, 0, 0);
    assert(g_rl.boss_active == 1 && g_rl.boss_kind == 2);
    /* Force phase 2 rage preview */
    for (int i = 0; i < g_rl.ent_count; i++) if (g_rl.ents[i].type == RL_ENT_BOSS) { g_rl.ents[i].hp = 3; g_rl.boss_hp = 3; g_rl.ents[i].state = 1; }
    rl_render_frame();
    dump_ppm("games/rayman/tmp_v2_w3_boss.ppm");

    printf("ALL V2 HOST C TESTS PASSED!\n");
    return 0;
}
