import {parkProgress} from '../parklus-quest.js';
import {waterlintProgress} from '../waterlint-hunt.js';
import {normalizeFinds,normalizeAlleyProgress} from '../city-find-alleys.js';
import { icon } from './icons.js';
import {chooseCityPosition} from '../city-resume.js';
import { PARTS, STORAGE_KEY, restoreState } from '../steenwerf-core.js';

if (typeof document !== 'undefined' && !document.querySelector('[data-ss-ui-style]')) {
  const style = document.createElement('link');
  style.rel = 'stylesheet';
  style.href = new URL('./mijn-stad.css', import.meta.url).href;
  style.dataset.ssUiStyle = '';
  document.head.append(style);
}

export const ACTIVE_TIME_KEY = 'sleutelstad:mijn-stad:active-time:v1';
const LOCK_KEY = 'sleutelstad:mijn-stad:active-time-lock:v1';

const localDay = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;

export function emptyTime(day = localDay(new Date())) {
  return { version: 1, day, todayMs: 0, totalMs: 0 };
}

export function advanceActiveTime(value, elapsedMs, day) {
  const current = value?.version === 1 ? value : emptyTime(day);
  const next = current.day === day ? { ...current } : { ...current, day, todayMs: 0 };
  const elapsed = Math.max(0, Math.min(2000, Number(elapsedMs) || 0));
  next.todayMs += elapsed;
  next.totalMs += elapsed;
  return next;
}

export function shouldCountTime({ playing, menuOpen, visible, now, lastActivity, idleMs = 60_000 }) {
  return Boolean(playing && !menuOpen && visible && now - lastActivity < idleMs);
}

export function createActiveClock({
  storage = globalThis.localStorage,
  doc = globalThis.document,
  nav = globalThis.navigator,
  win = globalThis.window,
  now = () => Date.now(),
  idleMs = 60_000,
  intervalMs = 1000,
  setIntervalFn = setInterval,
  clearIntervalFn = clearInterval
} = {}) {
  const id = globalThis.crypto?.randomUUID?.() || `tab-${Math.random().toString(36).slice(2)}`;
  const read = () => {
    try {
      const value = JSON.parse(storage.getItem(ACTIVE_TIME_KEY) || 'null');
      return value?.version === 1 ? value : emptyTime();
    } catch { return emptyTime(); }
  };
  let value = read(), playing = false, menuOpen = false, lastActivity = now(), lastTick = now();
  let held = false, queued = false, release = null, timer = null;

  const ownsLock = () => {
    if (!held) return false;
    if (nav?.locks?.request) return true;
    try { const lease=JSON.parse(storage.getItem(LOCK_KEY)||'null'); return lease?.owner===id&&lease.expires>now(); } catch { return false; }
  };
  const persist = () => {
    if (!ownsLock()) return false;
    try { storage.setItem(ACTIVE_TIME_KEY, JSON.stringify(value)); return true; } catch { return false; }
  };
  const releaseLease = () => {
    if (nav?.locks?.request) { release?.(); return; }
    try {
      const lease = JSON.parse(storage.getItem(LOCK_KEY) || 'null');
      if (lease?.owner === id) storage.removeItem(LOCK_KEY);
    } catch {}
  };
  function requestLock() {
    if (!playing || menuOpen || doc?.hidden || held || queued) return;
    if (nav?.locks?.request) {
      queued = true;
      nav.locks.request(LOCK_KEY, { ifAvailable: true }, async lock => {
        queued = false;
        if (!lock || !playing || menuOpen || doc?.hidden) return;
        held = true;
        value = read();
        await new Promise(resolve => { release = resolve; });
        held = false;
        release = null;
      }).catch(() => { queued = false; });
      return;
    }
    try {
      const current = JSON.parse(storage.getItem(LOCK_KEY) || 'null');
      const time = now();
      if (!current || current.expires <= time || current.owner === id) {
        storage.setItem(LOCK_KEY, JSON.stringify({ owner: id, expires: time + 2500 }));
        held = JSON.parse(storage.getItem(LOCK_KEY) || 'null')?.owner === id;
      }
    } catch { held = false; }
  }
  function tick() {
    const time = now();
    const elapsed = Math.max(0, Math.min(2000, time - lastTick));
    lastTick = time;
    const count = shouldCountTime({ playing, menuOpen, visible: !doc?.hidden, now: time, lastActivity, idleMs });
    if (!count) {
      if (held) { persist(); held = false; releaseLease(); }
      return;
    }
    requestLock();
    if (!held) return;
    value = advanceActiveTime(read(), elapsed, localDay(new Date(time)));
    persist();
    if (!nav?.locks?.request) {
      try { storage.setItem(LOCK_KEY, JSON.stringify({ owner: id, expires: time + 2500 })); } catch {}
    }
  }
  const onVisibility = () => { if (doc?.hidden) tick(); };
  const onPageHide = () => { tick(); if (ownsLock()) persist(); releaseLease(); held=false; };
  doc?.addEventListener?.('visibilitychange', onVisibility);
  win?.addEventListener?.('pagehide', onPageHide);
  timer = setIntervalFn(tick, intervalMs);

  return {
    setPlaying(value) { const next = Boolean(value); if (next === playing) return; tick(); playing = next; if (!playing) { tick(); releaseLease(); held = false; } else requestLock(); },
    setMenuOpen(value) { const next = Boolean(value); if (next === menuOpen) return; tick(); menuOpen = next; if (menuOpen) { tick(); releaseLease(); held = false; } else requestLock(); },
    activity() { lastActivity = now(); requestLock(); },
    read() { return { ...read() }; },
    destroy() {
      clearIntervalFn(timer); tick(); if (ownsLock()) persist(); releaseLease(); held=false;
      doc?.removeEventListener?.('visibilitychange', onVisibility);
      win?.removeEventListener?.('pagehide', onPageHide);
    }
  };
}

