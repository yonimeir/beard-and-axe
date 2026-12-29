/* Accessible in-game modal & toast system (zero alert()/confirm() popups) */
window.BA = window.BA || {};

(function () {
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const $ = (id) => document.getElementById(id);

  let toastTimer = null;
  function toast(msg, tone) {
    const region = $('toast-region');
    if (!region) return;
    const el = document.createElement('div');
    el.className = `toast${tone ? ` toast--${tone}` : ''}`;
    el.textContent = msg;
    region.appendChild(el);
    clearTimeout(toastTimer);
    setTimeout(() => el.remove(), 2400);
  }

  let onAfterClose = null;
  function openModal(title, renderFn, afterClose) {
    $('modal-title').textContent = title;
    const body = $('modal-body');
    body.innerHTML = '';
    onAfterClose = afterClose || null;
    renderFn(body);
    window.BA.icons.hydrate(body);
    $('modal-backdrop').classList.remove('hidden');
    $('btn-modal-close').focus();
  }

  function closeModal() {
    $('modal-backdrop').classList.add('hidden');
    $('modal-body').innerHTML = '';
    if (typeof onAfterClose === 'function') {
      const fn = onAfterClose;
      onAfterClose = null;
      fn();
    }
  }

  function isOpen() {
    return !$('modal-backdrop').classList.contains('hidden');
  }

  /* ---------------- SHOP & GEAR MODAL ---------------- */
  const SHOP_TABS = [
    { id: 'gear', label: 'נשק והגנה', slots: ['axe', 'shield'] },
    { id: 'look', label: 'זקן וכובעים', slots: ['beard', 'hat', 'accessory'] }
  ];

  function openShop(onUpdate) {
    let activeTab = 'gear';

    const render = (body) => {
      const profile = window.BA.storage.getActiveProfile();
      const tabDef = SHOP_TABS.find((t) => t.id === activeTab) || SHOP_TABS[0];
      const items = window.BA.data.SHOP_ITEMS.filter((it) => tabDef.slots.includes(it.slot));

      body.innerHTML = `
        <div class="tab-row">
          ${SHOP_TABS.map((t) => `<button type="button" class="tab-btn${t.id === activeTab ? ' is-active' : ''}" data-tab="${t.id}">${esc(t.label)}</button>`).join('')}
        </div>
        <div class="shop-grid">
          ${items.map((item) => {
            const owned = profile.unlocked.includes(item.id);
            const equipped = profile.equipped[item.slot] === item.id;
            const canAfford = profile.gold >= item.price;
            let btnHtml = '';
            if (equipped) {
              btnHtml = `<button type="button" class="btn btn--secondary btn--sm" data-action="unequip" data-id="${item.id}" data-slot="${item.slot}" ${item.starter && item.slot !== 'accessory' ? 'disabled' : ''}>${item.slot === 'accessory' ? 'הסר' : 'לבוש'}</button>`;
            } else if (owned) {
              btnHtml = `<button type="button" class="btn btn--secondary btn--sm" data-action="equip" data-id="${item.id}" data-slot="${item.slot}">הלבש</button>`;
            } else {
              btnHtml = `<button type="button" class="btn btn--primary btn--sm" data-action="buy" data-id="${item.id}" ${!canAfford ? 'disabled' : ''}><span class="icon-slot" data-icon="coin"></span><span class="tabular-nums">${item.price}</span></button>`;
            }
            return `
              <div class="shop-card${equipped ? ' is-equipped' : ''}">
                <div class="shop-card-top">
                  <span class="swatch" style="color:${esc(item.color)}"><span class="icon-slot" data-icon="${esc(item.icon)}"></span></span>
                  <div>
                    <div class="shop-card-title">${esc(item.name)}</div>
                    <div class="shop-card-desc">${esc(item.desc)}</div>
                  </div>
                </div>
                ${btnHtml}
              </div>`;
          }).join('')}
        </div>`;

      window.BA.icons.hydrate(body);

      body.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTab = btn.getAttribute('data-tab');
          window.BA.audio.play('tap');
          render(body);
        });
      });

      body.querySelectorAll('[data-action]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const action = btn.getAttribute('data-action');
          const id = btn.getAttribute('data-id');
          const item = window.BA.data.getShopItem(id);
          if (!item) return;

          if (action === 'buy') {
            if (profile.gold < item.price) {
              toast('אין מספיק זהב עדיין', 'warn');
              return;
            }
            profile.gold -= item.price;
            profile.unlocked.push(item.id);
            profile.equipped[item.slot] = item.id;
            window.BA.storage.save();
            window.BA.audio.play('coin');
            toast(`רכשת והלבשת: ${item.name}`, 'good');
          } else if (action === 'equip') {
            profile.equipped[item.slot] = item.id;
            window.BA.storage.save();
            window.BA.audio.play('tap');
          } else if (action === 'unequip' && item.slot === 'accessory') {
            profile.equipped[item.slot] = null;
            window.BA.storage.save();
            window.BA.audio.play('tap');
          }
          if (onUpdate) onUpdate();
          render(body);
        });
      });
    };

    openModal('חנות וציוד', render, onUpdate);
  }

  /* ---------------- WORD PACKS & CUSTOM WORDS MODAL ---------------- */
  function openWords(onUpdate) {
    let activeTab = 'packs';

    const render = (body) => {
      const profile = window.BA.storage.getActiveProfile();

      if (activeTab === 'packs') {
        body.innerHTML = `
          <div class="tab-row">
            <button type="button" class="tab-btn is-active" data-tab="packs">חבילות נושא</button>
            <button type="button" class="tab-btn" data-tab="custom">מילים אישיות (${profile.customWords.length})</button>
          </div>
          <div class="pack-list">
            ${window.BA.data.WORD_PACKS.map((pack) => {
              const active = profile.activePacks.includes(pack.id);
              const mastered = window.BA.srs.countMastered(profile, pack.words);
              return `
                <div class="pack-row${active ? ' is-active' : ''}">
                  <div class="row-meta">
                    <span class="row-title">${esc(pack.name)}</span>
                    <span class="row-sub tabular-nums">${esc(pack.desc)} · שלטת ב-${mastered}/${pack.words.length}</span>
                  </div>
                  <button type="button" class="btn ${active ? 'btn--primary' : 'btn--secondary'} btn--sm" data-toggle-pack="${pack.id}">
                    ${active ? '<span class="icon-slot" data-icon="check"></span><span>פעילה</span>' : 'הפעל'}
                  </button>
                </div>`;
            }).join('')}
          </div>`;
      } else {
        body.innerHTML = `
          <div class="tab-row">
            <button type="button" class="tab-btn" data-tab="packs">חבילות נושא</button>
            <button type="button" class="tab-btn is-active" data-tab="custom">מילים אישיות (${profile.customWords.length})</button>
          </div>
          <form id="custom-word-form" class="form-row">
            <input id="cw-he" class="input" type="text" placeholder="עברית (למשל: דרקון)" maxlength="24" required>
            <input id="cw-en" class="input input--en" type="text" placeholder="ENGLISH (DRAGON)" maxlength="20" required>
            <button class="btn btn--primary" type="submit"><span class="icon-slot" data-icon="plus"></span><span>הוסף</span></button>
          </form>
          <div class="word-list">
            ${profile.customWords.length === 0
              ? '<div class="row-sub" style="text-align:center;padding:12px;">עדיין אין מילים אישיות. הוסף מילים משיעורי הבית או מהחיים!</div>'
              : profile.customWords.map((w, idx) => `
                <div class="word-row">
                  <div class="row-meta">
                    <span class="row-title">${esc(w.he)}</span>
                    <span class="row-sub-en">${esc(w.en)}</span>
                  </div>
                  <button type="button" class="icon-btn" data-del-word="${idx}" aria-label="מחק מילה">
                    <span class="icon-slot" data-icon="trash"></span>
                  </button>
                </div>`).join('')}
          </div>`;
      }

      window.BA.icons.hydrate(body);

      body.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeTab = btn.getAttribute('data-tab');
          window.BA.audio.play('tap');
          render(body);
        });
      });

      body.querySelectorAll('[data-toggle-pack]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-toggle-pack');
          const has = profile.activePacks.includes(id);
          if (has && profile.activePacks.length <= 1 && profile.customWords.length < 4) {
            toast('חייבת להישאר לפחות חבילה פעילה אחת', 'warn');
            return;
          }
          profile.activePacks = has
            ? profile.activePacks.filter((x) => x !== id)
            : [...profile.activePacks, id];
          window.BA.storage.save();
          window.BA.audio.play('tap');
          render(body);
        });
      });

      const form = body.querySelector('#custom-word-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const he = body.querySelector('#cw-he').value.trim();
          const en = body.querySelector('#cw-en').value.trim().toUpperCase();
          if (!he || !/^[A-Z]+$/.test(en)) {
            toast('באנגלית מומלץ אותיות A–Z ללא רווחים', 'warn');
            return;
          }
          if (profile.customWords.some((w) => w.en === en)) {
            toast('המילה הזו כבר ברשימה האישית', 'warn');
            return;
          }
          profile.customWords.push({ en, he, ph: '', ex: '' });
          window.BA.storage.save();
          window.BA.audio.play('coin');
          toast(`נוספה המילה ${en}`, 'good');
          render(body);
        });
      }

      body.querySelectorAll('[data-del-word]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-del-word'));
          profile.customWords.splice(idx, 1);
          window.BA.storage.save();
          window.BA.audio.play('tap');
          render(body);
        });
      });
    };

    openModal('חבילות מילים ומאגר אישי', render, onUpdate);
  }

  /* ---------------- PROFILE SWITCHER MODAL ---------------- */
  function openProfiles(onUpdate) {
    let confirmDeleteName = null;

    const render = (body) => {
      const store = window.BA.storage.load();
      const names = Object.keys(store.profiles);

      body.innerHTML = `
        <form id="new-profile-form" class="form-row">
          <input id="np-name" class="input" type="text" placeholder="שם שחקן חדש" maxlength="16" required>
          <button class="btn btn--primary" type="submit"><span class="icon-slot" data-icon="plus"></span><span>צור</span></button>
        </form>
        <div class="profile-list">
          ${names.map((name) => {
            const p = store.profiles[name];
            const active = store.activeProfile === name;
            const confirming = confirmDeleteName === name;
            return `
              <div class="profile-row${active ? ' is-active' : ''}">
                <div class="row-meta">
                  <span class="row-title">${esc(name)}</span>
                  <span class="row-sub tabular-nums">שלב ${p.level || 1} · ${p.gold || 0} זהב</span>
                </div>
                <div style="display:flex;gap:6px;align-items:center;">
                  ${confirming
                    ? `<button type="button" class="btn btn--danger btn--sm" data-confirm-del="${esc(name)}">מחק סופית</button>
                       <button type="button" class="btn btn--ghost btn--sm" data-cancel-del>ביטול</button>`
                    : `<button type="button" class="btn ${active ? 'btn--secondary' : 'btn--primary'} btn--sm" data-select-prof="${esc(name)}">${active ? 'פעיל' : 'בחר'}</button>
                       ${names.length > 1 ? `<button type="button" class="icon-btn" data-ask-del="${esc(name)}" aria-label="מחק שחקן"><span class="icon-slot" data-icon="trash"></span></button>` : ''}`}
                </div>
              </div>`;
          }).join('')}
        </div>`;

      window.BA.icons.hydrate(body);

      body.querySelector('#new-profile-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = body.querySelector('#np-name').value;
        const res = window.BA.storage.createProfile(name);
        if (!res.ok) {
          toast(res.error, 'warn');
          return;
        }
        window.BA.audio.play('coin');
        toast(`נוצר שחקן חדש: ${res.profile.name}`, 'good');
        if (onUpdate) onUpdate();
        closeModal();
      });

      body.querySelectorAll('[data-select-prof]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const name = btn.getAttribute('data-select-prof');
          window.BA.storage.switchProfile(name);
          window.BA.audio.play('tap');
          if (onUpdate) onUpdate();
          closeModal();
        });
      });

      body.querySelectorAll('[data-ask-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          confirmDeleteName = btn.getAttribute('data-ask-del');
          render(body);
        });
      });

      body.querySelectorAll('[data-cancel-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          confirmDeleteName = null;
          render(body);
        });
      });

      body.querySelectorAll('[data-confirm-del]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const name = btn.getAttribute('data-confirm-del');
          const res = window.BA.storage.deleteProfile(name);
          confirmDeleteName = null;
          if (!res.ok) toast(res.error, 'warn');
          else toast('השחקן נמחק', 'good');
          if (onUpdate) onUpdate();
          render(body);
        });
      });
    };

    openModal('בחירת שחקן', render, onUpdate);
  }

  /* ---------------- SETTINGS MODAL ---------------- */
  function openSettings(onUpdate) {
    let confirmResetLevel = false;

    const render = (body) => {
      const settings = window.BA.storage.getSettings();
      const profile = window.BA.storage.getActiveProfile();

      body.innerHTML = `
        <div class="toggle-row">
          <div class="row-meta">
            <span class="row-title">הקראת מילים אוטומטית</span>
            <span class="row-sub">משמיע כל מילה באנגלית בתחילת התור</span>
          </div>
          <button type="button" class="btn ${settings.autoSpeak ? 'btn--primary' : 'btn--secondary'} btn--sm" data-set="autoSpeak">
            ${settings.autoSpeak ? 'פעיל' : 'כבוי'}
          </button>
        </div>
        <div class="toggle-row">
          <div class="row-meta">
            <span class="row-title">דלג על הנפחייה</span>
            <span class="row-sub">קופץ ישירות לקרב בלי שלב טעינת המילים</span>
          </div>
          <button type="button" class="btn ${settings.skipForge ? 'btn--primary' : 'btn--secondary'} btn--sm" data-set="skipForge">
            ${settings.skipForge ? 'פעיל' : 'כבוי'}
          </button>
        </div>
        <div class="toggle-row">
          <div class="row-meta">
            <span class="row-title">צלילים ואפקטים</span>
            <span class="row-sub">צלילי גרזן, מגן, מטבעות ותרועות ניצחון</span>
          </div>
          <button type="button" class="btn ${!settings.muted ? 'btn--primary' : 'btn--secondary'} btn--sm" data-set="sound">
            ${!settings.muted ? 'פעיל' : 'מושתק'}
          </button>
        </div>
        <div class="toggle-row">
          <div class="row-meta">
            <span class="row-title">איפוס שלב (נשאר עם הזהב והציוד)</span>
            <span class="row-sub">כרגע בשלב ${profile.level}</span>
          </div>
          ${confirmResetLevel
            ? `<div style="display:flex;gap:6px;">
                 <button type="button" class="btn btn--danger btn--sm" id="btn-do-reset-lvl">אפס לשלב 1</button>
                 <button type="button" class="btn btn--ghost btn--sm" id="btn-cancel-reset-lvl">ביטול</button>
               </div>`
            : `<button type="button" class="btn btn--ghost btn--sm" id="btn-ask-reset-lvl">חזור לשלב 1</button>`}
        </div>`;

      body.querySelectorAll('[data-set]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-set');
          if (key === 'sound') settings.muted = !settings.muted;
          else settings[key] = !settings[key];
          window.BA.storage.save();
          window.BA.audio.play('tap');
          if (onUpdate) onUpdate();
          render(body);
        });
      });

      const ask = body.querySelector('#btn-ask-reset-lvl');
      if (ask) ask.addEventListener('click', () => { confirmResetLevel = true; render(body); });
      const cancel = body.querySelector('#btn-cancel-reset-lvl');
      if (cancel) cancel.addEventListener('click', () => { confirmResetLevel = false; render(body); });
      const doReset = body.querySelector('#btn-do-reset-lvl');
      if (doReset) {
        doReset.addEventListener('click', () => {
          profile.level = 1;
          window.BA.storage.save();
          toast('החזרת את גרימבל לשלב 1', 'good');
          if (onUpdate) onUpdate();
          closeModal();
        });
      }
    };

    openModal('הגדרות', render, onUpdate);
  }

  // Bind backdrop & close button once
  function initModalChrome() {
    $('btn-modal-close').addEventListener('click', closeModal);
    $('modal-backdrop').addEventListener('click', (e) => {
      if (e.target === $('modal-backdrop')) closeModal();
    });
  }

  window.BA.modals = {
    init: initModalChrome,
    toast,
    close: closeModal,
    isOpen,
    openShop,
    openWords,
    openProfiles,
    openSettings
  };
})();
