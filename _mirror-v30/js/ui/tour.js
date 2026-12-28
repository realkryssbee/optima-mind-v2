/**
 * O’MIND, visite guidée du coach : 15 étapes, 4 chapitres.
 * Le voile et la zone éclairée se posent au-dessus de l’application, sans la modifier.
 * Le déroulé est un tableau de données (id, chapitre, route, persona, cible,
 * titre, texte, aRetenir, interactive) séparé de la logique.
 */

export const TOUR_CHAPITRES = [
  { label: 'Le bilan du coach' },
  { label: 'Aga lit le bilan' },
  { label: 'Le quotidien du coach' },
  { label: 'Trois mois plus tard' },
];

export const TOUR_ETAPES = [
  {
    id: 'julien-arrive',
    chapitre: 0,
    route: '#/entraineur',
    persona: 'julien',
    cible: 'dashboard-empty',
    titre: 'Julien arrive',
    texte: 'Julien vient d’arriver. Rien n’est encore rempli : tout commence par son bilan.',
  },
  {
    id: 'bilan-intro',
    chapitre: 0,
    route: '#/entraineur/bilan',
    persona: 'julien',
    cible: 'bilan-start',
    titre: 'Le bilan O’MIND Coach',
    texte: '27 affirmations, environ 8 minutes. Il répond pour les trois derniers mois.',
  },
  {
    id: 'bilan-question',
    chapitre: 0,
    route: '#/entraineur/bilan?etape=questions',
    persona: 'julien',
    cible: 'bilan-scale',
    titre: 'Une réponse par affirmation',
    texte: 'De « Jamais » à « Toujours ou presque ». « Non applicable » ne compte pas dans le calcul.',
  },
  {
    id: 'bilan-forces',
    chapitre: 0,
    route: '#/entraineur/profil',
    persona: 'claire',
    cible: 'bilan-strengths',
    titre: 'Trois forces, deux axes',
    texte: 'Ce qu’elle fait déjà bien et ce qu’elle peut travailler.',
    aRetenir: 'Aucun score global, aucune comparaison avec d’autres coachs.',
  },
  {
    id: 'bilan-demande',
    chapitre: 0,
    route: '#/entraineur/profil',
    persona: 'claire',
    cible: 'bilan-ask-aga',
    titre: 'Elle choisit d’être accompagnée',
    texte: 'Claire peut demander à Aga de l’accompagner. C’est elle qui décide.',
  },
  {
    id: 'aga-liste',
    chapitre: 1,
    route: '#/coach/coachs',
    persona: 'aga',
    cible: 'coach-row-claire',
    titre: 'La demande arrive chez Aga',
    texte: 'La demande de Claire apparaît dans sa liste.',
    aRetenir: 'La liste ne classe pas les coachs entre eux.',
  },
  {
    id: 'aga-bilan',
    chapitre: 1,
    route: '#/coach/coachs/claire?tab=bilans',
    persona: 'aga',
    cible: 'fiche-bilan',
    titre: 'Elle lit chaque réponse',
    texte: 'Aga ne s’arrête pas au résumé : elle lit le bilan réponse par réponse.',
  },
  {
    id: 'aga-pistes',
    chapitre: 1,
    route: '#/coach/coachs/claire',
    persona: 'aga',
    cible: 'fiche-pistes',
    titre: 'Des pistes, pas des consignes',
    texte: 'Elle relève ce qui mérite d’être exploré et prépare ses questions. C’est Claire qui choisira son point de travail.',
    aRetenir: 'Aga ne fixe jamais l’objectif à la place du coach.',
    interactive: true,
  },
  {
    id: 'aga-ressource',
    chapitre: 1,
    route: '#/coach/coachs/claire',
    persona: 'aga',
    cible: 'fiche-resource',
    titre: 'De quoi nourrir sa réflexion',
    texte: 'Une vidéo ou une fiche pratique, partagée avec le coach.',
  },
  {
    id: 'aga-notes',
    chapitre: 1,
    route: '#/coach/coachs/claire?tab=notes',
    persona: 'aga',
    cible: 'fiche-notes',
    titre: 'Ses notes restent privées',
    texte: 'Ses observations restent privées. Le coach ne les voit pas.',
  },
  {
    id: 'coach-objectif',
    chapitre: 2,
    route: '#/entraineur',
    persona: 'thomas',
    cible: 'dashboard-objective',
    titre: 'Son objectif, choisi par lui',
    texte: 'Après son échange avec Aga, Thomas a choisi lui-même son point de travail et ses premières actions. Il s’y engage parce que c’est le sien.',
    aRetenir: 'Chaque entrée du journal peut rester privée ou être partagée avec Aga.',
  },
  {
    id: 'coach-journal',
    chapitre: 2,
    route: '#/entraineur',
    persona: 'thomas',
    cible: 'dashboard-journal',
    titre: 'Une note après la séance',
    texte: 'Après chaque séance, une note courte. Il choisit ce qu’il partage avec Aga.',
    interactive: true,
  },
  {
    id: 'coach-equipe',
    chapitre: 2,
    route: '#/entraineur/equipe',
    persona: 'thomas',
    cible: 'team-state',
    titre: 'Son équipe en un coup d’œil',
    texte: 'Les bilans de ses joueurs et les présences importées de Twizzit.',
  },
  {
    id: 'coach-evolution',
    chapitre: 3,
    route: '#/entraineur/profil',
    persona: 'thomas',
    cible: 'profil-evolution',
    titre: 'Ce qui a bougé',
    texte: 'Chaque dimension avec sa progression depuis septembre.',
  },
  {
    id: 'coach-suite',
    chapitre: 3,
    route: '#/entraineur/parcours',
    persona: 'thomas',
    cible: 'parcours-next',
    titre: 'La suite, décidée ensemble',
    texte: 'Thomas et Aga font le point et choisissent ensemble la suite. La visite se termine, l’appli reste ouverte pour explorer.',
  },
];

