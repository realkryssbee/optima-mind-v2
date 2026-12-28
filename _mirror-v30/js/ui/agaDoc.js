/**
 * O’MIND : document A4 (aperçu écran et impression).
 * Le PDF est la page imprimable du navigateur (@page A4, 16 mm de marge).
 * Les QR codes sont des motifs de démonstration, sans encodeur réel.
 */

import { store } from '../store.js?v=30';
import { escapeHTML, formatDate } from '../utils.js?v=30';
import { radar5c } from './radar5c.js?v=30';
import { AGA_TEMPLATES } from '../aga-data.js?v=30';
import { fakeQr, typeLine } from './aga.js?v=30';
import { formatScore5c, getItem, orderedDimensions, strengthsAndAxes } from '../scoring-5c.js?v=30';
import { COACH5C_DIMENSIONS } from '../coach5c-content.js?v=30';

export function templateLabel(key) {
  return AGA_TEMPLATES.find((row) => row.key === key)?.label ?? 'Synthèse d’échange';
}

export function coachProfile(coachId) {
  return store.coach5cById(coachId)?.profile ?? null;
}

export function coachName(coachId) {
  return coachProfile(coachId)?.name ?? coachId;
}

function coachOf(coachId) {
  return store.coach5cById(coachId);
}

function assessments(coach) {
  return coach.assessments
    .filter((row) => row.status === 'completed')
    .sort((a, b) => a.date.localeCompare(b.date));
}

function longDate(doc) {
  return formatDate(doc.createdAt ?? new Date().toISOString(), { day: 'numeric', month: 'long', year: 'numeric' });
}

export function docTitle(doc) {
  const label = templateLabel(doc.template);
  if (doc.template === 'synthese') return `Synthèse de notre échange, ${formatDate(doc.createdAt ?? new Date().toISOString(), { day: 'numeric', month: 'long' })}`;
  return `${label}, ${formatDate(doc.createdAt ?? new Date().toISOString(), { day: 'numeric', month: 'long' })}`;
}

function blocksOf(doc) {
  return doc.blocks ?? [];
}

function blockProfil(coach, settings) {
  if (!settings.profil && !settings.forces) return '';
  const list = assessments(coach);
  if (!list.length) return '';
  const current = list[list.length - 1];
  const initial = list.length > 1 ? list[0] : null;
  const dims = orderedDimensions(current.result);
  const before = initial ? orderedDimensions(initial.result) : null;
  return `<section class="doc-block doc-block--profil">
    <div class="doc-radar">${radar5c({ current: dims, previous: before })}</div>
    <table class="doc-table">
      <tbody>
        ${COACH5C_DIMENSIONS.map((dimension, index) => {
          const now = dims[index]?.score;
          const was = before?.[index]?.score;
          const value = `${was != null ? formatScore5c(was) : '—'} puis ${now != null ? formatScore5c(now) : '—'}`;
          return `<tr><th scope="row">${escapeHTML(dimension.name)}</th><td>${value}</td></tr>`;
        }).join('')}
      </tbody>
    </table>
  </section>`;
}

function blockForces(coach) {
  const list = assessments(coach);
  if (!list.length) return '';
  const { strengths, axes } = strengthsAndAxes(list[list.length - 1].responses);
  return `<section class="doc-block"><h2>Forces et axes à travailler</h2>
    <p><strong>Forces :</strong> ${strengths.map(({ item }) => escapeHTML(item.title)).join(', ') || 'non renseignées'}.</p>
    <p><strong>Axes :</strong> ${axes.map(({ item }) => escapeHTML(item.title)).join(', ') || 'non renseignés'}.</p></section>`;
}

function blockPistes(coach) {
  const ids = coach.pistes?.itemIds ?? [];
  const titles = ids.map((id) => getItem(id)?.title).filter(Boolean);
  return `<section class="doc-block"><h2>Les pistes évoquées ensemble</h2>
    ${titles.length ? `<p>${titles.map((title) => escapeHTML(title)).join(', ')}.</p>` : '<p>Aucune piste n’a été envoyée pour l’instant.</p>'}</section>`;
}

function blockObjectif(coach) {
  const objective = coach.objective;
  const firstName = coach.profile.firstName;
  if (!objective) {
    return `<section class="doc-block"><h2>Ce que ${escapeHTML(firstName)} a choisi de travailler</h2>
      <p>Le point de travail n’a pas encore été choisi par ${escapeHTML(firstName)}.</p></section>`;
  }
  const actions = (objective.actions ?? []).map((action) => escapeHTML(String(action).replace(/\.$/, '')));
  return `<section class="doc-block"><h2>Ce que ${escapeHTML(firstName)} a choisi de travailler</h2>
    <p>${escapeHTML(objective.title)}.${objective.detail ? ` ${escapeHTML(objective.detail)}` : ''}</p>
    <p class="doc-small">Objectif choisi par ${escapeHTML(firstName)}, ses actions : ${actions.length ? actions.join(' ; ') : 'à préciser'}.</p></section>`;
}

