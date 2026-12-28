import { store } from './store.js?v=30';
import { DIMENSIONS, ENTRY_TYPES, getEntryType } from './data.js?v=30';
import { formatScore } from './scoring.js?v=30';
import { clamp, escapeHTML, todayISO } from './utils.js?v=30';
import { icon } from './ui/icons.js?v=30';
import { initTour, startTour, syncTour } from './ui/tour.js?v=30';
import { contextualQuestion } from './ui/carnet.js?v=30';
import { landingView } from './views/landing.js?v=30';
import { messagesView } from './views/messages.js?v=30';
import { repriseView } from './views/reprise.js?v=30';
import { quizIntroView, quizQuestionView } from './views/quiz.js?v=30';
import { resultView } from './views/result.js?v=30';
import { todayView } from './views/today.js?v=30';
import { profileView } from './views/profile.js?v=30';
import { resourcesView } from './views/resources.js?v=30';
import { carnetView, entryComposerView, goalView } from './views/carnet.js?v=30';
import { routinesView } from './views/routines.js?v=30';
import {
  activitiesView,
  activityComposerView,
  deviceView,
} from './views/activities.js?v=30';
import {
  coachAthletesView,
  coachDashboardView,
  coachQuestionnairesView,
  coachResourcesView,
  shell,
} from './views/coach.js?v=30';
import { coachAthleteLiteView as coachAthleteView } from './views/coachAthleteLite.js?v=30';
import { agaCoachesList, agaCoachDetail } from './views/coach5cAga.js?v=30';
import { agaLibraryView } from './views/agaLibrary.js?v=30';
import { agaMessagesView } from './views/agaMessages.js?v=30';
import { agaDocumentsView, agaDocumentPrepareView, agaDocumentReadView } from './views/agaDocuments.js?v=30';
import { agaProfileView } from './views/agaProfile.js?v=30';
import { documentPageHtml, docTitle, coachName as agaCoachName, printDocument } from './ui/agaDoc.js?v=30';
import { toggleAudio, stopAllAudio } from './ui/agaPlayer.js?v=30';
import { handleRecAction, openVocalSheet, startInlineRecorder } from './ui/agaComposer.js?v=30';
import { AGA_MESSAGE_TEMPLATES } from './aga-data.js?v=30';
import { mmss } from './ui/aga.js?v=30';
import {
  bilanView,
  connexionsView,
  dashboard5c,
  fondementsView,
  parcoursView,
  profil5cView,
  resultatsView,
} from './views/entraineur5c.js?v=30';
import {
  agaCoachesView,
  coachResultView,
  coachTestIntroView,
  coachTestQuestionView,
  entraineurDashboardView,
  entraineurFollowUpView,
  entraineurPlayerView,
  entraineurProfileView,
  entraineurTeamView,
} from './views/entraineur.js?v=30';
import { setChartPeriod } from './ui/charts.js?v=30';
import { twizzitAuthSheet } from './ui/twizzit.js?v=30';
import { sessionSheet, testCatalogSheet } from './ui/sessionSheets.js?v=30';
import { TEST_CATALOG } from './fourc-content.js?v=30';
import { collectiveView, collectivesView } from './views/collectives.js?v=30';
import * as documents from './documents.js?v=30';
import {
  activityCommentSheet,
  assignRoutineSheet,
  coachSwitchSheet,
  collectiveFormSheet,
  createRoutineSheet,
  deleteEntrySheet,
  documentSheet,
  exchangeSheet,
  navMoreSheet,
  questionSheet,
  resetSheet,
  resourceSheet,
  routineSheet,
  shareSheet,
  unsavedSwitchSheet,
  libraryAddSheet,
  libraryShareSheet,
  libraryEditSheet,
  msgResourceSheet,
  msgPdfSheet,
  msgAttachSheet,
  pdfPreviewSheet,
  availabilitySheet,
  resourcePreviewSheet,
} from './ui/sheets.js?v=30';

const config = window.OMIND_CONFIG ?? {};
const stage = document.getElementById('stage');
const app = document.getElementById('app');
const sheetRoot = document.getElementById('sheet-root');
const toastRegion = document.getElementById('toast-region');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let activeSheet = null;
let lastFocused = null;
let blockedBackground = [];
let sheetCleanup = [];
let toastTimer = null;
let breathState = null;
let videoTimer = null;
let pendingSwitchHref = null;
let pendingSwitchAthlete = null;
/* Routes de la coque joueur et navigation de l’espace joueur. */
const PLAYER_ACTIVE = {
  today: 'today',
  profile: 'profile',
  resources: 'resources',
  messages: 'messages',
  reprise: 'reprise',
  carnet: 'carnet',
  'carnet-goal': 'carnet',
  'carnet-entry': 'carnet',
  'carnet-routines': 'carnet',
  'carnet-activities': 'carnet',
  'carnet-activity-new': 'carnet',
  'carnet-device': 'carnet',
};

/** Navigation de l’espace joueur (même menu à gauche que coach / Aga). */
function playerNav(athlete) {
  return [
    { key: 'today', href: '#/aujourdhui', label: 'Aujourd’hui', short: 'Aujourd’hui', icon: 'calendar', mobile: 1 },
    { key: 'profile', href: '#/profil', label: 'Mon profil 4C', short: 'Profil 4C', icon: 'user', mobile: 2 },
    athlete?.reprise
      ? { key: 'reprise', href: '#/reprise', label: 'Ma reprise', short: 'Reprise', icon: 'trend', mobile: 3 }
      : { key: 'carnet', href: '#/carnet', label: 'Mon carnet', short: 'Carnet', icon: 'clipboard', mobile: 3 },
    { key: 'resources', href: '#/espace/ressources', label: 'Ressources', short: 'Ressources', icon: 'layers', mobile: 4 },
    { key: 'messages', href: '#/messages', label: 'Messages', short: 'Messages', icon: 'message', mobile: 5 },
  ];
}

/* ------------------------------------------------------------------ */
/* Routing                                                             */
/* ------------------------------------------------------------------ */

function currentRoute() {
  const raw = location.hash.replace(/^#/, '') || '/accueil';
  const [pathPart, queryPart = ''] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart);
  const isEntraineur = segments[0] === 'entraineur';
  const isCoach = segments[0] === 'coach';
  let name = 'landing';

  if (segments[0] === 'test') name = 'quiz';
  else if (segments[0] === 'resultat') name = 'result';
  else if (segments[0] === 'aujourdhui') name = 'today';
  else if (segments[0] === 'profil' || (segments[0] === 'espace' && segments[1] === 'profil')) name = 'profile';
  else if (segments[0] === 'espace' && segments[1] === 'ressources') name = 'resources';
  else if (segments[0] === 'messages') name = 'messages';
  else if (segments[0] === 'reprise') name = 'reprise';
  else if (segments[0] === 'carnet') {
    if (segments[1] === 'objectif') name = 'carnet-goal';
    else if (segments[1] === 'nouveau' || (segments[1] === 'entree' && segments[2])) name = 'carnet-entry';
    else if (segments[1] === 'routines') name = 'carnet-routines';
    else if (segments[1] === 'activites' && segments[2] === 'nouvelle') name = 'carnet-activity-new';
    else if (segments[1] === 'activites') name = 'carnet-activities';
    else if (segments[1] === 'connexion') name = 'carnet-device';
    else name = 'carnet';
  } else if (isEntraineur) {
    if (segments.length === 1) name = 'entraineur-dashboard';
    else if (segments[1] === 'equipe' && segments[2]) name = 'entraineur-player';
    else if (segments[1] === 'equipe') name = 'entraineur-team';
    else if (segments[1] === 'bilan') name = 'entraineur-bilan';
    else if (segments[1] === 'profil') name = 'entraineur-profile5c';
    else if (segments[1] === 'parcours') name = 'entraineur-parcours';
    else if (segments[1] === 'resultats') name = 'entraineur-resultats';
    else if (segments[1] === 'fondements') name = 'entraineur-fondements';
    else if (segments[1] === 'connexions') name = 'entraineur-connexions';
    else if (segments[1] === 'messages') name = 'entraineur-messages';
    else if (segments[1] === 'aga') name = 'entraineur-aga';
    else name = 'entraineur-dashboard';
  } else if (isCoach) {
    if (segments.length === 1) name = 'coach-dashboard';
    else if (segments[1] === 'sportifs' && segments[2]) name = 'coach-athlete';
    else if (segments[1] === 'sportifs') name = 'coach-athletes';
    else if (segments[1] === 'coachs' && segments[2]) name = 'coach-coach5c';
    else if (segments[1] === 'coachs') name = 'coach-coaches';
    else if (segments[1] === 'questionnaires') name = 'coach-questionnaires';
    else if (segments[1] === 'messages' && segments[2]) name = 'coach-message-thread';
    else if (segments[1] === 'messages') name = 'coach-messages';
    else if (segments[1] === 'bibliotheque' && segments[2]) name = 'coach-library-item';
    else if (segments[1] === 'bibliotheque') name = 'coach-library';
    else if (segments[1] === 'documents' && segments[2] === 'nouveau') name = 'coach-document-new';
    else if (segments[1] === 'documents' && segments[2]) name = 'coach-document-read';
    else if (segments[1] === 'documents') name = 'coach-documents';
    else if (segments[1] === 'profil') name = 'coach-profile';
    else if (segments[1] === 'ressources') name = 'coach-resources';
    else name = 'coach-dashboard';
  }

  return {
    name,
    segments,
    params,
    isCoach: isCoach || isEntraineur,
    isEntraineur,
    isAgaSpace: isCoach,
    athleteId: segments[0] === 'coach' && segments[1] === 'sportifs' ? segments[2] : null,
    coachId: isCoach && segments[1] === 'coachs' ? segments[2] : null,
    playerId: isEntraineur && segments[1] === 'equipe' ? segments[2] : null,
    collectiveId: segments[0] === 'coach' && segments[1] === 'collectifs' ? segments[2] : null,
    entryId: segments[0] === 'carnet' && segments[1] === 'entree' ? segments[2] : null,
    threadCoachId: isCoach && segments[1] === 'messages' ? segments[2] ?? '' : '',
    libraryId: isCoach && segments[1] === 'bibliotheque' ? segments[2] ?? '' : '',
    documentId: isCoach && segments[1] === 'documents' ? segments[2] ?? '' : '',
    tab: params.get('tab') ?? 'overview',
  };
}

function navigate(hash, { replace = false } = {}) {
  const target = hash.startsWith('#') ? hash : `#${hash}`;
  if (location.hash === target) {
    render({ focus: true });
    return;
  }
  if (replace) {
    history.replaceState(null, '', target);
    render({ focus: true });
  } else {
    location.hash = target;
  }
}

initTour({
  navigate: (hash) => navigate(hash),
  setPersona: (persona) => {
    if (persona && persona !== 'aga') store.setActiveCoach5c(persona);
  },
});

/* ------------------------ Persona et visite guidée ------------------------ */

function switchPersona(key) {
  if (key === 'lea') {
    store.setActiveAthlete('lea');
    navigate('#/aujourdhui');
  } else if (key === 'malik') {
    store.setActiveAthlete('malik');
    navigate('#/profil');
  } else if (key === 'thomas') {
    store.setActiveCoach5c('thomas');
    navigate('#/entraineur');
  } else if (key === 'aga') {
    navigate('#/coach');
  }
}

function personaRoots() {
  return [...document.querySelectorAll('[data-persona]')];
}

function visiblePersonaRoot() {
  return personaRoots().find((root) => root.offsetParent !== null) ?? personaRoots()[0] ?? null;
}

function setPersonaMenu(open, root = null) {
  const target = root ?? visiblePersonaRoot();
  if (!target) return;
  const button = target.querySelector('[data-persona-toggle]');
  const menu = target.querySelector('.persona__menu');
  if (!button || !menu) return;
  menu.hidden = !open;
  button.setAttribute('aria-expanded', String(open));
  if (open) menu.querySelector('[role="menuitem"]')?.focus();
}

function togglePersonaMenu(root = null) {
  const target = root ?? visiblePersonaRoot();
  if (!target) return;
  const menu = target.querySelector('.persona__menu');
  setPersonaMenu(Boolean(menu?.hidden), target);
}

function closePersonaMenu({ restoreFocus = false, root = null } = {}) {
  const target = root ?? visiblePersonaRoot();
  if (!target) return;
  const button = target.querySelector('[data-persona-toggle]');
  const menu = target.querySelector('.persona__menu');
  if (menu) menu.hidden = true;
  if (button) button.setAttribute('aria-expanded', 'false');
  if (restoreFocus) button?.focus();
}

