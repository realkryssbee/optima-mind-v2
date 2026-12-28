import { COACH, DIMENSIONS, STATUS, getResource } from '../data.js?v=30';
import { TEST_CATALOG } from '../fourc-content.js?v=30';
import { averageScore, formatScore } from '../scoring.js?v=30';
import { buildAlert } from '../alerts.js?v=30';
import { escapeHTML, formatDate, relativeTime, dateTimeNowLabel } from '../utils.js?v=30';
import { icon } from '../ui/icons.js?v=30';
import { avatar, coachTabs, scoreRows, statusChip } from '../ui/components.js?v=30';
import { alertSparkline } from '../ui/charts.js?v=30';
import { store } from '../store.js?v=30';
import { personaSwitcher } from '../ui/persona.js?v=30';

const NAV = [
  { key: 'dashboard', href: '#/coach', label: 'Accueil', icon: 'home', mobile: 1 },
  { key: 'coaches', href: '#/coach/coachs', label: 'Coachs', icon: 'target', mobile: 2 },
  { key: 'athletes', href: '#/coach/sportifs', label: 'Sportifs', icon: 'users', more: true },
  { key: 'messages', href: '#/coach/messages', label: 'Messages', icon: 'message', mobile: 3, badge: 'aga' },
  { key: 'library', href: '#/coach/bibliotheque', label: 'Bibliothèque', icon: 'library', mobile: 4 },
  { key: 'documents', href: '#/coach/documents', label: 'Documents', icon: 'file', more: true },
  { key: 'questionnaires', href: '#/coach/questionnaires', label: 'Questionnaires', icon: 'clipboard', more: true },
  { key: 'profile', href: '#/coach/profil', label: 'Mon profil', icon: 'pin', more: true },
];

function badgeCount(item) {
  return item.badge === 'aga'
    ? store.agaUnreadCount()
    : item.badge === 'coach'
      ? store.agaCoachUnreadCount(store.coach5c().activeCoachId)
      : Number(item.badge ?? 0);
}

function navItems(active, items = NAV) {
  return items
    .map((item) => {
      const badge = badgeCount(item);
      return `<a class="coach__nav-item ${active === item.key ? 'is-active' : ''}${item.more ? ' coach__nav-item--more' : ''}" href="${item.href}" ${active === item.key ? 'aria-current="page"' : ''} data-nav-label="${escapeHTML(item.label)}"${item.more ? ' data-nav-hidden="true"' : ''} style="--nav-order: ${item.mobile ?? 0}">
      <span class="coach__nav-icon">${icon(item.icon, { size: 20 })}${badge > 0 ? `<span class="coach__nav-badge" aria-label="${badge} non lus">${badge}</span>` : ''}</span><span class="coach__nav-label"><span class="coach__nav-label--full">${item.label}</span><span class="coach__nav-label--short">${item.short ?? item.label}</span>${badge > 0 ? `<span class="coach__nav-count" aria-hidden="true">${badge}</span>` : ''}</span>
    </a>`;
    })
    .join('');
}

function mobileMenuItems(active, items = NAV) {
  return items
    .map((item) => {
      const badge = badgeCount(item);
      return `<a class="mobilemenu__item ${active === item.key ? 'is-active' : ''}" href="${item.href}" ${active === item.key ? 'aria-current="page"' : ''}>${icon(item.icon, { size: 20 })}<span>${item.label}</span>${badge > 0 ? `<span class="mmenu-count" aria-label="${badge} non lus">${badge}</span>` : ''}</a>`;
    })
    .join('');
}

