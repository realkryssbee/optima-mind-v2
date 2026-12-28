/**
 * O'MIND Coach — espace coach, modèle 5C.
 * Routes : #/entraineur, #/entraineur/bilan, #/entraineur/profil,
 *          #/entraineur/parcours, #/entraineur/equipe, #/entraineur/resultats
 */

import { icon } from '../ui/icons.js?v=30';
import { avatar, emptyState } from '../ui/components.js?v=30';
import { escapeHTML } from '../utils.js?v=30';
import { pageHead, shell } from './coach.js?v=30';
import { radar5c } from '../ui/radar5c.js?v=30';
import {
  COACH5C_DIMENSIONS,
  COACH5C_ITEMS,
  COACH5C_ORDER,
  COACH5C_REFERENCES,
  COACH5C_REFERENCE_NOTES,
} from '../coach5c-content.js?v=30';
import {
  COACH5C_NA,
  COACH5C_SCALE,
  COACH5C_INSUFFICIENT,
  deltaByDimension,
  formatScore5c,
  getItem,
  orderedDimensions,
  strengthsAndAxes,
} from '../scoring-5c.js?v=30';
import { COACH5C_TEXTS } from '../coach5c-data.js?v=30';
import { TEAM_PROFILE } from '../coach-data.js?v=30';
import {
  attendanceInvite,
  attendanceStat,
  connexionsContent,
  twizzitDemoPill,
  upcomingCard,
} from '../ui/twizzit.js?v=30';

const NAV = [
  { key: 'dashboard', href: '#/entraineur', label: 'Tableau de bord', short: 'Accueil', icon: 'home', mobile: 1 },
  { key: 'profil', href: '#/entraineur/profil', label: 'Mon profil 5C', short: 'Profil 5C', icon: 'chart', mobile: 2 },
  { key: 'parcours', href: '#/entraineur/parcours', label: 'Mon parcours', short: 'Parcours', icon: 'layers', mobile: 3 },
  { key: 'equipe', href: '#/entraineur/equipe', label: 'Mon équipe', short: 'Équipe', icon: 'users', mobile: 4 },
  { key: 'messages', href: '#/entraineur/messages', label: 'Messages', short: 'Messages', icon: 'message', more: true, badge: 'coach' },
  { key: 'resultats', href: '#/entraineur/resultats', label: 'Résultats', icon: 'target', more: true },
  { key: 'connexions', href: '#/entraineur/connexions', label: 'Connexions', icon: 'share', more: true },
];

export function coach5cShell(active, content) {
  return shell({
    active,
    content,
    title: 'Espace coach',
    nav: NAV,
    switchHref: '#/coach',
    switchLabel: 'Espace Aga',
    navLabel: 'Navigation de l’espace coach',
    persona: 'coach',
  });
}

/* ------------------------------ Utilitaires ----------------------------- */

function frDate(value, options = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-BE', options);
}

function levelPill(level) {
  if (!level) return '<span class="level level--outline">Score non calculé</span>';
  return `<span class="level level--${level.tone}">${level.short}</span>`;
}

function deltaLabel(value) {
  if (value == null || Number.isNaN(value)) return '<span class="delta delta--none">—</span>';
  const rounded = Math.round(value * 10) / 10;
  if (rounded === 0) return '<span class="delta delta--none">stable</span>';
  const sign = rounded > 0 ? '+' : '−';
  const tone = rounded > 0 ? 'up' : 'down';
  return `<span class="delta delta--${tone}">${sign}${formatScore5c(Math.abs(rounded))}</span>`;
}

function assessmentTypeLabel(type) {
  return type === 'followup' ? 'Bilan de suivi' : 'Bilan initial';
}

function dimEntries(assessment) {
  if (!assessment) return COACH5C_DIMENSIONS.map(() => ({ score: null }));
  return orderedDimensions(assessment.result);
}

/* ------------------------------ Tableau de bord ------------------------- */

