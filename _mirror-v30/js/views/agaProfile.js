/**
 * O’MIND : « Mon profil » d’Aga (Agnieszka Orchowska) et vue « comme un coach ».
 */

import { escapeHTML, formatDate } from '../utils.js?v=30';
import { icon } from '../ui/icons.js?v=30';
import { shell } from './coach.js?v=30';
import { coach5cShell } from './entraineur5c.js?v=30';
import { store } from '../store.js?v=30';
import { coachName } from '../ui/agaDoc.js?v=30';

function chips(list) {
  return list.map((tag) => `<span class="lib-tag">${escapeHTML(tag)}</span>`).join('');
}

function identityCard(profile, { readOnly = false, preview = false } = {}) {
  const name = preview ? profile.name : profile.name;
  return `<section class="card pro-idcard${preview ? ' pro-idcard--preview' : ''}">
    <div class="pro-photo"><img src="${escapeHTML(profile.photoSrc ?? 'assets/img/aga-officielle.jpg')}" alt="${escapeHTML(name)}"></div>
    <div class="pro-idcard__copy">
      <h2 class="pro-name" data-preview="name">${escapeHTML(name)}</h2>
      <p class="pro-role" data-preview="role">${escapeHTML(profile.role ?? '')}</p>
      <p class="pro-quote" data-preview="quote">${escapeHTML(profile.quote ?? '')}</p>
      <p class="pro-tags" data-preview="tags">${chips(profile.tags ?? [])}</p>
      ${
        readOnly || preview
          ? ''
          : `<div class="pro-actions">
              <button class="btn btn--outline" type="button" data-action="profile-edit-open">Modifier mon profil</button>
              <a class="text-link" href="#/coach/profil?mode=coach">${icon('user', { size: 17 })} Voir comme un coach</a>
            </div>`
      }
    </div>
  </section>`;
}

function videoCard(profile) {
  return `<section class="card pro-video">
    <h2>Ma présentation en vidéo</h2>
    <div class="pro-video__thumb">
      <img src="${escapeHTML(profile.videoSrc ?? 'assets/img/video-session.webp')}" alt="">
      <span class="pro-video__play" aria-hidden="true">${icon('play', { size: 20 })}</span>
      <p class="pro-video__caption">${escapeHTML(profile.videoCaption ?? '')}</p>
    </div>
  </section>`;
}

function stepsCard(profile) {
  return `<section class="card pro-steps">
    <h2>Ma démarche</h2>
    <ol class="pro-steps__list">
      ${(profile.steps ?? []).map((step) => `<li><span class="pro-steps__n" aria-hidden="true"></span><div><strong>${escapeHTML(step.title)}.</strong> ${escapeHTML(step.text)}</div></li>`).join('')}
    </ol>
  </section>`;
}

function nextExchange(profile, readOnly) {
  const next = profile.nextExchange ?? {};
  const date = next.date ? new Date(next.date) : null;
  const month = date ? new Intl.DateTimeFormat('fr-BE', { month: 'short' }).format(date).replace('.', '') : '';
  const day = date ? date.getDate() : '';
  const weekday = date ? new Intl.DateTimeFormat('fr-BE', { weekday: 'long' }).format(date) : '';
  const hour = date ? `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}` : '';
  return `<section class="card pro-next">
    <h2>Prochain échange</h2>
    <div class="pro-next__row">
      <div class="pro-next__date" aria-hidden="true"><span>${escapeHTML(month)}</span><strong>${escapeHTML(String(day))}</strong></div>
      <div class="pro-next__copy"><strong>${escapeHTML(coachName(next.coachId))}</strong><p>${escapeHTML(weekday)} à ${escapeHTML(hour)}, en ${escapeHTML(next.mode ?? 'visio')}</p></div>
    </div>
    ${readOnly ? '' : `<button class="btn btn--outline" type="button" data-action="profile-availability-open">${icon('calendar', { size: 17 })} Gérer mes disponibilités</button>`}
  </section>`;
}

