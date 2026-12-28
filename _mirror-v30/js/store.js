import {
  ATHLETES,
  DEMO_DEVICE_ACTIVITIES,
  ROUTINE_LIBRARY,
  getRoutineTemplate,
  getResource,
} from './data.js?v=30';
import { computeProfile, fixedQuestionOrder } from './scoring.js?v=30';
import { computeCoachProfile, shuffleCoachQuestions } from './scoring-coach.js?v=30';
import {
  COACH_MESSAGES,
  COACH_PROFILE_THOMAS,
  COACH_RESOURCES,
  COACH_SAMPLE_RESPONSES,
  TEAM,
} from './coach-data.js?v=30';
import { isoDaysAgo, todayISO } from './utils.js?v=30';
import {
  CLAIRE_OBJECTIVE,
  CLAIRE_PISTES,
  COACH5C_PROFILES,
  COACH5C_RESOURCES,
  COACH5C_TEAM_SUMMARIES,
  COACH_SESSIONS_5C,
  THOMAS_ASSIGNMENTS,
  THOMAS_FOLLOWUP_META,
  THOMAS_FOLLOWUP_RESPONSES,
  THOMAS_INITIAL_META,
  THOMAS_INITIAL_RESPONSES,
  THOMAS_JOURNAL,
  THOMAS_MESSAGES,
  THOMAS_OBJECTIVE,
  THOMAS_PISTES,
  THOMAS_PRIVATE_NOTES,
  THOMAS_TEAM_RESULTS,
} from './coach5c-data.js?v=30';
import {
  COACH5C_VERSION,
  computeAssessment5c,
  strengthsAndAxes,
} from './scoring-5c.js?v=30';
import { COACH5C_ORDER } from './coach5c-content.js?v=30';
import {
  AGA_COACH_IDS,
  AGA_DOCUMENTS_SEED,
  AGA_LIBRARY_SEED,
  AGA_PROFILE_SEED,
  AGA_THREADS_SEED,
} from './aga-data.js?v=30';

/* URL d’objets créés pendant la session (fichiers ajoutés) : révoquées au reset. */
const agaObjectUrls = new Set();

const STORAGE_KEY = 'omind-demo-lite-v2';
const ACTOR_KEY = 'omind-actor';

function isoAt(daysAgo) {
  return new Date(`${isoDaysAgo(daysAgo)}T12:00:00`).toISOString();
}

function nowISO() {
  return new Date().toISOString();
}

function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function readSessionActor() {
  try {
    return sessionStorage.getItem(ACTOR_KEY);
  } catch {
    return null;
  }
}

function writeSessionActor(id) {
  try {
    sessionStorage.setItem(ACTOR_KEY, id);
  } catch {
    /* sessionStorage indisponible */
  }
}

function materializeEntry(entry) {
  const { daysAgo, ...rest } = entry;
  return {
    ...rest,
    date: daysAgo != null ? isoDaysAgo(daysAgo) : rest.date,
    createdAt: daysAgo != null ? isoAt(daysAgo) : rest.createdAt ?? nowISO(),
    updatedAt: daysAgo != null ? isoAt(daysAgo) : rest.updatedAt ?? nowISO(),
  };
}

function materializeRoutine(routine) {
  const { daysAgo, ...rest } = routine;
  return {
    ...rest,
    origin: routine.origin ?? 'self',
    createdAt: daysAgo != null ? isoAt(daysAgo) : routine.createdAt ?? nowISO(),
    steps: (routine.steps ?? []).map((step) => ({ ...step })),
  };
}

function materializeDevice(device = {}) {  return {
    provider: 'strava',
    status: 'disconnected',
    lastSyncAt: null,
    error: null,
    failNext: false,
    selection: { activity: true, duration: true, date: true, distance: false },
    ...device,
  };
}

export /** État initial de l’espace coach (Thomas) — données simulées. */
function seedCoachState() {
  const sampleProfile = computeCoachProfile(COACH_SAMPLE_RESPONSES, {
    sample: true,
    completedAt: COACH_PROFILE_THOMAS.firstTestAt,
  });

  return {
    profile: {
      ...sampleProfile.scores,
      sample: true,
      completedAt: COACH_PROFILE_THOMAS.firstTestAt,
    },
    sampleProfile,
    firstProfile: { ...COACH_PROFILE_THOMAS.first },
    test: null,
    team: TEAM.map((player) => ({ ...player })),
    messages: COACH_MESSAGES.map((message) => ({ ...message })),
    resources: COACH_RESOURCES.map((resource) => ({ ...resource })),
    alertsSeen: {},
    filter: 'all',
    inviteOpen: false,
  };
}

/** Garantit la présence des champs coach sur un état déjà stocké. */
function ensureCoachState(state) {
  if (!state.coach) {
    state.coach = seedCoachState();
    return state;
  }
  const seed = seedCoachState();
  state.coach = { ...seed, ...state.coach };
  if (!Array.isArray(state.coach.team) || !state.coach.team.length) state.coach.team = seed.team;
  if (!Array.isArray(state.coach.messages)) state.coach.messages = seed.messages;
  if (!Array.isArray(state.coach.resources)) state.coach.resources = seed.resources;
  if (!state.coach.alertsSeen) state.coach.alertsSeen = {};
  if (!state.coach.filter) state.coach.filter = 'all';
  return state;
}

function buildAssessment({ id, coachId, meta, responses, status = 'completed' }) {
  const result = computeAssessment5c(responses);
  return {
    id,
    coachId,
    type: meta.type,
    date: meta.date,
    questionnaireVersion: meta.questionnaireVersion ?? COACH5C_VERSION,
    status,
    responses: { ...responses },
    result,
  };
}

