/* Main game state machine & UI controller for Beard & Axe v2 */
window.BA = window.BA || {};

(function () {
  const $ = (id) => document.getElementById(id);

  const FORGE_BATCH = 4;
  const BONUS_MS_BASE = 4800;
  const COUNTER_MS_BASE = 7500;

  let screen = 'lobby'; // lobby | forge | battle | victory | defeat
  let currentBoss = null;
  let sessionWords = [];
  let forgeIdx = 0;

  // Battle runtime state
  let playerHp = 100;
  let playerMaxHp = 100;
  let enemyHp = 100;
  let enemyMaxHp = 100;
  let enemyShielded = false;
  let combo = 0;
  let turnNumber = 0;
  let currentTurn = null; // { type: 'attack'|'parry'|'special', word, bonusWindow, counterWindow, startAt, resolved }
  let timerRaf = null;
  let nextActionTimeout = null;
  let currentWordQueue = [];

  // Battle stats for summary
  let runGold = 0;
  let runHits = 0;
  let runMisses = 0;
  let runNewlyMastered = 0;
  let runMissedWords = [];

  // Spelling state
  let spellTiles = [];   // [{ ch, used }]
  let spellPicked = [];  // indices into spellTiles

  /* ---------------- VIEW & HUD HELPERS ---------------- */
  function setScreen(next) {
    screen = next;
    $('app').setAttribute('data-screen', next);
    ['panel-lobby', 'panel-forge', 'panel-battle', 'panel-victory', 'panel-defeat'].forEach((id) => {
      $(id).classList.toggle('hidden', id !== `panel-${next}`);
    });

    const inRun = next === 'forge' || next === 'battle';
    $('btn-home').classList.toggle('hidden', next === 'lobby');
    $('battle-hud').classList.toggle('hidden', next !== 'battle');
    $('actor-enemy').classList.toggle('hidden', !['battle', 'victory', 'defeat'].includes(next));

    if (!inRun) stopTimer();
    clearTimeout(nextActionTimeout);
  }

  function renderTopHud() {
    const profile = window.BA.storage.getActiveProfile();
    const settings = window.BA.storage.getSettings();
    const boss = window.BA.data.getBossForLevel(profile.level);

    $('hud-profile-name').textContent = profile.name;
    $('hud-gold').textContent = String(profile.gold);
    $('hud-level').textContent = `שלב ${profile.level}`;
    $('hud-biome-name').textContent = screen === 'lobby' || screen === 'forge' ? 'הנפחייה' : boss.biomeName;

    const muteSlot = $('mute-icon-slot');
    muteSlot.setAttribute('data-icon', settings.muted ? 'mute' : 'volume');
    muteSlot.innerHTML = window.BA.icons.svg(settings.muted ? 'mute' : 'volume');
    $('btn-mute').setAttribute('aria-pressed', String(settings.muted));
  }

  function renderActors() {
    const profile = window.BA.storage.getActiveProfile();
    const charged = combo >= 3 || screen === 'forge';
    $('grimble-svg-slot').innerHTML = window.BA.characters.renderGrimble(profile.equipped, charged);

    if (currentBoss) {
      $('enemy-svg-slot').innerHTML = window.BA.characters.renderBoss(currentBoss.id, enemyShielded);
    }
  }

  function renderLobby() {
    setScreen('lobby');
    const profile = window.BA.storage.getActiveProfile();
    currentBoss = window.BA.data.getBossForLevel(profile.level);

    $('biome-layer').innerHTML = window.BA.characters.renderBiome('forge');
    $('lobby-subtitle').textContent = `${currentBoss.taunt}`;
    $('stat-mastered').textContent = String(window.BA.srs.countMastered(profile, window.BA.storage.getAllWords(profile)));
    $('stat-best-streak').textContent = String(profile.bestStreak || 0);

    $('actor-enemy').classList.remove('is-defeated', 'is-attacking', 'is-hurt');
    $('actor-grimble').classList.remove('is-attacking', 'is-parrying', 'is-hurt');

    renderTopHud();
    renderActors();
  }

  function updateBattleHud() {
    $('player-hp-text').textContent = `${Math.max(0, playerHp)}/${playerMaxHp}`;
    $('enemy-hp-text').textContent = `${Math.max(0, enemyHp)}/${enemyMaxHp}`;
    $('player-hp-fill').style.transform = `scaleX(${Math.max(0, Math.min(1, playerHp / playerMaxHp))})`;
    $('enemy-hp-fill').style.transform = `scaleX(${Math.max(0, Math.min(1, enemyHp / enemyMaxHp))})`;
    $('enemy-name').textContent = currentBoss ? currentBoss.name : '';

    const pips = $('combo-pips').querySelectorAll('.combo-pip');
    pips.forEach((pip, i) => pip.classList.toggle('is-lit', i < Math.min(3, combo)));

    const statusEl = $('enemy-status');
    if (enemyShielded && currentBoss) {
      statusEl.classList.remove('hidden');
      $('enemy-status-text').textContent = currentBoss.specialLabel;
      const iconSlot = statusEl.querySelector('.icon-slot');
      iconSlot.innerHTML = window.BA.icons.svg(currentBoss.specialIcon);
    } else {
      statusEl.classList.add('hidden');
    }
  }

  function updateIntentBadge(type) {
    const badge = $('enemy-intent');
    badge.classList.remove('is-heavy', 'is-shield', 'is-special');
    if (type === 'parry') {
      badge.classList.add('is-heavy');
      $('enemy-intent-icon').innerHTML = window.BA.icons.svg('shield');
      $('enemy-intent-text').textContent = 'מכה כבדה!';
    } else if (type === 'special') {
      badge.classList.add('is-special');
      $('enemy-intent-icon').innerHTML = window.BA.icons.svg('flame');
      $('enemy-intent-text').textContent = 'מכת רונה';
    } else {
      $('enemy-intent-icon').innerHTML = window.BA.icons.svg('sword');
      $('enemy-intent-text').textContent = 'תקיפה';
    }
  }

  /* ---------------- FX: FLOATING NUMBERS & SPARKS ---------------- */
  function spawnFloat(side, text, kind) {
    const layer = $('float-layer');
    const el = document.createElement('div');
    el.className = `float-num float-num--${kind}`;
    el.textContent = text;
    el.style.left = side === 'enemy' ? '68%' : '32%';
    el.style.top = '38%';
    layer.appendChild(el);
    setTimeout(() => el.remove(), 840);
  }

  function spawnSparks(side, color, count) {
    const layer = $('fx-layer');
    const originX = side === 'enemy' ? 68 : 32;
    const originY = 58;
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      sp.className = 'spark';
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = 36 + Math.random() * 54;
      sp.style.left = `${originX}%`;
      sp.style.top = `${originY}%`;
      sp.style.background = color;
      sp.style.setProperty('--dx', `${Math.round(Math.cos(angle) * dist)}px`);
      sp.style.setProperty('--dy', `${Math.round(Math.sin(angle) * dist)}px`);
      layer.appendChild(sp);
      setTimeout(() => sp.remove(), 480);
    }
  }

  function pulseClass(el, cls, ms) {
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), ms);
  }

  /* ---------------- RUN START & FORGE PHASE ---------------- */
  function startRun() {
    window.BA.audio.unlock();
    const profile = window.BA.storage.getActiveProfile();
    const settings = window.BA.storage.getSettings();
    const pool = window.BA.storage.getActiveWordPool(profile);

    currentBoss = window.BA.data.getBossForLevel(profile.level);
    sessionWords = window.BA.srs.pickSessionWords(profile, pool, FORGE_BATCH);
    combo = 0;
    turnNumber = 0;
    runGold = 0;
    runHits = 0;
    runMisses = 0;
    runNewlyMastered = 0;
    runMissedWords = [];
    enemyShielded = false;

    if (settings.skipForge) {
      startBattle();
    } else {
      startForge();
    }
  }

  function startForge() {
    setScreen('forge');
    forgeIdx = 0;
    $('biome-layer').innerHTML = window.BA.characters.renderBiome('forge');
    renderTopHud();
    renderActors();
    renderForgeCard();
  }

  function renderForgeCard() {
    const word = sessionWords[forgeIdx];
    if (!word) {
      startBattle();
      return;
    }

    $('forge-dots').innerHTML = sessionWords
      .map((_, i) => `<span class="forge-dot${i < forgeIdx ? ' is-done' : (i === forgeIdx ? ' is-current' : '')}"></span>`)
      .join('');

    $('forge-en').textContent = word.en;
    $('forge-phonetic').textContent = word.ph || '';
    $('forge-phonetic').classList.toggle('hidden', !word.ph);
    $('forge-he').textContent = word.he;
    $('forge-example').textContent = word.ex || '';
    $('forge-example').classList.toggle('hidden', !word.ex);

    $('forge-charge-label').textContent =
      forgeIdx === sessionWords.length - 1 ? 'רונה אחרונה — לצאת לקרב!' : 'חרוט רונה על הגרזן';

    if (window.BA.storage.getSettings().autoSpeak) {
      window.BA.audio.speak(word.en);
    }
  }

  function chargeForgeRune() {
    window.BA.audio.play('anvil');
    spawnSparks('player', '#f3c35c', 8);
    forgeIdx += 1;
    if (forgeIdx >= sessionWords.length) {
      startBattle();
    } else {
      renderForgeCard();
    }
  }

  /* ---------------- BATTLE PHASE ---------------- */
  function startBattle() {
    const profile = window.BA.storage.getActiveProfile();
    const stats = window.BA.storage.computePlayerStats(profile);

    playerMaxHp = stats.maxHp;
    playerHp = stats.maxHp;
    enemyMaxHp = currentBoss.maxHp;
    enemyHp = currentBoss.maxHp;
    enemyShielded = false;
    currentWordQueue = window.BA.srs.shuffle(sessionWords);

    $('actor-enemy').classList.remove('is-defeated', 'is-attacking', 'is-hurt');
    $('actor-grimble').classList.remove('is-attacking', 'is-parrying', 'is-hurt');
    $('biome-layer').innerHTML = window.BA.characters.renderBiome(currentBoss.biome);

    setScreen('battle');
    renderTopHud();
    renderActors();
    updateBattleHud();
    startNextTurn();
  }

  function pickNextTurnWord() {
    if (currentWordQueue.length === 0) {
      const profile = window.BA.storage.getActiveProfile();
      const pool = window.BA.storage.getActiveWordPool(profile);
      currentWordQueue = window.BA.srs.shuffle(
        window.BA.srs.pickSessionWords(profile, pool, Math.max(4, sessionWords.length))
      );
    }
    return currentWordQueue.pop();
  }

  function pickTurnType() {
    // Special spelling strike when combo reaches 3! (only for words <= 8 letters)
    if (combo >= 3) return 'special';
    // Every 3rd turn (starting turn 3) enemy prepares a heavy blow -> Parry check!
    if (turnNumber > 0 && turnNumber % 3 === 0) return 'parry';
    return 'attack';
  }

  function startNextTurn() {
    if (screen !== 'battle') return;
    if (enemyHp <= 0) { finishVictory(); return; }
    if (playerHp <= 0) { finishDefeat(); return; }

    turnNumber += 1;
    const profile = window.BA.storage.getActiveProfile();
    const stats = window.BA.storage.computePlayerStats(profile);
    const word = pickNextTurnWord();
    let type = pickTurnType();

    // Keep spelling friendly on very long words
    if (type === 'special' && word.en.length > 8) type = 'attack';

    // Boss periodically raises a shield right before normal turns
    if (turnNumber % 4 === 0 && !enemyShielded && enemyHp > enemyMaxHp * 0.25) {
      enemyShielded = true;
      renderActors();
      updateBattleHud();
      spawnFloat('enemy', currentBoss.specialLabel, 'parry');
    }

    currentTurn = {
      type,
      word,
      bonusWindow: BONUS_MS_BASE + stats.bonusTime,
      counterWindow: COUNTER_MS_BASE,
      startAt: performance.now(),
      resolved: false
    };

    $('battle-feedback').classList.add('hidden');
    updateIntentBadge(type);

    const badge = $('turn-badge');
    badge.className = 'turn-badge';
    if (type === 'parry') {
      badge.classList.add('is-parry');
      badge.textContent = 'הדיפה! תרגם לעברית';
    } else if (type === 'special') {
      badge.classList.add('is-special');
      badge.textContent = 'מכת רונה · איות (CRIT x2)';
    } else {
      badge.textContent = 'מתקפת גרזן';
    }

    const promptEl = $('battle-prompt-text');
    const hintEl = $('battle-prompt-hint');
    const optsEl = $('battle-options');
    const spellEl = $('battle-spelling');

    const pool = window.BA.storage.getActiveWordPool(profile);

    if (type === 'special') {
      promptEl.textContent = word.he;
      promptEl.classList.remove('is-en');
      hintEl.textContent = 'הרכב את המילה באנגלית מאותיות מבולגנות';
      optsEl.classList.add('hidden');
      spellEl.classList.remove('hidden');
      initSpelling(word.en);
    } else if (type === 'parry') {
      promptEl.textContent = word.en;
      promptEl.classList.add('is-en');
      hintEl.textContent = 'האויב מניף! בחר פירוש נכון כדי להדוף';
      spellEl.classList.add('hidden');
      optsEl.classList.remove('hidden');
      renderChoiceButtons(word, pool, 'he');
    } else {
      promptEl.textContent = word.he;
      promptEl.classList.remove('is-en');
      hintEl.textContent = 'בחר את התרגום המתאים באנגלית';
      spellEl.classList.add('hidden');
      optsEl.classList.remove('hidden');
      renderChoiceButtons(word, pool, 'en');
    }

    if (window.BA.storage.getSettings().autoSpeak) {
      window.BA.audio.speak(word.en);
    }

    startTurnTimer();
  }

  function renderChoiceButtons(targetWord, pool, langMode) {
    const container = $('battle-options');
    const choices = window.BA.srs.buildChoices(targetWord, pool, 4);
    container.innerHTML = '';

    choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `opt-btn${langMode === 'en' ? ' is-en' : ''}`;
      btn.setAttribute('data-en', choice.en);
      btn.innerHTML = `<span class="opt-key">${idx + 1}</span><span>${langMode === 'en' ? choice.en : choice.he}</span>`;
      btn.addEventListener('click', () => handleChoice(choice.en === targetWord.en, btn));
      container.appendChild(btn);
    });
  }

  /* ---------------- SPELLING SPECIAL STRIKE ---------------- */
  function initSpelling(targetEn) {
    const letters = targetEn.split('');
    // Add 1 distractor letter for gentle challenge on short words
    if (letters.length <= 5) {
      const extraPool = 'AEIOURSTLN'.split('').filter((ch) => !letters.includes(ch));
      if (extraPool.length > 0) letters.push(extraPool[Math.floor(Math.random() * extraPool.length)]);
    }
    spellTiles = window.BA.srs.shuffle(letters).map((ch) => ({ ch, used: false }));
    spellPicked = [];
    renderSpelling();
  }

  function renderSpelling() {
    const targetLen = currentTurn.word.en.length;
    const ansEl = $('spelling-answer');
    const bankEl = $('spelling-bank');

    ansEl.innerHTML = '';
    for (let i = 0; i < targetLen; i++) {
      const slot = document.createElement('button');
      slot.type = 'button';
      const tileIdx = spellPicked[i];
      if (tileIdx !== undefined) {
        slot.className = 'letter-slot is-filled';
        slot.textContent = spellTiles[tileIdx].ch;
        slot.addEventListener('click', () => {
          spellTiles[tileIdx].used = false;
          spellPicked.splice(i, 1);
          window.BA.audio.play('tap');
          renderSpelling();
        });
      } else {
        slot.className = 'letter-slot';
        slot.textContent = '';
        slot.disabled = true;
      }
      ansEl.appendChild(slot);
    }

    bankEl.innerHTML = '';
    spellTiles.forEach((tile, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'letter-tile';
      btn.textContent = tile.ch;
      btn.disabled = tile.used || spellPicked.length >= targetLen;
      btn.addEventListener('click', () => {
        if (tile.used || spellPicked.length >= targetLen) return;
        tile.used = true;
        spellPicked.push(idx);
        window.BA.audio.play('tap');
        renderSpelling();
      });
      bankEl.appendChild(btn);
    });

    $('btn-spelling-submit').disabled = spellPicked.length !== targetLen;
  }

  function submitSpelling() {
    if (!currentTurn || currentTurn.resolved || currentTurn.type !== 'special') return;
    const built = spellPicked.map((i) => spellTiles[i].ch).join('');
    resolveTurn(built === currentTurn.word.en, null, built);
  }

  function giveSpellingHint() {
    if (!currentTurn || currentTurn.resolved || currentTurn.type !== 'special') return;
    const target = currentTurn.word.en;
    // Find first mismatched or empty slot and place the correct letter
    let pos = spellPicked.findIndex((tileIdx, i) => spellTiles[tileIdx].ch !== target[i]);
    if (pos === -1) pos = spellPicked.length;
    if (pos >= target.length) return;

    // Release wrong tiles from pos onward
    const removed = spellPicked.splice(pos);
    removed.forEach((idx) => { spellTiles[idx].used = false; });

    const needed = target[pos];
    const matchIdx = spellTiles.findIndex((t) => !t.used && t.ch === needed);
    if (matchIdx !== -1) {
      spellTiles[matchIdx].used = true;
      spellPicked.push(matchIdx);
      window.BA.audio.play('anvil');
      renderSpelling();
    }
  }

  /* ---------------- FAIR 2-STAGE TIMER (Bonus -> Counter) ---------------- */
  function stopTimer() {
    if (timerRaf) {
      cancelAnimationFrame(timerRaf);
      timerRaf = null;
    }
  }

  function startTurnTimer() {
    stopTimer();
    const fill = $('timer-fill');
    const label = $('timer-label');

    const tick = (now) => {
      if (!currentTurn || currentTurn.resolved || screen !== 'battle') return;
      const elapsed = now - currentTurn.startAt;
      const { bonusWindow, counterWindow } = currentTurn;

      if (elapsed <= bonusWindow) {
        const pct = Math.max(0, 1 - elapsed / bonusWindow);
        fill.className = 'bar-fill bar-fill--bonus';
        fill.style.transform = `scaleX(${pct})`;
        label.textContent = `בונוס מהירות · ${((bonusWindow - elapsed) / 1000).toFixed(1)}s`;
      } else {
        const dangerElapsed = elapsed - bonusWindow;
        const pct = Math.max(0, 1 - dangerElapsed / counterWindow);
        fill.className = 'bar-fill bar-fill--danger';
        fill.style.transform = `scaleX(${pct})`;
        label.textContent = `מתקפת אויב · ${Math.max(0, (counterWindow - dangerElapsed) / 1000).toFixed(1)}s`;
        if (dangerElapsed >= counterWindow) {
          resolveTurn(false, null, null, true);
          return;
        }
      }
      timerRaf = requestAnimationFrame(tick);
    };

    timerRaf = requestAnimationFrame(tick);
  }

  /* ---------------- TURN RESOLUTION ---------------- */
  function handleChoice(isCorrect, clickedBtn) {
    if (!currentTurn || currentTurn.resolved) return;
    resolveTurn(isCorrect, clickedBtn, null, false);
  }

  function resolveTurn(isCorrect, clickedBtn, builtWord, timedOut) {
    if (!currentTurn || currentTurn.resolved) return;
    currentTurn.resolved = true;
    stopTimer();

    const profile = window.BA.storage.getActiveProfile();
    const stats = window.BA.storage.computePlayerStats(profile);
    const word = currentTurn.word;
    const elapsed = performance.now() - currentTurn.startAt;
    const isFast = elapsed <= currentTurn.bonusWindow;

    // Disable choice buttons immediately and highlight right answer
    $('battle-options').querySelectorAll('button').forEach((btn) => {
      btn.disabled = true;
      if (btn.getAttribute('data-en') === word.en) btn.classList.add('is-correct');
    });
    if (clickedBtn && !isCorrect) clickedBtn.classList.add('is-wrong');

    const feedback = $('battle-feedback');
    const newlyMastered = window.BA.srs.recordResult(profile, word.en, isCorrect);
    if (newlyMastered) runNewlyMastered += 1;

    if (isCorrect) {
      runHits += 1;
      combo += 1;
      if (combo > (profile.bestStreak || 0)) profile.bestStreak = combo;

      // Calculate damage
      let dmg = stats.baseDmg;
      const isCrit = currentTurn.type === 'special' || isFast;
      if (currentTurn.type === 'special') {
        dmg = Math.round(dmg * 2.1);
        combo = 0; // consumed rune strike!
      } else if (isFast) {
        dmg = Math.round(dmg * 1.35);
      }

      if (enemyShielded) {
        enemyShielded = false;
        dmg = Math.max(8, Math.round(dmg * 0.65));
        spawnFloat('enemy', 'המגן נשבר!', 'parry');
      }

      const goldGain = (isFast ? 14 : 8) + (currentTurn.type === 'special' ? 18 : 0);
      profile.gold += goldGain;
      runGold += goldGain;
      window.BA.storage.save();
      renderTopHud();

      if (currentTurn.type === 'parry') {
        window.BA.audio.play('parry');
        pulseClass($('actor-grimble'), 'is-parrying', 380);
        spawnSparks('player', '#9bc7e6', 10);
        spawnFloat('player', 'הדפת!', 'parry');
      } else {
        window.BA.audio.play(isCrit ? 'crit' : 'axe');
        pulseClass($('actor-grimble'), 'is-attacking', 420);
      }

      setTimeout(() => {
        enemyHp = Math.max(0, enemyHp - dmg);
        pulseClass($('actor-enemy'), 'is-hurt', 320);
        if (isCrit) pulseClass($('stage'), 'is-shaking', 240);
        spawnSparks('enemy', isCrit ? '#f3c35c' : '#e89050', isCrit ? 14 : 8);
        spawnFloat('enemy', `${isCrit ? 'CRIT ' : ''}-${dmg}`, isCrit ? 'crit' : 'hit');
        renderActors();
        updateBattleHud();
      }, 170);

      feedback.className = 'battle-feedback is-good';
      feedback.textContent = newlyMastered
        ? `שלטת במילה! ${word.en} = ${word.he} (+${goldGain} זהב)`
        : `${word.en} = ${word.he} · +${goldGain} זהב`;
      feedback.classList.remove('hidden');

      nextActionTimeout = setTimeout(() => {
        if (enemyHp <= 0) finishVictory();
        else startNextTurn();
      }, 820);
    } else {
      runMisses += 1;
      combo = 0;
      if (!runMissedWords.some((w) => w.en === word.en)) {
        runMissedWords.push(word);
      }
      // Put missed word back in queue so player practices it again soon!
      currentWordQueue.unshift(word);
      window.BA.storage.save();

      window.BA.audio.play('wrong');
      feedback.className = 'battle-feedback';
      feedback.textContent = timedOut
        ? `נגמר הזמן · התשובה: ${word.en} = ${word.he}`
        : `${builtWord ? `כתבת ${builtWord} · ` : ''}התשובה הנכונה: ${word.en} = ${word.he}`;
      feedback.classList.remove('hidden');

      setTimeout(() => {
        window.BA.audio.play('hurt');
        pulseClass($('actor-enemy'), 'is-attacking', 420);
      }, 280);

      setTimeout(() => {
        const rawDmg = currentTurn.type === 'parry' ? Math.round(currentBoss.dmg * 1.35) : currentBoss.dmg;
        const finalDmg = Math.max(5, rawDmg - stats.block);
        playerHp = Math.max(0, playerHp - finalDmg);
        pulseClass($('actor-grimble'), 'is-hurt', 320);
        pulseClass($('stage'), 'is-shaking', 240);
        spawnSparks('player', '#e06c4f', 9);
        spawnFloat('player', `-${finalDmg}`, 'dmg');
        updateBattleHud();
        renderActors();
      }, 450);

      nextActionTimeout = setTimeout(() => {
        if (playerHp <= 0) finishDefeat();
        else startNextTurn();
      }, 1350);
    }
  }

  /* ---------------- ENDINGS ---------------- */
  function finishVictory() {
    stopTimer();
    const profile = window.BA.storage.getActiveProfile();
    const bossBonus = 45 + profile.level * 12;
    profile.gold += bossBonus;
    runGold += bossBonus;
    profile.level += 1;
    window.BA.storage.save();

    window.BA.audio.play('victory');
    $('actor-enemy').classList.add('is-defeated');
    spawnSparks('enemy', '#f3c35c', 18);

    const total = Math.max(1, runHits + runMisses);
    const acc = Math.round((runHits / total) * 100);

    $('victory-title').textContent = `ניצחת את ${currentBoss.name}!`;
    $('victory-subtitle').textContent = currentBoss.defeatLine;
    $('res-gold').textContent = `+${runGold}`;
    $('res-accuracy').textContent = `${acc}%`;
    $('res-mastered').textContent = String(runNewlyMastered);

    setScreen('victory');
    renderTopHud();
  }

  function finishDefeat() {
    stopTimer();
    window.BA.audio.play('defeat');

    const missedEl = $('defeat-missed-list');
    missedEl.innerHTML = runMissedWords.length === 0
      ? ''
      : runMissedWords
          .slice(0, 6)
          .map((w) => `<span class="missed-chip"><strong>${w.en}</strong><span>${w.he}</span></span>`)
          .join('');

    setScreen('defeat');
    renderTopHud();
  }

  /* ---------------- EVENT WIRING ---------------- */
  function bindEvents() {
    $('btn-home').addEventListener('click', () => {
      window.BA.audio.play('tap');
      renderLobby();
    });

    $('btn-profile-chip').addEventListener('click', () => {
      window.BA.audio.play('tap');
      window.BA.modals.openProfiles(renderLobby);
    });

    $('btn-mute').addEventListener('click', () => {
      const settings = window.BA.storage.getSettings();
      settings.muted = !settings.muted;
      window.BA.storage.save();
      renderTopHud();
      if (!settings.muted) window.BA.audio.play('tap');
    });

    $('btn-play').addEventListener('click', startRun);
    $('btn-shop').addEventListener('click', () => {
      window.BA.audio.play('tap');
      window.BA.modals.openShop(() => {
        renderTopHud();
        renderActors();
      });
    });
    $('btn-words').addEventListener('click', () => {
      window.BA.audio.play('tap');
      window.BA.modals.openWords(() => {
        if (screen === 'lobby') renderLobby();
      });
    });
    $('btn-settings').addEventListener('click', () => {
      window.BA.audio.play('tap');
      window.BA.modals.openSettings(() => {
        renderTopHud();
        if (screen === 'lobby') renderLobby();
      });
    });

    // Forge
    $('btn-forge-speak').addEventListener('click', () => {
      const w = sessionWords[forgeIdx];
      if (w) window.BA.audio.speak(w.en);
    });
    $('btn-forge-charge').addEventListener('click', chargeForgeRune);
    $('btn-forge-skip').addEventListener('click', () => {
      window.BA.audio.play('tap');
      startBattle();
    });

    // Battle
    $('btn-battle-speak').addEventListener('click', () => {
      if (currentTurn?.word) window.BA.audio.speak(currentTurn.word.en);
    });
    $('btn-spelling-clear').addEventListener('click', () => {
      spellTiles.forEach((t) => { t.used = false; });
      spellPicked = [];
      window.BA.audio.play('tap');
      renderSpelling();
    });
    $('btn-spelling-hint').addEventListener('click', giveSpellingHint);
    $('btn-spelling-submit').addEventListener('click', submitSpelling);

    // Victory / Defeat
    $('btn-next-level').addEventListener('click', startRun);
    $('btn-victory-shop').addEventListener('click', () => {
      window.BA.audio.play('tap');
      window.BA.modals.openShop(() => {
        renderTopHud();
        renderActors();
      });
    });
    $('btn-victory-lobby').addEventListener('click', renderLobby);
    $('btn-retry').addEventListener('click', startRun);
    $('btn-defeat-lobby').addEventListener('click', renderLobby);

    // Keyboard shortcuts (1-4 answer, R replay audio, Space/Enter advance forge, Escape close modal)
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && window.BA.modals.isOpen()) {
        window.BA.modals.close();
        return;
      }
      if (window.BA.modals.isOpen()) return;
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (screen === 'forge') {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          chargeForgeRune();
        } else if (e.key.toLowerCase() === 'r') {
          const w = sessionWords[forgeIdx];
          if (w) window.BA.audio.speak(w.en);
        }
      } else if (screen === 'battle' && currentTurn && !currentTurn.resolved) {
        if (e.key.toLowerCase() === 'r') {
          window.BA.audio.speak(currentTurn.word.en);
        } else if (currentTurn.type !== 'special' && ['1', '2', '3', '4'].includes(e.key)) {
          const idx = Number(e.key) - 1;
          const btn = $('battle-options').querySelectorAll('button')[idx];
          if (btn && !btn.disabled) btn.click();
        } else if (currentTurn.type === 'special' && e.key === 'Enter') {
          submitSpelling();
        } else if (currentTurn.type === 'special' && e.key === 'Backspace' && spellPicked.length > 0) {
          const last = spellPicked.pop();
          spellTiles[last].used = false;
          renderSpelling();
        }
      }
    });
  }

  function init() {
    window.BA.storage.load();
    window.BA.icons.hydrate(document);
    window.BA.modals.init();
    bindEvents();
    renderLobby();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
