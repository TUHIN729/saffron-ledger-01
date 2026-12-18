// Rendering for Saffron Ledger: the bazaar table, both hands, the three stalls,
// title / reward / win / loss screens. Pure HTML strings; main.js owns input.
import { RIVALS, SUITS, cardById } from './cards.js';

const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function cardFace(card, options = {}) {
  const suit = SUITS[card.suit];
  const pow = options.pow ?? card.pow;
  const hp = options.hp ?? card.hp;
  const classes = ['card', `suit-${card.suit}`, options.mini ? 'mini' : '', options.selected ? 'selected' : '',
    options.unaffordable ? 'unaffordable' : '', options.hit ? 'hit' : '', options.sleepy ? 'sleepy' : ''].join(' ');
  const stats = card.type === 'ally'
    ? `<span class="stat pow" title="Power">⚔ ${pow}</span><span class="stat hp" title="Health">♥ ${hp}</span>`
    : `<span class="stat spelltag">${card.ability === 'blast' ? `💥 ${pow}` : '✦ SPELL'}</span>`;
  return `<article class="${classes}" ${options.attrs || ''} style="--suit:${suit.colour};--suit-dark:${suit.dark}">
    <header><span class="cost" title="Cost">${card.cost}</span><h3>${esc(card.name)}</h3><span class="shape" title="${suit.label}">${suit.shape}</span></header>
    <div class="art"><span class="icon">${card.icon}</span><span class="suitband">${suit.shape} ${suit.label.toUpperCase()}</span></div>
    <p class="text">${esc(card.text)}</p>
    <footer>${stats}</footer>
  </article>`;
}

function cardBack(count) {
  const backs = Array.from({ length: Math.min(count, 8) }, (_, i) =>
    `<span class="cardback" style="--i:${i}">◆</span>`).join('');
  return `<div class="rival-hand" aria-label="Rival holds ${count} cards">${backs}<span class="handcount">${count} cards</span></div>`;
}

function stallHtml(duel, stall, index) {
  const names = ['◆ SPICE STALL', '● SILK STALL', '■ BRASS STALL'];
  const allyRow = (side) => stall[side].length
    ? stall[side].map((ally) => cardFace(ally, {
      mini: true, pow: ally.pow, hp: ally.curHp,
      hit: duel.lastHit === ally.uid, sleepy: side === 'player' && !ally.ready,
    })).join('')
    : '<div class="empty-slot">empty stall</div>';
  const canDrop = duel.selected >= 0 && stall.player.length < 3;
  return `<section class="stall stall-${index} ${canDrop ? 'droppable' : ''}" data-stall="${index}">
    <h2>${names[index]}</h2>
    <div class="ally-row rival-row">${allyRow('rival')}</div>
    <div class="stall-divider"><span>⚔</span></div>
    <div class="ally-row player-row">${allyRow('player')}</div>
    ${canDrop ? '<div class="drop-hint">▶ play here (key ' + 'QWE'[index] + ')</div>' : ''}
  </section>`;
}