function setMobileMenu(open, { restoreFocus = true } = {}) {
  const root = document.querySelector('[data-mobile-menu]');
  if (!root) return;
  root.hidden = !open;
  const trigger = document.querySelector('[data-action="mobile-menu-open"]');
  trigger?.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('mobilemenu-open', open);
  if (open) root.querySelector('.mobilemenu__item')?.focus({ preventScroll: true });
  else if (restoreFocus) trigger?.focus({ preventScroll: true });
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

function render({ preserveScroll = false, focus = true } = {}) {
  const route = currentRoute();
  // Le bilan 5C (questionnaire et résultat) utilise la coque « téléphone », comme le test sportif.
  const phoneTest = route.name === 'entraineur-bilan';
  const desktopMode = route.isEntraineur ? !phoneTest : route.isCoach;
  const playerShell = Boolean(PLAYER_ACTIVE[route.name]);
  const scroller = desktopMode || playerShell ? document.querySelector('.coach__main') : app;
  const scrollTop = preserveScroll ? (scroller?.scrollTop ?? 0) : 0;

  let html = '';

  if (route.name === 'landing') {
    html = landingView({ state: store.state });
  } else if (route.name === 'quiz') {
    const test = store.activeTest();
    if (test?.status === 'in_progress') {
      html = quizQuestionView({ test, index: test.index });
    } else {
      html = quizIntroView({ state: store.state });
    }
  } else if (route.name === 'result') {
    const profile = store.sportif().profile;
    if (!profile) {
      history.replaceState(null, '', '#/test');
      render({ focus });
      return;
    }
    html = resultView({ profile });
  } else if (route.name === 'today') {
    const athlete = store.sportif();
    const latestShare = [...athlete.shared].sort((a, b) => b.sharedAt.localeCompare(a.sharedAt))[0] ?? null;
    html = todayView({
      athlete,
      checkin: store.todayCheckin(),
      latestShare,
    });
  } else if (route.name === 'profile') {
    html = profileView({ athlete: store.sportif(), state: store.state });
  } else if (route.name === 'resources') {
    html = resourcesView({ athlete: store.sportif() });
  } else if (route.name === 'messages') {
    html = messagesView({ athlete: store.sportif() });
  } else if (route.name === 'reprise') {
    html = repriseView({ athlete: store.sportif() });
  } else if (route.name === 'carnet') {
    html = carnetView({ athlete: store.sportif(), filter: route.params.get('f') ?? 'all' });
  } else if (route.name === 'carnet-goal') {
    html = goalView({ athlete: store.sportif(), edit: Boolean(store.sportif().carnet.goal) });
  } else if (route.name === 'carnet-entry') {
    const athlete = store.sportif();
    const entry = route.entryId
      ? athlete.carnet.entries.find((item) => item.id === route.entryId)
      : null;
    if (route.entryId && !entry) {
      history.replaceState(null, '', '#/carnet');
      render({ focus });
      return;
    }
    const fresh = route.params.get('new') === '1';
    const draft = !entry && !fresh ? athlete.carnet.draft : null;
    const requestedType = route.params.get('type') ?? entry?.type ?? draft?.type ?? 'session';
    html = entryComposerView({ athlete, entry, draft, requestedType });
  } else if (route.name === 'carnet-routines') {
    html = routinesView({ athlete: store.sportif() });
  } else if (route.name === 'carnet-activities') {
    html = activitiesView({ athlete: store.sportif() });
  } else if (route.name === 'carnet-activity-new') {
    html = activityComposerView({
      athlete: store.sportif(),
      source: route.params.get('source') === 'gpx' ? 'gpx' : 'manual',
    });
  } else if (route.name === 'carnet-device') {
    html = deviceView({ athlete: store.sportif() });
  } else if (route.name.startsWith('coach')) {
    if (route.name === 'coach-athlete') {
      const athlete = store.athlete(route.athleteId);
      if (!athlete) {
        history.replaceState(null, '', '#/coach/sportifs');
        render({ focus });
        return;
      }
      store.markRecent(athlete.id);
      html = coachAthleteView({
        state: store.state,
        athlete,
        tab: route.tab,
        focus: route.params.get('focus'),
      });
    } else if (route.name === 'coach-athletes') {
      html = coachAthletesView({ state: store.state });
    } else if (route.name === 'coach-coach5c') {
      html = agaCoachDetail({ state: store.state, coachId: route.coachId, tab: route.tab, bilanId: route.params.get('bilan') ?? '' });
      if (!html) {
        history.replaceState(null, '', '#/coach/coachs');
        render({ focus });
        return;
      }
    } else if (route.name === 'coach-coaches') {
      html = agaCoachesList({ coaches: store.coach5cList() });
    } else if (route.name === 'coach-questionnaires') {
      html = coachQuestionnairesView({ state: store.state });
    } else if (route.name === 'coach-messages') {
      html = agaMessagesView({ role: 'aga', coachId: '' });
    } else if (route.name === 'coach-message-thread') {
      html = agaMessagesView({ role: 'aga', coachId: route.threadCoachId });
    } else if (route.name === 'coach-library') {
      html = agaLibraryView({ itemId: '' });
    } else if (route.name === 'coach-library-item') {
      html = agaLibraryView({ itemId: route.libraryId });
    } else if (route.name === 'coach-documents') {
      html = agaDocumentsView();
    } else if (route.name === 'coach-document-new') {
      html = agaDocumentPrepareView().html;
    } else if (route.name === 'coach-document-read') {
      const readHtml = agaDocumentReadView({ docId: route.documentId });
      if (!readHtml) {
        history.replaceState(null, '', '#/coach/documents');
        render({ focus });
        return;
      }
      html = readHtml;
    } else if (route.name === 'coach-profile') {
      html = agaProfileView({ readOnly: route.params.get('mode') === 'coach' });
    } else if (route.name === 'coach-resources') {
      history.replaceState(null, '', '#/coach/bibliotheque');
      render({ focus });
      return;
    } else {
      html = coachDashboardView({ state: store.state });
    }
  } else if (route.name.startsWith('entraineur')) {
    if (route.name === 'entraineur-player') {
      html = entraineurPlayerView({ state: store.state, playerId: route.playerId });
      if (!html) {
        history.replaceState(null, '', '#/entraineur/equipe');
        render({ focus });
        return;
      }
    } else if (route.name === 'entraineur-team') {
      html = entraineurTeamView({
        state: store.state,
        filter: route.params.get('filter') ?? store.coach()?.filter ?? 'all',
      });
    } else if (route.name === 'entraineur-bilan') {
      const etape = route.params.get('etape') ?? 'intro';
      if (etape !== 'intro' && !store.coach5cTest()) {
        store.coach5cStart(store.coach5c().activeCoachId, etape === 'resultat' ? 'followup' : 'initial');
      }
      html = bilanView({ state: store.state, step: etape });
    } else if (route.name === 'entraineur-profile5c') {
      html = profil5cView({ state: store.state, compare: route.params.get('compare') ?? '' });
    } else if (route.name === 'entraineur-parcours') {
      html = parcoursView({ state: store.state, focus: route.params.get('focus') ?? '' });
    } else if (route.name === 'entraineur-resultats') {
      html = resultatsView({ state: store.state });
    } else if (route.name === 'entraineur-fondements') {
      html = fondementsView();
    } else if (route.name === 'entraineur-connexions') {
      html = connexionsView({ state: store.state });
    } else if (route.name === 'entraineur-messages') {
      html = agaMessagesView({ role: 'coach' });
    } else if (route.name === 'entraineur-aga') {
      html = agaProfileView({ readOnly: true, coachSpace: true });
    } else {
      html = dashboard5c({ state: store.state });
    }
  }

  // Coque joueur : même coque que coach et Aga (menu à gauche, barre haute,
  // persona), avec la navigation propre à l’espace joueur.
  if (playerShell) {
    const athlete = store.sportif();
    html = shell({
      active: PLAYER_ACTIVE[route.name],
      content: html,
      title: 'Espace joueur',
      nav: playerNav(athlete),
      navLabel: 'Navigation de l’espace joueur',
      persona: athlete.id,
    });
  }

  const mode = route.name === 'landing' ? 'landing' : desktopMode || playerShell ? 'coach' : 'sportif';
  stage.dataset.mode = mode;
  document.body.dataset.view = mode === 'coach' ? 'coach' : 'sportif';
  stopAllAudio();
  app.innerHTML = html;

  const newScroller = desktopMode || playerShell ? document.querySelector('.coach__main') : app;
  if (newScroller) newScroller.scrollTop = scrollTop;

  updateChrome(route);
  updateTitle(route);
  mountView(route);

  if (focus) {
    if (route.name === 'quiz' && store.activeTest()?.status === 'in_progress') {
      const question = document.getElementById('question-title');
      question?.focus({ preventScroll: true });
    } else if (route.name === 'entraineur-test' && store.coachTest()?.status === 'in_progress') {
      document.getElementById('question-title')?.focus({ preventScroll: true });
    } else {
      const title = document.getElementById('view-title');
      if (title) {
        title.setAttribute('tabindex', '-1');
        title.focus({ preventScroll: true });
      }
    }
  }

  syncTour();
}

function updateChrome(route) {
  const role = route.isEntraineur
    ? 'entraineur'
    : route.isCoach
      ? 'coach'
      : store.sportif().id;
  document.querySelectorAll('[data-role-link]').forEach((link) => {
    const active = link.dataset.roleLink === role;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-site-link]').forEach((link) => {
    link.href = config.siteUrl ?? 'https://www.optima-mind.com';
  });
}

function updateTitle(route) {
  const titles = {
    landing: 'O’MIND par Optima Mind',
    quiz: 'O’MIND : Questionnaire 4C',
    result: 'O’MIND : Ton profil 4C',
    today: 'O’MIND : Ton bilan du jour',
    profile: 'O’MIND : Profil',
    resources: 'O’MIND : Ressources',
    messages: 'O’MIND : Messages',
    reprise: 'O’MIND : Ma reprise',
    carnet: 'O’MIND : Mon carnet',
    'carnet-goal': 'O’MIND : Mon objectif',
    'carnet-entry': 'O’MIND : Mon carnet',
    'carnet-routines': 'O’MIND : Mes routines',
    'carnet-activities': 'O’MIND : Mes activités',
    'carnet-activity-new': 'O’MIND : Ajouter une activité',
    'carnet-device': 'O’MIND : Connecter un appareil',
    'coach-dashboard': 'O’MIND : Espace Aga',
    'coach-athletes': 'O’MIND : Sportifs',
    'coach-athlete': 'O’MIND : Fiche sportive',
    'coach-coaches': 'O’MIND : Coachs',
    'coach-messages': 'O’MIND : Messages',
    'coach-message-thread': 'O’MIND : Messages',
    'coach-library': 'O’MIND : Bibliothèque',
    'coach-library-item': 'O’MIND : Bibliothèque',
    'coach-documents': 'O’MIND : Documents',
    'coach-document-new': 'O’MIND : Préparer un document',
    'coach-document-read': 'O’MIND : Document',
    'coach-profile': 'O’MIND : Mon profil',
    'coach-resources': 'O’MIND : Bibliothèque',
    'coach-collectives': 'O’MIND : Collectifs',
    'coach-collective': 'O’MIND : Collectif',
    'coach-questionnaires': 'O’MIND : Questionnaires',
    'coach-resources': 'O’MIND : Bibliothèque',
    'entraineur-dashboard': 'O’MIND : Espace coach',
    'entraineur-team': 'O’MIND : Mon équipe',
    'entraineur-player': 'O’MIND : Fiche joueur',
    'entraineur-bilan': 'O’MIND : Bilan 5C',
    'entraineur-profile5c': 'O’MIND : Mon profil 5C',
    'entraineur-parcours': 'O’MIND : Mon parcours',
    'entraineur-resultats': 'O’MIND : Résultats',
    'entraineur-fondements': 'O’MIND : Fondements scientifiques',
    'entraineur-connexions': 'O’MIND : Connexions',
    'entraineur-messages': 'O’MIND : Messages',
    'entraineur-aga': 'O’MIND : Le profil d’Aga',
    'coach-coach5c': 'O’MIND : Fiche coach',
  };
  document.title = titles[route.name] ?? 'O’MIND';
}

/* --------------------------- Espace Aga (v26) --------------------------- */

function previewDocumentFromUi() {
  const ui = store.agaUi();
  return {
    template: ui.template ?? 'synthese',
    coachId: ui.forCoach ?? 'thomas',
    blocks: Object.entries(ui.blocks ?? {})
      .filter(([, on]) => on)
      .map(([key]) => key),
    note: ui.note ?? '',
    createdAt: new Date().toISOString(),
  };
}

function openImageLightbox(src, alt = 'Image envoyée') {
  if (!src) return;
  const host = document.createElement('div');
  host.className = 'lightbox';
  host.innerHTML = `<button class="lightbox__scrim" type="button" aria-label="Fermer l’image"></button>
    <figure class="lightbox__figure"><img src="${escapeHTML(src)}" alt="${escapeHTML(alt)}"><figcaption>${escapeHTML(alt)}</figcaption></figure>`;
  const close = () => {
    document.removeEventListener('keydown', onKey);
    host.remove();
  };
  const onKey = (event) => {
    if (event.key === 'Escape') close();
  };
  host.addEventListener('click', (event) => {
    if (event.target === host || event.target.classList.contains('lightbox__scrim')) close();
  });
  document.addEventListener('keydown', onKey);
  document.body.appendChild(host);
  host.querySelector('.lightbox__scrim')?.focus?.();
}

function detectLibraryType(file) {
  const mime = file.type || '';
  if (mime.startsWith('audio/')) return 'audio';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('image/')) return 'image';
  if (mime === 'application/pdf') return 'pdf';
  const name = file.name.toLowerCase();
  if (name.endsWith('.pdf')) return 'pdf';
  if (/\.(mp3|wav|m4a|ogg|opus)$/.test(name)) return 'audio';
  if (/\.(mp4|mov|m4v)$/.test(name)) return 'video';
  if (/\.(png|jpe?g|gif|webp|svg)$/.test(name)) return 'image';
  return 'pdf';
}

function openLibraryFile(file) {
  const type = detectLibraryType(file);
  let url = null;
  try {
    url = URL.createObjectURL(file);
  } catch {
    url = null;
  }
  const title = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() || 'Nouvelle ressource';
  openSheet('library-add', { draft: { url, title, type } });
}

function sendImageFile(file) {
  const composer = document.querySelector('.msg-composer');
  const coachId = composer?.querySelector('.msg-send')?.dataset.coach ?? '';
  let url = null;
  try {
    url = store.trackAgaUrl(URL.createObjectURL(file));
  } catch {
    url = null;
  }
  if (!url) {
    showToast('Image illisible dans ce navigateur');
    return;
  }
  store.agaSendMessage(coachId, { from: 'aga', kind: 'image', payload: { src: url, alt: file.name } });
  showToast('Image envoyée');
  render({ preserveScroll: true, focus: false });
}

function mountAgaPage() {
  // Fil de messages : on ouvre sur le dernier message
  const msgList = document.querySelector('.msg-list');
  if (msgList) msgList.scrollTop = msgList.scrollHeight;
  const search = document.querySelector('[data-library-search]');
  if (search) {
    search.addEventListener('input', () => {
      store.setAgaUi({ query: search.value });
      const term = search.value.trim().toLowerCase();
      document.querySelectorAll('.lib-card').forEach((card) => {
        card.hidden = Boolean(term) && !(card.dataset.search ?? '').includes(term);
      });
    });
  }
  const drop = document.querySelector('[data-library-drop]');
  if (drop) {
    drop.addEventListener('click', () => document.querySelector('[data-library-input]')?.click());
    drop.addEventListener('dragover', (event) => {
      event.preventDefault();
      drop.classList.add('is-over');
    });
    drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
    drop.addEventListener('drop', (event) => {
      event.preventDefault();
      drop.classList.remove('is-over');
      const file = event.dataTransfer?.files?.[0];
      if (file) openLibraryFile(file);
    });
  }
  const fileInput = document.querySelector('[data-library-input]');
  fileInput?.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (file) openLibraryFile(file);
    fileInput.value = '';
  });
  const imageInput = document.querySelector('[data-msg-image-input]');
  imageInput?.addEventListener('change', () => {
    const file = imageInput.files?.[0];
    if (file) sendImageFile(file);
    imageInput.value = '';
  });
  const profileForm = document.querySelector('[data-profile-form]');
  if (profileForm) {
    profileForm.addEventListener('input', () => {
      const preview = document.querySelector('.pro-preview');
      if (!preview) return;
      const data = new FormData(profileForm);
      const setText = (key, value) => {
        const node = preview.querySelector(`[data-preview="${key}"]`);
        if (node) node.textContent = value ?? '';
      };
      setText('name', data.get('name') ?? '');
      setText('role', data.get('role') ?? '');
      setText('quote', data.get('quote') ?? '');
      const tags = preview.querySelector('[data-preview="tags"]');
      if (tags) {
        tags.innerHTML = String(data.get('tags') ?? '')
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean)
          .map((tag) => `<span class="lib-tag">${escapeHTML(tag)}</span>`)
          .join('');
      }
    });
  }
  const note = document.querySelector('[data-doc-note]');
  if (note) {
    note.addEventListener('input', () => {
      store.setAgaUi({ note: note.value });
      const page = document.querySelector('.doc-preview .doc-head');
      if (!page) return;
      let block = page.parentElement.querySelector('.doc-note');
      if (!block) {
        block = document.createElement('p');
        block.className = 'doc-note';
        page.after(block);
      }
      block.textContent = note.value;
      block.hidden = !note.value.trim();
    });
  }
}

