/**
 * O'MIND Coach — données simulées de la démo (bilan 5C, parcours, journal,
 * ressources, résultats sportifs).
 *
 * Thomas Dubois : bilan initial (septembre) et bilan de suivi (décembre).
 * Julien Peeters : nouveau coach, bilan à passer pendant la démo.
 * Claire Lambert : bilan reçu, sans demande d'accompagnement.
 */

import { COACH5C_NA } from './scoring-5c.js?v=30';

export const COACH5C_TEXTS = {
  introTitle: 'O’MIND Coach : découvrez votre profil 5C',
  introLede:
    'Ce bilan porte sur la fréquence déclarée de vos pratiques d’entraîneur au cours des trois derniers mois. Il ne mesure pas votre compétence et ne vous compare à aucun autre entraîneur.',
  consignes: [
    'Répondez pour les trois derniers mois, en pensant à votre pratique habituelle, pas à une situation exceptionnelle.',
    'Une seule réponse par affirmation, sur une échelle de fréquence de Jamais à Toujours ou presque toujours.',
    '« Non applicable » est une réponse : elle est exclue du calcul et ne compte pas comme une absence de réponse.',
    'Vous pouvez revenir en arrière et modifier une réponse avant de terminer ; vous pouvez aussi reprendre plus tard.',
  ],
  notice:
    'Autoévaluation de la fréquence de vos pratiques, pas une mesure de compétence. Aucune comparaison avec d’autres entraîneurs.',
  cta: 'Demander un accompagnement à Aga',
  insufficient: 'Données insuffisantes pour calculer le score de cette dimension.',
  orderNote: 'Ordre des affirmations à valider par Aga.',
};

/** Réponses de Thomas — cohérentes avec les moyennes du brief. */
export const THOMAS_INITIAL_RESPONSES = {
  COMC_01: 3, COMC_02: 4, COMC_03: 3, COMC_04: COACH5C_NA, COMC_05: 3, COMC_06: 3,
  COHC_01: 4, COHC_02: 4, COHC_03: 3, COHC_04: 4, COHC_05: 4,
  CLIM_01: 3, CLIM_02: 3, CLIM_03: 3, CLIM_04: 3, CLIM_05: 3, CLIM_06: 3,
  COND_01: 3, COND_02: 4, COND_03: 3, COND_04: 4, COND_05: 3,
  CONS_01: 3, CONS_02: 2, CONS_03: 3, CONS_05: 3, CONS_06: 2,
};

export const THOMAS_FOLLOWUP_RESPONSES = {
  COMC_01: 4, COMC_02: 4, COMC_03: 5, COMC_04: 4, COMC_05: 3, COMC_06: 3,
  COHC_01: 4, COHC_02: 4, COHC_03: 4, COHC_04: 4, COHC_05: 4,
  CLIM_01: 5, CLIM_02: 3, CLIM_03: 3, CLIM_04: 3, CLIM_05: 4, CLIM_06: 3,
  COND_01: 4, COND_02: 4, COND_03: 3, COND_04: 4, COND_05: 3,
  CONS_01: 4, CONS_02: 3, CONS_03: 4, CONS_05: 3, CONS_06: 2,
};

export const THOMAS_INITIAL_META = {
  assessmentId: 'ASM-THOMAS-2026-09',
  type: 'initial',
  date: '2026-09-18T09:00:00.000Z',
  questionnaireVersion: '5C-v1.0',
};

export const THOMAS_FOLLOWUP_META = {
  assessmentId: 'ASM-THOMAS-2026-12',
  type: 'followup',
  date: '2026-12-08T18:30:00.000Z',
  questionnaireVersion: '5C-v1.0',
};

/** Objectif actif de Thomas : COMC_01. */
export const THOMAS_OBJECTIVE = {
  id: 'OBJ-THOMAS-01',
  itemId: 'COMC_01',
  title: 'Vérifier la compréhension de mes consignes',
  detail:
    'Demander aux sportifs de reformuler la consigne avant l’exercice, plutôt que de demander simplement s’ils ont compris.',
  actions: [
    'Demander une reformulation avant chaque exercice de la séance.',
    'Observer une séance par semaine sans corriger la reformulation.',
    'Noter dans mon journal ce que le groupe retient d’une semaine à l’autre.',
  ],
  echeance: '2027-01-31',
  choisiPar: 'coach',
  pistesAga: ['COMC_01', 'COMC_04'],
  exchangeDate: '2026-10-12T10:00:00.000Z',
  step: 2,
  steps: [
    'Identification',
    'Objectif',
    'Expérimentation',
    'Observation',
    'Évaluation',
    'Ajustement',
  ],
  createdAt: '2026-10-12T10:00:00.000Z',
};

