/**
 * O'MIND Coach — calcul du bilan 5C.
 *
 * Règles (cahier des charges, §6) :
 *  - score d'une dimension = moyenne des réponses valides (1 à 5), sans inversion ;
 *  - N/A exclu du numérateur ET du dénominateur ; N/A ≠ non répondu ≠ 0 ;
 *  - seuil : au moins 80 % de réponses valides par dimension (5/6 ou 4/5) ;
 *  - sous le seuil : pas de score, message dédié ;
 *  - niveaux calculés sur la moyenne NON arrondie ;
 *  - aucun score global, aucune comparaison entre entraîneurs.
 */

import { COACH5C_DIMENSIONS, COACH5C_ITEMS } from './coach5c-content.js?v=30';

export const COACH5C_VERSION = '5C-v1.0';

export const COACH5C_SCALE = [
  { value: 1, label: 'Jamais' },
  { value: 2, label: 'Rarement' },
  { value: 3, label: 'Parfois' },
  { value: 4, label: 'Souvent' },
  { value: 5, label: 'Toujours ou presque toujours' },
];

export const COACH5C_NA = 'na';

export const COACH5C_LEVEL_INFO = {
  developper: {
    key: 'developper',
    label: 'Pratiques à développer',
    short: 'À développer',
    tone: 'warn',
    range: '1,0 – <2,0',
  },
  renforcer: {
    key: 'renforcer',
    label: 'Pratiques à renforcer',
    short: 'À renforcer',
    tone: 'info',
    range: '2,0 – <3,0',
  },
  consolider: {
    key: 'consolider',
    label: 'Pratiques à consolider',
    short: 'À consolider',
    tone: 'ice',
    range: '3,0 – <4,0',
  },
  integre: {
    key: 'integre',
    label: 'Pratiques bien intégrées',
    short: 'Bien intégrées',
    tone: 'success',
    range: '4,0 – 5,0',
  },
};

export const COACH5C_INSUFFICIENT =
  'Données insuffisantes pour calculer le score de cette dimension.';

const ITEMS_BY_DIMENSION = COACH5C_DIMENSIONS.reduce((acc, dimension) => {
  acc[dimension.key] = COACH5C_ITEMS.filter((item) => item.dimension === dimension.key);
  return acc;
}, {});

export function itemsOfDimension(code) {
  return ITEMS_BY_DIMENSION[code] ?? [];
}

export function getItem(id) {
  return COACH5C_ITEMS.find((item) => item.id === id) ?? null;
}

export function levelForScore(score) {
  if (score == null) return null;
  if (score < 2) return COACH5C_LEVEL_INFO.developper;
  if (score < 3) return COACH5C_LEVEL_INFO.renforcer;
  if (score < 4) return COACH5C_LEVEL_INFO.consolider;
  return COACH5C_LEVEL_INFO.integre;
}

/** Affiche une décimale avec virgule : 3,8 — jamais de pourcentage. */
export function formatScore5c(value) {
  if (value == null || Number.isNaN(value)) return '—';
  return value.toFixed(1).replace('.', ',');
}

export function minimumValidResponses(total) {
  return Math.ceil(total * 0.8);
}

function responseStatus(value) {
  if (value === COACH5C_NA) return 'na';
  if (value == null) return 'unanswered';
  return 'valid';
}

/**
 * Calcule la synthèse d'un questionnaire à partir des réponses par itemId.
 * @param {Record<string, number|'na'|null>} responses
 */
export function computeAssessment5c(responses = {}) {
  const dimensions = {};
  const items = [];

  for (const dimension of COACH5C_DIMENSIONS) {
    const dimensionItems = itemsOfDimension(dimension.key);
    let sum = 0;
    let valid = 0;
    let na = 0;
    let unanswered = 0;

    for (const item of dimensionItems) {
      const value = responses[item.id];
      const status = responseStatus(value);
      if (status === 'valid') {
        sum += value;
        valid += 1;
      } else if (status === 'na') {
        na += 1;
      } else {
        unanswered += 1;
      }
      items.push({
        itemId: item.id,
        dimension: dimension.code,
        value: status === 'valid' ? value : null,
        status,
      });
    }

    const minimum = minimumValidResponses(dimensionItems.length);
    const sufficient = valid >= minimum;
    // Aucun arrondi intermédiaire : on conserve la moyenne exacte.
    const score = sufficient && valid > 0 ? sum / valid : null;

    dimensions[dimension.key] = {
      code: dimension.code,
      key: dimension.key,
      name: dimension.name,
      score,
      level: levelForScore(score),
      sufficient,
      valid,
      na,
      unanswered,
      total: dimensionItems.length,
      minimum,
      message: sufficient ? null : COACH5C_INSUFFICIENT,
    };
  }

  return { dimensions, items, computedAt: new Date().toISOString() };
}

/**
 * Points forts (max 3, réponses 4-5) et axes (max 2, réponses 1-2).
 * Départage stable par identifiant. Règle proposée, à valider par Aga.
 */
export function strengthsAndAxes(responses = {}, { maxStrengths = 3, maxAxes = 2 } = {}) {
  const scored = COACH5C_ITEMS.map((item) => {
    const value = responses[item.id];
    return { item, value: typeof value === 'number' ? value : null };
  });

  const strengths = scored
    .filter((row) => row.value != null && row.value >= 4)
    .sort((a, b) => (a.item.id < b.item.id ? -1 : a.item.id > b.item.id ? 1 : 0))
    .slice(0, maxStrengths);

  const axes = scored
    .filter((row) => row.value != null && row.value <= 2)
    .sort((a, b) => (a.item.id < b.item.id ? -1 : a.item.id > b.item.id ? 1 : 0))
    .slice(0, maxAxes);

  return { strengths, axes };
}

/** Niveaux par dimension, sans score global. */
export function orderedDimensions(assessment) {
  return COACH5C_DIMENSIONS.map((dimension) => ({
    dimension,
    ...assessment.dimensions[dimension.key],
  }));
}

/** Interprétation individuelle d'une réponse : point fort, à renforcer ou axe. */
export function interpretationFor(item, value) {
  if (value == null || value === COACH5C_NA) return null;
  if (value >= 4) return { key: 'fort', label: 'Point fort', text: item.fort };
  if (value === 3) return { key: 'renforcer', label: 'Pratique à renforcer', text: item.renforcer };
  return { key: 'axe', label: 'Axe de développement', text: item.axe };
}

/** Écart entre deux bilans, par dimension (null si l'un des deux manque). */
export function deltaByDimension(current, previous) {
  const out = {};
  for (const dimension of COACH5C_DIMENSIONS) {
    const now = current?.dimensions?.[dimension.key]?.score ?? null;
    const before = previous?.dimensions?.[dimension.key]?.score ?? null;
    out[dimension.code] = now != null && before != null ? now - before : null;
  }
  return out;
}