function blockJournal(coach) {
  const entries = (coach.journal ?? []).filter((entry) => entry.shared).slice(-2);
  return `<section class="doc-block"><h2>Extraits du journal partagé</h2>
    ${entries.length
      ? `<ul class="doc-list">${entries
          .map((entry) => `<li><strong>${formatDate(entry.date, { day: 'numeric', month: 'long' })} :</strong> ${escapeHTML(entry.observations || entry.successes || '')}</li>`)
          .join('')}</ul>`
      : '<p>Aucune entrée partagée pour l’instant.</p>'}</section>`;
}

function blockRessources(coachId) {
  const shared = store.agaLibrary().filter((item) => (item.shares ?? []).some((share) => share.coachId === coachId)).slice(0, 2);
  const items = shared.length ? shared : store.agaLibrary().slice(0, 2);
  return `<section class="doc-block"><h2>Ressources conseillées</h2>
    <div class="doc-qrs">
      ${items
        .map(
          (item) => `<div class="doc-qr-row">${fakeQr(item.id)}<div><strong>${escapeHTML(item.title)}</strong><span>${escapeHTML(typeLine(item))}</span></div></div>`,
        )
        .join('')}
    </div>
    <p class="doc-small">QR de démonstration : ils pointent vers la fiche dans O’MIND.</p></section>`;
}

export function documentPageHtml({ doc, blocks: blocksOverride = null, note: noteOverride = null } = {}) {
  const coach = coachOf(doc.coachId);
  if (!coach) return '';
  const blocks = blocksOverride ?? blocksOf(doc);
  const note = noteOverride ?? doc.note ?? '';
  const settings = {
    profil: blocks.includes('profil'),
    forces: blocks.includes('forces'),
    pistes: blocks.includes('pistes'),
    objectif: blocks.includes('objectif'),
    journal: blocks.includes('journal'),
    ressources: blocks.includes('ressources'),
  };
  const profile = coach.profile;
  return `<article class="doc-page">
    <header class="doc-head">
      <div class="doc-brand"><span class="doc-wordmark">O’MIND</span><span class="doc-brand-sub">Optima Mind, Wavre</span></div>
      <span class="doc-rule"></span>
      <p class="doc-kicker">${escapeHTML(templateLabel(doc.template))}, ${longDate(doc)}</p>
      <h1 class="doc-title">${escapeHTML(coachName(doc.coachId))}</h1>
      <p class="doc-sub">${escapeHTML(profile.team ?? '')}${profile.club ? `, ${escapeHTML(profile.club)}` : ''}${profile.accompaniedSince ? `. Accompagné depuis ${escapeHTML(profile.accompaniedSince)}.` : '.'}</p>
    </header>
    ${note ? `<p class="doc-note">${escapeHTML(note)}</p>` : ''}
    ${settings.profil ? blockProfil(coach, settings) : ''}
    ${settings.forces ? blockForces(coach) : ''}
    ${settings.pistes ? blockPistes(coach) : ''}
    ${settings.objectif ? blockObjectif(coach) : ''}
    ${settings.journal ? blockJournal(coach) : ''}
    ${settings.ressources ? blockRessources(doc.coachId) : ''}
    <footer class="doc-foot">Document confidentiel, préparé par Agnieszka Orchowska pour ${escapeHTML(coachName(doc.coachId))}. Page 1 sur 1.</footer>
  </article>`;
}