export const THOMAS_PISTES = {
  itemIds: ['COMC_01', 'COMC_04'],
  message:
    'Vos réponses montrent une attention réelle à la compréhension. Je vous propose d’explorer deux affirmations proches, puis nous en parlerons ensemble.',
  question:
    'Qu’est-ce qui vous ferait dire, dans trois semaines, que la reformulation a changé quelque chose pour le groupe ?',
  date: '2026-10-05T09:00:00.000Z',
};

export const CLAIRE_OBJECTIVE = {
  id: 'OBJ-CLAIRE-01',
  itemId: 'CLIM_02',
  title: 'Première expérimentation',
  detail:
    'Nommer chaque progrès individuel en fin de séance, même quand le résultat collectif est en dessous.',
  actions: [
    'Nommer un progrès individuel par joueuse en fin de séance.',
    'Noter ce que j’ai observé dans mon journal de bord.',
  ],
  echeance: '2026-12-20',
  choisiPar: 'coach',
  pistesAga: ['CLIM_02', 'CLIM_05'],
  exchangeDate: '2026-11-26T14:00:00.000Z',
  step: 2,
  steps: [
    'Identification',
    'Objectif',
    'Expérimentation',
    'Observation',
    'Évaluation',
    'Ajustement',
  ],
  createdAt: '2026-11-26T14:00:00.000Z',
};

export const CLAIRE_PISTES = {
  itemIds: ['CLIM_02', 'CLIM_05'],
  message:
    'Votre bilan fait ressortir un climat exigeant. Deux affirmations me semblent utiles à explorer pour la suite.',
  question:
    'Comment repérez-vous, en séance, ce qui donne envie à une joueuse de s’engager davantage ?',
  date: '2026-11-18T09:30:00.000Z',
};

export const THOMAS_JOURNAL = [
  {
    id: 'JRN-THOMAS-01',
    date: '2026-11-28',
    context: 'Entraînement collectif, séance du mercredi',
    feeling: 'Calme, disponible',
    successes: 'J’ai demandé aux U17 de reformuler la consigne avant le jeu réduit.',
    difficulties: 'Deux joueurs ont reformulé à leur manière : j’ai corrigé sans réexpliquer.',
    observations: 'Le groupe a démarré plus vite et le nombre d’arrêts a baissé.',
    nextAction: 'Laisser la reformulation durer une phrase de plus avant de corriger.',
    shared: true,
  },
  {
    id: 'JRN-THOMAS-02',
    date: '2026-11-21',
    context: 'Match de championnat',
    feeling: 'Tendu en début de match',
    successes: 'C’est resté posé sur le banc, consigne unique à la mi-temps.',
    difficulties: 'J’ai donné trop d’informations au moment de la pause.',
    observations: 'Les joueurs ont semblé perdus sur deux consignes contradictoires.',
    nextAction: 'Une seule information prioritaire en pause.',
    shared: true,
  },
  {
    id: 'JRN-THOMAS-03',
    date: '2026-11-14',
    context: 'Entraînement, atelier de finition',
    feeling: 'Energie moyenne, journée de travail longue',
    successes: 'J’ai posé la consigne sous forme de question, le groupe a reformulé.',
    difficulties: 'Le temps d’explication a mangé le temps de pratique.',
    observations: 'La compréhension était meilleure, mais la charge horaire doit être revue.',
    nextAction: 'Préparer une consigne écrite de deux lignes au tableau.',
    shared: true,
  },
  {
    id: 'JRN-THOMAS-04',
    date: '2026-11-07',
    context: 'Retour sur la semaine, sans obligation',
    feeling: 'Fatigué',
    successes: 'J’ai pris cinq minutes pour écrire ce qui a fonctionné.',
    difficulties: 'Je n’ai pas eu le temps de préparer la séance du lendemain.',
    observations: 'Le rythme des trois séances me laisse peu de recul.',
    nextAction: 'Bloquer dix minutes le dimanche soir.',
    shared: false,
  },
  {
    id: 'JRN-THOMAS-05',
    date: '2026-10-19',
    context: 'Séance pratique U17',
    feeling: 'Motivé',
    successes: 'J’ai testé la question « sur quoi es-tu concentré ? » avant l’exercice.',
    difficulties: 'Un joueur a répondu par la performance, pas par la tâche.',
    observations: 'La question ouvre une discussion : il faut tenir le cadre.',
    nextAction: 'Reformuler la question pour l’ancrer dans la tâche.',
    shared: false,
  },
];

