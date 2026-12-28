/**
 * O’MIND — contenu du test 4C « coach » (espace entraîneur)
 *
 * ⚠️ VERSION DE TRAVAIL — les 20 affirmations et les lectures ci-dessous sont
 * à faire valider par Aga avant publication. Tout le contenu éditable du test
 * coach est regroupé dans CE SEUL FICHIER : affirmations, lectures par
 * affirmation, questions d’approfondissement et arguments d’introduction.
 *
 * Règles (identiques au référentiel O’MIND sportif) :
 * - 20 affirmations, 5 par dimension, mélangées avec une graine stable ;
 * - la dimension n’est jamais affichée pendant le test ;
 * - score inversé = 6 − réponse ; score d’un C = moyenne des 5 réponses
 *   recodées, entre 1 et 5, affiché avec une décimale et une virgule ;
 * - réponse recodée ≥ 4 = point d’appui ; ≤ 3 = situation à explorer ;
 * - au maximum 3 pistes par C, tirées de la bibliothèque validée ;
 * - une seule question pour aller plus loin par C ;
 * - aucun diagnostic, aucun jugement de caractère.
 */

import { PISTES } from './fourc-content.js?v=30';

/** Bibliothèque de pistes complétée pour le coach (mêmes identifiants que le sportif). */
export const COACH_PISTES = {
  ...PISTES,
  routine_avant_match: {
    label: 'Routine d’avant-match',
    description:
      'Une séquence courte et toujours identique avant le coup d’envoi, pour arriver sur le banc dans les conditions que vous avez choisies.',
  },
  gestion_effort: {
    label: 'Gestion de l’effort',
    description:
      'Répartir votre énergie sur la durée du match et de la saison, pour rester disponible dans les moments qui comptent.',
  },
};

/** Consigne affichée au-dessus de la première affirmation. */
export const COACH_LEDE =
  'Pensez à votre fonctionnement habituel de coach, surtout en match. Pour chaque affirmation, indiquez dans quelle mesure elle vous correspond.';

/** Les 20 affirmations — modifiables ici uniquement. */
export const COACH_STATEMENTS = [
  {
    id: 'COACH_CAL_01',
    dimension: 'calme',
    reversed: false,
    text: 'Je parviens à rester calme sur le banc lorsque la pression du match augmente.',
  },
  {
    id: 'COACH_CAL_02',
    dimension: 'calme',
    reversed: false,
    text: 'Avant un match important, je parviens à gérer ma propre tension.',
  },
  {
    id: 'COACH_CAL_03',
    dimension: 'calme',
    reversed: false,
    text: 'Lorsque je ressens une émotion forte (arbitrage, erreur d’un joueur), je garde suffisamment de calme pour bien décider.',
  },
  {
    id: 'COACH_CAL_04',
    dimension: 'calme',
    reversed: false,
    text: 'Après une erreur de mon équipe ou de ma part, je retrouve rapidement mon calme.',
  },
  {
    id: 'COACH_CAL_05',
    dimension: 'calme',
    reversed: true,
    text: 'Dans les moments importants, ma tension se transmet à mes joueurs.',
  },
  {
    id: 'COACH_COM_01',
    dimension: 'combativite',
    reversed: false,
    text: 'Je reste engagé(e) dans mon rôle, même lorsque le match ou la saison devient difficile.',
  },
  {
    id: 'COACH_COM_02',
    dimension: 'combativite',
    reversed: false,
    text: 'Quand mon plan de jeu ne fonctionne pas, je continue à chercher des solutions.',
  },
  {
    id: 'COACH_COM_03',
    dimension: 'combativite',
    reversed: false,
    text: 'Même fatigué(e), je trouve l’énergie nécessaire pour accompagner mon équipe.',
  },
  {
    id: 'COACH_COM_04',
    dimension: 'combativite',
    reversed: false,
    text: 'Après une défaite, j’ai envie de repartir et de remobiliser mon équipe.',
  },
  {
    id: 'COACH_COM_05',
    dimension: 'combativite',
    reversed: true,
    text: 'Quand je sens que le match m’échappe, j’ai tendance à baisser les bras.',
  },
  {
    id: 'COACH_CON_01',
    dimension: 'concentration',
    reversed: false,
    text: 'Pendant le match, je sais sur quoi porter mon attention.',
  },
  {
    id: 'COACH_CON_02',
    dimension: 'concentration',
    reversed: false,
    text: 'Quand le match change (score, tactique adverse), j’adapte rapidement mon attention.',
  },
  {
    id: 'COACH_CON_03',
    dimension: 'concentration',
    reversed: false,
    text: 'Je reste concentré(e) malgré les distractions (public, arbitre, parents, banc adverse).',
  },
  {
    id: 'COACH_CON_04',
    dimension: 'concentration',
    reversed: false,
    text: 'Quand je perds le fil du match, je parviens à me reconcentrer rapidement.',
  },
  {
    id: 'COACH_CON_05',
    dimension: 'concentration',
    reversed: true,
    text: 'Il m’arrive de réagir à un événement du match et de perdre de vue le jeu de mon équipe sans m’en rendre compte.',
  },
  {
    id: 'COACH_CONF_01',
    dimension: 'confiance',
    reversed: false,
    text: 'J’ai confiance dans mes compétences de coach.',
  },
  {
    id: 'COACH_CONF_02',
    dimension: 'confiance',
    reversed: false,
    text: 'Je garde confiance dans mes choix lorsque l’enjeu devient important.',
  },
  {
    id: 'COACH_CONF_03',
    dimension: 'confiance',
    reversed: false,
    text: 'Face à une équipe plus forte, je continue à croire dans les possibilités de mon équipe.',
  },
  {
    id: 'COACH_CONF_04',
    dimension: 'confiance',
    reversed: false,
    text: 'Après une décision qui n’a pas fonctionné, je continue à croire en mes capacités.',
  },
  {
    id: 'COACH_CONF_05',
    dimension: 'confiance',
    reversed: true,
    text: 'Face à une situation que je ne connais pas, je commence facilement à douter de mes choix.',
  },
];

