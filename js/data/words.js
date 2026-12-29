/* Curated themed word packs, bosses, and shop gear/cosmetics */
window.BA = window.BA || {};

(function () {
  const WORD_PACKS = [
    {
      id: 'home',
      name: 'בית וחפצים',
      desc: 'מילים יומיומיות מהבית והחדר',
      words: [
        { en: 'HOUSE', he: 'בית', ph: '/haʊs/', ex: 'Our house has a wooden door.' },
        { en: 'DOOR', he: 'דלת', ph: '/dɔːr/', ex: 'Close the door behind you.' },
        { en: 'KEY', he: 'מפתח', ph: '/kiː/', ex: 'I found the brass key.' },
        { en: 'BOOK', he: 'ספר', ph: '/bʊk/', ex: 'She reads a good book.' },
        { en: 'PEN', he: 'עט', ph: '/pɛn/', ex: 'Write your name with a pen.' },
        { en: 'PAPER', he: 'נייר', ph: '/ˈpeɪ.pər/', ex: 'Fold the paper in half.' },
        { en: 'STAIRS', he: 'מדרגות', ph: '/stɛərz/', ex: 'Walk slowly up the stairs.' },
        { en: 'WINDOW', he: 'חלון', ph: '/ˈwɪn.doʊ/', ex: 'Look out the window.' },
        { en: 'TABLE', he: 'שולחן', ph: '/ˈteɪ.bəl/', ex: 'Put the cup on the table.' },
        { en: 'CHAIR', he: 'כיסא', ph: '/tʃɛər/', ex: 'Sit down on this chair.' }
      ]
    },
    {
      id: 'heroes',
      name: 'גיבורים ותכונות',
      desc: 'מילים של אומץ, רגשות וצוות',
      words: [
        { en: 'BRAVE', he: 'אמיץ', ph: '/breɪv/', ex: 'A brave dwarf never runs away.' },
        { en: 'STRONG', he: 'חזק', ph: '/strɔːŋ/', ex: 'He is strong enough to lift the axe.' },
        { en: 'QUICK', he: 'מהיר', ph: '/kwɪk/', ex: 'Be quick when the bell rings.' },
        { en: 'READY', he: 'מוכן', ph: '/ˈrɛd.i/', ex: 'Are you ready for the quest?' },
        { en: 'SAFE', he: 'בטוח', ph: '/seɪf/', ex: 'You are safe inside the fort.' },
        { en: 'FRIEND', he: 'חבר', ph: '/frɛnd/', ex: 'A true friend helps in battle.' },
        { en: 'TEAM', he: 'צוות', ph: '/tiːm/', ex: 'Our team works together.' },
        { en: 'IDEA', he: 'רעיון', ph: '/aɪˈdɪə/', ex: 'That is a clever idea.' },
        { en: 'CLEAR', he: 'ברור', ph: '/klɪər/', ex: 'The sky is clear tonight.' },
        { en: 'NICE', he: 'נחמד', ph: '/naɪs/', ex: 'It is nice to meet you.' }
      ]
    },
    {
      id: 'actions',
      name: 'פעולות וזמן',
      desc: 'פעלים שימושיים לשיחה ותנועה',
      words: [
        { en: 'RUN', he: 'לרוץ', ph: '/rʌn/', ex: 'Run fast across the bridge.' },
        { en: 'JUMP', he: 'לקפוץ', ph: '/dʒʌmp/', ex: 'Jump over the puddle.' },
        { en: 'FIGHT', he: 'להילחם', ph: '/faɪt/', ex: 'Fight with honor and skill.' },
        { en: 'BUILD', he: 'לבנות', ph: '/bɪld/', ex: 'Build a tall stone wall.' },
        { en: 'FIND', he: 'למצוא', ph: '/faɪnd/', ex: 'Find the hidden gold coin.' },
        { en: 'HELP', he: 'לעזור', ph: '/hɛlp/', ex: 'Always help your neighbors.' },
        { en: 'TIME', he: 'זמן', ph: '/taɪm/', ex: 'We have plenty of time.' },
        { en: 'DOWN', he: 'למטה', ph: '/daʊn/', ex: 'Drop the anchor down.' },
        { en: 'START', he: 'להתחיל', ph: '/stɑːrt/', ex: 'Let us start the game.' },
        { en: 'STOP', he: 'לעצור', ph: '/stɒp/', ex: 'Stop right there!' }
      ]
    },
    {
      id: 'food',
      name: 'אוכל ופונדק',
      desc: 'דברים טעימים מהמטבח והשולחן',
      words: [
        { en: 'APPLE', he: 'תפוח', ph: '/ˈæp.əl/', ex: 'I eat a crisp apple.' },
        { en: 'BREAD', he: 'לחם', ph: '/brɛd/', ex: 'The warm bread smells great.' },
        { en: 'WATER', he: 'מים', ph: '/ˈwɔː.tər/', ex: 'Drink a glass of cold water.' },
        { en: 'SOUP', he: 'מרק', ph: '/suːp/', ex: 'Hot soup warms the beard.' },
        { en: 'HONEY', he: 'דבש', ph: '/ˈhʌn.i/', ex: 'Add a spoon of sweet honey.' },
        { en: 'CHEESE', he: 'גבינה', ph: '/tʃiːz/', ex: 'Cut a slice of yellow cheese.' },
        { en: 'MILK', he: 'חלב', ph: '/mɪlk/', ex: 'Pour fresh milk into the mug.' },
        { en: 'CAKE', he: 'עוגה', ph: '/keɪk/', ex: 'We baked a birthday cake.' }
      ]
    },
    {
      id: 'nature',
      name: 'חיות וטבע',
      desc: 'חיות, יער והרים',
      words: [
        { en: 'DOG', he: 'כלב', ph: '/dɒɡ/', ex: 'The loyal dog guards the gate.' },
        { en: 'CAT', he: 'חתול', ph: '/kæt/', ex: 'A black cat sleeps by the fire.' },
        { en: 'WOLF', he: 'זאב', ph: '/wʊlf/', ex: 'The wolf howls at the moon.' },
        { en: 'FOREST', he: 'יער', ph: '/ˈfɒr.ɪst/', ex: 'The forest is quiet and green.' },
        { en: 'RIVER', he: 'נהר', ph: '/ˈrɪv.ər/', ex: 'The river flows to the sea.' },
        { en: 'STONE', he: 'אבן', ph: '/stoʊn/', ex: 'The bridge is made of stone.' },
        { en: 'FIRE', he: 'אש', ph: '/ˈfaɪər/', ex: 'Sit closer to the warm fire.' },
        { en: 'MOON', he: 'ירח', ph: '/muːn/', ex: 'The full moon lights the road.' }
      ]
    },
    {
      id: 'quest',
      name: 'רגשות וסיפור',
      desc: 'מילים קצת יותר מאתגרות להרפתקה',
      words: [
        { en: 'WORRY', he: 'דאגה', ph: '/ˈwɜːr.i/', ex: 'Do not worry, we will win.' },
        { en: 'ALONE', he: 'לבד', ph: '/əˈloʊn/', ex: 'No hero walks alone.' },
        { en: 'LOST', he: 'אבוד', ph: '/lɒst/', ex: 'He found a lost compass.' },
        { en: 'BORING', he: 'משעמם', ph: '/ˈbɔːr.ɪŋ/', ex: 'Training is never boring here.' },
        { en: 'FAMILY', he: 'משפחה', ph: '/ˈfæm.əl.i/', ex: 'My family came to cheer.' },
        { en: 'SHIELD', he: 'מגן', ph: '/ʃiːld/', ex: 'Raise your shield to block.' },
        { en: 'SWORD', he: 'חרב', ph: '/sɔːrd/', ex: 'The knight lifted his sword.' },
        { en: 'CROWN', he: 'כתר', ph: '/kraʊn/', ex: 'Only a winner wears the crown.' }
      ]
    }
  ];

  const BOSSES = [
    {
      id: 'baron',
      name: 'הברון פון קלין',
      biome: 'manor',
      biomeName: 'אחוזת הסבון',
      taunt: 'הברון שונא זקנים פרועים — תראה לו מאיפה הגרזן קוצץ!',
      defeatLine: 'הברון ברח בענן של קצף סבון.',
      specialLabel: 'מגן קצף',
      specialIcon: 'soap',
      levels: [1, 2, 3],
      baseHp: 110,
      baseDmg: 16
    },
    {
      id: 'goblin',
      name: 'גובלין המספריים',
      biome: 'cavern',
      biomeName: 'מערת האזוב',
      taunt: 'גובלין המספריים מתגנב לקצץ את הזקן!',
      defeatLine: 'הגובלין הפיל את המספריים וברח למערה.',
      specialLabel: 'זעם מהיר',
      specialIcon: 'scissors',
      levels: [4, 5, 6],
      baseHp: 145,
      baseDmg: 19
    },
    {
      id: 'knight',
      name: 'אביר התער',
      biome: 'citadel',
      biomeName: 'מצודת הברזל',
      taunt: 'אביר התער מחכה במצודה עם הלברד מושחז.',
      defeatLine: 'השריון נסדק ואביר התער נכנע!',
      specialLabel: 'שריון פלדה',
      specialIcon: 'shield',
      levels: [7, 8, 9],
      baseHp: 185,
      baseDmg: 22
    }
  ];

  const SHOP_ITEMS = [
    // Weapons (axe)
    { id: 'axe_iron', slot: 'axe', name: 'גרזן ברזל', desc: 'נשק ההתחלה של גרימבל (נזק בסיס)', price: 0, icon: 'axe', color: '#8d9aa6', dmgBonus: 0, starter: true },
    { id: 'axe_steel', slot: 'axe', name: 'גרזן פלדה', desc: '+10 נזק לכל מכה', price: 90, icon: 'axe', color: '#cfd8e0', dmgBonus: 10 },
    { id: 'axe_gold', slot: 'axe', name: 'גרזן זהב', desc: '+22 נזק לכל מכה', price: 220, icon: 'axe', color: '#e8bd55', dmgBonus: 22 },
    { id: 'axe_sun', slot: 'axe', name: 'גרזן השמש', desc: '+36 נזק + רונה בוערת', price: 420, icon: 'flame', color: '#f09142', dmgBonus: 36 },

    // Shields (shield)
    { id: 'shield_wood', slot: 'shield', name: 'מגן עץ', desc: 'הגנה בסיסית', price: 0, icon: 'shield', color: '#9a6840', blockBonus: 0, starter: true },
    { id: 'shield_iron', slot: 'shield', name: 'מגן ברזל', desc: 'מפחית 5 נזק בכל פגיעה', price: 110, icon: 'shield', color: '#7a8a98', blockBonus: 5 },
    { id: 'shield_brass', slot: 'shield', name: 'מגן פליז', desc: 'מפחית 9 נזק + +20 חיים מרביים', price: 260, icon: 'shield', color: '#e5ba54', blockBonus: 9, hpBonus: 20 },

    // Hats (hat)
    { id: 'helm_default', slot: 'hat', name: 'קסדת קרניים', desc: 'הקסדה הקלאסית של גרימבל', price: 0, icon: 'crown', color: '#8b97a4', starter: true },
    { id: 'hat_top', slot: 'hat', name: 'צילינדר של הברון', desc: 'מראה של ג׳נטלמן לוחם', price: 140, icon: 'hat', color: '#3a3540' },
    { id: 'crown', slot: 'hat', name: 'כתר זהב', desc: 'למלך הנפחייה', price: 280, icon: 'crown', color: '#e8bd55' },

    // Beard dyes (beard)
    { id: 'beard_silver', slot: 'beard', name: 'זקן כסף', desc: 'המראה המקורי והאגדי', price: 0, icon: 'beard', color: '#dcd2c0', starter: true },
    { id: 'beard_ginger', slot: 'beard', name: 'זקן ג׳ינג׳י', desc: 'אש בלחיים, חם בנפחייה', price: 70, icon: 'beard', color: '#d87a2e' },
    { id: 'beard_espresso', slot: 'beard', name: 'זקן אספרסו', desc: 'חום כהה ועבות', price: 70, icon: 'beard', color: '#5c4031' },
    { id: 'beard_moss', slot: 'beard', name: 'זקן אזוב', desc: 'הסוואה ממערת הגובלין', price: 95, icon: 'beard', color: '#6b915b' },
    { id: 'beard_gold', slot: 'beard', name: 'זקן זהב', desc: 'בוהק כמו מטבע', price: 180, icon: 'beard', color: '#e8bd55' },
    { id: 'beard_frost', slot: 'beard', name: 'זקן כפור', desc: 'כחול-קרח מהצפון', price: 160, icon: 'beard', color: '#86bad8' },

    // Accessories (accessory)
    { id: 'sunglasses', slot: 'accessory', name: 'משקפי שמש', desc: 'שומרים על סטייל בקרב', price: 90, icon: 'glasses', color: '#2b2830' },
    { id: 'stopwatch', slot: 'accessory', name: 'שעון חול', desc: '+2 שניות נוספות לבונוס מהירות', price: 150, icon: 'hourglass', color: '#d8a84b', timeBonus: 2000 }
  ];

  function getBossForLevel(level) {
    const idx = Math.floor((Math.max(1, level) - 1) / 3) % BOSSES.length;
    const cycle = Math.floor((Math.max(1, level) - 1) / (BOSSES.length * 3));
    const base = BOSSES[idx];
    const hpScale = 1 + ((level - 1) % 3) * 0.14 + cycle * 0.45;
    const dmgScale = 1 + cycle * 0.25 + ((level - 1) % 3) * 0.08;
    return {
      ...base,
      level,
      maxHp: Math.round(base.baseHp * hpScale),
      dmg: Math.round(base.baseDmg * dmgScale)
    };
  }

  function getShopItem(id) {
    return SHOP_ITEMS.find((it) => it.id === id) || null;
  }

  function getStarterIds() {
    return SHOP_ITEMS.filter((it) => it.starter).map((it) => it.id);
  }

  window.BA.data = {
    WORD_PACKS,
    BOSSES,
    SHOP_ITEMS,
    getBossForLevel,
    getShopItem,
    getStarterIds
  };
})();