function mountView(route) {
  if (route.name === 'quiz') mountQuizKeyboard();
  if (route.name === 'today') mountSliders();
  if (route.name === 'carnet-entry') mountEntryComposer();
  if (route.name === 'carnet-activity-new') mountGpxInput();
  if (route.name === 'carnet-device') mountDeviceSelection();
  if (route.name === 'coach-athlete') {
    mountAthleteSwitcher();
    if (route.tab === 'documents') mountDocuments();
  }
  mountAgaPage();
}

/* ------------------------------------------------------------------ */
/* Interactions                                                        */
/* ------------------------------------------------------------------ */

document.addEventListener('click', (event) => {
  // Pastille persona et menu « Changer de regard »
  const personaToggle = event.target.closest('[data-persona-toggle]');
  if (personaToggle) {
    event.preventDefault();
    togglePersonaMenu(personaToggle.closest('[data-persona]'));
    return;
  }
  const personaOption = event.target.closest('[data-persona-option]');
  if (personaOption) {
    event.preventDefault();
    closePersonaMenu({ root: personaOption.closest('[data-persona]') });
    switchPersona(personaOption.dataset.personaOption);
    return;
  }
  if (!event.target.closest('[data-persona]')) {
    document.querySelectorAll('.persona__menu:not([hidden])').forEach((menu) => {
      closePersonaMenu({ root: menu.closest('[data-persona]') });
    });
  }

  const roleLink = event.target.closest('[data-role-link]');
  if (roleLink) {
    event.preventDefault();
    const role = roleLink.dataset.roleLink;
    if (role === 'coach') {
      navigate('#/coach');
    } else if (role === 'entraineur') {
      navigate('#/entraineur');
    } else {
      store.setActiveAthlete(role);
      navigate('#/aujourdhui');
    }
    return;
  }

  const athleteSwitch = event.target.closest('[data-athlete-switch]');
  if (athleteSwitch) {
    const currentId = currentRoute().athleteId;
    const note = document.getElementById('coach-note');
    const changed =
      note && currentId && note.value !== (store.state.coachNotes[currentId] ?? '');
    if (athleteSwitch.dataset.athleteSwitch === currentId) {
      event.preventDefault();
      closeSheet({ restoreFocus: false });
      return;
    }
    if (changed) {
      event.preventDefault();
      pendingSwitchHref = athleteSwitch.getAttribute('href');
      pendingSwitchAthlete = currentId;
      openSheet('coach-unsaved', { athlete: currentId });
      return;
    }
  }

  const trigger = event.target.closest('[data-action]');
  if (!trigger) return;
  const action = trigger.dataset.action;
  if (trigger.closest('.persona__menu')) closePersonaMenu({ restoreFocus: false, root: trigger.closest('[data-persona]') });
  if (trigger.closest('.mobilemenu')) setMobileMenu(false, { restoreFocus: false });

  switch (action) {
    case 'go':
      navigate(trigger.dataset.href);
      break;
    case 'enter-space':
      switchPersona(trigger.dataset.persona);
      break;
    case 'scroll-to': {
      const target = document.getElementById(trigger.dataset.target);
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      break;
    }
    case 'start-tour':
      startTour(trigger);
      break;
    case 'mobile-menu-open':
      setMobileMenu(true);
      break;
    case 'mobile-menu-close':
      setMobileMenu(false);
      break;
    case 'msg-context-toggle': {
      const layout = document.querySelector('.msg-layout');
      if (!layout) break;
      const open = !layout.classList.contains('is-context-open');
      layout.classList.toggle('is-context-open', open);
      document.querySelector('.msg-context-btn')?.setAttribute('aria-expanded', String(open));
      if (open) document.querySelector('.msg-context__close')?.focus({ preventScroll: true });
      else document.querySelector('.msg-context-btn')?.focus({ preventScroll: true });
      break;
    }
    case 'nav-more-open': {
      const items = [...document.querySelectorAll('.coach__nav-list .coach__nav-item[data-nav-hidden]')].map((link) => ({
        href: link.getAttribute('href'),
        label: link.dataset.navLabel ?? '',
        icon: link.querySelector('.coach__nav-icon')?.innerHTML ?? '',
      }));
      openSheet('nav-more', { items });
      break;
    }
    /* --------------------------- Espace Aga (v26) --------------------------- */
    case 'library-record':
      openVocalSheet({ target: 'library' });
      break;
    case 'library-add-open':
      document.querySelector('[data-library-input]')?.click();
      break;
    case 'library-type':
      store.setAgaUi({ type: trigger.dataset.type ?? 'all' });
      render({ preserveScroll: true, focus: false });
      break;
    case 'library-share-open':
      openSheet('library-share', { id: trigger.dataset.id });
      break;
    case 'library-edit-open':
      openSheet('library-edit', { id: trigger.dataset.id });
      break;
    case 'aga-audio-toggle': {
      const player = trigger.closest('[data-audio-player]');
      if (player?.dataset.markSeen === '1' && player.dataset.coach && player.dataset.message) {
        store.agaMarkMessageSeen(player.dataset.coach, player.dataset.message);
      }
      toggleAudio(trigger);
      break;
    }
    case 'msg-open-pdf': {
      const docId = trigger.dataset.doc;
      if (!docId) break;
      if (trigger.dataset.markSeen === '1') {
        store.agaMarkDocumentOpened(docId);
        if (trigger.dataset.coach && trigger.dataset.message) store.agaMarkMessageSeen(trigger.dataset.coach, trigger.dataset.message);
      }
      if (store.agaDocument(docId)) openSheet('pdf-preview', { docId });
      break;
    }
    case 'msg-open-image': {
      if (trigger.dataset.markSeen === '1' && trigger.dataset.coach && trigger.dataset.message) {
        store.agaMarkMessageSeen(trigger.dataset.coach, trigger.dataset.message);
      }
      openImageLightbox(trigger.dataset.src, trigger.querySelector('img')?.alt ?? 'Image envoyée');
      break;
    }
    case 'msg-open-resource': {
      const itemId = trigger.dataset.id;
      if (trigger.dataset.markSeen === '1') {
        if (trigger.dataset.coach && trigger.dataset.message) store.agaMarkMessageSeen(trigger.dataset.coach, trigger.dataset.message);
        if (trigger.dataset.coach) store.agaMarkShareOpened(itemId, trigger.dataset.coach);
      }
      if (trigger.dataset.role === 'aga') navigate(`#/coach/bibliotheque/${itemId}`);
      else openSheet('resource-preview', { itemId });
      break;
    }
    case 'msg-vocal': {
      const composer = trigger.closest('.msg-composer');
      const send = composer?.querySelector('.msg-send');
      startInlineRecorder({ coachId: send?.dataset.coach ?? '', role: send?.dataset.role ?? 'aga' });
      break;
    }
    case 'rec-stop':
    case 'rec-redo':
    case 'rec-delete':
    case 'rec-listen':
    case 'rec-send':
      handleRecAction(action);
      break;
    case 'msg-send': {
      const coachId = trigger.dataset.coach;
      const role = trigger.dataset.role ?? 'aga';
      const composer = trigger.closest('.msg-composer');
      const text = composer?.querySelector('[data-msg-input]')?.value?.trim() ?? '';
      const schedule = composer?.querySelector('[data-msg-schedule]')?.value ?? '';
      if (!text) {
        showToast('Écrivez un message avant de l’envoyer');
        break;
      }
      store.agaSendMessage(coachId, {
        from: role === 'coach' ? 'coach' : 'aga',
        kind: 'text',
        payload: { text },
        scheduledAt: schedule ? new Date(schedule).toISOString() : null,
      });
      showToast(schedule ? 'Message programmé' : 'Message envoyé');
      render({ preserveScroll: true, focus: false });
      break;
    }
    case 'msg-template': {
      const template = AGA_MESSAGE_TEMPLATES.find((row) => row.key === trigger.dataset.key);
      const composer = trigger.closest('.msgpage')?.querySelector('.msg-composer');
      const input = composer?.querySelector('[data-msg-input]');
      const coachId = composer?.querySelector('.msg-send')?.dataset.coach;
      const coach = store.coach5cById(coachId);
      if (template && input) {
        input.value = template.text.replace('{prénom}', coach?.profile.firstName ?? 'vous');
        input.focus();
      }
      break;
    }
    case 'msg-schedule-toggle': {
      const field = trigger.closest('.msg-composer')?.querySelector('[data-schedule-field]');
      if (field) field.hidden = !field.hidden;
      break;
    }
    case 'msg-resource-open':
      openSheet('msg-resource');
      break;
    case 'msg-pdf-open':
      openSheet('msg-pdf');
      break;
    case 'msg-image-open':
      trigger.closest('.msg-composer')?.querySelector('[data-msg-image-input]')?.click();
      break;
    case 'msg-plus-open':
      openSheet('msg-attach');
      break;
    case 'msg-attach-open-resource':
      openSheet('msg-resource');
      break;
    case 'msg-attach-open-image':
      closeSheet({ restoreFocus: false });
      document.querySelector('[data-msg-image-input]')?.click();
      break;
    case 'msg-attach-open-pdf':
      openSheet('msg-pdf');
      break;
    case 'msg-attach-open-schedule': {
      closeSheet({ restoreFocus: false });
      const field = document.querySelector('[data-schedule-field]');
      if (field) {
        field.hidden = false;
        field.querySelector('input')?.focus();
      }
      break;
    }
    case 'msg-attach-resource': {
      const composer = document.querySelector('.msg-composer');
      const send = composer?.querySelector('.msg-send');
      const coachId = send?.dataset.coach ?? '';
      const role = send?.dataset.role ?? 'aga';
      store.agaSendMessage(coachId, { from: role === 'coach' ? 'coach' : 'aga', kind: 'resource', payload: { itemId: trigger.dataset.id } });
      closeSheet({ restoreFocus: false });
      if (role === 'aga') navigate(`#/coach/messages/${coachId}`);
      else render({ preserveScroll: true, focus: false });
      break;
    }
    case 'msg-attach-pdf': {
      const composer = document.querySelector('.msg-composer');
      const coachId = composer?.querySelector('.msg-send')?.dataset.coach ?? '';
      const doc = store.agaDocument(trigger.dataset.id);
      if (!doc) break;
      store.agaSendDocument(doc.id, { coachId, title: docTitle(doc) });
      closeSheet({ restoreFocus: false });
      showToast('Document envoyé');
      navigate(`#/coach/messages/${coachId}`);
      break;
    }
    case 'doc-template':
      store.setAgaUi({ template: trigger.dataset.template });
      render({ preserveScroll: true, focus: false });
      break;
    case 'doc-print': {
      const docId = trigger.dataset.doc;
      if (docId) {
        const doc = store.agaDocument(docId);
        if (doc) printDocument({ doc });
      } else {
        printDocument({ doc: previewDocumentFromUi() });
      }
      break;
    }
    case 'doc-send': {
      const ui = store.agaUi();
      const blocks = Object.entries(ui.blocks ?? {})
        .filter(([, on]) => on)
        .map(([key]) => key);
      const forCoach = ui.forCoach ?? 'thomas';
      store.agaAddDocument({ template: ui.template ?? 'synthese', coachId: forCoach, blocks, note: ui.note ?? '' });
      const doc = store.aga().documents[0];
      store.agaSendDocument(doc.id, { coachId: forCoach, title: docTitle(doc) });
      showToast(`Document envoyé à ${store.coach5cById(forCoach)?.profile.firstName ?? 'ce coach'}`);
      navigate(`#/coach/messages/${forCoach}`);
      break;
    }
    case 'doc-send-existing': {
      const doc = store.agaDocument(trigger.dataset.doc);
      if (!doc) break;
      store.agaSendDocument(doc.id, { coachId: doc.coachId, title: docTitle(doc) });
      showToast('Document envoyé');
      navigate(`#/coach/messages/${doc.coachId}`);
      break;
    }
    case 'profile-edit-open':
      store.setAgaUi({ edit: true });
      render({ preserveScroll: true, focus: false });
      break;
    case 'profile-edit-close':
      store.setAgaUi({ edit: false });
      render({ preserveScroll: true, focus: false });
      break;
    case 'profile-availability-open':
      openSheet('availability');
      break;
    case 'start-test':
      navigate('#/test');
      break;
    case 'view-result':
      navigate('#/resultat');
      break;
    case 'explore-demo':
      navigate('#/aujourdhui');
      showToast(`Profil d’exemple de ${store.sportif().firstName} chargé`);
      break;
    case 'quiz-start':
      if (store.activeTest()?.status !== 'in_progress') store.startTest();
      navigate('#/test');
      break;
    case 'quiz-answer':
      selectAnswer(Number(trigger.dataset.value));
      break;
    case 'quiz-next':
      goNextQuestion();
      break;
    case 'quiz-prev':
      goPreviousQuestion();
      break;
    case 'coach-test-start':
    case 'coach-retake-test':
      store.startCoachTest();
      navigate('#/entraineur/test');
      break;
    case 'coach-test-answer':
      selectCoachAnswer(Number(trigger.dataset.value));
      break;
    case 'coach-test-prev':
      goPreviousCoachQuestion();
      break;
    case 'coach-filter': {
      const filter = trigger.dataset.filter ?? 'all';
      store.setCoachFilter(filter);
      navigate(`#/entraineur/equipe${filter === 'all' ? '' : `?filter=${filter}`}`);
      break;
    }
    case 'coach-open-invite':
      store.toggleCoachInvite(true);
      navigate('#/entraineur/equipe');
      break;
    case 'coach-close-invite':
      store.toggleCoachInvite(false);
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach-resource-done':
      store.markCoachResource(trigger.dataset.resource, 'done');
      render({ preserveScroll: true, focus: false });
      showToast('Ressource marquée comme terminée');
      break;
    case 'coach-write-aga':
    case 'coach-focus-message':
      navigate('#/entraineur/suivi');
      window.setTimeout(
        () => document.querySelector('[data-coach-message] textarea')?.focus(),
        80,
      );
      break;
    case 'coach5c-answer':
      selectCoach5cAnswer(trigger.dataset.value === 'na' ? 'na' : Number(trigger.dataset.value));
      break;
    case 'coach5c-next':
      store.coach5cGoTo(store.coach5cTest().index + 1);
      renderBilanQuestion();
      break;
    case 'coach5c-prev':
      store.coach5cGoTo(store.coach5cTest().index - 1);
      renderBilanQuestion();
      break;
    case 'coach5c-finish':
      store.coach5cFinish();
      navigate('#/entraineur/bilan?etape=resultat');
      break;
    case 'coach5c-request': {
      const activeCoach = store.coach5c().activeCoachId;
      store.coach5cRequestSupport(activeCoach);
      showToast('Demande d’accompagnement envoyée à Aga');
      navigate('#/entraineur/profil');
      break;
    }
    case 'coach5c-activate':
      store.coach5cActivate(trigger.dataset.coach);
      showToast('Accompagnement activé');
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-assign-open':
      store.setCoach5cUi({ assignOpen: trigger.dataset.coach, assignResourceId: null });
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-assign-close':
      store.setCoach5cUi({ assignOpen: null });
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-objective-open':
      store.setCoach5cUi({ objectiveOpen: trigger.dataset.coach });
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-objective-close':
      store.setCoach5cUi({ objectiveOpen: null });
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-plan-open':
      store.setCoach5cUi({ planOpen: store.coach5c().activeCoachId });
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-plan-close':
      store.setCoach5cUi({ planOpen: null });
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-question-open':
      store.setCoach5cUi({ questionOpen: trigger.dataset.coach });
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-question-close':
      store.setCoach5cUi({ questionOpen: null });
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-step':
      store.coach5cAdvanceStep(trigger.dataset.coach ?? store.coach5c().activeCoachId);
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-write-aga':
      navigate('#/entraineur/parcours');
      window.setTimeout(() => document.querySelector('[data-coach5c-message] textarea')?.focus(), 90);
      break;
    case 'coach5c-share':
      store.coach5cToggleShare(store.coach5c().activeCoachId, trigger.dataset.entry);
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-journal-seen':
      store.coach5cMarkJournalSeen(trigger.dataset.coach);
      showToast('Journal marqué comme lu');
      render({ preserveScroll: true, focus: false });
      break;
    case 'coach5c-open-space':
      store.setActiveCoach5c(trigger.dataset.coach);
      navigate('#/entraineur');
      break;
    case 'twizzit-connect-open':
      openSheet('twizzit-auth');
      break;
    case 'twizzit-authorize':
      store.twizzitConnect();
      closeSheet({ restoreFocus: false });
      render({ preserveScroll: true, focus: false });
      {
        const target = document.querySelector('[data-action="twizzit-sync"]') ?? document.getElementById('view-title');
        if (target && target.tagName !== 'BUTTON') target.setAttribute('tabindex', '-1');
        target?.focus({ preventScroll: true });
      }
      showToast('Twizzit connecté, équipe, calendrier et présences importés (démo)');
      break;
    case 'twizzit-sync':
      store.twizzitSync();
      render({ preserveScroll: true, focus: false });
      document.querySelector('[data-action="twizzit-sync"]')?.focus();
      showToast('Synchronisation Twizzit simulée terminée');
      break;
    case 'twizzit-disconnect':
      store.twizzitDisconnect();
      render({ preserveScroll: true, focus: false });
      document.querySelector('[data-action="twizzit-connect-open"]')?.focus();
      showToast('Twizzit déconnecté');
      break;
    case 'retake-test':
      store.startTest();
      navigate('#/test');
      break;
    case 'save-checkin':
      saveCheckin();
      break;
    case 'chart-period':
      setChartPeriod(trigger.dataset.period);
      render({ preserveScroll: true, focus: false });
      break;
    case 'open-resource':
      openSheet('resource', { resource: trigger.dataset.resource });
      break;
    case 'open-exchange':
      openSheet('exchange');
      break;
    case 'mark-resource':
      markResourceDone(trigger.dataset.resource);
      break;
    case 'breath-toggle':
      toggleBreathing();
      break;
    case 'video-toggle':
      toggleVideo();
      break;
    case 'copy-summary':
      copySummary();
      break;
    case 'open-share':
      openSheet('share', {
        athlete: trigger.dataset.athlete,
        resource: trigger.dataset.resource ?? null,
      });
      break;
    case 'assign-questionnaire':
      assignQuestionnaire(trigger.dataset.athlete);
      break;
    case 'send-questionnaire':
      sendQuestionnaire(trigger.dataset.athlete);
      break;
    case 'simulate-questionnaire':
      simulateQuestionnaire(trigger.dataset.athlete);
      break;
    case 'mark-alert-seen':
      store.markAlertSeen(trigger.dataset.athlete);
      render({ preserveScroll: true, focus: false });
      showToast('Alerte marquée comme vue');
      break;
    case 'open-session':
      openSheet('session', { athlete: trigger.dataset.athlete });
      break;
    case 'open-test-catalog':
      openSheet('test-catalog', { athlete: trigger.dataset.athlete });
      break;
    case 'reset-demo':
      openSheet('reset');
      break;
    case 'reset-confirm':
      resetDemo();
      break;
    case 'close-sheet':
      closeSheet();
      break;
    case 'open-result':
      navigate('#/resultat');
      break;
    case 'goal-example': {
      const textarea = document.getElementById('goal-text');
      if (textarea) {
        textarea.value = trigger.dataset.text ?? '';
        textarea.focus();
      }
      break;
    }
    case 'save-draft-now': {
      const form = document.querySelector('[data-entry-form]');
      if (form) saveEntryDraft(form, { silent: false });
      break;
    }
    case 'clear-draft':
      store.clearDraft();
      render({ preserveScroll: true, focus: false });
      showToast('Brouillon supprimé');
      break;
    case 'toggle-entry-share': {
      const entryId = trigger.dataset.entry;
      const current = trigger.dataset.visibility;
      store.setEntryVisibility(entryId, current === 'shared' ? 'private' : 'shared');
      render({ preserveScroll: true, focus: false });
      showToast(current === 'shared' ? 'Entrée redevenue privée' : 'Entrée partagée avec Aga');
      break;
    }
    case 'open-question':
      openSheet('question', { entry: trigger.dataset.entry });
      break;
    case 'delete-entry':
      openSheet('delete-entry', { entry: trigger.dataset.entry });
      break;
    case 'confirm-delete-entry':
      store.deleteEntry(trigger.dataset.entry);
      closeSheet({ restoreFocus: false });
      navigate('#/carnet');
      showToast('Entrée supprimée');
      break;
    case 'open-routine':
      openSheet('routine', { kind: trigger.dataset.kind, id: trigger.dataset.id });
      break;
    case 'routine-try': {
      const form = sheetRoot.querySelector('[data-feedback-form]');
      const summary = sheetRoot.querySelector('[data-feedback-summary]');
      const opener = sheetRoot.querySelector('[data-feedback-open]');
      if (form) form.hidden = false;
      if (summary) summary.hidden = true;
      if (opener) opener.hidden = true;
      form?.querySelector('input[name="helpfulness"]')?.focus();
      break;
    }
    case 'open-create-routine':
      openSheet('create-routine');
      break;
    case 'connect-device': {
      store.connectDevice();
      render({ preserveScroll: true, focus: false });
      showToast('Strava connecté en mode démo');
      break;
    }
    case 'sync-device': {
      const result = store.syncDevice();
      render({ preserveScroll: true, focus: false });
      if (!result.ok) {
        showToast(result.error ?? 'La synchronisation a échoué');
      } else if (result.imported > 0) {
        showToast(`${result.imported} activité${result.imported > 1 ? 's' : ''} importée${result.imported > 1 ? 's' : ''}`);
      } else {
        showToast('Aucune nouvelle activité, les doublons sont ignorés');
      }
      break;
    }
    case 'disconnect-device':
      store.disconnectDevice();
      render({ preserveScroll: true, focus: false });
      showToast('Appareil déconnecté, les activités restent dans le carnet');
      break;
    case 'fail-next-device':
      store.toggleDeviceFailure();
      render({ preserveScroll: true, focus: false });
      showToast('Le prochain essai de synchronisation échouera (démo)');
      break;
    case 'edit-activity':
      openSheet('activity-comment', { activity: trigger.dataset.activity });
      break;
    case 'open-athlete-switch':
      openSheet('coach-switch', {
        athlete: trigger.dataset.athlete ?? currentRoute().athleteId,
        tab: trigger.dataset.tab ?? currentRoute().tab ?? 'overview',
      });
      break;
    case 'save-coach-note': {
      const noteField = document.getElementById('coach-note');
      store.saveCoachNote(trigger.dataset.athlete, noteField?.value ?? '');
      showToast('Note de suivi enregistrée');
      break;
    }
    case 'save-note-and-switch': {
      const noteField = document.getElementById('coach-note');
      if (pendingSwitchAthlete) {
        store.saveCoachNote(pendingSwitchAthlete, noteField?.value ?? '');
      }
      const href = pendingSwitchHref;
      pendingSwitchHref = null;
      pendingSwitchAthlete = null;
      closeSheet({ restoreFocus: false });
      if (href) navigate(href);
      showToast('Note enregistrée');
      break;
    }
    case 'discard-and-switch': {
      const href = pendingSwitchHref;
      pendingSwitchHref = null;
      pendingSwitchAthlete = null;
      closeSheet({ restoreFocus: false });
      if (href) navigate(href);
      break;
    }
    case 'open-collective-form':
      openSheet('collective-form', {
        collective: trigger.dataset.collective ?? null,
      });
      break;
    case 'open-assign-routine':
      openSheet('assign-routine', {
        athlete: trigger.dataset.athlete ?? null,
        collective: trigger.dataset.collective ?? null,
      });
      break;
    case 'edit-document':
      openSheet('document', { doc: trigger.dataset.doc, as: trigger.dataset.as ?? 'coach' });
      break;
    case 'open-document':
      documents
        .openInTab(trigger.dataset.doc, Number(trigger.dataset.version), trigger.dataset.as ?? 'coach')
        .catch((error) => showToast(error.message ?? 'Ouverture impossible'));
      break;
    case 'download-document':
      documents
        .download(trigger.dataset.doc, Number(trigger.dataset.version), trigger.dataset.as ?? 'coach')
        .catch((error) => showToast(error.message ?? 'Téléchargement impossible'));
      break;
    case 'toggle-document-share': {
      const wasShared = trigger.dataset.shared === 'true';
      const target = store.athlete(trigger.dataset.athlete);
      documents.setShared(trigger.dataset.doc, !wasShared);
      closeSheet({ restoreFocus: false });
      render({ preserveScroll: true, focus: false });
      showToast(
        wasShared
          ? 'Document redevenu privé'
          : `Document partagé avec ${target.firstName}`,
      );
      break;
    }
    case 'share-document-version': {
      documents.setShared(trigger.dataset.doc, true, Number(trigger.dataset.version));
      closeSheet({ restoreFocus: false });
      render({ preserveScroll: true, focus: false });
      showToast(`Version ${trigger.dataset.version} partagée avec ${store.athlete(trigger.dataset.athlete).firstName}`);
      break;
    }
    case 'sample-document': {
      const target = store.athlete(trigger.dataset.athlete);
      const blob = documents.createSamplePdf(target.name, target.sport);
      const file = new File([blob], `profil-${target.id}.pdf`, { type: 'application/pdf' });
      handleDocumentFile(file, target.id);
      break;
    }
    case 'toggle-activity-share': {
      const activityId = trigger.dataset.activity;
      const shared = trigger.dataset.shared === 'true';
      store.setActivityShared(activityId, !shared);
      render({ preserveScroll: true, focus: false });
      showToast(shared ? 'Activité redevenue privée' : 'Activité partagée avec Aga');
      break;
    }
    default:
      break;
  }
});

