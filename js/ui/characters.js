/* Single-origin articulated SVG characters + atmospheric layered biome backdrops */
window.BA = window.BA || {};

(function () {
  const BEARD_PALETTES = {
    beard_silver: { start: '#f2ece1', end: '#bfb4a2', line: '#9c9180' },
    beard_ginger: { start: '#e68a3c', end: '#a64d19', line: '#7c340e' },
    beard_espresso: { start: '#6e4e3d', end: '#3c2920', line: '#291b14' },
    beard_moss: { start: '#7ca36b', end: '#45643a', line: '#2f4527' },
    beard_gold: { start: '#f3cb5f', end: '#b8831f', line: '#865c12' },
    beard_frost: { start: '#a9d2e6', end: '#5688a8', line: '#39627c' }
  };

  const AXE_PALETTES = {
    axe_iron: { bladeA: '#c6ced4', bladeB: '#6e7b85', trim: '#98a6b0', glow: '' },
    axe_steel: { bladeA: '#e4e8ec', bladeB: '#7a8a98', trim: '#c7a45b', glow: '' },
    axe_gold: { bladeA: '#ffe082', bladeB: '#c88719', trim: '#fff1b5', glow: '#f3bf4f' },
    axe_sun: { bladeA: '#ffd27f', bladeB: '#d15a2a', trim: '#fff0c4', glow: '#ff9e42' }
  };

  const SHIELD_PALETTES = {
    shield_wood: { rim: '#8f969e', fillA: '#9a6840', fillB: '#5d391e', boss: '#b8c0c7' },
    shield_iron: { rim: '#c4cdd5', fillA: '#5f6f7d', fillB: '#35414b', boss: '#d8b462' },
    shield_brass: { rim: '#f0cb6f', fillA: '#824628', fillB: '#4a2413', boss: '#ffe69a' }
  };

  /* ---------------- GRIMBLE (Single-origin 240x280, feet planted at y=250) ---------------- */
  function renderGrimble(equipped, hasRuneCharge) {
    const eq = equipped || {};
    const beard = BEARD_PALETTES[eq.beard] || BEARD_PALETTES.beard_silver;
    const axe = AXE_PALETTES[eq.axe] || AXE_PALETTES.axe_iron;
    const shield = SHIELD_PALETTES[eq.shield] || SHIELD_PALETTES.shield_wood;
    const hatId = eq.hat || 'helm_default';
    const showGlasses = eq.accessory === 'sunglasses';
    const runeColor = hasRuneCharge ? '#f8d26b' : (axe.glow || 'none');

    // Hat slot anchored cleanly at head center (120, 102)
    let hatMarkup = '';
    if (hatId === 'hat_top') {
      hatMarkup = `
        <g transform="translate(120, 74)">
          <rect x="-36" y="-4" width="72" height="10" rx="5" fill="#231f24" stroke="#3c353f" stroke-width="2"/>
          <rect x="-23" y="-48" width="46" height="46" rx="4" fill="#28232a" stroke="#3f3742" stroke-width="2"/>
          <rect x="-23" y="-16" width="46" height="10" fill="#a83232"/>
          <rect x="-18" y="-42" width="6" height="22" rx="3" fill="#463e4a" opacity="0.55"/>
        </g>`;
    } else if (hatId === 'crown') {
      hatMarkup = `
        <g transform="translate(120, 76)">
          <path d="M-26 2 L-28 -26 L-12 -10 L0 -32 L12 -10 L28 -26 L26 2 Z" fill="url(#gCrownGrad)" stroke="#7f5612" stroke-width="2.2" stroke-linejoin="round"/>
          <rect x="-26" y="-4" width="52" height="10" rx="3" fill="#d9a12d" stroke="#7f5612" stroke-width="2"/>
          <circle cx="-13" cy="1" r="3" fill="#b83636"/>
          <circle cx="0" cy="-14" r="3.5" fill="#3a86a8"/>
          <circle cx="13" cy="1" r="3" fill="#4e9463"/>
        </g>`;
    } else {
      // Classic horned dwarven iron helm
      hatMarkup = `
        <g transform="translate(120, 96)">
          <path d="M-30 -6 C-50 -10 -56 -28 -44 -44 C-41 -30 -34 -22 -24 -18 Z" fill="#efe3c9" stroke="#8a7a5f" stroke-width="2"/>
          <path d="M30 -6 C50 -10 56 -28 44 -44 C41 -30 34 -22 24 -18 Z" fill="#efe3c9" stroke="#8a7a5f" stroke-width="2"/>
          <path d="M-36 0 C-36 -30 36 -30 36 0 Z" fill="url(#gHelmGrad)" stroke="#2c333b" stroke-width="2.4"/>
          <rect x="-39" y="-8" width="78" height="12" rx="5" fill="#505c69" stroke="#262d35" stroke-width="2"/>
          <rect x="-5" y="-26" width="10" height="28" rx="3" fill="#c79b42" stroke="#6c4d19" stroke-width="1.8"/>
          <circle cx="-26" cy="-2" r="2.2" fill="#d6b46b"/>
          <circle cx="26" cy="-2" r="2.2" fill="#d6b46b"/>
        </g>`;
    }

    const glassesMarkup = showGlasses
      ? `<g transform="translate(120, 108)">
          <rect x="-24" y="-7" width="19" height="13" rx="4" fill="#1e1c21" stroke="#e4bc5b" stroke-width="2"/>
          <rect x="5" y="-7" width="19" height="13" rx="4" fill="#1e1c21" stroke="#e4bc5b" stroke-width="2"/>
          <line x1="-5" y1="-1" x2="5" y2="-1" stroke="#e4bc5b" stroke-width="2.4"/>
          <line x1="-20" y1="-3" x2="-15" y2="2" stroke="#7e7588" stroke-width="2" stroke-linecap="round"/>
          <line x1="9" y1="-3" x2="14" y2="2" stroke="#7e7588" stroke-width="2" stroke-linecap="round"/>
        </g>`
      : '';

    return `
      <svg viewBox="0 0 240 280" role="img" aria-label="גרימבל הגמד">
        <defs>
          <linearGradient id="gBeardGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${beard.start}"/>
            <stop offset="100%" stop-color="${beard.end}"/>
          </linearGradient>
          <linearGradient id="gAxeGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${axe.bladeA}"/>
            <stop offset="100%" stop-color="${axe.bladeB}"/>
          </linearGradient>
          <linearGradient id="gTunicGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3c627a"/>
            <stop offset="100%" stop-color="#223848"/>
          </linearGradient>
          <linearGradient id="gHelmGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#8b97a4"/>
            <stop offset="100%" stop-color="#4d5863"/>
          </linearGradient>
          <linearGradient id="gCrownGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffe58c"/>
            <stop offset="100%" stop-color="#cc8d1f"/>
          </linearGradient>
          <linearGradient id="gShieldGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="${shield.fillA}"/>
            <stop offset="100%" stop-color="${shield.fillB}"/>
          </linearGradient>
        </defs>

        <!-- Ground shadow -->
        <ellipse cx="120" cy="252" rx="68" ry="11" fill="#120c08" opacity="0.45"/>

        <!-- Cape behind torso -->
        <path d="M78 148 L162 148 L174 228 Q120 242 66 228 Z" fill="#6b2727" stroke="#3c1515" stroke-width="2.2"/>

        <!-- Legs & Boots (firmly planted at y=250) -->
        <g id="g-legs">
          <rect x="86" y="206" width="26" height="32" rx="8" fill="#2e241f" stroke="#1b1411" stroke-width="2"/>
          <rect x="128" y="206" width="26" height="32" rx="8" fill="#2e241f" stroke="#1b1411" stroke-width="2"/>
          <!-- Left boot -->
          <path d="M80 232 h34 v14 c0 4-3 6-8 6 H78 c-5 0-8-4-6-9 c1-6 4-11 8-11 Z" fill="#4f3320" stroke="#24150c" stroke-width="2.2"/>
          <rect x="82" y="232" width="32" height="5" rx="2" fill="#8b6d43"/>
          <!-- Right boot -->
          <path d="M126 232 h34 c4 0 7 5 8 11 c2 5-1 9-6 9 h-28 c-5 0-8-2-8-6 v-14 Z" fill="#4f3320" stroke="#24150c" stroke-width="2.2"/>
          <rect x="126" y="232" width="32" height="5" rx="2" fill="#8b6d43"/>
        </g>

        <!-- Upper Body (animated breathing group) -->
        <g class="anim-breathe">
          <!-- Back Weapon Arm + Battle Axe (right side facing enemy) -->
          <g class="weapon-pivot" style="transform-box: fill-box; transform-origin: 20% 70%;">
            <!-- Shoulder & arm -->
            <path d="M158 158 C176 164 188 158 192 146" fill="none" stroke="#2a4557" stroke-width="20" stroke-linecap="round"/>
            <path d="M158 158 C176 164 188 158 192 146" fill="none" stroke="#172630" stroke-width="2.2" stroke-linecap="round" opacity="0.35"/>
            <!-- Battle axe shaft held in right fist -->
            <g transform="translate(190, 148) rotate(14)">
              <rect x="-4.5" y="-82" width="9" height="128" rx="4" fill="#6b4428" stroke="#311c0f" stroke-width="2.2"/>
              <rect x="-5.5" y="-22" width="11" height="8" rx="2" fill="#c79b42"/>
              <rect x="-5.5" y="28" width="11" height="8" rx="2" fill="#c79b42"/>
              <!-- Double-curved axe blade -->
              <path d="M4 -74 C24 -86 42 -78 44 -56 C46 -34 26 -24 4 -36 Z" fill="url(#gAxeGrad)" stroke="#2c3136" stroke-width="2.4" stroke-linejoin="round"/>
              <path d="M-4 -66 C-16 -74 -24 -68 -24 -54 C-24 -42 -16 -36 -4 -44 Z" fill="url(#gAxeGrad)" stroke="#2c3136" stroke-width="2.2" stroke-linejoin="round"/>
              <path d="M36 -74 C44 -60 44 -48 36 -34" fill="none" stroke="${axe.trim}" stroke-width="3" stroke-linecap="round"/>
              ${runeColor !== 'none' ? `<path d="M14 -64 L22 -56 L14 -48 M18 -56 L28 -56" fill="none" stroke="${runeColor}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
            </g>
            <!-- Fist -->
            <circle cx="192" cy="148" r="11" fill="#f0c3a4" stroke="#8f5d42" stroke-width="2"/>
          </g>

          <!-- Torso Armor -->
          <rect x="74" y="140" width="92" height="78" rx="28" fill="url(#gTunicGrad)" stroke="#1b2a34" stroke-width="2.6"/>
          <!-- Pauldrons -->
          <ellipse cx="78" cy="154" rx="20" ry="15" fill="#687683" stroke="#283038" stroke-width="2.2"/>
          <ellipse cx="162" cy="154" rx="20" ry="15" fill="#687683" stroke="#283038" stroke-width="2.2"/>
          <circle cx="72" cy="152" r="2.5" fill="#d9b25a"/>
          <circle cx="168" cy="152" r="2.5" fill="#d9b25a"/>
          <!-- Leather belt & brass buckle -->
          <rect x="76" y="188" width="88" height="15" rx="4" fill="#4f3320" stroke="#24150c" stroke-width="2"/>
          <rect x="107" y="184" width="26" height="23" rx="5" fill="#e1b14a" stroke="#6f4c12" stroke-width="2.2"/>
          <rect x="114" y="191" width="12" height="9" rx="2" fill="#4f3320"/>

          <!-- Shield Arm (left side) -->
          <g class="shield-pivot" style="transform-box: fill-box; transform-origin: 70% 35%;">
            <circle cx="64" cy="184" r="27" fill="url(#gShieldGrad)" stroke="${shield.rim}" stroke-width="5"/>
            <circle cx="64" cy="184" r="9" fill="${shield.boss}" stroke="#2f251b" stroke-width="2"/>
            <circle cx="64" cy="164" r="2" fill="${shield.rim}"/>
            <circle cx="64" cy="204" r="2" fill="${shield.rim}"/>
            <circle cx="44" cy="184" r="2" fill="${shield.rim}"/>
            <circle cx="84" cy="184" r="2" fill="${shield.rim}"/>
          </g>

          <!-- HEAD (Correct layering: ears -> skin -> beard BELOW mouth -> mustache/nose/mouth/eyes -> hat) -->
          <g class="anim-bob">
            <!-- Ears -->
            <circle cx="82" cy="110" r="8" fill="#e8b492" stroke="#8f5d42" stroke-width="1.8"/>
            <circle cx="158" cy="110" r="8" fill="#e8b492" stroke="#8f5d42" stroke-width="1.8"/>

            <!-- Face sphere -->
            <circle cx="120" cy="108" r="36" fill="#f3c5a6" stroke="#8f5d42" stroke-width="2.2"/>

            <!-- LUSH BEARD (anchored under cheeks, leaves eyes/nose/mouth crisp & visible!) -->
            <path d="M84 114 C80 144 90 176 120 192 C150 176 160 144 156 114 C146 124 134 128 120 128 C106 128 94 124 84 114 Z" fill="url(#gBeardGrad)" stroke="${beard.line}" stroke-width="2.2" stroke-linejoin="round"/>
            <!-- Beard texture lines + small gold bead -->
            <path d="M104 142 C102 158 106 170 112 178 M136 142 C138 158 134 170 128 178 M120 138 V176" fill="none" stroke="${beard.line}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
            <rect x="115" y="166" width="10" height="8" rx="3" fill="#dfb049" stroke="#755013" stroke-width="1.5"/>

            <!-- Mouth (grin over beard!) -->
            <path d="M111 128 Q120 135 129 128" fill="#6b2626" stroke="#5b2218" stroke-width="2" stroke-linecap="round"/>

            <!-- Braided Mustache framing upper lip -->
            <path d="M120 119 C110 116 96 121 90 130 C102 132 114 129 120 124 C126 129 138 132 150 130 C144 121 130 116 120 119 Z" fill="url(#gBeardGrad)" stroke="${beard.line}" stroke-width="1.8" stroke-linejoin="round"/>

            <!-- Determined Eyes -->
            <ellipse cx="106" cy="107" rx="4.5" ry="5.5" fill="#231c18"/>
            <ellipse cx="134" cy="107" rx="4.5" ry="5.5" fill="#231c18"/>
            <circle cx="107.5" cy="105" r="1.8" fill="#f7f2ea"/>
            <circle cx="135.5" cy="105" r="1.8" fill="#f7f2ea"/>

            <!-- Thick Eyebrows -->
            <path d="M96 99 L114 103" stroke="${beard.line}" stroke-width="4.5" stroke-linecap="round"/>
            <path d="M144 99 L126 103" stroke="${beard.line}" stroke-width="4.5" stroke-linecap="round"/>

            <!-- Rosy Nose -->
            <ellipse cx="120" cy="116" rx="8" ry="6.5" fill="#e89b79" stroke="#a66449" stroke-width="1.6"/>
            <ellipse cx="117" cy="114" rx="2.2" ry="1.4" fill="#f7cdb8" opacity="0.8"/>

            ${glassesMarkup}
            ${hatMarkup}
          </g>
        </g>
      </svg>`;
  }

  /* ---------------- BOSS 1: BARON VON CLEAN ---------------- */
  function renderBaron(shielded) {
    return `
      <svg viewBox="0 0 240 280" role="img" aria-label="הברון פון קלין">
        <defs>
          <linearGradient id="bCoatGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#38343d"/>
            <stop offset="100%" stop-color="#1e1b22"/>
          </linearGradient>
          <linearGradient id="bHatGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3a3540"/>
            <stop offset="100%" stop-color="#19161d"/>
          </linearGradient>
        </defs>

        <!-- Ground shadow -->
        <ellipse cx="120" cy="252" rx="58" ry="10" fill="#120c08" opacity="0.45"/>

        <!-- Legs & polished shoes -->
        <rect x="96" y="198" width="18" height="44" rx="6" fill="#231f27" stroke="#141118" stroke-width="2"/>
        <rect x="126" y="198" width="18" height="44" rx="6" fill="#231f27" stroke="#141118" stroke-width="2"/>
        <path d="M90 240 h28 v10 c0 2-2 3-4 3 H85 c-5 0-6-4-3-8 c2-3 5-5 8-5 Z" fill="#17141a" stroke="#423b48" stroke-width="1.6"/>
        <path d="M122 240 h28 c3 0 6 2 8 5 c3 4 2 8-3 8 h-29 c-2 0-4-1-4-3 v-10 Z" fill="#17141a" stroke="#423b48" stroke-width="1.6"/>

        <g class="anim-breathe">
          <!-- Back Coat Tails -->
          <path d="M84 176 L156 176 L166 226 L124 210 L116 210 L74 226 Z" fill="#1a171f" stroke="#3c3644" stroke-width="2"/>

          <!-- Tailored Torso -->
          <path d="M80 132 Q120 120 160 132 L152 204 Q120 212 88 204 Z" fill="url(#bCoatGrad)" stroke="#4c4556" stroke-width="2"/>
          <!-- Crisp ivory shirt & vest -->
          <path d="M100 130 L140 130 L120 198 Z" fill="#f0ebe1"/>
          <path d="M113 130 L127 130 L124 150 L120 158 L116 150 Z" fill="#b32d33"/>
          <circle cx="120" cy="170" r="2.6" fill="#e2b64e"/>
          <circle cx="120" cy="182" r="2.6" fill="#e2b64e"/>
          <!-- Lapels -->
          <path d="M100 130 L92 146 L112 180 L108 134 Z" fill="#2a2630" stroke="#4c4556" stroke-width="1.5"/>
          <path d="M140 130 L148 146 L128 180 L132 134 Z" fill="#2a2630" stroke="#4c4556" stroke-width="1.5"/>

          <!-- Left Arm holding Brass Soap-Wand Scepter (pointing toward Grimble!) -->
          <path d="M86 140 L54 158" stroke="#26222c" stroke-width="16" stroke-linecap="round"/>
          <g transform="translate(48, 158) rotate(-28)">
            <rect x="-3.5" y="-58" width="7" height="122" rx="3" fill="#6b4428" stroke="#301c0f" stroke-width="2"/>
            <circle cx="0" cy="-64" r="11" fill="#e5ba54" stroke="#7c5613" stroke-width="2"/>
            <circle cx="0" cy="-64" r="6" fill="#a8d4e8"/>
            <circle cx="-2" cy="-66" r="2" fill="#f2f9fc"/>
          </g>
          <circle cx="52" cy="160" r="9.5" fill="#f3eee6" stroke="#b6afa2" stroke-width="1.8"/>

          <!-- Right Arm gloved on hip -->
          <path d="M154 140 L176 168 L158 184" fill="none" stroke="#26222c" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="156" cy="184" r="9.5" fill="#f3eee6" stroke="#b6afa2" stroke-width="1.8"/>

          <!-- Clean-shaven smug head -->
          <g class="anim-bob">
            <rect x="111" y="114" width="18" height="20" rx="5" fill="#e9b79f"/>
            <ellipse cx="120" cy="96" rx="28" ry="31" fill="#f5c6b0" stroke="#aa7862" stroke-width="2"/>
            <!-- Smug eyebrow + eye -->
            <circle cx="109" cy="94" r="3.4" fill="#231c1a"/>
            <path d="M100 84 L117 89" stroke="#2a2224" stroke-width="3.2" stroke-linecap="round"/>
            <!-- Golden monocle -->
            <circle cx="132" cy="94" r="10.5" fill="#d7eef8" fill-opacity="0.45" stroke="#e2b64e" stroke-width="2.6"/>
            <circle cx="132" cy="94" r="3.5" fill="#231c1a"/>
            <path d="M124 83 L140 81" stroke="#2a2224" stroke-width="3" stroke-linecap="round"/>
            <path d="M142 98 Q148 118 136 132" fill="none" stroke="#e2b64e" stroke-width="1.5" stroke-dasharray="2.5 2"/>
            <!-- Thin mustache & smirk -->
            <path d="M104 109 Q114 104 120 109 Q126 104 136 109 Q138 106 135 104 Q126 102 120 106 Q114 102 105 104 Q102 106 104 109 Z" fill="#28222a"/>
            <path d="M110 116 Q120 114 130 112" fill="none" stroke="#7d3b32" stroke-width="2.2" stroke-linecap="round"/>
            <!-- Tall silk top hat -->
            <rect x="82" y="64" width="76" height="9" rx="4.5" fill="#201c26" stroke="#3f3848" stroke-width="2"/>
            <rect x="96" y="20" width="48" height="46" rx="4" fill="url(#bHatGrad)" stroke="#3f3848" stroke-width="2"/>
            <rect x="96" y="54" width="48" height="10" fill="#a82e35"/>
          </g>
        </g>

        <!-- Foam Shield Overlay -->
        ${shielded ? `
          <g class="anim-bubble">
            <circle cx="120" cy="146" r="84" fill="#c5e6f2" fill-opacity="0.2" stroke="#dceff7" stroke-width="3" stroke-dasharray="8 6"/>
            <circle cx="52" cy="112" r="14" fill="#e6f5fa" fill-opacity="0.35" stroke="#ffffff" stroke-opacity="0.6" stroke-width="1.5"/>
            <circle cx="182" cy="186" r="11" fill="#e6f5fa" fill-opacity="0.35" stroke="#ffffff" stroke-opacity="0.6" stroke-width="1.5"/>
            <circle cx="176" cy="96" r="9" fill="#e6f5fa" fill-opacity="0.3" stroke="#ffffff" stroke-opacity="0.5" stroke-width="1.5"/>
          </g>` : ''}
      </svg>`;
  }

  /* ---------------- BOSS 2: CLIP-GOBLIN (Giant Barber Shears!) ---------------- */
  function renderGoblin(shielded) {
    return `
      <svg viewBox="0 0 240 280" role="img" aria-label="גובלין המספריים">
        <ellipse cx="120" cy="252" rx="54" ry="9" fill="#120c08" opacity="0.45"/>

        <!-- Crouched goblin legs & wrapped feet -->
        <path d="M96 206 L88 242 L106 244 L110 206 Z" fill="#4f7c3c" stroke="#28421d" stroke-width="2"/>
        <path d="M130 206 L136 244 L154 242 L144 206 Z" fill="#4f7c3c" stroke="#28421d" stroke-width="2"/>
        <ellipse cx="94" cy="245" rx="14" ry="7" fill="#5c3e26" stroke="#2d1c10" stroke-width="2"/>
        <ellipse cx="146" cy="245" rx="14" ry="7" fill="#5c3e26" stroke="#2d1c10" stroke-width="2"/>

        <g class="anim-breathe">
          <!-- Torso & ragged vest -->
          <rect x="84" y="138" width="72" height="74" rx="22" fill="#578a42" stroke="#29451d" stroke-width="2.4"/>
          <path d="M84 146 L112 138 L120 176 L128 138 L156 146 L154 204 L86 204 Z" fill="#6b4428" stroke="#362011" stroke-width="2"/>
          <rect x="84" y="188" width="72" height="12" rx="3" fill="#3a2515"/>
          <rect x="111" y="185" width="18" height="18" rx="4" fill="#d9aa43" stroke="#6c4d14" stroke-width="2"/>

          <!-- Left arm swinging giant barber shears -->
          <path d="M86 154 L52 162" stroke="#4f7c3c" stroke-width="15" stroke-linecap="round"/>
          <g transform="translate(46, 158) rotate(-32)">
            <path d="M-4 6 L-12 -52 L4 -44 Z" fill="#d5dde2" stroke="#4a555e" stroke-width="2"/>
            <path d="M4 6 L12 -52 L-4 -44 Z" fill="#aeb9c2" stroke="#4a555e" stroke-width="2"/>
            <circle cx="-10" cy="14" r="9" fill="none" stroke="#d8a83e" stroke-width="4"/>
            <circle cx="10" cy="14" r="9" fill="none" stroke="#d8a83e" stroke-width="4"/>
            <circle cx="0" cy="-10" r="3" fill="#4a555e"/>
          </g>
          <circle cx="52" cy="164" r="9" fill="#62984b" stroke="#29451d" stroke-width="1.8"/>

          <!-- Right arm -->
          <path d="M154 154 L178 182" stroke="#4f7c3c" stroke-width="14" stroke-linecap="round"/>
          <circle cx="178" cy="184" r="9" fill="#62984b" stroke="#29451d" stroke-width="1.8"/>

          <!-- Head with oversized pointed ears -->
          <g class="anim-bob">
            <path d="M84 106 L38 88 L78 122 Z" fill="#5b9145" stroke="#29451d" stroke-width="2.2" stroke-linejoin="round"/>
            <path d="M156 106 L202 88 L162 122 Z" fill="#5b9145" stroke="#29451d" stroke-width="2.2" stroke-linejoin="round"/>
            <circle cx="58" cy="108" r="4" fill="none" stroke="#e1b14a" stroke-width="2"/>
            <ellipse cx="120" cy="106" rx="38" ry="33" fill="#68a150" stroke="#29451d" stroke-width="2.4"/>
            <!-- Wild yellow eyes -->
            <circle cx="105" cy="99" r="7.5" fill="#f3d265" stroke="#2b3d1f" stroke-width="1.8"/>
            <circle cx="135" cy="99" r="7.5" fill="#f3d265" stroke="#2b3d1f" stroke-width="1.8"/>
            <circle cx="103" cy="99" r="3.2" fill="#1f1c18"/>
            <circle cx="133" cy="99" r="3.2" fill="#1f1c18"/>
            <path d="M94 88 L114 94 M146 88 L126 94" stroke="#233818" stroke-width="3.6" stroke-linecap="round"/>
            <!-- Pointy nose -->
            <path d="M116 104 L106 114 L122 114 Z" fill="#4f7c3c" stroke="#29451d" stroke-width="1.6"/>
            <!-- Toothy grin -->
            <path d="M98 120 Q120 132 142 120" fill="#2c3a20" stroke="#233818" stroke-width="2"/>
            <polygon points="106,122 111,128 115,122" fill="#f3ece0"/>
            <polygon points="124,122 129,128 134,122" fill="#f3ece0"/>
          </g>
        </g>

        ${shielded ? `<circle cx="120" cy="146" r="82" fill="#8cbf73" fill-opacity="0.16" stroke="#b6dc9e" stroke-width="3" stroke-dasharray="6 6"/>` : ''}
      </svg>`;
  }

  /* ---------------- BOSS 3: BLADE KNIGHT ---------------- */
  function renderKnight(shielded) {
    return `
      <svg viewBox="0 0 240 280" role="img" aria-label="אביר התער">
        <defs>
          <linearGradient id="kSteelGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#8b97a4"/>
            <stop offset="100%" stop-color="#3e4752"/>
          </linearGradient>
          <linearGradient id="kCapeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#5d262b"/>
            <stop offset="100%" stop-color="#2c1215"/>
          </linearGradient>
        </defs>

        <ellipse cx="120" cy="252" rx="64" ry="10" fill="#120c08" opacity="0.5"/>

        <!-- Billowing dark cloak -->
        <path d="M76 124 L164 124 L188 242 Q120 256 52 242 Z" fill="url(#kCapeGrad)" stroke="#1f0b0d" stroke-width="2.2"/>

        <!-- Armored greaves -->
        <rect x="92" y="196" width="22" height="48" rx="6" fill="#4f5964" stroke="#222830" stroke-width="2.2"/>
        <rect x="126" y="196" width="22" height="48" rx="6" fill="#4f5964" stroke="#222830" stroke-width="2.2"/>
        <path d="M84 240 h32 v10 c0 2-2 3-5 3 H81 c-4 0-5-4-3-8 c2-3 4-5 6-5 Z" fill="#363e47" stroke="#1c2128" stroke-width="2"/>
        <path d="M124 240 h32 c2 0 4 2 6 5 c2 4 1 8-3 8 h-30 c-3 0-5-1-5-3 v-10 Z" fill="#363e47" stroke="#1c2128" stroke-width="2"/>

        <g class="anim-breathe">
          <!-- Heavy Steel Cuirass -->
          <path d="M76 126 Q120 112 164 126 L154 202 Q120 212 86 202 Z" fill="url(#kSteelGrad)" stroke="#232830" stroke-width="2.6"/>
          <!-- Rib plate accents -->
          <path d="M96 144 H144 M98 158 H142 M102 172 H138" stroke="#cfd8e0" stroke-width="3" stroke-linecap="round" opacity="0.65"/>
          <path d="M120 132 V186" stroke="#2a313a" stroke-width="3"/>

          <!-- Spiked Pauldrons -->
          <path d="M58 136 Q74 114 96 130 L88 154 Q66 154 58 136 Z" fill="#63707d" stroke="#232830" stroke-width="2.2"/>
          <path d="M182 136 Q166 114 144 130 L152 154 Q174 154 182 136 Z" fill="#63707d" stroke="#232830" stroke-width="2.2"/>

          <!-- Halberd / Razor Scythe facing Grimble -->
          <g transform="translate(52, 152) rotate(-18)">
            <rect x="-4" y="-92" width="8" height="176" rx="3" fill="#463226" stroke="#1f140e" stroke-width="2"/>
            <path d="M2 -86 C-34 -88 -54 -62 -56 -24 C-40 -48 -20 -58 2 -54 Z" fill="#cfd8e0" stroke="#3c4650" stroke-width="2.4" stroke-linejoin="round"/>
            <path d="M-2 -86 L2 -104 L10 -80 Z" fill="#cfd8e0" stroke="#3c4650" stroke-width="2"/>
          </g>
          <circle cx="56" cy="154" r="10.5" fill="#6e7b88" stroke="#232830" stroke-width="2"/>

          <!-- Visored Helm with ember slit -->
          <g class="anim-bob">
            <path d="M90 104 C90 62 150 62 150 104 L144 128 L120 134 L96 128 Z" fill="url(#kSteelGrad)" stroke="#232830" stroke-width="2.6"/>
            <!-- Plume -->
            <path d="M120 68 C126 38 158 32 162 56 C148 52 136 58 128 70 Z" fill="#b33438" stroke="#4f1719" stroke-width="2"/>
            <!-- Visor slit -->
            <rect x="98" y="92" width="44" height="11" rx="4" fill="#18141a"/>
            <circle cx="110" cy="97.5" r="3.4" fill="#f0713b" class="anim-flame"/>
            <circle cx="130" cy="97.5" r="3.4" fill="#f0713b" class="anim-flame"/>
            <!-- Faceplate grill -->
            <path d="M108 110 V124 M120 110 V126 M132 110 V124" stroke="#232830" stroke-width="2.4" stroke-linecap="round"/>
          </g>
        </g>

        ${shielded ? `<circle cx="120" cy="144" r="86" fill="#d9a14a" fill-opacity="0.14" stroke="#f0c36d" stroke-width="3" stroke-dasharray="10 6"/>` : ''}
      </svg>`;
  }

  /* ---------------- LAYERED SVG BIOME BACKDROPS ---------------- */
  function renderBiome(id) {
    if (id === 'manor') {
      return `
        <svg viewBox="0 0 960 460" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="bgManor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#222a3a"/>
              <stop offset="68%" stop-color="#31394b"/>
              <stop offset="100%" stop-color="#1f2430"/>
            </linearGradient>
            <radialGradient id="moonGlow" cx="50%" cy="28%" r="42%">
              <stop offset="0%" stop-color="#c4daf0" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#c4daf0" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="960" height="460" fill="url(#bgManor)"/>
          <rect width="960" height="460" fill="url(#moonGlow)"/>
          <!-- Tall Arched Windows -->
          <path d="M190 340 V120 C190 70 290 70 290 120 V340 Z" fill="#17202e" stroke="#454e63" stroke-width="6"/>
          <path d="M670 340 V120 C670 70 770 70 770 120 V340 Z" fill="#17202e" stroke="#454e63" stroke-width="6"/>
          <circle cx="240" cy="130" r="24" fill="#d9e8f5" opacity="0.28"/>
          <path d="M240 80 V340 M190 210 H290 M720 80 V340 M670 210 H770" stroke="#454e63" stroke-width="3"/>
          <!-- Marble wainscot & floor -->
          <rect y="340" width="960" height="120" fill="#2b2e38"/>
          <line x1="0" y1="340" x2="960" y2="340" stroke="#7d8494" stroke-width="3" opacity="0.5"/>
          <path d="M0 385 H960 M0 425 H960 M120 340 L60 460 M300 340 L260 460 M480 340 V460 M660 340 L700 460 M840 340 L900 460" stroke="#434959" stroke-width="2" opacity="0.45"/>
          <!-- Ambient floating soap bubbles -->
          <g class="anim-bubble">
            <circle cx="620" cy="190" r="14" fill="none" stroke="#c8e3f4" stroke-width="2"/>
            <circle cx="615" cy="185" r="3" fill="#e8f5fc" opacity="0.7"/>
            <circle cx="790" cy="240" r="9" fill="none" stroke="#c8e3f4" stroke-width="1.6"/>
            <circle cx="520" cy="150" r="7" fill="none" stroke="#c8e3f4" stroke-width="1.4"/>
          </g>
        </svg>`;
    }

    if (id === 'cavern') {
      return `
        <svg viewBox="0 0 960 460" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="bgCavern" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#19241e"/>
              <stop offset="70%" stop-color="#26362c"/>
              <stop offset="100%" stop-color="#161f1a"/>
            </linearGradient>
          </defs>
          <rect width="960" height="460" fill="url(#bgCavern)"/>
          <!-- Distant rocky hills -->
          <path d="M0 340 Q180 210 380 295 T760 250 T960 310 V460 H0 Z" fill="#1d2a22"/>
          <!-- Stalactites -->
          <path d="M40 0 L70 96 L96 0 Z M190 0 L215 70 L240 0 Z M720 0 L748 110 L780 0 Z M860 0 L885 68 L915 0 Z" fill="#131c17"/>
          <!-- Warm spore lamp glows -->
          <circle cx="200" cy="290" r="46" fill="#d9b25a" opacity="0.1"/>
          <circle cx="200" cy="290" r="8" fill="#e9c46a" class="anim-flame"/>
          <circle cx="780" cy="276" r="54" fill="#90be6d" opacity="0.12"/>
          <circle cx="780" cy="276" r="9" fill="#a8d483" class="anim-flame"/>
          <!-- Mossy ground -->
          <path d="M0 344 Q240 330 480 342 T960 338 V460 H0 Z" fill="#2c3d2d"/>
          <path d="M0 344 Q240 330 480 342 T960 338" fill="none" stroke="#5e7f4e" stroke-width="5"/>
        </svg>`;
    }

    if (id === 'citadel') {
      return `
        <svg viewBox="0 0 960 460" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="bgCitadel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#22191c"/>
              <stop offset="68%" stop-color="#352527"/>
              <stop offset="100%" stop-color="#1d1416"/>
            </linearGradient>
            <radialGradient id="brazierGlow" cx="50%" cy="62%" r="40%">
              <stop offset="0%" stop-color="#e07a3d" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#e07a3d" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <rect width="960" height="460" fill="url(#bgCitadel)"/>
          <rect width="960" height="460" fill="url(#brazierGlow)"/>
          <!-- Iron pillars & gothic arches -->
          <rect x="110" y="0" width="44" height="350" fill="#261c1f"/>
          <rect x="806" y="0" width="44" height="350" fill="#261c1f"/>
          <path d="M154 200 C154 60 480 40 480 40 C480 40 806 60 806 200" fill="none" stroke="#3c2d31" stroke-width="14"/>
          <!-- Lit braziers -->
          <path d="M235 280 H275 L268 340 H242 Z" fill="#2b2326"/>
          <path d="M242 280 Q255 232 268 280 Z" fill="#e87938" class="anim-flame"/>
          <path d="M685 280 H725 L718 340 H692 Z" fill="#2b2326"/>
          <path d="M692 280 Q705 232 718 280 Z" fill="#e87938" class="anim-flame"/>
          <!-- Forged stone floor -->
          <rect y="340" width="960" height="120" fill="#282022"/>
          <line x1="0" y1="340" x2="960" y2="340" stroke="#755a56" stroke-width="3"/>
          <path d="M0 390 H960 M160 340 L110 460 M360 340 L330 460 M600 340 L630 460 M800 340 L850 460" stroke="#423336" stroke-width="2" opacity="0.5"/>
        </svg>`;
    }

    // Default: Grimble's Warm Forge / Hearth (Lobby & Forge)
    return `
      <svg viewBox="0 0 960 460" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="bgForge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#251d1a"/>
            <stop offset="65%" stop-color="#382820"/>
            <stop offset="100%" stop-color="#1e1511"/>
          </linearGradient>
          <radialGradient id="hearthGlow" cx="50%" cy="60%" r="45%">
            <stop offset="0%" stop-color="#e8943c" stop-opacity="0.28"/>
            <stop offset="60%" stop-color="#b85a24" stop-opacity="0.08"/>
            <stop offset="100%" stop-color="#b85a24" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="960" height="460" fill="url(#bgForge)"/>
        <rect width="960" height="460" fill="url(#hearthGlow)"/>
        <!-- Timber beams -->
        <rect x="0" y="0" width="960" height="28" fill="#211610"/>
        <rect x="130" y="28" width="28" height="320" fill="#291c15"/>
        <rect x="802" y="28" width="28" height="320" fill="#291c15"/>
        <!-- Stone Hearth Arch -->
        <path d="M320 346 V190 C320 96 640 96 640 190 V346 Z" fill="#1e1410" stroke="#534036" stroke-width="14"/>
        <!-- Glowing fire inside hearth -->
        <path d="M380 344 Q420 260 460 344 Z" fill="#c95b22" opacity="0.65" class="anim-flame"/>
        <path d="M426 344 Q480 230 534 344 Z" fill="#e68c32" opacity="0.72" class="anim-flame"/>
        <path d="M500 344 Q540 266 580 344 Z" fill="#c95b22" opacity="0.65" class="anim-flame"/>
        <!-- Hanging brass lantern -->
        <line x1="230" y1="28" x2="230" y2="128" stroke="#5e4a38" stroke-width="3"/>
        <rect x="218" y="128" width="24" height="30" rx="5" fill="#e8b84e" opacity="0.9"/>
        <circle cx="230" cy="143" r="34" fill="#f0c15a" opacity="0.16"/>
        <line x1="730" y1="28" x2="730" y2="112" stroke="#5e4a38" stroke-width="3"/>
        <rect x="718" y="112" width="24" height="30" rx="5" fill="#e8b84e" opacity="0.9"/>
        <circle cx="730" cy="127" r="34" fill="#f0c15a" opacity="0.16"/>
        <!-- Stone Floor -->
        <rect y="344" width="960" height="116" fill="#2c211b"/>
        <line x1="0" y1="344" x2="960" y2="344" stroke="#785c48" stroke-width="3"/>
        <path d="M0 392 H960 M140 344 L90 460 M360 344 L340 460 M600 344 L620 460 M820 344 L870 460" stroke="#45352c" stroke-width="2" opacity="0.5"/>
      </svg>`;
  }

  function renderBoss(bossId, shielded) {
    if (bossId === 'goblin') return renderGoblin(shielded);
    if (bossId === 'knight') return renderKnight(shielded);
    return renderBaron(shielded);
  }

  window.BA.characters = {
    renderGrimble,
    renderBoss,
    renderBiome
  };
})();
