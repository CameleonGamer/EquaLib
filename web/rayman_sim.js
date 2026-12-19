/* =========================================================================
 * Rayman Legends v2 - HD Smooth Web Simulator
 * 640x480 silky-smooth canvas (imageSmoothingEnabled = true), seamless
 * painted UbiArt backdrops (bg_w0..bg_w3.jpg), 2x supersampled sprites,
 * Story Campaign (Prologue, Act beats, Epilogue), Normal/Cauchemar modes,
 * Double-Jump Spin, Air-Dash Attack, Moving Platforms, Spikes,
 * Mid-Boss Baron Ventre-Vert (reflectable bombs), 3-Phase Roi Crapaud.
 * ========================================================================= */
(function () {
  'use strict';

  const W = 320, H = 240, TILE = 16, LVL_W = 160, LVL_H = 15;
  const P_W = 16, P_H = 24, P_OFF_X = 6, P_OFF_Y = 6;
  const HEROES = [
    { id: 'rayman',  name: 'RAYMAN',  perk: 'POING LONG',  maxSpeed: 880/256,  jumpVel: -2120/256, glideFall: 300/256, atkRange: 66, atkFrames: 13, atkSpr: 'atk_rayman_fist', stats: [4,4,5,4], accent: '#8A56E0', trail: '#EA2E34' },
    { id: 'globox',  name: 'GLOBOX',  perk: 'GROS SAUT',   maxSpeed: 780/256,  jumpVel: -2300/256, glideFall: 355/256, atkRange: 50, atkFrames: 12, atkSpr: 'atk_globox_slap', stats: [3,5,4,3], accent: '#2994E8', trail: '#76C8FF' },
    { id: 'barbara', name: 'BARBARA', perk: 'RUSH HACHE',  maxSpeed: 1020/256, jumpVel: -2080/256, glideFall: 345/256, atkRange: 54, atkFrames: 11, atkSpr: 'atk_barbara_axe', stats: [5,4,5,3], accent: '#E84D24', trail: '#FF8240' },
    { id: 'teensy',  name: 'MINIMUS', perk: 'PLANE MAGIE', maxSpeed: 840/256,  jumpVel: -2100/256, glideFall: 180/256, atkRange: 76, atkFrames: 14, atkSpr: 'atk_teensy_orb',  stats: [4,4,3,5], accent: '#52B4FF', trail: '#7AF0FF' }
  ];

  const PROLOGUE = [
    { speaker: 'MURFY', line1: 'Alerte ! Le Cauchemar des Bulles', line2: 'a capture les 12 Ptizetres !', portrait: 'murfy_0', bg: 0 },
    { speaker: 'RAYMAN', line1: 'Pas question de laisser faire ca !', line2: 'En route vers le Roi Crapaud !', portrait: 'rayman_idle0', bg: 3 }
  ];
  const EPILOGUE = [
    { speaker: 'MURFY', line1: 'Incroyable ! Le Roi Crapaud est KO', line2: 'et la Croisee des Reves brille !', portrait: 'murfy_0', bg: 0 },
    { speaker: 'RAYMAN', line1: 'Bravo ! Les Ptizetres sont libres !', line2: 'Essaie le mode Cauchemar !', portrait: 'rayman_idle0', bg: 1 }
  ];

  const LEVELS = [
    {
      name: 'FORET ENCHANTEE', code: '1-1', spawn: [2, 9], bossKind: 0, arena: [0, 159],
      intro: { speaker: 'MURFY', line1: 'Les Ptizetres sont prisonniers !', line2: 'Ecrase les caisses et gare aux ronces.', portrait: 'murfy_0' },
      particle: '#FFF5A0',
      rects: [
        [0,12,19,3,1],[22,12,16,3,1],[41,12,22,3,1],[66,12,16,3,1],[85,12,20,3,1],[108,12,18,3,1],[129,12,31,3,1],
        [28,11,2,1,5],[50,11,2,1,5],[92,11,2,1,5],[117,11,2,1,5],
        [7,9,5,1,3],[14,7,4,1,3],[26,9,5,1,3],[33,6,5,1,3],[45,9,4,1,3],[52,7,5,1,3],[59,5,5,1,3],
        [70,9,5,1,3],[77,7,5,1,3],[90,9,5,1,3],[97,6,6,1,3],[112,9,5,1,3],[119,6,5,1,3],[135,9,5,1,3],
        [80,5,1,7,4],[104,6,1,6,4]
      ],
      ents: [
        ['murfy',5,9,0],['livid',15,10,4],['drum',17,11,0],['crate',11,10,0],['movplat',19,10,2],['cage',35,4,0],
        ['darktoon',46,10,4],['livid',55,10,6],['drum',42,11,0],['cage',61,3,0],['checkpoint',68,10,0],['wasp',76,5,5],
        ['coin',100,5,0],['darktoon',95,10,5],['movplat',105,9,2],['drum',109,11,0],['livid',114,10,5],['wasp',125,6,4],
        ['cage',121,4,0],['livid',134,10,5],['coin',137,7,0],['gate',148,8,0]
      ],
      lums: [[8,8,0],[9,8,0],[10,8,0],[11,8,0],[15,6,0],[16,5,1],[17,6,0],[21,8,0],[22,8,0],[27,8,0],[28,7,0],[29,8,0],[34,5,0],[35,4,1],[46,8,0],[47,8,0],[53,6,0],[54,5,0],[55,6,0],[60,4,0],[62,4,0],[71,8,0],[72,8,0],[83,7,0],[84,6,1],[91,8,0],[92,7,0],[93,8,0],[113,8,0],[114,8,0],[136,8,0],[138,8,0],[142,10,0],[144,10,1],[146,10,0]]
    },
    {
      name: 'HARICOT GEANT', code: '2-1', spawn: [2, 9], bossKind: 1, arena: [110, 128],
      intro: { speaker: 'BARON VENTRE-VERT', line1: 'Tu veux monter au chateau ?', line2: 'Mes bombes vont te renvoyer en bas !', portrait: 'midboss_throw' },
      particle: '#FFFFFF',
      rects: [
        [0,12,14,3,1],[18,11,12,4,1],[35,12,14,3,1],[54,10,12,5,1],[71,12,14,3,1],[90,11,15,4,1],[110,12,48,3,1],
        [22,10,2,1,5],[40,11,2,1,5],[76,11,2,1,5],
        [9,9,4,1,3],[14,6,4,1,3],[23,8,5,1,3],[29,5,5,1,3],[41,8,5,1,3],[47,5,5,1,3],[58,7,5,1,3],[64,4,5,1,3],
        [76,8,5,1,3],[83,5,6,1,3],[95,8,5,1,3],[101,6,5,1,3],[115,8,4,1,3],[122,6,4,1,3],
        [50,4,1,8,4],[110,0,1,6,4],[155,2,1,10,4]
      ],
      ents: [
        ['drum',12,11,0],['movplat',15,9,2],['wasp',17,6,5],['cage',31,3,0],['livid',24,9,4],['drum',36,11,0],
        ['wasp',42,4,6],['darktoon',43,10,4],['checkpoint',56,8,0],['cage',66,2,0],['coin',63,6,0],
        ['livid',73,10,4],['movplat',86,8,2],['wasp',87,4,5],['heart',93,9,0],['darktoon',98,9,4],['cage',103,4,0],
        ['drum',112,11,0],['drum',126,11,0],['midboss',123,9,6],['cage',138,10,0],['gate',148,8,0]
      ],
      lums: [[10,8,0],[11,8,0],[15,5,0],[16,5,1],[24,7,0],[25,7,0],[30,4,0],[36,10,0],[37,9,0],[42,7,0],[48,4,1],[59,6,0],[60,6,0],[65,3,0],[77,7,0],[78,7,0],[84,4,1],[96,7,0],[102,5,0],[116,7,0],[117,7,0],[123,5,1],[124,5,0],[134,10,0],[142,10,0]]
    },
    {
      name: 'FIESTA MUERTOS', code: '3-1', spawn: [2, 9], bossKind: 0, arena: [0, 159],
      intro: { speaker: 'MURFY', line1: 'Le canyon grouille de guepes !', line2: 'Sers-toi du double-saut et des tambours.', portrait: 'murfy_0' },
      particle: '#FFCA3A',
      rects: [
        [0,12,15,3,1],[19,12,12,3,1],[35,11,15,4,1],[54,12,14,3,1],[71,10,12,5,1],[87,12,17,3,1],[108,12,14,3,1],[126,12,34,3,1],
        [23,11,2,1,5],[41,10,2,1,5],[60,11,2,1,5],[93,11,2,1,5],[113,11,2,1,5],[132,11,2,1,5],
        [8,9,5,1,3],[22,8,5,1,3],[30,6,4,1,3],[40,7,5,1,3],[47,5,5,1,3],[59,9,5,1,3],[65,6,5,1,3],[75,7,5,1,3],
        [82,4,5,1,3],[92,8,6,1,3],[100,6,5,1,3],[112,8,5,1,3],[120,5,5,1,3],[134,8,5,1,3],[140,6,5,1,3],
        [33,6,1,6,4],[84,5,1,7,4],[124,5,1,7,4]
      ],
      ents: [
        ['drum',13,11,0],['crate',11,10,0],['movplat',16,10,2],['darktoon',26,10,4],['cage',31,4,0],['livid',38,9,4],
        ['wasp',44,4,5],['drum',48,10,0],['darktoon',57,10,4],['checkpoint',72,8,0],['crate',77,8,0],['coin',79,5,0],
        ['cage',83,2,0],['movplat',85,8,2],['livid',90,10,5],['darktoon',98,10,4],['heart',95,6,0],['wasp',104,5,5],
        ['drum',109,11,0],['livid',116,10,4],['cage',122,3,0],['darktoon',130,10,4],['wasp',138,5,5],['coin',142,4,0],['gate',148,8,0]
      ],
      lums: [[9,8,0],[10,8,0],[17,7,1],[23,7,0],[24,7,0],[25,7,0],[36,9,0],[41,6,0],[48,4,1],[50,4,0],[60,8,0],[66,5,0],[76,6,0],[78,6,0],[83,3,1],[93,7,0],[94,7,0],[101,5,0],[113,7,0],[114,7,0],[135,7,0],[136,7,0],[141,5,0],[143,5,1],[145,10,0]]
    },
    {
      name: 'OLYMPUS MAXIMUS', code: '4-1', spawn: [2, 9], bossKind: 2, arena: [112, 130],
      intro: { speaker: 'ROI CRAPAUD', line1: 'Inutile de te battre, heros !', line2: "3 phases d'acier et de foudre t'attendent !", portrait: 'boss_rage' },
      particle: '#FF7B2E',
      rects: [
        [0,12,15,3,1],[20,12,14,3,1],[38,11,14,4,1],[56,12,14,3,1],[74,11,16,4,1],[94,12,14,3,1],[112,12,48,3,1],
        [24,11,2,1,5],[44,10,2,1,5],[63,11,2,1,5],[99,11,2,1,5],
        [8,9,5,1,3],[14,6,4,1,3],[25,8,5,1,3],[43,7,5,1,3],[50,4,4,1,3],[62,8,5,1,3],[79,7,5,1,3],[86,4,5,1,3],[100,8,5,1,3],
        [117,8,5,1,3],[125,8,5,1,3],
        [36,5,1,7,4],[72,4,1,7,4],[112,0,1,6,4],[155,2,1,10,4]
      ],
      ents: [
        ['murfy',6,8,0],['livid',11,10,4],['drum',14,11,0],['movplat',17,9,2],['darktoon',26,10,5],['wasp',30,5,5],
        ['cage',51,2,0],['livid',41,9,4],['drum',58,11,0],['wasp',66,5,5],['darktoon',65,10,4],['checkpoint',76,9,0],
        ['heart',80,9,0],['cage',88,2,0],['livid',96,10,4],['coin',102,6,0],['movplat',109,9,2],['drum',115,11,0],
        ['drum',128,11,0],['boss',125,9,6],['cage',138,10,0],['gate',148,8,0]
      ],
      lums: [[9,8,0],[10,8,0],[15,5,0],[16,5,1],[26,7,0],[27,7,0],[44,6,0],[45,6,0],[52,3,1],[63,7,0],[64,7,0],[80,6,0],[81,6,0],[87,3,1],[101,7,0],[102,7,0],[118,7,0],[119,7,0],[120,7,0],[126,7,0],[127,7,0],[128,7,0],[122,9,1]]
    }
  ];

  const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

  class RaymanWebSim {
    constructor(canvas, onExit) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.onExit = onExit || (() => {});
      this.scaleX = canvas.width / W;
      this.scaleY = canvas.height / H;
      this.atlasImg = null;
      this.atlasMeta = null;
      this.bgImgs = [];
      this.loaded = false;
      this.running = false;
      this.raf = null;
      this.lastTime = 0;
      this.acc = 0;
      this.keys = { left: false, right: false, up: false, down: false, ok: false, atk: false, back: false };
      this.prev = { ...this.keys };
      this.bestTeensies = [0, 0, 0, 0];
      this.bestLums = [0, 0, 0, 0];
      this.bestMedal = [0, 0, 0, 0];
      this.mode = 'TITLE';
      this.hero = 0;
      this.world = 0;
      this.menuIdx = 0;
      this.hardMode = false;
      this.storyMode = false;
      this.storyIdx = 0;
      this.tick = 0;
      this._onBlur = () => { for (const k in this.keys) this.keys[k] = false; };
      window.addEventListener('blur', this._onBlur);
      this.loadAssets();
      this.loadLevel(0);
    }

    async loadAssets() {
      try {
        const metaResp = await fetch('assets/rayman/atlas.json?v=2');
        this.atlasMeta = await metaResp.json();
        const img = new Image();
        img.src = 'assets/rayman/atlas.png?v=2';
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
        this.atlasImg = img;
        this.bgImgs = await Promise.all([0, 1, 2, 3].map(i => new Promise((res) => {
          const b = new Image();
          b.src = `assets/rayman/bg_w${i}.jpg?v=2`;
          b.onload = () => res(b);
          b.onerror = () => res(null);
        })));
        this.loaded = true;
      } catch (e) { console.warn('[RaymanSim] Erreur chargement assets:', e); }
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      const loop = (now) => {
        if (!this.running) return;
        this.acc += Math.min(80, now - this.lastTime);
        this.lastTime = now;
        while (this.acc >= 33) { this.step(); this.acc -= 33; }
        this.render();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }
    stop() {
      this.running = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
      window.removeEventListener('blur', this._onBlur);
    }
    setKey(k, down) { if (k in this.keys) this.keys[k] = !!down; }

    resetTransient() {
      this.pvx = 0; this.pvy = 0; this.grounded = false; this.gliding = false;
      this.wallSlide = 0; this.crouching = false; this.pounding = false;
      this.airJumped = false; this.spinTimer = 0; this.coyote = 0;
      this.jumpBuf = 0; this.hurtTimer = 0; this.atkTimer = 0; this.atkCd = 0; this.atkHitId = -1; this.squash = 0;
      this.trail = Array.from({ length: 4 }, () => ({ x: this.px, y: this.py }));
    }

    loadLevel(wIdx) {
      this.world = ((wIdx % 4) + 4) % 4;
      const lv = LEVELS[this.world];
      this.tiles = Array.from({ length: LVL_H }, () => new Uint8Array(LVL_W));
      for (const [x, y, w, h, kind] of lv.rects)
        for (let dy = 0; dy < h; dy++)
          for (let dx = 0; dx < w; dx++)
            if (x + dx < LVL_W && y + dy < LVL_H) this.tiles[y + dy][x + dx] = kind === 1 ? (dy === 0 ? 1 : 2) : kind;

      const midHp = this.hardMode ? 8 : 6, finHp = this.hardMode ? 11 : 9;
      this.bossKind = lv.bossKind; this.arena = lv.arena;
      this.bossActive = false; this.bossDead = false;
      this.bossMaxHp = lv.bossKind === 1 ? midHp : (lv.bossKind === 2 ? finHp : 0);
      this.bossHp = this.bossMaxHp; this.bossWarn = null; this.flashTimer = 0;

      this.ents = lv.ents.map(([type, tx, ty, span], i) => {
        let by = ty * 16;
        if (type === 'drum') by -= 4;
        else if (type === 'checkpoint') by += 2;
        else if (type === 'gate') by += 12;
        else if (type === 'midboss') by = 12 * 16 - 40;
        else if (type === 'boss') by = 12 * 16 - 48;
        return {
          type, active: true, state: 0, dir: 0, timer: i * 11,
          x: tx * 16, y: by, baseX: tx * 16, baseY: by, vx: 0, vy: 0, lastDx: 0,
          minX: Math.max(0, (tx - span) * 16), maxX: (tx + span) * 16,
          hp: type === 'midboss' ? midHp : (type === 'boss' ? finHp : 1)
        };
      });
      this.lums = lv.lums.map(([tx, ty, kind], i) => ({ active: true, kind, x: tx * 16 + 1, y: ty * 16 + 1, phase: i * 7 }));
      this.bombs = []; this.waves = []; this.parts = []; this.pops = [];
      this.cpX = lv.spawn[0] * 16; this.cpY = lv.spawn[1] * 16; this.cpLit = false;
      this.px = this.cpX; this.py = this.cpY; this.resetTransient();
      this.invuln = 0; this.maxHp = this.hardMode ? 2 : 3; this.hp = this.maxHp;
      this.camX = 0; this.lumsGot = 0; this.lumsTotal = lv.lums.length; this.teensiesGot = 0; this.coinsGot = 0;
      this.feverTimer = 0; this.hitstop = 0; this.shake = 0;
      this.atmos = Array.from({ length: 18 }, (_, i) => ({ x: (i * 29) % W, y: (i * 41) % H, spd: 1 + (i % 2), sz: 1 + (i % 2) }));
    }

    startWorld(w) {
      this.loadLevel(w);
      if (this.storyMode) { this.mode = 'STORY'; this.storyIdx = 2; }
      else this.mode = 'PLAY';
    }
    tileAt(tx, ty) { if (tx < 0 || tx >= LVL_W) return 4; if (ty < 0 || ty >= LVL_H) return 0; return this.tiles[ty][tx]; }
    isSolid(t) { return t === 1 || t === 2 || t === 4; }
    burst(x, y, c1, c2, n) {
      for (let i = 0; i < n; i++) {
        if (this.parts.length >= 48) this.parts.shift();
        this.parts.push({ x, y, vx: (Math.random() - 0.5) * 5.2, vy: -Math.random() * 4.4 - 1, life: 14 + Math.random() * 14, sz: 2 + (i & 1), col: i & 1 ? c1 : c2 });
      }
    }
    popup(x, y, text, col) { if (this.pops.length >= 10) this.pops.shift(); this.pops.push({ x, y, text, col, life: 36 }); }

    damagePlayer(kd) {
      if (this.invuln > 0 || this.mode !== 'PLAY') return;
      this.hp--; this.invuln = 60; this.hurtTimer = 16; this.hitstop = 3; this.shake = 6;
      this.pounding = false; this.pvx = kd * 2.8; this.pvy = -4.9; this.grounded = false;
      this.burst(this.px + 14, this.py + 14, '#E8303C', '#FFF07C', 10);
      if (this.hp <= 0) { this.mode = 'GAMEOVER'; this.menuIdx = 0; }
    }

    hitEntity(idx, fromPound, reflected) {
      const e = this.ents[idx]; if (!e || !e.active) return;
      if (e.type === 'cage' && e.state === 0) {
        e.state = 1; this.teensiesGot++; this.hitstop = 4; this.shake = 5;
        this.burst(e.x + 14, e.y + 14, '#FFD22A', '#52E8FF', 18); this.popup(e.x, e.y - 6, 'PTIZETRE!', '#52E8FF');
      } else if (e.type === 'crate') {
        e.active = false; this.lumsGot += this.hardMode ? 4 : 2; this.hitstop = 2; this.shake = 3;
        this.burst(e.x + 10, e.y + 10, '#BA7838', '#FFD22A', 10); this.popup(e.x, e.y - 4, '+2 LUM', '#FFD22A');
      } else if (['livid', 'darktoon', 'wasp'].includes(e.type) && e.state !== 2) {
        e.state = 2; e.timer = 26; e.vy = -4.9; e.vx = this.facing * 3.6; this.hitstop = 3; this.shake = 4;
        const b = (this.feverTimer > 0 ? 4 : 2) * (this.hardMode ? 2 : 1);
        this.lumsGot += b; this.burst(e.x + 12, e.y + 12, '#FFF07C', '#FFFFFF', 12); this.popup(e.x, e.y - 6, `+${b} KO!`, '#FFF07C');
        if (fromPound) this.pvy = -6.5;
      } else if (e.type === 'midboss' && !this.bossDead && e.state !== 3) {
        const dmg = reflected ? 2 : 1; e.hp -= dmg; this.bossHp = e.hp; e.state = 3; e.timer = 28;
        this.hitstop = 4; this.shake = 7; this.burst(e.x + 20, e.y + 20, '#9EFF4A', '#FFD22A', 16);
        this.popup(e.x, e.y - 8, reflected ? 'RETOUR -2!' : 'BAM!', '#9EFF4A');
        if (fromPound) this.pvy = -7.3;
        if (e.hp <= 0) { this.bossDead = true; e.active = false; this.bombs = []; this.lumsGot += 12; this.burst(e.x + 20, e.y + 20, '#FFD22A', '#9EFF4A', 28); this.popup(e.x - 8, e.y, 'BARON KO!', '#FFD22A'); }
      } else if (e.type === 'boss' && !this.bossDead && e.state !== 3) {
        if (e.hp <= 3 && (e.state === 0 || e.state === 5) && !fromPound && !reflected) {
          this.popup(e.x + 4, e.y - 6, 'BLINDE!', '#9AA4B8'); this.shake = 3; return;
        }
        const dmg = reflected ? 2 : 1; e.hp -= dmg; this.bossHp = e.hp; e.state = 3; e.timer = 30;
        this.hitstop = 5; this.shake = 9; this.burst(e.x + 24, e.y + 22, '#E8303C', '#FFD22A', 18);
        this.popup(e.x + 8, e.y - 8, reflected ? 'BOUM -2!' : 'BAM!', '#FF8824');
        if (fromPound) this.pvy = -7.6;
        if (e.hp <= 0) { this.bossDead = true; e.active = false; this.waves = []; this.bombs = []; this.lumsGot += 20; this.flashTimer = 14; this.burst(e.x + 24, e.y + 24, '#FFD22A', '#FF64D2', 32); this.popup(e.x - 6, e.y, 'VICTOIRE!', '#FFD22A'); }
      }
    }

    step() {
      const k = this.keys, p = this.prev;
      const pUp = k.up && !p.up, pDown = k.down && !p.down, pLeft = k.left && !p.left, pRight = k.right && !p.right;
      const pOk = k.ok && !p.ok, pAtk = k.atk && !p.atk, pBack = k.back && !p.back;
      this.tick++;

      for (const a of this.atmos) {
        a.x -= a.spd; if (a.x < 0) a.x += W;
        a.y += this.world === 3 ? -1 : Math.round(Math.sin((this.tick + a.x) * 0.1) * 0.7);
        if (a.y < 0) a.y = H - 1; if (a.y >= H) a.y = 0;
      }
      for (const pt of this.parts) { pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.25; pt.life--; }
      this.parts = this.parts.filter(pt => pt.life > 0);
      for (const po of this.pops) { po.y -= 0.7; po.life--; }
      this.pops = this.pops.filter(po => po.life > 0);
      if (this.flashTimer > 0) this.flashTimer--;
      if (this.bossWarn && --this.bossWarn.life <= 0) this.bossWarn = null;

      if (this.mode === 'TITLE') {
        this.camX = this.tick % 640;
        if (pUp) this.menuIdx = (this.menuIdx + 3) % 4;
        if (pDown) this.menuIdx = (this.menuIdx + 1) % 4;
        if (pOk || pAtk) {
          if (this.menuIdx === 0) { this.storyMode = true; this.world = 0; this.storyIdx = 0; this.mode = 'STORY'; }
          else if (this.menuIdx === 1) this.mode = 'HERO_SELECT';
          else if (this.menuIdx === 2) { this.storyMode = false; this.mode = 'WORLD_SELECT'; }
          else this.hardMode = !this.hardMode;
        }
        if (pBack) { this.stop(); this.onExit(); return; }
      } else if (this.mode === 'STORY') {
        if (pOk || pAtk) {
          if (this.storyIdx === 0) this.storyIdx = 1;
          else if (this.storyIdx === 1) this.startWorld(0);
          else { this.loadLevel(this.world); this.mode = 'PLAY'; }
        }
        if (pBack) { this.mode = 'TITLE'; this.menuIdx = 0; }
      } else if (this.mode === 'EPILOGUE') {
        if ((this.tick & 7) === 0) this.burst(20 + Math.random() * 280, 20 + Math.random() * 90, '#FFD22A', '#52E8FF', 8);
        if (pOk || pAtk) { if (this.storyIdx === 0) this.storyIdx = 1; else { this.mode = 'TITLE'; this.menuIdx = 0; } }
      } else if (this.mode === 'HERO_SELECT') {
        this.camX = Math.floor(this.tick / 2) % 640;
        if (pLeft) this.hero = (this.hero + 3) % 4;
        if (pRight) this.hero = (this.hero + 1) % 4;
        if (pOk || pAtk) { this.loadLevel(this.world); this.mode = 'PLAY'; }
        if (pBack) { this.mode = 'TITLE'; this.menuIdx = 0; }
      } else if (this.mode === 'WORLD_SELECT') {
        this.camX = this.tick % 640;
        if (pLeft) this.world = (this.world + 3) % 4;
        if (pRight) this.world = (this.world + 1) % 4;
        if (pOk || pAtk) this.startWorld(this.world);
        if (pBack) { this.mode = 'TITLE'; this.menuIdx = 0; }
      } else if (this.mode === 'PAUSE') {
        if (pUp) this.menuIdx = (this.menuIdx + 2) % 3;
        if (pDown) this.menuIdx = (this.menuIdx + 1) % 3;
        if (pBack) this.mode = 'PLAY';
        if (pOk || pAtk) {
          if (this.menuIdx === 0) this.mode = 'PLAY';
          else if (this.menuIdx === 1) { this.loadLevel(this.world); this.mode = 'PLAY'; }
          else { this.mode = 'TITLE'; this.menuIdx = 0; }
        }
      } else if (this.mode === 'CLEAR') {
        if (pOk || pAtk) this.startWorld((this.world + 1) % 4);
        if (pBack) this.mode = 'WORLD_SELECT';
      } else if (this.mode === 'GAMEOVER') {
        if (pOk || pAtk) {
          if (this.cpLit) { this.hp = this.maxHp; this.px = this.cpX; this.py = this.cpY; this.resetTransient(); this.invuln = 60; this.bossActive = false; this.bombs = []; this.waves = []; this.mode = 'PLAY'; }
          else { this.loadLevel(this.world); this.mode = 'PLAY'; }
        }
        if (pBack) { this.mode = 'TITLE'; this.menuIdx = 0; }
      } else if (this.mode === 'PLAY') {
        this.stepPlay(k, pUp, pDown, pOk, pAtk, pBack);
      }
      this.prev = { ...k };
    }

    stepPlay(k, pUp, pDown, pOk, pAtk, pBack) {
      if (pBack) { this.mode = 'PAUSE'; this.menuIdx = 0; return; }
      if (this.hitstop > 0) { this.hitstop--; if (this.shake > 0) this.shake--; return; }
      if (this.shake > 0) this.shake--;
      if (this.invuln > 0) this.invuln--;
      if (this.hurtTimer > 0) this.hurtTimer--;
      if (this.feverTimer > 0) this.feverTimer--;
      if (this.atkCd > 0) this.atkCd--;
      if (this.spinTimer > 0) this.spinTimer--;
      if (this.squash > 0) this.squash--;

      const hs = HEROES[this.hero];
      if ((this.tick & 1) === 0) {
        this.trail.pop();
        this.trail.unshift({ x: this.px + (this.facing > 0 ? 7 : 18), y: this.py + 15 });
      }
      if (pUp || pOk) this.jumpBuf = 6; else if (this.jumpBuf > 0) this.jumpBuf--;
      const jHold = k.up || k.ok;

      if (this.hurtTimer === 0) {
        const acc = this.grounded ? 0.78 : 0.58;
        let maxS = hs.maxSpeed;
        this.crouching = this.grounded && k.down;
        if (this.crouching) maxS *= 0.5;
        if (k.left) { this.pvx = Math.max(-maxS, this.pvx - acc); this.facing = -1; }
        else if (k.right) { this.pvx = Math.min(maxS, this.pvx + acc); this.facing = 1; }
        else { const dec = this.grounded ? 0.85 : 0.25; if (Math.abs(this.pvx) <= dec) this.pvx = 0; else this.pvx -= Math.sign(this.pvx) * dec; }
      }
      if (!this.grounded && pDown && !this.pounding && this.hurtTimer === 0) { this.pounding = true; this.gliding = false; this.pvy = 9.5; this.pvx /= 3; }
      if (pAtk && this.atkCd === 0 && this.hurtTimer === 0) {
        this.atkTimer = hs.atkFrames; this.atkCd = hs.atkFrames + 5; this.atkDir = this.facing; this.atkHitId = -1;
        if (!this.grounded && !this.pounding) { this.pvx = this.facing * (hs.maxSpeed + 1.0); this.pvy = this.pvy > 0 ? -0.7 : this.pvy; this.burst(this.px + 14, this.py + 16, hs.trail, '#FFFFFF', 5); }
      }
      if (this.atkTimer > 0) {
        this.atkTimer--;
        const el = hs.atkFrames - this.atkTimer, half = hs.atkFrames / 2;
        const dist = el <= half ? (el * hs.atkRange) / half : (this.atkTimer * hs.atkRange) / half;
        this.atkX = this.px + 6 + this.atkDir * (10 + dist); this.atkY = this.py + 10;
      }
      if (this.grounded) { this.coyote = 6; this.airJumped = false; } else if (this.coyote > 0) this.coyote--;
      if (this.jumpBuf > 0) {
        if (this.coyote > 0) { this.pvy = hs.jumpVel; this.grounded = false; this.coyote = 0; this.jumpBuf = 0; this.pounding = false; this.squash = 5; this.burst(this.px + 14, this.py + 28, '#FFFFFF', '#FFF07C', 5); }
        else if (this.wallSlide !== 0) { this.pvy = hs.jumpVel + 0.4; this.pvx = -this.wallSlide * (hs.maxSpeed + 0.55); this.facing = -this.wallSlide; this.wallSlide = 0; this.jumpBuf = 0; this.airJumped = false; this.burst(this.px + 14, this.py + 16, '#FFFFFF', '#52E8FF', 6); }
        else if (!this.airJumped && !this.pounding) { this.airJumped = true; this.spinTimer = 14; this.pvy = hs.jumpVel + 1.3; this.jumpBuf = 0; this.burst(this.px + 14, this.py + 20, hs.trail, '#FFFFFF', 7); }
      }
      if (!jHold && this.pvy < -2.9 && !this.pounding) this.pvy = -2.9;
      this.gliding = !this.grounded && !this.pounding && this.pvy > 0.47 && jHold;
      if (this.pounding) this.pvy = 9.5;
      else if (this.gliding) this.pvy = Math.min(hs.glideFall, this.pvy + 0.47);
      else this.pvy = Math.min(this.wallSlide !== 0 ? 1.95 : 8.6, this.pvy + 0.65);

      for (const e of this.ents) {
        if (!e.active || e.type !== 'movplat') continue;
        const ox = e.x; e.x += e.dir ? 1 : -1;
        if (e.x <= e.minX) { e.x = e.minX; e.dir = 1; } if (e.x >= e.maxX) { e.x = e.maxX; e.dir = 0; }
        e.lastDx = e.x - ox;
      }

      this.px = Math.max(0, this.px + this.pvx);
      if (this.bossKind > 0 && this.bossActive && !this.bossDead) this.px = Math.max(this.arena[0] * 16, Math.min(this.arena[1] * 16, this.px));
      let bx = this.px + P_OFF_X, by = this.py + P_OFF_Y; this.wallSlide = 0;
      if (this.pvx > 0) {
        const tx = Math.floor((bx + P_W - 1) / TILE);
        if (this.isSolid(this.tileAt(tx, Math.floor(by / TILE))) || this.isSolid(this.tileAt(tx, Math.floor((by + P_H - 1) / TILE)))) { this.px = tx * TILE - P_OFF_X - P_W; this.pvx = 0; if (!this.grounded && k.right) this.wallSlide = 1; }
      } else if (this.pvx < 0) {
        const tx = Math.floor(bx / TILE);
        if (this.isSolid(this.tileAt(tx, Math.floor(by / TILE))) || this.isSolid(this.tileAt(tx, Math.floor((by + P_H - 1) / TILE)))) { this.px = (tx + 1) * TILE - P_OFF_X; this.pvx = 0; if (!this.grounded && k.left) this.wallSlide = -1; }
      }

      const oldBot = this.py + P_OFF_Y + P_H; this.py += this.pvy; bx = this.px + P_OFF_X; by = this.py + P_OFF_Y;
      const wasPound = this.pounding; this.grounded = false;
      if (this.pvy >= 0) {
        const ty = Math.floor((by + P_H) / TILE);
        const t0 = this.tileAt(Math.floor(bx / TILE), ty), t1 = this.tileAt(Math.floor((bx + P_W - 1) / TILE), ty);
        if (this.isSolid(t0) || this.isSolid(t1) || ((t0 === 3 || t1 === 3) && oldBot <= ty * TILE + 5)) {
          this.py = ty * TILE - P_OFF_Y - P_H; this.pvy = 0; this.grounded = true; this.pounding = false; this.gliding = false;
          if (wasPound) { this.shake = 5; this.squash = 5; this.burst(bx + 8, ty * TILE, '#FFFFFF', '#FFF07C', 9); }
        }
        for (let i = 0; i < this.ents.length; i++) {
          const e = this.ents[i]; if (!e.active) continue;
          if (e.type === 'movplat' && oldBot <= e.y + 6 && by + P_H >= e.y && bx + P_W > e.x && bx < e.x + 48) {
            this.py = e.y - P_OFF_Y - P_H; this.px += e.lastDx; this.pvy = 0; this.grounded = true; this.pounding = false; this.gliding = false;
          } else if (e.type === 'crate' && oldBot <= e.y + 6 && by + P_H >= e.y && bx + P_W > e.x && bx < e.x + 20) {
            if (wasPound) this.hitEntity(i, true, false);
            else { this.py = e.y - P_OFF_Y - P_H; this.pvy = 0; this.grounded = true; }
          }
        }
      } else {
        const ty = Math.floor(by / TILE);
        if (this.isSolid(this.tileAt(Math.floor(bx / TILE), ty)) || this.isSolid(this.tileAt(Math.floor((bx + P_W - 1) / TILE), ty))) { this.py = (ty + 1) * TILE - P_OFF_Y; this.pvy = 0; }
      }
      bx = this.px + P_OFF_X; by = this.py + P_OFF_Y;
      if (this.tileAt(Math.floor((bx + 4) / 16), Math.floor((by + P_H - 4) / 16)) === 5 || this.tileAt(Math.floor((bx + P_W - 5) / 16), Math.floor((by + P_H - 4) / 16)) === 5) this.damagePlayer(-this.facing);
      if (this.py > H + 10) { this.px = this.cpX; this.py = this.cpY; this.resetTransient(); this.invuln = 55; this.hp--; if (this.hp <= 0) { this.mode = 'GAMEOVER'; this.menuIdx = 0; return; } }

      for (const l of this.lums) {
        if (!l.active) continue; const ly = l.y + Math.sin((this.tick + l.phase) * 0.2) * 3;
        if (overlap(bx - 2, by - 2, P_W + 4, P_H + 4, l.x, ly, 14, 14)) {
          l.active = false; const g = (l.kind ? 2 : (this.feverTimer > 0 ? 2 : 1)) * (this.hardMode ? 2 : 1);
          this.lumsGot += g;
          if (l.kind) { this.feverTimer = 150; this.popup(l.x - 8, ly - 6, 'FEVER X2!', '#FF64D2'); this.burst(l.x + 7, ly + 7, '#FF64D2', '#FFD22A', 12); }
          else { this.popup(l.x, ly - 4, '+' + g, '#FFF07C'); this.burst(l.x + 7, ly + 7, '#FFF07C', '#FFFFFF', 5); }
        }
      }

      for (const wv of this.waves) { wv.x += wv.vx; wv.life--; if (overlap(bx, by, P_W, P_H, wv.x, wv.y - 11, 14, 12)) this.damagePlayer(Math.sign(wv.vx) || 1); }
      this.waves = this.waves.filter(w => w.life > 0);

      for (let bi = this.bombs.length - 1; bi >= 0; bi--) {
        const bm = this.bombs[bi]; bm.x += bm.vx; bm.y += bm.vy; bm.vy += 0.22;
        if (--bm.life <= 0 || bm.y > 12 * 16 + 4) { this.burst(bm.x + 7, bm.y + 7, '#9EFF4A', '#FF8824', 8); this.bombs.splice(bi, 1); continue; }
        if (!bm.reflected && this.atkTimer > 0 && overlap(this.atkX, this.atkY, 18, 16, bm.x, bm.y, 14, 14)) {
          bm.reflected = true; bm.vx = this.atkDir * 3.7; bm.vy = -2.5; bm.life = 80; this.hitstop = 3; this.shake = 4; this.popup(bm.x, bm.y - 8, 'PARADE!', '#52E8FF'); continue;
        }
        if (bm.reflected) {
          for (let i = 0; i < this.ents.length; i++) {
            const e = this.ents[i]; if (!e.active || (e.type !== 'midboss' && e.type !== 'boss')) continue;
            const sz = e.type === 'boss' ? 46 : 40;
            if (overlap(bm.x, bm.y, 14, 14, e.x, e.y, sz, sz)) { this.bombs.splice(bi, 1); this.hitEntity(i, false, true); break; }
          }
        } else if (overlap(bx, by, P_W, P_H, bm.x + 1, bm.y + 1, 12, 12)) { this.bombs.splice(bi, 1); this.damagePlayer(Math.sign(bm.vx) || 1); }
      }

      const sb = this.hardMode ? 1 : 0;
      for (let i = 0; i < this.ents.length; i++) {
        const e = this.ents[i]; if (!e.active) continue; e.timer++;
        if (this.atkTimer > 0 && this.atkHitId !== i && e.state !== 2 && ['livid','darktoon','wasp','cage','crate','boss','midboss'].includes(e.type)) {
          const ew = e.type === 'boss' ? 44 : (e.type === 'midboss' ? 38 : (e.type === 'cage' ? 28 : 22));
          if (overlap(this.atkX, this.atkY, 16, 14, e.x, e.y, ew, ew)) { this.atkHitId = i; this.hitEntity(i, false, false); continue; }
        }
        if (e.type === 'livid' || e.type === 'darktoon') {
          if (e.state === 2) { e.x += e.vx; e.y += e.vy; e.vy += 0.45; if (--e.timer <= 0) e.active = false; continue; }
          const dxp = bx - e.x, chase = e.type === 'livid' && Math.abs(dxp) < 96 && Math.abs(by - e.y) < 30;
          if (chase) e.dir = dxp > 0 ? 1 : 0;
          const spd = (e.type === 'darktoon' ? 1.9 : 1.0) + sb + (chase ? 1.0 : 0);
          e.x += e.dir ? spd : -spd;
          if (e.x <= e.minX) { e.x = e.minX; e.dir = 1; } if (e.x >= e.maxX) { e.x = e.maxX; e.dir = 0; }
          if (overlap(bx, by, P_W, P_H, e.x + 3, e.y + 4, 18, 20)) {
            if ((this.pvy > 0.4 && by + P_H - 8 < e.y + 12) || this.pounding) { this.hitEntity(i, true, false); if (!this.pounding) this.pvy = -6.8; }
            else this.damagePlayer(bx < e.x ? -1 : 1);
          }
        } else if (e.type === 'wasp') {
          if (e.state === 2) { e.y += e.vy; e.vy += 0.5; if (--e.timer <= 0) e.active = false; continue; }
          e.x += e.dir ? (1.9 + sb) : -(1.9 + sb);
          if (e.x <= e.minX) { e.x = e.minX; e.dir = 1; } if (e.x >= e.maxX) { e.x = e.maxX; e.dir = 0; }
          const dive = (bx > e.x - 36 && bx < e.x + 56 && by > e.baseY + 18) ? 24 : 0;
          e.y += ((e.baseY + Math.sin(e.timer * 0.16) * 14 + dive) - e.y) * 0.25;
          if (overlap(bx, by, P_W, P_H, e.x + 2, e.y + 3, 20, 14)) {
            if (this.pvy > 0.3 && by + P_H - 6 < e.y + 10) { this.hitEntity(i, true, false); this.pvy = -6.8; }
            else this.damagePlayer(bx < e.x ? -1 : 1);
          }
        } else if (e.type === 'cage' && e.state === 0 && overlap(bx, by, P_W, P_H, e.x, e.y, 28, 28)) this.hitEntity(i, this.pounding, false);
        else if (e.type === 'drum') {
          if (e.state === 1 && e.timer > 10) e.state = 0;
          if (this.pvy >= 0 && overlap(bx, by + P_H - 8, P_W, 10, e.x, e.y, 32, 16)) { this.pvy = this.pounding ? -11.6 : -10.5; this.grounded = false; this.pounding = false; this.airJumped = false; e.state = 1; e.timer = 0; this.shake = 2; this.burst(e.x + 16, e.y + 6, '#FFD22A', '#FFFFFF', 7); }
        } else if (e.type === 'checkpoint' && e.state === 0 && overlap(bx, by, P_W, P_H, e.x - 4, e.y - 8, 28, 38)) {
          e.state = 1; this.cpX = e.x - 4; this.cpY = e.y - 8; this.cpLit = true; this.burst(e.x + 10, e.y + 6, '#52E8FF', '#FFD22A', 14); this.popup(e.x - 10, e.y - 10, 'CHECKPOINT', '#52E8FF');
        } else if (e.type === 'coin' && overlap(bx, by, P_W, P_H, e.x, e.y, 16, 16)) {
          e.active = false; this.coinsGot++; this.lumsGot += 5; this.burst(e.x + 8, e.y + 8, '#FFD22A', '#FFFFFF', 12); this.popup(e.x - 6, e.y - 6, 'PIECE +5!', '#FFD22A');
        } else if (e.type === 'heart' && overlap(bx, by, P_W, P_H, e.x, e.y, 14, 14)) {
          e.active = false; if (this.hp < this.maxHp) this.hp++; else this.lumsGot += 3; this.burst(e.x + 7, e.y + 7, '#E8303C', '#FFFFFF', 8); this.popup(e.x - 4, e.y - 6, '+1 VIE', '#E8303C');
        } else if (e.type === 'crate' && overlap(bx, by, P_W, P_H, e.x, e.y + 4, 20, 16)) {
          if (this.atkTimer > 0 || this.pounding) this.hitEntity(i, this.pounding, false);
          else this.px = bx < e.x ? e.x - P_OFF_X - P_W : e.x + 20 - P_OFF_X;
        } else if (e.type === 'gate' && (this.bossKind === 0 || this.bossDead) && overlap(bx, by, P_W, P_H, e.x + 6, e.y + 6, 32, 42)) {
          this.bestTeensies[this.world] = Math.max(this.bestTeensies[this.world], this.teensiesGot);
          this.bestLums[this.world] = Math.max(this.bestLums[this.world], this.lumsGot);
          const sc = this.teensiesGot * 25 + Math.floor(this.lumsGot * 100 * (this.hardMode ? 2 : 1) / (this.lumsTotal || 1)) + this.coinsGot * 15;
          this.bestMedal[this.world] = Math.max(this.bestMedal[this.world], sc >= 175 ? 4 : sc >= 125 ? 3 : sc >= 75 ? 2 : 1);
          if (this.storyMode && this.world === 3) { this.mode = 'EPILOGUE'; this.storyIdx = 0; }
          else this.mode = 'CLEAR';
          return;
        } else if (e.type === 'midboss' && !this.bossDead) {
          if (bx >= (this.arena[0] + 1) * 16) this.bossActive = true;
          if (!this.bossActive) continue;
          const p2 = e.hp <= 3, cd = this.hardMode ? (p2 ? 26 : 38) : (p2 ? 36 : 52);
          e.dir = bx > e.x + 18 ? 1 : 0;
          if (e.state === 3 && e.timer > 28) { e.state = 0; e.timer = 0; }
          else if (e.state === 0) {
            e.x = Math.max((this.arena[0] + 1) * 16, Math.min((this.arena[1] - 1) * 16, e.x + (e.dir ? (p2 ? 2 : 1) : -(p2 ? 2 : 1))));
            if (e.timer > cd) { e.state = (e.timer & 1) ? 1 : 2; e.timer = 0; e.vy = -7.6; }
          } else if (e.state === 1) {
            if (e.timer === 10) {
              const d = bx < e.x ? -1 : 1;
              this.bombs.push({ x: e.x + 10, y: e.y + 4, vx: d * 2.4, vy: -4.3, life: 130, reflected: false });
              if (p2) this.bombs.push({ x: e.x + 10, y: e.y + 4, vx: d * 1.5, vy: -5.6, life: 130, reflected: false });
            }
            if (e.timer > 26) { e.state = 0; e.timer = 0; }
          } else if (e.state === 2) {
            e.y += e.vy; e.vy += 0.66; e.x += e.dir ? 2 : -2;
            if (e.y >= e.baseY) { e.y = e.baseY; e.state = 0; e.timer = 0; if (p2) this.bombs.push({ x: e.x + 12, y: e.y + 4, vx: (bx < e.x ? -1 : 1) * 2.0, vy: -3.8, life: 130, reflected: false }); }
          }
          if (overlap(bx, by, P_W, P_H, e.x + 5, e.y + 6, 30, 32)) {
            if ((this.pvy > 0.4 && by + P_H - 10 < e.y + 16) || this.pounding) { this.hitEntity(i, true, false); this.pvy = -7.4; }
            else this.damagePlayer(bx < e.x + 20 ? -1 : 1);
          }
        } else if (e.type === 'boss' && !this.bossDead) {
          if (bx >= (this.arena[0] + 1) * 16) this.bossActive = true;
          if (!this.bossActive) continue;
          const phase = e.hp <= 3 ? 3 : (e.hp <= 6 ? 2 : 1), cd = this.hardMode ? (44 - phase * 9) : (58 - phase * 10);
          if (phase === 3 && this.tick % 90 === 0) this.flashTimer = 5;
          if (e.state === 3 && e.timer > 30) { e.state = 0; e.timer = 0; }
          else if (e.state === 0) {
            e.dir = bx > e.x + 22 ? 1 : 0;
            e.x = Math.max((this.arena[0] + 1) * 16, Math.min((this.arena[1] - 2) * 16, e.x + (e.dir ? phase : -phase)));
            if (e.timer > cd) {
              const r = Math.floor(Math.random() * 3);
              if (phase === 3 && r === 0) { e.state = 5; e.dir = bx > e.x + 20 ? 1 : 0; }
              else if (phase >= 2 && r === 1) { e.state = 4; this.bossWarn = { x: bx, life: 26 }; e.vy = -8.8; }
              else e.state = 1;
              e.timer = 0;
            }
          } else if (e.state === 1 && e.timer > (phase === 3 ? 16 : 22)) {
            e.state = 2; e.timer = 0; this.shake = 8; const ws = 3 + phase + sb;
            if (phase === 1) this.waves.push({ x: e.x + (bx < e.x ? -4 : 38), y: 192, vx: bx < e.x ? -ws : ws, life: 56 });
            else { this.waves.push({ x: e.x - 4, y: 192, vx: -ws, life: 56 }); this.waves.push({ x: e.x + 38, y: 192, vx: ws, life: 56 }); }
            if (phase === 2 && Math.random() < 0.5 && this.ents.length < 30) {
              this.ents.push({ type: 'darktoon', active: true, state: 0, dir: 0, timer: 0, x: e.x + 12, y: 168, baseX: e.x + 12, baseY: 168, vx: 0, vy: 0, lastDx: 0, minX: (this.arena[0] + 1) * 16, maxX: (this.arena[1] - 1) * 16, hp: 1 });
            }
            if (phase === 3) this.bombs.push({ x: e.x + 16, y: e.y, vx: (bx < e.x ? -1 : 1) * 2.0, vy: -4.9, life: 130, reflected: false });
            this.burst(e.x + 24, 190, '#FF8824', '#FFF07C', 12);
          } else if (e.state === 2 && e.timer > 24) { e.state = 0; e.timer = 0; }
          else if (e.state === 4) {
            e.y += e.vy; e.vy += 0.66;
            if (this.bossWarn) e.x += (this.bossWarn.x - 16 - e.x) * 0.1;
            if (e.y >= e.baseY) {
              e.y = e.baseY; e.state = 2; e.timer = 0; this.shake = 9; const ws = 4 + sb;
              this.waves.push({ x: e.x - 4, y: 192, vx: -ws, life: 56 }); this.waves.push({ x: e.x + 38, y: 192, vx: ws, life: 56 });
              this.burst(e.x + 24, 190, '#E8303C', '#FFD22A', 14);
            }
          } else if (e.state === 5) {
            e.x += e.dir ? (4 + sb) : -(4 + sb);
            if (e.x <= (this.arena[0] + 1) * 16 || e.x >= (this.arena[1] - 2) * 16 || e.timer > 42) { e.state = 2; e.timer = 0; this.shake = 7; this.burst(e.x + 24, e.y + 24, '#FFF07C', '#FF8824', 10); }
          }
          if (overlap(bx, by, P_W, P_H, e.x + 6, e.y + 8, 36, 38)) {
            if ((this.pvy > 0.4 && by + P_H - 10 < e.y + 18) || this.pounding) { this.hitEntity(i, true, false); this.pvy = -7.6; }
            else this.damagePlayer(bx < e.x + 24 ? -1 : 1);
          }
        }
      }

      let tCam = this.px - 108 + this.facing * 26;
      if (this.bossKind > 0 && this.bossActive && !this.bossDead) tCam = this.arena[0] * 16;
      this.camX += (Math.max(0, Math.min(LVL_W * TILE - W, tCam)) - this.camX) * 0.25;
    }

    drawSpr(name, x, y, flipX, flash) {
      if (!this.loaded || !this.atlasMeta) return;
      const m = this.atlasMeta.sprites[name]; if (!m) return;
      const sc = this.atlasMeta.scale || 1, dw = m.w / sc, dh = m.h / sc;
      const c = this.ctx;
      c.save();
      if (flash) c.filter = 'brightness(2.4)';
      if (flipX) {
        c.translate(x + dw, y); c.scale(-1, 1);
        c.drawImage(this.atlasImg, m.x, m.y, m.w, m.h, 0, 0, dw, dh);
      } else {
        c.drawImage(this.atlasImg, m.x, m.y, m.w, m.h, x, y, dw, dh);
      }
      c.restore();
    }

    drawText(txt, x, y, color, size, center) {
      const c = this.ctx; c.font = `700 ${size || 9}px system-ui, -apple-system, sans-serif`;
      c.textAlign = center ? 'center' : 'left';
      c.fillStyle = '#1A1028'; c.fillText(txt, x + 0.8, y + 0.8);
      c.fillStyle = color; c.fillText(txt, x, y);
    }

    drawBg(cam, bgOverride) {
      const c = this.ctx, wi = bgOverride !== undefined ? bgOverride : this.world;
      if (this.flashTimer > 0 && (this.flashTimer & 1)) { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, W, H); return; }
      const bg = this.bgImgs[wi];
      if (bg) {
        const bw = 640, off = ((cam / 3) % bw + bw) % bw;
        c.drawImage(bg, -off, 0, bw, H);
        if (bw - off < W) c.drawImage(bg, bw - off, 0, bw, H);
      } else { c.fillStyle = '#1A5F7A'; c.fillRect(0, 0, W, H); }
      c.fillStyle = LEVELS[wi].particle;
      for (const a of this.atmos) c.fillRect(a.x, a.y, a.sz, a.sz);
    }

    render() {
      const c = this.ctx;
      c.save();
      c.setTransform(this.scaleX, 0, 0, this.scaleY, 0, 0);
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = 'high';

      const shx = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 2 : 0;
      const cam = Math.max(0, this.camX + shx);

      if (this.mode === 'STORY' || this.mode === 'EPILOGUE') {
        const beat = this.mode === 'EPILOGUE' ? EPILOGUE[this.storyIdx & 1]
          : (this.storyIdx < 2 ? PROLOGUE[this.storyIdx] : { ...LEVELS[this.world].intro, bg: this.world });
        this.drawBg(this.tick / 2, beat.bg);
        c.fillStyle = 'rgba(20,15,38,0.92)'; c.fillRect(16, 132, 288, 92);
        c.strokeStyle = '#FFD22A'; c.lineWidth = 2; c.strokeRect(16, 132, 288, 92);
        this.drawSpr(beat.portrait, 28, beat.portrait === 'murfy_0' ? 156 : (beat.portrait === 'boss_rage' ? 140 : 148));
        this.drawText(beat.speaker, 88, 150, '#FFD22A', 10, false);
        this.drawText(beat.line1, 88, 168, '#FFFFFF', 9.5, false);
        this.drawText(beat.line2, 88, 184, '#FFF07C', 9.5, false);
        c.textAlign = 'right'; c.fillStyle = '#52E8FF'; c.font = '700 8px system-ui, sans-serif';
        c.fillText('OK / ESPACE : CONTINUER', 294, 212);
        c.restore(); return;
      }

      this.drawBg(cam);

      if (this.mode === 'TITLE') {
        const bob = Math.sin(this.tick * 0.25) * 6;
        this.drawSpr(`${HEROES[this.hero].id}_${(this.tick >> 2) & 1 ? 'glide1' : 'glide0'}`, 26, 120 + bob);
        this.drawSpr(`murfy_${(this.tick >> 1) & 1}`, 266, 86 - bob);
        this.drawSpr('cage_intact', 258, 152);
        this.drawText('RAYMAN', 160, 34, '#FFD22A', 28, true);
        this.drawText('LEGENDS', 160, 54, '#FF8824', 17, true);
        this.drawText('EDITION HISTOIRE', 160, 68, '#FFFFFF', 9, true);
        c.fillStyle = 'rgba(20,15,38,0.9)'; c.fillRect(76, 82, 168, 108);
        c.strokeStyle = '#FFD22A'; c.lineWidth = 2; c.strokeRect(76, 82, 168, 108);
        ['HISTOIRE', 'HEROS', 'MONDES', this.hardMode ? 'MODE : CAUCHEMAR' : 'MODE : NORMAL'].forEach((lbl, i) => {
          const sel = this.menuIdx === i;
          if (sel) { c.fillStyle = '#783EC8'; c.fillRect(86, 90 + i * 23, 148, 18); }
          this.drawText(lbl, 160, 102 + i * 23, sel ? '#FFD22A' : (i === 3 && this.hardMode ? '#F85149' : '#FFFFFF'), 10, true);
        });
        c.fillStyle = 'rgba(20,15,38,0.92)'; c.fillRect(0, 204, W, 36); c.fillStyle = '#FFD22A'; c.fillRect(0, 204, W, 2);
        this.drawText('OK/ESPACE: VALIDER   SHIFT/X: POING/DASH', 160, 218, '#FFFFFF', 8.5, true);
        this.drawText('2X SAUT: SPIN   BAS: ECRASE', 160, 232, '#FFF07C', 8.5, true);
        c.restore(); return;
      }

      if (this.mode === 'HERO_SELECT') {
        this.drawText('CHOISIS TON HEROS', 160, 28, '#FFD22A', 16, true);
        HEROES.forEach((h, i) => {
          const cx = 14 + i * 74, sel = this.hero === i;
          c.fillStyle = sel ? 'rgba(46,32,82,0.94)' : 'rgba(20,15,38,0.88)'; c.fillRect(cx, 48, 68, 84);
          c.strokeStyle = sel ? '#FFD22A' : '#8C96AF'; c.lineWidth = 2; c.strokeRect(cx, 48, 68, 84);
          this.drawSpr(`${h.id}_${sel ? ((this.tick >> 2) & 1 ? 'glide1' : 'glide0') : 'idle0'}`, cx + 20, 62);
          this.drawText(h.name, cx + 34, 118, sel ? '#FFD22A' : '#FFFFFF', 8.5, true);
        });
        const h = HEROES[this.hero];
        c.fillStyle = 'rgba(20,15,38,0.92)'; c.fillRect(24, 144, 272, 66);
        c.strokeStyle = h.accent; c.lineWidth = 2; c.strokeRect(24, 144, 272, 66);
        this.drawText(h.name, 36, 158, '#FFD22A', 10, false); this.drawText(h.perk, 160, 158, '#52E8FF', 10, false);
        ['VIT','SAUT','ATQ','VOL'].forEach((lbl, s) => {
          const lx = 36 + (s & 1) * 134, ly = 178 + (s >> 1) * 16;
          this.drawText(lbl, lx, ly, '#FFFFFF', 9, false);
          for (let b = 0; b < 5; b++) { c.fillStyle = b < h.stats[s] ? h.accent : '#2E2052'; c.fillRect(lx + 34 + b * 14, ly - 7, 11, 7); }
        });
        this.drawText('< / > CHANGER   OK: JOUER   ESC: RETOUR', 160, 228, '#FFF07C', 9, true);
        c.restore(); return;
      }

      if (this.mode === 'WORLD_SELECT') {
        const lv = LEVELS[this.world];
        this.drawText('CHOISIS UN MONDE', 160, 28, '#FFD22A', 16, true);
        c.fillStyle = 'rgba(20,15,38,0.92)'; c.fillRect(28, 52, 264, 134);
        c.strokeStyle = '#FFD22A'; c.lineWidth = 2; c.strokeRect(28, 52, 264, 134);
        this.drawText(lv.code, 160, 78, '#52E8FF', 14, true); this.drawText(lv.name, 160, 102, '#FFD22A', 15, true);
        this.drawSpr(`gate_${(this.tick >> 3) & 1}`, 138, 112);
        this.drawText(`PTZ: ${this.bestTeensies[this.world]}/3   LUM: ${this.bestLums[this.world]}`, 160, 176, '#FFFFFF', 9, true);
        this.drawText('< MONDE >   OK: JOUER   ESC: RETOUR', 160, 222, '#FFF07C', 9, true);
        c.restore(); return;
      }

      const tx0 = Math.max(0, Math.floor(cam / TILE)), tx1 = Math.min(LVL_W - 1, Math.floor((cam + W) / TILE) + 1);
      for (let ty = 0; ty < LVL_H; ty++) for (let tx = tx0; tx <= tx1; tx++) {
        const tk = this.tiles[ty][tx];
        if (tk === 5) this.drawSpr('spikes', tx * 16 - cam, ty * 16);
        else if (tk > 0) this.drawSpr(`tile_w${this.world}_${tk - 1}`, tx * 16 - cam, ty * 16);
      }
      for (const l of this.lums) if (l.active) this.drawSpr(`${l.kind ? 'lum_p' : 'lum_y'}_${(this.tick >> 2) & 1}`, l.x - cam, l.y + Math.sin((this.tick + l.phase) * 0.2) * 3);
      for (const e of this.ents) if (e.active) {
        const sx = e.x - cam; if (sx < -52 || sx > W + 4) continue;
        if (e.type === 'livid') this.drawSpr(e.state === 2 ? 'livid_ko' : `livid_${(e.timer >> 3) & 1}`, sx, e.y, e.dir === 1);
        else if (e.type === 'darktoon') this.drawSpr(`darktoon_${(e.timer >> 2) & 1}`, sx, e.y + 4);
        else if (e.type === 'wasp') this.drawSpr(`wasp_${(e.timer >> 1) & 1}`, sx, e.y, e.dir === 1);
        else if (e.type === 'cage') { this.drawSpr(e.state === 0 ? 'cage_intact' : 'cage_broken', sx, e.y); if (e.state === 1) this.drawSpr(`teensy_free_${(this.tick >> 2) & 1}`, sx + 5, e.y - 4 + Math.sin(this.tick * 0.3) * 3); }
        else if (e.type === 'drum') this.drawSpr(`drum_w${this.world}_${e.state ? 1 : 0}`, sx, e.y);
        else if (e.type === 'movplat') this.drawSpr(`movplat_${this.world}`, sx, e.y);
        else if (e.type === 'checkpoint') this.drawSpr(`checkpoint_${e.state ? 1 : 0}`, sx, e.y);
        else if (e.type === 'coin') this.drawSpr(`coin_${(this.tick >> 3) & 1}`, sx, e.y + Math.sin((this.tick + e.x) * 0.1) * 2);
        else if (e.type === 'heart') this.drawSpr('heart', sx, e.y + Math.sin(this.tick * 0.2) * 2);
        else if (e.type === 'crate') this.drawSpr('crate', sx, e.y);
        else if (e.type === 'gate') this.drawSpr((this.bossKind === 0 || this.bossDead) ? `gate_${(this.tick >> 3) & 1}` : 'gate_0', sx, e.y, false, this.bossKind > 0 && !this.bossDead && !!(this.tick & 8));
        else if (e.type === 'murfy') this.drawSpr(`murfy_${(this.tick >> 1) & 1}`, sx, e.y + Math.sin(this.tick * 0.25) * 6);
        else if (e.type === 'midboss') this.drawSpr(`midboss_${e.state === 3 ? 'hurt' : (e.state === 1 ? 'throw' : (e.state === 2 ? 'jump' : 'idle'))}`, sx, e.y, e.dir === 1, e.state === 3 && !!((e.timer >> 1) & 1));
        else if (e.type === 'boss') this.drawSpr(`boss_${e.state === 3 ? 'hurt' : (e.state === 1 || e.state === 4 ? 'telegraph' : (e.state === 2 || e.state === 5 ? 'slam' : (e.hp <= 6 ? 'rage' : 'idle')))}`, sx, e.y, e.dir === 1, e.state === 3 && !!((e.timer >> 1) & 1));
      }
      if (this.bossWarn) { c.fillStyle = (this.tick & 2) ? '#E8303C' : '#FFF07C'; c.fillRect(this.bossWarn.x - cam - 18, 188, 36, 4); }
      for (const wv of this.waves) { c.fillStyle = '#FF8824'; c.fillRect(wv.x - cam, wv.y - 11, 14, 11); c.fillStyle = '#FFF07C'; c.fillRect(wv.x - cam + 2, wv.y - 8, 10, 6); }
      for (const bm of this.bombs) this.drawSpr('bomb', bm.x - cam, bm.y, false, bm.reflected);

      const hs = HEROES[this.hero];
      this.trail.forEach((tr, i) => { c.fillStyle = hs.trail; c.globalAlpha = Math.max(0.2, 0.85 - i * 0.2); const sz = Math.max(2, 5 - i); c.fillRect(tr.x - cam, tr.y, sz, sz); });
      c.globalAlpha = 1;

      if (this.invuln === 0 || ((this.invuln >> 1) & 1)) {
        let pose = 'idle0';
        if (this.hurtTimer > 0) pose = 'hurt';
        else if (this.spinTimer > 0) pose = 'spin';
        else if (this.atkTimer > 0) pose = 'punch';
        else if (this.gliding) pose = (this.tick >> 1) & 1 ? 'glide1' : 'glide0';
        else if (!this.grounded) pose = this.pvy < 0 ? 'jump' : 'fall';
        else if (this.crouching) pose = 'crouch';
        else if (Math.abs(this.pvx) > 0.6) pose = 'run' + ((this.tick >> 1) & 3);
        else pose = (this.tick >> 3) & 1 ? 'idle1' : 'idle0';
        this.drawSpr(`${hs.id}_${pose}`, this.px - cam, this.py + (this.squash > 0 ? 2 : 0), this.facing < 0, this.hurtTimer > 10);
      }
      if (this.atkTimer > 0) this.drawSpr(hs.atkSpr, this.atkX - cam, this.atkY, this.atkDir < 0);
      for (const pt of this.parts) { c.fillStyle = pt.col; c.fillRect(pt.x - cam, pt.y, pt.sz, pt.sz); }
      for (const po of this.pops) this.drawText(po.text, po.x - cam, po.y, po.col, 8.5, false);

      c.fillStyle = '#140F26'; c.fillRect(0, 0, W, 18); c.fillStyle = this.hardMode ? '#E8303C' : '#FFD22A'; c.fillRect(0, 18, W, 2);
      for (let i = 0; i < this.maxHp; i++) { if (i < this.hp) this.drawSpr('heart', 4 + i * 15, 2); else { c.fillStyle = '#2E2052'; c.fillRect(7 + i * 15, 6, 8, 6); } }
      this.drawText(LEVELS[this.world].code, 54, 13, '#52E8FF', 9, false);
      this.drawSpr('lum_y_0', 82, 2); this.drawText(String(this.lumsGot).padStart(2, '0'), 99, 13, this.feverTimer > 0 ? '#FF64D2' : '#FFF07C', 9, false);
      this.drawText(`PTZ:${this.teensiesGot}/3`, 130, 13, '#52E8FF', 9, false);
      this.drawText(this.hardMode ? 'CAUCH.' : 'NORM.', 182, 13, this.hardMode ? '#F85149' : '#3FB950', 8.5, false);
      this.drawText(hs.name, 236, 13, hs.accent, 9, false);

      if (this.bossActive && !this.bossDead) {
        c.fillStyle = '#140F26'; c.fillRect(48, 214, 224, 18); c.strokeStyle = this.bossHp <= 3 ? '#E8303C' : '#FFD22A'; c.lineWidth = 2; c.strokeRect(48, 214, 224, 18);
        this.drawText(this.bossKind === 1 ? 'BARON VERT' : 'ROI CRAPAUD', 56, 226, '#FFD22A', 8.5, false);
        c.fillStyle = '#2E2052'; c.fillRect(140, 219, 124, 8);
        const bw = Math.max(0, Math.round(this.bossHp * 124 / (this.bossMaxHp || 1)));
        c.fillStyle = this.bossHp <= 3 ? '#FF64D2' : '#E8303C'; c.fillRect(140, 219, bw, 8);
        c.fillStyle = '#FF8824'; c.fillRect(140, 219, bw, 3);
      }

      if (this.mode === 'PAUSE') {
        c.fillStyle = 'rgba(20,15,38,0.92)'; c.fillRect(76, 54, 168, 128); c.strokeStyle = '#FFD22A'; c.lineWidth = 2; c.strokeRect(76, 54, 168, 128);
        this.drawText('PAUSE', 160, 78, '#FFD22A', 14, true);
        ['REPRENDRE', 'RECOMMENCER', 'MENU'].forEach((lbl, i) => { const sel = this.menuIdx === i; if (sel) { c.fillStyle = '#783EC8'; c.fillRect(88, 93 + i * 24, 144, 18); } this.drawText(lbl, 160, 105 + i * 24, sel ? '#FFD22A' : '#FFFFFF', 10, true); });
      } else if (this.mode === 'CLEAR') {
        c.fillStyle = 'rgba(20,15,38,0.95)'; c.fillRect(40, 36, 240, 166); c.strokeStyle = '#FFD22A'; c.lineWidth = 2; c.strokeRect(40, 36, 240, 166);
        this.drawText('NIVEAU TERMINE !', 160, 62, '#FFD22A', 14, true);
        this.drawText(`LUMS : ${this.lumsGot} / ${this.lumsTotal}`, 160, 92, '#FFF07C', 10, true);
        this.drawText(`PTIZETRES : ${this.teensiesGot} / 3`, 160, 112, '#52E8FF', 10, true);
        const m = this.bestMedal[this.world], mn = m >= 4 ? 'DIAMANT' : m === 3 ? 'OR' : m === 2 ? 'ARGENT' : 'BRONZE';
        this.drawText(`MEDAILLE : ${mn}`, 160, 134, m >= 4 ? '#52E8FF' : '#FFD22A', 11, true);
        this.drawText('OK : SUITE', 160, 166, '#52D63A', 9.5, true); this.drawText('ESC : MONDES', 160, 184, '#FFFFFF', 9, true);
      } else if (this.mode === 'GAMEOVER') {
        c.fillStyle = 'rgba(20,15,38,0.95)'; c.fillRect(56, 62, 208, 114); c.strokeStyle = '#E8303C'; c.lineWidth = 2; c.strokeRect(56, 62, 208, 114);
        this.drawText('PERDU !', 160, 90, '#E8303C', 16, true);
        this.drawText(this.cpLit ? 'OK : CHECKPOINT' : 'OK : RECOMMENCER', 160, 126, '#FFD22A', 10, true);
        this.drawText('ESC : MENU', 160, 148, '#FFFFFF', 9, true);
      }
      c.restore();
    }
  }

  window.RaymanWebSim = RaymanWebSim;
})();
