/**
 * O’MIND : messagerie Aga / coach.
 * Trois colonnes (conversations, fil, contexte) sur desktop, liste ou fil
 * plein écran sur mobile. Les vocaux, images et PDF sont simulés ou en blob.
 */

import { escapeHTML, formatDate } from '../utils.js?v=30';
import { icon } from '../ui/icons.js?v=30';
import { shell } from './coach.js?v=30';
import { coach5cShell } from './entraineur5c.js?v=30';
import { store } from '../store.js?v=30';
import { AGA_MESSAGE_TEMPLATES } from '../aga-data.js?v=30';
import { waveBars, mmss, typeLine, contextStatusText } from '../ui/aga.js?v=30';

export function agaCoaches() {
  return Object.entries(store.aga().threads).map(([id]) => {
    const coach = store.coach5cById(id);
    return {
      id,
      firstName: coach?.profile.firstName ?? id,
      name: coach?.profile.name ?? id,
      initials: coach?.profile.initials ?? id.slice(0, 2).toUpperCase(),
      team: coach ? `${coach.profile.team}, ${coach.profile.club}` : '',
    };
  });
}

function two(n) {
  return String(n).padStart(2, '0');
}

function timeOf(iso) {
  const date = new Date(iso);
  return `${two(date.getHours())}:${two(date.getMinutes())}`;
}

