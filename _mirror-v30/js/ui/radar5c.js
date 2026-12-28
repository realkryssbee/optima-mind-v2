/**
 * O'MIND Coach — radar 5C.
 * 5 axes, échelle 1 à 5. Une dimension sans score n'a pas de point et porte
 * une mention sous le radar. Le radar est décoratif pour la lecteur d'écran :
 * un tableau équivalent lisible est fourni.
 */

import { COACH5C_DIMENSIONS } from '../coach5c-content.js?v=30';
import { formatScore5c } from '../scoring-5c.js?v=30';

const SHORT = {
  COMC: 'Communication',
  COHC: 'Cohérence',
  CLIM: 'Climat',
  COND: 'Conduite',
  CONS: 'Conscience',
};

const START_ANGLE = -Math.PI / 2;
const STEP = (Math.PI * 2) / 5;
const CENTER = { x: 150, y: 150 };
const RADIUS = 92;

function pointFor(index, value) {
  const angle = START_ANGLE + STEP * index;
  const distance = (value / 5) * RADIUS;
  return {
    x: CENTER.x + Math.cos(angle) * distance,
    y: CENTER.y + Math.sin(angle) * distance,
  };
}

function labelPositions(index) {
  const angle = START_ANGLE + STEP * index;
  const distance = RADIUS + 26;
  const x = CENTER.x + Math.cos(angle) * distance;
  const y = CENTER.y + Math.sin(angle) * distance;
  const anchor = Math.abs(Math.cos(angle)) < 0.2 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end';
  return { x, y, anchor };
}

/**
 * @param {object} options
 * @param {{score:number|null}[]} options.current scores dans l'ordre des dimensions
 * @param {{score:number|null}[]|null} options.previous bilan précédent
 */
export function radar5c({ current, previous = null }) {
  const dims = COACH5C_DIMENSIONS;
  const hasValue = (entry) => entry && entry.score != null;
  const allCurrent = dims.every((_, i) => hasValue(current[i]));

  const rings = [1, 2, 3, 4, 5]
    .map((ring) => {
      const points = dims
        .map((_, index) => {
          const p = pointFor(index, ring);
          return `${p.x},${p.y}`;
        })
        .join(' ');
      return `<polygon class="radar5c__ring" points="${points}" />`;
    })
    .join('');

  const axes = dims
    .map((_, index) => {
      const outer = pointFor(index, 5);
      return `<line class="radar5c__axis" x1="${CENTER.x}" y1="${CENTER.y}" x2="${outer.x}" y2="${outer.y}" />`;
    })
    .join('');

  const labels = dims
    .map((dimension, index) => {
      const pos = labelPositions(index);
      const entry = current[index];
      const value = entry && entry.score != null ? formatScore5c(entry.score) : '—';
      return `<text class="radar5c__label" x="${pos.x}" y="${pos.y}" text-anchor="${pos.anchor}">${SHORT[dimension.key] ?? dimension.name}</text>
        <text class="radar5c__value" x="${pos.x}" y="${pos.y + 24}" text-anchor="${pos.anchor}">${value}</text>`;
    })
    .join('');

  const shaped = (entries, className) => {
    const available = entries
      .map((entry, index) => ({ entry, index }))
      .filter(({ entry }) => hasValue(entry));
    if (available.length < 2) return '';
    const points = entries.map((entry, index) => (hasValue(entry) ? pointFor(index, entry.score) : null));
    const segments = [];
    let buffer = [];
    for (const point of points) {
      if (point) buffer.push(point);
      else if (buffer.length) {
        segments.push(buffer);
        buffer = [];
      }
    }
    if (buffer.length) segments.push(buffer);

    return segments
      .map((segment) => {
        const coords = segment.map((p) => `${p.x},${p.y}`).join(' ');
        if (segment.length === 1) {
          return `<circle class="${className}__dot" cx="${segment[0].x}" cy="${segment[0].y}" r="3" />`;
        }
        return segment.length === dims.length
          ? `<polygon class="${className}" points="${coords}" />`
          : `<polyline class="${className} ${className}--open" points="${coords}" />`;
      })
      .join('');
  };

  const dots = current
    .map((entry, index) => {
      if (!hasValue(entry)) return '';
      const p = pointFor(index, entry.score);
      return `<circle class="radar5c__dot" cx="${p.x}" cy="${p.y}" r="3.6" />`;
    })
    .join('');

  const previousLayer = previous
    ? `${shaped(previous, 'radar5c__previous')}${previous
        .map((entry, index) => {
          if (!hasValue(entry)) return '';
          const p = pointFor(index, entry.score);
          return `<circle class="radar5c__previous-dot" cx="${p.x}" cy="${p.y}" r="2.6" />`;
        })
        .join('')}`
    : '';

  const summary = dims
    .map((dimension, index) => {
      const entry = current[index];
      return `${dimension.name} ${entry && entry.score != null ? formatScore5c(entry.score) : 'non calculé'}`;
    })
    .join(', ');

  const missing = dims.filter((_, index) => !hasValue(current[index]));

  const table = `<table class="sr-only">
    <caption>Profil 5C : scores par dimension</caption>
    <thead><tr><th scope="col">Dimension</th><th scope="col">Score</th>${previous ? '<th scope="col">Bilan précédent</th>' : ''}</tr></thead>
    <tbody>
      ${dims
        .map((dimension, index) => {
          const entry = current[index];
          const before = previous?.[index];
          return `<tr><th scope="row">${dimension.name}</th><td>${entry && entry.score != null ? `${formatScore5c(entry.score)} sur 5` : 'non calculé'}</td>${previous ? `<td>${before && before.score != null ? formatScore5c(before.score) : 'non calculé'}</td>` : ''}</tr>`;
        })
        .join('')}
    </tbody>
  </table>`;

  return `<figure class="radar5c ${allCurrent ? 'radar5c--complete' : 'radar5c--incomplete'}">
    <svg viewBox="-120 0 540 300" role="img" aria-label="Radar du profil 5C : ${summary}">
      <title>Radar du profil 5C</title>
      ${rings}
      ${axes}
      ${previousLayer}
      ${shaped(current, 'radar5c__shape')}
      ${dots}
      ${labels}
    </svg>
    ${table}
    ${
      missing.length
        ? `<p class="radar5c__missing">${missing
            .map((dimension) => `${dimension.name} : score non calculé`)
            .join(', ')}</p>`
        : ''
    }
  </figure>`;
}