/** État initial du bilan 5C et du parcours coach ↔ Aga. */
function seedCoach5cState() {
  const thomasInitial = buildAssessment({
    id: THOMAS_INITIAL_META.assessmentId,
    coachId: 'thomas',
    meta: THOMAS_INITIAL_META,
    responses: THOMAS_INITIAL_RESPONSES,
  });
  const thomasFollowup = buildAssessment({
    id: THOMAS_FOLLOWUP_META.assessmentId,
    coachId: 'thomas',
    meta: THOMAS_FOLLOWUP_META,
    responses: THOMAS_FOLLOWUP_RESPONSES,
  });

  const claireInitial = buildAssessment({
    id: 'ASM-CLAIRE-2026-11',
    coachId: 'claire',
    meta: {
      type: 'initial',
      date: '2026-11-20T10:15:00.000Z',
      questionnaireVersion: COACH5C_VERSION,
    },
    responses: {
      COMC_01: 4, COMC_02: 4, COMC_03: 4, COMC_04: 5, COMC_05: 4, COMC_06: 4,
      COHC_01: 4, COHC_02: 4, COHC_03: 5, COHC_04: 4, COHC_05: 4,
      CLIM_01: 4, CLIM_02: 5, CLIM_03: 4, CLIM_04: 4, CLIM_05: 5, CLIM_06: 4,
      COND_01: 4, COND_02: 4, COND_03: 4, COND_04: 3, COND_05: 4,
      CONS_01: 4, CONS_02: 4, CONS_03: 3, CONS_05: 4, CONS_06: 4,
    },
  });

  function baseCoach(profile, extra = {}) {
    return {
      profile: { ...profile },
      assessments: [],
      request: null,
      activatedAt: null,
      objective: null,
      pistes: null,
      journal: [],
      notes: [],
      assignments: [],
      messages: [],
      journalSeen: {},
      ...extra,
    };
  }

  return {
    activeCoachId: 'thomas',
    coaches: {
      thomas: baseCoach(COACH5C_PROFILES.thomas, {
        assessments: [thomasInitial, thomasFollowup],
        activatedAt: '2026-09-20T09:00:00.000Z',
        objective: {
          ...THOMAS_OBJECTIVE,
          actions: [...(THOMAS_OBJECTIVE.actions ?? [])],
          pistesAga: [...(THOMAS_OBJECTIVE.pistesAga ?? [])],
          steps: [...THOMAS_OBJECTIVE.steps],
        },
        pistes: { ...THOMAS_PISTES, itemIds: [...THOMAS_PISTES.itemIds] },
        journal: THOMAS_JOURNAL.map((entry) => ({ ...entry })),
        notes: THOMAS_PRIVATE_NOTES.map((note) => ({ ...note })),
        assignments: THOMAS_ASSIGNMENTS.map((assignment) => ({ ...assignment })),
        messages: THOMAS_MESSAGES.map((message) => ({ ...message })),
        sessions: COACH_SESSIONS_5C,
        team: {
          summary: { ...COACH5C_TEAM_SUMMARIES.thomas },
          results: THOMAS_TEAM_RESULTS,
        },
      }),
      julien: baseCoach(COACH5C_PROFILES.julien, {
        sessions: { past: [], upcoming: [] },
        team: {
          summary: { ...COACH5C_TEAM_SUMMARIES.julien },
          results: null,
        },
      }),
      claire: baseCoach(COACH5C_PROFILES.claire, {
        assessments: [claireInitial],
        objective: {
          ...CLAIRE_OBJECTIVE,
          actions: [...(CLAIRE_OBJECTIVE.actions ?? [])],
          pistesAga: [...(CLAIRE_OBJECTIVE.pistesAga ?? [])],
          steps: [...CLAIRE_OBJECTIVE.steps],
        },
        pistes: { ...CLAIRE_PISTES, itemIds: [...CLAIRE_PISTES.itemIds] },
        sessions: { past: [], upcoming: [] },
        team: {
          summary: { ...COACH5C_TEAM_SUMMARIES.claire },
          results: null,
        },
      }),
    },
    resources: COACH5C_RESOURCES.map((resource) => ({
      ...resource,
      items: [...resource.items],
    })),
    test: null,
    lastFinishedAssessmentId: null,
  };
}

/** Garantit la présence du module 5C sur un état déjà stocké. */
function ensureCoach5cState(state) {
  if (!state.coach5c) {
    state.coach5c = seedCoach5cState();
    return state;
  }
  const seed = seedCoach5cState();
  const coaches = {};
  for (const id of Object.keys({ ...seed.coaches, ...state.coach5c.coaches })) {
    const seeded = seed.coaches[id];
    const stored = state.coach5c.coaches[id];
    if (!seeded || !stored) {
      coaches[id] = stored ?? seeded;
      continue;
    }
    const next = { ...seeded, ...stored };
    // Objectifs « choisis par le coach » : remplace un objectif enregistré par Aga.
    if (stored.objective && !stored.objective.choisiPar && seeded.objective) {
      next.objective = seeded.objective;
    }
    if (!stored.pistes && seeded.pistes) next.pistes = seeded.pistes;
    coaches[id] = next;
  }
  state.coach5c = {
    ...seed,
    ...state.coach5c,
    coaches,
    resources: Array.isArray(state.coach5c.resources) && state.coach5c.resources.length
      ? state.coach5c.resources
      : seed.resources,
  };
  return state;
}

function seedState() {
  const athletes = {};
  for (const seed of ATHLETES) {
    const profile = seed.responses
      ? computeProfile(seed.responses, {
          sample: true,
          completedAt: isoAt(seed.profileDaysAgo ?? 0),
        })
      : null;

    athletes[seed.id] = {
      id: seed.id,
      firstName: seed.firstName,
      name: seed.name,
      initials: seed.initials,
      age: seed.age,
      sport: seed.sport,
      club: seed.club,
      coachGoal: seed.coachGoal,
      since: seed.since,
      demoAccount: seed.demoAccount,
      reprise: seed.reprise ?? null,
      pendingResponses: seed.pendingResponses ?? null,
      profile,
      assignment: seed.assignment
        ? {
            status: seed.assignment.status,
            testId: seed.assignment.testId ?? '4c',
            testName: seed.assignment.testName ?? 'Profil 4C',
            assignedAt: isoAt((seed.assignment.daysAgo ?? 0) + 1),
            sentAt: isoAt(seed.assignment.daysAgo ?? 0),
            completedAt:
              seed.assignment.status === 'completed' ? isoAt(seed.assignment.daysAgo ?? 0) : null,
            message: seed.assignment.message ?? null,
          }
        : null,
      test: null,
      sessions: (seed.sessions ?? []).map((session) => ({ ...session })),
      checkins: seed.checkins
        .map(({ daysAgo, ...checkin }) => ({ ...checkin, date: isoDaysAgo(daysAgo) }))
        .sort((a, b) => a.date.localeCompare(b.date)),
      shared: (seed.shared ?? []).map(({ daysAgo, ...share }) => ({
        ...share,
        sharedAt: isoAt(daysAgo),
      })),
      resourcesDone: {},
      carnet: {
        goal: seed.carnet?.goal
          ? {
              text: seed.carnet.goal.text,
              createdAt: isoAt(seed.carnet.goal.daysAgo ?? 0),
              updatedAt: isoAt(seed.carnet.goal.daysAgo ?? 0),
            }
          : null,
        entries: (seed.carnet?.entries ?? []).map(materializeEntry),
        draft: seed.carnet?.draft ?? null,
      },
      customRoutines: (seed.customRoutines ?? []).map(materializeRoutine),
      routineAssignments: (seed.routineAssignments ?? []).map((assignment) => ({
        ...assignment,
        status: assignment.status ?? 'new',
        feedback: assignment.feedback ?? null,
        steps: (assignment.steps ?? []).map((step) => ({ ...step })),
      })),
      activities: (seed.activities ?? []).map((activity) => ({
        ...activity,
        importedAt: activity.importedAt ?? nowISO(),
      })),
      device: materializeDevice(seed.device),
    };
  }

  const collectiveSeed = [];

  const coachNotes = {};
  for (const seed of ATHLETES) coachNotes[seed.id] = seed.note ?? '';

  return {
    version: 2,
    activeAthlete: readSessionActor() && athletes[readSessionActor()] ? readSessionActor() : 'lea',
    athletes,
    collectives: collectiveSeed.map(({ daysAgo, ...collective }) => ({
      ...collective,
      createdAt: isoAt(daysAgo),
    })),
    coachNotes,
    coachRecent: ['lea', 'malik'],
    alertsSeen: {},
    documents: [],
    coach: seedCoachState(),
    coach5c: seedCoach5cState(),
    twizzit: seedTwizzitState(),
    createdAt: nowISO(),
  };
}