export function shell({
  active,
  content,
  title = 'Espace Aga',
  nav = null,
  switchHref = '#/aujourdhui',
  switchLabel = 'Espace sportif',
  navLabel = null,
  persona = 'aga',
}) {
  const config = window.OMIND_CONFIG ?? {};
  const siteUrl = config.siteUrl ?? 'https://www.optima-mind.com';
  const items = nav ?? NAV;
  const coach5c = store.coach5c();
  const activeCoach = coach5c.coaches[coach5c.activeCoachId];
  const personaBlock = () =>
    persona === 'coach'
      ? personaSwitcher({
          current: coach5c.activeCoachId === 'thomas' ? 'thomas' : null,
          fallbackLabel: activeCoach ? `${activeCoach.profile.firstName}, coach` : '',
          fallbackInitials: activeCoach?.profile.initials ?? '',
        })
      : personaSwitcher({ current: persona });

  return `<div class="coach">
    <header class="coach__top">
      <div class="coach__title">
        <img class="brand-mark brand-mark--top" src="assets/img/om-logo-mark.webp" alt="" width="22" height="21">
        <span class="wordmark wordmark--coach">O’MIND</span>
      </div>
      <div class="coach__top-right">
        <button class="coach__menu-btn" type="button" data-action="mobile-menu-open" aria-label="Ouvrir le menu" aria-haspopup="dialog" aria-expanded="false">${icon('menu', { size: 22 })}</button>
      </div>
    </header>

    <aside class="coach__nav" aria-label="${navLabel ?? `Navigation de ${title}`}">
      <div class="coach__nav-brand">
        <div class="coach__nav-brandrow">
          <img class="brand-mark brand-mark--nav" src="assets/img/om-logo-mark-white.webp" alt="" width="22" height="21">
          <span class="wordmark wordmark--coachnav">O’MIND</span>
        </div>
        <p>${title}</p>
      </div>
      <nav class="coach__nav-list">${navItems(active, items)}${
        items.some((item) => item.more)
          ? `<button class="coach__nav-item coach__nav-plus" type="button" data-action="nav-more-open" aria-haspopup="dialog"><span class="coach__nav-icon">${icon('more', { size: 20 })}</span><span class="coach__nav-label"><span class="coach__nav-label--full">Plus</span><span class="coach__nav-label--short">Plus</span></span></button>`
          : ''
      }</nav>
      <div class="coach__nav-foot">
        <p class="coach__demo-line">Démo, comptes et données simulés.</p>
        <a class="coach__nav-link" href="#/accueil">${icon('home', { size: 18 })} Choisir un espace</a>
        <button class="coach__nav-link" data-action="reset-demo" type="button">${icon('reset', { size: 18 })} Réinitialiser la démo</button>
        <a class="coach__nav-link" href="${siteUrl}" target="_blank" rel="noopener noreferrer">${icon('external', { size: 18 })} optima-mind.com</a>
        ${personaBlock()}
      </div>
    </aside>

    <div class="coach__main" id="coach-main">${content}</div>

    <div class="mobilemenu" data-mobile-menu hidden>
      <button class="mobilemenu__scrim" type="button" data-action="mobile-menu-close" aria-label="Fermer le menu"></button>
      <aside class="mobilemenu__panel" role="dialog" aria-modal="true" aria-label="Menu de l’espace">
        <header class="mobilemenu__head">
          <div class="mobilemenu__brand">
            <img src="assets/img/om-logo-mark-white.webp" alt="" width="22" height="21">
            <span class="wordmark">O’MIND</span>
          </div>
          <button class="mobilemenu__close" type="button" data-action="mobile-menu-close" aria-label="Fermer le menu">${icon('close', { size: 20 })}</button>
        </header>
        <p class="mobilemenu__space">${title}</p>
        <nav class="mobilemenu__nav" aria-label="${navLabel ?? `Navigation de ${title}`}">${mobileMenuItems(active, items)}</nav>
        <div class="mobilemenu__foot">
          ${personaBlock()}
          <a class="mobilemenu__link" href="#/accueil">${icon('home', { size: 18 })} Choisir un espace</a>
          <button class="mobilemenu__link" data-action="reset-demo" type="button">${icon('reset', { size: 18 })} Réinitialiser la démo</button>
          <a class="mobilemenu__link" href="${siteUrl}" target="_blank" rel="noopener noreferrer">${icon('external', { size: 18 })} optima-mind.com</a>
          <p class="mobilemenu__demo">Démo, comptes et données simulés.</p>
        </div>
      </aside>
    </div>
  </div>`;
}

