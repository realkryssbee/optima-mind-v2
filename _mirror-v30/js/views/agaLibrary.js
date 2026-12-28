/**
 * O’MIND, espace Aga : Ma bibliothèque.
 * Filtres, dépôt de fichiers, cartes, panneau de détail (page de détail sur mobile).
 */

import { escapeHTML, formatDate } from '../utils.js?v=30';
import { icon } from '../ui/icons.js?v=30';
import { shell } from './coach.js?v=30';
import { store } from '../store.js?v=30';
import { AGA_DIMENSIONS, AGA_LIBRARY_TYPES } from '../aga-data.js?v=30';
import {
  LIB_TYPE_LABELS,
  minutesLabel,
  shareLine,
  shareStatusText,
  typeLine,
  waveBars,
} from '../ui/aga.js?v=30';

function enrich(item) {
  return {
    ...item,
    shares: (item.shares ?? []).map((share) => {
      const coach = store.coach5cById(share.coachId);
      return { ...share, coachName: coach ? coach.profile.name : share.coachId };
    }),
  };
}

const TYPE_ICON = { audio: 'mic', pdf: 'file', video: 'video', image: 'image', link: 'link', template: 'file' };

function thumb(item) {
  if (item.type === 'audio') {
    return `<span class="lib-thumb__ico">${icon('mic', { size: 26 })}</span><span class="lib-thumb__wave">${waveBars(item.wave, { className: 'lib-wave-bar', count: 22 })}</span>`;
  }
  if (item.type === 'pdf' || item.type === 'template') {
    return `<span class="lib-thumb__ico lib-thumb__ico--doc">${icon('file', { size: 34 })}</span>`;
  }
  if (item.type === 'link') {
    return `<span class="lib-thumb__ico lib-thumb__ico--link">${icon('link', { size: 34 })}</span>`;
  }
  if (item.type === 'video') {
    return `<img class="lib-thumb__img" src="${escapeHTML(item.src ?? '')}" alt="">`;
  }
  return item.src ? `<img class="lib-thumb__img" src="${escapeHTML(item.src)}" alt="">` : `<span class="lib-thumb__ico lib-thumb__ico--doc">${icon('image', { size: 34 })}</span>`;
}

function card(item, selected) {
  const play = item.type === 'video' ? `<span class="lib-thumb__play">${icon('play', { size: 18 })}</span>` : '';
  return `<a class="lib-card ${selected ? 'is-selected' : ''}" href="#/coach/bibliotheque/${item.id}" data-action="library-select" data-id="${item.id}" data-search="${escapeHTML(`${item.title} ${item.description ?? ''}`.toLowerCase())}" ${selected ? 'aria-current="true"' : ''}>
    <span class="lib-thumb lib-thumb--${item.type}">${thumb(item)}${play}</span>
    <span class="lib-card__body">
      <span class="lib-card__type">${icon(TYPE_ICON[item.type] ?? 'file', { size: 15 })} ${escapeHTML(typeLine(item))}</span>
      <strong class="lib-card__title">${escapeHTML(item.title)}</strong>
      <span class="lib-card__tags">${(item.dimensions ?? [])
        .map((dim) => `<span class="lib-tag">${escapeHTML(dim)}</span>`)
        .join('')}${(item.tags ?? []).map((tag) => `<span class="lib-tag lib-tag--soft">${escapeHTML(tag)}</span>`).join('')}</span>
      <span class="lib-card__share">${escapeHTML(shareLine(item))}</span>
    </span>
  </a>`;
}

function preview(item) {
  if (item.type === 'audio') {
    return `<div class="lib-player" data-audio-player data-id="${item.id}" data-duration="${item.duration ?? 0}">
      <button class="lib-player__btn" type="button" data-action="aga-audio-toggle" aria-label="Lire l’extrait">${icon('play', { size: 18 })}</button>
      <span class="lib-player__wave">${waveBars(item.wave, { className: 'lib-wave-bar', count: 40 })}</span>
      <span class="lib-player__time">0:00 / ${minutesLabel(item.duration)}</span>
    </div>`;
  }
  if (item.type === 'video') {
    return `<div class="lib-preview lib-preview--video">
      <img src="${escapeHTML(item.src ?? '')}" alt="">
      <span class="lib-preview__play">${icon('play', { size: 22 })}</span>
      <p class="lib-preview__note">Vidéo de démonstration : la vignette remplace le lecteur.</p>
    </div>`;
  }
  if (item.type === 'image') {
    return `<div class="lib-preview lib-preview--image"><img src="${escapeHTML(item.src ?? '')}" alt="${escapeHTML(item.title)}"></div>`;
  }
  if (item.type === 'link') {
    return `<div class="lib-preview lib-preview--pdf"><span class="lib-preview__doc">${icon('link', { size: 30 })}</span><p class="lib-preview__note">Lien externe de démonstration. Il s’ouvrirait dans un nouvel onglet.</p></div>`;
  }
  return `<div class="lib-preview lib-preview--pdf"><span class="lib-preview__doc">${icon('file', { size: 30 })}</span><p class="lib-preview__note">Aperçu de la première page (démo).</p></div>`;
}

