/**
 * O’MIND — fragments d’interface de la connexion Twizzit SIMULÉE (démo).
 * Aucun logo : le nom « Twizzit » est écrit en texte. Aucune requête réseau.
 */

import { icon } from './icons.js?v=30';
import { emptyState } from './components.js?v=30';
import { escapeHTML } from '../utils.js?v=30';
import {
  TWIZZIT_ATTENDANCE_WEEKS,
  TWIZZIT_DEMO_NOTICE,
  twizzitSessionsCount,
  twizzitSyncLabel,
  twizzitTeam,
  twizzitTeamAttendance,
  twizzitUpcoming,
} from '../twizzit-data.js?v=30';

/* ------------------------------ État ------------------------------------ */

export function twizzitState(state, coachId) {
  const connection = state.twizzit?.connections?.[coachId] ?? null;
  const connected = connection?.status === 'connected';
  return {
    connected,
    connection,
    team: twizzitTeam(coachId),
    syncLabel: connected ? twizzitSyncLabel(connection.lastSyncAt) : null,
  };
}

function connectButton({ small = false, label = 'Connecter Twizzit' } = {}) {
  return `<button class="btn ${small ? 'btn--outline' : 'btn--primary'} tw-btn" data-action="twizzit-connect-open" type="button">${icon('plus', { size: 16 })} ${label}</button>`;
}

export function twizzitDemoPill() {
  return `<span class="pill pill--soon tw-demo">${TWIZZIT_DEMO_NOTICE}</span>`;
}

/** Badge « Importé de Twizzit ». */
export function twizzitBadge() {
  return `<span class="tw-badge">${icon('check', { size: 13 })} Importé de Twizzit</span>`;
}

/* --------------------------- Écran Connexions --------------------------- */

const IMPORTS = [
  { iconName: 'users', title: 'Équipe', text: 'Liste des joueurs de votre équipe.' },
  { iconName: 'calendar', title: 'Calendrier', text: 'Entraînements et matchs à venir.' },
  { iconName: 'check', title: 'Présences', text: 'Présences aux entraînements.' },
];

export function connexionsContent({ state, coachId }) {
  const tw = twizzitState(state, coachId);
  const team = tw.team;
  const rate = twizzitTeamAttendance(coachId);

  const twizzitCard = `<article class="card tw-card ${tw.connected ? 'is-connected' : ''}" aria-labelledby="tw-twizzit-title">
      <header class="tw-card__head">
        <span class="tw-name" aria-hidden="true">${icon('share', { size: 18 })}</span>
        <div class="tw-card__titles">
          <h2 id="tw-twizzit-title">Twizzit</h2>
          <p class="attention-summary">Gestion de club : membres, calendrier, présences</p>
        </div>
        ${
          tw.connected
            ? `<span class="tw-status tw-status--on">${icon('check', { size: 13 })} Connecté</span>`
            : '<span class="tw-status">Non connecté</span>'
        }
      </header>
      ${
        tw.connected && team
          ? `<dl class="tw-meta">
              <div><dt>Club</dt><dd>${escapeHTML(team.club)}</dd></div>
              <div><dt>Équipe</dt><dd>${escapeHTML(team.team)}, ${team.players} joueurs</dd></div>
              <div><dt>Présences</dt><dd>${rate != null ? `${rate}&#8239;% sur ${TWIZZIT_ATTENDANCE_WEEKS} semaines` : '—'}</dd></div>
            </dl>
            <p class="tw-sync">${icon('clock', { size: 14 })} Dernière synchro : ${escapeHTML(tw.syncLabel)}</p>
            <div class="tw-actions">
              <button class="btn btn--outline tw-btn" data-action="twizzit-sync" type="button">${icon('reset', { size: 16 })} Synchroniser</button>
              <button class="btn btn--ghost tw-btn" data-action="twizzit-disconnect" type="button">Déconnecter</button>
            </div>`
          : `<ul class="tw-imports">
              ${IMPORTS.map(
                (row) => `<li>${icon(row.iconName, { size: 16 })}<span><strong>${row.title}</strong>, ${row.text}</span></li>`,
              ).join('')}
            </ul>
            <p class="fineprint">Lecture seule : O’MIND ne modifie rien dans Twizzit.</p>
            <div class="tw-actions">${connectButton()}</div>`
      }
    </article>`;

  const rbfaCard = `<article class="card tw-card tw-card--soon" aria-labelledby="tw-rbfa-title">
      <header class="tw-card__head">
        <span class="tw-name" aria-hidden="true">${icon('chart', { size: 18 })}</span>
        <div class="tw-card__titles">
          <h2 id="tw-rbfa-title">RBFA</h2>
          <p class="attention-summary">Résultats et classements officiels</p>
        </div>
        <span class="pill pill--soon">Phase 2</span>
      </header>
      <p class="tw-card__text">L’import des résultats et du classement de la fédération belge de football arrive en Phase 2.</p>
    </article>`;

  return `<div class="tw-grid">${twizzitCard}${rbfaCard}</div>
    <p class="coach-note">${icon('info', { size: 15 })}<span>${TWIZZIT_DEMO_NOTICE}. Aucune connexion réelle n’est établie : l’équipe, le calendrier et les présences sont simulés.</span></p>`;
}

