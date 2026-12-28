import { STATUS, DIMENSIONS, getResource } from '../data.js?v=30';
import { formatScore } from '../scoring.js?v=30';
import { icon } from '../ui/icons.js?v=30';
import { sharedResourceCard, trackCurves } from '../ui/components.js?v=30';
import { checkinChart } from '../ui/charts.js?v=30';
import {
  capitalize,
  dateTimeNowLabel,
  escapeHTML,
  formatDate,
  isoDaysAgo,
  todayISO,
} from '../utils.js?v=30';

const SLIDERS = [
  { key: 'mood', label: 'Humeur', hint: 'ton état émotionnel' },
  { key: 'energy', label: 'Énergie', hint: 'ta forme physique' },
  { key: 'sleep', label: 'Sommeil', hint: 'la qualité de ta nuit' },
];

function formatTime(iso) {
  if (!iso) return '';
  return new Intl.DateTimeFormat('fr-BE', { hour: '2-digit', minute: '2-digit' }).format(
    new Date(iso),
  );
}

function shiftDay(iso, delta) {
  const date = new Date(`${iso}T12:00:00`);
  date.setDate(date.getDate() + delta);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Nombre de bilans consécutifs jusqu’à aujourd’hui (ou hier si aujourd’hui est vide). */
function streakDays(checkins) {
  const dates = new Set(checkins.map((checkin) => checkin.date));
  let cursor = dates.has(todayISO()) ? todayISO() : isoDaysAgo(1);
  let streak = 0;
  while (dates.has(cursor)) {
    streak += 1;
    cursor = shiftDay(cursor, -1);
  }
  return streak;
}

function agoLabel(iso) {
  if (!iso) return '';
  const days = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86400000));
  if (days <= 0) return 'aujourd’hui';
  if (days === 1) return 'hier';
  return `il y a ${days} jours`;
}

function profileBars(profile) {
  if (!profile) {
    return `<p class="muted-cell">Ton profil 4C n’est pas encore complété.</p>`;
  }
  return `<ul class="today-bars">
    ${DIMENSIONS.map((dimension) => {
      const value = profile.scores[dimension.key];
      return `<li class="today-bar">
        <span class="today-bar__label">${dimension.name}</span>
        <span class="today-bar__track" aria-hidden="true"><span style="width:${(value / 5) * 100}%"></span></span>
        <span class="today-bar__value">${formatScore(value)}</span>
      </li>`;
    }).join('')}
  </ul>`;
}

function agaCard(share) {
  const resource = share ? getResource(share.resourceId) : null;
  if (!resource) {
    return `<section class="today-card today-aga today-aga--empty" aria-labelledby="aga-card-title">
      <p class="eyebrow eyebrow--ice">De la part d’Aga</p>
      <h2 class="today-aga__title" id="aga-card-title">Rien pour l’instant</h2>
      <p class="today-aga__meta">Aga peut t’envoyer une routine, un exercice ou une vidéo depuis son espace.</p>
      <a class="btn btn--onnavy btn--block" href="#/espace/ressources">Voir mes ressources</a>
    </section>`;
  }
  const isRoutine = resource.kind === 'Routine';
  return `<section class="today-card today-aga" aria-labelledby="aga-card-title">
    <div class="today-aga__head">
      <img class="today-aga__avatar" src="assets/img/aga-avatar.webp" alt="" width="40" height="40">
      <div>
        <p class="eyebrow eyebrow--ice">De la part d’Aga</p>
        <span class="today-aga__time">${agoLabel(share.sharedAt)}</span>
      </div>
    </div>
    <h2 class="today-aga__title" id="aga-card-title">${escapeHTML(resource.title)}</h2>
    ${share.message ? `<p class="today-aga__quote">« ${escapeHTML(share.message)} »</p>` : ''}
    <p class="today-aga__meta">${escapeHTML(resource.kind)}, ${escapeHTML(resource.duration)}${resource.context ? `, ${escapeHTML(resource.context.toLowerCase())}` : ''}</p>
    <button class="btn btn--primary btn--block" data-action="open-resource" data-resource="${resource.id}" type="button">
      ${isRoutine ? 'Commencer la routine' : 'Ouvrir la ressource'}
    </button>
  </section>`;
}

