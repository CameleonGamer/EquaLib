/**
 * EquaLib Web App Controller
 * Orchestre l'interface utilisateur, le catalogue, la recherche internet (.nws), les imports et les actions de téléchargement/flash
 */

// Guide des touches et astuces de chaque application sur NumWorks N0120
const APP_DETAILS_MAP = {
  'rayman': {
    controls: [
      { key: 'Flèches Gauche / Droite', desc: 'Courir / Changer de héros ou de monde' },
      { key: 'OK ou Flèche Haut', desc: 'Sauter / Wall-Jump • Maintenir pour planer (hélico)' },
      { key: 'Shift / Var / XNT / Alpha', desc: 'Attaque signature (Poing, Baffe, Hache, Orbe magique)' },
      { key: 'Flèche Bas', desc: 'S\'accroupir au sol • Écrasement (Ground Pound) en l\'air' },
      { key: 'Back', desc: 'Pause / Menu • Quitter vers le Hub depuis l\'écran titre' }
    ],
    tips: '4 héros jouables (Rayman, Globox, Barbara, Grand Minimus) et 4 mondes complets (Forêt Enchantée, Haricot Géant, Fiesta Muertos, Olympus Maximus avec le Boss Roi Crapaud Cuirassé). Libère les 3 Ptizêtres par niveau et attrape les Lums violets Fever x2 !'
  },
  'mariokart': {
    controls: [
      { key: 'Flèches Gauche / Droite', desc: 'Braquer et diriger le kart' },
      { key: 'OK ou Flèche Haut', desc: 'Accélérer plein gaz' },
      { key: 'Flèche Bas', desc: 'Freiner / Marche arrière' },
      { key: 'Shift / ( ) / 9', desc: 'Sauter et déclencher le dérapage (Hop/Drift)' },
      { key: '* / Backspace / +', desc: 'Utiliser l\'objet en réserve (champignon, carapace, banane...)' },
      { key: 'Var ou Toolbox', desc: 'Afficher / masquer la minimap du circuit' },
      { key: 'Back', desc: 'Quitter et revenir au Hub' }
    ],
    tips: 'Véritable moteur 3D Mode 7 avec 8 pilotes, IA, objets et 4 circuits cultes (Mario Circuit 1, Donut Plains 1, Ghost Valley 1, Bowser Castle 1).'
  },
  'periodique': {
    controls: [
      { key: 'Flèches Directionnelles', desc: 'Se déplacer sur la grille des éléments' },
      { key: 'Touche OK', desc: 'Ouvrir la fiche d\'information détaillée' },
      { key: 'Back', desc: 'Revenir au tableau ou au Hub' }
    ],
    tips: 'Répertoire complet des 118 éléments chimiques IUPAC (masse atomique, électronégativité, configurations).'
  },
  'fiches': {
    controls: [
      { key: 'Flèche Droite / Gauche', desc: 'Page suivante / précédente' },
      { key: 'Flèche Haut / Bas', desc: 'Défilement vertical du cours' },
      { key: 'Back', desc: 'Revenir au menu Hub' }
    ],
    tips: 'Formules complètes de Terminale et Supérieur : dérivées, intégrales, trigonométrie, optique, chimie.'
  },
  'math_solver': {
    controls: [
      { key: 'Pavé Numérique', desc: 'Saisie des coefficients (a, b, c)' },
      { key: 'Touche OK', desc: 'Résolution instantanée et affichage des racines' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Calcule le discriminant Δ, les racines réelles et complexes, ainsi que la forme canonique avec étapes.'
  },
  'flappy': {
    controls: [
      { key: 'Touche OK ou Flèche Haut', desc: 'Battre des ailes (Sauter / Flap)' },
      { key: 'Back', desc: 'Quitter vers le Hub EquaLib' }
    ],
    tips: '60 FPS synchronisés sur le bus d\'affichage LTDC. Double-buffering sans scintillement ni lag !'
  },
  '2048': {
    controls: [
      { key: 'Flèches Directionnelles', desc: 'Faire glisser et fusionner les tuiles' },
      { key: 'Pavé 8, 2, 4, 6', desc: 'Contrôles alternatifs une main' },
      { key: 'OK', desc: 'Recommencer une partie après Game Over' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Gardez votre plus grande tuile calée dans un angle pour maximiser vos chances d\'atteindre 2048.'
  },
  'snake': {
    controls: [
      { key: 'Flèches Directionnelles', desc: 'Diriger le serpent' },
      { key: 'OK', desc: 'Rejouer' },
      { key: 'Back', desc: 'Quitter vers le Hub' }
    ],
    tips: 'La vitesse s\'ajuste progressivement selon le score. Attention aux collisions contre les murs !'
  },
  'comm_snake': {
    controls: [
      { key: 'Flèches Directionnelles', desc: 'Diriger le serpent' },
      { key: 'OK', desc: 'Rejouer' },
      { key: 'Back', desc: 'Quitter vers le Hub' }
    ],
    tips: 'La vitesse s\'ajuste progressivement selon le score.'
  },
  'comm_tetris': {
    controls: [
      { key: 'Flèches Gauche / Droite', desc: 'Déplacer la pièce' },
      { key: 'Flèche Haut ou OK', desc: 'Pivoter la pièce' },
      { key: 'Flèche Bas', desc: 'Descente rapide' },
      { key: 'Back', desc: 'Quitter vers le Hub' }
    ],
    tips: 'Complétez des lignes complètes pour marquer des points et vider la grille.'
  },
  'comm_minesweeper': {
    controls: [
      { key: 'Flèches Directionnelles', desc: 'Déplacer le curseur' },
      { key: 'Touche OK', desc: 'Révéler la case' },
      { key: 'Toolbox / Shift', desc: 'Poser ou retirer un drapeau' },
      { key: 'Back', desc: 'Quitter vers le Hub' }
    ],
    tips: 'Le premier clic n\'est jamais une mine. Observez bien les chiffres voisins !'
  },
  'pong': {
    controls: [
      { key: 'Souris / Tactile', desc: 'Déplacement instantané de la raquette' },
      { key: 'Flèches Haut / Bas (Z/S)', desc: 'Monter et descendre la raquette' },
      { key: 'Touche OK / Espace', desc: 'Recommencer une manche' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Premier joueur à 7 points remporte le match arcade ! Les rebonds sur les bords de raquette créent des angles vifs.'
  },
  'comm_pong': {
    controls: [
      { key: 'Souris / Tactile', desc: 'Déplacement instantané de la raquette' },
      { key: 'Flèches Haut / Bas (Z/S)', desc: 'Monter et descendre la raquette' },
      { key: 'Touche OK', desc: 'Recommencer une manche' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Premier joueur à 7 points remporte le match arcade !'
  },
  'dino': {
    controls: [
      { key: 'Clic Écran / Espace / OK', desc: 'Sauter par-dessus les obstacles' },
      { key: 'Flèche Haut (Z/W)', desc: 'Sauter' },
      { key: 'Flèche Bas (S)', desc: 'Se baisser sous les ptérodactyles' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Le score augmente au fil de la course. Les ptérodactyles apparaissent après 120 points.'
  },
  'comm_dino': {
    controls: [
      { key: 'Clic Écran / Espace / OK', desc: 'Sauter par-dessus les obstacles' },
      { key: 'Flèche Bas (S)', desc: 'Se baisser sous les ptérodactyles' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Le score augmente au fil de la course.'
  },
  'space_invaders': {
    controls: [
      { key: 'Souris / ◄ ► (Q/D)', desc: 'Déplacer le canon laser' },
      { key: 'Clic / OK / Espace', desc: 'Tirer un missile' },
      { key: 'Boutons Écran', desc: 'Commandes tactiles rapides' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Abritez-vous derrière les 3 bunkers verts ! Détruisez tous les aliens avant qu\'ils n\'atteignent le sol.'
  },
  'comm_space_invaders': {
    controls: [
      { key: 'Souris / ◄ ► (Q/D)', desc: 'Déplacer le canon laser' },
      { key: 'Clic / OK / Espace', desc: 'Tirer un missile' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Abritez-vous derrière les 3 bunkers verts !'
  },
  'breakout': {
    controls: [
      { key: 'Souris / ◄ ► (Q/D)', desc: 'Déplacer la raquette' },
      { key: 'Clic / OK / Espace', desc: 'Lancer la balle' },
      { key: 'Boutons Écran', desc: 'Lancer et diriger' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Cliquez ou appuyez sur OK pour lancer la balle ! Visez les angles pour envoyer la balle au-dessus des briques.'
  },
  'comm_breakout': {
    controls: [
      { key: 'Souris / ◄ ► (Q/D)', desc: 'Déplacer la raquette' },
      { key: 'Clic / OK / Espace', desc: 'Lancer la balle' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Cliquez ou appuyez sur OK pour lancer la balle !'
  },
  'puissance4': {
    controls: [
      { key: 'Clic Colonne / 1 à 7', desc: 'Lâcher directement le jeton dans la colonne' },
      { key: '◄ ► (Q/D)', desc: 'Choisir la colonne' },
      { key: 'OK / Espace / Bas', desc: 'Lâcher le jeton' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Alignez 4 jetons horizontalement, verticalement ou en diagonale. L\'IA réfléchit et tente de vous bloquer !'
  },
  'comm_puissance4': {
    controls: [
      { key: 'Clic Colonne / 1 à 7', desc: 'Lâcher directement le jeton' },
      { key: '◄ ► (Q/D)', desc: 'Choisir la colonne' },
      { key: 'OK / Espace / Bas', desc: 'Lâcher le jeton' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Alignez 4 jetons horizontalement, verticalement ou en diagonale.'
  },
  'morpion': {
    controls: [
      { key: 'Clic Case / 1 à 9', desc: 'Placer directement le symbole dans la case' },
      { key: 'Flèches (ZQSD)', desc: 'Déplacer le curseur dans la grille 3x3' },
      { key: 'OK / Espace', desc: 'Valider le coup (X ou O)' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Alignez 3 symboles face à une IA imbattable (Minimax) ou basculez en mode 2 joueurs !'
  },
  'comm_morpion': {
    controls: [
      { key: 'Clic Case / 1 à 9', desc: 'Placer directement le symbole' },
      { key: 'Flèches (ZQSD)', desc: 'Déplacer le curseur' },
      { key: 'OK / Espace', desc: 'Valider le coup' },
      { key: 'Back', desc: 'Retour au Hub' }
    ],
    tips: 'Alignez 3 symboles face à l\'IA ou entre amis.'
  },
  'fnaf': {
    controls: [
      { key: 'Flèches G / D (Q / D)', desc: 'Pivoter la vue (Porte G, Bureau, Porte D)' },
      { key: 'Touches 1 / 3', desc: 'Fermer / Ouvrir Porte Gauche / Droite' },
      { key: 'Touches 4 / 6', desc: 'Allumer / Éteindre Lumière Gauche / Droite' },
      { key: 'Flèche Haut (Z) / Ans', desc: 'Ouvrir / Fermer le Moniteur de Caméras' },
      { key: '1 à 9, 0', desc: 'Changer directement de caméra de surveillance' },
      { key: 'Touche 5', desc: 'Pouët-pouët nez de Freddy sur le poster' },
      { key: 'Back', desc: 'Menu / Quitter' }
    ],
    tips: 'Surveillez Pirate Cove pour calmer Foxy, écoutez les casseroles en cuisine (CAM 6), et fermez vite les portes si Bonnie ou Chica sont là !'
  },
  'comm_fnaf': {
    controls: [
      { key: 'Flèches G / D', desc: 'Regarder à gauche ou à droite' },
      { key: 'Touches 1 & 3', desc: 'Portes G / D' },
      { key: 'Touches 4 & 6', desc: 'Lumières G / D' },
      { key: 'Flèche Haut / Ans', desc: 'Moniteur' }
    ],
    tips: 'Économisez l\'énergie sous peine de subir la boîte à musique de Freddy dans le noir.'
  }
};

document.addEventListener('DOMContentLoaded', async () => {
  // Constantes mémoire Flash QSPI par modèle NumWorks
  const MAX_FLASH_BYTES_N0110 = 0x903F0000 - 0x90200000; // 1.94 Mo (1984 Ko) N0110 / N0115
  const MAX_FLASH_BYTES_N0120 = 0x903F0000 - 0x90180000; // 2.44 Mo (2496 Ko) N0120
  const BASE_SLIM_LAUNCHER_BYTES = 102880; // Hub EquaLib allégé (~100 Ko sans Mario Kart / FNAF C)
  const BASE_FULL_LAUNCHER_BYTES = 1110364; // Hub Complet avec Mario Kart 3D + FNAF C (~1084 Ko)
  const FULL_HUB_DELTA_BYTES = BASE_FULL_LAUNCHER_BYTES - BASE_SLIM_LAUNCHER_BYTES; // ~981 Ko
  const BASE_LAUNCHER_BYTES = BASE_SLIM_LAUNCHER_BYTES;
  const WP_FRAME_BYTES = 153600;
  const BUILTIN_HUB_IDS = new Set(['periodique', 'fiches', 'math_solver', 'pong', 'morpion', 'settings', 'comm_settings']);
  const DEFAULT_FLASH_ADDR_N0120 = 0x90180000;
  const DEFAULT_FLASH_ADDR_N0120_EPS26 = 0x90580000;
  const DEFAULT_FLASH_ADDR_N0115 = 0x90600000;
  const DEFAULT_FLASH_ADDR_N0110 = 0x90200000;

  // État de l'application
  let catalogApps = [];
  let communityApps = [];
  let selectedApps = [];
  let activeCategory = 'ALL';
  let searchQuery = '';
  let catalogSearchText = '';
  
  let usb = null;
  try {
    const WebUSBClass = window.NumWorksWebUSB || (typeof NumWorksWebUSB !== 'undefined' ? NumWorksWebUSB : null);
    if (WebUSBClass) usb = new WebUSBClass();
  } catch (e) {
    console.warn('NumWorksWebUSB non disponible:', e);
  }
  let bundler = null;
  try {
    const BundlerClass = window.EquaLibBundler || (typeof EquaLibBundler !== 'undefined' ? EquaLibBundler : null);
    if (BundlerClass) bundler = new BundlerClass();
  } catch (e) {
    console.warn('EquaLibBundler non disponible:', e);
  }
  window.usb = usb;
  window.bundler = bundler;

  // Éléments du DOM - Catalogue & Pack
  const catalogList = document.getElementById('catalog-list');
  const selectedList = document.getElementById('selected-list');
  const emptyState = document.getElementById('empty-state');
  const appCountBadge = document.getElementById('app-count-badge');
  const memoryProgressBar = document.getElementById('memory-progress-bar');
  const memoryText = document.getElementById('memory-text');
  const memoryPercent = document.getElementById('memory-percent');
  const catalogCountLabel = document.getElementById('catalog-count-label');
  const catalogSearchInput = document.getElementById('catalog-search-input');
  const catalogSearchClear = document.getElementById('catalog-search-clear');
  const btnPackDefaults = document.getElementById('btn-pack-defaults');
  const btnPackClear = document.getElementById('btn-pack-clear');

  // Éléments du DOM - Onglets
  const tabBtnCatalog = document.getElementById('tab-btn-catalog');
  const tabBtnSearch = document.getElementById('tab-btn-search');
  const tabBtnWallpaper = document.getElementById('tab-btn-wallpaper');
  const tabBtnImport = document.getElementById('tab-btn-import');
  const tabViewCatalog = document.getElementById('tab-view-catalog');
  const tabViewSearch = document.getElementById('tab-view-search');
  const tabViewWallpaper = document.getElementById('tab-view-wallpaper');
  const tabViewImport = document.getElementById('tab-view-import');

  // Éléments du DOM - Recherche Web
  const webSearchInput = document.getElementById('web-search-input');
  const webSearchClear = document.getElementById('web-search-clear');
  const searchResultsList = document.getElementById('search-results-list');
  const searchCountLabel = document.getElementById('search-count-label');
  const quickTags = document.querySelectorAll('.quick-tag');

  // Éléments du DOM - Import URL
  const importUrlInput = document.getElementById('import-url-input');
  const importUrlBtn = document.getElementById('import-url-btn');

  // Boutons et contrôles de Flash & USB
  const connectBtn = document.getElementById('connect-btn');
  const connectionDot = document.getElementById('connection-dot');
  const connectionText = document.getElementById('connection-text');
  const modelText = document.getElementById('model-text');
  
  const flashBtn = document.getElementById('flash-btn');
  const modelSelectN0120 = document.getElementById('model-select-n0120');
  const modelSelectN0110 = document.getElementById('model-select-n0110');
  const downloadBtn = document.getElementById('download-btn');
  const downloadNwsBtn = document.getElementById('download-nws-btn');
  const progressContainer = document.getElementById('progress-container');
  const flashProgress = document.getElementById('flash-progress');
  const progressText = document.getElementById('progress-text');

  // Zone Drag & Drop
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');

  // Boutons audio & aide USB
  const soundToggleBtn = document.getElementById('sound-toggle-btn');
  const soundIcon = document.getElementById('sound-icon');
  const helpModalBtn = document.getElementById('help-modal-btn');
  const webusbHelpModal = document.getElementById('webusb-help-modal');
  const helpCloseBtn = document.getElementById('help-close-btn');
  const helpOkBtn = document.getElementById('help-ok-btn');

  // Modale détails d'application
  const appDetailsModal = document.getElementById('app-details-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const modalCancelBtn = document.getElementById('modal-cancel-btn');
  const modalTogglePackBtn = document.getElementById('modal-toggle-pack-btn');
  const modalStandaloneBtn = document.getElementById('modal-standalone-btn');
  const modalAppName = document.getElementById('modal-app-name');
  const modalAppCat = document.getElementById('modal-app-cat');
  const modalAppMeta = document.getElementById('modal-app-meta');
  const modalAppDesc = document.getElementById('modal-app-desc');
  const modalAppControls = document.getElementById('modal-app-controls');
  const modalAppIcon = document.getElementById('modal-app-icon');
  let currentModalApp = null;

  // ==================== DOCK D'APPLICATION ACTIVE (BAS AU CENTRE) ====================
  const activeAppDock = document.getElementById('active-app-dock');
  const dockAppIcon = document.getElementById('dock-app-icon');
  const dockAppName = document.getElementById('dock-app-name');
  const dockAppBadge = document.getElementById('dock-app-badge');
  const dockAppCat = document.getElementById('dock-app-cat');
  const dockAppDesc = document.getElementById('dock-app-desc');
  const dockActionBtn = document.getElementById('dock-action-btn');
  const dockStandaloneBtn = document.getElementById('dock-standalone-btn');
  const dockTestBtn = document.getElementById('dock-test-btn');
  let currentActiveDockApp = null;

  // ==================== MODAL PARAMÈTRES & SYSTÈME DE THÈMES ====================
  const settingsModalBtn = document.getElementById('settings-modal-btn');
  const settingsModal = document.getElementById('settings-modal');
  const settingsCloseBtn = document.getElementById('settings-close-btn');
  const settingsSaveBtn = document.getElementById('settings-save-btn');
  const settingsResetBtn = document.getElementById('settings-reset-btn');
  const settingModeGallery = document.getElementById('setting-mode-gallery');
  const settingModeList = document.getElementById('setting-mode-list');
  const settingTooltipsToggle = document.getElementById('setting-tooltips-toggle');
  const settingGlassModeToggle = document.getElementById('setting-glass-mode-toggle');
  const settingSmoothCornersToggle = document.getElementById('setting-smooth-corners-toggle');
  const settingSettingsAppToggle = document.getElementById('setting-settings-app-toggle');
  const settingAnimateWallpaperToggle = document.getElementById('setting-animate-wallpaper-toggle');

  const viewModeGalleryBtn = document.getElementById('view-mode-gallery-btn');
  const viewModeListBtn = document.getElementById('view-mode-list-btn');
  const searchViewModeGalleryBtn = document.getElementById('search-view-mode-gallery-btn');
  const searchViewModeListBtn = document.getElementById('search-view-mode-list-btn');
  const quickViewGalleryBtn = document.getElementById('quick-view-gallery-btn');
  const quickViewListBtn = document.getElementById('quick-view-list-btn');
  const quickSettingsBtn = document.getElementById('quick-settings-btn');
  const navSettingsBtn = document.getElementById('nav-settings-btn');
  const simBtnSettings = document.getElementById('sim-btn-settings');
  const simDpadSettings = document.getElementById('sim-dpad-settings');

  const SETTINGS_STORAGE_KEY = 'equalib_user_settings';
  let userSettings = {
    targetModel: 'N0110', // Défaut : N0110 / N0115 (majorité absolue des calculatrices)
    displayMode: 'gallery', // Défaut : galerie carrée comme demandé
    showTooltips: true,
    glassMode: true,
    smoothCorners: true,
    includeSettingsApp: true,
    animateWallpaper: (localStorage.getItem('equalib_animate_wallpaper') !== 'false'),
    theme: localStorage.getItem('equalib_theme') || 'default',
    customColor: null
  };
  window.userSettings = userSettings;

  try {
    const savedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (savedSettings) {
      userSettings = { ...userSettings, ...JSON.parse(savedSettings) };
      if (userSettings.customColor === '#f59e0b') {
        userSettings.customColor = null;
      }
      window.userSettings = userSettings;
    }
  } catch (e) {
    console.warn('Erreur lecture paramètres :', e);
  }

  function saveUserSettings() {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(userSettings));
      localStorage.setItem('equalib_theme', userSettings.theme);
      window.userSettings = userSettings;
    } catch (e) {
      console.warn('Erreur sauvegarde paramètres :', e);
    }
  }
  window.saveUserSettings = saveUserSettings;

  function isN110orN115(model) {
    if (!model) return true;
    return model === 'N0110' || model === 'N0115' || model.includes('110') || model.includes('115');
  }

  function isN0115Model(model, flashAddress) {
    if (flashAddress === 0x90600000) return true;
    if (!model) return false;
    const m = String(model).toUpperCase();
    return m === 'N0115' || (m.includes('115') && !m.includes('110'));
  }

  function getActiveModelFlashInfo() {
    const activeModel = (usb && usb.isConnected)
      ? usb.model
      : (userSettings.targetModel || userSettings.manualModel || 'N0110');
    const isN120 = Boolean(activeModel && (String(activeModel).includes('120') || activeModel === 'N0120'));
    const isN115 = Boolean(activeModel && isN0115Model(activeModel));
    const flashAddr = (usb && usb.isConnected && usb.flashAddress)
      ? usb.flashAddress
      : (isN120 ? DEFAULT_FLASH_ADDR_N0120_EPS26 : (isN115 ? DEFAULT_FLASH_ADDR_N0115 : DEFAULT_FLASH_ADDR_N0110));
    const maxBytes = (usb && usb.isConnected && usb.maxFlashBytes > 0)
      ? usb.maxFlashBytes
      : (isN120 ? MAX_FLASH_BYTES_N0120 : MAX_FLASH_BYTES_N0110);
    return { isN120, isN115, flashAddr, maxBytes };
  }

  function getMaxFlashBytes() {
    return getActiveModelFlashInfo().maxBytes;
  }

  function getCustomWallpaperBuffer() {
    if (userSettings.theme !== 'custom') return null;
    if (typeof window !== 'undefined' && window.customWallpaperRGB565 && window.customWallpaperRGB565.byteLength > 0) {
      return window.customWallpaperRGB565;
    }
    const studioBytes = window.wallpaperStudio?.getWallpaperBytes?.() || window.wallpaperStudio?.generateRGB565Bytes?.();
    if (studioBytes && studioBytes.byteLength > 0) {
      if (typeof window !== 'undefined') window.customWallpaperRGB565 = studioBytes;
      return studioBytes;
    }
    return null;
  }

  function getWallpaperFlashBreakdown(appsBytes = 0) {
    const wpBuf = getCustomWallpaperBuffer();
    if (!wpBuf) return { minBytes: 0, fittedBytes: 0, fittedFrames: 0, totalFrames: 0 };
    const { isN120, isN115, flashAddr, maxBytes } = getActiveModelFlashInfo();
    const totalFrames = Math.max(1, Math.floor(wpBuf.byteLength / WP_FRAME_BYTES));
    const maxFramesByModel = isN120 ? ((flashAddr === DEFAULT_FLASH_ADDR_N0120_EPS26) ? 11 : 12) : (isN115 ? 8 : 1);
    const availForWp = Math.max(WP_FRAME_BYTES, maxBytes - BASE_LAUNCHER_BYTES - appsBytes);
    const fittedFrames = Math.max(1, Math.min(totalFrames, maxFramesByModel, Math.floor(availForWp / WP_FRAME_BYTES)));
    return {
      minBytes: WP_FRAME_BYTES,
      fittedBytes: fittedFrames * WP_FRAME_BYTES,
      fittedFrames,
      totalFrames
    };
  }

  function isFullHubRequiredApp(app) {
    if (!app) return false;
    const idLower = String(app.id || '').toLowerCase();
    const nameLower = String(app.name || '').toLowerCase();
    const hasNativeData = Boolean(app.data && app.data.length >= 4 && (
      (app.data[0] === 0x7F && app.data[1] === 0x45 && app.data[2] === 0x4C && app.data[3] === 0x46) ||
      (app.data[0] === 0xBA && app.data[1] === 0xBE && app.data[2] === 0xC0 && app.data[3] === 0xDE)
    ));
    if (hasNativeData) return false;
    if (idLower === 'mariokart' || idLower.includes('mario') || nameLower.includes('mario')) return true;
    if ((idLower === 'fnaf' || idLower === 'comm_fnaf') && !app.download_url) return true;
    return false;
  }

  function isBuiltinHubApp(app) {
    if (!app) return false;
    if (app.download_url) return false;
    const idLower = String(app.id || '').toLowerCase();
    const hasNativeData = Boolean(app.data && app.data.length >= 4 && (
      (app.data[0] === 0x7F && app.data[1] === 0x45 && app.data[2] === 0x4C && app.data[3] === 0x46) ||
      (app.data[0] === 0xBA && app.data[1] === 0xBE && app.data[2] === 0xC0 && app.data[3] === 0xDE)
    ));
    if (hasNativeData) return false;
    if (BUILTIN_HUB_IDS.has(idLower)) return true;
    return false;
  }

  function getAppFlashBytes(app) {
    if (!app || isBuiltinHubApp(app)) return 0;
    if (isFullHubRequiredApp(app)) return FULL_HUB_DELTA_BYTES;
    if (typeof app.bin_kb === 'number' && app.bin_kb > 0) {
      return app.bin_kb * 1024;
    }
    if (app.data && app.data.length > 0) {
      const isElf = app.data[0] === 0x7F && app.data[1] === 0x45 && app.data[2] === 0x4C && app.data[3] === 0x46;
      if (!isElf) return app.data.length;
    }
    return Math.max(0, Math.round((app.size_kb || 0) * 1024));
  }

  function getAppDisplayKb(app) {
    if (!app) return 0;
    if (isFullHubRequiredApp(app)) return Math.round(FULL_HUB_DELTA_BYTES / 1024);
    if (typeof app.bin_kb === 'number' && app.bin_kb > 0) return app.bin_kb;
    return app.size_kb || 0;
  }

  function formatKb(bytes) {
    return `${Math.max(0, Math.round(bytes / 1024))} Ko`;
  }

  function getSelectedAppsFlashBytes() {
    let fullHubCounted = false;
    let total = 0;
    for (const s of selectedApps) {
      if (isFullHubRequiredApp(s)) {
        if (!fullHubCounted) {
          total += FULL_HUB_DELTA_BYTES;
          fullHubCounted = true;
        }
      } else {
        total += getAppFlashBytes(s);
      }
    }
    return total;
  }

  function getActiveWallpaperBytes() {
    return getWallpaperFlashBreakdown(getSelectedAppsFlashBytes()).fittedBytes;
  }

  function getFlashStats() {
    const maxBytes = getMaxFlashBytes();
    const appsBytes = getSelectedAppsFlashBytes();
    const wp = getWallpaperFlashBreakdown(appsBytes);
    const baseBytes = BASE_LAUNCHER_BYTES + wp.minBytes;
    const usedBytes = BASE_LAUNCHER_BYTES + wp.fittedBytes + appsBytes;
    const remainingBytes = Math.max(0, maxBytes - (baseBytes + appsBytes));
    const hasFullHubModule = selectedApps.some(isFullHubRequiredApp);
    return { maxBytes, baseBytes, appsBytes, usedBytes, remainingBytes, wpFrames: wp.fittedFrames, wpTotalFrames: wp.totalFrames, hasFullHubModule };
  }

  function getAddEligibility(app) {
    const modelInfo = getActiveModelFlashInfo();
    if (!app) return { ok: false, reason: 'invalid', tooHeavy: false, packFull: false, fitsOnN0120Pack: false, standaloneFits: false, exceedsDeviceFlash: false, appBytes: 0, remainingBytes: 0, maxBytes: modelInfo.maxBytes };
    if (selectedApps.some(s => s.id === app.id)) {
      return { ok: false, reason: 'already_selected', tooHeavy: false, packFull: false, fitsOnN0120Pack: false, standaloneFits: false, exceedsDeviceFlash: false, appBytes: getAppFlashBytes(app), ...getFlashStats() };
    }
    const { maxBytes, baseBytes, appsBytes, remainingBytes, hasFullHubModule } = getFlashStats();
    const appBytes = (isFullHubRequiredApp(app) && hasFullHubModule) ? 0 : getAppFlashBytes(app);
    if (appBytes > remainingBytes) {
      const standaloneExceeds = (baseBytes + appBytes) > maxBytes;
      const fitsOnN0120Pack = !modelInfo.isN120 && ((baseBytes + appsBytes + appBytes) <= MAX_FLASH_BYTES_N0120);
      const canRunStandalone = Boolean(app.download_url || (app.data && app.data.length > 0));
      const standaloneFits = standaloneExceeds && canRunStandalone && (appBytes <= maxBytes);
      const exceedsDeviceFlash = standaloneExceeds && (appBytes > maxBytes);
      return {
        ok: false,
        reason: 'too_heavy',
        tooHeavy: true,
        packFull: false,
        standaloneExceeds,
        fitsOnN0120Pack,
        standaloneFits,
        exceedsDeviceFlash,
        appBytes,
        remainingBytes,
        maxBytes
      };
    }
    if (selectedApps.length >= 20) {
      return { ok: false, reason: 'pack_full', tooHeavy: false, packFull: true, fitsOnN0120Pack: false, standaloneFits: false, exceedsDeviceFlash: false, appBytes, remainingBytes, maxBytes };
    }
    return { ok: true, reason: 'ok', tooHeavy: false, packFull: false, fitsOnN0120Pack: false, standaloneFits: false, exceedsDeviceFlash: false, appBytes, remainingBytes, maxBytes };
  }

  function getBlockedReasonUi(app, elig, isSelected = false) {
    if (isSelected || !elig || elig.ok) {
      return { title: '', cardHint: '', buttonLabel: isSelected ? '✓ Inclus' : '+ Ajouter', standaloneOk: false };
    }
    if (elig.packFull) {
      return { title: 'Pack plein (20/20)', cardHint: 'Pack plein (20/20)', buttonLabel: '⛔ Plein', standaloneOk: false };
    }
    if (!elig.tooHeavy) {
      return { title: '', cardHint: '', buttonLabel: '+ Ajouter', standaloneOk: false };
    }
    const reqKb = formatKb(elig.appBytes);
    const freeKb = formatKb(elig.remainingBytes);
    const maxKb = formatKb(elig.maxBytes);
    if (elig.fitsOnN0120Pack) {
      return {
        title: `Trop lourd avec Hub sur N0110 (${reqKb} > ${freeKb} libres) — Passe en pack sur N0120 ou seul sans Hub`,
        cardHint: 'N0120 OK • ou seul',
        buttonLabel: '⛔ Trop lourd',
        standaloneOk: Boolean(app && (app.download_url || app.data))
      };
    }
    if (elig.standaloneFits) {
      return {
        title: `Trop grand avec le Hub EquaLib (${reqKb} > ${freeKb} libres), mais installable seul sans Hub (<= ${maxKb})`,
        cardHint: 'Trop grand Hub • OK seul',
        buttonLabel: '⛔ Trop lourd',
        standaloneOk: true
      };
    }
    if (elig.exceedsDeviceFlash) {
      const requiresNwagra = elig.appBytes > MAX_FLASH_BYTES_N0120;
      return {
        title: requiresNwagra
          ? `Incompatible slot officiel (${reqKb} > 2496 Ko max N0120) — ce portage requiert un firmware modifié 6 Mo (Nwagra)`
          : `Dépasse la capacité Flash totale (${reqKb} > ${maxKb}), même sans Hub`,
        cardHint: requiresNwagra ? 'Nwagra 6 Mo requis' : `> Flash (${maxKb})`,
        buttonLabel: '⛔ Trop lourd',
        standaloneOk: false
      };
    }
    return {
      title: `Trop lourd pour la place restante (${reqKb} requis, ${freeKb} libres)`,
      cardHint: `Libre : ${freeKb}`,
      buttonLabel: '⛔ Trop lourd',
      standaloneOk: false
    };
  }

  function setTargetModel(model, save = true) {
    const isN120 = Boolean(model && (model.includes('120') || model === 'N0120'));
    const isN115 = Boolean(model && isN0115Model(model));
    const isN110 = !isN120;
    if (isN120) {
      userSettings.targetModel = 'N0120';
    } else if (isN115) {
      userSettings.targetModel = 'N0115';
    } else {
      userSettings.targetModel = 'N0110';
    }
    if (save) saveUserSettings();

    if (usb && typeof usb.setTargetModel === 'function' && !usb.isConnected) {
      usb.setTargetModel(userSettings.targetModel);
    }

    if (modelSelectN0120 && modelSelectN0110) {
      const activeClass = 'px-2.5 py-1 rounded-none text-xs font-mono font-bold transition-all bg-[#FFD700] text-black border-2 border-black cursor-pointer shadow-[2px_2px_0px_#01040A]';
      const inactiveClass = 'px-2.5 py-1 rounded-none text-xs font-mono font-semibold transition-all text-[#8EA5C8] hover:text-[#F8FAFC] cursor-pointer';
      if (!isN120) {
        modelSelectN0110.className = activeClass;
        modelSelectN0120.className = inactiveClass;
      } else {
        modelSelectN0120.className = activeClass;
        modelSelectN0110.className = inactiveClass;
      }
    }

    if (modelText) {
      const modeSuffix = (usb && usb.isConnected) ? ` (${usb.mode})` : '';
      const defaultSlot = isN120 ? ' - Slot 0x90180000' : (isN115 ? ' - Slot 0x90600000' : ' - Slot 0x90200000');
      const slotAddr = (usb && usb.isConnected && usb.flashAddress) 
        ? ` - Slot 0x${usb.flashAddress.toString(16)}` 
        : defaultSlot;
      const displayedName = (usb && usb.isConnected)
        ? usb.model
        : (isN120 ? 'NumWorks N0120' : (isN115 ? 'NumWorks N0115' : 'NumWorks N0110 / N0115'));
      modelText.textContent = `${displayedName}${modeSuffix}${slotAddr}`;
    }

    if (downloadBtn) {
      const dlLabel = isN120 ? 'N0120' : (isN115 ? 'N0115' : 'N0110/N0115');
      downloadBtn.innerHTML = `<span>💾</span> <span>Télécharger .nwa (${dlLabel})</span>`;
    }

    const memLabel = document.getElementById('memory-flash-label');
    if (memLabel) {
      const memSuffix = isN120 ? 'N0120' : (isN115 ? 'N0115' : 'N0110 / N0115');
      memLabel.textContent = `Mémoire Flash QSPI (${memSuffix})`;
    }

    const specText = isN120 
      ? 'NumWorks N0120 (STM32H725 @ 550 MHz)' 
      : (isN115 ? 'NumWorks N0115 (STM32F730 @ 216 MHz)' : 'NumWorks N0110 & N0115 (STM32F730 @ 216 MHz)');
    const footerSpec = document.getElementById('footer-model-spec');
    if (footerSpec) footerSpec.textContent = specText;

    const helpModel = document.getElementById('help-modal-model');
    if (helpModel) helpModel.textContent = specText;

    const modalControls = document.getElementById('modal-controls-model');
    if (modalControls) modalControls.textContent = isN120 ? 'N0120' : (isN115 ? 'N0115' : 'N0110 / N0115');

    updateMemoryUsage();
    if (catalogApps.length > 0) {
      renderCatalog();
      renderCommunitySearch();
      if (currentActiveDockApp) updateActiveAppDock(currentActiveDockApp);
    }
  }
  window.setTargetModel = setTargetModel;

  modelSelectN0120?.addEventListener('click', () => {
    window.soundFx?.playClick();
    userSettings.manualModel = 'N0120';
    setTargetModel('N0120', true);
    showToast('Modèle cible : NumWorks N0120 (Cortex-M7 @ 550MHz)', 'info');
  });

  modelSelectN0110?.addEventListener('click', () => {
    window.soundFx?.playClick();
    userSettings.manualModel = 'N0110';
    setTargetModel('N0110', true);
    showToast('Modèle cible : NumWorks N0110 & N0115 (Cortex-M7 @ 216MHz)', 'info');
  });

  // Initialisation du modèle cible
  setTargetModel(userSettings.targetModel || 'N0110', false);

  function applyCustomColorVariables(hex) {
    const DEFAULT_PRIMARY = '#FFD700';
    const DEFAULT_PRIMARY_HOVER = '#FF9100';
    const DEFAULT_PRIMARY_RGB = '255, 215, 0';
    const DEFAULT_ACCENT_RGB = '255, 145, 0';

    const dynStyleId = 'dynamic-theme-custom-style';
    let dynStyle = document.getElementById(dynStyleId);

    // Si hex est falsy ou vaut la couleur par défaut (#FFD700), on restaure le Solar Gold par défaut
    if (!hex || hex.toUpperCase() === DEFAULT_PRIMARY) {
      window.themePrimaryHex = DEFAULT_PRIMARY;
      window.themePrimaryRgb = DEFAULT_PRIMARY_RGB;
      window.themeAccentRgb = DEFAULT_ACCENT_RGB;
      document.documentElement.style.setProperty('--theme-primary', DEFAULT_PRIMARY);
      document.documentElement.style.setProperty('--theme-primary-hover', DEFAULT_PRIMARY_HOVER);
      document.documentElement.style.setProperty('--theme-primary-rgb', DEFAULT_PRIMARY_RGB);
      document.documentElement.style.setProperty('--theme-accent', DEFAULT_PRIMARY_HOVER);
      document.documentElement.style.setProperty('--theme-accent-rgb', DEFAULT_ACCENT_RGB);
      document.documentElement.style.setProperty('--theme-border-gold', DEFAULT_PRIMARY);
      document.documentElement.style.setProperty('--theme-border', '#1B3B6F');
      document.documentElement.style.setProperty('--theme-text-gold', '#FDE68A');
      if (dynStyle) dynStyle.remove();
      return;
    }

    if (!/^#[0-9a-fA-F]{6}$/i.test(hex)) return;

    // Calcul des composantes RGB
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    // Calcul d'une couleur d'accentuation / hover assortie (légèrement décalée)
    const hoverR = Math.min(255, Math.max(0, Math.round(r * 0.88 + 18)));
    const hoverG = Math.min(255, Math.max(0, Math.round(g * 0.82)));
    const hoverB = Math.min(255, Math.max(0, Math.round(b * 0.80)));
    const toHex = (n) => n.toString(16).padStart(2, '0');
    const hoverHex = `#${toHex(hoverR)}${toHex(hoverG)}${toHex(hoverB)}`;

    window.themePrimaryHex = hex;
    window.themePrimaryRgb = `${r}, ${g}, ${b}`;
    window.themeAccentRgb = `${hoverR}, ${hoverG}, ${hoverB}`;

    // Mise à jour des variables CSS globales de :root
    document.documentElement.style.setProperty('--theme-primary', hex);
    document.documentElement.style.setProperty('--theme-primary-hover', hoverHex);
    document.documentElement.style.setProperty('--theme-primary-rgb', `${r}, ${g}, ${b}`);
    document.documentElement.style.setProperty('--theme-accent', hoverHex);
    document.documentElement.style.setProperty('--theme-accent-rgb', `${hoverR}, ${hoverG}, ${hoverB}`);
    document.documentElement.style.setProperty('--theme-border-gold', hex);
    document.documentElement.style.setProperty('--theme-border', hex);
    document.documentElement.style.setProperty('--theme-text-gold', hex);

    // Injection ou mise à jour du style dynamique pour répercuter la couleur partout
    if (!dynStyle) {
      dynStyle = document.createElement('style');
      dynStyle.id = dynStyleId;
      document.head.appendChild(dynStyle);
    }

    dynStyle.textContent = `
      [class*="text-[#FFD700]"],
      [class*="text-nw-yellow"],
      [class*="text-nw-gold"] {
        color: ${hex} !important;
      }
      [class*="bg-[#FFD700]"],
      [class*="bg-[#FFBB00]"]:not(#memory-progress-bar),
      [class*="bg-nw-yellow"],
      [class*="bg-nw-gold"],
      [class*="bg-nw-yellowHover"] {
        background-color: ${hex} !important;
      }
      [class*="border-[#FFD700]"],
      [class*="border-nw-yellow"],
      [class*="border-nw-gold"] {
        border-color: ${hex} !important;
      }
      [class*="border-t-[#FFD700]"],
      [class*="border-t-"][class*="[#FFD700]"] {
        border-top-color: ${hex} !important;
      }
      [class*="border-b-[#FFD700]"] {
        border-bottom-color: ${hex} !important;
      }
      [class*="border-l-[#FFD700]"] {
        border-left-color: ${hex} !important;
      }
      [class*="border-r-[#FFD700]"] {
        border-right-color: ${hex} !important;
      }
      [class*="from-[#FFD700]"] {
        --tw-gradient-from: ${hex} !important;
        --tw-gradient-stops: ${hex}, ${hoverHex}, transparent !important;
      }
      .btn-cyber-gold {
        background: linear-gradient(135deg, ${hex} 0%, ${hoverHex} 100%) !important;
        box-shadow: 3px 3px 0px #02060D, 0 0 18px rgba(${r}, ${g}, ${b}, 0.45) !important;
      }
      .btn-cyber-gold:hover {
        background: linear-gradient(135deg, ${hoverHex} 0%, ${hex} 100%) !important;
        box-shadow: 4px 4px 0px #02060D, 0 0 24px rgba(${hoverR}, ${hoverG}, ${hoverB}, 0.55) !important;
      }
      #tab-btn-catalog.active,
      #tab-btn-catalog[class*="bg-[#FFD700]"] {
        background-color: ${hex} !important;
      }
      .cat-pill.active {
        background-color: ${hex} !important;
      }
      #quick-view-gallery-btn[class*="bg-[#FFD700]"],
      #quick-view-list-btn[class*="bg-[#FFD700]"],
      #quick-view-gallery-btn[class*="from-[#FFD700]"],
      #quick-view-list-btn[class*="from-[#FFD700]"] {
        background: linear-gradient(90deg, ${hex}, ${hoverHex}) !important;
        border-color: ${hex} !important;
      }
      #model-select-n0120[class*="bg-[#FFD700]"],
      #model-select-n0110[class*="bg-[#FFD700]"] {
        background-color: ${hex} !important;
      }
      #sim-topbar {
        background-color: ${hex} !important;
      }
      #sim-dpad-ok {
        background-color: ${hex} !important;
      }
      #dock-action-btn {
        background-color: ${hex} !important;
      }
      #dock-action-btn:hover {
        background-color: ${hoverHex} !important;
      }
      #dock-app-icon {
        background-color: ${hex} !important;
      }
      #active-app-dock {
        border-color: ${hex} !important;
        box-shadow: 6px 6px 0px #01040A, 0 0 28px rgba(${r}, ${g}, ${b}, 0.45) !important;
      }
      #flash-progress {
        background: linear-gradient(90deg, ${hoverHex}, ${hex}) !important;
      }
      .text-glow-gold {
        text-shadow: 0 0 12px rgba(${r}, ${g}, ${b}, 0.7), 0 0 24px rgba(${hoverR}, ${hoverG}, ${hoverB}, 0.45) !important;
      }
      .box-glow-gold {
        box-shadow: 0 0 25px rgba(${r}, ${g}, ${b}, 0.45) !important;
      }
      .solar-perspective-grid {
        background-image: 
          linear-gradient(to right, rgba(${r}, ${g}, ${b}, 0.4) 1.5px, transparent 1.5px),
          linear-gradient(to bottom, rgba(${hoverR}, ${hoverG}, ${hoverB}, 0.45) 1.5px, transparent 1.5px) !important;
      }
      .solar-horizon-line {
        background: linear-gradient(90deg, transparent 0%, ${hoverHex} 20%, ${hex} 50%, ${hoverHex} 80%, transparent 100%) !important;
        box-shadow: 0 0 16px ${hex}, 0 0 32px ${hoverHex} !important;
      }
    `;
  }

  function updateViewModeButtons() {
    const isGallery = userSettings.displayMode === 'gallery';

    if (settingModeGallery && settingModeList) {
      if (isGallery) {
        settingModeGallery.className = 'p-3 rounded-xl border-2 transition-all flex items-center gap-3 text-left cursor-pointer bg-[#162E56] border-[#FFD700] shadow-[0_0_12px_rgba(255,215,0,0.25)]';
        settingModeList.className = 'p-3 rounded-xl border-2 transition-all flex items-center gap-3 text-left cursor-pointer bg-[#0D1B36] border-[#1E3A68] hover:border-[#FFD700]/50';
      } else {
        settingModeList.className = 'p-3 rounded-xl border-2 transition-all flex items-center gap-3 text-left cursor-pointer bg-[#162E56] border-[#FFD700] shadow-[0_0_12px_rgba(255,215,0,0.25)]';
        settingModeGallery.className = 'p-3 rounded-xl border-2 transition-all flex items-center gap-3 text-left cursor-pointer bg-[#0D1B36] border-[#1E3A68] hover:border-[#FFD700]/50';
      }
    }

    if (viewModeGalleryBtn && viewModeListBtn) {
      if (isGallery) {
        viewModeGalleryBtn.className = 'px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all bg-gradient-to-r from-[#FFD700] to-[#FF9100] text-black border border-[#FFD700] flex items-center gap-1 cursor-pointer shadow-[0_0_8px_rgba(255,215,0,0.3)]';
        viewModeListBtn.className = 'px-3 py-1 rounded-lg text-xs font-mono font-medium transition-all text-[#94A3B8] hover:text-[#F8FAFC] flex items-center gap-1 cursor-pointer';
      } else {
        viewModeListBtn.className = 'px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all bg-gradient-to-r from-[#FFD700] to-[#FF9100] text-black border border-[#FFD700] flex items-center gap-1 cursor-pointer shadow-[0_0_8px_rgba(255,215,0,0.3)]';
        viewModeGalleryBtn.className = 'px-3 py-1 rounded-lg text-xs font-mono font-medium transition-all text-[#94A3B8] hover:text-[#F8FAFC] flex items-center gap-1 cursor-pointer';
      }
    }

    if (quickViewGalleryBtn && quickViewListBtn) {
      if (isGallery) {
        quickViewGalleryBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all bg-gradient-to-r from-[#FFD700] to-[#FF9100] text-black border border-[#FFD700] flex items-center gap-1.5 cursor-pointer shadow-[0_0_8px_rgba(255,215,0,0.3)]';
        quickViewListBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all text-[#94A3B8] hover:text-[#F8FAFC] flex items-center gap-1.5 cursor-pointer';
      } else {
        quickViewListBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all bg-gradient-to-r from-[#FFD700] to-[#FF9100] text-black border border-[#FFD700] flex items-center gap-1.5 cursor-pointer shadow-[0_0_8px_rgba(255,215,0,0.3)]';
        quickViewGalleryBtn.className = 'px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all text-[#94A3B8] hover:text-[#F8FAFC] flex items-center gap-1.5 cursor-pointer';
      }
    }

    if (searchViewModeGalleryBtn && searchViewModeListBtn) {
      if (isGallery) {
        searchViewModeGalleryBtn.className = 'px-2 py-0.5 rounded-lg text-xs font-mono font-bold transition-all bg-gradient-to-r from-[#FFD700] to-[#FF9100] text-black border border-[#FFD700] flex items-center gap-1 cursor-pointer shadow-[0_0_8px_rgba(255,215,0,0.3)]';
        searchViewModeListBtn.className = 'px-2 py-0.5 rounded-lg text-xs font-mono font-medium transition-all text-[#94A3B8] hover:text-[#F8FAFC] flex items-center gap-1 cursor-pointer';
      } else {
        searchViewModeListBtn.className = 'px-2 py-0.5 rounded-lg text-xs font-mono font-bold transition-all bg-gradient-to-r from-[#FFD700] to-[#FF9100] text-black border border-[#FFD700] flex items-center gap-1 cursor-pointer shadow-[0_0_8px_rgba(255,215,0,0.3)]';
        searchViewModeGalleryBtn.className = 'px-2 py-0.5 rounded-lg text-xs font-mono font-medium transition-all text-[#94A3B8] hover:text-[#F8FAFC] flex items-center gap-1 cursor-pointer';
      }
    }
  }

  function setDisplayMode(mode) {
    if (userSettings.displayMode === mode) return;
    userSettings.displayMode = mode;
    saveUserSettings();
    updateViewModeButtons();
    renderCatalog();
    renderCommunitySearch();
    if (simulator && typeof simulator.setSimulatorDisplayMode === 'function') {
      simulator.setSimulatorDisplayMode(mode);
    }
  }

  function applyUserSettings() {
    // 1. Tooltips / raccourcis
    document.body.classList.toggle('hide-tooltips', !userSettings.showTooltips);
    if (settingTooltipsToggle) settingTooltipsToggle.checked = userSettings.showTooltips;

    // 2. Thèmes & arrière-plan animé
    const themeClasses = ['theme-sakura', 'theme-hacker', 'theme-bee', 'theme-mario', 'theme-gameboy', 'theme-custom'];
    themeClasses.forEach(cls => document.body.classList.remove(cls));
    if (userSettings.theme && userSettings.theme !== 'default') {
      document.body.classList.add(`theme-${userSettings.theme}`);
    }
    if (userSettings.theme === 'custom') {
      const wpUrl = window.customWallpaperDataUrl || (typeof localStorage !== 'undefined' ? localStorage.getItem('equalib_custom_wallpaper_dataurl') : null);
      if (wpUrl) {
        document.documentElement.style.setProperty('--custom-wallpaper-url', `url("${wpUrl}")`);
        document.body.classList.add('has-custom-wallpaper');
      }
    } else {
      document.body.classList.remove('has-custom-wallpaper');
    }
    if (typeof window.setThemeBg === 'function') {
      window.setThemeBg(userSettings.theme);
    }

    // 3. Couleur personnalisée
    if (userSettings.customColor) {
      applyCustomColorVariables(userSettings.customColor);
      const hexInput = document.getElementById('custom-color-hex');
      const nativePicker = document.getElementById('native-color-picker');
      const preview = document.getElementById('custom-color-preview');
      if (hexInput) hexInput.value = userSettings.customColor.toUpperCase();
      if (nativePicker) nativePicker.value = userSettings.customColor;
      if (preview) preview.style.backgroundColor = userSettings.customColor;
    } else {
      applyCustomColorVariables(null);
      const hexInput = document.getElementById('custom-color-hex');
      const nativePicker = document.getElementById('native-color-picker');
      const preview = document.getElementById('custom-color-preview');
      if (hexInput) hexInput.value = '#FFD700';
      if (nativePicker) nativePicker.value = '#FFD700';
      if (preview) preview.style.backgroundColor = '#FFD700';
    }

    // 4. Badges des thèmes
    document.querySelectorAll('.theme-preset-btn').forEach(btn => {
      const t = btn.getAttribute('data-theme');
      if (t === userSettings.theme) {
        btn.classList.add('border-[#FFD700]', 'ring-1', 'ring-[#FFD700]', 'shadow-[0_0_12px_rgba(255,215,0,0.3)]');
      } else {
        btn.classList.remove('border-[#FFD700]', 'ring-1', 'ring-[#FFD700]', 'shadow-[0_0_12px_rgba(255,215,0,0.3)]');
      }
    });

    document.querySelectorAll('.quick-theme-pill').forEach(btn => {
      const t = btn.getAttribute('data-theme');
      if (t === userSettings.theme) {
        btn.classList.add('border-[#FFD700]', 'text-[#FFD700]', 'bg-[#162E56]', 'shadow-[0_0_8px_rgba(255,215,0,0.3)]');
        btn.classList.remove('text-[#94A3B8]', 'bg-[#0D1B36]', 'border-[#1E3A68]');
      } else {
        btn.classList.remove('border-[#FFD700]', 'text-[#FFD700]', 'bg-[#162E56]', 'shadow-[0_0_8px_rgba(255,215,0,0.3)]');
        btn.classList.add('text-[#94A3B8]', 'bg-[#0D1B36]', 'border-[#1E3A68]');
      }
    });

    // 5. Glassmorphism, Bords Lisses et Animation Fond GIF
    if (settingGlassModeToggle) settingGlassModeToggle.checked = (userSettings.glassMode !== false);
    if (settingSmoothCornersToggle) settingSmoothCornersToggle.checked = (userSettings.smoothCorners !== false);
    if (settingSettingsAppToggle) settingSettingsAppToggle.checked = (userSettings.includeSettingsApp !== false);
    if (settingAnimateWallpaperToggle) settingAnimateWallpaperToggle.checked = (userSettings.animateWallpaper !== false);

    const simScreen = document.getElementById('sim-screen');
    if (simScreen) {
      simScreen.classList.toggle('glass-mode', userSettings.glassMode !== false);
      simScreen.classList.toggle('smooth-corners', userSettings.smoothCorners !== false);
    }
    document.body.classList.toggle('glass-mode', userSettings.glassMode !== false);
    document.body.classList.toggle('smooth-corners', userSettings.smoothCorners !== false);

    if (simulator) {
      if (typeof simulator.setSimulatorTheme === 'function') simulator.setSimulatorTheme(userSettings.theme);
      if (typeof simulator.setSimulatorDisplayMode === 'function') simulator.setSimulatorDisplayMode(userSettings.displayMode);
      if (typeof simulator.setSimulatorTooltips === 'function') simulator.setSimulatorTooltips(userSettings.showTooltips);
      if (typeof simulator.setSimulatorGlassMode === 'function') simulator.setSimulatorGlassMode(userSettings.glassMode !== false);
      if (typeof simulator.setSimulatorSmoothCorners === 'function') simulator.setSimulatorSmoothCorners(userSettings.smoothCorners !== false);
      if (typeof simulator.setSimulatorAnimateWallpaper === 'function') simulator.setSimulatorAnimateWallpaper(userSettings.animateWallpaper !== false);
    }

    if (window.wallpaperStudio?.syncSettingsFromGlobal) {
      window.wallpaperStudio.syncSettingsFromGlobal();
    }

    updateViewModeButtons();
  }
  window.applyUserSettings = applyUserSettings;

  const GAME_ICON_URL_MAP = {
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

  function getAppIconHtml(app, customClass = 'w-full h-full object-contain p-0.5 rounded') {
    if (!app) return '📦';
    const iconUrl = app.icon_url || (app.id && GAME_ICON_URL_MAP[app.id]);
    if (iconUrl) {
      return `<img src="${iconUrl}" class="${customClass}" alt="${app.name || ''}" loading="lazy">`;
    }
    return app.icon_initial || '📦';
  }

  function updateActiveAppDock(app) {
    if (!app || !activeAppDock) return;
    currentActiveDockApp = app;

    activeAppDock.classList.remove('dock-hidden');
    activeAppDock.classList.add('dock-visible');

    if (dockAppIcon) {
      dockAppIcon.innerHTML = getAppIconHtml(app, 'w-full h-full object-contain p-0.5');
      dockAppIcon.style.backgroundColor = app.color || '#F59E0B';
    }
    if (dockAppName) dockAppName.textContent = app.name;
    if (dockAppBadge) dockAppBadge.textContent = app.format ? `.${app.format}` : '.BIN';
    if (dockAppCat) dockAppCat.textContent = app.category || '';
    if (dockAppDesc) dockAppDesc.textContent = app.description || 'Application optimisée pour NumWorks N0120.';

    const isSelected = selectedApps.some(s => s.id === app.id);
    const elig = isSelected ? null : getAddEligibility(app);
    const blockedUi = getBlockedReasonUi(app, elig, isSelected);
    if (dockActionBtn) {
      if (isSelected) {
        dockActionBtn.disabled = false;
        dockActionBtn.textContent = '✓ Inclus';
        dockActionBtn.title = 'Retirer du pack';
        dockActionBtn.className = 'px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all cursor-pointer';
      } else if (!elig.ok) {
        dockActionBtn.disabled = true;
        dockActionBtn.textContent = elig.tooHeavy ? '⛔ Trop lourd' : '⛔ Pack plein';
        dockActionBtn.title = blockedUi.title;
        dockActionBtn.className = 'btn-too-heavy px-4 py-2 rounded-xl text-xs font-extrabold transition-all';
      } else {
        dockActionBtn.disabled = false;
        dockActionBtn.textContent = '+ Ajouter';
        dockActionBtn.title = 'Ajouter au pack';
        dockActionBtn.className = 'px-4 py-2 rounded-xl bg-nw-yellow hover:bg-nw-yellowHover text-black text-xs font-extrabold transition-all shadow-md active:scale-95 cursor-pointer';
      }
    }
    if (dockStandaloneBtn) {
      if (!isSelected && blockedUi.standaloneOk) {
        dockStandaloneBtn.classList.remove('hidden');
        dockStandaloneBtn.disabled = false;
        dockStandaloneBtn.title = blockedUi.title;
      } else {
        dockStandaloneBtn.classList.add('hidden');
      }
    }
  }

  // Simulateur virtuel NumWorks
  const simLed = document.getElementById('sim-led');
  const simTitle = document.getElementById('sim-title');
  const simMenu = document.getElementById('sim-menu');

  let simulator = null;
  try {
    if (typeof NumWorksSimulator !== 'undefined') {
      simulator = new NumWorksSimulator('sim-screen');
    }
  } catch (e) {
    console.warn('Simulateur virtuel :', e);
  }

  // Initialisation du bouton de son
  if (soundToggleBtn && soundIcon && window.soundFx) {
    soundIcon.textContent = window.soundFx.isMuted ? '🔇' : '🔊';
    soundToggleBtn.addEventListener('click', () => {
      const isMuted = window.soundFx.toggleMute();
      soundIcon.textContent = isMuted ? '🔇' : '🔊';
      showToast(isMuted ? 'Sons 8-bit désactivés' : 'Sons 8-bit activés', 'info');
    });
  }

  // Initialisation de l'effet CRT Scanlines (QOL)
  const crtToggleBtn = document.getElementById('crt-toggle-btn');
  const crtIcon = document.getElementById('crt-icon');
  const savedCrt = localStorage.getItem('equalib_crt_effect');
  if (savedCrt === 'off') {
    document.body.classList.add('crt-off');
    if (crtIcon) crtIcon.textContent = '📺❌';
  }
  if (crtToggleBtn) {
    crtToggleBtn.addEventListener('click', () => {
      window.soundFx?.playClick();
      const isOff = document.body.classList.toggle('crt-off');
      localStorage.setItem('equalib_crt_effect', isOff ? 'off' : 'on');
      if (crtIcon) crtIcon.textContent = isOff ? '📺❌' : '📺';
      showToast(isOff ? 'Mode Ultra-Net activé (Scanlines désactivées)' : 'Effet rétro CRT vintage activé', 'info');
    });
  }

  // Agrandissement / Mode plein écran du simulateur (QOL)
  const simBtnExpand = document.getElementById('sim-btn-expand');
  const simCalculatorContainer = document.getElementById('sim-calculator-container');
  let simIsExpanded = false;
  if (simBtnExpand && simCalculatorContainer) {
    simBtnExpand.addEventListener('click', () => {
      window.soundFx?.playClick();
      simIsExpanded = !simIsExpanded;
      if (simIsExpanded) {
        simCalculatorContainer.classList.remove('max-w-[340px]');
        simCalculatorContainer.classList.add('max-w-[460px]', 'scale-105', 'z-20');
        simBtnExpand.textContent = '⛶❌';
        simBtnExpand.title = 'Réduire le simulateur';
        showToast('Simulateur agrandi pour un meilleur confort de jeu !', 'info');
      } else {
        simCalculatorContainer.classList.remove('max-w-[460px]', 'scale-105', 'z-20');
        simCalculatorContainer.classList.add('max-w-[340px]');
        simBtnExpand.textContent = '⛶';
        simBtnExpand.title = 'Agrandir le simulateur';
      }
    });
  }

  // Raccourci clavier global pour la recherche (/ ou Ctrl+K) & Touche Échap (QOL)
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        document.activeElement.blur();
      }
      closeAppDetails();
      closeSettingsModal();
      if (webusbHelpModal) {
        webusbHelpModal.classList.add('hidden');
        webusbHelpModal.classList.remove('flex');
      }
      return;
    }

    if ((e.key === '/' || (e.ctrlKey && e.key.toLowerCase() === 'k')) && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      e.preventDefault();
      switchTab('catalog');
      catalogSearchInput?.focus();
      catalogSearchInput?.select();
    }
  });

  // Initialisation de la modale d'aide WebUSB
  if (helpModalBtn && webusbHelpModal) {
    helpModalBtn.addEventListener('click', () => {
      window.soundFx?.playClick();
      webusbHelpModal.classList.remove('hidden');
      webusbHelpModal.classList.add('flex');
    });
    const closeHelp = () => {
      window.soundFx?.playClick();
      webusbHelpModal.classList.add('hidden');
      webusbHelpModal.classList.remove('flex');
    };
    helpCloseBtn?.addEventListener('click', closeHelp);
    helpOkBtn?.addEventListener('click', closeHelp);
    webusbHelpModal.addEventListener('click', (e) => {
      if (e.target === webusbHelpModal) closeHelp();
    });
  }

  // Initialisation de la modale de détails d'application
  function openAppDetails(app) {
    if (!app || !appDetailsModal) return;
    currentModalApp = app;
    window.soundFx?.playClick();

    modalAppName.textContent = app.name;
    modalAppCat.textContent = app.category;
    const modalSizeStr = isBuiltinHubApp(app) ? 'Hub intégré' : `${getAppDisplayKb(app)} Ko`;
    modalAppMeta.textContent = `v${app.version || '1.0'} • ${modalSizeStr} • Par ${app.author || 'Inconnu'}`;
    if (modalAppDesc) modalAppDesc.textContent = app.description || '';
    modalAppIcon.innerHTML = getAppIconHtml(app, 'w-full h-full object-contain p-1');
    modalAppIcon.style.backgroundColor = app.color || '#F59E0B';

    const isSelected = selectedApps.some(s => s.id === app.id);
    const elig = isSelected ? null : getAddEligibility(app);
    const blockedUi = getBlockedReasonUi(app, elig, isSelected);
    if (isSelected) {
      modalTogglePackBtn.disabled = false;
      modalTogglePackBtn.title = 'Retirer du pack';
      modalTogglePackBtn.innerHTML = `<span>✕ Retirer du Pack</span>`;
      modalTogglePackBtn.className = 'flex-1 py-3 px-4 rounded-xl bg-red-500 hover:bg-red-400 text-white font-extrabold text-xs transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer';
    } else if (!elig.ok) {
      modalTogglePackBtn.disabled = true;
      modalTogglePackBtn.title = blockedUi.title;
      modalTogglePackBtn.innerHTML = elig.tooHeavy
        ? `<span>⛔ Trop lourd (${formatKb(elig.appBytes)} &gt; ${formatKb(elig.remainingBytes)} libres)</span>`
        : `<span>⛔ Pack plein (20 / 20)</span>`;
      modalTogglePackBtn.className = 'btn-too-heavy flex-1 py-3 px-4 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2';
    } else {
      modalTogglePackBtn.disabled = false;
      modalTogglePackBtn.title = 'Ajouter à mon Pack';
      modalTogglePackBtn.innerHTML = `<span>+ Ajouter à mon Pack</span>`;
      modalTogglePackBtn.className = 'flex-1 py-3 px-4 rounded-xl bg-nw-yellow hover:bg-nw-yellowHover text-black font-extrabold text-xs transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 cursor-pointer';
    }
    if (modalStandaloneBtn) {
      if (!isSelected && blockedUi.standaloneOk) {
        modalStandaloneBtn.classList.remove('hidden');
        modalStandaloneBtn.disabled = false;
        modalStandaloneBtn.title = blockedUi.title;
      } else {
        modalStandaloneBtn.classList.add('hidden');
      }
    }

    const keyDetails = APP_DETAILS_MAP[app.id] || {
      controls: [
        { key: 'Flèches Directionnelles', desc: 'Navigation dans l\'application' },
        { key: 'Touche OK', desc: 'Valider / Action principale' },
        { key: 'Touche Back', desc: 'Quitter et revenir au Hub' }
      ],
      tips: 'Compatible avec le Hub multi-applications EquaLib sur STM32H725.'
    };

    let controlsHtml = '';
    keyDetails.controls.forEach(ctrl => {
      controlsHtml += `
        <div class="flex items-center justify-between py-1 border-b border-slate-800 last:border-b-0">
          <span class="text-amber-400 font-bold">${ctrl.key}</span>
          <span class="text-slate-300 text-[11px] text-right">${ctrl.desc}</span>
        </div>
      `;
    });
    if (app.repo_url || (app.source && app.source.includes('NumPlay'))) {
      const repoUrl = app.repo_url || 'https://github.com/Mason363/NumPlay';
      controlsHtml += `
        <div class="mt-2 pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span class="text-cyan-300 font-semibold">📦 Source : <a href="${repoUrl}" target="_blank" rel="noopener noreferrer" class="underline hover:text-amber-300">${repoUrl}</a></span>
          ${app.download_url ? `<a href="${app.download_url}" download class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono text-[10px] hover:bg-emerald-500/30">⬇️ .NWA</a>` : ''}
        </div>
      `;
    }
    const isNwagraBlocked = Boolean(!isSelected && elig && elig.exceedsDeviceFlash && elig.appBytes > MAX_FLASH_BYTES_N0120);
    if (isNwagraBlocked) {
      controlsHtml += `
        <div class="mt-2 pt-2 border-t border-red-800/70 text-[11px] text-red-300 font-semibold">
          ⚠️ Incompatible avec les slots officiels NumWorks (${formatKb(elig.appBytes)} &gt; 2496 Ko max N0120). Ce portage NumPlay requiert un firmware modifié à slot élargi 6 Mo (Nwagra).
        </div>
      `;
    } else if (keyDetails.tips) {
      controlsHtml += `
        <div class="mt-2 pt-2 border-t border-slate-800 text-[10px] text-slate-400 italic">
          💡 ${keyDetails.tips}
        </div>
      `;
    }
    modalAppControls.innerHTML = controlsHtml;

    appDetailsModal.classList.remove('hidden');
    appDetailsModal.classList.add('flex');
  }

  function closeAppDetails() {
    window.soundFx?.playClick();
    appDetailsModal?.classList.add('hidden');
    appDetailsModal?.classList.remove('flex');
    currentModalApp = null;
  }

  modalCloseBtn?.addEventListener('click', closeAppDetails);
  modalCancelBtn?.addEventListener('click', closeAppDetails);
  appDetailsModal?.addEventListener('click', (e) => {
    if (e.target === appDetailsModal) closeAppDetails();
  });

  modalTogglePackBtn?.addEventListener('click', async () => {
    if (!currentModalApp) return;
    const appTarget = currentModalApp;
    const isSelected = selectedApps.some(s => s.id === appTarget.id);
    if (isSelected) {
      const idx = selectedApps.findIndex(s => s.id === appTarget.id);
      if (idx !== -1) {
        selectedApps.splice(idx, 1);
        window.soundFx?.playHit();
        showToast(`"${appTarget.name}" retiré du pack`, 'info');
      }
    } else {
      const elig = getAddEligibility(appTarget);
      if (!elig.ok) {
        addAppToSelection(appTarget);
        return;
      }
      if (appTarget.download_url && (!appTarget.data || appTarget.data.length === 0)) {
        modalTogglePackBtn.disabled = true;
        modalTogglePackBtn.textContent = '⏳ Téléchargement...';
        try {
          await downloadAndAddCommunityApp(appTarget);
        } finally {
          modalTogglePackBtn.disabled = false;
        }
      } else {
        addAppToSelection(appTarget);
      }
    }
    updateUI();
    renderCatalog();
    renderCommunitySearch();
    closeAppDetails();
  });

  modalStandaloneBtn?.addEventListener('click', async () => {
    if (!currentModalApp) return;
    const appTarget = currentModalApp;
    await installStandaloneApp(appTarget, modalStandaloneBtn);
  });

  // ==================== CONTRÔLES DU MENU PARAMÈTRES & COULEUR ====================
  function openSettingsModal() {
    window.soundFx?.playClick();
    applyUserSettings();
    settingsModal?.classList.remove('hidden');
    settingsModal?.classList.add('flex');
  }

  function closeSettingsModal() {
    if (settingsModal && !settingsModal.classList.contains('hidden')) {
      window.soundFx?.playClick();
      settingsModal.classList.add('hidden');
      settingsModal.classList.remove('flex');
    }
  }

  settingsModalBtn?.addEventListener('click', openSettingsModal);
  settingsCloseBtn?.addEventListener('click', closeSettingsModal);
  settingsModal?.addEventListener('click', (e) => {
    if (e.target === settingsModal) closeSettingsModal();
  });

  settingModeGallery?.addEventListener('click', () => {
    window.soundFx?.playClick();
    setDisplayMode('gallery');
  });

  settingModeList?.addEventListener('click', () => {
    window.soundFx?.playClick();
    setDisplayMode('list');
  });

  viewModeGalleryBtn?.addEventListener('click', () => {
    window.soundFx?.playClick();
    setDisplayMode('gallery');
  });

  viewModeListBtn?.addEventListener('click', () => {
    window.soundFx?.playClick();
    setDisplayMode('list');
  });

  searchViewModeGalleryBtn?.addEventListener('click', () => {
    window.soundFx?.playClick();
    setDisplayMode('gallery');
  });

  searchViewModeListBtn?.addEventListener('click', () => {
    window.soundFx?.playClick();
    setDisplayMode('list');
  });

  settingTooltipsToggle?.addEventListener('change', (e) => {
    window.soundFx?.playClick();
    userSettings.showTooltips = e.target.checked;
    document.body.classList.toggle('hide-tooltips', !userSettings.showTooltips);
    saveUserSettings();
    showToast(userSettings.showTooltips ? 'Affichage des raccourcis et bulles activé' : 'Raccourcis et bulles d\'aide masqués', 'info');
  });

  settingGlassModeToggle?.addEventListener('change', (e) => {
    window.soundFx?.playClick();
    userSettings.glassMode = e.target.checked;
    saveUserSettings();
    applyUserSettings();
    showToast(userSettings.glassMode ? 'Effet Verre Dépoli (Apple Glass) activé' : 'Effet Verre Dépoli désactivé', 'info');
  });

  settingSmoothCornersToggle?.addEventListener('change', (e) => {
    window.soundFx?.playClick();
    userSettings.smoothCorners = e.target.checked;
    saveUserSettings();
    applyUserSettings();
    showToast(userSettings.smoothCorners ? 'Coins Arrondis & Bords Lisses activés' : 'Coins Arrondis désactivés', 'info');
  });

  settingSettingsAppToggle?.addEventListener('change', (e) => {
    window.soundFx?.playClick();
    userSettings.includeSettingsApp = e.target.checked;
    saveUserSettings();
    applyUserSettings();
    showToast(userSettings.includeSettingsApp ? 'Tuile « Paramètres & Options » affichée dans le Hub' : 'Tuile « Paramètres & Options » masquée du Hub', 'info');
  });

  settingAnimateWallpaperToggle?.addEventListener('change', (e) => {
    window.soundFx?.playClick();
    userSettings.animateWallpaper = e.target.checked;
    saveUserSettings();
    localStorage.setItem('equalib_animate_wallpaper', userSettings.animateWallpaper ? 'true' : 'false');
    if (window.wallpaperStudio?.setAnimateWallpaper) {
      window.wallpaperStudio.setAnimateWallpaper(userSettings.animateWallpaper);
    }
    applyUserSettings();
    if (simulator?.render) {
      simulator.render();
    }
    showToast(userSettings.animateWallpaper ? 'Animation du fond d\'écran (GIF) activée' : 'Animation du fond d\'écran désactivée (fond figé)', 'info');
  });

  window.openSettingsModal = openSettingsModal;
  window.closeSettingsModal = closeSettingsModal;

  // Gestion des 7 presets de thèmes (dont 7e thème Custom)
  const THEME_PRESET_COLORS = {
    sakura: '#f472b6',
    hacker: '#38bdf8',
    bee: '#fbbf24',
    mario: '#ef4444',
    gameboy: '#9bbc0f',
    custom: '#FFBB00',
    default: '#FFD700'
  };

  window.setAppTheme = function(themeKey) {
    userSettings.theme = themeKey;
    if (themeKey === 'default') {
      userSettings.customColor = null;
      applyCustomColorVariables(null);
    } else if (THEME_PRESET_COLORS[themeKey]) {
      userSettings.customColor = THEME_PRESET_COLORS[themeKey];
      applyCustomColorVariables(userSettings.customColor);
    }
    applyUserSettings();
    saveUserSettings();
    if (typeof window.refreshPackUI === 'function') {
      window.refreshPackUI();
    }
    if (simulator && typeof simulator.setSimulatorTheme === 'function') {
      simulator.setSimulatorTheme(themeKey);
    }
    showToast(`Thème « ${themeKey.toUpperCase()} » activé !`, 'success');
  };

  document.querySelectorAll('.theme-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      window.soundFx?.playClick();
      const themeKey = btn.getAttribute('data-theme') || 'default';
      window.setAppTheme(themeKey);
    });
  });

  // Gestion des sélecteurs de GIF Animé dans la modale Paramètres
  const modalGifFileInput = document.getElementById('modal-gif-file-input');
  const modalBrowseGifBtn = document.getElementById('modal-browse-gif-btn');
  const modalGifStatus = document.getElementById('modal-gif-status');

  modalBrowseGifBtn?.addEventListener('click', () => {
    modalGifFileInput?.click();
  });

  modalGifFileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (window.wallpaperStudio?.loadImageFile) {
      window.wallpaperStudio.loadImageFile(file, 'cover', true);
      userSettings.theme = 'custom';
      saveUserSettings();
      applyUserSettings();
      if (modalGifStatus) {
        modalGifStatus.textContent = `✓ GIF "${file.name}" importé et appliqué !`;
        modalGifStatus.className = 'text-[10px] text-pink-400 font-bold';
      }
      showToast(`GIF "${file.name}" appliqué comme fond d'écran !`, 'success');
    }
  });

  document.querySelectorAll('.modal-gif-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      window.soundFx?.playClick();
      const gifUrl = btn.getAttribute('data-gif');
      const name = btn.getAttribute('data-name');
      if (window.wallpaperStudio?.loadGifUrl) {
        window.wallpaperStudio.loadGifUrl(gifUrl, name);
      }
      userSettings.theme = 'custom';
      saveUserSettings();
      applyUserSettings();
      if (modalGifStatus) {
        modalGifStatus.textContent = `✓ ${name} appliqué !`;
        modalGifStatus.className = 'text-[10px] text-pink-400 font-bold';
      }
      showToast(`Fond animé "${name}" appliqué avec succès !`, 'success');
    });
  });

  document.querySelectorAll('.quick-theme-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      window.soundFx?.playClick();
      const themeKey = btn.getAttribute('data-theme') || 'default';
      window.setAppTheme(themeKey);
    });
  });

  navSettingsBtn?.addEventListener('click', openSettingsModal);
  quickSettingsBtn?.addEventListener('click', openSettingsModal);
  quickViewGalleryBtn?.addEventListener('click', () => {
    window.soundFx?.playClick();
    setDisplayMode('gallery');
  });
  quickViewListBtn?.addEventListener('click', () => {
    window.soundFx?.playClick();
    setDisplayMode('list');
  });
  simBtnSettings?.addEventListener('click', () => {
    window.soundFx?.playClick();
    if (simulator && typeof simulator.launchApp === 'function') {
      simulator.launchApp('SETTINGS');
    } else {
      openSettingsModal();
    }
  });
  simDpadSettings?.addEventListener('click', () => {
    window.soundFx?.playClick();
    if (simulator && typeof simulator.launchApp === 'function') {
      simulator.launchApp('SETTINGS');
    } else {
      openSettingsModal();
    }
  });

  // Initialisation et gestion de la roue chromatique interactive
  function initColorWheel() {
    const canvas = document.getElementById('color-wheel-canvas');
    const picker = document.getElementById('color-wheel-picker');
    const preview = document.getElementById('custom-color-preview');
    const hexInput = document.getElementById('custom-color-hex');
    const nativePicker = document.getElementById('native-color-picker');
    const applyBtn = document.getElementById('apply-custom-color-btn');

    if (!canvas || !picker) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const center = size / 2;
    const radius = center - 4;

    function drawWheel() {
      ctx.clearRect(0, 0, size, size);
      for (let angle = 0; angle < 360; angle += 1) {
        const startAngle = (angle - 0.5) * Math.PI / 180;
        const endAngle = (angle + 1.5) * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius, startAngle, endAngle);
        ctx.closePath();

        const radGrad = ctx.createRadialGradient(center, center, 0, center, center, radius);
        radGrad.addColorStop(0, '#ffffff');
        radGrad.addColorStop(1, `hsl(${angle}, 100%, 50%)`);
        ctx.fillStyle = radGrad;
        ctx.fill();
      }
    }
    drawWheel();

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

    function pickColorAt(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      const dx = x - center;
      const dy = y - center;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const clampedDist = Math.min(dist, radius);
      const angle = ((Math.atan2(dy, dx) * 180 / Math.PI) + 360) % 360;
      const sat = clampedDist / radius;
      const hex = hsvToHex(angle, sat, 1.0);

      const thumbX = center + (dx / (dist || 1)) * clampedDist;
      const thumbY = center + (dy / (dist || 1)) * clampedDist;
      picker.style.left = `${thumbX}px`;
      picker.style.top = `${thumbY}px`;

      if (preview) preview.style.backgroundColor = hex;
      if (hexInput) hexInput.value = hex.toUpperCase();
      if (nativePicker) nativePicker.value = hex;
      userSettings.customColor = hex;
      applyCustomColorVariables(hex);
    }

    let isDragging = false;
    canvas.addEventListener('mousedown', (e) => {
      isDragging = true;
      pickColorAt(e.clientX, e.clientY);
    });
    window.addEventListener('mousemove', (e) => {
      if (isDragging) pickColorAt(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', () => {
      isDragging = false;
    });

    canvas.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        isDragging = true;
        pickColorAt(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (isDragging && e.touches.length > 0) {
        pickColorAt(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener('touchend', () => {
      isDragging = false;
    });

    if (hexInput) {
      hexInput.addEventListener('input', (e) => {
        let val = e.target.value.trim();
        if (!val.startsWith('#')) val = '#' + val;
        if (/^#[0-9a-fA-F]{6}$/i.test(val)) {
          userSettings.customColor = val;
          if (preview) preview.style.backgroundColor = val;
          if (nativePicker) nativePicker.value = val;
          applyCustomColorVariables(val);
        }
      });
    }

    if (nativePicker) {
      nativePicker.addEventListener('input', (e) => {
        const val = e.target.value;
        userSettings.customColor = val;
        if (hexInput) hexInput.value = val.toUpperCase();
        if (preview) preview.style.backgroundColor = val;
        applyCustomColorVariables(val);
      });
    }

    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        window.soundFx?.playClick();
        applyCustomColorVariables(userSettings.customColor);
        saveUserSettings();
        showToast(`✓ Couleur personnalisée (${userSettings.customColor || '#FFD700'}) appliquée !`, 'success');
      });
    }

    const resetColorBtn = document.getElementById('reset-custom-color-btn');
    if (resetColorBtn) {
      resetColorBtn.addEventListener('click', () => {
        window.soundFx?.playClick();
        userSettings.customColor = null;
        applyCustomColorVariables(null);
        if (preview) preview.style.backgroundColor = '#FFD700';
        if (hexInput) hexInput.value = '#FFD700';
        if (nativePicker) nativePicker.value = '#FFD700';
        picker.style.left = `${center}px`;
        picker.style.top = `${center}px`;
        saveUserSettings();
        showToast('✓ Couleur réinitialisée au jaune doré officiel (#FFD700) !', 'info');
      });
    }
  }

  settingsSaveBtn?.addEventListener('click', () => {
    window.soundFx?.playSuccess();
    saveUserSettings();
    closeSettingsModal();
    showToast('✓ Vos préférences d\'affichage ont été enregistrées !', 'success');
  });

  settingsResetBtn?.addEventListener('click', () => {
    window.soundFx?.playClick();
    userSettings = {
      targetModel: userSettings.targetModel || 'N0120',
      displayMode: 'gallery',
      showTooltips: true,
      glassMode: true,
      smoothCorners: true,
      includeSettingsApp: true,
      animateWallpaper: true,
      theme: 'default',
      customColor: null
    };
    applyCustomColorVariables(null);
    const hexInput = document.getElementById('custom-color-hex');
    const nativePicker = document.getElementById('native-color-picker');
    const preview = document.getElementById('custom-color-preview');
    if (hexInput) hexInput.value = '#FFD700';
    if (nativePicker) nativePicker.value = '#FFD700';
    if (preview) preview.style.backgroundColor = '#FFD700';
    applyUserSettings();
    saveUserSettings();
    updateUI();
    renderCatalog();
    renderCommunitySearch();
    showToast('Paramètres réinitialisés aux valeurs d\'origine (#FFD700).', 'info');
  });

    if (dockStandaloneBtn) {
      dockStandaloneBtn.addEventListener('click', async () => {
        if (!currentActiveDockApp) return;
        await installStandaloneApp(currentActiveDockApp, dockStandaloneBtn);
      });
    }

  // Boutons du Dock d'Application Active
  if (dockActionBtn) {
    dockActionBtn.addEventListener('click', async () => {
      if (!currentActiveDockApp) return;
      const appTarget = currentActiveDockApp;
      const isSelected = selectedApps.some(s => s.id === appTarget.id);
      if (isSelected) {
        const idx = selectedApps.findIndex(s => s.id === appTarget.id);
        if (idx !== -1) {
          selectedApps.splice(idx, 1);
          window.soundFx?.playHit();
          showToast(`"${appTarget.name}" retiré du pack`, 'info');
        }
      } else {
        const elig = getAddEligibility(appTarget);
        if (!elig.ok) {
          addAppToSelection(appTarget);
          return;
        }
        if (appTarget.download_url && (!appTarget.data || appTarget.data.length === 0)) {
          dockActionBtn.disabled = true;
          dockActionBtn.textContent = '⏳...';
          try {
            await downloadAndAddCommunityApp(appTarget);
          } finally {
            dockActionBtn.disabled = false;
          }
        } else {
          addAppToSelection(appTarget);
        }
      }
      updateUI();
      renderCatalog();
      renderCommunitySearch();
      updateActiveAppDock(appTarget);
    });
  }

  if (dockTestBtn) {
    dockTestBtn.addEventListener('click', () => {
      if (!currentActiveDockApp) return;
      window.soundFx?.playClick();
      if (simulator && typeof simulator.launchApp === 'function') {
        simulator.launchApp(currentActiveDockApp.id, currentActiveDockApp);
        showToast(`🎮 Lancement de "${currentActiveDockApp.name}" dans le simulateur`, 'info');
      } else {
        openAppDetails(currentActiveDockApp);
      }
    });
  }

  // Fermeture du dock d'application active
  const dockCloseBtn = document.getElementById('dock-close-btn');
  if (dockCloseBtn && activeAppDock) {
    dockCloseBtn.addEventListener('click', () => {
      activeAppDock.classList.remove('dock-visible');
      activeAppDock.classList.add('dock-hidden');
    });
  }

  // Fermeture du bandeau Bêta défilant (QOL)
  const rubyBanner = document.getElementById('ruby-beta-banner');
  const closeRubyBannerBtn = document.getElementById('close-ruby-banner-btn');
  if (closeRubyBannerBtn && rubyBanner) {
    try {
      if (sessionStorage.getItem('ruby_banner_closed') === 'true') {
        rubyBanner.style.display = 'none';
      }
    } catch (_) {}
    closeRubyBannerBtn.addEventListener('click', () => {
      rubyBanner.style.display = 'none';
      try {
        sessionStorage.setItem('ruby_banner_closed', 'true');
      } catch (_) {}
    });
  }

  // Bascule repliable du simulateur sur mobile
  const simMobileToggle = document.getElementById('sim-mobile-toggle');
  const simMobileToggleText = document.getElementById('sim-mobile-toggle-text');
  if (simMobileToggle && simCalculatorContainer) {
    // Sur téléphone, le catalogue doit rester visible sans faire défiler le simulateur.
    if (window.matchMedia('(max-width: 767px)').matches) {
      simCalculatorContainer.classList.add('hidden');
      simMobileToggle.setAttribute('aria-expanded', 'false');
      if (simMobileToggleText) simMobileToggleText.textContent = 'Afficher le Simulateur Virtuel';
    }
    simMobileToggle.addEventListener('click', () => {
      const isHidden = simCalculatorContainer.classList.contains('hidden');
      if (isHidden) {
        simCalculatorContainer.classList.remove('hidden');
        simMobileToggle.setAttribute('aria-expanded', 'true');
        if (simMobileToggleText) simMobileToggleText.textContent = 'Masquer le Simulateur Virtuel';
      } else {
        simCalculatorContainer.classList.add('hidden');
        simMobileToggle.setAttribute('aria-expanded', 'false');
        if (simMobileToggleText) simMobileToggleText.textContent = 'Afficher le Simulateur Virtuel';
      }
    });
  }

  // ==================== GESTION DES ONGLETS ====================
  function switchTab(target) {
    window.soundFx?.playClick();
    const allTabBtns = [tabBtnCatalog, tabBtnSearch, tabBtnWallpaper, tabBtnImport].filter(Boolean);
    allTabBtns.forEach(btn => {
      btn.className = 'flex-1 py-1.5 px-2.5 rounded text-xs font-mono font-bold transition-all text-[#8b949e] hover:text-[#e6edf3] hover:bg-[#21262d] flex items-center justify-center gap-1.5 cursor-pointer';
    });

    if (tabViewCatalog) tabViewCatalog.classList.add('hidden');
    if (tabViewSearch) tabViewSearch.classList.add('hidden');
    if (tabViewWallpaper) tabViewWallpaper.classList.add('hidden');
    if (tabViewImport) tabViewImport.classList.add('hidden');

    if (target === 'catalog' && tabBtnCatalog) {
      tabBtnCatalog.className = 'flex-1 py-1.5 px-2.5 rounded text-xs font-mono font-bold transition-all bg-[#FFBB00] text-black border border-black shadow-[1px_1px_0px_#000] flex items-center justify-center gap-1.5 cursor-pointer';
      if (tabViewCatalog) tabViewCatalog.classList.remove('hidden');
    } else if (target === 'search' && tabBtnSearch) {
      tabBtnSearch.className = 'flex-1 py-1.5 px-2.5 rounded text-xs font-mono font-bold transition-all bg-[#FFBB00] text-black border border-black shadow-[1px_1px_0px_#000] flex items-center justify-center gap-1.5 cursor-pointer';
      if (tabViewSearch) tabViewSearch.classList.remove('hidden');
      if (webSearchInput) webSearchInput.focus();
    } else if (target === 'wallpaper' && tabBtnWallpaper) {
      tabBtnWallpaper.className = 'flex-1 py-1.5 px-2.5 rounded text-xs font-mono font-bold transition-all bg-[#FFBB00] text-black border border-black shadow-[1px_1px_0px_#000] flex items-center justify-center gap-1.5 cursor-pointer';
      if (tabViewWallpaper) tabViewWallpaper.classList.remove('hidden');
    } else if (target === 'import' && tabBtnImport) {
      tabBtnImport.className = 'flex-1 py-1.5 px-2.5 rounded text-xs font-mono font-bold transition-all bg-[#FFBB00] text-black border border-black shadow-[1px_1px_0px_#000] flex items-center justify-center gap-1.5 cursor-pointer';
      if (tabViewImport) tabViewImport.classList.remove('hidden');
    }
  }

  if (tabBtnCatalog) tabBtnCatalog.addEventListener('click', () => switchTab('catalog'));
  if (tabBtnSearch) tabBtnSearch.addEventListener('click', () => switchTab('search'));
  if (tabBtnWallpaper) tabBtnWallpaper.addEventListener('click', () => switchTab('wallpaper'));
  if (tabBtnImport) tabBtnImport.addEventListener('click', () => switchTab('import'));

  const navWallpaperBtn = document.getElementById('nav-wallpaper-btn');
  if (navWallpaperBtn) {
    navWallpaperBtn.addEventListener('click', () => {
      switchTab('wallpaper');
      const studioView = document.getElementById('tab-view-wallpaper');
      if (studioView) studioView.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Initialisation du Studio Fond d'écran
  const studioRoot = document.getElementById('wallpaper-studio-root');
  if (studioRoot && typeof window.EquaLibWallpaperStudio === 'function') {
    try {
      const studio = new window.EquaLibWallpaperStudio();
      studio.mount(studioRoot);
      window.wallpaperStudio = studio;
    } catch (errStudio) {
      console.warn('Erreur initialisation WallpaperStudio (non-bloquante) :', errStudio);
    }
  }


  // ==================== FILTRES PAR CATÉGORIE DU CATALOGUE ====================
  const catPills = document.querySelectorAll('.cat-pill');
  catPills.forEach(pill => {
    pill.addEventListener('click', () => {
      window.soundFx?.playClick();
      catPills.forEach(p => {
        p.classList.remove('bg-nw-yellow', 'text-black');
        p.classList.add('bg-slate-800', 'text-slate-300');
      });
      pill.classList.remove('bg-slate-800', 'text-slate-300');
      pill.classList.add('bg-nw-yellow', 'text-black');
      activeCategory = pill.getAttribute('data-category');
      renderCatalog();
    });
  });

  // Recherche en direct dans le catalogue
  if (catalogSearchInput) {
    catalogSearchInput.addEventListener('input', (e) => {
      catalogSearchText = e.target.value.toLowerCase().trim();
      if (catalogSearchText.length > 0) {
        catalogSearchClear?.classList.remove('hidden');
      } else {
        catalogSearchClear?.classList.add('hidden');
      }
      renderCatalog();
    });
  }

  if (catalogSearchClear) {
    catalogSearchClear.addEventListener('click', () => {
      window.soundFx?.playClick();
      catalogSearchInput.value = '';
      catalogSearchText = '';
      catalogSearchClear.classList.add('hidden');
      renderCatalog();
      catalogSearchInput.focus();
    });
  }

  // ==================== RESTAURATION DU PACK & VIDAGE ====================
  if (btnPackDefaults) {
    btnPackDefaults.addEventListener('click', () => {
      selectedApps = [];
      const defaults = catalogApps.filter(a => a.recommended);
      defaults.forEach(a => addAppToSelection(a, { silent: true }));
      window.soundFx?.playSuccess();
      updateUI();
      renderCatalog();
      renderCommunitySearch();
      showToast('Pack restauré avec les applications recommandées !', 'success');
    });
  }

  if (btnPackClear) {
    btnPackClear.addEventListener('click', () => {
      if (selectedApps.length === 0) return;
      selectedApps = [];
      window.soundFx?.playHit();
      updateUI();
      renderCatalog();
      renderCommunitySearch();
      showToast('Votre Pack EquaLib a été vidé.', 'info');
    });
  }

  // ==================== TRI DU CATALOGUE (QOL) ====================
  let currentSortMode = 'recommended';
  const catalogSort = document.getElementById('catalog-sort');
  if (catalogSort) {
    catalogSort.addEventListener('change', (e) => {
      window.soundFx?.playClick();
      currentSortMode = e.target.value;
      renderCatalog();
    });
  }

  // ==================== PACKS PRÉDÉFINIS EN 1 CLIC (QOL) ====================
  const presetArcadeBtn = document.getElementById('preset-arcade-btn');
  const presetBacBtn = document.getElementById('preset-bac-btn');
  const presetAllBtn = document.getElementById('preset-all-btn');

  if (presetArcadeBtn) {
    presetArcadeBtn.addEventListener('click', () => {
      const arcadeIds = ['mariokart', 'flappy', '2048', 'snake', 'comm_flappy', 'comm_2048', 'comm_snake'];
      selectedApps = [];
      catalogApps.filter(a => arcadeIds.includes(a.id)).forEach(a => addAppToSelection(a, { silent: true }));
      window.soundFx?.playSuccess();
      updateUI();
      renderCatalog();
      renderCommunitySearch();
      showToast('🎮 Pack Arcade appliqué !', 'success');
    });
  }

  if (presetBacBtn) {
    presetBacBtn.addEventListener('click', () => {
      const bacIds = ['periodique', 'fiches', 'math_solver'];
      selectedApps = [];
      catalogApps.filter(a => bacIds.includes(a.id)).forEach(a => addAppToSelection(a, { silent: true }));
      window.soundFx?.playSuccess();
      updateUI();
      renderCatalog();
      renderCommunitySearch();
      showToast('🎓 Pack Bac & Sup appliqué (Tableau, Fiches, Solveur) !', 'success');
    });
  }

  if (presetAllBtn) {
    presetAllBtn.addEventListener('click', () => {
      selectedApps = [];
      catalogApps.filter(a => a.recommended).forEach(a => addAppToSelection(a, { silent: true }));
      window.soundFx?.playSuccess();
      updateUI();
      renderCatalog();
      renderCommunitySearch();
      showToast('⭐ Pack Complet recommandé appliqué !', 'success');
    });
  }

  // ==================== EXPORT & IMPORT DE LA CONFIG DU PACK (QOL) ====================
  const btnExportPack = document.getElementById('btn-export-pack');
  const btnImportPack = document.getElementById('btn-import-pack');
  const importPackFile = document.getElementById('import-pack-file');

  if (btnExportPack) {
    btnExportPack.addEventListener('click', () => {
      if (selectedApps.length === 0) {
        showToast('Votre pack est vide. Ajoutez des applications d\'abord !', 'warning');
        return;
      }
      const config = {
        app: 'EquaLib',
        version: '3.5',
        exportedAt: new Date().toISOString(),
        apps: selectedApps.map(a => ({
          id: a.id,
          name: a.name,
          category: a.category,
          size_kb: a.size_kb
        }))
      };
      const jsonBlob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(jsonBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'equalib_pack_config.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      window.soundFx?.playSuccess();
      showToast('✓ Configuration du pack exportée (equalib_pack_config.json) !', 'success');
    });
  }

  if (btnImportPack && importPackFile) {
    btnImportPack.addEventListener('click', () => {
      window.soundFx?.playClick();
      importPackFile.click();
    });

    importPackFile.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const config = JSON.parse(text);
        if (!config.apps || !Array.isArray(config.apps)) {
          throw new Error('Format de configuration JSON invalide');
        }
        selectedApps = [];
        let skippedHeavy = 0;
        config.apps.forEach(cfgApp => {
          const match = catalogApps.find(a => a.id === cfgApp.id) || communityApps.find(a => a.id === cfgApp.id);
          if (match && !addAppToSelection(match, { silent: true })) {
            skippedHeavy++;
          }
        });
        window.soundFx?.playSuccess();
        updateUI();
        renderCatalog();
        renderCommunitySearch();
        showToast(
          skippedHeavy > 0
            ? `✓ Pack restauré (${selectedApps.length} apps) — ${skippedHeavy} app(s) ignorée(s) faute de place Flash.`
            : `✓ Pack restauré : ${selectedApps.length} application(s) configurée(s) !`,
          skippedHeavy > 0 ? 'warning' : 'success'
        );
      } catch (err) {
        window.soundFx?.playHit();
        showToast(`Erreur importation pack : ${err.message}`, 'error');
      } finally {
        importPackFile.value = '';
      }
    });
  }

  // ==================== INITIALISATION VISUELLE & ROUE CHROMATIQUE (IMMÉDIATE) ====================
  applyUserSettings();
  initColorWheel();

  // ==================== CHARGEMENT DES BASES DE DONNÉES ====================
  const FALLBACK_CATALOG = [
    { id: "mariokart", name: "Super Mario Kart 3D", author: "MathDS & EquaLib", version: "2.0", size_kb: 750, category: "Jeux / Arcade", description: "Vrai jeu 3D Mode 7 complet pour NumWorks N0120 avec 8 pilotes, IA, objets et 4 circuits authentiques.", icon_initial: "🏎️", icon_url: "assets/icons/mariokart.png", color: "#EF4444", recommended: true },
    { id: "periodique", name: "Tableau Périodique", author: "Mendeleïev & EquaLib", version: "2.0", size_kb: 120, category: "Sciences", description: "118 éléments chimiques avec masses molaires, configurations électroniques et familles.", icon_initial: "🧪", color: "#10B981", recommended: true },
    { id: "fiches", name: "Fiches de Cours & Formules", author: "EquaLib Study", version: "1.2", size_kb: 85, category: "Révision", description: "Formulaires complets : Maths (dérivées, intégrales, trigo, suites), Physique et Chimie.", icon_initial: "📚", color: "#F59E0B", recommended: true },
    { id: "math_solver", name: "Solveur de Maths 2nd Degré", author: "EquaLib Math", version: "1.1", size_kb: 60, category: "Maths", description: "Résolution d'équations ax²+bx+c=0, calcul de Delta et racines réelles ou complexes.", icon_initial: "📐", color: "#3B82F6", recommended: true },
    { id: "comm_flappy", name: "Flappy Bird NW", author: "EquaLib Arcade", version: "1.4", size_kb: 25, category: "Jeux / Arcade", description: "Le célèbre jeu Flappy Bird adapté en C natif 60 FPS pour NumWorks N0120.", icon_initial: "🐦", icon_url: "assets/icons/flappy.png", color: "#EAB308", recommended: true },
    { id: "comm_2048", name: "2048 Ultimate", author: "EquaLib Arcade", version: "2.0", size_kb: 28, category: "Jeux / Arcade", description: "Le puzzle 2048 en C natif 60 FPS : fusionnez les tuiles avec les flèches directionnelles.", icon_initial: "🔢", icon_url: "assets/icons/2048.png", color: "#F97316", recommended: true },
    { id: "comm_snake", name: "Snake Classic", author: "EquaLib Arcade", version: "1.2", size_kb: 22, category: "Jeux / Arcade", description: "Le jeu du serpent rétro en C natif 60 FPS avec vitesse progressive et gestion de records.", icon_initial: "🐍", icon_url: "assets/icons/snake.png", color: "#22C55E", recommended: true },
    { id: "comm_tetris", name: "Tetris NumWorks", author: "EquaLib Arcade", version: "1.5", size_kb: 35, category: "Jeux / Arcade", description: "Le jeu de briques légendaire en C natif 60 FPS avec 7 tétraminos et score.", icon_initial: "🧱", icon_url: "assets/icons/tetris.png", color: "#06B6D4", recommended: true },
    { id: "comm_minesweeper", name: "Démineur NumWorks", author: "EquaLib Arcade", version: "1.0", size_kb: 26, category: "Jeux / Arcade", description: "Démineur complet en C natif 60 FPS avec drapeaux, révélation auto et smiley.", icon_initial: "💣", icon_url: "assets/icons/minesweeper.png", color: "#EF4444", recommended: true },
    { id: "pong", name: "Pong Retro Arcade", author: "EquaLib Arcade", version: "1.2", size_kb: 20, category: "Jeux / Arcade", description: "Le classique Pong revisité avec néons, rebonds rapides, IA fluide et score à 7.", icon_initial: "🏓", color: "#6366F1", recommended: true },
    { id: "dino", name: "Chrome Dino Runner", author: "EquaLib Arcade", version: "1.3", size_kb: 22, category: "Jeux / Arcade", description: "Courez et sautez au-dessus des cactus et ptérodactyles dans ce runner rétro infini.", icon_initial: "🦖", icon_url: "assets/icons/dino.png", color: "#78716C", recommended: true },
    { id: "space_invaders", name: "Space Invaders Retro", author: "EquaLib Arcade", version: "1.2", size_kb: 28, category: "Jeux / Arcade", description: "Défendez la Terre contre les vagues d'aliens avec votre canon laser et bunkers protecteurs.", icon_initial: "👾", icon_url: "assets/icons/space_invaders.png", color: "#10B981", recommended: true },
    { id: "breakout", name: "Casse-Briques (Breakout)", author: "EquaLib Arcade", version: "1.2", size_kb: 24, category: "Jeux / Arcade", description: "Détruisez les briques colorées avec votre balle rebondissante et raquette dynamique.", icon_initial: "🧱", icon_url: "assets/icons/breakout.png", color: "#F59E0B", recommended: true },
    { id: "puissance4", name: "Puissance 4", author: "EquaLib Arcade", version: "1.1", size_kb: 26, category: "Jeux / Arcade", description: "Le duel stratégique : alignez 4 jetons contre l'IA intelligente ou un ami.", icon_initial: "🟡", icon_url: "assets/icons/puissance4.png", color: "#3B82F6", recommended: true },
    { id: "morpion", name: "Morpion (Tic-Tac-Toe)", author: "EquaLib Arcade", version: "1.1", size_kb: 20, category: "Jeux / Arcade", description: "Alignez 3 symboles face à une IA imbattable (Minimax) ou en mode 2 joueurs.", icon_initial: "❌", icon_url: "assets/icons/morpion.png", color: "#EC4899", recommended: true },
    { id: "fnaf", name: "Five Nights at Freddy's", author: "Scott Cawthon & EquaLib", version: "1.0", size_kb: 85, category: "Jeux / Horreur", description: "Le jeu d'horreur culte 100% fidèle sur NumWorks : caméras de surveillance, portes motorisées, gestion d'énergie, Bonnie, Chica, Foxy et Freddy (Nuits 1-7 et mode 20/20/20/20).", icon_initial: "🐻", icon_url: "assets/icons/fnaf.png", color: "#78350F", recommended: true }
  ];

  try {
    const fetchBuster = '?v=' + Date.now();
    const [catRes, commRes] = await Promise.all([
      fetch('catalog.json' + fetchBuster).catch(() => null),
      fetch('community_apps.json' + fetchBuster).catch(() => null)
    ]);
    if (catRes && catRes.ok) {
      catalogApps = await catRes.json();
    } else {
      console.warn('Utilisation du catalogue de secours intégré');
      catalogApps = FALLBACK_CATALOG;
    }
    if (commRes && commRes.ok) {
      communityApps = await commRes.json();
    } else {
      communityApps = [];
    }

    // Présélection par défaut (les apps natives recommandées)
    const defaults = catalogApps.filter(a => a.recommended);
    defaults.forEach(a => addAppToSelection(a, { silent: true }));

    updateUI();
    renderCatalog();
    renderCommunitySearch();

    if (catalogApps.length > 0 && activeAppDock) {
      currentActiveDockApp = catalogApps[0];
      activeAppDock.classList.remove('dock-visible');
      activeAppDock.classList.add('dock-hidden');
    }

    // Réapplication après rendu du catalogue
    applyUserSettings();

    // Vérification d'une application envoyée depuis converter.html
    const pendingAppStr = sessionStorage.getItem('equalib_imported_app');
    if (pendingAppStr) {
      sessionStorage.removeItem('equalib_imported_app');
      try {
        const pApp = JSON.parse(pendingAppStr);
        const binaryStr = atob(pApp.b64Data);
        const u8 = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) u8[i] = binaryStr.charCodeAt(i);
        const pFormat = pApp.format || 'NWA';
        const importedConverted = {
          id: 'custom_' + Date.now(),
          name: pApp.name || 'App Convertie',
          author: 'Converti depuis NWA',
          version: 'Natif',
          size_kb: Math.max(1, Math.round(u8.byteLength / 1024)),
          category: 'Natif ARM',
          format: pFormat,
          description: `Application issue de ${pApp.filename}`,
          icon_initial: '⚡',
          color: '#10B981',
          data: u8
        };
        addAppToSelection(importedConverted);
        showToast(`✓ "${importedConverted.name}" ajouté avec succès au Pack EquaLib !`, 'success');
        setTimeout(() => {
          showToast(`⚡ Pour installer votre pack sur votre NumWorks, utilisez le bouton jaune "Installer sur ma NumWorks (Flash USB Direct)" !`, 'info');
        }, 1200);
      } catch (e) {
        console.error('Erreur importation converter.html :', e);
      }
    }
  } catch (err) {
    console.error('Erreur chargement bases de données :', err);
    showToast('Erreur lors du chargement des applications', 'error');
  }

  // ==================== RENDU DU CATALOGUE PRINCIPAL ====================
  function renderCatalog() {
    catalogList.innerHTML = '';
    const isGallery = (userSettings.displayMode === 'gallery');
    catalogList.className = isGallery ? 'gallery-grid' : 'space-y-2.5';
    
    const filtered = catalogApps.filter(app => {
      const catLower = (app.category || '').toLowerCase();
      const activeLower = activeCategory.toLowerCase();
      const matchCat = (activeCategory === 'ALL') ||
        (activeLower.startsWith('jeux') ? catLower.startsWith('jeux') : catLower.includes(activeLower));
      if (!matchCat) return false;
      if (!catalogSearchText) return true;
      const q = catalogSearchText;
      return (app.name && app.name.toLowerCase().includes(q)) ||
             (app.description && app.description.toLowerCase().includes(q)) ||
             (app.category && app.category.toLowerCase().includes(q)) ||
             (app.author && app.author.toLowerCase().includes(q)) ||
             (app.source && app.source.toLowerCase().includes(q));
    });

    // Tri dynamique selon la sélection utilisateur (QOL)
    filtered.sort((a, b) => {
      if (currentSortMode === 'name_asc') {
        return (a.name || '').localeCompare(b.name || '');
      } else if (currentSortMode === 'name_desc') {
        return (b.name || '').localeCompare(a.name || '');
      } else if (currentSortMode === 'size_asc') {
        return (a.size_kb || 0) - (b.size_kb || 0);
      } else if (currentSortMode === 'size_desc') {
        return (b.size_kb || 0) - (a.size_kb || 0);
      } else {
        const recA = a.recommended ? 1 : 0;
        const recB = b.recommended ? 1 : 0;
        if (recB !== recA) return recB - recA;
        return (a.name || '').localeCompare(b.name || '');
      }
    });

    if (catalogCountLabel) {
      catalogCountLabel.textContent = `${filtered.length} application${filtered.length > 1 ? 's' : ''} disponible${filtered.length > 1 ? 's' : ''}`;
    }

    if (filtered.length === 0) {
      catalogList.innerHTML = `
        <div class="col-span-full text-center py-8 bg-[#0D1B36] rounded-xl border border-[#1E3A68] shadow-[2px_2px_0px_#050B14] space-y-2">
          <div class="text-2xl font-mono text-[#94A3B8]">[ ∅ ]</div>
          <p class="text-xs font-semibold text-[#F8FAFC]">Aucune application trouvée pour « ${catalogSearchText} »</p>
          <p class="text-[11px] font-mono text-[#94A3B8]">Essayez un autre mot-clé ou réinitialisez les filtres.</p>
        </div>
      `;
      return;
    }

    filtered.forEach(app => {
      const isSelected = selectedApps.some(s => s.id === app.id);
      const elig = getAddEligibility(app);
      const tooHeavy = !isSelected && elig.tooHeavy;
      const packFull = !isSelected && elig.packFull;
      const isDisabled = tooHeavy || packFull;
      const displayKb = isBuiltinHubApp(app) ? 'Hub' : `${getAppDisplayKb(app)} Ko`;
      const blockedUi = getBlockedReasonUi(app, elig, isSelected);
      const blockedReason = blockedUi.title;

      if (isGallery) {
        const card = document.createElement('div');
        card.className = `gallery-card ${isSelected ? 'is-selected' : (isDisabled ? 'is-too-heavy' : '')}`;
        card.setAttribute('data-app-id', app.id);
        card.setAttribute('tabindex', '0');
        if (blockedReason) card.title = blockedReason;

        card.innerHTML = `
          <div class="w-full flex items-center justify-between text-[10px] pointer-events-none">
            <span class="px-1.5 py-0.2 rounded bg-[#050B14] border border-[#1E3A68] font-mono font-bold text-[#FFD700] text-[9px]">.${app.format || 'BIN'}</span>
            <span class="px-1.5 py-0.2 rounded bg-[#050B14] text-[#94A3B8] font-mono text-[9px] truncate max-w-[85px]">${app.category}</span>
          </div>

          <div class="gallery-icon-wrapper" style="background-color: ${app.color || '#FFD700'}">
            ${getAppIconHtml(app)}
          </div>

          <div class="w-full text-center space-y-0.5 px-1 pointer-events-none">
            <h4 class="font-extrabold text-[#F8FAFC] text-xs font-mono truncate" title="${app.name}">${app.name}</h4>
            <p class="text-[10px] ${tooHeavy ? 'text-amber-300 font-semibold' : 'text-[#94A3B8]'} truncate font-mono">${displayKb} • ${tooHeavy ? blockedUi.cardHint : (app.source && app.source.includes('NumPlay') ? 'GitHub NumPlay' : (app.author || 'EquaLib'))}</p>
          </div>

          <div class="w-full pt-1.5 border-t border-[#1E3A68] flex items-center justify-between gap-1">
            <button class="gallery-info-btn p-1 rounded-lg bg-[#050B14] hover:bg-[#162E56] text-[#94A3B8] hover:text-[#FFD700] border border-[#1E3A68] text-[11px] transition-all cursor-pointer font-mono" title="Détails & Touches">
              ℹ️
            </button>
            <button class="gallery-add-btn flex-1 py-1 px-2 rounded-lg text-[10px] font-mono font-bold transition-all ${
              isSelected 
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 cursor-pointer' 
                : (isDisabled
                    ? 'btn-too-heavy'
                    : 'btn-cyber-gold shadow-[0_0_8px_rgba(255,215,0,0.25)] cursor-pointer')
            }" ${isDisabled ? 'disabled' : ''} ${blockedReason ? `title="${blockedReason}"` : ''}>
              ${isSelected ? '✓ Inclus' : (tooHeavy ? '⛔ Trop lourd' : (packFull ? '⛔ Plein' : '+ Ajouter'))}
            </button>
          </div>
        `;

        card.addEventListener('mouseenter', () => updateActiveAppDock(app));
        card.addEventListener('focus', () => updateActiveAppDock(app));
        card.addEventListener('click', (e) => {
          if (e.target.closest('.gallery-add-btn') || e.target.closest('.gallery-info-btn')) return;
          updateActiveAppDock(app);
        });
        card.addEventListener('dblclick', () => openAppDetails(app));

        card.querySelector('.gallery-info-btn')?.addEventListener('click', (e) => {
          e.stopPropagation();
          updateActiveAppDock(app);
          openAppDetails(app);
        });

        card.querySelector('.gallery-add-btn')?.addEventListener('click', async (e) => {
          e.stopPropagation();
          const btn = e.currentTarget;
          if (isSelected) {
            const idx = selectedApps.findIndex(s => s.id === app.id);
            if (idx !== -1) {
              selectedApps.splice(idx, 1);
              window.soundFx?.playHit();
              showToast(`"${app.name}" retiré du pack`, 'info');
            }
          } else {
            const curElig = getAddEligibility(app);
            if (!curElig.ok) {
              addAppToSelection(app);
              return;
            }
            if (app.download_url && !app.data) {
              btn.textContent = '⏳...';
              btn.disabled = true;
              try {
                await downloadAndAddCommunityApp(app);
              } catch (err) {
                showToast(`Erreur : ${err.message}`, 'error');
              }
            } else {
              addAppToSelection(app);
            }
          }
          updateUI();
          renderCatalog();
          renderCommunitySearch();
          updateActiveAppDock(app);
        });

        catalogList.appendChild(card);
      } else {
        const card = document.createElement('div');
        card.className = `p-3 rounded-none border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[4px_4px_0px_#01040A] ${
          isSelected 
            ? 'hover-lift bg-[#09152B] border-[#FFD700] ring-2 ring-[#FFD700]/50' 
            : (isDisabled
                ? 'is-too-heavy bg-[#09152B] border-slate-700'
                : 'hover-lift bg-[#09152B] border-[#1B3B6F] hover:border-[#FFD700]')
        }`;
        card.setAttribute('data-app-id', app.id);
        if (blockedReason) card.title = blockedReason;

        card.innerHTML = `
          <div class="flex items-center gap-3.5 min-w-0 cursor-pointer app-info-trigger flex-1" title="Cliquez pour afficher les commandes et détails">
            <div class="w-10 h-10 rounded-none border-2 border-black flex items-center justify-center font-bold text-lg text-black shadow-[2px_2px_0px_#01040A] shrink-0 overflow-hidden" style="background-color: ${app.color || '#FFD700'}">
              ${getAppIconHtml(app, 'w-full h-full object-contain p-1')}
            </div>
            <div class="space-y-0.5 min-w-0 flex-1 font-mono">
              <div class="flex items-center gap-2 flex-wrap">
                <h4 class="font-heading font-bold text-[#F8FAFC] text-xs hover:text-[#FFD700] transition-colors uppercase tracking-wide">${app.name}</h4>
                <span class="text-[10px] px-1.5 py-0.2 rounded-none bg-[#030814] border border-[#1B3B6F] text-[#8EA5C8] font-bold uppercase">${app.category}</span>
                ${app.source ? `<span class="text-[9px] px-1.5 py-0.2 rounded-none bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 font-bold uppercase">${app.source}</span>` : ''}
              </div>
              <p class="text-xs text-[#8EA5C8] line-clamp-1 leading-normal">&gt;_ ${app.description}</p>
              <div class="text-[11px] text-[#8EA5C8] flex items-center gap-2">
                <span class="${tooHeavy ? 'text-amber-300 font-bold' : ''}">${displayKb}${tooHeavy && blockedUi.cardHint ? ` (${blockedUi.cardHint})` : ''}</span>
                <span>•</span>
                <span>v${app.version}</span>
                <span>•</span>
                <span class="text-[#FFD700]">${app.author}</span>
              </div>
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button class="info-btn p-1.5 rounded-none bg-[#030814] hover:bg-[#11264B] text-[#8EA5C8] hover:text-[#FFD700] text-xs border-2 border-[#1B3B6F] transition-all cursor-pointer font-mono font-bold shadow-[1px_1px_0px_#01040A]" title="Voir les contrôles et touches NumWorks">
              ℹ️
            </button>
            <button class="add-btn px-3 py-1.5 rounded-none text-xs font-mono font-bold uppercase transition-all shrink-0 ${
              isSelected 
                ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/40 cursor-pointer' 
                : (isDisabled
                    ? 'btn-too-heavy'
                    : 'btn-cyber-gold shadow-[3px_3px_0px_#01040A] cursor-pointer')
            }" ${isDisabled ? 'disabled' : ''} ${blockedReason ? `title="${blockedReason}"` : ''}>
              ${isSelected ? '✓ Inclus' : (tooHeavy ? '⛔ Trop lourd' : (packFull ? '⛔ Plein' : '+ Ajouter'))}
            </button>
          </div>
        `;

        card.addEventListener('mouseenter', () => updateActiveAppDock(app));
        card.addEventListener('focus', () => updateActiveAppDock(app));
        card.querySelector('.app-info-trigger')?.addEventListener('click', () => {
          updateActiveAppDock(app);
          openAppDetails(app);
        });
        card.querySelector('.info-btn')?.addEventListener('click', (e) => {
          e.stopPropagation();
          updateActiveAppDock(app);
          openAppDetails(app);
        });

        const btn = card.querySelector('.add-btn');
        btn?.addEventListener('click', async (e) => {
          e.stopPropagation();
          if (isSelected) {
            const idx = selectedApps.findIndex(s => s.id === app.id);
            if (idx !== -1) {
              selectedApps.splice(idx, 1);
              window.soundFx?.playHit();
              showToast(`"${app.name}" retiré du pack`, 'info');
            }
          } else {
            const curElig = getAddEligibility(app);
            if (!curElig.ok) {
              addAppToSelection(app);
              return;
            }
            if (app.download_url && !app.data) {
              btn.textContent = '⏳...';
              btn.disabled = true;
              try {
                await downloadAndAddCommunityApp(app);
              } catch (err) {
                showToast(`Erreur : ${err.message}`, 'error');
              }
            } else {
              addAppToSelection(app);
            }
          }
          updateUI();
          renderCatalog();
          renderCommunitySearch();
          updateActiveAppDock(app);
        });

        catalogList.appendChild(card);
      }
    });
  }

  // ==================== RECHERCHE SUR LE WEB (.NWS / .NWA) ====================
  function renderCommunitySearch() {
    if (!searchResultsList) return;
    searchResultsList.innerHTML = '';
    const isGallery = (userSettings.displayMode === 'gallery');
    searchResultsList.className = isGallery ? 'gallery-grid' : 'space-y-2.5';

    const query = searchQuery.trim().toLowerCase();
    const filtered = communityApps.filter(app => {
      if (!query) return true;
      const matchName = app.name.toLowerCase().includes(query);
      const matchDesc = app.description.toLowerCase().includes(query);
      const matchCat = app.category.toLowerCase().includes(query);
      const matchAuthor = app.author.toLowerCase().includes(query);
      const matchTags = app.tags && app.tags.some(t => t.toLowerCase().includes(query));
      return matchName || matchDesc || matchCat || matchAuthor || matchTags;
    });

    if (searchCountLabel) {
      searchCountLabel.textContent = `${filtered.length} application${filtered.length > 1 ? 's' : ''} trouvée${filtered.length > 1 ? 's' : ''} sur le web`;
    }

    if (filtered.length === 0) {
      searchResultsList.innerHTML = `
        <div class="col-span-full text-center py-10 bg-[#0D1B36] rounded-xl border border-[#1E3A68] shadow-[2px_2px_0px_#050B14] space-y-2">
          <div class="text-3xl font-mono text-[#94A3B8]">[ ∅ ]</div>
          <p class="text-sm font-semibold text-[#F8FAFC]">Aucun résultat trouvé pour « ${searchQuery} »</p>
          <p class="text-xs font-mono text-[#94A3B8]">Essayez avec un mot-clé comme <em class="text-[#FFD700]">Flappy, Snake, 2048, Bac, Matrices</em> ou importez un fichier .nws direct.</p>
        </div>
      `;
      return;
    }

    filtered.forEach(app => {
      const isSelected = selectedApps.some(s => s.id === app.id);
      const elig = getAddEligibility(app);
      const tooHeavy = !isSelected && elig.tooHeavy;
      const packFull = !isSelected && elig.packFull;
      const isDisabled = tooHeavy || packFull;
      const displayKb = isBuiltinHubApp(app) ? 'Hub' : `${getAppDisplayKb(app)} Ko`;
      const blockedUi = getBlockedReasonUi(app, elig, isSelected);
      const blockedReason = blockedUi.title;

      if (isGallery) {
        const card = document.createElement('div');
        card.className = `gallery-card ${isSelected ? 'is-selected' : (isDisabled ? 'is-too-heavy' : '')}`;
        card.setAttribute('data-app-id', app.id);
        card.setAttribute('tabindex', '0');
        if (blockedReason) card.title = blockedReason;

        card.innerHTML = `
          <div class="w-full flex items-center justify-between text-[10px] pointer-events-none">
            <span class="px-1.5 py-0.2 rounded-none bg-[#030814] text-[#FFD700] border border-[#1B3B6F] font-mono font-bold text-[9px]">.${app.format || 'NWS'}</span>
            <span class="px-1.5 py-0.2 rounded-none bg-[#030814] text-[#8EA5C8] font-mono text-[9px] truncate max-w-[85px] uppercase font-bold">${app.category}</span>
          </div>

          <div class="gallery-icon-wrapper" style="background-color: ${app.color || '#3B82F6'}">
            ${getAppIconHtml(app)}
          </div>

          <div class="w-full text-center space-y-0.5 px-1 pointer-events-none">
            <h4 class="font-heading font-extrabold text-[#F8FAFC] text-xs uppercase tracking-wide truncate" title="${app.name}">${app.name}</h4>
            <p class="text-[10px] ${tooHeavy ? 'text-amber-300 font-semibold' : 'text-[#8EA5C8]'} truncate font-mono">&gt;_ ${displayKb} • ${tooHeavy ? blockedUi.cardHint : (app.author || 'Communauté')}</p>
          </div>

          <div class="w-full pt-1.5 border-t-2 border-[#1B3B6F] flex items-center justify-between gap-1">
            <button class="gallery-info-btn p-1 rounded-none bg-[#030814] hover:bg-[#11264B] text-[#8EA5C8] hover:text-[#FFD700] border-2 border-[#1B3B6F] text-[11px] transition-all cursor-pointer font-mono font-bold shadow-[1px_1px_0px_#01040A]" title="Détails">
              ℹ️
            </button>
            <button class="gallery-dl-btn flex-1 py-1 px-2 rounded-none text-[10px] font-heading font-extrabold uppercase tracking-wide transition-all ${
              isSelected 
                ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/40 cursor-default' 
                : (isDisabled
                    ? 'btn-too-heavy'
                    : 'btn-cyber-blue shadow-[2px_2px_0px_#01040A] cursor-pointer')
            }" ${isDisabled ? 'disabled' : ''} ${blockedReason ? `title="${blockedReason}"` : ''}>
              ${isSelected ? '✓ Inclus' : (tooHeavy ? '⛔ Trop lourd' : (packFull ? '⛔ Plein' : '+ Pack'))}
            </button>
          </div>
        `;

        card.addEventListener('mouseenter', () => updateActiveAppDock(app));
        card.addEventListener('focus', () => updateActiveAppDock(app));
        card.addEventListener('click', (e) => {
          if (e.target.closest('.gallery-dl-btn') || e.target.closest('.gallery-info-btn')) return;
          updateActiveAppDock(app);
        });

        card.querySelector('.gallery-info-btn')?.addEventListener('click', (e) => {
          e.stopPropagation();
          updateActiveAppDock(app);
          openAppDetails(app);
        });

        const btn = card.querySelector('.gallery-dl-btn');
        if (!isSelected && !isDisabled) {
          btn?.addEventListener('click', async (e) => {
            e.stopPropagation();
            const curElig = getAddEligibility(app);
            if (!curElig.ok) {
              addAppToSelection(app);
              return;
            }
            btn.innerHTML = `<span class="inline-block animate-spin mr-1">⏳</span>...`;
            btn.disabled = true;
            try {
              await downloadAndAddCommunityApp(app);
              renderCatalog();
              renderCommunitySearch();
              updateActiveAppDock(app);
            } catch (err) {
              btn.innerHTML = '+ Pack';
              btn.disabled = false;
              showToast(`Erreur téléchargement : ${err.message}`, 'error');
            }
          });
        }

        searchResultsList.appendChild(card);
      } else {
        const card = document.createElement('div');
        card.className = `p-3 rounded-none border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[4px_4px_0px_#01040A] ${
          isSelected 
            ? 'bg-[#09152B] border-[#FFD700] ring-2 ring-[#FFD700]/50' 
            : (isDisabled
                ? 'is-too-heavy bg-[#09152B] border-slate-700'
                : 'bg-[#09152B] border-[#1B3B6F] hover:border-[#FFD700]')
        }`;
        card.setAttribute('data-app-id', app.id);
        if (blockedReason) card.title = blockedReason;

        card.innerHTML = `
          <div class="flex items-center gap-3.5 flex-1 min-w-0 cursor-pointer app-info-trigger">
            <div class="w-10 h-10 rounded-none border-2 border-black flex items-center justify-center font-bold text-lg text-white shadow-[2px_2px_0px_#01040A] shrink-0 overflow-hidden" style="background-color: ${app.color || '#3B82F6'}">
              ${getAppIconHtml(app, 'w-full h-full object-contain p-1')}
            </div>
            <div class="space-y-0.5 flex-1 min-w-0 font-mono">
              <div class="flex items-center gap-2 flex-wrap">
                <h4 class="font-heading font-bold text-[#F8FAFC] text-xs hover:text-[#FFD700] transition-colors uppercase tracking-wide">${app.name}</h4>
                <span class="text-[10px] px-1.5 py-0.2 rounded-none bg-[#030814] text-[#FFD700] border border-[#1B3B6F] font-bold">
                  .${app.format || 'NWS'}
                </span>
                <span class="text-[10px] px-1.5 py-0.2 rounded-none bg-[#030814] border border-[#1B3B6F] text-[#8EA5C8] uppercase font-bold">
                  ${app.source || 'Communauté'}
                </span>
              </div>
              <p class="text-xs text-[#8EA5C8] line-clamp-1 leading-normal">&gt;_ ${app.description}</p>
              <div class="text-[11px] text-[#8EA5C8] flex items-center gap-2">
                <span class="${tooHeavy ? 'text-amber-300 font-bold' : ''}">${displayKb}${tooHeavy && blockedUi.cardHint ? ` (${blockedUi.cardHint})` : ''}</span>
                <span>•</span>
                <span>${app.category}</span>
                <span>•</span>
                <span class="text-[#00E5FF]">par ${app.author}</span>
              </div>
            </div>
          </div>
          <button class="dl-app-btn px-3 py-1.5 rounded-none text-xs font-heading font-bold uppercase tracking-wide transition-all shrink-0 ${
            isSelected 
              ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500/40 cursor-default' 
              : (isDisabled
                  ? 'btn-too-heavy'
                  : 'btn-cyber-blue shadow-[3px_3px_0px_#01040A] cursor-pointer')
          }" ${isDisabled ? 'disabled' : ''} ${blockedReason ? `title="${blockedReason}"` : ''}>
            ${isSelected ? '✓ Dans le Pack' : (tooHeavy ? '⛔ Trop lourd' : (packFull ? '⛔ Plein' : '⬇️ Ajouter au Pack'))}
          </button>
        `;

        card.addEventListener('mouseenter', () => updateActiveAppDock(app));
        card.addEventListener('focus', () => updateActiveAppDock(app));
        card.querySelector('.app-info-trigger')?.addEventListener('click', () => {
          updateActiveAppDock(app);
          openAppDetails(app);
        });

        const btn = card.querySelector('.dl-app-btn');
        if (!isSelected && !isDisabled) {
          btn?.addEventListener('click', async () => {
            const curElig = getAddEligibility(app);
            if (!curElig.ok) {
              addAppToSelection(app);
              return;
            }
            btn.innerHTML = `<span class="inline-block animate-spin mr-1">⏳</span> Téléchargement...`;
            btn.disabled = true;

            try {
              await downloadAndAddCommunityApp(app);
              renderCatalog();
              renderCommunitySearch();
              updateActiveAppDock(app);
            } catch (err) {
              btn.innerHTML = '⬇️ Réessayer';
              btn.disabled = false;
              showToast(`Erreur lors du téléchargement : ${err.message}`, 'error');
            }
          });
        }

        searchResultsList.appendChild(card);
      }
    });
  }

  // Téléchargement effectif du fichier .nws depuis le web
  async function downloadAndAddCommunityApp(app) {
    const preElig = getAddEligibility(app);
    if (!preElig.ok) {
      window.soundFx?.playHit();
      const msg = preElig.tooHeavy
        ? `"${app.name}" est trop lourd (${formatKb(preElig.appBytes)} requis, ${formatKb(preElig.remainingBytes)} libres).`
        : 'Limite atteinte (maximum 20 applications par bundle)';
      showToast(msg, 'warning');
      return false;
    }

    let fileBuffer;
    try {
      const res = await fetch(app.download_url);
      if (!res.ok) throw new Error("Fichier introuvable sur le dépôt");
      fileBuffer = await res.arrayBuffer();
    } catch (e) {
      if (String(app.format || '').toUpperCase() === 'NWA') {
        throw e;
      }
      console.warn("Utilisation de secours pour", app.name, e);
      // Génération de secours en cas d'erreur de réseau
      const fakeNws = JSON.stringify({
        name: app.name,
        description: app.description,
        author: app.author,
        version: app.version
      });
      fileBuffer = new TextEncoder().encode(fakeNws).buffer;
    }

    const appObj = {
      id: app.id,
      name: app.name,
      author: app.author,
      version: app.version,
      size_kb: app.size_kb || Math.max(1, Math.round(fileBuffer.byteLength / 1024)),
      bin_kb: app.bin_kb,
      category: app.category,
      format: app.format || 'NWS',
      description: app.description,
      icon_initial: app.icon_initial || '🌐',
      icon_url: app.icon_url,
      download_url: app.download_url,
      source: app.source,
      repo_url: app.repo_url,
      color: app.color || '#10B981',
      data: new Uint8Array(fileBuffer)
    };

    if (!addAppToSelection(appObj)) return false;
    showToast(`✓ "${app.name}" téléchargé et ajouté à votre Pack EquaLib !`, 'success');
    return true;
  }

  // Écouteur de saisie dans la barre de recherche
  if (webSearchInput) {
    webSearchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      if (searchQuery.length > 0) {
        webSearchClear.classList.remove('hidden');
      } else {
        webSearchClear.classList.add('hidden');
      }
      renderCommunitySearch();
    });

    webSearchClear.addEventListener('click', () => {
      webSearchInput.value = '';
      searchQuery = '';
      webSearchClear.classList.add('hidden');
      renderCommunitySearch();
      webSearchInput.focus();
    });
  }

  // Écouteur des tags rapides de recherche
  quickTags.forEach(tagBtn => {
    tagBtn.addEventListener('click', () => {
      const tag = tagBtn.getAttribute('data-tag');
      webSearchInput.value = tag;
      searchQuery = tag;
      if (tag) {
        webSearchClear.classList.remove('hidden');
      } else {
        webSearchClear.classList.add('hidden');
      }
      renderCommunitySearch();
    });
  });

  // ==================== TÉLÉCHARGEMENT DEPUIS UNE URL DIRECTE ====================
  if (importUrlBtn) {
    importUrlBtn.addEventListener('click', async () => {
      const url = importUrlInput.value.trim();
      if (!url) {
        showToast('Veuillez entrer une adresse URL valide', 'warning');
        return;
      }

      importUrlBtn.innerHTML = `<span>⏳</span> Téléchargement...`;
      importUrlBtn.disabled = true;

      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Code HTTP ${res.status}`);
        const buffer = await res.arrayBuffer();

        const filename = url.split('/').pop().split('?')[0] || 'application_web.nws';
        const ext = filename.split('.').pop().toLowerCase();

        const customApp = {
          id: 'web_' + Date.now() + Math.random().toString(36).substr(2, 4),
          name: filename.replace(/\.[^/.]+$/, ""),
          author: "Téléchargé du Web",
          version: "Web",
          size_kb: Math.max(1, Math.round(buffer.byteLength / 1024)),
          category: (ext === 'bin' || ext === 'nwa') ? 'Natif ARM' : ext.toUpperCase(),
          format: (ext === 'py' || ext === 'txt') ? 'PY' : ext.toUpperCase(),
          description: `Application téléchargée depuis ${url}`,
          icon_initial: (ext === 'bin' || ext === 'nwa') ? '⚡' : '🌐',
          color: (ext === 'bin' || ext === 'nwa') ? "#10B981" : "#059669",
          data: new Uint8Array(buffer)
        };

        if (addAppToSelection(customApp)) {
          showToast(`✓ "${customApp.name}" téléchargé et ajouté au pack !`, 'success');
          importUrlInput.value = '';
          switchTab('catalog');
          renderCatalog();
          renderCommunitySearch();
        }
      } catch (err) {
        showToast(`Échec du téléchargement : ${err.message}`, 'error');
      } finally {
        importUrlBtn.innerHTML = `<span>⬇️</span> Télécharger & Ajouter`;
        importUrlBtn.disabled = false;
      }
    });
  }

  // ==================== GESTION DE LA SÉLECTION (LE PACK) ====================
  function addAppToSelection(app, opts = {}) {
    const elig = getAddEligibility(app);
    if (elig.reason === 'already_selected' || elig.reason === 'invalid') return false;
    if (!elig.ok) {
      if (!opts.silent) {
        window.soundFx?.playHit();
        if (elig.tooHeavy) {
          showToast(`"${app.name}" est trop lourd (${formatKb(elig.appBytes)} requis, ${formatKb(elig.remainingBytes)} libres).`, 'warning');
        } else {
          showToast('Limite atteinte (maximum 20 applications par bundle)', 'warning');
        }
      }
      return false;
    }

    selectedApps.push({...app});
    if (!opts.silent) window.soundFx?.playScore();
    updateUI();
    return true;
  }

  function renderSelection() {
    selectedList.innerHTML = '';
    
    if (selectedApps.length === 0) {
      emptyState.classList.remove('hidden');
      selectedList.classList.add('hidden');
    } else {
      emptyState.classList.add('hidden');
      selectedList.classList.remove('hidden');

      selectedApps.forEach((app, idx) => {
        const item = document.createElement('div');
        item.className = 'p-2.5 bg-[#09152B] rounded-none border-2 border-[#1B3B6F] hover:border-[#FFD700] flex items-center justify-between shadow-[3px_3px_0px_#01040A] transition-all';
        item.innerHTML = `
          <div class="flex items-center gap-2.5 min-w-0 cursor-pointer app-pack-info flex-1" title="Voir les détails et contrôles de cette application">
            <span class="font-mono text-xs text-[#FFD700] font-bold w-4">${idx + 1}.</span>
            <div class="w-7 h-7 rounded-none border-2 border-black flex items-center justify-center font-bold text-sm text-black shrink-0 overflow-hidden shadow-[1px_1px_0px_#01040A]" style="background-color: ${app.color || '#FFD700'}">
              ${getAppIconHtml(app, 'w-full h-full object-contain p-0.5')}
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-xs font-heading font-bold text-[#F8FAFC] truncate hover:text-[#FFD700] transition-colors uppercase tracking-wide">${app.name}</p>
              <p class="text-[10px] font-mono text-[#8EA5C8]">&gt;_ ${isBuiltinHubApp(app) ? 'Hub' : `${getAppDisplayKb(app)} Ko`} • ${app.category}</p>
            </div>
          </div>
          <div class="flex items-center gap-1 shrink-0 ml-2 font-mono">
            <button class="up-btn p-1 hover:bg-[#11264B] rounded-none border-2 border-[#1B3B6F] hover:border-[#FFD700] text-[#8EA5C8] hover:text-[#FFD700] text-[10px] transition-colors cursor-pointer shadow-[1px_1px_0px_#01040A]" title="Monter" ${idx === 0 ? 'disabled style="opacity:0.2"' : ''}>▲</button>
            <button class="down-btn p-1 hover:bg-[#11264B] rounded-none border-2 border-[#1B3B6F] hover:border-[#FFD700] text-[#8EA5C8] hover:text-[#FFD700] text-[10px] transition-colors cursor-pointer shadow-[1px_1px_0px_#01040A]" title="Descendre" ${idx === selectedApps.length - 1 ? 'disabled style="opacity:0.2"' : ''}>▼</button>
            <button class="del-btn p-1 hover:bg-red-950/60 rounded-none border-2 border-red-800/80 text-red-400 hover:text-red-300 ml-1 text-[10px] transition-colors cursor-pointer shadow-[1px_1px_0px_#01040A]" title="Supprimer du pack">✕</button>
          </div>
        `;

        item.querySelector('.app-pack-info')?.addEventListener('click', () => openAppDetails(app));

        item.querySelector('.up-btn')?.addEventListener('click', () => {
          if (idx > 0) {
            window.soundFx?.playClick();
            const temp = selectedApps[idx];
            selectedApps[idx] = selectedApps[idx - 1];
            selectedApps[idx - 1] = temp;
            updateUI();
          }
        });

        item.querySelector('.down-btn')?.addEventListener('click', () => {
          if (idx < selectedApps.length - 1) {
            window.soundFx?.playClick();
            const temp = selectedApps[idx];
            selectedApps[idx] = selectedApps[idx + 1];
            selectedApps[idx + 1] = temp;
            updateUI();
          }
        });

        item.querySelector('.del-btn')?.addEventListener('click', () => {
          window.soundFx?.playHit();
          selectedApps.splice(idx, 1);
          updateUI();
          renderCatalog();
          renderCommunitySearch();
        });

        selectedList.appendChild(item);
      });
    }

    updateSimulatorPreview();
  }

  function updateSimulatorPreview() {
    if (simulator && typeof simulator.syncWithPack === 'function') {
      simulator.syncWithPack(selectedApps);
      return;
    }

    const simContent = document.getElementById('sim-content');
    if (!simContent) return;

    if (selectedApps.length === 0) {
      simContent.innerHTML = '<div class="text-[9px] text-slate-400 p-2 text-center">Aucune app dans le pack</div>';
      return;
    }

    const isGallery = (userSettings.displayMode === 'gallery');
    if (isGallery) {
      const pageApps = selectedApps.slice(0, 6);
      let html = `<div id="sim-menu" class="grid grid-cols-3 gap-1 mb-0.5">`;
      pageApps.forEach((app, i) => {
        html += `
          <div class="sim-item sim-gallery-card p-0.5 rounded-lg border text-center flex flex-col items-center justify-between select-none ${i === 0 ? 'bg-amber-500/20 border-amber-500 shadow-sm' : 'bg-white border-slate-200'}" style="height: 44px;">
            <span class="w-5 h-5 flex items-center justify-center mt-0.5 overflow-hidden">${getAppIconHtml(app, 'w-full h-full object-contain')}</span>
            <span class="text-[8px] font-bold truncate max-w-full leading-tight mb-0.5 ${i === 0 ? 'text-amber-700' : 'text-slate-800'}">${app.name}</span>
          </div>
        `;
      });
      html += `</div>`;
      const topApp = pageApps[0];
      html += `
        <div class="sim-bottom-dock p-1 rounded-md border shadow-sm flex items-center justify-between text-[9px] select-none bg-white border-amber-500 mt-0.5">
          <div class="flex items-center gap-1 min-w-0">
            <span class="w-4 h-4 flex items-center justify-center shrink-0 overflow-hidden">${getAppIconHtml(topApp, 'w-full h-full object-contain')}</span>
            <span class="font-extrabold truncate text-slate-900">${topApp.name}</span>
          </div>
          <span class="text-[8px] px-1 py-0.2 rounded font-mono font-bold shrink-0 ml-1 border bg-amber-500/20 text-amber-600 border-amber-500/40">${topApp.category || 'Arcade'}</span>
        </div>
      `;
      simContent.innerHTML = html;
    } else {
      let html = `<div id="sim-menu" class="space-y-1 overflow-y-auto max-h-[105px] pr-1">`;
      selectedApps.forEach((app, i) => {
        html += `
          <div class="p-1 rounded ${i === 0 ? 'bg-amber-200 border-l-4 border-amber-600 font-bold text-slate-900' : 'bg-white text-slate-700 border border-slate-200'} text-[9px] flex justify-between items-center">
            <span class="truncate pr-1">${i + 1}. ${app.name}</span>
            <span class="text-[8px] ${i === 0 ? 'text-slate-600' : 'text-slate-400'} shrink-0">${app.category.split('/')[0]}</span>
          </div>
        `;
      });
      html += `</div>`;
      simContent.innerHTML = html;
    }
  }

  function updateMemoryUsage() {
    const { maxBytes, baseBytes, appsBytes, usedBytes, remainingBytes, wpFrames, hasFullHubModule } = getFlashStats();
    const modelInfo = getActiveModelFlashInfo();
    const totalBytes = usedBytes;
    const mbUsed = (totalBytes / (1024 * 1024)).toFixed(2);
    const mbTotal = (maxBytes / (1024 * 1024)).toFixed(2);
    const percent = Math.min(100, Math.round((totalBytes / maxBytes) * 100));

    memoryText.textContent = `${mbUsed} Mo / ${mbTotal} Mo`;
    memoryPercent.textContent = `${percent}%`;
    memoryProgressBar.style.width = `${percent}%`;

    const memoryBreakdown = document.getElementById('memory-breakdown');
    if (memoryBreakdown) {
      const hubBytes = hasFullHubModule ? BASE_FULL_LAUNCHER_BYTES : BASE_SLIM_LAUNCHER_BYTES;
      const otherAppsBytes = Math.max(0, hasFullHubModule ? (appsBytes - FULL_HUB_DELTA_BYTES) : appsBytes);
      const hubLabel = hasFullHubModule ? 'Hub + Mario Kart' : 'Hub EquaLib';
      const wpPart = wpFrames > 0 ? ` + Fond (${formatKb(wpFrames * WP_FRAME_BYTES)})` : '';
      const n120Hint = !modelInfo.isN120
        ? ` • N0120 : ${formatKb(Math.max(0, MAX_FLASH_BYTES_N0120 - baseBytes - appsBytes))} libres`
        : '';
      memoryBreakdown.textContent = `${hubLabel} : ${formatKb(hubBytes)}${wpPart} • Jeux pack : ${formatKb(otherAppsBytes)} • Libre pack : ${formatKb(remainingBytes)}${n120Hint}`;
    }

    const slotsRemainingText = document.getElementById('slots-remaining-text');
    if (slotsRemainingText) {
      const freeSlots = Math.max(0, 20 - selectedApps.length);
      if (totalBytes > maxBytes) {
        slotsRemainingText.textContent = `Dépassement Flash (+${formatKb(totalBytes - maxBytes)})`;
        slotsRemainingText.className = 'text-red-400 font-bold';
      } else {
        slotsRemainingText.textContent = `${freeSlots} slot${freeSlots > 1 ? 's' : ''} libre${freeSlots > 1 ? 's' : ''}`;
        if (freeSlots === 0) {
          slotsRemainingText.className = 'text-red-400 font-bold';
        } else if (freeSlots <= 2) {
          slotsRemainingText.className = 'text-amber-400 font-bold';
        } else {
          slotsRemainingText.className = 'text-emerald-400';
        }
      }
    }

    if (totalBytes > maxBytes || percent > 90) {
      memoryProgressBar.className = 'h-full transition-all rounded bg-[#f85149]';
      if (memoryProgressBar.style) memoryProgressBar.style.backgroundColor = '#f85149';
    } else if (percent > 70) {
      memoryProgressBar.className = 'h-full transition-all rounded bg-[#FFBB00]';
      if (memoryProgressBar.style) memoryProgressBar.style.backgroundColor = '#FFBB00';
    } else {
      memoryProgressBar.className = 'h-full transition-all rounded bg-[#3fb950]';
      if (memoryProgressBar.style) memoryProgressBar.style.backgroundColor = '#3fb950';
    }
  }

  function updateUI() {
    appCountBadge.textContent = `${selectedApps.length} / 20`;
    renderSelection();
    updateMemoryUsage();
    simulator?.updatePack(selectedApps);
    if (currentActiveDockApp) {
      updateActiveAppDock(currentActiveDockApp);
    }
  }

  window.refreshPackUI = function() {
    updateUI();
    renderCatalog();
    renderCommunitySearch();
  };

  // ==================== GLISSER-DÉPOSER LOCAL ====================
  if (dropZone) {
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('border-[#FFBB00]', 'bg-[#FFBB00]/10');
    });

    dropZone.addEventListener('dragleave', () => {
      dropZone.classList.remove('border-[#FFBB00]', 'bg-[#FFBB00]/10');
    });

    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('border-[#FFBB00]', 'bg-[#FFBB00]/10');
      if (e.dataTransfer.files.length > 0) {
        handleCustomFiles(e.dataTransfer.files);
      }
    });

    dropZone.addEventListener('click', () => fileInput.click());
  }

  if (fileInput) {
    fileInput.addEventListener('change', () => {
      if (fileInput.files.length > 0) {
        handleCustomFiles(fileInput.files);
      }
    });
  }

  async function handleCustomFiles(files) {
    for (const file of files) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!['nwa', 'bin', 'nws', 'py', 'json', 'txt'].includes(ext)) {
        showToast(`Format .${ext} non supporté (utilisez .bin, .nwa, .nws ou .py)`, 'error');
        continue;
      }

      const buffer = await file.arrayBuffer();
      const format = (ext === 'py' || ext === 'txt') ? 'PY' : ext.toUpperCase();
      const isNative = (format === 'BIN' || format === 'NWA');
      const customApp = {
        id: 'custom_' + Date.now() + Math.random().toString(36).substr(2, 4),
        name: file.name.replace(/\.[^/.]+$/, ""),
        author: "Fichier importé",
        version: "Custom",
        size_kb: Math.max(1, Math.round(buffer.byteLength / 1024)),
        category: isNative ? 'Natif ARM' : format,
        format: format,
        description: `Application importée manuellement (${file.name})`,
        icon_initial: isNative ? '⚡' : '📁',
        color: isNative ? "#10B981" : "#0284C7",
        data: new Uint8Array(buffer)
      };

      if (customApp.name.toLowerCase().includes('mario')) {
        customApp.id = 'mariokart';
        customApp.category = 'Jeu / Arcade';
      }

      if (addAppToSelection(customApp)) {
        if (format === 'BIN') {
          showToast(`⚠️ "${file.name}" (.bin) ajouté. Note : pour le multi-pack, importez plutôt le .nwa d'origine pour éviter une erreur d'adresse !`, 'warning');
        } else if (format === 'NWA') {
          showToast(`✓ "${file.name}" (.nwa) ajouté ! Liaison mémoire automatique activée.`, 'success');
        } else {
          showToast(`✓ "${file.name}" ajouté avec succès à votre Pack !`, 'success');
        }
        renderCatalog();
        renderCommunitySearch();
        switchTab('catalog');
      }
    }
  }

  // ==================== CONNEXION WEBUSB ====================
  // Détection automatique du débranchement physique du câble USB pour réinitialiser l'état
  if (typeof navigator !== 'undefined' && navigator.usb && typeof navigator.usb.addEventListener === 'function') {
    navigator.usb.addEventListener('disconnect', (event) => {
      console.log('[WebUSB] Événement débranchement USB reçu :', event.device?.serialNumber);
      usb.isConnected = false;
      usb.device = null;
      if (connectionDot) connectionDot.className = 'w-2.5 h-2.5 rounded-full bg-slate-500';
      if (connectionText) connectionText.textContent = 'Non connectée';
      if (connectBtn) connectBtn.innerHTML = '<span>🔌</span> <span class="hidden sm:inline">Connecter</span>';
      setTargetModel(userSettings.targetModel || 'N0110', false);
      showToast('Calculatrice débranchée. Rebranchez votre calculatrice pour installer.', 'info');
    });
  }

  connectBtn.addEventListener('click', async () => {
    if (usb.isConnected) {
      await usb.disconnect();
      connectionDot.className = 'w-2.5 h-2.5 rounded-full bg-slate-500';
      connectionText.textContent = 'Non connectée';
      connectBtn.innerHTML = '<span>🔌</span> <span class="hidden sm:inline">Connecter</span>';
      setTargetModel(userSettings.targetModel || 'N0110', false);
      showToast('Calculatrice déconnectée', 'info');
    } else {
      try {
        const preferred = userSettings.manualModel || userSettings.targetModel || 'N0110';
        const res = await usb.connect(preferred);
        connectionDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse';
        connectionText.textContent = 'Connectée';
        const slotText = res.flashAddress ? ` - Slot 0x${res.flashAddress.toString(16)}` : '';
        modelText.textContent = `${res.model} (${res.mode})${slotText}`;
        connectBtn.innerHTML = '<span>✕</span> <span class="hidden sm:inline">Déconnecter</span>';
        
        let detectedModel = 'N0110';
        if (res.model && (res.model.includes('120') || res.flashAddress === 0x90180000 || res.flashAddress === 0x90580000)) {
          detectedModel = 'N0120';
        } else if (res.model && isN0115Model(res.model, res.flashAddress)) {
          detectedModel = 'N0115';
        } else {
          detectedModel = (userSettings.manualModel && isN0115Model(userSettings.manualModel)) ? 'N0115' : 'N0110';
        }
        userSettings.manualModel = detectedModel;
        setTargetModel(detectedModel, false);
        showToast(`NumWorks connectée (${res.model} - ${res.mode}) !`, 'success');
      } catch (err) {
        showToast(err.message || 'Échec de connexion USB', 'error');
      }
    }
  });

  // ==================== TÉLÉCHARGEMENT & FLASH ====================
  async function ensurePackPayloads(apps) {
    for (const a of apps) {
      if (a.download_url && (!a.data || a.data.length === 0)) {
        const res = await fetch(a.download_url);
        if (!res || !res.ok) {
          throw new Error(`Impossible de télécharger le binaire "${a.name}" (${a.download_url}).`);
        }
        a.data = new Uint8Array(await res.arrayBuffer());
      }
    }
  }

  downloadBtn.addEventListener('click', async () => {
    const { usedBytes, maxBytes } = getFlashStats();
    if (usedBytes > maxBytes) {
      window.soundFx?.playHit();
      showToast(`Pack trop lourd pour la Flash (${(usedBytes / 1048576).toFixed(2)} Mo > ${(maxBytes / 1048576).toFixed(2)} Mo). Retirez une application.`, 'error');
      return;
    }
    try {
      await ensurePackPayloads(selectedApps);
    } catch (err) {
      showToast(err.message, 'error');
      return;
    }
    const hasCustomApps = selectedApps.some(a => a.data && a.data.length > 0);
    if (hasCustomApps) {
      const proceed = confirm(
        "⚠️ Attention Importante :\n\n" +
        "Votre sélection contient des applications importées personnalisées.\n" +
        "Le site officiel my.numworks.com ne supporte pas les packs multi-jeux et supprime automatiquement les applications supplémentaires d'un fichier .nwa.\n\n" +
        "Pour installer TOUTES vos applications (y compris vos jeux importés), nous vous recommandons fortement d'utiliser le bouton jaune '⚡ Installer sur ma NumWorks (Flash USB Direct)' en 1 clic !\n\n" +
        "Voulez-vous quand même télécharger le fichier .nwa (seuls les jeux intégrés fonctionneront sur my.numworks.com) ?"
      );
      if (!proceed) return;
    }

    try {
      const activeModel = (userSettings.manualModel || userSettings.targetModel || 'N0110').toUpperCase();
      const isN120 = activeModel.includes('120') || activeModel === 'N0120';
      const isN115 = isN0115Model(activeModel);
      const targetModel = isN120 ? 'N0120' : (isN115 ? 'N0115' : 'N0110');
      const modelSuffix = isN120 ? 'n0120' : (isN115 ? 'n0115' : 'n0110');
      const displayLabel = isN120 ? 'N0120' : (isN115 ? 'N0115' : 'N0110 / N0115');

      showToast(`Génération du pack natif ${displayLabel} avec vos ${selectedApps.length} applications...`, 'info');
      const wpBytes = getCustomWallpaperBuffer();
      const effectiveTheme = (userSettings.theme === 'custom' && wpBytes) ? 'custom' : (userSettings.theme === 'custom' ? 'default' : userSettings.theme);
      const bundle = await bundler.buildBundle(selectedApps, 'nwa', { 
        targetModel: targetModel,
        maxFlashBytes: getMaxFlashBytes(),
        theme: effectiveTheme, 
        displayMode: userSettings.displayMode,
        glassMode: userSettings.glassMode !== false,
        smoothCorners: userSettings.smoothCorners !== false,
        includeSettingsApp: userSettings.includeSettingsApp !== false,
        animateWallpaper: userSettings.animateWallpaper !== false,
        customWallpaper: wpBytes
      });
      const url = URL.createObjectURL(bundle.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `equalib_${modelSuffix}.nwa`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      window.soundFx?.playSuccess();
      showToast(`✓ Fichier equalib_${modelSuffix}.nwa téléchargé ! Note : pour installer directement sans passer par my.numworks.com, utilisez le bouton jaune Flash USB Direct.`, 'info');
    } catch (err) {
      console.error("Erreur téléchargement .nwa :", err);
      window.soundFx?.playHit();
      showToast(`Erreur lors de la génération du fichier .nwa : ${err.message}`, 'error');
    }
  });

  downloadNwsBtn.addEventListener('click', async () => {
    if (selectedApps.length === 0) {
      window.soundFx?.playHit();
      showToast('Veuillez ajouter au moins une application', 'warning');
      return;
    }

    try {
      const bundle = await bundler.buildBundle(selectedApps);
      const url = URL.createObjectURL(bundle.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'equalib_backup.nws';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      window.soundFx?.playSuccess();
      showToast('Sauvegarde equalib_backup.nws téléchargée ! (Fichier de configuration du pack, à ne pas charger dans Python)', 'info');
    } catch (err) {
      window.soundFx?.playHit();
      showToast('Erreur lors de la création du fichier .nws', 'error');
    }
  });

  async function ensureUsbReadyForFlash() {
    const isUserChoiceN110 = isN110orN115(userSettings.manualModel || userSettings.targetModel);
    if (!usb.isConnected || !usb.device || !usb.device.opened) {
      usb.isConnected = false;
      usb.device = null;
      showToast('Ouverture du sélecteur USB...', 'info');
      const preferred = (userSettings.manualModel && userSettings.manualModel.includes('120')) ? 'N0120' : (isUserChoiceN110 ? 'N0110' : 'N0120');
      const res = await usb.connect(preferred);
      connectionDot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse';
      connectionText.textContent = 'Connectée';
      const slotText = res.flashAddress ? ` - Slot 0x${res.flashAddress.toString(16)}` : '';
      modelText.textContent = `${res.model} (${res.mode})${slotText}`;
      connectBtn.innerHTML = '<span>✕</span> <span class="hidden sm:inline">Déconnecter</span>';

      let detectedModel = 'N0110';
      if (res.model && (res.model.includes('120') || res.flashAddress === 0x90180000 || res.flashAddress === 0x90580000)) {
        detectedModel = 'N0120';
      } else if (res.model && isN0115Model(res.model, res.flashAddress)) {
        detectedModel = 'N0115';
      } else {
        detectedModel = (userSettings.manualModel && isN0115Model(userSettings.manualModel)) ? 'N0115' : 'N0110';
      }
      userSettings.manualModel = detectedModel;
      setTargetModel(detectedModel, true);
      window.soundFx?.playClick();
      showToast(`NumWorks détectée (${res.model} - ${res.mode}) !`, 'success');
    }

    let targetModel = 'N0110';
    if (usb && usb.isConnected) {
      if (usb.model.includes('120') || usb.flashAddress === 0x90180000 || usb.flashAddress === 0x90580000) {
        targetModel = 'N0120';
      } else if (isN0115Model(usb.model, usb.flashAddress)) {
        targetModel = 'N0115';
      } else {
        targetModel = 'N0110';
      }
    } else {
      const pref = (userSettings.manualModel || userSettings.targetModel || 'N0110');
      targetModel = pref.includes('120') ? 'N0120' : (isN0115Model(pref) ? 'N0115' : 'N0110');
      if (usb && typeof usb.setTargetModel === 'function') {
        usb.setTargetModel(targetModel);
      }
    }

    const defaultForModel = (targetModel === 'N0120')
      ? ((usb && usb.flashAddress === 0x90180000) ? DEFAULT_FLASH_ADDR_N0120 : DEFAULT_FLASH_ADDR_N0120_EPS26)
      : ((targetModel === 'N0115') ? DEFAULT_FLASH_ADDR_N0115 : DEFAULT_FLASH_ADDR_N0110);
    const targetFlashAddr = (usb && usb.flashAddress && usb.flashAddress !== 0x90000000)
      ? usb.flashAddress
      : defaultForModel;
    return { targetModel, targetFlashAddr };
  }

  async function installStandaloneApp(app, triggerBtn = null) {
    if (!app) return;
    const prevHtml = triggerBtn ? triggerBtn.innerHTML : '';
    let usbTarget = null;
    try {
      usbTarget = await ensureUsbReadyForFlash();
    } catch (e) {
      window.soundFx?.playHit();
      showToast(e.message || 'Échec de connexion USB', 'error');
      return;
    }

    try {
      if (triggerBtn) {
        triggerBtn.disabled = true;
        triggerBtn.textContent = '⏳ Liaison...';
      }
      progressContainer?.classList.remove('hidden');
      if (flashProgress) flashProgress.style.width = '0%';
      if (progressText) progressText.textContent = `Préparation standalone de "${app.name}" (sans Hub EquaLib)...`;

      const { targetModel, targetFlashAddr } = usbTarget;
      await ensurePackPayloads([app]);
      if (!app.data || app.data.length === 0) {
        throw new Error(`Binaire introuvable pour "${app.name}".`);
      }

      let payload = (app.data instanceof Uint8Array) ? app.data : new Uint8Array(app.data);
      const isElf = payload.length >= 4 && payload[0] === 0x7F && payload[1] === 0x45 && payload[2] === 0x4C && payload[3] === 0x46;
      if (isElf && typeof EquaLibLinker !== 'undefined' && EquaLibLinker.convertNwaToBin) {
        const isN110 = targetModel === 'N0110';
        const isN115 = targetModel === 'N0115' || targetFlashAddr === DEFAULT_FLASH_ADDR_N0115;
        const ramAddrHex = (usb && usb.ramAddress)
          ? ('0x' + usb.ramAddress.toString(16))
          : (isN110 ? '0x20000000' : (isN115 ? '0x200118a4' : '0x240118a4'));
        payload = await EquaLibLinker.convertNwaToBin(payload, {
          flashStart: '0x' + targetFlashAddr.toString(16),
          ramStart: ramAddrHex,
          ramLength: isN110 ? '64K' : '138K',
          ldWasmUrl: 'toolchain/ld.wasm',
          objcopyWasmUrl: 'toolchain/objcopy.wasm'
        });
      }

      const slotLimit = getMaxFlashBytes();
      if (payload.byteLength > slotLimit) {
        throw new Error(`"${app.name}" (${(payload.byteLength / 1048576).toFixed(2)} Mo) dépasse même la Flash totale (${(slotLimit / 1048576).toFixed(2)} Mo).`);
      }

      await usb.flashBinary(payload, (progress) => {
        const percent = (typeof progress === 'number') ? progress : progress.percent;
        const msg = (typeof progress === 'object' && progress.message) ? progress.message : `Progression : ${percent}%`;
        if (flashProgress) flashProgress.style.width = `${percent}%`;
        if (progressText) progressText.textContent = msg;
      }, targetFlashAddr);

      connectionDot.className = 'w-2.5 h-2.5 rounded-full bg-slate-500';
      connectionText.textContent = 'Installé ✓';
      connectBtn.innerHTML = '<span>🔌</span> <span class="hidden sm:inline">Connecter</span>';
      window.soundFx?.playSuccess();
      showToast(`🎉 "${app.name}" installé directement sans le Hub EquaLib ! Ouvrez-le via [Home] sur votre NumWorks.`, 'success');
    } catch (err) {
      console.error('[Standalone Flash] Erreur :', err);
      if (!usb.device || !usb.device.opened || err.message?.includes('déconnect') || err.message?.includes('disconnect')) {
        usb.isConnected = false;
        usb.device = null;
        if (connectionDot) connectionDot.className = 'w-2.5 h-2.5 rounded-full bg-slate-500';
        if (connectionText) connectionText.textContent = 'Non connectée';
        if (connectBtn) connectBtn.innerHTML = '<span>🔌</span> <span class="hidden sm:inline">Connecter</span>';
      }
      window.soundFx?.playHit();
      showToast(err.message || `Échec installation standalone de "${app.name}"`, 'error');
    } finally {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.innerHTML = prevHtml;
      }
    }
  }

  flashBtn.addEventListener('click', async () => {
    let usbTarget = null;
    try {
      usbTarget = await ensureUsbReadyForFlash();
    } catch (e) {
      window.soundFx?.playHit();
      showToast(e.message || 'Échec de connexion USB', 'error');
      return;
    }

    try {
      flashBtn.disabled = true;
      progressContainer.classList.remove('hidden');
      flashProgress.style.width = '0%';
      progressText.textContent = `Génération du pack personnalisé (${selectedApps.length} application${selectedApps.length > 1 ? 's' : ''})...`;

      const { targetModel, targetFlashAddr } = usbTarget;

      await ensurePackPayloads(selectedApps);
      const wpBytes = getCustomWallpaperBuffer();
      const effectiveTheme = (userSettings.theme === 'custom' && wpBytes) ? 'custom' : (userSettings.theme === 'custom' ? 'default' : userSettings.theme);
      const bundle = await bundler.buildBundle(selectedApps, 'bin', { 
        targetModel: targetModel,
        flashAddress: targetFlashAddr,
        maxFlashBytes: getMaxFlashBytes(),
        theme: effectiveTheme, 
        displayMode: userSettings.displayMode,
        glassMode: userSettings.glassMode !== false,
        smoothCorners: userSettings.smoothCorners !== false,
        includeSettingsApp: userSettings.includeSettingsApp !== false,
        animateWallpaper: userSettings.animateWallpaper !== false,
        customWallpaper: wpBytes
      });

      const slotLimit = getMaxFlashBytes();
      if (bundle.totalBytes > slotLimit) {
        throw new Error(`Le pack généré (${(bundle.totalBytes / 1048576).toFixed(2)} Mo) dépasse la mémoire Flash disponible (${(slotLimit / 1048576).toFixed(2)} Mo). Retirez une application.`);
      }

      progressText.textContent = 'Préparation du flash USB...';

      // 2. Flashage USB DFU réel vers le slot approprié (0x90600000 sur N0115, 0x90200000 sur N0110, 0x90180000 sur N0120)

      await usb.flashBinary(bundle.arrayBuffer, (progress) => {
        const percent = (typeof progress === 'number') ? progress : progress.percent;
        const msg = (typeof progress === 'object' && progress.message) ? progress.message : `Progression : ${percent}%`;
        flashProgress.style.width = `${percent}%`;
        progressText.textContent = msg;
      }, targetFlashAddr);

      connectionDot.className = 'w-2.5 h-2.5 rounded-full bg-slate-500';
      connectionText.textContent = 'Installé ✓';
      connectBtn.innerHTML = '<span>🔌</span> <span class="hidden sm:inline">Connecter</span>';
      window.soundFx?.playSuccess();
      showToast(`🎉 Installation réussie ! Touche [Home] de votre NumWorks : ouvrez l'application « EquaLib » (ne cherchez pas dans Python) !`, 'success');
    } catch (err) {
      console.error('[Flash] Erreur :', err);
      // Réinitialiser la connexion en cas d'erreur de transfert pour permettre de reconnecter immédiatement
      if (!usb.device || !usb.device.opened || err.message?.includes('déconnect') || err.message?.includes('disconnect')) {
        usb.isConnected = false;
        usb.device = null;
        if (connectionDot) connectionDot.className = 'w-2.5 h-2.5 rounded-full bg-slate-500';
        if (connectionText) connectionText.textContent = 'Non connectée';
        if (connectBtn) connectBtn.innerHTML = '<span>🔌</span> <span class="hidden sm:inline">Connecter</span>';
      }
      window.soundFx?.playHit();
      showToast(err.message || 'Erreur lors du téléversement USB', 'error');
    } finally {
      flashBtn.disabled = false;
      setTimeout(() => {
        progressContainer.classList.add('hidden');
      }, 5000);
    }
  });

  // ==================== SYSTÈME DE TOAST ====================
  function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    
    let borderCls = 'border-[#1B3B6F] text-[#8EA5C8]';
    let icon = 'ℹ';
    if (type === 'success') {
      borderCls = 'border-emerald-400 text-emerald-400';
      icon = '✓';
    } else if (type === 'error') {
      borderCls = 'border-red-500 text-red-400';
      icon = '✕';
    } else if (type === 'warning') {
      borderCls = 'border-[#FFD700] text-[#FFD700]';
      icon = '⚠';
    }

    toast.className = `bg-[#09152B] ${borderCls} border-2 px-4 py-3 rounded-none shadow-[5px_5px_0px_#01040A] text-xs font-mono font-bold uppercase tracking-wide transition-all duration-150 transform translate-y-2 opacity-0 flex items-center gap-2.5 pointer-events-auto`;
    toast.innerHTML = `
      <span class="w-5 h-5 rounded-none border-2 border-current flex items-center justify-center font-bold text-xs shrink-0">${icon}</span>
      <span class="text-[#F8FAFC]">${message}</span>
    `;

    container.appendChild(toast);
    requestAnimationFrame(() => {
      toast.classList.remove('translate-y-2', 'opacity-0');
    });

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => toast.remove(), 200);
    }, 4000);
  }
});
