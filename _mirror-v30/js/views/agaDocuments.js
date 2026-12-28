/**
 * O’MIND, espace Aga : Documents.
 * Liste des documents générés et écran « Préparer un document » (aperçu A4 en direct).
 */

import { escapeHTML, formatDate } from '../utils.js?v=30';
import { icon } from '../ui/icons.js?v=30';
import { pageHead, shell } from './coach.js?v=30';
import { store } from '../store.js?v=30';
import { AGA_DOCUMENT_BLOCKS, AGA_TEMPLATES } from '../aga-data.js?v=30';
import { coachName, documentPageHtml, docTitle, printDocument } from '../ui/agaDoc.js?v=30';

function statusText(doc) {
  if (doc.openedAt) return `Ouvert le ${formatDate(doc.openedAt, { day: 'numeric', month: 'long' })}`;
  if (doc.sentAt) return `Envoyé le ${formatDate(doc.sentAt, { day: 'numeric', month: 'long' })}`;
  return 'Non envoyé';
}

export function agaDocumentsView() {
  const docs = [...store.aga().documents].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const content = `<div class="agapage">
    ${pageHead({
      eyebrow: `Documents, ${docs.length}`,
      title: 'Mes documents',
      subtitle: 'Les synthèses et plans préparés pour vos coachs. Vous voyez quand ils les ont ouverts.',
      action: `<a class="btn btn--primary" href="#/coach/documents/nouveau">${icon('plus', { size: 18 })} Préparer un document</a>`,
    })}
    <section class="card card--flush doc-table-wrap">
      ${
        docs.length
          ? `<div class="doc-table-scroll">
              <table class="aga-table">
                <thead><tr><th scope="col">Titre</th><th scope="col">Coach</th><th scope="col">Préparé le</th><th scope="col">Statut</th></tr></thead>
                <tbody>
                  ${docs
                    .map(
                      (doc) => `<tr>
                        <td><a class="aga-table__link" href="#/coach/documents/${doc.id}">${escapeHTML(docTitle(doc))}</a></td>
                        <td>${escapeHTML(coachName(doc.coachId))}</td>
                        <td>${formatDate(doc.createdAt, { day: 'numeric', month: 'long', year: 'numeric' })}</td>
                        <td><span class="doc-status ${doc.openedAt ? 'is-opened' : doc.sentAt ? 'is-sent' : ''}">${statusText(doc)}</span></td>
                      </tr>`,
                    )
                    .join('')}
                </tbody>
              </table>
            </div>`
          : `<div class="empty empty--light"><p class="empty__title">Aucun document préparé pour l’instant.</p></div>`
      }
    </section>
  </div>`;
  return shell({ active: 'documents', content });
}

function previewDoc(ui) {
  const forCoach = ui.forCoach ?? 'thomas';
  const blocks = Object.entries(ui.blocks ?? {})
    .filter(([, on]) => on)
    .map(([key]) => key);
  return {
    template: ui.template ?? 'synthese',
    coachId: forCoach,
    blocks,
    note: ui.note ?? '',
    createdAt: new Date().toISOString(),
  };
}

