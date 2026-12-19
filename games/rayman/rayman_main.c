#include "eadk.h"
#include "rayman_game.h"

const char eadk_app_name[] __attribute__((section(".rodata.eadk_app_name"))) = "Rayman Legends";
const uint32_t eadk_api_level __attribute__((section(".rodata.eadk_api_level"))) = 0;

void *memset(void *dst, int val, size_t n) {
    unsigned char *p = (unsigned char *)dst;
    while (n--) *p++ = (unsigned char)val;
    return dst;
}

int main(int argc, char *argv[]) {
    (void)argc;
    (void)argv;
    run_rayman_app();
    return 0;
}
