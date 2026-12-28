/**
 * O’MIND : vocaux de la messagerie et de la bibliothèque.
 * - Bandeau d’enregistrement dans le fil (desktop).
 * - Feuille vocale mobile (et bouton « Enregistrer un vocal » de la bibliothèque).
 * Le micro réel est utilisé si possible ; sinon l’enregistrement est simulé.
 */

import { escapeHTML, formatDate } from '../utils.js?v=30';
import { icon } from '../ui/icons.js?v=30';
import { store } from '../store.js?v=30';
import { mmss } from './aga.js?v=30';
import { createRecorder } from './recorder.js?v=30';

const inline = { recorder: null, coachId: '', role: 'aga', result: null, wave: [] };
let sheet = null;

function emitRefresh() {
  window.dispatchEvent(new CustomEvent('omind:refresh'));
}

function emitToast(message) {
  window.dispatchEvent(new CustomEvent('omind:toast', { detail: { message } }));
}

function saveRecording(result, { coachId = '', role = 'aga', addToLibrary = false, target = 'message' } = {}) {
  const seconds = Math.max(1, Math.round(result.duration));
  const wave = result.wave ?? [];
  const coach = coachId ? store.coach5cById(coachId) : null;
  const firstName = coach?.profile.firstName ?? 'un coach';
  const dateLabel = formatDate(new Date().toISOString(), { day: 'numeric', month: 'long' });
  let src = null;
  if (result.url) src = store.trackAgaUrl(result.url);
  if (target === 'library') {
    store.agaAddLibraryItem({
      type: 'audio',
      title: `Vocal du ${dateLabel}`,
      description: 'Vocal enregistré depuis la bibliothèque.',
      dimensions: [],
      tags: [],
      duration: seconds,
      wave,
      src,
      createdAt: new Date().toISOString(),
    });
    emitToast('Vocal ajouté à la bibliothèque');
    return;
  }
  store.agaSendMessage(coachId, {
    from: role === 'coach' ? 'coach' : 'aga',
    kind: 'audio',
    payload: { duration: seconds, wave, label: '' },
  });
  const thread = store.agaThread(coachId);
  const message = thread[thread.length - 1];
  if (src && message) {
    message.payload.src = src;
    store.persist();
  }
  if (addToLibrary && role !== 'coach') {
    store.agaAddLibraryItem({
      type: 'audio',
      title: `Vocal pour ${firstName}, ${dateLabel}`,
      description: `Vocal envoyé à ${firstName} dans la messagerie.`,
      dimensions: [],
      tags: [],
      duration: seconds,
      wave,
      src,
      createdAt: new Date().toISOString(),
    });
  }
  emitToast(`Vocal envoyé à ${firstName}`);
}

/* ------------------------------ Bandeau du fil ------------------------------ */

function inlineBar() {
  return document.querySelector('[data-rec-bar]');
}

function hideInline() {
  const bar = inlineBar();
  if (!bar) return;
  bar.hidden = true;
  const live = bar.querySelector('[data-rec-live]');
  const review = bar.querySelector('[data-rec-review]');
  if (live) live.hidden = false;
  if (review) review.hidden = true;
  inline.recorder = null;
  inline.result = null;
  inline.wave = [];
}

export async function startInlineRecorder({ coachId, role = 'aga' }) {
  if (window.matchMedia('(max-width: 600px)').matches) {
    openVocalSheet({ coachId, target: 'message', role });
    return;
  }
  const bar = inlineBar();
  if (!bar) return;
  if (inline.recorder) {
    inline.recorder.cancel();
    inline.recorder = null;
  }
  const live = bar.querySelector('[data-rec-live]');
  const review = bar.querySelector('[data-rec-review]');
  const fallback = bar.querySelector('[data-rec-fallback]');
  const timeEl = bar.querySelector('[data-rec-time]');
  const waveEl = bar.querySelector('[data-rec-wave]');
  bar.hidden = false;
  if (live) live.hidden = false;
  if (review) review.hidden = true;
  if (fallback) fallback.hidden = true;
  if (waveEl) waveEl.innerHTML = '';
  inline.coachId = coachId;
  inline.role = role;
  inline.result = null;
  inline.wave = [];
  const recorder = createRecorder({
    onTick: (seconds) => {
      if (timeEl) timeEl.textContent = mmss(seconds);
    },
    onLevel: (levels) => {
      inline.wave = levels;
      if (waveEl) waveEl.innerHTML = levels.slice(0, 26).map((value) => `<span style="height:${value}px"></span>`).join('');
    },
    onFallback: () => {
      if (fallback) fallback.hidden = false;
    },
  });
  inline.recorder = recorder;
  await recorder.start();
}