/** Connexion Twizzit simulée : un état par coach, déconnecté au départ. */
function seedTwizzitState() {
  return { connections: {} };
}

function ensureTwizzitState(state) {
  if (!state.twizzit || typeof state.twizzit.connections !== 'object' || !state.twizzit.connections) {
    state.twizzit = seedTwizzitState();
  }
  return state;
}

function seedAgaState() {
  return {
    library: AGA_LIBRARY_SEED.map((item) => ({
      ...item,
      dimensions: [...(item.dimensions ?? [])],
      tags: [...(item.tags ?? [])],
      shares: (item.shares ?? []).map((entry) => ({ ...entry })),
      wave: item.wave ? [...item.wave] : undefined,
    })),
    threads: Object.fromEntries(
      Object.entries(AGA_THREADS_SEED).map(([coachId, messages]) => [
        coachId,
        messages.map((message) => ({ ...message, payload: { ...message.payload } })),
      ]),
    ),
    documents: AGA_DOCUMENTS_SEED.map((doc) => ({ ...doc, blocks: [...doc.blocks] })),
    profile: JSON.parse(JSON.stringify(AGA_PROFILE_SEED)),
    ui: { type: 'all', dim: 'all', query: '', selected: '', view: '', edit: false, template: 'synthese', forCoach: 'thomas', blocks: { profil: true, forces: true, pistes: true, objectif: true, journal: false, ressources: true }, note: '' },
  };
}

function ensureAgaState(state) {
  if (!state.aga || !Array.isArray(state.aga.library)) {
    state.aga = seedAgaState();
    return state;
  }
  const seed = seedAgaState();
  state.aga = {
    ...seed,
    ...state.aga,
    threads: { ...seed.threads, ...(state.aga.threads ?? {}) },
    documents: Array.isArray(state.aga.documents) ? state.aga.documents : seed.documents,
    profile: { ...seed.profile, ...(state.aga.profile ?? {}) },
    ui: { ...seed.ui, ...(state.aga.ui ?? {}) },
  };
  return state;
}

function isValid(state) {  return (
    state &&
    state.version === 2 &&
    state.athletes &&
    state.athletes.lea &&
    state.athletes.malik &&
    Array.isArray(state.collectives)
  );
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return ensureAgaState(seedState());
    const parsed = JSON.parse(raw);
    if (!isValid(parsed)) return ensureAgaState(seedState());
    const sessionActor = readSessionActor();
    if (sessionActor && parsed.athletes[sessionActor]) parsed.activeAthlete = sessionActor;
    parsed.documents = parsed.documents ?? [];
    return ensureAgaState(ensureTwizzitState(ensureCoach5cState(ensureCoachState(parsed))));
  } catch {
    return ensureAgaState(seedState());
  }
}