/** Ordre d’affichage stable (utilisé pour le mélange et le détail des réponses). */
export const COACH_FIXED_ORDER = [
  'COACH_CAL_01',
  'COACH_CON_01',
  'COACH_COM_01',
  'COACH_CONF_01',
  'COACH_CAL_05',
  'COACH_COM_02',
  'COACH_CON_02',
  'COACH_CONF_02',
  'COACH_CAL_02',
  'COACH_COM_05',
  'COACH_CONF_03',
  'COACH_CON_03',
  'COACH_CAL_03',
  'COACH_CONF_05',
  'COACH_COM_03',
  'COACH_CON_04',
  'COACH_CAL_04',
  'COACH_CON_05',
  'COACH_COM_04',
  'COACH_CONF_04',
];

/** Textes de dimension en mode coach (vouvoiement). */
export const COACH_DIMENSION_TEXT = {
  calme: {
    subtitle: 'Gérer la pression et vos émotions sur le banc',
    central:
      'Le calme du coach ne consiste pas à ne rien ressentir : il consiste à rester capable de décider et d’accompagner, même quand la pression monte.',
    emptyQuestion:
      'Qu’est-ce qui vous aide le plus à rester calme dans les moments importants, et comment pourriez-vous vous en servir davantage ?',
  },
  combativite: {
    subtitle: 'Rester engagé malgré les difficultés',
    central:
      'La combativité du coach, c’est rester engagé dans son rôle et continuer à chercher des solutions quand le match ou la saison résiste.',
    emptyQuestion:
      'Quelle situation difficile avez-vous déjà traversée avec votre équipe, et qu’est-ce qu’elle vous a appris ?',
  },
  concentration: {
    subtitle: 'Savoir où porter votre attention pendant le match',
    central:
      'Être concentré, ce n’est pas tout voir. C’est choisir où porter son attention, l’ajuster quand le match change et la retrouver quand on perd le fil.',
    emptyQuestion:
      'Qu’est-ce qui vous aide à rester concentré(e) pendant un match, et dans quelles situations aimeriez-vous vous en servir davantage ?',
  },
  confiance: {
    subtitle: 'Croire en vos compétences et oser décider',
    central:
      'La confiance du coach, ce n’est pas être certain de réussir. C’est croire en ses compétences et en sa capacité à les mobiliser, même sous pression.',
    emptyQuestion: 'Sur quelles expériences votre confiance de coach s’appuie-t-elle aujourd’hui ?',
  },
};

