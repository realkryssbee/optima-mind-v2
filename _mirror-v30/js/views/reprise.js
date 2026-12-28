import { escapeHTML, formatDate } from '../utils.js?v=30';
import { icon } from '../ui/icons.js?v=30';
import { checkinChart } from '../ui/charts.js?v=30';

export function repriseView({ athlete }) {
  const reprise = athlete.reprise;
  const label = reprise ? `Semaine ${reprise.week} sur ${reprise.total}, ${escapeHTML(reprise.label.toLowerCase())}` : 'Reprise';

  return `<div class="reprise-page">
    <header class="messages-head">
      <p class="eyebrow">Ma reprise</p>
      <h1 class="display display--page" id="view-title">Ma reprise</h1>
      <p class="messages-head__sub">${label}</p>
    </header>

    ${
      reprise
        ? `<section class="profile-reprise profile-reprise--page">
            <div class="profile-reprise__bar" role="img" aria-label="Semaine ${reprise.week} sur ${reprise.total}">
              ${Array.from({ length: reprise.total }, (_, index) => `<i class="${index < reprise.week ? 'is-filled' : ''}"></i>`).join('')}
            </div>
            <p class="profile-reprise__note">Suivi partagé avec Aga. Chaque semaine, ton énergie et ton sommeil sont relus ensemble.</p>
          </section>
          <section class="today-card">
            <div class="today-card__head">
              <p class="eyebrow">Énergie et sommeil</p>
            </div>
            ${checkinChart(athlete.checkins)}
          </section>
          <a class="btn btn--outline btn--block" href="#/profil">${icon('back', { size: 16 })} Retour à mon profil</a>`
        : `<div class="empty empty--light">
            <span class="empty__icon">${icon('target', { size: 22 })}</span>
            <p class="empty__title">Pas de reprise en cours</p>
          </div>`
    }
  </div>`;
}
