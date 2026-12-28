import { DIMENSIONS } from '../data.js?v=30';
import { buildDetailedReading, formatScore } from '../scoring.js?v=30';
import { escapeHTML, formatDate } from '../utils.js?v=30';
import { icon } from '../ui/icons.js?v=30';
import { trackCurves } from '../ui/components.js?v=30';

function repriseCard(athlete) {
  const reprise = athlete.reprise;
  if (!reprise) return '';
  const days = [...athlete.checkins].sort((a, b) => a.date.localeCompare(b.date));
  const last3 = days.slice(-3);
  const previous3 = days.slice(-6, -3);
  const average = (rows, key) => rows.reduce((sum, row) => sum + Number(row[key] ?? 0), 0) / Math.max(rows.length, 1);
  const energy = Math.round(average(last3, 'energy'));
  const before = Math.round(average(previous3, 'energy'));
  const trend = before > energy ? 'en baisse' : before < energy ? 'en hausse' : 'stable';
  const segments = Array.from({ length: reprise.total }, (_, index) => `<i class="${index < reprise.week ? 'is-filled' : ''}"></i>`).join('');

  return `<section class="profile-reprise" aria-labelledby="reprise-title">
    <p class="eyebrow" id="reprise-title">Ma reprise</p>
    <h2 class="profile-reprise__title">Semaine ${reprise.week} sur ${reprise.total}, ${escapeHTML(reprise.label.toLowerCase())}</h2>
    <div class="profile-reprise__bar" role="img" aria-label="Semaine ${reprise.week} sur ${reprise.total}">${segments}</div>
    <p class="profile-reprise__note">Énergie ${trend} ces trois derniers jours (${energy}/10). Aga en est informée.</p>
    <a class="text-link text-link--small" href="#/reprise">Voir ma reprise</a>
  </section>`;
}

function exchangeCard() {
  return `<section class="profile-exchange" aria-labelledby="exchange-title">
    <div class="profile-exchange__head">
      <img class="profile-exchange__avatar" src="assets/img/aga-avatar.webp" alt="" width="40" height="40">
      <p class="eyebrow eyebrow--ice" id="exchange-title">Échanger avec Aga</p>
    </div>
    <p class="profile-exchange__text">Ton profil est partagé avec Aga. Prends 15 minutes avec elle pour choisir une piste à travailler avant ton prochain match.</p>
    <button class="btn btn--primary btn--block" data-action="open-exchange" type="button">Échanger sur mon profil</button>
  </section>`;
}

export function profileView({ athlete }) {
  const profile = athlete.profile;
  const reading = profile ? buildDetailedReading(profile) : null;
  const profileDate = profile?.completedAt
    ? formatDate(profile.completedAt, { day: 'numeric', month: 'long' })
    : '';

  return `<div class="profile profile--player">
    <section class="player-hero" aria-labelledby="view-title">
      ${trackCurves('player-hero__curves')}
      <div class="player-hero__copy">
        <p class="eyebrow eyebrow--ice">Autoévaluation en match${profileDate ? `, ${profileDate}` : ''}</p>
        <h1 class="display display--result" id="view-title">Ton profil 4C</h1>
        <p class="player-hero__meta">${escapeHTML(athlete.sport)}, ${escapeHTML(athlete.club)}. Objectif avec Aga : ${escapeHTML(athlete.coachGoal)}.</p>
      </div>
      <div class="profile-scores" aria-label="Tes quatre scores">
        ${DIMENSIONS.map((dimension) => {
          const value = profile?.scores?.[dimension.key];
          return `<div class="profile-score">
            <span class="profile-score__name">${dimension.name}</span>
            <span class="profile-score__value">${value == null ? '—' : formatScore(value)}<small>/5</small></span>
            <span class="profile-score__bar" aria-hidden="true"><i style="width:${value ? (value / 5) * 100 : 0}%"></i></span>
          </div>`;
        }).join('')}
      </div>
    </section>

    <p class="reading-reminder">${icon('info', { size: 17 })}<span>Un score plus bas n’indique pas un problème, mais une ressource que tu peux explorer et développer.</span></p>

    ${
      reading
        ? `<div class="profile-dims">
            ${reading.dimensions
              .map(
                (item) => `<article class="profile-dim" aria-labelledby="profile-dim-${item.dimension.key}">
                  <header class="profile-dim__head">
                    <div>
                      <h2 id="profile-dim-${item.dimension.key}">${item.dimension.name}</h2>
                      <p class="profile-dim__subtitle">${item.dimension.subtitle}</p>
                    </div>
                    <span class="profile-dim__score">${formatScore(item.score)}</span>
                  </header>
                  <p class="profile-dim__text">${item.central}</p>
                  ${
                    item.pistes.length
                      ? `<ul class="profile-dim__pistes" aria-label="Pistes à explorer">${item.pistes.map((piste) => `<li>${escapeHTML(piste.label)}</li>`).join('')}</ul>`
                      : ''
                  }
                </article>`,
              )
              .join('')}
          </div>`
        : `<section class="profile-empty">
            <p class="muted-cell">Ton profil 4C n’est pas encore complété.</p>
            <button class="btn btn--primary" data-action="start-test" type="button">Découvrir mon profil 4C</button>
          </section>`
    }

    <div class="profile-bottom ${athlete.reprise ? '' : 'profile-bottom--single'}">
      ${repriseCard(athlete)}
      ${exchangeCard()}
    </div>
  </div>`;
}
