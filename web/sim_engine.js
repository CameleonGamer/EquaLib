/**
 * EquaLib Interactive Virtual NumWorks Simulator
 * Moteur de simulation en direct des jeux et applications pour le web
 */
function safeStorageGet(key, def = null) {
  try {
    if (typeof localStorage !== 'undefined') {
      const v = localStorage.getItem(key);
      return v !== null ? v : def;
    }
  } catch (_) {}
  return def;
}

function safeStorageSet(key, val) {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, val);
    }
  } catch (_) {}
}

const SIM_GAME_ICON_URL_MAP = {
  comm_mariokart: 'assets/icons/mariokart.png',
  mariokart: 'assets/icons/mariokart.png',
  comm_flappy: 'assets/icons/flappy.png',
  flappy: 'assets/icons/flappy.png',
  comm_2048: 'assets/icons/2048.png',
  2048: 'assets/icons/2048.png',
  comm_snake: 'assets/icons/snake.png',
  snake: 'assets/icons/snake.png',
  comm_tetris: 'assets/icons/tetris.png',
  tetris: 'assets/icons/tetris.png',
  comm_minesweeper: 'assets/icons/minesweeper.png',
  minesweeper: 'assets/icons/minesweeper.png',
  demineur: 'assets/icons/minesweeper.png',
  dino: 'assets/icons/dino.png',
  comm_dino: 'assets/icons/dino.png',
  space_invaders: 'assets/icons/space_invaders.png',
  comm_space_invaders: 'assets/icons/space_invaders.png',
  breakout: 'assets/icons/breakout.png',
  comm_breakout: 'assets/icons/breakout.png',
  puissance4: 'assets/icons/puissance4.png',
  comm_puissance4: 'assets/icons/puissance4.png',
  morpion: 'assets/icons/morpion.png',
  comm_morpion: 'assets/icons/morpion.png',
  fnaf: 'assets/icons/fnaf.png',
  comm_fnaf: 'assets/icons/fnaf.png'
};

function getSimAppIconUrl(app) {
  if (!app) return null;
  if (app.icon_url) return app.icon_url;
  if (app.id && SIM_GAME_ICON_URL_MAP[app.id]) return SIM_GAME_ICON_URL_MAP[app.id];
  const idL = (app.id || '').toLowerCase();
  for (const [k, v] of Object.entries(SIM_GAME_ICON_URL_MAP)) {
    if (idL.includes(k)) return v;
  }
  return null;
}

class NumWorksSimulator {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
    this.screen = document.getElementById('sim-screen');
    this.topbar = document.getElementById('sim-topbar');
    this.title = document.getElementById('sim-title');
    this.led = document.getElementById('sim-led');
    this.content = document.getElementById('sim-content');

    this.selectedIndex = 0;
    this.currentView = 'MENU';
    window.simulator = this;

    this.apps = [
      { id: 'mariokart', name: '1. Mario Kart', cat: 'Arcade', type: 'MARIO', icon: '🏎️', icon_url: 'assets/icons/mariokart.png' },
      { id: 'periodique', name: '2. Tableau Périodique', cat: 'Chimie', type: 'PERIODIC', icon: '🧪' },
      { id: 'fiches', name: '3. Fiches de Cours', cat: 'Révision', type: 'COURSES', icon: '📚' },
      { id: 'flappy', name: '4. Flappy Bird', cat: 'Arcade', type: 'FLAPPY', icon: '🐦', icon_url: 'assets/icons/flappy.png' },
      { id: '2048', name: '5. 2048 Ultimate', cat: 'Arcade', type: '2048', icon: '🔢', icon_url: 'assets/icons/2048.png' },
      { id: 'snake', name: '6. Snake Classic', cat: 'Arcade', type: 'SNAKE', icon: '🐍', icon_url: 'assets/icons/snake.png' },
      { id: 'tetris', name: '7. Tetris Master', cat: 'Puzzle', type: 'GENERIC', icon: '🧱', icon_url: 'assets/icons/tetris.png' },
      { id: 'demineur', name: '8. Démineur', cat: 'Logique', type: 'GENERIC', icon: '💣', icon_url: 'assets/icons/minesweeper.png' },
      { id: 'pong', name: '9. Pong Retro', cat: 'Arcade', type: 'PONG', icon: '🏓' },
      { id: 'dino', name: '10. Chrome Dino', cat: 'Arcade', type: 'DINO', icon: '🦖', icon_url: 'assets/icons/dino.png' },
      { id: 'space_invaders', name: '11. Space Invaders', cat: 'Arcade', type: 'SPACE_INVADERS', icon: '👾', icon_url: 'assets/icons/space_invaders.png' },
      { id: 'breakout', name: '12. Casse-Briques', cat: 'Arcade', type: 'BREAKOUT', icon: '🧱', icon_url: 'assets/icons/breakout.png' },
      { id: 'puissance4', name: '13. Puissance 4', cat: 'Tactique', type: 'PUISSANCE4', icon: '🟡', icon_url: 'assets/icons/puissance4.png' },
      { id: 'morpion', name: '14. Morpion (Tic-Tac-Toe)', cat: 'Tactique', type: 'MORPION', icon: '❌', icon_url: 'assets/icons/morpion.png' },
      { id: 'fnaf', name: '15. Five Nights at Freddy\'s', cat: 'Horreur', type: 'FNAF', icon: '🐻', icon_url: 'assets/icons/fnaf.png' },
      { id: 'rayman', name: '16. Rayman Legends', cat: 'Plateforme', type: 'RAYMAN', icon: '🌀', icon_url: 'assets/icons/rayman.png' },
      { id: 'settings', name: '17. Paramètres & Thèmes', cat: 'Options', type: 'SETTINGS', icon: '⚙️' }
    ];

    let savedSettings = null;
    try {
      const raw = safeStorageGet('equalib_user_settings');
      if (raw) savedSettings = JSON.parse(raw);
    } catch (_) {}

    this.displayMode = (savedSettings && savedSettings.displayMode) || (window.userSettings && window.userSettings.displayMode) || 'gallery';
    this.theme = (savedSettings && savedSettings.theme) || safeStorageGet('equalib_theme') || (window.userSettings && window.userSettings.theme) || 'default';
    this.showTooltips = (savedSettings && savedSettings.showTooltips !== undefined) ? savedSettings.showTooltips : ((window.userSettings && window.userSettings.showTooltips !== undefined) ? window.userSettings.showTooltips : true);
    this.glassMode = (savedSettings && savedSettings.glassMode !== undefined) ? savedSettings.glassMode : ((window.userSettings && window.userSettings.glassMode !== undefined) ? window.userSettings.glassMode : true);
    this.smoothCorners = (savedSettings && savedSettings.smoothCorners !== undefined) ? savedSettings.smoothCorners : ((window.userSettings && window.userSettings.smoothCorners !== undefined) ? window.userSettings.smoothCorners : true);
    this.animateWallpaper = (savedSettings && savedSettings.animateWallpaper !== undefined) ? savedSettings.animateWallpaper : ((window.userSettings && window.userSettings.animateWallpaper !== undefined) ? window.userSettings.animateWallpaper : (safeStorageGet('equalib_animate_wallpaper') !== 'false'));
    this.settingsSubIndex = 0;