function detailPanel(item) {
  const shares = item.shares ?? [];
  const kind = item.type === 'audio' ? `Vocal enregistré le ${formatDate(item.createdAt, { day: 'numeric', month: 'long' })}` : `${LIB_TYPE_LABELS[item.type]} ajouté le ${formatDate(item.createdAt, { day: 'numeric', month: 'long' })}`;
  return `<aside class="lib-panel card" aria-label="Détail de la ressource">
    <a class="lib-back" href="#/coach/bibliotheque">${icon('back', { size: 16 })} Bibliothèque</a>
    <p class="lib-panel__kind">${icon(TYPE_ICON[item.type] ?? 'file', { size: 15 })} ${escapeHTML(kind)}</p>
    <h2 class="lib-panel__title">${escapeHTML(item.title)}</h2>
    ${preview(item)}
    <p class="lib-panel__desc">${escapeHTML(item.description ?? '')}</p>
    <p class="lib-panel__tags">${(item.dimensions ?? []).map((dim) => `<span class="lib-tag">${escapeHTML(dim)}</span>`).join('')}${(item.tags ?? []).map((tag) => `<span class="lib-tag lib-tag--soft">${escapeHTML(tag)}</span>`).join('')}</p>
    <div class="lib-panel__shares">
      <p class="lib-panel__label">Partagée avec</p>
      ${
        shares.length
          ? `<ul class="lib-sharelist">${shares
              .map(
                (share) => `<li>
                  <span class="lib-sharelist__ini" aria-hidden="true">${escapeHTML(
                    (share.coachName ?? '?')
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join('')
                      .toUpperCase(),
                  )}</span>
                  <span class="lib-sharelist__name">${escapeHTML(share.coachName ?? share.coachId)}</span>
                  <span class="lib-sharelist__status ${share.openedAt ? 'is-opened' : ''}">${escapeHTML(shareStatusText(item, share))}</span>
                </li>`,
              )
              .join('')}</ul>`
          : `<p class="lib-panel__empty">Cette ressource n’a encore été partagée avec personne.</p>`
      }
    </div>
    <div class="lib-panel__actions">
      <button class="btn btn--primary" type="button" data-action="library-share-open" data-id="${item.id}">${icon('send', { size: 18 })} Envoyer à un coach</button>
      <button class="btn btn--outline" type="button" data-action="library-edit-open" data-id="${item.id}">Modifier</button>
    </div>
  </aside>`;
}

export function agaLibraryView({ itemId = '' } = {}) {
  const ui = store.agaUi();
  if (itemId) store.setAgaUi({ selected: itemId });
  const items = store.agaLibrary().map(enrich);
  const query = (ui.query ?? '').trim().toLowerCase();
  const visible = items.filter((item) => {
    if (ui.type && ui.type !== 'all' && item.type !== ui.type) return false;
    if (ui.dim && ui.dim !== 'all' && !(item.dimensions ?? []).includes(ui.dim)) return false;
    if (query && !`${item.title} ${item.description ?? ''}`.toLowerCase().includes(query)) return false;
    return true;
  });
  const selectedId = itemId || ui.selected;
  const selected =
    items.find((item) => item.id === selectedId) ??
    (window.innerWidth >= 1024 ? items[0] ?? null : null);

  const content = `<div class="agapage libpage ${selected ? 'libpage--detail' : ''}">
    <header class="agapage-head">
      <div class="agapage-head__copy">
        <p class="agapage-eyebrow">Bibliothèque, ${items.length} ressources</p>
        <h1 class="agapage-title" id="view-title">Ma bibliothèque</h1>
        <p class="agapage-sub">Vos fiches, vocaux, vidéos et images, rangés par dimension. Vous les partagez avec un coach au bon moment, et vous voyez s’il les a ouverts.</p>
      </div>
      <div class="agapage-actions">
        <button class="btn btn--outline" type="button" data-action="library-record">${icon('mic', { size: 18 })} Enregistrer un vocal</button>
        <button class="btn btn--primary" type="button" data-action="library-add-open">${icon('plus', { size: 18 })} Ajouter un fichier</button>
        <input type="file" class="visually-hidden-input" data-library-input accept="audio/*,video/*,image/*,.pdf,.doc,.docx,text/plain" hidden>
      </div>
    </header>

    <div class="lib-toolbar">
      <label class="lib-search">
        ${icon('search', { size: 18 })}
        <input type="search" data-library-search value="${escapeHTML(ui.query ?? '')}" placeholder="Chercher une ressource" aria-label="Chercher une ressource">
      </label>
      <div class="lib-chips" role="group" aria-label="Type de ressource">
        ${AGA_LIBRARY_TYPES.map(
          (type) => `<button class="lib-chip ${ui.type === type.key ? 'is-active' : ''}" type="button" data-action="library-type" data-type="${type.key}" aria-pressed="${ui.type === type.key}">${type.label}</button>`,
        ).join('')}
      </div>
      <label class="lib-dim">
        <span>Dimension :</span>
        <select data-action="library-dim" aria-label="Filtrer par dimension">
          <option value="all" ${ui.dim === 'all' ? 'selected' : ''}>toutes</option>
          ${AGA_DIMENSIONS.map((dim) => `<option value="${escapeHTML(dim)}" ${ui.dim === dim ? 'selected' : ''}>${escapeHTML(dim)}</option>`).join('')}
        </select>
      </label>
    </div>

    <div class="lib-layout">
      <div class="lib-main">
        <div class="lib-drop" data-library-drop>
          ${icon('download', { size: 22 })}
          <span><strong>Glissez ici un PDF, une image, une vidéo ou un fichier audio.</strong> Vous choisirez ensuite la dimension et les coachs concernés.</span>
        </div>
        ${
          visible.length
            ? `<div class="lib-grid">${visible.map((item) => card(item, selected?.id === item.id)).join('')}</div>`
            : `<div class="empty empty--light"><p class="empty__title">Aucune ressource ne correspond à ces filtres.</p></div>`
        }
      </div>
      ${selected ? detailPanel(selected) : ''}
    </div>
  </div>`;

  return shell({ active: 'library', content });
}