export function tableHtml(run, duel, muted) {
  const rival = duel.rival;
  const ladder = RIVALS.map((entry, i) =>
    `<span class="pip ${i < run.rivalIndex ? 'done' : i === run.rivalIndex ? 'now' : ''}" title="${esc(entry.name)}">${entry.face}</span>`).join('');
  const hand = duel.hand.map((id, index) => {
    const card = cardById(id);
    return cardFace(card, {
      selected: duel.selected === index,
      unaffordable: card.cost > duel.energy,
      attrs: `data-hand="${index}" role="button" tabindex="0" aria-label="Play ${esc(card.name)}, cost ${card.cost}"`,
    });
  }).join('');
  const energyPips = Array.from({ length: duel.maxEnergy }, (_, i) =>
    `<span class="energy ${i < duel.energy ? 'full' : ''}">◆</span>`).join('');
  return `
  <div class="awning"></div>
  <header class="topbar">
    <div class="logo">◆ SAFFRON LEDGER</div>
    <div class="ladder" aria-label="Rival ladder">${ladder}</div>
    <div class="top-actions">
      <button data-action="help">? How to play</button>
      <button data-action="sound">${muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
      <button data-action="restart">↻ New run</button>
    </div>
  </header>
  <section class="opponent">
    <div class="portrait rival-portrait">
      <span class="face">${rival.face}</span>
      <div><strong>${esc(rival.name)}</strong><small>${esc(rival.passive)}</small></div>
      <span class="life rival-life">♥ ${Math.max(0, duel.rivalLife)}</span>
    </div>
    ${cardBack(duel.rivalHand.length)}
    <div class="intent">👁 ${esc(duel.intent)}</div>
    <div class="deckpile">🂠 Rival deck<br><strong>${duel.rivalDeck.length}</strong></div>
  </section>
  <section class="stalls">${duel.stalls.map((stall, i) => stallHtml(duel, stall, i)).join('')}</section>
  <section class="playerbar">
    <div class="portrait player-portrait">
      <span class="face">🧑🏽‍🎨</span>
      <div><strong>You, the Ledger Keeper</strong><small>Turn ${duel.turn} • deck ${duel.deck.length} cards</small></div>
      <span class="life player-life">♥ ${Math.max(0, duel.playerLife)}<small>/${run.maxLife}</small></span>
    </div>
    <div class="energybox"><span class="energy-label">SAFFRON ${duel.energy}/${duel.maxEnergy}</span><span class="pips">${energyPips}</span></div>
    <div class="chainbox ${duel.chainCount > 1 ? 'chained' : ''}">
      ${duel.chainCount > 0
        ? `${SUITS[duel.chainSuit].shape} CHAIN ×${duel.chainCount}<small>next ${SUITS[duel.chainSuit].label} card gets +1</small>`
        : 'SUIT CHAIN<small>same suit twice = +1 bonus</small>'}
    </div>
    <button class="endturn" data-action="end-turn" ${duel.busy ? 'disabled' : ''}>END TURN ⚔<small>your allies attack</small></button>
  </section>
  <section class="hand" aria-label="Your hand">${hand || '<div class="empty-hand">No cards in hand — end the turn to draw.</div>'}</section>
  <footer class="ticker">${esc(duel.log[duel.log.length - 1] || '')}<span class="keys">Keys: 1–8 pick card • Q/W/E choose stall • Space end turn</span></footer>
  ${duel.banner ? `<div class="banner">${esc(duel.banner)}</div>` : ''}`;
}

export function titleHtml() {
  const fan = ['saffron-duelist', 'indigo-prince', 'vault-tortoise', 'banyan-elder', 'paprika-storm']
    .map((id, i) => `<div class="fan-card" style="--r:${(i - 2) * 7}deg;--y:${Math.abs(i - 2) * 14}px">${cardFace(cardById(id))}</div>`).join('');
  const ladder = RIVALS.map((rival, i) =>
    `<li><span>${rival.face}</span><strong>${i + 1}. ${esc(rival.name)}</strong><small>♥ ${rival.life} — ${esc(rival.passive)}</small></li>`).join('');
  return `<div class="screen title-screen">
    <div class="awning"></div>
    <p class="kicker">A SPICE-ROUTE CARD DUEL IN FIVE MARKETS</p>
    <h1>SAFFRON<br>LEDGER</h1>
    <p class="tagline">Out-trade five rival merchants. Chain suits, hold the three stalls,
    read each rival's intent — and draft a stronger deck after every win.</p>
    <div class="fan">${fan}</div>
    <div class="title-columns">
      <div class="rules-card">
        <h2>How a duel works</h2>
        <ol>
          <li><strong>Play cards</strong> with saffron ◆ — allies to a stall, spells at once.</li>
          <li><strong>Chain suits:</strong> ◆◆ ●● ■■ ▲▲ — a repeated suit grants +1/+1.</li>
          <li><strong>End turn:</strong> your allies attack. Guards must be fought first;
          an empty stall lets allies hit the merchant's ♥ life directly.</li>
          <li><strong>Win the ladder:</strong> draft 1 of 3 reward cards after each duel.</li>
        </ol>
        <button class="big-button" data-action="start">▶ OPEN THE BAZAAR</button>
        <p class="keys">Mouse or keys 1–8, Q/W/E, Space. Sound on for coin chimes.</p>
      </div>
      <div class="rules-card">
        <h2>The five rivals</h2>
        <ul class="rival-list">${ladder}</ul>
      </div>
    </div>
  </div>`;
}

