/**
 * O’MIND, espace Aga : fragments partagés (bibliothèque, messages, documents).
 * Tout est simulé : pas de serveur, pas de réseau.
 */

import { escapeHTML } from '../utils.js?v=30';

export function mmss(seconds) {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const minutes = Math.floor(total / 60);
  const rest = String(total % 60).padStart(2, '0');
  return `${minutes}:${rest}`;
}

export function minutesLabel(seconds) {
  const minutes = Math.max(1, Math.round((Number(seconds) || 0) / 60));
  return `${minutes} min`;
}

export function initialsOf(name = '') {
  const parts = name.split(/\s+/).filter(Boolean);
  if (!parts.length) return 'A';
  return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

export function waveBars(wave, { className = '', count = null } = {}) {
  const bars = Array.isArray(wave) && wave.length ? wave : Array.from({ length: 32 }, (_, i) => 10 + ((i * 7) % 20));
  const list = count ? bars.slice(0, count) : bars;
  return list.map((value) => `<span class="${className}" data-audio-bar style="height:${Math.max(4, Math.min(34, Number(value) || 8))}px"></span>`).join('');
}

export const LIB_TYPE_LABELS = {
  audio: 'Vocal',
  pdf: 'Fiche PDF',
  video: 'Vidéo',
  image: 'Image',
  link: 'Lien externe',
  template: 'Modèle PDF',
};

export const LIB_TYPE_ICONS = {
  audio: 'mic',
  pdf: 'file',
  video: 'video',
  image: 'image',
  link: 'link',
  template: 'file',
};

/** Ligne de type sous le titre d’une carte de bibliothèque. */
export function typeLine(item) {
  switch (item.type) {
    case 'audio':
      return `Vocal d’Aga, ${minutesLabel(item.duration)}`;
    case 'pdf':
      return `Fiche PDF, ${item.pages ?? 1} page${(item.pages ?? 1) > 1 ? 's' : ''}`;
    case 'video':
      return `Vidéo, ${item.durationLabel ?? minutesLabel(item.duration)}`;
    case 'image':
      return 'Schéma, image';
    case 'link':
      return 'Lien externe';
    case 'template':
      return 'Modèle PDF';
    default:
      return 'Ressource';
  }
}

export function shareLine(item) {
  const shares = item.shares ?? [];
  if (!shares.length) return 'Jamais partagée';
  if (shares.length === 1) return `Partagée avec ${escapeHTML(shares[0].coachName ?? 'un coach')}`;
  return `Partagée avec ${shares.length} coachs`;
}

/** Statut d’ouverture, pour le panneau de détail. */
export function shareStatusText(item, share) {
  if (!share || !share.openedAt) return 'pas encore ouverte';
  if (item.type === 'audio') return `écoutée ${share.opens ?? 1} fois`;
  if (item.type === 'pdf' || item.type === 'template') return 'lue';
  if (item.type === 'video' || item.type === 'image') return 'vue';
  return 'ouvert';
}

/** Statut compact, pour la colonne contextuelle des messages. */
export function contextStatusText(item, share) {
  if (!share || !share.openedAt) return 'pas ouvert';
  if (item.type === 'audio') return 'écouté';
  return 'lu';
}

/**
 * QR de démonstration : un motif carré reproductible, sans encodeur réel.
 * (Le jour où un vrai lien sera partagé, on branchera un encodeur QR.)
 */
export function fakeQr(seed = 'omind', size = 7) {
  let value = Math.abs([...String(seed)].reduce((acc, char) => acc * 31 + char.charCodeAt(0), 7)) % 100000;
  const cells = [];
  const total = size * size;
  for (let index = 0; index < total; index += 1) {
    value = (value * 1103515245 + 12345) % 2147483648;
    const on = value % 100 > 46;
    const col = index % size;
    const row = Math.floor(index / size);
    const corner =
      (col < 2 && row < 2) || (col > size - 3 && row < 2) || (col < 2 && row > size - 3);
    if (on || corner) cells.push(`<rect x="${col * 4}" y="${row * 4}" width="4" height="4" />`);
  }
  return `<svg class="doc-qr" viewBox="0 0 ${size * 4} ${size * 4}" role="img" aria-label="QR de démonstration" focusable="false"><title>QR de démonstration</title><rect width="${size * 4}" height="${size * 4}" fill="#fff"/>${cells.join('')}</svg>`;
}