/* ------------------------ Feuille d’autorisation ------------------------ */

export function twizzitAuthSheet() {
  return {
    variant: 'sheet',
    eyebrow: TWIZZIT_DEMO_NOTICE,
    title: 'Connecter Twizzit',
    body: `<p class="sheet-intro__text tw-auth__lead">Autoriser O’MIND à lire votre équipe, votre calendrier et vos présences</p>
      <ul class="tw-imports tw-imports--sheet">
        ${IMPORTS.map(
          (row) => `<li>${icon(row.iconName, { size: 16 })}<span><strong>${row.title}</strong>, ${row.text}</span></li>`,
        ).join('')}
      </ul>
      <p class="fineprint">Lecture seule. Vous pouvez déconnecter Twizzit à tout moment depuis Connexions.</p>
      <div class="reset-actions">
        <button class="btn btn--primary btn--block btn--lg" data-action="twizzit-authorize" type="button">Autoriser</button>
        <button class="btn btn--ghost btn--block" data-action="close-sheet" type="button">Annuler</button>
      </div>
      <p class="fineprint">Démonstration : aucune donnée n’est échangée avec Twizzit.</p>`,
  };
}

/* ------------------------ Prochaines activités ------------------------- */

function dayParts(iso) {
  const date = new Date(iso);
  return {
    weekday: date.toLocaleDateString('fr-BE', { weekday: 'short' }).replace('.', ''),
    day: date.getDate(),
    month: date.toLocaleDateString('fr-BE', { month: 'short' }).replace('.', ''),
    full: date.toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' }),
  };
}

export function upcomingCard({ state, coachId }) {
  const tw = twizzitState(state, coachId);
  const rows = tw.connected ? twizzitUpcoming(coachId, { count: 5 }) : [];
  return `<article class="card" aria-labelledby="tw-upcoming-title">
      <header class="card__head">
        <div>
          <h2 id="tw-upcoming-title">Prochaines activités</h2>
          <p class="attention-summary">${tw.connected ? `Calendrier Twizzit, synchro ${escapeHTML(tw.syncLabel)}` : 'Calendrier non connecté'}</p>
        </div>
        <a class="text-link text-link--small" href="#/entraineur/connexions">Connexions</a>
      </header>
      ${
        tw.connected && rows.length
          ? `<ul class="tw-agenda">
              ${rows
                .map((row) => {
                  const day = dayParts(row.start);
                  return `<li class="tw-event tw-event--${row.type}">
                    <span class="tw-event__date" aria-hidden="true"><small>${day.weekday}</small><strong>${day.day}</strong><small>${day.month}</small></span>
                    <span class="tw-event__body">
                      <span class="tw-event__title">${escapeHTML(row.title)}</span>
                      <span class="tw-event__meta"><span class="sr-only">${day.full}, </span>${row.time.replace(':', 'h')}, ${escapeHTML(row.place)}</span>
                    </span>
                    <span class="tw-event__type">${row.type === 'match' ? escapeHTML(row.venue) : 'Entraînement'}</span>
                  </li>`;
                })
                .join('')}
            </ul>
            <p class="fineprint">${twizzitBadge()} ${TWIZZIT_DEMO_NOTICE}.</p>`
          : emptyState({
              iconName: 'calendar',
              title: 'Aucun calendrier importé',
              text: 'Connectez Twizzit pour importer vos entraînements et vos matchs.',
              action: connectButton({ small: true }),
            })
      }
    </article>`;
}