document.addEventListener('submit', (event) => {
  const form = event.target;

  if (form.matches('[data-library-add-form]')) {
    event.preventDefault();
    const title = form.querySelector('[name="title"]')?.value?.trim();
    if (!title) {
      showToast('Donnez un titre à la ressource');
      return;
    }
    const type = form.querySelector('[name="type"]')?.value ?? 'pdf';
    const dims = [...form.querySelectorAll('input[name="dims"]:checked')].map((input) => input.value);
    const coachIds = [...form.querySelectorAll('input[name="coaches"]:checked')].map((input) => input.value);
    const fileUrl = form.querySelector('[name="fileUrl"]')?.value ?? '';
    const src = fileUrl ? store.trackAgaUrl(fileUrl) : undefined;
    store.agaAddLibraryItem({
      type,
      title,
      description: form.querySelector('[name="description"]')?.value?.trim() ?? '',
      dimensions: dims,
      tags: [],
      src: type === 'link' ? undefined : src,
      url: type === 'link' ? src : undefined,
      pages: type === 'pdf' ? 1 : undefined,
      createdAt: new Date().toISOString(),
    });
    const created = store.aga().library[0];
    if (coachIds.length) store.agaShareLibraryItem(created.id, coachIds);
    closeSheet({ restoreFocus: false });
    showToast('Ressource ajoutée à la bibliothèque');
    navigate(`#/coach/bibliotheque/${created.id}`);
    return;
  }

  if (form.matches('[data-library-share-form]')) {
    event.preventDefault();
    const id = form.dataset.id;
    const item = store.agaItem(id);
    if (!item) return;
    const checked = [...form.querySelectorAll('input[name="coaches"]:checked')].map((input) => input.value);
    store.agaShareLibraryItem(id, checked);
    for (const share of [...item.shares]) {
      if (!checked.includes(share.coachId)) store.agaRemoveShare(id, share.coachId);
    }
    closeSheet({ restoreFocus: false });
    showToast(checked.length ? `Partagée avec ${checked.length} coach${checked.length > 1 ? 's' : ''}` : 'Partage retiré');
    render({ preserveScroll: true, focus: false });
    return;
  }

  if (form.matches('[data-library-edit-form]')) {
    event.preventDefault();
    const id = form.dataset.id;
    const title = form.querySelector('[name="title"]')?.value?.trim();
    if (!title) {
      showToast('Donnez un titre à la ressource');
      return;
    }
    store.agaUpdateLibraryItem(id, {
      title,
      description: form.querySelector('[name="description"]')?.value?.trim() ?? '',
      dimensions: [...form.querySelectorAll('input[name="dims"]:checked')].map((input) => input.value),
      tags: (form.querySelector('[name="tags"]')?.value ?? '')
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
    });
    closeSheet({ restoreFocus: false });
    showToast('Ressource modifiée');
    render({ preserveScroll: true, focus: false });
    return;
  }

  if (form.matches('[data-availability-form]')) {
    event.preventDefault();
    const availability = store.aga().profile.availability ?? [];
    const next = availability.map((slot, index) => {
      const raw = form.querySelector(`[name="slot-${index}"]`)?.value ?? '';
      return {
        day: slot.day,
        slots: raw
          .split(',')
          .map((value) => value.trim())
          .filter(Boolean),
      };
    });
    store.agaSetAvailability(next);
    closeSheet({ restoreFocus: false });
    showToast('Disponibilités mises à jour');
    render({ preserveScroll: true, focus: false });
    return;
  }

  if (form.matches('[data-profile-form]')) {
    event.preventDefault();
    const value = (name) => form.querySelector(`[name="${name}"]`)?.value?.trim() ?? '';
    const profile = store.aga().profile;
    store.agaUpdateProfile({
      name: value('name') || profile.name,
      role: value('role'),
      quote: value('quote'),
      tags: value('tags')
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      disciplines: value('disciplines')
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      contact: {
        ...(profile.contact ?? {}),
        cabinet: value('cabinet'),
        site: value('site'),
        message: value('message'),
      },
    });
    store.setAgaUi({ edit: false });
    showToast('Profil enregistré');
    render({ preserveScroll: true, focus: false });
    return;
  }

  if (form.matches('[data-coach5c-journal]')) {
    event.preventDefault();
    const value = (name) => form.querySelector(`[name="${name}"]`)?.value?.trim() ?? '';
    if (!value('successes') && !value('difficulties') && !value('observations')) {
      const error = form.querySelector('[data-journal-error]');
      if (error) {
        error.textContent = 'Renseignez au moins une réussite, une difficulté ou une observation.';
        error.hidden = false;
      }
      return;
    }
    store.coach5cAddJournal(store.coach5c().activeCoachId, {
      date: value('date'),
      context: value('context'),
      feeling: value('feeling'),
      successes: value('successes'),
      difficulties: value('difficulties'),
      observations: value('observations'),
      nextAction: value('nextAction'),
      shared: form.querySelector('[name="shared"]')?.checked ?? true,
    });
    showToast('Entrée de journal enregistrée');
    render({ preserveScroll: true, focus: false });
    return;
  }

  if (form.matches('[data-coach5c-message]')) {
    event.preventDefault();
    const textarea = form.querySelector('textarea[name="message"]');
    const text = textarea?.value?.trim() ?? '';
    if (!text) {
      showToast('Écrivez un message avant d’envoyer');
      return;
    }
    store.coach5cSendMessage(store.coach5c().activeCoachId, text);
    render({ preserveScroll: true, focus: false });
    showToast('Message envoyé à Aga');
    return;
  }

  if (form.matches('[data-coach5c-note]')) {
    event.preventDefault();
    const text = form.querySelector('textarea[name="note"]')?.value?.trim() ?? '';
    if (!text) return;
    store.coach5cAddNote(form.dataset.coach, text);
    showToast('Note privée enregistrée');
    render({ preserveScroll: true, focus: false });
    return;
  }

  if (form.matches('[data-coach5c-assign]')) {
    event.preventDefault();
    const resourceId = form.querySelector('input[name="resource"]:checked')?.value;
    if (!resourceId) {
      showToast('Choisissez une ressource');
      return;
    }
    const question = form.querySelector('[name="question"]')?.value ?? '';
    const message = form.querySelector('[name="message"]')?.value ?? '';
    const ui = store.coach5cUi();
    const itemId = ui.assignItem && ui.assignItem !== 'all' ? ui.assignItem : null;
    store.coach5cAssignResource({ coachId: form.dataset.coach, resourceId, itemId, question, message });
    store.setCoach5cUi({ assignOpen: null, assignItem: 'all', assignDim: 'all', assignResourceId: null });
    showToast(`Ressource partagée avec ${store.coach5cById(form.dataset.coach)?.profile?.firstName ?? 'le coach'}`);
    render({ preserveScroll: true, focus: false });
    return;
  }

  if (form.matches('[data-coach5c-pistes]')) {
    event.preventDefault();
    const itemIds = [...form.querySelectorAll('input[name="itemIds"]:checked')].map((input) => input.value);
    if (!itemIds.length) {
      showToast('Choisissez au moins une affirmation');
      return;
    }
    if (itemIds.length > 3) {
      showToast('Choisissez trois affirmations au maximum');
      return;
    }
    store.coach5cSendPistes(form.dataset.coach, {
      itemIds,
      message: form.querySelector('[name="message"]')?.value ?? '',
      question: form.querySelector('[name="question"]')?.value ?? '',
    });
    store.setCoach5cUi({ objectiveOpen: null });
    showToast(`Pistes envoyées à ${store.coach5cById(form.dataset.coach)?.profile?.firstName ?? 'le coach'}`);
    render({ preserveScroll: true, focus: false });
    return;
  }

  if (form.matches('[data-coach5c-aga-message]')) {
    event.preventDefault();
    const text = form.querySelector('[name="text"]')?.value?.trim();
    if (!text) {
      showToast('Écrivez un mot pour le coach');
      return;
    }
    store.coach5cSendAgaMessage(form.dataset.coach, text);
    showToast('Message envoyé');
    render({ preserveScroll: true, focus: false });
    return;
  }

  if (form.matches('[data-coach5c-coach-objective]')) {
    event.preventDefault();
    const itemId = form.querySelector('[name="itemId"]')?.value;
    const title = form.querySelector('[name="title"]')?.value?.trim();
    if (!itemId || !title) {
      showToast('Choisissez une affirmation et écrivez votre objectif');
      return;
    }
    const actions = ['action1', 'action2', 'action3']
      .map((name) => form.querySelector(`[name="${name}"]`)?.value?.trim())
      .filter(Boolean);
    const coachId = store.coach5c().activeCoachId;
    store.coach5cSetObjective(coachId, {
      itemId,
      title,
      detail: form.querySelector('[name="detail"]')?.value ?? '',
      actions,
      echeance: form.querySelector('[name="echeance"]')?.value ?? '',
      pistesAga: store.coach5cById(coachId)?.pistes?.itemIds ?? [],
    });
    store.setCoach5cUi({ planOpen: null });
    showToast('Objectif enregistré, Aga le verra dans votre suivi');
    render({ preserveScroll: true, focus: false });
    return;
  }

  if (form.matches('[data-coach5c-question]')) {
    event.preventDefault();
    const itemId = form.querySelector('[name="itemId"]')?.value;
    const question = form.querySelector('[name="question"]')?.value?.trim();
    if (!itemId || !question) {
      showToast('Choisissez une affirmation et saisissez une question');
      return;
    }
    store.coach5cAddQuestion(form.dataset.coach, { itemId, question });
    store.setCoach5cUi({ questionOpen: null });
    showToast('Question ajoutée');
    render({ preserveScroll: true, focus: false });
    return;
  }

  if (form.matches('[data-invite-form]')) {
    event.preventDefault();
    const error = form.querySelector('[data-invite-error]');
    const firstName = form.querySelector('input[name="firstName"]')?.value?.trim() ?? '';
    const email = form.querySelector('input[name="email"]')?.value?.trim() ?? '';
    if (!firstName) {
      if (error) {
        error.textContent = 'Indiquez au moins le prénom du joueur.';
        error.hidden = false;
      }
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      if (error) {
        error.textContent = 'Indiquez une adresse e-mail valide.';
        error.hidden = false;
      }
      return;
    }
    store.inviteCoachPlayer({
      firstName,
      lastName: form.querySelector('input[name="lastName"]')?.value ?? '',
      email,
    });
    showToast(`Invitation envoyée à ${firstName}`);
    navigate('#/entraineur/equipe?filter=invited');
    return;
  }

  if (form.matches('[data-coach-message]')) {
    event.preventDefault();
    const textarea = form.querySelector('textarea[name="message"]');
    const text = textarea?.value?.trim() ?? '';
    if (!text) {
      showToast('Écrivez un message avant d’envoyer');
      return;
    }
    store.sendCoachMessage(text);
    if (textarea) textarea.value = '';
    render({ preserveScroll: true, focus: false });
    showToast('Message envoyé à Aga');
    return;
  }

  if (form.matches('[data-share-form]')) {
    event.preventDefault();
    const resourceId = form.querySelector('input[name="resource"]:checked')?.value;
    const athleteId = form.dataset.athlete;
    if (!resourceId) {
      showToast('Choisis une ressource à partager');
      return;
    }
    const athlete = store.athlete(athleteId);
    store.shareResource(athleteId, resourceId, new FormData(form).get('message') ?? '');
    closeSheet({ restoreFocus: false });
    render({ preserveScroll: true, focus: true });
    showToast(`Ressource partagée à ${athlete.firstName}`);
    return;
  }
  if (form.matches('[data-goal-form]')) {
    event.preventDefault();
    handleGoalSubmit(form);
    return;
  }
  if (form.matches('[data-entry-form]')) {
    event.preventDefault();
    handleEntrySubmit(form);
    return;
  }
  if (form.matches('[data-routine-form]')) {
    event.preventDefault();
    handleRoutineSubmit(form);
    return;
  }
  if (form.matches('[data-routine-feedback-form]')) {
    event.preventDefault();
    handleFeedbackSubmit(form);
    return;
  }
  if (form.matches('[data-question-form]')) {
    event.preventDefault();
    handleQuestionSubmit(form);
    return;
  }
  if (form.matches('[data-activity-form]')) {
    event.preventDefault();
    handleActivitySubmit(form);
    return;
  }
  if (form.matches('[data-activity-comment-form]')) {
    event.preventDefault();
    handleActivityCommentSubmit(form);
    return;
  }
  if (form.matches('[data-document-form]')) {
    event.preventDefault();
    const data = new FormData(form);
    documents.update(form.dataset.doc, {
      name: data.get('name') ?? '',
      date: data.get('date') ?? '',
    });
    closeSheet({ restoreFocus: false });
    render({ preserveScroll: true, focus: true });
    showToast('Document mis à jour');
    return;
  }
  if (form.matches('[data-collective-form]')) {
    event.preventDefault();
    handleCollectiveSubmit(form);
    return;
  }
  if (form.matches('[data-assign-routine-form]')) {
    event.preventDefault();
    handleAssignRoutineSubmit(form);
    return;
  }
  if (form.matches('[data-session-form]')) {
    event.preventDefault();
    const data = new FormData(form);
    const athleteId = form.dataset.athlete;
    const athlete = store.athlete(athleteId);
    const nextSteps = String(data.get('nextSteps') ?? '').trim();
    if (!nextSteps) {
      showToast('Écris les prochaines étapes pour le sportif');
      form.querySelector('[name="nextSteps"]')?.focus();
      return;
    }
    store.createSession(athleteId, {
      date: String(data.get('date') ?? ''),
      privateNote: String(data.get('privateNote') ?? ''),
      nextSteps,
      resourceIds: data.getAll('resources').map(String),
    });
    closeSheet({ restoreFocus: false });
    render({ preserveScroll: true, focus: true });
    showToast(`Séance clôturée pour ${athlete.firstName}`);
    return;
  }
  if (form.matches('[data-test-form]')) {
    event.preventDefault();
    const data = new FormData(form);
    const athleteId = String(data.get('athlete') ?? '');
    const testId = String(data.get('test') ?? '');
    const test = TEST_CATALOG.find((item) => item.id === testId);
    const athlete = store.athlete(athleteId);
    if (!athlete || !test) return;
    if (!test.available) {
      showToast('Ce test arrivera bientôt');
      return;
    }
    store.assignQuestionnaire(athleteId, {
      testId: test.id,
      testName: test.name,
      message: String(data.get('message') ?? ''),
    });
    closeSheet({ restoreFocus: false });
    render({ preserveScroll: true, focus: true });
    showToast(`Test attribué à ${athlete.firstName}`);
  }
});