export function agaDocumentPrepareView({ docId = '' } = {}) {
  const existing = docId ? store.agaDocument(docId) : null;
  const ui = store.agaUi();
  if (existing) {
    store.setAgaUi({ template: existing.template, forCoach: existing.coachId, blocks: Object.fromEntries(['profil', 'forces', 'pistes', 'objectif', 'journal', 'ressources'].map((key) => [key, (existing.blocks ?? []).includes(key)])), note: existing.note ?? '' });
  }
  const state = store.agaUi();
  const template = state.template ?? 'synthese';
  const forCoach = state.forCoach ?? 'thomas';
  const blocksState = state.blocks ?? {};
  const note = state.note ?? '';
  const coaches = store.coach5cList();
  const coach = store.coach5cById(forCoach);
  const firstName = escapeHTML(coach?.profile.firstName ?? 'le coach');
  const doc = previewDoc(state);

  const content = `<div class="agapage docpage">
    <header class="agapage-head">
      <div class="agapage-head__copy">
        <p class="agapage-eyebrow">Documents</p>
        <h1 class="agapage-title" id="view-title">Préparer un document</h1>
        <p class="agapage-sub">Une synthèse claire à remettre au coach après un échange. Vos notes privées n’y figurent jamais.</p>
      </div>
      <div class="agapage-actions">
        <button class="btn btn--outline" type="button" data-action="doc-print">${icon('download', { size: 18 })} Télécharger le PDF</button>
        <button class="btn btn--primary" type="button" data-action="doc-send">${icon('send', { size: 18 })} Envoyer à ${firstName}</button>
      </div>
    </header>

    <div class="doc-layout">
      <div class="doc-form card">
        <fieldset class="doc-field">
          <legend>Modèle</legend>
          <div class="doc-chips">
            ${AGA_TEMPLATES.map(
              (item) => `<button class="doc-chip ${template === item.key ? 'is-active' : ''}" type="button" data-action="doc-template" data-template="${item.key}" aria-pressed="${template === item.key}">${item.label}</button>`,
            ).join('')}
          </div>
        </fieldset>

        <label class="doc-field">
          <span class="doc-field__label">Pour</span>
          <select class="field__input" data-action="doc-for" aria-label="Coach destinataire">
            ${coaches.map((row) => `<option value="${row.profile.id}" ${row.profile.id === forCoach ? 'selected' : ''}>${escapeHTML(row.profile.name)}${row.objective ? '' : ' (bilan à venir)'}</option>`).join('')}
          </select>
          <span class="doc-field__hint">Échange avec ${firstName}, ${formatDate(new Date().toISOString(), { day: 'numeric', month: 'long' })}.</span>
        </label>

        <fieldset class="doc-field">
          <legend>Contenu</legend>
          <div class="doc-checks">
            ${AGA_DOCUMENT_BLOCKS.map(
              (block) => `<label class="doc-check">
                <input type="checkbox" data-action="doc-block" data-block="${block.key}" ${blocksState[block.key] ? 'checked' : ''}>
                <span><strong>${escapeHTML(block.label.replace('{prénom}', coach?.profile.firstName ?? 'le coach'))}</strong><small>${escapeHTML(block.help.replace('{prénom}', coach?.profile.firstName ?? 'le coach'))}</small></span>
              </label>`,
            ).join('')}
            <label class="doc-check doc-check--locked">
              <input type="checkbox" disabled aria-describedby="doc-private-note">
              <span><strong>Vos notes privées</strong><small id="doc-private-note">Jamais incluses dans un document envoyé</small></span>
            </label>
          </div>
        </fieldset>

        <label class="doc-field">
          <span class="doc-field__label">Votre mot</span>
          <textarea class="field__input field__input--area" rows="4" data-doc-note placeholder="Quelques mots pour ${firstName}">${escapeHTML(note)}</textarea>
        </label>
      </div>

      <div class="doc-preview-wrap">
        <div class="doc-preview-head"><span>Aperçu, page 1 sur 1</span><span>A4, aux couleurs d’Optima Mind</span></div>
        <div class="doc-preview">${documentPageHtml({ doc })}</div>
      </div>
    </div>
  </div>`;

  return { html: shell({ active: 'documents', content }), preview: doc };
}

/** Aperçu en lecture seule d’un document (depuis un message ou la liste). */
export function agaDocumentReadView({ docId = '' } = {}) {
  const doc = store.agaDocument(docId);
  if (!doc) return null;
  const displayDoc = { ...doc, createdAt: doc.createdAt };
  const content = `<div class="agapage docpage">
    <header class="agapage-head">
      <div class="agapage-head__copy">
        <p class="agapage-eyebrow"><a class="text-link text-link--small" href="#/coach/documents">${icon('back', { size: 15 })} Documents</a></p>
        <h1 class="agapage-title" id="view-title">${escapeHTML(docTitle(doc))}</h1>
        <p class="agapage-sub">${escapeHTML(coachName(doc.coachId))}, ${formatDate(doc.createdAt, { day: 'numeric', month: 'long' })}. ${statusText(doc)}.</p>
      </div>
      <div class="agapage-actions">
        <button class="btn btn--outline" type="button" data-action="doc-print" data-doc="${doc.id}">${icon('download', { size: 18 })} Télécharger le PDF</button>
        ${doc.sentAt ? '' : `<button class="btn btn--primary" type="button" data-action="doc-send-existing" data-doc="${doc.id}">${icon('send', { size: 18 })} Envoyer à ${escapeHTML(store.coach5cById(doc.coachId)?.profile.firstName ?? 'ce coach')}</button>`}
      </div>
    </header>
    <div class="doc-preview-wrap doc-preview-wrap--read">
      <div class="doc-preview">${documentPageHtml({ doc: displayDoc })}</div>
    </div>
  </div>`;
  return shell({ active: 'documents', content });
}

export { printDocument, previewDoc };