export function rewardHtml(run, choices) {
  const cards = choices.map((id, i) =>
    `<div class="reward-pick" data-reward="${i}" role="button" tabindex="0">${cardFace(cardById(id))}<span class="pick-label">Draft this card</span></div>`).join('');
  return `<div class="screen reward-screen">
    <p class="kicker">DUEL WON — ${run.stats.duelsWon} OF 5 RIVALS BEATEN</p>
    <h1 class="screen-title">🏆 The stall is yours!</h1>
    <p class="tagline">You mend 8 life. Draft one card into your deck before the next market opens.</p>
    <div class="reward-row">${cards}</div>
    <p class="keys">Next rival: ${RIVALS[run.rivalIndex].face} ${esc(RIVALS[run.rivalIndex].name)} — ${esc(RIVALS[run.rivalIndex].passive)}</p>
  </div>`;
}

export function endHtml(run, won) {
  const stats = run.stats;
  const rows = [
    ['Rivals beaten', `${stats.duelsWon} / 5`],
    ['Cards played', stats.cardsPlayed],
    ['Suit chains landed', stats.chains],
    ['Damage dealt to rivals', stats.damageDealt],
    ['Turns taken', stats.turns],
    ['Deck size at the end', run.deck.length],
  ].map(([label, value]) => `<li><span>${label}</span><strong>${value}</strong></li>`).join('');
  return `<div class="screen ${won ? 'win-screen' : 'loss-screen'}">
    <div class="awning"></div>
    <p class="kicker">${won ? 'ALL FIVE MARKETS CONQUERED' : 'THE LEDGER CLOSES…'}</p>
    <h1 class="screen-title">${won ? '👑 SAFFRON SULTAN<br>OF THE BAZAAR!' : '💔 Bankrupt in<br>the bazaar'}</h1>
    <p class="tagline">${won
      ? 'Every stall flies your colours. The Saffron Sultan bows, and the ledger balances in gold.'
      : `${esc(RIVALS[run.rivalIndex].name)} keeps the stall — this time. Chain suits earlier, guard the empty stall, and read the intent.`}</p>
    <div class="end-fan">${['saffron-duelist', 'indigo-prince', 'banyan-elder'].map((id) => cardFace(cardById(id))).join('')}</div>
    <ul class="stats-list">${rows}</ul>
    <button class="big-button" data-action="restart">${won ? '▶ DEFEND THE CROWN — NEW RUN' : '↻ TRY THE BAZAAR AGAIN'}</button>
  </div>`;
}

export function helpHtml() {
  return `<div class="screen help-screen">
    <h1 class="screen-title">How to play</h1>
    <div class="rules-card wide">
      <ol>
        <li><strong>Suits:</strong> ◆ Spice (red) • ● Silk (violet) • ■ Brass (gold) • ▲ Herb (green).
        Playing two cards of the same suit in a row chains: the second gains +1/+1 or +1 effect.</li>
        <li><strong>Stalls:</strong> three lanes, up to 3 allies each. Allies attack the stall opposite them
        when you end your turn; a <em>Guard</em> must be fought before anything behind it.
        If the opposite stall is empty, your ally hits the merchant's ♥ life.</li>
        <li><strong>Rush</strong> allies attack the turn they are played; others wait a turn (shown dimmed).</li>
        <li><strong>Intent:</strong> the eye banner tells you what the rival can afford next and which
        stall it threatens — block it, blast it, or race it.</li>
        <li><strong>The run:</strong> beat 5 rivals in a row. After each win you mend 8 life and draft
        1 of 3 cards. Lose once and the run ends. An empty deck deals growing fatigue damage.</li>
        <li><strong>Keys:</strong> 1–8 select a hand card, Q/W/E play it to a stall, Space ends the turn.</li>
      </ol>
      <button class="big-button" data-action="close-help">▶ BACK TO THE TABLE</button>
    </div>
  </div>`;
}
