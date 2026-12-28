/**
 * O’MIND — vues de l’espace coach (entraîneur)
 * Routes : #/entraineur, #/entraineur/equipe, #/entraineur/equipe/:id,
 *          #/entraineur/suivi, #/entraineur/test, #/entraineur/resultat,
 *          #/entraineur/profil
 */

import { DIMENSIONS, SCALE } from '../data.js?v=8';
import { icon } from '../ui/icons.js?v=8';
import { avatar } from '../ui/components.js?v=8';
import { formatScore } from '../scoring.js?v=8';
import { buildCoachReading, coachAverageScore, coachDetailedAnswers } from '../scoring-coach.js?v=8';
import {
  COACH_INTRO_ARGUMENTS,
  COACH_LEDE,
  COACH_RESULT_NOTICE,
  COACH_STATEMENTS,
} from '../fourc-coach-content.js?v=8';
import {
  COACHES as COACHES_LIST,
  COACH_PROFILE_THOMAS,
  COACH_SESSIONS,
  MATCH_STATS_PHASE2,
  TEAM_PROFILE,
  TEAM_SERIES,
} from '../coach-data.js?v=8';
import { escapeHTML, formatDate } from '../utils.js?v=8';
import { pageHead, shell } from './coach.js?v=8';

const COACH_STATEMENTS_BY_ID = Object.fromEntries(
  COACH_STATEMENTS.map((statement) => [statement.id, statement]),
);

const NAV_COACH = [
  { key: 'dashboard', href: '#/entraineur', label: 'Tableau de bord', icon: 'home' },
  { key: 'equipe', href: '#/entraineur/equipe', label: 'Mon équipe', icon: 'users' },
  { key: 'suivi', href: '#/entraineur/suivi', label: 'Suivi avec Aga', icon: 'message' },
  { key: 'profil', href: '#/entraineur/profil', label: 'Mon profil 4C', icon: 'chart' },
];

function coachShell(active, content) {
  return shell({
    active,
    content,
    title: 'Espace coach',
    nav: NAV_COACH,
    switchHref: '#/coach',
    switchLabel: 'Espace Aga',
    navLabel: 'Navigation de l’espace coach',
  });
}