const MOBILE_WIDTH = 600;
const TOTAL = TOUR_ETAPES.length;

let root = null;
let active = false;
let index = 0;
let deps = { navigate: null, setPersona: null };
let launcher = null;
let paintFrame = 0;
let resizeObserver = null;
let currentTarget = null;

const CHAPITRE_DEBUT = TOUR_CHAPITRES.map((_, c) => TOUR_ETAPES.findIndex((s) => s.chapitre === c));
const CHAPITRE_TOTAL = TOUR_CHAPITRES.map((_, c) => TOUR_ETAPES.filter((s) => s.chapitre === c).length);

export function initTour({ navigate, setPersona }) {
  deps = { navigate, setPersona };
}

function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isMobile() {
  return window.innerWidth <= MOBILE_WIDTH;
}

/* ------------------------------------------------------------------ */
/* Construction du voile, de la bulle et de la barre des chapitres     */
/* ------------------------------------------------------------------ */

function ensureRoot() {
  if (root) return root;
  root = document.createElement('div');
  root.className = 'tour-root';
  root.dataset.interactive = 'false';
  root.innerHTML = `
    <div class="tour-guards" aria-hidden="true">
      <div class="tour-guard" data-guard="top"></div>
      <div class="tour-guard" data-guard="right"></div>
      <div class="tour-guard" data-guard="bottom"></div>
      <div class="tour-guard" data-guard="left"></div>
    </div>
    <div class="tour-hole" aria-hidden="true"></div>
    <section class="tour-bubble" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text" tabindex="-1">
      <div class="tour-bubble__top">
        <p class="tour-count" data-tour-count></p>
        <button class="tour-quit" type="button" data-tour-quit>Quitter</button>
      </div>
      <h2 class="tour-title" id="tour-title"></h2>
      <p class="tour-text" id="tour-text"></p>
      <p class="tour-remember" data-tour-remember></p>
      <div class="tour-bubble__actions">
        <button class="tour-btn tour-btn--ghost" type="button" data-tour-prev>Précédent</button>
        <button class="tour-btn tour-btn--primary" type="button" data-tour-next>Suivant</button>
      </div>
      <span class="tour-arrow" aria-hidden="true"></span>
    </section>
    <aside class="tour-chapters" aria-label="Chapitres de la visite">
      ${TOUR_CHAPITRES.map(
        (chapitre, c) => `<button class="tour-chapter" type="button" data-tour-chapter="${c}" aria-label="Chapitre ${c + 1}, ${chapitre.label}">
          <span class="tour-chapter__bar"><span class="tour-chapter__fill" data-tour-fill="${c}"></span></span>
          <span class="tour-chapter__label">${chapitre.label}</span>
        </button>`,
      ).join('')}
    </aside>
    <div class="sr-only" aria-live="polite" data-tour-live></div>
  `;
  document.body.appendChild(root);

  root.querySelector('[data-tour-quit]').addEventListener('click', () => endTour());
  root.querySelector('[data-tour-prev]').addEventListener('click', () => go(index - 1));
  root.querySelector('[data-tour-next]').addEventListener('click', () => {
    if (index >= TOTAL - 1) endTour();
    else go(index + 1);
  });
  root.querySelectorAll('[data-tour-chapter]').forEach((button) => {
    button.addEventListener('click', () => go(CHAPITRE_DEBUT[Number(button.dataset.tourChapter)]));
  });
  return root;
}

