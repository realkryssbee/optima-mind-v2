/**
 * O’MIND — calcul du test 4C « coach »
 * Même logique que le référentiel sportif : mélange déterministe, recodage
 * 6 − réponse pour les affirmations inversées, moyenne par dimension.
 */

import { DIMENSIONS } from './data.js?v=30';
import { mulberry32 } from './scoring.js?v=30';
import {
  COACH_DIMENSION_TEXT,
  COACH_FIXED_ORDER,
  COACH_PISTES,
  COACH_READING,
  COACH_STATEMENTS,
} from './fourc-coach-content.js?v=30';

/** Mélange des 20 affirmations coach — ordre stable pour une passation. */
export function shuffleCoachQuestions(seed) {
  const ids = COACH_STATEMENTS.map((statement) => statement.id);
  const random = mulberry32(seed);
  for (let i = ids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

export function getCoachStatement(id) {
  return COACH_STATEMENTS.find((statement) => statement.id === id) ?? null;
}

export function coachDimensionFor(key) {
  return DIMENSIONS.find((dimension) => dimension.key === key) ?? null;
}

/** Calcul : moyenne des 5 réponses recodées par dimension (1 à 5). */
export function computeCoachProfile(responses, meta = {}) {
  if (!responses || typeof responses !== 'object') {
    throw new Error('Réponses manquantes');
  }
  const scores = {};
  const items = {};

  for (const dimension of DIMENSIONS) {
    const statements = COACH_STATEMENTS.filter((statement) => statement.dimension === dimension.key);
    const recoded = statements.map((statement) => {
      const raw = responses[statement.id];
      if (!Number.isInteger(raw) || raw < 1 || raw > 5) {
        throw new Error(`Réponse invalide pour ${statement.id}`);
      }
      return statement.reversed ? 6 - raw : raw;
    });
    const mean = recoded.reduce((sum, value) => sum + value, 0) / recoded.length;
    scores[dimension.key] = Math.round(mean * 10) / 10;
    items[dimension.key] = statements.map((statement, index) => ({
      id: statement.id,
      raw: responses[statement.id],
      recoded: recoded[index],
      reversed: statement.reversed,
    }));
  }

  return {
    scores,
    items,
    responses: { ...responses },
    completedAt: meta.completedAt ?? new Date().toISOString(),
    sample: Boolean(meta.sample),
  };
}

/** Dimensions triées de la plus basse à la plus haute (pour les encarts). */
export function orderedCoachDimensions(profile) {
  return [...DIMENSIONS]
    .map((dimension) => ({ dimension, score: profile.scores[dimension.key] }))
    .sort(
      (a, b) =>
        a.score - b.score || DIMENSIONS.indexOf(a.dimension) - DIMENSIONS.indexOf(b.dimension),
    );
}

export function coachAverageScore(profile) {
  const values = DIMENSIONS.map((dimension) => profile.scores[dimension.key]);
  return Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
}

/**
 * Lecture détaillée du profil coach : points d’appui (≥ 4), situations à
 * explorer (≤ 3), 3 pistes maximum tirées des situations les plus basses,
 * une question pour aller plus loin par dimension.
 */
export function buildCoachReading(profile) {
  const dimensions = DIMENSIONS.map((dimension) => {
    const rows = (profile.items?.[dimension.key] ?? []).map((item) => {
      const statement = getCoachStatement(item.id);
      const reading = COACH_READING[item.id] ?? {};
      return { ...item, statement, reading };
    });

    const support = rows
      .filter((row) => row.recoded >= 4)
      .sort((a, b) => b.recoded - a.recoded)
      .slice(0, 2);
    const explore = rows
      .filter((row) => row.recoded <= 3)
      .sort((a, b) => a.recoded - b.recoded)
      .slice(0, 2);

    const pistes = [];
    for (const row of explore) {
      for (const id of row.reading?.pistes ?? []) {
        if (!pistes.includes(id)) pistes.push(id);
      }
    }

    const question = explore[0]?.reading?.question ?? COACH_DIMENSION_TEXT[dimension.key]?.emptyQuestion ?? dimension.question;

    return {
      dimension,
      text: COACH_DIMENSION_TEXT[dimension.key] ?? {},
      score: profile.scores[dimension.key],
      support,
      explore,
      pistes: pistes.slice(0, 3).map((id) => ({ id, ...(COACH_PISTES[id] ?? { label: id, description: '' }) })),
      question,
    };
  });

  return {
    dimensions,
    average: coachAverageScore(profile),
    ordered: orderedCoachDimensions(profile),
  };
}

/** Détail des 20 réponses (visible par Aga). */
export function coachDetailedAnswers(profile) {
  return COACH_FIXED_ORDER.map((id) => {
    const statement = getCoachStatement(id);
    const raw = profile.responses?.[id];
    return {
      id,
      dimension: statement.dimension,
      dimensionName: coachDimensionFor(statement.dimension)?.name ?? statement.dimension,
      text: statement.text,
      raw,
      recoded: statement.reversed ? 6 - raw : raw,
      reversed: statement.reversed,
    };
  });
}