export const THOMAS_PRIVATE_NOTES = [
  {
    id: 'NOTE-THOMAS-01',
    date: '2026-12-09',
    text:
      'Thomas a les capacités pour entraîner la communication : le point dur est la régularité, pas la compréhension. Le journal montre qu’il sait faire, mais qu’il tient encore les consignes seul. Reprendre la question de vérification au prochain point.',
  },
];

export const THOMAS_ASSIGNMENTS = [
  {
    id: 'ATT-THOMAS-01',
    resourceId: 'RES-COMM-01',
    itemId: 'COMC_01',
    question:
      'Comment est-ce que je vérifie habituellement la compréhension de mes consignes ?',
    message:
      'Pour votre objectif sur la vérification des consignes, commencez par reformuler vous-même avant de tester le groupe sur un seul exercice.',
    status: 'active',
    assignedAt: '2026-10-04T09:00:00.000Z',
  },
  {
    id: 'ATT-THOMAS-02',
    resourceId: 'RES-CLIM-02',
    itemId: 'CLIM_05',
    question:
      'Quelles attentions particulières est-ce que je porte aux efforts fournis par les sportifs ?',
    message:
      'Une fois la vérification des consignes stabilisée, on regardera la reconnaissance des efforts.',
    status: 'queued',
    assignedAt: '2026-12-09T18:00:00.000Z',
  },
];

export const THOMAS_MESSAGES = [
  {
    id: 'MSG-THOMAS-01',
    from: 'aga',
    text: 'Bonjour Thomas, j’ai lu votre bilan de décembre. Le progrès sur la communication est net. On garde l’objectif sur la vérification des consignes jusqu’en janvier ?',
    date: '2026-12-09T17:45:00.000Z',
  },
  {
    id: 'MSG-THOMAS-02',
    from: 'coach',
    text: 'Oui, je veux tenir la reformulation au moins sur les deux prochaines séances.',
    date: '2026-12-09T20:10:00.000Z',
  },
  {
    id: 'MSG-THOMAS-03',
    from: 'aga',
    text: 'Parfait. Je vous propose la fiche sur la vérification de la compréhension, avec une question à garder en tête après les exercices.',
    date: '2026-12-10T08:20:00.000Z',
  },
];

export const COACH_SESSIONS_5C = {
  past: [
    {
      date: 'Séance du 4 novembre',
      title: 'Point de suivi avec Aga',
      summary:
        'Reprise du bilan d’octobre et du journal des deux dernières semaines.',
      nextSteps: 'Continuer l’expérimentation sur la reformulation des consignes.',
    },
    {
      date: 'Séance du 2 décembre',
      title: 'Point de suivi avec Aga',
      summary:
        'Analyse du bilan de suivi et des observations consignées dans le journal.',
      nextSteps: 'Objectif à réévaluer en janvier.',
    },
  ],
  upcoming: [
    {
      date: 'Vendredi 19 décembre, 17 h 30',
      title: 'Séance de suivi',
      mode: 'Visioconférence, 45 minutes',
      nextSteps: 'Venir avec une situation de communication qui a posé problème.',
    },
  ],
};