/* ----------------------------- Présences ------------------------------- */

/** Tuile « Présences » des indicateurs de l’équipe (tableau de bord coach). */
export function attendanceStat({ state, coachId }) {
  const tw = twizzitState(state, coachId);
  const rate = tw.connected ? twizzitTeamAttendance(coachId) : null;
  return `<article class="stat tw-stat">
      <span class="stat__label">Présences</span>
      <strong>${rate != null ? `${rate}<small>%</small>` : '—'}</strong>
      <span class="tw-stat__hint">${rate != null ? `${TWIZZIT_ATTENDANCE_WEEKS} dernières sem., Twizzit` : 'Non importées'}</span>
    </article>`;
}

/** Ligne d’invitation affichée sous les indicateurs quand Twizzit n’est pas connecté. */
export function attendanceInvite({ state, coachId }) {
  if (twizzitState(state, coachId).connected) return '';
  return `<div class="tw-invite">
      <p>${icon('info', { size: 15 })}<span>Connectez Twizzit pour importer les présences aux entraînements.</span></p>
      ${connectButton({ small: true, label: 'Connecter' })}
    </div>`;
}

/** Bandeau de source de « Mon équipe ». */
export function teamSourceBanner({ state, coachId }) {
  const tw = twizzitState(state, coachId);
  if (!tw.connected) {
    return `<section class="card tw-invite tw-invite--card" aria-label="Import Twizzit">
        <p>${icon('users', { size: 16 })}<span><strong>Équipe non synchronisée.</strong> Connectez Twizzit pour importer votre équipe et les présences aux entraînements.</span></p>
        ${connectButton({ small: true })}
      </section>`;
  }
  const rate = twizzitTeamAttendance(coachId);
  return `<section class="tw-source" aria-label="Source des données de l’équipe">
      ${twizzitBadge()}
      <span>${escapeHTML(tw.team?.club ?? '')}, ${escapeHTML(tw.team?.team ?? '')}</span>
      <span>Présence aux entraînements : <strong>${rate != null ? `${rate}&#8239;%` : '—'}</strong> sur ${TWIZZIT_ATTENDANCE_WEEKS} semaines (${twizzitSessionsCount(coachId)} séances)</span>
      <span>Dernière synchro : ${escapeHTML(tw.syncLabel)}</span>
    </section>`;
}

/** Tuile lecture seule de la fiche coach côté Aga (onglet Équipe). */
export function agaAttendance({ state, coachId }) {
  const tw = twizzitState(state, coachId);
  const rate = tw.connected ? twizzitTeamAttendance(coachId) : null;
  return `<article class="stat tw-stat">
      <span class="stat__label">Présence entraînements</span>
      <strong>${rate != null ? `${rate}<small>%</small>` : '—'}</strong>
      <span class="tw-stat__hint">${rate != null ? `${TWIZZIT_ATTENDANCE_WEEKS} dernières sem., Source : Twizzit` : 'Twizzit non connecté par le coach'}</span>
    </article>`;
}
