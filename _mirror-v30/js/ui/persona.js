/**
 * O’MIND : sélecteur de persona (pastille et menu « Changer de regard »).
 * Pastille + menu « Changer de regard ». Le menu est contrôlé par app.js
 * (clic, flèches, Échap, clic extérieur, focus rendu au déclencheur).
 */

import { icon } from './icons.js?v=30';
import { escapeHTML } from '../utils.js?v=30';

export const PERSONAS = [
  { key: 'thomas', name: 'Thomas', role: 'Coach, U17 football', label: 'Thomas, coach', initials: 'TD' },
  { key: 'aga', name: 'Aga', role: 'Préparatrice mentale', label: 'Aga, PM', initials: 'A' },
  { key: 'lea', name: 'Léa', role: 'Sportive, 400 m haies', label: 'Léa, sportive', initials: 'LD' },
  { key: 'malik', name: 'Malik', role: 'Sportif, basket', label: 'Malik, joueur', initials: 'MB' },
];

let personaInstances = 0;

/**
 * @param {object} options
 * @param {string|null} options.current  clé du persona actif (thomas, aga, lea, malik)
 * @param {string} [options.fallbackLabel]  libellé affiché si aucun persona ne correspond (ex. Julien, coach)
 * @param {string} [options.fallbackInitials]
 */
export function personaSwitcher({ current = null, fallbackLabel = '', fallbackInitials = '' } = {}) {
  const active = PERSONAS.find((persona) => persona.key === current) ?? null;
  const label = active?.label ?? fallbackLabel;
  const initials = active?.initials ?? fallbackInitials;
  personaInstances += 1;
  const menuId = `persona-menu-${personaInstances}`;
  const config = window.OMIND_CONFIG ?? {};
  const siteUrl = config.siteUrl ?? 'https://www.optima-mind.com';

  return `<div class="persona" data-persona>
    <button class="persona__button" type="button" data-persona-toggle aria-haspopup="menu" aria-expanded="false" aria-controls="${menuId}">
      <span class="persona__avatar" aria-hidden="true">${escapeHTML(initials)}</span>
      <span class="persona__copy">
        <span class="persona__eyebrow">Vous êtes</span>
        <span class="persona__name">${escapeHTML(label)}</span>
      </span>
      <span class="persona__chevron" aria-hidden="true">${icon('chevronDown', { size: 16 })}</span>
    </button>
    <div class="persona__menu" id="${menuId}" role="menu" aria-label="Changer de regard" hidden>
      <p class="persona__title">Changer de regard</p>
      <ul class="persona__list">
        ${PERSONAS.map(
          (persona) => `<li role="none">
            <button class="persona__item ${persona.key === current ? 'is-active' : ''}" type="button" role="menuitem" data-persona-option="${persona.key}" ${persona.key === current ? 'aria-current="true"' : ''}>
              <span class="persona__item-avatar" aria-hidden="true">${persona.initials}</span>
              <span class="persona__item-copy"><strong>${persona.name}</strong><small>${persona.role}</small></span>
              ${persona.key === current ? '<span class="persona__actif">Actif</span>' : ''}
            </button>
          </li>`,
        ).join('')}
      </ul>
      <div class="persona__sep" role="separator"></div>
      <a class="persona__all" role="menuitem" href="#/accueil" data-persona-all>${icon('home', { size: 17 })} Choisir un espace</a>
      <button class="persona__all" type="button" role="menuitem" data-action="reset-demo">${icon('reset', { size: 17 })} Réinitialiser la démo</button>
      <a class="persona__all" role="menuitem" href="${siteUrl}" target="_blank" rel="noopener noreferrer">${icon('external', { size: 17 })} optima-mind.com</a>
    </div>
  </div>`;
}