function dayKey(date) {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/** « 14:20 », « hier », « lun. » dans la liste des conversations. */
export function listWhen(iso) {
  const date = new Date(iso);
  const now = new Date();
  if (dayKey(date) === dayKey(now)) return timeOf(iso);
  const yesterday = new Date(now.getTime() - 86400000);
  if (dayKey(date) === dayKey(yesterday)) return 'hier';
  const days = Math.round((now.setHours(0, 0, 0, 0) - new Date(date).setHours(0, 0, 0, 0)) / 86400000);
  if (days >= 0 && days < 7) return new Intl.DateTimeFormat('fr-BE', { weekday: 'short' }).format(date).replace('.', '');
  return formatDate(iso, { day: 'numeric', month: 'short' });
}

/** « aujourd’hui 14:20 », « mardi 18:40 », « 10 décembre 10:05 ». */
export function bubbleWhen(iso) {
  const date = new Date(iso);
  const now = new Date();
  if (dayKey(date) === dayKey(now)) return `aujourd’hui ${timeOf(iso)}`;
  const days = Math.round((now.setHours(0, 0, 0, 0) - new Date(date).setHours(0, 0, 0, 0)) / 86400000);
  if (days >= 0 && days < 7) return `${new Intl.DateTimeFormat('fr-BE', { weekday: 'long' }).format(date)} ${timeOf(iso)}`;
  return `${formatDate(iso, { day: 'numeric', month: 'long' })} ${timeOf(iso)}`;
}

function scheduleLabel(iso) {
  const date = new Date(iso);
  const weekday = new Intl.DateTimeFormat('fr-BE', { weekday: 'long' }).format(date);
  return `${weekday} à ${timeOf(iso)}`;
}

function sentMessages(thread) {
  return thread
    .filter((message) => message.sentAt)
    .sort((a, b) => String(a.sentAt).localeCompare(String(b.sentAt)));
}

function previewOf(message) {
  const payload = message.payload ?? {};
  if (message.kind === 'audio') return `Vocal : ${payload.label ?? 'message vocal'}`;
  if (message.kind === 'pdf') return `PDF : ${payload.title ?? 'document'}`;
  if (message.kind === 'image') return 'Image envoyée';
  if (message.kind === 'resource') {
    const item = store.agaItem(payload.itemId);
    return `Ressource : ${item?.title ?? 'bibliothèque'}`;
  }
  return payload.text ?? '';
}

function unreadFor(coachId) {
  return store.agaThread(coachId).filter((message) => message.from === 'coach' && !message.seenAt && message.sentAt).length;
}

function statusAfter(message, role, mine) {
  if (!mine) return '';
  if (message.kind === 'pdf') return '';
  if (message.seenAt) return message.kind === 'audio' ? ', écouté' : ', ouvert';
  return message.kind === 'audio' ? ', pas encore écouté' : ', envoyé';
}

function audioBubble(message, role, coachId) {
  const payload = message.payload ?? {};
  const duration = payload.duration ?? 30;
  return `<div class="msg-audio" data-audio-player data-id="${escapeHTML(message.id)}" data-duration="${duration}"${payload.src ? ` data-src="${escapeHTML(payload.src)}"` : ''} data-mark-seen="${role === 'coach' ? '1' : '0'}" data-coach="${coachId}" data-message="${escapeHTML(message.id)}">
    <button class="msg-audio__play" type="button" data-action="aga-audio-toggle" aria-label="Lire le vocal">${icon('play', { size: 16 })}</button>
    <span class="msg-audio__wave">${waveBars(payload.wave, { className: 'msg-wave-bar', count: 26 })}</span>
    <span class="msg-audio__time" data-audio-time data-total-only>${mmss(duration)}</span>
  </div>`;
}

function fileBubble(message, role, coachId) {
  const payload = message.payload ?? {};
  const doc = store.agaDocument(payload.documentId);
  const opened = Boolean(doc?.openedAt || message.seenAt);
  const status = opened ? `ouvert${doc?.openedAt ? ` ${listWhen(doc.openedAt)}` : ''}` : 'pas encore ouvert';
  return `<button class="msg-file" type="button" data-action="msg-open-pdf" data-coach="${coachId}" data-message="${escapeHTML(message.id)}" data-doc="${escapeHTML(payload.documentId ?? '')}" data-mark-seen="${role === 'coach' ? '1' : '0'}">
    <span class="msg-file__ico">${icon('file', { size: 20 })}</span>
    <span class="msg-file__copy"><strong>${escapeHTML(payload.title ?? 'Document')}</strong><small>PDF, ${payload.pages ?? 1} page${(payload.pages ?? 1) > 1 ? 's' : ''}, ${status}</small></span>
  </button>`;
}

function imageBubble(message, role, coachId) {
  const payload = message.payload ?? {};
  return `<button class="msg-image" type="button" data-action="msg-open-image" data-src="${escapeHTML(payload.src ?? '')}" data-coach="${coachId}" data-message="${escapeHTML(message.id)}" data-mark-seen="${role === 'coach' ? '1' : '0'}" aria-label="Agrandir l’image">
    <img src="${escapeHTML(payload.src ?? '')}" alt="${escapeHTML(payload.alt ?? 'Image envoyée')}">
  </button>`;
}

function resourceBubble(message, role, coachId) {
  const payload = message.payload ?? {};
  const item = store.agaItem(payload.itemId);
  if (!item) return `<p class="msg-text">Ressource indisponible.</p>`;
  return `<button class="msg-resource" type="button" data-action="msg-open-resource" data-id="${escapeHTML(item.id)}" data-coach="${coachId}" data-message="${escapeHTML(message.id)}" data-mark-seen="${role === 'coach' ? '1' : '0'}" data-role="${role}">
    <span class="msg-resource__ico">${icon('library', { size: 18 })}</span>
    <span class="msg-resource__copy"><strong>${escapeHTML(item.title)}</strong><small>${escapeHTML(typeLine(item))} · Ressource de la bibliothèque</small></span>
  </button>`;
}

function messageMarkup(message, role, coachId, partnerName) {
  const mine = message.from === role;
  let body = '';
  if (message.kind === 'audio') body = audioBubble(message, role, coachId);
  else if (message.kind === 'pdf') body = fileBubble(message, role, coachId);
  else if (message.kind === 'image') body = imageBubble(message, role, coachId);
  else if (message.kind === 'resource') body = resourceBubble(message, role, coachId);
  else body = `<p class="msg-text">${escapeHTML(message.payload?.text ?? '')}</p>`;
  const who = mine ? 'Vous' : partnerName;
  return `<div class="msg-line ${mine ? 'msg-line--mine' : 'msg-line--other'}">
    <div class="msg-bubble">${body}</div>
    <p class="msg-meta">${escapeHTML(who)}, ${bubbleWhen(message.sentAt)}${statusAfter(message, role, mine)}</p>
  </div>`;
}

function conversationsList(activeId) {
  const coaches = agaCoaches();
  const unreadTotal = coaches.reduce((sum, coach) => sum + unreadFor(coach.id), 0);
  return `<aside class="msg-convos" aria-label="Conversations">
    <header class="msg-pane-head">
      <h2>Conversations</h2>
      <span class="msg-pane-head__meta">${unreadTotal > 0 ? `${unreadTotal} non lu${unreadTotal > 1 ? 's' : ''}` : `${coaches.length} coachs`}</span>
    </header>
    <ul class="msg-convos__list">
      ${coaches
        .map((coach) => {
          const thread = sentMessages(store.agaThread(coach.id));
          const last = thread[thread.length - 1];
          const unread = unreadFor(coach.id);
          return `<li>
            <a class="msg-convo ${coach.id === activeId ? 'is-active' : ''}${unread > 0 ? ' has-unread' : ''}" href="#/coach/messages/${coach.id}" ${coach.id === activeId ? 'aria-current="page"' : ''}>
              <span class="msg-avatar" aria-hidden="true">${escapeHTML(coach.initials)}</span>
              <span class="msg-convo__copy">
                <span class="msg-convo__top"><strong>${escapeHTML(coach.name)}</strong><span class="msg-convo__time">${last ? listWhen(last.sentAt) : ''}</span></span>
                <span class="msg-convo__row"><span class="msg-convo__preview">${last ? escapeHTML(previewOf(last)) : 'Aucun message'}</span>${unread > 0 ? `<span class="msg-convo__badge" aria-label="${unread} non lus">${unread}</span>` : ''}</span>
              </span>
            </a>
          </li>`;
        })
        .join('')}
    </ul>
  </aside>`;
}

function composerMarkup(role, coachId, firstName) {
  const isAga = role === 'aga';
  return `<div class="msg-composer">
    <div class="msg-rec" data-rec-bar hidden>
      <div class="msg-rec__live" data-rec-live>
        <span class="msg-rec__dot" aria-hidden="true"></span>
        <strong data-rec-title>Enregistrement</strong>
        <span class="msg-rec__time" data-rec-time>0:00</span>
        <span class="msg-rec__wave" data-rec-wave aria-hidden="true"></span>
        <span class="msg-rec__live-actions">
          <button class="btn btn--outline btn--small" type="button" data-action="rec-redo">Refaire</button>
          <button class="btn btn--primary btn--small" type="button" data-action="rec-stop">Arrêter</button>
        </span>
      </div>
      <div class="msg-rec__review" data-rec-review hidden>
        <span class="msg-rec__done">${icon('check', { size: 16 })} Vocal prêt</span>
        <span class="msg-rec__time" data-rec-review-time></span>
        <span class="msg-rec__live-actions">
          <button class="btn btn--outline btn--small" type="button" data-action="rec-listen">Réécouter</button>
          <button class="btn btn--ghost btn--small" type="button" data-action="rec-delete">Supprimer</button>
          <button class="btn btn--primary btn--small" type="button" data-action="rec-send">Envoyer</button>
        </span>
      </div>
      <p class="msg-rec__fallback" data-rec-fallback hidden>Micro non disponible, enregistrement simulé pour la démo.</p>
      <label class="msg-rec__check"><input type="checkbox" data-rec-library checked> Ajouter aussi à ma bibliothèque</label>
    </div>
    <label class="msg-schedule" data-schedule-field hidden>
      <span>Envoyer le</span>
      <input type="datetime-local" data-msg-schedule>
    </label>
    <div class="msg-input-row">
      ${isAga ? `<button class="msg-plus" type="button" data-action="msg-plus-open" aria-label="Ajouter une pièce jointe">${icon('plus', { size: 20 })}</button>` : ''}
      <label class="msg-input">
        <span class="sr-only">Message</span>
        <input type="text" data-msg-input placeholder="Écrire à ${escapeHTML(firstName)}" autocomplete="off">
      </label>
      <button class="msg-mic" type="button" data-action="msg-vocal" aria-label="Enregistrer un vocal">${icon('mic', { size: 20 })}</button>
      <button class="btn btn--primary msg-send" type="button" data-action="msg-send" data-role="${role}" data-coach="${coachId}" aria-label="Envoyer">${icon('send', { size: 17 })}<span class="msg-send__label">Envoyer</span></button>
    </div>
    <div class="msg-tools" role="toolbar" aria-label="Joindre au message">
      <button class="msg-tool" type="button" data-action="msg-vocal" title="Enregistrer un vocal">${icon('mic', { size: 17 })}<span>Vocal</span></button>
      ${
        isAga
          ? `<button class="msg-tool" type="button" data-action="msg-resource-open" title="Joindre une ressource de la bibliothèque">${icon('library', { size: 17 })}<span>Ressource</span></button>
             <button class="msg-tool" type="button" data-action="msg-image-open" title="Joindre une image">${icon('image', { size: 17 })}<span>Image</span></button>
             <input type="file" accept="image/*" data-msg-image-input hidden>
             <button class="msg-tool" type="button" data-action="msg-pdf-open" title="Joindre un document PDF">${icon('file', { size: 17 })}<span>PDF</span></button>
             <button class="msg-tool" type="button" data-action="msg-schedule-toggle" title="Programmer l’envoi">${icon('clock', { size: 17 })}<span>Programmer</span></button>`
          : ''
      }
    </div>
  </div>`;
}

function contextColumn(role, coachId, firstName) {
  const items = store.agaLibrary().filter((item) => (item.shares ?? []).some((share) => share.coachId === coachId));
  const scheduled = store.agaThread(coachId).filter((message) => message.scheduledAt && !message.sentAt);
  return `<aside class="msg-context" id="msg-context" aria-label="Autour de l’échange">
    <header class="msg-pane-head msg-context__head">
      <h2>Autour de l’échange</h2>
      <button class="msg-context__close" type="button" data-action="msg-context-toggle" aria-label="Fermer le panneau">${icon('close', { size: 18 })}</button>
    </header>
    <section class="msg-card">
      <h3>Partagé avec ${escapeHTML(firstName)}${items.length ? ` <span class="msg-card__count">${items.length}</span>` : ''}</h3>
      ${
        items.length
          ? `<ul class="msg-shared">${items
              .map((item) => {
                const share = item.shares.find((entry) => entry.coachId === coachId);
                const kindIcon = item.type === 'audio' ? 'mic' : item.type === 'video' ? 'video' : item.type === 'image' ? 'image' : item.type === 'link' ? 'link' : 'file';
                return `<li class="msg-shared__row">${icon(kindIcon, { size: 16 })}<span class="msg-shared__title">${escapeHTML(item.title)}</span><span class="msg-shared__status ${share?.openedAt ? 'is-opened' : ''}">${escapeHTML(contextStatusText(item, share))}</span></li>`;
              })
              .join('')}</ul>`
          : '<p class="msg-card__empty">Aucune ressource partagée pour l’instant.</p>'
      }
    </section>
    <section class="msg-card">
      <h3>Envoi programmé</h3>
      ${
        scheduled.length
          ? `<ul class="msg-scheduled">${scheduled
              .map((message) => {
                const text = (message.kind === 'text' ? message.payload?.text ?? '' : previewOf(message)).replace(/^Rappel\s*:\s*/i, '');
                return `<li><span class="msg-scheduled__when">${icon('clock', { size: 15 })} ${escapeHTML(scheduleLabel(message.scheduledAt))}</span><span class="msg-scheduled__text">${escapeHTML(text)}</span></li>`;
              })
              .join('')}</ul>`
          : '<p class="msg-card__empty">Aucun envoi programmé.</p>'
      }
    </section>
    ${
      role === 'aga'
        ? `<section class="msg-card">
            <h3>Modèles de message</h3>
            <ul class="msg-templates">${AGA_MESSAGE_TEMPLATES.map((template) => `<li><button class="msg-template" type="button" data-action="msg-template" data-key="${template.key}">${escapeHTML(template.label)}</button></li>`).join('')}</ul>
          </section>`
        : ''
    }
  </aside>`;
}

export function agaMessagesView({ role = 'aga', coachId = '' } = {}) {
  const isCoach = role === 'coach';
  let threadId = isCoach ? store.coach5c().activeCoachId : coachId;
  if (!isCoach && !threadId && window.innerWidth >= 1024) threadId = 'thomas';
  const coach = threadId ? store.coach5cById(threadId) : null;
  if (role === 'aga' && threadId) store.agaMarkThreadSeen(threadId);
  const partnerName = isCoach ? 'Aga' : coach?.profile.firstName ?? '';
  const firstName = isCoach ? 'Aga' : coach?.profile.firstName ?? 'un coach';
  const thread = threadId ? sentMessages(store.agaThread(threadId)) : [];

  const head = isCoach
    ? `<header class="agapage-head"><div class="agapage-head__copy"><p class="agapage-eyebrow">Messages</p><h1 class="agapage-title" id="view-title">Messages avec Aga</h1><p class="agapage-sub">Texte ou vocal : ce que vous partagez reste dans le fil, et vous voyez ce qu’Aga a ouvert.</p></div></header>`
    : `<header class="agapage-head"><div class="agapage-head__copy"><p class="agapage-eyebrow">Messages</p><h1 class="agapage-title" id="view-title">Échanges avec les coachs</h1><p class="agapage-sub">Texte, vocal, fiche, image ou PDF : tout ce que vous envoyez à un coach reste dans le même fil, et vous voyez ce qui a été ouvert.</p></div></header>`;

  const threadMarkup = `<section class="msg-thread" aria-label="Conversation">
    ${
      threadId && coach
        ? `<header class="msg-thread__head">
            ${role === 'aga' ? `<a class="msg-back" href="#/coach/messages" aria-label="Retour aux conversations">${icon('back', { size: 20 })}</a>` : ''}
            <span class="msg-avatar msg-avatar--lg" aria-hidden="true">${escapeHTML(isCoach ? 'AO' : coach.profile.initials)}</span>
            <div class="msg-thread__who"><strong>${escapeHTML(isCoach ? 'Agnieszka Orchowska' : coach.profile.name)}</strong><span>${escapeHTML(isCoach ? 'Préparatrice mentale, Optima Mind' : `${coach.profile.team}, ${coach.profile.club}`)}</span></div>
            ${
              isCoach
                ? `<a class="btn btn--outline btn--small" href="#/entraineur/aga">Voir son profil</a>`
                : `<a class="btn btn--outline btn--small" href="#/coach/coachs/${threadId}">Ouvrir sa fiche</a>`
            }
            <button class="msg-context-btn" type="button" data-action="msg-context-toggle" aria-controls="msg-context" aria-expanded="false" title="Partages, envois programmés${isCoach ? '' : ' et modèles'}">${icon('layers', { size: 18 })}<span class="sr-only">Autour de l’échange</span></button>
          </header>
          <div class="msg-list" data-msg-role="${role}">
            ${thread.length ? thread.map((message) => messageMarkup(message, role, threadId, partnerName)).join('') : `<p class="msg-empty">Aucun message pour l’instant. Écrivez le premier.</p>`}
          </div>
          ${composerMarkup(role, threadId, firstName)}`
        : `<div class="msg-thread__placeholder"><p>Choisissez une conversation dans la liste pour lire et répondre.</p></div>`
    }
  </section>`;

  const content = `<div class="agapage msgpage ${threadId ? 'msgpage--thread' : ''} ${isCoach ? 'msgpage--coach' : ''}">
    ${head}
    <div class="msg-layout ${isCoach ? 'msg-layout--coach' : ''}">
      ${isCoach ? '' : conversationsList(threadId)}
      ${threadMarkup}
      ${threadId ? contextColumn(role, threadId, firstName) : ''}
      ${threadId ? '<button class="msg-context-scrim" type="button" data-action="msg-context-toggle" aria-label="Fermer le panneau" tabindex="-1"></button>' : ''}
    </div>
  </div>`;

  if (isCoach) return coach5cShell('messages', content);
  return shell({ active: 'messages', content });
}
