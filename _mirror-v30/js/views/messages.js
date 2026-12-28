import { getResource } from '../data.js?v=30';
import { escapeHTML, formatDate } from '../utils.js?v=30';
import { icon } from '../ui/icons.js?v=30';

function dayLabel(iso) {
  if (!iso) return '';
  return formatDate(iso, { day: 'numeric', month: 'long' });
}

export function messagesView({ athlete }) {
  const shared = [...athlete.shared].sort((a, b) => b.sharedAt.localeCompare(a.sharedAt));
  const session = [...(athlete.sessions ?? [])].sort(
    (a, b) => b.date.localeCompare(a.date) || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''),
  )[0] ?? null;
  const assignment = athlete.assignment;
  const hasContent = shared.length > 0 || Boolean(session?.nextSteps) || Boolean(assignment?.message);

  return `<div class="messages-page">
    <header class="messages-head">
      <p class="eyebrow">Messages</p>
      <h1 class="display display--page" id="view-title">Messages</h1>
      <p class="messages-head__sub">Ce qu’Aga t’a partagé, au même endroit.</p>
    </header>

    ${
      hasContent
        ? `<ul class="messages-list">
            ${shared
              .map((share) => {
                const resource = getResource(share.resourceId);
                if (!resource) return '';
                return `<li class="message-card">
                  <div class="message-card__head">
                    <img class="message-card__avatar" src="assets/img/aga-avatar.webp" alt="" width="36" height="36">
                    <div>
                      <span class="message-card__from">Aga</span>
                      <span class="message-card__date">${dayLabel(share.sharedAt)}</span>
                    </div>
                    <button class="btn btn--outline btn--small" data-action="open-resource" data-resource="${resource.id}" type="button">Ouvrir</button>
                  </div>
                  <p class="message-card__title">${escapeHTML(resource.title)}</p>
                  ${share.message ? `<p class="message-card__text">« ${escapeHTML(share.message)} »</p>` : ''}
                  <p class="message-card__meta">${escapeHTML(resource.kind)}, ${escapeHTML(resource.duration)}</p>
                </li>`;
              })
              .join('')}
            ${
              session?.nextSteps
                ? `<li class="message-card">
                    <div class="message-card__head">
                      <img class="message-card__avatar" src="assets/img/aga-avatar.webp" alt="" width="36" height="36">
                      <div>
                        <span class="message-card__from">Aga, après ta séance</span>
                        <span class="message-card__date">${dayLabel(session.date)}</span>
                      </div>
                    </div>
                    <p class="message-card__text">${escapeHTML(session.nextSteps)}</p>
                  </li>`
                : ''
            }
            ${
              assignment?.message
                ? `<li class="message-card">
                    <div class="message-card__head">
                      <img class="message-card__avatar" src="assets/img/aga-avatar.webp" alt="" width="36" height="36">
                      <div>
                        <span class="message-card__from">Aga, questionnaire</span>
                      </div>
                    </div>
                    <p class="message-card__text">« ${escapeHTML(assignment.message)} »</p>
                  </li>`
                : ''
            }
          </ul>
          <section class="messages-cta">
            <p class="messages-cta__text">Une question sur ton profil ou une routine ?</p>
            <button class="btn btn--primary" data-action="open-exchange" type="button">${icon('mail', { size: 17 })} Échanger avec Aga</button>
          </section>`
        : `<div class="empty empty--light">
            <span class="empty__icon">${icon('message', { size: 22 })}</span>
            <p class="empty__title">Aucun message pour l’instant</p>
            <p class="empty__text">Aga peut t’envoyer une routine, une ressource ou un mot après une séance.</p>
            <button class="btn btn--primary" data-action="open-exchange" type="button">Échanger avec Aga</button>
          </div>`
    }
  </div>`;
}
