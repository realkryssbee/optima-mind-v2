/**
 * O’MIND — connexion Twizzit SIMULÉE (démo).
 *
 * Twizzit est un logiciel belge de gestion de clubs sportifs (membres,
 * calendrier, présences). Aucun accès à son API n’existe dans cette démo :
 * toutes les valeurs ci-dessous sont fictives, aucun appel réseau n’est fait.
 * « Démo, intégration Twizzit à valider ».
 */

export const TWIZZIT_DEMO_NOTICE = 'Démo, intégration Twizzit à valider';

/** Fenêtre de calcul du taux de présence. */
export const TWIZZIT_ATTENDANCE_WEEKS = 4;

/**
 * Configuration simulée par coach : équipe telle qu’elle serait lue dans
 * Twizzit, créneaux hebdomadaires et taux de présence d’équipe.
 * `dow` : 0 = dimanche … 6 = samedi.
 */
const TWIZZIT_TEAMS = {
  thomas: {
    club: 'RCS Brainois',
    team: 'U17, Football',
    players: 18,
    trainingsPerWeek: 3,
    slots: [
      { dow: 2, time: '18:30', type: 'training', place: 'Terrain synthétique 2, Braine-l’Alleud' },
      { dow: 4, time: '18:30', type: 'training', place: 'Terrain synthétique 2, Braine-l’Alleud' },
      { dow: 5, time: '18:00', type: 'training', place: 'Terrain synthétique 2, Braine-l’Alleud' },
      { dow: 6, time: '15:00', type: 'match' },
    ],
    homePlace: 'Stade communal, Braine-l’Alleud',
    opponents: [
      { name: 'R. Union Lasne', home: true },
      { name: 'FC Nivelles', home: false, place: 'Stade Gaston Reiff, Nivelles' },
      { name: 'JS Ittroise', home: true },
      { name: 'Sporting Bruxelles', home: false, place: 'Complexe sportif, Bruxelles' },
    ],
  },
  julien: {
    club: 'BC Nivelles',
    team: 'U15, Basket',
    players: 14,
    trainingsPerWeek: 2,
    attendanceRate: 81,
    slots: [
      { dow: 1, time: '18:00', type: 'training', place: 'Hall omnisports, Nivelles' },
      { dow: 3, time: '17:30', type: 'training', place: 'Hall omnisports, Nivelles' },
      { dow: 0, time: '11:00', type: 'match' },
    ],
    homePlace: 'Hall omnisports, Nivelles',
    opponents: [
      { name: 'BC Wavre', home: false, place: 'Salle des sports, Wavre' },
      { name: 'Royal IV Brussels', home: true },
    ],
  },
  claire: {
    club: 'Royal Pingouin HC',
    team: 'Dames, Hockey',
    players: 22,
    trainingsPerWeek: 2,
    attendanceRate: 89,
    slots: [
      { dow: 2, time: '20:00', type: 'training', place: 'Terrain 1, Nivelles' },
      { dow: 4, time: '20:00', type: 'training', place: 'Terrain 1, Nivelles' },
      { dow: 0, time: '12:30', type: 'match' },
    ],
    homePlace: 'Terrain 1, Nivelles',
    opponents: [
      { name: 'Waterloo Ducks', home: false, place: 'Waterloo' },
      { name: 'Braxgata', home: true },
    ],
  },
};

/**
 * Présences simulées de l’équipe de Thomas sur les 4 dernières semaines
 * (12 entraînements). Clés = identifiants des joueurs existants de l’équipe :
 * l’import ne crée aucun joueur, il complète les fiches déjà présentes.
 * Sacha (invitation en attente) n’a pas encore de présence.
 */
const THOMAS_ATTENDANCE = {
  lea: 12,
  malik: 11,
  hugo: 8,
  noah: 11,
  adam: 9,
  louis: 11,
  gabriel: 12,
  arthur: 10,
  nathan: 9,
  lucas: 11,
  ethan: 10,
  rayan: 12,
  maxime: 7,
  jules: 10,
  theo: 11,
  yanis: 9,
  oscar: 12,
};

const ATTENDANCE_BY_COACH = { thomas: THOMAS_ATTENDANCE };

export function twizzitTeam(coachId) {
  return TWIZZIT_TEAMS[coachId] ?? null;
}

/** Nombre d’entraînements sur la fenêtre de 4 semaines. */
export function twizzitSessionsCount(coachId) {
  const team = twizzitTeam(coachId);
  return team ? team.trainingsPerWeek * TWIZZIT_ATTENDANCE_WEEKS : 0;
}

/** Présence d’un joueur : { attended, total, rate } ou null. */
export function twizzitPlayerAttendance(coachId, playerId) {
  const attended = ATTENDANCE_BY_COACH[coachId]?.[playerId];
  if (attended == null) return null;
  const total = twizzitSessionsCount(coachId);
  return { attended, total, rate: Math.round((attended / total) * 100) };
}

/** Taux de présence de l’équipe aux entraînements (en %, entier). */
export function twizzitTeamAttendance(coachId) {
  const team = twizzitTeam(coachId);
  if (!team) return null;
  const rows = Object.values(ATTENDANCE_BY_COACH[coachId] ?? {});
  if (rows.length) {
    const total = twizzitSessionsCount(coachId) * rows.length;
    const attended = rows.reduce((sum, value) => sum + value, 0);
    return Math.round((attended / total) * 100);
  }
  return team.attendanceRate ?? null;
}

/**
 * Prochaines activités, calculées à partir d’aujourd’hui et du modèle
 * hebdomadaire de l’équipe. Retourne `count` activités triées par date.
 */
export function twizzitUpcoming(coachId, { count = 5, now = new Date() } = {}) {
  const team = twizzitTeam(coachId);
  if (!team) return [];
  const rows = [];
  let matchIndex = 0;
  for (let offset = 0; offset < 21 && rows.length < count; offset += 1) {
    const day = new Date(now);
    day.setDate(now.getDate() + offset);
    const slots = team.slots
      .filter((slot) => slot.dow === day.getDay())
      .sort((a, b) => a.time.localeCompare(b.time));
    for (const slot of slots) {
      const [hours, minutes] = slot.time.split(':').map(Number);
      const start = new Date(day);
      start.setHours(hours, minutes, 0, 0);
      if (start <= now) continue;
      if (slot.type === 'match') {
        const opponent = team.opponents[matchIndex % team.opponents.length];
        matchIndex += 1;
        rows.push({
          id: `tw-${start.toISOString()}`,
          type: 'match',
          start: start.toISOString(),
          time: slot.time,
          title: opponent.home ? `Match, ${team.club} – ${opponent.name}` : `Match, ${opponent.name} – ${team.club}`,
          place: opponent.home ? team.homePlace : opponent.place,
          venue: opponent.home ? 'Domicile' : 'Déplacement',
        });
      } else {
        rows.push({
          id: `tw-${start.toISOString()}`,
          type: 'training',
          start: start.toISOString(),
          time: slot.time,
          title: 'Entraînement',
          place: slot.place,
          venue: null,
        });
      }
      if (rows.length >= count) break;
    }
  }
  return rows;
}

/** « il y a 2 min », « à l’instant », « il y a 3 h »… */
export function twizzitSyncLabel(iso, now = Date.now()) {
  if (!iso) return 'jamais';
  const minutes = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (minutes < 1) return 'à l’instant';
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  return `le ${new Date(iso).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long' })}`;
}