export function actionButton(label, { primary = false, disabled = false, onClick } = {}) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `ss-button${primary ? ' ss-button-primary' : ''}`;
  button.textContent = label;
  button.disabled = disabled;
  if (onClick) button.addEventListener('click', onClick);
  return button;
}

export function partCard(part, {
  meta = null, stock = 0, placed = 0, balance = Infinity, canBuy = true,
  onBuy = null, onPlace = null, placeLabel = 'Kies om te plaatsen', buyLabel = `Koop · ${part.price}`
} = {}) {
  const article = document.createElement('article');
  article.className = 'ss-part-card';
  const preview = document.createElement('div');
  preview.className = 'ss-part-preview';
  const previewAsset=meta?.preview??part.thumbnail;
  if (previewAsset) {
    const image = document.createElement('img');
    image.src = new URL(`../${previewAsset}`, import.meta.url).href;
    image.alt = `Miniatuur van ${meta?.name || part.label}`;
    image.loading = 'lazy';
    preview.append(image);
  } else {
    const fallback = document.createElement('span');
    fallback.setAttribute('aria-hidden', 'true');
    fallback.innerHTML = icon('box');
    preview.append(fallback);
  }
  const details = document.createElement('div');
  details.className = 'ss-part-details';
  const title = document.createElement('strong');
  title.textContent = meta?.name || part.label;
  const version = document.createElement('small');
  const size = meta?.bounds?.size || part.bounds?.size;
  version.textContent = size ? `${size.map(n => Number(n).toFixed(1)).join(' × ')} m` : 'Bouwdeel';
  const quantity = document.createElement('span');
  quantity.className = 'ss-part-count';
  quantity.textContent = `${stock} op voorraad · ${placed} geplaatst`;
  details.append(title, version, quantity);
  const actions = document.createElement('div');
  actions.className = 'ss-part-actions';
  if (onBuy) actions.append(actionButton(buyLabel, { disabled: !canBuy || balance < part.price, onClick: onBuy }));
  if (onPlace) actions.append(actionButton(`${placeLabel} · ${stock}`, { disabled: stock < 1, primary: true, onClick: onPlace }));
  article.append(preview, details, actions);
  return article;
}

