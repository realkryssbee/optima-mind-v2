/**
 * O’MIND — données de démonstration de l’espace coach (entraîneur)
 * Toutes les personnes, valeurs et messages sont fictifs et simulés.
 */

/** Profil 4C de référence de Thomas (premier test → aujourd’hui). */
export const COACH_PROFILE_THOMAS = {
  now: { calme: 2.8, combativite: 4.0, concentration: 3.2, confiance: 3.4 },
  first: { calme: 2.2, combativite: 3.6, concentration: 2.8, confiance: 3.0 },
  firstTestAt: '2026-09-12T09:30:00.000Z',
};

/**
 * Réponses d’exemple de Thomas — elles reproduisent exactement les scores
 * du brief (Calme 2,8 · Combativité 4,0 · Concentration 3,2 · Confiance 3,4)
 * et servent de profil d’exemple avant la propre passation du coach.
 */
export const COACH_SAMPLE_RESPONSES = {
  COACH_CAL_01: 3,
  COACH_CAL_02: 3,
  COACH_CAL_03: 2,
  COACH_CAL_04: 3,
  COACH_CAL_05: 3,
  COACH_COM_01: 4,
  COACH_COM_02: 4,
  COACH_COM_03: 4,
  COACH_COM_04: 4,
  COACH_COM_05: 2,
  COACH_CON_01: 3,
  COACH_CON_02: 4,
  COACH_CON_03: 3,
  COACH_CON_04: 3,
  COACH_CON_05: 3,
  COACH_CONF_01: 4,
  COACH_CONF_02: 3,
  COACH_CONF_03: 3,
  COACH_CONF_04: 4,
  COACH_CONF_05: 3,
};

/** Les trois coachs suivis par Aga. */
export const COACHES = [
  {
    id: 'thomas',
    firstName: 'Thomas',
    name: 'Thomas Dubois',
    initials: 'TD',
    team: 'U17 · Football',
    club: 'RCS Brainois',
    playersCount: 18,
    since: 'sept. 2026',
    mood: 6.8,
    energy: 74,
    average: 3.3,
    alert: 'Bilan manquant : Hugo Vandenberghe',
    nextSession: 'Vendredi 4 décembre · 17h30',
    isDemoAccount: true,
  },
  {
    id: 'claire',
    firstName: 'Claire',
    name: 'Claire Lambert',
    initials: 'CL',
    team: 'Dames · Hockey',
    club: 'Waterloo HC',
    playersCount: 22,
    since: 'juin 2026',
    mood: 7.4,
    energy: 81,
    average: 3.8,
    alert: null,
    nextSession: 'Mardi 8 décembre · 19h00',
    isDemoAccount: false,
  },
  {
    id: 'julien',
    firstName: 'Julien',
    name: 'Julien Peeters',
    initials: 'JP',
    team: 'U15 · Basket',
    club: 'BC Wavre',
    playersCount: 14,
    since: 'oct. 2026',
    mood: 6.1,
    energy: 68,
    average: 3.0,
    alert: 'Humeur en baisse sur deux semaines',
    nextSession: 'Jeudi 3 décembre · 18h00',
    isDemoAccount: false,
  },
];

/**
 * Effectif de Thomas — 18 joueurs.
 * `lastBilan` = nombre de jours depuis le dernier bilan (null = aucun bilan).
 */
