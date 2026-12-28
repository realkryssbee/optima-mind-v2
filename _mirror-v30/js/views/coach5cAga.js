/**
 * O'MIND Coach — espace Aga : liste des coachs, fiche coach (onglets),
 * attribution d'une ressource et d'une question réflexive, notes privées.
 *
 * Routes : #/coach/coachs, #/coach/coachs/:id?tab=bilans|objectifs|journal|ressources|equipe|notes
 */

import { icon } from '../ui/icons.js?v=30';
import { avatar, emptyState } from '../ui/components.js?v=30';
import { escapeHTML } from '../utils.js?v=30';
import { pageHead, shell } from './coach.js?v=30';
import { radar5c } from '../ui/radar5c.js?v=30';
import { agaAttendance } from '../ui/twizzit.js?v=30';
import { COACH5C_DIMENSIONS, COACH5C_ITEMS } from '../coach5c-content.js?v=30';
import {
  COACH5C_LEVEL_INFO,
  COACH5C_SCALE,
  formatScore5c,
  getItem,
  interpretationFor,
  orderedDimensions,
  strengthsAndAxes,
} from '../scoring-5c.js?v=30';

const STATUS_LABELS = {
  request: { tone: 'info', label: 'Demande d’accompagnement' },
  active: { tone: 'success', label: 'Accompagnement actif' },
  bilan: { tone: 'muted', label: 'Bilan reçu' },
};

const TABS = [
  { key: 'bilans', label: 'Bilans' },
  { key: 'objectifs', label: 'Objectifs et parcours' },
  { key: 'journal', label: 'Journal partagé' },
  { key: 'ressources', label: 'Ressources attribuées' },
  { key: 'equipe', label: 'Équipe' },
  { key: 'notes', label: 'Notes privées' },
];