const stationLabel = { pc: 'Bibliotheek-pc', wall: 'Wandscherm', bus: 'Bushalte' };
const money = ms => `${Math.floor(ms / 60000)} min`;

export function mountMyCity({ root = document.body, getSnapshot, clock, onChoosePart = null, onOpen = null, onClose = null, profileEnabled = false, profileName = () => '', onSwitchProfile = null } = {}) {
  const dialog = document.createElement('dialog');
  dialog.className = 'ss-dialog';
  dialog.setAttribute('aria-labelledby', 'ss-title');
  dialog.innerHTML = `<div class="ss-shell"><header class="ss-header"><div><p class="ss-eyebrow">SLEUTELSTAD</p><h2 id="ss-title">Mijn stad</h2><p class="ss-wallet">${icon("coin")}<span class="ss-icon-label"></span></p></div><button type="button" class="ss-close" aria-label="Terug naar het spel">Terug naar het spel</button></header><div class="ss-tabs" role="tablist" aria-label="Mijn stad"><button id="ss-tab-stuff" role="tab" aria-controls="ss-panel" aria-selected="true" data-tab="stuff">${icon("box")}<span class="ss-icon-label">Mijn spullen</span></button><button id="ss-tab-quests" role="tab" aria-controls="ss-panel" aria-selected="false" data-tab="quests">${icon("book")}<span class="ss-icon-label">Opdrachten</span></button><button id="ss-tab-progress" role="tab" aria-controls="ss-panel" aria-selected="false" data-tab="progress">${icon("chart")}<span class="ss-icon-label">Voortgang</span></button></div><section class="ss-content" id="ss-panel" role="tabpanel" aria-labelledby="ss-tab-stuff" tabindex="0"></section></div>`;
  root.append(dialog);
  let playerTag=null;
  if(profileEnabled){playerTag=document.createElement('div');playerTag.className='ss-player-tag';const name=document.createElement('span');name.className='ss-player-name';const switcher=document.createElement('button');switcher.type='button';switcher.className='ss-button';switcher.textContent='Wissel testspeler';switcher.addEventListener('click',()=>{dialog.close();onSwitchProfile?.();});playerTag.append(name,switcher);dialog.querySelector('.ss-header').append(playerTag);}
  const content = dialog.querySelector('.ss-content');
  const walletLabel = dialog.querySelector('.ss-wallet .ss-icon-label');
  const tabs = [...dialog.querySelectorAll('[role=tab]')];
  let tab = 'stuff', returnFocus = null, catalog = new Map();
  const catalogReady = fetch(new URL('../catalogus/index.json', import.meta.url)).then(r => r.ok ? r.json() : null).then(data => {
    catalog = new Map((data?.items || []).map(item => [item.id, item]));
    if (dialog.open) render();
  }).catch(() => {});

  function render() {
    const snapshot = getSnapshot?.() || {};
    const wallet = snapshot.wallet || restoreState(null);
    walletLabel.textContent = `${wallet.balance} dukaten`;
    if(playerTag)playerTag.querySelector('.ss-player-name').textContent=`Actieve testspeler: ${profileName()}`;
    content.replaceChildren();
    content.setAttribute('aria-labelledby', `ss-tab-${tab}`);
    for (const item of tabs) {
      const selected = item.dataset.tab === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
    }
    if (tab === 'stuff') {
      const placed = snapshot.placed || wallet.pieces || [];
      const rows = PARTS.map(part => ({ part, stock: wallet.stock?.[part.id] || 0, placed: placed.filter(piece => piece.partId === part.id).length }))
        .filter(row => row.stock || row.placed);
      if (!rows.length) content.textContent = 'Je hebt nog geen bouwdelen. Kijk later bij De Steenwerf.';
      for (const row of rows) content.append(partCard(row.part, {
        meta: catalog.get(row.part.id), stock: row.stock, placed: row.placed,
        onPlace: onChoosePart ? () => { onChoosePart(row.part.id); dialog.close(); } : null
      }));
    } else if (tab === 'quests') {
      const assignments = snapshot.assignments || [];
      if (!assignments.length) { content.textContent = 'Er staat nu geen opdracht klaar.'; return; }
      for (const item of assignments) {
        const card = document.createElement('article');
        card.className = `ss-quest-card${item.done ? ' is-done' : ''}`;
        const status = item.done ? 'Gedaan' : item.available ? 'Te doen' : `Eerst naar ${stationLabel[item.next] || 'de volgende plek'}`;
        card.innerHTML = `<div><strong></strong><span class="ss-quest-status"></span></div><p></p><small></small>`;
        card.querySelector('strong').textContent = item.title;
        card.querySelector('.ss-quest-status').textContent = status;
        card.querySelector('p').textContent = `${item.subject} · Niveau ${item.level}/3 · Beloning ${item.reward} B-punten`;
        card.querySelector('small').textContent = `${stationLabel[item.station] || item.station}${item.hintEnabled ? ' · Hint beschikbaar' : ''}`;
        content.append(card);
      }
      if (!wallet.cityRewardDone) {
        const note = document.createElement('p');
        note.className = 'ss-note';
        note.textContent = 'De eerste opgeloste stadsopdracht verdient eenmalig 12 testdukaten.';
        content.append(note);
      }
    } else {
      const summary = document.createElement('div');
      summary.className = 'ss-progress';
      const completed = snapshot.assignments?.filter(item => item.done).length || 0;
      const count = (label, value) => { const card = document.createElement('article'); card.className = 'ss-progress-card'; const name = document.createElement('span'); name.textContent = label; const total = document.createElement('strong'); total.textContent = value; card.append(name, total); return card; };
      summary.append(count('Opdrachten gedaan', String(completed)), count('Bouwdelen geplaatst', String((snapshot.placed || wallet.pieces || []).length)), count('Vandaag actief', money(snapshot.time?.todayMs || 0)), count('Totaal actief', money(snapshot.time?.totalMs || 0)));
      content.append(summary);
    }
    void catalogReady;
  }
  const open = () => { returnFocus = document.activeElement; onOpen?.(); render(); clock?.setMenuOpen(true); dialog.showModal(); dialog.querySelector('.ss-close').focus(); };
  const close = () => dialog.close();
  dialog.querySelector('.ss-close').addEventListener('click', close);
  dialog.addEventListener('close', () => { clock?.setMenuOpen(false); onClose?.(); returnFocus?.focus?.({ preventScroll: true }); });
  tabs.forEach(button => button.addEventListener('click', () => { tab = button.dataset.tab; render(); content.focus(); }));
  dialog.querySelector('.ss-tabs').addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const current = tabs.findIndex(item => item.dataset.tab === tab);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
    tab = tabs[next].dataset.tab; render(); tabs[next].focus();
  });
  dialog.addEventListener('cancel', () => clock?.setMenuOpen(false));
  return { open, close, render, get isOpen() { return dialog.open; }, dialog };
}