export const TEAM = [
  { id: 'lea', firstName: 'Léa', lastName: 'Dubois', initials: 'LD', mood: 8, energy: 88, c4: { calme: 3.6, combativite: 4.2, concentration: 3.8, confiance: 4.0 }, lastBilan: 1, status: 'ok', linkedAthlete: 'lea' },
  { id: 'malik', firstName: 'Malik', lastName: 'Benali', initials: 'MB', mood: 7, energy: 79, c4: { calme: 3.2, combativite: 3.8, concentration: 3.4, confiance: 3.6 }, lastBilan: 2, status: 'ok', linkedAthlete: 'malik' },
  { id: 'hugo', firstName: 'Hugo', lastName: 'Vandenberghe', initials: 'HV', mood: 5, energy: 61, c4: { calme: 2.4, combativite: 3.2, concentration: 2.8, confiance: 2.6 }, lastBilan: null, status: 'missing', alert: 'Aucun bilan depuis 9 jours' },
  { id: 'noah', firstName: 'Noah', lastName: 'Leclercq', initials: 'NL', mood: 6, energy: 72, c4: { calme: 3.0, combativite: 3.4, concentration: 3.2, confiance: 3.2 }, lastBilan: 3, status: 'ok' },
  { id: 'adam', firstName: 'Adam', lastName: 'El Amrani', initials: 'AE', mood: 4, energy: 58, c4: { calme: 2.2, combativite: 3.0, concentration: 2.6, confiance: 2.8 }, lastBilan: 2, status: 'watch', alert: 'Humeur basse sur 3 jours' },
  { id: 'louis', firstName: 'Louis', lastName: 'Mertens', initials: 'LM', mood: 7, energy: 76, c4: { calme: 3.2, combativite: 3.6, concentration: 3.4, confiance: 3.4 }, lastBilan: 1, status: 'ok' },
  { id: 'gabriel', firstName: 'Gabriel', lastName: 'Dupont', initials: 'GD', mood: 8, energy: 84, c4: { calme: 3.8, combativite: 4.0, concentration: 3.6, confiance: 3.8 }, lastBilan: 1, status: 'ok' },
  { id: 'arthur', firstName: 'Arthur', lastName: 'Peeters', initials: 'AP', mood: 6, energy: 70, c4: { calme: 2.8, combativite: 3.4, concentration: 3.0, confiance: 3.2 }, lastBilan: 4, status: 'ok' },
  { id: 'nathan', firstName: 'Nathan', lastName: 'Janssens', initials: 'NJ', mood: 5, energy: 64, c4: { calme: 2.6, combativite: 3.0, concentration: 2.8, confiance: 2.8 }, lastBilan: 2, status: 'watch', alert: 'Récupération basse' },
  { id: 'lucas', firstName: 'Lucas', lastName: 'Martin', initials: 'LMa', mood: 7, energy: 78, c4: { calme: 3.4, combativite: 3.6, concentration: 3.2, confiance: 3.6 }, lastBilan: 1, status: 'ok' },
  { id: 'ethan', firstName: 'Ethan', lastName: 'Dubois', initials: 'ED', mood: 6, energy: 73, c4: { calme: 3.0, combativite: 3.2, concentration: 3.2, confiance: 3.0 }, lastBilan: 3, status: 'ok' },
  { id: 'rayan', firstName: 'Rayan', lastName: 'Bouzid', initials: 'RB', mood: 7, energy: 80, c4: { calme: 3.2, combativite: 3.8, concentration: 3.6, confiance: 3.4 }, lastBilan: 1, status: 'ok' },
  { id: 'maxime', firstName: 'Maxime', lastName: 'Laurent', initials: 'ML', mood: 5, energy: 62, c4: { calme: 2.4, combativite: 3.2, concentration: 2.8, confiance: 2.8 }, lastBilan: null, status: 'missing', alert: 'Bilan manquant' },
  { id: 'jules', firstName: 'Jules', lastName: 'Vermeulen', initials: 'JV', mood: 6, energy: 71, c4: { calme: 2.8, combativite: 3.4, concentration: 3.0, confiance: 3.2 }, lastBilan: 2, status: 'ok' },
  { id: 'theo', firstName: 'Théo', lastName: 'Simon', initials: 'TS', mood: 7, energy: 77, c4: { calme: 3.4, combativite: 3.6, concentration: 3.4, confiance: 3.4 }, lastBilan: 2, status: 'ok' },
  { id: 'yanis', firstName: 'Yanis', lastName: 'Haddad', initials: 'YH', mood: 6, energy: 69, c4: { calme: 2.8, combativite: 3.6, concentration: 3.2, confiance: 3.0 }, lastBilan: 5, status: 'ok' },
  { id: 'oscar', firstName: 'Oscar', lastName: 'Maes', initials: 'OM', mood: 8, energy: 86, c4: { calme: 3.6, combativite: 4.2, concentration: 3.8, confiance: 3.8 }, lastBilan: 1, status: 'ok' },
  { id: 'sacha', firstName: 'Sacha', lastName: 'Willems', initials: 'SW', mood: null, energy: null, c4: null, lastBilan: null, status: 'invited', alert: 'Invitation envoyée hier' },
];

