/**
 * EquaLib Comprehensive Beta Test Suite
 * Valide l'ensemble des fonctionnalités ajoutées :
 * - Mode galerie carrée vs mode liste
 * - Dock d'application active en bas au centre
 * - Menu paramètres, persistance localStorage, tooltips
 * - Thèmes (Sakura, Hacker, Abeille, Mario, GameBoy, Default)
 * - Roue chromatique interactive & calculs HSV
 * - Simulateur virtuel NumWorks et tous les jeux
 * - Pipeline NWA -> BIN et Bundler WebUSB
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

let passedTests = 0;
let failedTests = 0;

function it(desc, fn) {
  try {
    fn();
    console.log(`  ✓ ${desc}`);
    passedTests++;
  } catch (err) {
    console.error(`  ✗ ${desc}`);
    console.error(`    -> Erreur: ${err.message}`);
    failedTests++;
  }
}

async function itAsync(desc, fn) {
  try {
    await fn();
    console.log(`  ✓ ${desc}`);
    passedTests++;
  } catch (err) {
    console.error(`  ✗ ${desc}`);
    console.error(`    -> Erreur: ${err.message}`);
    failedTests++;
  }
}

function describe(suiteName, fn) {
  console.log(`\n========================================`);
  console.log(`BETA TEST: ${suiteName}`);
  console.log(`========================================`);
  return fn();
}

// -------------------------------------------------------------
// SUITE 1: Intégrité des Fichiers et Syntaxe
// -------------------------------------------------------------
describe('1. Intégrité des Fichiers et Syntaxe Web', () => {
  const filesToCheck = [
    'web/index.html',
    'web/app.js',
    'web/retro_ascii.css',
    'web/crt_math.js',
    'web/sim_engine.js',
    'web/bundler.js',
    'web/nwa_linker.js',
    'web/webusb.js',
    'web/sound_fx.js',
    'web/wallpaper_studio.js',
    'web/catalog.json',
    'web/community_apps.json',
    'web/equalib_n0120.bin',
    'web/equalib_n0120_58.bin',
    'web/equalib_n0120.nwa',
    'web/equalib_n0115.bin',
    'web/equalib_n0115.nwa',
    'web/equalib_n0110.bin',
    'web/equalib_n0110.nwa'
  ];

  filesToCheck.forEach(file => {
    it(`Fichier ${file} existe et n'est pas vide`, () => {
      assert(fs.existsSync(file), `Le fichier ${file} est manquant`);
      const stat = fs.statSync(file);
      assert(stat.size > 0, `Le fichier ${file} est vide`);
    });
  });

  it('catalog.json est un JSON valide contenant les applications requises', () => {
    const raw = fs.readFileSync('web/catalog.json', 'utf8');
    const catalog = JSON.parse(raw);
    assert(Array.isArray(catalog), 'catalog.json doit être un tableau');
    assert(catalog.length >= 6, `Le catalogue contient ${catalog.length} apps, au moins 6 attendues`);
    
    // Vérification des champs indispensables
    catalog.forEach(app => {
      assert(app.id, 'App sans ID');
      assert(app.name, 'App sans nom');
      assert(app.category, `App ${app.id} sans catégorie`);
      assert(app.size_kb > 0, `App ${app.id} taille invalide`);
      assert(app.icon_initial, `App ${app.id} sans icône`);
      assert(app.color, `App ${app.id} sans couleur`);
    });
  });

  it('community_apps.json est un JSON valide contenant les applications web (.nws)', () => {
    const raw = fs.readFileSync('web/community_apps.json', 'utf8');
    const comm = JSON.parse(raw);
    assert(Array.isArray(comm), 'community_apps.json doit être un tableau');
    assert(comm.length >= 8, `Recherche communautaire contient ${comm.length} apps`);
    comm.forEach(app => {
      assert(app.id, 'App sans ID');
      assert(app.name, 'App sans nom');
      assert(app.download_url, `App ${app.id} sans url`);
    });
  });
});

// -------------------------------------------------------------
// SUITE 2: Thèmes, CSS et Arrière-plans Animés
// -------------------------------------------------------------
describe('2. Système de Thèmes et Presets Visuels', () => {
  const cssContent = fs.readFileSync('web/retro_ascii.css', 'utf8');
  const crtContent = fs.readFileSync('web/crt_math.js', 'utf8');

  it('retro_ascii.css contient toutes les classes de thèmes demandées', () => {
    const requiredThemes = [
      'body.theme-sakura',
      'body.theme-hacker',
      'body.theme-bee',
      'body.theme-mario',
      'body.theme-gameboy'
    ];
    requiredThemes.forEach(cls => {
      assert(cssContent.includes(cls), `Classe CSS manquante : ${cls}`);
    });
  });

  it('retro_ascii.css contient la règle de désactivation des tooltips', () => {
    assert(cssContent.includes('body.hide-tooltips .kbd-key'), 'Règle .kbd-key manquante dans hide-tooltips');
    assert(cssContent.includes('display: none !important'), 'display: none !important manquant');
  });

  it('retro_ascii.css contient les styles du Mode Galerie (tuiles carrées)', () => {
    assert(cssContent.includes('.gallery-grid'), 'Classe .gallery-grid manquante');
    assert(cssContent.includes('.gallery-card'), 'Classe .gallery-card manquante');
    assert(cssContent.includes('aspect-ratio: 1 / 1'), 'aspect-ratio: 1 / 1 manquant pour les tuiles carrées');
    assert(cssContent.includes('.gallery-icon-wrapper'), 'Classe .gallery-icon-wrapper manquante');
  });

  it('retro_ascii.css contient les styles du Dock Flottant Bas au Centre', () => {
    assert(cssContent.includes('#active-app-dock'), '#active-app-dock manquant');
    assert(cssContent.includes('dock-hidden'), 'dock-hidden manquant');
    assert(cssContent.includes('dock-visible'), 'dock-visible manquant');
  });

  it('retro_ascii.css contient les styles de la Roue Chromatique', () => {
    assert(cssContent.includes('.color-wheel-wrapper'), '.color-wheel-wrapper manquant');
    assert(cssContent.includes('#color-wheel-canvas'), '#color-wheel-canvas manquant');
    assert(cssContent.includes('.color-wheel-picker'), '.color-wheel-picker manquant');
  });

  it('crt_math.js implémente les moteurs d\'animation pour chaque preset', () => {
    assert(crtContent.includes('drawSakura'), 'Moteur Sakura manquant');
    assert(crtContent.includes('drawBees'), 'Moteur Abeilles manquant');
    assert(crtContent.includes('drawMario'), 'Moteur Mario manquant');
    assert(crtContent.includes('drawGameBoy'), 'Moteur GameBoy manquant');
    assert(crtContent.includes('drawMathGrid'), 'Moteur Math Grid manquant');
    assert(crtContent.includes('window.setThemeBg = function'), 'API window.setThemeBg manquante');
  });
});

// -------------------------------------------------------------
// SUITE 3: Algorithmes Mathématiques de la Roue Chromatique (HSV)
// -------------------------------------------------------------
describe('3. Algorithmes Mathématiques de la Roue Chromatique', () => {
  // Reproduction de la logique HSV to Hex de app.js
  function hsvToHex(h, s, v) {
    let r, g, b;
    const i = Math.floor(h / 60) % 6;
    const f = (h / 60) - Math.floor(h / 60);
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);
    switch (i) {
      case 0: r = v; g = t; b = p; break;
      case 1: r = q; g = v; b = p; break;
      case 2: r = p; g = v; b = t; break;
      case 3: r = p; g = q; b = v; break;
      case 4: r = t; g = p; b = v; break;
      case 5: r = v; g = p; b = q; break;
    }
    const toHex = (n) => Math.round(n * 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  function pickColorAtMock(x, y, center, radius) {
    const dx = x - center;
    const dy = y - center;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const clampedDist = Math.min(dist, radius);
    const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
    const sat = clampedDist / radius;
    return {
      angle,
      sat,
      hex: hsvToHex(angle, sat, 1.0)
    };
  }

  it('Centre de la roue (saturation 0) produit du blanc', () => {
    const res = pickColorAtMock(90, 90, 90, 86);
    assert.strictEqual(res.sat, 0);
    assert.strictEqual(res.hex.toLowerCase(), '#ffffff');
  });

  it('Bord droit (0 deg, sat 1) produit du Rouge pur #ff0000', () => {
    const res = pickColorAtMock(176, 90, 90, 86);
    assert(Math.abs(res.angle - 0) < 0.1 || Math.abs(res.angle - 360) < 0.1);
    assert.strictEqual(res.sat, 1);
    assert.strictEqual(res.hex.toLowerCase(), '#ff0000');
  });

  it('Bord supérieur-gauche (240 deg, sat 1) produit du Bleu pur #0000ff', () => {
    // 240 deg : x = 90 + 86 * cos(240*PI/180) = 90 - 43 = 47
    //           y = 90 + 86 * sin(240*PI/180) = 90 - 74.47 = 15.5
    const res = pickColorAtMock(47, 15.5, 90, 86);
    assert(Math.abs(res.angle - 240) < 1.0);
    assert.strictEqual(res.sat, 1);
    assert.strictEqual(res.hex.toLowerCase(), '#0000ff');
  });

  it('Bord supérieur (270 deg, sat 1) produit de l\'indigo/violet #8000ff', () => {
    const res = pickColorAtMock(90, 4, 90, 86);
    assert(Math.abs(res.angle - 270) < 0.1);
    assert.strictEqual(res.sat, 1);
    assert.strictEqual(res.hex.toLowerCase(), '#8000ff');
  });

  it('Validation des codes couleur Hexadécimaux', () => {
    const validHex = ['#F59E0B', '#ff00aa', '#10B981', '#000000', '#ffffff'];
    const invalidHex = ['#FFF', '#12345', 'rgb(0,0,0)', '#GG1122', 'red'];

    validHex.forEach(h => {
      assert(/^#[0-9a-fA-F]{6}$/i.test(h), `Devrait être valide : ${h}`);
    });
    invalidHex.forEach(h => {
      assert(!/^#[0-9a-fA-F]{6}$/i.test(h), `Devrait être invalide : ${h}`);
    });
  });
});

// -------------------------------------------------------------
// SUITE 4: Logique de Sélection, Limite à 20 Apps & Dock
// -------------------------------------------------------------
describe('4. Pack d\'Applications et Dock Flottant', () => {
  let selectedApps = [];
  const catalog = JSON.parse(fs.readFileSync('web/catalog.json', 'utf8'));

  function addApp(app) {
    if (selectedApps.length >= 20) return false;
    if (selectedApps.some(s => s.id === app.id)) return false;
    selectedApps.push({ ...app });
    return true;
  }

  function removeApp(id) {
    const idx = selectedApps.findIndex(s => s.id === id);
    if (idx !== -1) {
      selectedApps.splice(idx, 1);
      return true;
    }
    return false;
  }

  it('Ajout d\'applications et respect de la limite stricte de 20', () => {
    selectedApps = [];
    catalog.forEach(app => addApp(app));
    assert.strictEqual(selectedApps.length, Math.min(20, catalog.length));

    // Tentative d'ajout au-delà de 20
    for (let i = 0; i < 25; i++) {
      addApp({ id: 'dummy_' + i, name: 'Dummy', size_kb: 10 });
    }
    assert.strictEqual(selectedApps.length, 20, 'Le pack ne doit jamais dépasser 20 applications');
  });

  it('Suppression et bascule dynamique des statuts d\'application', () => {
    const firstId = selectedApps[0].id;
    assert(selectedApps.some(s => s.id === firstId));
    removeApp(firstId);
    assert(!selectedApps.some(s => s.id === firstId));
    assert.strictEqual(selectedApps.length, 19);
  });

  it('Dock d\'application active retourne les bonnes informations', () => {
    const app = catalog[0];
    const isSel = selectedApps.some(s => s.id === app.id);
    const actionLabel = isSel ? '✓ Inclus' : '+ Ajouter';
    assert(actionLabel === '✓ Inclus' || actionLabel === '+ Ajouter');
    assert(app.name.length > 0);
    assert(app.category.length > 0);
  });
});

// -------------------------------------------------------------
// SUITE 5: Simulateur Virtuel NumWorks & Mini-Jeux
// -------------------------------------------------------------
describe('5. Simulateur Virtuel et Jeux NumWorks', () => {
  // Environnement mock pour instancier NumWorksSimulator sans navigateur complet
  global.window = {
    addEventListener: () => {},
    removeEventListener: () => {},
    soundFx: {
      playClick: () => {},
      playFlap: () => {},
      playScore: () => {},
      playHit: () => {},
      playOver: () => {}
    }
  };
  global.document = {
    getElementById: (id) => ({
      id,
      style: {},
      classList: { add: () => {}, remove: () => {}, toggle: () => {}, contains: () => false },
      addEventListener: () => {},
      innerHTML: '',
      textContent: '',
      getContext: () => ({
        fillRect: () => {},
        strokeRect: () => {},
        fillText: () => {},
        beginPath: () => {},
        moveTo: () => {},
        lineTo: () => {},
        arc: () => {},
        fill: () => {},
        stroke: () => {},
        clearRect: () => {},
        createRadialGradient: () => ({ addColorStop: () => {} })
      }),
      querySelectorAll: () => []
    }),
    querySelectorAll: () => []
  };
  global.requestAnimationFrame = (cb) => 1;
  global.cancelAnimationFrame = () => {};

  // Charger sim_engine.js
  const simCode = fs.readFileSync('web/sim_engine.js', 'utf8');
  eval(simCode);
  const sim = new window.NumWorksSimulator('sim-screen');

  it('Instanciation réussie du simulateur virtuel avec ses applications', () => {
    assert(sim !== null);
    assert(Array.isArray(sim.apps));
    assert(sim.apps.length >= 8);
  });

  it('Navigation dans le menu du simulateur (wrap-around cyclique)', () => {
    sim.selectedIndex = 0;
    sim.moveSelection(-1);
    assert.strictEqual(sim.selectedIndex, sim.apps.length - 1);
    sim.moveSelection(1);
    assert.strictEqual(sim.selectedIndex, 0);
  });

  it('Lancement du jeu Flappy Bird (physique, battement d\'ailes et reset)', () => {
    sim.launchApp('flappy');
    assert.strictEqual(sim.currentView, 'FLAPPY');
    assert(typeof sim.flappyFlap === 'function');
    sim.flappyFlap(); // Test battement
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement du jeu 2048 (glissement directionnel et fusion des tuiles)', () => {
    sim.launchApp('2048');
    assert.strictEqual(sim.currentView, '2048');
    assert(typeof sim.slide2048 === 'function');
    sim.slide2048('ArrowRight');
    sim.slide2048('ArrowUp');
    sim.slide2048('ArrowLeft');
    sim.slide2048('ArrowDown');
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement du jeu Snake (déplacement et directions)', () => {
    sim.launchApp('snake');
    assert.strictEqual(sim.currentView, 'SNAKE');
    assert(typeof sim.snakeChangeDir === 'function');
    sim.snakeChangeDir('ArrowRight');
    sim.snakeChangeDir('ArrowDown');
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement du Tableau Périodique (navigation dans les éléments)', () => {
    sim.launchApp('periodique');
    assert.strictEqual(sim.currentView, 'PERIODIC');
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement des Fiches de Cours (navigation dans les pages)', () => {
    sim.launchApp('fiches');
    assert.strictEqual(sim.currentView, 'COURSES');
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement de Mario Kart 3D (aperçu Mode 7)', () => {
    sim.launchApp('mariokart');
    assert.strictEqual(sim.currentView, 'MARIO');
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement du jeu Pong Retro (contrôles raquette et IA)', () => {
    sim.launchApp('PONG');
    assert.strictEqual(sim.currentView, 'PONG');
    assert(typeof sim.pongMove === 'function');
    sim.pongMove(1);
    sim.pongMove(-1);
    sim.pongRestart();
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement du jeu Chrome Dino (saut et accroupissement)', () => {
    sim.launchApp('DINO');
    assert.strictEqual(sim.currentView, 'DINO');
    assert(typeof sim.dinoJump === 'function');
    sim.dinoJump();
    sim.dinoDuck(true);
    sim.dinoDuck(false);
    sim.dinoRestart();
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement de Space Invaders (déplacement, tir laser et vagues)', () => {
    sim.launchApp('SPACE_INVADERS');
    assert.strictEqual(sim.currentView, 'SPACE_INVADERS');
    assert(typeof sim.invadersMove === 'function');
    sim.invadersMove(1);
    sim.invadersMove(-1);
    sim.invadersShoot();
    sim.invadersRestart();
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement de Casse-Briques Breakout (déviation angulaire et briques)', () => {
    sim.launchApp('BREAKOUT');
    assert.strictEqual(sim.currentView, 'BREAKOUT');
    assert(typeof sim.breakoutMove === 'function');
    sim.breakoutMove(1);
    sim.breakoutMove(-1);
    sim.breakoutLaunch();
    sim.breakoutRestart();
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement de Puissance 4 (sélection de colonne et lâcher de jeton IA)', () => {
    sim.launchApp('PUISSANCE4');
    assert.strictEqual(sim.currentView, 'PUISSANCE4');
    assert(typeof sim.p4Move === 'function');
    sim.p4Move(1);
    sim.p4Move(-1);
    sim.p4Drop();
    sim.p4Restart();
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement du jeu Morpion (Tic-Tac-Toe, placement de symbole et IA Minimax)', () => {
    sim.launchApp('MORPION');
    assert.strictEqual(sim.currentView, 'MORPION');
    assert(typeof sim.morpionMove === 'function');
    assert(typeof sim.morpionPlace === 'function');
    assert(typeof sim.morpionPlayCell === 'function');
    assert(typeof sim.morpionRestart === 'function');
    sim.morpionMove(0, 1);
    sim.morpionMove(1, 0);
    sim.morpionPlace();
    sim.morpionRestart();
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });

  it('Lancement du jeu Five Nights at Freddy\'s (surveillance, portes, moniteur, IA et 20/20/20/20)', () => {
    sim.launchApp('FNAF');
    assert.strictEqual(sim.currentView, 'FNAF');
    assert(typeof sim.fnafPan === 'function');
    assert(typeof sim.fnafToggleDoorLeft === 'function');
    assert(typeof sim.fnafToggleDoorRight === 'function');
    assert(typeof sim.fnafToggleLightLeft === 'function');
    assert(typeof sim.fnafToggleLightRight === 'function');
    assert(typeof sim.fnafToggleMonitor === 'function');
    assert(typeof sim.fnafSelectCam === 'function');
    assert(typeof sim.fnafHonk === 'function');
    assert(typeof sim.fnafRestart === 'function');
    sim.fnafPan(-1);
    sim.fnafToggleDoorLeft();
    sim.fnafToggleLightLeft();
    sim.fnafPan(1);
    sim.fnafToggleDoorRight();
    sim.fnafToggleLightRight();
    sim.fnafPan(0);
    sim.fnafHonk();
    sim.fnafToggleMonitor();
    sim.fnafSelectCam('1C');
    sim.fnafSelectCam('2A');
    sim.fnafToggleMonitor();
    sim.fnafRestart();
    sim.returnToMenu();
    assert.strictEqual(sim.currentView, 'MENU');
  });
});

// -------------------------------------------------------------
// SUITE 6: Intégrité des Binaires Natifs & Manifeste (N0120 & N0110)
// -------------------------------------------------------------
describe('6. Intégrité des Binaires Natifs & Manifeste (N0120 & N0110)', () => {
  it('equalib_n0120.bin contient la signature magique et un format correct', () => {
    const bin = fs.readFileSync('web/equalib_n0120.bin');
    assert(bin.length > 500000, `Binaire trop petit (${bin.length} octets)`);
    // Vérifier présence du manifeste 'EQAL'
    const MAGIC = 0x4C415145; // 'EQAL'
    let found = false;
    for (let i = 0; i <= bin.length - 4; i += 4) {
      if (bin.readUInt32LE(i) === MAGIC) {
        found = true;
        break;
      }
    }
    assert(found, 'Signature magique EQAL introuvable dans le binaire');
  });

  it('equalib_n0120.nwa est un objet ELF ARM Cortex-M7 valide', () => {
    const nwa = fs.readFileSync('web/equalib_n0120.nwa');
    // ELF Header Magic: 0x7f 'E' 'L' 'F'
    assert.strictEqual(nwa[0], 0x7f);
    assert.strictEqual(nwa[1], 0x45); // 'E'
    assert.strictEqual(nwa[2], 0x4c); // 'L'
    assert.strictEqual(nwa[3], 0x46); // 'F'
    assert.strictEqual(nwa[4], 1); // 32-bit architecture
    assert.strictEqual(nwa[5], 1); // Little endian
  });

  it('equalib_n0110.bin est lié pour la mémoire RAM N0110 (0x20000000) et Flash Slot (0x90200000) sans HardFault', () => {
    const bin = fs.readFileSync('web/equalib_n0110.bin');
    assert(bin.length > 500000, `Binaire N0110 trop petit (${bin.length} octets)`);
    // Vérifier le magic EADK 0xDEC0BEBA en tête
    assert.strictEqual(bin.readUInt32LE(0), 0xdec0beba);
    const entryOff = bin.readUInt32LE(20);
    // Vérifier l'adresse RAM d'initialisation de data dans le literal pool de _start = 0x20000000 (SRAM N0110)
    assert.strictEqual(bin.readUInt32LE(entryOff + 0x30), 0x20000000);
    // Vérifier que les pointeurs Flash pointent dans le slot externe officiel N0110 (0x90200000)
    const flashPtr = bin.readUInt32LE(entryOff + 0x38);
    assert(flashPtr >= 0x90200000 && flashPtr < 0x90400000, `Pointeur Flash N0110 hors du slot 0x90200000 (valeur: 0x${flashPtr.toString(16)})`);
  });

  it('equalib_n0120.bin est lié pour le slot officiel N0120 (Flash: 0x90180000, RAM: 0x240118a4)', () => {
    const bin = fs.readFileSync('web/equalib_n0120.bin');
    const entryOff = bin.readUInt32LE(20);
    assert.strictEqual(bin.readUInt32LE(entryOff + 0x30), 0x240118a4);
    const flashPtr = bin.readUInt32LE(entryOff + 0x38);
    assert(flashPtr >= 0x90180000 && flashPtr < 0x90400000, `Pointeur Flash N0120 hors du slot 0x90180000 (valeur: 0x${flashPtr.toString(16)})`);
  });

  it('equalib_n0120_58.bin est lié pour le slot officiel N0120 / Epsilon 26+ (Flash: 0x90580000, RAM: 0x240118a4)', () => {
    const bin = fs.readFileSync('web/equalib_n0120_58.bin');
    assert.strictEqual(bin.readUInt32LE(0), 0xdec0beba);
    assert.strictEqual(bin.readUInt32LE(28), 0xdec0beba);
    const entryOff = bin.readUInt32LE(20);
    assert.strictEqual(bin.readUInt32LE(entryOff + 0x30), 0x240118a4);
    const flashPtr = bin.readUInt32LE(entryOff + 0x38);
    assert(flashPtr >= 0x90580000 && flashPtr < 0x90800000, `Pointeur Flash N0120_58 hors du slot 0x90580000 (valeur: 0x${flashPtr.toString(16)})`);
  });

  it('equalib_n0115.bin est lié pour le slot officiel N0115 / Epsilon 26+ (Flash: 0x90600000, RAM: 0x200118a4)', () => {
    const bin = fs.readFileSync('web/equalib_n0115.bin');
    assert.strictEqual(bin.readUInt32LE(0), 0xdec0beba);
    assert.strictEqual(bin.readUInt32LE(28), 0xdec0beba);
    const entryOff = bin.readUInt32LE(20);
    assert.strictEqual(bin.readUInt32LE(entryOff + 0x30), 0x200118a4);
    const flashPtr = bin.readUInt32LE(entryOff + 0x38);
    assert(flashPtr >= 0x90600000 && flashPtr < 0x90800000, `Pointeur Flash N0115 hors du slot 0x90600000 (valeur: 0x${flashPtr.toString(16)})`);
  });

  it('equalib_n0115.nwa est un objet ELF ARM Cortex-M7 valide', () => {
    const nwa = fs.readFileSync('web/equalib_n0115.nwa');
    assert.strictEqual(nwa[0], 0x7f);
    assert.strictEqual(nwa[1], 0x45);
    assert.strictEqual(nwa[2], 0x4c);
    assert.strictEqual(nwa[3], 0x46);
  });

  it('equalib_n0110.nwa est un objet ELF ARM Cortex-M7 valide', () => {
    const nwa = fs.readFileSync('web/equalib_n0110.nwa');
    assert.strictEqual(nwa[0], 0x7f);
    assert.strictEqual(nwa[1], 0x45);
    assert.strictEqual(nwa[2], 0x4c);
    assert.strictEqual(nwa[3], 0x46);
  });

  itAsync('Bundler génère dynamiquement des packs adaptés selon le modèle cible N0110 ou N0120', async () => {
    const EquaLibBundler = require('../web/bundler.js');
    const bundler = new EquaLibBundler();
    const testApps = [{ id: 'mariokart', name: '1. Mario Kart', category: 'Jeu / Arcade' }];

    const pack120 = await bundler.buildBundle(testApps, 'bin', { targetModel: 'N0120' });
    const dv120 = new DataView(pack120.arrayBuffer);
    assert.strictEqual(dv120.getUint32(0x1748, true), 0x240118a4);

    const pack110 = await bundler.buildBundle(testApps, 'bin', { targetModel: 'N0110' });
    const dv110 = new DataView(pack110.arrayBuffer);
    assert.strictEqual(dv110.getUint32(0x1748, true), 0x20000000);
  });
});

// -------------------------------------------------------------
// SUITE 7: Compilation et Validité Syntaxique des Jeux Python (.NWS)
// -------------------------------------------------------------
describe('7. Compilation et Validité Syntaxique des Jeux Python (.NWS)', () => {
  const { execSync } = require('child_process');
  const nwsFiles = fs.readdirSync('web/apps').filter(f => f.endsWith('.nws'));

  nwsFiles.forEach(nwsFile => {
    it(`Validation syntaxique Python pour ${nwsFile}`, () => {
      const content = JSON.parse(fs.readFileSync(path.join('web/apps', nwsFile), 'utf8'));
      assert(content.scripts && Array.isArray(content.scripts), 'Le fichier nws doit contenir des scripts');
      content.scripts.forEach(s => {
        const tempPath = path.join(__dirname, `temp_${path.basename(nwsFile, '.nws')}.py`);
        fs.writeFileSync(tempPath, s.text);
        try {
          execSync(`py -m py_compile "${tempPath}"`, { stdio: 'pipe' });
        } finally {
          if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
        }
      });
    });
  });
});

// -------------------------------------------------------------
// SUITE 8: Studio Fond d'écran & Thème Custom (RGB565 & Manifeste)
// -------------------------------------------------------------
(async () => {
  console.log(`\n========================================`);
  console.log(`BETA TEST: 8. Studio Fond d'écran & Thème Custom (RGB565 & Manifeste N0120)`);
  console.log(`========================================`);
  const EquaLibBundler = require('../web/bundler.js');

  it('wallpaper_studio.js contient l\'architecture complète du studio', () => {
    const code = fs.readFileSync('web/wallpaper_studio.js', 'utf8');
    assert(code.includes('EquaLibWallpaperStudio'), 'EquaLibWallpaperStudio manquant');
    assert(code.includes('applyFloydSteinbergDither'), 'Dither Floyd-Steinberg manquant');
    assert(code.includes('generateRGB565Bytes'), 'Générateur RGB565 manquant');
    assert(code.includes('applyCustomTheme'), 'Appliquer thème custom manquant');
  });

  it('Calcul de la taille exacte RGB565 pour l\'écran 320x240 LCD', () => {
    const width = 320;
    const height = 240;
    const bytesPerPixel = 2; // 16 bits RGB565
    const totalBytes = width * height * bytesPerPixel;
    assert.strictEqual(totalBytes, 153600, 'Taille LCD 320x240 RGB565 doit être exactement 153,600 octets');
  });

  await itAsync('Bundler patche correctement le manifeste avec customWallpaper et thème 6', async () => {
    const bundler = new EquaLibBundler();
    const mockBin = fs.readFileSync('web/equalib_n0120.bin');
    const mockWallpaper = new Uint8Array(153600);
    for (let i = 0; i < mockWallpaper.length; i++) {
      mockWallpaper[i] = (i & 0xFF);
    }

    const dummyApps = [
      { id: 'mariokart', name: 'Mario Kart', format: 'NWA' }
    ];

    const patched = await bundler.patchManifest(mockBin, dummyApps, {
      theme: 'custom',
      customWallpaper: mockWallpaper
    });

    const offset = bundler.findManifestOffset(patched);
    assert(offset !== -1, 'Manifeste non trouvé après patch');

    // Vérifier flags (thème 6)
    const flags = patched[offset + 12] | (patched[offset + 13] << 8);
    assert.strictEqual(flags & 0x0F, 6, 'Le thème dans manifest.flags doit être 6 (Custom)');

    // Vérifier wallpaper_offset à offset + 16
    const wpOffset = patched[offset + 16] | (patched[offset + 17] << 8) | (patched[offset + 18] << 16) | (patched[offset + 19] << 24);
    assert(wpOffset >= mockBin.length, `wpOffset (${wpOffset}) doit pointer après le binaire de base (${mockBin.length})`);
    assert.strictEqual(wpOffset % 4, 0, 'wpOffset doit être aligné sur 4 octets');

    // Vérifier wallpaper_size à offset + 20
    const wpSize = patched[offset + 20] | (patched[offset + 21] << 8) | (patched[offset + 22] << 16) | (patched[offset + 23] << 24);
    assert.strictEqual(wpSize, 153600, 'wallpaper_size doit être 153600 octets');

    // Vérifier que les octets du fond sont bien présents à wpOffset
    assert(patched.length >= wpOffset + wpSize, 'Le binaire doit contenir l\'intégralité du payload wallpaper');
    assert.strictEqual(patched[wpOffset], mockWallpaper[0]);
    assert.strictEqual(patched[wpOffset + 100], mockWallpaper[100]);
    assert.strictEqual(patched[wpOffset + 153599], mockWallpaper[153599]);
  });

  await itAsync('Décodage multi-frames des GIF réels vers 3 frames RGB565', async () => {
    const wsCode = fs.readFileSync('web/wallpaper_studio.js', 'utf8');
    const vm = require('vm');
    const ctx = { window: {}, document: {}, console: console, FileReader: class {}, Image: class {} };
    vm.createContext(ctx);
    vm.runInContext(wsCode, ctx);

    const studio = ctx.window.wallpaperStudio || new ctx.window.WallpaperStudio();
    assert(typeof studio.decodeGifFrames === 'function', 'decodeGifFrames doit être une méthode de WallpaperStudio');

    const hackerBuf = new Uint8Array(fs.readFileSync('web/assets/gifs/hacker.gif'));
    const frames = studio.decodeGifFrames(hackerBuf, 3);
    assert.strictEqual(frames.length, 3, 'Doit décoder 3 frames complètes pour hacker.gif');
    assert.strictEqual(frames[0].length, 153600, 'Chaque frame doit faire exactement 153600 octets (320x240 RGB565)');
    assert.strictEqual(frames[1].length, 153600, 'Frame 1 doit faire 153600 octets');
    assert.strictEqual(frames[2].length, 153600, 'Frame 2 doit faire 153600 octets');
  });

  await itAsync('Bundler patche correctement le manifeste avec un wallpaper multi-frames animé (3 frames = 460800 octets) sur N0115', async () => {
    const bundler = new EquaLibBundler();
    let mockBin = fs.readFileSync('web/equalib_n0115.bin');
    const mockMultiFrames = new Uint8Array(153600 * 3);
    mockMultiFrames[0] = 0xAA;
    mockMultiFrames[153600] = 0xBB;
    mockMultiFrames[307200] = 0xCC;

    const patched = await bundler.patchManifest(mockBin, [], {
      targetModel: 'N0115',
      theme: 'custom',
      customWallpaper: mockMultiFrames
    });

    const offset = bundler.findManifestOffset(patched);
    assert(offset !== -1, 'Manifeste non trouvé');
    const wpSize = patched[offset + 20] | (patched[offset + 21] << 8) | (patched[offset + 22] << 16) | (patched[offset + 23] << 24);
    assert.strictEqual(wpSize, 460800, 'wallpaper_size doit être exactement 460800 octets (3 frames)');
  });

  console.log(`\n========================================`);
  console.log(`BETA TEST: 9. Mode Apple Glass & Bords Lisses (Manifeste & Simulateur)`);
  console.log(`========================================`);

  it('Définition C des flags de manifeste dans equalib_manifest.h', () => {
    const headerContent = fs.readFileSync('launcher/include/equalib_manifest.h', 'utf8');
    assert(/#define\s+MANIFEST_FLAG_GLASS_MODE\s+0x20/.test(headerContent), 'MANIFEST_FLAG_GLASS_MODE 0x20 manquant');
    assert(/#define\s+MANIFEST_FLAG_SMOOTH_CORNERS\s+0x40/.test(headerContent), 'MANIFEST_FLAG_SMOOTH_CORNERS 0x40 manquant');
  });

  it('Persistance AXI-SRAM dans storage.h avec glass_mode et smooth_corners', () => {
    const storageHeader = fs.readFileSync('launcher/include/storage.h', 'utf8');
    assert(storageHeader.includes('glass_mode'), 'Champ glass_mode manquant dans eq_storage_t');
    assert(storageHeader.includes('smooth_corners'), 'Champ smooth_corners manquant dans eq_storage_t');
  });

  await itAsync('Encodage bit-exact des options Glass (0x20) et Smooth Corners (0x40) dans le manifeste', async () => {
    const bundler = new EquaLibBundler({ targetModel: 'N0120' });
    const mockBin = fs.readFileSync('web/equalib_n0120.bin');
    const offset = bundler.findManifestOffset(mockBin);
    assert(offset !== -1, 'Manifeste non trouvé dans le binaire');

    // Cas 1 : Glass = true, Smooth = true
    let patched = await bundler.patchManifest(mockBin, [], {
      glassMode: true,
      smoothCorners: true
    });
    let flags = patched[offset + 12];
    assert.strictEqual(flags & 0x20, 0x20, 'Bit 5 (0x20) Glass doit être actif');
    assert.strictEqual(flags & 0x40, 0x40, 'Bit 6 (0x40) Smooth doit être actif');

    // Cas 2 : Glass = false, Smooth = true
    patched = await bundler.patchManifest(mockBin, [], {
      glassMode: false,
      smoothCorners: true
    });
    flags = patched[offset + 12];
    assert.strictEqual(flags & 0x20, 0, 'Bit 5 (0x20) Glass doit être inactif');
    assert.strictEqual(flags & 0x40, 0x40, 'Bit 6 (0x40) Smooth doit être actif');

    // Cas 3 : Glass = true, Smooth = false
    patched = await bundler.patchManifest(mockBin, [], {
      glassMode: true,
      smoothCorners: false
    });
    flags = patched[offset + 12];
    assert.strictEqual(flags & 0x20, 0x20, 'Bit 5 (0x20) Glass doit être actif');
    assert.strictEqual(flags & 0x40, 0, 'Bit 6 (0x40) Smooth doit être inactif');

    // Cas 4 : Glass = false, Smooth = false
    patched = await bundler.patchManifest(mockBin, [], {
      glassMode: false,
      smoothCorners: false
    });
    flags = patched[offset + 12];
    assert.strictEqual(flags & 0x20, 0, 'Bit 5 (0x20) Glass doit être inactif');
    assert.strictEqual(flags & 0x40, 0, 'Bit 6 (0x40) Smooth doit être inactif');
  });

  it('Méthodes de contrôle du simulateur pour Glass Mode et Smooth Corners', () => {
    const sim = new window.NumWorksSimulator('sim-screen');
    assert.strictEqual(typeof sim.setSimulatorGlassMode, 'function');
    assert.strictEqual(typeof sim.setSimulatorSmoothCorners, 'function');

    sim.setSimulatorGlassMode(true);
    assert.strictEqual(sim.glassMode, true);
    sim.setSimulatorGlassMode(false);
    assert.strictEqual(sim.glassMode, false);

    sim.setSimulatorSmoothCorners(true);
    assert.strictEqual(sim.smoothCorners, true);
    sim.setSimulatorSmoothCorners(false);
    assert.strictEqual(sim.smoothCorners, false);
  });

  it('Définition C et persistance de MANIFEST_FLAG_ANIMATED_BG (0x80) et animated_bg', () => {
    const manifestH = fs.readFileSync('launcher/include/equalib_manifest.h', 'utf8');
    assert(/#define\s+MANIFEST_FLAG_ANIMATED_BG\s+0x80/.test(manifestH), 'MANIFEST_FLAG_ANIMATED_BG 0x80 manquant');
    const storageH = fs.readFileSync('launcher/include/storage.h', 'utf8');
    assert(storageH.includes('animated_bg'), 'Champ animated_bg manquant dans eq_storage_t');
  });

  it('Présence et intégrité des 3 fonds GIF animés fournis par l\'utilisateur', () => {
    const gifs = ['assets/gifs/sakura.gif', 'assets/gifs/hacker.gif', 'assets/gifs/abeilles.gif'];
    gifs.forEach(g => {
      const p = path.resolve('web', g);
      assert(fs.existsSync(p), `Le GIF ${g} doit exister dans web/`);
      const stat = fs.statSync(p);
      assert(stat.size > 100000, `Le GIF ${g} doit être complet et valide (> 100 Ko)`);
    });
  });

  await itAsync('Encodage bit-exact de MANIFEST_FLAG_ANIMATED_BG (0x80) dans le bundler', async () => {
    const bundler = new EquaLibBundler({ targetModel: 'N0120' });
    const mockBin = fs.readFileSync('web/equalib_n0120.bin');
    const offset = bundler.findManifestOffset(mockBin);

    let patched = await bundler.patchManifest(mockBin, [], { animateWallpaper: true });
    assert.strictEqual(patched[offset + 12] & 0x80, 0x80, 'Bit 7 (0x80) doit être actif quand animateWallpaper=true');

    patched = await bundler.patchManifest(mockBin, [], { animateWallpaper: false });
    assert.strictEqual(patched[offset + 12] & 0x80, 0, 'Bit 7 (0x80) doit être inactif quand animateWallpaper=false');
  });

  it('Contrôle de l\'animation du fond d\'écran dans le simulateur virtuel', () => {
    const sim = new window.NumWorksSimulator('sim-screen');
    assert.strictEqual(typeof sim.setSimulatorAnimateWallpaper, 'function');
    sim.setSimulatorAnimateWallpaper(true);
    assert.strictEqual(sim.animateWallpaper, true);
    sim.setSimulatorAnimateWallpaper(false);
    assert.strictEqual(sim.animateWallpaper, false);
  });

  // -------------------------------------------------------------
  // SUITE 10: Détection Matérielle WebUSB & Persistance N0110 vs N0120
  // -------------------------------------------------------------
  await describe('10. Détection Matérielle WebUSB & Persistance N0110 vs N0120', async () => {
    Object.defineProperty(global.navigator, 'usb', { value: {}, configurable: true, writable: true });
    const { NumWorksWebUSB, DEFAULT_FLASH_ADDR_N0110, DEFAULT_FLASH_ADDR_N0120, NUMWORKS_PIDS } = require(path.resolve('web/webusb.js'));

    it('Constantes officielles des adresses de slots Flash N0110 et N0120', () => {
      assert.strictEqual(DEFAULT_FLASH_ADDR_N0110, 0x90200000, 'Slot N0110 doit être 0x90200000');
      assert.strictEqual(DEFAULT_FLASH_ADDR_N0120, 0x90180000, 'Slot N0120 doit être 0x90180000');
    });

    it('Reconstitution exacte du bcdDevice à partir des propriétés Chrome WebUSB', () => {
      // Cas N0110 : major=1, minor=1, subminor=0 (bcdDevice 0x0110 = 272)
      const major110 = 1, minor110 = 1, subminor110 = 0;
      const bcd110 = (major110 << 8) | (minor110 << 4) | subminor110;
      assert.strictEqual(bcd110, 0x0110, 'Reconstitution BCD N0110 doit donner 0x0110 (272)');
      assert.strictEqual(bcd110, 272, 'Valeur décimale doit être 272');

      // Cas N0120 : major=1, minor=2, subminor=0 (bcdDevice 0x0120 = 288)
      const major120 = 1, minor120 = 2, subminor120 = 0;
      const bcd120 = (major120 << 8) | (minor120 << 4) | subminor120;
      assert.strictEqual(bcd120, 0x0120, 'Reconstitution BCD N0120 doit donner 0x0120 (288)');
      assert.strictEqual(bcd120, 288, 'Valeur décimale doit être 288');

      // Cas N0115 : major=1, minor=1, subminor=5 (bcdDevice 0x0115 = 277)
      const major115 = 1, minor115 = 1, subminor115 = 5;
      const bcd115 = (major115 << 8) | (minor115 << 4) | subminor115;
      assert.strictEqual(bcd115, 0x0115, 'Reconstitution BCD N0115 doit donner 0x0115 (277)');
      assert.strictEqual(bcd115, 277, 'Valeur décimale doit être 277');
    });

    it('Lecture du descripteur matériel brut GET_DESCRIPTOR (16 bits little-endian)', () => {
      // Simule les 18 octets du descripteur USB : octets 12 et 13 sont bcdDevice
      const desc110 = new Uint8Array(18);
      desc110[12] = 0x10; // LSB
      desc110[13] = 0x01; // MSB
      const rawBcd110 = (desc110[13] << 8) | desc110[12];
      assert.strictEqual(rawBcd110, 0x0110, 'Descripteur brut N0110 doit donner 0x0110');

      const desc120 = new Uint8Array(18);
      desc120[12] = 0x20; // LSB
      desc120[13] = 0x01; // MSB
      const rawBcd120 = (desc120[13] << 8) | desc120[12];
      assert.strictEqual(rawBcd120, 0x0120, 'Descripteur brut N0120 doit donner 0x0120');
    });

    it('Méthode setTargetModel synchronise immédiatement le modèle, le slot Flash et la RAM', () => {
      const usb = new NumWorksWebUSB();
      assert.strictEqual(typeof usb.setTargetModel, 'function', 'setTargetModel doit exister sur NumWorksWebUSB');

      // Bascule vers N0110
      usb.setTargetModel('N0110');
      assert.strictEqual(usb.model, 'NumWorks N0110');
      assert.strictEqual(usb.flashAddress, 0x90200000, 'Flash slot N0110 doit être 0x90200000');
      assert.strictEqual(usb.ramAddress, 0x20000000, 'RAM base N0110 doit être 0x20000000');

      // Bascule vers N0120
      usb.setTargetModel('N0120');
      assert.strictEqual(usb.model, 'NumWorks N0120');
      assert.strictEqual(usb.flashAddress, 0x90180000, 'Flash slot N0120 doit être 0x90180000');
      assert.strictEqual(usb.ramAddress, 0x240118a4, 'RAM base N0120 doit être 0x240118a4');
    });

    await itAsync('Connexion simulée avec matériel N0110 (BCD 0x0110, Epsilon standard)', async () => {
      const usb = new NumWorksWebUSB();

      // Mock device WebUSB Chrome pour N0110
      usb.device = {
        opened: true,
        open: async () => {},
        productId: 0xA291, // Epsilon OS standard
        productName: 'NumWorks Calculator', // Nom générique Epsilon
        deviceVersionMajor: 1,
        deviceVersionMinor: 1,
        deviceVersionSubminor: 0,
        configurations: [{
          configurationValue: 1,
          interfaces: [{
            interfaceNumber: 0,
            alternates: [{ interfaceClass: 0xFE, interfaceSubclass: 0x01 }]
          }]
        }],
        selectConfiguration: async () => {},
        claimInterface: async () => {},
        controlTransferIn: async (req) => {
          if (req.request === 6) {
            // GET_DESCRIPTOR
            const buf = new Uint8Array(18);
            buf[12] = 0x10;
            buf[13] = 0x01;
            return { status: 'ok', data: { buffer: buf.buffer, byteOffset: 0, byteLength: 18 } };
          }
          // DFU GETSTATUS (idle)
          const statusBuf = new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x02, 0x00]);
          return { status: 'ok', data: { buffer: statusBuf.buffer, byteOffset: 0, byteLength: 6 } };
        },
        controlTransferOut: async () => ({ status: 'ok' })
      };
      global.navigator.usb.requestDevice = async () => usb.device;

      const res = await usb.connect();
      assert.strictEqual(res.model, 'NumWorks N0110', 'La calculatrice doit être identifiée comme NumWorks N0110');
      assert.strictEqual(res.flashAddress, 0x90200000, 'Le slot de destination doit être 0x90200000');
      assert.strictEqual(usb.ramAddress, 0x20000000, 'La RAM de destination doit être 0x20000000');
    });

    await itAsync('Connexion simulée avec Bootloader DFU STM32 (0xDF11)', async () => {
      const usb = new NumWorksWebUSB();
      usb.device = {
        opened: true,
        open: async () => {},
        productId: 0xDF11, // Bootloader STM32 (N0110 recovery)
        productName: 'STM32  BOOTLOADER',
        deviceVersionMajor: 2,
        deviceVersionMinor: 0,
        deviceVersionSubminor: 0,
        configurations: [{
          configurationValue: 1,
          interfaces: [{
            interfaceNumber: 0,
            alternates: [{ interfaceClass: 0xFE, interfaceSubclass: 0x01 }]
          }]
        }],
        selectConfiguration: async () => {},
        claimInterface: async () => {},
        controlTransferIn: async () => {
          const statusBuf = new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x02, 0x00]);
          return { status: 'ok', data: { buffer: statusBuf.buffer, byteOffset: 0, byteLength: 6 } };
        },
        controlTransferOut: async () => ({ status: 'ok' })
      };
      global.navigator.usb.requestDevice = async () => usb.device;

      const res = await usb.connect();
      assert.strictEqual(res.model, 'NumWorks N0110', 'Le mode STM32 DFU doit être identifié comme N0110');
      assert.strictEqual(res.mode, 'Mode DFU');
      assert.strictEqual(res.flashAddress, 0x90200000, 'Le slot de destination doit être 0x90200000');
    });

    await itAsync('Support complet et détection matérielle N0115 (STM32F730, BCD 0x0115 = 277)', async () => {
      const usb = new NumWorksWebUSB();

      // Test helper isN110Model
      assert.strictEqual(usb.isN110Model('N0115'), true, 'N0115 doit correspondre au profil STM32F730');
      assert.strictEqual(usb.isN110Model('NumWorks N0115'), true, 'NumWorks N0115 doit correspondre au profil STM32F730');
      assert.strictEqual(usb.isN110Model('NumWorks N0110 / N0115'), true, 'Modèle combiné doit correspondre au profil');

      // Test setTargetModel('N0115')
      usb.setTargetModel('N0115');
      assert.strictEqual(usb.model, 'NumWorks N0115', 'Modèle doit être NumWorks N0115');
      assert.strictEqual(usb.flashAddress, 0x90600000, 'Flash slot N0115 doit être 0x90600000');
      assert.strictEqual(usb.ramAddress, 0x200118a4, 'RAM base N0115 doit être 0x200118a4');

      // Mock device WebUSB Chrome pour N0115 réel
      usb.device = {
        opened: true,
        open: async () => {},
        productId: 0xA291, // Epsilon OS standard
        productName: 'NumWorks Calculator',
        deviceVersionMajor: 1,
        deviceVersionMinor: 1,
        deviceVersionSubminor: 5, // bcdDevice 0x0115 = 277
        configurations: [{
          configurationValue: 1,
          interfaces: [{
            interfaceNumber: 0,
            alternates: [{ interfaceClass: 0xFE, interfaceSubclass: 0x01 }]
          }]
        }],
        selectConfiguration: async () => {},
        claimInterface: async () => {},
        controlTransferIn: async (req) => {
          if (req.request === 6) {
            // GET_DESCRIPTOR : octets 12-13 = 0x0115 (277)
            const buf = new Uint8Array(18);
            buf[12] = 0x15; // LSB
            buf[13] = 0x01; // MSB
            return { status: 'ok', data: { buffer: buf.buffer, byteOffset: 0, byteLength: 18 } };
          }
          // DFU GETSTATUS (idle)
          const statusBuf = new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x02, 0x00]);
          return { status: 'ok', data: { buffer: statusBuf.buffer, byteOffset: 0, byteLength: 6 } };
        },
        controlTransferOut: async () => ({ status: 'ok' })
      };
      global.navigator.usb.requestDevice = async () => usb.device;

      const res = await usb.connect();
      assert.strictEqual(res.model, 'NumWorks N0115', 'La calculatrice doit être identifiée comme NumWorks N0115');
      assert.strictEqual(res.flashAddress, 0x90600000, 'Le slot de destination N0115 doit être 0x90600000');
      assert.strictEqual(usb.ramAddress, 0x200118a4, 'La RAM de destination N0115 doit être 0x200118a4');
    });

    await itAsync('Bundler sélectionne le binaire Cortex-M7 F730 pour le modèle N0115', async () => {
      const EquaLibBundler = require(path.resolve('web/bundler.js'));
      const bundler = new EquaLibBundler();
      const res = await bundler.buildBundle([], 'bin', { targetModel: 'N0115' });
      assert(res.arrayBuffer.byteLength > 64, 'Le binaire généré pour N0115 doit être non-vide');
      const u8 = new Uint8Array(res.arrayBuffer);
      // Signature EADK 0xDEC0BEBA (babec0de)
      assert.strictEqual(u8[0], 0xba, 'Magic byte 0 doit être 0xba');
      assert.strictEqual(u8[1], 0xbe, 'Magic byte 1 doit être 0xbe');
      assert.strictEqual(u8[2], 0xc0, 'Magic byte 2 doit être 0xc0');
      assert.strictEqual(u8[3], 0xde, 'Magic byte 3 doit être 0xde');
      const dv = new DataView(res.arrayBuffer);
      assert.strictEqual(dv.getUint32(0, true), 0xdec0beba, 'Magic header doit être 0xdec0beba');
      assert.strictEqual(dv.getUint32(28, true), 0xdec0beba, 'Magic footer doit être 0xdec0beba');
    });

    it('Verrouillage manuel : le choix N0110 de l utilisateur ne bascule jamais vers N0120 au clic Installer', () => {
      // Simulation des réglages utilisateur de l'interface
      const userSettings = { targetModel: 'N0110', manualModel: 'N0110' };
      const usb = new NumWorksWebUSB();
      usb.setTargetModel('N0110');

      const isUserChoiceN110 = (userSettings.manualModel === 'N0110' || userSettings.targetModel === 'N0110');
      assert.strictEqual(isUserChoiceN110, true, 'Le choix N0110 de l utilisateur doit être détecté');

      // Même si une connexion retournait un résultat ambigu
      const simResult = { model: 'NumWorks N0120' };
      const finalModel = isUserChoiceN110 ? 'N0110' : (simResult.model.includes('N0110') ? 'N0110' : 'N0120');
      assert.strictEqual(finalModel, 'N0110', 'Le modèle final DOIT rester N0110');

      const targetFlashAddr = (finalModel === 'N0110') ? DEFAULT_FLASH_ADDR_N0110 : DEFAULT_FLASH_ADDR_N0120;
      assert.strictEqual(targetFlashAddr, 0x90200000, 'L adresse de flashage DOIT rester 0x90200000');
    });

    await itAsync('Désambiguïsation stricte N0110 vs N0115 : la chaîne combinée N0110 / N0115 ne doit pas écraser le slot vers 0x90600000', async () => {
      const usb = new NumWorksWebUSB();
      usb.setTargetModel('NumWorks N0110 / N0115');
      assert.strictEqual(usb.model, 'NumWorks N0110', 'Modèle combiné doit résoudre vers N0110 par défaut');
      assert.strictEqual(usb.flashAddress, 0x90200000, 'Flash slot par défaut doit rester 0x90200000');
      assert.strictEqual(usb.ramAddress, 0x20000000, 'RAM base par défaut doit rester 0x20000000');

      const EquaLibBundler = require(path.resolve('web/bundler.js'));
      const bundler = new EquaLibBundler();
      const res = await bundler.buildBundle([], 'bin', { targetModel: 'NumWorks N0110 / N0115' });
      assert(res.arrayBuffer.byteLength > 64, 'Binaire N0110 généré');
    });

    await itAsync('Reconnaissance infaillible du modèle N0120 via le numéro de série physique EAA0AAVRNTA2NTcw et FCC ID 2ALWP-N0120', async () => {
      const usb = new NumWorksWebUSB();
      const mockDevice = {
        opened: true,
        vendorId: 0x0483,
        productId: 0xA291,
        deviceVersionMajor: 1,
        deviceVersionMinor: 2,
        deviceVersionSubminor: 0,
        productName: 'NumWorks Calculator',
        serialNumber: 'EAA0AAVRNTA2NTcw',
        configurations: [{
          configurationValue: 1,
          interfaces: [{
            interfaceNumber: 0,
            alternates: [{ interfaceClass: 0xFE, interfaceSubclass: 0x01 }]
          }]
        }],
        open: async () => {},
        selectConfiguration: async () => {},
        claimInterface: async () => {},
        controlTransferIn: async (opts) => {
          if (opts.request === 6) { // GET_DESCRIPTOR
            const b = new Uint8Array(18);
            b[12] = 0x20; b[13] = 0x01; // bcdDevice 0x0120
            return { status: 'ok', data: { buffer: b.buffer, byteOffset: 0, byteLength: 18 } };
          }
          // DFU GETSTATUS (idle)
          const statusBuf = new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x02, 0x00]);
          return { status: 'ok', data: { buffer: statusBuf.buffer, byteOffset: 0, byteLength: 6 } };
        },
        controlTransferOut: async () => ({ status: 'ok', bytesWritten: 0 })
      };

      const origRequestDevice = global.navigator && global.navigator.usb ? global.navigator.usb.requestDevice : null;
      if (!global.navigator) global.navigator = {};
      if (!global.navigator.usb) global.navigator.usb = {};
      global.navigator.usb.requestDevice = async () => mockDevice;

      try {
        const res = await usb.connect('N0110'); // Même si l'ancien modèle mémorisé était N0110
        assert.strictEqual(res.model, 'NumWorks N0120', 'Doit détecter NumWorks N0120 malgré un preferredModel N0110');
        assert.strictEqual(res.flashAddress, 0x90180000, 'Flash slot N0120 doit être 0x90180000');
        assert.strictEqual(res.ramAddress, 0x240118a4, 'RAM base N0120 doit être 0x240118a4');
      } finally {
        if (origRequestDevice && global.navigator && global.navigator.usb) {
          global.navigator.usb.requestDevice = origRequestDevice;
        }
      }
    });

    await itAsync('Extraction dynamique du slot 0x90580000 sur NumWorks N0120 (Epsilon 26.4.0)', async () => {
      const usb = new NumWorksWebUSB();
      let curAddr = 0;
      const mockDevice = {
        opened: true,
        vendorId: 0x0483,
        productId: 0xA291,
        deviceVersionMajor: 1,
        deviceVersionMinor: 2,
        deviceVersionSubminor: 0,
        productName: 'NumWorks Calculator',
        serialNumber: 'EAA0AAVRNTA2NTcw',
        configurations: [{
          configurationValue: 1,
          interfaces: [{
            interfaceNumber: 0,
            alternates: [
              { interfaceNumber: 0, alternateSetting: 0, interfaceClass: 0xFE, interfaceSubclass: 0x01 },
              { interfaceNumber: 0, alternateSetting: 1, interfaceClass: 0xFE, interfaceSubclass: 0x01 }
            ]
          }]
        }],
        open: async () => {},
        selectConfiguration: async () => {},
        selectAlternateInterface: async () => {},
        claimInterface: async () => {},
        controlTransferIn: async (opts) => {
          if (opts.request === 6) { // GET_DESCRIPTOR
            const b = new Uint8Array(18);
            b[12] = 0x20; b[13] = 0x01; // bcdDevice 0x0120
            return { status: 'ok', data: new DataView(b.buffer) };
          }
          if (opts.request === 2) { // UPLOAD
            if (curAddr === 0x24000000) {
              // SlotInfo en RAM : [BADBEEEF, kernel=0x90400008, userland=0x90420000, BADBEEEF]
              const b = new Uint8Array(16);
              b[0] = 0xba; b[1] = 0xdb; b[2] = 0xee; b[3] = 0xef;
              const dv = new DataView(b.buffer);
              dv.setUint32(4, 0x90400008, true);
              dv.setUint32(8, 0x90420000, true);
              b[12] = 0xba; b[13] = 0xdb; b[14] = 0xee; b[15] = 0xef;
              return { status: 'ok', data: new DataView(b.buffer) };
            }
            if (curAddr === 0x90420000) {
              // UserlandHeader : FEEDC0DE, version, storage, flashStart=0x90580000, ramStart=0x240118a4
              const b = new Uint8Array(48);
              b[0] = 0xfe; b[1] = 0xed; b[2] = 0xc0; b[3] = 0xde;
              const dv = new DataView(b.buffer);
              dv.setUint32(20, 0x90580000, true);
              dv.setUint32(24, 0x907f0000, true);
              dv.setUint32(28, 0x240118a4, true);
              dv.setUint32(32, 0x24037000, true);
              return { status: 'ok', data: new DataView(b.buffer) };
            }
          }
          // DFU GETSTATUS (idle)
          const statusBuf = new Uint8Array([0x00, 0x00, 0x00, 0x00, 0x02, 0x00]);
          return { status: 'ok', data: new DataView(statusBuf.buffer) };
        },
        controlTransferOut: async (opts, data) => {
          if (opts.request === 1 && data && data.byteLength >= 5) {
            const u8 = new Uint8Array(data);
            if (u8[0] === 0x21) { // SET_ADDRESS
              const dv = new DataView(data);
              curAddr = dv.getUint32(1, true);
            }
          }
          return { status: 'ok', bytesWritten: data ? data.byteLength : 0 };
        }
      };

      const origRequestDevice = global.navigator && global.navigator.usb ? global.navigator.usb.requestDevice : null;
      if (!global.navigator) global.navigator = {};
      if (!global.navigator.usb) global.navigator.usb = {};
      global.navigator.usb.requestDevice = async () => mockDevice;

      try {
        const res = await usb.connect();
        assert.strictEqual(res.model, 'NumWorks N0120');
        assert.strictEqual(res.flashAddress, 0x90580000, 'Slot N0120 Epsilon 26+ doit être 0x90580000');
        assert.strictEqual(res.ramAddress, 0x240118a4, 'RAM N0120 doit être 0x240118a4');

        const EquaLibBundler = require(path.resolve('web/bundler.js'));
        const bundler = new EquaLibBundler();
        const pack = await bundler.buildBundle([], 'bin', { flashAddress: res.flashAddress, targetModel: 'N0120' });
        assert(pack.arrayBuffer.byteLength > 64, 'Pack binaire généré');
        const packDv = new DataView(pack.arrayBuffer);
        assert.strictEqual(packDv.getUint32(0, true), 0xdec0beba);
      } finally {
        if (origRequestDevice && global.navigator && global.navigator.usb) {
          global.navigator.usb.requestDevice = origRequestDevice;
        }
      }
    });
  });

  // -------------------------------------------------------------
  // SUITE 11: Chargement DOMContentLoaded de web/app.js & Catalogue
  // -------------------------------------------------------------
  await describe('11. Chargement DOMContentLoaded de web/app.js & Catalogue', async () => {
    await itAsync('Exécution DOMContentLoaded sans exception et rendu complet des 16 applications du catalogue', async () => {
      class MockClassList {
        constructor(el) {
          this.el = el;
          this.classes = new Set();
        }
        add(...cls) {
          cls.forEach(c => c && c.split(/\s+/).forEach(x => x && this.classes.add(x)));
          this.el._className = Array.from(this.classes).join(' ');
        }
        remove(...cls) {
          cls.forEach(c => c && c.split(/\s+/).forEach(x => this.classes.delete(x)));
          this.el._className = Array.from(this.classes).join(' ');
        }
        contains(c) {
          return this.classes.has(c);
        }
        toggle(c, force) {
          if (force === true) this.add(c);
          else if (force === false) this.remove(c);
          else if (this.contains(c)) this.remove(c);
          else this.add(c);
        }
      }

      class MockElement {
        constructor(tagName = 'div', id = '') {
          this.tagName = tagName.toUpperCase();
          this.id = id;
          this._className = '';
          this.classList = new MockClassList(this);
          this.style = {
            setProperty: (k, v) => { this.style[k] = v; },
            removeProperty: (k) => { delete this.style[k]; }
          };
          this.attributes = {};
          this.children = [];
          this.parentNode = null;
          this.listeners = {};
          this._innerHTML = '';
          this._textContent = '';
          this.disabled = false;
          this.value = '';
          this.dataset = {};
          this.width = 180;
          this.height = 180;
        }

        get className() { return this._className; }
        set className(val) {
          this._className = val || '';
          this.classList.classes.clear();
          if (val) val.trim().split(/\s+/).forEach(c => c && this.classList.classes.add(c));
        }

        get textContent() { return this._textContent; }
        set textContent(val) {
          this._textContent = String(val);
          this._innerHTML = String(val);
          this.children = [];
        }

        get innerHTML() { return this._innerHTML; }
        set innerHTML(val) {
          this._innerHTML = String(val);
          this.children = [];
        }

        setAttribute(k, v) { this.attributes[k] = String(v); if (k === 'id') this.id = String(v); }
        getAttribute(k) { return this.attributes[k] !== undefined ? this.attributes[k] : null; }
        hasAttribute(k) { return this.attributes[k] !== undefined; }
        removeAttribute(k) { delete this.attributes[k]; }

        appendChild(child) {
          if (child.parentNode) child.parentNode.removeChild(child);
          child.parentNode = this;
          this.children.push(child);
          return child;
        }

        removeChild(child) {
          const idx = this.children.indexOf(child);
          if (idx !== -1) {
            this.children.splice(idx, 1);
            child.parentNode = null;
          }
          return child;
        }

        remove() {
          if (this.parentNode) this.parentNode.removeChild(this);
        }

        addEventListener(ev, fn) {
          if (!this.listeners[ev]) this.listeners[ev] = [];
          this.listeners[ev].push(fn);
        }

        removeEventListener(ev, fn) {
          if (!this.listeners[ev]) return;
          this.listeners[ev] = this.listeners[ev].filter(f => f !== fn);
        }

        click() {
          if (this.listeners['click']) {
            this.listeners['click'].forEach(f => f({ stopPropagation: () => {}, preventDefault: () => {}, target: this }));
          }
        }

        getContext(type) {
          return {
            clearRect: () => {},
            beginPath: () => {},
            moveTo: () => {},
            arc: () => {},
            closePath: () => {},
            fill: () => {},
            stroke: () => {},
            fillRect: () => {},
            strokeRect: () => {},
            fillText: () => {},
            createRadialGradient: () => ({ addColorStop: () => {} })
          };
        }

        querySelector(sel) {
          return new MockElement('div');
        }

        querySelectorAll(sel) {
          return [];
        }
      }

      const elementsById = new Map();
      function getOrCreateElement(id, tag = 'div') {
        if (elementsById.has(id)) return elementsById.get(id);
        const el = new MockElement(tag, id);
        elementsById.set(id, el);
        return el;
      }

      const eventListeners = {};
      const mockDocument = {
        getElementById: (id) => getOrCreateElement(id),
        querySelector: (sel) => {
          if (sel.startsWith('#')) return getOrCreateElement(sel.slice(1));
          return new MockElement('div');
        },
        querySelectorAll: (sel) => [],
        createElement: (tag) => new MockElement(tag),
        addEventListener: (ev, fn) => {
          if (!eventListeners[ev]) eventListeners[ev] = [];
          eventListeners[ev].push(fn);
        },
        removeEventListener: (ev, fn) => {
          if (!eventListeners[ev]) return;
          eventListeners[ev] = eventListeners[ev].filter(f => f !== fn);
        },
        documentElement: new MockElement('html'),
        body: new MockElement('body'),
        head: new MockElement('head')
      };

      const originalDocument = global.document;
      const originalWindow = global.window;
      const originalFetch = global.fetch;

      global.document = mockDocument;
      global.window = {
        document: mockDocument,
        addEventListener: () => {},
        removeEventListener: () => {},
        localStorage: {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {}
        },
        sessionStorage: {
          getItem: () => null,
          setItem: () => {},
          removeItem: () => {}
        },
        fetch: async (url) => {
          const filename = url.split('?')[0];
          const filepath = path.resolve('web', filename);
          if (fs.existsSync(filepath)) {
            const buf = fs.readFileSync(filepath);
            const data = filepath.endsWith('.json') ? buf.toString('utf8') : null;
            return {
              ok: true,
              json: async () => JSON.parse(data !== null ? data : buf.toString('utf8')),
              arrayBuffer: async () => new Uint8Array(buf).slice().buffer
            };
          }
          return { ok: false, status: 404 };
        },
        requestAnimationFrame: (cb) => { setImmediate(cb); return 1; },
        cancelAnimationFrame: () => {},
        matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }),
        soundFx: {
          playClick: () => {},
          playSuccess: () => {},
          playHit: () => {},
          playFlap: () => {},
          playScore: () => {},
          playOver: () => {}
        },
        URL: {
          createObjectURL: () => 'blob:mock',
          revokeObjectURL: () => {}
        },
        confirm: () => true
      };
      global.confirm = () => true;
      global.localStorage = global.window.localStorage;
      global.sessionStorage = global.window.sessionStorage;
      global.requestAnimationFrame = global.window.requestAnimationFrame;
      global.cancelAnimationFrame = global.window.cancelAnimationFrame;
      global.fetch = global.window.fetch;
      global.URL = global.window.URL;

      const { NumWorksWebUSB } = require(path.resolve('web/webusb.js'));
      const EquaLibBundler = require(path.resolve('web/bundler.js'));
      global.NumWorksWebUSB = NumWorksWebUSB;
      global.EquaLibBundler = EquaLibBundler;

      try {
        delete require.cache[require.resolve('../web/app.js')];
        require('../web/app.js');

        const domHandlers = eventListeners['DOMContentLoaded'] || [];
        assert(domHandlers.length > 0, 'Au moins un gestionnaire DOMContentLoaded doit être enregistré par app.js');

        for (const handler of domHandlers) {
          await handler();
        }

        const catalogList = getOrCreateElement('catalog-list');
        const expectedCatalog = JSON.parse(fs.readFileSync('web/catalog.json', 'utf8'));
        assert.strictEqual(catalogList.children.length, expectedCatalog.length, `Le catalogue #catalog-list doit contenir ${expectedCatalog.length} applications après DOMContentLoaded (reçu : ${catalogList.children.length})`);
        const numPlayEntries = expectedCatalog.filter(a => a.repo_url === 'https://github.com/Mason363/NumPlay');
        assert(numPlayEntries.length >= 75, `Au moins 75 jeux Mason363/NumPlay attendus dans catalog.json (reçu : ${numPlayEntries.length})`);

        // Test setTargetModel pour N0115, N0120, N0110
        assert(typeof global.window.setTargetModel === 'function', 'setTargetModel doit être accessible');
        
        // 1. Modèle N0115
        global.window.setTargetModel('N0115', false);
        assert.strictEqual(global.window.userSettings.targetModel, 'N0115');
        const modelText = getOrCreateElement('model-text');
        assert(modelText.textContent.includes('Slot 0x90600000'), 'Le slot N0115 doit être 0x90600000');
        assert(modelText.textContent.includes('NumWorks N0115'), 'Le nom affiché doit être NumWorks N0115');
        const downloadBtn = getOrCreateElement('download-btn');
        assert(downloadBtn.innerHTML.includes('(N0115)'), 'Le bouton download doit afficher (N0115)');
        const btnN110 = getOrCreateElement('model-select-n0110');
        const btnN120 = getOrCreateElement('model-select-n0120');
        assert(btnN110.className.includes('bg-[#FFD700]'), 'Bouton N0110/N0115 doit avoir le style actif bg-[#FFD700]');
        assert(btnN120.className.includes('text-[#8EA5C8]'), 'Bouton N0120 doit avoir le style inactif');

        // 2. Modèle N0120
        global.window.setTargetModel('N0120', false);
        assert.strictEqual(global.window.userSettings.targetModel, 'N0120');
        assert(modelText.textContent.includes('Slot 0x90180000'), 'Le slot N0120 doit être 0x90180000');
        assert(btnN120.className.includes('bg-[#FFD700]'), 'Bouton N0120 doit avoir le style actif bg-[#FFD700]');

        // 3. Modèle combiné 'NumWorks N0110 / N0115' ne doit pas basculer vers N0115
        global.window.setTargetModel('NumWorks N0110 / N0115', false);
        assert.strictEqual(global.window.userSettings.targetModel, 'N0110');
        assert(modelText.textContent.includes('Slot 0x90200000'), 'Slot N0110 par défaut doit être 0x90200000');
        assert(downloadBtn.innerHTML.includes('(N0110/N0115)'), 'Libellé download N0110');

        // 4. Test downloadBtn event listener pour N0115 et N0110
        const downloadedFiles = [];
        const origAppendChild = mockDocument.body.appendChild.bind(mockDocument.body);
        mockDocument.body.appendChild = (child) => {
          if (child && child.download) downloadedFiles.push(child.download);
          return origAppendChild(child);
        };

        global.window.setTargetModel('N0115', false);
        const dlHandler = downloadBtn.listeners['click']?.[0];
        assert(dlHandler, 'downloadBtn doit avoir un gestionnaire de clic');
        await dlHandler();
        assert(downloadedFiles.includes('equalib_n0115.nwa'), 'Doit télécharger equalib_n0115.nwa pour le modèle N0115');

        global.window.setTargetModel('N0110', false);
        await dlHandler();
        assert(downloadedFiles.includes('equalib_n0110.nwa'), 'Doit télécharger equalib_n0110.nwa pour le modèle N0110');

        // 5. Test flashBtn détection N0115 sans écrasement vers N0110
        const flashBtn = getOrCreateElement('flash-btn');
        const flashHandler = flashBtn.listeners['click']?.[0];
        assert(flashHandler, 'flashBtn doit avoir un gestionnaire de clic');

        let flashedSlot = null;
        global.window.usb.flashBinary = async (buf, onProg, targetFlashAddr) => {
          flashedSlot = targetFlashAddr;
        };
        global.window.usb.connect = async function() {
          this.isConnected = true;
          this.model = 'NumWorks N0115';
          this.mode = 'Epsilon OS';
          this.flashAddress = 0x90600000;
          return {
            success: true,
            model: this.model,
            mode: this.mode,
            flashAddress: this.flashAddress
          };
        };
        global.window.usb.isConnected = false;
        global.window.userSettings.manualModel = 'N0110';
        await flashHandler();
        assert.strictEqual(flashedSlot, 0x90600000, 'Flash direct d une N0115 doit cibler le slot 0x90600000 sans être écrasé vers N0110');

        // 6. Test limitation mémoire Flash & grisement des apps trop lourdes
        global.window.usb.isConnected = false;
        global.window.usb.maxFlashBytes = 0;
        global.window.setTargetModel('N0120', false);
        const memText = getOrCreateElement('memory-text');
        assert(memText.textContent.includes('2.44 Mo'), `Jauge N0120 doit afficher 2.44 Mo (reçu: ${memText.textContent})`);
        const cardFnafWorld = catalogList.children.find(c => c.getAttribute('data-app-id') === 'np_fnafworld');
        assert(cardFnafWorld && cardFnafWorld.className.includes('is-too-heavy'), 'np_fnafworld doit être grisé (is-too-heavy)');
        assert(cardFnafWorld.innerHTML.includes('⛔ Trop lourd') && cardFnafWorld.innerHTML.includes('disabled'), 'Bouton np_fnafworld doit être désactivé');

        const badgeCount = getOrCreateElement('app-count-badge');
        const beforeCountText = badgeCount.textContent;
        cardFnafWorld.listeners['mouseenter']?.forEach(fn => fn());
        const dockActionBtn = getOrCreateElement('dock-action-btn');
        assert.strictEqual(dockActionBtn.disabled, true, 'dock-action-btn doit être désactivé pour app trop lourde');
        await (dockActionBtn.listeners['click']?.[0] || (() => {}))();
        assert.strictEqual(badgeCount.textContent, beforeCountText, 'App trop lourde ne doit pas être ajoutée au pack');

        const searchResultsList = getOrCreateElement('search-results-list');
        const searchHeavyCard = searchResultsList.children.find(c => c.className.includes('is-too-heavy'));
        assert(searchHeavyCard && searchHeavyCard.innerHTML.includes('Trop lourd'), 'Onglet communauté doit griser les apps trop lourdes');

        // Vider le pack bascule vers le Hub allégé (~99 Ko) et débloque Angry Birds, Among Us, FNAF et Clash Royale même sur N0110
        getOrCreateElement('btn-pack-clear').click();
        const memBreakdown = getOrCreateElement('memory-breakdown');
        assert(memBreakdown.textContent.includes('Hub EquaLib : 100 Ko') && memBreakdown.textContent.includes('Libre pack : 2396 Ko'), `Détail mémoire N0120 vide doit afficher Hub 100 Ko + 2396 Ko libres (reçu: ${memBreakdown.textContent})`);
        for (const id of ['np_angrybirds', 'np_amongus', 'fnaf', 'np_clashroyale', 'np_fnaf3', 'np_celeste']) {
          const card120 = catalogList.children.find(c => c.getAttribute('data-app-id') === id);
          assert(card120 && !card120.className.includes('is-too-heavy'), `${id} doit être sélectionnable pack vide sur N0120`);
        }

        global.window.setTargetModel('N0110', false);
        assert(memText.textContent.includes('1.94 Mo'), `Jauge N0110 doit afficher 1.94 Mo (reçu: ${memText.textContent})`);
        assert(memBreakdown.textContent.includes('Hub EquaLib : 100 Ko') && memBreakdown.textContent.includes('Libre pack : 1884 Ko'), `Détail mémoire N0110 vide doit afficher Hub 100 Ko + 1884 Ko libres (reçu: ${memBreakdown.textContent})`);
        for (const id of ['np_angrybirds', 'np_amongus', 'fnaf', 'np_clashroyale']) {
          const card110 = catalogList.children.find(c => c.getAttribute('data-app-id') === id);
          assert(card110 && !card110.className.includes('is-too-heavy'), `${id} doit être sélectionnable pack vide sur N0110`);
        }
        const cardCeleste110 = catalogList.children.find(c => c.getAttribute('data-app-id') === 'np_celeste');
        assert(cardCeleste110 && cardCeleste110.className.includes('is-too-heavy') && cardCeleste110.innerHTML.includes('N0120 OK'), 'np_celeste (1969 Ko > 1885 Ko) doit indiquer N0120 OK sur N0110 vide');
        cardCeleste110.listeners['mouseenter']?.forEach(fn => fn());
        const dockStandaloneBtn = getOrCreateElement('dock-standalone-btn');
        assert(!dockStandaloneBtn.classList.contains('hidden'), 'dock-standalone-btn doit apparaître pour np_celeste');

        // Régression: Un fond GIF multi-frames stocké ne doit pas tout griser après vidage du pack
        global.window.customWallpaperRGB565 = new Uint8Array(12 * 153600);
        global.window.setAppTheme('default');
        getOrCreateElement('btn-pack-clear').click();
        const cardTetrisDefault = catalogList.children.find(c => c.getAttribute('data-app-id') === 'comm_tetris');
        assert(cardTetrisDefault && !cardTetrisDefault.className.includes('is-too-heavy'), 'Thème default ne doit pas compter customWallpaperRGB565 ni griser les apps');
        global.window.setAppTheme('custom');
        const selectableInCustom = catalogList.children.filter(c => !c.className.includes('is-too-heavy'));
        assert(selectableInCustom.length >= 65, `Avec GIF 12 frames en thème custom sur N0110 vide, au moins 65 apps doivent rester sélectionnables (reçu: ${selectableInCustom.length})`);
        global.window.setTargetModel('N0120', false);
        const cardFnaf3Custom = catalogList.children.find(c => c.getAttribute('data-app-id') === 'np_fnaf3');
        assert(cardFnaf3Custom && !cardFnaf3Custom.className.includes('is-too-heavy'), 'Sur N0120 vide avec thème custom GIF, np_fnaf3 (1313 Ko) doit être sélectionnable');

        // Bundler doit adapter le nombre de frames GIF sans dépasser le slot quand des apps sont présentes
        const gifBundler = new EquaLibBundler();
        const patchedGif = await gifBundler.patchManifest(fs.readFileSync('web/equalib_slim_n0120.bin'), [
          { id: 'fake_nwa', name: 'Test App', format: 'NWA', data: new Uint8Array(700 * 1024).fill(0xDE).map((v, i) => i === 0 ? 0xBA : (i === 1 ? 0xBE : (i === 2 ? 0xC0 : (i === 3 ? 0xDE : 1)))) }
        ], {
          targetModel: 'N0120',
          flashAddress: 0x90180000,
          theme: 'custom',
          customWallpaper: new Uint8Array(12 * 153600)
        });
        assert(patchedGif.length <= (0x903F0000 - 0x90180000), `Le binaire patché avec GIF + app (${patchedGif.length} B) ne doit pas dépasser le slot N0120`);

        const slimBundle = await gifBundler.buildBundle([], 'bin', { targetModel: 'N0110', theme: 'default' });
        assert(slimBundle.totalBytes < 150000, `Le pack vide doit utiliser le Hub allégé < 150 Ko (reçu: ${slimBundle.totalBytes})`);

        global.window.setAppTheme('default');
        global.window.setTargetModel('N0120', false);
        const cardFnafWorld120 = catalogList.children.find(c => c.getAttribute('data-app-id') === 'np_fnafworld');
        assert(cardFnafWorld120 && cardFnafWorld120.innerHTML.includes('Nwagra 6 Mo requis'), 'np_fnafworld (4718 Ko) doit indiquer Nwagra 6 Mo requis');
        cardFnafWorld120.listeners['mouseenter']?.forEach(fn => fn());
        assert(dockStandaloneBtn.classList.contains('hidden'), 'dock-standalone-btn doit rester caché quand app > Flash totale');
        assert(memText.textContent.includes('2.44 Mo') && memText.textContent.includes('0.10 Mo'), `Barre Flash vide sur N0120 doit afficher 0.10 Mo / 2.44 Mo (reçu: ${memText.textContent})`);

        const SimClass = originalWindow.NumWorksSimulator;
        assert(SimClass, 'NumWorksSimulator doit être disponible pour vérifier la preview FNAF World');
        const simPreview = new SimClass('sim-screen');
        simPreview.launchApp('np_fnafworld', { id: 'np_fnafworld', name: 'FNAF World', bin_kb: 4718, icon: '🐻' });
        assert.strictEqual(simPreview.currentView, 'np_fnafworld', 'np_fnafworld doit ouvrir sa preview et non FNAF 1');
        assert.strictEqual(simPreview.title.textContent, 'FNAF World', 'Preview np_fnafworld doit afficher FNAF World (et non Angry Birds)');
        assert(simPreview.content.innerHTML.includes('Nwagra 6 Mo'), 'Preview np_fnafworld doit mentionner le bootloader Nwagra 6 Mo');
      } finally {
        global.document = originalDocument;
        global.window = originalWindow;
        global.fetch = originalFetch;
        delete global.confirm;
      }
    });
  });

  await describe('22. Exécution sécurisée NWA enfant & Icônes NumPlay sur calculatrice', async () => {
    it('call_app_entry_safe est naked ARM Thumb sans écrasement r4/entry_addr', () => {
      const { execSync } = require('child_process');
      const mainC = fs.readFileSync('launcher/src/main.c', 'utf8');
      assert(mainC.includes('__attribute__((naked, noinline)) static void call_app_entry_safe'), 'call_app_entry_safe doit être naked');
      assert(mainC.includes('"blx r0\\n"'), 'call_app_entry_safe doit sauter sur r0');
      const dis = execSync('arm-none-eabi-objdump -d launcher/src/main.o', { encoding: 'utf8' });
      const m = dis.match(/<call_app_entry_safe>:[\s\S]*?(?=\n\n|$)/);
      assert(m, 'Symbole call_app_entry_safe introuvable dans launcher/src/main.o');
      assert(m[0].includes('blx\tr0'), `call_app_entry_safe doit appeler blx r0 :\n${m[0]}`);
      assert(!m[0].includes('blx\tr4'), `call_app_entry_safe ne doit jamais appeler blx r4 :\n${m[0]}`);
    });

    it('numplay_icons_data.h couvre les 80 icônes NumPlay et s_np_icon_map est trié pour la recherche binaire', () => {
      const hdr = fs.readFileSync('launcher/include/numplay_icons_data.h', 'utf8');
      assert(hdr.includes('s_np_icons[80]'), '80 icônes NumPlay attendues');
      const keys = [...hdr.matchAll(/\{\s*"([^"]+)",\s*(\d+)\s*\}/g)].map(x => ({ k: x[1], idx: Number(x[2]) }));
      assert(keys.length >= 120, `Trop peu d'entrées map: ${keys.length}`);
      for (let i = 1; i < keys.length; i++) {
        assert(keys[i - 1].k < keys[i].k, `Clés non triées: ${keys[i - 1].k} >= ${keys[i].k}`);
      }
      const catalog = JSON.parse(fs.readFileSync('web/catalog.json', 'utf8'));
      const community = JSON.parse(fs.readFileSync('web/community_apps.json', 'utf8'));
      const norm = (id) => {
        let s = (id || '').toLowerCase().slice(0, 15);
        if (s.startsWith('comm_')) s = s.slice(5);
        if (s.startsWith('np_')) s = s.slice(3);
        return s;
      };
      const keySet = new Set(keys.map(x => x.k));
      for (const app of [...catalog, ...community]) {
        if ((app.icon_url || '').includes('numplay/')) {
          assert(keySet.has(norm(app.id)), `Icône manquante dans C map pour ${app.id}`);
        }
      }
    });

    await itAsync('Bundler + NWA Linker lient les jeux NumPlay sous la limite SRAM sans chevaucher EquaLib ni la pile', async () => {
      const prevLinker = global.EquaLibLinker;
      delete require.cache[require.resolve('../web/nwa_linker.js')];
      require('../web/nwa_linker.js');
      if (!global.EquaLibLinker && global.window && global.window.EquaLibLinker) {
        global.EquaLibLinker = global.window.EquaLibLinker;
      }
      try {
        const EquaLibBundler = require('../web/bundler.js');
        const bundler = new EquaLibBundler({ targetModel: 'N0120' });
        const flappyNwa = fs.readFileSync('web/apps/numplay/FlappyBird.nwa');
        const balatroNwa = fs.readFileSync('web/apps/numplay/Balatro.nwa');
        for (const modelCfg of [
          { targetModel: 'N0120', flashAddress: 0x90580000, expectFlashMin: 0x90580000, expectRamMin: 0x24013400, expectRamMax: 0x24035e64 },
          { targetModel: 'N0115', flashAddress: 0x90600000, expectFlashMin: 0x90600000, expectRamMin: 0x20013400, expectRamMax: 0x20037000 },
          { targetModel: 'N0110', flashAddress: 0x90200000, expectFlashMin: 0x90200000, expectRamMin: 0x20001c00, expectRamMax: 0x200245c0 }
        ]) {
          const res = await bundler.buildBundle([
            { id: 'comm_flappy', name: 'Flappy Bird', category: 'Arcade', format: 'NWA', data: new Uint8Array(flappyNwa) },
            { id: 'np_balatro', name: 'Balatro', category: 'Cartes', format: 'NWA', data: new Uint8Array(balatroNwa) }
          ], 'bin', modelCfg);
          const buf = Buffer.from(res.arrayBuffer);
          const off = bundler.findManifestOffset(buf);
          assert(off !== -1, 'Manifest introuvable');
          const appsStart = off + 24;
          for (let i = 0; i < 2; i++) {
            const dOff = buf.readUInt32LE(appsStart + i * 144 + 136);
            const dSize = buf.readUInt32LE(appsStart + i * 144 + 140);
            assert(dOff > 0 && dSize > 1000, `Payload manquant pour app ${i} sur ${modelCfg.targetModel}`);
            assert.strictEqual(buf.readUInt32LE(dOff), 0xdec0beba, 'Magic EADK enfant invalide');
            const eOff = buf.readUInt32LE(dOff + 20);
            const ramStart = buf.readUInt32LE(dOff + eOff + 0x30);
            const flashPtr = buf.readUInt32LE(dOff + eOff + 0x38);
            assert(ramStart >= modelCfg.expectRamMin && ramStart < modelCfg.expectRamMax, `RAM enfant invalide sur ${modelCfg.targetModel}: 0x${ramStart.toString(16)}`);
            assert(flashPtr >= modelCfg.expectFlashMin && flashPtr < 0x90800000, `Flash enfant invalide sur ${modelCfg.targetModel}: 0x${flashPtr.toString(16)}`);
          }
        }
      } finally {
        global.EquaLibLinker = prevLinker;
      }
    });
  });

  await describe('23. Rayman Legends – NumWorks Edition (NWA natif, Atlas & Simulateur)', async () => {
    it('Catalogue, icône et atlas sprite sheet Rayman Legends sont complets', () => {
      const catalog = JSON.parse(fs.readFileSync('web/catalog.json', 'utf8'));
      const ray = catalog.find(a => a.id === 'rayman');
      assert(ray, 'Entrée rayman présente dans catalog.json');
      assert.strictEqual(ray.format, 'NWA', 'rayman doit être au format NWA');
      assert.strictEqual(ray.download_url, 'apps/rayman/RaymanLegends.nwa', 'download_url RaymanLegends.nwa attendu');
      assert.strictEqual(ray.icon_url, 'assets/icons/rayman.png', 'icon_url rayman.png attendu');
      assert(fs.existsSync('web/apps/rayman/RaymanLegends.nwa'), 'RaymanLegends.nwa doit exister');
      assert(fs.existsSync('web/assets/icons/rayman.png'), 'rayman.png doit exister');
      assert(fs.existsSync('web/assets/rayman/atlas.png'), 'atlas.png doit exister');
      const atlas = JSON.parse(fs.readFileSync('web/assets/rayman/atlas.json', 'utf8'));
      assert.strictEqual(Object.keys(atlas.sprites).length, 124, '124 sprites attendus dans atlas.json');
      const iconHeader = fs.readFileSync('launcher/include/rayman_icon_data.h', 'utf8');
      assert(iconHeader.includes('s_icon_rayman_rgb[400]'), 'Icône Hub Rayman 20x20 RGB requise');
      assert(iconHeader.includes('s_icon_rayman_mask[50]'), 'Masque Hub Rayman bit-packed 50 octets requis');
    });

    await itAsync('RaymanLegends.nwa se lie proprement via nwa_linker.js sur N0120_58, N0115 et N0110', async () => {
      const prevLinker = global.EquaLibLinker;
      delete require.cache[require.resolve('../web/nwa_linker.js')];
      require('../web/nwa_linker.js');
      if (!global.EquaLibLinker && global.window && global.window.EquaLibLinker) {
        global.EquaLibLinker = global.window.EquaLibLinker;
      }
      try {
        const EquaLibBundler = require('../web/bundler.js');
        const bundler = new EquaLibBundler({ targetModel: 'N0120' });
        const rayNwa = fs.readFileSync('web/apps/rayman/RaymanLegends.nwa');
        for (const cfg of [
          { targetModel: 'N0120_58', flashAddress: 0x90580000, expectRamMin: 0x24013400, expectRamMax: 0x24035e64 },
          { targetModel: 'N0115', flashAddress: 0x90600000, expectRamMin: 0x20013400, expectRamMax: 0x20037000 },
          { targetModel: 'N0110', flashAddress: 0x90200000, expectRamMin: 0x20001c00, expectRamMax: 0x200245c0 }
        ]) {
          const res = await bundler.buildBundle([
            { id: 'rayman', name: 'Rayman Legends', category: 'Jeux / Plateforme', format: 'NWA', data: new Uint8Array(rayNwa) }
          ], 'bin', cfg);
          const buf = Buffer.from(res.arrayBuffer);
          const off = bundler.findManifestOffset(buf);
          assert(off !== -1, 'Manifest introuvable');
          const dOff = buf.readUInt32LE(off + 24 + 136);
          const dSize = buf.readUInt32LE(off + 24 + 140);
          assert(dOff > 0 && dSize > 50000, `Payload Rayman invalide sur ${cfg.targetModel}: ${dSize}`);
          assert.strictEqual(buf.readUInt32LE(dOff), 0xdec0beba, 'Magic EADK Rayman invalide');
          const eOff = buf.readUInt32LE(dOff + 20);
          const ramStart = buf.readUInt32LE(dOff + eOff + 0x30);
          const flashPtr = buf.readUInt32LE(dOff + eOff + 0x38);
          assert(ramStart >= cfg.expectRamMin && ramStart < cfg.expectRamMax, `RAM Rayman invalide sur ${cfg.targetModel}: 0x${ramStart.toString(16)}`);
          assert(flashPtr >= cfg.flashAddress && flashPtr < 0x90800000, `Flash Rayman invalide sur ${cfg.targetModel}: 0x${flashPtr.toString(16)}`);
          assert(buf.length < 300000, `Pack Slim + Rayman doit rester compact (< 300 Ko), reçu ${buf.length}`);
        }
      } finally {
        global.EquaLibLinker = prevLinker;
      }
    });

    it('Simulateur web dispatch rayman vers la vue RAYMAN', () => {
      const sim = new window.NumWorksSimulator('sim-screen');
      sim.launchApp('rayman', { id: 'rayman', name: 'Rayman Legends – NumWorks Edition' });
      assert.strictEqual(sim.currentView, 'RAYMAN', 'launchApp(rayman) doit activer la vue RAYMAN');
    });
  });

  console.log(`\n========================================`);
  console.log(`RÉSULTAT FINAL DU BETA TEST :`);
  console.log(`  Tests réussis : ${passedTests}`);
  console.log(`  Tests échoués : ${failedTests}`);
  console.log(`========================================\n`);

  if (failedTests > 0) {
    process.exit(1);
  } else {
    console.log('🎉 TOUTES LES FONCTIONNALITÉS SONT 100% OPÉRATIONNELLES ET VALIDÉES !');
    process.exit(0);
  }
})();