export const store = {
  state: loadState(),

  persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      /* stockage indisponible : la démo reste en mémoire */
    }
    return this.state;
  },

  sportif() {
    return this.state.athletes[this.state.activeAthlete];
  },

  athlete(id) {
    return this.state.athletes[id] ?? null;
  },

  athletes() {
    return Object.values(this.state.athletes);
  },

  setActiveAthlete(id) {
    if (!this.state.athletes[id]) return this.state;
    this.state.activeAthlete = id;
    writeSessionActor(id);
    this.markRecent(id);
    return this.persist();
  },

  markRecent(id) {
    if (!this.state.athletes[id]) return;
    const recent = this.state.coachRecent.filter((athleteId) => athleteId !== id);
    this.state.coachRecent = [id, ...recent].slice(0, 4);
    this.persist();
  },

  todayCheckin(athleteId = this.state.activeAthlete) {
    const athlete = this.athlete(athleteId);
    return athlete?.checkins.find((checkin) => checkin.date === todayISO()) ?? null;
  },

  latestCheckin(athleteId = this.state.activeAthlete) {
    const athlete = this.athlete(athleteId);
    if (!athlete || athlete.checkins.length === 0) return null;
    return [...athlete.checkins].sort((a, b) => b.date.localeCompare(a.date))[0];
  },

  /* ----------------------------- 4C ----------------------------- */

  activeTest() {
    return this.sportif().test;
  },

  startTest(seed = Math.floor(Math.random() * 2 ** 31)) {
    this.sportif().test = {
      seed,
      order: fixedQuestionOrder(),
      answers: {},
      index: 0,
      startedAt: nowISO(),
      status: 'in_progress',
    };
    return this.persist();
  },

  answer(value) {
    const test = this.activeTest();
    if (!test) return this.state;
    test.answers[test.order[test.index]] = value;
    return this.persist();
  },

  goToQuestion(index) {
    const test = this.activeTest();
    if (!test) return this.state;
    test.index = Math.max(0, Math.min(index, test.order.length - 1));
    return this.persist();
  },

  finishTest() {
    const test = this.activeTest();
    if (!test) return this.state;
    const profile = computeProfile(test.answers, { sample: false });
    const athlete = this.sportif();
    const now = nowISO();
    athlete.profile = profile;
    athlete.assignment = {
      ...(athlete.assignment ?? { assignedAt: now, sentAt: now }),
      status: 'completed',
      completedAt: now,
      message: athlete.assignment?.message ?? null,
    };
    test.status = 'completed';
    test.completedAt = now;
    return this.persist();
  },

  saveCheckin({ mood, energy, sleep, word }) {
    const athlete = this.sportif();
    const date = todayISO();
    const existing = athlete.checkins.find((checkin) => checkin.date === date);
    const payload = {
      mood,
      energy,
      sleep,
      word: word?.trim() ? word.trim().slice(0, 28) : null,
      sample: false,
      savedAt: nowISO(),
    };
    if (existing) Object.assign(existing, payload);
    else athlete.checkins.push({ date, ...payload });
    athlete.checkins.sort((a, b) => a.date.localeCompare(b.date));
    return this.persist();
  },

  /* ---------------------------- Séances ------------------------- */

  latestSession(athleteId = this.state.activeAthlete) {
    const athlete = this.athlete(athleteId);
    if (!athlete?.sessions?.length) return null;
    return [...athlete.sessions].sort(
      (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
    )[0];
  },

  createSession(athleteId, { date, privateNote = '', nextSteps = '', resourceIds = [] }) {
    const athlete = this.athlete(athleteId);
    if (!athlete) return this.state;
    const sessionDate = date || todayISO();
    const session = {
      id: uid('session'),
      date: sessionDate,
      privateNote: privateNote.trim(),
      nextSteps: nextSteps.trim(),
      resourceIds: [...new Set(resourceIds)],
      createdAt: nowISO(),
    };
    athlete.sessions = [session, ...(athlete.sessions ?? [])];
    const dateLabel = new Intl.DateTimeFormat('fr-BE', {
      day: 'numeric',
      month: 'long',
    }).format(new Date(`${sessionDate}T12:00:00`));
    for (const resourceId of session.resourceIds) {
      if (!getResource(resourceId)) continue;
      athlete.shared = athlete.shared.filter((share) => share.resourceId !== resourceId);
      athlete.shared.unshift({
        resourceId,
        sharedAt: nowISO(),
        message: `Après ta séance du ${dateLabel}`,
        source: 'session',
        sessionId: session.id,
      });
    }
    return this.persist();
  },

  markAlertSeen(athleteId) {
    if (!this.athlete(athleteId)) return this.state;
    this.state.alertsSeen = {
      ...(this.state.alertsSeen ?? {}),
      [athleteId]: { seenAt: nowISO() },
    };
    return this.persist();
  },

  /* ------------------------- Questionnaire ---------------------- */

  assignQuestionnaire(athleteId, options = {}) {
    const athlete = this.athlete(athleteId);
    if (!athlete) return this.state;
    athlete.assignment = {
      status: 'todo',
      testId: options.testId ?? '4c',
      testName: options.testName ?? 'Profil 4C',
      assignedAt: nowISO(),
      sentAt: null,
      completedAt: null,
      message: options.message?.trim() ? options.message.trim().slice(0, 220) : null,
    };
    return this.persist();
  },

  markQuestionnaireSent(athleteId) {
    const athlete = this.athlete(athleteId);
    if (!athlete?.assignment) return this.state;
    athlete.assignment.status = 'in_progress';
    athlete.assignment.sentAt = nowISO();
    return this.persist();
  },

  simulateQuestionnaireResponse(athleteId) {
    const athlete = this.athlete(athleteId);
    if (!athlete?.assignment) return this.state;
    const responses =
      athlete.profile?.responses ?? athlete.pendingResponses ?? ATHLETES[0].responses;
    const now = nowISO();
    athlete.profile = computeProfile(responses, { sample: false, completedAt: now });
    athlete.assignment.status = 'completed';
    athlete.assignment.completedAt = now;
    return this.persist();
  },

  /* ---------------------------- Ressources --------------------- */

  shareResource(athleteId, resourceId, message = '') {
    const athlete = this.athlete(athleteId);
    if (!athlete) return this.state;
    athlete.shared = athlete.shared.filter((share) => share.resourceId !== resourceId);
    athlete.shared.unshift({
      resourceId,
      sharedAt: nowISO(),
      message: message.trim().slice(0, 160) || null,
    });
    return this.persist();
  },

  markResourceDone(resourceId) {
    this.sportif().resourcesDone[resourceId] = nowISO();
    return this.persist();
  },

  latestShare(athleteId = this.state.activeAthlete) {
    const athlete = this.athlete(athleteId);
    if (!athlete) return null;
    return [...athlete.shared].sort((a, b) => b.sharedAt.localeCompare(a.sharedAt))[0] ?? null;
  },

  getResource,

  /* ---------------------------- Carnet ------------------------- */

  setGoal(text) {
    const cleaned = text.trim().slice(0, 180);
    if (!cleaned) return this.state;
    const athlete = this.sportif();
    const now = nowISO();
    athlete.carnet.goal = {
      text: cleaned,
      createdAt: athlete.carnet.goal?.createdAt ?? now,
      updatedAt: now,
    };
    return this.persist();
  },

  saveDraft(draft) {
    const athlete = this.sportif();
    athlete.carnet.draft = {
      ...draft,
      updatedAt: nowISO(),
    };
    return this.persist();
  },

  clearDraft() {
    this.sportif().carnet.draft = null;
    return this.persist();
  },

  saveEntry(input) {
    const athlete = this.sportif();
    const now = nowISO();
    const existing = input.id
      ? athlete.carnet.entries.find((entry) => entry.id === input.id)
      : null;
    const entry = {
      id: existing?.id ?? uid('entry'),
      type: input.type,
      date: input.date || todayISO(),
      title: input.title?.trim().slice(0, 80) || '',
      context: input.context?.trim().slice(0, 80) || '',
      note: input.note?.trim().slice(0, 900) || '',
      helped: input.helped?.trim().slice(0, 400) || '',
      question: input.question?.trim().slice(0, 180) || '',
      answer: input.answer?.trim().slice(0, 200) || '',
      routineIds: [...new Set(input.routineIds ?? [])],
      visibility: input.visibility === 'shared' ? 'shared' : 'private',
      source: input.source ?? 'manual',
      activityId: input.activityId ?? null,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    if (existing) Object.assign(existing, entry);
    else athlete.carnet.entries.unshift(entry);
    athlete.carnet.draft = null;
    return this.persist();
  },

  deleteEntry(entryId) {
    const athlete = this.sportif();
    athlete.carnet.entries = athlete.carnet.entries.filter((entry) => entry.id !== entryId);
    return this.persist();
  },

  setEntryVisibility(entryId, visibility) {
    const entry = this.sportif().carnet.entries.find((item) => item.id === entryId);
    if (!entry) return this.state;
    entry.visibility = visibility === 'shared' ? 'shared' : 'private';
    entry.updatedAt = nowISO();
    return this.persist();
  },

  answerEntryQuestion(entryId, answer) {
    const entry = this.sportif().carnet.entries.find((item) => item.id === entryId);
    if (!entry) return this.state;
    entry.answer = answer.trim().slice(0, 200);
    entry.updatedAt = nowISO();
    return this.persist();
  },

  /* ---------------------------- Routines ----------------------- */

  createCustomRoutine({ title, moment, steps }) {
    const athlete = this.sportif();
    const routine = {
      id: uid('routine'),
      title: title.trim().slice(0, 80),
      moment: moment === 'competition' ? 'competition' : 'training',
      origin: 'self',
      steps: steps
        .filter((step) => step.title?.trim())
        .slice(0, 5)
        .map((step) => ({
          title: step.title.trim().slice(0, 50),
          text: step.text?.trim().slice(0, 240) ?? '',
        })),
      createdAt: nowISO(),
      lastFeedback: null,
    };
    athlete.customRoutines.unshift(routine);
    this.persist();
    return routine;
  },

  updateCustomRoutine(routineId, patch) {
    const routine = this.sportif().customRoutines.find((item) => item.id === routineId);
    if (!routine) return this.state;
    Object.assign(routine, patch, { updatedAt: nowISO() });
    return this.persist();
  },

  removeCustomRoutine(routineId) {
    const athlete = this.sportif();
    athlete.customRoutines = athlete.customRoutines.filter((routine) => routine.id !== routineId);
    return this.persist();
  },

  recordRoutineFeedback({ kind, id, helpfulness, comment = '', shared = false }) {
    const now = nowISO();
    const athlete = this.sportif();
    if (kind === 'assignment') {
      const assignment = athlete.routineAssignments.find((item) => item.id === id);
      if (!assignment) return this.state;
      assignment.status = 'tried';
      assignment.triedAt = now;
      assignment.feedback = {
        helpfulness,
        comment: comment.trim().slice(0, 240),
        shared: Boolean(shared),
        sharedAt: shared ? now : null,
        updatedAt: now,
      };
    } else {
      const routine = athlete.customRoutines.find((item) => item.id === id);
      if (!routine) return this.state;
      routine.lastFeedback = {
        helpfulness,
        comment: comment.trim().slice(0, 240),
        shared: Boolean(shared),
        sharedAt: shared ? now : null,
        updatedAt: now,
      };
      routine.triedAt = now;
    }
    return this.persist();
  },

  assignRoutines({ athleteIds, templateId, instruction = '', context = '', collective = null }) {
    const template = getRoutineTemplate(templateId);
    if (!template) return 0;
    const batchId = uid('batch');
    const now = nowISO();
    let count = 0;
    for (const athleteId of athleteIds) {
      const athlete = this.athlete(athleteId);
      if (!athlete) continue;
      athlete.routineAssignments.unshift({
        id: uid('assign'),
        batchId,
        routineId: template.id,
        title: template.title,
        kind: template.kind,
        duration: template.duration,
        steps: template.steps.map((step) => ({ ...step })),
        instruction: instruction.trim().slice(0, 240),
        context: context.trim().slice(0, 80),
        origin: 'Aga',
        source: 'library',
        assignedBy: 'Aga',
        assignedAt: now,
        collectiveId: collective?.id ?? null,
        collectiveName: collective?.name ?? null,
        status: 'new',
        feedback: null,
      });
      count += 1;
    }
    return this.persist() && count;
  },

  getAssignment(athleteId, assignmentId) {
    return this.athlete(athleteId)?.routineAssignments.find((item) => item.id === assignmentId) ?? null;
  },

  allRoutineItems(athlete = this.sportif()) {
    const assignments = athlete.routineAssignments.map((assignment) => ({
      kind: 'assignment',
      id: assignment.id,
      title: assignment.title,
      moment: assignment.context,
      steps: assignment.steps,
      origin: assignment.origin,
      instruction: assignment.instruction,
      status: assignment.status,
      feedback: assignment.feedback,
      collectiveName: assignment.collectiveName,
      assignedAt: assignment.assignedAt,
    }));
    const custom = athlete.customRoutines.map((routine) => ({
      kind: 'custom',
      id: routine.id,
      title: routine.title,
      moment: routine.moment,
      steps: routine.steps,
      origin: 'self',
      instruction: '',
      status: routine.lastFeedback ? 'tried' : 'new',
      feedback: routine.lastFeedback,
      assignedAt: routine.createdAt,
    }));
    return [...assignments, ...custom];
  },

  latestRoutine(athlete = this.sportif()) {
    const items = this.allRoutineItems(athlete).sort((a, b) =>
      (b.assignedAt ?? '').localeCompare(a.assignedAt ?? ''),
    );
    return items[0] ?? null;
  },

  /* --------------------------- Activités ----------------------- */

  addActivity(input) {
    const athlete = this.sportif();
    const externalId = input.externalId ?? null;
    const fingerprint = `${input.source ?? 'manual'}:${externalId ?? input.activity}:${input.date}:${input.duration ?? ''}`;
    const duplicate = athlete.activities.find(
      (activity) =>
        (externalId && activity.externalId === externalId) ||
        activity.fingerprint === fingerprint,
    );
    if (duplicate) return { ok: false, duplicate };

    const activity = {
      id: uid('activity'),
      activity: input.activity.trim().slice(0, 90),
      date: input.date || todayISO(),
      duration: input.duration == null ? null : Number(input.duration),
      distance: input.distance == null ? null : Number(input.distance),
      comment: input.comment?.trim().slice(0, 400) || '',
      source: input.source ?? 'manual',
      externalId,
      fingerprint,
      fields: input.fields ?? ['activity', 'duration', 'date'],
      shared: Boolean(input.shared),
      importedAt: nowISO(),
      syncStatus: input.syncStatus ?? 'ok',
    };
    athlete.activities.unshift(activity);
    this.persist();
    return { ok: true, activity };
  },

  updateActivity(activityId, patch) {
    const activity = this.sportif().activities.find((item) => item.id === activityId);
    if (!activity) return this.state;
    Object.assign(activity, patch, { updatedAt: nowISO() });
    return this.persist();
  },

  setActivityShared(activityId, shared) {
    return this.updateActivity(activityId, { shared: Boolean(shared) });
  },

  removeActivity(activityId) {
    const athlete = this.sportif();
    athlete.activities = athlete.activities.filter((activity) => activity.id !== activityId);
    return this.persist();
  },

  setDeviceSelection(patch) {
    const device = this.sportif().device;
    device.selection = { ...device.selection, ...patch };
    return this.persist();
  },

  connectDevice() {
    const device = this.sportif().device;
    device.status = 'connected';
    device.error = null;
    device.connectedAt = nowISO();
    device.connectionAttempted = true;
    device.lastSyncAt = null;
    return this.persist();
  },

  disconnectDevice() {
    const device = this.sportif().device;
    device.status = 'disconnected';
    device.error = null;
    device.lastSyncAt = null;
    return this.persist();
  },

  toggleDeviceFailure() {
    const device = this.sportif().device;
    device.failNext = !device.failNext;
    return this.persist();
  },

  syncDevice() {
    const athlete = this.sportif();
    const device = athlete.device;
    if (device.status !== 'connected') {
      device.error = 'Connecte d’abord un appareil pour synchroniser.';
      this.persist();
      return { ok: false, imported: 0, error: device.error };
    }
    if (device.failNext) {
      device.failNext = false;
      device.error = 'La synchronisation a échoué. Vérifie la connexion, puis réessaie.';
      this.persist();
      return { ok: false, imported: 0, error: device.error };
    }

    let imported = 0;
    let duplicates = 0;
    for (const demo of DEMO_DEVICE_ACTIVITIES) {
      const exists = athlete.activities.some((activity) => activity.externalId === demo.externalId);
      if (exists) {
        duplicates += 1;
        continue;
      }
      const result = this.addActivity({
        activity: demo.activity,
        date: isoDaysAgo(demo.daysAgo),
        duration: device.selection.duration ? demo.duration : null,
        distance: device.selection.distance ? demo.distance : null,
        source: 'strava',
        externalId: demo.externalId,
        fields: [
          'activity',
          'date',
          ...(device.selection.duration ? ['duration'] : []),
          ...(device.selection.distance ? ['distance'] : []),
        ],
        syncStatus: 'ok',
      });
      if (result.ok) imported += 1;
      else duplicates += 1;
    }
    device.lastSyncAt = nowISO();
    device.error = null;
    this.persist();
    return { ok: true, imported, duplicates };
  },

  /* ---------------------------- Coach -------------------------- */

  saveCoachNote(athleteId, text) {
    if (!this.state.athletes[athleteId]) return this.state;
    this.state.coachNotes[athleteId] = text.trim().slice(0, 600);
    return this.persist();
  },

  createCollective({ name, type, description = '', memberIds = [] }) {
    const collective = {
      id: uid('collective'),
      name: name.trim().slice(0, 60),
      type: type === 'team' ? 'team' : 'group',
      description: description.trim().slice(0, 200),
      memberIds: [...new Set(memberIds)],
      createdAt: nowISO(),
    };
    this.state.collectives.unshift(collective);
    this.persist();
    return collective;
  },

  updateCollective(collectiveId, patch) {
    const collective = this.state.collectives.find((item) => item.id === collectiveId);
    if (!collective) return this.state;
    Object.assign(collective, patch, { updatedAt: nowISO() });
    return this.persist();
  },

  deleteCollective(collectiveId) {
    this.state.collectives = this.state.collectives.filter((item) => item.id !== collectiveId);
    return this.persist();
  },

  collectiveForAthlete(athleteId) {
    return this.state.collectives.filter((collective) =>
      collective.memberIds.includes(athleteId),
    );
  },

  /* ------------------------- Espace coach ---------------------- */

  coach() {
    return this.state.coach ?? ensureCoachState(this.state).coach;
  },

  coachTeam() {
    return this.coach().team ?? [];
  },

  coachPlayer(playerId) {
    return this.coachTeam().find((player) => player.id === playerId) ?? null;
  },

  setCoachFilter(filter = 'all') {
    this.coach().filter = filter;
    return this.persist();
  },

  toggleCoachInvite(open) {
    this.coach().inviteOpen = open ?? !this.coach().inviteOpen;
    return this.persist();
  },

  inviteCoachPlayer({ firstName = '', lastName = '', email = '' }) {
    const cleanFirst = firstName.trim().slice(0, 40);
    const cleanLast = lastName.trim().slice(0, 40);
    const player = {
      id: uid('player'),
      firstName: cleanFirst || 'Joueur',
      lastName: cleanLast,
      initials: `${(cleanFirst[0] ?? 'J').toUpperCase()}${(cleanLast[0] ?? '').toUpperCase()}`,
      mood: null,
      energy: null,
      c4: null,
      lastBilan: null,
      status: 'invited',
      alert: 'Invitation envoyée',
      email: email.trim().slice(0, 120),
    };
    this.coach().team.unshift(player);
    this.coach().inviteOpen = false;
    this.persist();
    return player;
  },

  coachTest() {
    return this.coach().test ?? null;
  },

  startCoachTest(seed = Math.floor(Math.random() * 2 ** 31)) {
    this.coach().test = {
      seed,
      status: 'in_progress',
      order: shuffleCoachQuestions(seed),
      answers: {},
      index: 0,
      startedAt: nowISO(),
      completedAt: null,
    };
    return this.persist();
  },

  coachAnswer(value) {
    const test = this.coachTest();
    if (!test) return null;
    const questionId = test.order[test.index];
    test.answers[questionId] = value;
    return this.persist();
  },

  goToCoachQuestion(index) {
    const test = this.coachTest();
    if (!test) return null;
    test.index = Math.max(0, Math.min(test.order.length - 1, index));
    return this.persist();
  },

  finishCoachTest() {
    const test = this.coachTest();
    if (!test) return null;
    const profile = computeCoachProfile(test.answers, { completedAt: nowISO() });
    this.coach().profile = { ...profile.scores, sample: false, completedAt: profile.completedAt };
    this.coach().lastProfile = profile;
    test.status = 'completed';
    test.completedAt = profile.completedAt;
    return this.persist();
  },

  /** Profil courant du coach (profil d’exemple avant sa propre passation). */
  coachProfile() {
    const coach = this.coach();
    return coach.lastProfile ?? coach.sampleProfile ?? coach.profile;
  },

  coachMessages() {
    return this.coach().messages ?? [];
  },

  sendCoachMessage(text) {
    const clean = String(text ?? '').trim();
    if (!clean) return null;
    const message = {
      id: uid('msg'),
      from: 'coach',
      date: new Date().toLocaleString('fr-BE', {
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit',
      }),
      text: clean.slice(0, 800),
    };
    this.coach().messages.push(message);
    this.persist();
    return message;
  },

  markCoachAlertSeen(playerId) {
    this.coach().alertsSeen[playerId] = true;
    return this.persist();
  },

  markCoachResource(resourceId, status = 'seen') {
    const resource = this.coach().resources.find((item) => item.id === resourceId);
    if (!resource) return null;
    resource.status = status;
    return this.persist();
  },

  /* ------------------------ Bilan 5C (coach) ------------------------ */

  coach5c() {
    return this.state.coach5c;
  },

  coach5cList() {
    const { coaches } = this.coach5c();
    const order = { request: 0, active: 1, bilan: 2 };
    return Object.values(coaches)
      .map((coach) => {
        const lastName = coach.assessments
          .filter((assessment) => assessment.status === 'completed')
          .sort((a, b) => b.date.localeCompare(a.date))[0];
        const status = coach.request?.status === 'pending' ? 'request' : coach.activatedAt ? 'active' : 'bilan';
        return {
          ...coach,
          status,
          lastAssessment: lastName ?? null,
          journalToRead: coach.journal.filter((entry) => entry.shared && !coach.journalSeen?.[entry.id]).length,
        };
      })
      .sort((a, b) => {
        if (order[a.status] !== order[b.status]) return order[a.status] - order[b.status];
        return (b.lastAssessment?.date ?? '').localeCompare(a.lastAssessment?.date ?? '');
      });
  },

  coach5cById(id) {
    return this.coach5c().coaches[id] ?? null;
  },

  setActiveCoach5c(id) {
    this.coach5c().activeCoachId = id;
    return this.persist();
  },

  coach5cAssessment(coachId, type = null) {
    const coach = this.coach5cById(coachId);
    if (!coach) return null;
    const list = coach.assessments
      .filter((assessment) => assessment.status === 'completed' && (!type || assessment.type === type))
      .sort((a, b) => b.date.localeCompare(a.date));
    return list[0] ?? null;
  },

  /** Ouvre ou reprend un bilan : 27 affirmations dans l'ordre fixe. */
  coach5cStart(coachId, type = 'initial') {
    const coach = this.coach5cById(coachId);
    if (!coach) return null;
    const existing = this.coach5c().test;
    if (existing && existing.coachId === coachId && existing.status === 'in_progress') {
      return this.persist();
    }
    this.coach5c().test = {
      coachId,
      type,
      status: 'in_progress',
      order: [...COACH5C_ORDER],
      index: 0,
      answers: {},
      startedAt: nowISO(),
    };
    return this.persist();
  },

  coach5cTest() {
    return this.coach5c().test ?? null;
  },

  coach5cAnswer(itemId, value) {
    const test = this.coach5cTest();
    if (!test) return null;
    test.answers[itemId] = value;
    return this.persist();
  },

  coach5cGoTo(index) {
    const test = this.coach5cTest();
    if (!test) return null;
    test.index = Math.max(0, Math.min(test.order.length - 1, index));
    return this.persist();
  },

  coach5cFinish() {
    const test = this.coach5cTest();
    if (!test) return null;
    const coach = this.coach5cById(test.coachId);
    if (!coach) return null;
    const assessment = buildAssessment({
      id: uid('ASM'),
      coachId: test.coachId,
      meta: {
        type: test.type,
        date: nowISO(),
        questionnaireVersion: COACH5C_VERSION,
      },
      responses: test.answers,
    });
    coach.assessments.push(assessment);
    test.status = 'completed';
    test.completedAt = assessment.date;
    this.coach5c().lastFinishedAssessmentId = assessment.id;
    return this.persist();
  },

  coach5cStrengthsAxes(coachId) {
    const assessment = this.coach5cAssessment(coachId);
    if (!assessment) return { strengths: [], axes: [] };
    return strengthsAndAxes(assessment.responses);
  },

  coach5cRequestSupport(coachId) {
    const coach = this.coach5cById(coachId);
    if (!coach) return null;
    coach.request = { status: 'pending', date: nowISO() };
    return this.persist();
  },

  coach5cActivate(coachId) {
    const coach = this.coach5cById(coachId);
    if (!coach) return null;
    coach.activatedAt = nowISO();
    if (coach.request) coach.request.status = 'accepted';
    return this.persist();
  },

  /** Objectif choisi par le coach, après son échange avec Aga. */
  coach5cSetObjective(coachId, { itemId, title, detail = '', actions = [], echeance = '', pistesAga = [] }) {
    const coach = this.coach5cById(coachId);
    if (!coach) return null;
    const previous = coach.objective;
    coach.objective = {
      id: previous?.id ?? uid('OBJ'),
      itemId,
      title: String(title ?? '').trim(),
      detail: String(detail ?? '').trim(),
      actions: (Array.isArray(actions) ? actions : [actions])
        .map((action) => String(action ?? '').trim())
        .filter(Boolean),
      echeance: String(echeance ?? '').trim(),
      choisiPar: 'coach',
      pistesAga: Array.isArray(pistesAga) ? [...pistesAga] : [],
      step: previous?.step ?? 1,
      steps: previous?.steps ?? ['Identification', 'Objectif', 'Expérimentation', 'Observation', 'Évaluation', 'Ajustement'],
      createdAt: previous?.createdAt ?? nowISO(),
      updatedAt: nowISO(),
    };
    return this.persist();
  },

  /** Aga propose des pistes à explorer : affirmations, mot, question. */
  coach5cSendPistes(coachId, { itemIds = [], message = '', question = '' }) {
    const coach = this.coach5cById(coachId);
    if (!coach) return null;
    const ids = (Array.isArray(itemIds) ? itemIds : [itemIds]).filter(Boolean).slice(0, 3);
    const cleanQuestion = String(question ?? '').trim();
    coach.pistes = {
      itemIds: ids,
      message: String(message ?? '').trim().slice(0, 600),
      question: cleanQuestion.slice(0, 300),
      date: nowISO(),
    };
    if (cleanQuestion) {
      this.coach5cAddQuestion(coachId, { itemId: ids[0] ?? '', question: cleanQuestion });
    }
    return this.persist();
  },

  /** Message d'Aga au coach (commentaire, encouragement). */
  coach5cSendAgaMessage(coachId, text) {
    const coach = this.coach5cById(coachId);
    const clean = String(text ?? '').trim();
    if (!coach || !clean) return null;
    coach.messages.push({ id: uid('MSG'), from: 'aga', text: clean.slice(0, 800), date: nowISO() });
    return this.persist();
  },

  coach5cAdvanceStep(coachId) {
    const coach = this.coach5cById(coachId);
    if (!coach?.objective) return null;
    coach.objective.step = Math.min(coach.objective.steps.length - 1, coach.objective.step + 1);
    return this.persist();
  },

  coach5cAssignResource({ coachId, resourceId, itemId, question, message = '' }) {
    const coach = this.coach5cById(coachId);
    if (!coach) return null;
    const resource = this.coach5c().resources.find((row) => row.id === resourceId);
    if (!resource) return null;
    const assignment = {
      id: uid('ATT'),
      resourceId,
      itemId: itemId ?? resource.items[0],
      question: String(question ?? '').trim(),
      message: String(message ?? '').trim(),
      status: 'active',
      assignedAt: nowISO(),
    };
    coach.assignments.unshift(assignment);
    return this.persist();
  },

  coach5cAddQuestion(coachId, { itemId, question }) {
    const coach = this.coach5cById(coachId);
    const clean = String(question ?? '').trim();
    if (!coach || !clean) return null;
    coach.assignments.unshift({
      id: uid('QUE'),
      resourceId: null,
      itemId,
      question: clean.slice(0, 300),
      message: '',
      status: 'active',
      assignedAt: nowISO(),
    });
    return this.persist();
  },

  coach5cAddNote(coachId, text) {
    const coach = this.coach5cById(coachId);
    const clean = String(text ?? '').trim();
    if (!coach || !clean) return null;
    coach.notes.unshift({ id: uid('NOTE'), date: todayISO(), text: clean.slice(0, 1200) });
    return this.persist();
  },

  coach5cAddJournal(coachId, entry) {
    const coach = this.coach5cById(coachId);
    if (!coach) return null;
    coach.journal.unshift({
      id: uid('JRN'),
      date: entry.date || todayISO(),
      context: String(entry.context ?? '').slice(0, 200),
      feeling: String(entry.feeling ?? '').slice(0, 200),
      successes: String(entry.successes ?? '').slice(0, 1200),
      difficulties: String(entry.difficulties ?? '').slice(0, 1200),
      observations: String(entry.observations ?? '').slice(0, 1200),
      nextAction: String(entry.nextAction ?? '').slice(0, 600),
      shared: Boolean(entry.shared),
    });
    return this.persist();
  },

  coach5cToggleShare(coachId, entryId) {
    const coach = this.coach5cById(coachId);
    const entry = coach?.journal.find((row) => row.id === entryId);
    if (!entry) return null;
    entry.shared = !entry.shared;
    return this.persist();
  },

  coach5cSendMessage(coachId, text) {
    const coach = this.coach5cById(coachId);
    const clean = String(text ?? '').trim();
    if (!coach || !clean) return null;
    coach.messages.push({ id: uid('MSG'), from: 'coach', text: clean.slice(0, 800), date: nowISO() });
    return this.persist();
  },

  coach5cMarkJournalSeen(coachId) {
    const coach = this.coach5cById(coachId);
    if (!coach) return null;
    coach.journalSeen = coach.journalSeen ?? {};
    for (const entry of coach.journal) coach.journalSeen[entry.id] = true;
    return this.persist();
  },

  coach5cLinkResource(resourceId, itemId) {
    const resource = this.coach5c().resources.find((row) => row.id === resourceId);
    if (!resource) return null;
    if (!resource.items.includes(itemId)) resource.items.push(itemId);
    return this.persist();
  },

  coach5cUi() {
    const data = this.coach5c();
    data.ui = data.ui ?? { assignOpen: null, assignDim: 'all', assignItem: 'all' };
    return data.ui;
  },

  setCoach5cUi(partial) {
    Object.assign(this.coach5cUi(), partial);
    return this.persist();
  },

  /* ------------------- Connexion Twizzit (démo) ------------------ */

  twizzitConnection(coachId = this.coach5c().activeCoachId) {
    return this.state.twizzit?.connections?.[coachId] ?? { status: 'disconnected', connectedAt: null, lastSyncAt: null };
  },

  twizzitConnected(coachId = this.coach5c().activeCoachId) {
    return this.twizzitConnection(coachId).status === 'connected';
  },

  twizzitConnect(coachId = this.coach5c().activeCoachId) {
    ensureTwizzitState(this.state);
    const now = Date.now();
    // Démo : la première synchronisation simulée date de 2 minutes.
    this.state.twizzit.connections[coachId] = {
      status: 'connected',
      connectedAt: new Date(now).toISOString(),
      lastSyncAt: new Date(now - 2 * 60000).toISOString(),
    };
    return this.persist();
  },

  twizzitSync(coachId = this.coach5c().activeCoachId) {
    const connection = this.state.twizzit?.connections?.[coachId];
    if (!connection || connection.status !== 'connected') return this.state;
    connection.lastSyncAt = nowISO();
    return this.persist();
  },

  twizzitDisconnect(coachId = this.coach5c().activeCoachId) {
    ensureTwizzitState(this.state);
    delete this.state.twizzit.connections[coachId];
    return this.persist();
  },

  /* --------------- Espace Aga : bibliothèque, messages, documents, profil --------------- */

  aga() {
    ensureAgaState(this.state);
    return this.state.aga;
  },

  agaLibrary() {
    return this.aga().library;
  },

  agaItem(id) {
    return this.aga().library.find((item) => item.id === id) ?? null;
  },

  agaThreads() {
    return this.aga().threads;
  },

  agaThread(coachId) {
    return this.aga().threads[coachId] ?? [];
  },

  agaUnreadCount() {
    return AGA_COACH_IDS.reduce(
      (total, coachId) => total + this.agaThread(coachId).filter((m) => m.from === 'coach' && !m.seenAt && m.sentAt).length,
      0,
    );
  },

  agaCoachUnreadCount(coachId) {
    return this.agaThread(coachId).filter((m) => m.from === 'aga' && !m.seenAt && m.sentAt).length;
  },

  agaUi() {
    return this.aga().ui;
  },

  setAgaUi(partial) {
    Object.assign(this.aga().ui, partial);
    return this.persist();
  },

  trackAgaUrl(url) {
    if (typeof url === 'string' && (url.startsWith('blob:') || url.startsWith('data:'))) agaObjectUrls.add(url);
    return url;
  },

  agaAddLibraryItem(item) {
    const entry = { id: item.id ?? uid('LIB'), shares: [], dimensions: [], tags: [], ...item };
    this.aga().library.unshift(entry);
    return this.persist();
  },

  agaUpdateLibraryItem(id, patch) {
    const item = this.agaItem(id);
    if (!item) return null;
    Object.assign(item, patch);
    return this.persist();
  },

  agaShareLibraryItem(id, coachIds = []) {
    const item = this.agaItem(id);
    if (!item) return null;
    const sharedAt = new Date().toISOString();
    for (const coachId of coachIds) {
      if (!item.shares.some((share) => share.coachId === coachId)) {
        item.shares.push({ coachId, sharedAt, openedAt: null, opens: 0 });
      }
    }
    return this.persist();
  },

  agaRemoveShare(id, coachId) {
    const item = this.agaItem(id);
    if (!item) return null;
    item.shares = item.shares.filter((share) => share.coachId !== coachId);
    return this.persist();
  },

  agaMarkShareOpened(itemId, coachId) {
    const item = this.agaItem(itemId);
    const share = item?.shares.find((entry) => entry.coachId === coachId);
    if (!share) return null;
    share.opens = (share.opens ?? 0) + 1;
    share.openedAt = share.openedAt ?? new Date().toISOString();
    return this.persist();
  },

  agaSendMessage(coachId, message) {
    const threads = this.aga().threads;
    threads[coachId] = threads[coachId] ?? [];
    const scheduledAt = message.scheduledAt ?? null;
    const future = scheduledAt ? new Date(scheduledAt).getTime() > Date.now() : false;
    const entry = {
      id: message.id ?? uid('MSG'),
      from: message.from ?? 'aga',
      kind: message.kind ?? 'text',
      payload: message.payload ?? {},
      sentAt: future ? null : message.sentAt ?? new Date().toISOString(),
      scheduledAt,
      seenAt: null,
    };
    threads[coachId].push(entry);
    return this.persist();
  },

  agaMarkThreadSeen(coachId) {
    const now = new Date().toISOString();
    let changed = false;
    for (const message of this.agaThread(coachId)) {
      if (message.from === 'coach' && !message.seenAt && message.sentAt) {
        message.seenAt = now;
        changed = true;
      }
    }
    return changed ? this.persist() : this.state;
  },

  agaMarkMessageSeen(coachId, messageId) {
    const message = this.agaThread(coachId).find((entry) => entry.id === messageId);
    if (!message) return null;
    if (!message.seenAt) message.seenAt = new Date().toISOString();
    return this.persist();
  },

  agaAddDocument(doc) {
    const entry = { id: doc.id ?? uid('DOC'), createdAt: new Date().toISOString(), sentAt: null, openedAt: null, ...doc };
    this.aga().documents.unshift(entry);
    return this.persist();
  },

  agaDocument(id) {
    return this.aga().documents.find((doc) => doc.id === id) ?? null;
  },

  agaSendDocument(docId, { coachId = null, title = '' } = {}) {
    const doc = this.agaDocument(docId);
    if (!doc) return null;
    const target = coachId ?? doc.coachId;
    doc.coachId = target;
    doc.sentAt = new Date().toISOString();
    this.agaSendMessage(target, { from: 'aga', kind: 'pdf', payload: { documentId: doc.id, title, pages: 1 } });
    return this.persist();
  },

  agaMarkDocumentOpened(docId) {
    const doc = this.agaDocument(docId);
    if (!doc) return null;
    doc.openedAt = doc.openedAt ?? new Date().toISOString();
    return this.persist();
  },

  agaUpdateProfile(patch) {
    Object.assign(this.aga().profile, patch);
    return this.persist();
  },

  agaSetAvailability(list) {
    this.aga().profile.availability = list;
    return this.persist();
  },

  /* --------------------------- Divers -------------------------- */

  reset() {
    for (const url of agaObjectUrls) {
      try {
        URL.revokeObjectURL(url);
      } catch {
        /* ignore */
      }
    }
    agaObjectUrls.clear();
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(ACTOR_KEY);
    } catch {
      /* ignore */
    }
    this.state = ensureAgaState(seedState());
    return this.state;
  },
};

export { ROUTINE_LIBRARY };