/** Ressources de la bibliothèque, liées à plusieurs affirmations. */
export const COACH5C_RESOURCES = [
  {
    id: 'RES-COMM-01',
    title: 'Vérifier la compréhension d’une consigne',
    kind: 'Exercice',
    dimension: 'COMC',
    items: ['COMC_01', 'COMC_06'],
    version: 'v1.2',
    duration: '10 min',
    summary:
      'Un protocole en trois temps pour demander une reformulation, observer une démonstration et repérer les incompréhensions avant de corriger.',
  },
  {
    id: 'RES-COMM-02',
    title: 'Le feedback factuel en une phrase',
    kind: 'Vidéo',
    dimension: 'COMC',
    items: ['COMC_04'],
    version: 'v1.0',
    duration: '6 min',
    summary:
      'Décrire l’action observée, puis la consigne suivante : deux exemples filmés et un point de vigilance.',
  },
  {
    id: 'RES-COMM-03',
    title: 'Écouter sans conseiller',
    kind: 'Exercice',
    dimension: 'COMC',
    items: ['COMC_03', 'COMC_05'],
    version: 'v1.1',
    duration: '15 min',
    summary:
      'Un exercice de reformulation à mener en entretien individuel avec un sportif, sans proposer de solution.',
  },
  {
    id: 'RES-COHE-01',
    title: 'Clarifier ses valeurs et ses engagements',
    kind: 'Routine',
    dimension: 'COHC',
    items: ['COHC_03', 'COHC_05'],
    version: 'v1.0',
    duration: '20 min',
    summary:
      'Écrire quatre valeurs, puis un comportement observable et un engagement daté pour chacune.',
  },
  {
    id: 'RES-COHE-02',
    title: 'Reconnaître une erreur devant le groupe',
    kind: 'Vidéo',
    dimension: 'COHC',
    items: ['COHC_02', 'COHC_04'],
    version: 'v1.0',
    duration: '8 min',
    summary:
      'Trois manières de reconnaître une erreur sans perdre le cadre, et ce que les sportifs en retiennent.',
  },
  {
    id: 'RES-CLIM-01',
    title: 'Faire chercher avant de corriger',
    kind: 'Exercice',
    dimension: 'CLIM',
    items: ['CLIM_01', 'CLIM_04'],
    version: 'v1.2',
    duration: '12 min',
    summary:
      'Une situation de difficulté en jeu réduit, avec des questions ouvertes pour laisser le groupe proposer des solutions.',
  },
  {
    id: 'RES-CLIM-02',
    title: 'Reconnaître les efforts, pas seulement les résultats',
    kind: 'Routine',
    dimension: 'CLIM',
    items: ['CLIM_02', 'CLIM_05'],
    version: 'v1.1',
    duration: '10 min',
    summary:
      'Une grille d’observation pour repérer les efforts individuels et les nommer en fin de séance.',
  },
  {
    id: 'RES-COND-01',
    title: 'Relier l’exercice au match',
    kind: 'Exercice',
    dimension: 'COND',
    items: ['COND_01', 'COND_04'],
    version: 'v1.0',
    duration: '15 min',
    summary:
      'Une mise en situation où chaque exercice se termine par une décision proche de celle du match.',
  },
  {
    id: 'RES-COND-02',
    title: 'Trois informations maximum',
    kind: 'Routine',
    dimension: 'COND',
    items: ['COND_05', 'COND_02'],
    version: 'v1.1',
    duration: '5 min',
    summary:
      'Un format de consigne en trois points : but, critère de réussite, point d’attention.',
  },
  {
    id: 'RES-CONS-01',
    title: 'Journal de bord de l’entraîneur',
    kind: 'Routine',
    dimension: 'CONS',
    items: ['CONS_01', 'CONS_06'],
    version: 'v1.0',
    duration: '10 min',
    summary:
      'Cinq lignes après chaque séance : ce qui a fonctionné, ce qui a résisté, ce que je reteste.',
  },
  {
    id: 'RES-CONS-02',
    title: 'Demander un feedback aux sportifs',
    kind: 'Exercice',
    dimension: 'CONS',
    items: ['CONS_05', 'CONS_03'],
    version: 'v1.0',
    duration: '10 min',
    summary:
      'Trois questions à poser en fin de semaine pour confronter sa perception à celle du groupe.',
  },
];

export const THOMAS_TEAM_RESULTS = {
  matches: [
    { result: 'V', score: '3-1', opponent: 'FC Nivelles' },
    { result: 'N', score: '2-2', opponent: 'R. Union Lasne' },
    { result: 'D', score: '0-1', opponent: 'Sporting Bruxelles' },
    { result: 'V', score: '2-0', opponent: 'RCS Brainois B' },
    { result: 'V', score: '1-0', opponent: 'JS Ittroise' },
  ],
  ranking: '4e au classement',
  phaseNote: 'Import RBFA en Phase 2.',
};

/** Coachs suivis par Aga. */
export const COACH5C_PROFILES = {
  thomas: {
    id: 'thomas',
    firstName: 'Thomas',
    lastName: 'Dubois',
    name: 'Thomas Dubois',
    initials: 'TD',
    team: 'U17, Football',
    club: 'RCS Brainois',
    email: 'thomas.dubois@example.be',
    accompaniedSince: 'septembre 2026',
    status: 'active',
  },
  julien: {
    id: 'julien',
    firstName: 'Julien',
    lastName: 'Peeters',
    name: 'Julien Peeters',
    initials: 'JP',
    team: 'U15, Basket',
    club: 'BC Nivelles',
    email: 'julien.peeters@example.be',
    accompaniedSince: null,
    status: 'bilan',
  },
  claire: {
    id: 'claire',
    firstName: 'Claire',
    lastName: 'Lambert',
    name: 'Claire Lambert',
    initials: 'CL',
    team: 'Dames, Hockey',
    club: 'Royal Pingouin HC',
    email: 'claire.lambert@example.be',
    accompaniedSince: null,
    status: 'bilan',
  },
};

export const COACH5C_TEAM_SUMMARIES = {
  thomas: { players: 18, mood: 6.8, recovery: 74 },
  julien: { players: 14, mood: 6.2, recovery: 68 },
  claire: { players: 22, mood: 7.1, recovery: 77 },
};