function el(selector) {
  return root?.querySelector(selector) ?? null;
}

/* ------------------------------------------------------------------ */
/* Contenu de la bulle et chapitres                                    */
/* ------------------------------------------------------------------ */

function updateChrome() {
  const step = TOUR_ETAPES[index];
  el('[data-tour-count]').textContent = `Étape ${index + 1} sur ${TOTAL}`;
  el('.tour-title').textContent = step.titre;
  el('.tour-text').textContent = step.texte;
  const remember = el('[data-tour-remember]');
  remember.hidden = !step.aRetenir;
  remember.textContent = step.aRetenir ?? '';
  el('[data-tour-prev]').hidden = index === 0;
  el('[data-tour-next]').textContent = index === TOTAL - 1 ? 'Terminer la visite' : 'Suivant';
  el('[data-tour-live]').textContent = `Étape ${index + 1} sur ${TOTAL}, ${step.titre}`;
  TOUR_CHAPITRES.forEach((chapitre, c) => {
    const fill = el(`[data-tour-fill="${c}"]`);
    let ratio = 0;
    if (c < step.chapitre) ratio = 1;
    else if (c === step.chapitre) ratio = (index - CHAPITRE_DEBUT[c] + 1) / CHAPITRE_TOTAL[c];
    if (fill) fill.style.width = `${Math.round(ratio * 100)}%`;
    const button = el(`[data-tour-chapter="${c}"]`);
    button?.classList.toggle('is-current', c === step.chapitre);
    if (button) button.setAttribute('aria-current', c === step.chapitre ? 'true' : 'false');
  });
}

/* ------------------------------------------------------------------ */
/* Responsive : bulle ancrée ou feuille en bas sur mobile              */
/* ------------------------------------------------------------------ */

function applyResponsive() {
  const mobile = isMobile();
  root.classList.toggle('tour-root--mobile', mobile);
  /* Le temps de la visite, on ajoute de l'espace de défilement en bas de
     page pour que la zone éclairée reste au-dessus du bandeau ou de la feuille. */
  document.body.classList.toggle('tour-pad', active);
  document.body.classList.toggle('tour-active', active);
  const bubble = el('.tour-bubble');
  const chapters = el('.tour-chapters');
  const title = el('.tour-title');
  if (mobile) {
    if (chapters.parentElement !== bubble) bubble.insertBefore(chapters, title);
  } else if (chapters.parentElement !== root) {
    root.appendChild(chapters);
  }
}

/* ------------------------------------------------------------------ */
/* Défilement vers la cible                                            */
/* ------------------------------------------------------------------ */