export function loadWallet(storage = globalThis.localStorage) {
  try { return restoreState(JSON.parse(storage.getItem(STORAGE_KEY) || 'null')); }
  catch { return restoreState(null); }
}

export function routeProgressKey(lesson) {
  const source = JSON.stringify({ title: lesson?.title || '', group: lesson?.group || '', questions: (lesson?.questions || []).map(q => [q.id, q.title, q.subject, q.station, q.level]) });
  let hash = 2166136261;
  for (let i=0;i<source.length;i++) { hash ^= source.charCodeAt(i); hash = Math.imul(hash, 16777619); }
  return `sleutelstad:mijn-stad:route:v1:${(hash>>>0).toString(16)}`;
}
export function readRouteProgress(storage, lesson) {
  try { const ids=JSON.parse(storage.getItem(routeProgressKey(lesson))||'[]'); const valid=new Set((lesson?.questions||[]).map(q=>q.id)); return new Set(Array.isArray(ids)?ids.filter(id=>valid.has(id)):[]); }
  catch { return new Set(); }
}
export function writeRouteProgress(storage, lesson, completed) {
  try { storage.setItem(routeProgressKey(lesson), JSON.stringify([...completed])); return true; } catch { return false; }
}
export function clearRouteProgress(storage, lesson) {
  try { storage.removeItem(routeProgressKey(lesson)); return true; } catch { return false; }
}

