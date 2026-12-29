/* Multi-profile persistence with clean migration from v1 grimble_profiles */
window.BA = window.BA || {};

(function () {
  const STORE_KEY = 'beard_and_axe_v2';
  const LEGACY_KEY = 'grimble_profiles';

  function createDefaultProfile(name) {
    return {
      name,
      gold: 60,
      level: 1,
      bestStreak: 0,
      unlocked: window.BA.data.getStarterIds(),
      equipped: {
        axe: 'axe_iron',
        shield: 'shield_wood',
        hat: 'helm_default',
        beard: 'beard_silver',
        accessory: null
      },
      activePacks: ['home', 'heroes'],
      customWords: [],
      srs: {}
    };
  }

  function createDefaultStore() {
    return {
      activeProfile: null,
      settings: {
        muted: false,
        skipForge: false,
        autoSpeak: true
      },
      profiles: {}
    };
  }

  function migrateLegacy(store) {
    try {
      const raw = localStorage.getItem(LEGACY_KEY);
      if (!raw) return store;
      const legacy = JSON.parse(raw);
      if (!legacy || typeof legacy !== 'object') return store;

      Object.keys(legacy).forEach((name) => {
        if (store.profiles[name]) return;
        const old = legacy[name] || {};
        const p = createDefaultProfile(name);
        p.gold = Math.max(60, Math.round((old.score || 0) * 0.5));
        p.level = Math.max(1, Number(old.maxLevel) || 1);
        // Carry over unlocked items that still exist
        if (Array.isArray(old.items)) {
          old.items.forEach((id) => {
            if (window.BA.data.getShopItem(id) && !p.unlocked.includes(id)) {
              p.unlocked.push(id);
            }
          });
        }
        store.profiles[name] = p;
      });
      const first = Object.keys(store.profiles)[0];
      if (!store.activeProfile && first) store.activeProfile = first;
    } catch (e) {
      console.warn('Legacy migration skipped:', e);
    }
    return store;
  }

  let cache = null;

  function load() {
    if (cache) return cache;
    let store = null;
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) store = JSON.parse(raw);
    } catch (e) {
      store = null;
    }

    if (!store || typeof store !== 'object') {
      store = createDefaultStore();
      store = migrateLegacy(store);
    }

    store.settings = {
      muted: false,
      skipForge: false,
      autoSpeak: true,
      ...(store.settings || {})
    };
    store.profiles = store.profiles || {};

    // Ensure at least one clean starter profile exists
    if (Object.keys(store.profiles).length === 0) {
      const p = createDefaultProfile('גרימבל');
      store.profiles['גרימבל'] = p;
      store.activeProfile = 'גרימבל';
    }

    if (!store.activeProfile || !store.profiles[store.activeProfile]) {
      store.activeProfile = Object.keys(store.profiles)[0];
    }

    cache = store;
    save();
    return cache;
  }

  function save() {
    if (!cache) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(cache));
    } catch (e) {
      console.warn('Storage save failed:', e);
    }
  }

  function getActiveProfile() {
    const store = load();
    const p = store.profiles[store.activeProfile];
    if (!p.activePacks || p.activePacks.length === 0) p.activePacks = ['home'];
    if (!p.unlocked) p.unlocked = window.BA.data.getStarterIds();
    if (!p.equipped) p.equipped = { axe: 'axe_iron', shield: 'shield_wood', hat: 'helm_default', beard: 'beard_silver', accessory: null };
    if (!p.customWords) p.customWords = [];
    if (!p.srs) p.srs = {};
    return p;
  }

  function getSettings() {
    return load().settings;
  }

  function createProfile(name) {
    const clean = String(name || '').trim().slice(0, 16);
    if (!clean) return { ok: false, error: 'נא להזין שם שחקן' };
    const store = load();
    if (store.profiles[clean]) return { ok: false, error: 'שחקן בשם זה כבר קיים' };
    store.profiles[clean] = createDefaultProfile(clean);
    store.activeProfile = clean;
    save();
    return { ok: true, profile: store.profiles[clean] };
  }

  function switchProfile(name) {
    const store = load();
    if (!store.profiles[name]) return false;
    store.activeProfile = name;
    save();
    return true;
  }

  function deleteProfile(name) {
    const store = load();
    if (Object.keys(store.profiles).length <= 1) {
      return { ok: false, error: 'חייב להישאר לפחות שחקן אחד' };
    }
    delete store.profiles[name];
    if (store.activeProfile === name) {
      store.activeProfile = Object.keys(store.profiles)[0];
    }
    save();
    return { ok: true };
  }

  function getActiveWordPool(profile) {
    const p = profile || getActiveProfile();
    const pool = [];
    window.BA.data.WORD_PACKS.forEach((pack) => {
      if (p.activePacks.includes(pack.id)) {
        pool.push(...pack.words);
      }
    });
    if (Array.isArray(p.customWords) && p.customWords.length > 0) {
      pool.push(...p.customWords);
    }
    // Safety fallback if user unchecked everything
    if (pool.length < 4) {
      pool.push(...window.BA.data.WORD_PACKS[0].words);
    }
    return pool;
  }

  function getAllWords(profile) {
    const p = profile || getActiveProfile();
    const all = [];
    window.BA.data.WORD_PACKS.forEach((pack) => all.push(...pack.words));
    if (Array.isArray(p.customWords)) all.push(...p.customWords);
    return all;
  }

  function computePlayerStats(profile) {
    const p = profile || getActiveProfile();
    let maxHp = 100;
    let baseDmg = 28;
    let block = 0;
    let bonusTime = 0;

    Object.values(p.equipped || {}).forEach((id) => {
      if (!id) return;
      const item = window.BA.data.getShopItem(id);
      if (!item) return;
      if (item.dmgBonus) baseDmg += item.dmgBonus;
      if (item.blockBonus) block += item.blockBonus;
      if (item.hpBonus) maxHp += item.hpBonus;
      if (item.timeBonus) bonusTime += item.timeBonus;
    });

    return { maxHp, baseDmg, block, bonusTime };
  }

  window.BA.storage = {
    load,
    save,
    getActiveProfile,
    getSettings,
    createProfile,
    switchProfile,
    deleteProfile,
    getActiveWordPool,
    getAllWords,
    computePlayerStats
  };
})();