/* ------------------------------------------------------------------ */
/* Carnet                                                              */
/* ------------------------------------------------------------------ */

function collectEntryForm(form) {
  const data = new FormData(form);
  const type = getEntryType(data.get('type'));
  const questionCard = form.querySelector('[data-question-card]');
  const question =
    questionCard && !questionCard.hidden
      ? form.querySelector('[data-question-text]')?.textContent.trim() ?? ''
      : '';
  return {
    id: form.dataset.entryId || undefined,
    type: type.key,
    date: data.get('date') || todayISO(),
    title: data.get('title') ?? '',
    context: data.get('context') ?? '',
    note: data.get('note') ?? '',
    helped: data.get('helped') ?? '',
    question,
    answer: type.needsRoutine ? data.get('answer') ?? '' : '',
    routineIds: data.getAll('routineIds'),
    visibility: data.get('visibility') ?? 'private',
  };
}

function saveEntryDraft(form, { silent = true } = {}) {
  const payload = collectEntryForm(form);
  const hasContent = payload.title || payload.note || payload.helped || payload.answer;
  if (!hasContent) return;
  store.saveDraft(payload);
  const time = new Intl.DateTimeFormat('fr-BE', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
  const status = document.querySelector('[data-draft-status]');
  const note = document.querySelector('[data-draft-note]');
  if (status) status.textContent = 'Brouillon';
  if (note) note.textContent = `Brouillon enregistré à ${time}.`;
  if (!silent) showToast('Brouillon enregistré');
}

function handleEntrySubmit(form) {
  const payload = collectEntryForm(form);
  if (!payload.title.trim() && !payload.note.trim()) {
    showToast('Ajoute quelques mots avant d’enregistrer');
    form.querySelector('[name="note"]')?.focus();
    return;
  }
  store.saveEntry(payload);
  navigate('#/carnet');
  showToast(form.dataset.entryId ? 'Entrée mise à jour' : 'Entrée ajoutée à ton carnet');
}

function handleGoalSubmit(form) {
  const data = new FormData(form);
  const goal = (data.get('goal') ?? '').trim();
  if (!goal) {
    showToast('Écris ton objectif en quelques mots');
    form.querySelector('[name="goal"]')?.focus();
    return;
  }
  store.setGoal(goal);
  navigate('#/carnet');
  showToast('Objectif enregistré');
}

function handleRoutineSubmit(form) {
  const data = new FormData(form);
  const title = (data.get('title') ?? '').trim();
  const steps = [1, 2, 3]
    .map((index) => ({
      title: (data.get(`step-title-${index}`) ?? '').trim(),
      text: (data.get(`step-text-${index}`) ?? '').trim(),
    }))
    .filter((step) => step.title);
  if (!title) {
    showToast('Donne un nom à ta routine');
    return;
  }
  if (!steps.length) {
    showToast('Ajoute au moins une étape');
    return;
  }
  store.createCustomRoutine({
    title,
    moment: data.get('moment') === 'competition' ? 'competition' : 'training',
    steps,
  });
  closeSheet({ restoreFocus: false });
  render({ preserveScroll: true, focus: true });
  showToast('Routine créée');
}

function handleFeedbackSubmit(form) {
  const data = new FormData(form);
  const helpfulness = data.get('helpfulness');
  if (!helpfulness) {
    showToast('Choisis ce que ça a donné');
    return;
  }
  const shared = data.get('shared') === 'on';
  store.recordRoutineFeedback({
    kind: form.dataset.kind,
    id: form.dataset.id,
    helpfulness,
    comment: data.get('comment') ?? '',
    shared,
  });
  closeSheet({ restoreFocus: false });
  render({ preserveScroll: true, focus: true });
  showToast(shared ? 'Retour partagé avec Aga' : 'Retour enregistré en privé');
}

function handleQuestionSubmit(form) {
  const data = new FormData(form);
  const answer = (data.get('answer') ?? '').trim();
  if (!answer) {
    showToast('Une phrase suffit');
    return;
  }
  store.answerEntryQuestion(form.dataset.entry, answer);
  closeSheet({ restoreFocus: false });
  render({ preserveScroll: true, focus: true });
  showToast('Réponse ajoutée à ton carnet');
}

function parseGpx(text) {
  const documentGpx = new DOMParser().parseFromString(text, 'application/xml');
  if (documentGpx.querySelector('parsererror')) throw new Error('Fichier GPX illisible');
  const points = [...documentGpx.querySelectorAll('trkpt')];
  if (!points.length) throw new Error('Aucun point d’activité trouvé');
  const name =
    documentGpx.querySelector('trk > name')?.textContent?.trim() ||
    documentGpx.querySelector('metadata > name')?.textContent?.trim() ||
    'Activité importée';
  const times = points
    .map((point) => new Date(point.querySelector('time')?.textContent ?? ''))
    .filter((date) => !Number.isNaN(date.getTime()));
  let distance = 0;
  for (let index = 1; index < points.length; index += 1) {
    const prev = points[index - 1];
    const next = points[index];
    const lat1 = Number(prev.getAttribute('lat'));
    const lon1 = Number(prev.getAttribute('lon'));
    const lat2 = Number(next.getAttribute('lat'));
    const lon2 = Number(next.getAttribute('lon'));
    if ([lat1, lon1, lat2, lon2].some((value) => Number.isNaN(value))) continue;
    const radius = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    distance += radius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  const duration =
    times.length > 1
      ? Math.max(1, Math.round((times[times.length - 1] - times[0]) / 60000))
      : null;
  const start = times[0] ?? new Date();
  const date = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
  return {
    activity: name,
    date,
    duration,
    distance: distance ? Math.round(distance * 10) / 10 : null,
  };
}

function handleActivitySubmit(form) {
  const data = new FormData(form);
  const source = form.dataset.source === 'gpx' ? 'gpx' : 'manual';
  const shared = data.get('visibility') === 'shared';
  if (source === 'gpx') {
    const activity = (data.get('activity') ?? '').trim();
    const date = data.get('date') ?? '';
    if (!activity || !date) {
      showToast('Choisis un fichier GPX valide');
      return;
    }
    const includeDuration = data.get('field-duration') === 'on';
    const includeDistance = data.get('field-distance') === 'on';
    const result = store.addActivity({
      activity,
      date,
      duration: includeDuration ? Number(data.get('duration')) || null : null,
      distance: includeDistance ? Number(data.get('distance')) || null : null,
      comment: data.get('comment') ?? '',
      source: 'gpx',
      shared,
      fields: [
        'activity',
        'date',
        ...(includeDuration ? ['duration'] : []),
        ...(includeDistance ? ['distance'] : []),
      ],
    });
    if (!result.ok) {
      showToast('Cette activité est déjà dans ton carnet');
      return;
    }
    navigate('#/carnet/activites');
    showToast('Activité importée dans ton carnet');
    return;
  }

  const activity = (data.get('activity') ?? '').trim();
  if (!activity) {
    showToast('Indique le nom de l’activité');
    return;
  }
  const duration = data.get('duration') ? Number(data.get('duration')) : null;
  const distance = data.get('distance') ? Number(data.get('distance')) : null;
  const result = store.addActivity({
    activity,
    date: data.get('date') || todayISO(),
    duration,
    distance,
    comment: data.get('comment') ?? '',
    source: 'manual',
    shared,
    fields: [
      'activity',
      'date',
      ...(duration ? ['duration'] : []),
      ...(distance ? ['distance'] : []),
    ],
  });
  if (!result.ok) {
    showToast('Cette activité est déjà dans ton carnet');
    return;
  }
  navigate('#/carnet/activites');
  showToast('Activité ajoutée à ton carnet');
}

function handleActivityCommentSubmit(form) {
  store.updateActivity(form.dataset.activity, {
    comment: new FormData(form).get('comment') ?? '',
  });
  closeSheet({ restoreFocus: false });
  render({ preserveScroll: true, focus: true });
  showToast('Commentaire enregistré');
}

function mountEntryComposer() {
  const form = document.querySelector('[data-entry-form]');
  if (!form) return;
  const athlete = store.sportif();
  const typeInput = form.querySelector('input[name="type"]');
  const heading = document.querySelector('[data-entry-heading]');
  const noteLabel = document.querySelector('[data-entry-note-label]');
  const note = form.querySelector('[name="note"]');
  const routineField = form.querySelector('[data-routine-field]');
  const questionCard = form.querySelector('[data-question-card]');
  const questionText = form.querySelector('[data-question-text]');

  const updateQuestion = () => {
    const type = getEntryType(typeInput.value);
    if (!type.needsRoutine) return;
    const routineIds = [...form.querySelectorAll('input[name="routineIds"]:checked')].map(
      (input) => input.value,
    );
    if (questionText) questionText.textContent = contextualQuestion(athlete, type.key, routineIds);
  };

  form.querySelectorAll('[data-entry-type]').forEach((button) => {
    button.addEventListener('click', () => {
      const type = getEntryType(button.dataset.entryType);
      typeInput.value = type.key;
      form.querySelectorAll('[data-entry-type]').forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      if (heading) heading.textContent = form.dataset.entryId ? 'Modifier' : type.heading;
      if (noteLabel) noteLabel.textContent = type.noteLabel;
      if (note) note.placeholder = type.notePlaceholder;
      if (routineField) routineField.hidden = !type.needsRoutine;
      if (questionCard) questionCard.hidden = !type.needsRoutine;
      updateQuestion();
    });
  });

  form.querySelectorAll('input[name="routineIds"]').forEach((input) => {
    input.addEventListener('change', updateQuestion);
  });

  form.querySelectorAll('input[name="visibility"]').forEach((input) => {
    input.addEventListener('change', () => {
      form.querySelectorAll('.visibility-option').forEach((label) => {
        label.classList.toggle('is-selected', label.querySelector('input')?.checked);
      });
    });
  });

  let timer = null;
  const autosave = () => {
    clearTimeout(timer);
    timer = setTimeout(() => saveEntryDraft(form), 700);
  };
  form.addEventListener('input', autosave);
  form.addEventListener('change', autosave);
}

function mountGpxInput() {
  const input = document.querySelector('[data-gpx-input]');
  if (!input) return;
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const parsed = parseGpx(await file.text());
      const preview = document.querySelector('[data-gpx-preview]');
      const fields = document.querySelector('[data-gpx-fields]');
      if (preview) preview.hidden = false;
      if (fields) fields.hidden = false;
      const setText = (selector, value) => {
        const element = document.querySelector(selector);
        if (element) element.textContent = value ?? '—';
      };
      setText('[data-gpx-activity]', parsed.activity);
      setText('[data-gpx-date]', parsed.date);
      setText('[data-gpx-duration]', parsed.duration ? `${parsed.duration} min` : 'Non disponible');
      setText('[data-gpx-distance]', parsed.distance ? `${parsed.distance} km` : 'Non disponible');
      const setValue = (selector, value) => {
        const element = document.querySelector(selector);
        if (element) element.value = value ?? '';
      };
      setValue('[data-gpx-hidden-activity]', parsed.activity);
      setValue('[data-gpx-hidden-date]', parsed.date);
      setValue('[data-gpx-hidden-duration]', parsed.duration ?? '');
      setValue('[data-gpx-hidden-distance]', parsed.distance ?? '');
      showToast('Fichier GPX analysé');
    } catch (error) {
      showToast(error.message ?? 'Fichier GPX illisible');
    }
  });
}