export function todayView({ athlete, checkin, latestShare }) {
  const assignment = athlete.assignment;
  const profile = athlete.profile;
  const values = {
    mood: checkin?.mood ?? 7,
    energy: checkin?.energy ?? 6,
    sleep: checkin?.sleep ?? 8,
  };
  const word = checkin?.word ?? '';
  const isSaved = Boolean(checkin);
  const assignmentStatus = assignment?.status ?? null;
  const shared = latestShare ? getResource(latestShare.resourceId) : null;
  const session = [...(athlete.sessions ?? [])].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  )[0] ?? null;
  const sessionResources = (session?.resourceIds ?? []).map(getResource).filter(Boolean);
  const yesterday = athlete.checkins.find((item) => item.date === isoDaysAgo(1));
  const streak = streakDays(athlete.checkins);
  const profileDate = profile?.completedAt ? formatDate(profile.completedAt, { day: 'numeric', month: 'long' }) : '';

  return `<div class="today today--player">
    <div class="today-top">
      <section class="today-hero" aria-labelledby="view-title">
        <div class="today-hero__copy">
          <p class="eyebrow eyebrow--ice">Aujourd’hui, ${capitalize(dateTimeNowLabel())}</p>
          <h1 class="display display--today" id="view-title">Bonjour ${athlete.firstName}</h1>
          <p class="today-hero__meta">${escapeHTML(athlete.sport)}, ${escapeHTML(athlete.club)}, objectif : ${escapeHTML(athlete.coachGoal)}</p>
          <div class="today-hero__pills">
            ${streak > 0 ? `<span class="pill pill--glass">${streak} bilan${streak > 1 ? 's' : ''} d’affilée</span>` : ''}
            ${yesterday?.word ? `<span class="pill pill--glass">Hier : « ${escapeHTML(yesterday.word)} »</span>` : ''}
          </div>
        </div>
      </section>

      <div class="today-checkin">
        ${isSaved
          ? `<div class="saved-banner" role="status">
              <span class="saved-banner__check">${icon('check', { size: 16 })}</span>
              <div>
                <p>Bilan enregistré${checkin.savedAt ? ` à ${formatTime(checkin.savedAt)}` : ''}</p>
                <small>Ton suivi a été mis à jour ci-dessous.</small>
              </div>
            </div>`
          : ''}
        <section class="checkin" aria-labelledby="checkin-title">
          <div class="checkin__head">
            <div>
              <p class="eyebrow">Check-in du jour</p>
              <h2 class="display display--sm" id="checkin-title">Comment tu te sens&nbsp;?</h2>
            </div>
            <span class="pill pill--soft">${isSaved ? 'Modifiable' : 'de 1 à 10'}</span>
          </div>

          <div class="sliders">
            ${SLIDERS.map((slider) => {
              const value = values[slider.key];
              return `<div class="slider-row">
                <div class="slider-row__head">
                  <label for="slider-${slider.key}">${slider.label} <span class="slider-row__hint" id="hint-${slider.key}">, ${slider.hint}</span></label>
                  <output class="slider-row__value" id="value-${slider.key}" for="slider-${slider.key}">${value} <small>/ 10</small></output>
                </div>
                <input class="range" type="range" id="slider-${slider.key}" min="1" max="10" step="1" value="${value}" data-slider="${slider.key}" style="--value:${((value - 1) / 9) * 100}%" aria-describedby="hint-${slider.key}" aria-valuetext="${value} sur 10">
              </div>`;
            }).join('')}
          </div>

          <label class="field" for="day-word">
            <span class="field__label">Un mot pour ta journée <em>facultatif</em></span>
            <input class="field__input" id="day-word" name="day-word" type="text" maxlength="28" placeholder="Ex. concentrée, fatiguée, prête..." value="${escapeHTML(word)}" autocomplete="off">
          </label>

          <button class="btn btn--primary btn--block btn--lg" data-action="save-checkin" type="button">
            ${isSaved ? 'Mettre à jour mon bilan' : 'Enregistrer mon bilan'}
          </button>
          <p class="fineprint fineprint--center">Enregistré localement dans cette démo. Aucune donnée n’est envoyée.</p>
        </section>
      </div>
    </div>

    <div class="today-row">
      <section class="today-card today-week" aria-labelledby="tracking-title">
        <div class="today-card__head">
          <p class="eyebrow" id="tracking-title">Ma semaine</p>
          <span class="pill pill--outline">Suivi</span>
        </div>
        ${checkinChart(athlete.checkins)}
      </section>

      <section class="today-card today-profile" aria-labelledby="today-profile-title">
        <div class="today-card__head">
          <p class="eyebrow" id="today-profile-title">Mon profil 4C</p>
          <a class="text-link text-link--small" href="#/profil">Détail</a>
        </div>
        ${profileBars(profile)}
        ${profileDate ? `<p class="fineprint">Profil du ${profileDate}, sur 5</p>` : ''}
      </section>

      ${agaCard(latestShare)}
    </div>

    ${session
      ? `<section class="today-card session-recap today-recap" aria-labelledby="session-recap-title">
          <div class="session-recap__head">
            <p class="eyebrow">Après ta séance</p>
            <span class="pill pill--soft">Partagé par Aga</span>
          </div>
          <h2 class="display display--sm" id="session-recap-title">Après ta séance du ${formatDate(session.date, { day: 'numeric', month: 'long' })}</h2>
          ${session.nextSteps ? `<p class="session-recap__steps">${escapeHTML(session.nextSteps)}</p>` : ''}
          ${sessionResources.length
            ? `<div class="session-recap__resources">
                ${sessionResources
                  .map(
                    (resource) => `<button class="session-resource" type="button" data-action="open-resource" data-resource="${resource.id}">
                      <span class="session-resource__icon">${icon(resource.category === 'Vidéo' ? 'video' : resource.category === 'Respiration' ? 'wind' : 'target', { size: 17 })}</span>
                      <span><strong>${escapeHTML(resource.title)}</strong><small>${escapeHTML(resource.kind)}</small></span>
                      ${icon('chevronRight', { size: 15 })}
                    </button>`,
                  )
                  .join('')}
              </div>`
            : ''}
        </section>`
      : ''}

    <section class="today-card today-program" aria-labelledby="program-title">
      <div class="today-card__head">
        <p class="eyebrow" id="program-title">Ce qu’Aga te propose</p>
      </div>
      <div class="program-card">
        <span class="program-card__icon">${icon('clipboard', { size: 20 })}</span>
        <div class="program-card__copy">
          <span class="program-card__eyebrow">${assignment?.testName ?? 'Questionnaire 4C'}</span>
          <strong>${assignment ? STATUS[assignmentStatus]?.label ?? 'Attribué' : 'À découvrir'}</strong>
          <small>${assignment
            ? assignment.message
              ? `« ${escapeHTML(assignment.message)} »`
              : 'Attribué par Aga'
            : 'Aucun questionnaire attribué pour le moment'}</small>
          ${assignment?.message ? '<span class="program-card__from">Mot d’Aga</span>' : ''}
        </div>
        ${assignmentStatus === 'completed' && profile
          ? `<a class="program-card__action" href="#/resultat">Voir mon profil</a>`
          : `<button class="program-card__action" data-action="start-test" type="button">${assignmentStatus === 'in_progress' ? 'Reprendre' : 'Commencer'}</button>`}
      </div>

      ${shared
        ? sharedResourceCard({ resourceId: shared.id }, {})
        : `<div class="program-empty">
            <span>${icon('layers', { size: 20 })}</span>
            <p>Aucune ressource partagée pour l’instant. Explore la bibliothèque d’Aga.</p>
            <a class="text-link" href="#/espace/ressources">Voir les ressources</a>
          </div>`}
    </section>
  </div>`;
}
