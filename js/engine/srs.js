/* Lightweight spaced-repetition (Leitner-style) word mastery & smart deck builder */
window.BA = window.BA || {};

(function () {
  function normalizeKey(en) {
    return String(en || '').trim().toUpperCase();
  }

  function ensureStats(srs, key) {
    if (!srs[key]) {
      srs[key] = { hits: 0, misses: 0, streak: 0, box: 0, lastSeen: 0, nextReview: 0 };
    }
    return srs[key];
  }

  // Intervals in milliseconds per Leitner box (0..4)
  const BOX_INTERVALS = [
    0,                 // Box 0: immediate / struggling
    2 * 60 * 1000,     // Box 1: 2 min
    15 * 60 * 1000,    // Box 2: 15 min
    6 * 60 * 60 * 1000,// Box 3: 6 hours
    24 * 60 * 60 * 1000// Box 4: 1 day (mastered!)
  ];

  function recordResult(profile, wordEn, isCorrect) {
    if (!profile) return false;
    profile.srs = profile.srs || {};
    const key = normalizeKey(wordEn);
    const st = ensureStats(profile.srs, key);
    const wasMastered = st.box >= 3;
    const now = Date.now();

    st.lastSeen = now;
    if (isCorrect) {
      st.hits += 1;
      st.streak += 1;
      st.box = Math.min(4, st.box + 1);
      st.nextReview = now + BOX_INTERVALS[st.box];
    } else {
      st.misses += 1;
      st.streak = 0;
      st.box = 0;
      st.nextReview = now;
    }

    return !wasMastered && st.box >= 3; // true if newly mastered!
  }

  function isMastered(profile, wordEn) {
    const st = profile?.srs?.[normalizeKey(wordEn)];
    return Boolean(st && st.box >= 3);
  }

  function countMastered(profile, allWords) {
    if (!profile || !profile.srs) return 0;
    const seen = new Set();
    let count = 0;
    allWords.forEach((w) => {
      const k = normalizeKey(w.en);
      if (seen.has(k)) return;
      seen.add(k);
      if (profile.srs[k] && profile.srs[k].box >= 3) count += 1;
    });
    return count;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /* Smartly selects `count` distinct words:
     1) Due/struggling words (box 0 or overdue)
     2) Unseen new words
     3) Older review words
  */
  function pickSessionWords(profile, pool, count) {
    const now = Date.now();
    const unique = [];
    const seen = new Set();
    pool.forEach((w) => {
      const k = normalizeKey(w.en);
      if (!seen.has(k) && w.en && w.he) {
        seen.add(k);
        unique.push({ ...w, en: k });
      }
    });

    if (unique.length <= count) return shuffle(unique);

    const struggling = [];
    const unseen = [];
    const rest = [];

    unique.forEach((w) => {
      const st = profile?.srs?.[w.en];
      if (!st) {
        unseen.push(w);
      } else if (st.box === 0 || (st.nextReview && st.nextReview <= now)) {
        struggling.push(w);
      } else {
        rest.push(w);
      }
    });

    const ordered = [
      ...shuffle(struggling),
      ...shuffle(unseen),
      ...shuffle(rest)
    ];

    return shuffle(ordered.slice(0, count));
  }

  function buildChoices(targetWord, pool, choiceCount) {
    const targetKey = normalizeKey(targetWord.en);
    const others = [];
    const seen = new Set([targetKey]);

    shuffle(pool).forEach((w) => {
      const k = normalizeKey(w.en);
      if (!seen.has(k) && w.en && w.he) {
        seen.add(k);
        others.push({ ...w, en: k });
      }
    });

    const decoys = others.slice(0, Math.max(0, choiceCount - 1));
    return shuffle([{ ...targetWord, en: targetKey }, ...decoys]);
  }

  window.BA.srs = {
    normalizeKey,
    recordResult,
    isMastered,
    countMastered,
    pickSessionWords,
    buildChoices,
    shuffle
  };
})();
