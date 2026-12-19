/* Host-side functional test + real C framebuffer dumper for Rayman Legends */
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
        uint8_t r = (uint8_t)(((c >> 11) & 31) * 255 / 31);
        uint8_t g = (uint8_t)(((c >> 5) & 63) * 255 / 63);
        uint8_t b = (uint8_t)((c & 31) * 255 / 31);
        fputc(r, f); fputc(g, f); fputc(b, f);
    }
    fclose(f);
    printf("Saved %s\n", path);
}

int main(void) {
    rl_init();
    assert(g_rl.mode == RL_MODE_TITLE);
    for (int i = 0; i < 12; i++) rl_step_frame(0, 0, 0, 0, 0, 0, 0);
    rl_render_frame();
    dump_ppm("games/rayman/tmp_title.ppm");

    /* Navigate to Hero Select */
    rl_step_frame(0, 0, 0, 1, 0, 0, 0); /* down -> HEROS */
    rl_step_frame(0, 0, 0, 0, 1, 0, 0); /* OK -> HERO_SELECT */
    assert(g_rl.mode == RL_MODE_HERO_SELECT);
    for (int i = 0; i < 6; i++) rl_step_frame(0, 0, 0, 0, 0, 0, 0);
    rl_render_frame();
    dump_ppm("games/rayman/tmp_hero_select.ppm");

    /* Switch through all 4 heroes (press + release edge) */
    rl_step_frame(0, 1, 0, 0, 0, 0, 0); assert(g_rl.hero == RL_HERO_GLOBOX);
    rl_step_frame(0, 0, 0, 0, 0, 0, 0);
    rl_step_frame(0, 1, 0, 0, 0, 0, 0); assert(g_rl.hero == RL_HERO_BARBARA);
    rl_step_frame(0, 0, 0, 0, 0, 0, 0);
    rl_step_frame(0, 1, 0, 0, 0, 0, 0); assert(g_rl.hero == RL_HERO_TEENSY);
    rl_step_frame(0, 0, 0, 0, 0, 0, 0);
    rl_step_frame(0, 1, 0, 0, 0, 0, 0); assert(g_rl.hero == RL_HERO_RAYMAN);

    /* World 0 gameplay: run right, jump, glide, punch */
    rl_load_level(0);
    g_rl.mode = RL_MODE_PLAY;
    for (int i = 0; i < 36; i++) rl_step_frame(0, 1, 0, 0, 0, 0, 0);
    int px_after_run = g_rl.px >> 8;
    assert(px_after_run > 120);
    rl_step_frame(0, 1, 1, 0, 0, 1, 0); /* jump + punch */
    for (int i = 0; i < 8; i++) rl_step_frame(0, 1, 1, 0, 0, 0, 0);
    assert(g_rl.atk_timer > 0 || g_rl.pvy != 0);
    rl_render_frame();
    dump_ppm("games/rayman/tmp_world0.ppm");

    /* World 1 gameplay */
    rl_load_level(1); g_rl.mode = RL_MODE_PLAY; g_rl.hero = RL_HERO_BARBARA;
    for (int i = 0; i < 20; i++) rl_step_frame(0, 1, 0, 0, 0, 0, 0);
    rl_render_frame();
    dump_ppm("games/rayman/tmp_world1.ppm");

    /* World 2 gameplay */
    rl_load_level(2); g_rl.mode = RL_MODE_PLAY; g_rl.hero = RL_HERO_GLOBOX;
    for (int i = 0; i < 20; i++) rl_step_frame(0, 1, 0, 0, 0, 0, 0);
    rl_render_frame();
    dump_ppm("games/rayman/tmp_world2.ppm");

    /* World 3 Boss Arena */
    rl_load_level(3); g_rl.mode = RL_MODE_PLAY; g_rl.hero = RL_HERO_RAYMAN;
    g_rl.px = (120 * 16) << 8;
    g_rl.py = (10 * 16) << 8;
    g_rl.cam_x = 112 * 16;
    for (int i = 0; i < 12; i++) rl_step_frame(0, 1, 0, 0, 0, 0, 0);
    assert(g_rl.boss_active == 1);
    rl_render_frame();
    dump_ppm("games/rayman/tmp_world3_boss.ppm");

    printf("ALL HOST C TESTS PASSED!\n");
    return 0;
}