function mountDeviceSelection() {
  document.querySelectorAll('[data-device-selection]').forEach((input) => {
    input.addEventListener('change', () => {
      store.setDeviceSelection({ [input.dataset.deviceSelection]: input.checked });
    });
  });
}

/* ------------------------------------------------------------------ */
/* Quiz                                                                */
/* ------------------------------------------------------------------ */

function selectAnswer(value) {
  const test = store.activeTest();
  if (!test) return;
  store.answer(value);
  const group = document.querySelector('[data-answers]');
  if (!group) return;
  group.querySelectorAll('.answer').forEach((button) => {
    const selected = Number(button.dataset.value) === value;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-checked', String(selected));
    button.tabIndex = selected ? 0 : -1;
  });
  const next = document.querySelector('[data-action="quiz-next"]');
  if (next) next.disabled = false;
  const hint = document.querySelector('.quiz__hint');
  if (hint) hint.textContent = 'Réponse enregistrée. Tu peux la modifier.';
}

function goNextQuestion() {
  const test = store.activeTest();
  if (!test) return;
  const questionId = test.order[test.index];
  if (!test.answers[questionId]) {
    showToast('Choisis une réponse pour continuer');
    return;
  }
  if (test.index === test.order.length - 1) {
    const missing = test.order.findIndex((id) => !test.answers[id]);
    if (missing >= 0) {
      store.goToQuestion(missing);
      renderQuizStep();
      showToast('Une réponse manque encore');
      return;
    }
    store.finishTest();
    navigate('#/resultat');
    return;
  }
  store.goToQuestion(test.index + 1);
  renderQuizStep();
}

function goPreviousQuestion() {
  const test = store.activeTest();
  if (!test) return;
  if (test.index === 0) {
    navigate('#/accueil');
    return;
  }
  store.goToQuestion(test.index - 1);
  renderQuizStep();
}

function renderQuizStep() {
  const test = store.activeTest();
  if (!test) return;
  app.innerHTML = quizQuestionView({ test, index: test.index });
  app.scrollTop = 0;
  mountQuizKeyboard();
  document.getElementById('question-title')?.focus({ preventScroll: true });
}

function mountQuizKeyboard() {
  const group = document.querySelector('[data-answers]');
  if (!group) return;
  group.addEventListener('keydown', (event) => {
    const buttons = [...group.querySelectorAll('.answer')];
    const index = buttons.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
      event.preventDefault();
      const next = buttons[(index + 1 + buttons.length) % buttons.length];
      focusAnswer(buttons, next);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const previous = buttons[(index - 1 + buttons.length) % buttons.length];
      focusAnswer(buttons, previous);
    } else if (/^[1-5]$/.test(event.key)) {
      event.preventDefault();
      const target = buttons[Number(event.key) - 1];
      focusAnswer(buttons, target);
      target.click();
    }
  });
}

function focusAnswer(buttons, target) {
  buttons.forEach((button) => {
    button.tabIndex = button === target ? 0 : -1;
  });
  target.focus();
}

/* -------------------- Test 4C de l’espace coach -------------------- */