function scrollParent(node) {
  let parent = node.parentElement;
  while (parent && parent !== document.body && parent !== document.documentElement) {
    const style = getComputedStyle(parent);
    if (/(auto|scroll|overlay)/.test(style.overflowY) && parent.scrollHeight > parent.clientHeight + 1) return parent;
    parent = parent.parentElement;
  }
  return null;
}

function chaptersTop() {
  const chapters = el('.tour-chapters');
  return chapters && chapters.parentElement === root ? chapters.getBoundingClientRect().top : window.innerHeight;
}

function visibleBottom() {
  const vh = window.innerHeight;
  if (isMobile()) {
    const bubble = el('.tour-bubble');
    return vh - bubble.getBoundingClientRect().height - 12;
  }
  return chaptersTop() - 12;
}

function scrollToTarget(target) {
  const behavior = reducedMotion() ? 'auto' : 'smooth';
  const rect = target.getBoundingClientRect();
  const vw = window.innerWidth;
  const bubble = el('.tour-bubble');
  const mobile = isMobile();
  const bottom = visibleBottom();
  const container = scrollParent(target);
  const top = container ? Math.max(container.getBoundingClientRect().top, 0) : 0;
  const available = bottom - top;
  const bw = bubble.offsetWidth;
  const bh = bubble.offsetHeight;
  const gap = 24;
  const beside =
    !mobile && (vw - 16 - (rect.right + 8) - gap >= bw || rect.left - 8 - 16 - gap >= bw);
  let desiredCenter;
  if (beside) desiredCenter = top + available / 2;
  else desiredCenter = top + 8 + rect.height / 2;
  const delta = rect.top + rect.height / 2 - desiredCenter;
  if (Math.abs(delta) > 2) {
    if (container) container.scrollTo({ top: container.scrollTop + delta, behavior });
    else window.scrollTo({ top: window.scrollY + delta, behavior });
  }
}

/* ------------------------------------------------------------------ */
/* Placement de la zone éclairée et de la bulle                        */
/* ------------------------------------------------------------------ */

function placeGuard(name, x, y, w, h) {
  const guard = el(`[data-guard="${name}"]`);
  if (!guard) return;
  if (w <= 0 || h <= 0) {
    guard.style.display = 'none';
    return;
  }
  guard.style.display = 'block';
  guard.style.left = `${x}px`;
  guard.style.top = `${y}px`;
  guard.style.width = `${w}px`;
  guard.style.height = `${h}px`;
}

