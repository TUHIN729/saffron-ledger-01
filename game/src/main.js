// Saffron Ledger entry point: screens, input (mouse + keyboard), turn flow with
// attack animations, the reward draft, and deterministic screenshot staging.
import { REWARD_POOL, cardById } from './cards.js';
import {
  attackPhase, createRun, duelOutcome, nextPlayerTurn, playCard, readRivalIntent,
  rivalTurn, shuffle, startDuel,
} from './engine.js';
import { endHtml, helpHtml, rewardHtml, tableHtml, titleHtml } from './render.js';
import { isMuted, setMuted, soundCard, soundChain, soundCoin, soundDefeat, soundFanfare, soundHit } from './audio.js';

const stage = document.getElementById('stage');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);

let run = createRun(seed);
let duel = null;
let screen = 'title';
let rewardChoices = [];
let helpReturn = 'title';

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
  stage.style.marginTop = `${Math.max(0, (window.innerHeight - 800 * scale) / 2)}px`;
}
window.addEventListener('resize', fitStage);

function draw() {
  if (screen === 'title') stage.innerHTML = titleHtml();
  else if (screen === 'help') stage.innerHTML = helpHtml();
  else if (screen === 'reward') stage.innerHTML = rewardHtml(run, rewardChoices);
  else if (screen === 'won') stage.innerHTML = endHtml(run, true);
  else if (screen === 'lost') stage.innerHTML = endHtml(run, false);
  else stage.innerHTML = tableHtml(run, duel, isMuted());
  status.textContent = duel ? duel.log[duel.log.length - 1] || '' : screen;
  fitStage();
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function newRun() {
  run = createRun(seed + Math.floor(Math.random() * 100000));
  duel = startDuel(run);
  screen = 'table';
  duel.banner = `DUEL 1 — ${duel.rival.name.toUpperCase()}`;
  draw();
  setTimeout(() => { if (duel) { duel.banner = ''; draw(); } }, 1400);
}

async function finishDuelIfOver() {
  const outcome = duelOutcome(duel);
  if (!outcome) return false;
  duel.busy = true;
  run.life = Math.max(0, duel.playerLife);
  await wait(650);
  if (outcome === 'lost') {
    screen = 'lost';
    soundDefeat();
  } else {
    run.stats.duelsWon += 1;
    soundFanfare();
    if (run.rivalIndex >= 4) {
      screen = 'won';
    } else {
      run.rivalIndex += 1;
      run.life = Math.min(run.maxLife, run.life + 8);
      rewardChoices = shuffle(REWARD_POOL, run.rng).slice(0, 3);
      screen = 'reward';
    }
  }
  draw();
  return true;
}

async function endTurn() {
  if (screen !== 'table' || duel.busy) return;
  duel.busy = true;
  duel.selected = -1;
  duel.banner = '⚔ YOUR ALLIES ATTACK';
  draw();
  await wait(550);
  duel.banner = '';
  attackPhase(run, duel, 'player');
  soundHit();
  draw();
  if (await finishDuelIfOver()) return;
  await wait(750);
  duel.banner = `${duel.rival.face} RIVAL TURN`;
  draw();
  await wait(550);
  duel.banner = '';
  rivalTurn(run, duel);
  soundHit();
  draw();
  if (await finishDuelIfOver()) return;
  await wait(650);
  nextPlayerTurn(run, duel);
  duel.busy = false;
  soundCoin();
  draw();
}

function chooseHandCard(index) {
  if (screen !== 'table' || duel.busy) return;
  const card = cardById(duel.hand[index]);
  if (!card || card.cost > duel.energy) return;
  if (card.type === 'spell') {
    const chained = duel.chainSuit === card.suit && duel.chainCount > 0;
    playCard(run, duel, 'player', index, 0);
    duel.selected = -1;
    if (chained) soundChain(); else soundCard();
    draw();
    finishDuelIfOver();
    return;
  }
  duel.selected = duel.selected === index ? -1 : index;
  soundCard();
  draw();
}

function chooseStall(index) {
  if (screen !== 'table' || duel.busy || duel.selected < 0) return;
  const card = cardById(duel.hand[duel.selected]);
  const chained = duel.chainSuit === card.suit && duel.chainCount > 0;
  if (!playCard(run, duel, 'player', duel.selected, index)) return;
  duel.selected = -1;
  duel.intent = readRivalIntent(duel);
  if (chained) soundChain(); else soundCoin();
  draw();
  finishDuelIfOver();
}

stage.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'start' || action === 'restart') { soundCoin(); newRun(); return; }
  if (action === 'end-turn') { endTurn(); return; }
  if (action === 'sound') { setMuted(!isMuted()); draw(); return; }
  if (action === 'help') { helpReturn = screen; screen = 'help'; draw(); return; }
  if (action === 'close-help') { screen = helpReturn; draw(); return; }
  const reward = event.target.closest('[data-reward]');
  if (reward) {
    run.deck.push(rewardChoices[Number(reward.dataset.reward)]);
    duel = startDuel(run);
    screen = 'table';
    duel.banner = `DUEL ${run.rivalIndex + 1} — ${duel.rival.name.toUpperCase()}`;
    soundCoin();
    draw();
    setTimeout(() => { if (duel) { duel.banner = ''; draw(); } }, 1400);
    return;
  }
  const handCard = event.target.closest('[data-hand]');
  if (handCard) { chooseHandCard(Number(handCard.dataset.hand)); return; }
  const stall = event.target.closest('[data-stall]');
  if (stall) chooseStall(Number(stall.dataset.stall));
});