export function dashboard5c({ state }) {
  const data = state.coach5c;
  const coach = data.coaches[data.activeCoachId];
  const last = coach.assessments
    .filter((row) => row.status === 'completed')
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const previous = coach.assessments
    .filter((row) => row.status === 'completed' && row.id !== last?.id)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
  const deltas = deltaByDimension(last?.result, previous?.result);
  const objective = coach.objective;
  const objectiveItem = objective ? getItem(objective.itemId) : null;
  const lastJournal = coach.journal[0];
  const nextSession = coach.sessions?.upcoming?.[0];
  const activeAssignments = coach.assignments.filter((row) => row.status === 'active');
  const lastMessage = [...coach.messages].sort((a, b) => b.date.localeCompare(a.date))[0];
  const summary = coach.team?.summary ?? { players: 0, mood: null, recovery: null };
  const results = coach.team?.results;

  const greeting = coach.profile.firstName;
  const accompanied = coach.activatedAt
    ? `Accompagné par Aga depuis ${frDate(coach.activatedAt, { month: 'long', year: 'numeric' })}`
    : coach.request?.status === 'pending'
      ? 'Demande d’accompagnement envoyée à Aga'
      : 'Bilan 5C à réaliser';

  const content = `
    ${pageHead({
      eyebrow: `Tableau de bord, ${new Date().toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' })}`,
      title: `Bonjour ${greeting}`,
      subtitle: `${coach.profile.team}, ${coach.profile.club}, ${summary.players} joueurs, ${accompanied}`,
      action: `<div class="head-actions">
        <button class="btn btn--outline" data-action="coach5c-write-aga" type="button">${icon('message', { size: 17 })} Écrire à Aga</button>
        <a class="btn btn--primary" href="#/entraineur/bilan">${icon('clipboard', { size: 17 })} ${last ? 'Refaire mon bilan' : 'Faire mon bilan 5C'}</a>
      </div>`,
    })}

    <div class="coach-rows">
      <section class="coach-row">
        <article class="card card--tall">
          <header class="card__head">
            <div>
              <h2>Mon profil 5C</h2>
              <p class="attention-summary">${last ? `${assessmentTypeLabel(last.type)}, ${frDate(last.date)}` : 'Aucun bilan terminé'}</p>
            </div>
            <a class="text-link text-link--small" href="#/entraineur/profil">Voir le détail</a>
          </header>
          ${
            last
              ? `<div class="profile-mini">
                  ${radar5c({ current: dimEntries(last), previous: previous ? dimEntries(previous) : null })}
                  <ul class="dim-list">
                    ${ordEntryRows(last, deltas)}
                  </ul>
                </div>`
              : `<div data-tour="dashboard-empty">${emptyState({
                  iconName: 'clipboard',
                  title: 'Votre bilan 5C n’est pas encore réalisé',
                  text: '27 affirmations, environ 8 minutes. Il permet à Aga d’ajuster votre accompagnement.',
                  action: '<a class="btn btn--primary btn--small" href="#/entraineur/bilan">Commencer mon bilan</a>',
                })}</div>`
          }
        </article>

        <article class="card card--tall" data-tour="dashboard-objective">
          <header class="card__head">
            <div>
              <h2>Mon objectif en cours</h2>
              <p class="attention-summary">${objective ? `Choisi par vous le ${frDate(objective.exchangeDate ?? objective.createdAt, { day: 'numeric', month: 'long' })}, après votre échange avec Aga` : 'Aucun objectif actif'}</p>
            </div>
            <a class="text-link text-link--small" href="#/entraineur/parcours">Mon parcours</a>
          </header>
          ${
            objective
              ? `<div class="objective-summary">
                  <p class="objective-summary__title">${escapeHTML(objective.title)}</p>
                  <p class="objective-summary__item">${objectiveItem ? `${escapeHTML(objectiveItem.title)}` : ''}</p>
                  ${objective.actions?.length ? `<ul class="objective-actions__list">${objective.actions.map((action) => `<li>${escapeHTML(action)}</li>`).join('')}</ul>` : ''}
                  <div class="journey journey--mini" aria-hidden="true">
                    ${objective.steps
                      .map(
                        (step, index) =>
                          `<span class="journey__step ${index < objective.step ? 'is-done' : ''} ${index === objective.step ? 'is-current' : ''}">${index + 1}</span>`,
                      )
                      .join('<span class="journey__link"></span>')}
                  </div>
                  ${
                    lastJournal
                      ? `<div class="last-entry">
                          <p class="eyebrow">Dernière entrée de journal</p>
                          <p class="last-entry__date">${frDate(lastJournal.date, { day: 'numeric', month: 'long' })}</p>
                          <p class="last-entry__text">${escapeHTML(lastJournal.observations || lastJournal.successes || '—')}</p>
                        </div>`
                      : ''
                  }
                  <div class="objective-summary__actions">
                    <a class="btn btn--outline btn--small" href="#/entraineur/parcours?focus=journal" data-tour="dashboard-journal">Écrire dans mon journal</a>
                    <button class="btn btn--ghost btn--small" data-action="coach5c-plan-open" type="button">Modifier mon objectif</button>
                  </div>
                </div>`
              : emptyState({
                  iconName: 'target',
                  title: 'Pas encore d’objectif',
                  text: 'Vous choisissez votre point de travail avec Aga, lors de votre échange. Ses pistes vous aident à le préparer.',
                  action: coach.pistes
                    ? '<button class="btn btn--primary btn--small" data-action="coach5c-plan-open" type="button">Choisir mon point de travail</button>'
                    : '<a class="btn btn--ghost btn--small" href="#/entraineur/parcours">Voir mon parcours</a>',
                })
          }
        </article>
      </section>

      ${pistesCard(coach)}

      <section class="coach-row">
        <article class="card">
          <header class="card__head">
            <div>
              <h2>Mon équipe</h2>
              <p class="attention-summary">${summary.players} joueurs, lecture seule</p>
            </div>
            <a class="text-link text-link--small" href="#/entraineur/equipe">Voir l’équipe</a>
          </header>
          <div class="stats stats--compact stats--team">
            <article class="stat"><span class="stat__label">Humeur moyenne</span><strong>${summary.mood != null ? formatScore5c(summary.mood) : '—'}<small>/10</small></strong></article>
            <article class="stat"><span class="stat__label">Récupération</span><strong>${summary.recovery != null ? summary.recovery : '—'}<small>%</small></strong></article>
            ${attendanceStat({ state, coachId: data.activeCoachId })}
            <article class="stat"><span class="stat__label">Bilans joueurs</span><strong>${summary.players > 0 ? Math.max(summary.players - 3, 0) : 0}<small>/${summary.players}</small></strong></article>
            <article class="stat"><span class="stat__label">Joueurs à regarder</span><strong>3</strong></article>
          </div>
          ${attendanceInvite({ state, coachId: data.activeCoachId })}
          <div class="team-c4">${c4Bars(TEAM_PROFILE.now, TEAM_PROFILE.previous)}</div>
        </article>

        <div class="coach-stack">
        <article class="card">
          <header class="card__head">
            <div>
              <h2>Résultats</h2>
              <p class="attention-summary">${results ? results.ranking : 'Aucun résultat importé'}</p>
            </div>
            <a class="text-link text-link--small" href="#/entraineur/resultats">Voir</a>
          </header>
          ${
            results
              ? `<ul class="match-strip" aria-label="Cinq derniers matchs">
                  ${results.matches
                    .map(
                      (match) => `<li class="match match--${match.result.toLowerCase()}">
                        <span class="match__result">${match.result}</span>
                        <span class="match__score">${match.score}</span>
                        <span class="match__opponent">${escapeHTML(match.opponent)}</span>
                      </li>`,
                    )
                    .join('')}
                </ul>
                <p class="fineprint">${escapeHTML(results.phaseNote)}</p>`
              : `<p class="muted-cell">Les résultats sportifs seront importés en Phase 2.</p>`
          }
        </article>
        ${upcomingCard({ state, coachId: data.activeCoachId })}
        </div>
      </section>

      <section class="coach-row coach-row--single">
        <article class="card card--navy">
          <header class="card__head card__head--onnavy">
            <h2>Votre suivi avec Aga</h2>
            ${icon('message', { size: 18 })}
          </header>
          <div class="followup-grid">
            <div>
              <p class="eyebrow eyebrow--ice">Prochaine séance</p>
              <p class="followup-next">${nextSession ? escapeHTML(nextSession.date) : 'À planifier'}</p>
              <p class="followup-meta">${nextSession ? `${escapeHTML(nextSession.mode)}` : ''}</p>
            </div>
            <div>
              <p class="eyebrow eyebrow--ice">Ressources attribuées</p>
              ${
                activeAssignments.length
                  ? `<ul class="followup-list">${activeAssignments
                      .map((assignment) => {
                        const resource = data.resources.find((row) => row.id === assignment.resourceId);
                        return `<li>${escapeHTML(resource?.title ?? assignment.resourceId)}</li>`;
                      })
                      .join('')}</ul>`
                  : '<p class="followup-meta">Aucune ressource active.</p>'
              }
            </div>
            <div>
              <p class="eyebrow eyebrow--ice">Dernier message</p>
              <p class="followup-meta">${lastMessage ? `${lastMessage.from === 'aga' ? 'Aga' : 'Vous'}, ${escapeHTML(lastMessage.text).slice(0, 160)}${lastMessage.text.length > 160 ? '…' : ''}` : 'Aucun message.'}</p>
            </div>
          </div>
          <a class="btn btn--onnavy btn--small" href="#/entraineur/parcours">Ouvrir mon parcours</a>
          <a class="btn btn--onnavy btn--small" href="#/entraineur/aga">Voir le profil d’Aga</a>
        </article>
      </section>
    </div>
    ${coachPlanMarkup(coach, state)}
  `;

  return coach5cShell('dashboard', content);
}

/* Pistes d’Aga et point de travail choisi par le coach */

function pistesCard(coach) {
  const pistes = coach.pistes;
  if (!pistes || !pistes.itemIds?.length) return '';
  const items = pistes.itemIds.map((id) => getItem(id)).filter(Boolean);
  const firstName = escapeHTML(coach.profile.firstName);
  return `<section class="coach-row coach-row--single">
      <article class="card" data-tour="pistes-aga">
        <header class="card__head">
          <div>
            <h2>Les pistes d’Aga</h2>
            <p class="attention-summary">Proposées le ${frDate(pistes.date)} pour préparer votre échange.</p>
          </div>
        </header>
        <ul class="pistes-list">
          ${items
            .map(
              (item) => `<li><strong>${escapeHTML(item.title)}</strong><span>${escapeHTML(item.affirmation)}</span></li>`,
            )
            .join('')}
        </ul>
        ${pistes.message ? `<p class="pistes-message">« ${escapeHTML(pistes.message)} »</p>` : ''}
        ${pistes.question ? `<p class="pistes-question"><span class="eyebrow">La question d’Aga</span>${escapeHTML(pistes.question)}</p>` : ''}
        ${
          coach.objective
            ? `<button class="btn btn--ghost btn--small" data-action="coach5c-plan-open" type="button">Modifier mon objectif</button>`
            : `<button class="btn btn--primary" data-action="coach5c-plan-open" type="button">Choisir mon point de travail</button>`
        }
        <p class="fineprint">${firstName}, vous gardez la main. Aga vous suit et vous encourage.</p>
      </article>
    </section>`;
}

function coachPlanMarkup(coach, state) {
  return state.coach5c?.ui?.planOpen === coach.profile.id ? coachPlanModal(coach) : '';
}

function coachPlanModal(coach) {
  const objective = coach.objective;
  const firstName = escapeHTML(coach.profile.firstName);
  const pistesIds = coach.pistes?.itemIds ?? [];
  const pisteItems = pistesIds.map((id) => getItem(id)).filter(Boolean);
  const otherItems = COACH5C_ITEMS.filter((item) => !pistesIds.includes(item.id));
  const option = (item) =>
    `<option value="${item.id}" ${objective?.itemId === item.id ? 'selected' : !objective && item.id === pistesIds[0] ? 'selected' : ''}>${escapeHTML(item.title)}</option>`;
  return `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div class="modal__panel">
      <header class="modal__head">
        <div>
          <h2 id="modal-title">Mon point de travail</h2>
          <p class="modal__subtitle">${firstName}, vous choisissez ce que vous voulez travailler. Aga vous suit et vous accompagne.</p>
        </div>
        <button class="icon-btn" data-action="coach5c-plan-close" type="button" aria-label="Fermer">${icon('close', { size: 18 })}</button>
      </header>
      <form class="form-stack" data-coach5c-coach-objective novalidate>
        <label class="field">
          <span class="field__label">L’affirmation choisie</span>
          <select class="field__input" name="itemId" required>
            ${pisteItems.length ? `<optgroup label="Les pistes d’Aga">${pisteItems.map(option).join('')}</optgroup>` : ''}
            <optgroup label="${pisteItems.length ? 'Toutes les affirmations' : 'Affirmations'}">${otherItems.map(option).join('')}</optgroup>
          </select>
        </label>
        <label class="field">
          <span class="field__label">Mon objectif, dans mes mots</span>
          <input class="field__input" type="text" name="title" maxlength="140" required value="${escapeHTML(objective?.title ?? '')}" />
        </label>
        <label class="field">
          <span class="field__label">Précision (facultatif)</span>
          <textarea class="field__input field__input--area" name="detail" rows="2" maxlength="600">${escapeHTML(objective?.detail ?? '')}</textarea>
        </label>
        <fieldset class="field">
          <legend class="field__label">Mes premières actions</legend>
          ${[0, 1, 2]
            .map(
              (index) => `<input class="field__input" type="text" name="action${index + 1}" maxlength="200" placeholder="Action ${index + 1}" value="${escapeHTML(objective?.actions?.[index] ?? '')}" />`,
            )
            .join('')}
        </fieldset>
        <label class="field">
          <span class="field__label">Échéance</span>
          <input class="field__input" type="date" name="echeance" value="${escapeHTML(objective?.echeance ?? '')}" />
        </label>
        <div class="modal__actions">
          <button class="btn btn--primary" type="submit">Enregistrer mon objectif</button>
          <button class="btn btn--ghost" data-action="coach5c-plan-close" type="button">Annuler</button>
        </div>
      </form>
    </div>
  </div>`;
}

function ordEntryRows(assessment, deltas) {
  return orderedDimensions(assessment.result)
    .map(
      (row) => `<li class="dim-row">
        <span class="dim-row__name">${row.name}</span>
        <span class="dim-row__score">${formatScore5c(row.score)}</span>
        <span class="dim-row__max">/5</span>
        ${deltaLabel(deltas?.[row.code])}
      </li>`,
    )
    .join('');
}

function c4Bars(scores, previous) {
  return `<div class="c4-bars">
    ${[
      ['Calme', 'calme'],
      ['Combativité', 'combativite'],
      ['Concentration', 'concentration'],
      ['Confiance', 'confiance'],
    ]
      .map(([label, key]) => {
        const value = scores?.[key];
        const before = previous?.[key];
        if (value == null) return '';
        return `<div class="c4-row">
          <span class="c4-row__name">${label}</span>
          <span class="c4-row__track" aria-hidden="true">
            <span class="c4-row__fill" style="width:${(value / 5) * 100}%"></span>
            ${before != null ? `<span class="c4-row__prev" style="left:${(before / 5) * 100}%"></span>` : ''}
          </span>
          <span class="c4-row__value">${formatScore5c(value)}<small>/5</small></span>
        </div>`;
      })
      .join('')}
  </div>`;
}

/* --------------------------------- Bilan 5C ---------------------------- */

export function bilanView({ state, step = 'intro' }) {
  const data = state.coach5c;
  const coach = data.coaches[data.activeCoachId];
  const test = data.test && data.test.coachId === coach.profile.id ? data.test : null;
  const last = coach.assessments
    .filter((row) => row.status === 'completed')
    .sort((a, b) => b.date.localeCompare(a.date))[0];

  const back = `<a class="flowbar__back" href="#/entraineur" aria-label="Revenir au tableau de bord">${icon('back', { size: 22 })}</a>`;

  if (test?.status === 'in_progress' && step !== 'intro') {
    return `<div class="quiz quiz--5c" data-question="${test.order[test.index]}">
      <header class="flowbar flowbar--quiz">
        ${back}
        <span class="flowbar__title">Profil 5C</span>
        <span class="flowbar__right">${test.index + 1}/${test.order.length}</span>
      </header>
      <div class="quiz__progress">
        <div class="progressline" role="progressbar" aria-label="Progression du bilan" aria-valuemin="1" aria-valuemax="${test.order.length}" aria-valuenow="${test.index + 1}">
          <span style="width:${((test.index + 1) / test.order.length) * 100}%"></span>
        </div>
      </div>
      ${bilanQuestion(test)}
    </div>`;
  }

  if (step === 'resultat' && last) {
    return bilanResult(coach, last);
  }

  return bilanIntro(coach, last);
}

function bilanIntro(coach, last) {
  const hasTest = coach.assessments.length > 0;
  return `<div class="test-page">
    <header class="flowbar">
      <a class="flowbar__back" href="#/entraineur" aria-label="Revenir au tableau de bord">${icon('back', { size: 22 })}</a>
      <span class="flowbar__title">Profil 5C</span>
      <span class="flowbar__right">8 min</span>
    </header>

    <div class="intro">
      <p class="eyebrow">Bilan O’MIND Coach, 27 affirmations</p>
      <h1 class="display display--xl" id="view-title">${COACH5C_TEXTS.introTitle}</h1>
      <p class="intro__lede">${COACH5C_TEXTS.introLede}</p>

      <div class="intro__scale">
        <p class="eyebrow">L’échelle de fréquence</p>
        <div class="scale-line" aria-hidden="true">
          ${COACH5C_SCALE.map((step) => `<span class="scale-line__item"><b>${step.value}</b><i>${step.label}</i></span>`).join('')}
        </div>
        <p class="scale-note">« Non applicable » est une réponse possible : elle est exclue du calcul.</p>
      </div>

      <ul class="checklist">
        <li>${icon('clock', { size: 15 })}<span>27 affirmations, une par écran.</span></li>
        <li>${icon('layers', { size: 15 })}<span>Les cinq dimensions sont explorées sans que leur nom soit affiché pendant le bilan.</span></li>
        <li>${icon('lock', { size: 15 })}<span>Vous pouvez revenir en arrière et reprendre plus tard.</span></li>
      </ul>

      <div class="consignes">
        <p class="eyebrow">Consignes</p>
        <ul class="consignes__list">${COACH5C_TEXTS.consignes.map((line) => `<li>${escapeHTML(line)}</li>`).join('')}</ul>
      </div>

      <a class="btn btn--primary btn--block btn--lg" href="#/entraineur/bilan?etape=questions&start=1" data-tour="bilan-start">
        ${hasTest ? 'Refaire mon bilan' : 'Commencer mon bilan'}
      </a>
      ${hasTest ? `<a class="text-link text-link--center" href="#/entraineur/profil">Voir mon dernier profil 5C</a>` : ''}
      <p class="fineprint">${COACH5C_TEXTS.orderNote}</p>
    </div>
  </div>`;
}

function bilanQuestion(test) {
  const itemId = test.order[test.index];
  const item = getItem(itemId);
  const selected = test.answers[itemId];
  const isLast = test.index === test.order.length - 1;

  return `<div class="quiz__body">
      <p class="quiz__count">Affirmation ${String(test.index + 1).padStart(2, '0')} / ${test.order.length}</p>
      <h1 class="quiz__question" id="question-title" tabindex="-1">${escapeHTML(item.affirmation)}</h1>

      <div class="answers" role="radiogroup" aria-labelledby="question-title" data-answers data-tour="bilan-scale">
        ${COACH5C_SCALE.map((step, index) => {
          const isSelected = selected === step.value;
          const tabIndex = isSelected || (selected == null && index === 0) ? 0 : -1;
          return `<button class="answer answer--5c ${isSelected ? 'is-selected' : ''}" type="button" role="radio" aria-checked="${isSelected}" tabindex="${tabIndex}" data-action="coach5c-answer" data-value="${step.value}">
            <span class="answer__label">${step.label}</span>
            <span class="answer__radio" aria-hidden="true"></span>
          </button>`;
        }).join('')}
        <button class="answer answer--na ${selected === COACH5C_NA ? 'is-selected' : ''}" type="button" role="radio" aria-checked="${selected === COACH5C_NA}" tabindex="${selected === COACH5C_NA ? 0 : -1}" data-action="coach5c-answer" data-value="na">
          <span class="answer__label">Non applicable</span>
          <span class="answer__radio" aria-hidden="true"></span>
        </button>
      </div>
    </div>

    <div class="quiz__footer">
      <p class="quiz__hint">${selected == null ? 'Choisissez une réponse pour continuer.' : 'Vous pouvez modifier votre réponse.'}</p>
      <div class="quiz__nav">
        <button class="btn btn--outline" data-action="coach5c-prev" type="button" ${test.index === 0 ? 'disabled' : ''}>${icon('back', { size: 17 })} Précédent</button>
        ${
          isLast
            ? `<button class="btn btn--primary" data-action="coach5c-finish" type="button" ${selected == null ? 'disabled' : ''}>Découvrir mon profil 5C</button>`
            : `<button class="btn btn--primary" data-action="coach5c-next" type="button" ${selected == null ? 'disabled' : ''}>Suivant</button>`
        }
      </div>
    </div>`;
}

function bilanResult(coach, assessment) {
  const strengths = strengthsAndAxes(assessment.responses);
  const dims = orderedDimensions(assessment.result);
  return `<div class="test-page">
    <header class="flowbar">
      <a class="flowbar__back" href="#/entraineur" aria-label="Revenir au tableau de bord">${icon('back', { size: 22 })}</a>
      <span class="flowbar__title">Profil 5C</span>
      <span class="flowbar__right">Résultat</span>
    </header>

    <div class="result-page">
      <section class="result-hero" aria-labelledby="view-title">
        <div class="result-hero__top">
          <p class="eyebrow eyebrow--ice">${assessmentTypeLabel(assessment.type)}, ${frDate(assessment.date)}</p>
          <span class="pill pill--glass">${assessment.questionnaireVersion}</span>
        </div>
        <h1 class="display display--result" id="view-title">Votre profil 5C</h1>
        <div class="scoregrid scoregrid--five">
          ${dims
            .map(
              (row) => `<div class="scoregrid__cell">
                <span class="scoregrid__label">${row.name}</span>
                <span class="scoregrid__value">${formatScore5c(row.score)}</span>
                <span class="scoregrid__max">/5</span>
              </div>`,
            )
            .join('')}
        </div>
      </section>

      <p class="reading-reminder">${COACH5C_TEXTS.notice}</p>
      <p class="fineprint"><a class="text-link" href="#/entraineur/fondements">Fondements scientifiques</a></p>

      ${radarSection(assessment)}

      <div class="result-actions result-actions--after-reading">
        <button class="btn btn--primary btn--block" data-action="coach5c-request" type="button">${COACH5C_TEXTS.cta}</button>
        <a class="btn btn--outline btn--block" href="#/entraineur/profil">Voir mon profil détaillé</a>
      </div>
    </div>
  </div>`;
}

function radarSection(assessment) {
  const dims = orderedDimensions(assessment.result);
  return `<div class="reading">
    <div class="radar-card">
      ${radar5c({ current: dims })}
      <ul class="radar-legend">
        ${dims
          .map(
            (row) => `<li><span class="radar-legend__name">${row.name}</span><span class="radar-legend__value">${formatScore5c(row.score)}</span>${levelPill(row.level)}</li>`,
          )
          .join('')}
      </ul>
    </div>
  </div>`;
}

/* ------------------------------ Mon profil 5C --------------------------- */

export function profil5cView({ state, compare = '' }) {
  const data = state.coach5c;
  const coach = data.coaches[data.activeCoachId];
  const completed = coach.assessments
    .filter((row) => row.status === 'completed')
    .sort((a, b) => b.date.localeCompare(a.date));
  const current = completed[0];
  if (!current) {
    return coach5cShell(
      'profil',
      pageHead({
        eyebrow: 'Mon profil 5C',
        title: 'Mon profil 5C',
        subtitle: 'Aucun bilan terminé pour l’instant.',
        action: '<a class="btn btn--primary" href="#/entraineur/bilan">Faire mon bilan 5C</a>',
      }) +
        emptyState({ iconName: 'clipboard',
          title: 'Votre profil apparaîtra ici',
          text: 'Le bilan comporte 27 affirmations et prend environ 8 minutes.',
          action: '<a class="btn btn--primary btn--small" href="#/entraineur/bilan">Commencer</a>',
        }),
    );
  }

  const compareAssessment = compare
    ? completed.find((row) => row.id === compare)
    : completed.find((row) => row.id !== current.id);
  const deltas = deltaByDimension(current.result, compareAssessment?.result);
  const { strengths, axes } = strengthsAndAxes(current.responses);
  const dims = orderedDimensions(current.result);
  const requestPending = coach.request?.status === 'pending';
  const activated = Boolean(coach.activatedAt);

  const content = `
    ${pageHead({
      eyebrow: `Mon profil 5C, ${completed.length} bilan${completed.length > 1 ? 's' : ''}`,
      title: 'Mon profil 5C',
      subtitle: 'Votre profil de pratiques, sans score global et sans comparaison avec d’autres entraîneurs.',
      action: `<a class="btn btn--primary" href="#/entraineur/bilan">${icon('clipboard', { size: 17 })} Refaire mon bilan</a>`,
    })}

    <section class="card card--navy profile-hero">
      <header class="card__head card__head--onnavy">
        <div>
          <h2>${assessmentTypeLabel(current.type)}</h2>
          <p class="profile-hero__date">${frDate(current.date)}, ${current.questionnaireVersion}</p>
        </div>
        ${
          coach.assessments.length > 1
            ? `<label class="profile-hero__compare">
                <span>Comparer avec</span>
                <select data-action="coach5c-compare">
                  ${coach.assessments
                    .filter((row) => row.id !== current.id && row.status === 'completed')
                    .map(
                      (row) => `<option value="${row.id}" ${compareAssessment?.id === row.id ? 'selected' : ''}>${assessmentTypeLabel(row.type)}, ${frDate(row.date, { month: 'short', year: 'numeric' })}</option>`,
                    )
                    .join('')}
                </select>
              </label>`
            : ''
        }
      </header>
      <div class="profile-hero__grid" data-tour="profil-evolution">
        ${radar5c({ current: dims, previous: compareAssessment ? dimEntries(compareAssessment) : null })}
        <ul class="dim-scores">
          ${dims
            .map(
              (row) => `<li class="dim-score">
                <div>
                  <span class="dim-score__name">${row.name}</span>
                  ${levelPill(row.level)}
                </div>
                <span class="dim-score__value">${formatScore5c(row.score)}<small>/5</small></span>
                ${deltaLabel(deltas[row.code])}
              </li>`,
            )
            .join('')}
        </ul>
      </div>
    </section>

    <div class="coach-row">
      <section class="card" data-tour="bilan-strengths">
        <header class="card__head"><h2>Mes points forts</h2><span class="pill pill--outline">${strengths.length} sur 3</span></header>
        ${
          strengths.length
            ? `<ul class="strength-list">${strengths
                .map(
                  ({ item, value }) => `<li>
                    <div class="strength-list__head"><span class="tag">${item.id}</span>${levelPill({ tone: 'success', short: 'Point fort' })}</div>
                    <p class="strength-list__text">${escapeHTML(item.title)}</p>
                    <p class="strength-list__quote">${escapeHTML(item.affirmation)}</p>
                  </li>`,
                )
                .join('')}</ul>`
            : `<p class="muted-cell">Aucune affirmation notée 4 ou 5 : aucun point fort n’est affiché.</p>`
        }
      </section>

      <section class="card">
        <header class="card__head"><h2>Mes axes de développement</h2><span class="pill pill--outline">${axes.length} sur 2</span></header>
        ${
          axes.length
            ? `<ul class="strength-list strength-list--axes">${axes
                .map(
                  ({ item, value }) => `<li>
                    <div class="strength-list__head"><span class="tag">${item.id}</span>${levelPill({ tone: 'warn', short: 'Axe' })}</div>
                    <p class="strength-list__text">${escapeHTML(item.title)}</p>
                    <p class="strength-list__quote">${escapeHTML(item.affirmation)}</p>
                  </li>`,
                )
                .join('')}</ul>`
            : `<p class="muted-cell">Aucune affirmation notée 1 ou 2 : aucun axe n’est affiché.</p>`
        }
      </section>
    </div>

    <section class="dimension-cards">
      ${dims
        .map((row) => {
          const dimension = COACH5C_DIMENSIONS.find((dim) => dim.code === row.code);
          const levelText = dimension?.levels.find((level) => level.key === row.level?.key);
          return `<article class="card dimension-card">
            <header class="dimension-card__head">
              <div>
                <h3>${row.name}</h3>
                <p class="dimension-card__meta">${levelPill(row.level)} <span class="dimension-card__score">${formatScore5c(row.score)}/5</span></p>
              </div>
              ${row.sufficient ? '' : `<span class="status status--warn"><span class="status__dot"></span>Données insuffisantes</span>`}
            </header>
            ${row.sufficient
              ? `<p class="dimension-card__text">${escapeHTML((levelText?.text ?? []).join(' '))}</p>`
              : `<p class="dimension-card__text">${COACH5C_INSUFFICIENT}</p>`}
            <div class="dimension-card__msg">
              <p class="eyebrow">Message clé</p>
              <p>${escapeHTML(dimension?.messageKey ?? '')}</p>
            </div>
            <div class="dimension-card__question">
              <p class="eyebrow">Une question pour vous</p>
              <p>${escapeHTML(dimension?.question ?? '')}</p>
            </div>
          </article>`;
        })
        .join('')}
    </section>

    <p class="reading-reminder">${COACH5C_TEXTS.notice}</p>
    <p class="fineprint"><a class="text-link" href="#/entraineur/fondements">Fondements scientifiques</a></p>

    <section class="result-actions" data-tour="bilan-ask-aga">
      ${
        activated
          ? '<a class="btn btn--outline btn--block" href="#/entraineur/parcours">Voir mon parcours avec Aga</a>'
          : requestPending
            ? '<p class="status status--info status--block"><span class="status__dot"></span>Votre demande d’accompagnement a été envoyée à Aga.</p>'
            : `<button class="btn btn--primary btn--block" data-action="coach5c-request" type="button">${COACH5C_TEXTS.cta}</button>`
      }
    </section>
  `;
  return coach5cShell('profil', content);
}

/* -------------------------------- Mon parcours -------------------------- */

export function parcoursView({ state, focus = '' }) {
  const data = state.coach5c;
  const coach = data.coaches[data.activeCoachId];
  const objective = coach.objective;
  const item = objective ? getItem(objective.itemId) : null;
  const assignments = coach.assignments;
  const messages = [...coach.messages].sort((a, b) => a.date.localeCompare(b.date));
  const journal = [...coach.journal].sort((a, b) => b.date.localeCompare(a.date));
  const nextSession = coach.sessions?.upcoming?.[0];

  const content = `
    ${pageHead({
      eyebrow: 'Mon parcours avec Aga',
      title: 'Mon parcours',
      subtitle: objective
        ? `Objectif en cours : ${escapeHTML(objective.title)}`
        : 'Vous choisissez votre point de travail avec Aga, lors de votre échange. Ses pistes vous aident à le préparer.',
      action: `<button class="btn btn--outline" data-action="coach5c-write-aga" type="button">${icon('message', { size: 17 })} Écrire à Aga</button>`,
    })}

    <div class="coach-row coach-row--parcours">
      <section class="card">
        <header class="card__head">
          <div>
            <h2>Mon objectif</h2>
            <p class="attention-summary">${objective ? `Choisi par vous le ${frDate(objective.exchangeDate ?? objective.createdAt, { day: 'numeric', month: 'long' })}, après votre échange avec Aga` : 'Aucun objectif actif'}</p>
          </div>
          ${objective ? `<button class="btn btn--ghost btn--small" data-action="coach5c-step" type="button">Étape suivante</button>` : ''}
        </header>
        ${
          objective
            ? `<div class="objective">
                <p class="objective__title">${escapeHTML(objective.title)}</p>
                <p class="objective__item">${item ? `${escapeHTML(item.affirmation)}` : ''}</p>
                ${objective.detail ? `<p class="objective__detail">${escapeHTML(objective.detail)}</p>` : ''}
                ${objective.actions?.length ? `<ul class="objective-actions__list">${objective.actions.map((action) => `<li>${escapeHTML(action)}</li>`).join('')}</ul>` : ''}
                <ol class="journey" data-tour="parcours-next">
                  ${objective.steps
                    .map(
                      (step, index) => `<li class="journey__item ${index < objective.step ? 'is-done' : ''} ${index === objective.step ? 'is-current' : ''}">
                        <span class="journey__dot"></span>
                        <span class="journey__label">${step}</span>
                      </li>`,
                    )
                    .join('')}
                </ol>
                <button class="btn btn--ghost btn--small" data-action="coach5c-plan-open" type="button">Modifier mon objectif</button>
              </div>`
            : emptyState({
                iconName: 'target',
                title: 'Aucun objectif pour l’instant',
                text: 'Vous choisissez votre point de travail avec Aga, lors de votre échange. Ses pistes vous aident à le préparer.',
                action: coach.pistes
                  ? '<button class="btn btn--primary btn--small" data-action="coach5c-plan-open" type="button">Choisir mon point de travail</button>'
                  : '<a class="btn btn--ghost btn--small" href="#/entraineur/profil">Voir mon profil 5C</a>',
              })
        }
        ${
          nextSession
            ? `<div class="next-session">
                <p class="eyebrow">Prochaine séance</p>
                <p class="next-session__date">${escapeHTML(nextSession.date)}</p>
                <p class="next-session__mode">${escapeHTML(nextSession.mode)}</p>
              </div>`
            : ''
        }
      </section>

      <section class="card">
        <header class="card__head"><h2>Ressources et questions d’Aga</h2><span class="pill pill--outline">${assignments.length}</span></header>
        ${
          assignments.length
            ? `<ul class="assignment-list">${assignments
                .map((assignment) => {
                  const resource = data.resources.find((row) => row.id === assignment.resourceId);
                  const linkedItem = getItem(assignment.itemId);
                  return `<li class="assignment">
                    <div class="assignment__head">
                      <span class="tag">${resource?.kind ?? 'Ressource'}</span>
                      ${assignment.status === 'active' ? '<span class="status status--info"><span class="status__dot"></span>En cours</span>' : '<span class="status status--muted"><span class="status__dot"></span>À venir</span>'}
                    </div>
                    <p class="assignment__title">${escapeHTML(resource?.title ?? assignment.resourceId)} <small>${escapeHTML(resource?.version ?? '')}</small></p>
                    ${linkedItem ? `<p class="assignment__item">${linkedItem.id}, ${escapeHTML(linkedItem.title)}</p>` : ''}
                    ${assignment.question ? `<div class="assignment__question"><p class="eyebrow">Question réflexive</p><p>${escapeHTML(assignment.question)}</p></div>` : ''}
                    ${assignment.message ? `<p class="assignment__message">${escapeHTML(assignment.message)}</p>` : ''}
                  </li>`;
                })
                .join('')}</ul>`
            : `<p class="muted-cell">Aga ne vous a pas encore attribué de ressource.</p>`
        }
      </section>
    </div>

    <section class="card card--navy">
      <header class="card__head card__head--onnavy">
        <h2>Messages avec Aga</h2>
        ${icon('message', { size: 18 })}
      </header>
      <ul class="thread">
        ${messages
          .map(
            (message) => `<li class="thread__item thread__item--${message.from}">
              <span class="thread__who">${message.from === 'aga' ? 'Aga' : 'Vous'}</span>
              <p class="thread__text">${escapeHTML(message.text)}</p>
              <small class="thread__date">${frDate(message.date, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</small>
            </li>`,
          )
          .join('')}
      </ul>
      <form class="thread-form" data-coach5c-message novalidate>
        <label class="field">
          <span class="field__label">Votre message</span>
          <textarea class="field__input field__input--area" name="message" rows="2" maxlength="800" required></textarea>
        </label>
        <button class="btn btn--onnavy btn--small" type="submit">${icon('send', { size: 16 })} Envoyer</button>
      </form>
    </section>

    <section class="card" id="journal">
      <header class="card__head">
        <div>
          <h2>Journal de bord</h2>
          <p class="attention-summary">${journal.filter((row) => row.shared).length} entrée(s) partagée(s) avec Aga sur ${journal.length}</p>
        </div>
      </header>
      <form class="journal-form" data-coach5c-journal novalidate>
        <label class="field">
          <span class="field__label">Date</span>
          <input class="field__input" type="date" name="date" value="${new Date().toISOString().slice(0, 10)}" />
        </label>
        <label class="field">
          <span class="field__label">Contexte</span>
          <input class="field__input" type="text" name="context" maxlength="200" placeholder="Séance, match, entretien…" />
        </label>
        <label class="field">
          <span class="field__label">Ressenti</span>
          <input class="field__input" type="text" name="feeling" maxlength="200" placeholder="Calme, tendu, disponible…" />
        </label>
        <label class="field journal-form__wide">
          <span class="field__label">Réussites</span>
          <textarea class="field__input field__input--area" name="successes" rows="2" maxlength="1200"></textarea>
        </label>
        <label class="field journal-form__wide">
          <span class="field__label">Difficultés</span>
          <textarea class="field__input field__input--area" name="difficulties" rows="2" maxlength="1200"></textarea>
        </label>
        <label class="field journal-form__wide">
          <span class="field__label">Observations</span>
          <textarea class="field__input field__input--area" name="observations" rows="2" maxlength="1200"></textarea>
        </label>
        <label class="field journal-form__wide">
          <span class="field__label">Prochaine action</span>
          <input class="field__input" type="text" name="nextAction" maxlength="600" />
        </label>
        <label class="check journal-form__wide">
          <input type="checkbox" name="shared" checked />
          <span>Partager avec Aga</span>
        </label>
        <p class="inline-error" data-journal-error hidden></p>
        <div class="journal-form__actions">
          <button class="btn btn--primary" type="submit">${icon('send', { size: 17 })} Enregistrer l’entrée</button>
        </div>
      </form>

      <ul class="journal-list">
        ${journal
          .map(
            (entry) => `<li class="journal-entry">
              <div class="journal-entry__head">
                <span class="journal-entry__date">${frDate(entry.date, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                <button class="chip ${entry.shared ? 'chip--shared' : ''}" data-action="coach5c-share" data-entry="${entry.id}" type="button" aria-pressed="${entry.shared}">
                  ${entry.shared ? icon('share', { size: 14 }) : icon('lock', { size: 14 })} ${entry.shared ? 'Partagée avec Aga' : 'Privée'}
                </button>
              </div>
              ${entry.context ? `<p class="journal-entry__context">${escapeHTML(entry.context)}</p>` : ''}
              <dl class="journal-entry__grid">
                ${entry.feeling ? `<div><dt>Ressenti</dt><dd>${escapeHTML(entry.feeling)}</dd></div>` : ''}
                ${entry.successes ? `<div><dt>Réussites</dt><dd>${escapeHTML(entry.successes)}</dd></div>` : ''}
                ${entry.difficulties ? `<div><dt>Difficultés</dt><dd>${escapeHTML(entry.difficulties)}</dd></div>` : ''}
                ${entry.observations ? `<div><dt>Observations</dt><dd>${escapeHTML(entry.observations)}</dd></div>` : ''}
                ${entry.nextAction ? `<div><dt>Prochaine action</dt><dd>${escapeHTML(entry.nextAction)}</dd></div>` : ''}
              </dl>
            </li>`,
          )
          .join('')}
      </ul>
    </section>
    ${coachPlanMarkup(coach, state)}
  `;

  return coach5cShell('parcours', content);
}

/* --------------------------------- Résultats ---------------------------- */

export function resultatsView({ state }) {
  const coach = state.coach5c.coaches[state.coach5c.activeCoachId];
  const results = coach.team?.results ?? null;

  const content = `
    ${pageHead({
      eyebrow: 'Résultats sportifs',
      title: 'Résultats',
      subtitle: `${coach.profile.team}, ${coach.profile.club}`,
      action: '<span class="pill pill--soon">Phase 2</span>',
    })}

    ${
      results
        ? `<section class="card">
            <header class="card__head">
              <div>
                <h2>Cinq derniers matchs</h2>
                <p class="attention-summary">${escapeHTML(results.ranking)}</p>
              </div>
            </header>
            <ul class="match-list">
              ${results.matches
                .map(
                  (match) => `<li class="match-row match-row--${match.result.toLowerCase()}">
                    <span class="match-row__badge">${match.result}</span>
                    <span class="match-row__score">${match.score}</span>
                    <span class="match-row__opponent">${escapeHTML(match.opponent)}</span>
                  </li>`,
                )
                .join('')}
            </ul>
            <p class="fineprint">${escapeHTML(results.phaseNote)} Les résultats détaillés, l’analyse par match et les statistiques d’équipe seront disponibles en Phase 2.</p>
          </section>`
        : emptyState({ iconName: 'target',
            title: 'Résultats non disponibles',
            text: 'L’import des résultats sportifs (RBFA) arrive en Phase 2.',
          })
    }
  `;
  return coach5cShell('resultats', content);
}

/* ------------------------------ Connexions ------------------------------ */

export function connexionsView({ state }) {
  const coach = state.coach5c.coaches[state.coach5c.activeCoachId];
  const content = `
    ${pageHead({
      eyebrow: 'Connexions',
      title: 'Connexions',
      subtitle: `Reliez O’MIND aux outils de votre club, ${escapeHTML(coach.profile.team)}, ${escapeHTML(coach.profile.club)}`,
      action: twizzitDemoPill(),
    })}
    ${connexionsContent({ state, coachId: state.coach5c.activeCoachId })}
  `;
  return coach5cShell('connexions', content);
}

export function fondementsView() {
  const content = `
    ${pageHead({
      eyebrow: 'Fondements scientifiques',
      title: 'Fondements scientifiques',
      subtitle: 'Références par dimension et portée du modèle O’MIND Coach.',
      action: '<a class="btn btn--outline btn--small" href="#/entraineur/profil">Retour à mon profil</a>',
    })}

    <section class="card">
      ${COACH5C_REFERENCE_NOTES.map((note) => `<p class="dimension-card__text">${escapeHTML(note)}</p>`).join('')}
    </section>

    <div class="coach-rows">
      ${COACH5C_REFERENCES.map(
        (block) => `<section class="card">
          <header class="card__head"><h2>${block.name}</h2></header>
          <ul class="reference-list">
            ${block.references.map((reference) => `<li>${escapeHTML(reference)}</li>`).join('')}
          </ul>
        </section>`,
      ).join('')}
    </div>

    <p class="fineprint">Les références détaillées figurent dans le cahier des charges O’MIND Coach. Elles ne constituent pas une validation psychométrique du questionnaire.</p>
  `;
  return coach5cShell('profil', content);
}

export { NAV as COACH5C_NAV, frDate, levelPill };
