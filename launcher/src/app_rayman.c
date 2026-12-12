#include <eadk.h>
#include <stdbool.h>
#include <stdint.h>
#include "apps.h"

/* Rayman fan-game prototype: original vector/pixel artwork, no extracted assets. */
#define SKY 0x4D7F
#define BLUE 0x245F
#define GREEN 0x45A6
#define DARK 0x18C3
#define GOLD 0xFEA0
#define RED 0xE986
#define WHITE 0xFFFF
#define BLACK 0x0000
#define GROUND 208
#define MAX_LUMS 12
#define MAX_ENEMIES 4

typedef struct { int x, y, w, h; } rect_t;
static void fill(int x,int y,int w,int h,eadk_color_t c) {
  if(w<=0||h<=0) return;
  if(x<0){w+=x;x=0;} if(y<0){h+=y;y=0;}
  if(x>=320||y>=240) return; if(x+w>320)w=320-x; if(y+h>240)h=240-y;
  if(w<=0||h<=0)return;
  eadk_rect_t r={(uint16_t)x,(uint16_t)y,(uint16_t)w,(uint16_t)h};
  eadk_display_push_rect_uniform(r,c);
}
static void text(const char *s,int x,int y,eadk_color_t fg,eadk_color_t bg) {
  eadk_point_t p={(uint16_t)x,(uint16_t)y}; eadk_display_draw_string(s,p,false,fg,bg);
}
static bool hit(int x,int y,int w,int h,int a,int b,int c,int d) {
  return x<a+c && x+w>a && y<b+d && y+h>b;
}
static void draw_hero(int x,int y,bool glide,int facing,int punch) {
  /* Red scarf and detached gloves evoke Rayman's silhouette without copied sprites. */
  fill(x+5,y+2,14,17,0xF800); fill(x+3,y+7,17,12,0x07FF);
  fill(x+6,y-2,12,8,0xFFE0); fill(x+8,y,2,2,BLACK); fill(x+14,y,2,2,BLACK);
  fill(x+2,y+18,7,5,0x001F); fill(x+15,y+18,7,5,0x001F);
  fill(x+7,y+24,6,3,WHITE); fill(x+15,y+24,6,3,WHITE);
  if(glide){ fill(x+1,y-11,4,13,GOLD); fill(x+17,y-15,4,17,GOLD); }
  if(punch>0){ int gx=x+(facing>0?24:-12); fill(gx,y+8,12,8,WHITE); fill(gx+(facing>0?9:0),y+9,4,6,RED); }
}
static void draw_scene(int cam,int px,int py,int score,int lives,int glide,int facing,int punch,
                       const rect_t *plats,int nplats,const int *lumx,const int *lumy,const bool *got,
                       const int *ex,const int *ey,const bool *alive) {
  /* Ciel en dégradé par bandes et collines lointaines en parallaxe. */
  fill(0,0,320,240,0x4D7F);
  fill(0,24,320,36,0x5E9F);
  fill(0,60,320,36,0x6F1F);
  for(int i=0;i<7;i++){
    int cx=(i*67-cam/5)%390; if(cx<0)cx+=390;
    fill(cx,105+(i%3)*9,48,30,0x2D6B);
    fill(cx+8,96+(i%3)*9,34,26,0x3E0E);
    fill(cx+15,91+(i%3)*9,18,18,0x4EAF);
  }
  /* Cimes, lianes et feuillages au premier plan. */
  for(int i=0;i<10;i++){
    int x=(i*43-cam/2)%370; if(x<0)x+=370;
    fill(x,135+(i%3)*8,24,22,0x2D66);
    fill(x+5,128+(i%3)*8,18,18,0x45A6);
    fill(x+9,124+(i%3)*8,8,12,0x6E8D);
    fill(x+2,151+(i%3)*8,3,12,0x1B44);
  }
  /* Sol mousseux : strates, racines et petites touffes. */
  fill(0,GROUND,320,32,0x18C3);
  fill(0,GROUND,320,5,0x45A6);
  fill(0,GROUND+5,320,3,0x2D66);
  for(int i=0;i<42;i++){
    int x=(i*29-cam)%330; if(x<0)x+=330;
    int y=GROUND+9+(i%4)*5;
    fill(x,y,5+(i%3)*2,2,(i%2)?0x3D87:0x25A5);
    if(i%4==0) fill(x+2,y-3,2,4,0x6E8D);
  }
  for(int i=0;i<nplats;i++){
    int x=plats[i].x-cam;
    fill(x,plats[i].y,plats[i].w,plats[i].h,0x8B2D);
    fill(x,plats[i].y,plats[i].w,3,0xB6F2);
    fill(x,plats[i].y+3,plats[i].w,2,0x6A0B);
    for(int j=0;j<plats[i].w/13;j++){
      fill(x+4+j*13,plats[i].y+5,5,2,0xA34F);
      if((j%2)==0) fill(x+8+j*13,plats[i].y+3,2,2,0xC692);
    }
    /* petites pousses sur le bord des plateformes */
    fill(x+8,plats[i].y-4,2,4,0x45A6);
    fill(x+5,plats[i].y-5,4,2,0x6E8D);
  }
  for(int i=0;i<MAX_LUMS;i++) if(!got[i]){
    int x=lumx[i]-cam, pulse=(score+i)%3;
    fill(x-2,lumy[i]+3,14,7,0xFE60);
    fill(x+3,lumy[i]-2-pulse,4,16+pulse,0xFFE0);
    fill(x,lumy[i]+4,10,4,WHITE);
    fill(x+4,lumy[i]+1,2,2,0xFFFF);
  }
  for(int i=0;i<MAX_ENEMIES;i++) if(alive[i]){int x=ex[i]-cam;fill(x,ey[i]+4,18,14,RED);fill(x+3,ey[i],12,8,BLACK);fill(x+5,ey[i]+2,3,3,WHITE);fill(x+12,ey[i]+2,3,3,WHITE);}
  draw_hero(px-cam,py,glide,facing,punch);
  fill(0,0,320,22,0xFE60); text("RAYMAN  |  FORET DES LUMS",6,5,BLACK,0xFE60);
  char hud[32]; /* Keep HUD formatting simple for freestanding build. */
  (void)hud; text("LUMS:",225,5,BLACK,0xFE60);
  char nums[8]; nums[0]=(char)('0'+(score/10)%10);nums[1]=(char)('0'+score%10);nums[2]=0;text(nums,270,5,BLACK,0xFE60);
  text(lives>0?"VIES: 3":"TERMINE",6,222,WHITE,DARK);
}
void run_rayman_app(void) {
  while(eadk_keyboard_scan()!=0) eadk_timing_msleep(20);
  rect_t plats[]={{0,GROUND,500,32},{105,170,62,8},{205,143,65,8},{315,164,68,8},{430,132,72,8},{545,166,78,8},{670,145,85,8},{790,175,90,8},{910,148,100,8}};
  const int nplats=(int)(sizeof(plats)/sizeof(plats[0]));
  int lumx[MAX_LUMS]={130,150,230,250,340,365,455,480,570,600,710,745};
  int lumy[MAX_LUMS]={145,145,116,116,137,137,105,105,139,139,118,118};
  bool got[MAX_LUMS]={false};
  int ex[MAX_ENEMIES]={290,510,735,875}, ey[MAX_ENEMIES]={188,188,188,188};
  bool alive[MAX_ENEMIES]={true,true,true,true};
  int px=35,py=175,vx=0,vy=0,cam=0,score=0,lives=3,facing=1,punch=0;
  bool grounded=false,glide=false,gameover=false;
  eadk_keyboard_state_t prev=0;
  while(true){
    eadk_keyboard_state_t k=eadk_keyboard_scan(), pressed=k&~prev; prev=k;
    if(eadk_keyboard_key_down(pressed,eadk_key_back)||eadk_keyboard_key_down(k,eadk_key_home)||eadk_keyboard_key_down(k,eadk_key_on_off))break;
    if(eadk_keyboard_key_down(pressed,eadk_key_ok)||eadk_keyboard_key_down(pressed,eadk_key_up)){
      if(gameover){px=35;py=175;vx=vy=cam=score=0;lives=3;gameover=false;for(int i=0;i<MAX_LUMS;i++)got[i]=false;for(int i=0;i<MAX_ENEMIES;i++)alive[i]=true;}
      else if(grounded) {vy=-10;grounded=false;}
      else glide=true;
    }
    if(!gameover){
      vx=0;if(eadk_keyboard_key_down(k,eadk_key_left)){vx=-3;facing=-1;}if(eadk_keyboard_key_down(k,eadk_key_right)){vx=3;facing=1;}
      if(!eadk_keyboard_key_down(k,eadk_key_ok)&&!eadk_keyboard_key_down(k,eadk_key_up))glide=false;
      if(eadk_keyboard_key_down(pressed,eadk_key_shift)||eadk_keyboard_key_down(pressed,eadk_key_var)){punch=8;}
      if(punch>0)punch--;
      if(glide&&vy>2)vy=2;else if(vy<8)vy++;
      px+=vx; if(px<0)px=0;
      int oldy=py;py+=vy;grounded=false;
      for(int i=0;i<nplats;i++)if(vy>=0&&oldy+27<=plats[i].y&&py+27>=plats[i].y&&px+20>plats[i].x&&px<plats[i].x+plats[i].w){py=plats[i].y-27;vy=0;grounded=true;}
      if(py>240){lives--;px=35;py=175;vy=0;if(lives<=0)gameover=true;}
      if(px>250)cam=px-110;
      for(int i=0;i<MAX_LUMS;i++)if(!got[i]&&hit(px-cam,py,22,27,lumx[i]-cam,lumy[i],10,14)){got[i]=true;score++;}
      for(int i=0;i<MAX_ENEMIES;i++)if(alive[i]){
        if(punch>0&&hit(px-cam,py,34,25,ex[i]-cam,ey[i],18,18))alive[i]=false;
        else if(hit(px-cam,py,20,27,ex[i]-cam,ey[i],18,18)){lives--;px=cam+35;py=175;vy=0;if(lives<=0)gameover=true;}
      }
      if(px>1010)gameover=true;
    }
    draw_scene(cam,px,py,score,lives,glide,facing,punch,plats,nplats,lumx,lumy,got,ex,ey,alive);
    if(gameover){fill(55,80,210,70,BLACK);text("NIVEAU TERMINE !",100,94,GOLD,BLACK);text("OK : REJOUER  BACK : HUB",70,118,WHITE,BLACK);}
    else text("FLECHES: BOUGER  OK: SAUT/PLANER  SHIFT: POING",8,222,WHITE,DARK);
    eadk_timing_msleep(28);
  }
}