function frDate(value, options = { day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-BE', options);
}

function statusChip(status) {
  const meta = STATUS_LABELS[status] ?? STATUS_LABELS.bilan;
  return `<span class="status status--${meta.tone}"><span class="status__dot"></span>${meta.label}</span>`;
}

function levelPill(level) {
  if (!level) return '<span class="level level--outline">Non calculé</span>';
  return `<span class="level level--${level.tone}">${level.short}</span>`;
}

function completedAssessments(coach) {
  return coach.assessments
    .filter((row) => row.status === 'completed')
    .sort((a, b) => b.date.localeCompare(a.date));
}

function lastActivity(coach) {
  const dates = [
    ...coach.journal.map((entry) => entry.date),
    ...coach.messages.map((message) => message.date?.slice(0, 10)),
    ...coach.assignments.map((assignment) => assignment.assignedAt?.slice(0, 10)),
  ].filter(Boolean);
  return dates.sort().reverse()[0] ?? null;
}

/* ----------------------------- Liste des coachs ------------------------- */

export function agaCoachesList({ coaches }) {
  const ordered = coaches;
  const requests = ordered.filter((coach) => coach.status === 'request').length;
  const journals = ordered.reduce((total, coach) => total + (coach.journalToRead ?? 0), 0);

  const content = `
    ${pageHead({
      eyebrow: 'Suivi, coachs',
      title: 'Mes coachs',
      subtitle: 'Trois entraîneurs suivis. Les cartes n’affichent ni score ni classement.',
    })}

    <div class="stats">
      <article class="stat"><span class="stat__label">Coachs suivis</span><strong>${ordered.length}</strong><small>football, basket, hockey</small></article>
      <article class="stat"><span class="stat__label">Demandes en attente</span><strong>${requests}</strong><small>accompagnement à activer</small></article>
      <article class="stat"><span class="stat__label">Journaux à lire</span><strong>${journals}</strong><small>entrées partagées</small></article>
    </div>

    <div class="coach-cards">
      ${ordered
        .map((coach) => {
          const last = completedAssessments(coach)[0];
          const activity = lastActivity(coach);
          return `<article class="coach-card"${coach.profile.id === 'claire' ? ' data-tour="coach-row-claire"' : ''}>
            <header class="coach-card__head">
              ${avatar({ initials: coach.profile.initials, name: coach.profile.name, firstName: coach.profile.firstName }, { size: 'md' })}
              <div>
                <strong>${escapeHTML(coach.profile.name)}</strong>
                <small>${escapeHTML(coach.profile.team)}, ${escapeHTML(coach.profile.club)}</small>
              </div>
              ${statusChip(coach.status)}
            </header>
            <dl class="coach-card__meta">
              <div><dt>Dernier bilan</dt><dd>${last ? frDate(last.date, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Aucun'}</dd></div>
              <div><dt>Dernière activité</dt><dd>${activity ? frDate(activity, { day: 'numeric', month: 'short' }) : '—'}</dd></div>
            </dl>
            <p class="coach-card__objective">${coach.objective ? `Objectif choisi par ${escapeHTML(coach.profile.firstName)}, ${escapeHTML(coach.objective.title.charAt(0).toLowerCase() + coach.objective.title.slice(1))}` : `${escapeHTML(coach.profile.firstName)} n’a pas encore choisi son point de travail`}</p>
            <div class="coach-card__actions">
              <a class="btn btn--outline btn--small" href="#/coach/coachs/${coach.profile.id}">Ouvrir la fiche</a>
              ${
                coach.status === 'request'
                  ? `<button class="btn btn--primary btn--small" data-action="coach5c-activate" data-coach="${coach.profile.id}" type="button">Activer</button>`
                  : ''
              }
            </div>
          </article>`;
        })
        .join('')}
    </div>
  `;

  return shell({ active: 'coaches', content });
}

/* ------------------------------ Fiche coach ----------------------------- */

export function agaCoachDetail({ state, coachId, tab = 'bilans', bilanId = '' }) {
  const data = state.coach5c;
  const coach = data.coaches[coachId];
  if (!coach) return null;
  const ui = data.ui ?? { assignOpen: null };
  const assessments = completedAssessments(coach);
  const current = assessments[0];
  const status = coach.request?.status === 'pending' ? 'request' : coach.activatedAt ? 'active' : 'bilan';
  const activeTab = TABS.some((item) => item.key === tab) ? tab : 'bilans';

  const body = {
    bilans: () => bilansTab(coach, assessments, data, bilanId),
    objectifs: () => objectifsTab(coach, data),
    journal: () => journalTab(coach),
    ressources: () => ressourcesTab(coach, data),
    equipe: () => equipeTab(coach, state),
    notes: () => notesTab(coach),
  }[activeTab]();

  const content = `
    <p class="breadcrumb"><a href="#/coach/coachs">Mes coachs</a>, ${escapeHTML(coach.profile.name)}</p>
    ${pageHead({
      eyebrow: `Fiche coach, ${escapeHTML(coach.profile.team)}, ${escapeHTML(coach.profile.club)}`,
      title: coach.profile.name,
      subtitle: `${coach.profile.email}${coach.activatedAt ? `, accompagné depuis ${frDate(coach.activatedAt, { month: 'long', year: 'numeric' })}` : ', accompagnement non activé'}`,
      action: statusChip(status),
    })}

    <div class="head-actions head-actions--wrap">
      ${status === 'request' ? `<button class="btn btn--primary" data-action="coach5c-activate" data-coach="${coachId}" type="button">${icon('check', { size: 17 })} Activer l’accompagnement</button>` : ''}
      <button class="btn btn--outline" data-action="coach5c-objective-open" data-coach="${coachId}" data-tour="fiche-pistes" type="button">${icon('target', { size: 17 })} Proposer des pistes</button>
      <button class="btn btn--outline" data-action="coach5c-assign-open" data-coach="${coachId}" data-tour="fiche-resource" type="button">${icon('layers', { size: 17 })} Partager une ressource</button>
      <button class="btn btn--outline" data-action="coach5c-question-open" data-coach="${coachId}" type="button">${icon('message', { size: 17 })} Ajouter une question</button>
      <button class="btn btn--ghost" data-action="coach5c-open-space" data-coach="${coachId}" type="button">${icon('external', { size: 17 })} Voir son espace</button>
    </div>

    <div class="coach-tabs" role="tablist" aria-label="Onglets de la fiche coach">
      ${TABS.map(
        (item) => `<a class="coach-tab ${activeTab === item.key ? 'is-active' : ''}" role="tab" aria-selected="${activeTab === item.key}" href="#/coach/coachs/${coachId}?tab=${item.key}"${item.key === 'notes' ? ' data-tour="fiche-notes"' : ''}>${item.label}${item.key === 'journal' ? '' : ''}</a>`,
      ).join('')}
    </div>

    ${ui.assignOpen === coachId ? assignModal(state, coach) : ''}
    ${ui.objectiveOpen === coachId ? pistesModal(state, coach) : ''}
    ${ui.questionOpen === coachId ? questionModal(state, coach) : ''}

    ${body}
  `;

  return shell({ active: 'coaches', content });
}

/* ---------------------------------- Onglets ----------------------------- */

function bilansTab(coach, assessments, data, bilanId = '') {
  if (!assessments.length) {
    return emptyState({
      iconName: 'clipboard',
      title: 'Aucun bilan terminé',
      text: 'Le coach n’a pas encore terminé son bilan 5C.',
    });
  }
  const selected = assessments.find((row) => row.id === bilanId) ?? assessments[0];
  const previous = assessments.find((row) => row.id !== selected.id) ?? null;
  const dims = orderedDimensions(selected.result);
  const responses = selected.responses;

  return `<section class="card card--navy">
      <header class="card__head card__head--onnavy">
        <div>
          <h2>Profil 5C, ${selected.type === 'followup' ? 'bilan de suivi' : 'bilan initial'}</h2>
          <p class="profile-hero__date">${frDate(selected.date)}, ${selected.questionnaireVersion}</p>
        </div>
        ${
          assessments.length > 1
            ? `<label class="profile-hero__compare">
                <span>Bilan affiché</span>
                <select data-action="coach5c-bilan-select" data-coach="${coach.profile.id}">
                  ${assessments
                    .map(
                      (row) => `<option value="${row.id}" ${row.id === selected.id ? 'selected' : ''}>${row.type === 'followup' ? 'Suivi' : 'Initial'}, ${frDate(row.date, { month: 'short', year: 'numeric' })}</option>`,
                    )
                    .join('')}
                </select>
              </label>`
            : '<span class="pill pill--glass">27 affirmations</span>'
        }
      </header>
      <div class="profile-hero__grid">
        ${radar5c({ current: dims, previous: previous ? orderedDimensions(previous.result) : null })}
        <ul class="dim-scores">
          ${dims
            .map(
              (row) => `<li class="dim-score">
                <div><span class="dim-score__name">${row.name}</span>${levelPill(row.level)}</div>
                <span class="dim-score__value">${formatScore5c(row.score)}<small>/5</small></span>
                <span class="dim-score__meta">${row.valid}/${row.total} réponses</span>
              </li>`,
            )
            .join('')}
        </ul>
      </div>
    </section>

    <div class="coach-row">
      ${COACH5C_DIMENSIONS.map((dimension, index) => {
        const items = COACH5C_ITEMS.filter((item) => item.dimension === dimension.key);
        return `<section class="card">
          <header class="card__head">
            <div>
              <h2>${dimension.name}</h2>
              <p class="attention-summary">${items.length} affirmations</p>
            </div>
          </header>
          <ul class="response-list">
            ${items
              .map((item, itemIndex) => {
                const value = responses[item.id];
                const status = value === 'na' ? 'na' : value == null ? 'unanswered' : 'valid';
                const scale = COACH5C_SCALE.find((row) => row.value === value);
                const interpretation = interpretationFor(item, value);
                return `<li class="response ${status === 'na' ? 'response--na' : ''}"${index === 0 && itemIndex === 0 ? ' data-tour="fiche-bilan"' : ''}>
                  <div class="response__head">
                    <span class="tag">${item.id}</span>
                    <strong class="response__value">${status === 'na' ? 'Non applicable' : status === 'unanswered' ? 'Non renseignée' : scale?.label ?? '—'}</strong>
                  </div>
                  <p class="response__affirmation">${escapeHTML(item.affirmation)}</p>
                  ${
                    interpretation
                      ? `<p class="response__interpretation"><span class="response__level">${interpretation.label}</span> ${escapeHTML(interpretation.text[0] ?? '')}</p>`
                      : status === 'na'
                        ? '<p class="response__interpretation response__interpretation--na">Situation non rencontrée : aucune interprétation.</p>'
                        : ''
                  }
                </li>`;
              })
              .join('')}
          </ul>
        </section>`;
      }).join('')}
    </div>

    ${
      assessments.length > 1
        ? `<section class="card">
            <header class="card__head"><h2>Historique des bilans</h2></header>
            <ul class="history-list">
              ${assessments
                .map(
                  (assessment) => `<li>
                    <span>${frDate(assessment.date)}</span>
                    <span>${assessment.type === 'followup' ? 'Bilan de suivi' : 'Bilan initial'}</span>
                    <span>${assessment.questionnaireVersion}</span>
                    <span>${assessment.result ? 'Terminé' : '—'}</span>
                  </li>`,
                )
                .join('')}
            </ul>
          </section>`
        : ''
    }`;
}

function objectifsTab(coach, data) {
  const objective = coach.objective;
  const item = objective ? getItem(objective.itemId) : null;
  const firstName = escapeHTML(coach.profile.firstName);
  const chosenLabel =
    objective?.choisiPar === 'coach'
      ? `Objectif choisi par ${firstName} le ${frDate(objective.exchangeDate ?? objective.createdAt)}`
      : '';
  const agaMessages = [...(coach.messages ?? [])].filter((m) => m.from === 'aga').sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  return `<section class="card">
      <header class="card__head">
        <div><h2>Objectif en cours</h2><p class="attention-summary">${objective ? chosenLabel || 'Objectif choisi par le coach' : 'Aucun objectif'}</p></div>
        <button class="btn btn--outline btn--small" data-action="coach5c-objective-open" data-coach="${coach.profile.id}" type="button">Proposer des pistes</button>
      </header>
      ${
        objective
          ? `<div class="objective">
              <p class="objective__title">${escapeHTML(objective.title)}</p>
              ${item ? `<p class="objective__item">${escapeHTML(item.affirmation)}</p>` : ''}
              ${objective.detail ? `<p class="objective__detail">${escapeHTML(objective.detail)}</p>` : ''}
              ${
                objective.actions?.length
                  ? `<div class="objective-actions"><p class="eyebrow">Ses premières actions</p><ul>${objective.actions.map((action) => `<li>${escapeHTML(action)}</li>`).join('')}</ul></div>`
                  : ''
              }
              ${objective.echeance ? `<p class="fineprint">Échéance : ${frDate(objective.echeance)}</p>` : ''}
              <ol class="journey">
                ${objective.steps
                  .map(
                    (step, index) => `<li class="journey__item ${index < objective.step ? 'is-done' : ''} ${index === objective.step ? 'is-current' : ''}">
                      <span class="journey__dot"></span>
                      <span class="journey__label">${step}</span>
                    </li>`,
                  )
                  .join('')}
              </ol>
              <button class="btn btn--ghost btn--small" data-action="coach5c-step" data-coach="${coach.profile.id}" type="button">Passer à l’étape suivante</button>
            </div>`
          : emptyState({
              iconName: 'target',
              title: 'Aucun point de travail choisi',
              text: `${firstName} n’a pas encore choisi son point de travail. Vos pistes l’aideront à le préparer.`,
              action: `<button class="btn btn--primary btn--small" data-action="coach5c-objective-open" data-coach="${coach.profile.id}" type="button">Proposer des pistes</button>`,
            })
      }
    </section>
    <section class="card">
      <header class="card__head">
        <div>
          <h2>Accompagnement</h2>
          <p class="attention-summary">Commenter ou encourager ${firstName}. Vous ne modifiez pas son objectif.</p>
        </div>
      </header>
      <form class="thread-form" data-coach5c-aga-message data-coach="${coach.profile.id}">
        <label class="field">
          <span class="field__label">Un mot pour ${firstName}</span>
          <textarea class="field__input field__input--area" name="text" rows="2" maxlength="800" required></textarea>
        </label>
        <button class="btn btn--primary btn--small" type="submit">${icon('send', { size: 16 })} Envoyer</button>
      </form>
      ${
        agaMessages.length
          ? `<ul class="thread">${agaMessages
              .map(
                (message) => `<li class="thread__item thread__item--aga">
                  <span class="thread__who">Aga</span>
                  <p class="thread__text">${escapeHTML(message.text)}</p>
                  <small class="thread__date">${frDate(message.date, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</small>
                </li>`,
              )
              .join('')}</ul>`
          : ''
      }
    </section>
    <section class="card">
      <header class="card__head"><h2>Ressources partagées</h2></header>
      ${ressourcesTab(coach, data, true)}
    </section>`;
}

function journalTab(coach) {
  const shared = coach.journal.filter((entry) => entry.shared).sort((a, b) => b.date.localeCompare(a.date));
  return `<section class="card">
      <header class="card__head">
        <div>
          <h2>Journal partagé</h2>
          <p class="attention-summary">${shared.length} entrée(s) partagée(s) par le coach. Les entrées privées ne sont jamais visibles.</p>
        </div>
        ${shared.length ? `<button class="btn btn--ghost btn--small" data-action="coach5c-journal-seen" data-coach="${coach.profile.id}" type="button">Marquer comme lu</button>` : ''}
      </header>
      ${
        shared.length
          ? `<ul class="journal-list">${shared
              .map(
                (entry) => `<li class="journal-entry">
                  <div class="journal-entry__head">
                    <span class="journal-entry__date">${frDate(entry.date, { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    <span class="status status--info"><span class="status__dot"></span>Partagée</span>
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
              .join('')}</ul>`
          : '<p class="muted-cell">Aucune entrée partagée pour l’instant.</p>'
      }
    </section>`;
}

function ressourcesTab(coach, data, inline = false) {
  const list = `<ul class="assignment-list">${coach.assignments
    .map((assignment) => {
      const resource = data.resources.find((row) => row.id === assignment.resourceId);
      const item = getItem(assignment.itemId);
      return `<li class="assignment">
        <div class="assignment__head">
          <span class="tag">${resource?.kind ?? 'Ressource'}, ${escapeHTML(resource?.version ?? '')}</span>
          <span class="status ${assignment.status === 'active' ? 'status--info' : 'status--muted'}"><span class="status__dot"></span>${assignment.status === 'active' ? 'En cours' : 'À venir'}</span>
        </div>
        <p class="assignment__title">${escapeHTML(resource?.title ?? assignment.resourceId)}</p>
        ${item ? `<p class="assignment__item">${item.id}, ${escapeHTML(item.title)}</p>` : ''}
        ${assignment.question ? `<div class="assignment__question"><p class="eyebrow">Question</p><p>${escapeHTML(assignment.question)}</p></div>` : ''}
        ${assignment.message ? `<p class="assignment__message">${escapeHTML(assignment.message)}</p>` : ''}
      </li>`;
    })
    .join('')}</ul>`;

  if (inline) return list;
  return `<section class="card">
      <header class="card__head">
        <div><h2>Ressources attribuées</h2><p class="attention-summary">${coach.assignments.length} attribution(s)</p></div>
        <button class="btn btn--outline btn--small" data-action="coach5c-assign-open" data-coach="${coach.profile.id}" type="button">Attribuer</button>
      </header>
      ${coach.assignments.length ? list : '<p class="muted-cell">Aucune ressource attribuée.</p>'}
    </section>`;
}

function equipeTab(coach, state) {
  const summary = coach.team?.summary;
  const results = coach.team?.results;
  return `<section class="card">
      <header class="card__head"><h2>Équipe, lecture seule</h2><span class="pill pill--outline">${summary?.players ?? 0} joueurs</span></header>
      <div class="stats stats--compact stats--three">
        <article class="stat"><span class="stat__label">Humeur</span><strong>${summary?.mood != null ? formatScore5c(summary.mood) : '—'}<small>/10</small></strong></article>
        <article class="stat"><span class="stat__label">Récupération</span><strong>${summary?.recovery ?? '—'}<small>%</small></strong></article>
        ${agaAttendance({ state, coachId: coach.profile.id })}
      </div>
      ${
        results
          ? `<ul class="match-strip">${results.matches
              .map(
                (match) => `<li class="match match--${match.result.toLowerCase()}">
                  <span class="match__result">${match.result}</span>
                  <span class="match__score">${match.score}</span>
                  <span class="match__opponent">${escapeHTML(match.opponent)}</span>
                </li>`,
              )
              .join('')}</ul>
            <p class="fineprint">${escapeHTML(results.phaseNote)}</p>`
          : '<p class="muted-cell">Aucun résultat sportif importé.</p>'
      }
    </section>`;
}

function notesTab(coach) {
  return `<section class="card note-card">
      <header class="card__head">
        <div>
          <h2>${icon('lock', { size: 17 })} Notes privées</h2>
          <p class="attention-summary">Visible uniquement par vous. Jamais affichées au coach.</p>
        </div>
      </header>
      <form class="note-form" data-coach5c-note data-coach="${coach.profile.id}" novalidate>
        <label class="field">
          <span class="field__label">Nouvelle note</span>
          <textarea class="field__input field__input--area" name="note" rows="3" maxlength="1200" required></textarea>
        </label>
        <button class="btn btn--primary btn--small" type="submit">${icon('send', { size: 16 })} Enregistrer</button>
      </form>
      ${
        coach.notes.length
          ? `<ul class="note-list">${coach.notes
              .map(
                (note) => `<li class="note">
                  <p class="note__date">${frDate(note.date, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <p class="note__text">${escapeHTML(note.text)}</p>
                </li>`,
              )
              .join('')}</ul>`
          : '<p class="muted-cell">Aucune note privée.</p>'
      }
    </section>`;
}

/* --------------------------------- Modales ------------------------------ */

function modalFrame({ title, subtitle, body, closeAction }) {
  return `<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
    <div class="modal__panel">
      <header class="modal__head">
        <div>
          <h2 id="modal-title">${title}</h2>
          ${subtitle ? `<p class="modal__subtitle">${subtitle}</p>` : ''}
        </div>
        <button class="icon-btn" data-action="${closeAction}" type="button" aria-label="Fermer">${icon('close', { size: 18 })}</button>
      </header>
      ${body}
    </div>
  </div>`;
}

function assignModal(state, coach) {
  const data = state.coach5c;
  const ui = data.ui ?? {};
  const dimension = ui.assignDim && ui.assignDim !== 'all' ? ui.assignDim : null;
  const itemFilter = ui.assignItem && ui.assignItem !== 'all' ? ui.assignItem : null;
  const resources = data.resources.filter((resource) => {
    if (dimension && resource.dimension !== dimension) return false;
    if (itemFilter && !resource.items.includes(itemFilter)) return false;
    return true;
  });
  const selected = ui.assignResourceId ? resources.find((resource) => resource.id === ui.assignResourceId) : resources[0];
  const itemId = itemFilter ?? selected?.items?.[0] ?? '';
  const item = itemId ? getItem(itemId) : null;
  const questions = [...(item?.questions ?? []), ...(COACH5C_DIMENSIONS.find((dim) => dim.code === (dimension ?? item?.dimension))?.question ? [COACH5C_DIMENSIONS.find((dim) => dim.code === (dimension ?? item?.dimension)).question] : [])];

  return modalFrame({
    title: 'Partager une ressource',
    subtitle: `${escapeHTML(coach.profile.name)}, ${escapeHTML(coach.profile.team)}`,
    closeAction: 'coach5c-assign-close',
    body: `<form class="assign-form" data-coach5c-assign data-coach="${coach.profile.id}" novalidate>
      <div class="assign-filters">
        <label class="field">
          <span class="field__label">Dimension</span>
          <select class="field__input" data-assign-dim>
            <option value="all">Toutes</option>
            ${COACH5C_DIMENSIONS.map(
              (dim) => `<option value="${dim.code}" ${dimension === dim.code ? 'selected' : ''}>${dim.name}</option>`,
            ).join('')}
          </select>
        </label>
        <label class="field">
          <span class="field__label">Affirmation</span>
          <select class="field__input" data-assign-item>
            <option value="all">Toutes</option>
            ${COACH5C_ITEMS.filter((row) => !dimension || row.dimension === dimension).map(
              (row) => `<option value="${row.id}" ${itemFilter === row.id ? 'selected' : ''}>${row.id}, ${escapeHTML(row.title)}</option>`,
            ).join('')}
          </select>
        </label>
        <label class="field assign-filters__search">
          <span class="field__label">Rechercher</span>
          <input class="field__input" type="search" name="search" data-assign-search placeholder="Titre de la ressource" />
        </label>
      </div>

      <fieldset class="assign-resources">
        <legend class="field__label">Ressource (${resources.length})</legend>
        ${resources
          .map(
            (resource) => `<label class="assign-resource" data-resource-row data-title="${escapeHTML(resource.title.toLowerCase())}">
              <input type="radio" name="resource" value="${resource.id}" ${selected?.id === resource.id ? 'checked' : ''} />
              <span class="assign-resource__body">
                <strong>${escapeHTML(resource.title)}</strong>
                <small>${resource.kind}, ${resource.version}, ${resource.items.join(', ')}</small>
                <span class="assign-resource__summary">${escapeHTML(resource.summary)}</span>
              </span>
            </label>`,
          )
          .join('')}
      </fieldset>

      <label class="field">
        <span class="field__label">Question réflexive</span>
        <select class="field__input" name="question">
          ${questions.length ? questions.map((question) => `<option value="${escapeHTML(question)}">${escapeHTML(question)}</option>`).join('') : '<option value="">Aucune question disponible</option>'}
        </select>
      </label>

      <label class="field">
        <span class="field__label">Message au coach (optionnel)</span>
        <textarea class="field__input field__input--area" name="message" rows="2" maxlength="600"></textarea>
      </label>

      <div class="modal__actions">
        <button class="btn btn--primary" type="submit" ${resources.length ? '' : 'disabled'}>${icon('send', { size: 17 })} Partager la ressource</button>
        <button class="btn btn--ghost" data-action="coach5c-assign-close" type="button">Annuler</button>
      </div>
    </form>`,
  });
}

function pistesModal(state, coach) {
  const firstName = escapeHTML(coach.profile.firstName);
  const assessments = completedAssessments(coach);
  const axes = assessments.length ? strengthsAndAxes(assessments[0].responses).axes.map(({ item }) => item.id) : [];
  const sent = coach.pistes?.itemIds ?? [];
  const preselected = new Set([...axes, ...sent]);
  const byDimension = COACH5C_DIMENSIONS.map((dimension) => ({
    dimension,
    items: COACH5C_ITEMS.filter((item) => item.dimension === dimension.key),
  }));
  return modalFrame({
    title: `Pistes à explorer avec ${firstName}`,
    subtitle: `${escapeHTML(coach.profile.name)}. Une à trois affirmations, un mot et une question pour préparer votre échange.`,
    closeAction: 'coach5c-objective-close',
    body: `<form class="form-stack" data-coach5c-pistes data-coach="${coach.profile.id}" novalidate>
      <fieldset class="field pistes-items">
        <legend class="field__label">Affirmations à explorer (1 à 3)</legend>
        <div class="pistes-items__scroll">
          ${byDimension
            .map(
              ({ dimension, items }) => `<div class="pistes-items__group">
                <p class="pistes-items__dimension">${escapeHTML(dimension.name)}</p>
                ${items
                  .map(
                    (item) => `<label class="check pistes-items__row">
                      <input type="checkbox" name="itemIds" value="${item.id}" ${preselected.has(item.id) ? 'checked' : ''} />
                      <span><strong>${item.id}</strong> ${escapeHTML(item.title)}</span>
                    </label>`,
                  )
                  .join('')}
              </div>`,
            )
            .join('')}
        </div>
        ${axes.length ? '<p class="fineprint">Les axes à travailler du bilan sont pré-cochés. Vous pouvez les changer.</p>' : ''}
      </fieldset>
      <label class="field">
        <span class="field__label">Pourquoi je vous propose cette piste (facultatif)</span>
        <textarea class="field__input field__input--area" name="message" rows="2" maxlength="600">${escapeHTML(coach.pistes?.message ?? '')}</textarea>
      </label>
      <label class="field">
        <span class="field__label">Une question pour préparer l’échange (facultative)</span>
        <textarea class="field__input field__input--area" name="question" rows="2" maxlength="300">${escapeHTML(coach.pistes?.question ?? '')}</textarea>
      </label>
      <div class="modal__actions">
        <button class="btn btn--primary" type="submit">${icon('send', { size: 17 })} Envoyer les pistes à ${firstName}</button>
        <button class="btn btn--ghost" data-action="coach5c-objective-close" type="button">Annuler</button>
      </div>
    </form>`,
  });
}

function questionModal(state, coach) {
  return modalFrame({
    title: 'Ajouter une question',
    subtitle: `${escapeHTML(coach.profile.name)}, question réflexive à attribuer`,
    closeAction: 'coach5c-question-close',
    body: `<form class="form-stack" data-coach5c-question data-coach="${coach.profile.id}" novalidate>
      <label class="field">
        <span class="field__label">Affirmation liée</span>
        <select class="field__input" name="itemId">
          ${COACH5C_ITEMS.map((item) => `<option value="${item.id}">${item.id}, ${escapeHTML(item.title)}</option>`).join('')}
        </select>
      </label>
      <label class="field">
        <span class="field__label">Question</span>
        <input class="field__input" type="text" name="question" maxlength="300" required />
      </label>
      <div class="modal__actions">
        <button class="btn btn--primary" type="submit">${icon('check', { size: 17 })} Ajouter la question</button>
        <button class="btn btn--ghost" data-action="coach5c-question-close" type="button">Annuler</button>
      </div>
    </form>`,
  });
}