export async function handleRecAction(action) {
  const bar = inlineBar();
  if (!bar) return;
  if (action === 'rec-stop') {
    if (!inline.recorder) return;
    const result = await inline.recorder.stop();
    result.wave = inline.wave.length ? [...inline.wave] : [];
    inline.result = result;
    const live = bar.querySelector('[data-rec-live]');
    const review = bar.querySelector('[data-rec-review]');
    const reviewTime = bar.querySelector('[data-rec-review-time]');
    if (live) live.hidden = true;
    if (review) review.hidden = false;
    if (reviewTime) reviewTime.textContent = mmss(result.duration);
    return;
  }
  if (action === 'rec-redo') {
    await startInlineRecorder({ coachId: inline.coachId, role: inline.role });
    return;
  }
  if (action === 'rec-delete') {
    inline.recorder?.cancel();
    hideInline();
    return;
  }
  if (action === 'rec-listen') {
    if (inline.result?.url) {
      try {
        await new Audio(inline.result.url).play();
      } catch {
        emitToast('Relecture impossible dans ce navigateur');
      }
    } else {
      emitToast('Relecture simulée pour la démo');
    }
    return;
  }
  if (action === 'rec-send') {
    if (!inline.result) return;
    const add = Boolean(bar.querySelector('[data-rec-library]')?.checked);
    saveRecording(inline.result, { coachId: inline.coachId, role: inline.role, addToLibrary: add, target: 'message' });
    inline.result = null;
    inline.recorder = null;
    hideInline();
    emitRefresh();
  }
}

/* ------------------------------ Feuille mobile ------------------------------ */

function paintSheetWave(levels) {
  if (!sheet) return;
  sheet.wave.innerHTML = levels.slice(0, 22).map((value) => `<span style="height:${value}px"></span>`).join('');
}

export async function openVocalSheet({ coachId = '', target = 'message', role = 'aga' } = {}) {
  if (sheet) return;
  const coach = coachId ? store.coach5cById(coachId) : null;
  const firstName = coach?.profile.firstName ?? 'ce coach';
  const title = target === 'library' ? 'Nouveau vocal' : `Vocal pour ${firstName}`;
  const host = document.createElement('div');
  host.className = 'vsheet';
  host.innerHTML = `<button class="vsheet__scrim" type="button" data-vact="scrim" aria-label="Fermer"></button>
    <section class="vsheet__panel" role="dialog" aria-modal="true" aria-labelledby="vocal-title">
      <span class="vsheet__grab" aria-hidden="true"></span>
      <h2 class="vsheet__title" id="vocal-title">${escapeHTML(title)}</h2>
      <p class="vsheet__timer" data-vtimer>0:00</p>
      <p class="vsheet__wave" data-vwave aria-hidden="true"></p>
      <p class="vsheet__help">Parlez naturellement. Vous pourrez réécouter avant d’envoyer.</p>
      <p class="vsheet__fallback" data-vfallback hidden>Micro non disponible, enregistrement simulé pour la démo.</p>
      <div class="vsheet__actions">
        <button class="vsheet__act" type="button" data-vact="listen" disabled>${icon('play', { size: 20 })}<span>Réécouter</span></button>
        <button class="vsheet__act vsheet__act--stop" type="button" data-vact="stop">${icon('stop', { size: 22 })}<span data-vstop-label>Arrêter</span></button>
        <button class="vsheet__act vsheet__act--send" type="button" data-vact="send" disabled>${icon('send', { size: 20 })}<span>Envoyer</span></button>
      </div>
      <label class="vsheet__check"><input type="checkbox" data-vlib checked> Ajouter aussi à ma bibliothèque</label>
      <div class="vsheet__confirm" data-vconfirm hidden>
        <p>Fermer sans envoyer ?</p>
        <div><button class="btn btn--outline btn--small" type="button" data-vact="keep">Continuer</button><button class="btn btn--primary btn--small" type="button" data-vact="close">Fermer</button></div>
      </div>
    </section>`;
  document.body.appendChild(host);
  document.body.classList.add('has-sheet');
  sheet = {
    host,
    coachId,
    target,
    role,
    phase: 'recording',
    result: null,
    wave: [],
    timer: host.querySelector('[data-vtimer]'),
    waveEl: host.querySelector('[data-vwave]'),
    fallback: host.querySelector('[data-vfallback]'),
    confirm: host.querySelector('[data-vconfirm]'),
    listen: host.querySelector('[data-vact="listen"]'),
    send: host.querySelector('[data-vact="send"]'),
    stop: host.querySelector('[data-vact="stop"]'),
    stopLabel: host.querySelector('[data-vstop-label]'),
    recorder: null,
  };
  sheet.wave = sheet.waveEl;

  const recorder = createRecorder({
    onTick: (seconds) => {
      if (sheet) sheet.timer.textContent = mmss(seconds);
    },
    onLevel: (levels) => {
      if (!sheet) return;
      sheet.waveData = levels;
      paintSheetWave(levels);
    },
    onFallback: () => {
      if (sheet) sheet.fallback.hidden = false;
    },
  });
  sheet.recorder = recorder;
  await recorder.start();
  sheet.stop.focus({ preventScroll: true });

  host.addEventListener('click', (event) => {
    const action = event.target.closest('[data-vact]')?.dataset.vact;
    if (!action) return;
    handleSheetAction(action);
  });
  sheet.keyHandler = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      handleSheetAction('scrim');
    }
  };
  document.addEventListener('keydown', sheet.keyHandler);
}

