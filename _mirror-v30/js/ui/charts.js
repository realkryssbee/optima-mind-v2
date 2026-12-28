import { formatScore } from '../scoring.js?v=30';
import { formatDate } from '../utils.js?v=30';

const PERIODS = [7, 14, 30];
let currentPeriod = 14;

export function getChartPeriod() {
  return currentPeriod;
}

export function setChartPeriod(value) {
  const period = Number(value);
  if (PERIODS.includes(period)) currentPeriod = period;
  return currentPeriod;
}

/* Trois tons de bleu, du plus foncé au plus clair : la lecture reste sobre,
   les courbes sont fines et pleines (plus de tirets ni de marqueurs). */
const SERIES = [
  { key: 'sleep', label: 'Sommeil', color: '#0B2141' },
  { key: 'energy', label: 'Énergie', color: '#174CE0' },
  { key: 'mood', label: 'Humeur', color: '#3FA9D6' },
];

function average(rows, key) {
  if (!rows.length) return 0;
  return rows.reduce((sum, row) => sum + Number(row[key] ?? 0), 0) / rows.length;
}

function xFor(index, count, left, width) {
  return count <= 1 ? left + width / 2 : left + (index / (count - 1)) * width;
}

function yFor(value, top, height) {
  return top + (1 - (value - 1) / 9) * height;
}

/**
 * Courbe lissée sans dépassement : les tangentes suivent une moyenne
 * harmonique des pentes voisines (méthode de Fritsch-Carlson). Une ligne
 * passe ainsi par tous les points sans jamais inventer de pic.
 */
function smoothPath(rows, key, count, left, plotWidth, top, plotHeight) {
  const points = rows.map((row, index) => ({
    x: xFor(index, count, left, plotWidth),
    y: yFor(Number(row[key] ?? 1), top, plotHeight),
  }));
  if (!points.length) return '';
  if (points.length === 1) return `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;

  const gaps = points.slice(1).map((point, index) => point.x - points[index].x);
  const slopes = points.slice(1).map((point, index) => (point.y - points[index].y) / gaps[index]);
  const tangents = points.map((_, index) => {
    if (index === 0) return slopes[0];
    if (index === points.length - 1) return slopes[slopes.length - 1];
    const before = slopes[index - 1];
    const after = slopes[index];
    if (before * after <= 0) return 0;
    const h0 = gaps[index - 1];
    const h1 = gaps[index];
    const w1 = 2 * h1 + h0;
    const w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / before + w2 / after);
  });

  let path = `M${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const from = points[index];
    const to = points[index + 1];
    const gap = to.x - from.x;
    const c1x = from.x + gap / 3;
    const c1y = from.y + (tangents[index] * gap) / 3;
    const c2x = to.x - gap / 3;
    const c2y = to.y - (tangents[index + 1] * gap) / 3;
    path += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
  }
  return path;
}

function legendMark(color) {
  return `<svg class="chart-legend__mark" viewBox="0 0 24 8" aria-hidden="true" focusable="false">
    <line x1="1" y1="4" x2="23" y2="4" stroke="${color}" stroke-width="1.5" stroke-linecap="round" />
  </svg>`;
}

function seriesAverages(rows) {
  return SERIES.map((series) => {
    const value = average(rows, series.key);
    return {
      ...series,
      average: value,
      text: `${series.label} ${formatScore(value)}/10`,
    };
  });
}

function accessibleTable(rows) {
  return `<table class="sr-only">
    <caption>Valeurs du suivi sur la période affichée</caption>
    <thead><tr><th>Date</th><th>Sommeil</th><th>Énergie</th><th>Humeur</th></tr></thead>
    <tbody>${rows
      .map(
        (row) =>
          `<tr><td>${formatDate(row.date)}</td><td>${row.sleep}</td><td>${row.energy}</td><td>${row.mood}</td></tr>`,
      )
      .join('')}</tbody>
  </table>`;
}

/**
 * Graphique SVG des trois mesures, une ligne par mesure, avec période 7/14/30.
 * Courbes fines et lissées, sans marqueurs, grille discrète. Tout est dessiné en SVG.
 */