const PRINT_STYLE = `
@page { size: A4; margin: 16mm; }
* { box-sizing: border-box; }
.sr-only { position: absolute !important; width: 1px !important; height: 1px !important; padding: 0 !important; margin: -1px !important; overflow: hidden !important; clip: rect(0, 0, 0, 0) !important; white-space: nowrap !important; border: 0 !important; }
body { margin: 0; font-family: Inter, Arial, sans-serif; color: #0B2141; background: #fff; font-size: 11pt; }
.doc-page { padding: 0; max-width: none; }
.doc-head { display: grid; gap: 4px; }
.doc-brand { display: flex; align-items: baseline; justify-content: space-between; }
.doc-wordmark { font-family: Archivo, 'Arial Narrow', sans-serif; font-style: italic; font-weight: 800; font-stretch: 74%; font-size: 22pt; letter-spacing: -0.01em; }
.doc-brand-sub { font-size: 8.5pt; color: #5A6880; }
.doc-rule { display: block; height: 2px; background: #3FA9D6; margin: 6px 0 10px; }
.doc-kicker { margin: 0; font-size: 9.5pt; color: #5A6880; }
.doc-title { margin: 2px 0 0; font-family: Archivo, 'Arial Narrow', sans-serif; font-style: italic; font-weight: 800; font-stretch: 74%; font-size: 24pt; line-height: 1; }
.doc-sub { margin: 2px 0 0; font-size: 9.5pt; color: #33445F; }
.doc-note { margin: 10px 0 0; font-size: 10pt; line-height: 1.5; }
.doc-block { margin-top: 14px; }
.doc-block h2 { margin: 0 0 4px; font-size: 11pt; }
.doc-block p { margin: 0 0 4px; font-size: 10pt; line-height: 1.5; }
.doc-small { font-size: 8.5pt; color: #5A6880; }
.doc-list { margin: 0; padding-left: 16px; font-size: 10pt; line-height: 1.5; }
.doc-block--profil { display: grid; grid-template-columns: 38mm 1fr; gap: 8mm; align-items: center; }
.doc-table { width: 100%; border-collapse: collapse; font-size: 9.5pt; }
.doc-table th { text-align: left; font-weight: 500; padding: 3px 0; }
.doc-table td { text-align: right; font-weight: 600; padding: 3px 0; white-space: nowrap; }
.doc-table tr + tr th, .doc-table tr + tr td { border-top: 1px solid #DCE4F0; }
.doc-qrs { display: grid; grid-template-columns: 1fr 1fr; gap: 6mm; margin-top: 4px; }
.doc-qr-row { display: flex; gap: 8px; align-items: center; border: 1px solid #DCE4F0; border-radius: 6px; padding: 6px; }
.doc-qr-row strong { display: block; font-size: 9pt; }
.doc-qr-row span { font-size: 8pt; color: #5A6880; }
.doc-qr { width: 52px; height: 52px; flex: none; }
.doc-foot { margin-top: 18px; padding-top: 6px; border-top: 1px solid #DCE4F0; font-size: 8pt; color: #5A6880; }
.radar5c { margin: 0; }
.radar5c svg { width: 100%; height: auto; overflow: visible; }
.doc-radar .radar5c svg { max-width: 36mm; }
.radar5c__ring { fill: none; stroke: #DCE4F0; stroke-width: 1; }
.radar5c__axis { stroke: #DCE4F0; stroke-width: 1; }
.radar5c__shape { fill: rgb(23 76 224 / 0.18); stroke: #174CE0; stroke-width: 2; stroke-linejoin: round; }
.radar5c__previous { fill: none; stroke: #0B2141; stroke-width: 1.6; stroke-dasharray: 5 4; }
.radar5c__dot { fill: #174CE0; }
.radar5c__previous-dot { fill: #0B2141; }
.radar5c__label { font-family: Inter, Arial, sans-serif; font-size: 13px; fill: #33445F; display: none; }
.radar5c__value { font-family: Archivo, 'Arial Narrow', sans-serif; font-style: italic; font-weight: 800; font-stretch: 80%; font-size: 13px; fill: #0B2141; display: none; }
.radar5c__missing { font-size: 8pt; color: #8A5200; }
`;

function slug(text) {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function documentFileBase(doc) {
  const prefixes = { synthese: 'Synthese', bilan: 'Bilan-5C', plan: 'Plan-action', fiche: 'Fiche-ressource' };
  const date = String(doc.createdAt ?? new Date().toISOString()).slice(0, 10);
  return `${prefixes[doc.template] ?? 'Document'}-${slug(coachName(doc.coachId))}-${date}`;
}

export function printDocumentHtml({ doc, blocks = null, note = null } = {}) {
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${escapeHTML(`${documentFileBase(doc)}.pdf`)}</title><style>${PRINT_STYLE}</style></head><body>${documentPageHtml({ doc, blocks, note })}</body></html>`;
}

/** Ouvre la fenêtre d’impression du navigateur, avec le seul document A4. */
export function printDocument(options) {
  const html = printDocumentHtml(options);
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.position = 'fixed';
  frame.style.right = '0';
  frame.style.bottom = '0';
  frame.style.width = '0';
  frame.style.height = '0';
  frame.style.border = '0';
  document.body.appendChild(frame);
  const document_ = frame.contentWindow.document;
  document_.open();
  document_.write(html);
  document_.close();
  const run = () => {
    try {
      frame.contentWindow.focus();
      frame.contentWindow.print();
    } catch {
      /* ignore */
    }
    setTimeout(() => frame.remove(), 60000);
  };
  if (document_.readyState === 'complete') setTimeout(run, 120);
  else frame.addEventListener('load', () => setTimeout(run, 120), { once: true });
}