/** Moyenne 4C de l’équipe (semaine en cours / semaine précédente). */
export const TEAM_PROFILE = {
  now: { calme: 3.1, combativite: 3.6, concentration: 3.2, confiance: 3.4 },
  previous: { calme: 2.9, combativite: 3.4, concentration: 3.1, confiance: 3.2 },
};

/** Huit semaines d’humeur (/10) et de récupération (%). */
export const TEAM_SERIES = [
  { label: 'S-7', mood: 5.9, recovery: 64 },
  { label: 'S-6', mood: 6.2, recovery: 67 },
  { label: 'S-5', mood: 6.0, recovery: 66 },
  { label: 'S-4', mood: 6.4, recovery: 70 },
  { label: 'S-3', mood: 6.3, recovery: 69 },
  { label: 'S-2', mood: 6.6, recovery: 72 },
  { label: 'S-1', mood: 6.5, recovery: 71 },
  { label: 'Cette semaine', mood: 6.8, recovery: 74 },
];

/** Séances avec Aga. */
export const COACH_SESSIONS = {
  past: [
    { date: 'Vendredi 21 novembre', title: 'Séance de suivi', summary: 'Retour sur la pression du banc et préparation du derby. Deux routines choisies ensemble.', nextSteps: 'Tester le switch avant le coup d’envoi.' },
    { date: 'Vendredi 7 novembre', title: 'Séance de suivi', summary: 'Travail sur la communication au banc et le retour au calme après une erreur.', nextSteps: 'Observer les moments où la tension monte.' },
  ],
  upcoming: [{ date: 'Vendredi 4 décembre · 17h30', title: 'Séance de suivi', mode: 'En visioconférence · 45 min', nextSteps: 'Profil 4C et première lecture des résultats.' }],
};

/** Ressources partagées par Aga avec le coach. */
export const COACH_RESOURCES = [
  { id: 'coach-respiration', kind: 'Exercice', title: 'Respiration 4-2-6 adaptée au banc', meta: '3 min · partagé le 21 novembre', status: 'new' },
  { id: 'coach-routine', kind: 'Routine', title: 'Routine d’avant-match (banc)', meta: '5 min · partagé le 21 novembre', status: 'seen' },
  { id: 'coach-video', kind: 'Vidéo', title: 'Garder le calme quand le match s’emballe', meta: '2 min 40 · partagé le 7 novembre', status: 'done' },
  { id: 'coach-test', kind: 'Test', title: 'Profil 4C coach — version de travail', meta: '20 affirmations · partagé le 12 septembre', status: 'done' },
];

/** Messagerie avec Aga. */
export const COACH_MESSAGES = [
  { id: 'm1', from: 'aga', date: '21 novembre, 18:02', text: 'Bonjour Thomas, j’ai ajouté la routine d’avant-match à votre espace. Prenez le temps de la tester sur deux matchs avant d’en parler aux joueurs.' },
  { id: 'm2', from: 'coach', date: '21 novembre, 18:24', text: 'Merci Aga. Je la teste samedi et je vous dis ce que ça change au moment du coup d’envoi.' },
  { id: 'm3', from: 'aga', date: '27 novembre, 09:15', text: 'Très bien. Pensez aussi à votre propre respiration avant d’entrer sur le banc : c’est souvent le détail qui tient tout le reste.' },
];

/** Bloc « statistiques de match » — Phase 2. */
export const MATCH_STATS_PHASE2 = {
  title: 'Statistiques de match',
  text: 'Les données de fédération (RBFA) et les statistiques de vos matchs arriveront en Phase 2.',
};