export function pageHead({ eyebrow, title, subtitle, action = '', breadcrumb = '' }) {
  return `<header class="coach-page-head">
    ${breadcrumb ? `<p class="breadcrumb">${breadcrumb}</p>` : ''}
    <div class="coach-page-head__row">
      <div>
        <p class="eyebrow">${eyebrow}</p>
        <h1 class="display display--page" id="view-title">${title}</h1>
        <p class="coach-page-head__sub">${subtitle}</p>
      </div>
      ${action}
    </div>
  </header>`;
}

function lastCheckin(athlete) {
  if (!athlete.checkins.length) return null;
  return [...athlete.checkins].sort((a, b) => b.date.localeCompare(a.date))[0];
}

function assignmentAction(athlete, { compact = false } = {}) {
  const status = athlete.assignment?.status ?? null;
  if (!status) {
    return `<button class="btn btn--primary ${compact ? 'btn--small' : ''}" data-action="open-test-catalog" data-athlete="${athlete.id}" type="button" aria-label="Attribuer un test à ${escapeHTML(athlete.firstName)}">Attribuer un test</button>`;
  }
  if (status === 'todo') {
    return `<button class="btn btn--primary ${compact ? 'btn--small' : ''}" data-action="send-questionnaire" data-athlete="${athlete.id}" type="button" aria-label="Marquer le questionnaire comme envoyé à ${escapeHTML(athlete.firstName)}">Marquer comme envoyé</button>`;
  }
  if (status === 'in_progress') {
    return `<button class="btn btn--primary ${compact ? 'btn--small' : ''}" data-action="simulate-questionnaire" data-athlete="${athlete.id}" type="button" aria-label="Simuler la réponse de ${escapeHTML(athlete.firstName)} au questionnaire">Simuler la réponse</button>`;
  }
  return `<button class="btn btn--outline ${compact ? 'btn--small' : ''}" data-action="open-test-catalog" data-athlete="${athlete.id}" type="button" aria-label="Attribuer un nouveau test à ${escapeHTML(athlete.firstName)}">Attribuer un test</button>`;
}