window.addEventListener('keydown', (event) => {
  if (screen === 'title' && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); newRun(); return; }
  if ((screen === 'won' || screen === 'lost') && event.key === 'Enter') { newRun(); return; }
  if (screen !== 'table') return;
  if (event.key >= '1' && event.key <= '8') chooseHandCard(Number(event.key) - 1);
  else if (['q', 'w', 'e'].includes(event.key.toLowerCase())) chooseStall('qwe'.indexOf(event.key.toLowerCase()));
  else if (event.key === ' ') { event.preventDefault(); endTurn(); }
});

// ---- deterministic screenshot staging: real game states, arranged for the camera ----
function stageShot(kind) {
  run = createRun(20261218);
  if (kind === 'title') { screen = 'title'; draw(); return; }
  if (kind === 'win' || kind === 'loss') {
    run.rivalIndex = kind === 'win' ? 4 : 2;
    run.stats = { duelsWon: kind === 'win' ? 5 : 2, cardsPlayed: 47, chains: 13, damageDealt: 96, turns: 31 };
    run.deck = [...run.deck, 'cinnamon-golem', 'grand-unveiling', 'bell-founder'];
    screen = kind === 'win' ? 'won' : 'lost';
    draw();
    return;
  }
  // Mid-duel table against Master Loom: both hands, all three stalls contested.
  run.rivalIndex = 1;
  run.life = 24;
  duel = startDuel(run);
  duel.turn = 5;
  duel.maxEnergy = 6;
  duel.energy = 5;
  duel.playerLife = 24;
  duel.rivalLife = 19;
  duel.hand = ['saffron-duelist', 'veil-warden', 'paprika-storm', 'tea-master', 'coin-sprite'];
  duel.rivalHand = ['loom-dancer', 'silk-moth', 'indigo-prince', 'thread-of-fate'];
  duel.chainSuit = 'spice';
  duel.chainCount = 2;
  duel.selected = 0;
  const place = (who, id, stall, pow, hp, ready = true) => {
    const card = cardById(id);
    duel.stalls[stall][who].push({ ...card, uid: `shot-${who}-${id}`, pow, curHp: hp, maxHp: card.hp, ready });
  };
  place('rival', 'veil-warden', 0, 2, 5);
  place('rival', 'loom-dancer', 1, 3, 2);
  place('rival', 'scale-keeper', 2, 2, 4);
  place('player', 'chili-broker', 0, 4, 3);
  place('player', 'thorn-gardener', 1, 4, 2);
  place('player', 'bell-founder', 2, 4, 6, false);
  duel.log = ['Chili Broker chained ◆ Spice — suit chain +1/+1! Your move, Ledger Keeper.'];
  duel.intent = readRivalIntent(duel);
  screen = 'table';
  draw();
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else draw();