function sideCards(profile, readOnly) {
  const certifications = profile.certifications ?? [];
  return `<aside class="pro-side">
    ${nextExchange(profile, readOnly)}
    <section class="card pro-side__card">
      <h2>Formations et certifications</h2>
      ${certifications.length ? `<ul class="pro-list">${certifications.map((line) => `<li>${escapeHTML(line)}</li>`).join('')}</ul>` : '<p class="pro-empty">À compléter par Aga</p>'}
    </section>
    <section class="card pro-side__card">
      <h2>Disciplines accompagnées</h2>
      <p class="pro-tags">${chips(profile.disciplines ?? [])}</p>
    </section>
    <section class="card pro-side__card">
      <h2>Me contacter</h2>
      <ul class="pro-contact">
        <li>${icon('pin', { size: 17 })} ${escapeHTML(profile.contact?.cabinet ?? '')}</li>
        <li>${icon('link', { size: 17 })} ${escapeHTML(profile.contact?.site ?? '')}</li>
        <li>${icon('message', { size: 17 })} ${escapeHTML(profile.contact?.message ?? '')}</li>
      </ul>
    </section>
  </aside>`;
}

function editMode(profile) {
  return `<div class="pro-layout pro-layout--edit">
    <form class="card pro-form" data-profile-form novalidate>
      <h2>Modifier mon profil</h2>
      <label class="field"><span class="field__label">Nom</span><input class="field__input" type="text" name="name" value="${escapeHTML(profile.name ?? '')}" maxlength="80"></label>
      <label class="field"><span class="field__label">Rôle</span><input class="field__input" type="text" name="role" value="${escapeHTML(profile.role ?? '')}" maxlength="140"></label>
      <label class="field"><span class="field__label">Votre citation</span><textarea class="field__input field__input--area" name="quote" rows="4" maxlength="400">${escapeHTML(profile.quote ?? '')}</textarea></label>
      <label class="field"><span class="field__label">Étiquettes (séparées par des virgules)</span><input class="field__input" type="text" name="tags" value="${escapeHTML((profile.tags ?? []).join(', '))}"></label>
      <label class="field"><span class="field__label">Disciplines accompagnées (séparées par des virgules)</span><input class="field__input" type="text" name="disciplines" value="${escapeHTML((profile.disciplines ?? []).join(', '))}"></label>
      <label class="field"><span class="field__label">Contact : lieu</span><input class="field__input" type="text" name="cabinet" value="${escapeHTML(profile.contact?.cabinet ?? '')}"></label>
      <label class="field"><span class="field__label">Contact : site</span><input class="field__input" type="text" name="site" value="${escapeHTML(profile.contact?.site ?? '')}"></label>
      <label class="field"><span class="field__label">Contact : message</span><input class="field__input" type="text" name="message" value="${escapeHTML(profile.contact?.message ?? '')}"></label>
      <div class="pro-form__actions">
        <button class="btn btn--primary" type="submit">Enregistrer</button>
        <button class="btn btn--ghost" type="button" data-action="profile-edit-close">Annuler</button>
      </div>
    </form>
    <div class="pro-preview">
      <p class="pro-preview__label">Aperçu</p>
      ${identityCard(profile, { preview: true })}
    </div>
  </div>`;
}

export function agaProfileView({ readOnly = false, coachSpace = false } = {}) {
  const state = store.agaUi();
  const profile = store.aga().profile;
  const editing = !readOnly && !coachSpace && state.edit;
  const read = readOnly || coachSpace;

  const content = `<div class="agapage profilepage">
    <header class="agapage-head">
      <div class="agapage-head__copy">
        <p class="agapage-eyebrow">Mon profil</p>
        <h1 class="agapage-title" id="view-title">${read ? 'Agnieszka Orchowska' : 'Ce que les coachs voient de moi'}</h1>
        <p class="agapage-sub">${read ? 'Préparatrice mentale, fondatrice d’Optima Mind. Voici ce que les coachs découvrent avant leur premier échange.' : 'Votre présentation, votre démarche et vos disponibilités. Les coachs la découvrent avant leur premier échange.'}</p>
        ${read ? `<p class="pro-backlink"><a class="text-link text-link--small" href="${coachSpace ? '#/entraineur' : '#/coach/profil'}">${icon('back', { size: 15 })} ${coachSpace ? 'Retour au tableau de bord' : 'Quitter la vue coach'}</a></p>` : ''}
      </div>
    </header>
    ${
      editing
        ? editMode(profile)
        : `<div class="pro-layout">
            <div class="pro-main">
              ${identityCard(profile, { readOnly: read })}
              ${videoCard(profile)}
              ${stepsCard(profile)}
            </div>
            ${sideCards(profile, read)}
          </div>`
    }
  </div>`;

  if (coachSpace) return coach5cShell('aga-profile', content);
  return shell({ active: coachSpace ? 'dashboard' : 'profile', content });
}

export { identityCard };