export function coachDashboardView({ state }) {
  const athletes = Object.values(state.athletes);
  const pending = athletes.filter(
    (athlete) => athlete.assignment && athlete.assignment.status !== 'completed',
  );
  const withoutAssignment = athletes.filter((athlete) => !athlete.assignment);
  const alertRows = athletes
    .map((athlete) => ({ athlete, alert: buildAlert(athlete) }))
    .filter((row) => row.alert && !state.alertsSeen?.[row.athlete.id]);
  const attentionIds = new Set([
    ...pending.map((athlete) => athlete.id),
    ...withoutAssignment.map((athlete) => athlete.id),
    ...alertRows.map((row) => row.athlete.id),
  ]);
  const attentionCount = attentionIds.size;
  const sharedCount = athletes.reduce((total, athlete) => total + athlete.shared.length, 0);
  const latestCheckins = athletes
    .map((athlete) => ({ athlete, checkin: lastCheckin(athlete) }))
    .filter((row) => row.checkin)
    .sort((a, b) => b.checkin.date.localeCompare(a.checkin.date));

  const todayLabel = new Intl.DateTimeFormat('fr-BE', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const tasks = [];
  alertRows.forEach(({ athlete, alert }) => {
    tasks.push({
      title: alert.text,
      meta: '5 derniers jours, à regarder',
      href: `#/coach/sportifs/${athlete.id}?tab=bilans&focus=alert`,
      athlete,
      tone: 'alert',
      spark: alertSparkline(athlete.checkins, alert.measures[0].key),
    });
  });
  pending.forEach((athlete) => {
    tasks.push({
      title: `Questionnaire 4C, ${athlete.name}`,
      meta: STATUS[athlete.assignment.status].label,
      href: `#/coach/sportifs/${athlete.id}`,
      athlete,
      tone: athlete.assignment.status === 'todo' ? 'warn' : 'info',
    });
  });
  withoutAssignment.forEach((athlete) => {
    tasks.push({
      title: `Attribuer un questionnaire, ${athlete.name}`,
      meta: 'Aucun questionnaire',
      href: `#/coach/sportifs/${athlete.id}`,
      athlete,
      tone: 'neutral',
    });
  });

  const content = `
    ${pageHead({
      eyebrow: `Tableau de bord, ${todayLabel}`,
      title: 'Bonjour Aga',
      subtitle: COACH.role,
      action: `<button class="btn btn--primary" data-action="go" data-href="#/coach/questionnaires" type="button">${icon('clipboard', { size: 17 })} Suivre les questionnaires</button>`,
    })}

    <div class="stats">
      <article class="stat">
        <span class="stat__label">Sportifs suivis</span>
        <strong>${athletes.length}</strong>
        <small>${athletes.map((athlete) => athlete.firstName).join(', ')}</small>
      </article>
      <article class="stat">
        <span class="stat__label">À regarder</span>
        <strong>${attentionCount}</strong>
        <small>${attentionCount === 0 ? 'Aucun sportif pour l’instant' : attentionCount === 1 ? '1 sportif à regarder' : `${attentionCount} sportifs à regarder`}</small>
      </article>
      <article class="stat">
        <span class="stat__label">Ressources partagées</span>
        <strong>${sharedCount}</strong>
        <small>dans les espaces sportifs</small>
      </article>
    </div>

    <div class="coach-grid">
      <section class="card">
        <header class="card__head">
          <div>
            <h2>À regarder</h2>
            <p class="attention-summary">${attentionCount === 0 ? 'Aucun sportif à regarder' : attentionCount === 1 ? '1 sportif à regarder' : `${attentionCount} sportifs à regarder`}</p>
          </div>
          <a class="text-link text-link--small" href="#/coach/questionnaires">Tout voir</a>
        </header>
        ${tasks.length
          ? `<ul class="task-list">
              ${tasks
                .map(
                  (task) => `<li>
                    <a class="task ${task.tone === 'alert' ? 'task--alert' : ''}" href="${task.href}">
                      ${avatar(task.athlete, { size: 'sm' })}
                      <span class="task__copy">
                        <strong>${task.title}</strong>
                        <small>${task.meta}</small>
                      </span>
                      ${task.spark ? `<span class="task__spark">${task.spark}</span>` : ''}
                      <span class="task__dot task__dot--${task.tone}"></span>
                      ${icon('chevronRight', { size: 17 })}
                    </a>
                  </li>`,
                )
                .join('')}
            </ul>`
          : `<div class="empty empty--light empty--inline"><span class="empty__icon">${icon('check', { size: 20 })}</span><p class="empty__title">Tout est à jour</p></div>`}
      </section>

      <section class="card">
        <header class="card__head">
          <h2>Derniers bilans</h2>
          <span class="pill pill--outline">Fictifs</span>
        </header>
        ${latestCheckins.length
          ? `<ul class="checkin-list">
              ${latestCheckins
                .map(
                  ({ athlete, checkin }) => `<li>
                    <a class="checkin-row" href="#/coach/sportifs/${athlete.id}?tab=bilans">
                      <span class="checkin-row__who">
                        <strong>${athlete.firstName}</strong>
                        <small>${relativeTime(`${checkin.date}T12:00:00`)}</small>
                      </span>
                      <span class="checkin-row__values">
                        <span><em>H</em>${checkin.mood}</span>
                        <span><em>É</em>${checkin.energy}</span>
                        <span><em>S</em>${checkin.sleep}</span>
                      </span>
                    </a>
                  </li>`,
                )
                .join('')}
            </ul>`
          : `<div class="empty empty--light empty--inline"><p class="empty__title">Aucun bilan</p></div>`}
      </section>
    </div>

    <section class="card card--library">
      <header class="card__head">
        <div>
          <p class="eyebrow">Bibliothèque</p>
          <h2>Ressources récentes</h2>
        </div>
        <a class="text-link text-link--small" href="#/coach/ressources">Partager une ressource</a>
      </header>
      <div class="resource-mini-grid">
        ${['respiration', 'recentrage', 'video']
          .map((id) => {
            const resource = getResource(id);
            return `<button class="resource-mini" data-action="open-share" data-athlete="lea" data-resource="${id}" type="button">
              <span class="resource-mini__icon">${icon(id === 'respiration' ? 'wind' : id === 'video' ? 'video' : 'target', { size: 20 })}</span>
              <span class="resource-mini__copy">
                <strong>${resource.title}</strong>
                <small>${resource.kind}, ${resource.duration}</small>
              </span>
              <span class="resource-mini__send">${icon('send', { size: 15 })}</span>
            </button>`;
          })
          .join('')}
      </div>
    </section>
  `;

  return shell({ active: 'dashboard', content });
}

export function coachAthletesView({ state }) {
  const athletes = Object.values(state.athletes);
  const content = `
    ${pageHead({
      eyebrow: 'Suivi',
      title: 'Sportifs',
      subtitle: `${athletes.length} sportifs suivis, comptes de démonstration`,
      action: `<span class="pill pill--outline">${icon('users', { size: 14 })} ${athletes.length} fiches</span>`,
    })}

    <section class="card card--flush">
      <div class="athlete-table">
        <div class="athlete-table__head" aria-hidden="true">
          <span>Sportif</span>
          <span>Dernier bilan</span>
          <span>Profil 4C</span>
          <span>Questionnaire</span>
          <span class="sr-only">Ouvrir</span>
        </div>
        ${athletes
          .map((athlete) => {
            const checkin = lastCheckin(athlete);
            const profile = athlete.profile;
            const rowLabel = [
              athlete.name,
              athlete.sport,
              checkin
                ? `dernier bilan ${relativeTime(`${checkin.date}T12:00:00`)}, humeur ${checkin.mood}, énergie ${checkin.energy}, sommeil ${checkin.sleep}`
                : 'aucun bilan',
              profile
                ? `profil 4C ${formatScore(averageScore(profile))}/5`
                : 'profil 4C en attente',
              athlete.assignment
                ? `questionnaire ${STATUS[athlete.assignment.status].label.toLowerCase()}`
                : 'questionnaire non attribué',
              'ouvrir la fiche',
            ].join(', ');
            return `<a class="athlete-row" href="#/coach/sportifs/${athlete.id}" aria-label="${escapeHTML(rowLabel)}">
              <span class="athlete-row__who">
                ${avatar(athlete, { size: 'md' })}
                <span>
                  <strong>${athlete.name}${athlete.demoAccount ? ' <em class="chip chip--demo">Démo</em>' : ''}</strong>
                  <small>${athlete.sport}, ${athlete.club}</small>
                </span>
              </span>
              <span class="athlete-row__checkin">
                ${checkin
                  ? `<strong>${relativeTime(`${checkin.date}T12:00:00`)}</strong><small>H ${checkin.mood}, É ${checkin.energy}, S ${checkin.sleep}</small>`
                  : '<small>—</small>'}
              </span>
              <span class="athlete-row__score">
                ${profile ? `<strong>${formatScore(averageScore(profile))}<small>/5</small></strong>` : '<small>En attente</small>'}
              </span>
              <span class="athlete-row__status">
                ${athlete.assignment ? statusChip(athlete.assignment.status) : '<span class="status status--muted">Non attribué</span>'}
              </span>
              <span class="athlete-row__chev">${icon('chevronRight', { size: 18 })}</span>
            </a>`;
          })
          .join('')}
      </div>
    </section>

    <p class="coach-note">${icon('info', { size: 15 })}<span>Les fiches, bilans et questionnaires sont fictifs. Les actions d’attribution et de partage sont simulées et persistées localement.</span></p>
  `;
  return shell({ active: 'athletes', content });
}

function shareList(athlete) {
  if (!athlete.shared.length) {
    return `<div class="empty empty--light empty--inline">
      <span class="empty__icon">${icon('layers', { size: 20 })}</span>
      <p class="empty__title">Aucune ressource partagée</p>
      <button class="btn btn--outline btn--small" data-action="open-share" data-athlete="${athlete.id}" type="button">Partager une ressource</button>
    </div>`;
  }
  return `<ul class="shared-list">
    ${athlete.shared
      .map((share) => {
        const resource = getResource(share.resourceId);
        return `<li class="shared-list__row">
          <span class="shared-list__icon">${icon(resource?.category === 'Vidéo' ? 'video' : resource?.category === 'Respiration' ? 'wind' : 'target', { size: 18 })}</span>
          <span class="shared-list__copy">
            <strong>${resource?.title ?? 'Ressource'}</strong>
            <small>${resource?.kind ?? ''}, partagée ${relativeTime(share.sharedAt)}</small>
            ${share.message ? `<em>« ${escapeHTML(share.message)} »</em>` : ''}
          </span>
          <button class="icon-btn" data-action="open-share" data-athlete="${athlete.id}" data-resource="${share.resourceId}" aria-label="Renvoyer ${resource?.title ?? 'cette ressource'}" type="button">${icon('send', { size: 16 })}</button>
        </li>`;
      })
      .join('')}
  </ul>`;
}

function questionnaireCard(athlete) {
  const assignment = athlete.assignment;
  return `<section class="card">
    <header class="card__head">
      <h2>Questionnaire 4C</h2>
      ${assignment ? statusChip(assignment.status) : '<span class="status status--muted">Non attribué</span>'}
    </header>
    <div class="questionnaire-card">
      <span class="questionnaire-card__icon">${icon('clipboard', { size: 20 })}</span>
      <div class="questionnaire-card__copy">
        <strong>Profil 4C, 20 affirmations</strong>
        <small>${assignment
          ? assignment.completedAt
            ? `Complété le ${formatDate(assignment.completedAt, { year: 'numeric' })}`
            : assignment.status === 'in_progress'
              ? `Envoyé le ${formatDate(assignment.sentAt, { year: 'numeric' })}, en attente de réponse`
              : `Attribué le ${formatDate(assignment.assignedAt, { year: 'numeric' })}, pas encore envoyé`
          : 'Aucun questionnaire attribué pour le moment.'}</small>
      </div>
    </div>
    <p class="questionnaire-card__note">${assignment?.status === 'completed'
      ? 'La réponse a été simulée dans cette démo. Le profil 4C est visible ci-contre.'
      : 'Attribution et réponse simulées : aucun email n’est envoyé. Le statut évolue avec le bouton en haut de la fiche.'}</p>
  </section>`;
}

export function coachQuestionnairesView({ state }) {
  const athletes = Object.values(state.athletes);
  const pending = athletes.filter(
    (athlete) => athlete.assignment && athlete.assignment.status !== 'completed',
  ).length;
  const completed = athletes.filter((athlete) => athlete.assignment?.status === 'completed').length;

  const content = `
    ${pageHead({
      eyebrow: 'Suivi',
      title: 'Questionnaires',
      subtitle: `${pending} en attente, ${completed} complété${completed > 1 ? 's' : ''}, données simulées`,
      action: `<div class="head-actions">
        <span class="pill pill--outline">${icon('clipboard', { size: 14 })} 4C, 20 affirmations</span>
        <button class="btn btn--primary btn--small" data-action="open-test-catalog" type="button">Attribuer un test</button>
      </div>`,
    })}

    <section class="card card--flush">
      <div class="athlete-table athlete-table--quest">
        <div class="athlete-table__head" aria-hidden="true">
          <span>Sportif</span>
          <span>Statut</span>
          <span>Attribué</span>
          <span>Action</span>
        </div>
        ${athletes
          .map(
            (athlete) => `<div class="athlete-row athlete-row--static">
              <span class="athlete-row__who">
                ${avatar(athlete, { size: 'md' })}
                <span><strong>${athlete.name}</strong><small>${athlete.sport}</small></span>
              </span>
              <span>${athlete.assignment ? statusChip(athlete.assignment.status) : '<span class="status status--muted">Non attribué</span>'}</span>
              <span class="muted-cell">${athlete.assignment ? formatDate(athlete.assignment.assignedAt, { year: 'numeric' }) : '—'}</span>
              <span>${assignmentAction(athlete, { compact: true })}</span>
            </div>`,
          )
          .join('')}
      </div>
    </section>

    <section class="card">
      <header class="card__head">
        <div><p class="eyebrow">Catalogue</p><h2>Tests disponibles</h2></div>
        <span class="pill pill--outline">${TEST_CATALOG.length} tests</span>
      </header>
      <div class="test-catalog-grid">
        ${TEST_CATALOG.map(
          (test) => `<article class="test-catalog-item ${test.available ? '' : 'is-soon'}">
            <div class="test-catalog-item__top">
              <h3>${escapeHTML(test.name)}</h3>
              ${test.available ? '<span class="status status--success">Disponible</span>' : '<span class="pill pill--soon">Bientôt</span>'}
            </div>
            <p>${escapeHTML(test.description)}</p>
            ${test.available
              ? `<button class="btn btn--outline btn--small" data-action="open-test-catalog" type="button">Attribuer</button>`
              : `<button class="btn btn--outline btn--small" type="button" disabled>Bientôt</button><p class="fineprint">Ce test n’est pas encore disponible. Son contenu est en préparation avec Aga.</p>`}
          </article>`,
        ).join('')}
      </div>
    </section>

    <p class="coach-note">${icon('info', { size: 15 })}<span>Le statut évolue à chaque action, d’abord à faire, puis envoyé, puis complété. La réponse du sportif est simulée pour la démonstration.</span></p>
  `;
  return shell({ active: 'questionnaires', content });
}

export function coachResourcesView({ state }) {
  const content = `
    ${pageHead({
      eyebrow: 'Bibliothèque',
      title: 'Ressources',
      subtitle: 'Ce que tu peux partager après une séance, 3 contenus de démonstration',
      action: `<button class="btn btn--primary" data-action="open-share" data-athlete="lea" type="button">${icon('send', { size: 16 })} Partager à Léa</button>`,
    })}

    <div class="library-grid">
      ${['respiration', 'recentrage', 'video']
        .map((id) => {
          const resource = getResource(id);
          const shares = Object.values(state.athletes).flatMap((athlete) =>
            athlete.shared
              .filter((share) => share.resourceId === id)
              .map((share) => ({ athlete, share })),
          );
          return `<article class="library-card">
            <span class="library-card__icon">${icon(id === 'respiration' ? 'wind' : id === 'video' ? 'video' : 'target', { size: 22 })}</span>
            <p class="eyebrow">${resource.kind}, ${resource.duration}</p>
            <h2>${resource.title}</h2>
            <p>${resource.pitch}</p>
            <div class="library-card__foot">
              <span class="library-card__count">${shares.length ? `Partagée à ${shares.map((row) => row.athlete.firstName).join(', ')}` : 'Pas encore partagée'}</span>
              <button class="btn btn--outline btn--small" data-action="open-share" data-athlete="lea" data-resource="${id}" type="button">Partager</button>
            </div>
          </article>`;
        })
        .join('')}
    </div>

    <section class="card">
      <header class="card__head"><h2>Derniers partages</h2></header>
      ${Object.values(state.athletes).some((athlete) => athlete.shared.length)
        ? `<ul class="shared-list">
            ${Object.values(state.athletes)
              .flatMap((athlete) => athlete.shared.map((share) => ({ athlete, share })))
              .sort((a, b) => b.share.sharedAt.localeCompare(a.share.sharedAt))
              .map(({ athlete, share }) => {
                const resource = getResource(share.resourceId);
                return `<li class="shared-list__row">
                  <span class="shared-list__icon">${icon(resource?.category === 'Vidéo' ? 'video' : 'target', { size: 18 })}</span>
                  <span class="shared-list__copy">
                    <strong>${resource?.title}</strong>
                    <small>à ${athlete.name}, ${relativeTime(share.sharedAt)}</small>
                  </span>
                  <a class="icon-btn" href="#/coach/sportifs/${athlete.id}?tab=ressources" aria-label="Ouvrir la fiche de ${athlete.name}">${icon('chevronRight', { size: 17 })}</a>
                </li>`;
              })
              .join('')}
          </ul>`
        : `<div class="empty empty--light empty--inline"><span class="empty__icon">${icon('layers', { size: 20 })}</span><p class="empty__title">Aucun partage pour l’instant</p></div>`}
      <p class="fineprint">Les ressources sont des exemples. La vidéo n’est pas hébergée dans ce prototype.</p>
    </section>
  `;
  return shell({ active: 'resources', content });
}