function targetRadius(target) {
  const radius = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;
  return radius ? Math.min(28, radius + 4) : 16;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function paint() {
  if (!active || !root || root.hidden || root.classList.contains('tour-root--paused')) return;
  const step = TOUR_ETAPES[index];
  const target = document.querySelector(`[data-tour="${step.cible}"]`);
  const hole = el('.tour-hole');
  const bubble = el('.tour-bubble');
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mobile = isMobile();

  const missing = !target || (target.getBoundingClientRect().width === 0 && target.getBoundingClientRect().height === 0);
  if (missing) {
    hole.style.display = 'none';
    placeGuard('top', 0, 0, vw, vh);
    placeGuard('right', 0, 0, 0, 0);
    placeGuard('bottom', 0, 0, 0, 0);
    placeGuard('left', 0, 0, 0, 0);
    bubble.dataset.side = 'none';
    if (!mobile) {
      const bw = bubble.offsetWidth;
      const bh = bubble.offsetHeight;
      bubble.style.left = `${Math.max(16, (vw - bw) / 2)}px`;
      bubble.style.top = `${Math.max(16, (vh - bh) / 2)}px`;
    }
    return;
  }

  const rect = target.getBoundingClientRect();
  const pad = 8;
  let hx = rect.left - pad;
  let hy = rect.top - pad;
  let hw = rect.width + pad * 2;
  let hh = rect.height + pad * 2;

  /* La zone éclairée ne passe jamais sous le bandeau (ou la feuille mobile)
     ni hors de l'écran : on la borne à la partie utile. */
  const bubbleBox = bubble.getBoundingClientRect();
  const barTop = mobile ? bubbleBox.top - 8 : chaptersTop() - 8;
  hx = Math.max(0, hx);
  hy = Math.max(0, hy);
  hw = Math.max(0, Math.min(vw, hx + hw) - hx);
  hh = Math.max(0, Math.min(barTop, hy + hh) - hy);

  hole.style.display = 'block';
  hole.style.left = `${hx}px`;
  hole.style.top = `${hy}px`;
  hole.style.width = `${hw}px`;
  hole.style.height = `${hh}px`;
  hole.style.borderRadius = `${targetRadius(target)}px`;

  placeGuard('top', 0, 0, vw, Math.max(0, hy));
  placeGuard('bottom', 0, hy + hh, vw, Math.max(0, vh - (hy + hh)));
  placeGuard('left', 0, hy, Math.max(0, hx), hh);
  placeGuard('right', hx + hw, hy, Math.max(0, vw - (hx + hw)), hh);

  if (mobile) {
    bubble.dataset.side = 'none';
    bubble.style.left = '';
    bubble.style.top = '';
    return;
  }

  const limits = {
    left: 8,
    right: vw - 8,
    top: 8,
    bottom: Math.min(vh - 8, chaptersTop() - 8),
  };
  const gap = 24;
  const bw = bubble.offsetWidth;
  const bh = bubble.offsetHeight;
  const holeCx = hx + hw / 2;
  const holeCy = hy + hh / 2;
  const placeTop = (value) => clamp(value, limits.top, Math.max(limits.top, limits.bottom - bh));

  let side = 'none';
  let left;
  let top;
  if (hx + hw + gap + bw <= limits.right) {
    side = 'right';
    left = hx + hw + gap;
    top = placeTop(holeCy - bh / 2);
  } else if (hx - gap - bw >= limits.left) {
    side = 'left';
    left = hx - gap - bw;
    top = placeTop(holeCy - bh / 2);
  } else if (hy + hh + gap + bh <= limits.bottom) {
    side = 'below';
    top = hy + hh + gap;
    left = clamp(holeCx - bw / 2, limits.left, Math.max(limits.left, limits.right - bw));
  } else if (hy - gap - bh >= limits.top) {
    side = 'above';
    top = hy - gap - bh;
    left = clamp(holeCx - bw / 2, limits.left, Math.max(limits.left, limits.right - bw));
  } else {
    side = 'none';
    left = clamp(holeCx - bw / 2, limits.left, Math.max(limits.left, limits.right - bw));
    top = placeTop(holeCy - bh / 2);
  }

  bubble.dataset.side = side;
  bubble.style.left = `${Math.round(left)}px`;
  bubble.style.top = `${Math.round(top)}px`;

  const arrowOffset =
    side === 'right' || side === 'left'
      ? clamp(holeCy - top - 9, 16, bh - 34)
      : clamp(holeCx - left - 9, 16, bw - 34);
  bubble.style.setProperty('--tour-arrow', `${Math.round(arrowOffset)}px`);
}

function schedulePaint() {
  if (!active || paintFrame) return;
  paintFrame = requestAnimationFrame(() => {
    paintFrame = 0;
    paint();
  });
}

/* ------------------------------------------------------------------ */
/* Déroulé                                                             */
/* ------------------------------------------------------------------ */

function showStep() {
  const step = TOUR_ETAPES[index];
  updateChrome();
  applyResponsive();
  const target = document.querySelector(`[data-tour="${step.cible}"]`);
  if (target) scrollToTarget(target);
  paint();
  schedulePaint();
}

function focusTour() {
  if (!active || !root || root.hidden) return;
  if (root.contains(document.activeElement)) return;
  const focusable = el('[data-tour-next]') ?? el('.tour-bubble');
  focusable?.focus({ preventScroll: true });
}

function go(next) {
  if (!active) return;
  const clamped = Math.max(0, Math.min(TOTAL - 1, next));
  index = clamped;
  const step = TOUR_ETAPES[index];
  deps.setPersona?.(step.persona);
  ensureRoot();
  root.hidden = false;
  root.classList.remove('tour-root--paused');
  root.dataset.interactive = step.interactive ? 'true' : 'false';
  updateChrome();
  applyResponsive();
  if (location.hash !== step.route) {
    deps.navigate?.(step.route);
  } else {
    showStep();
  }
  focusTour();
}

/* ------------------------------------------------------------------ */
/* Synchronisation après chaque rendu de l’application                 */
/* ------------------------------------------------------------------ */

export function syncTour() {
  if (!active || !root) return;
  const step = TOUR_ETAPES[index];
  const modalOpen = Boolean(document.querySelector('.modal'));
  const routeMismatch = location.hash !== step.route;
  if (modalOpen || (step.interactive && routeMismatch)) {
    root.classList.add('tour-root--paused');
    return;
  }
  root.classList.remove('tour-root--paused');
  root.hidden = false;
  root.dataset.interactive = step.interactive ? 'true' : 'false';
  showStep();
  focusTour();
}

export function isTourActive() {
  return active;
}

/* ------------------------------------------------------------------ */
/* Clavier, défilement, redimensionnement                              */
/* ------------------------------------------------------------------ */

function focusables() {
  return [...root.querySelectorAll('button, a[href]')].filter(
    (node) => !node.hidden && !node.hasAttribute('disabled') && node.offsetParent !== null,
  );
}

function onKeyDown(event) {
  if (!active || !root || root.hidden || root.classList.contains('tour-root--paused')) return;
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && target.closest('input, textarea, select')) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    endTour();
    return;
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    go(index + 1);
    return;
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    if (index > 0) go(index - 1);
    return;
  }
  if (event.key === 'Enter') {
    const onControl = target instanceof HTMLElement && target.closest('button, a');
    if (!onControl) {
      event.preventDefault();
      if (index >= TOTAL - 1) endTour();
      else go(index + 1);
    }
    return;
  }
  if (event.key === 'Tab') {
    const items = focusables();
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first || !root.contains(document.activeElement)) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last || !root.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  }
}