function selectCoachAnswer(value) {
  const test = store.coachTest();
  if (!test || test.status !== 'in_progress') return;
  store.coachAnswer(value);

  const group = document.querySelector('[data-answers]');
  if (group) {
    group.querySelectorAll('.answer').forEach((button) => {
      const selected = Number(button.dataset.value) === value;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-checked', String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
  }
  const hint = document.querySelector('.quiz__hint');
  if (hint) hint.textContent = 'Réponse enregistrée. Le test avance automatiquement.';

  // La réponse choisie avance seule vers l’affirmation suivante.
  window.setTimeout(() => {
    const current = store.coachTest();
    if (!current || current.status !== 'in_progress') return;
    if (current.index === current.order.length - 1) {
      store.finishCoachTest();
      navigate('#/entraineur/resultat');
      return;
    }
    store.goToCoachQuestion(current.index + 1);
    renderCoachQuizStep();
  }, 280);
}

function goPreviousCoachQuestion() {
  const test = store.coachTest();
  if (!test) return;
  if (test.index === 0) {
    navigate('#/entraineur/test');
    return;
  }
  store.goToCoachQuestion(test.index - 1);
  renderCoachQuizStep();
}

function renderCoachQuizStep() {
  const test = store.coachTest();
  if (!test) return;
  app.innerHTML = coachTestQuestionView({ test });
  const scroller = document.querySelector('.coach__main') ?? app;
  scroller.scrollTop = 0;
  document.getElementById('question-title')?.focus({ preventScroll: true });
}

/* --------------------------- Bilan 5C du coach --------------------------- */

function selectCoach5cAnswer(value) {
  const test = store.coach5cTest();
  if (!test || test.status !== 'in_progress') return;
  store.coach5cAnswer(test.order[test.index], value);
  renderBilanQuestion();
}

function renderBilanQuestion() {
  const test = store.coach5cTest();
  if (!test) return;
  app.innerHTML = bilanView({ state: store.state, step: 'questions' });
  const scroller = document.querySelector('.quiz__body') ?? app;
  scroller.scrollTop = 0;
  document.getElementById('question-title')?.focus({ preventScroll: true });
}

/* ------------------------------------------------------------------ */
/* Check-in                                                            */
/* ------------------------------------------------------------------ */

function mountSliders() {
  document.querySelectorAll('.range').forEach((input) => {
    const output = document.getElementById(`value-${input.dataset.slider}`);
    const update = () => {
      const value = Number(input.value);
      input.style.setProperty('--value', `${((value - 1) / 9) * 100}%`);
      input.setAttribute('aria-valuetext', `${value} sur 10`);
      if (output) output.innerHTML = `${value} <small>/ 10</small>`;
    };
    input.addEventListener('input', update);
    update();
  });
}

function saveCheckin() {
  const mood = Number(document.getElementById('slider-mood')?.value ?? 7);
  const energy = Number(document.getElementById('slider-energy')?.value ?? 6);
  const sleep = Number(document.getElementById('slider-sleep')?.value ?? 8);
  const word = document.getElementById('day-word')?.value ?? '';
  store.saveCheckin({
    mood: clamp(mood, 1, 10),
    energy: clamp(energy, 1, 10),
    sleep: clamp(sleep, 1, 10),
    word,
  });
  render({ preserveScroll: true, focus: false });
  showToast('Bilan enregistré');
  const banner = document.querySelector('.saved-banner');
  if (banner) {
    banner.setAttribute('tabindex', '-1');
    banner.focus({ preventScroll: true });
  }
}

/* ------------------------------------------------------------------ */
/* Coach actions                                                       */
/* ------------------------------------------------------------------ */

function assignQuestionnaire(athleteId) {
  const athlete = store.athlete(athleteId);
  store.assignQuestionnaire(athleteId);
  render({ preserveScroll: true, focus: false });
  showToast(`Questionnaire 4C attribué à ${athlete.firstName}`);
}

function sendQuestionnaire(athleteId) {
  const athlete = store.athlete(athleteId);
  store.markQuestionnaireSent(athleteId);
  render({ preserveScroll: true, focus: false });
  showToast(`Questionnaire marqué comme envoyé à ${athlete.firstName}`);
}

function simulateQuestionnaire(athleteId) {
  const athlete = store.athlete(athleteId);
  store.simulateQuestionnaireResponse(athleteId);
  render({ preserveScroll: true, focus: false });
  showToast(`Réponse simulée, profil 4C de ${athlete.firstName} mis à jour`);
}

function resetDemo() {
  store.reset();
  closeSheet({ restoreFocus: false });
  navigate('#/accueil');
  showToast('Démo réinitialisée');
}

/* ------------------------------------------------------------------ */
/* Sheets                                                              */
/* ------------------------------------------------------------------ */

function buildSheet(name, context = {}) {
  const athlete = store.sportif();
  if (name === 'resource') {
    const resourceId = context.resource;
    const done = Boolean(athlete.resourcesDone[resourceId]);
    return resourceSheet(resourceId, { done });
  }
  if (name === 'exchange') return exchangeSheet(athlete.profile);
  if (name === 'share') {
    const target = store.athlete(context.athlete ?? store.state.activeAthlete);
    return target ? shareSheet(target, context.resource ?? null) : null;
  }
  if (name === 'reset') return resetSheet();
  if (name === 'nav-more') return navMoreSheet(context);
  if (name === 'library-add') return libraryAddSheet(context);
  if (name === 'library-share') return libraryShareSheet({ item: store.agaItem(context.id) });
  if (name === 'library-edit') return libraryEditSheet({ item: store.agaItem(context.id) });
  if (name === 'msg-resource') return msgResourceSheet({ items: store.agaLibrary() });
  if (name === 'msg-pdf') return msgPdfSheet();
  if (name === 'msg-attach') return msgAttachSheet();
  if (name === 'pdf-preview') return pdfPreviewSheet(context);
  if (name === 'availability') return availabilitySheet();
  if (name === 'resource-preview') return resourcePreviewSheet(context);
  if (name === 'twizzit-auth') return twizzitAuthSheet();
  if (name === 'session') {
    const athlete = store.athlete(context.athlete ?? store.state.activeAthlete);
    return athlete ? sessionSheet(athlete) : null;
  }
  if (name === 'test-catalog') {
    return testCatalogSheet({
      state: store.state,
      athleteId: context.athlete ?? store.state.activeAthlete,
    });
  }
  if (name === 'routine') {
    return routineSheet({ athlete, kind: context.kind, id: context.id });
  }
  if (name === 'create-routine') return createRoutineSheet();
  if (name === 'question') return questionSheet({ athlete, entryId: context.entry });
  if (name === 'activity-comment') {
    return activityCommentSheet({ athlete, activityId: context.activity });
  }
  if (name === 'delete-entry') return deleteEntrySheet({ athlete, entryId: context.entry });
  if (name === 'coach-switch') {
    return coachSwitchSheet({
      state: store.state,
      currentId: context.athlete ?? store.state.activeAthlete,
      tab: context.tab ?? 'overview',
    });
  }
  if (name === 'coach-unsaved') {
    return unsavedSwitchSheet({ athlete: store.athlete(context.athlete) });
  }
  if (name === 'collective-form') {
    const collective = context.collective
      ? store.state.collectives.find((item) => item.id === context.collective)
      : null;
    return collectiveFormSheet({ state: store.state, collective });
  }
  if (name === 'assign-routine') {
    const collective = context.collective
      ? store.state.collectives.find((item) => item.id === context.collective)
      : null;
    const target = context.athlete ? store.athlete(context.athlete) : null;
    if (!collective && !target) return null;
    return assignRoutineSheet({ state: store.state, athlete: target, collective });
  }
  if (name === 'document') {
    const doc = documents.get(context.doc);
    if (!doc) return null;
    return documentSheet({
      doc,
      athlete: store.athlete(doc.athleteId),
      as: context.as ?? 'coach',
    });
  }
  return null;
}

function openSheet(name, context = {}) {
  const data = buildSheet(name, context);
  if (!data) return;
  closeSheet({ restoreFocus: false });
  lastFocused = document.activeElement;
  activeSheet = { name, context };
  sheetCleanup = [];

  sheetRoot.innerHTML = `<div class="sheet-scrim" data-action="close-sheet"></div>
    <section class="sheet sheet--${data.variant}" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
      <div class="sheet__grab" aria-hidden="true"></div>
      <header class="sheet__head">
        <button class="sheet__close" data-action="close-sheet" type="button" aria-label="Fermer">
          ${icon(data.variant === 'panel' ? 'back' : 'close', { size: 20 })}
        </button>
        <div class="sheet__headings">
          <p class="eyebrow">${data.eyebrow}</p>
          <h2 class="display display--sheet" id="sheet-title">${data.title}</h2>
        </div>
      </header>
      <div class="sheet__body">${data.body}</div>
    </section>`;

  stage.inert = false;
  document.body.classList.add('has-sheet');
  blockedBackground = [
    app,
    document.querySelector('.brandrail'),
    document.querySelector('.demobar'),
    document.querySelector('.skip-link'),
  ].filter(Boolean);
  blockedBackground.forEach((element) => {
    element.inert = true;
  });
  mountSheet(name);
  if (name === 'coach-switch') mountAthleteSwitcher();
  if (name === 'assign-routine') mountAssignRoutine();
  if (name === 'collective-form') mountCollectiveFormTypes();
  if (name === 'document') mountDocuments();
  requestAnimationFrame(() => sheetRoot.querySelector('.sheet__close')?.focus());
}

function closeSheet({ restoreFocus = true } = {}) {
  if (!sheetRoot.firstElementChild) return;
  sheetCleanup.forEach((fn) => fn());
  sheetCleanup = [];
  stopBreathing();
  if (videoTimer) {
    clearTimeout(videoTimer);
    videoTimer = null;
  }
  sheetRoot.innerHTML = '';
  stage.inert = false;
  document.body.classList.remove('has-sheet');
  blockedBackground.forEach((element) => {
    element.inert = false;
  });
  blockedBackground = [];
  activeSheet = null;
  if (restoreFocus && lastFocused?.isConnected) {
    lastFocused.focus();
  }
  lastFocused = null;
}

function mountSheet(name) {
  if (name === 'nav-more') mountSheetSwipe();
  if (name === 'resource') {
    if (document.querySelector('[data-breath]')) mountBreathing();
    if (document.querySelector('.video-preview')) {
      sheetCleanup.push(() => {
        if (videoTimer) clearTimeout(videoTimer);
      });
    }
  }
  wireRoutineSteps();
}

/** Fermeture par glissement vers le bas, depuis la poignée ou l’en-tête de la feuille. */
function mountSheetSwipe() {
  const sheet = sheetRoot.querySelector('.sheet');
  if (!sheet) return;
  let startY = 0;
  let delta = 0;
  let tracking = false;
  const onStart = (event) => {
    if (event.touches.length !== 1) return;
    if (!event.target.closest('.sheet__grab, .sheet__head')) return;
    tracking = true;
    startY = event.touches[0].clientY;
    delta = 0;
    sheet.style.transition = 'none';
  };
  const onMove = (event) => {
    if (!tracking) return;
    delta = Math.max(0, event.touches[0].clientY - startY);
    sheet.style.transform = `translateY(${delta}px)`;
  };
  const onEnd = () => {
    if (!tracking) return;
    tracking = false;
    sheet.style.transition = '';
    if (delta > 80) closeSheet();
    else sheet.style.transform = '';
  };
  sheet.addEventListener('touchstart', onStart, { passive: true });
  sheet.addEventListener('touchmove', onMove, { passive: true });
  sheet.addEventListener('touchend', onEnd);
  sheet.addEventListener('touchcancel', onEnd);
  sheetCleanup.push(() => {
    sheet.removeEventListener('touchstart', onStart);
    sheet.removeEventListener('touchmove', onMove);
    sheet.removeEventListener('touchend', onEnd);
    sheet.removeEventListener('touchcancel', onEnd);
  });
}

function wireRoutineSteps() {  document.querySelectorAll('.routine-step__check').forEach((checkbox) => {
    checkbox.addEventListener('change', () => {
      checkbox.closest('.routine-step')?.classList.toggle('is-done', checkbox.checked);
    });
  });
}

/* ------------------------------------------------------------------ */
/* Breathing exercise                                                  */
/* ------------------------------------------------------------------ */

function mountBreathing() {
  breathState = {
    phaseIndex: 0,
    remaining: 4,
    cycle: 0,
    running: false,
    started: false,
    complete: false,
    timer: null,
    phases: [
      { label: 'Inspire', seconds: 4, hint: 'Par le nez, sans forcer.' },
      { label: 'Retiens', seconds: 2, hint: 'Sans crispation.' },
      { label: 'Expire', seconds: 6, hint: 'Plus long que l’inspiration.' },
    ],
  };
  paintBreathing();
}

function paintBreathing() {
  if (!breathState) return;
  const phase = breathState.phases[breathState.phaseIndex];
  const circle = document.querySelector('[data-breath-circle]');
  const label = document.querySelector('[data-breath-phase]');
  const count = document.querySelector('[data-breath-count]');
  const hint = document.querySelector('[data-breath-hint]');
  const cycles = document.querySelector('[data-breath-cycles]');
  const buttonLabel = document.querySelector('[data-breath-label]');
  if (!circle) return;

  const elapsed = phase.seconds - breathState.remaining;
  circle.style.setProperty('--progress', String((elapsed / phase.seconds) * 100));
  circle.dataset.phase = phase.label.toLowerCase();
  if (label) {
    label.textContent = breathState.complete ? 'Terminé' : breathState.started ? phase.label : 'Prêt ?';
  }
  if (count) {
    count.textContent = breathState.complete
      ? '4 cycles'
      : breathState.started
        ? `${Math.max(breathState.remaining, 1)} s`
        : '4, 2, 6';
  }
  if (hint) {
    hint.textContent = breathState.complete
      ? 'Quatre cycles. Tu peux reprendre quand tu veux.'
      : breathState.started
        ? phase.hint
        : 'Inspire 4 s, retiens 2 s, expire 6 s.';
  }
  if (cycles) {
    const current = breathState.complete
      ? 4
      : breathState.started
        ? Math.min(breathState.cycle + 1, 4)
        : 0;
    cycles.textContent = `${current} / 4 cycles`;
  }
  if (buttonLabel) {
    buttonLabel.textContent = breathState.running
      ? 'Pause'
      : breathState.complete
        ? 'Recommencer'
        : breathState.started
          ? 'Reprendre'
          : 'Commencer';
  }
}

function toggleBreathing() {
  if (!breathState) return;
  if (breathState.running) {
    clearInterval(breathState.timer);
    breathState.running = false;
    paintBreathing();
    return;
  }
  if (breathState.complete) {
    breathState.phaseIndex = 0;
    breathState.remaining = 4;
    breathState.cycle = 0;
    breathState.complete = false;
  }
  breathState.started = true;
  breathState.running = true;
  const live = document.querySelector('[data-breath-live]');
  const phase = breathState.phases[breathState.phaseIndex];
  if (live) live.textContent = `${phase.label}, ${breathState.remaining} secondes`;
  paintBreathing();

  breathState.timer = setInterval(() => {
    if (!breathState) return;
    breathState.remaining -= 1;
    if (breathState.remaining <= 0) {
      breathState.phaseIndex += 1;
      if (breathState.phaseIndex >= breathState.phases.length) {
        breathState.phaseIndex = 0;
        breathState.cycle += 1;
        if (breathState.cycle >= 4) {
          clearInterval(breathState.timer);
          breathState.running = false;
          breathState.complete = true;
          paintBreathing();
          const live = document.querySelector('[data-breath-live]');
          if (live) live.textContent = 'Exercice terminé, quatre cycles.';
          return;
        }
      }
      breathState.remaining = breathState.phases[breathState.phaseIndex].seconds;
      const live = document.querySelector('[data-breath-live]');
      if (live) {
        live.textContent = `${breathState.phases[breathState.phaseIndex].label}, ${breathState.remaining} secondes`;
      }
    }
    paintBreathing();
  }, 1000);
}

function stopBreathing() {
  if (breathState?.timer) clearInterval(breathState.timer);
  breathState = null;
}

/* ------------------------------------------------------------------ */
/* Video preview                                                       */
/* ------------------------------------------------------------------ */

function toggleVideo() {
  const preview = document.querySelector('.video-preview');
  if (!preview) return;
  const playing = preview.classList.toggle('is-playing');
  const button = preview.querySelector('[data-action="video-toggle"]');
  if (playing) {
    if (button) {
      button.innerHTML = icon('pause', { size: 22 });
      button.setAttribute('aria-label', 'Arrêter l’aperçu');
    }
    if (reducedMotion.matches) {
      preview.classList.add('is-finished');
    } else {
      videoTimer = setTimeout(() => {
        preview.classList.remove('is-playing');
        preview.classList.add('is-finished');
        if (button) {
          button.innerHTML = icon('play', { size: 22 });
          button.setAttribute('aria-label', 'Revoir l’aperçu');
        }
      }, 8000);
    }
  } else {
    if (videoTimer) clearTimeout(videoTimer);
    if (button) button.innerHTML = icon('play', { size: 22 });
  }
}

/* ------------------------------------------------------------------ */
/* Resources & contact                                                 */
/* ------------------------------------------------------------------ */

function markResourceDone(resourceId) {
  const athlete = store.sportif();
  if (athlete.resourcesDone[resourceId]) {
    showToast('Cette ressource est déjà marquée');
    return;
  }
  store.markResourceDone(resourceId);
  closeSheet({ restoreFocus: false });
  render({ preserveScroll: true, focus: true });
  showToast('Ressource marquée comme faite');
}

async function copySummary() {
  const profile = store.sportif().profile;
  const scores = profile
    ? DIMENSIONS.map((dimension) => `${dimension.name} ${formatScore(profile.scores[dimension.key])}/5`).join(', ')
    : 'Profil 4C non complété';
  const text = `Mon profil 4C O’MIND : ${scores}\nAutoévaluation exploratoire, non validée psychométriquement.`;

  try {
    if (!navigator.clipboard?.writeText) throw new Error('clipboard indisponible');
    await navigator.clipboard.writeText(text);
    showToast('Résumé du profil copié');
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    area.remove();
    showToast(copied ? 'Résumé du profil copié' : 'Copie impossible sur ce navigateur');
  }
}

/* ------------------------------------------------------------------ */
/* Coach : collectifs, assignation, documents                          */
/* ------------------------------------------------------------------ */

function handleCollectiveSubmit(form) {
  const data = new FormData(form);
  const name = (data.get('name') ?? '').trim();
  const memberIds = data.getAll('members');
  if (!name) {
    showToast('Donne un nom au collectif');
    return;
  }
  if (!memberIds.length) {
    showToast('Choisis au moins un membre');
    return;
  }
  const payload = {
    name,
    type: data.get('type') === 'team' ? 'team' : 'group',
    description: data.get('description') ?? '',
    memberIds,
  };
  const id = form.dataset.collective;
  let collective;
  if (id) {
    store.updateCollective(id, payload);
    collective = store.state.collectives.find((item) => item.id === id);
  } else {
    collective = store.createCollective(payload);
  }
  closeSheet({ restoreFocus: false });
  if (id) {
    render({ preserveScroll: true, focus: true });
    showToast('Collectif mis à jour');
  } else {
    navigate(`#/coach/collectifs/${collective.id}`);
    showToast('Collectif créé');
  }
}

function handleAssignRoutineSubmit(form) {
  const data = new FormData(form);
  const routineId = data.get('routine');
  const collectiveId = form.dataset.collective;
  const athleteId = form.dataset.athlete;
  const recipients = collectiveId ? data.getAll('recipients') : athleteId ? [athleteId] : [];
  if (!routineId) {
    showToast('Choisis une routine');
    return;
  }
  if (!recipients.length) {
    showToast('Choisis au moins un destinataire');
    return;
  }
  const collective = collectiveId
    ? store.state.collectives.find((item) => item.id === collectiveId) ?? null
    : null;
  const count = store.assignRoutines({
    athleteIds: recipients,
    templateId: routineId,
    instruction: data.get('instruction') ?? '',
    context: data.get('context') ?? '',
    collective,
  });
  closeSheet({ restoreFocus: false });
  render({ preserveScroll: true, focus: true });
  const names = recipients.map((id) => store.athlete(id)?.firstName).filter(Boolean);
  showToast(`Routine assignée à ${count} sportif${count > 1 ? 's' : ''}, ${names.join(', ')}`);
}

async function handleDocumentFile(file, athleteId, docId = null) {
  try {
    let doc;
    if (docId) doc = await documents.addVersion(docId, file);
    else doc = await documents.create(athleteId, file);
    render({ preserveScroll: true, focus: false });
    openSheet('document', { doc: doc.id, as: 'coach' });
    showToast(docId ? 'Nouvelle version ajoutée' : 'Document déposé en brouillon');
  } catch (error) {
    showToast(error.message ?? 'Dépôt impossible');
  }
}

function mountAthleteSwitcher() {
  document.querySelectorAll('[data-athlete-switcher]').forEach((root) => {
    if (root.dataset.mounted === '1') return;
    root.dataset.mounted = '1';
    const search = root.querySelector('[data-athlete-search]');
    const buttons = [...root.querySelectorAll('[data-switch-collective]')];
    const rows = [...root.querySelectorAll('[data-switch-row]')];
    const empty = root.querySelector('[data-switch-empty]');
    let group = 'all';

    const apply = () => {
      const query = (search?.value ?? '').trim().toLowerCase();
      let visible = 0;
      rows.forEach((row) => {
        const matchName = !query || (row.dataset.name ?? '').includes(query);
        const matchGroup =
          group === 'all' || (row.dataset.collectives ?? '').split(' ').includes(group);
        const show = matchName && matchGroup;
        row.hidden = !show;
        if (show) visible += 1;
      });
      if (empty) empty.hidden = visible > 0;
    };

    search?.addEventListener('input', apply);
    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        group = button.dataset.switchCollective;
        buttons.forEach((item) => item.classList.toggle('is-active', item === button));
        apply();
      });
    });
  });
}

