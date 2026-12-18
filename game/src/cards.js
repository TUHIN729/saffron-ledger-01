// Card pool, suits, starter deck and the five rival merchants of Saffron Ledger.
// Every card belongs to one of four suits, told apart by colour AND shape:
// Spice is a red diamond, Silk a violet circle, Brass a gold square, Herb a green triangle.

export const SUITS = {
  spice: { label: 'Spice', shape: '◆', colour: '#e63b2e', dark: '#7c160d', stall: 'Spice Stall' },
  silk: { label: 'Silk', shape: '●', colour: '#8b3fd9', dark: '#42156e', stall: 'Silk Stall' },
  brass: { label: 'Brass', shape: '■', colour: '#e8a812', dark: '#7a5200', stall: 'Brass Stall' },
  herb: { label: 'Herb', shape: '▲', colour: '#1d9e62', dark: '#0a4d2c', stall: 'Herb Stall' },
};

// ability keys the engine understands:
// rush = attacks the turn it is played; guard = enemies in its stall must fight it first;
// draw = draw a card when played; mend = heal your life when played;
// blast = spell damage; rally = spell, every ally gains +1 power; fortune = spell, draw 2.
export const CARD_POOL = [
  { id: 'pepper-pup', name: 'Pepper Pup', suit: 'spice', cost: 1, type: 'ally', pow: 2, hp: 2, icon: '🌶️', ability: 'rush', text: 'Rush. Bites first, asks later.' },
  { id: 'chili-broker', name: 'Chili Broker', suit: 'spice', cost: 2, type: 'ally', pow: 3, hp: 3, icon: '🔥', ability: '', text: 'Sells heat by the handful.' },
  { id: 'saffron-duelist', name: 'Saffron Duelist', suit: 'spice', cost: 3, type: 'ally', pow: 4, hp: 4, icon: '⚔️', ability: 'rush', text: 'Rush. Worth her weight in gold.' },
  { id: 'cinnamon-golem', name: 'Cinnamon Golem', suit: 'spice', cost: 5, type: 'ally', pow: 5, hp: 8, icon: '🪵', ability: 'guard', text: 'Guard. Smells wonderful. Hits harder.' },
  { id: 'paprika-storm', name: 'Paprika Storm', suit: 'spice', cost: 3, type: 'spell', pow: 4, hp: 0, icon: '🌪️', ability: 'blast', text: 'Deal 4 to the strongest enemy, or the rival.' },
  { id: 'ember-ledger', name: 'Ember Ledger', suit: 'spice', cost: 2, type: 'spell', pow: 0, hp: 0, icon: '📕', ability: 'fortune', text: 'Draw 2 cards. The books are cooked.' },

  { id: 'silk-moth', name: 'Silk Moth', suit: 'silk', cost: 1, type: 'ally', pow: 1, hp: 3, icon: '🦋', ability: 'draw', text: 'When played, draw a card.' },
  { id: 'loom-dancer', name: 'Loom Dancer', suit: 'silk', cost: 2, type: 'ally', pow: 3, hp: 2, icon: '💃', ability: 'rush', text: 'Rush. Never tangles a thread.' },
  { id: 'veil-warden', name: 'Veil Warden', suit: 'silk', cost: 3, type: 'ally', pow: 2, hp: 6, icon: '🧕', ability: 'guard', text: 'Guard. Nothing passes the veil.' },
  { id: 'indigo-prince', name: 'Indigo Prince', suit: 'silk', cost: 5, type: 'ally', pow: 6, hp: 6, icon: '👑', ability: '', text: 'Heir to every dye vat in the bazaar.' },
  { id: 'thread-of-fate', name: 'Thread of Fate', suit: 'silk', cost: 2, type: 'spell', pow: 0, hp: 0, icon: '🧵', ability: 'fortune', text: 'Draw 2 cards. Fate, hemmed.' },
  { id: 'grand-unveiling', name: 'Grand Unveiling', suit: 'silk', cost: 4, type: 'spell', pow: 0, hp: 0, icon: '🎭', ability: 'rally', text: 'Every ally gains +1 power.' },

  { id: 'coin-sprite', name: 'Coin Sprite', suit: 'brass', cost: 1, type: 'ally', pow: 2, hp: 1, icon: '🪙', ability: 'rush', text: 'Rush. Small change, big trouble.' },
  { id: 'scale-keeper', name: 'Scale Keeper', suit: 'brass', cost: 2, type: 'ally', pow: 2, hp: 4, icon: '⚖️', ability: 'guard', text: 'Guard. Every gram accounted for.' },
  { id: 'bell-founder', name: 'Bell Founder', suit: 'brass', cost: 4, type: 'ally', pow: 4, hp: 6, icon: '🔔', ability: 'draw', text: 'When played, draw a card.' },
  { id: 'vault-tortoise', name: 'Vault Tortoise', suit: 'brass', cost: 6, type: 'ally', pow: 5, hp: 10, icon: '🐢', ability: 'guard', text: 'Guard. The vault walks. Slowly.' },
  { id: 'counterfeit-rain', name: 'Counterfeit Rain', suit: 'brass', cost: 3, type: 'spell', pow: 3, hp: 0, icon: '💸', ability: 'blast', text: 'Deal 3 to the strongest enemy, or the rival.' },
  { id: 'golden-audit', name: 'Golden Audit', suit: 'brass', cost: 4, type: 'spell', pow: 0, hp: 0, icon: '🧾', ability: 'rally', text: 'Every ally gains +1 power.' },

  { id: 'mint-sprite', name: 'Mint Sprite', suit: 'herb', cost: 1, type: 'ally', pow: 1, hp: 2, icon: '🌿', ability: 'mend', text: 'When played, mend 3 life.' },
  { id: 'tea-master', name: 'Tea Master', suit: 'herb', cost: 2, type: 'ally', pow: 2, hp: 4, icon: '🍵', ability: 'mend', text: 'When played, mend 3 life.' },
  { id: 'thorn-gardener', name: 'Thorn Gardener', suit: 'herb', cost: 3, type: 'ally', pow: 4, hp: 3, icon: '🌵', ability: '', text: 'Prunes rivals without mercy.' },
  { id: 'banyan-elder', name: 'Banyan Elder', suit: 'herb', cost: 6, type: 'ally', pow: 6, hp: 9, icon: '🌳', ability: 'guard', text: 'Guard. Rooted since the first market.' },
  { id: 'monsoon-tea', name: 'Monsoon Tea', suit: 'herb', cost: 2, type: 'spell', pow: 0, hp: 0, icon: '☔', ability: 'mendspell', text: 'Mend 6 life. Steeped in rain.' },
  { id: 'wild-harvest', name: 'Wild Harvest', suit: 'herb', cost: 3, type: 'spell', pow: 0, hp: 0, icon: '🧺', ability: 'fortune', text: 'Draw 2 cards from the wild rows.' },
];

