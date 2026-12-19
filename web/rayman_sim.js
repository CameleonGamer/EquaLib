/* =========================================================================
 * Rayman Legends - NumWorks Edition Web Simulator
 * Shares exact sprites (assets/rayman/atlas.png + atlas.json), 4 heroes,
 * 4 worlds, level layouts, physics and Boss Arena with games/rayman/.
 * ========================================================================= */
(function () {
  'use strict';

  const W = 320, H = 240, TILE = 16, LVL_W = 160, LVL_H = 15;
  const P_W = 16, P_H = 24, P_OFF_X = 6, P_OFF_Y = 6;
  const HERO_POSES = ['idle0','idle1','run0','run1','run2','run3','jump','fall','glide0','glide1','punch','crouch','hurt'];
  const HEROES = [
    { id: 'rayman',  name: 'RAYMAN',  perk: 'POING LONG',  maxSpeed: 860/256, jumpVel: -2100/256, glideFall: 310/256, atkRange: 62, atkFrames: 13, atkSpr: 'atk_rayman_fist',  stats: [4,4,5,4], accent: '#8A56E0' },
    { id: 'globox',  name: 'GLOBOX',  perk: 'GROS SAUT',   maxSpeed: 760/256, jumpVel: -2280/256, glideFall: 360/256, atkRange: 48, atkFrames: 12, atkSpr: 'atk_globox_slap',  stats: [3,5,4,3], accent: '#2994E8' },
    { id: 'barbara', name: 'BARBARA', perk: 'RUSH HACHE',  maxSpeed: 990/256, jumpVel: -2060/256, glideFall: 350/256, atkRange: 52, atkFrames: 11, atkSpr: 'atk_barbara_axe',  stats: [5,4,5,3], accent: '#E84D24' },
    { id: 'teensy',  name: 'MINIMUS', perk: 'PLANE MAGIE', maxSpeed: 820/256, jumpVel: -2080/256, glideFall: 185/256, atkRange: 72, atkFrames: 14, atkSpr: 'atk_teensy_orb',   stats: [4,4,3,5], accent: '#52B4FF' }
  ];

  // Level definitions mirrored 1:1 from games/rayman/rayman_levels.h
  const LEVELS = [
    {
      name: 'FORET ENCHANTEE', code: '1-1', spawn: [2, 9], hasBoss: false,
      sky: ['#1A5F7A', '#4DA89E', '#BCE896'], particle: '#FFF5A0', sun: [258, 52, '#FFF07C'],
      rects: [
        [0,12,20,3,1],[22,12,16,3,1],[41,12,22,3,1],[66,12,16,3,1],[85,12,20,3,1],[108,12,18,3,1],[129,12,31,3,1],
        [7,9,5,1,3],[14,7,5,1,3],[26,9,6,1,3],[34,6,5,1,3],[45,9,4,1,3],[52,7,5,1,3],[59,5,5,1,3],
        [70,9,5,1,3],[77,7,5,1,3],[90,9,6,1,3],[97,6,6,1,3],[112,9,6,1,3],[119,6,5,1,3],[135,9,5,1,3],
        [80,5,1,7,4],[104,6,1,6,4]
      ],
      ents: [
        ['murfy',5,9,0],['livid',16,10,4],['drum',18,11,0],['crate',11,10,0],['cage',36,4,0],
        ['darktoon',47,10,5],['livid',54,10,6],['drum',42,11,0],['cage',61,3,0],['checkpoint',68,10,0],
        ['murfy',74,8,0],['wasp',76,5,5],['coin',100,5,0],['darktoon',93,10,5],['heart',96,10,0],
        ['drum',108,11,0],['livid',115,10,5],['wasp',125,6,4],['cage',121,4,0],['livid',134,10,5],
        ['coin',137,7,0],['gate',148,8,0]
      ],
      lums: [
        [8,8,0],[9,8,0],[10,8,0],[11,8,0],[15,6,0],[16,5,1],[17,6,0],[21,9,0],[22,8,0],[23,9,0],
        [27,8,0],[28,8,0],[29,8,0],[34,5,0],[35,4,1],[46,8,0],[47,8,0],[48,8,0],[53,6,0],[54,5,0],
        [55,6,0],[60,4,0],[62,4,0],[71,8,0],[72,8,0],[73,8,0],[83,7,0],[84,6,1],[85,7,0],[91,8,0],
        [92,8,0],[93,8,0],[113,8,0],[114,8,0],[115,8,0],[136,8,0],[138,8,0],[142,10,0],[144,10,1],[146,10,0]
      ]
    },
    {
      name: 'HARICOT GEANT', code: '2-1', spawn: [2, 9], hasBoss: false,
      sky: ['#1D6CE0', '#52B2FF', '#D8F4FF'], particle: '#FFFFFF', sun: [258, 52, '#FFF07C'],
      rects: [
        [0,12,14,3,1],[18,11,12,4,1],[34,12,14,3,1],[53,10,12,5,1],[70,12,14,3,1],[89,11,15,4,1],[109,12,14,3,1],[128,11,32,3,1],
        [9,9,4,1,3],[14,6,4,1,3],[23,8,5,1,3],[29,5,5,1,3],[40,9,5,1,3],[46,6,5,1,3],[57,7,5,1,3],[63,4,5,1,3],
        [75,8,5,1,3],[82,5,6,1,3],[94,8,5,1,3],[101,6,5,1,3],[114,9,5,1,3],[120,6,5,1,3],
        [49,4,1,8,4],[52,2,1,6,4],[99,5,1,6,4],[126,4,1,7,4]
      ],
      ents: [
        ['drum',12,11,0],['murfy',14,5,0],['wasp',17,7,5],['cage',31,3,0],['livid',22,9,5],['drum',35,11,0],
        ['wasp',42,4,6],['darktoon',40,10,4],['checkpoint',55,8,0],['cage',65,2,0],['coin',62,6,0],
        ['livid',74,10,5],['drum',82,11,0],['wasp',86,4,5],['heart',92,9,0],['darktoon',96,9,4],
        ['drum',110,11,0],['livid',114,10,5],['cage',122,4,0],['wasp',129,5,5],['coin',134,8,0],
        ['livid',136,9,5],['gate',148,7,0]
      ],
      lums: [
        [10,8,0],[11,8,0],[15,5,0],[16,5,1],[24,7,0],[25,7,0],[26,7,0],[30,4,0],[36,10,0],[37,9,0],[38,10,0],
        [41,8,0],[42,8,0],[47,5,0],[48,5,1],[58,6,0],[59,6,0],[60,6,0],[64,3,0],[66,3,0],[76,7,0],[77,7,0],
        [78,7,0],[84,4,1],[95,7,0],[96,7,0],[102,5,0],[103,5,0],[115,8,0],[116,8,0],[121,5,0],[132,9,0],[138,9,0],[142,8,1],[144,8,0],[146,8,0]
      ]
    },
    {
      name: 'FIESTA MUERTOS', code: '3-1', spawn: [2, 9], hasBoss: false,
      sky: ['#52145A', '#D8425E', '#FFB84D'], particle: '#FFCA3A', sun: [258, 112, '#FFD22A'],
      rects: [
        [0,12,16,3,1],[19,12,12,3,1],[35,11,16,4,1],[54,12,14,3,1],[71,10,12,5,1],[86,12,18,3,1],[107,12,15,3,1],[126,12,34,3,1],
        [8,9,5,1,3],[22,8,6,1,3],[30,6,4,1,3],[40,8,5,1,3],[47,5,6,1,3],[59,9,5,1,3],[65,6,5,1,3],[75,7,5,1,3],
        [82,4,5,1,3],[92,9,6,1,3],[100,7,5,1,3],[112,8,6,1,3],[120,5,5,1,3],[134,9,5,1,3],[140,6,5,1,3],
        [33,6,1,6,4],[84,5,1,7,4],[124,6,1,6,4]
      ],
      ents: [
        ['drum',14,11,0],['crate',12,10,0],['darktoon',23,10,4],['cage',31,4,0],['livid',39,9,5],['wasp',44,4,5],
        ['drum',49,10,0],['darktoon',58,10,5],['checkpoint',72,8,0],['crate',77,8,0],['coin',79,5,0],['cage',83,2,0],
        ['livid',91,10,6],['darktoon',97,10,5],['heart',95,7,0],['wasp',104,5,5],['drum',108,11,0],['livid',113,10,5],
        ['cage',122,3,0],['darktoon',130,10,5],['wasp',138,5,5],['coin',142,4,0],['gate',148,8,0]
      ],
      lums: [
        [9,8,0],[10,8,0],[11,8,0],[17,7,1],[23,7,0],[24,7,0],[25,7,0],[26,7,0],[36,9,0],[41,7,0],[42,7,0],
        [48,4,1],[50,4,0],[60,8,0],[61,8,0],[66,5,0],[67,5,0],[76,6,0],[78,6,0],[83,3,1],[93,8,0],[94,8,0],
        [101,6,0],[102,6,0],[113,7,0],[114,7,0],[115,7,0],[135,8,0],[136,8,0],[141,5,0],[143,5,1],[145,10,0]
      ]
    },
    {
      name: 'OLYMPUS MAXIMUS', code: '4-1', spawn: [2, 9], hasBoss: true,
      sky: ['#120E36', '#3E1E5C', '#C84E38'], particle: '#FF7B2E', sun: [240, 52, '#FF8824'],
      rects: [
        [0,12,16,3,1],[20,12,14,3,1],[38,11,14,4,1],[56,12,14,3,1],[74,11,16,4,1],[94,12,14,3,1],[112,12,48,3,1],
        [8,9,5,1,3],[14,6,4,1,3],[25,8,5,1,3],[43,7,5,1,3],[50,4,4,1,3],[62,8,5,1,3],[79,7,5,1,3],[86,4,5,1,3],[100,8,5,1,3],
        [117,8,5,1,3],[125,8,5,1,3],
        [36,5,1,7,4],[72,4,1,7,4],[112,0,1,6,4],[155,2,1,10,4]
      ],
      ents: [
        ['murfy',6,8,0],['livid',11,10,4],['drum',15,11,0],['darktoon',24,10,5],['wasp',30,5,5],['cage',51,2,0],
        ['livid',42,9,5],['drum',58,11,0],['wasp',66,5,5],['darktoon',62,10,4],['checkpoint',76,9,0],['heart',80,9,0],
        ['cage',88,2,0],['livid',98,10,5],['coin',102,6,0],['drum',115,11,0],['drum',128,11,0],['boss',125,9,6],
        ['cage',138,10,0],['gate',148,8,0]
      ],
      lums: [
        [9,8,0],[10,8,0],[15,5,0],[16,5,1],[26,7,0],[27,7,0],[32,9,0],[44,6,0],[45,6,0],[52,3,1],[63,7,0],[64,7,0],
        [68,9,0],[80,6,0],[81,6,0],[87,3,1],[89,3,0],[101,7,0],[102,7,0],[103,7,0],[119,7,0],[120,7,0],[121,7,0],
        [124,7,0],[125,7,0],[126,7,0],[117,9,0],[122,9,1],[127,9,0]
      ]
    }
  ];

  function overlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  class RaymanWebSim {
    constructor(canvas, onExit) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.onExit = onExit || (() => {});
      this.atlasImg = null;
      this.atlasMeta = null;
      this.loaded = false;
      this.running = false;
      this.raf = null;
      this.lastTime = 0;
      this.acc = 0;
      this.keys = { left: false, right: false, up: false, down: false, ok: false, atk: false, back: false };
      this.prev = { left: false, right: false, up: false, down: false, ok: false, atk: false, back: false };
      this.bestTeensies = [0, 0, 0, 0];
      this.bestLums = [0, 0, 0, 0];
      this.bestMedal = [0, 0, 0, 0];
      this.mode = 'TITLE';
      this.hero = 0;
      this.world = 0;
      this.menuIdx = 0;
      this.tick = 0;
      this.loadAssets();
      this.loadLevel(0);
    }

    async loadAssets() {
      try {
        const metaResp = await fetch('assets/rayman/atlas.json?v=1');
        this.atlasMeta = await metaResp.json();
        const img = new Image();
        img.src = 'assets/rayman/atlas.png?v=1';
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; });
        this.atlasImg = img;
        this.loaded = true;
      } catch (e) {
        console.warn('[RaymanSim] Erreur chargement atlas:', e);
      }
    }

    start() {
      if (this.running) return;
      this.running = true;
      this.lastTime = performance.now();
      const loop = (now) => {
        if (!this.running) return;
        const dt = Math.min(80, now - this.lastTime);
        this.lastTime = now;
        this.acc += dt;
        while (this.acc >= 33) {
          this.step();
          this.acc -= 33;
        }
        this.render();
        this.raf = requestAnimationFrame(loop);
      };
      this.raf = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = null;
    }

    setKey(k, down) {
      if (k in this.keys) this.keys[k] = !!down;
    }

    loadLevel(wIdx) {
      this.world = ((wIdx % 4) + 4) % 4;
      const lv = LEVELS[this.world];
      this.tiles = Array.from({ length: LVL_H }, () => new Uint8Array(LVL_W));
      for (const [x, y, w, h, kind] of lv.rects) {
        for (let dy = 0; dy < h; dy++) {
          for (let dx = 0; dx < w; dx++) {
            const tx = x + dx, ty = y + dy;
            if (tx < LVL_W && ty < LVL_H) this.tiles[ty][tx] = kind === 1 ? (dy === 0 ? 1 : 2) : kind;
          }
        }
      }
      this.ents = lv.ents.map(([type, tx, ty, span], i) => {
        let bx = tx * 16, by = ty * 16;
        if (type === 'drum') by -= 4;
        if (type === 'checkpoint') by += 2;
        if (type === 'gate') by += 12;
        if (type === 'boss') by = 12 * 16 - 48;
        return {
          type, active: true, state: 0, dir: 0, timer: i * 11,
          x: bx, y: by, baseX: bx, baseY: by, vx: 0, vy: 0,
          minX: Math.max(0, (tx - span) * 16), maxX: (tx + span) * 16,
          hp: type === 'boss' ? 5 : 1
        };
      });
      this.lums = lv.lums.map(([tx, ty, kind], i) => ({
        active: true, kind, x: tx * 16 + 1, y: ty * 16 + 1, phase: i * 7
      }));
      this.cpX = lv.spawn[0] * 16;
      this.cpY = lv.spawn[1] * 16;
      this.cpLit = false;
      this.px = this.cpX; this.py = this.cpY;
      this.pvx = 0; this.pvy = 0;
      this.facing = 1; this.grounded = false; this.gliding = false;
      this.wallSlide = 0; this.crouching = false; this.pounding = false;
      this.coyote = 0; this.jumpBuf = 0; this.invuln = 0; this.hurtTimer = 0;
      this.hp = 3; this.maxHp = 3;
      this.atkTimer = 0; this.atkCd = 0; this.atkX = 0; this.atkY = 0; this.atkDir = 1; this.atkHitId = -1;
      this.camX = 0; this.lumsGot = 0; this.lumsTotal = lv.lums.length;
      this.teensiesGot = 0; this.coinsGot = 0; this.feverTimer = 0;
      this.hitstop = 0; this.shake = 0;
      this.bossActive = false; this.bossDead = false; this.bossHp = 5; this.shock = null;
      this.parts = []; this.pops = [];
      this.atmos = Array.from({ length: 18 }, (_, i) => ({
        x: (i * 29) % W, y: (i * 41) % H, spd: 1 + (i % 2), sz: 1 + (i % 2)
      }));
    }

    tileAt(tx, ty) {
      if (tx < 0 || tx >= LVL_W) return 4;
      if (ty < 0 || ty >= LVL_H) return 0;
      return this.tiles[ty][tx];
    }

    isSolid(t) { return t === 1 || t === 2 || t === 4; }

    burst(x, y, c1, c2, n) {
      for (let i = 0; i < n; i++) {
        if (this.parts.length >= 40) this.parts.shift();
        this.parts.push({ x, y, vx: (Math.random() - 0.5) * 5, vy: -Math.random() * 4 - 1, life: 14 + Math.random() * 12, sz: 2 + (i & 1), col: i & 1 ? c1 : c2 });
      }
    }

    popup(x, y, text, col) {
      if (this.pops.length >= 10) this.pops.shift();
      this.pops.push({ x, y, text, col, life: 36 });
    }

    damagePlayer(knockDir) {
      if (this.invuln > 0 || this.mode !== 'PLAY') return;
      this.hp--;
      this.invuln = 55; this.hurtTimer = 16; this.hitstop = 3; this.shake = 6;
      this.pounding = false; this.pvx = knockDir * 2.7; this.pvy = -4.9; this.grounded = false;
      this.burst(this.px + 14, this.py + 14, '#E8303C', '#FFF07C', 10);
      if (this.hp <= 0) { this.mode = 'GAMEOVER'; this.menuIdx = 0; }
    }

    hitEntity(idx, fromPound) {
      const e = this.ents[idx];
      if (!e || !e.active) return;
      if (e.type === 'cage' && e.state === 0) {
        e.state = 1; this.teensiesGot++; this.hitstop = 4; this.shake = 5;
        this.burst(e.x + 14, e.y + 14, '#FFD22A', '#52E8FF', 16);
        this.popup(e.x, e.y - 6, 'PTIZETRE!', '#52E8FF');
      } else if (e.type === 'crate') {
        e.active = false; this.lumsGot += 2; this.hitstop = 2; this.shake = 3;
        this.burst(e.x + 10, e.y + 10, '#BA7838', '#FFD22A', 10);
        this.popup(e.x, e.y - 4, '+2 LUM', '#FFD22A');
      } else if (['livid', 'darktoon', 'wasp'].includes(e.type) && e.state !== 2) {
        e.state = 2; e.timer = 26; e.vy = -4.7; e.vx = this.facing * 3.5;
        this.hitstop = 3; this.shake = 4;
        const b = this.feverTimer > 0 ? 4 : 2;
        this.lumsGot += b;
        this.burst(e.x + 12, e.y + 12, '#FFF07C', '#FFFFFF', 12);
        this.popup(e.x, e.y - 6, `+${b} KO!`, '#FFF07C');
        if (fromPound) this.pvy = -6.4;
      } else if (e.type === 'boss' && !this.bossDead && e.state !== 3) {
        e.hp--; this.bossHp = e.hp; e.state = 3; e.timer = 32; this.hitstop = 5; this.shake = 8;
        this.burst(e.x + 24, e.y + 20, '#E8303C', '#FFD22A', 16);
        this.popup(e.x + 10, e.y - 8, 'BAM!', '#FF8824');
        if (fromPound) this.pvy = -7.2;
        if (e.hp <= 0) {
          this.bossDead = true; e.active = false; this.shock = null; this.lumsGot += 10;
          this.burst(e.x + 24, e.y + 24, '#FFD22A', '#FF64D2', 24);
          this.popup(e.x, e.y, 'VICTOIRE!', '#FFD22A');
        }
      }
    }

    step() {
      const k = this.keys, p = this.prev;
      const pUp = k.up && !p.up, pDown = k.down && !p.down, pLeft = k.left && !p.left, pRight = k.right && !p.right;
      const pOk = k.ok && !p.ok, pAtk = k.atk && !p.atk, pBack = k.back && !p.back;
      this.tick++;

      // Atmosphere & VFX
      for (const a of this.atmos) {
        a.x -= a.spd; if (a.x < 0) a.x += W;
        a.y += this.world === 3 ? -1 : Math.round(Math.sin((this.tick + a.x) * 0.1) * 0.7);
        if (a.y < 0) a.y = H - 1; if (a.y >= H) a.y = 0;
      }
      for (const pt of this.parts) { pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.25; pt.life--; }
      this.parts = this.parts.filter(pt => pt.life > 0);
      for (const po of this.pops) { po.y -= 0.7; po.life--; }
      this.pops = this.pops.filter(po => po.life > 0);

      if (this.mode === 'TITLE') {
        this.camX = this.tick % 640;
        if (pUp) this.menuIdx = (this.menuIdx + 2) % 3;
        if (pDown) this.menuIdx = (this.menuIdx + 1) % 3;
        if (pOk || pAtk) {
          if (this.menuIdx === 0) { this.loadLevel(this.world); this.mode = 'PLAY'; }
          else if (this.menuIdx === 1) this.mode = 'HERO_SELECT';
          else this.mode = 'WORLD_SELECT';
        }
        if (pBack) { this.stop(); this.onExit(); return; }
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
        if (pOk || pAtk) { this.loadLevel(this.world); this.mode = 'PLAY'; }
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
        if (pOk || pAtk) { this.loadLevel((this.world + 1) % 4); this.mode = 'PLAY'; }
        if (pBack) this.mode = 'WORLD_SELECT';
      } else if (this.mode === 'GAMEOVER') {
        if (pOk || pAtk) {
          if (this.cpLit) { this.hp = 3; this.px = this.cpX; this.py = this.cpY; this.pvx = 0; this.pvy = 0; this.invuln = 60; this.bossActive = false; this.shock = null; this.mode = 'PLAY'; }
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

      const hs = HEROES[this.hero];
      if (pUp || pOk) this.jumpBuf = 6; else if (this.jumpBuf > 0) this.jumpBuf--;
      const jHold = k.up || k.ok;

      if (this.hurtTimer === 0) {
        const acc = this.grounded ? 0.74 : 0.56;
        let maxS = hs.maxSpeed;
        this.crouching = this.grounded && k.down;
        if (this.crouching) maxS *= 0.5;
        if (k.left) { this.pvx = Math.max(-maxS, this.pvx - acc); this.facing = -1; }
        else if (k.right) { this.pvx = Math.min(maxS, this.pvx + acc); this.facing = 1; }
        else {
          const dec = this.grounded ? 0.82 : 0.24;
          if (Math.abs(this.pvx) <= dec) this.pvx = 0; else this.pvx -= Math.sign(this.pvx) * dec;
        }
      }
      if (!this.grounded && pDown && !this.pounding && this.hurtTimer === 0) {
        this.pounding = true; this.gliding = false; this.pvy = 9.4; this.pvx /= 3;
      }
      if (pAtk && this.atkCd === 0 && this.hurtTimer === 0) {
        this.atkTimer = hs.atkFrames; this.atkCd = hs.atkFrames + 5; this.atkDir = this.facing; this.atkHitId = -1;
      }
      if (this.atkTimer > 0) {
        this.atkTimer--;
        const el = hs.atkFrames - this.atkTimer, half = hs.atkFrames / 2;
        const dist = el <= half ? (el * hs.atkRange) / half : (this.atkTimer * hs.atkRange) / half;
        this.atkX = this.px + 6 + this.atkDir * (10 + dist);
        this.atkY = this.py + 10;
      }
      if (this.grounded) this.coyote = 6; else if (this.coyote > 0) this.coyote--;
      if (this.jumpBuf > 0) {
        if (this.coyote > 0) {
          this.pvy = hs.jumpVel; this.grounded = false; this.coyote = 0; this.jumpBuf = 0; this.pounding = false;
          this.burst(this.px + 14, this.py + 28, '#FFFFFF', '#FFF07C', 5);
        } else if (this.wallSlide !== 0) {
          this.pvy = hs.jumpVel + 0.45; this.pvx = -this.wallSlide * (hs.maxSpeed + 0.45);
          this.facing = -this.wallSlide; this.wallSlide = 0; this.jumpBuf = 0;
          this.burst(this.px + 14, this.py + 16, '#FFFFFF', '#52E8FF', 6);
        }
      }
      if (!jHold && this.pvy < -2.9 && !this.pounding) this.pvy = -2.9;
      this.gliding = !this.grounded && !this.pounding && this.pvy > 0.47 && jHold;
      if (this.pounding) this.pvy = 9.4;
      else if (this.gliding) this.pvy = Math.min(hs.glideFall, this.pvy + 0.47);
      else this.pvy = Math.min(this.wallSlide !== 0 ? 2.0 : 8.4, this.pvy + 0.65);

      this.px = Math.max(0, this.px + this.pvx);
      if (this.world === 3 && this.bossActive && !this.bossDead) {
        this.px = Math.max(112 * 16, Math.min(130 * 16, this.px));
      }
      let bx = this.px + P_OFF_X, by = this.py + P_OFF_Y;
      this.wallSlide = 0;
      if (this.pvx > 0) {
        const tx = Math.floor((bx + P_W - 1) / TILE);
        if (this.isSolid(this.tileAt(tx, Math.floor(by / TILE))) || this.isSolid(this.tileAt(tx, Math.floor((by + P_H - 1) / TILE)))) {
          this.px = tx * TILE - P_OFF_X - P_W; this.pvx = 0; if (!this.grounded && k.right) this.wallSlide = 1;
        }
      } else if (this.pvx < 0) {
        const tx = Math.floor(bx / TILE);
        if (this.isSolid(this.tileAt(tx, Math.floor(by / TILE))) || this.isSolid(this.tileAt(tx, Math.floor((by + P_H - 1) / TILE)))) {
          this.px = (tx + 1) * TILE - P_OFF_X; this.pvx = 0; if (!this.grounded && k.left) this.wallSlide = -1;
        }
      }

      const oldBot = this.py + P_OFF_Y + P_H;
      this.py += this.pvy;
      bx = this.px + P_OFF_X; by = this.py + P_OFF_Y;
      const wasPound = this.pounding;
      this.grounded = false;
      if (this.pvy >= 0) {
        const ty = Math.floor((by + P_H) / TILE);
        const t0 = this.tileAt(Math.floor(bx / TILE), ty), t1 = this.tileAt(Math.floor((bx + P_W - 1) / TILE), ty);
        const hitSolid = this.isSolid(t0) || this.isSolid(t1);
        const hitPlat = (t0 === 3 || t1 === 3) && oldBot <= ty * TILE + 5;
        if (hitSolid || hitPlat) {
          this.py = ty * TILE - P_OFF_Y - P_H; this.pvy = 0; this.grounded = true; this.pounding = false; this.gliding = false;
          if (wasPound) { this.shake = 5; this.burst(bx + 8, ty * TILE, '#FFFFFF', '#FFF07C', 9); }
        }
      } else {
        const ty = Math.floor(by / TILE);
        if (this.isSolid(this.tileAt(Math.floor(bx / TILE), ty)) || this.isSolid(this.tileAt(Math.floor((bx + P_W - 1) / TILE), ty))) {
          this.py = (ty + 1) * TILE - P_OFF_Y; this.pvy = 0;
        }
      }
      if (this.py > H + 10) {
        this.px = this.cpX; this.py = this.cpY; this.pvx = 0; this.pvy = 0; this.invuln = 50; this.hp--;
        if (this.hp <= 0) { this.mode = 'GAMEOVER'; this.menuIdx = 0; return; }
      }
      bx = this.px + P_OFF_X; by = this.py + P_OFF_Y;

      for (const l of this.lums) {
        if (!l.active) continue;
        const ly = l.y + Math.sin((this.tick + l.phase) * 0.2) * 3;
        if (overlap(bx - 2, by - 2, P_W + 4, P_H + 4, l.x, ly, 14, 14)) {
          l.active = false;
          const g = l.kind ? 2 : (this.feverTimer > 0 ? 2 : 1);
          this.lumsGot += g;
          if (l.kind) { this.feverTimer = 150; this.popup(l.x - 6, ly - 6, 'FEVER X2!', '#FF64D2'); this.burst(l.x + 7, ly + 7, '#FF64D2', '#FFD22A', 12); }
          else { this.popup(l.x, ly - 4, '+' + g, '#FFF07C'); this.burst(l.x + 7, ly + 7, '#FFF07C', '#FFFFFF', 5); }
        }
      }

      if (this.shock) {
        this.shock.x += this.shock.vx;
        if (--this.shock.life <= 0) this.shock = null;
        else if (overlap(bx, by, P_W, P_H, this.shock.x, this.shock.y - 10, 14, 12)) this.damagePlayer(Math.sign(this.shock.vx) || 1);
      }

      for (let i = 0; i < this.ents.length; i++) {
        const e = this.ents[i]; if (!e.active) continue; e.timer++;
        if (this.atkTimer > 0 && this.atkHitId !== i && ['livid','darktoon','wasp','cage','crate','boss'].includes(e.type)) {
          const ew = e.type === 'boss' ? 44 : (e.type === 'cage' ? 28 : 22);
          if (overlap(this.atkX, this.atkY, 16, 14, e.x, e.y, ew, ew)) { this.atkHitId = i; this.hitEntity(i, false); continue; }
        }
        if (e.type === 'livid' || e.type === 'darktoon') {
          if (e.state === 2) { e.x += e.vx; e.y += e.vy; e.vy += 0.45; if (--e.timer <= 0) e.active = false; continue; }
          const spd = e.type === 'darktoon' ? 1.8 : 1.0;
          e.x += e.dir ? spd : -spd;
          if (e.x <= e.minX) { e.x = e.minX; e.dir = 1; } if (e.x >= e.maxX) { e.x = e.maxX; e.dir = 0; }
          if (overlap(bx, by, P_W, P_H, e.x + 3, e.y + 4, 18, 20)) {
            if ((this.pvy > 0.4 && by + P_H - 8 < e.y + 12) || this.pounding) { this.hitEntity(i, true); if (!this.pounding) this.pvy = -6.8; }
            else this.damagePlayer(bx < e.x ? -1 : 1);
          }
        } else if (e.type === 'wasp') {
          if (e.state === 2) { e.y += e.vy; e.vy += 0.5; if (--e.timer <= 0) e.active = false; continue; }
          e.x += e.dir ? 1.8 : -1.8;
          if (e.x <= e.minX) { e.x = e.minX; e.dir = 1; } if (e.x >= e.maxX) { e.x = e.maxX; e.dir = 0; }
          e.y = e.baseY + Math.sin(e.timer * 0.16) * 14;
          if (overlap(bx, by, P_W, P_H, e.x + 2, e.y + 3, 20, 14)) {
            if (this.pvy > 0.3 && by + P_H - 6 < e.y + 10) { this.hitEntity(i, true); this.pvy = -6.8; }
            else this.damagePlayer(bx < e.x ? -1 : 1);
          }
        } else if (e.type === 'cage' && e.state === 0) {
          if (overlap(bx, by, P_W, P_H, e.x, e.y, 28, 28)) this.hitEntity(i, this.pounding);
        } else if (e.type === 'drum') {
          if (e.state === 1 && e.timer > 10) e.state = 0;
          if (this.pvy >= 0 && overlap(bx, by + P_H - 8, P_W, 10, e.x, e.y, 32, 16)) {
            this.pvy = this.pounding ? -11.5 : -10.4; this.grounded = false; this.pounding = false; e.state = 1; e.timer = 0; this.shake = 2;
            this.burst(e.x + 16, e.y + 6, '#FFD22A', '#FFFFFF', 7);
          }
        } else if (e.type === 'checkpoint' && e.state === 0) {
          if (overlap(bx, by, P_W, P_H, e.x - 4, e.y - 8, 28, 38)) {
            e.state = 1; this.cpX = e.x - 4; this.cpY = e.y - 8; this.cpLit = true;
            this.burst(e.x + 10, e.y + 6, '#52E8FF', '#FFD22A', 14); this.popup(e.x - 10, e.y - 10, 'CHECKPOINT', '#52E8FF');
          }
        } else if (e.type === 'coin' && overlap(bx, by, P_W, P_H, e.x, e.y, 16, 16)) {
          e.active = false; this.coinsGot++; this.lumsGot += 5;
          this.burst(e.x + 8, e.y + 8, '#FFD22A', '#FFFFFF', 12); this.popup(e.x - 6, e.y - 6, 'PIECE +5!', '#FFD22A');
        } else if (e.type === 'heart' && overlap(bx, by, P_W, P_H, e.x, e.y, 14, 14)) {
          e.active = false; if (this.hp < this.maxHp) this.hp++; else this.lumsGot += 3;
          this.burst(e.x + 7, e.y + 7, '#E8303C', '#FFFFFF', 8); this.popup(e.x - 4, e.y - 6, '+1 VIE', '#E8303C');
        } else if (e.type === 'crate' && overlap(bx, by, P_W, P_H, e.x, e.y, 20, 20)) {
          if (this.pounding || this.atkTimer > 0) this.hitEntity(i, this.pounding);
          else this.px = bx < e.x ? e.x - P_OFF_X - P_W : e.x + 20 - P_OFF_X;
        } else if (e.type === 'gate' && (this.world !== 3 || this.bossDead) && overlap(bx, by, P_W, P_H, e.x + 6, e.y + 6, 32, 42)) {
          this.bestTeensies[this.world] = Math.max(this.bestTeensies[this.world], this.teensiesGot);
          this.bestLums[this.world] = Math.max(this.bestLums[this.world], this.lumsGot);
          const sc = this.teensiesGot * 25 + Math.floor(this.lumsGot * 100 / (this.lumsTotal || 1)) + this.coinsGot * 15;
          const m = sc >= 165 ? 4 : sc >= 120 ? 3 : sc >= 70 ? 2 : 1;
          this.bestMedal[this.world] = Math.max(this.bestMedal[this.world], m);
          this.mode = 'CLEAR'; return;
        } else if (e.type === 'boss' && !this.bossDead) {
          if (bx >= 113 * 16) this.bossActive = true;
          if (!this.bossActive) continue;
          if (e.state === 3 && e.timer > 32) { e.state = 0; e.timer = 0; }
          else if (e.state === 0) {
            e.dir = bx > e.x + 20 ? 1 : 0; e.x = Math.max(114 * 16, Math.min(128 * 16, e.x + (e.dir ? 1 : -1)));
            if (e.timer > 55) { e.state = 1; e.timer = 0; }
          } else if (e.state === 1 && e.timer > 24) {
            e.state = 2; e.timer = 0; this.shake = 7;
            this.shock = { x: e.x + (bx < e.x ? -4 : 38), vx: bx < e.x ? -4 : 4, y: 12 * 16, life: 48 };
            this.burst(e.x + 24, 12 * 16 - 2, '#FF8824', '#FFF07C', 10);
          } else if (e.state === 2 && e.timer > 22) { e.state = 0; e.timer = 0; }
          if (overlap(bx, by, P_W, P_H, e.x + 6, e.y + 8, 36, 38)) {
            if ((this.pvy > 0.4 && by + P_H - 10 < e.y + 18) || this.pounding) { this.hitEntity(i, true); this.pvy = -7.6; }
            else this.damagePlayer(bx < e.x + 24 ? -1 : 1);
          }
        }
      }

      let tCam = this.px - 108 + this.facing * 26;
      if (this.world === 3 && this.bossActive && !this.bossDead) tCam = 112 * 16;
      tCam = Math.max(0, Math.min(LVL_W * TILE - W, tCam));
      this.camX += (tCam - this.camX) * 0.25;
    }

    drawSpr(name, x, y, flipX) {
      if (!this.loaded) return;
      const m = this.atlasMeta.sprites[name]; if (!m) return;
      if (flipX) {
        this.ctx.save();
        this.ctx.translate(Math.round(x + m.w), Math.round(y));
        this.ctx.scale(-1, 1);
        this.ctx.drawImage(this.atlasImg, m.x, m.y, m.w, m.h, 0, 0, m.w, m.h);
        this.ctx.restore();
      } else {
        this.ctx.drawImage(this.atlasImg, m.x, m.y, m.w, m.h, Math.round(x), Math.round(y), m.w, m.h);
      }
    }

    drawText(txt, x, y, color, size, center) {
      const c = this.ctx;
      c.font = `bold ${size || 9}px monospace`;
      c.textAlign = center ? 'center' : 'left';
      c.fillStyle = '#1A1028';
      c.fillText(txt, Math.round(x) + 1, Math.round(y) + 1);
      c.fillStyle = color;
      c.fillText(txt, Math.round(x), Math.round(y));
    }

    drawBg(cam) {
      const c = this.ctx, lv = LEVELS[this.world];
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, lv.sky[0]); g.addColorStop(0.5, lv.sky[1]); g.addColorStop(1, lv.sky[2]);
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const [sx, sy, sc] = lv.sun;
      c.fillStyle = sc + '66'; c.beginPath(); c.arc(sx, sy, 26, 0, Math.PI * 2); c.fill();
      c.fillStyle = sc; c.beginPath(); c.arc(sx, sy, 17, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(sx, sy, 10, 0, Math.PI * 2); c.fill();

      const fOff = Math.floor(cam / 4) % 160;
      const mOff = Math.floor(cam / 2) % 160;
      for (let x = -fOff; x < W; x += 160) this.drawSpr(`bg_far_w${this.world}`, x, 126);
      for (let x = -mOff; x < W; x += 160) this.drawSpr(`bg_mid_w${this.world}`, x, 138);
      c.fillStyle = lv.particle;
      for (const a of this.atmos) c.fillRect(a.x, a.y, a.sz, a.sz);
    }

    render() {
      const c = this.ctx;
      const shx = this.shake > 0 ? Math.floor((Math.random() - 0.5) * this.shake * 2) : 0;
      const cam = Math.max(0, Math.floor(this.camX) + shx);
      this.drawBg(cam);

      if (this.mode === 'TITLE') {
        for (let tx = 0; tx < 21; tx++) {
          const sx = tx * 16 - (cam & 15);
          this.drawSpr(`tile_w${this.world}_0`, sx, 192);
          this.drawSpr(`tile_w${this.world}_1`, sx, 208);
          this.drawSpr(`tile_w${this.world}_1`, sx, 224);
        }
        const bob = Math.sin(this.tick * 0.25) * 6;
        this.drawSpr(`${HEROES[this.hero].id}_${(this.tick >> 2) & 1 ? 'glide1' : 'glide0'}`, 28, 128 + bob);
        this.drawSpr(`murfy_${(this.tick >> 1) & 1}`, 266, 92 - bob);
        this.drawSpr(`lum_y_${(this.tick >> 2) & 1}`, 244, 134 + bob * 0.5);
        this.drawSpr('cage_intact', 258, 158);
        this.drawText('RAYMAN', 160, 36, '#FFD22A', 28, true);
        this.drawText('LEGENDS', 160, 56, '#FF8824', 18, true);
        this.drawText('NUMWORKS EDITION', 160, 70, '#FFFFFF', 9, true);
        c.fillStyle = '#18122E'; c.fillRect(84, 86, 152, 86);
        c.strokeStyle = '#FFD22A'; c.lineWidth = 2; c.strokeRect(85, 87, 150, 84);
        ['JOUER', 'HEROS', 'MONDES'].forEach((lbl, i) => {
          const sel = this.menuIdx === i;
          if (sel) { c.fillStyle = '#783EC8'; c.fillRect(94, 96 + i * 24, 132, 18); }
          this.drawText(lbl, 160, 108 + i * 24, sel ? '#FFD22A' : '#FFFFFF', 10, true);
        });
        c.fillStyle = '#18122E'; c.fillRect(0, 198, W, 42);
        c.fillStyle = '#FFD22A'; c.fillRect(0, 198, W, 2);
        this.drawText('OK/ESPACE: JOUER  SHIFT/X: POING', 160, 214, '#FFFFFF', 9, true);
        this.drawText('FLECHES: BOUGER  BAS: ECRASE', 160, 228, '#FFF07C', 9, true);
        return;
      }

      if (this.mode === 'HERO_SELECT') {
        this.drawText('CHOISIS TON HEROS', 160, 28, '#FFD22A', 16, true);
        HEROES.forEach((h, i) => {
          const cx = 14 + i * 74, sel = this.hero === i;
          c.fillStyle = sel ? '#2E2052' : '#18122E'; c.fillRect(cx, 48, 68, 84);
          c.strokeStyle = sel ? '#FFD22A' : '#8C96AF'; c.lineWidth = 2; c.strokeRect(cx + 1, 49, 66, 82);
          const pose = sel ? ((this.tick >> 2) & 1 ? 'glide1' : 'glide0') : 'idle0';
          this.drawSpr(`${h.id}_${pose}`, cx + 20, 62);
          this.drawText(h.name, cx + 34, 118, sel ? '#FFD22A' : '#FFFFFF', 8, true);
        });
        const h = HEROES[this.hero];
        c.fillStyle = '#18122E'; c.fillRect(24, 144, 272, 66);
        c.strokeStyle = h.accent; c.lineWidth = 2; c.strokeRect(25, 145, 270, 64);
        this.drawText(h.name, 36, 158, '#FFD22A', 10, false);
        this.drawText(h.perk, 160, 158, '#52E8FF', 10, false);
        ['VIT','SAUT','ATQ','VOL'].forEach((lbl, s) => {
          const lx = 36 + (s & 1) * 134, ly = 178 + (s >> 1) * 16;
          this.drawText(lbl, lx, ly, '#FFFFFF', 9, false);
          for (let b = 0; b < 5; b++) { c.fillStyle = b < h.stats[s] ? h.accent : '#2E2052'; c.fillRect(lx + 34 + b * 14, ly - 7, 11, 7); }
        });
        this.drawText('< / > CHANGER   OK: JOUER   ESC: RETOUR', 160, 228, '#FFF07C', 9, true);
        return;
      }

      if (this.mode === 'WORLD_SELECT') {
        const lv = LEVELS[this.world];
        this.drawText('CHOISIS UN MONDE', 160, 28, '#FFD22A', 16, true);
        c.fillStyle = '#18122E'; c.fillRect(28, 52, 264, 134);
        c.strokeStyle = '#FFD22A'; c.lineWidth = 2; c.strokeRect(29, 53, 262, 132);
        this.drawText(lv.code, 160, 78, '#52E8FF', 14, true);
        this.drawText(lv.name, 160, 102, '#FFD22A', 15, true);
        this.drawSpr(`gate_${(this.tick >> 3) & 1}`, 138, 112);
        this.drawText(`PTZ: ${this.bestTeensies[this.world]}/3   LUM: ${this.bestLums[this.world]}`, 160, 176, '#FFFFFF', 9, true);
        this.drawText('< MONDE >   OK: JOUER   ESC: RETOUR', 160, 222, '#FFF07C', 9, true);
        return;
      }

      // Gameplay tiles
      const tx0 = Math.max(0, Math.floor(cam / TILE));
      const tx1 = Math.min(LVL_W - 1, Math.floor((cam + W) / TILE) + 1);
      for (let ty = 0; ty < LVL_H; ty++) {
        for (let tx = tx0; tx <= tx1; tx++) {
          const tk = this.tiles[ty][tx];
          if (tk > 0) this.drawSpr(`tile_w${this.world}_${tk - 1}`, tx * TILE - cam, ty * TILE);
        }
      }
      // Lums
      for (const l of this.lums) {
        if (!l.active) continue;
        const sx = l.x - cam; if (sx < -16 || sx > W) continue;
        this.drawSpr(`${l.kind ? 'lum_p' : 'lum_y'}_${(this.tick >> 2) & 1}`, sx, l.y + Math.sin((this.tick + l.phase) * 0.2) * 3);
      }
      // Entities
      for (const e of this.ents) {
        if (!e.active) continue;
        const sx = e.x - cam; if (sx < -52 || sx > W + 4) continue;
        if (e.type === 'livid') this.drawSpr(e.state === 2 ? 'livid_ko' : `livid_${(e.timer >> 3) & 1}`, sx, e.y, e.dir === 1);
        else if (e.type === 'darktoon') this.drawSpr(`darktoon_${(e.timer >> 2) & 1}`, sx, e.y + 4);
        else if (e.type === 'wasp') this.drawSpr(`wasp_${(e.timer >> 1) & 1}`, sx, e.y, e.dir === 1);
        else if (e.type === 'cage') {
          this.drawSpr(e.state === 0 ? 'cage_intact' : 'cage_broken', sx, e.y);
          if (e.state === 1) this.drawSpr(`teensy_free_${(this.tick >> 2) & 1}`, sx + 5, e.y - 4 + Math.sin(this.tick * 0.3) * 3);
        }
        else if (e.type === 'drum') this.drawSpr(`drum_w${this.world}_${e.state ? 1 : 0}`, sx, e.y);
        else if (e.type === 'checkpoint') this.drawSpr(`checkpoint_${e.state ? 1 : 0}`, sx, e.y);
        else if (e.type === 'coin') this.drawSpr(`coin_${(this.tick >> 3) & 1}`, sx, e.y + Math.sin((this.tick + e.x) * 0.1) * 2);
        else if (e.type === 'heart') this.drawSpr('heart', sx, e.y + Math.sin(this.tick * 0.2) * 2);
        else if (e.type === 'crate') this.drawSpr('crate', sx, e.y);
        else if (e.type === 'gate') this.drawSpr((this.world !== 3 || this.bossDead) ? `gate_${(this.tick >> 3) & 1}` : 'gate_0', sx, e.y);
        else if (e.type === 'murfy') this.drawSpr(`murfy_${(this.tick >> 1) & 1}`, sx, e.y + Math.sin(this.tick * 0.25) * 6);
        else if (e.type === 'boss') {
          const fn = e.state === 1 ? 'telegraph' : e.state === 2 ? 'slam' : e.state === 3 ? 'hurt' : 'idle';
          this.drawSpr(`boss_${fn}`, sx, e.y, e.dir === 1);
        }
      }
      if (this.shock) {
        c.fillStyle = '#FF8824'; c.fillRect(this.shock.x - cam, this.shock.y - 10, 14, 10);
        c.fillStyle = '#FFF07C'; c.fillRect(this.shock.x - cam + 2, this.shock.y - 8, 10, 6);
      }
      // Player + attack
      if (this.invuln === 0 || ((this.invuln >> 1) & 1)) {
        const hs = HEROES[this.hero];
        let pose = 'idle0';
        if (this.hurtTimer > 0) pose = 'hurt';
        else if (this.atkTimer > 0) pose = 'punch';
        else if (this.gliding) pose = (this.tick >> 1) & 1 ? 'glide1' : 'glide0';
        else if (!this.grounded) pose = this.pvy < 0 ? 'jump' : 'fall';
        else if (this.crouching) pose = 'crouch';
        else if (Math.abs(this.pvx) > 0.6) pose = 'run' + ((this.tick >> 1) & 3);
        else pose = (this.tick >> 3) & 1 ? 'idle1' : 'idle0';
        this.drawSpr(`${hs.id}_${pose}`, this.px - cam, this.py, this.facing < 0);
      }
      if (this.atkTimer > 0) this.drawSpr(HEROES[this.hero].atkSpr, this.atkX - cam, this.atkY, this.atkDir < 0);

      for (const pt of this.parts) { c.fillStyle = pt.col; c.fillRect(Math.round(pt.x - cam), Math.round(pt.y), pt.sz, pt.sz); }
      for (const po of this.pops) this.drawText(po.text, po.x - cam, po.y, po.col, 8, false);

      // HUD
      c.fillStyle = '#18122E'; c.fillRect(0, 0, W, 18);
      c.fillStyle = '#FFD22A'; c.fillRect(0, 18, W, 2);
      for (let i = 0; i < this.maxHp; i++) {
        if (i < this.hp) this.drawSpr('heart', 4 + i * 15, 2);
        else { c.fillStyle = '#2E2052'; c.fillRect(7 + i * 15, 6, 8, 6); }
      }
      this.drawText(LEVELS[this.world].code, 54, 13, '#52E8FF', 9, false);
      this.drawSpr('lum_y_0', 84, 2);
      this.drawText(String(this.lumsGot).padStart(2, '0'), 101, 13, this.feverTimer > 0 ? '#FF64D2' : '#FFF07C', 9, false);
      this.drawText(`PTZ:${this.teensiesGot}/3`, 132, 13, '#52E8FF', 9, false);
      this.drawSpr('coin_0', 188, 1);
      this.drawText(String(this.coinsGot), 206, 13, '#FFD22A', 9, false);
      this.drawText(HEROES[this.hero].name, 236, 13, HEROES[this.hero].accent, 9, false);

      if (this.bossActive && !this.bossDead) {
        c.fillStyle = '#18122E'; c.fillRect(60, 214, 200, 18);
        c.strokeStyle = '#FFD22A'; c.lineWidth = 2; c.strokeRect(61, 215, 198, 16);
        this.drawText('ROI CRAPAUD', 68, 226, '#FFD22A', 8, false);
        c.fillStyle = '#2E2052'; c.fillRect(138, 219, 114, 8);
        const bw = Math.max(0, Math.round(this.bossHp * 114 / 5));
        c.fillStyle = '#E8303C'; c.fillRect(138, 219, bw, 8);
        c.fillStyle = '#FF8824'; c.fillRect(138, 219, bw, 3);
      }

      if (this.mode === 'PAUSE') {
        c.fillStyle = 'rgba(24,18,46,0.92)'; c.fillRect(76, 54, 168, 128);
        c.strokeStyle = '#FFD22A'; c.lineWidth = 2; c.strokeRect(77, 55, 166, 126);
        this.drawText('PAUSE', 160, 78, '#FFD22A', 14, true);
        ['REPRENDRE', 'RECOMMENCER', 'MENU'].forEach((lbl, i) => {
          const sel = this.menuIdx === i;
          if (sel) { c.fillStyle = '#783EC8'; c.fillRect(88, 93 + i * 24, 144, 18); }
          this.drawText(lbl, 160, 105 + i * 24, sel ? '#FFD22A' : '#FFFFFF', 10, true);
        });
      } else if (this.mode === 'CLEAR') {
        c.fillStyle = 'rgba(24,18,46,0.95)'; c.fillRect(40, 36, 240, 166);
        c.strokeStyle = '#FFD22A'; c.lineWidth = 2; c.strokeRect(41, 37, 238, 164);
        this.drawText('NIVEAU TERMINE !', 160, 62, '#FFD22A', 14, true);
        this.drawText(`LUMS : ${this.lumsGot} / ${this.lumsTotal}`, 160, 92, '#FFF07C', 10, true);
        this.drawText(`PTIZETRES : ${this.teensiesGot} / 3`, 160, 112, '#52E8FF', 10, true);
        const m = this.bestMedal[this.world];
        const mn = m >= 4 ? 'DIAMANT' : m === 3 ? 'OR' : m === 2 ? 'ARGENT' : 'BRONZE';
        this.drawText(`MEDAILLE : ${mn}`, 160, 134, m >= 4 ? '#52E8FF' : '#FFD22A', 11, true);
        this.drawText('OK : MONDE SUIVANT', 160, 166, '#52D63A', 9, true);
        this.drawText('ESC : CHOIX MONDES', 160, 184, '#FFFFFF', 9, true);
      } else if (this.mode === 'GAMEOVER') {
        c.fillStyle = 'rgba(24,18,46,0.95)'; c.fillRect(56, 62, 208, 114);
        c.strokeStyle = '#E8303C'; c.lineWidth = 2; c.strokeRect(57, 63, 206, 112);
        this.drawText('PERDU !', 160, 90, '#E8303C', 16, true);
        this.drawText(this.cpLit ? 'OK : CHECKPOINT' : 'OK : RECOMMENCER', 160, 126, '#FFD22A', 10, true);
        this.drawText('ESC : MENU', 160, 148, '#FFFFFF', 9, true);
      }
    }
  }

  window.RaymanWebSim = RaymanWebSim;
})();