export function checkinChart(checkins, { focus = null } = {}) {
  const rows = [...checkins]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-currentPeriod);
  const count = rows.length;
  const width = 340;
  const height = 206;
  const left = 26;
  const right = 14;
  const top = 22;
  const bottom = 28;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;
  const averages = seriesAverages(rows);
  const summary = averages.map((item) => `${item.text.replace('/10', ' sur 10')}`).join(', ');
  const focusStart = focus === 'alert' && count ? Math.max(0, count - 5) : null;

  const grids = [1, 5, 10]
    .map((value) => {
      const y = yFor(value, top, plotHeight);
      return `<line x1="${left}" y1="${y}" x2="${width - right}" y2="${y}" class="chart-grid" />
        <text x="${left - 8}" y="${y + 3}" class="chart-axis" text-anchor="end">${value}</text>`;
    })
    .join('');

  const ticks = [...new Set([0, Math.floor((count - 1) / 2), count - 1].filter((index) => index >= 0))];
  const xLabels = ticks
    .map((index) => {
      const x = xFor(index, count, left, plotWidth);
      const label = formatDate(rows[index].date, { day: 'numeric', month: 'short' });
      return `<text x="${x}" y="${height - 8}" class="chart-axis" text-anchor="${index === 0 ? 'start' : index === count - 1 ? 'end' : 'middle'}">${label}</text>`;
    })
    .join('');

  const focusX = focusStart != null ? xFor(focusStart, count, left, plotWidth) : null;
  const focusBand = focusX != null
    ? `<rect x="${focusX}" y="${top - 4}" width="${width - right - focusX}" height="${plotHeight + 8}" class="chart-focus" />
      <line x1="${focusX}" y1="${top - 4}" x2="${focusX}" y2="${top + plotHeight + 4}" class="chart-focus-line" />
      <text x="${focusX + 6}" y="${top + 9}" class="chart-focus-label">5 derniers jours</text>`
    : '';

  const paths = SERIES.map(
    (series) =>
      `<path d="${smoothPath(rows, series.key, count, left, plotWidth, top, plotHeight)}" fill="none" stroke="${series.color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />`,
  ).join('');

  /* Un seul point par courbe : la dernière valeur, pour ancrer « aujourd'hui ». */
  const todayDots = SERIES.map((series) => {
    const x = xFor(count - 1, count, left, plotWidth);
    const y = yFor(Number(rows[count - 1][series.key] ?? 1), top, plotHeight);
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#ffffff" stroke="${series.color}" stroke-width="1.8" />`;
  }).join('');

  return `<div class="chart-panel" data-chart="checkins">
    <div class="chart-periods" role="group" aria-label="Période du suivi">
      ${PERIODS.map(
        (period) =>
          `<button class="chart-period ${currentPeriod === period ? 'is-active' : ''}" type="button" data-action="chart-period" data-period="${period}" aria-pressed="${currentPeriod === period}">${period} j</button>`,
      ).join('')}
    </div>
    ${
      count
        ? `<div class="chart-graphic">
            <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Suivi sur ${count} jours : ${summary}. ${focus === 'alert' ? 'Les cinq derniers jours sont mis en évidence.' : ''}">
              <title>Suivi du sommeil, de l’énergie et de l’humeur sur ${count} jours</title>
              ${grids}
              ${focusBand}
              ${paths}
              ${todayDots}
              ${xLabels}
            </svg>
          </div>`
        : `<div class="chart-empty">Pas encore assez de bilans pour afficher la courbe.</div>`
    }
    <div class="chart-legend" aria-label="Légende du graphique">
      ${SERIES.map((series) => `<span class="chart-legend__item">${legendMark(series.color)}${series.label}</span>`).join('')}
    </div>
    <p class="chart-averages">${averages.map((item) => `<span>${item.label} <strong>${formatScore(item.average)}/10</strong></span>`).join('<span class="chart-averages__sep" aria-hidden="true">,</span>')}</p>
    ${focus === 'alert' ? `<p class="chart-focus-note">La période mise en évidence correspond aux 5 derniers jours comparés aux habitudes du sportif.</p>` : ''}
    ${accessibleTable(rows)}
    <p class="chart-note">Données fictives, utilisées pour illustrer le suivi.</p>
  </div>`;
}

export function alertSparkline(checkins, measure = 'energy', days = 14) {
  const rows = [...checkins].sort((a, b) => a.date.localeCompare(b.date)).slice(-days);
  if (rows.length < 2) return '';
  const width = 120;
  const height = 38;
  const pad = 4;
  const points = rows
    .map((row, index) => {
      const x = pad + (index / (rows.length - 1)) * (width - pad * 2);
      const y = pad + (1 - (Number(row[measure] ?? 1) - 1) / 9) * (height - pad * 2);
      return `${x},${y}`;
    })
    .join(' ');
  return `<svg class="alert-spark" viewBox="0 0 ${width} ${height}" aria-hidden="true" focusable="false">
    <polyline points="${points}" fill="none" stroke="#B42318" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`;
}