async function handleSheetAction(action) {
  if (!sheet) return;
  const { coachId, target, role } = sheet;
  if (action === 'stop') {
    if (sheet.phase === 'stopped') {
      // Reprendre un nouvel enregistrement
      sheet.phase = 'recording';
      sheet.result = null;
      sheet.listen.disabled = true;
      sheet.send.disabled = true;
      sheet.confirm.hidden = true;
      sheet.stopLabel.textContent = 'Arrêter';
      sheet.stop.querySelector('svg')?.replaceWith(sheet.stop.querySelector('svg'));
      sheet.fallback.hidden = true;
      const recorder = createRecorder({
        onTick: (seconds) => {
          if (sheet) sheet.timer.textContent = mmss(seconds);
        },
        onLevel: (levels) => {
          if (!sheet) return;
          paintSheetWave(levels);
        },
        onFallback: () => {
          if (sheet) sheet.fallback.hidden = false;
        },
      });
      sheet.recorder = recorder;
      sheet.stop.innerHTML = `${icon('stop', { size: 22 })}<span data-vstop-label>Arrêter</span>`;
      sheet.stopLabel = sheet.stop.querySelector('[data-vstop-label]');
      await recorder.start();
      return;
    }
    const result = await sheet.recorder.stop();
    result.wave = sheet.waveData?.length ? [...sheet.waveData] : [];
    sheet.result = result;
    sheet.phase = 'stopped';
    sheet.listen.disabled = false;
    sheet.send.disabled = false;
    sheet.stop.innerHTML = `${icon('mic', { size: 22 })}<span data-vstop-label>Reprendre</span>`;
    sheet.stopLabel = sheet.stop.querySelector('[data-vstop-label]');
    return;
  }
  if (action === 'listen') {
    if (!sheet.result) return;
    if (sheet.result.url) {
      try {
        await new Audio(sheet.result.url).play();
      } catch {
        emitToast('Relecture impossible dans ce navigateur');
      }
    } else {
      emitToast('Relecture simulée pour la démo');
    }
    return;
  }
  if (action === 'send') {
    if (!sheet.result) return;
    const add = Boolean(sheet.host.querySelector('[data-vlib]')?.checked);
    saveRecording(sheet.result, { coachId, target, role, addToLibrary: add });
    closeSheet(true);
    return;
  }
  if (action === 'keep') {
    sheet.confirm.hidden = true;
    return;
  }
  if (action === 'close') {
    closeSheet(true);
    return;
  }
  if (action === 'scrim') {
    if (sheet.phase === 'recording' || sheet.result) {
      sheet.confirm.hidden = false;
      return;
    }
    closeSheet(true);
  }
}

function closeSheet(refresh = false) {
  if (!sheet) return;
  document.removeEventListener('keydown', sheet.keyHandler);
  sheet.recorder?.cancel?.();
  sheet.host.remove();
  document.body.classList.remove('has-sheet');
  sheet = null;
  if (refresh) emitRefresh();
}