function todayLabel() {
  return new Date().toLocaleDateString('fr-BE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/* ----------------------------- Briques ----------------------------- */

function playerStatusChip(status) {
  const map = {
    ok: ['status--success', 'OK'],
    watch: ['status--warn', 'À regarder'],
    missing: ['status--warn', 'Bilan manquant'],
    invited: ['status--info', 'Invitation envoyée'],
  };
  const [tone, label] = map[status] ?? ['status--muted', '—'];
  return `<span class="status ${tone}"><span class="status__dot"></span>${label}</span>`;
}

function playerAsAthlete(player) {
  return {
    id: player.id,
    firstName: player.firstName,
    name: `${player.firstName} ${player.lastName}`.trim(),
    initials: player.initials,
  };
}

function lastBilanText(player) {
  if (player.lastBilan == null) return '—';
  if (player.lastBilan === 1) return 'Hier';
  return `Il y a ${player.lastBilan} j`;
}

function c4Bars(scores, previous, { compact = false } = {}) {
  return `<div class="c4-bars ${compact ? 'c4-bars--compact' : ''}">
    ${DIMENSIONS.map((dimension) => {
      const value = scores?.[dimension.key];
      const before = previous?.[dimension.key];
      if (value == null) return '';
      return `<div class="c4-row">
        <span class="c4-row__name">${dimension.name}</span>
        <span class="c4-row__track" aria-hidden="true">
          <span class="c4-row__fill" style="width:${(value / 5) * 100}%"></span>
          ${before != null ? `<span class="c4-row__prev" style="left:${(before / 5) * 100}%" title="Semaine précédente : ${formatScore(before)}"></span>` : ''}
        </span>
        <span class="c4-row__value">${formatScore(value)}<small>/5</small></span>
      </div>`;
    }).join('')}
  </div>`;
}

function teamChart(series) {
  const width = 560;
  const height = 180;
  const padX = 30;
  const padY = 22;
  const x = (index) => padX + (index / (series.length - 1)) * (width - padX * 2);
  const yMood = (value) => height - padY - (value / 10) * (height - padY * 2);
  const yRec = (value) => height - padY - (value / 100) * (height - padY * 2);
  const moodPoints = series.map((row, index) => `${x(index)},${yMood(row.mood)}`).join(' ');
  const recPoints = series.map((row, index) => `${x(index)},${yRec(row.recovery)}`).join(' ');

  return `<figure class="team-chart">
    <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Humeur moyenne et récupération sur huit semaines">
      <line class="team-chart__grid" x1="${padX}" y1="${yMood(10)}" x2="${width - padX}" y2="${yMood(10)}"></line>
      <line class="team-chart__grid" x1="${padX}" y1="${yMood(5)}" x2="${width - padX}" y2="${yMood(5)}"></line>
      <line class="team-chart__grid" x1="${padX}" y1="${yMood(0)}" x2="${width - padX}" y2="${yMood(0)}"></line>
      <polyline class="team-chart__line team-chart__line--mood" points="${moodPoints}"></polyline>
      <polyline class="team-chart__line team-chart__line--recovery" points="${recPoints}"></polyline>
      ${series
        .map(
          (row, index) =>
            `<circle class="team-chart__dot team-chart__dot--mood" cx="${x(index)}" cy="${yMood(row.mood)}" r="3.4"></circle>
             <circle class="team-chart__dot team-chart__dot--recovery" cx="${x(index)}" cy="${yRec(row.recovery)}" r="3.4"></circle>`,
        )
        .join('')}
      ${series
        .map(
          (row, index) =>
            `<text class="team-chart__label" x="${x(index)}" y="${height - 6}" text-anchor="middle">${row.label}</text>`,
        )
        .join('')}
    </svg>
    <figcaption class="team-chart__legend">
      <span class="team-chart__key team-chart__key--mood">Humeur moyenne /10</span>
      <span class="team-chart__key team-chart__key--recovery">Récupération %</span>
    </figcaption>
  </figure>`;
}

function teamAverages(team) {
  const rows = team.filter((player) => player.c4);
  const keys = DIMENSIONS.map((dimension) => dimension.key);
  const average = {};
  for (const key of keys) {
    average[key] = Math.round((rows.reduce((sum, player) => sum + player.c4[key], 0) / rows.length) * 10) / 10;
  }
  return average;
}

/* ------------------------- Tableau de bord ------------------------- */

export function entraineurDashboardView({ state }) {
  const coach = state.coach ?? {};
  const team = coach.team ?? [];
  const filled = team.filter((player) => player.lastBilan != null).length;
  const watch = team.filter((player) => player.status === 'watch' || player.status === 'missing');
  const averages = teamAverages(team);
  const nextSession = COACH_SESSIONS.upcoming[0];
  const shared = (coach.resources ?? []).filter((resource) => resource.status !== 'done').slice(0, 3);

  const content = `
    ${pageHead({
      eyebrow: `Tableau de bord · ${todayLabel()}`,
      title: 'Bonjour Thomas',
      subtitle: 'U17 · Football — RCS Brainois · 18 joueurs · accompagné depuis septembre 2026',
      action: `<div class="head-actions">
        <button class="btn btn--primary" data-action="coach-open-invite" type="button">${icon('plus', { size: 17 })} Ajouter un joueur</button>
        <button class="btn btn--outline" data-action="coach-write-aga" type="button">${icon('message', { size: 17 })} Écrire à Aga</button>
      </div>`,
    })}

    <div class="stats stats--four">
      <article class="stat">
        <span class="stat__label">Humeur moyenne</span>
        <strong>${formatScore(TEAM_SERIES[TEAM_SERIES.length - 1].mood)}<small>/10</small></strong>
        <small>stable sur les dernières semaines</small>
      </article>
      <article class="stat">
        <span class="stat__label">Récupération</span>
        <strong>${TEAM_SERIES[TEAM_SERIES.length - 1].recovery}<small>%</small></strong>
        <small>+3 points sur une semaine</small>
      </article>
      <article class="stat">
        <span class="stat__label">Bilans remplis</span>
        <strong>${filled}<small>/${team.length}</small></strong>
        <small>${team.length - filled} joueurs sans bilan récent</small>
      </article>
      <article class="stat">
        <span class="stat__label">Joueurs à regarder</span>
        <strong>${watch.length}</strong>
        <small>alertes de suivi</small>
      </article>
    </div>

    <div class="coach-grid coach-grid--wide-left">
      <div>
        <section class="card">
          <header class="card__head">
            <div>
              <h2>Profil 4C de l’équipe</h2>
              <p class="attention-summary">Moyenne /5 · le repère indique la semaine précédente</p>
            </div>
            <span class="pill pill--outline">${formatScore(coachAverageScore({ scores: averages }))}<small>/5</small></span>
          </header>
          ${c4Bars(averages, TEAM_PROFILE.previous)}
        </section>

        <section class="card">
          <header class="card__head">
            <h2>Humeur et récupération</h2>
            <span class="pill pill--outline">8 semaines</span>
          </header>
          ${teamChart(TEAM_SERIES)}
        </section>
      </div>

      <div>
        <section class="card">
          <header class="card__head">
            <div>
              <h2>À regarder</h2>
              <p class="attention-summary">${watch.length} joueurs</p>
            </div>
            <a class="text-link text-link--small" href="#/entraineur/equipe?filter=watch">Tout voir ${icon('arrowRight', { size: 13 })}</a>
          </header>
          ${
            watch.length
              ? `<ul class="task-list">
                  ${watch
                    .map(
                      (player) => `<li>
                        <a class="task ${player.alert ? 'task--alert' : ''}" href="#/entraineur/equipe/${player.id}">
                          ${avatar(playerAsAthlete(player), { size: 'sm' })}
                          <span class="task__copy">
                            <strong>${player.firstName} ${player.lastName}</strong>
                            <small>${escapeHTML(player.alert ?? 'Suivi à prévoir')}</small>
                          </span>
                          ${player.mood != null ? `<span class="task__spark">H ${player.mood}</span>` : ''}
                          <span class="task__dot ${player.status === 'missing' ? 'task__dot--warn' : 'task__dot--alert'}"></span>
                          ${icon('chevronRight', { size: 17 })}
                        </a>
                      </li>`,
                    )
                    .join('')}
                </ul>`
              : `<div class="empty empty--light empty--inline"><span class="empty__icon">${icon('check', { size: 20 })}</span><p class="empty__title">Tout est à jour</p></div>`
          }
        </section>

        <section class="card card--navy">
          <header class="card__head card__head--onnavy">
            <h2>Votre suivi avec Aga</h2>
            ${icon('message', { size: 18 })}
          </header>
          ${
            nextSession
              ? `<p class="followup__next"><span>Prochaine séance</span><strong>${nextSession.date}</strong><small>${nextSession.mode}</small></p>`
              : ''
          }
          ${
            shared.length
              ? `<ul class="followup__list">
                  ${shared
                    .map(
                      (resource) => `<li><span class="tag">${resource.kind}</span><span>${escapeHTML(resource.title)}</span></li>`,
                    )
                    .join('')}
                </ul>`
              : ''
          }
          <a class="btn btn--onnavy btn--small" href="#/entraineur/suivi">Ouvrir le suivi ${icon('arrowRight', { size: 15 })}</a>
        </section>

        <section class="card card--muted">
          <header class="card__head">
            <h2>${MATCH_STATS_PHASE2.title}</h2>
            <span class="pill pill--soon">Phase 2</span>
          </header>
          <p class="muted-cell">${MATCH_STATS_PHASE2.text}</p>
        </section>
      </div>
    </div>
  `;

  return coachShell('dashboard', content);
}

/* ---------------------------- Mon équipe --------------------------- */

const FILTERS = [
  { key: 'all', label: 'Tous' },
  { key: 'watch', label: 'À regarder' },
  { key: 'missing', label: 'Bilan manquant' },
  { key: 'invited', label: 'Invitations' },
];

export function entraineurTeamView({ state, filter = 'all' }) {
  const coach = state.coach ?? {};
  const team = coach.team ?? [];
  const rows =
    filter === 'all'
      ? team
      : filter === 'watch'
        ? team.filter((player) => player.status === 'watch' || player.status === 'missing')
        : team.filter((player) => player.status === filter);

  const content = `
    ${pageHead({
      eyebrow: `Mon équipe · ${team.length} joueurs`,
      title: 'Mon équipe',
      subtitle: 'U17 · Football — RCS Brainois · vous consultez les fiches, Aga gère le suivi individuel',
      action: `<button class="btn btn--primary" data-action="coach-open-invite" type="button">${icon('plus', { size: 17 })} Ajouter un joueur</button>`,
    })}

    <div class="filter-chips" role="group" aria-label="Filtrer les joueurs">
      ${FILTERS.map(
        (item) => `<button class="filter-chip ${filter === item.key ? 'is-active' : ''}" data-action="coach-filter" data-filter="${item.key}" type="button" aria-pressed="${filter === item.key}">${item.label}</button>`,
      ).join('')}
    </div>

    ${
      coach.inviteOpen
        ? `<section class="card invite-card">
            <header class="card__head">
              <div>
                <h2>Ajouter un joueur</h2>
                <p class="attention-summary">Le joueur reçoit une invitation et rejoint l’espace sportif.</p>
              </div>
              <button class="icon-btn" data-action="coach-close-invite" type="button" aria-label="Fermer le formulaire">${icon('close', { size: 18 })}</button>
            </header>
            <form class="invite-form" data-invite-form novalidate>
              <label class="field">
                <span class="field__label">Prénom</span>
                <input class="field__input" name="firstName" type="text" required maxlength="40" autocomplete="given-name" />
              </label>
              <label class="field">
                <span class="field__label">Nom</span>
                <input class="field__input" name="lastName" type="text" maxlength="40" autocomplete="family-name" />
              </label>
              <label class="field invite-form__wide">
                <span class="field__label">E-mail du joueur ou d’un parent</span>
                <input class="field__input" name="email" type="email" required maxlength="120" autocomplete="email" />
              </label>
              <p class="inline-error" data-invite-error hidden></p>
              <div class="invite-form__actions">
                <button class="btn btn--primary" type="submit">${icon('send', { size: 17 })} Envoyer l’invitation</button>
                <button class="btn btn--ghost" data-action="coach-close-invite" type="button">Annuler</button>
              </div>
            </form>
          </section>`
        : ''
    }

    <section class="card card--flush">
      <div class="team-table" role="table" aria-label="Joueurs de l’équipe">
        <div class="team-table__head" role="row">
          <span role="columnheader">Joueur</span>
          <span role="columnheader">Humeur</span>
          <span role="columnheader">Énergie</span>
          <span role="columnheader">Calme</span>
          <span role="columnheader">Combi.</span>
          <span role="columnheader">Conc.</span>
          <span role="columnheader">Conf.</span>
          <span role="columnheader">Dernier bilan</span>
          <span role="columnheader">Statut</span>
          <span class="sr-only">Ouvrir</span>
        </div>
        ${
          rows.length
            ? rows
                .map(
                  (player) => `<a class="team-row" role="row" href="#/entraineur/equipe/${player.id}" aria-label="${escapeHTML(`${player.firstName} ${player.lastName}, ${player.status === 'ok' ? 'à jour' : player.alert ?? 'suivi à prévoir'}, ouvrir la fiche`)}">
                    <span class="team-row__who" role="cell">
                      ${avatar(playerAsAthlete(player), { size: 'sm' })}
                      <span><strong>${player.firstName} ${player.lastName}</strong><small>${player.status === 'invited' ? 'Invitation en attente' : 'U17 · Football'}</small></span>
                    </span>
                    <span role="cell">${player.mood != null ? `${player.mood}<small>/10</small>` : '<small>—</small>'}</span>
                    <span role="cell">${player.energy != null ? `${player.energy}<small>%</small>` : '<small>—</small>'}</span>
                    <span role="cell">${player.c4 ? formatScore(player.c4.calme) : '<small>—</small>'}</span>
                    <span role="cell">${player.c4 ? formatScore(player.c4.combativite) : '<small>—</small>'}</span>
                    <span role="cell">${player.c4 ? formatScore(player.c4.concentration) : '<small>—</small>'}</span>
                    <span role="cell">${player.c4 ? formatScore(player.c4.confiance) : '<small>—</small>'}</span>
                    <span role="cell">${lastBilanText(player)}</span>
                    <span role="cell">${playerStatusChip(player.status)}</span>
                    <span class="team-row__chev" role="cell">${icon('chevronRight', { size: 17 })}</span>
                  </a>`,
                )
                .join('')
            : `<p class="empty empty--light empty--inline"><span class="empty__title">Aucun joueur dans ce filtre.</span></p>`
        }
      </div>
    </section>

    <p class="coach-note">${icon('info', { size: 15 })}<span>Fiches en lecture seule pour le coach. Léa et Malik font partie de l’équipe pour relier les espaces ; leurs données viennent de l’espace sportif.</span></p>
  `;

  return coachShell('equipe', content);
}

/* -------------------------- Fiche joueur --------------------------- */

export function entraineurPlayerView({ state, playerId }) {
  const coach = state.coach ?? {};
  const player = (coach.team ?? []).find((item) => item.id === playerId);
  if (!player) return null;

  const linked = player.linkedAthlete ? state.athletes[player.linkedAthlete] : null;
  const profile = linked?.profile ?? null;
  const scores = profile?.scores ?? player.c4;
  const checkins = linked?.checkins ?? [];

  const content = `
    <p class="breadcrumb"><a href="#/entraineur/equipe">Mon équipe</a> · ${player.firstName} ${player.lastName}</p>
    ${pageHead({
      eyebrow: 'Fiche joueur · lecture seule',
      title: `${player.firstName} ${player.lastName}`,
      subtitle: `U17 · Football${linked ? ` · ${linked.sport}` : ''}${player.email ? ` · ${player.email}` : ''}`,
      action: playerStatusChip(player.status),
    })}

    <div class="coach-grid coach-grid--wide-left">
      <div>
        <section class="card">
          <header class="card__head">
            <h2>Profil 4C</h2>
            <span class="pill pill--outline">${scores ? `${formatScore(Object.values(scores).reduce((a, b) => a + b, 0) / 4)}/5` : 'En attente'}</span>
          </header>
          ${
            scores
              ? c4Bars(scores, null)
              : `<div class="empty empty--light empty--inline"><span class="empty__icon">${icon('info', { size: 20 })}</span><p class="empty__title">Profil pas encore disponible</p><p class="empty__text">${player.status === 'invited' ? 'Invitation envoyée — le joueur n’a pas encore rejoint.' : 'Le test 4C sportif sera proposé par Aga.'}</p></div>`
          }
        </section>

        <section class="card">
          <header class="card__head">
            <h2>Derniers bilans</h2>
            <span class="pill pill--outline">${checkins.length ? `${checkins.length} bilans` : 'Aucun'}</span>
          </header>
          ${
            checkins.length
              ? `<ul class="bilan-list">
                  ${[...checkins]
                    .sort((a, b) => b.date.localeCompare(a.date))
                    .slice(0, 5)
                    .map(
                      (checkin) => `<li class="bilan-row">
                        <span class="bilan-row__date">${formatDate(checkin.date, { day: 'numeric', month: 'short' })}</span>
                        <span class="bilan-row__values">Humeur ${checkin.mood}/10 · Énergie ${checkin.energy}/10 · Sommeil ${checkin.sleep}/10</span>
                        <span class="bilan-row__word">${checkin.word ? `« ${escapeHTML(checkin.word)} »` : '<span class="bilan-row__word--empty">—</span>'}</span>
                      </li>`,
                    )
                    .join('')}
                </ul>`
              : `<p class="muted-cell">${player.alert ?? 'Aucun bilan récent. Aga peut relancer le joueur depuis son espace.'}</p>`
          }
        </section>
      </div>

      <div>
        <section class="card">
          <header class="card__head"><h2>Repères</h2></header>
          <ul class="context-list">
            <li><span>Humeur</span><strong>${player.mood != null ? `${player.mood}/10` : '—'}</strong></li>
            <li><span>Énergie</span><strong>${player.energy != null ? `${player.energy}%` : '—'}</strong></li>
            <li><span>Dernier bilan</span><strong>${lastBilanText(player)}</strong></li>
            <li><span>Statut</span><strong>${player.status === 'ok' ? 'À jour' : player.status === 'invited' ? 'Invitation envoyée' : 'À regarder'}</strong></li>
          </ul>
        </section>

        <section class="card card--navy">
          <header class="card__head card__head--onnavy"><h2>Lecture seule</h2>${icon('lock', { size: 17 })}</header>
          <p class="muted-cell">Le coach consulte la fiche du joueur. Le suivi individuel, les tests et les échanges restent pilotés par Aga.</p>
          <button class="btn btn--onnavy btn--small" data-action="coach-write-aga" type="button">Écrire à Aga ${icon('arrowRight', { size: 15 })}</button>
        </section>
      </div>
    </div>
  `;

  return coachShell('equipe', content);
}

/* --------------------------- Suivi avec Aga ------------------------ */

function coachEvolution(profile, first) {
  return DIMENSIONS.map((dimension) => {
    const now = profile?.[dimension.key];
    const before = first?.[dimension.key];
    const delta = now != null && before != null ? Math.round((now - before) * 10) / 10 : null;
    return `<div class="evolution-row">
      <span class="evolution-row__name">${dimension.name}</span>
      <span class="evolution-row__values">${before != null ? formatScore(before) : '—'} <span aria-hidden="true">→</span> ${now != null ? formatScore(now) : '—'}</span>
      <span class="evolution-row__delta ${delta > 0 ? 'is-up' : delta < 0 ? 'is-down' : ''}">${delta != null ? `${delta > 0 ? '+' : ''}${formatScore(delta)}` : '—'}</span>
    </div>`;
  }).join('');
}

export function entraineurFollowUpView({ state }) {
  const coach = state.coach ?? {};
  const profile = coach.profile ?? COACH_PROFILE_THOMAS.now;
  const resources = coach.resources ?? [];
  const messages = coach.messages ?? [];

  const content = `
    ${pageHead({
      eyebrow: 'Suivi avec Aga',
      title: 'Votre accompagnement',
      subtitle: 'Séances, ressources partagées et messages — tout au même endroit.',
      action: `<button class="btn btn--primary" data-action="coach-focus-message" type="button">${icon('message', { size: 17 })} Écrire à Aga</button>`,
    })}

    <section class="card">
      <header class="card__head">
        <div>
          <h2>Votre profil 4C</h2>
          <p class="attention-summary">Premier test (septembre) → aujourd’hui</p>
        </div>
        <a class="text-link text-link--small" href="#/entraineur/profil">Voir le détail ${icon('arrowRight', { size: 13 })}</a>
      </header>
      <div class="evolution">${coachEvolution(profile, coach.firstProfile)}</div>
    </section>

    <div class="coach-grid coach-grid--wide-left">
      <div>
        <section class="card">
          <header class="card__head"><h2>Séances</h2><span class="pill pill--outline">${COACH_SESSIONS.past.length + COACH_SESSIONS.upcoming.length}</span></header>
          <ul class="session-history">
            ${COACH_SESSIONS.upcoming
              .map(
                (session) => `<li class="session-card session-card--next">
                  <div class="session-card__head"><strong>${session.date}</strong><span class="status status--info"><span class="status__dot"></span>À venir</span></div>
                  <p>${session.title} · ${session.mode}</p>
                  <small>${session.nextSteps}</small>
                </li>`,
              )
              .join('')}
            ${COACH_SESSIONS.past
              .map(
                (session) => `<li class="session-card">
                  <div class="session-card__head"><strong>${session.date}</strong></div>
                  <p>${session.title}</p>
                  <small>${session.summary}</small>
                  <em class="session-next">${session.nextSteps}</em>
                </li>`,
              )
              .join('')}
          </ul>
        </section>

        <section class="card">
          <header class="card__head"><h2>Ressources partagées par Aga</h2></header>
          <ul class="resource-list">
            ${resources
              .map(
                (resource) => `<li class="resource-row">
                  <span class="resource-row__icon">${icon(
                    resource.kind === 'Vidéo' ? 'video' : resource.kind === 'Test' ? 'clipboard' : resource.kind === 'Routine' ? 'layers' : 'wind',
                    { size: 19 },
                  )}</span>
                  <span class="resource-row__copy">
                    <strong class="resource-row__title">${escapeHTML(resource.title)}</strong>
                    <small class="resource-row__meta">${resource.kind} · ${resource.meta}</small>
                  </span>
                  ${
                    resource.status === 'done'
                      ? '<span class="status status--success"><span class="status__dot"></span>Terminé</span>'
                      : resource.status === 'new'
                        ? `<button class="btn btn--soft btn--small" data-action="coach-resource-done" data-resource="${resource.id}" type="button">Marquer comme vu</button>`
                        : `<button class="btn btn--ghost btn--small" data-action="coach-resource-done" data-resource="${resource.id}" type="button">Terminer</button>`
                  }
                </li>`,
              )
              .join('')}
          </ul>
        </section>
      </div>

      <div>
        <section class="card">
          <header class="card__head"><h2>Messages avec Aga</h2>${icon('message', { size: 18 })}</header>
          <ul class="thread">
            ${messages
              .map(
                (message) => `<li class="thread__item thread__item--${message.from}">
                  <span class="thread__who">${message.from === 'aga' ? 'Aga' : 'Vous'}</span>
                  <p class="thread__text">${escapeHTML(message.text)}</p>
                  <small class="thread__date">${message.date}</small>
                </li>`,
              )
              .join('')}
          </ul>
          <form class="thread-form" data-coach-message novalidate>
            <label class="field">
              <span class="field__label">Votre message à Aga</span>
              <textarea class="field__input field__input--area" name="message" rows="3" maxlength="800" required placeholder="Ex. : je teste la routine d’avant-match samedi."></textarea>
            </label>
            <button class="btn btn--primary" type="submit">${icon('send', { size: 17 })} Envoyer</button>
          </form>
        </section>
      </div>
    </div>
  `;

  return coachShell('suivi', content);
}

/* ----------------------------- Test 4C ----------------------------- */

function scaleLine() {
  return `<div class="scale-line" aria-hidden="true">
    ${SCALE.map(
      (step) => `<span class="scale-line__item"><b>${step.value}</b><i>${step.label}</i></span>`,
    ).join('')}
  </div>`;
}

export function coachTestIntroView({ state }) {
  const coach = state.coach ?? {};
  const test = coach.test;
  const inProgress = test?.status === 'in_progress';
  const answered = inProgress ? Object.keys(test.answers).length : 0;
  const hasOwn = coach.profile?.sample === false;

  const content = `
    <div class="test-page">
      <header class="flowbar">
        <a class="flowbar__back" href="#/entraineur" aria-label="Revenir au tableau de bord">${icon('back', { size: 22 })}</a>
        <span class="flowbar__title">Profil 4C coach</span>
        <span class="flowbar__right">2 min</span>
      </header>

      <div class="intro">
        <p class="eyebrow">Questionnaire 4C · espace coach</p>
        <h1 class="display display--xl" id="view-title">Comment fonctionnez-vous en tant que coach&nbsp;?</h1>
        <p class="intro__lede">${COACH_LEDE}</p>

        <div class="intro__scale">
          <p class="eyebrow">L’échelle</p>
          ${scaleLine()}
        </div>

        <ul class="checklist">
          ${COACH_INTRO_ARGUMENTS.map(
            (argument, index) =>
              `<li>${icon(index === 0 ? 'check' : index === 1 ? 'layers' : 'lock', { size: 15 })}<span>${argument}</span></li>`,
          ).join('')}
        </ul>

        ${inProgress ? `<div class="resume-banner"><p>Vous avez déjà commencé : <strong>${answered} réponse${answered > 1 ? 's' : ''} enregistrée${answered > 1 ? 's' : ''}</strong>.</p></div>` : ''}

        <button class="btn btn--primary btn--block btn--lg" data-action="coach-test-start" type="button">
          ${inProgress ? 'Reprendre le test' : 'Commencer'} ${icon('arrowRight', { size: 19 })}
        </button>

        <a class="text-link text-link--center" href="#/entraineur/resultat?exemple=1">Voir un exemple de résultat</a>

        <p class="fineprint">Version de travail du référentiel O’MIND coach, à valider avec Aga avant publication. Aucune donnée personnelle n’est transmise dans cette démo.</p>
      </div>
    </div>
  `;
  return content;
}

export function coachTestQuestionView({ test }) {
  const questionId = test.order[test.index];
  const total = test.order.length;
  const statement = COACH_STATEMENTS_BY_ID[questionId];
  const selected = test.answers[questionId];
  const hasAnswer = selected != null;

  return `<div class="quiz" data-question="${questionId}">
      <header class="flowbar flowbar--quiz">
        <button class="flowbar__back" data-action="coach-test-prev" type="button" aria-label="Affirmation précédente">${icon('back', { size: 22 })}</button>
        <span class="flowbar__title">Profil 4C coach</span>
        <span class="flowbar__right">${test.index + 1} sur ${total}</span>
      </header>

      <div class="quiz__progress">
        <div class="progressline" role="progressbar" aria-label="Progression du questionnaire" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${test.index + 1}">
          <span style="width:${((test.index + 1) / total) * 100}%"></span>
        </div>
      </div>

      <div class="quiz__body">
        <p class="quiz__count">Affirmation ${String(test.index + 1).padStart(2, '0')} / ${total}</p>
        <h1 class="quiz__question" id="question-title" tabindex="-1">${statement.text}</h1>

        <div class="answers" role="radiogroup" aria-labelledby="question-title" data-answers>
          ${SCALE.map((step, stepIndex) => {
            const isSelected = selected === step.value;
            const tabIndex = isSelected || (selected == null && stepIndex === 0) ? 0 : -1;
            return `<button class="answer ${isSelected ? 'is-selected' : ''}" type="button" role="radio" aria-checked="${isSelected}" tabindex="${tabIndex}" data-action="coach-test-answer" data-value="${step.value}">
              <span class="answer__label">${step.label}</span>
              <span class="answer__radio" aria-hidden="true"></span>
            </button>`;
          }).join('')}
        </div>
      </div>

      <div class="quiz__footer">
        <p class="quiz__hint">${hasAnswer ? 'Réponse enregistrée. Le test avance automatiquement.' : 'Choisissez une réponse pour continuer.'}</p>
        <button class="btn btn--outline btn--block" data-action="coach-test-prev" type="button">${icon('back', { size: 17 })} Affirmation précédente</button>
      </div>
    </div>`;
}

/* Le mapping id → affirmation est construit en tête de module. */

/* ---------------------------- Résultat ----------------------------- */

function dimensionReadingBlock({ dimension, text, score, support, explore, pistes, question }) {
  return `<section class="reading-card" aria-labelledby="coach-reading-${dimension.key}">
    <header class="reading-card__head">
      <div>
        <h3 id="coach-reading-${dimension.key}">${dimension.name}</h3>
        <p>${text?.subtitle ?? dimension.subtitle}</p>
      </div>
      <span class="reading-card__score">${formatScore(score)}<small>/5</small></span>
    </header>
    ${
      support.length
        ? `<div class="reading-block">
            <h4>Vos points d’appui</h4>
            <ul class="reading-list">${support.map((row) => `<li>${escapeHTML(row.reading?.support ?? '')}</li>`).join('')}</ul>
          </div>`
        : ''
    }
    ${
      explore.length
        ? `<div class="reading-block">
            <h4>Des situations à explorer</h4>
            <ul class="reading-list reading-list--explore">${explore.map((row) => `<li>${escapeHTML(row.reading?.explore ?? '')}</li>`).join('')}</ul>
          </div>`
        : `<div class="reading-block">
            <h4>Des situations à explorer</h4>
            <p class="muted-cell">Toutes vos réponses sur cette dimension sont des points d’appui.</p>
          </div>`
    }
    <p class="reading-central">${text?.central ?? dimension.definition}</p>
    ${
      pistes.length
        ? `<div class="reading-block">
            <h4>Pistes à explorer</h4>
            <div class="piste-tags">${pistes.map((piste) => `<span class="tag">${piste.label}</span>`).join('')}</div>
          </div>`
        : ''
    }
    <div class="reading-question">
      <p class="eyebrow">Une question pour aller plus loin</p>
      <p>${escapeHTML(question)}</p>
    </div>
  </section>`;
}

export function coachResultView({ state, example = false }) {
  const coach = state.coach ?? {};
  const hasOwn = coach.profile?.sample === false && coach.lastProfile;
  const useOwn = hasOwn && !example;
  const baseProfile = useOwn ? coach.lastProfile : coach.profile ?? COACH_PROFILE_THOMAS.now;
  const scores = useOwn ? baseProfile.scores : baseProfile;
  const isExample = !useOwn;
  const reading = buildCoachReading({
    scores,
    items: useOwn ? baseProfile.items : coach.sampleProfile?.items ?? null,
  });

  return `<div class="result-page">
      <header class="flowbar">
        <a class="flowbar__back" href="#/entraineur" aria-label="Revenir au tableau de bord">${icon('back', { size: 22 })}</a>
        <span class="flowbar__title">Profil 4C coach</span>
        <span class="flowbar__right">${isExample ? 'Exemple' : 'Résultat'}</span>
      </header>

      <section class="result-hero" aria-labelledby="view-title">
        <div class="result-hero__top">
          <p class="eyebrow eyebrow--ice">Auto-évaluation · fonction de coach</p>
          <span class="pill pill--glass">${isExample ? 'Profil d’exemple' : 'Résultat de démo'}</span>
        </div>
        <h1 class="display display--result" id="view-title">Votre profil 4C</h1>
        <p class="result-hero__meta">20 affirmations · ${formatDate((useOwn ? baseProfile.completedAt : coach.profile?.completedAt) ?? new Date().toISOString(), { year: 'numeric' })}</p>
        <div class="scoregrid">
          ${DIMENSIONS.map(
            (dimension) => `<div class="scoregrid__cell">
              <span class="scoregrid__label">${dimension.name}</span>
              <span class="scoregrid__value">${formatScore(scores[dimension.key])}</span>
              <span class="scoregrid__max">/5</span>
            </div>`,
          ).join('')}
        </div>
      </section>

      <p class="reading-reminder">${COACH_RESULT_NOTICE}</p>

      <div class="reading-cards">
        ${reading.dimensions
          .map((dimension) => dimensionReadingBlock(dimension))
          .join('')}
      </div>

      <div class="result-actions result-actions--after-reading">
        <a class="btn btn--primary btn--block" href="#/entraineur/suivi">Échanger avec Aga sur mon profil ${icon('arrowRight', { size: 18 })}</a>
        <a class="btn btn--outline btn--block" href="#/entraineur/profil">Voir mon profil détaillé</a>
      </div>

      <div class="result-foot">
        ${
          isExample
            ? `<button class="text-link" data-action="coach-test-start" type="button">Faire le test pour découvrir mon propre profil ${icon('arrowRight', { size: 14 })}</button>`
            : `<button class="text-link" data-action="coach-retake-test" type="button">Refaire le test ${icon('reset', { size: 14 })}</button>`
        }
        <span class="fineprint">Les quatre dimensions sont révélées ici uniquement. Pendant le test, l’ordre des affirmations reste fixe et leur dimension reste masquée.</span>
      </div>
    </div>`;
}

/* --------------------------- Mon profil 4C ------------------------- */

export function entraineurProfileView({ state }) {
  const coach = state.coach ?? {};
  const profile = coach.profile ?? COACH_PROFILE_THOMAS.now;
  const first = coach.firstProfile ?? COACH_PROFILE_THOMAS.first;
  const hasOwn = coach.profile?.sample === false;
  const resources = (coach.resources ?? []).filter((resource) => resource.kind === 'Test' || resource.kind === 'Exercice' || resource.kind === 'Routine');
  const reading = buildCoachReading({
    scores: profile,
    items: coach.lastProfile?.items ?? coach.sampleProfile?.items ?? null,
  });

  const content = `
    ${pageHead({
      eyebrow: hasOwn ? 'Mon profil 4C' : 'Mon profil 4C · exemple',
      title: 'Mon profil 4C',
      subtitle: 'Votre évolution depuis le premier test et le détail de chaque dimension.',
      action: `<button class="btn btn--primary" data-action="coach-test-start" type="button">${hasOwn ? 'Refaire le test' : 'Faire le test'} ${icon('arrowRight', { size: 17 })}</button>`,
    })}

    <section class="card card--navy">
      <header class="card__head card__head--onnavy"><h2>Votre profil 4C</h2><span class="pill pill--glass">${formatScore(coachAverageScore({ scores: profile }))}/5</span></header>
      <ul class="score-rows">
        ${DIMENSIONS.map(
          (dimension) => `<li>
            <span>${dimension.name}</span>
            <strong>${formatScore(profile[dimension.key])}<small>/5</small></strong>
          </li>`,
        ).join('')}
      </ul>
    </section>

    <section class="card">
      <header class="card__head"><h2>Évolution depuis le premier test</h2><span class="pill pill--outline">sept. 2026 → aujourd’hui</span></header>
      <div class="evolution">${coachEvolution(profile, first)}</div>
    </section>

    <div class="reading-cards">
      ${reading.dimensions
        .map((dimension) =>
          dimensionReadingBlock({
            ...dimension,
            support: dimension.support ?? [],
            explore: dimension.explore ?? [],
          }),
        )
        .join('')}
    </div>

    <section class="card">
      <header class="card__head"><h2>Tests et exercices proposés par Aga</h2></header>
      <ul class="resource-list">
        ${resources
          .map(
            (resource) => `<li class="resource-row">
              <span class="resource-row__icon">${icon(resource.kind === 'Test' ? 'clipboard' : resource.kind === 'Routine' ? 'layers' : 'wind', { size: 19 })}</span>
              <span class="resource-row__copy">
                <strong class="resource-row__title">${escapeHTML(resource.title)}</strong>
                <small class="resource-row__meta">${resource.kind} · ${resource.meta}</small>
              </span>
              ${resource.status === 'done' ? '<span class="status status--success"><span class="status__dot"></span>Terminé</span>' : '<span class="status status--info"><span class="status__dot"></span>À faire</span>'}
            </li>`,
          )
          .join('')}
      </ul>
    </section>
  `;
  return coachShell('profil', content);
}

/* --------------------- Espace Aga : les coachs --------------------- */

export function agaCoachesView({ state }) {
  const coach = state.coach ?? {};
  const coaches = COACHES_LIST;
  const seen = coach.alertsSeen ?? {};
  const content = `
    ${pageHead({
      eyebrow: 'Suivi · coachs',
      title: 'Mes coachs',
      subtitle: 'Trois entraîneurs accompagnés · leur équipe, leur profil et les alertes de suivi.',
      action: `<span class="pill pill--outline">${icon('users', { size: 14 })} ${coaches.length} coachs</span>`,
    })}

    <div class="stats">
      <article class="stat"><span class="stat__label">Coachs suivis</span><strong>${coaches.length}</strong><small>football, hockey, basket</small></article>
      <article class="stat"><span class="stat__label">Joueurs couverts</span><strong>${coaches.reduce((sum, item) => sum + item.playersCount, 0)}</strong><small>via leurs équipes</small></article>
      <article class="stat"><span class="stat__label">Alertes ouvertes</span><strong>${coaches.filter((item) => item.alert && !seen[item.id]).length}</strong><small>à traiter par Aga</small></article>
    </div>

    <div class="coach-cards">
      ${coaches
        .map(
          (item) => `<article class="coach-card">
            <header class="coach-card__head">
              ${avatar({ initials: item.initials, name: item.name, firstName: item.firstName }, { size: 'md' })}
              <div>
                <strong>${item.name}</strong>
                <small>${item.team} · ${item.club}</small>
              </div>
              ${item.alert && !seen[item.id] ? '<span class="status status--warn"><span class="status__dot"></span>Alerte</span>' : '<span class="status status--success"><span class="status__dot"></span>À jour</span>'}
            </header>
            <div class="coach-card__metrics">
              <span><small>Humeur</small><strong>${formatScore(item.mood)}<small>/10</small></strong></span>
              <span><small>Énergie</small><strong>${item.energy}<small>%</small></strong></span>
              <span><small>Profil 4C</small><strong>${formatScore(item.average)}<small>/5</small></strong></span>
              <span><small>Joueurs</small><strong>${item.playersCount}</strong></span>
            </div>
            ${item.alert ? `<p class="coach-card__alert">${icon('bolt', { size: 15 })}<span>${item.alert}</span></p>` : ''}
            <p class="coach-card__session">${icon('calendar', { size: 15 })}<span>Prochaine séance : ${item.nextSession}</span></p>
            <div class="coach-card__actions">
              <a class="btn btn--outline btn--small" href="#/coach">Voir son espace</a>
              ${item.isDemoAccount ? '<a class="btn btn--primary btn--small" href="#/entraineur">Ouvrir le tableau de bord</a>' : ''}
            </div>
          </article>`,
        )
        .join('')}
    </div>

    <p class="coach-note">${icon('info', { size: 15 })}<span>Données fictives. Thomas est le compte de démonstration relié à l’espace coach ; Claire et Julien illustrent d’autres équipes.</span></p>
  `;
  return shell({ active: 'coaches', content });
}