export function hasResumableProgress(save) {
  const done = save?.completed;
  const count = done instanceof Set || Array.isArray(done) ? done.size ?? done.length : 0;
  if (count > 0 || chooseCityPosition(save?.position)) return true;
  const game = save?.game;
  return Boolean(game && (
    Number(game.step) > 0 || Number(game.score) > 0 || Number(game.errors) > 0 ||
    Number(game.keys) > 0 || game.officeSolved || parkProgress(game.parklus).length || waterlintProgress(game.waterlint).length || game.phoneHunt>0 || game.cityCases?.length || game.streetThefts?.length || Object.keys(normalizeFinds(game.alleyFinds)).length || game.open || game.stolen || game.hit || game.done || Number(save?.bonus) > 0
  ));
}

export function loadRouteSave(storage, lesson) {
  try {
    const raw=JSON.parse(storage.getItem(routeProgressKey(lesson))||'null');
    if(Array.isArray(raw)) return {version:1,completed:new Set(raw.filter(id=>(lesson?.questions||[]).some(q=>q.id===id))),game:null,bonus:null,legacy:true};
    if(raw?.version===2) { const valid=new Set((lesson?.questions||[]).map(q=>q.id)); return {...raw,...(raw.game?{game:{...raw.game,...(raw.game.alleyFinds?{alleyFinds:normalizeFinds(raw.game.alleyFinds)}:{}),...(raw.game.alleyProgress?{alleyProgress:normalizeAlleyProgress(raw.game.alleyProgress)}:{})}}:{}),completed:new Set((raw.completed||[]).filter(id=>valid.has(id))),legacy:false}; }
  } catch {}
  return {version:2,completed:new Set(),game:null,bonus:null,legacy:false};
}
export function saveRouteGame(storage, lesson, completed, game, bonus, position) {
  const mark=chooseCityPosition(position);
  try { storage.setItem(routeProgressKey(lesson),JSON.stringify({version:2,completed:[...completed],game:{score:game.score,errors:game.errors,step:game.step,keys:game.keys,open:game.open,stolen:game.stolen,hit:game.hit,done:game.done,scoreKnown:game.scoreKnown,...(parkProgress(game.parklus).length?{parklus:parkProgress(game.parklus)}:{}),...(waterlintProgress(game.waterlint).length?{waterlint:waterlintProgress(game.waterlint)}:{}),...(['key','open'].includes(game.letterpers)?{letterpers:game.letterpers}:{}),...(game.officeSolved===true?{officeSolved:true}:{}),...(game.phoneHunt===1||game.phoneHunt===2?{phoneHunt:game.phoneHunt}:{}),...(Array.isArray(game.cityCases)&&game.cityCases.length?{cityCases:[...new Set(game.cityCases.filter(x=>typeof x==='string'))].slice(0,100)}:{}),...(Array.isArray(game.streetThefts)&&game.streetThefts.length?{streetThefts:[...new Set(game.streetThefts.filter(x=>typeof x==='string'&&/^straatdief-(?:[0-9]|1[0-9]|2[0-4])$/.test(x)))]}:{}),...(game.alleyFinds?{alleyFinds:normalizeFinds(game.alleyFinds)}:{}),...(game.alleyProgress?{alleyProgress:normalizeAlleyProgress(game.alleyProgress)}:{})},bonus:Number(bonus)||0,...(mark?{position:mark}:{})})); return true; } catch { return false; }
}
