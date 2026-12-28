/**
 * Lecture des vocaux de démonstration.
 * Si un fichier réel existe (blob de la session), il est joué ; sinon la
 * lecture est simulée : le temps et la forme d’onde avancent sur la durée.
 */

import { icon } from './icons.js?v=30';
import { mmss } from './aga.js?v=30';

const players = new Map();

function barNodes(container) {
  return [...container.querySelectorAll('[data-audio-bar]')];
}

function paint(container, elapsed, duration) {
  const time = container.querySelector('[data-audio-time]');
  if (time) {
    time.textContent = time.hasAttribute('data-total-only') ? mmss(duration) : `${mmss(elapsed)} / ${mmss(duration)}`;
  }
  const bars = barNodes(container);
  const ratio = duration > 0 ? Math.min(1, elapsed / duration) : 0;
  const played = Math.round(bars.length * ratio);
  bars.forEach((bar, index) => bar.classList.toggle('is-played', index < played));
  container.classList.toggle('is-playing', elapsed > 0 && elapsed < duration);
}

function setButton(container, playing) {
  const button = container.querySelector('[data-audio-toggle], .lib-player__btn, .msg-audio__play');
  if (button) {
    button.innerHTML = playing ? icon('pause', { size: 18 }) : icon('play', { size: 18 });
    button.setAttribute('aria-label', playing ? 'Mettre en pause' : 'Lire l’extrait');
  }
}

function stop(container) {
  const player = players.get(container);
  if (!player) return;
  if (player.timer) clearInterval(player.timer);
  if (player.audio) {
    try {
      player.audio.pause();
      player.audio.currentTime = 0;
    } catch {
      /* ignore */
    }
  }
  players.delete(container);
  container.classList.remove('is-playing');
  setButton(container, false);
  paint(container, 0, player.duration);
}

export function stopAllAudio() {
  for (const container of [...players.keys()]) stop(container);
}

export function toggleAudio(trigger) {
  const container = trigger.closest('[data-audio-player]');
  if (!container) return;
  const duration = Number(container.dataset.duration) || 0;
  const current = players.get(container);
  if (current) {
    stop(container);
    return;
  }
  for (const other of [...players.keys()]) stop(other);
  const src = container.dataset.src || '';
  const real = /^(blob:|data:)/.test(src);
  const player = { duration, elapsed: 0, timer: 0, audio: null };
  players.set(container, player);
  setButton(container, true);
  if (real) {
    try {
      const audio = new Audio(src);
      player.audio = audio;
      audio.addEventListener('timeupdate', () => {
        const total = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : duration;
        player.elapsed = audio.currentTime;
        paint(container, player.elapsed, total || duration);
      });
      audio.addEventListener('ended', () => stop(container));
      audio.play().catch(() => {
        player.audio = null;
        startSimulation(container, player);
      });
      return;
    } catch {
      player.audio = null;
    }
  }
  startSimulation(container, player);
}

function startSimulation(container, player) {
  const step = 200;
  player.timer = setInterval(() => {
    player.elapsed += step / 1000;
    if (player.elapsed >= player.duration) {
      player.elapsed = player.duration;
      paint(container, player.elapsed, player.duration);
      if (player.timer) clearInterval(player.timer);
      players.delete(container);
      container.classList.remove('is-playing');
      setButton(container, false);
      paint(container, 0, player.duration);
      return;
    }
    paint(container, player.elapsed, player.duration);
  }, step);
  paint(container, 0, player.duration);
}