function mountAssignRoutine() {
  const form = document.querySelector('[data-assign-routine-form]');
  if (!form) return;
  const recipients = [...form.querySelectorAll('input[name="recipients"]')];
  const summary = form.querySelector('[data-recipient-summary]');
  const label = form.querySelector('[data-assign-label]');
  const submit = form.querySelector('button[type="submit"]');

  const update = () => {
    const checked = recipients.filter((input) => input.checked);
    if (summary) {
      const strong = summary.querySelector('strong');
      const names = summary.querySelector('p');
      if (strong) strong.textContent = `Destinataires : ${checked.length}`;
      if (names) {
        names.textContent = checked
          .map((input) => store.athlete(input.value)?.firstName)
          .filter(Boolean)
          .join(', ');
      }
    }
    if (label) {
      label.textContent = `Assigner à ${checked.length} sportif${checked.length > 1 ? 's' : ''}`;
    }
    if (submit) submit.disabled = checked.length === 0;
  };

  recipients.forEach((input) => input.addEventListener('change', update));
  form.querySelectorAll('input[name="routine"]').forEach((input) => {
    input.addEventListener('change', () => {
      form.querySelectorAll('.routine-option').forEach((option) => {
        option.classList.toggle('is-selected', option.querySelector('input')?.checked);
      });
    });
  });
  update();
}

function mountCollectiveFormTypes() {
  const form = document.querySelector('[data-collective-form]');
  if (!form) return;
  form.querySelectorAll('input[name="type"]').forEach((input) => {
    input.addEventListener('change', () => {
      form.querySelectorAll('.type-option').forEach((option) => {
        option.classList.toggle('is-selected', option.querySelector('input')?.checked);
      });
    });
  });
}

function mountDocuments() {
  document.querySelectorAll('[data-document-input]').forEach((input) => {
    if (input.dataset.mounted === '1') return;
    input.dataset.mounted = '1';
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) return;
      const athleteId = input.dataset.athlete;
      input.value = '';
      handleDocumentFile(file, athleteId);
    });
  });

  document.querySelectorAll('[data-document-version]').forEach((input) => {
    if (input.dataset.mounted === '1') return;
    input.dataset.mounted = '1';
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) return;
      const docId = input.dataset.documentVersion;
      const athleteId = input.dataset.athlete;
      input.value = '';
      handleDocumentFile(file, athleteId, docId);
    });
  });

  document.querySelectorAll('[data-document-drop]').forEach((zone) => {
    if (zone.dataset.mounted === '1') return;
    zone.dataset.mounted = '1';
    zone.addEventListener('dragover', (event) => {
      event.preventDefault();
      zone.classList.add('is-dragover');
    });
    zone.addEventListener('dragleave', () => zone.classList.remove('is-dragover'));
    zone.addEventListener('drop', (event) => {
      event.preventDefault();
      zone.classList.remove('is-dragover');
      const file = event.dataTransfer?.files?.[0];
      if (file) handleDocumentFile(file, zone.dataset.athlete);
    });
  });
}


/* ------------------------------------------------------------------ */
/* Toast                                                               */
/* ------------------------------------------------------------------ */

function showToast(message) {
  if (!toastRegion) return;
  toastRegion.innerHTML = `<div class="toast"><span class="toast__icon">${icon('check', { size: 15 })}</span><span>${escapeHTML(message)}</span></div>`;
  toastRegion.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastRegion.classList.remove('is-visible');
  }, 3200);
}

/* ------------------------------------------------------------------ */
/* Keyboard & global listeners                                         */
/* ------------------------------------------------------------------ */

/* ----------------------- Filtres de la modale d'attribution -------------- */

document.addEventListener('change', (event) => {
  const target = event.target;
  if (target.matches('[data-assign-dim]')) {
    store.setCoach5cUi({ assignDim: target.value, assignItem: 'all', assignResourceId: null });
    render({ preserveScroll: true, focus: false });
    return;
  }
  if (target.matches('[data-assign-item]')) {
    store.setCoach5cUi({ assignItem: target.value, assignResourceId: null });
    render({ preserveScroll: true, focus: false });
    return;
  }
  if (target.matches('[data-action="coach5c-compare"]')) {
    navigate(`#/entraineur/profil?compare=${encodeURIComponent(target.value)}`);
    return;
  }
  if (target.matches('[data-action="coach5c-bilan-select"]')) {
    navigate(`#/coach/coachs/${target.dataset.coach}?tab=bilans&bilan=${encodeURIComponent(target.value)}`);
    return;
  }
  if (target.matches('[data-action="library-dim"]')) {
    store.setAgaUi({ dim: target.value });
    render({ preserveScroll: true, focus: false });
    return;
  }
  if (target.matches('[data-action="doc-for"]')) {
    store.setAgaUi({ forCoach: target.value });
    render({ preserveScroll: true, focus: false });
    return;
  }
  if (target.matches('[data-action="doc-block"]')) {
    const ui = store.agaUi();
    store.setAgaUi({ blocks: { ...ui.blocks, [target.dataset.block]: target.checked } });
    render({ preserveScroll: true, focus: false });
    return;
  }
  if (target.matches('[data-coach5c-assign] input[name="resource"]')) {
    store.setCoach5cUi({ assignResourceId: target.value });
    render({ preserveScroll: true, focus: false });
  }
});

document.addEventListener('input', (event) => {
  const search = event.target;
  if (!search.matches('[data-assign-search]')) return;
  const term = search.value.trim().toLowerCase();
  document.querySelectorAll('[data-resource-row]').forEach((row) => {
    row.hidden = Boolean(term) && !row.dataset.title.includes(term);
  });
});

document.addEventListener('keydown', (event) => {
  // Menu mobile : Échap ferme, Tab reste dans le panneau
  const mobileMenu = document.querySelector('[data-mobile-menu]:not([hidden])');
  if (mobileMenu) {
    if (event.key === 'Escape') {
      event.preventDefault();
      setMobileMenu(false);
      return;
    }
    if (event.key === 'Tab') {
      const items = [
        ...mobileMenu.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((node) => node.offsetParent !== null);
      if (items.length) {
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && (document.activeElement === first || !mobileMenu.contains(document.activeElement))) {
          event.preventDefault();
          last.focus();
          return;
        }
        if (!event.shiftKey && (document.activeElement === last || !mobileMenu.contains(document.activeElement))) {
          event.preventDefault();
          first.focus();
          return;
        }
      }
    }
  }
  // Menu persona : Échap ferme et rend le focus, les flèches naviguent
  const openPersonaMenu = document.querySelector('.persona__menu:not([hidden])');
  const personaRoot = openPersonaMenu?.closest('[data-persona]') ?? null;
  const personaMenu = openPersonaMenu;
  if (personaMenu && !personaMenu.hidden) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePersonaMenu({ restoreFocus: true, root: personaRoot });
      return;
    }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      const items = [...personaMenu.querySelectorAll('[role="menuitem"]')];
      if (items.length) {
        const index = items.indexOf(document.activeElement);
        let next = index;
        if (event.key === 'ArrowDown') next = index < 0 ? 0 : (index + 1) % items.length;
        if (event.key === 'ArrowUp') next = index < 0 ? items.length - 1 : (index - 1 + items.length) % items.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = items.length - 1;
        event.preventDefault();
        items[next]?.focus();
        return;
      }
    }
  }
  if (event.key === 'Escape') {
    const modal = document.querySelector('.modal');
    if (modal) {
      const ui = store.coach5cUi();
      if (ui.assignOpen || ui.objectiveOpen || ui.questionOpen || ui.planOpen) {
        event.preventDefault();
        store.setCoach5cUi({ assignOpen: null, objectiveOpen: null, questionOpen: null, planOpen: null });
        render({ preserveScroll: true, focus: false });
        return;
      }
    }
  }
  if (!activeSheet) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    closeSheet();
    return;
  }
  if (event.key !== 'Tab') return;
  const focusables = [
    ...sheetRoot.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ),
  ].filter((element) => element.offsetParent !== null);
  if (focusables.length === 0) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

window.addEventListener('hashchange', () => {
  if (activeSheet) closeSheet({ restoreFocus: false });
  render({ focus: true });
});
window.addEventListener('omind:refresh', () => render({ preserveScroll: true, focus: false }));
window.addEventListener('omind:toast', (event) => showToast(event.detail?.message ?? ''));

/* ------------------------------------------------------------------ */
/* Boot                                                                */
/* ------------------------------------------------------------------ */

function applyEntryParams() {
  const params = new URLSearchParams(location.search);
  let targetHash = location.hash || '#/accueil';

  if (params.get('reset') === '1') {
    store.reset();
    targetHash = '#/accueil';
  }
  if (params.get('role') === 'coach') targetHash = '#/coach';
  else if (params.get('start') === 'quiz') targetHash = '#/test';

  if (params.has('reset') || params.has('role') || params.has('start')) {
    params.delete('reset');
    params.delete('role');
    params.delete('start');
    const query = params.toString();
    history.replaceState(
      null,
      '',
      `${location.pathname}${query ? `?${query}` : ''}${targetHash}`,
    );
  } else if (!location.hash) {
    history.replaceState(null, '', `${location.pathname}${location.search}#/accueil`);
  }
}

applyEntryParams();
render({ focus: false });