export const cardById = (id) => CARD_POOL.find((card) => card.id === id);

// The deck you bring to the first duel: cheap rush, sturdy guards, a little draw and mend.
export const STARTER_DECK = [
  'pepper-pup', 'pepper-pup', 'chili-broker', 'chili-broker', 'saffron-duelist', 'paprika-storm',
  'silk-moth', 'loom-dancer', 'loom-dancer', 'veil-warden', 'thread-of-fate',
  'coin-sprite', 'scale-keeper', 'scale-keeper', 'bell-founder', 'counterfeit-rain',
  'mint-sprite', 'tea-master', 'thorn-gardener', 'monsoon-tea',
];

// Five rival merchants, each with a suit they favour, a passive rule and a taunt you can plan around.
export const RIVALS = [
  { name: 'Pippa the Pepper Girl', face: '👧🏽', life: 24, suit: 'spice', buff: 0, passive: 'Home stall: +1 saffron every turn.', taunt: 'Taste this!' },
  { name: 'Master Loom', face: '🧓🏾', life: 28, suit: 'silk', buff: 0, passive: 'His allies arrive with +1 health.', taunt: 'Every thread in its place.' },
  { name: 'Baron Brass', face: '🎩', life: 32, suit: 'brass', buff: 1, passive: 'His allies arrive with +1 power.', taunt: 'Your credit is… declined.' },
  { name: 'Widow Banyan', face: '👵🏿', life: 36, suit: 'herb', buff: 1, passive: 'She mends 2 life each of her turns.', taunt: 'The garden always wins, dear.' },
  { name: 'The Saffron Sultan', face: '🕌', life: 42, suit: 'spice', buff: 1, passive: 'Allies +1 power, and he mends 2 a turn.', taunt: 'The whole bazaar bows. So will you.' },
];

// Cards offered as a reward draft between duels — the run-defining picks.
export const REWARD_POOL = [
  'cinnamon-golem', 'indigo-prince', 'vault-tortoise', 'banyan-elder', 'saffron-duelist',
  'grand-unveiling', 'golden-audit', 'bell-founder', 'thorn-gardener', 'paprika-storm',
  'veil-warden', 'ember-ledger', 'wild-harvest', 'loom-dancer', 'tea-master',
];