/** Lecture par affirmation : point d’appui, situation à explorer, pistes, question. */
export const COACH_READING = {
  COACH_CAL_01: {
    support: 'Vous gardez votre calme quand la pression du match monte.',
    explore: 'Rester calme sur le banc quand la pression monte vous demande parfois un effort.',
    pistes: ['respiration', 'conscience_corporelle'],
    question:
      'Quand la pression monte sur le banc, qu’est-ce que vous remarquez en premier dans votre corps ou dans vos pensées ?',
  },
  COACH_CAL_02: {
    support: 'Vous parvenez à gérer votre tension avant un match important.',
    explore: 'Les moments qui précèdent un match important peuvent être exigeants pour vous.',
    pistes: ['respiration', 'routine_avant_match', 'discours_interne'],
    question:
      'Qu’est-ce qui pourrait vous aider à aborder les minutes avant un match important dans un état qui vous convient ?',
  },
  COACH_CAL_03: {
    support: 'Même avec une émotion forte, vous restez capable de décider.',
    explore:
      'Certaines émotions fortes peuvent gêner la qualité de vos décisions pendant le match.',
    pistes: ['acceptation_emotions', 'respiration', 'switch'],
    question:
      'Quelle émotion vous demande le plus d’énergie en match, et comment se manifeste-t-elle chez vous ?',
  },
  COACH_CAL_04: {
    support: 'Après une erreur, vous retrouvez rapidement votre calme.',
    explore: 'Retrouver votre calme après une erreur peut parfois prendre plus de temps que souhaité.',
    pistes: ['switch', 'discours_interne', 'routine_recentrage'],
    question:
      'Que se passe-t-il pour vous après une erreur, et qu’est-ce qui pourrait vous aider à revenir plus vite dans le match ?',
  },
  COACH_CAL_05: {
    support: 'Dans les moments importants, votre tension ne se transmet pas à vos joueurs.',
    explore:
      'Dans les moments importants, votre tension peut se transmettre à vos joueurs sans que vous le vouliez.',
    pistes: ['respiration', 'discours_interne', 'routine_recentrage'],
    question:
      'Dans quels moments votre tension est-elle la plus visible pour vos joueurs, et qu’aimeriez-vous qu’ils perçoivent ?',
  },
  COACH_COM_01: {
    support: 'Vous restez engagé(e) dans votre rôle quand la situation devient difficile.',
    explore: 'Rester engagé(e) quand la situation devient difficile peut vous demander beaucoup.',
    pistes: ['discours_interne', 'objectifs_processus'],
    question:
      'Quand la situation devient difficile, qu’est-ce qui vous aide à rester dans l’action avec votre équipe ?',
  },
  COACH_COM_02: {
    support: 'Quand votre plan de jeu ne fonctionne pas, vous continuez à chercher des solutions.',
    explore:
      'Trouver d’autres options quand votre plan de jeu ne fonctionne pas peut parfois être plus difficile.',
    pistes: ['plans_alternatifs', 'objectifs_processus', 'changement_focus'],
    question:
      'Quand votre plan de départ ne fonctionne plus, par quoi commencez-vous pour chercher une autre solution ?',
  },
  COACH_COM_03: {
    support: 'Même fatigué(e), vous trouvez l’énergie nécessaire pour accompagner votre équipe.',
    explore: 'La fatigue peut réduire l’énergie que vous avez pour accompagner votre équipe.',
    pistes: ['gestion_effort', 'conscience_corporelle'],
    question:
      'Comment la fatigue se fait-elle sentir dans votre façon de coacher, et qu’est-ce qui vous permet de récupérer ?',
  },
  COACH_COM_04: {
    support: 'Après une défaite, vous avez envie de repartir et de remobiliser votre équipe.',
    explore: 'Après une défaite, l’envie de repartir peut mettre un peu de temps à revenir.',
    pistes: ['discours_interne', 'routine_recentrage'],
    question:
      'Qu’est-ce qui vous aide à transformer une défaite en point de départ pour le groupe ?',
  },
  COACH_COM_05: {
    support: 'Quand le match vous échappe, vous continuez à chercher des solutions.',
    explore: 'Quand vous sentez que le match vous échappe, l’envie de lâcher peut apparaître.',
    pistes: ['switch', 'plans_alternatifs', 'objectifs_processus'],
    question:
      'Quand vous sentez que le match vous échappe, qu’est-ce qui vous permet de rester mobilisé(e) ?',
  },
  COACH_CON_01: {
    support: 'Pendant le match, vous savez sur quoi porter votre attention.',
    explore: 'Choisir où porter votre attention pendant le match peut parfois être moins évident.',
    pistes: ['changement_focus', 'objectifs_processus'],
    question: 'Pendant un match, quels sont les deux ou trois éléments que vous voulez voir en priorité ?',
  },
  COACH_CON_02: {
    support: 'Quand le match change, vous adaptez rapidement votre attention.',
    explore:
      'Quand le match change (score, tactique adverse), ajuster votre attention peut vous demander un temps d’adaptation.',
    pistes: ['changement_focus', 'preparation_scenarios'],
    question:
      'Quand le match change et que votre attention doit se déplacer, qu’est-ce qui vous aide à le faire vite ?',
  },
  COACH_CON_03: {
    support: 'Vous restez concentré(e) malgré les distractions autour du terrain.',
    explore: 'Les distractions autour du terrain (public, arbitre, parents) peuvent capter votre attention.',
    pistes: ['meditation', 'changement_focus', 'routine_recentrage'],
    question: 'Quelles distractions captent le plus votre attention pendant un match, et à quels moments ?',
  },
  COACH_CON_04: {
    support: 'Quand vous perdez le fil du match, vous parvenez à vous reconcentrer rapidement.',
    explore: 'Quand vous perdez le fil du match, revenir à l’essentiel peut prendre un peu de temps.',
    pistes: ['switch', 'routine_recentrage'],
    question:
      'Qu’est-ce qui vous aide à retrouver le fil du match quand vous vous en êtes éloigné(e) ?',
  },
  COACH_CON_05: {
    support: 'Vous gardez en vue le jeu de votre équipe, même quand un événement vous mobilise.',
    explore:
      'Il peut vous arriver de réagir à un événement et de perdre de vue le jeu de votre équipe un moment.',
    pistes: ['conscience_corporelle', 'switch', 'changement_focus'],
    question:
      'Quels événements du match vous font perdre de vue le jeu de votre équipe, et qu’aimeriez-vous retrouver à ce moment-là ?',
  },
  COACH_CONF_01: {
    support: 'Vous avez confiance dans vos compétences de coach.',
    explore: 'La confiance dans vos compétences de coach peut varier selon les situations.',
    pistes: ['discours_interne', 'reperes_reussites'],
    question: 'Sur quelles compétences de coach êtes-vous le plus en confiance, et comment le remarquez-vous ?',
  },
  COACH_CONF_02: {
    support: 'Vous gardez confiance dans vos choix quand l’enjeu devient important.',
    explore: 'Quand l’enjeu devient important, garder confiance dans vos choix peut être plus difficile.',
    pistes: ['discours_interne', 'routine_avant_match', 'preparation_scenarios'],
    question:
      'Quand l’enjeu augmente, qu’est-ce qui vous aide à rester aligné(e) avec vos décisions ?',
  },
  COACH_CONF_03: {
    support: 'Face à une équipe plus forte, vous continuez à croire dans les possibilités de votre équipe.',
    explore: 'Face à une équipe plus forte, croire dans les possibilités de votre équipe peut être plus difficile.',
    pistes: ['discours_interne', 'objectifs_processus', 'imagerie_mentale'],
    question:
      'Face à une équipe plus forte, sur quoi votre équipe peut-elle s’appuyer, selon vous ?',
  },
  COACH_CONF_04: {
    support: 'Après une décision qui n’a pas fonctionné, vous continuez à croire en vos capacités.',
    explore:
      'Après une décision qui n’a pas fonctionné, il peut être plus difficile de continuer à croire en vos capacités.',
    pistes: ['discours_interne', 'switch'],
    question:
      'Après une décision qui n’a pas fonctionné, qu’est-ce qui vous permet de rester confiant(e) pour la suivante ?',
  },
  COACH_CONF_05: {
    support: 'Face à une situation que vous ne connaissez pas, vous ne doutez pas facilement de vos choix.',
    explore:
      'Face à une situation que vous ne connaissez pas, le doute sur vos choix peut apparaître plus facilement.',
    pistes: ['preparation_scenarios', 'imagerie_mentale', 'discours_interne'],
    question:
      'Face à l’inconnu, qu’est-ce qui vous aide à décider sans rester bloqué(e) dans le doute ?',
  },
};

/** Trois arguments d’introduction du test (écran 05a). */
export const COACH_INTRO_ARGUMENTS = [
  'Quatre dimensions, cinq affirmations par dimension : un instantané de votre fonctionnement habituel de coach.',
  'Un profil, pas une note : chaque dimension se lit comme une ressource à renforcer.',
  'Vos résultats sont exploratoires et restent dans cette démonstration ; rien n’est envoyé.',
];

/** Mention obligatoire sous chaque résultat. */
export const COACH_RESULT_NOTICE =
  'Un score plus bas n’indique pas un problème, mais une opportunité d’explorer et de développer vos ressources mentales. Autoévaluation exploratoire, non validée psychométriquement.';