    this.gameLoopId = null;
    this.init();
  }

  saveCurrentSettings() {
    try {
      const cfg = {
        displayMode: this.displayMode,
        theme: this.theme,
        showTooltips: this.showTooltips,
        glassMode: this.glassMode,
        smoothCorners: this.smoothCorners,
        animateWallpaper: this.animateWallpaper
      };
      safeStorageSet('equalib_user_settings', JSON.stringify(cfg));
      safeStorageSet('equalib_theme', this.theme);
      safeStorageSet('equalib_animate_wallpaper', this.animateWallpaper ? 'true' : 'false');
      if (window.userSettings) {
        window.userSettings.displayMode = this.displayMode;
        window.userSettings.theme = this.theme;
        window.userSettings.showTooltips = this.showTooltips;
        window.userSettings.glassMode = this.glassMode;
        window.userSettings.smoothCorners = this.smoothCorners;
        window.userSettings.animateWallpaper = this.animateWallpaper;
      }
    } catch (_) {}
  }

  init() {
    this.renderMenu();
    this.bindControls();
    this.bindTouchGestures();
  }

  bindTouchGestures() {
    let startX = 0;
    let startY = 0;
    let isMouseDown = false;
    if (!this.content) return;

    this.content.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches[0]) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }
    }, { passive: true });

    this.content.addEventListener('touchend', (e) => {
      if (!e.changedTouches || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      this.triggerSwipe(dx, dy);
    }, { passive: true });

    this.content.addEventListener('mousedown', (e) => {
      isMouseDown = true;
      startX = e.clientX;
      startY = e.clientY;
    });

    this.content.addEventListener('mouseup', (e) => {
      if (!isMouseDown) return;
      isMouseDown = false;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      this.triggerSwipe(dx, dy);
    });
  }

  triggerSwipe(dx, dy) {
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    if (Math.max(absX, absY) > 20) {
      if (absX > absY) {
        if (dx > 0) this.handleInput('RIGHT');
        else this.handleInput('LEFT');
      } else {
        if (dy > 0) this.handleInput('DOWN');
        else this.handleInput('UP');
      }
    }
  }

  bindControls() {
    window.addEventListener('keydown', (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      const keyL = (e.key || '').toLowerCase();

      if (this.currentView === 'MENU') {
        if (e.key === 'ArrowUp' || keyL === 'z' || keyL === 'w') { e.preventDefault(); this.handleInput('UP'); }
        else if (e.key === 'ArrowDown' || keyL === 's') { e.preventDefault(); this.handleInput('DOWN'); }
        else if (e.key === 'ArrowLeft' || keyL === 'q' || keyL === 'a') { e.preventDefault(); this.handleInput('LEFT'); }
        else if (e.key === 'ArrowRight' || keyL === 'd') { e.preventDefault(); this.handleInput('RIGHT'); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.launchSelected(); }
        else if (keyL === 't' || keyL === 'p') { e.preventDefault(); this.launchApp('SETTINGS'); }
      } else if (this.currentView === 'SETTINGS') {
        if (e.key === 'ArrowUp' || keyL === 'z' || keyL === 'w') { e.preventDefault(); this.settingsMove(-1); }
        else if (e.key === 'ArrowDown' || keyL === 's') { e.preventDefault(); this.settingsMove(1); }
        else if (e.key === 'ArrowLeft' || keyL === 'q' || keyL === 'a') { e.preventDefault(); this.settingsChange(-1); }
        else if (e.key === 'ArrowRight' || keyL === 'd') { e.preventDefault(); this.settingsChange(1); }
        else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape' || e.key === 'Backspace') {
          e.preventDefault();
          this.returnToMenu();
        }
      } else if (this.currentView === 'FLAPPY') {
        if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter' || keyL === 'z' || keyL === 'w') {
          e.preventDefault();
          this.flappyFlap();
        } else if (e.key === 'Escape' || e.key === 'Backspace') {
          e.preventDefault();
          this.returnToMenu();
        }
      } else if (this.currentView === 'SNAKE') {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) || ['z','s','q','d','w','a'].includes(keyL)) {
          e.preventDefault();
          let dir = e.key;
          if (keyL === 'z' || keyL === 'w') dir = 'ArrowUp';
          else if (keyL === 's') dir = 'ArrowDown';
          else if (keyL === 'q' || keyL === 'a') dir = 'ArrowLeft';
          else if (keyL === 'd') dir = 'ArrowRight';
          this.snakeChangeDir(dir);
        } else if (e.key === 'Escape' || e.key === 'Backspace') {
          e.preventDefault();
          this.returnToMenu();
        }
      } else if (this.currentView === '2048') {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', '8', '2', '4', '6'].includes(e.key) || ['z','s','q','d','w','a'].includes(keyL)) {
          e.preventDefault();
          let dir = 'UP';
          if (e.key === 'ArrowUp' || e.key === '8' || keyL === 'z' || keyL === 'w') dir = 'UP';
          else if (e.key === 'ArrowDown' || e.key === '2' || keyL === 's') dir = 'DOWN';
          else if (e.key === 'ArrowLeft' || e.key === '4' || keyL === 'q' || keyL === 'a') dir = 'LEFT';
          else if (e.key === 'ArrowRight' || e.key === '6' || keyL === 'd') dir = 'RIGHT';
          this.slide2048(dir);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.restart2048?.();
        } else if (e.key === 'Escape' || e.key === 'Backspace') {
          e.preventDefault();
          this.returnToMenu();
        }
      } else if (this.currentView === 'PONG') {
        if (this.pongIsGameOver?.()) {
          if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.pongRestart?.(); return; }
          else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.returnToMenu(); return; }
        }
        if (e.key === 'ArrowUp' || keyL === 'z' || keyL === 'w' || e.key === '8') { e.preventDefault(); this.pongMove(-1); }
        else if (e.key === 'ArrowDown' || keyL === 's' || e.key === '2') { e.preventDefault(); this.pongMove(1); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.pongRestart?.(); }
        else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.returnToMenu(); }
      } else if (this.currentView === 'DINO') {
        if (this.dinoIsGameOver?.()) {
          if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === '8' || keyL === 'z' || keyL === 'w') {
            e.preventDefault();
            this.dinoJump?.();
            return;
          } else if (e.key === 'Escape' || e.key === 'Backspace') {
            e.preventDefault();
            this.returnToMenu();
            return;
          }
        }
        if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === '8' || keyL === 'z' || keyL === 'w') { e.preventDefault(); this.dinoJump?.(); }
        else if (e.key === 'ArrowDown' || e.key === '2' || keyL === 's') { e.preventDefault(); this.dinoDuck?.(true); }
        else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.returnToMenu(); }
      } else if (this.currentView === 'SPACE_INVADERS') {
        if (this.invadersIsGameOver?.()) {
          if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp' || keyL === 'z' || keyL === 'w') {
            e.preventDefault();
            this.invadersRestart?.();
            return;
          } else if (e.key === 'Escape' || e.key === 'Backspace') {
            e.preventDefault();
            this.returnToMenu();
            return;
          }
        }
        if (e.key === 'ArrowLeft' || e.key === '4' || keyL === 'q' || keyL === 'a') { e.preventDefault(); this.invadersMove?.(-1); }
        else if (e.key === 'ArrowRight' || e.key === '6' || keyL === 'd') { e.preventDefault(); this.invadersMove?.(1); }
        else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp' || keyL === 'z' || keyL === 'w') { e.preventDefault(); this.invadersShoot?.(); }
        else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.returnToMenu(); }
      } else if (this.currentView === 'BREAKOUT') {
        if (this.breakoutIsGameOver?.()) {
          if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp' || keyL === 'z' || keyL === 'w') {
            e.preventDefault();
            this.breakoutRestart?.();
            return;
          } else if (e.key === 'Escape' || e.key === 'Backspace') {
            e.preventDefault();
            this.returnToMenu();
            return;
          }
        }
        if (e.key === 'ArrowLeft' || e.key === '4' || keyL === 'q' || keyL === 'a') { e.preventDefault(); this.breakoutMove?.(-1); }
        else if (e.key === 'ArrowRight' || e.key === '6' || keyL === 'd') { e.preventDefault(); this.breakoutMove?.(1); }
        else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp' || keyL === 'z' || keyL === 'w') { e.preventDefault(); this.breakoutLaunch?.(); }
        else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.returnToMenu(); }
      } else if (this.currentView === 'PUISSANCE4') {
        if (this.p4IsGameOver?.()) {
          if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown' || keyL === 's' || ['1', '2', '3', '4', '5', '6', '7'].includes(e.key)) {
            e.preventDefault();
            this.p4Restart?.();
            return;
          } else if (e.key === 'Escape' || e.key === 'Backspace') {
            e.preventDefault();
            this.returnToMenu();
            return;
          }
        }
        if (['1', '2', '3', '4', '5', '6', '7'].includes(e.key)) {
          e.preventDefault();
          this.p4DropCol?.(parseInt(e.key, 10) - 1);
        } else if (e.key === 'ArrowLeft' || keyL === 'q' || keyL === 'a') { e.preventDefault(); this.p4Move?.(-1); }
        else if (e.key === 'ArrowRight' || keyL === 'd') { e.preventDefault(); this.p4Move?.(1); }
        else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown' || keyL === 's') { e.preventDefault(); this.p4Drop?.(); }
        else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.returnToMenu(); }
      } else if (this.currentView === 'MORPION') {
        if (this.morpionIsGameOver?.()) {
          if (e.key === ' ' || e.key === 'Enter' || ['1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(e.key)) {
            e.preventDefault();
            this.morpionRestart?.();
            return;
          } else if (e.key === 'Escape' || e.key === 'Backspace') {
            e.preventDefault();
            this.returnToMenu();
            return;
          }
        }
        if (['1', '2', '3', '4', '5', '6', '7', '8', '9'].includes(e.key)) {
          e.preventDefault();
          const n = parseInt(e.key, 10) - 1;
          this.morpionPlayCell?.(Math.floor(n / 3), n % 3);
        } else if (e.key === 'ArrowLeft' || keyL === 'q' || keyL === 'a') { e.preventDefault(); this.morpionMove?.(0, -1); }
        else if (e.key === 'ArrowRight' || keyL === 'd') { e.preventDefault(); this.morpionMove?.(0, 1); }
        else if (e.key === 'ArrowUp' || keyL === 'z' || keyL === 'w') { e.preventDefault(); this.morpionMove?.(-1, 0); }
        else if (e.key === 'ArrowDown' || keyL === 's') { e.preventDefault(); this.morpionMove?.(1, 0); }
        else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.morpionPlace?.(); }
        else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.returnToMenu(); }
      } else if (this.currentView === 'FNAF') {
        if (this.fnafIsGameOver?.()) {
          if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.fnafRestart?.(); return; }
          else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.returnToMenu(); return; }
        }
        if (e.key === 'ArrowLeft' || keyL === 'q' || keyL === 'a') { e.preventDefault(); this.fnafPan?.(-1); }
        else if (e.key === 'ArrowRight' || keyL === 'd') { e.preventDefault(); this.fnafPan?.(1); }
        else if (e.key === 'ArrowUp' || keyL === 'z' || keyL === 'w') { e.preventDefault(); this.fnafToggleMonitor?.(); }
        else if (e.key === 'ArrowDown' || keyL === 's') { e.preventDefault(); this.fnafPan?.(0); }
        else if (['1','2','3','4','5','6','7','8','9','0'].includes(e.key)) { e.preventDefault(); this.fnafKey?.(e.key); }
        else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.fnafInteract?.(); }
        else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.returnToMenu(); }
      } else if (this.currentView === 'COURSES') {
        if (e.key === 'ArrowRight' || keyL === 'd') { e.preventDefault(); this.nextCoursePage(1); }
        else if (e.key === 'ArrowLeft' || keyL === 'q' || keyL === 'a') { e.preventDefault(); this.nextCoursePage(-1); }
        else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.returnToMenu(); }
      } else if (this.currentView === 'MARIO') {
        if (e.key === 'ArrowLeft' || keyL === 'q' || keyL === 'a') { e.preventDefault(); this.marioSteer?.(-1); }
        else if (e.key === 'ArrowRight' || keyL === 'd') { e.preventDefault(); this.marioSteer?.(1); }
        else if (e.key === 'ArrowUp' || keyL === 'z' || keyL === 'w') { e.preventDefault(); this.marioAccel?.(true); }
        else if (e.key === 'ArrowDown' || keyL === 's') { e.preventDefault(); this.marioBrake?.(true); }
        else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.marioAction?.(); }
        else if (e.key === 'Shift' || e.key === '9') { e.preventDefault(); this.marioHop?.(); }
        else if (e.key === '*' || e.key === '+' || keyL === 'x') { e.preventDefault(); this.marioUseItem?.(); }
        else if (keyL === 'm' || keyL === 'v') { e.preventDefault(); this.marioToggleMinimap?.(); }
        else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.returnToMenu(); }
      } else if (this.currentView === 'RAYMAN' && this.raymanSim) {
        if (e.key === 'ArrowLeft' || keyL === 'q' || keyL === 'a') { e.preventDefault(); this.raymanSim.setKey('left', true); }
        else if (e.key === 'ArrowRight' || keyL === 'd') { e.preventDefault(); this.raymanSim.setKey('right', true); }
        else if (e.key === 'ArrowUp' || keyL === 'w' || keyL === 'z') { e.preventDefault(); this.raymanSim.setKey('up', true); }
        else if (e.key === 'ArrowDown' || keyL === 's') { e.preventDefault(); this.raymanSim.setKey('down', true); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.raymanSim.setKey('ok', true); }
        else if (e.key === 'Shift' || keyL === 'x' || keyL === 'v') { e.preventDefault(); this.raymanSim.setKey('atk', true); }
        else if (e.key === 'Escape' || e.key === 'Backspace') { e.preventDefault(); this.raymanSim.setKey('back', true); }
      } else {
        if (e.key === 'Escape' || e.key === 'Backspace') {
          e.preventDefault();
          this.returnToMenu();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      const keyL = (e.key || '').toLowerCase();
      if (this.currentView === 'DINO' && (e.key === 'ArrowDown' || e.key === '2' || keyL === 's')) {
        this.dinoDuck?.(false);
      } else if (this.currentView === 'MARIO') {
        if (e.key === 'ArrowUp' || keyL === 'z' || keyL === 'w') this.marioAccel?.(false);
        if (e.key === 'ArrowDown' || keyL === 's') this.marioBrake?.(false);
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || keyL === 'q' || keyL === 'd' || keyL === 'a') this.marioSteer?.(0);
      } else if (this.currentView === 'RAYMAN' && this.raymanSim) {
        if (e.key === 'ArrowLeft' || keyL === 'q' || keyL === 'a') this.raymanSim.setKey('left', false);
        if (e.key === 'ArrowRight' || keyL === 'd') this.raymanSim.setKey('right', false);
        if (e.key === 'ArrowUp' || keyL === 'w' || keyL === 'z') this.raymanSim.setKey('up', false);
        if (e.key === 'ArrowDown' || keyL === 's') this.raymanSim.setKey('down', false);
        if (e.key === 'Enter' || e.key === ' ') this.raymanSim.setKey('ok', false);
        if (e.key === 'Shift' || keyL === 'x' || keyL === 'v') this.raymanSim.setKey('atk', false);
        if (e.key === 'Escape' || e.key === 'Backspace') this.raymanSim.setKey('back', false);
      }
    });

    const dpadUp = document.getElementById('sim-dpad-up');
    const dpadDown = document.getElementById('sim-dpad-down');
    const dpadLeft = document.getElementById('sim-dpad-left');
    const dpadRight = document.getElementById('sim-dpad-right');
    const dpadOk = document.getElementById('sim-dpad-ok');
    const dpadBack = document.getElementById('sim-dpad-back');

    if (dpadUp) dpadUp.addEventListener('click', () => { window.soundFx?.playClick(); this.handleInput('UP'); });
    if (dpadDown) dpadDown.addEventListener('click', () => { window.soundFx?.playClick(); this.handleInput('DOWN'); });
    if (dpadLeft) dpadLeft.addEventListener('click', () => { window.soundFx?.playClick(); this.handleInput('LEFT'); });
    if (dpadRight) dpadRight.addEventListener('click', () => { window.soundFx?.playClick(); this.handleInput('RIGHT'); });
    if (dpadOk) dpadOk.addEventListener('click', () => { window.soundFx?.playClick(); this.handleInput('OK'); });
    if (dpadBack) dpadBack.addEventListener('click', () => { window.soundFx?.playClick(); this.handleInput('BACK'); });
  }

  getPalette() {
    const THEME_PALETTES = {
      default: { topbar: '#FFBB00', bg: '#f8fafc', card: '#ffffff', cardSel: '#fef3c7', border: '#f59e0b', text: '#0f172a', badge: '⚡ NumWorks', descText: '#64748b' },
      sakura: { topbar: '#f472b6', bg: '#fff1f2', card: '#ffffff', cardSel: '#fce7f3', border: '#ec4899', text: '#831843', badge: '🌸 Sakura', descText: '#9d174d' },
      hacker: { topbar: '#030712', bg: '#060d17', card: '#0f172a', cardSel: '#1e293b', border: '#38bdf8', text: '#e0f2fe', badge: '💻 Hacker', descText: '#7dd3fc' },
      bee: { topbar: '#fbbf24', bg: '#18181b', card: '#27272a', cardSel: '#3f3f46', border: '#facc15', text: '#fef08a', badge: '🐝 Abeille', descText: '#fde047' },
      mario: { topbar: '#ef4444', bg: '#fef2f2', card: '#ffffff', cardSel: '#fee2e2', border: '#dc2626', text: '#991b1b', badge: '🍄 Mario', descText: '#b91c1c' },
      gameboy: { topbar: '#8bac0f', bg: '#0f380f', card: '#1f481f', cardSel: '#306230', border: '#9bbc0f', text: '#e0f8d0', badge: '🕹️ GameBoy', descText: '#8bac0f' },
      custom: { topbar: '#1e293b', bg: '#1e293b', card: 'rgba(255, 255, 255, 0.85)', cardSel: 'rgba(254, 243, 199, 0.94)', border: '#FFBB00', text: '#0f172a', badge: '🎨 Custom', descText: '#cbd5e1' }
    };
    return THEME_PALETTES[this.theme] || THEME_PALETTES.default;
  }

  setSimulatorTheme(theme) {
    this.theme = theme || 'default';
    this.saveCurrentSettings();
    if (this.currentView === 'MENU') this.renderMenu();
    else if (this.currentView === 'SETTINGS') this.startSettingsScreen();
  }

  setSimulatorDisplayMode(mode) {
    this.displayMode = mode || 'gallery';
    if (this.currentView === 'MENU') this.renderMenu();
    else if (this.currentView === 'SETTINGS') this.startSettingsScreen();
  }

  setSimulatorTooltips(show) {
    this.showTooltips = show;
    if (this.currentView === 'MENU') this.renderMenu();
  }

  setSimulatorGlassMode(glass) {
    this.glassMode = !!glass;
    this.saveCurrentSettings();
    if (this.currentView === 'MENU') this.renderMenu();
    else if (this.currentView === 'SETTINGS') this.startSettingsScreen();
  }

  setSimulatorSmoothCorners(smooth) {
    this.smoothCorners = !!smooth;
    this.saveCurrentSettings();
    if (this.currentView === 'MENU') this.renderMenu();
    else if (this.currentView === 'SETTINGS') this.startSettingsScreen();
  }

  setSimulatorAnimateWallpaper(animate) {
    this.animateWallpaper = !!animate;
    this.saveCurrentSettings();
    if (this.currentView === 'MENU') this.renderMenu();
    else if (this.currentView === 'SETTINGS') this.startSettingsScreen();
  }

  handleInput(action) {
    if (this.currentView === 'MENU') {
      if (this.displayMode === 'gallery') {
        if (action === 'UP') this.moveSelection(-3);
        else if (action === 'DOWN') this.moveSelection(3);
        else if (action === 'LEFT') this.moveSelection(-1);
        else if (action === 'RIGHT') this.moveSelection(1);
        else if (action === 'OK') this.launchSelected();
      } else {
        if (action === 'UP') this.moveSelection(-1);
        else if (action === 'DOWN') this.moveSelection(1);
        else if (action === 'LEFT' || action === 'RIGHT') {
          this.displayMode = (this.displayMode === 'gallery' ? 'list' : 'gallery');
          this.renderMenu();
        }
        else if (action === 'OK') this.launchSelected();
      }
    } else if (this.currentView === 'SETTINGS') {
      if (action === 'UP') this.settingsMove(-1);
      else if (action === 'DOWN') this.settingsMove(1);
      else if (action === 'LEFT') this.settingsChange(-1);
      else if (action === 'RIGHT') this.settingsChange(1);
      else if (action === 'OK') {
        if (this.settingsSubIndex === 5) this.returnToMenu();
        else this.settingsChange(1);
      }
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'FLAPPY') {
      if (action === 'OK' || action === 'UP') this.flappyFlap();
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'SNAKE') {
      if (action === 'UP') this.snakeChangeDir('ArrowUp');
      else if (action === 'DOWN') this.snakeChangeDir('ArrowDown');
      else if (action === 'LEFT') this.snakeChangeDir('ArrowLeft');
      else if (action === 'RIGHT') this.snakeChangeDir('ArrowRight');
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === '2048') {
      if (action === 'UP') this.slide2048('UP');
      else if (action === 'DOWN') this.slide2048('DOWN');
      else if (action === 'LEFT') this.slide2048('LEFT');
      else if (action === 'RIGHT') this.slide2048('RIGHT');
      else if (action === 'OK') this.restart2048?.();
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'PONG') {
      if (action === 'UP') this.pongMove(-1);
      else if (action === 'DOWN') this.pongMove(1);
      else if (action === 'OK') this.pongRestart?.();
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'DINO') {
      if (action === 'OK' || action === 'UP') this.dinoJump?.();
      else if (action === 'DOWN') { this.dinoDuck?.(true); setTimeout(() => this.dinoDuck?.(false), 300); }
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'SPACE_INVADERS') {
      if (action === 'LEFT') this.invadersMove?.(-1);
      else if (action === 'RIGHT') this.invadersMove?.(1);
      else if (action === 'OK' || action === 'UP') {
        if (this.invadersIsGameOver?.()) this.invadersRestart?.();
        else this.invadersShoot?.();
      }
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'BREAKOUT') {
      if (action === 'LEFT') this.breakoutMove?.(-1);
      else if (action === 'RIGHT') this.breakoutMove?.(1);
      else if (action === 'OK' || action === 'UP') {
        if (this.breakoutIsGameOver?.()) this.breakoutRestart?.();
        else this.breakoutLaunch?.();
      }
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'PUISSANCE4') {
      if (action === 'LEFT') this.p4Move?.(-1);
      else if (action === 'RIGHT') this.p4Move?.(1);
      else if (action === 'OK' || action === 'DOWN') {
        if (this.p4IsGameOver?.()) this.p4Restart?.();
        else this.p4Drop?.();
      }
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'MORPION') {
      if (action === 'LEFT') this.morpionMove?.(0, -1);
      else if (action === 'RIGHT') this.morpionMove?.(0, 1);
      else if (action === 'UP') this.morpionMove?.(-1, 0);
      else if (action === 'DOWN') this.morpionMove?.(1, 0);
      else if (action === 'OK') {
        if (this.morpionIsGameOver?.()) this.morpionRestart?.();
        else this.morpionPlace?.();
      }
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'FNAF') {
      if (action === 'LEFT') this.fnafPan?.(-1);
      else if (action === 'RIGHT') this.fnafPan?.(1);
      else if (action === 'UP') this.fnafToggleMonitor?.();
      else if (action === 'DOWN') this.fnafPan?.(0);
      else if (action === 'OK') {
        if (this.fnafIsGameOver?.()) this.fnafRestart?.();
        else this.fnafInteract?.();
      }
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'COURSES') {
      if (action === 'RIGHT') this.nextCoursePage(1);
      else if (action === 'LEFT') this.nextCoursePage(-1);
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'MARIO') {
      if (action === 'UP') this.marioAccel?.(true);
      else if (action === 'DOWN') this.marioBrake?.(true);
      else if (action === 'LEFT') this.marioSteer?.(-1);
      else if (action === 'RIGHT') this.marioSteer?.(1);
      else if (action === 'OK') this.marioAction?.();
      else if (action === 'BACK') this.returnToMenu();
    } else if (this.currentView === 'RAYMAN' && this.raymanSim) {
      const kMap = { LEFT: 'left', RIGHT: 'right', UP: 'up', DOWN: 'down', OK: 'ok', BACK: 'back' };
      const kName = kMap[action];
      if (kName) {
        this.raymanSim.setKey(kName, true);
        setTimeout(() => this.raymanSim?.setKey(kName, false), 140);
      }
    } else {
      if (action === 'BACK') this.returnToMenu();
    }
  }

  moveSelection(dir) {
    window.soundFx?.playClick();
    this.selectedIndex = (this.selectedIndex + dir + this.apps.length) % this.apps.length;
    this.renderMenu();
  }

  launchSelected() {
    window.soundFx?.playClick();
    const app = this.apps[this.selectedIndex];
    this.launchApp(app.type || app.id, app);
  }

  launchApp(type, appMeta = null) {
    if (this.gameLoopId) {
      cancelAnimationFrame(this.gameLoopId);
      this.gameLoopId = null;
    }

    const t = (type || '').toString().toUpperCase();
    if (t === 'SETTINGS' || t.includes('SETTING') || t.includes('PARAM')) {
      this.startSettingsScreen();
    } else if (t === 'FLAPPY' || t.includes('FLAPPY')) {
      this.currentView = 'FLAPPY';
      this.startFlappyGame();
    } else if (t === '2048' || t.includes('2048')) {
      this.currentView = '2048';
      this.start2048Game();
    } else if (t === 'SNAKE' || t.includes('SNAKE')) {
      this.currentView = 'SNAKE';
      this.startSnakeGame();
    } else if (t === 'PONG' || t.includes('PONG')) {
      this.currentView = 'PONG';
      this.startPongGame();
    } else if (t === 'DINO' || t.includes('DINO')) {
      this.currentView = 'DINO';
      this.startDinoGame();
    } else if (t === 'SPACE_INVADERS' || t.includes('SPACE') || t.includes('INVADER')) {
      this.currentView = 'SPACE_INVADERS';
      this.startSpaceInvadersGame();
    } else if (t === 'BREAKOUT' || t.includes('BREAKOUT') || t.includes('BRIQUE')) {
      this.currentView = 'BREAKOUT';
      this.startBreakoutGame();
    } else if (t === 'PUISSANCE4' || t.includes('PUISSANCE') || t.includes('CONNECT4')) {
      this.currentView = 'PUISSANCE4';
      this.startPuissance4Game();
    } else if (t === 'MORPION' || t.includes('MORPION') || t.includes('TICTAC')) {
      this.currentView = 'MORPION';
      this.startMorpionGame();
    } else if (t === 'FNAF' || t === 'COMM_FNAF' || t === 'FNAF1' || (t.includes('FNAF') && !t.includes('2') && !t.includes('3') && !t.includes('4') && !t.includes('WORLD')) || t.includes('FREDDY')) {
      this.currentView = 'FNAF';
      this.startFnafGame();
    } else if (t === 'COURSES' || t.includes('FICHE') || t.includes('COURS')) {
      this.currentView = 'COURSES';
      this.startCoursesViewer();
    } else if (t === 'PERIODIC' || t.includes('PERIOD') || t.includes('TABLEAU')) {
      this.currentView = 'PERIODIC';
      this.startPeriodicViewer();
    } else if (t === 'MARIO' || t.includes('MARIO') || t.includes('KART')) {
      this.currentView = 'MARIO';
      this.startMarioKartPreview();
    } else if (t === 'RAYMAN' || t.includes('RAYMAN')) {
      this.currentView = 'RAYMAN';
      this.startRaymanGame();
    } else {
      this.currentView = type;
      this.startGenericPreview(type, appMeta);
    }
  }

  startSettingsScreen() {
    this.currentView = 'SETTINGS';
    const pal = this.getPalette();
    this.topbar.style.backgroundColor = pal.topbar;
    this.title.textContent = 'Paramètres & Thèmes EquaLib';
    this.screen.style.backgroundColor = pal.bg;
    this.content.style.backgroundColor = pal.bg;

    if (this.screen && this.screen.classList && typeof this.screen.classList.toggle === 'function') {
      this.screen.classList.toggle('glass-mode', !!this.glassMode);
      this.screen.classList.toggle('smooth-corners', !!this.smoothCorners);
    }

    const themeLabels = {
      default: '⚡ NumWorks (Jaune)',
      sakura: '🌸 Sakura (Rose)',
      hacker: '💻 Hacker (Cyber Cyan)',
      bee: '🐝 Abeille (Jaune/Noir)',
      mario: '🍄 Mario (Rouge/Blanc)',
      gameboy: '🕹️ GameBoy (8-Bit Vert)',
      custom: '🎨 Custom (Mon Fond)'
    };

    const getRowStyle = (idx) => {
      const isSel = (this.settingsSubIndex === idx);
      const radius = this.smoothCorners ? 'rounded-lg' : 'rounded-sm';
      let bg = isSel ? pal.cardSel : pal.card;
      let border = isSel ? pal.border : 'rgba(0,0,0,0.1)';
      let backdrop = '';
      if (this.glassMode) {
        backdrop = 'backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);';
        bg = isSel ? 'rgba(254, 243, 199, 0.55)' : 'rgba(255, 255, 255, 0.22)';
        border = isSel ? pal.border : 'rgba(255, 255, 255, 0.40)';
      }
      return { isSel, radius, bg, border, backdrop };
    };

    const r0 = getRowStyle(0);
    const r1 = getRowStyle(1);
    const r2 = getRowStyle(2);
    const r3 = getRowStyle(3);
    const r4 = getRowStyle(4);
    const r5 = getRowStyle(5);
    const r6 = getRowStyle(6);

    let html = `
      <div class="space-y-1 p-1 text-[9px]" style="background-color: ${pal.bg}; color: ${pal.text};">
        <div class="sim-settings-row sim-setting-item p-1 ${r0.radius} border cursor-pointer ${r0.isSel ? 'ring-1' : ''}" data-row="0"
          style="background-color: ${r0.bg}; border-color: ${r0.border}; ${r0.backdrop}">
          <div class="flex justify-between font-bold">
            <span>Mode d'Affichage :</span>
            <span style="color: ${pal.border}">◀ ${this.displayMode === 'gallery' ? 'GALERIE' : 'LISTE'} ▶</span>
          </div>
          <div class="text-[7.5px] text-slate-400">Tuiles carrées ou cartes horizontales</div>
        </div>

        <div class="sim-settings-row sim-setting-item p-1 ${r1.radius} border cursor-pointer ${r1.isSel ? 'ring-1' : ''}" data-row="1"
          style="background-color: ${r1.bg}; border-color: ${r1.border}; ${r1.backdrop}">
          <div class="flex justify-between font-bold">
            <span>Effet Verre (Apple Glass) :</span>
            <span style="color: ${pal.border}">◀ ${this.glassMode ? 'ACTIVÉ' : 'DÉSACTIVÉ'} ▶</span>
          </div>
          <div class="text-[7.5px] text-slate-400">Translucidité dépolie & reflet spéculaire</div>
        </div>

        <div class="sim-settings-row sim-setting-item p-1 ${r2.radius} border cursor-pointer ${r2.isSel ? 'ring-1' : ''}" data-row="2"
          style="background-color: ${r2.bg}; border-color: ${r2.border}; ${r2.backdrop}">
          <div class="flex justify-between font-bold">
            <span>Coins Arrondis & Lisses :</span>
            <span style="color: ${pal.border}">◀ ${this.smoothCorners ? 'ACTIVÉS' : 'DÉSACTIVÉS'} ▶</span>
          </div>
          <div class="text-[7.5px] text-slate-400">Contours adoucis R=4px anti-crénelés</div>
        </div>

        <div class="sim-settings-row sim-setting-item p-1 ${r3.radius} border cursor-pointer ${r3.isSel ? 'ring-1' : ''}" data-row="3"
          style="background-color: ${r3.bg}; border-color: ${r3.border}; ${r3.backdrop}">
          <div class="flex justify-between font-bold">
            <span>Animation Fond (GIF) :</span>
            <span style="color: ${pal.border}">◀ ${this.animateWallpaper !== false ? 'ACTIVÉE' : 'DÉSACTIVÉE'} ▶</span>
          </div>
          <div class="text-[7.5px] text-slate-400">Animation fluide ou première image fixe</div>
        </div>

        <div class="sim-settings-row sim-setting-item p-1 ${r4.radius} border cursor-pointer ${r4.isSel ? 'ring-1' : ''}" data-row="4"
          style="background-color: ${r4.bg}; border-color: ${r4.border}; ${r4.backdrop}">
          <div class="font-bold">Thème Visuel :</div>
          <div class="font-extrabold text-[8.5px] mt-0.5" style="color: ${pal.border}">◀ ${themeLabels[this.theme] || this.theme} ▶</div>
        </div>

        <div class="sim-settings-row sim-setting-item p-1 ${r5.radius} border cursor-pointer ${r5.isSel ? 'ring-1' : ''}" data-row="5"
          style="background-color: ${r5.bg}; border-color: ${r5.border}; ${r5.backdrop}">
          <div class="flex justify-between font-bold">
            <span>Raccourcis / Tooltips :</span>
            <span style="color: ${pal.border}">◀ ${this.showTooltips ? 'ACTIVÉS' : 'MASQUÉS'} ▶</span>
          </div>
          <div class="text-[7.5px] text-slate-400">Légendes et touches d'aide au bas de l'écran</div>
        </div>

        <div class="sim-settings-row sim-setting-item p-1 ${r6.radius} border text-center font-bold cursor-pointer ${r6.isSel ? 'ring-1' : ''}" id="sim-settings-back" data-row="6"
          style="background-color: ${r6.bg}; border-color: ${r6.border}; color: ${pal.border}; ${r6.backdrop}">
          [ OK / Back : Valider & Revenir ]
        </div>
      </div>
      <div class="text-[7.5px] text-center text-slate-500 pt-0.5">▲▼: Choisir | ◀▶: Modifier | OK: Valider</div>
    `;

    this.content.innerHTML = html;

    const rowEls = this.content.querySelectorAll('.sim-setting-item');
    rowEls.forEach(el => {
      el.addEventListener('click', () => {
        const row = parseInt(el.getAttribute('data-row'), 10);
        if (this.settingsSubIndex === row) {
          if (row === 6) {
            this.returnToMenu();
          } else {
            this.settingsChange(1);
          }
        } else {
          this.settingsSubIndex = row;
          this.startSettingsScreen();
        }
      });
    });
  }

  settingsMove(dir) {
    window.soundFx?.playClick();
    this.settingsSubIndex = (this.settingsSubIndex + dir + 7) % 7;
    this.startSettingsScreen();
  }

  settingsChange(dir) {
    window.soundFx?.playClick();
    if (this.settingsSubIndex === 0) {
      this.displayMode = (this.displayMode === 'gallery') ? 'list' : 'gallery';
      if (typeof window.setDisplayMode === 'function') {
        window.setDisplayMode(this.displayMode);
      }
    } else if (this.settingsSubIndex === 1) {
      this.glassMode = !this.glassMode;
      if (window.userSettings) {
        window.userSettings.glassMode = this.glassMode;
      }
      const glassToggle = document.getElementById('setting-glass-mode-toggle');
      if (glassToggle) glassToggle.checked = this.glassMode;
      if (typeof window.applyUserSettings === 'function') {
        window.applyUserSettings();
      }
    } else if (this.settingsSubIndex === 2) {
      this.smoothCorners = !this.smoothCorners;
      if (window.userSettings) {
        window.userSettings.smoothCorners = this.smoothCorners;
      }
      const smoothToggle = document.getElementById('setting-smooth-corners-toggle');
      if (smoothToggle) smoothToggle.checked = this.smoothCorners;
      if (typeof window.applyUserSettings === 'function') {
        window.applyUserSettings();
      }
    } else if (this.settingsSubIndex === 3) {
      this.animateWallpaper = !this.animateWallpaper;
      if (window.userSettings) {
        window.userSettings.animateWallpaper = this.animateWallpaper;
      }
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('equalib_animate_wallpaper', this.animateWallpaper ? 'true' : 'false');
      }
      const animateToggle = document.getElementById('setting-animate-wallpaper-toggle');
      if (animateToggle) animateToggle.checked = this.animateWallpaper;
      if (window.wallpaperStudio) {
        window.wallpaperStudio.setAnimateWallpaper?.(this.animateWallpaper);
      }
    } else if (this.settingsSubIndex === 4) {
      const themesList = ['default', 'sakura', 'hacker', 'bee', 'mario', 'gameboy', 'custom'];
      let curIdx = themesList.indexOf(this.theme);
      if (curIdx === -1) curIdx = 0;
      const nextIdx = (curIdx + dir + themesList.length) % themesList.length;
      this.theme = themesList[nextIdx];
      if (typeof window.setAppTheme === 'function') {
        window.setAppTheme(this.theme);
      } else if (typeof window.setThemeBg === 'function') {
        window.setThemeBg(this.theme);
      }
    } else if (this.settingsSubIndex === 5) {
      this.showTooltips = !this.showTooltips;
      if (window.userSettings) {
        window.userSettings.showTooltips = this.showTooltips;
      }
      if (typeof document !== 'undefined' && document.body && document.body.classList && typeof document.body.classList.toggle === 'function') {
        document.body.classList.toggle('hide-tooltips', !this.showTooltips);
      }
      const settingToggle = document.getElementById('setting-tooltips-toggle');
      if (settingToggle) settingToggle.checked = this.showTooltips;
    } else if (this.settingsSubIndex === 6) {
      this.returnToMenu();
      return;
    }
    this.saveCurrentSettings();
    if (typeof window.saveUserSettings === 'function') {
      window.saveUserSettings();
    }
    this.startSettingsScreen();
  }

  returnToMenu() {
    window.soundFx?.playClick();
    this.fnafCleanup?.();
    if (this.raymanSim) {
      this.raymanSim.stop();
      this.raymanSim = null;
    }
    if (this.gameLoopId) {
      cancelAnimationFrame(this.gameLoopId);
      this.gameLoopId = null;
    }
    this.currentView = 'MENU';
    this.renderMenu();
  }

  renderMenu() {
    const pal = this.getPalette();
    this.topbar.style.backgroundColor = pal.topbar;
    const isDarkHeader = (this.theme === 'hacker' || this.theme === 'custom' || this.theme === 'gameboy');
    this.topbar.style.color = isDarkHeader ? '#ffffff' : '#000000';
    if (this.title) {
      this.title.style.color = isDarkHeader ? '#ffffff' : '#000000';
      this.title.textContent = `EquaLib Hub ${this.displayMode === 'gallery' ? '[Galerie]' : '[Liste]'}`;
    }

    if (this.screen && this.screen.classList && typeof this.screen.classList.toggle === 'function') {
      this.screen.classList.toggle('glass-mode', !!this.glassMode);
      this.screen.classList.toggle('smooth-corners', !!this.smoothCorners);
    }
    if (this.container && this.container.classList && typeof this.container.classList.toggle === 'function') {
      this.container.classList.toggle('glass-mode', !!this.glassMode);
      this.container.classList.toggle('smooth-corners', !!this.smoothCorners);
    }

    if (this.glassMode) {
      this.topbar.style.backdropFilter = 'blur(10px)';
      this.topbar.style.webkitBackdropFilter = 'blur(10px)';
      this.topbar.style.borderBottom = '1px solid rgba(255, 255, 255, 0.35)';
      this.topbar.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15), inset 0 1px 0 rgba(255,255,255,0.4)';
    } else {
      this.topbar.style.backdropFilter = '';
      this.topbar.style.webkitBackdropFilter = '';
      this.topbar.style.borderBottom = '';
      this.topbar.style.boxShadow = '';
    }

    let customWp = (typeof window !== 'undefined' && window.customWallpaperDataUrl) || safeStorageGet('equalib_custom_wallpaper_dataurl');
    let customGif = (typeof window !== 'undefined' && window.customWallpaperGifUrl) || safeStorageGet('equalib_custom_wallpaper_gifurl');
    const animateWallpaper = (typeof window !== 'undefined' && window.userSettings?.animateWallpaper !== undefined)
      ? window.userSettings.animateWallpaper
      : (safeStorageGet('equalib_animate_wallpaper') !== 'false');

    if (!customWp && typeof window !== 'undefined' && window.wallpaperStudio && window.wallpaperStudio.canvas) {
      try {
        customWp = window.wallpaperStudio.canvas.toDataURL('image/png');
        window.customWallpaperDataUrl = customWp;
      } catch (_) {}
    }

    const activeWp = (animateWallpaper && customGif) ? customGif : customWp;

    if (this.theme === 'custom' && activeWp) {
      this.screen.style.backgroundImage = `url("${activeWp}")`;
      this.screen.style.backgroundSize = '100% 100%';
      this.screen.style.backgroundRepeat = 'no-repeat';
      this.screen.style.backgroundPosition = 'center';
      this.screen.style.backgroundColor = 'transparent';
      this.screen.classList.remove('bg-slate-100');
      this.content.style.backgroundColor = 'transparent';
      this.content.classList.remove('bg-slate-100');
    } else {
      this.screen.style.backgroundImage = 'none';
      this.screen.style.backgroundColor = pal.bg;
      this.content.style.backgroundColor = pal.bg;
    }

    if (!this.apps || this.apps.length === 0) {
      this.apps = [
        { id: 'mariokart', name: '1. Mario Kart', cat: 'Arcade', type: 'MARIO', icon: '🏎️' },
        { id: 'periodique', name: '2. Tableau Périodique', cat: 'Chimie', type: 'PERIODIC', icon: '🧪' },
        { id: 'fiches', name: '3. Fiches de Cours', cat: 'Révision', type: 'COURSES', icon: '📚' },
        { id: 'flappy', name: '4. Flappy Bird', cat: 'Arcade', type: 'FLAPPY', icon: '🐦' },
        { id: '2048', name: '5. 2048 Ultimate', cat: 'Arcade', type: '2048', icon: '🔢' },
        { id: 'snake', name: '6. Snake Classic', cat: 'Arcade', type: 'SNAKE', icon: '🐍' }
      ];
    }
    if (this.selectedIndex < 0) this.selectedIndex = 0;
    if (this.selectedIndex >= this.apps.length) this.selectedIndex = Math.max(0, this.apps.length - 1);

    const selApp = this.apps[this.selectedIndex] || this.apps[0];
    let html = '';

    if (this.displayMode === 'gallery') {
      const page = Math.floor(this.selectedIndex / 6);
      const pageStart = page * 6;
      const visibleApps = this.apps.slice(pageStart, pageStart + 6);

      html += `<div class="grid grid-cols-3 gap-1 mb-0.5">`;
      visibleApps.forEach((app, relIdx) => {
        const absIdx = pageStart + relIdx;
        const isSel = (absIdx === this.selectedIndex);
        let cardBg = (this.theme === 'custom')
          ? (isSel ? 'rgba(254, 243, 199, 0.88)' : 'rgba(255, 255, 255, 0.70)')
          : (isSel ? pal.cardSel : pal.card);
        let cardBackdrop = (this.theme === 'custom') ? 'backdrop-filter: blur(4px);' : '';
        let cardBorder = isSel ? pal.border : 'rgba(0,0,0,0.15)';
        let cardShadow = isSel ? `box-shadow: 0 0 6px ${pal.border}88; transform: scale(1.02);` : '';
        const cardRadius = this.smoothCorners ? 'rounded-xl' : 'rounded-sm';

        if (this.glassMode) {
          cardBackdrop = 'backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);';
          cardBg = isSel ? 'rgba(254, 243, 199, 0.50)' : 'rgba(255, 255, 255, 0.22)';
          cardBorder = isSel ? pal.border : 'rgba(255, 255, 255, 0.40)';
          cardShadow = isSel
            ? `box-shadow: 0 4px 16px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.7), 0 0 10px ${pal.border}88; transform: scale(1.02);`
            : `box-shadow: 0 4px 12px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.5);`;
        }

        html += `
          <div class="sim-item sim-gallery-card ${isSel ? 'is-selected' : ''} cursor-pointer p-0.5 ${cardRadius} border text-center flex flex-col items-center justify-between transition-all select-none"
            data-index="${absIdx}"
            style="background-color: ${cardBg}; border-color: ${cardBorder}; ${cardShadow} ${cardBackdrop} height: 44px;">
            ${(app.icon_url || getSimAppIconUrl(app))
              ? `<img src="${app.icon_url || getSimAppIconUrl(app)}" class="w-5 h-5 object-contain my-0.5 pointer-events-none drop-shadow" alt="">`
              : `<span class="text-sm leading-none mt-0.5">${app.icon}</span>`}
            <span class="text-[8px] font-bold truncate max-w-full leading-tight mb-0.5" style="color: ${isSel ? pal.border : pal.text}">${app.name.replace(/^[0-9]+\.\s*/, '')}</span>
          </div>
        `;
      });
      html += `</div>`;

      html += `
        <div class="flex justify-between items-center text-[7px] px-1 py-0.5 font-bold" style="color: ${this.theme === 'custom' ? '#f8fafc' : pal.descText}; ${this.theme === 'custom' ? 'text-shadow: 0 1px 2px rgba(0,0,0,0.85);' : ''}">
          <span>Page ${page + 1}/${Math.ceil(this.apps.length / 6)}</span>
          <span class="bg-black/25 px-1 rounded">${pal.badge}</span>
        </div>
      `;
    } else {
      html += `<div class="space-y-1 overflow-y-auto max-h-[105px] pr-1">`;
      this.apps.forEach((app, idx) => {
        const isSel = idx === this.selectedIndex;
        let cardBg = (this.theme === 'custom')
          ? (isSel ? 'rgba(254, 243, 199, 0.90)' : 'rgba(255, 255, 255, 0.75)')
          : (isSel ? pal.cardSel : pal.card);
        let cardBackdrop = (this.theme === 'custom') ? 'backdrop-filter: blur(4px);' : '';
        let cardBorder = isSel ? pal.border : 'rgba(0,0,0,0.15)';
        const cardRadius = this.smoothCorners ? 'rounded-lg' : 'rounded-sm';

        if (this.glassMode) {
          cardBackdrop = 'backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);';
          cardBg = isSel ? 'rgba(254, 243, 199, 0.50)' : 'rgba(255, 255, 255, 0.22)';
          cardBorder = isSel ? pal.border : 'rgba(255, 255, 255, 0.40)';
        }

        html += `
          <div class="sim-item ${isSel ? 'is-selected' : ''} cursor-pointer p-1 ${cardRadius} ${
            isSel 
              ? 'font-bold shadow-sm' 
              : 'hover:opacity-80'
          } text-[9px] flex justify-between items-center transition-all border"
            data-index="${idx}"
            style="background-color: ${cardBg}; border-color: ${cardBorder}; ${cardBackdrop}">
            <span class="truncate flex items-center gap-1.5" style="color: ${isSel ? pal.border : pal.text}">
              ${(app.icon_url || getSimAppIconUrl(app))
                ? `<img src="${app.icon_url || getSimAppIconUrl(app)}" class="w-3.5 h-3.5 object-contain inline-block shrink-0 pointer-events-none" alt="">`
                : `<span>${app.icon}</span>`}
              <span>${app.name}</span>
            </span>
            <span class="text-[8px] shrink-0 ml-1 font-mono font-bold" style="color: ${pal.descText}">${app.cat}</span>
          </div>
        `;
      });
      html += `</div>`;
    }

    /* BANDEAU EN BAS AU CENTRE : APPLI ACTIVE */
    let dockBg = (this.theme === 'custom') ? 'rgba(255, 255, 255, 0.85)' : pal.card;
    let dockBackdrop = (this.theme === 'custom') ? 'backdrop-filter: blur(4px);' : '';
    let dockBorder = pal.border;
    let dockShadow = 'shadow-sm';
    const dockRadius = this.smoothCorners ? 'rounded-xl' : 'rounded-sm';

    if (this.glassMode) {
      dockBackdrop = 'backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);';
      dockBg = 'rgba(255, 255, 255, 0.28)';
      dockBorder = 'rgba(255, 255, 255, 0.50)';
      dockShadow = 'box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.6);';
    }

    html += `
      <div class="sim-bottom-dock p-1 ${dockRadius} border ${dockShadow} flex items-center justify-between text-[9px] select-none transition-all mt-0.5"
        style="background-color: ${dockBg}; border-color: ${dockBorder}; ${dockBackdrop}">
        <div class="flex items-center gap-1.5 min-w-0">
          ${(selApp.icon_url || getSimAppIconUrl(selApp))
            ? `<img src="${selApp.icon_url || getSimAppIconUrl(selApp)}" class="w-4 h-4 object-contain inline-block shrink-0 pointer-events-none drop-shadow-sm" alt="">`
            : `<span class="text-xs shrink-0">${selApp.icon || '📦'}</span>`}
          <span class="font-extrabold truncate" style="color: ${pal.text}">${selApp.name}</span>
        </div>
        <span class="text-[8px] px-1 py-0.2 rounded font-mono font-bold shrink-0 ml-1 border"
          style="background-color: ${pal.border}22; color: ${pal.border}; border-color: ${pal.border}55;">${selApp.cat}</span>
      </div>
    `;

    /* RACCOURCIS / TOOLTIPS AU BAS DE L'ÉCRAN */
    if (this.showTooltips) {
      const tipColor = (this.theme === 'custom') ? '#f8fafc' : pal.descText;
      const tipShadow = (this.theme === 'custom') ? 'text-shadow: 0 1px 2px rgba(0,0,0,0.9);' : '';
      html += `
        <div class="text-[7px] text-center truncate pt-0.5 font-bold" style="color: ${tipColor}; ${tipShadow}">
          ▲▼◀▶: Naviguer | OK: Lancer | Back: Hub
        </div>
      `;
    }

    this.content.innerHTML = html;

    if (this.displayMode === 'list') {
      const activeItem = this.content.querySelector(`.sim-item[data-index="${this.selectedIndex}"]`);
      if (activeItem && typeof activeItem.scrollIntoView === 'function') {
        activeItem.scrollIntoView({ block: 'nearest' });
      }
    }

    const items = this.content.querySelectorAll('.sim-item');
    items.forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.getAttribute('data-index'), 10);
        if (this.selectedIndex === idx) {
          this.launchSelected();
        } else {
          this.selectedIndex = idx;
          this.renderMenu();
        }
      });
    });
  }

  syncWithPack(pack) {
    if (!pack || pack.length === 0) {
      this.apps = [
        { id: 'mariokart', name: '1. Mario Kart', cat: 'Arcade', type: 'MARIO', icon: '🏎️', icon_url: 'assets/icons/mariokart.png' },
        { id: 'periodique', name: '2. Tableau Périodique', cat: 'Chimie', type: 'PERIODIC', icon: '🧪' },
        { id: 'fiches', name: '3. Fiches de Cours', cat: 'Révision', type: 'COURSES', icon: '📚' },
        { id: 'flappy', name: '4. Flappy Bird', cat: 'Arcade', type: 'FLAPPY', icon: '🐦', icon_url: 'assets/icons/flappy.png' },
        { id: '2048', name: '5. 2048 Ultimate', cat: 'Arcade', type: '2048', icon: '🔢', icon_url: 'assets/icons/2048.png' },
        { id: 'snake', name: '6. Snake Classic', cat: 'Arcade', type: 'SNAKE', icon: '🐍', icon_url: 'assets/icons/snake.png' },
        { id: 'tetris', name: '7. Tetris Master', cat: 'Puzzle', type: 'GENERIC', icon: '🧱', icon_url: 'assets/icons/tetris.png' },
        { id: 'demineur', name: '8. Démineur', cat: 'Logique', type: 'GENERIC', icon: '💣', icon_url: 'assets/icons/minesweeper.png' },
        { id: 'pong', name: '9. Pong Retro', cat: 'Arcade', type: 'PONG', icon: '🏓' },
        { id: 'dino', name: '10. Chrome Dino', cat: 'Arcade', type: 'DINO', icon: '🦖', icon_url: 'assets/icons/dino.png' },
        { id: 'space_invaders', name: '11. Space Invaders', cat: 'Arcade', type: 'SPACE_INVADERS', icon: '👾', icon_url: 'assets/icons/space_invaders.png' },
        { id: 'breakout', name: '12. Casse-Briques', cat: 'Arcade', type: 'BREAKOUT', icon: '🧱', icon_url: 'assets/icons/breakout.png' },
        { id: 'puissance4', name: '13. Puissance 4', cat: 'Tactique', type: 'PUISSANCE4', icon: '🟡', icon_url: 'assets/icons/puissance4.png' },
        { id: 'morpion', name: '14. Morpion (Tic-Tac-Toe)', cat: 'Tactique', type: 'MORPION', icon: '❌', icon_url: 'assets/icons/morpion.png' },
        { id: 'fnaf', name: '15. Five Nights at Freddy\'s', cat: 'Horreur', type: 'FNAF', icon: '🐻', icon_url: 'assets/icons/fnaf.png' },
        { id: 'settings', name: '16. Paramètres & Thèmes', cat: 'Options', type: 'SETTINGS', icon: '⚙️' }
      ];
    } else {
      this.apps = pack.map((app, i) => {
        let icon = app.icon_initial || '📦';
        const nameL = (app.name || '').toLowerCase();
        const idL = (app.id || '').toLowerCase();
        let type = app.type || 'GENERIC';

        if (idL.includes('mario') || nameL.includes('mario')) { type = 'MARIO'; icon = '🏎️'; }
        else if (idL.includes('period') || nameL.includes('period')) { type = 'PERIODIC'; icon = '🧪'; }
        else if (idL.includes('cours') || idL.includes('fiche') || nameL.includes('cours') || nameL.includes('fiche')) { type = 'COURSES'; icon = '📚'; }
        else if (idL.includes('math') || nameL.includes('math') || nameL.includes('solveur')) { type = 'GENERIC'; icon = '📐'; }
        else if (idL.includes('flappy') || nameL.includes('flappy')) { type = 'FLAPPY'; icon = '🐦'; }
        else if (idL.includes('2048') || nameL.includes('2048')) { type = '2048'; icon = '🔢'; }
        else if (idL.includes('snake') || nameL.includes('snake')) { type = 'SNAKE'; icon = '🐍'; }
        else if (idL.includes('tetris') || nameL.includes('tetris')) { type = 'GENERIC'; icon = '🧱'; }
        else if (idL.includes('mine') || nameL.includes('mine') || nameL.includes('demineur')) { type = 'GENERIC'; icon = '💣'; }
        else if (idL.includes('pong') || nameL.includes('pong')) { type = 'PONG'; icon = '🏓'; }
        else if (idL.includes('dino') || nameL.includes('dino')) { type = 'DINO'; icon = '🦖'; }
        else if (idL.includes('invader') || nameL.includes('space') || nameL.includes('invader')) { type = 'SPACE_INVADERS'; icon = '👾'; }
        else if (idL.includes('breakout') || idL.includes('brique') || nameL.includes('brique')) { type = 'BREAKOUT'; icon = '🧱'; }
        else if (idL.includes('puissance') || nameL.includes('puissance') || idL.includes('connect4') || nameL.includes('connect4')) { type = 'PUISSANCE4'; icon = '🟡'; }
        else if (idL.includes('morpion') || nameL.includes('morpion') || idL.includes('tic') || nameL.includes('tic tac toe')) { type = 'MORPION'; icon = '❌'; }
        else if (idL.includes('fnaf') || nameL.includes('fnaf') || idL.includes('freddy') || nameL.includes('freddy')) { type = 'FNAF'; icon = '🐻'; }

        const iconUrl = app.icon_url || getSimAppIconUrl(app) || null;

        return {
          id: app.id,
          name: `${i + 1}. ${app.name.replace(/^[0-9]+\.\s*/, '')}`,
          cat: (app.category || 'Arcade').split('/')[0].trim(),
          type: type,
          icon: icon,
          icon_url: iconUrl
        };
      });

      this.apps.push({
        id: 'settings',
        name: `${this.apps.length + 1}. Paramètres & Thèmes`,
        cat: 'Options',
        type: 'SETTINGS',
        icon: '⚙️'
      });
    }

    if (this.selectedIndex >= this.apps.length) this.selectedIndex = 0;
    if (this.currentView === 'MENU') this.renderMenu();
  }

  updatePack(selectedApps) {
    this.syncWithPack(selectedApps);
  }

  // ==================== MINI JEU FLAPPY BIRD ====================
  startFlappyGame() {
    this.title.textContent = 'Flappy Bird Arcade';
    this.topbar.style.backgroundColor = '#FE6020';

    this.content.innerHTML = `
      <div class="relative w-full h-full flex flex-col justify-between overflow-hidden bg-[#4ec0ca] rounded cursor-pointer" id="flappy-canvas-wrap">
        <canvas id="flappy-cvs" width="280" height="170" class="w-full h-full block"></canvas>
        <div id="flappy-overlay" class="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white text-center p-2">
          <div class="font-extrabold text-xs text-amber-300 drop-shadow">FLAPPY BIRD</div>
          <div class="text-[9px] text-white mt-1">Appuyez sur OK ou Espace pour sauter !</div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('flappy-cvs');
    const ctx = canvas.getContext('2d');
    const overlay = document.getElementById('flappy-overlay');

    let birdY = 70;
    let birdVy = 0;
    let score = 0;
    let started = false;
    let gameOver = false;
    let pipes = [
      { x: 300, gapY: 60, passed: false },
      { x: 460, gapY: 80, passed: false }
    ];

    this.flappyFlap = () => {
      window.soundFx?.playFlap?.();
      if (gameOver) {
        birdY = 70;
        birdVy = 0;
        score = 0;
        pipes = [
          { x: 300, gapY: 60, passed: false },
          { x: 460, gapY: 80, passed: false }
        ];
        gameOver = false;
        started = true;
        overlay.classList.add('hidden');
        return;
      }
      if (!started) {
        started = true;
        overlay.classList.add('hidden');
      }
      birdVy = -3.8;
    };

    document.getElementById('flappy-canvas-wrap').addEventListener('click', () => this.flappyFlap());

    const loop = () => {
      ctx.fillStyle = '#4ec0ca';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(30, 25, 40, 10);
      ctx.fillRect(160, 35, 45, 10);

      ctx.fillStyle = '#73bf2e';
      ctx.fillRect(0, 145, canvas.width, 4);
      ctx.fillStyle = '#ded895';
      ctx.fillRect(0, 149, canvas.width, 21);

      if (started && !gameOver) {
        birdVy += 0.22;
        birdY += birdVy;

        pipes.forEach(p => {
          p.x -= 2;
          if (p.x + 30 < 45 && !p.passed) {
            p.passed = true;
            score++;
            window.soundFx?.playScore?.();
          }
          if (p.x < -35) {
            p.x = 290;
            p.gapY = Math.floor(Math.random() * 65) + 35;
            p.passed = false;
          }
        });

        if (birdY < 0 || birdY > 135) {
          gameOver = true;
          window.soundFx?.playHit?.();
        }

        pipes.forEach(p => {
          if (45 + 14 > p.x && 45 < p.x + 30) {
            if (birdY < p.gapY || birdY + 10 > p.gapY + 45) {
              gameOver = true;
              window.soundFx?.playHit?.();
            }
          }
        });
      }

      pipes.forEach(p => {
        ctx.fillStyle = '#73bf2e';
        ctx.fillRect(p.x, 0, 30, p.gapY);
        ctx.fillRect(p.x, p.gapY + 45, 30, 145 - (p.gapY + 45));
        ctx.fillStyle = '#558a22';
        ctx.strokeRect(p.x, 0, 30, p.gapY);
        ctx.strokeRect(p.x, p.gapY + 45, 30, 145 - (p.gapY + 45));
      });

      ctx.fillStyle = '#ffe000';
      ctx.fillRect(45, birdY, 14, 10);
      ctx.fillStyle = '#fa4000';
      ctx.fillRect(55, birdY + 4, 6, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(52, birdY + 1, 4, 4);
      ctx.fillStyle = '#000000';
      ctx.fillRect(54, birdY + 2, 2, 2);

      ctx.fillStyle = '#000000';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`Score: ${score}`, 10, 16);

      this.gameLoopId = requestAnimationFrame(loop);
    };

    loop();
  }

  // ==================== MINI JEU 2048 ULTIMATE ====================
  start2048Game() {
    this.title.textContent = '2048 Ultimate';
    this.topbar.style.backgroundColor = '#edc22e';

    let grid = [
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0]
    ];
    let score = 0;
    let bestScore = parseInt(safeStorageGet('equalib_2048_best', '0'), 10) || 0;
    let isGameOver = false;

    const spawnTile = () => {
      const empty = [];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (grid[r][c] === 0) empty.push({ r, c });
        }
      }
      if (empty.length === 0) return false;
      const spot = empty[Math.floor(Math.random() * empty.length)];
      grid[spot.r][spot.c] = Math.random() < 0.9 ? 2 : 4;
      return true;
    };

    const canMove = () => {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (grid[r][c] === 0) return true;
          if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
          if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
        }
      }
      return false;
    };

    const initGame = () => {
      grid = [
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
      ];
      score = 0;
      isGameOver = false;
      spawnTile();
      spawnTile();
      render();
    };

    this.restart2048 = () => {
      initGame();
    };

    const getTileStyle = (val) => {
      const styles = {
        0: 'bg-[#cdc1b4] text-transparent',
        2: 'bg-[#eee4da] text-[#776e65]',
        4: 'bg-[#ede0c8] text-[#776e65]',
        8: 'bg-[#f2b179] text-white font-black',
        16: 'bg-[#f59563] text-white font-black',
        32: 'bg-[#f67c5f] text-white font-black',
        64: 'bg-[#e95937] text-white font-black',
        128: 'bg-[#edcf72] text-white text-[9px] font-black',
        256: 'bg-[#edcc61] text-white text-[9px] font-black',
        512: 'bg-[#edc850] text-white text-[9px] font-black',
        1024: 'bg-[#edc53f] text-white text-[8px] font-black',
        2048: 'bg-[#edc22e] text-white text-[8px] font-black shadow-lg shadow-amber-500/50'
      };
      return styles[val] || 'bg-[#3c3a32] text-white text-[7px] font-black';
    };

    const render = () => {
      let cellsHtml = '';
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const val = grid[r][c];
          const style = getTileStyle(val);
          cellsHtml += `
            <div class="h-8 rounded flex items-center justify-center font-bold text-[10px] ${style} shadow-sm transition-all select-none border border-black/5">
              ${val > 0 ? val : ''}
            </div>
          `;
        }
      }

      this.content.innerHTML = `
        <div class="flex flex-col justify-between h-full bg-[#faf8ef] p-1.5 rounded relative select-none" id="sim-2048-container">
          <div class="flex justify-between items-center text-[10px] font-bold text-slate-800">
            <span class="text-amber-700 tracking-wider font-black text-xs">2048</span>
            <div class="flex gap-1">
              <span class="bg-[#bbada0] text-white px-1.5 py-0.5 rounded text-[8px]">Score: ${score}</span>
              <span class="bg-[#8f7a66] text-white px-1.5 py-0.5 rounded text-[8px]">Max: ${bestScore}</span>
            </div>
          </div>
          <div class="grid grid-cols-4 gap-1 bg-[#bbada0] p-1 rounded-lg my-0.5 cursor-grab active:cursor-grabbing" id="sim-2048-grid">
            ${cellsHtml}
          </div>
          <!-- Commandes tactiles directes (Zéro freeze) -->
          <div class="flex items-center justify-between gap-1 text-[8px]">
            <button class="flex-1 py-0.5 bg-[#8f7a66] hover:bg-[#776e65] active:scale-95 text-white font-bold rounded cursor-pointer btn-2048-nav" data-dir="LEFT">◀</button>
            <button class="flex-1 py-0.5 bg-[#8f7a66] hover:bg-[#776e65] active:scale-95 text-white font-bold rounded cursor-pointer btn-2048-nav" data-dir="UP">▲</button>
            <button class="flex-1 py-0.5 bg-[#8f7a66] hover:bg-[#776e65] active:scale-95 text-white font-bold rounded cursor-pointer btn-2048-nav" data-dir="DOWN">▼</button>
            <button class="flex-1 py-0.5 bg-[#8f7a66] hover:bg-[#776e65] active:scale-95 text-white font-bold rounded cursor-pointer btn-2048-nav" data-dir="RIGHT">▶</button>
          </div>
          ${isGameOver ? `
            <div class="absolute inset-0 bg-[#eee4da]/95 backdrop-blur-[2px] flex flex-col items-center justify-center rounded z-10">
              <div class="text-xs font-black text-[#776e65] mb-1">GAME OVER !</div>
              <div class="text-[9px] text-[#8f7a66] mb-2 font-bold">Score Final : ${score}</div>
              <button onclick="window.simulator.restart2048()" class="px-3 py-1 bg-[#8f7a66] hover:bg-[#776e65] text-white text-[9px] font-bold rounded shadow transition cursor-pointer">
                Rejouer (OK)
              </button>
            </div>
          ` : `
            <div class="text-[7px] text-slate-500 text-center font-medium">
              Flèches / ZQSD / Glisser • Back : Hub
            </div>
          `}
        </div>
      `;

      // Liaison des boutons de contrôle tactiles directs
      const navBtns = this.content.querySelectorAll('.btn-2048-nav');
      navBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const d = btn.getAttribute('data-dir');
          if (d) this.slide2048(d);
        });
      });
    };

    const slideRow = (row) => {
      const nonZero = row.filter(v => v !== 0);
      const res = [];
      let sc = 0;
      let i = 0;
      while (i < nonZero.length) {
        if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
          const val = nonZero[i] * 2;
          res.push(val);
          sc += val;
          i += 2;
        } else {
          res.push(nonZero[i]);
          i += 1;
        }
      }
      while (res.length < 4) res.push(0);
      return { row: res, score: sc };
    };

    this.slide2048 = (dir) => {
      if (isGameOver) return;
      window.soundFx?.playClick?.();

      const d = (dir || '').toUpperCase();
      let moved = false;
      let gained = 0;
      const newGrid = [
        [0,0,0,0],
        [0,0,0,0],
        [0,0,0,0],
        [0,0,0,0]
      ];

      if (d === 'LEFT' || d === 'ARROWLEFT') {
        for (let r = 0; r < 4; r++) {
          const res = slideRow(grid[r]);
          newGrid[r] = res.row;
          gained += res.score;
        }
      } else if (d === 'RIGHT' || d === 'ARROWRIGHT') {
        for (let r = 0; r < 4; r++) {
          const res = slideRow(grid[r].slice().reverse());
          newGrid[r] = res.row.reverse();
          gained += res.score;
        }
      } else if (d === 'UP' || d === 'ARROWUP') {
        for (let c = 0; c < 4; c++) {
          const col = [grid[0][c], grid[1][c], grid[2][c], grid[3][c]];
          const res = slideRow(col);
          gained += res.score;
          for (let r = 0; r < 4; r++) newGrid[r][c] = res.row[r];
        }
      } else if (d === 'DOWN' || d === 'ARROWDOWN') {
        for (let c = 0; c < 4; c++) {
          const col = [grid[0][c], grid[1][c], grid[2][c], grid[3][c]].reverse();
          const res = slideRow(col);
          gained += res.score;
          const rev = res.row.reverse();
          for (let r = 0; r < 4; r++) newGrid[r][c] = rev[r];
        }
      }

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          if (newGrid[r][c] !== grid[r][c]) moved = true;
        }
      }

      if (moved) {
        grid = newGrid;
        score += gained;
        if (score > bestScore) {
          bestScore = score;
          safeStorageSet('equalib_2048_best', String(bestScore));
        }
        spawnTile();
        if (!canMove()) {
          isGameOver = true;
        }
        render();
      }
    };

    initGame();
  }

  // ==================== MINI JEU DU SERPENT ====================
  startSnakeGame() {
    this.title.textContent = 'Snake Classic';
    this.topbar.style.backgroundColor = '#16a34a';

    this.content.innerHTML = `
      <div class="w-full h-full flex flex-col justify-between bg-[#084110] p-1.5 rounded">
        <canvas id="snake-cvs" width="280" height="150" class="w-full h-full block bg-[#084110] rounded"></canvas>
        <div class="text-[8px] text-emerald-300 text-center mt-0.5">
          Flèches: Diriger | Back: Menu
        </div>
      </div>
    `;

    const canvas = document.getElementById('snake-cvs');
    const ctx = canvas.getContext('2d');

    let snake = [{x: 8, y: 7}, {x: 7, y: 7}, {x: 6, y: 7}];
    let dir = {x: 1, y: 0};
    let food = {x: 18, y: 7};
    let score = 0;
    let ticks = 0;

    this.snakeChangeDir = (key) => {
      window.soundFx?.playClick?.();
      if ((key === 'ArrowUp' || key === 'UP') && dir.y === 0) dir = {x: 0, y: -1};
      else if ((key === 'ArrowDown' || key === 'DOWN') && dir.y === 0) dir = {x: 0, y: 1};
      else if ((key === 'ArrowLeft' || key === 'LEFT') && dir.x === 0) dir = {x: -1, y: 0};
      else if ((key === 'ArrowRight' || key === 'RIGHT') && dir.x === 0) dir = {x: 1, y: 0};
    };

    const loop = () => {
      ticks++;
      if (ticks % 8 === 0) {
        const head = {x: snake[0].x + dir.x, y: snake[0].y + dir.y};
        if (head.x < 0) head.x = 27;
        if (head.x >= 28) head.x = 0;
        if (head.y < 0) head.y = 14;
        if (head.y >= 15) head.y = 0;

        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
          score++;
          window.soundFx?.playScore?.();
          food = {
            x: Math.floor(Math.random() * 26) + 1,
            y: Math.floor(Math.random() * 13) + 1
          };
        } else {
          snake.pop();
        }
      }

      ctx.fillStyle = '#084110';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#f87171';
      ctx.fillRect(food.x * 10, food.y * 10, 9, 9);

      snake.forEach((seg, idx) => {
        ctx.fillStyle = idx === 0 ? '#4ade80' : '#22c55e';
        ctx.fillRect(seg.x * 10, seg.y * 10, 9, 9);
      });

      ctx.fillStyle = '#86efac';
      ctx.font = 'bold 9px monospace';
      ctx.fillText(`Score: ${score}`, 6, 12);

      this.gameLoopId = requestAnimationFrame(loop);
    };

    loop();
  }

  // ==================== MINI JEU PONG RETRO ARCADE ====================
  startPongGame() {
    this.title.textContent = 'Pong Retro Arcade';
    this.topbar.style.backgroundColor = '#6366f1';

    this.content.innerHTML = `
      <div class="w-full h-full flex flex-col justify-between bg-[#070913] p-1 rounded relative select-none">
        <canvas id="pong-cvs" width="300" height="175" class="w-full h-full block rounded cursor-ns-resize"></canvas>
        <div id="pong-overlay" class="hidden absolute inset-0 bg-black/60 backdrop-blur-[1px] flex flex-col items-center justify-center text-white text-center rounded z-10 p-2">
          <div id="pong-card" class="bg-slate-900/95 border border-cyan-500/70 rounded-xl p-2.5 shadow-2xl max-w-[220px] w-full flex flex-col items-center pointer-events-auto">
            <div id="pong-msg" class="font-black text-sm text-cyan-400 mb-0.5 drop-shadow">VICTOIRE !</div>
            <div id="pong-submsg" class="text-[9px] text-slate-300 mb-2">Premier à 7 points gagne le match !</div>
            <div class="flex items-center gap-1.5 w-full justify-center">
              <button id="pong-restart-btn" class="flex-1 py-1 px-2 bg-cyan-600 hover:bg-cyan-500 text-white text-[9px] font-bold rounded shadow transition cursor-pointer">
                🔄 Rejouer (OK)
              </button>
              <button id="pong-overlay-hub-btn" class="py-1 px-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[9px] font-bold rounded shadow transition cursor-pointer">
                🏠 Hub (Échap)
              </button>
            </div>
            <button id="pong-toggle-board-btn" class="mt-1.5 text-[8px] text-cyan-300 hover:text-white underline cursor-pointer">
              👁️ Voir le terrain / Masquer le menu
            </button>
          </div>
          <button id="pong-min-pill" class="hidden absolute top-1.5 right-1.5 px-2 py-0.5 bg-slate-900/90 border border-cyan-500/70 text-[8px] text-cyan-300 rounded font-bold cursor-pointer shadow">
            📋 Menu fin
          </button>
        </div>
        <div class="flex items-center justify-between px-1 text-[8px] text-slate-400">
          <span id="pong-status">Souris / ▲▼: Raquette</span>
          <div class="flex items-center gap-1" id="pong-action-btns">
            <button id="pong-up-btn" class="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-bold cursor-pointer">▲</button>
            <button id="pong-down-btn" class="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-bold cursor-pointer">▼</button>
          </div>
          <button id="pong-back-btn" class="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer">Hub</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('pong-cvs');
    const ctx = canvas.getContext('2d');
    const overlay = document.getElementById('pong-overlay');
    const cardEl = document.getElementById('pong-card');
    const minPill = document.getElementById('pong-min-pill');
    const toggleBoardBtn = document.getElementById('pong-toggle-board-btn');
    const overlayHubBtn = document.getElementById('pong-overlay-hub-btn');
    const msgEl = document.getElementById('pong-msg');
    const submsgEl = document.getElementById('pong-submsg');
    const statusEl = document.getElementById('pong-status');
    const actionBtns = document.getElementById('pong-action-btns');
    const restartBtn = document.getElementById('pong-restart-btn');
    const upBtn = document.getElementById('pong-up-btn');
    const downBtn = document.getElementById('pong-down-btn');
    const backBtn = document.getElementById('pong-back-btn');

    let p1Y = 70;
    let cpuY = 70;
    const paddleH = 34;
    const paddleW = 6;
    let bx = 150;
    let by = 88;
    let bvx = 3.2;
    let bvy = 2.0;
    let s1 = 0;
    let sc = 0;
    let gameOver = false;
    let trail = [];

    this.pongIsGameOver = () => gameOver;

    const triggerGameOver = (title, cls, subtext) => {
      gameOver = true;
      msgEl.textContent = title;
      msgEl.className = cls;
      if (submsgEl) submsgEl.textContent = subtext || 'Match terminé !';
      actionBtns?.classList.add('hidden');
      if (statusEl) statusEl.textContent = 'Partie terminée';
      overlay.classList.remove('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    this.pongMove = (dir) => {
      if (gameOver) return;
      p1Y = Math.max(6, Math.min(canvas.height - paddleH - 6, p1Y + dir * 14));
    };

    this.pongRestart = () => {
      s1 = 0;
      sc = 0;
      bx = canvas.width / 2;
      by = canvas.height / 2;
      bvx = (Math.random() < 0.5 ? 3.2 : -3.2);
      bvy = (Math.random() * 2.4 - 1.2);
      if (Math.abs(bvy) < 1.2) bvy = (bvy >= 0 ? 1.4 : -1.4);
      trail = [];
      gameOver = false;
      actionBtns?.classList.remove('hidden');
      if (statusEl) statusEl.textContent = 'Souris / ▲▼: Raquette';
      overlay.classList.add('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    if (restartBtn) restartBtn.addEventListener('click', () => this.pongRestart());
    if (upBtn) upBtn.addEventListener('click', () => this.pongMove(-1));
    if (downBtn) downBtn.addEventListener('click', () => this.pongMove(1));
    if (backBtn) backBtn.addEventListener('click', () => this.returnToMenu());
    if (overlayHubBtn) overlayHubBtn.addEventListener('click', () => this.returnToMenu());
    if (toggleBoardBtn) {
      toggleBoardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.add('hidden');
        minPill?.classList.remove('hidden');
      });
    }
    if (minPill) {
      minPill.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.remove('hidden');
        minPill?.classList.add('hidden');
      });
    }
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          if (cardEl?.classList.contains('hidden')) {
            cardEl?.classList.remove('hidden');
            minPill?.classList.add('hidden');
          } else {
            this.pongRestart();
          }
        }
      });
    }

    const updateMousePaddle = (clientY) => {
      const rect = canvas.getBoundingClientRect();
      const scaleY = canvas.height / rect.height;
      const targetY = (clientY - rect.top) * scaleY - paddleH / 2;
      p1Y = Math.max(6, Math.min(canvas.height - paddleH - 6, targetY));
    };

    canvas.addEventListener('mousemove', (e) => {
      if (!gameOver) updateMousePaddle(e.clientY);
    });

    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (!gameOver && e.touches[0]) updateMousePaddle(e.touches[0].clientY);
    }, { passive: false });

    canvas.addEventListener('click', () => {
      if (gameOver) this.pongRestart();
    });

    const loop = () => {
      if (!gameOver) {
        trail.push({ x: bx, y: by });
        if (trail.length > 5) trail.shift();

        bx += bvx;
        by += bvy;

        if (by <= 4) {
          by = 4;
          bvy = Math.abs(bvy);
        } else if (by >= canvas.height - 10) {
          by = canvas.height - 10;
          bvy = -Math.abs(bvy);
        }

        const cpuCenter = cpuY + paddleH / 2;
        if (bvx > 0 && bx > 90) {
          const diff = by + 3 - cpuCenter;
          const cpuSpeed = Math.min(2.8, Math.max(-2.8, diff * 0.18));
          cpuY += cpuSpeed;
        } else {
          const centerDiff = (canvas.height / 2) - cpuCenter;
          cpuY += centerDiff * 0.04;
        }
        cpuY = Math.max(6, Math.min(canvas.height - paddleH - 6, cpuY));

        if (bvx < 0 && bx <= 12 + paddleW && bx >= 8 && by + 6 >= p1Y && by <= p1Y + paddleH) {
          bx = 12 + paddleW;
          bvx = Math.min(6.2, Math.abs(bvx) * 1.06);
          const rel = ((by + 3) - (p1Y + paddleH / 2)) / (paddleH / 2);
          bvy = rel * 3.8;
          if (Math.abs(bvy) < 1.4) bvy = (bvy >= 0 ? 1.4 : -1.4);
          window.soundFx?.playClick?.();
        }

        const cpuX = canvas.width - 18;
        if (bvx > 0 && bx + 6 >= cpuX && bx <= cpuX + paddleW + 4 && by + 6 >= cpuY && by <= cpuY + paddleH) {
          bx = cpuX - 6;
          bvx = -Math.min(6.2, Math.abs(bvx) * 1.06);
          const rel = ((by + 3) - (cpuY + paddleH / 2)) / (paddleH / 2);
          bvy = rel * 3.8;
          if (Math.abs(bvy) < 1.4) bvy = (bvy >= 0 ? 1.4 : -1.4);
          window.soundFx?.playClick?.();
        }

        if (bx < -10) {
          sc++;
          window.soundFx?.playHit?.();
          bx = canvas.width / 2;
          by = canvas.height / 2;
          bvx = 3.2;
          bvy = (Math.random() * 2 - 1) * 2;
          if (Math.abs(bvy) < 1.2) bvy = 1.4;
          trail = [];
          if (sc >= 7) {
            triggerGameOver('DÉFAITE ! (CPU GAGNE)', 'font-black text-sm text-red-400 mb-0.5 drop-shadow', 'Le CPU a atteint 7 points en premier.');
          }
        } else if (bx > canvas.width + 10) {
          s1++;
          window.soundFx?.playScore?.();
          bx = canvas.width / 2;
          by = canvas.height / 2;
          bvx = -3.2;
          bvy = (Math.random() * 2 - 1) * 2;
          if (Math.abs(bvy) < 1.2) bvy = -1.4;
          trail = [];
          if (s1 >= 7) {
            triggerGameOver('VICTOIRE ÉCLATANTE !', 'font-black text-sm text-cyan-400 mb-0.5 drop-shadow', 'Vous avez remporté le match 7 points !');
          }
        }
      }

      ctx.fillStyle = '#070913';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#1e293b';
      for (let y = 4; y < canvas.height; y += 14) {
        ctx.fillRect(canvas.width / 2 - 1, y, 2, 7);
      }

      trail.forEach((t, i) => {
        ctx.fillStyle = `rgba(0, 240, 255, ${(i + 1) * 0.12})`;
        ctx.fillRect(t.x, t.y, 6, 6);
      });

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx, by, 6, 6);

      ctx.fillStyle = '#00f0ff';
      ctx.fillRect(12, p1Y, paddleW, paddleH);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(13, p1Y + 2, 2, paddleH - 4);

      ctx.fillStyle = '#ff2a6d';
      ctx.fillRect(canvas.width - 18, cpuY, paddleW, paddleH);
      ctx.fillStyle = '#ffe4e6';
      ctx.fillRect(canvas.width - 17, cpuY + 2, 2, paddleH - 4);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(`${s1}`, canvas.width / 2 - 40, 22);
      ctx.fillStyle = '#fb7185';
      ctx.fillText(`${sc}`, canvas.width / 2 + 30, 22);

      this.gameLoopId = requestAnimationFrame(loop);
    };

    loop();
  }

  // ==================== MINI JEU CHROME DINO RUNNER ====================
  startDinoGame() {
    this.title.textContent = 'Chrome Dino Runner';
    this.topbar.style.backgroundColor = '#78716c';

    this.content.innerHTML = `
      <div class="w-full h-full flex flex-col justify-between bg-[#f7f7f7] p-1 rounded relative select-none" id="dino-wrap">
        <canvas id="dino-cvs" width="300" height="175" class="w-full h-full block rounded cursor-pointer"></canvas>
        <div id="dino-overlay" class="hidden absolute inset-0 bg-black/60 backdrop-blur-[1px] flex flex-col items-center justify-center text-white text-center rounded z-10 p-2">
          <div id="dino-card" class="bg-slate-900/95 border border-amber-500/70 rounded-xl p-2.5 shadow-2xl max-w-[220px] w-full flex flex-col items-center pointer-events-auto">
            <div class="font-black text-sm text-amber-400 mb-0.5 drop-shadow">G A M E   O V E R</div>
            <div id="dino-final-score" class="text-[9px] text-slate-200 mb-2">Score : 0</div>
            <div class="flex items-center gap-1.5 w-full justify-center">
              <button id="dino-restart-btn" class="flex-1 py-1 px-2 bg-slate-700 hover:bg-slate-600 text-white text-[9px] font-bold rounded shadow transition cursor-pointer">
                🔄 Rejouer (OK)
              </button>
              <button id="dino-overlay-hub-btn" class="py-1 px-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-[9px] font-bold rounded shadow transition cursor-pointer">
                🏠 Hub (Échap)
              </button>
            </div>
            <button id="dino-toggle-board-btn" class="mt-1.5 text-[8px] text-amber-300 hover:text-white underline cursor-pointer">
              👁️ Voir le parcours / Masquer le menu
            </button>
          </div>
          <button id="dino-min-pill" class="hidden absolute top-1.5 right-1.5 px-2 py-0.5 bg-slate-900/90 border border-amber-500/70 text-[8px] text-amber-300 rounded font-bold cursor-pointer shadow">
            📋 Menu fin
          </button>
        </div>
        <div class="flex items-center justify-between px-1 text-[8px] text-slate-500">
          <span id="dino-status">Clic / Espace : Sauter • S : Baisser</span>
          <div class="flex items-center gap-1" id="dino-action-btns">
            <button id="dino-jump-btn" class="px-2.5 py-0.5 bg-slate-300 hover:bg-slate-400 text-slate-900 rounded font-bold cursor-pointer">⬆️ Sauter</button>
            <button id="dino-duck-btn" class="px-2.5 py-0.5 bg-slate-300 hover:bg-slate-400 text-slate-900 rounded font-bold cursor-pointer">⬇️ Baisser</button>
          </div>
          <button id="dino-back-btn" class="px-1.5 py-0.5 bg-slate-300 hover:bg-slate-400 text-slate-700 rounded cursor-pointer">Hub</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('dino-cvs');
    const ctx = canvas.getContext('2d');
    const overlay = document.getElementById('dino-overlay');
    const cardEl = document.getElementById('dino-card');
    const minPill = document.getElementById('dino-min-pill');
    const toggleBoardBtn = document.getElementById('dino-toggle-board-btn');
    const overlayHubBtn = document.getElementById('dino-overlay-hub-btn');
    const finalScoreEl = document.getElementById('dino-final-score');
    const restartBtn = document.getElementById('dino-restart-btn');
    const jumpBtn = document.getElementById('dino-jump-btn');
    const duckBtn = document.getElementById('dino-duck-btn');
    const backBtn = document.getElementById('dino-back-btn');
    const actionBtns = document.getElementById('dino-action-btns');
    const statusEl = document.getElementById('dino-status');

    const groundY = 145;
    let dinoY = groundY - 26;
    let velY = 0;
    let onGround = true;
    let ducking = false;
    let score = 0;
    let hiScore = parseInt(safeStorageGet('equalib_dino_hi', '0'), 10) || 0;
    let speed = 3.8;
    let tick = 0;
    let gameOver = false;

    this.dinoIsGameOver = () => gameOver;

    let obstacles = [
      { x: 380, type: 0 }
    ];

    const triggerGameOver = () => {
      gameOver = true;
      if (finalScoreEl) finalScoreEl.textContent = `Score final : ${score} (Record : ${hiScore})`;
      actionBtns?.classList.add('hidden');
      if (statusEl) statusEl.textContent = 'Partie terminée';
      overlay.classList.remove('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    this.dinoJump = () => {
      if (gameOver) { this.dinoRestart(); return; }
      if (onGround) {
        velY = -8.6;
        onGround = false;
        window.soundFx?.playClick?.();
      }
    };

    this.dinoDuck = (val) => {
      ducking = val;
    };

    this.dinoRestart = () => {
      dinoY = groundY - 26;
      velY = 0;
      onGround = true;
      ducking = false;
      score = 0;
      speed = 3.8;
      tick = 0;
      obstacles = [{ x: 380, type: 0 }];
      gameOver = false;
      actionBtns?.classList.remove('hidden');
      if (statusEl) statusEl.textContent = 'Clic / Espace : Sauter • S : Baisser';
      overlay.classList.add('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    if (restartBtn) restartBtn.addEventListener('click', () => this.dinoRestart());
    if (jumpBtn) jumpBtn.addEventListener('click', () => this.dinoJump());
    if (duckBtn) {
      duckBtn.addEventListener('mousedown', () => this.dinoDuck(true));
      duckBtn.addEventListener('mouseup', () => this.dinoDuck(false));
      duckBtn.addEventListener('touchstart', (e) => { e.preventDefault(); this.dinoDuck(true); });
      duckBtn.addEventListener('touchend', () => this.dinoDuck(false));
    }
    if (backBtn) backBtn.addEventListener('click', () => this.returnToMenu());
    if (overlayHubBtn) overlayHubBtn.addEventListener('click', () => this.returnToMenu());
    if (toggleBoardBtn) {
      toggleBoardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.add('hidden');
        minPill?.classList.remove('hidden');
      });
    }
    if (minPill) {
      minPill.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.remove('hidden');
        minPill?.classList.add('hidden');
      });
    }
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          if (cardEl?.classList.contains('hidden')) {
            cardEl?.classList.remove('hidden');
            minPill?.classList.add('hidden');
          } else {
            this.dinoRestart();
          }
        }
      });
    }
    canvas.addEventListener('click', () => this.dinoJump());

    const loop = () => {
      tick++;

      if (!gameOver) {
        if (!onGround) {
          velY += 0.58;
          dinoY += velY;
          if (dinoY >= groundY - 26) {
            dinoY = groundY - 26;
            velY = 0;
            onGround = true;
          }
        }

        if (tick % 6 === 0) {
          score++;
          if (score > hiScore) {
            hiScore = score;
            safeStorageSet('equalib_dino_hi', hiScore.toString());
          }
          if (speed < 7.2) speed += 0.003;
        }

        obstacles.forEach(o => {
          o.x -= speed;
          const dW = ducking ? 28 : 18;
          const dH = ducking ? 14 : 26;
          const dY = ducking ? groundY - 14 : dinoY;
          const dX = 35;

          const oW = (o.type === 0 ? 12 : 20);
          const oH = (o.type === 0 ? 24 : 14);
          const oY = (o.type === 0 ? groundY - 24 : groundY - 36);

          if (dX < o.x + oW && dX + dW > o.x && dY < oY + oH && dY + dH > oY) {
            window.soundFx?.playHit?.();
            triggerGameOver();
          }
        });

        if (obstacles.length > 0 && obstacles[0].x < -30) {
          obstacles.shift();
        }

        const lastObstacle = obstacles[obstacles.length - 1];
        if (!lastObstacle || lastObstacle.x < canvas.width - (160 + Math.random() * 100)) {
          const isPtero = (score > 120 && Math.random() < 0.35);
          obstacles.push({
            x: canvas.width + 30,
            type: isPtero ? 1 : 0
          });
        }
      }

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, groundY, canvas.width, 2);
      for (let x = 0; x < canvas.width; x += 16) {
        const offset = ((x - (tick * speed) % 16) + 16) % 16;
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(x + offset, groundY + 4, 3, 1);
        if (x % 32 === 0) ctx.fillRect(x + offset + 6, groundY + 8, 5, 1);
      }

      ctx.fillStyle = '#cbd5e1';
      const c1X = (320 - (tick * 0.4) % 360);
      const c2X = (160 - (tick * 0.4) % 360 + 360) % 360;
      ctx.fillRect(c1X, 28, 30, 8);
      ctx.fillRect(c1X + 8, 22, 16, 6);
      ctx.fillRect(c2X, 48, 26, 7);

      ctx.fillStyle = '#334155';
      const dX = 35;
      if (ducking && onGround) {
        ctx.fillRect(dX, groundY - 14, 28, 12);
        ctx.fillRect(dX + 26, groundY - 12, 6, 6);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(dX + 28, groundY - 10, 2, 2);
      } else {
        ctx.fillRect(dX + 4, dinoY + 4, 14, 18);
        ctx.fillRect(dX + 12, dinoY, 12, 10);
        ctx.fillRect(dX + 16, dinoY + 2, 8, 4);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(dX + 18, dinoY + 2, 2, 2);
        ctx.fillStyle = '#334155';
        ctx.fillRect(dX + 14, dinoY + 12, 4, 3);
        ctx.fillRect(dX, dinoY + 8, 4, 6);
        ctx.fillRect(dX - 2, dinoY + 6, 3, 4);

        if (onGround) {
          const legFrame = Math.floor(tick / 4) % 2;
          if (legFrame === 0) {
            ctx.fillRect(dX + 6, dinoY + 22, 3, 4);
            ctx.fillRect(dX + 13, dinoY + 20, 3, 3);
          } else {
            ctx.fillRect(dX + 6, dinoY + 20, 3, 3);
            ctx.fillRect(dX + 13, dinoY + 22, 3, 4);
          }
        } else {
          ctx.fillRect(dX + 6, dinoY + 21, 3, 3);
          ctx.fillRect(dX + 12, dinoY + 21, 3, 3);
        }
      }

      obstacles.forEach(o => {
        if (o.type === 0) {
          ctx.fillStyle = '#16a34a';
          ctx.fillRect(o.x + 4, groundY - 24, 5, 24);
          ctx.fillRect(o.x, groundY - 18, 4, 3);
          ctx.fillRect(o.x, groundY - 22, 3, 7);
          ctx.fillRect(o.x + 9, groundY - 14, 4, 3);
          ctx.fillRect(o.x + 10, groundY - 18, 3, 7);
        } else {
          ctx.fillStyle = '#dc2626';
          const pY = groundY - 36;
          const wingUp = (Math.floor(tick / 6) % 2 === 0);
          ctx.fillRect(o.x + 4, pY + 4, 14, 6);
          ctx.fillRect(o.x, pY + 2, 5, 4);
          if (wingUp) {
            ctx.fillRect(o.x + 8, pY - 6, 6, 10);
          } else {
            ctx.fillRect(o.x + 8, pY + 6, 6, 8);
          }
        }
      });

      ctx.fillStyle = '#475569';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`HI ${String(hiScore).padStart(5, '0')}  ${String(score).padStart(5, '0')}`, canvas.width - 130, 18);

      this.gameLoopId = requestAnimationFrame(loop);
    };

    loop();
  }

  // ==================== MINI JEU SPACE INVADERS ====================
  startSpaceInvadersGame() {
    this.title.textContent = 'Space Invaders Retro';
    this.topbar.style.backgroundColor = '#10b981';

    this.content.innerHTML = `
      <div class="w-full h-full flex flex-col justify-between bg-[#04060d] p-1 rounded relative select-none">
        <canvas id="invaders-cvs" width="300" height="175" class="w-full h-full block rounded cursor-crosshair"></canvas>
        <div id="invaders-overlay" class="hidden absolute inset-0 bg-black/60 backdrop-blur-[1px] flex flex-col items-center justify-center text-white text-center rounded z-10 p-2">
          <div id="invaders-card" class="bg-slate-900/95 border border-emerald-500/70 rounded-xl p-2.5 shadow-2xl max-w-[220px] w-full flex flex-col items-center pointer-events-auto">
            <div id="invaders-msg" class="font-black text-sm text-emerald-400 mb-0.5 drop-shadow">VICTOIRE !</div>
            <div id="invaders-score-final" class="text-[9px] text-slate-300 mb-2">Score : 0</div>
            <div class="flex items-center gap-1.5 w-full justify-center">
              <button id="invaders-restart-btn" class="flex-1 py-1 px-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-bold rounded shadow transition cursor-pointer">
                🔄 Rejouer (OK)
              </button>
              <button id="invaders-overlay-hub-btn" class="py-1 px-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[9px] font-bold rounded shadow transition cursor-pointer">
                🏠 Hub (Échap)
              </button>
            </div>
            <button id="invaders-toggle-board-btn" class="mt-1.5 text-[8px] text-emerald-300 hover:text-white underline cursor-pointer">
              👁️ Voir la zone / Masquer le menu
            </button>
          </div>
          <button id="invaders-min-pill" class="hidden absolute top-1.5 right-1.5 px-2 py-0.5 bg-slate-900/90 border border-emerald-500/70 text-[8px] text-emerald-300 rounded font-bold cursor-pointer shadow">
            📋 Menu fin
          </button>
        </div>
        <div class="flex items-center justify-between px-1 text-[8px] text-slate-400">
          <span id="invaders-status">Souris / ◄►: Canon • Clic / OK: Tirer</span>
          <div class="flex items-center gap-1" id="invaders-action-btns">
            <button id="invaders-left-btn" class="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-bold cursor-pointer">◀</button>
            <button id="invaders-fire-btn" class="px-2.5 py-0.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded font-bold cursor-pointer">🔴 Tir</button>
            <button id="invaders-right-btn" class="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-bold cursor-pointer">▶</button>
          </div>
          <button id="invaders-back-btn" class="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer">Hub</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('invaders-cvs');
    const ctx = canvas.getContext('2d');
    const overlay = document.getElementById('invaders-overlay');
    const cardEl = document.getElementById('invaders-card');
    const minPill = document.getElementById('invaders-min-pill');
    const toggleBoardBtn = document.getElementById('invaders-toggle-board-btn');
    const overlayHubBtn = document.getElementById('invaders-overlay-hub-btn');
    const msgEl = document.getElementById('invaders-msg');
    const finalScoreEl = document.getElementById('invaders-score-final');
    const restartBtn = document.getElementById('invaders-restart-btn');
    const leftBtn = document.getElementById('invaders-left-btn');
    const rightBtn = document.getElementById('invaders-right-btn');
    const fireBtn = document.getElementById('invaders-fire-btn');
    const backBtn = document.getElementById('invaders-back-btn');
    const actionBtns = document.getElementById('invaders-action-btns');
    const statusEl = document.getElementById('invaders-status');

    let canX = 140;
    const canW = 20;
    let bullet = null;
    let alienBombs = [];
    let alienDir = 1;
    let alienX = 25;
    let alienY = 24;
    let alienSpeedX = 4;
    let score = 0;
    let gameOver = false;
    let tick = 0;

    this.invadersIsGameOver = () => gameOver;

    let bunkers = [
      { x: 45, y: 130, hp: 4 },
      { x: 135, y: 130, hp: 4 },
      { x: 225, y: 130, hp: 4 }
    ];

    let aliens = [];
    const initAliens = () => {
      aliens = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 6; c++) {
          aliens.push({ r, c, alive: true, pts: (3 - r) * 10 });
        }
      }
    };
    initAliens();

    const triggerGameOver = (title, cls) => {
      gameOver = true;
      msgEl.textContent = title;
      msgEl.className = cls;
      if (finalScoreEl) finalScoreEl.textContent = `Score final : ${score}`;
      actionBtns?.classList.add('hidden');
      if (statusEl) statusEl.textContent = 'Partie terminée';
      overlay.classList.remove('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    this.invadersMove = (dir) => {
      if (gameOver) return;
      canX = Math.max(10, Math.min(canvas.width - canW - 10, canX + dir * 14));
    };

    this.invadersShoot = () => {
      if (gameOver) { this.invadersRestart(); return; }
      if (!bullet) {
        bullet = { x: canX + canW / 2 - 1, y: 150 };
        window.soundFx?.playClick?.();
      }
    };

    this.invadersRestart = () => {
      canX = 140;
      bullet = null;
      alienBombs = [];
      alienDir = 1;
      alienX = 25;
      alienY = 24;
      alienSpeedX = 4;
      score = 0;
      gameOver = false;
      tick = 0;
      bunkers = [
        { x: 45, y: 130, hp: 4 },
        { x: 135, y: 130, hp: 4 },
        { x: 225, y: 130, hp: 4 }
      ];
      initAliens();
      actionBtns?.classList.remove('hidden');
      if (statusEl) statusEl.textContent = 'Souris / ◄►: Canon • Clic / OK: Tirer';
      overlay.classList.add('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    if (restartBtn) restartBtn.addEventListener('click', () => this.invadersRestart());
    if (leftBtn) leftBtn.addEventListener('click', () => this.invadersMove(-1));
    if (rightBtn) rightBtn.addEventListener('click', () => this.invadersMove(1));
    if (fireBtn) fireBtn.addEventListener('click', () => this.invadersShoot());
    if (backBtn) backBtn.addEventListener('click', () => this.returnToMenu());
    if (overlayHubBtn) overlayHubBtn.addEventListener('click', () => this.returnToMenu());
    if (toggleBoardBtn) {
      toggleBoardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.add('hidden');
        minPill?.classList.remove('hidden');
      });
    }
    if (minPill) {
      minPill.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.remove('hidden');
        minPill?.classList.add('hidden');
      });
    }
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          if (cardEl?.classList.contains('hidden')) {
            cardEl?.classList.remove('hidden');
            minPill?.classList.add('hidden');
          } else {
            this.invadersRestart();
          }
        }
      });
    }

    canvas.addEventListener('mousemove', (e) => {
      if (gameOver) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const targetX = (e.clientX - rect.left) * scaleX - canW / 2;
      canX = Math.max(10, Math.min(canvas.width - canW - 10, targetX));
    });

    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (gameOver || !e.touches[0]) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const targetX = (e.touches[0].clientX - rect.left) * scaleX - canW / 2;
      canX = Math.max(10, Math.min(canvas.width - canW - 10, targetX));
    }, { passive: false });

    canvas.addEventListener('click', () => this.invadersShoot());

    const loop = () => {
      tick++;

      if (!gameOver) {
        const aliveCount = aliens.filter(a => a.alive).length;
        const moveInterval = Math.max(6, Math.floor(aliveCount * 1.5));

        if (tick % moveInterval === 0) {
          alienX += alienDir * alienSpeedX;
          if (alienX > 90 || alienX < 15) {
            alienDir = -alienDir;
            alienY += 7;
          }
        }

        if (tick % 45 === 0 && aliveCount > 0 && alienBombs.length < 3) {
          const livingAliens = aliens.filter(a => a.alive);
          const shooter = livingAliens[Math.floor(Math.random() * livingAliens.length)];
          const sx = alienX + shooter.c * 32 + 8;
          const sy = alienY + shooter.r * 18 + 12;
          alienBombs.push({ x: sx, y: sy });
        }

        if (bullet) {
          bullet.y -= 6;
          if (bullet.y < 4) bullet = null;
          else {
            aliens.forEach(a => {
              if (a.alive && bullet) {
                const ax = alienX + a.c * 32;
                const ay = alienY + a.r * 18;
                if (bullet.x >= ax && bullet.x <= ax + 20 && bullet.y >= ay && bullet.y <= ay + 14) {
                  a.alive = false;
                  bullet = null;
                  score += a.pts;
                  window.soundFx?.playScore?.();
                }
              }
            });

            bunkers.forEach(b => {
              if (b.hp > 0 && bullet) {
                if (bullet.x >= b.x && bullet.x <= b.x + 28 && bullet.y >= b.y && bullet.y <= b.y + 12) {
                  b.hp--;
                  bullet = null;
                }
              }
            });
          }
        }

        alienBombs.forEach((b, idx) => {
          b.y += 3.2;

          bunkers.forEach(bk => {
            if (bk.hp > 0 && b.x >= bk.x && b.x <= bk.x + 28 && b.y >= bk.y && b.y <= bk.y + 12) {
              bk.hp--;
              alienBombs.splice(idx, 1);
            }
          });

          if (b && b.x >= canX && b.x <= canX + canW && b.y >= 152 && b.y <= 164) {
            window.soundFx?.playHit?.();
            triggerGameOver('VAISSEAU DÉTRUIT !', 'font-black text-sm text-red-400 mb-0.5 drop-shadow');
          }

          if (b && b.y > canvas.height) {
            alienBombs.splice(idx, 1);
          }
        });

        if (aliveCount === 0) {
          triggerGameOver('TERRE SAUVÉE ! VICTOIRE !', 'font-black text-sm text-emerald-400 mb-0.5 drop-shadow');
        } else if (aliens.some(a => a.alive && (alienY + a.r * 18 >= 134))) {
          triggerGameOver('INVASION RÉUSSIE ! GAME OVER', 'font-black text-sm text-red-400 mb-0.5 drop-shadow');
        }
      }

      ctx.fillStyle = '#04060d';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      for (let i = 0; i < 20; i++) {
        const sx = (i * 47 + tick * 0.2) % canvas.width;
        const sy = (i * 29) % (canvas.height - 30);
        ctx.fillRect(sx, sy, 1, 1);
      }

      bunkers.forEach(b => {
        if (b.hp > 0) {
          ctx.fillStyle = b.hp === 4 ? '#22c55e' : (b.hp === 3 ? '#84cc16' : (b.hp === 2 ? '#eab308' : '#ef4444'));
          ctx.fillRect(b.x, b.y, 28, 10);
          ctx.fillRect(b.x + 4, b.y - 3, 20, 3);
          ctx.fillStyle = '#04060d';
          ctx.fillRect(b.x + 9, b.y + 4, 10, 6);
        }
      });

      ctx.fillStyle = '#22c55e';
      ctx.fillRect(canX, 154, canW, 7);
      ctx.fillRect(canX + 4, 150, 12, 4);
      ctx.fillRect(canX + 8, 146, 4, 4);

      if (bullet) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(bullet.x, bullet.y, 2, 7);
      }

      ctx.fillStyle = '#f43f5e';
      alienBombs.forEach(b => {
        ctx.fillRect(b.x, b.y, 2, 5);
      });

      const animFrame = Math.floor(tick / 15) % 2;
      aliens.forEach(a => {
        if (a.alive) {
          const ax = alienX + a.c * 32;
          const ay = alienY + a.r * 18;
          ctx.fillStyle = (a.r === 0 ? '#facc15' : (a.r === 1 ? '#06b6d4' : '#ec4899'));

          ctx.fillRect(ax + 3, ay + 2, 14, 8);
          ctx.fillRect(ax + 5, ay, 2, 2);
          ctx.fillRect(ax + 13, ay, 2, 2);
          if (animFrame === 0) {
            ctx.fillRect(ax + 1, ay + 6, 2, 4);
            ctx.fillRect(ax + 17, ay + 6, 2, 4);
          } else {
            ctx.fillRect(ax + 4, ay + 10, 2, 3);
            ctx.fillRect(ax + 14, ay + 10, 2, 3);
          }
          ctx.fillStyle = '#04060d';
          ctx.fillRect(ax + 6, ay + 4, 2, 2);
          ctx.fillRect(ax + 12, ay + 4, 2, 2);
        }
      });

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 166, canvas.width, 2);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`SCORE: ${score}`, 10, 14);

      this.gameLoopId = requestAnimationFrame(loop);
    };

    loop();
  }

  // ==================== MINI JEU CASSE-BRIQUES ====================
  startBreakoutGame() {
    this.title.textContent = 'Casse-Briques (Breakout)';
    this.topbar.style.backgroundColor = '#f59e0b';

    this.content.innerHTML = `
      <div class="w-full h-full flex flex-col justify-between bg-[#080914] p-1 rounded relative select-none">
        <canvas id="breakout-cvs" width="300" height="175" class="w-full h-full block rounded cursor-pointer"></canvas>
        <div id="breakout-overlay" class="hidden absolute inset-0 bg-black/60 backdrop-blur-[1px] flex flex-col items-center justify-center text-white text-center rounded z-10 p-2">
          <div id="breakout-card" class="bg-slate-900/95 border border-amber-500/70 rounded-xl p-2.5 shadow-2xl max-w-[220px] w-full flex flex-col items-center pointer-events-auto">
            <div id="breakout-msg" class="font-black text-sm text-amber-400 mb-0.5 drop-shadow">VICTOIRE !</div>
            <div id="breakout-score-final" class="text-[9px] text-slate-300 mb-2">Score : 0</div>
            <div class="flex items-center gap-1.5 w-full justify-center">
              <button id="breakout-restart-btn" class="flex-1 py-1 px-2 bg-amber-600 hover:bg-amber-500 text-white text-[9px] font-bold rounded shadow transition cursor-pointer">
                🔄 Rejouer (OK)
              </button>
              <button id="breakout-overlay-hub-btn" class="py-1 px-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[9px] font-bold rounded shadow transition cursor-pointer">
                🏠 Hub (Échap)
              </button>
            </div>
            <button id="breakout-toggle-board-btn" class="mt-1.5 text-[8px] text-amber-300 hover:text-white underline cursor-pointer">
              👁️ Voir le jeu / Masquer le menu
            </button>
          </div>
          <button id="breakout-min-pill" class="hidden absolute top-1.5 right-1.5 px-2 py-0.5 bg-slate-900/90 border border-amber-500/70 text-[8px] text-amber-300 rounded font-bold cursor-pointer shadow">
            📋 Menu fin
          </button>
        </div>
        <div class="flex items-center justify-between px-1 text-[8px] text-slate-400">
          <span id="breakout-status">Souris / ◄►: Raquette • Clic / OK: Lancer</span>
          <div class="flex items-center gap-1" id="breakout-action-btns">
            <button id="breakout-left-btn" class="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-bold cursor-pointer">◀</button>
            <button id="breakout-launch-btn" class="px-2.5 py-0.5 bg-amber-700 hover:bg-amber-600 text-white rounded font-bold cursor-pointer">🚀 Lancer</button>
            <button id="breakout-right-btn" class="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-bold cursor-pointer">▶</button>
          </div>
          <button id="breakout-back-btn" class="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer">Hub</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('breakout-cvs');
    const ctx = canvas.getContext('2d');
    const overlay = document.getElementById('breakout-overlay');
    const cardEl = document.getElementById('breakout-card');
    const minPill = document.getElementById('breakout-min-pill');
    const toggleBoardBtn = document.getElementById('breakout-toggle-board-btn');
    const overlayHubBtn = document.getElementById('breakout-overlay-hub-btn');
    const msgEl = document.getElementById('breakout-msg');
    const finalScoreEl = document.getElementById('breakout-score-final');
    const restartBtn = document.getElementById('breakout-restart-btn');
    const launchBtn = document.getElementById('breakout-launch-btn');
    const leftBtn = document.getElementById('breakout-left-btn');
    const rightBtn = document.getElementById('breakout-right-btn');
    const backBtn = document.getElementById('breakout-back-btn');
    const actionBtns = document.getElementById('breakout-action-btns');
    const statusEl = document.getElementById('breakout-status');

    let padX = 125;
    const padW = 46;
    const padH = 7;
    let bx = padX + padW / 2;
    let by = 150;
    let bvx = 2.6;
    let bvy = -2.8;
    let attached = true;
    let lives = 3;
    let score = 0;
    let gameOver = false;
    let autoLaunchTimer = 0;

    this.breakoutIsGameOver = () => gameOver;

    let bricks = [];
    const initBricks = () => {
      bricks = [];
      const cols = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4'];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 8; c++) {
          bricks.push({ r, c, col: cols[r], alive: true, pts: (5 - r) * 10 });
        }
      }
    };
    initBricks();

    const triggerGameOver = (title, cls) => {
      gameOver = true;
      msgEl.textContent = title;
      msgEl.className = cls;
      if (finalScoreEl) finalScoreEl.textContent = `Score final : ${score}`;
      actionBtns?.classList.add('hidden');
      if (statusEl) statusEl.textContent = 'Partie terminée';
      overlay.classList.remove('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    this.breakoutMove = (dir) => {
      if (gameOver) return;
      padX = Math.max(8, Math.min(canvas.width - padW - 8, padX + dir * 16));
      if (attached) bx = padX + padW / 2;
      autoLaunchTimer++;
      if (attached && autoLaunchTimer > 12) {
        this.breakoutLaunch();
      }
    };

    this.breakoutLaunch = () => {
      if (gameOver) { this.breakoutRestart(); return; }
      if (attached) {
        attached = false;
        bvx = (Math.random() < 0.5 ? 2.5 : -2.5);
        bvy = -3.0;
        window.soundFx?.playClick?.();
      }
    };

    this.breakoutRestart = () => {
      padX = 125;
      bx = padX + padW / 2;
      by = 150;
      attached = true;
      lives = 3;
      score = 0;
      gameOver = false;
      autoLaunchTimer = 0;
      initBricks();
      actionBtns?.classList.remove('hidden');
      if (statusEl) statusEl.textContent = 'Souris / ◄►: Raquette • Clic / OK: Lancer';
      overlay.classList.add('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    if (restartBtn) restartBtn.addEventListener('click', () => this.breakoutRestart());
    if (launchBtn) launchBtn.addEventListener('click', () => this.breakoutLaunch());
    if (leftBtn) leftBtn.addEventListener('click', () => this.breakoutMove(-1));
    if (rightBtn) rightBtn.addEventListener('click', () => this.breakoutMove(1));
    if (backBtn) backBtn.addEventListener('click', () => this.returnToMenu());
    if (overlayHubBtn) overlayHubBtn.addEventListener('click', () => this.returnToMenu());
    if (toggleBoardBtn) {
      toggleBoardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.add('hidden');
        minPill?.classList.remove('hidden');
      });
    }
    if (minPill) {
      minPill.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.remove('hidden');
        minPill?.classList.add('hidden');
      });
    }
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          if (cardEl?.classList.contains('hidden')) {
            cardEl?.classList.remove('hidden');
            minPill?.classList.add('hidden');
          } else {
            this.breakoutRestart();
          }
        }
      });
    }

    canvas.addEventListener('click', () => {
      if (attached) this.breakoutLaunch();
      else if (gameOver) this.breakoutRestart();
    });

    canvas.addEventListener('mousemove', (e) => {
      if (gameOver) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const targetX = (e.clientX - rect.left) * scaleX - padW / 2;
      padX = Math.max(8, Math.min(canvas.width - padW - 8, targetX));
      if (attached) bx = padX + padW / 2;
    });

    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      if (gameOver || !e.touches[0]) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const targetX = (e.touches[0].clientX - rect.left) * scaleX - padW / 2;
      padX = Math.max(8, Math.min(canvas.width - padW - 8, targetX));
      if (attached) bx = padX + padW / 2;
    }, { passive: false });

    let tick = 0;
    const loop = () => {
      tick++;

      if (!gameOver) {
        if (!attached) {
          bx += bvx;
          by += bvy;

          if (bx <= 4) {
            bx = 4;
            bvx = Math.abs(bvx);
          } else if (bx >= canvas.width - 10) {
            bx = canvas.width - 10;
            bvx = -Math.abs(bvx);
          }

          if (by <= 18) {
            by = 18;
            bvy = Math.abs(bvy);
          }

          if (bvy > 0 && by + 6 >= 156 && by <= 162 && bx + 6 >= padX && bx <= padX + padW) {
            by = 150;
            const rel = ((bx + 3) - (padX + padW / 2)) / (padW / 2);
            bvx = rel * 4.2;
            bvy = -Math.max(2.4, Math.sqrt(Math.max(4, 20 - bvx * bvx)));
            window.soundFx?.playClick?.();
          }

          bricks.forEach(b => {
            if (b.alive) {
              const rx = 10 + b.c * 35;
              const ry = 26 + b.r * 11;
              if (bx + 6 >= rx && bx <= rx + 32 && by + 6 >= ry && by <= ry + 8) {
                b.alive = false;
                bvy = -bvy;
                score += b.pts;
                window.soundFx?.playScore?.();
              }
            }
          });

          if (by > canvas.height) {
            lives--;
            window.soundFx?.playHit?.();
            attached = true;
            autoLaunchTimer = 0;
            bx = padX + padW / 2;
            by = 150;
            if (lives <= 0) {
              triggerGameOver('GAME OVER !', 'font-black text-sm text-red-400 mb-0.5 drop-shadow');
            }
          }

          if (bricks.every(b => !b.alive)) {
            triggerGameOver('TABLEAU VIDÉ ! VICTOIRE !', 'font-black text-sm text-amber-400 mb-0.5 drop-shadow');
          }
        }
      }

      ctx.fillStyle = '#080914';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      bricks.forEach(b => {
        if (b.alive) {
          const rx = 10 + b.c * 35;
          const ry = 26 + b.r * 11;
          ctx.fillStyle = b.col;
          ctx.fillRect(rx, ry, 32, 8);
          ctx.fillStyle = 'rgba(255,255,255,0.3)';
          ctx.fillRect(rx, ry, 32, 2);
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.fillRect(rx, ry + 6, 32, 2);
        }
      });

      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(padX, 156, padW, padH);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(padX + 2, 157, padW - 4, 2);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx, by, 6, 6);

      if (attached && !gameOver) {
        ctx.fillStyle = (Math.floor(tick / 18) % 2 === 0) ? '#facc15' : '#e2e8f0';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('[ CLIQUEZ ou OK : LANCER LA BALLE ]', 45, 142);
      }

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`SCORE: ${score}`, 10, 14);

      let heartStr = '';
      for (let i = 0; i < lives; i++) heartStr += '❤️ ';
      ctx.fillText(heartStr, canvas.width - 70, 14);

      this.gameLoopId = requestAnimationFrame(loop);
    };

    loop();
  }

  // ==================== MINI JEU PUISSANCE 4 ====================
  startPuissance4Game() {
    this.title.textContent = 'Puissance 4';
    this.topbar.style.backgroundColor = '#3b82f6';

    this.content.innerHTML = `
      <div class="w-full h-full flex flex-col justify-between bg-[#0b132b] p-1 rounded relative select-none">
        <canvas id="p4-cvs" width="300" height="165" class="w-full h-full block rounded cursor-pointer"></canvas>
        <div id="p4-overlay" class="hidden absolute inset-0 bg-black/60 backdrop-blur-[1px] flex flex-col items-center justify-center text-white text-center rounded z-10 p-2">
          <div id="p4-card" class="bg-slate-900/95 border border-blue-500/70 rounded-xl p-2.5 shadow-2xl max-w-[220px] w-full flex flex-col items-center pointer-events-auto">
            <div id="p4-msg" class="font-black text-sm text-yellow-400 mb-0.5 drop-shadow">VICTOIRE !</div>
            <div id="p4-submsg" class="text-[9px] text-slate-300 mb-2">Alignement de 4 jetons réussi !</div>
            <div class="flex items-center gap-1.5 w-full justify-center">
              <button id="p4-restart-btn" class="flex-1 py-1 px-2 bg-blue-600 hover:bg-blue-500 text-white text-[9px] font-bold rounded shadow transition cursor-pointer">
                🔄 Rejouer (OK)
              </button>
              <button id="p4-overlay-hub-btn" class="py-1 px-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[9px] font-bold rounded shadow transition cursor-pointer">
                🏠 Hub (Échap)
              </button>
            </div>
            <button id="p4-toggle-board-btn" class="mt-1.5 text-[8px] text-blue-300 hover:text-white underline cursor-pointer">
              👁️ Voir la grille / Masquer le menu
            </button>
          </div>
          <button id="p4-min-pill" class="hidden absolute top-1.5 right-1.5 px-2 py-0.5 bg-slate-900/90 border border-blue-500/70 text-[8px] text-yellow-300 rounded font-bold cursor-pointer shadow">
            📋 Menu fin
          </button>
        </div>
        <div class="flex items-center justify-between px-1 text-[8px] text-slate-300 pt-0.5">
          <span id="p4-turn-status" class="font-bold text-yellow-400">À votre tour (Jaune)</span>
          <div class="flex items-center gap-0.5" id="p4-cols-bar">
            <button class="p4-col-btn px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-mono font-bold cursor-pointer" data-col="0">1</button>
            <button class="p4-col-btn px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-mono font-bold cursor-pointer" data-col="1">2</button>
            <button class="p4-col-btn px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-mono font-bold cursor-pointer" data-col="2">3</button>
            <button class="p4-col-btn px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-mono font-bold cursor-pointer" data-col="3">4</button>
            <button class="p4-col-btn px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-mono font-bold cursor-pointer" data-col="4">5</button>
            <button class="p4-col-btn px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-mono font-bold cursor-pointer" data-col="5">6</button>
            <button class="p4-col-btn px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-white rounded font-mono font-bold cursor-pointer" data-col="6">7</button>
          </div>
          <button id="p4-back-btn" class="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer">Hub</button>
        </div>
      </div>
    `;

    const canvas = document.getElementById('p4-cvs');
    const ctx = canvas.getContext('2d');
    const overlay = document.getElementById('p4-overlay');
    const cardEl = document.getElementById('p4-card');
    const minPill = document.getElementById('p4-min-pill');
    const toggleBoardBtn = document.getElementById('p4-toggle-board-btn');
    const overlayHubBtn = document.getElementById('p4-overlay-hub-btn');
    const msgEl = document.getElementById('p4-msg');
    const submsgEl = document.getElementById('p4-submsg');
    const statusEl = document.getElementById('p4-turn-status');
    const colsBar = document.getElementById('p4-cols-bar');
    const restartBtn = document.getElementById('p4-restart-btn');
    const backBtn = document.getElementById('p4-back-btn');
    const colBtns = (this.content && this.content.querySelectorAll) ? this.content.querySelectorAll('.p4-col-btn') : (typeof document !== 'undefined' && document.querySelectorAll ? document.querySelectorAll('.p4-col-btn') : []);

    let board = [
      [0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0]
    ];
    let selCol = 3;
    let curPlayer = 1;
    let gameOver = false;
    let droppingPiece = null;
    let winLine = null;

    this.p4IsGameOver = () => gameOver;

    const checkWin = (p) => {
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 4; c++) {
          if (board[r][c] === p && board[r][c+1] === p && board[r][c+2] === p && board[r][c+3] === p) {
            return [{r,c}, {r,c:c+1}, {r,c:c+2}, {r,c:c+3}];
          }
        }
      }
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 7; c++) {
          if (board[r][c] === p && board[r+1][c] === p && board[r+2][c] === p && board[r+3][c] === p) {
            return [{r,c}, {r:r+1,c}, {r:r+2,c}, {r:r+3,c}];
          }
        }
      }
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 4; c++) {
          if (board[r][c] === p && board[r+1][c+1] === p && board[r+2][c+2] === p && board[r+3][c+3] === p) {
            return [{r,c}, {r:r+1,c:c+1}, {r:r+2,c:c+2}, {r:r+3,c:c+3}];
          }
        }
      }
      for (let r = 3; r < 6; r++) {
        for (let c = 0; c < 4; c++) {
          if (board[r][c] === p && board[r-1][c+1] === p && board[r-2][c+2] === p && board[r-3][c+3] === p) {
            return [{r,c}, {r:r-1,c:c+1}, {r:r-2,c:c+2}, {r:r-3,c:c+3}];
          }
        }
      }
      return null;
    };

    const getLowest = (c) => {
      for (let r = 5; r >= 0; r--) {
        if (board[r][c] === 0) return r;
      }
      return -1;
    };

    this.p4Move = (dir) => {
      if (gameOver || curPlayer !== 1 || droppingPiece) return;
      selCol = Math.max(0, Math.min(6, selCol + dir));
      window.soundFx?.playClick?.();
    };

    this.p4DropCol = (c) => {
      if (gameOver) { this.p4Restart(); return; }
      if (curPlayer !== 1 || droppingPiece) return;
      selCol = c;
      this.p4Drop();
    };

    this.p4Drop = () => {
      if (gameOver) { this.p4Restart(); return; }
      if (curPlayer !== 1 || droppingPiece) return;
      const targetR = getLowest(selCol);
      if (targetR !== -1) {
        window.soundFx?.playClick?.();
        droppingPiece = {
          col: selCol,
          targetR: targetR,
          currentY: 10,
          vy: 2.0,
          player: 1
        };
      }
    };

    const triggerGameOver = (title, cls, subtext) => {
      gameOver = true;
      msgEl.textContent = title;
      msgEl.className = cls;
      if (submsgEl) submsgEl.textContent = subtext || 'Partie terminée !';
      colsBar?.classList.add('hidden');
      if (statusEl) {
        statusEl.textContent = 'Partie terminée';
        statusEl.className = 'font-bold text-slate-300';
      }
      overlay.classList.remove('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    const runAiTurn = () => {
      if (gameOver) return;
      if (statusEl) {
        statusEl.textContent = "🤖 L'IA réfléchit...";
        statusEl.className = 'font-bold text-red-400';
      }

      setTimeout(() => {
        if (gameOver) return;
        let aiCol = -1;
        for (let c = 0; c < 7; c++) {
          const r = getLowest(c);
          if (r !== -1) {
            board[r][c] = 2;
            if (checkWin(2)) { aiCol = c; }
            board[r][c] = 0;
            if (aiCol !== -1) break;
          }
        }

        if (aiCol === -1) {
          for (let c = 0; c < 7; c++) {
            const r = getLowest(c);
            if (r !== -1) {
              board[r][c] = 1;
              if (checkWin(1)) { aiCol = c; }
              board[r][c] = 0;
              if (aiCol !== -1) break;
            }
          }
        }

        if (aiCol === -1) {
          const prefs = [3, 2, 4, 1, 5, 0, 6];
          for (const p of prefs) {
            if (getLowest(p) !== -1) {
              aiCol = p;
              break;
            }
          }
        }

        if (aiCol !== -1) {
          const targetR = getLowest(aiCol);
          droppingPiece = {
            col: aiCol,
            targetR: targetR,
            currentY: 10,
            vy: 2.0,
            player: 2
          };
        }
      }, 350);
    };

    this.p4Restart = () => {
      board = [
        [0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0],
        [0,0,0,0,0,0,0]
      ];
      selCol = 3;
      curPlayer = 1;
      gameOver = false;
      droppingPiece = null;
      winLine = null;
      colsBar?.classList.remove('hidden');
      if (statusEl) {
        statusEl.textContent = 'À votre tour (Jaune)';
        statusEl.className = 'font-bold text-yellow-400';
      }
      overlay.classList.add('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    if (restartBtn) restartBtn.addEventListener('click', () => this.p4Restart());
    if (backBtn) backBtn.addEventListener('click', () => this.returnToMenu());
    if (overlayHubBtn) overlayHubBtn.addEventListener('click', () => this.returnToMenu());
    if (toggleBoardBtn) {
      toggleBoardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.add('hidden');
        minPill?.classList.remove('hidden');
      });
    }
    if (minPill) {
      minPill.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.remove('hidden');
        minPill?.classList.add('hidden');
      });
    }
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          if (cardEl?.classList.contains('hidden')) {
            cardEl?.classList.remove('hidden');
            minPill?.classList.add('hidden');
          } else {
            this.p4Restart();
          }
        }
      });
    }

    colBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const c = parseInt(btn.getAttribute('data-col'), 10);
        this.p4DropCol(c);
      });
    });

    canvas.addEventListener('click', (e) => {
      if (gameOver) { this.p4Restart(); return; }
      if (curPlayer !== 1 || droppingPiece) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const clickX = (e.clientX - rect.left) * scaleX;
      const col = Math.floor((clickX - 30) / 34);
      if (col >= 0 && col <= 6) {
        this.p4DropCol(col);
      }
    });

    canvas.addEventListener('mousemove', (e) => {
      if (gameOver || curPlayer !== 1 || droppingPiece) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const clickX = (e.clientX - rect.left) * scaleX;
      const col = Math.floor((clickX - 30) / 34);
      if (col >= 0 && col <= 6 && col !== selCol) {
        selCol = col;
      }
    });

    let tick = 0;
    const loop = () => {
      tick++;

      if (droppingPiece) {
        droppingPiece.vy += 0.8;
        droppingPiece.currentY += droppingPiece.vy;
        const targetY = 32 + droppingPiece.targetR * 21;

        if (droppingPiece.currentY >= targetY) {
          board[droppingPiece.targetR][droppingPiece.col] = droppingPiece.player;
          const p = droppingPiece.player;
          droppingPiece = null;

          const win = checkWin(p);
          if (win) {
            winLine = win;
            window.soundFx?.playScore?.();
            if (p === 1) {
              triggerGameOver('VOUS AVEZ GAGNÉ ! 🏆', 'font-black text-sm text-yellow-400 mb-0.5 drop-shadow', 'Alignement de 4 jetons réussi !');
            } else {
              triggerGameOver("L'IA A GAGNÉ !", 'font-black text-sm text-red-400 mb-0.5 drop-shadow', '4 jetons alignés par l\'IA.');
            }
          } else {
            const isFull = board[0].every(val => val !== 0);
            if (isFull) {
              triggerGameOver('MATCH NUL !', 'font-black text-sm text-slate-300 mb-0.5 drop-shadow', 'Toutes les colonnes sont pleines.');
            } else if (p === 1) {
              curPlayer = 2;
              runAiTurn();
            } else {
              curPlayer = 1;
              if (statusEl) {
                statusEl.textContent = 'À votre tour (Jaune)';
                statusEl.className = 'font-bold text-yellow-400';
              }
            }
          }
        }
      }

      ctx.fillStyle = '#0b132b';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (curPlayer === 1 && !droppingPiece && !gameOver) {
        const cx = 30 + selCol * 34 + 17;
        const bounce = Math.sin(tick * 0.15) * 2;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(cx, 14 + bounce, 7, 0, Math.PI * 2);
        ctx.fill();
        if (ctx.moveTo && ctx.lineTo) {
          ctx.beginPath();
          ctx.moveTo(cx - 4, 22 + bounce);
          ctx.lineTo(cx + 4, 22 + bounce);
          ctx.lineTo(cx, 26 + bounce);
          ctx.fill();
        }
      }

      ctx.fillStyle = '#1e40af';
      ctx.fillRect(25, 26, 250, 134);
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.strokeRect(25, 26, 250, 134);

      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 7; c++) {
          const x = 30 + c * 34 + 17;
          const y = 32 + r * 21 + 10;
          const val = board[r][c];

          ctx.beginPath();
          ctx.arc(x, y, 9, 0, Math.PI * 2);
          if (val === 0) {
            ctx.fillStyle = '#0b132b';
          } else if (val === 1) {
            ctx.fillStyle = '#facc15';
          } else {
            ctx.fillStyle = '#ef4444';
          }
          ctx.fill();

          if (val !== 0) {
            ctx.beginPath();
            ctx.arc(x - 3, y - 3, 3, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255,255,255,0.4)';
            ctx.fill();
          }
        }
      }

      if (droppingPiece) {
        const x = 30 + droppingPiece.col * 34 + 17;
        const y = droppingPiece.currentY;
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.fillStyle = droppingPiece.player === 1 ? '#facc15' : '#ef4444';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x - 3, y - 3, 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fill();
      }

      if (winLine && winLine.length === 4) {
        ctx.strokeStyle = (Math.floor(tick / 8) % 2 === 0) ? '#ffffff' : '#4ade80';
        ctx.lineWidth = 4;
        if (ctx.moveTo && ctx.lineTo) {
          ctx.beginPath();
          const pStart = winLine[0];
          const pEnd = winLine[3];
          ctx.moveTo(30 + pStart.c * 34 + 17, 32 + pStart.r * 21 + 10);
          ctx.lineTo(30 + pEnd.c * 34 + 17, 32 + pEnd.r * 21 + 10);
          ctx.stroke();
        }
      }

      this.gameLoopId = requestAnimationFrame(loop);
    };

    loop();
  }

  // ==================== MINI JEU MORPION (TIC-TAC-TOE) ====================
  startMorpionGame() {
    this.title.textContent = 'Morpion (Tic-Tac-Toe)';
    this.topbar.style.backgroundColor = '#ec4899';

    let recordWins = parseInt(safeStorageGet('equalib_record_morpion_wins', '0'), 10) || 0;

    this.content.innerHTML = `
      <div class="w-full h-full flex flex-col justify-between bg-[#0b1021] p-1 rounded relative select-none">
        <canvas id="morp-cvs" width="300" height="165" class="w-full h-full block rounded cursor-pointer"></canvas>
        <div id="morp-overlay" class="hidden absolute inset-0 bg-black/60 backdrop-blur-[1px] flex flex-col items-center justify-center text-white text-center rounded z-10 p-2">
          <div id="morp-card" class="bg-slate-900/95 border border-pink-500/70 rounded-xl p-2.5 shadow-2xl max-w-[220px] w-full flex flex-col items-center pointer-events-auto">
            <div id="morp-msg" class="font-black text-sm text-pink-400 mb-0.5 drop-shadow">VICTOIRE !</div>
            <div id="morp-submsg" class="text-[9px] text-slate-300 mb-2">Alignement de 3 symboles réussi !</div>
            <div class="flex items-center gap-1.5 w-full justify-center">
              <button id="morp-restart-btn" class="flex-1 py-1 px-2 bg-pink-600 hover:bg-pink-500 text-white text-[9px] font-bold rounded shadow transition cursor-pointer">
                🔄 Rejouer (OK)
              </button>
              <button id="morp-overlay-hub-btn" class="py-1 px-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-[9px] font-bold rounded shadow transition cursor-pointer">
                🏠 Hub (Échap)
              </button>
            </div>
            <button id="morp-toggle-board-btn" class="mt-1.5 text-[8px] text-pink-300 hover:text-white underline cursor-pointer">
              👁️ Voir la grille / Masquer le menu
            </button>
          </div>
          <button id="morp-min-pill" class="hidden absolute top-1.5 right-1.5 px-2 py-0.5 bg-slate-900/90 border border-pink-500/70 text-[8px] text-pink-300 rounded font-bold cursor-pointer shadow">
            📋 Menu fin
          </button>
        </div>
        <div class="flex items-center justify-between px-1 text-[8px] text-slate-300 pt-0.5">
          <span id="morp-turn-status" class="font-bold text-cyan-400">À votre tour (X)</span>
          <div class="flex items-center gap-1">
            <button id="morp-mode-btn" class="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-yellow-400 font-bold rounded cursor-pointer">Mode: 1P (vs IA)</button>
            <span id="morp-wins-badge" class="px-1.5 py-0.5 bg-slate-800 text-slate-300 rounded font-mono">Victoires: ${recordWins}</span>
            <button id="morp-back-btn" class="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded cursor-pointer">Hub</button>
          </div>
        </div>
      </div>
    `;

    const canvas = document.getElementById('morp-cvs');
    const ctx = canvas.getContext('2d');
    const overlay = document.getElementById('morp-overlay');
    const cardEl = document.getElementById('morp-card');
    const minPill = document.getElementById('morp-min-pill');
    const toggleBoardBtn = document.getElementById('morp-toggle-board-btn');
    const overlayHubBtn = document.getElementById('morp-overlay-hub-btn');
    const msgEl = document.getElementById('morp-msg');
    const submsgEl = document.getElementById('morp-submsg');
    const statusEl = document.getElementById('morp-turn-status');
    const restartBtn = document.getElementById('morp-restart-btn');
    const backBtn = document.getElementById('morp-back-btn');
    const modeBtn = document.getElementById('morp-mode-btn');
    const winsBadge = document.getElementById('morp-wins-badge');

    let grid = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0]
    ];
    let selR = 1;
    let selC = 1;
    let curPlayer = 1; // 1 = X, 2 = O
    let vsAi = true;
    let gameOver = false;
    let winCells = null;

    this.morpionIsGameOver = () => gameOver;

    const checkWin = () => {
      // Lignes
      for (let r = 0; r < 3; r++) {
        if (grid[r][0] !== 0 && grid[r][0] === grid[r][1] && grid[r][1] === grid[r][2]) {
          return { winner: grid[r][0], line: [{r, c: 0}, {r, c: 1}, {r, c: 2}] };
        }
      }
      // Colonnes
      for (let c = 0; c < 3; c++) {
        if (grid[0][c] !== 0 && grid[0][c] === grid[1][c] && grid[1][c] === grid[2][c]) {
          return { winner: grid[0][c], line: [{r: 0, c}, {r: 1, c}, {r: 2, c}] };
        }
      }
      // Diagonales
      if (grid[0][0] !== 0 && grid[0][0] === grid[1][1] && grid[1][1] === grid[2][2]) {
        return { winner: grid[0][0], line: [{r: 0, c: 0}, {r: 1, c: 1}, {r: 2, c: 2}] };
      }
      if (grid[0][2] !== 0 && grid[0][2] === grid[1][1] && grid[1][1] === grid[2][0]) {
        return { winner: grid[0][2], line: [{r: 0, c: 2}, {r: 1, c: 1}, {r: 2, c: 0}] };
      }
      return null;
    };

    const isFull = () => {
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (grid[r][c] === 0) return false;
        }
      }
      return true;
    };

    const minimax = (depth, isMaximizing) => {
      const res = checkWin();
      if (res) {
        return res.winner === 2 ? (10 - depth) : (depth - 10);
      }
      if (isFull()) return 0;

      if (isMaximizing) {
        let maxEval = -100;
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            if (grid[r][c] === 0) {
              grid[r][c] = 2;
              const evaluation = minimax(depth + 1, false);
              grid[r][c] = 0;
              if (evaluation > maxEval) maxEval = evaluation;
            }
          }
        }
        return maxEval;
      } else {
        let minEval = 100;
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            if (grid[r][c] === 0) {
              grid[r][c] = 1;
              const evaluation = minimax(depth + 1, true);
              grid[r][c] = 0;
              if (evaluation < minEval) minEval = evaluation;
            }
          }
        }
        return minEval;
      }
    };

    const findBestMove = () => {
      let bestVal = -100;
      let move = null;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          if (grid[r][c] === 0) {
            grid[r][c] = 2;
            const moveVal = minimax(0, false);
            grid[r][c] = 0;
            if (moveVal > bestVal) {
              bestVal = moveVal;
              move = { r, c };
            }
          }
        }
      }
      return move;
    };

    const triggerGameOver = (title, cls, subtext) => {
      gameOver = true;
      msgEl.textContent = title;
      msgEl.className = cls;
      if (submsgEl) submsgEl.textContent = subtext || 'Partie terminée !';
      modeBtn?.classList.add('hidden');
      if (statusEl) {
        statusEl.textContent = 'Partie terminée';
        statusEl.className = 'font-bold text-slate-300';
      }
      overlay.classList.remove('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    const runAi = () => {
      if (gameOver) return;
      if (statusEl) {
        statusEl.textContent = "🤖 L'IA réfléchit...";
        statusEl.className = 'font-bold text-pink-400';
      }

      setTimeout(() => {
        if (gameOver) return;
        const best = findBestMove();
        if (best) {
          selR = best.r;
          selC = best.c;
          grid[best.r][best.c] = 2;
          window.soundFx?.playClick?.();

          const win = checkWin();
          if (win) {
            winCells = win.line;
            window.soundFx?.playHit?.();
            triggerGameOver("L'IA A GAGNÉ !", 'font-black text-sm text-pink-400 mb-0.5 drop-shadow', "Alignement de 3 symboles par l'IA.");
          } else if (isFull()) {
            triggerGameOver('MATCH NUL !', 'font-black text-sm text-slate-300 mb-0.5 drop-shadow', 'Grille complète, aucun gagnant.');
          } else {
            curPlayer = 1;
            if (statusEl) {
              statusEl.textContent = 'À votre tour (X)';
              statusEl.className = 'font-bold text-cyan-400';
            }
          }
        }
      }, 300);
    };

    this.morpionMove = (dr, dc) => {
      if (gameOver || (vsAi && curPlayer === 2)) return;
      selR = (selR + dr + 3) % 3;
      selC = (selC + dc + 3) % 3;
      window.soundFx?.playClick?.();
    };

    this.morpionPlayCell = (r, c) => {
      if (gameOver) { this.morpionRestart(); return; }
      if (vsAi && curPlayer === 2) return;
      selR = r;
      selC = c;
      this.morpionPlace();
    };

    this.morpionPlace = () => {
      if (gameOver) { this.morpionRestart(); return; }
      if (vsAi && curPlayer === 2) return;
      if (grid[selR][selC] !== 0) return;

      grid[selR][selC] = curPlayer;
      window.soundFx?.playClick?.();

      const win = checkWin();
      if (win) {
        winCells = win.line;
        if (win.winner === 1) {
          recordWins++;
          safeStorageSet('equalib_record_morpion_wins', recordWins.toString());
          if (winsBadge) winsBadge.textContent = `Victoires: ${recordWins}`;
          window.soundFx?.playScore?.();
          triggerGameOver('VICTOIRE JOUEUR 1 (X) ! 🏆', 'font-black text-sm text-cyan-400 mb-0.5 drop-shadow', 'Alignement de 3 symboles réussi !');
        } else {
          window.soundFx?.playHit?.();
          triggerGameOver(vsAi ? "L'IA A GAGNÉ !" : 'VICTOIRE JOUEUR 2 (O) ! 🏆', 'font-black text-sm text-pink-400 mb-0.5 drop-shadow', 'Alignement de 3 symboles réussi !');
        }
      } else if (isFull()) {
        triggerGameOver('MATCH NUL !', 'font-black text-sm text-slate-300 mb-0.5 drop-shadow', 'Grille complète, aucun gagnant.');
      } else {
        if (vsAi) {
          curPlayer = 2;
          runAi();
        } else {
          curPlayer = (curPlayer === 1) ? 2 : 1;
          if (statusEl) {
            statusEl.textContent = curPlayer === 1 ? 'Tour: Joueur 1 (X)' : 'Tour: Joueur 2 (O)';
            statusEl.className = curPlayer === 1 ? 'font-bold text-cyan-400' : 'font-bold text-pink-400';
          }
        }
      }
    };

    this.morpionRestart = () => {
      grid = [
        [0, 0, 0],
        [0, 0, 0],
        [0, 0, 0]
      ];
      selR = 1;
      selC = 1;
      curPlayer = 1;
      gameOver = false;
      winCells = null;
      modeBtn?.classList.remove('hidden');
      if (statusEl) {
        statusEl.textContent = vsAi ? 'À votre tour (X)' : 'Tour: Joueur 1 (X)';
        statusEl.className = 'font-bold text-cyan-400';
      }
      overlay.classList.add('hidden');
      cardEl?.classList.remove('hidden');
      minPill?.classList.add('hidden');
    };

    if (restartBtn) restartBtn.addEventListener('click', () => this.morpionRestart());
    if (backBtn) backBtn.addEventListener('click', () => this.returnToMenu());
    if (overlayHubBtn) overlayHubBtn.addEventListener('click', () => this.returnToMenu());
    if (toggleBoardBtn) {
      toggleBoardBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.add('hidden');
        minPill?.classList.remove('hidden');
      });
    }
    if (minPill) {
      minPill.addEventListener('click', (e) => {
        e.stopPropagation();
        cardEl?.classList.remove('hidden');
        minPill?.classList.add('hidden');
      });
    }
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          if (cardEl?.classList.contains('hidden')) {
            cardEl?.classList.remove('hidden');
            minPill?.classList.add('hidden');
          } else {
            this.morpionRestart();
          }
        }
      });
    }
    if (modeBtn) {
      modeBtn.addEventListener('click', () => {
        vsAi = !vsAi;
        modeBtn.textContent = vsAi ? 'Mode: 1P (vs IA)' : 'Mode: 2 Joueurs';
        this.morpionRestart();
      });
    }

    canvas.addEventListener('click', (e) => {
      if (gameOver) { this.morpionRestart(); return; }
      if (vsAi && curPlayer === 2) return;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const clickX = (e.clientX - rect.left) * scaleX;
      const clickY = (e.clientY - rect.top) * scaleY;

      const gridLeft = (canvas.width - 138) / 2;
      const gridTop = (canvas.height - 138) / 2;
      const c = Math.floor((clickX - gridLeft) / 46);
      const r = Math.floor((clickY - gridTop) / 46);
      if (r >= 0 && r < 3 && c >= 0 && c < 3) {
        this.morpionPlayCell(r, c);
      }
    });

    let tick = 0;
    const loop = () => {
      tick++;

      ctx.fillStyle = '#0b1021';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cellSize = 46;
      const gridW = 3 * cellSize;
      const startX = Math.round((canvas.width - gridW) / 2);
      const startY = Math.round((canvas.height - gridW) / 2);

      // Grille néon 3x3
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';

      // Lignes verticales
      for (let c = 1; c < 3; c++) {
        const x = startX + c * cellSize;
        ctx.beginPath();
        ctx.moveTo(x, startY + 4);
        ctx.lineTo(x, startY + gridW - 4);
        ctx.stroke();
      }
      // Lignes horizontales
      for (let r = 1; r < 3; r++) {
        const y = startY + r * cellSize;
        ctx.beginPath();
        ctx.moveTo(startX + 4, y);
        ctx.lineTo(startX + gridW - 4, y);
        ctx.stroke();
      }

      // Curseur sélectionné
      if (!gameOver && !(vsAi && curPlayer === 2)) {
        const cx = startX + selC * cellSize;
        const cy = startY + selR * cellSize;
        const pulse = 0.5 + 0.5 * Math.sin(tick * 0.12);
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.4 + pulse * 0.5})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(cx + 4, cy + 4, cellSize - 8, cellSize - 8);
      }

      // Symboles X et O
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const val = grid[r][c];
          const cx = startX + c * cellSize + cellSize / 2;
          const cy = startY + r * cellSize + cellSize / 2;

          if (val === 1) {
            // Croix X (Cyan vif)
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 4;
            ctx.lineCap = 'round';
            const rad = 13;
            ctx.beginPath();
            ctx.moveTo(cx - rad, cy - rad);
            ctx.lineTo(cx + rad, cy + rad);
            ctx.moveTo(cx + rad, cy - rad);
            ctx.lineTo(cx - rad, cy + rad);
            ctx.stroke();
          } else if (val === 2) {
            // Rond O (Rose vif)
            ctx.strokeStyle = '#f43f5e';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(cx, cy, 14, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // Ligne de victoire animée
      if (winCells && winCells.length === 3) {
        ctx.strokeStyle = (Math.floor(tick / 6) % 2 === 0) ? '#ffffff' : '#22c55e';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        const p1 = winCells[0];
        const p3 = winCells[2];
        ctx.moveTo(startX + p1.c * cellSize + cellSize / 2, startY + p1.r * cellSize + cellSize / 2);
        ctx.lineTo(startX + p3.c * cellSize + cellSize / 2, startY + p3.r * cellSize + cellSize / 2);
        ctx.stroke();
      }

      this.gameLoopId = requestAnimationFrame(loop);
    };

    loop();
  }

  // ==================== FIVE NIGHTS AT FREDDY'S 1 ====================
  startFnafGame() {
    this.title.textContent = "Five Nights at Freddy's";
    this.topbar.style.backgroundColor = '#78350f';

    // Système Sonorisation Synthétisée (Web Audio API)
    let audioCtx = null;
    let fanOsc = null;
    let fanGain = null;

    const initAudio = () => {
      if (audioCtx) return;
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (AudioContext) audioCtx = new AudioContext();
      } catch (_) {}
    };

    const playFanSound = (start) => {
      if (!audioCtx) return;
      try {
        if (start) {
          if (fanOsc) return;
          fanOsc = audioCtx.createOscillator();
          fanGain = audioCtx.createGain();
          fanOsc.type = 'sawtooth';
          fanOsc.frequency.setValueAtTime(65, audioCtx.currentTime);
          fanGain.gain.setValueAtTime(0.015, audioCtx.currentTime);
          fanOsc.connect(fanGain);
          fanGain.connect(audioCtx.destination);
          fanOsc.start();
        } else {
          if (fanOsc) {
            fanOsc.stop();
            fanOsc.disconnect();
            fanOsc = null;
            fanGain = null;
          }
        }
      } catch (_) {}
    };

    const playTone = (freq, type, duration, vol = 0.08) => {
      initAudio();
      if (!audioCtx) return;
      try {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
      } catch (_) {}
    };

    const playDoorSound = () => playTone(110, 'square', 0.22, 0.12);
    const playLightSound = () => playTone(240, 'triangle', 0.12, 0.06);
    const playCamSound = () => playTone(880, 'sine', 0.08, 0.05);
    const playHonkSound = () => {
      playTone(480, 'sawtooth', 0.15, 0.1);
      setTimeout(() => playTone(600, 'sawtooth', 0.18, 0.12), 120);
    };
    const playJumpscareSound = () => {
      initAudio();
      if (!audioCtx) return;
      try {
        const dur = 1.4;
        const now = audioCtx.currentTime;
        const osc1 = audioCtx.createOscillator();
        const osc2 = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc1.type = 'sawtooth';
        osc2.type = 'square';
        osc1.frequency.setValueAtTime(140, now);
        osc1.frequency.exponentialRampToValueAtTime(80, now + dur);
        osc2.frequency.setValueAtTime(420, now);
        osc2.frequency.linearRampToValueAtTime(260, now + dur);
        gain.gain.setValueAtTime(0.35, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + dur);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(audioCtx.destination);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + dur);
        osc2.stop(now + dur);
      } catch (_) {}
    };

    // Boîte à Musique Toreador March (Georges Bizet)
    const playToreadorChime = () => {
      const melody = [293, 370, 392, 440, 293, 493, 440, 392, 370];
      melody.forEach((freq, idx) => {
        setTimeout(() => playTone(freq, 'sine', 0.35, 0.06), idx * 320);
      });
    };

    this.content.innerHTML = `
      <div class="h-full flex flex-col justify-between bg-black p-0 select-none relative overflow-hidden font-mono">
        <canvas id="fnaf-canvas" width="320" height="240" class="block w-full h-full cursor-pointer"></canvas>
      </div>
    `;

    const canvas = document.getElementById('fnaf-canvas');
    const ctx = canvas?.getContext?.('2d');

    // Préchargement des véritables textures 3D originales de Scott Cawthon
    const realTextures = {};
    const textureNames = [
      'cam_1a_stage', 'cam_1b_dining', 'cam_1c_cove', 'cam_2a_west_hall',
      'cam_2b_west_corner', 'cam_3_closet', 'cam_4a_east_hall', 'cam_4b_east_corner',
      'office_blackout_center', 'office_blackout_left', 'office_blackout_right',
      'office_bonnie_center', 'office_bonnie_left', 'office_bonnie_right',
      'office_chica_center', 'office_chica_left', 'office_chica_right',
      'office_light_l_center', 'office_light_l_left', 'office_light_l_right',
      'office_light_r_center', 'office_light_r_left', 'office_light_r_right',
      'office_normal_center', 'office_normal_left', 'office_normal_right',
      'scare_0210', 'scare_0225', 'scare_0245', 'scare_0280', 'scare_0295',
      'scare_bonnie', 'scare_chica', 'scare_foxy', 'scare_freddy'
    ];

    if (typeof window !== 'undefined' && typeof window.Image === 'function') {
      for (const name of textureNames) {
        const img = new Image();
        img.onerror = () => {
          if (!img.src.includes('web/assets/fnaf/')) {
            img.src = `web/assets/fnaf/${name}.png`;
          }
        };
        img.src = `assets/fnaf/${name}.png`;
        realTextures[name] = img;
      }
    }

    // État FNAF
    let gameState = 'TITLE'; // TITLE, OFFICE, POWER_OUT, JUMPSCARE, GAME_OVER, WIN_6AM, CUSTOM_NIGHT
    let night = 1;
    let hour = 0; // 0 = 12 AM, 1 = 1 AM ... 6 = 6 AM
    let hourTimer = 0;
    const HOUR_MS = 55000;

    let power = 100.0;
    let usageBars = 1;

    let viewPan = 1; // 0: Porte G, 1: Centre Bureau, 2: Porte D
    let doorLeft = false;
    let doorRight = false;
    let lightLeft = false;
    let lightRight = false;
    let monitorUp = false;
    let activeCam = '1A';

    let fanFrame = 0;
    let fanTick = 0;

    let aiFreddy = 0;
    let aiBonnie = 0;
    let aiChica = 0;
    let aiFoxy = 0;

    let bonnieLoc = 'STAGE';
    let chicaLoc = 'STAGE';
    let freddyLoc = 'STAGE';
    let foxyStage = 0; // 0, 1, 2, 3
    let foxySprintTimer = 0;
    let foxyBangCount = 0;

    let bonnieTimer = 0;
    let chicaTimer = 0;
    let foxyTimer = 0;
    let freddyTimer = 0;

    let scareType = 'BONNIE';
    let scareTimer = 0;
    let blackoutTimer = 0;
    let winTimer = 0;

    let customSelectedBot = 0; // 0: Freddy, 1: Bonnie, 2: Chica, 3: Foxy, 4: Start
    let titleSel = 0;

    const CAMS = [
      { id: '1A', name: 'CAM 1A - SHOW STAGE', x: 244, y: 74, w: 18, h: 12, bx: 244, by: 74, bw: 18, bh: 12, rx: 238, ry: 70, rw: 30, rh: 18 },
      { id: '1B', name: 'CAM 1B - DINING AREA', x: 244, y: 96, w: 18, h: 12, bx: 244, by: 96, bw: 18, bh: 12, rx: 234, ry: 92, rw: 38, rh: 26 },
      { id: '1C', name: 'CAM 1C - PIRATE COVE', x: 220, y: 114, w: 18, h: 12, bx: 220, by: 114, bw: 18, bh: 12, rx: 216, ry: 110, rw: 16, rh: 22 },
      { id: '2A', name: 'CAM 2A - WEST HALL', x: 228, y: 136, w: 18, h: 12, bx: 228, by: 136, bw: 18, bh: 12, rx: 224, ry: 132, rw: 14, rh: 30 },
      { id: '2B', name: 'CAM 2B - W. CORNER', x: 228, y: 166, w: 18, h: 12, bx: 228, by: 166, bw: 18, bh: 12, rx: 224, ry: 164, rw: 14, rh: 18 },
      { id: '3',  name: 'CAM 3 - SUPPLY CLOSET', x: 215, y: 148, w: 14, h: 12, bx: 215, by: 148, bw: 14, bh: 12, rx: 212, ry: 144, rw: 10, rh: 16 },
      { id: '4A', name: 'CAM 4A - EAST HALL', x: 270, y: 136, w: 18, h: 12, bx: 270, by: 136, bw: 18, bh: 12, rx: 268, ry: 132, rw: 14, rh: 30 },
      { id: '4B', name: 'CAM 4B - E. CORNER', x: 270, y: 166, w: 18, h: 12, bx: 270, by: 166, bw: 18, bh: 12, rx: 268, ry: 164, rw: 14, rh: 18 },
      { id: '5',  name: 'CAM 5 - BACKSTAGE', x: 218, y: 78, w: 16, h: 12, bx: 218, by: 78, bw: 16, bh: 12, rx: 214, ry: 74, rw: 16, rh: 18 },
      { id: '6',  name: 'CAM 6 - KITCHEN', x: 286, y: 130, w: 16, h: 12, bx: 286, by: 130, bw: 16, bh: 12, rx: 282, ry: 124, rw: 24, rh: 24 },
      { id: '7',  name: 'CAM 7 - RESTROOMS', x: 286, y: 96, w: 16, h: 12, bx: 286, by: 96, bw: 16, bh: 12, rx: 282, ry: 92, rw: 24, rh: 22 }
    ];

    const initNight = (num) => {
      night = num;
      hour = 0;
      hourTimer = 0;
      power = 100.0;
      viewPan = 1;
      doorLeft = false;
      doorRight = false;
      lightLeft = false;
      lightRight = false;
      monitorUp = false;
      activeCam = '1A';

      bonnieLoc = 'STAGE';
      chicaLoc = 'STAGE';
      freddyLoc = 'STAGE';
      foxyStage = 0;
      foxyBangCount = 0;
      bonnieTimer = 0;
      chicaTimer = 0;
      foxyTimer = 0;
      freddyTimer = 0;

      if (num === 1) { aiFreddy = 0; aiBonnie = 0; aiChica = 0; aiFoxy = 0; }
      else if (num === 2) { aiFreddy = 0; aiBonnie = 3; aiChica = 1; aiFoxy = 1; }
      else if (num === 3) { aiFreddy = 1; aiBonnie = 0; aiChica = 5; aiFoxy = 2; }
      else if (num === 4) { aiFreddy = 2; aiBonnie = 2; aiChica = 4; aiFoxy = 6; }
      else if (num === 5) { aiFreddy = 3; aiBonnie = 5; aiChica = 7; aiFoxy = 5; }
      else if (num === 6) { aiFreddy = 4; aiBonnie = 10; aiChica = 12; aiFoxy = 6; }

      gameState = 'OFFICE';
      playFanSound(true);
    };

    // Commandes exposées
    this.fnafPan = (dir) => {
      if (gameState === 'TITLE') {
        if (dir === -1) titleSel = (titleSel + 2) % 3;
        else if (dir === 1) titleSel = (titleSel + 1) % 3;
        else titleSel = (titleSel + 1) % 3;
        return;
      }
      if (dir === -1) viewPan = 0;
      else if (dir === 1) viewPan = 2;
      else viewPan = 1;
    };

    this.fnafToggleDoorLeft = () => {
      doorLeft = !doorLeft;
      playDoorSound();
    };

    this.fnafToggleDoorRight = () => {
      doorRight = !doorRight;
      playDoorSound();
    };

    this.fnafToggleLightLeft = () => {
      lightLeft = !lightLeft;
      if (lightLeft) lightRight = false;
      playLightSound();
    };

    this.fnafToggleLightRight = () => {
      lightRight = !lightRight;
      if (lightRight) lightLeft = false;
      playLightSound();
    };

    this.fnafToggleMonitor = () => {
      if (gameState === 'TITLE') {
        titleSel = (titleSel + 2) % 3;
        return;
      }
      monitorUp = !monitorUp;
      if (monitorUp) {
        lightLeft = false;
        lightRight = false;
        playCamSound();
      }
    };

    this.fnafSelectCam = (camId) => {
      activeCam = camId;
      playCamSound();
    };

    this.fnafHonk = () => playHonkSound();

    this.fnafKey = (k) => {
      if (gameState === 'TITLE') {
        if (k === '1') initNight(1);
        else if (k === '2') initNight(5);
        else if (k === '3') gameState = 'CUSTOM_NIGHT';
      } else if (gameState === 'CUSTOM_NIGHT') {
        if (k === '1') { aiFreddy = 20; aiBonnie = 20; aiChica = 20; aiFoxy = 20; }
      } else if (gameState === 'OFFICE') {
        if (monitorUp) {
          const map = { '1': '1A', '2': '1B', '3': '1C', '4': '2A', '5': '2B', '6': '3', '7': '4A', '8': '4B', '9': '5', '0': '6' };
          if (map[k]) this.fnafSelectCam(map[k]);
        } else {
          if (k === '1') this.fnafToggleDoorLeft();
          else if (k === '4') this.fnafToggleLightLeft();
          else if (k === '3') this.fnafToggleDoorRight();
          else if (k === '6') this.fnafToggleLightRight();
          else if (k === '5') this.fnafHonk();
        }
      }
    };

    this.fnafInteract = () => {
      if (gameState === 'TITLE') {
        if (titleSel === 0) initNight(1);
        else if (titleSel === 1) initNight(5);
        else gameState = 'CUSTOM_NIGHT';
      } else if (gameState === 'CUSTOM_NIGHT') {
        initNight(7);
      } else if (gameState === 'OFFICE') {
        if (viewPan === 0) this.fnafToggleDoorLeft();
        else if (viewPan === 2) this.fnafToggleDoorRight();
        else this.fnafHonk();
      } else if (gameState === 'GAME_OVER') {
        initNight(night);
      } else if (gameState === 'WIN_6AM') {
        if (night < 5) initNight(night + 1);
        else gameState = 'TITLE';
      }
    };

    this.fnafIsGameOver = () => (gameState === 'GAME_OVER' || gameState === 'JUMPSCARE');
    this.fnafRestart = () => initNight(night);
    this.fnafCleanup = () => {
      playFanSound(false);
      if (audioCtx) {
        try { audioCtx.close(); } catch (_) {}
        audioCtx = null;
      }
    };

    // Gestion du clic sur le Canvas
    if (canvas) {
      canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * (320 / rect.width);
        const my = (e.clientY - rect.top) * (240 / rect.height);

        if (gameState === 'TITLE') {
          if (my >= 125 && my < 155) { titleSel = 0; initNight(1); }
          else if (my >= 155 && my < 180) { titleSel = 1; initNight(5); }
          else if (my >= 180 && my < 210) { titleSel = 2; gameState = 'CUSTOM_NIGHT'; }
        } else if (gameState === 'CUSTOM_NIGHT') {
          if (my >= 165 && my <= 195) initNight(7);
          else {
            const b = Math.floor((mx - 15) / 72);
            if (b >= 0 && b < 4) {
              if (b === 0) aiFreddy = (aiFreddy + 5) % 25;
              if (b === 1) aiBonnie = (aiBonnie + 5) % 25;
              if (b === 2) aiChica = (aiChica + 5) % 25;
              if (b === 3) aiFoxy = (aiFoxy + 5) % 25;
            }
          }
        } else if (gameState === 'OFFICE') {
          // Clic barre moniteur en bas
          if (my >= 215) {
            this.fnafToggleMonitor();
            return;
          }

          if (monitorUp) {
            // Clic sur l'une des 11 caméras
            for (const c of CAMS) {
              if (mx >= c.x && mx <= c.x + c.w && my >= c.y && my <= c.y + c.h) {
                this.fnafSelectCam(c.id);
                return;
              }
            }
          } else {
            // Panoramique par clic gauche/droite
            if (mx < 60) this.fnafPan(-1);
            else if (mx > 260) this.fnafPan(1);
            else {
              // Clics dans la vue active
              if (viewPan === 0) {
                if (mx >= 75 && mx <= 100 && my >= 60 && my <= 85) this.fnafToggleDoorLeft();
                else if (mx >= 75 && mx <= 100 && my >= 90 && my <= 115) this.fnafToggleLightLeft();
                else this.fnafPan(0);
              } else if (viewPan === 2) {
                if (mx >= 200 && mx <= 225 && my >= 60 && my <= 85) this.fnafToggleDoorRight();
                else if (mx >= 200 && mx <= 225 && my >= 90 && my <= 115) this.fnafToggleLightRight();
                else this.fnafPan(0);
              } else {
                // Clic sur le nez de Freddy sur le poster (Easter egg)
                if (mx >= 155 && mx <= 175 && my >= 45 && my <= 65) this.fnafHonk();
              }
            }
          }
        } else if (gameState === 'GAME_OVER') {
          initNight(night);
        } else if (gameState === 'WIN_6AM') {
          if (night < 5) initNight(night + 1);
          else gameState = 'TITLE';
        }
      });
    }

    // Boucle de rendu et d'IA (60 FPS)
    let lastTime = performance.now();
    const loop = (now) => {
      if (this.currentView !== 'FNAF') {
        playFanSound(false);
        return;
      }

      const dt = Math.min(now - lastTime, 100);
      lastTime = now;

      fanTick += dt;
      if (fanTick >= 50) {
        fanTick = 0;
        fanFrame = (fanFrame + 1) % 3;
      }

      // ================= IA & TIMERS SCOTT CAWTHON =================
      if (gameState === 'OFFICE') {
        // 1. Bonnie (4.97s)
        bonnieTimer += dt;
        if (bonnieTimer >= 4970) {
          bonnieTimer = 0;
          if (aiBonnie > 0 && (Math.random() * 20 + 1) <= aiBonnie) {
            if (bonnieLoc === 'STAGE') bonnieLoc = 'DINING';
            else if (bonnieLoc === 'DINING') bonnieLoc = Math.random() < 0.5 ? 'BACKSTAGE' : 'WEST_HALL';
            else if (bonnieLoc === 'BACKSTAGE') bonnieLoc = 'WEST_HALL';
            else if (bonnieLoc === 'WEST_HALL') bonnieLoc = Math.random() < 0.5 ? 'SUPPLY_CLOSET' : 'WEST_CORNER';
            else if (bonnieLoc === 'SUPPLY_CLOSET') bonnieLoc = 'WEST_CORNER';
            else if (bonnieLoc === 'WEST_CORNER') bonnieLoc = 'DOOR_LEFT';
            else if (bonnieLoc === 'DOOR_LEFT') {
              if (!doorLeft) bonnieLoc = 'OFFICE';
              else bonnieLoc = 'DINING';
            } else if (bonnieLoc === 'OFFICE' && !monitorUp) {
              gameState = 'JUMPSCARE';
              scareType = 'BONNIE';
              scareTimer = 0;
              playFanSound(false);
              playJumpscareSound();
            }
          }
        }

        // 2. Chica (4.98s)
        chicaTimer += dt;
        if (chicaTimer >= 4980) {
          chicaTimer = 0;
          if (aiChica > 0 && (Math.random() * 20 + 1) <= aiChica) {
            if (chicaLoc === 'STAGE') chicaLoc = 'DINING';
            else if (chicaLoc === 'DINING') chicaLoc = Math.random() < 0.5 ? 'RESTROOMS' : 'KITCHEN';
            else if (chicaLoc === 'RESTROOMS' || chicaLoc === 'KITCHEN') chicaLoc = 'EAST_HALL';
            else if (chicaLoc === 'EAST_HALL') chicaLoc = 'EAST_CORNER';
            else if (chicaLoc === 'EAST_CORNER') chicaLoc = 'DOOR_RIGHT';
            else if (chicaLoc === 'DOOR_RIGHT') {
              if (!doorRight) chicaLoc = 'OFFICE';
              else chicaLoc = 'DINING';
            } else if (chicaLoc === 'OFFICE' && !monitorUp) {
              gameState = 'JUMPSCARE';
              scareType = 'CHICA';
              scareTimer = 0;
              playFanSound(false);
              playJumpscareSound();
            }
          }
        }

        // 3. Foxy (5.01s)
        if (!monitorUp || activeCam !== '1C') {
          foxyTimer += dt;
          if (foxyTimer >= 5010) {
            foxyTimer = 0;
            if (aiFoxy > 0 && (Math.random() * 20 + 1) <= aiFoxy) {
              if (foxyStage < 3) {
                foxyStage++;
                if (foxyStage === 3) foxySprintTimer = 0;
              }
            }
          }
        }

        if (foxyStage === 3) {
          foxySprintTimer += dt;
          if (foxySprintTimer >= 2600) {
            if (doorLeft) {
              foxyBangCount++;
              power = Math.max(0, power - (1 + 5 * (foxyBangCount - 1)));
              foxyStage = Math.random() < 0.5 ? 0 : 1;
              foxySprintTimer = 0;
              playDoorSound();
            } else {
              gameState = 'JUMPSCARE';
              scareType = 'FOXY';
              scareTimer = 0;
              playFanSound(false);
              playJumpscareSound();
            }
          }
        }

        // 4. Freddy (3.02s)
        if (bonnieLoc !== 'STAGE' && chicaLoc !== 'STAGE') {
          const freddyWatched = monitorUp && (
            (freddyLoc === 'STAGE' && activeCam === '1A') ||
            (freddyLoc === 'DINING' && activeCam === '1B') ||
            (freddyLoc === 'RESTROOMS' && activeCam === '7') ||
            (freddyLoc === 'KITCHEN' && activeCam === '6') ||
            (freddyLoc === 'EAST_HALL' && activeCam === '4A') ||
            (freddyLoc === 'EAST_CORNER' && activeCam === '4B')
          );

          if (!freddyWatched) {
            freddyTimer += dt;
            if (freddyTimer >= 3020) {
              freddyTimer = 0;
              if (aiFreddy > 0 && (Math.random() * 20 + 1) <= aiFreddy) {
                if (freddyLoc === 'STAGE') freddyLoc = 'DINING';
                else if (freddyLoc === 'DINING') freddyLoc = 'RESTROOMS';
                else if (freddyLoc === 'RESTROOMS') freddyLoc = 'KITCHEN';
                else if (freddyLoc === 'KITCHEN') freddyLoc = 'EAST_HALL';
                else if (freddyLoc === 'EAST_HALL') freddyLoc = 'EAST_CORNER';
                else if (freddyLoc === 'EAST_CORNER') {
                  if (!doorRight) freddyLoc = 'OFFICE';
                } else if (freddyLoc === 'OFFICE' && !monitorUp) {
                  gameState = 'JUMPSCARE';
                  scareType = 'FREDDY';
                  scareTimer = 0;
                  playFanSound(false);
                  playJumpscareSound();
                }
              }
            }
          }
        }

        // 5. Batterie
        let usage = 1;
        if (doorLeft) usage++;
        if (doorRight) usage++;
        if (lightLeft) usage++;
        if (lightRight) usage++;
        if (monitorUp) usage++;
        usageBars = Math.min(5, usage);

        power -= (0.1 * usageBars * (dt / 1000));
        if (power <= 0) {
          power = 0;
          gameState = 'POWER_OUT';
          doorLeft = false;
          doorRight = false;
          lightLeft = false;
          lightRight = false;
          monitorUp = false;
          blackoutTimer = 0;
          playFanSound(false);
          playToreadorChime();
        }

        // 6. Horloge 12 AM -> 6 AM
        hourTimer += dt;
        if (hourTimer >= HOUR_MS) {
          hourTimer = 0;
          hour++;
          if (hour === 2) aiBonnie++;
          else if (hour === 3) { aiBonnie++; aiChica++; aiFoxy++; }
          else if (hour === 4) { aiBonnie++; aiChica++; aiFoxy++; }

          if (hour >= 6) {
            gameState = 'WIN_6AM';
            winTimer = 0;
            playFanSound(false);
          }
        }
      }

      // ================= RENDU CANVAS =================
      if (ctx) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, 320, 240);

        if (gameState === 'TITLE') {
          // Écran Titre Authentique Scott Cawthon (Freddy dans la pénombre + CRT scanlines)
          const titleTex = realTextures['office_blackout_center'];
          if (titleTex && titleTex.complete && titleTex.naturalWidth > 0) {
            ctx.drawImage(titleTex, 0, 0, 320, 240);
          } else {
            ctx.fillStyle = '#0a0e17';
            ctx.fillRect(0, 0, 320, 240);
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(170, 25, 95, 170);
            ctx.fillStyle = '#000000';
            ctx.fillRect(195, 10, 45, 30);
            ctx.fillRect(185, 35, 65, 6);
          }

          // Yeux luisants de Freddy dans l'obscurité (twitch aléatoire)
          if (Math.random() > 0.20) {
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(198, 48, 8, 8);
            ctx.fillRect(232, 48, 8, 8);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(200, 50, 4, 4);
            ctx.fillRect(234, 50, 4, 4);
          }

          // Scanlines CRT authentiques
          ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
          for (let y = 0; y < 240; y += 4) {
            ctx.fillRect(0, y, 320, 2);
          }
          if (Math.random() < 0.12) {
            const twitchY = Math.floor(Math.random() * 210);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
            ctx.fillRect(0, twitchY, 320, 5);
          }

          // Typographie originale Scott Cawthon
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 18px monospace';
          ctx.fillText('FIVE', 20, 32);
          ctx.fillText('NIGHTS', 20, 52);
          ctx.fillText('AT', 20, 72);
          ctx.fillText("FREDDY'S", 20, 92);

          ctx.font = 'bold 11px monospace';
          const titleOptions = [
            'New Game (Night 1)',
            'Continue (Night 5)',
            'Custom Night (20/20/20/20)'
          ];
          titleOptions.forEach((opt, idx) => {
            const isSel = (titleSel === idx);
            ctx.fillStyle = isSel ? '#facc15' : '#94a3b8';
            const prefix = isSel ? '>> ' : '   ';
            ctx.fillText(prefix + opt, 20, 140 + idx * 24);
          });

          ctx.fillStyle = '#64748b';
          ctx.font = '9px monospace';
          ctx.fillText('(c) Scott Cawthon - Port NumWorks EquaLib', 20, 226);

        } else if (gameState === 'CUSTOM_NIGHT') {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 13px monospace';
          ctx.fillText('PERSONNALISER LA NUIT 7', 60, 28);

          const bots = [
            { name: 'Freddy', val: aiFreddy, col: '#854d0e' },
            { name: 'Bonnie', val: aiBonnie, col: '#7c3aed' },
            { name: 'Chica', val: aiChica, col: '#eab308' },
            { name: 'Foxy', val: aiFoxy, col: '#dc2626' }
          ];

          bots.forEach((b, i) => {
            const bx = 16 + i * 72;
            const by = 60;
            ctx.strokeStyle = '#facc15';
            ctx.strokeRect(bx, by, 64, 90);
            ctx.fillStyle = b.col;
            ctx.fillRect(bx + 12, by + 10, 40, 40);
            ctx.fillStyle = '#ffffff';
            ctx.font = '10px monospace';
            ctx.fillText(b.name, bx + 12, by + 65);
            ctx.fillStyle = '#4ade80';
            ctx.font = 'bold 12px monospace';
            ctx.fillText(`< ${String(b.val).padStart(2, '0')} >`, bx + 10, by + 82);
          });

          ctx.fillStyle = '#facc15';
          ctx.fillRect(85, 168, 150, 26);
          ctx.fillStyle = '#000000';
          ctx.font = 'bold 11px monospace';
          ctx.fillText('LANCER LA NUIT !', 105, 185);

          ctx.fillStyle = '#94a3b8';
          ctx.font = '9px monospace';
          ctx.fillText('Clic sur bot = changer IA | Clic Lancer = Jouer', 25, 218);

        } else if (gameState === 'OFFICE') {
          const panStr = (viewPan === 0) ? 'left' : ((viewPan === 2) ? 'right' : 'center');
          let texKey = 'office_normal_' + panStr;

          if (lightLeft) {
            if (bonnieLoc === 'DOOR_LEFT') {
              texKey = 'office_bonnie_' + panStr;
            } else {
              texKey = 'office_light_l_' + panStr;
            }
          } else if (lightRight) {
            if (chicaLoc === 'DOOR_RIGHT') {
              texKey = 'office_chica_' + panStr;
            } else {
              texKey = 'office_light_r_' + panStr;
            }
          }

          const curTex = realTextures[texKey];
          let texDrawn = false;
          if (curTex && curTex.complete && curTex.naturalWidth > 0) {
            ctx.drawImage(curTex, 0, 0, 320, 240);
            texDrawn = true;
          }

          if (!texDrawn) {
            const offX = (viewPan === 0) ? 0 : ((viewPan === 1) ? -50 : -100);

            // Mur fond
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, 0, 320, 165);

            // Bande jaune et noire
            for (let x = -20; x < 360; x += 30) {
              ctx.fillStyle = '#facc15';
              ctx.fillRect(x + (offX % 30), 145, 15, 12);
              ctx.fillStyle = '#000000';
              ctx.fillRect(x + 15 + (offX % 30), 145, 15, 12);
            }

            // Sol damier
            for (let y = 157; y < 240; y += 14) {
              for (let x = (offX % 28) - 28; x < 348; x += 28) {
                const chk = ((Math.floor(x / 28) + Math.floor(y / 14)) & 1);
                ctx.fillStyle = chk ? '#475569' : '#0f172a';
                ctx.fillRect(x, y, 14, 14);
              }
            }

            // VUE GAUCHE
            if (viewPan === 0 || viewPan === 1) {
              const dlx = 20 + offX;
              ctx.fillStyle = '#000000';
              ctx.fillRect(dlx, 20, 70, 140);

              if (lightLeft && bonnieLoc === 'DOOR_LEFT') {
                ctx.fillStyle = '#6d28d9';
                ctx.fillRect(dlx + 15, 30, 40, 80);
                ctx.fillRect(dlx + 18, 10, 8, 25);
                ctx.fillRect(dlx + 42, 10, 8, 25);
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(dlx + 22, 40, 8, 8);
                ctx.fillRect(dlx + 40, 40, 8, 8);
              }

              if (doorLeft) {
                ctx.fillStyle = '#64748b';
                ctx.fillRect(dlx, 20, 70, 140);
                ctx.fillStyle = '#facc15';
                ctx.fillRect(dlx, 145, 70, 15);
              }

              // Boutons Porte G
              ctx.fillStyle = '#334155';
              ctx.fillRect(dlx + 75, 60, 24, 55);
              ctx.fillStyle = doorLeft ? '#ef4444' : '#22c55e';
              ctx.fillRect(dlx + 78, 65, 18, 20);
              ctx.fillStyle = lightLeft ? '#ffffff' : '#64748b';
              ctx.fillRect(dlx + 78, 90, 18, 20);
            }

            // VUE CENTRE
            if (viewPan === 1 || viewPan === 0 || viewPan === 2) {
              const cx = 120 + offX;
              ctx.fillStyle = '#f8fafc';
              ctx.fillRect(cx + 10, 25, 75, 45);
              ctx.fillStyle = '#facc15';
              ctx.font = 'bold 9px monospace';
              ctx.fillText('CELEBRATE!', cx + 16, 40);

              ctx.fillStyle = '#334155';
              ctx.fillRect(cx - 30, 125, 160, 40);

              ctx.fillStyle = '#1e293b';
              ctx.beginPath();
              ctx.arc(cx + 40, 105, 18, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#cbd5e1';
              if (fanFrame === 0) {
                ctx.fillRect(cx + 36, 92, 8, 26);
                ctx.fillRect(cx + 27, 101, 26, 8);
              } else if (fanFrame === 1) {
                ctx.fillRect(cx + 30, 95, 20, 20);
              } else {
                ctx.fillRect(cx + 27, 101, 26, 8);
                ctx.fillRect(cx + 36, 92, 8, 26);
              }
            }

            // VUE DROITE
            if (viewPan === 1 || viewPan === 2) {
              const drx = 230 + offX;
              ctx.fillStyle = '#334155';
              ctx.fillRect(drx - 28, 60, 24, 55);
              ctx.fillStyle = doorRight ? '#ef4444' : '#22c55e';
              ctx.fillRect(drx - 25, 65, 18, 20);
              ctx.fillStyle = lightRight ? '#ffffff' : '#64748b';
              ctx.fillRect(drx - 25, 90, 18, 20);

              ctx.fillStyle = lightRight ? '#334155' : '#0f172a';
              ctx.fillRect(drx, 20, 35, 55);
              if (lightRight && chicaLoc === 'DOOR_RIGHT') {
                ctx.fillStyle = '#eab308';
                ctx.fillRect(drx + 2, 25, 30, 40);
                ctx.fillStyle = '#ea580c';
                ctx.fillRect(drx + 10, 45, 16, 12);
              }

              ctx.fillStyle = '#000000';
              ctx.fillRect(drx + 40, 20, 70, 140);
              if (doorRight) {
                ctx.fillStyle = '#64748b';
                ctx.fillRect(drx + 40, 20, 70, 140);
                ctx.fillStyle = '#facc15';
                ctx.fillRect(drx + 40, 145, 70, 15);
              }
            }
          } else {
            // Sur-couche authentique au-dessus de la texture 3D
            // 1. Portes de sécurité blindées si fermées
            if (doorLeft) {
              if (viewPan === 0) {
                ctx.fillStyle = '#1e2430';
                ctx.fillRect(0, 0, 76, 215);
                for (let dy = 0; dy < 195; dy += 14) {
                  ctx.fillStyle = '#334155';
                  ctx.fillRect(0, dy, 76, 12);
                  ctx.fillStyle = '#475569';
                  ctx.fillRect(0, dy, 76, 2);
                  ctx.fillStyle = '#0f172a';
                  ctx.fillRect(0, dy + 11, 76, 2);
                }
                for (let sx = -15; sx < 76; sx += 14) {
                  ctx.fillStyle = '#facc15';
                  ctx.beginPath();
                  ctx.moveTo(sx, 215);
                  ctx.lineTo(sx + 8, 215);
                  ctx.lineTo(sx + 15, 198);
                  ctx.lineTo(sx + 7, 198);
                  ctx.closePath();
                  ctx.fill();
                }
              } else if (viewPan === 1) {
                ctx.fillStyle = '#1e2430';
                ctx.fillRect(0, 15, 18, 190);
                for (let dy = 15; dy < 190; dy += 14) {
                  ctx.fillStyle = '#334155';
                  ctx.fillRect(0, dy, 18, 12);
                }
              }
            }

            if (doorRight) {
              if (viewPan === 2) {
                ctx.fillStyle = '#1e2430';
                ctx.fillRect(244, 0, 76, 215);
                for (let dy = 0; dy < 195; dy += 14) {
                  ctx.fillStyle = '#334155';
                  ctx.fillRect(244, dy, 76, 12);
                  ctx.fillStyle = '#475569';
                  ctx.fillRect(244, dy, 76, 2);
                  ctx.fillStyle = '#0f172a';
                  ctx.fillRect(244, dy + 11, 76, 2);
                }
                for (let sx = 230; sx < 320; sx += 14) {
                  ctx.fillStyle = '#facc15';
                  ctx.beginPath();
                  ctx.moveTo(sx, 215);
                  ctx.lineTo(sx + 8, 215);
                  ctx.lineTo(sx + 15, 198);
                  ctx.lineTo(sx + 7, 198);
                  ctx.closePath();
                  ctx.fill();
                }
              } else if (viewPan === 1) {
                ctx.fillStyle = '#1e2430';
                ctx.fillRect(302, 15, 18, 190);
                for (let dy = 15; dy < 190; dy += 14) {
                  ctx.fillStyle = '#334155';
                  ctx.fillRect(302, dy, 18, 12);
                }
              }
            }

            // 2. Boutons de contrôle muraux
            if (viewPan === 0) {
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(78, 62, 22, 52);
              ctx.strokeStyle = '#0f172a';
              ctx.strokeRect(78, 62, 22, 52);
              ctx.fillStyle = doorLeft ? '#ef4444' : '#15803d';
              ctx.fillRect(81, 65, 16, 20);
              ctx.fillStyle = lightLeft ? '#38bdf8' : '#475569';
              ctx.fillRect(81, 90, 16, 20);
            } else if (viewPan === 2) {
              ctx.fillStyle = '#1e293b';
              ctx.fillRect(220, 62, 22, 52);
              ctx.strokeStyle = '#0f172a';
              ctx.strokeRect(220, 62, 22, 52);
              ctx.fillStyle = doorRight ? '#ef4444' : '#15803d';
              ctx.fillRect(223, 65, 16, 20);
              ctx.fillStyle = lightRight ? '#38bdf8' : '#475569';
              ctx.fillRect(223, 90, 16, 20);
            }

            // 3. Pales du ventilateur en rotation
            if (viewPan === 1) {
              ctx.save();
              ctx.translate(160, 124);
              ctx.rotate(fanFrame * (Math.PI / 1.5));
              ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
              for (let b = 0; b < 3; b++) {
                ctx.beginPath();
                ctx.arc(0, -9, 4, 0, Math.PI * 2);
                ctx.fill();
                ctx.rotate((2 * Math.PI) / 3);
              }
              ctx.restore();
            }
          }

          // HUD Bureau
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 16px monospace';
          const amStr = (hour === 0) ? '12 AM' : `${hour} AM`;
          ctx.fillText(amStr, 255, 24);
          ctx.font = '10px monospace';
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(`Nuit ${night}`, 262, 40);

          ctx.fillStyle = power > 20 ? '#ffffff' : '#ef4444';
          ctx.font = '11px monospace';
          ctx.fillText(`Batterie: ${Math.round(power)}%`, 12, 208);

          ctx.fillStyle = '#ffffff';
          ctx.fillText('Usage: ', 12, 225);
          for (let b = 0; b < 5; b++) {
            ctx.fillStyle = (b < usageBars) ? ((b < 2) ? '#22c55e' : ((b < 4) ? '#facc15' : '#ef4444')) : '#1e293b';
            ctx.fillRect(58 + b * 10, 215, 7, 12);
          }

          // Bouton Moniteur
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(105, 222, 110, 16);
          ctx.fillStyle = '#ffffff';
          ctx.font = '9px monospace';
          ctx.fillText('[^] MONITEUR', 125, 233);

          // VUE MONITEUR DE CAMÉRAS
          if (monitorUp) {
            ctx.fillStyle = '#020617';
            ctx.fillRect(0, 0, 320, 240);

            const camTexMap = {
              '1A': 'cam_1a_stage',
              '1B': 'cam_1b_dining',
              '1C': 'cam_1c_cove',
              '2A': 'cam_2a_west_hall',
              '2B': 'cam_2b_west_corner',
              '3':  'cam_3_closet',
              '4A': 'cam_4a_east_hall',
              '4B': 'cam_4b_east_corner',
              '5':  'cam_3_closet',
              '7':  'cam_1b_dining'
            };

            const camTexName = camTexMap[activeCam];
            const camTex = camTexName ? realTextures[camTexName] : null;

            if (activeCam === '6') {
              ctx.fillStyle = '#000000';
              ctx.fillRect(0, 0, 215, 240);
              ctx.fillStyle = '#ffffff';
              ctx.font = '10px monospace';
              ctx.fillText('- CAMERA DESACTIVEE -', 35, 80);
              ctx.fillStyle = '#22c55e';
              ctx.fillText('[ AUDIO SEUL ]', 55, 105);
              if (chicaLoc === 'KITCHEN') { ctx.fillStyle = '#facc15'; ctx.fillText('* Casseroles & Bruits *', 35, 130); }
              if (freddyLoc === 'KITCHEN') { ctx.fillStyle = '#38bdf8'; ctx.fillText('* Boite a Musique *', 40, 130); }
            } else if (camTex && camTex.complete && camTex.naturalWidth > 0) {
              ctx.drawImage(camTex, 0, 0, 320, 240);
              if (activeCam === '2A' && foxyStage === 3) {
                ctx.fillStyle = 'rgba(220, 38, 38, 0.45)';
                ctx.fillRect(0, 0, 215, 240);
                ctx.fillStyle = '#ef4444';
                ctx.font = 'bold 11px monospace';
                ctx.fillText('ALERTE: FOXY SPRINTE !', 25, 55);
              }
            } else {
              // Fallback géométrique
              if (activeCam === '1A') {
                ctx.fillStyle = '#1e1b4b';
                ctx.fillRect(20, 35, 180, 145);
                if (bonnieLoc === 'STAGE') { ctx.fillStyle = '#7c3aed'; ctx.fillRect(35, 70, 30, 90); }
                if (freddyLoc === 'STAGE') { ctx.fillStyle = '#854d0e'; ctx.fillRect(90, 65, 36, 95); }
                if (chicaLoc === 'STAGE') { ctx.fillStyle = '#eab308'; ctx.fillRect(145, 70, 32, 90); }
              } else if (activeCam === '1C') {
                ctx.fillStyle = '#311042';
                ctx.fillRect(30, 35, 160, 150);
                ctx.fillStyle = '#facc15';
                ctx.font = 'bold 11px monospace';
                ctx.fillText(foxyStage >= 3 ? "IT'S ME!" : "HORS SERV", 45, 175);
                if (foxyStage === 1) { ctx.fillStyle = '#dc2626'; ctx.fillRect(80, 70, 30, 40); }
                else if (foxyStage === 2) { ctx.fillStyle = '#dc2626'; ctx.fillRect(70, 65, 45, 80); }
                else if (foxyStage === 3) {
                  ctx.fillStyle = '#ef4444';
                  ctx.fillText('CRIQUE VIDE !', 50, 90);
                }
              } else if (activeCam === '2A') {
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(20, 20, 180, 180);
                if (foxyStage === 3) {
                  ctx.fillStyle = '#dc2626';
                  ctx.fillRect(70 + ((hourTimer / 80) % 3) * 15, 80, 40, 70);
                  ctx.fillStyle = '#ef4444';
                  ctx.fillText('ALERTE: FOXY SPRINTE !', 30, 40);
                }
              } else {
                ctx.fillStyle = '#1e293b';
                ctx.fillRect(20, 30, 180, 165);
              }
            }

            // Scanlines authentiques CRT
            ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
            for (let sl = 0; sl < 240; sl += 4) {
              ctx.fillRect(0, sl, 320, 2);
            }

            // Neige TV
            for (let i = 0; i < 300; i++) {
              ctx.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.3)';
              ctx.fillRect(Math.random() * 215, Math.random() * 240, 2, 2);
            }

            // Point REC
            if (Math.floor(hourTimer / 500) % 2 === 0) {
              ctx.fillStyle = '#ef4444';
              ctx.beginPath();
              ctx.arc(18, 18, 5, 0, Math.PI * 2);
              ctx.fill();
              ctx.fillStyle = '#ffffff';
              ctx.font = 'bold 9px monospace';
              ctx.fillText('REC', 28, 22);
            }

            // Titre Caméra
            ctx.fillStyle = '#22c55e';
            ctx.font = 'bold 10px monospace';
            const curCamInfo = CAMS.find(c => c.id === activeCam);
            ctx.fillText(curCamInfo?.name || `CAM ${activeCam}`, 12, 32);

            // Minimap Authentique Scott Cawthon (Freddy Fazbear Pizza Floorplan)
            ctx.fillStyle = '#0a0e18';
            ctx.fillRect(208, 62, 108, 172);
            ctx.strokeStyle = '#334155';
            ctx.strokeRect(208, 62, 108, 172);

            // Boîtes des pièces
            for (const c of CAMS) {
              ctx.strokeStyle = '#475569';
              ctx.strokeRect(c.rx, c.ry, c.rw, c.rh);
            }

            // Couloirs de raccordement
            ctx.strokeStyle = '#334155';
            ctx.beginPath();
            ctx.moveTo(234, 118); ctx.lineTo(234, 132);
            ctx.moveTo(272, 118); ctx.lineTo(272, 132);
            ctx.moveTo(231, 182); ctx.lineTo(244, 194);
            ctx.moveTo(275, 182); ctx.lineTo(264, 194);
            ctx.stroke();

            // Bureau du joueur (YOU)
            ctx.fillStyle = '#15241a';
            ctx.fillRect(244, 188, 20, 16);
            ctx.strokeStyle = '#22c55e';
            ctx.strokeRect(244, 188, 20, 16);
            ctx.fillStyle = '#22c55e';
            ctx.font = 'bold 8px monospace';
            ctx.fillText('YOU', 246, 200);

            // Boutons Caméras (Pills)
            for (const c of CAMS) {
              const isAct = (c.id === activeCam);
              ctx.fillStyle = isAct ? '#22c55e' : '#1e2838';
              ctx.fillRect(c.bx, c.by, c.bw, c.bh);
              ctx.strokeStyle = isAct ? '#15803d' : '#334155';
              ctx.strokeRect(c.bx, c.by, c.bw, c.bh);
              ctx.fillStyle = isAct ? '#000000' : '#ffffff';
              ctx.font = 'bold 8px monospace';
              const tx = c.bx + (c.bw >= 18 ? 3 : 4);
              const ty = c.by + 9;
              ctx.fillText(c.id, tx, ty);
            }

            // Fermer moniteur
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(105, 222, 105, 16);
            ctx.fillStyle = '#ffffff';
            ctx.font = '9px monospace';
            ctx.fillText('[v] FERMER', 125, 233);
          }

        } else if (gameState === 'POWER_OUT') {
          blackoutTimer += dt;
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, 320, 240);

          const blackoutTex = realTextures['office_blackout_left'];
          if (Math.floor(blackoutTimer / 250) % 2 === 0) {
            if (blackoutTex && blackoutTex.complete && blackoutTex.naturalWidth > 0) {
              ctx.drawImage(blackoutTex, 0, 0, 320, 240);
            } else {
              ctx.fillStyle = '#38bdf8';
              ctx.fillRect(45, 80, 10, 10);
              ctx.fillRect(75, 80, 10, 10);
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(47, 82, 6, 6);
              ctx.fillRect(77, 82, 6, 6);
            }
          }

          ctx.fillStyle = '#64748b';
          ctx.font = '10px monospace';
          ctx.fillText('* Toreador March *', 105, 215);

          if (blackoutTimer >= 7500) {
            gameState = 'JUMPSCARE';
            scareType = 'FREDDY';
            scareTimer = 0;
            playJumpscareSound();
          }

        } else if (gameState === 'JUMPSCARE') {
          scareTimer += dt;
          const shakeX = Math.round((Math.random() - 0.5) * 16);
          const shakeY = Math.round((Math.random() - 0.5) * 16);

          ctx.fillStyle = (Math.floor(scareTimer / 60) % 2 === 0) ? '#dc2626' : '#000000';
          ctx.fillRect(0, 0, 320, 240);

          const scareKey = 'scare_' + scareType.toLowerCase();
          const scareImg = realTextures[scareKey];

          if (scareImg && scareImg.complete && scareImg.naturalWidth > 0) {
            ctx.drawImage(scareImg, shakeX, shakeY, 320, 240);
          } else {
            const cx = 160 + shakeX;
            const cy = 120 + shakeY;

            if (scareType === 'BONNIE') {
              ctx.fillStyle = '#6d28d9';
              ctx.fillRect(cx - 60, cy - 70, 120, 140);
              ctx.fillRect(cx - 45, cy - 110, 20, 50);
              ctx.fillRect(cx + 25, cy - 110, 20, 50);
            } else if (scareType === 'CHICA') {
              ctx.fillStyle = '#eab308';
              ctx.fillRect(cx - 65, cy - 65, 130, 130);
              ctx.fillStyle = '#ea580c';
              ctx.fillRect(cx - 40, cy, 80, 40);
            } else if (scareType === 'FOXY') {
              ctx.fillStyle = '#dc2626';
              ctx.fillRect(cx - 70, cy - 60, 140, 120);
            } else {
              ctx.fillStyle = '#854d0e';
              ctx.fillRect(cx - 65, cy - 65, 130, 130);
              ctx.fillStyle = '#000000';
              ctx.fillRect(cx - 25, cy - 100, 50, 40);
            }

            // Dents et yeux
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(cx - 35, cy - 40, 18, 18);
            ctx.fillRect(cx + 17, cy - 40, 18, 18);
            ctx.fillRect(cx - 30, cy + 15, 60, 15);
          }

          if (scareTimer >= 1800) {
            gameState = 'GAME_OVER';
          }

        } else if (gameState === 'GAME_OVER') {
          // Bruit blanc
          for (let i = 0; i < 900; i++) {
            ctx.fillStyle = Math.random() < 0.5 ? '#94a3b8' : '#000000';
            ctx.fillRect(Math.random() * 320, Math.random() * 240, 3, 3);
          }
          ctx.fillStyle = '#dc2626';
          ctx.font = 'bold 22px monospace';
          ctx.fillText('GAME OVER', 95, 110);
          ctx.fillStyle = '#ffffff';
          ctx.font = '10px monospace';
          ctx.fillText('Clic / [OK] : Rejouer | [Back] : Hub', 50, 145);

        } else if (gameState === 'WIN_6AM') {
          winTimer += dt;
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, 320, 240);

          ctx.fillStyle = '#facc15';
          ctx.font = 'bold 24px monospace';
          ctx.fillText('6:00 AM', 110, 105);

          ctx.fillStyle = '#22c55e';
          ctx.font = '11px monospace';
          ctx.fillText('* ENFANTS EN JOIE ! *', 85, 135);

          ctx.fillStyle = '#38bdf8';
          ctx.font = '10px monospace';
          if (night < 5) ctx.fillText(`Nuit ${night} Survécue ! [Clic: Nuit ${night + 1}]`, 45, 165);
          else ctx.fillText('CHÈQUE DE PAIE REÇU : 120.00$ !', 55, 165);
        }
      }

      this.gameLoopId = requestAnimationFrame(loop);
    };

    this.gameLoopId = requestAnimationFrame(loop);
  }
  startCoursesViewer() {
    this.title.textContent = 'Fiches de Cours';
    this.topbar.style.backgroundColor = '#f59e0b';
    let curPage = 0;
    const pages = [
      {
        title: "Dérivées Usuelles",
        sub: "Mathématiques",
        lines: [
          "(k)' = 0   |   (xⁿ)' = n·xⁿ⁻¹",
          "(1/x)' = -1/x²   |   (√x)' = 1/(2√x)",
          "(eˣ)' = eˣ   |   (eᵃˣ)' = a·eᵃˣ",
          "(ln x)' = 1/x   |   (sin x)' = cos x",
          "(u·v)' = u'v + uv'   |   (u/v)' = (u'v-uv')/v²"
        ]
      },
      {
        title: "Primitives Usuelles",
        sub: "Mathématiques",
        lines: [
          "xⁿ  →  xⁿ⁺¹ / (n+1)   (n ≠ -1)",
          "1/x  →  ln|x|   |   1/√x  →  2√x",
          "eᵃˣ  →  (1/a)·eᵃˣ",
          "u'·eᵘ  →  eᵘ",
          "u'/u  →  ln|u|"
        ]
      },
      {
        title: "Trigonométrie",
        sub: "Formulaire",
        lines: [
          "cos²(x) + sin²(x) = 1",
          "cos(a+b) = cos a cos b - sin a sin b",
          "sin(a+b) = sin a cos b + cos a sin b",
          "cos(2a) = 2 cos²(a) - 1",
          "sin(2a) = 2 sin(a) cos(a)"
        ]
      }
    ];

    const render = () => {
      const p = pages[curPage];
      this.content.innerHTML = `
        <div class="h-full flex flex-col justify-between bg-white p-2 rounded text-slate-800 text-[10px] font-mono select-none">
          <div>
            <div class="text-[9px] text-amber-600 font-bold uppercase">${p.sub}</div>
            <div class="font-extrabold text-xs text-slate-900 border-b border-amber-300 pb-0.5">${p.title}</div>
            <div class="space-y-1 pt-1.5 text-[9px] text-slate-700">
              ${p.lines.map(l => `<div class="bg-amber-50/80 p-1 rounded border border-amber-200/50">${l}</div>`).join('')}
            </div>
          </div>
          <div class="flex justify-between items-center text-[8px] text-slate-400 pt-1 border-t border-slate-200">
            <span>◄ ► : Page ${curPage + 1}/${pages.length}</span>
            <span class="font-bold text-amber-600">Back : Hub</span>
          </div>
        </div>
      `;
    };

    this.nextCoursePage = (dir) => {
      window.soundFx?.playClick?.();
      curPage = (curPage + dir + pages.length) % pages.length;
      render();
    };

    render();
  }

  // ==================== TABLEAU PÉRIODIQUE ====================
  startPeriodicViewer() {
    this.title.textContent = 'Tableau Périodique';
    this.topbar.style.backgroundColor = '#10b981';

    const elements = [
      { z: 1, s: 'H', n: 'Hydrogène', m: '1.008', cat: 'Non-métal' },
      { z: 2, s: 'He', n: 'Hélium', m: '4.003', cat: 'Gaz noble' },
      { z: 6, s: 'C', n: 'Carbone', m: '12.011', cat: 'Non-métal' },
      { z: 7, s: 'N', n: 'Azote', m: '14.007', cat: 'Non-métal' },
      { z: 8, s: 'O', n: 'Oxygène', m: '15.999', cat: 'Non-métal' },
      { z: 11, s: 'Na', n: 'Sodium', m: '22.990', cat: 'Alcalin' },
      { z: 26, s: 'Fe', n: 'Fer', m: '55.845', cat: 'Métal trans.' },
      { z: 79, s: 'Au', n: 'Or', m: '196.97', cat: 'Métal noble' }
    ];

    let currentZ = 0;

    const render = () => {
      const el = elements[currentZ];
      this.content.innerHTML = `
        <div class="h-full flex flex-col justify-between bg-slate-900 text-white p-2 rounded font-mono select-none">
          <div class="flex items-center gap-3">
            <div class="w-14 h-14 rounded-lg bg-emerald-600 flex flex-col items-center justify-center font-bold text-lg border-2 border-emerald-400 shadow">
              <span class="text-[9px] text-emerald-200">Z=${el.z}</span>
              <span>${el.s}</span>
            </div>
            <div>
              <div class="font-extrabold text-xs text-emerald-400">${el.n}</div>
              <div class="text-[9px] text-slate-300">Masse: ${el.m} g/mol</div>
              <div class="text-[9px] text-emerald-300/80">${el.cat}</div>
            </div>
          </div>
          <div class="bg-slate-800 p-1.5 rounded text-[9px] text-slate-300 space-y-0.5">
            <div>118 éléments chargés en mémoire C native.</div>
            <div>Navigation immédiate sur NumWorks N0120.</div>
          </div>
          <div class="text-[8px] text-slate-400 text-center flex justify-between">
            <button id="el-prev" class="text-emerald-400 font-bold cursor-pointer">◄ Précédent</button>
            <span>Back : Hub</span>
            <button id="el-next" class="text-emerald-400 font-bold cursor-pointer">Suivant ►</button>
          </div>
        </div>
      `;

      document.getElementById('el-prev').addEventListener('click', () => {
        window.soundFx?.playClick?.();
        currentZ = (currentZ - 1 + elements.length) % elements.length;
        render();
      });
      document.getElementById('el-next').addEventListener('click', () => {
        window.soundFx?.playClick?.();
        currentZ = (currentZ + 1) % elements.length;
        render();
      });
    };

    render();
  }

  // ==================== MARIO KART PREVIEW ====================
  // ==================== SUPER MARIO KART 3D (MathDS) ====================
  startMarioKartPreview() {
    this.title.textContent = 'Super Mario Kart 3D (MathDS)';
    this.topbar.style.backgroundColor = '#ef4444';

    this.content.innerHTML = `
      <div class="w-full h-full flex flex-col justify-between bg-black rounded overflow-hidden relative select-none">
        <canvas id="mario-cvs" width="280" height="150" class="w-full h-full block cursor-pointer"></canvas>
        <div id="mario-controls-hint" class="absolute bottom-0.5 w-full text-center text-[7px] text-white/90 font-mono font-bold drop-shadow pointer-events-none px-1 truncate">
          OK: Démarrer | ▲: Accélérer | ◀▶: Braquer | Back: Hub
        </div>
      </div>
    `;

    const canvas = document.getElementById('mario-cvs');
    const ctx = canvas.getContext('2d');
    const hintEl = document.getElementById('mario-controls-hint');

    // Définition des 4 circuits authentiques de MathDS
    const TRACKS = [
      {
        name: 'MARIO CIRCUIT 1',
        subtitle: 'Asphalte, Vibreurs Rouge/Blanc & Tuyaux',
        skyTop: '#38bdf8',
        skyBottom: '#93c5fd',
        ground: '#15803d',
        road: '#64748b',
        curbLight: '#ffffff',
        curbDark: '#dc2626',
        roadType: 'asphalt',
        curvePattern: [0, 0.4, 0.8, 0.2, -0.6, -1.0, -0.3, 0]
      },
      {
        name: 'DONUT PLAINS 1',
        subtitle: 'Piste de Terre, Lacs & Pont en Bois',
        skyTop: '#60a5fa',
        skyBottom: '#bfdbfe',
        ground: '#166534',
        road: '#b45309',
        curbLight: '#f59e0b',
        curbDark: '#78350f',
        roadType: 'dirt',
        curvePattern: [0, -0.5, -0.9, -0.2, 0.5, 0.9, 0.4, 0]
      },
      {
        name: 'GHOST VALLEY 1',
        subtitle: 'Planches de Bois & Nuit Mystique',
        skyTop: '#090d16',
        skyBottom: '#1e293b',
        ground: '#020617',
        road: '#475569',
        curbLight: '#94a3b8',
        curbDark: '#334155',
        roadType: 'wood',
        curvePattern: [0, 0.7, 0.2, -0.8, -0.4, 0.8, 0, -0.6]
      },
      {
        name: 'BOWSER CASTLE 1',
        subtitle: 'Château de Pierre & Lave Ardente',
        skyTop: '#7f1d1d',
        skyBottom: '#991b1b',
        ground: '#ea580c',
        road: '#334155',
        curbLight: '#facc15',
        curbDark: '#991b1b',
        roadType: 'stone',
        curvePattern: [0, -0.7, -1.1, 0, 0.8, 1.2, 0.3, -0.5]
      }
    ];

    // Les 8 pilotes originaux de Super Mario Kart
    const DRIVERS = [
      { name: 'Mario', color: '#ef4444', suit: '#3b82f6', speed: '3.5', weight: 'Moyen' },
      { name: 'Luigi', color: '#22c55e', suit: '#3b82f6', speed: '3.5', weight: 'Moyen' },
      { name: 'Peach', color: '#ec4899', suit: '#fbcfe8', speed: '3.2', weight: 'Léger' },
      { name: 'Toad', color: '#3b82f6', suit: '#ffffff', speed: '3.3', weight: 'Léger' },
      { name: 'Yoshi', color: '#84cc16', suit: '#ffffff', speed: '3.4', weight: 'Léger' },
      { name: 'Bowser', color: '#eab308', suit: '#15803d', speed: '3.8', weight: 'Lourd' },
      { name: 'D.K. Jr', color: '#78350f', suit: '#ffffff', speed: '3.7', weight: 'Lourd' },
      { name: 'Koopa', color: '#f97316', suit: '#22c55e', speed: '3.3', weight: 'Léger' }
    ];

    let gameState = 'TITLE'; // 'TITLE', 'CHAR_SELECT', 'COURSE_SELECT', 'RACING'
    let selectedDriverIdx = 0;
    let selectedTrackIdx = 0;
    let frame = 0;

    // Variables de course
    let playerX = 0;       // -1.0 (gauche) à +1.0 (droite)
    let speed = 0;         // 0 à 100 km/h
    let maxSpeed = 80;
    let distance = 0;
    let steering = 0;
    let accel = false;
    let brake = false;
    let isHopping = false;
    let hopTimer = 0;
    let isDrifting = false;
    let currentLap = 1;
    let totalLaps = 5;
    let coins = 0;
    let currentItem = 'MUSHROOM'; // 'MUSHROOM', 'SHELL', 'BANANA', 'STAR'
    let itemActive = false;
    let starTimer = 0;
    let boostTimer = 0;
    let spinTimer = 0;
    let showMinimap = true;
    let courseRecords = [
      safeStorageGet('smk_rec_mc1', "1'28\"42"),
      safeStorageGet('smk_rec_dp1', "1'34\"15"),
      safeStorageGet('smk_rec_gv1', "1'19\"80"),
      safeStorageGet('smk_rec_bc1', "1'42\"60")
    ];
    let rivals = [
      { dist: 400, x: -0.3, charIdx: 1, color: DRIVERS[1].color },
      { dist: 850, x: 0.4, charIdx: 5, color: DRIVERS[5].color }
    ];

    // Fonctions de contrôle appelées depuis bindControls / handleInput
    this.marioSteer = (dir) => {
      steering = dir;
      if (gameState === 'CHAR_SELECT') {
        selectedDriverIdx = (selectedDriverIdx + dir + DRIVERS.length) % DRIVERS.length;
        window.soundFx?.playClick?.();
      } else if (gameState === 'COURSE_SELECT') {
        selectedTrackIdx = (selectedTrackIdx + dir + TRACKS.length) % TRACKS.length;
        window.soundFx?.playClick?.();
      }
    };

    this.marioAccel = (down) => {
      accel = down;
      if (down && gameState === 'COURSE_SELECT') {
        selectedTrackIdx = (selectedTrackIdx + 3) % TRACKS.length;
        window.soundFx?.playClick?.();
      }
    };

    this.marioBrake = (down) => {
      brake = down;
      if (down && gameState === 'COURSE_SELECT') {
        selectedTrackIdx = (selectedTrackIdx + 1) % TRACKS.length;
        window.soundFx?.playClick?.();
      }
    };

    this.marioHop = () => {
      if (gameState === 'RACING' && !isHopping && speed > 20) {
        isHopping = true;
        hopTimer = 14;
        if (steering !== 0) isDrifting = true;
        window.soundFx?.playClick?.();
      }
    };

    this.marioUseItem = () => {
      if (gameState !== 'RACING' || !currentItem) return;
      window.soundFx?.playSuccess?.();
      if (currentItem === 'MUSHROOM') {
        boostTimer = 70;
        speed = Math.min(speed + 35, 120);
      } else if (currentItem === 'STAR') {
        starTimer = 160;
        speed = Math.min(speed + 25, 110);
      } else if (currentItem === 'BANANA') {
        coins += 2;
      } else if (currentItem === 'SHELL') {
        // Envoie une carapace qui touche le premier rival
        if (rivals[0]) rivals[0].dist -= 80;
      }
      currentItem = null;
      setTimeout(() => {
        const itemPool = ['MUSHROOM', 'SHELL', 'BANANA', 'STAR'];
        currentItem = itemPool[Math.floor(Math.random() * itemPool.length)];
      }, 3500);
    };

    this.marioToggleMinimap = () => {
      showMinimap = !showMinimap;
      window.soundFx?.playClick?.();
    };

    this.marioAction = () => {
      window.soundFx?.playClick?.();
      if (gameState === 'TITLE') {
        gameState = 'CHAR_SELECT';
        if (hintEl) hintEl.textContent = '◀▶: Pilote | OK: Valider | Back: Titre';
      } else if (gameState === 'CHAR_SELECT') {
        gameState = 'COURSE_SELECT';
        if (hintEl) hintEl.textContent = '▲▼◀▶: Circuit (4 au choix) | OK: Lancer Course';
      } else if (gameState === 'COURSE_SELECT') {
        gameState = 'RACING';
        speed = 20;
        distance = 0;
        currentLap = 1;
        coins = 0;
        if (hintEl) hintEl.textContent = '▲/OK: Gaz | ◀▶: Braquer | Shift: Drift | Back: Hub';
      } else if (gameState === 'RACING') {
        if (!accel) accel = true;
        else this.marioUseItem();
      }
    };

    canvas.addEventListener('click', () => {
      this.marioAction();
    });

    // ==================== RENDU GRAPHIQUE 60 FPS ====================
    const loop = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (gameState === 'TITLE') {
        // Fond à damier rétro SNES
        for (let y = 0; y < 150; y += 12) {
          for (let x = 0; x < 280; x += 16) {
            ctx.fillStyle = ((Math.floor(x / 16) + Math.floor(y / 12)) % 2 === 0) ? '#081226' : '#020617';
            ctx.fillRect(x, y, 16, 12);
          }
        }

        // Bannière centrale titre
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(20, 16, 240, 42);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.strokeRect(20, 16, 240, 42);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SUPER MARIO KART 3D', 140, 36);

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 9px monospace';
        ctx.fillText('★ 4 CIRCUITS EDITION • MathDS ★', 140, 50);

        // Menu d'options
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(50, 68, 180, 50);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(50, 68, 180, 50);

        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('▶ MARIO GP (100 CC)', 62, 86);
        ctx.fillStyle = '#94a3b8';
        ctx.fillText('  TIME TRIAL (50 CC)', 62, 104);

        // Clignotement "Appuyez sur OK"
        if (Math.floor(frame / 25) % 2 === 0) {
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('APPUYEZ SUR OK POUR JOUER', 140, 134);
        }
      } else if (gameState === 'CHAR_SELECT') {
        // Écran de sélection des pilotes
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 280, 150);

        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('CHOISISSEZ VOTRE PILOTE', 140, 18);

        // Grille 4x2 des 8 karts
        for (let i = 0; i < DRIVERS.length; i++) {
          const d = DRIVERS[i];
          const col = i % 4;
          const row = Math.floor(i / 4);
          const x = 32 + col * 56;
          const y = 30 + row * 44;
          const isSel = (i === selectedDriverIdx);

          ctx.fillStyle = isSel ? 'rgba(253, 224, 71, 0.25)' : 'rgba(30, 41, 59, 0.8)';
          ctx.fillRect(x, y, 50, 40);
          ctx.strokeStyle = isSel ? '#fde047' : '#475569';
          ctx.lineWidth = isSel ? 2 : 1;
          ctx.strokeRect(x, y, 50, 40);

          // Dessin du mini kart
          ctx.fillStyle = d.color;
          ctx.fillRect(x + 16, y + 10, 18, 12);
          ctx.fillStyle = d.suit;
          ctx.fillRect(x + 21, y + 14, 8, 5);
          ctx.fillStyle = '#000000';
          ctx.fillRect(x + 13, y + 12, 3, 8);
          ctx.fillRect(x + 34, y + 12, 3, 8);

          ctx.fillStyle = isSel ? '#fef08a' : '#ffffff';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(d.name, x + 25, y + 34);
        }

        const sel = DRIVERS[selectedDriverIdx];
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`Pilote: ${sel.name} • Vitesse: ${sel.speed} • Poids: ${sel.weight}`, 140, 132);
      } else if (gameState === 'COURSE_SELECT') {
        // Écran de sélection des 4 circuits authentiques de MathDS
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, 280, 150);

        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SÉLECTION DU CIRCUIT (MathDS)', 140, 18);

        for (let i = 0; i < TRACKS.length; i++) {
          const trk = TRACKS[i];
          const y = 28 + i * 26;
          const isSel = (i === selectedTrackIdx);

          ctx.fillStyle = isSel ? 'rgba(56, 189, 248, 0.2)' : 'rgba(15, 23, 42, 0.8)';
          ctx.fillRect(20, y, 240, 22);
          ctx.strokeStyle = isSel ? '#38bdf8' : '#334155';
          ctx.lineWidth = isSel ? 2 : 1;
          ctx.strokeRect(20, y, 240, 22);

          // Pastille de couleur du thème de piste
          ctx.fillStyle = trk.road;
          ctx.fillRect(26, y + 4, 14, 14);
          ctx.fillStyle = trk.curbDark;
          ctx.fillRect(30, y + 4, 6, 14);

          ctx.fillStyle = isSel ? '#ffffff' : '#94a3b8';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`${isSel ? '▶ ' : '  '}${trk.name}`, 46, y + 14);

          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'right';
          ctx.fillText(`REC ${courseRecords[i]}`, 252, y + 14);
        }

        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('▲▼: Naviguer | OK: Lancer la course 3D', 140, 140);
      } else if (gameState === 'RACING') {
        const trk = TRACKS[selectedTrackIdx];
        const drv = DRIVERS[selectedDriverIdx];

        // 1. Physique de conduite
        if (accel) speed = Math.min(speed + 1.2, boostTimer > 0 ? 120 : maxSpeed);
        else if (brake) speed = Math.max(speed - 2.5, 0);
        else speed = Math.max(speed - 0.5, 0);

        if (boostTimer > 0) boostTimer--;
        if (starTimer > 0) starTimer--;
        if (hopTimer > 0) {
          hopTimer--;
          if (hopTimer === 0) isHopping = false;
        }

        distance += speed * 0.15;
        if (distance >= 3000) {
          distance = 0;
          currentLap = Math.min(currentLap + 1, totalLaps);
          window.soundFx?.playSuccess?.();
        }

        // Calcul de virage selon le profil de circuit MathDS
        const segIdx = Math.floor(distance / 375) % trk.curvePattern.length;
        const targetCurve = trk.curvePattern[segIdx];
        playerX += (steering * 0.035) - (targetCurve * speed * 0.00035);

        // Ralentissement hors-piste
        if (Math.abs(playerX) > 0.85 && starTimer === 0) {
          speed = Math.max(speed - 1.5, 20);
        }

        // 2. Rendu Ciel & Défilement Parallaxe
        const skyGrad = ctx.createLinearGradient(0, 0, 0, 60);
        skyGrad.addColorStop(0, trk.skyTop);
        skyGrad.addColorStop(1, trk.skyBottom);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, canvas.width, 62);

        // Collines ou remparts à l'horizon
        ctx.fillStyle = trk.roadType === 'stone' ? '#450a0a' : '#14532d';
        const hillOffset = (distance * 0.05) % 120;
        ctx.beginPath();
        ctx.moveTo(0, 62);
        for (let x = 0; x <= 280; x += 20) {
          const hy = 50 + Math.sin((x + hillOffset) * 0.05) * 8;
          ctx.lineTo(x, hy);
        }
        ctx.lineTo(280, 62);
        ctx.closePath();
        ctx.fill();

        // 3. Rendu Mode 7 (Projection perspective de la piste)
        for (let y = 62; y < 150; y += 2) {
          const p = (y - 62) / 88; // 0.0 à 1.0
          const scale = p * p;
          const roadWidth = 26 + scale * 210;
          const curveOffset = targetCurve * (1 - p) * 55;
          const centerX = (canvas.width / 2) - (playerX * 130 * p) + curveOffset;

          // Sol extérieur (herbe, terre, vide ou lave)
          const isStripe = (Math.floor((distance + (150 - y) * 3) / 16) % 2 === 0);
          ctx.fillStyle = isStripe ? trk.ground : (trk.roadType === 'stone' ? '#c2410c' : '#166534');
          ctx.fillRect(0, y, canvas.width, 2);

          // Piste
          ctx.fillStyle = isStripe ? trk.road : '#475569';
          ctx.fillRect(centerX - roadWidth / 2, y, roadWidth, 2);

          // Vibreurs / Bordures
          const curbW = Math.max(3, 14 * p);
          ctx.fillStyle = isStripe ? trk.curbDark : trk.curbLight;
          ctx.fillRect(centerX - roadWidth / 2 - curbW, y, curbW, 2);
          ctx.fillRect(centerX + roadWidth / 2, y, curbW, 2);
        }

        // Ligne d'arrivée à damier
        const finishDist = (3000 - (distance % 3000));
        if (finishDist < 350) {
          const fy = 62 + (1 - finishDist / 350) * 80;
          const fw = (1 - finishDist / 350) * 160;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect((canvas.width - fw) / 2, fy, fw, 4);
        }

        // 4. Rivaux en course
        rivals.forEach((riv, idx) => {
          const relDist = riv.dist - (distance % 1200);
          if (relDist > 20 && relDist < 600) {
            const ry = 64 + (1 - relDist / 600) * 65;
            const rScale = Math.max(0.4, (1 - relDist / 600) * 1.3);
            const rx = 140 + riv.x * 120 * (ry - 62) / 88;
            ctx.fillStyle = riv.color;
            ctx.fillRect(rx - 7 * rScale, ry - 6 * rScale, 14 * rScale, 10 * rScale);
            ctx.fillStyle = '#000000';
            ctx.fillRect(rx - 9 * rScale, ry - 3 * rScale, 3 * rScale, 5 * rScale);
            ctx.fillRect(rx + 6 * rScale, ry - 3 * rScale, 3 * rScale, 5 * rScale);
          }
        });

        // 5. Kart du joueur
        const kartY = 118 - (isHopping ? 10 : 0);
        const kartX = 132 + (steering * 4);

        // Clignotement étoile
        let kartColor = drv.color;
        if (starTimer > 0) {
          const rainbow = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];
          kartColor = rainbow[Math.floor(frame / 4) % rainbow.length];
        }

        // Roues du kart
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(kartX - 5, kartY + 4, 4, 10);
        ctx.fillRect(kartX + 17, kartY + 4, 4, 10);

        // Châssis
        ctx.fillStyle = kartColor;
        ctx.fillRect(kartX, kartY, 16, 13);
        // Casque / Pilote
        ctx.fillStyle = drv.suit;
        ctx.fillRect(kartX + 4, kartY + 3, 8, 5);

        // Fumée de dérapage
        if (isDrifting && speed > 40 && Math.floor(frame / 3) % 2 === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
          ctx.beginPath();
          ctx.arc(kartX - 3, kartY + 12, 3, 0, Math.PI * 2);
          ctx.arc(kartX + 19, kartY + 12, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // 6. Affichage Tête Haute (HUD)
        // Tour en haut à gauche
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(6, 6, 52, 14);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`LAP ${currentLap}/${totalLaps}`, 10, 16);

        // Boîte à objet en haut au centre
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(128, 6, 24, 16);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1;
        ctx.strokeRect(128, 6, 24, 16);
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        const itemIcon = currentItem === 'MUSHROOM' ? '🍄' : (currentItem === 'STAR' ? '⭐' : (currentItem === 'SHELL' ? '🟢' : '🍌'));
        ctx.fillText(currentItem ? itemIcon : '❓', 140, 18);

        // Position en haut à droite
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(222, 6, 52, 14);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'right';
        ctx.fillText('1st / 8', 268, 16);

        // Vitesse & Pièces en bas à gauche
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(6, 128, 72, 16);
        ctx.fillStyle = '#38bdf8';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`${Math.round(speed)} km/h • 🪙 ${coins}`, 10, 139);

        // Minimap temps réel en bas à droite
        if (showMinimap) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
          ctx.fillRect(234, 106, 40, 38);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1;
          ctx.strokeRect(234, 106, 40, 38);

          // Tracé simplifié du circuit
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 2;
          ctx.strokeRect(240, 112, 28, 26);

          // Point joueur
          const pAngle = (distance / 3000) * Math.PI * 2;
          const mx = 254 + Math.cos(pAngle) * 12;
          const my = 125 + Math.sin(pAngle) * 10;
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(mx, my, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      this.gameLoopId = requestAnimationFrame(loop);
    };

    loop();
  }


  startRaymanGame() {
    if (this.raymanSim) {
      this.raymanSim.stop();
      this.raymanSim = null;
    }
    this.title.textContent = 'Rayman Legends';
    this.topbar.style.backgroundColor = '#F59E0B';
    this.content.innerHTML = `<canvas id="sim-rayman-canvas" width="320" height="240" class="w-full h-full block bg-[#18122E]" style="image-rendering: pixelated;"></canvas>`;
    const canvas = document.getElementById('sim-rayman-canvas');
    if (canvas && typeof window.RaymanWebSim === 'function') {
      this.raymanSim = new window.RaymanWebSim(canvas, () => this.returnToMenu());
      this.raymanSim.start();
    } else {
      this.startGenericPreview('rayman', { id: 'rayman', name: 'Rayman Legends', icon_url: 'assets/icons/rayman.png', bin_kb: 72 });
    }
  }

  startGenericPreview(type, appMeta = null) {
    const appObj = (this.apps || []).find(a => a.type === type || a.id === type) || appMeta || (this.apps || [])[this.selectedIndex];
    const title = appObj ? appObj.name.replace(/^[0-9]+\.\s*/, '') : type;
    const iconHtml = appObj?.icon_url
      ? `<img src="${appObj.icon_url}" alt="${title}" class="w-12 h-12 rounded-lg object-contain mb-1.5 shadow">`
      : `<div class="text-2xl mb-1">${appObj?.icon || '🎮'}</div>`;
    const binKb = appObj?.bin_kb || appObj?.size_kb || 0;
    const footerHtml = binKb > 2496
      ? `<div class="text-[8px] text-red-600 mt-2 font-bold">Binaire ${binKb} Ko (&gt; 2496 Ko) — Nécessite un bootloader Nwagra 6 Mo sur calculatrice réelle • [Back] Menu.</div>`
      : `<div class="text-[8px] text-amber-600 mt-2 font-bold">Installez sur votre NumWorks via Flash USB pour jouer en plein écran • [Back] Menu.</div>`;
    this.title.textContent = title || 'EquaLib Application';
    this.topbar.style.backgroundColor = '#FFBB00';
    this.content.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center p-3 text-slate-700 bg-white rounded">
        ${iconHtml}
        <div class="font-bold text-xs text-slate-900">${title}</div>
        <div class="text-[9px] text-slate-500 mt-1">Application native C/NWA — Source : GitHub Mason363/NumPlay &amp; EquaLib.</div>
        ${footerHtml}
      </div>
    `;
  }
}

window.NumWorksSimulator = NumWorksSimulator;