function onWindowScroll() {
  schedulePaint();
}

function onWindowResize() {
  if (!active) return;
  applyResponsive();
  schedulePaint();
}

function observeTarget() {
  resizeObserver?.disconnect();
  resizeObserver = new ResizeObserver(() => schedulePaint());
  resizeObserver.observe(document.body);
  const step = TOUR_ETAPES[index];
  currentTarget = document.querySelector(`[data-tour="${step.cible}"]`);
  if (currentTarget) resizeObserver.observe(currentTarget);
}

/* ------------------------------------------------------------------ */
/* Lancement et sortie                                                 */
/* ------------------------------------------------------------------ */

export function startTour(from = null) {
  if (active) return;
  active = true;
  launcher = from instanceof HTMLElement ? from : document.activeElement instanceof HTMLElement ? document.activeElement : null;
  index = 0;
  ensureRoot();
  root.hidden = false;
  root.classList.remove('tour-root--paused');
  document.addEventListener('keydown', onKeyDown);
  window.addEventListener('scroll', onWindowScroll, true);
  window.addEventListener('resize', onWindowResize);
  observeTarget();
  go(0);
}

export function endTour() {
  if (!active) return;
  active = false;
  document.body.classList.remove('tour-pad', 'tour-active');
  document.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('scroll', onWindowScroll, true);
  window.removeEventListener('resize', onWindowResize);
  resizeObserver?.disconnect();
  resizeObserver = null;
  if (root) {
    root.hidden = true;
    root.classList.add('tour-root--paused');
  }
  const back = launcher && launcher.isConnected ? launcher : document.getElementById('view-title') ?? document.getElementById('app');
  launcher = null;
  back?.focus?.({ preventScroll: true });
}
