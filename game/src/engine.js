// Duel engine for Saffron Ledger: decks, stalls, suit-chain combos, combat and the rival AI.
// Pure state transitions — rendering and input live in render.js and main.js.
import { CARD_POOL, RIVALS, STARTER_DECK, cardById } from './cards.js';

let uidCounter = 1;

// Small seedable RNG so screenshot staging and tests are deterministic.
export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function shuffle(deck, rng) {
  const out = [...deck];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// A rival deck leans on its favourite suit, padded with cheap allies and one blast.
export function buildRivalDeck(rival, rng) {
  const favoured = CARD_POOL.filter((card) => card.suit === rival.suit);
  const others = CARD_POOL.filter((card) => card.suit !== rival.suit && card.cost <= 3);
  const ids = [];
  for (let i = 0; i < 12; i++) ids.push(favoured[i % favoured.length].id);
  for (let i = 0; i < 8; i++) ids.push(others[Math.floor(rng() * others.length)].id);
  return shuffle(ids, rng);
}

export function createRun(seed) {
  return {
    seed,
    rng: makeRng(seed),
    rivalIndex: 0,
    deck: [...STARTER_DECK],
    life: 30,
    maxLife: 30,
    stats: { duelsWon: 0, cardsPlayed: 0, chains: 0, damageDealt: 0, turns: 0 },
  };
}

function drawCards(duel, who, count) {
  for (let i = 0; i < count; i++) {
    const deck = who === 'player' ? duel.deck : duel.rivalDeck;
    const hand = who === 'player' ? duel.hand : duel.rivalHand;
    if (deck.length === 0) {
      duel.fatigue[who] += 1;
      if (who === 'player') duel.playerLife -= duel.fatigue[who];
      else duel.rivalLife -= duel.fatigue[who];
      duel.log.push(`Empty deck! ${who === 'player' ? 'You take' : 'Rival takes'} ${duel.fatigue[who]} fatigue.`);
      continue;
    }
    if (hand.length < 8) hand.push(deck.pop());
  }
}

export function startDuel(run) {
  const rival = RIVALS[run.rivalIndex];
  const duel = {
    rival,
    turn: 1,
    energy: 3,
    maxEnergy: 3,
    playerLife: run.life,
    rivalLife: rival.life,
    deck: shuffle(run.deck, run.rng),
    rivalDeck: buildRivalDeck(rival, run.rng),
    hand: [],
    rivalHand: [],
    stalls: [0, 1, 2].map(() => ({ player: [], rival: [] })),
    selected: -1,
    chainSuit: '',
    chainCount: 0,
    fatigue: { player: 0, rival: 0 },
    log: [`${rival.name}: “${rival.taunt}”`],
    busy: false,
    over: '',
    lastHit: '',
    banner: '',
  };
  drawCards(duel, 'player', 5);
  drawCards(duel, 'rival', 5);
  duel.intent = readRivalIntent(duel);
  return duel;
}

// The readable opponent: what the rival can afford next turn, and which stall it threatens most.
export function readRivalIntent(duel) {
  const nextEnergy = Math.min(8, duel.maxEnergy + 2); // growth plus the home-stall bonus
  const playable = duel.rivalHand.map(cardById).filter((card) => card.cost <= nextEnergy);
  const allies = playable.filter((card) => card.type === 'ally');
  let threatened = -1;
  let best = -1;
  duel.stalls.forEach((stall, i) => {
    const pressure = stall.rival.reduce((sum, ally) => sum + ally.pow, 0)
      - stall.player.reduce((sum, ally) => sum + ally.curHp, 0);
    if (pressure > best) { best = pressure; threatened = i; }
  });
  const stallNames = ['Spice', 'Silk', 'Brass'];
  if (allies.length === 0) return 'Rival intent: holding back — no ally affordable next turn.';
  const biggest = allies.sort((a, b) => b.pow - a.pow)[0];
  return `Rival intent: can play ${playable.length} card${playable.length > 1 ? 's' : ''} (biggest: ${biggest.name} ${biggest.pow}/${biggest.hp}) • threatens the ${stallNames[threatened]} stall.`;
}

function summon(duel, who, card, stallIndex, chainBonus) {
  const rival = duel.rival;
  const buffPow = who === 'rival' && (rival.name === 'Baron Brass' || rival.name === 'The Saffron Sultan') ? 1 : 0;
  const buffHp = who === 'rival' && rival.name === 'Master Loom' ? 1 : 0;
  const ally = {
    ...card,
    uid: `a${uidCounter++}`,
    pow: card.pow + chainBonus + buffPow,
    curHp: card.hp + chainBonus + buffHp,
    maxHp: card.hp + chainBonus + buffHp,
    ready: card.ability === 'rush',
  };
  duel.stalls[stallIndex][who].push(ally);
  return ally;
}

function strongestEnemy(duel, who) {
  const side = who === 'player' ? 'rival' : 'player';
  let target = null;
  for (const stall of duel.stalls) {
    for (const ally of stall[side]) {
      if (!target || ally.pow > target.pow) target = ally;
    }
  }
  return target;
}

function sweepDead(duel) {
  for (const stall of duel.stalls) {
    stall.player = stall.player.filter((ally) => ally.curHp > 0);
    stall.rival = stall.rival.filter((ally) => ally.curHp > 0);
  }
}

// Play one card from a hand. Allies need a stall; spells resolve at once.
// Suit-chain: playing a card whose suit matches the previous card this turn
// grants +1/+1 (ally) or +1 effect (spell) and grows the chain counter.
export function playCard(run, duel, who, handIndex, stallIndex) {
  const hand = who === 'player' ? duel.hand : duel.rivalHand;
  const card = cardById(hand[handIndex]);
  const energy = who === 'player' ? duel.energy : duel.rivalEnergy;
  if (!card || card.cost > energy) return null;
  if (card.type === 'ally' && duel.stalls[stallIndex][who].length >= 3) return null;

  const chained = who === 'player' && duel.chainSuit === card.suit && duel.chainCount > 0;
  const bonus = chained ? 1 : 0;
  if (who === 'player') {
    duel.energy -= card.cost;
    duel.chainSuit = card.suit;
    duel.chainCount = chained ? duel.chainCount + 1 : 1;
    if (chained) run.stats.chains += 1;
    run.stats.cardsPlayed += 1;
  } else {
    duel.rivalEnergy -= card.cost;
  }
  hand.splice(handIndex, 1);
  duel.lastHit = '';

  if (card.type === 'ally') {
    const ally = summon(duel, who, card, stallIndex, bonus);
    duel.log.push(`${who === 'player' ? 'You play' : 'Rival plays'} ${card.name}${chained ? ' — suit chain +1/+1!' : ''}`);
    if (card.ability === 'draw') drawCards(duel, who, 1);
    if (card.ability === 'mend') {
      if (who === 'player') duel.playerLife = Math.min(run.maxLife, duel.playerLife + 3 + bonus);
      else duel.rivalLife += 3;
    }
    return ally;
  }

  duel.log.push(`${who === 'player' ? 'You cast' : 'Rival casts'} ${card.name}${chained ? ' — suit chain +1!' : ''}`);
  if (card.ability === 'blast') {
    const target = strongestEnemy(duel, who);
    const damage = card.pow + bonus;
    if (target) { target.curHp -= damage; duel.lastHit = target.uid; }
    else if (who === 'player') { duel.rivalLife -= damage; run.stats.damageDealt += damage; }
    else duel.playerLife -= damage;
    sweepDead(duel);
  } else if (card.ability === 'fortune') {
    drawCards(duel, who, 2 + bonus);
  } else if (card.ability === 'mendspell') {
    if (who === 'player') duel.playerLife = Math.min(run.maxLife, duel.playerLife + 6 + bonus);
    else duel.rivalLife += 6;
  } else if (card.ability === 'rally') {
    for (const stall of duel.stalls) for (const ally of stall[who]) ally.pow += 1 + bonus;
  }
  return card;
}

// One side's ready allies attack, stall by stall. A guard must be fought first;
// an empty stall means the rival merchant takes the hit personally.
export function attackPhase(run, duel, who) {
  const events = [];
  const foe = who === 'player' ? 'rival' : 'player';
  duel.stalls.forEach((stall, stallIndex) => {
    for (const ally of [...stall[who]]) {
      if (!ally.ready || ally.curHp <= 0) continue;
      ally.ready = false;
      const defenders = stall[foe].filter((defender) => defender.curHp > 0);
      const guard = defenders.find((defender) => defender.ability === 'guard');
      const target = guard || defenders[0];
      if (target) {
        target.curHp -= ally.pow;
        ally.curHp -= target.pow;
        duel.lastHit = target.uid;
        events.push(`${ally.name} trades blows with ${target.name} in stall ${stallIndex + 1}.`);
      } else if (who === 'player') {
        duel.rivalLife -= ally.pow;
        run.stats.damageDealt += ally.pow;
        events.push(`${ally.name} storms the empty stall — rival takes ${ally.pow}!`);
      } else {
        duel.playerLife -= ally.pow;
        events.push(`${ally.name} storms your empty stall — you take ${ally.pow}!`);
      }
    }
  });
  sweepDead(duel);
  duel.log.push(...events.slice(-3));
  return events;
}

// The rival AI: mend when hurt, blast your biggest threat, otherwise curve out
// allies into the stall where it is weakest, saving nothing it can afford.
export function rivalTurn(run, duel) {
  // Home-stall advantage: the rival merchant always has one extra saffron.
  duel.rivalEnergy = Math.min(8, duel.maxEnergy + 1);
  drawCards(duel, 'rival', 1);
  if (duel.rival.name === 'Widow Banyan' || duel.rival.name === 'The Saffron Sultan') {
    duel.rivalLife += 2;
    duel.log.push(`${duel.rival.name} mends 2 life.`);
  }
  let guard = 0;
  while (guard++ < 8) {
    const options = duel.rivalHand
      .map((id, index) => ({ card: cardById(id), index }))
      .filter(({ card }) => card.cost <= duel.rivalEnergy)
      .sort((a, b) => b.card.cost - a.card.cost);
    if (options.length === 0) break;
    const pick = options.find(({ card }) => card.type === 'ally') || options[0];
    if (pick.card.type === 'spell' && pick.card.ability === 'mendspell' && duel.rivalLife > 14) break;
    if (pick.card.type === 'spell' && pick.card.ability === 'rally'
      && duel.stalls.every((stall) => stall.rival.length === 0)) break;
    // Pressure the stall it can actually break: an empty player stall means
    // direct life damage, and a killable guard opens the lane next turn.
    let stallIndex = 0;
    let bestScore = -Infinity;
    duel.stalls.forEach((stall, i) => {
      if (stall.rival.length >= 3) return;
      const myPow = stall.rival.reduce((sum, ally) => sum + ally.pow, 0);
      const foeHp = stall.player.reduce((sum, ally) => sum + ally.curHp, 0);
      const score = (stall.player.length === 0 ? 12 : 0) + myPow - foeHp
        + (stall.player.some((ally) => ally.ability === 'guard') ? -3 : 0);
      if (score > bestScore) { bestScore = score; stallIndex = i; }
    });
    if (!playCard(run, duel, 'rival', pick.index, stallIndex)) break;
  }
  attackPhase(run, duel, 'rival');
}

// Begin the player's next turn: energy grows to a cap of 7, draw one, allies ready.
export function nextPlayerTurn(run, duel) {
  duel.turn += 1;
  run.stats.turns += 1;
  duel.maxEnergy = Math.min(7, 2 + duel.turn);
  duel.energy = duel.maxEnergy;
  duel.chainSuit = '';
  duel.chainCount = 0;
  duel.selected = -1;
  for (const stall of duel.stalls) for (const ally of stall.player) ally.ready = true;
  drawCards(duel, 'player', 1);
  duel.intent = readRivalIntent(duel);
}

export function duelOutcome(duel) {
  if (duel.rivalLife <= 0) return 'won';
  if (duel.playerLife <= 0) return 'lost';
  return '';
}
