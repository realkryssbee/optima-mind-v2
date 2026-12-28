/**
 * O’MIND, accueil : héros clair en deux colonnes, choix de l’espace.
 * Quatre entrées : Léa et Malik (joueur), Thomas (coach), Aga (préparation mentale).
 * Entrer dans un espace sélectionne le persona dans le store, comme partout ailleurs.
 */

import { escapeHTML } from '../utils.js?v=30';
import { icon } from '../ui/icons.js?v=30';

function playerButton(athlete) {
  return `<a class="home-person" href="#/${athlete.id === 'malik' ? 'profil' : 'aujourdhui'}" data-action="enter-space" data-persona="${athlete.id}">
    <span class="home-person__ini" aria-hidden="true">${escapeHTML(athlete.initials)}</span><span class="sr-only">Entrer en tant que </span>${escapeHTML(athlete.firstName)}
  </a>`;
}

function meter(label, value) {
  return `<div class="home-meter"><span>${label}</span><span class="home-meter__track"><span style="width:${value * 10}%"></span></span><b>${value}</b></div>`;
}

export function landingView({ state }) {
  const config = window.OMIND_CONFIG ?? {};
  const siteUrl = config.siteUrl ?? 'https://www.optima-mind.com';
  const lea = state.athletes.lea;
  const malik = state.athletes.malik;
  const thomas = state.coach5c?.coaches?.thomas?.profile;

  return `<div class="home">
    <div class="home-wrap">
      <header class="home-top">
        <a class="home-brand" href="#/accueil" aria-label="O’MIND par Optima Mind">
          <img class="home-brand__logo" src="assets/img/om-logo-mark.webp" alt="" width="30" height="29">
          <span class="home-brand__mark">O’MIND</span>
          <span class="home-brand__sub">par Optima Mind</span>
        </a>
        <nav class="home-nav" aria-label="Navigation principale">
          <button class="home-nav__btn" type="button" data-action="scroll-to" data-target="comment">Comment ça marche</button>
          <a class="home-nav__ext" href="${siteUrl}" target="_blank" rel="noopener noreferrer">Optima Mind ${icon('external', { size: 14 })}<span class="sr-only"> (nouvel onglet)</span></a>
        </nav>
      </header>

      <section class="home-hero" aria-labelledby="view-title">
        <div class="home-hero__copy">
          <h1 class="home-title" id="view-title">La tête aussi<br>s’entraîne.</h1>
          <p class="home-lede">Le joueur fait son bilan, le coach suit son équipe, Aga accompagne les deux. Tout se retrouve au même endroit.</p>
          <div class="home-actions">
            <button class="home-btn home-btn--primary" type="button" data-action="scroll-to" data-target="choisir">Choisir un espace</button>
            <button class="home-btn home-btn--outline" type="button" data-action="start-tour" data-tour-launch>Voir la visite guidée (3 min)</button>
          </div>
        </div>

        <div class="home-visual">
          <div class="home-visual__photo">
            <img src="assets/img/aga-officielle.jpg" alt="Aga, préparatrice mentale, sur le terrain, un carnet à la main" width="854" height="1280">
          </div>
          <div class="home-float home-float--bilan" aria-hidden="true">
            <div class="home-float__head"><span class="home-float__title">Bilan du jour</span><span class="home-float__done">Fait</span></div>
            <div class="home-float__meters">
              ${meter('Humeur', 7)}
              ${meter('Énergie', 4)}
              ${meter('Sommeil', 6)}
            </div>
          </div>
          <div class="home-float home-float--aga" aria-hidden="true">
            <img src="assets/img/aga-avatar.webp" alt="" width="40" height="40">
            <span><strong>Aga a lu le bilan de Thomas</strong><small>il y a 2 heures</small></span>
          </div>
        </div>
      </section>

      <section class="home-choose" id="choisir" aria-labelledby="choisir-title" tabindex="-1">
        <div class="home-choose__head">
          <h2 class="home-h2" id="choisir-title">Choisissez votre espace</h2>
          <span class="home-choose__note">Démo avec des données fictives</span>
        </div>
        <ul class="home-tiles">
          <li class="home-tile">
            <h3 class="home-tile__title">Joueur</h3>
            <p class="home-tile__text">Ton bilan du jour, ton profil 4C et tes routines.</p>
            <div class="home-tile__people">
              ${lea ? playerButton(lea) : ''}
              ${malik ? playerButton(malik) : ''}
            </div>
          </li>

          <li class="home-tile home-tile--navy">
            <h3 class="home-tile__title">Coach</h3>
            <p class="home-tile__text">Votre bilan 5C, votre équipe et votre suivi avec Aga.</p>
            <a class="home-btn home-btn--cobalt home-tile__cta" href="#/entraineur" data-action="enter-space" data-persona="thomas">Entrer en tant que ${escapeHTML(thomas?.firstName ?? 'Thomas')}</a>
          </li>

          <li class="home-tile">
            <h3 class="home-tile__title">Préparation mentale</h3>
            <p class="home-tile__text">Les coachs qu’elle accompagne, leurs bilans et leurs pistes de travail.</p>
            <a class="home-btn home-btn--navy home-btn--avatar home-tile__cta" href="#/coach" data-action="enter-space" data-persona="aga"><img src="assets/img/aga-avatar.webp" alt="" width="36" height="36">Entrer en tant qu’Aga</a>
          </li>
        </ul>
      </section>

      <section class="home-thread" id="comment" aria-labelledby="comment-title" tabindex="-1">
        <h2 class="home-thread__title" id="comment-title">Un même fil</h2>
        <p class="home-thread__text">Le coach fait son bilan, en parle avec Aga et choisit lui-même son point de travail. L’équipe en profite à l’entraînement.</p>
      </section>
    </div>

    <footer class="home-foot">
      <div class="home-foot__inner">
        <div class="home-foot__col home-foot__brand">
          <a class="home-foot__logo" href="#/accueil" aria-label="O’MIND par Optima Mind">
            <img src="assets/img/om-logo-mark-white.webp" alt="" width="24" height="23">
            <span>O’MIND</span>
          </a>
          <p>par Optima Mind, Wavre</p>
        </div>
        <nav class="home-foot__col home-foot__nav" aria-label="Liens du site">
          <button type="button" data-action="scroll-to" data-target="comment">Comment ça marche</button>
          <button type="button" data-action="start-tour" data-tour-launch>Voir la visite guidée</button>
          <a href="${siteUrl}" target="_blank" rel="noopener noreferrer">optima-mind.com</a>
        </nav>
        <div class="home-foot__col home-foot__legal">
          <p>Démo avec des données fictives</p>
          <button type="button" data-action="reset-demo">Réinitialiser la démo</button>
        </div>
      </div>
    </footer>
  </div>`;
}
