/**
 * O'MIND Coach — contenu du bilan 5C.
 *
 * GÉNÉRÉ depuis OMIND_Coach_03_Cahier_des_charges.docx (extraction automatique,
 * aucun texte réécrit). Ne pas éditer à la main sans mettre à jour le cahier.
 *
 * Contient : 5 dimensions (définitions, 4 textes globaux chacune, message clé,
 * « Le saviez-vous ? », question), 27 affirmations actives avec leurs trois
 * interprétations individuelles (point fort / à renforcer / axe), les pistes
 * de développement et les questions réflexives, ainsi que l'ordre provisoire
 * fixe des affirmations — à valider par Aga.
 */

export const COACH5C_LEVELS = [
  {
    "key": "developper",
    "heading": "Pratiques à développer",
    "label": "Pratiques à développer",
    "range": "1,0 – <2,0"
  },
  {
    "key": "renforcer",
    "heading": "Pratiques à renforcer",
    "label": "Pratiques à renforcer",
    "range": "2,0 – <3,0"
  },
  {
    "key": "consolider",
    "heading": "Pratiques à consolider",
    "label": "Pratiques à consolider",
    "range": "3,0 – <4,0"
  },
  {
    "key": "integre",
    "heading": "Pratiques bien intégrées",
    "label": "Pratiques bien intégrées",
    "range": "4,0 – 5,0"
  }
];

export const COACH5C_DIMENSIONS = [
  {
    "code": "C1",
    "key": "COMC",
    "name": "Communication",
    "definition": "La communication représente votre capacité à transmettre des messages compréhensibles et adaptés aux sportifs, à écouter leur point de vue, à vérifier leur compréhension et à leur donner un feedback factuel et respectueux.",
    "levels": [
      {
        "key": "developper",
        "heading": "Pratiques à développer",
        "label": "Pratiques à développer",
        "range": "1,0 – <2,0",
        "text": [
          "Vos réponses indiquent que les pratiques favorisant une communication claire, adaptée et interactive sont encore peu mobilisées dans votre quotidien d'entraîneur.",
          "En développant une communication claire, adaptée et interactive, vous pouvez favoriser la compréhension mutuelle, renforcer l'engagement des sportifs et améliorer la qualité de vos échanges.",
          "Développer votre écoute, structurer vos consignes et vérifier leur compréhension constituent des pistes pour améliorer la qualité de vos interactions."
        ]
      },
      {
        "key": "renforcer",
        "heading": "Pratiques à renforcer",
        "label": "Pratiques à renforcer",
        "range": "2,0 – <3,0",
        "text": [
          "Vos réponses indiquent que vous mobilisez certaines pratiques favorisant une communication efficace, mais que celles-ci restent peu régulières.",
          "Une communication plus constante et adaptée peut faciliter la compréhension des attentes, renforcer l'engagement des sportifs et limiter les incompréhensions.",
          "Identifier les situations dans lesquelles vous mobilisez moins régulièrement ces pratiques vous permettra de cibler vos axes de développement."
        ]
      },
      {
        "key": "consolider",
        "heading": "Pratiques à consolider",
        "label": "Pratiques à consolider",
        "range": "3,0 – <4,0",
        "text": [
          "Vos réponses indiquent que vous mobilisez plusieurs pratiques favorisant une communication claire, adaptée et respectueuse avec les sportifs.",
          "Ces pratiques constituent une base favorable à la compréhension mutuelle, à la qualité de la relation et aux apprentissages.",
          "Votre axe de progression consiste à renforcer leur régularité, notamment dans les situations exigeantes, et à observer la manière dont les sportifs reçoivent et utilisent vos messages."
        ]
      },
      {
        "key": "integre",
        "heading": "Pratiques bien intégrées",
        "label": "Pratiques bien intégrées",
        "range": "4,0 – 5,0",
        "text": [
          "Vos réponses indiquent que les pratiques favorisant une communication claire, adaptée, interactive et respectueuse occupent une place régulière dans votre fonctionnement d'entraîneur.",
          "Ces pratiques peuvent contribuer à renforcer la compréhension mutuelle, la confiance, l'engagement et l'autonomie des sportifs.",
          "Votre enjeu est de maintenir ces pratiques dans différents contextes et de continuer à vérifier leur efficacité auprès des sportifs, notamment en sollicitant leur feedback."
        ]
      }
    ],
    "messageKey": "L'efficacité de votre communication ne dépend pas uniquement de ce que vous transmettez, mais aussi de ce que les sportifs comprennent, assimilent et utilisent.",
    "saviezVous": [
      "Un même message peut être compris différemment par plusieurs sportifs.",
      "L'âge, l'expérience, les connaissances, l'état émotionnel et les ressources attentionnelles peuvent influencer la manière dont chacun reçoit et interprète une consigne.",
      "L'absence de questions ne garantit pas que le message a été compris. Certains sportifs peuvent penser avoir compris la consigne alors que leur interprétation diffère de l'intention de l'entraîneur."
    ],
    "question": "Comment vérifiez-vous que vos consignes ont été comprises autrement qu'en demandant aux sportifs s'ils ont compris ?"
  },
  {
    "code": "C2",
    "key": "COHC",
    "name": "Cohérence",
    "definition": "La cohérence représente votre capacité à maintenir un alignement entre vos valeurs, vos paroles, vos décisions, vos engagements et vos comportements, tout en établissant et en faisant respecter un cadre de fonctionnement.",
    "levels": [
      {
        "key": "developper",
        "heading": "Pratiques à développer",
        "label": "Pratiques à développer",
        "range": "1,0 – <2,0",
        "text": [
          "Vos réponses indiquent que les pratiques favorisant la cohérence entre vos paroles, vos décisions et vos comportements sont encore peu mobilisées dans votre quotidien d'entraîneur.",
          "En renforçant la cohérence entre vos paroles, vos décisions et vos comportements, vous pouvez offrir aux sportifs des repères plus stables, favoriser leur confiance et leur adhésion au cadre établi.",
          "Clarifier vos valeurs, identifier les comportements que vous souhaitez incarner et veiller au respect de vos engagements constituent des pistes de développement."
        ]
      },
      {
        "key": "renforcer",
        "heading": "Pratiques à renforcer",
        "label": "Pratiques à renforcer",
        "range": "2,0 – <3,0",
        "text": [
          "Vos réponses indiquent que vous mobilisez certaines pratiques favorisant la cohérence de votre posture d'entraîneur, mais que celles-ci restent peu régulières.",
          "Une plus grande constance dans vos décisions et vos comportements peut renforcer votre crédibilité, la confiance des sportifs et leur adhésion au cadre établi.",
          "Identifier les situations dans lesquelles vos comportements s'éloignent de vos valeurs ou de vos attentes vous permettra de cibler les pratiques à renforcer."
        ]
      },
      {
        "key": "consolider",
        "heading": "Pratiques à consolider",
        "label": "Pratiques à consolider",
        "range": "3,0 – <4,0",
        "text": [
          "Vos réponses indiquent que vous mobilisez plusieurs pratiques favorisant l'alignement entre vos valeurs, vos décisions, vos engagements et vos comportements, ainsi que la reconnaissance de vos propres erreurs.",
          "Ces pratiques constituent une base favorable à la construction d'une relation de confiance et d'un environnement dans lequel les sportifs disposent de repères stables.",
          "Votre axe de progression consiste à renforcer cette cohérence dans différents contextes, notamment lorsque les enjeux sportifs, la pression ou les émotions deviennent plus importants."
        ]
      },
      {
        "key": "integre",
        "heading": "Pratiques bien intégrées",
        "label": "Pratiques bien intégrées",
        "range": "4,0 – 5,0",
        "text": [
          "Vos réponses indiquent que les pratiques favorisant l'exemplarité, le respect du cadre et l'alignement entre vos paroles et vos actes occupent une place régulière dans votre fonctionnement d'entraîneur.",
          "Ces pratiques peuvent contribuer à renforcer votre crédibilité, la confiance des sportifs et leur appropriation des valeurs que vous défendez.",
          "Votre enjeu est de maintenir cette cohérence, y compris dans les situations difficiles, et de continuer à vous assurer que vos comportements sont en accord avec les attentes que vous exprimez auprès des sportifs."
        ]
      }
    ],
    "messageKey": "Vous transmettez vos valeurs autant par vos comportements que par vos paroles. La cohérence entre ce que vous demandez et ce que vous faites constitue un fondement de votre crédibilité en tant qu'entraîneur.",
    "saviezVous": [
      "Les sportifs apprennent non seulement à travers les consignes de leur entraîneur, mais également en observant ses comportements.",
      "Lorsqu'un entraîneur demande à ses sportifs de maîtriser leurs émotions, de respecter les décisions arbitrales ou d'accepter leurs erreurs, ses propres réactions dans les situations difficiles constituent également une source d'apprentissage.",
      "La cohérence entre les comportements attendus et les comportements observés peut renforcer la crédibilité de l'entraîneur et favoriser l'adhésion des sportifs à ses attentes."
    ],
    "question": "Si vos sportifs reproduisaient vos propres comportements dans les situations difficiles, seriez-vous satisfait de leur attitude ?"
  },
  {
    "code": "C3",
    "key": "CLIM",
    "name": "Climat motivationnel",
    "definition": "Le climat motivationnel représente votre capacité à créer un environnement qui soutient la motivation, l'autonomie, le sentiment de compétence et l'appartenance sociale des sportifs, dans lequel ils peuvent s'engager, prendre des initiatives, progresser et apprendre de leurs erreurs.",
    "levels": [
      {
        "key": "developper",
        "heading": "Pratiques à développer",
        "label": "Pratiques à développer",
        "range": "1,0 – <2,0",
        "text": [
          "Vos réponses indiquent que les pratiques favorisant l'autonomie, la progression et le sentiment d'appartenance des sportifs sont encore peu mobilisées dans votre quotidien d'entraîneur.",
          "En développant ces pratiques, vous pouvez créer un environnement dans lequel les sportifs se sentent davantage en confiance pour prendre des initiatives, s'engager de manière autonome et apprendre de leurs erreurs.",
          "Encourager la recherche de solutions, reconnaître les efforts et les progrès, favoriser la participation de chacun et s'intéresser aux sportifs au-delà de leurs performances constituent des pistes de développement."
        ]
      },
      {
        "key": "renforcer",
        "heading": "Pratiques à renforcer",
        "label": "Pratiques à renforcer",
        "range": "2,0 – <3,0",
        "text": [
          "Vos réponses indiquent que vous mobilisez certaines pratiques favorisant un climat motivationnel constructif, mais que celles-ci restent peu régulières.",
          "Une attention plus constante portée aux efforts, aux progrès et aux besoins des sportifs peut favoriser leur engagement, leur confiance et leur motivation autonome.",
          "Identifier les situations dans lesquelles vous pourriez davantage encourager les initiatives, valoriser la progression ou favoriser la participation des sportifs vous permettra de cibler les pratiques à renforcer."
        ]
      },
      {
        "key": "consolider",
        "heading": "Pratiques à consolider",
        "label": "Pratiques à consolider",
        "range": "3,0 – <4,0",
        "text": [
          "Vos réponses indiquent que vous mobilisez plusieurs pratiques favorisant l'autonomie, la progression et le sentiment d'appartenance des sportifs.",
          "Ces pratiques constituent une base favorable au développement de leur motivation, de leur confiance et de leur engagement dans les apprentissages.",
          "Votre axe de progression consiste à renforcer leur régularité, notamment lorsque les sportifs rencontrent des difficultés, commettent des erreurs ou n'obtiennent pas les résultats attendus."
        ]
      },
      {
        "key": "integre",
        "heading": "Pratiques bien intégrées",
        "label": "Pratiques bien intégrées",
        "range": "4,0 – 5,0",
        "text": [
          "Vos réponses indiquent que les pratiques favorisant l'autonomie, la valorisation des efforts et des progrès, l'inclusion et la qualité du lien avec les sportifs occupent une place régulière dans votre fonctionnement d'entraîneur.",
          "Ces pratiques peuvent contribuer au développement d'une motivation autonome, d'un engagement durable et d'un environnement dans lequel les sportifs se sentent suffisamment en confiance pour prendre des initiatives et apprendre de leurs erreurs.",
          "Votre enjeu est de maintenir ce climat dans différents contextes, indépendamment des résultats sportifs, et de rester attentif à la manière dont chaque sportif perçoit et vit cet environnement."
        ]
      }
    ],
    "messageKey": "Vous ne pouvez pas imposer la motivation aux sportifs, mais vous pouvez créer les conditions qui favorisent son développement.",
    "saviezVous": [
      "La qualité de la motivation des sportifs est notamment influencée par la satisfaction de trois besoins psychologiques fondamentaux :",
      "L'autonomie : se sentir acteur de ses actions et de ses apprentissages.",
      "La compétence : se sentir capable d'agir, d'apprendre et de progresser.",
      "L'appartenance sociale : se sentir accepté, considéré et connecté aux autres.",
      "À travers ses interventions, ses réactions et les occasions d'apprentissage qu'il propose, l'entraîneur peut contribuer à la satisfaction de ces trois besoins et ainsi favoriser une motivation plus autonome et un engagement durable."
    ],
    "question": "Dans votre manière d'accompagner les sportifs, quelles occasions leur donnez-vous de se sentir acteurs de leurs apprentissages, compétents et pleinement reconnus au sein de leur environnement sportif ?"
  },
  {
    "code": "C4",
    "key": "COND",
    "name": "Conduite des apprentissages",
    "definition": "La conduite des apprentissages représente votre capacité à structurer et à adapter vos interventions pédagogiques pour faciliter la compréhension, mobiliser les ressources attentionnelles des sportifs, favoriser leur progression et leur permettre de transférer leurs acquis en compétition.",
    "levels": [
      {
        "key": "developper",
        "heading": "Pratiques à développer",
        "label": "Pratiques à développer",
        "range": "1,0 – <2,0",
        "text": [
          "Vos réponses indiquent que les pratiques favorisant la compréhension, la mobilisation de l'attention et l'adaptation des apprentissages sont encore peu mobilisées dans votre quotidien d'entraîneur.",
          "En développant ces pratiques, vous pouvez aider les sportifs à mieux comprendre le sens des exercices, à identifier les informations pertinentes et à mobiliser leurs acquis dans différentes situations sportives.",
          "Donner du sens aux exercices, orienter l'attention des sportifs, adapter le niveau de difficulté et la quantité d'informations transmises, et préparer la mobilisation des acquis en compétition constituent des pistes de développement."
        ]
      },
      {
        "key": "renforcer",
        "heading": "Pratiques à renforcer",
        "label": "Pratiques à renforcer",
        "range": "2,0 – <3,0",
        "text": [
          "Vos réponses indiquent que vous mobilisez certaines pratiques favorisant les apprentissages des sportifs, mais que celles-ci restent peu régulières.",
          "Une meilleure structuration des informations, associée à une adaptation des exercices aux capacités et aux besoins des sportifs, peut faciliter leur concentration, leur compréhension et leur progression.",
          "Identifier les situations dans lesquelles les sportifs rencontrent des difficultés de compréhension, de concentration ou d'apprentissage vous permettra de cibler les pratiques pédagogiques à renforcer."
        ]
      },
      {
        "key": "consolider",
        "heading": "Pratiques à consolider",
        "label": "Pratiques à consolider",
        "range": "3,0 – <4,0",
        "text": [
          "Vos réponses indiquent que vous mobilisez plusieurs pratiques favorisant la compréhension, la concentration et la progression des sportifs.",
          "Ces pratiques constituent une base favorable à l'acquisition des compétences et à leur mobilisation dans différentes situations sportives.",
          "Votre axe de progression consiste à renforcer leur régularité, à ajuster les exigences attentionnelles et la difficulté des exercices, et à observer dans quelle mesure les sportifs parviennent à mobiliser leurs acquis en compétition."
        ]
      },
      {
        "key": "integre",
        "heading": "Pratiques bien intégrées",
        "label": "Pratiques bien intégrées",
        "range": "4,0 – 5,0",
        "text": [
          "Vos réponses indiquent que les pratiques favorisant la structuration des apprentissages, la mobilisation de l'attention, l'adaptation pédagogique et la préparation aux situations de compétition occupent une place régulière dans votre fonctionnement d'entraîneur.",
          "Ces pratiques peuvent contribuer à optimiser les conditions d'apprentissage, à développer l'autonomie des sportifs et à faciliter le transfert de leurs acquis en compétition.",
          "Votre enjeu est de maintenir ces pratiques tout en continuant à adapter vos interventions à l'évolution des sportifs et à observer les effets de vos choix pédagogiques sur leurs apprentissages."
        ]
      }
    ],
    "messageKey": "La qualité d'un entraînement ne dépend pas uniquement de ce que vous proposez, mais aussi de ce que les sportifs comprennent, assimilent et parviennent à mobiliser en compétition.",
    "saviezVous": [
      "Maîtriser une compétence à l'entraînement ne garantit pas sa mobilisation en compétition.",
      "La répétition permet de consolider les apprentissages et de développer des automatismes. Cependant, le stress, les émotions, la pression du résultat ou les imprévus de la compétition peuvent perturber la mobilisation de compétences pourtant acquises.",
      "Préparer les sportifs à performer implique donc de développer leurs compétences techniques, mais aussi leur capacité à les mobiliser dans différentes conditions."
    ],
    "question": "Comment préparez-vous vos sportifs à mobiliser leurs acquis lorsque les conditions de compétition deviennent plus exigeantes sur le plan mental ?"
  },
  {
    "code": "C5",
    "key": "CONS",
    "name": "Conscience de soi",
    "definition": "La conscience de soi représente votre capacité à prendre du recul sur votre propre fonctionnement, à reconnaître l'influence de vos émotions sur vos interventions et celle de vos comportements sur les sportifs, à rechercher du feedback et à faire évoluer vos pratiques.",
    "levels": [
      {
        "key": "developper",
        "heading": "Pratiques à développer",
        "label": "Pratiques à développer",
        "range": "1,0 – <2,0",
        "text": [
          "Vos réponses indiquent que les pratiques favorisant la prise de recul, la compréhension de votre impact sur les sportifs et l'évolution de vos interventions sont encore peu mobilisées dans votre quotidien d'entraîneur.",
          "En développant cette prise de recul, vous pouvez mieux comprendre votre propre fonctionnement et l'influence de vos comportements sur les réactions, l'engagement et les apprentissages des sportifs.",
          "Prendre le temps d'analyser vos interventions, d'observer vos réactions émotionnelles et de solliciter le feedback des sportifs constitue un point de départ pour développer votre conscience de soi."
        ]
      },
      {
        "key": "renforcer",
        "heading": "Pratiques à renforcer",
        "label": "Pratiques à renforcer",
        "range": "2,0 – <3,0",
        "text": [
          "Vos réponses indiquent que vous mobilisez certaines pratiques favorisant la connaissance de soi et la remise en question de vos interventions, mais que celles-ci restent peu régulières.",
          "Une démarche réflexive plus régulière peut vous aider à mieux comprendre vos réactions, à identifier vos habitudes de fonctionnement et à élargir votre perception des situations rencontrées.",
          "Intégrer des moments de réflexion dans votre pratique et rechercher différents points de vue vous permettra de mieux identifier vos axes de développement."
        ]
      },
      {
        "key": "consolider",
        "heading": "Pratiques à consolider",
        "label": "Pratiques à consolider",
        "range": "3,0 – <4,0",
        "text": [
          "Vos réponses indiquent que vous mobilisez plusieurs pratiques favorisant la prise de recul, la compréhension de votre influence sur les sportifs et l'amélioration de vos interventions.",
          "Ces pratiques constituent une base favorable à votre développement en tant qu'entraîneur et à l'adaptation de votre posture aux besoins des sportifs.",
          "Votre axe de progression consiste à renforcer leur régularité, à confronter vos perceptions à celles des sportifs et à transformer vos réflexions en expérimentations concrètes."
        ]
      },
      {
        "key": "integre",
        "heading": "Pratiques bien intégrées",
        "label": "Pratiques bien intégrées",
        "range": "4,0 – 5,0",
        "text": [
          "Vos réponses indiquent que les pratiques favorisant la connaissance de soi, la recherche de feedback, la remise en question et l'expérimentation occupent une place régulière dans votre fonctionnement d'entraîneur.",
          "Ces pratiques peuvent contribuer à une meilleure compréhension de votre impact sur les sportifs et à une adaptation continue de vos interventions.",
          "Votre enjeu est de maintenir cette démarche d'apprentissage, de rester ouvert aux perceptions différentes des vôtres et d'évaluer les effets des changements que vous introduisez dans vos pratiques."
        ]
      }
    ],
    "messageKey": "Tout comme les sportifs, l'entraîneur est lui aussi dans un processus permanent d'apprentissage et de développement.",
    "saviezVous": [
      "Votre intention et votre impact sur les sportifs ne sont pas nécessairement identiques.",
      "Une intervention destinée à stimuler un sportif peut être perçue comme une source de pression. À l'inverse, une intervention destinée à l'aider peut parfois limiter son autonomie.",
      "Comprendre son impact implique donc de prendre en compte non seulement ses propres intentions, mais également la manière dont les sportifs perçoivent et vivent ses interventions."
    ],
    "question": "Comment vérifiez-vous que vos interventions produisent les effets que vous recherchez auprès de vos sportifs ?"
  }
];

export const COACH5C_ITEMS = [
  {
    "id": "COMC_01",
    "dimension": "COMC",
    "title": "Vérification de la compréhension des consignes",
    "affirmation": "Lorsque je donne une consigne, je vérifie qu'elle a été comprise par les sportifs.",
    "practice": "Vérification de la compréhension des consignes.",
    "fort": [
      "Vous vérifiez régulièrement la compréhension de vos consignes par les sportifs.",
      "Cette pratique favorise la compréhension mutuelle et vous aide à distinguer une difficulté de compréhension d'une difficulté de réalisation."
    ],
    "renforcer": [
      "Vous vérifiez la compréhension de vos consignes dans certaines situations.",
      "Rendre cette pratique plus régulière pourrait vous permettre d'identifier plus rapidement les incompréhensions et d'adapter vos interventions."
    ],
    "axe": [
      "Développer l'habitude de vérifier la compréhension de vos consignes par les sportifs.",
      "En identifiant les éventuelles incompréhensions avant de corriger les sportifs, vous pouvez mieux comprendre l'origine de leurs difficultés et adapter vos interventions."
    ],
    "ressources": [
      "Le processus de communication : de l'intention à la réalisation.",
      "Les filtres de perception et d'interprétation.",
      "La reformulation.",
      "Le questionnement ouvert et ciblé.",
      "La vérification de la compréhension par la démonstration.",
      "L'observation des comportements des sportifs.",
      "L'analyse des différentes origines d'une erreur.",
      "L'adaptation des supports de communication.",
      "La sécurité psychologique et la liberté de poser des questions.",
      "La charge cognitive et l'assimilation des consignes.",
      "Le développement progressif de l'autonomie des sportifs.",
      "Application dans le futur espace personnel O'MIND Coach"
    ],
    "questions": [
      "Comment est-ce que je vérifie habituellement la compréhension de mes consignes ?",
      "Sur quels éléments est-ce que je m'appuie pour considérer qu'une consigne a été comprise ?",
      "Lorsque les sportifs font une erreur, est-ce que j'envisage la possibilité que ma consigne ait été mal comprise ?",
      "Comment est-ce que je réagis lorsqu'un sportif me dit qu'il n'a pas compris ?",
      "Mes sportifs se sentent-ils suffisamment à l'aise pour me demander des explications complémentaires ?",
      "Est-ce que j'adapte ma manière de vérifier la compréhension aux besoins des différents sportifs ?",
      "Exemple de parcours de développement personnalisé",
      "La qualité d'une consigne ne se mesure pas uniquement à la clarté avec laquelle l'entraîneur pense l'avoir formulée, mais également à la manière dont elle est comprise par les sportifs."
    ]
  },
  {
    "id": "COMC_02",
    "dimension": "COMC",
    "title": "Adaptation du langage",
    "affirmation": "J'adapte mon langage au niveau de compréhension des sportifs.",
    "practice": "Adaptation du langage aux sportifs.",
    "fort": [
      "Vous adaptez régulièrement votre langage au niveau de compréhension des sportifs.",
      "Cette pratique facilite l'assimilation des informations et permet aux sportifs de mieux comprendre ce que vous attendez d'eux."
    ],
    "renforcer": [
      "Vous adaptez votre langage au niveau de compréhension des sportifs dans certaines situations.",
      "Rendre cette pratique plus régulière pourrait faciliter les échanges et favoriser l'assimilation des informations par les sportifs."
    ],
    "axe": [
      "Développer votre capacité à adapter votre langage au niveau de compréhension des sportifs.",
      "En tenant compte de leur âge, de leurs connaissances et de leur expérience, vous pouvez faciliter la compréhension des informations et favoriser leurs apprentissages."
    ],
    "ressources": [
      "Adapter son langage à l'âge et au niveau d'expérience des sportifs.",
      "Utiliser des analogies et des exemples concrets.",
      "Introduire progressivement le vocabulaire technique.",
      "Identifier les différences de compréhension au sein d'un groupe.",
      "Adapter sa communication sans infantiliser le sportif."
    ],
    "questions": []
  },
  {
    "id": "COMC_03",
    "dimension": "COMC",
    "title": "Écoute active",
    "affirmation": "Lorsque les sportifs s'expriment, je cherche à comprendre leur point de vue.",
    "practice": "Écoute et compréhension du point de vue des sportifs.",
    "fort": [
      "Vous cherchez régulièrement à comprendre le point de vue des sportifs lorsqu'ils s'expriment.",
      "Cette pratique favorise une relation de confiance et vous permet de mieux comprendre leurs besoins, leurs difficultés et leurs perceptions."
    ],
    "renforcer": [
      "Vous cherchez à comprendre le point de vue des sportifs dans certaines situations.",
      "Rendre cette pratique plus régulière pourrait favoriser la qualité des échanges et vous aider à mieux adapter vos interventions à leurs besoins."
    ],
    "axe": [
      "Développer votre capacité à écouter les sportifs et à comprendre leur point de vue.",
      "En favorisant des échanges dans lesquels les sportifs se sentent écoutés, vous les encouragez à exprimer leurs difficultés, leurs besoins et leurs idées, ce qui peut vous aider à mieux adapter votre accompagnement."
    ],
    "ressources": [
      "Les techniques d'écoute active.",
      "Le questionnement ouvert.",
      "La reformulation.",
      "L'écoute sans jugement ni interprétation prématurée.",
      "La gestion des désaccords.",
      "L'identification de ses propres filtres d'écoute."
    ],
    "questions": []
  },
  {
    "id": "COMC_04",
    "dimension": "COMC",
    "title": "Feedback factuel",
    "affirmation": "Lorsque je donne un feedback aux sportifs, je décris leurs actions plutôt que de porter un jugement sur eux.",
    "practice": "Feedback centré sur les actions et les comportements.",
    "fort": [
      "Vous formulez régulièrement vos feedbacks en vous appuyant sur les actions des sportifs plutôt que sur des jugements personnels.",
      "Cette pratique aide les sportifs à identifier ce qu'ils réalisent correctement et ce qu'ils peuvent améliorer, sans remettre en question leur valeur personnelle."
    ],
    "renforcer": [
      "Vous formulez des feedbacks centrés sur les actions des sportifs dans certaines situations.",
      "Rendre cette pratique plus régulière pourrait faciliter l'acceptation de vos feedbacks et permettre aux sportifs de mieux identifier leurs possibilités de progression."
    ],
    "axe": [
      "Développer votre capacité à formuler des feedbacks basés sur les actions et les comportements observables des sportifs.",
      "En distinguant les actions du sportif de sa valeur en tant que personne, vous pouvez favoriser son ouverture au feedback, préserver sa confiance en soi et l'aider à identifier ce qu'il peut concrètement améliorer."
    ],
    "ressources": [
      "La distinction entre faits, interprétations et jugements.",
      "La méthode de feedback GIFT.",
      "Le feedback positif spécifique.",
      "Le feedback correctif orienté vers la progression.",
      "Le choix du moment et du contexte pour donner un feedback.",
      "La vérification de la manière dont le feedback a été reçu.",
      "Le développement de la capacité d'autoévaluation du sportif."
    ],
    "questions": []
  },
  {
    "id": "COMC_05",
    "dimension": "COMC",
    "title": "Expression respectueuse des désaccords",
    "affirmation": "Lorsque je suis en désaccord avec les sportifs, j'exprime mon point de vue de manière respectueuse.",
    "practice": "Communication respectueuse en situation de désaccord.",
    "fort": [
      "Vous exprimez régulièrement vos désaccords avec les sportifs de manière respectueuse.",
      "Cette pratique favorise un climat de confiance dans lequel les sportifs peuvent exprimer leur point de vue, même lorsqu'il diffère du vôtre."
    ],
    "renforcer": [
      "Vous exprimez vos désaccords de manière respectueuse dans certaines situations.",
      "Porter davantage attention à vos réactions, à vos paroles et à votre ton, notamment lorsque les émotions sont fortes, pourrait favoriser des échanges constructifs malgré les divergences de points de vue."
    ],
    "axe": [
      "Développer votre capacité à exprimer vos désaccords de manière respectueuse.",
      "En exprimant votre point de vue tout en respectant celui des sportifs, vous pouvez favoriser des échanges constructifs, préserver la confiance mutuelle et encourager la liberté d'expression, même lorsque vos opinions divergent."
    ],
    "ressources": [
      "La communication assertive.",
      "Les quatre postures de communication : passive, agressive, manipulatrice et assertive.",
      "La communication non violente (CNV).",
      "La régulation émotionnelle en situation de désaccord.",
      "La gestion des conversations difficiles.",
      "La distinction entre la personne, son comportement et son opinion."
    ],
    "questions": []
  },
  {
    "id": "COMC_06",
    "dimension": "COMC",
    "title": "Précision des attentes",
    "affirmation": "Lorsque je donne une consigne aux sportifs, je précise ce que j'attends d'eux.",
    "practice": "Explicitation des attentes envers les sportifs.",
    "fort": [
      "Vous précisez régulièrement vos attentes lorsque vous donnez une consigne aux sportifs.",
      "Cette pratique leur permet de mieux orienter leurs actions et leur attention, tout en leur donnant des repères pour évaluer leur propre réalisation."
    ],
    "renforcer": [
      "Vous précisez vos attentes envers les sportifs dans certaines situations.",
      "Rendre cette pratique plus régulière, en privilégiant des attentes concrètes et compréhensibles, pourrait favoriser leur autonomie et limiter le besoin de corrections répétées."
    ],
    "axe": [
      "Développer l'habitude de préciser ce que vous attendez des sportifs lorsque vous leur donnez une consigne.",
      "En explicitant vos attentes, vous donnez aux sportifs des repères qui peuvent les aider à orienter leurs actions, à prendre des décisions et à évaluer eux-mêmes la qualité de leur réalisation."
    ],
    "ressources": [
      "Transformer une attente générale en comportement observable.",
      "Formuler des consignes précises et concises.",
      "Définir des critères de réussite.",
      "Utiliser les objectifs de processus.",
      "Communiquer ses attentes tout en soutenant l'autonomie.",
      "Identifier ses attentes implicites envers les sportifs."
    ],
    "questions": []
  },
  {
    "id": "COHC_01",
    "dimension": "COHC",
    "title": "Respect du cadre de fonctionnement",
    "affirmation": "Lorsque les règles établies ne sont pas respectées, j'interviens auprès des sportifs concernés.",
    "practice": "Maintien du cadre de fonctionnement.",
    "fort": [
      "Vous intervenez régulièrement lorsque les règles établies ne sont pas respectées par les sportifs.",
      "Cette pratique contribue à la stabilité du cadre de fonctionnement et permet aux sportifs de disposer de repères sur lesquels ils peuvent s'appuyer."
    ],
    "renforcer": [
      "Vous intervenez dans certaines situations lorsque les règles établies ne sont pas respectées.",
      "Renforcer la régularité et la cohérence de vos interventions pourrait favoriser le sentiment d'équité, la responsabilisation des sportifs et votre crédibilité en tant qu'entraîneur."
    ],
    "axe": [
      "Développer votre capacité à faire respecter le cadre de fonctionnement établi avec les sportifs.",
      "En intervenant de manière cohérente lorsque les règles ne sont pas respectées, vous offrez aux sportifs des repères stables, favorisez leur sentiment d'équité et contribuez à leur responsabilisation."
    ],
    "ressources": [
      "Construire un cadre de fonctionnement avec les sportifs.",
      "Distinguer les règles négociables et non négociables.",
      "Donner du sens aux règles établies.",
      "Intervenir de manière constructive en cas de non-respect.",
      "Développer la responsabilisation individuelle et collective.",
      "Maintenir un cadre équitable indépendamment du niveau de performance des sportifs.",
      "Identifier les situations dans lesquelles l'entraîneur tolère des comportements contraires au cadre établi.",
      "Le cadre n'est pas uniquement un moyen de maintenir la discipline. Il constitue également un repère qui peut favoriser la sécurité, l'autonomie et la responsabilisation des sportifs."
    ],
    "questions": []
  },
  {
    "id": "COHC_02",
    "dimension": "COHC",
    "title": "Exemplarité dans les situations difficiles",
    "affirmation": "Dans les situations difficiles, j'adopte les comportements que j'attends des sportifs.",
    "practice": "Exemplarité comportementale dans les situations difficiles.",
    "fort": [
      "Vous adoptez régulièrement les comportements que vous attendez des sportifs, même dans les situations difficiles.",
      "Cette exemplarité renforce votre crédibilité, donne de la légitimité à vos attentes et favorise l'adhésion des sportifs aux comportements que vous souhaitez développer."
    ],
    "renforcer": [
      "Vous adoptez les comportements que vous attendez des sportifs dans certaines situations difficiles.",
      "Porter davantage attention aux écarts entre vos attentes et vos propres comportements, notamment sous pression, pourrait renforcer votre crédibilité et l'adhésion des sportifs à vos exigences."
    ],
    "axe": [
      "Développer votre capacité à maintenir des comportements cohérents avec vos attentes envers les sportifs, notamment dans les situations difficiles.",
      "En incarnant vous-même les comportements que vous souhaitez développer chez les sportifs, vous leur donnez des repères concrets et favorisez leur adhésion à vos attentes."
    ],
    "ressources": [
      "L'apprentissage par observation — théorie de Bandura.",
      "La contagion émotionnelle dans le contexte sportif.",
      "L'identification des déclencheurs émotionnels.",
      "Les techniques de régulation émotionnelle.",
      "La routine de recentrage de l'entraîneur.",
      "L'identification des écarts entre ses attentes et ses comportements.",
      "L'analyse réflexive après une compétition.",
      "Question réflexive pour l'espace personnel",
      "Dans les moments difficiles de la compétition, ai-je adopté les comportements que j'attendais de mes sportifs ?",
      "Cette question pourrait notamment être intégrée à un bilan post-match personnalisé lorsque l'exemplarité constitue un axe de développement de l'entraîneur."
    ],
    "questions": []
  },
  {
    "id": "COHC_03",
    "dimension": "COHC",
    "title": "Alignement des décisions avec les valeurs",
    "affirmation": "Dans mes décisions, je reste fidèle aux valeurs que je défends, même lorsque les enjeux sportifs sont importants.",
    "practice": "Alignement des décisions avec ses valeurs.",
    "fort": [
      "Vous prenez régulièrement des décisions en accord avec les valeurs que vous défendez, même lorsque les enjeux sportifs sont importants.",
      "Cette cohérence contribue à renforcer votre crédibilité et permet aux sportifs de mieux comprendre les principes qui guident vos décisions."
    ],
    "renforcer": [
      "Vous prenez des décisions en accord avec vos valeurs dans certaines situations.",
      "Identifier les situations dans lesquelles les enjeux sportifs influencent vos décisions pourrait vous aider à maintenir un meilleur alignement entre vos valeurs et vos choix."
    ],
    "axe": [
      "Renforcer l'alignement entre vos valeurs et vos décisions, notamment lorsque les enjeux sportifs sont importants.",
      "En vous appuyant sur vos valeurs pour prendre vos décisions, vous pouvez construire une identité d'entraîneur plus affirmée et offrir aux sportifs des repères stables, indépendamment des résultats."
    ],
    "ressources": [
      "Identification et hiérarchisation de ses valeurs.",
      "Traduction des valeurs en comportements observables.",
      "Identification des conflits entre valeurs.",
      "Prise de décision sous pression.",
      "Construction de son identité d'entraîneur.",
      "Alignement entre valeurs personnelles et culture du club.",
      "Analyse des décisions prises en compétition."
    ],
    "questions": [
      "Quelles sont les valeurs qui guident mes décisions en tant qu'entraîneur ?",
      "Dans quelles situations ai-je le plus de difficultés à rester fidèle à mes valeurs ?",
      "Si le résultat de la compétition n'avait aucune importance, aurais-je pris la même décision ?",
      "Quelles valeurs mes sportifs pourraient-ils identifier en observant mes décisions ?"
    ]
  },
  {
    "id": "COHC_04",
    "dimension": "COHC",
    "title": "Reconnaissance de ses propres erreurs",
    "affirmation": "Lorsque je constate une erreur de ma part, je la reconnais auprès des sportifs concernés.",
    "practice": "Reconnaissance de ses propres erreurs.",
    "fort": [
      "Vous reconnaissez régulièrement vos propres erreurs auprès des sportifs concernés.",
      "Cette pratique contribue à renforcer la confiance mutuelle et montre aux sportifs que l'erreur peut faire partie d'un processus d'apprentissage, quel que soit le niveau d'expérience."
    ],
    "renforcer": [
      "Vous reconnaissez vos propres erreurs auprès des sportifs dans certaines situations.",
      "Identifier les situations dans lesquelles il vous est plus difficile de reconnaître une erreur pourrait vous aider à développer une posture plus ouverte et à renforcer votre crédibilité."
    ],
    "axe": [
      "Développer l'habitude de reconnaître vos propres erreurs auprès des sportifs concernés.",
      "En montrant votre capacité à reconnaître vos erreurs, vous pouvez favoriser un environnement dans lequel les sportifs apprennent à assumer leurs propres erreurs et à en tirer des enseignements."
    ],
    "ressources": [
      "L'humilité dans le leadership.",
      "La peur de perdre sa crédibilité ou son autorité.",
      "La responsabilité individuelle.",
      "La gestion constructive de ses propres erreurs.",
      "La restauration de la confiance après une erreur.",
      "L'apprentissage par l'exemple."
    ],
    "questions": [
      "Qu'est-ce qui pourrait m'empêcher de reconnaître une erreur devant mes sportifs ?",
      "Comment est-ce que je réagis lorsqu'un sportif me fait remarquer une erreur ?",
      "Quel exemple est-ce que je donne aux sportifs dans ma manière de gérer mes propres erreurs ?",
      "Quelle action puis-je entreprendre après avoir reconnu une erreur ?",
      "Si j'attends de mes sportifs qu'ils acceptent leurs erreurs et en tirent des enseignements, je peux leur montrer l'exemple en faisant de même."
    ]
  },
  {
    "id": "COHC_05",
    "dimension": "COHC",
    "title": "Respect des engagements",
    "affirmation": "Je respecte les engagements que je prends envers les sportifs.",
    "practice": "Respect des engagements envers les sportifs.",
    "fort": [
      "Vous respectez régulièrement les engagements que vous prenez envers les sportifs.",
      "Cette pratique renforce votre crédibilité et favorise une relation de confiance dans laquelle les sportifs peuvent s'appuyer sur votre parole."
    ],
    "renforcer": [
      "Vous respectez les engagements que vous prenez envers les sportifs dans certaines situations.",
      "Porter davantage attention à la faisabilité et au suivi de vos engagements pourrait renforcer la confiance que les sportifs accordent à votre parole."
    ],
    "axe": [
      "Développer votre capacité à prendre des engagements réalistes et à les respecter.",
      "En assurant une continuité entre vos engagements et vos actions, vous pouvez renforcer la confiance mutuelle et offrir aux sportifs un environnement plus stable et prévisible."
    ],
    "ressources": [
      "La construction et le maintien de la confiance.",
      "L'intégrité comportementale — Simons (2002).",
      "L'identification des engagements explicites et implicites.",
      "La prise d'engagements réalistes.",
      "Le suivi de ses engagements.",
      "La communication lorsqu'un engagement ne peut être respecté."
    ],
    "questions": [
      "Quels engagements ai-je pris récemment envers mes sportifs ?",
      "Lesquels ai-je effectivement respectés ?",
      "Est-ce que je prends parfois des engagements sous le coup de l'émotion ou pour répondre à une attente immédiate ?",
      "Comment est-ce que je communique lorsqu'un engagement ne peut plus être respecté ?",
      "Mes sportifs peuvent-ils considérer ma parole comme un repère fiable ?",
      "La confiance se construit progressivement à travers la cohérence entre les engagements pris et les actions réalisées."
    ]
  },
  {
    "id": "CLIM_01",
    "dimension": "CLIM",
    "title": "Recherche autonome de solutions",
    "affirmation": "Lorsque les sportifs rencontrent une difficulté, je les encourage à proposer leurs propres solutions.",
    "practice": "Soutien à la recherche autonome de solutions.",
    "fort": [
      "Vous encouragez régulièrement les sportifs à proposer leurs propres solutions lorsqu'ils rencontrent une difficulté.",
      "Cette pratique favorise le développement de leur autonomie, de leur capacité à prendre des décisions et de leur confiance dans leurs propres ressources."
    ],
    "renforcer": [
      "Vous encouragez les sportifs à proposer leurs propres solutions dans certaines situations.",
      "Leur donner plus régulièrement l'occasion de réfléchir et d'expérimenter leurs solutions pourrait renforcer leur autonomie et leur capacité à faire face aux difficultés."
    ],
    "axe": [
      "Développer votre capacité à accompagner les sportifs dans la recherche de leurs propres solutions.",
      "En leur donnant davantage d'occasions de réfléchir, de prendre des décisions et d'expérimenter, vous les aidez à développer des ressources qu'ils pourront mobiliser de manière autonome dans différentes situations sportives."
    ],
    "ressources": [
      "Le questionnement ouvert.",
      "La découverte guidée.",
      "La résolution de problèmes.",
      "La posture de coach versus la posture d'expert.",
      "L'expérimentation et l'apprentissage par l'expérience.",
      "Le développement de la prise de décision.",
      "L'adaptation du niveau d'accompagnement à l'autonomie du sportif."
    ],
    "questions": [
      "Lorsque mes sportifs rencontrent une difficulté, quel est mon premier réflexe ?",
      "Est-ce que je leur laisse suffisamment de temps pour réfléchir avant d'intervenir ?",
      "Comment est-ce que je réagis lorsqu'un sportif propose une solution différente de la mienne ?",
      "Mes interventions permettent-elles aux sportifs de devenir progressivement moins dépendants de mes consignes ?",
      "L'objectif n'est pas uniquement d'aider les sportifs à résoudre une difficulté, mais de développer leur capacité à résoudre eux-mêmes les difficultés qu'ils rencontreront."
    ]
  },
  {
    "id": "CLIM_02",
    "dimension": "CLIM",
    "title": "Reconnaissance des progrès individuels",
    "affirmation": "Je souligne auprès des sportifs les progrès qu'ils réalisent par rapport à leur niveau de départ.",
    "practice": "Valorisation des progrès individuels.",
    "fort": [
      "Vous soulignez régulièrement les progrès réalisés par les sportifs par rapport à leur niveau de départ.",
      "Cette pratique les aide à prendre conscience de leur évolution, à renforcer leur sentiment de compétence et à maintenir leur motivation."
    ],
    "renforcer": [
      "Vous soulignez les progrès individuels des sportifs dans certaines situations.",
      "Rendre cette pratique plus régulière pourrait les aider à mieux percevoir leur évolution, y compris lorsque celle-ci ne se traduit pas encore par de meilleurs résultats sportifs."
    ],
    "axe": [
      "Développer l'habitude d'identifier et de valoriser les progrès individuels des sportifs.",
      "En les aidant à prendre conscience du chemin parcouru, vous pouvez renforcer leur confiance dans leurs capacités à progresser et favoriser leur engagement dans les apprentissages."
    ],
    "ressources": [
      "Les objectifs de résultat, de performance et de processus.",
      "L'identification d'indicateurs de progression individuels.",
      "Le feedback positif, factuel et spécifique.",
      "Le journal de progression du sportif.",
      "L'autoévaluation des progrès par le sportif.",
      "Le développement du sentiment de compétence.",
      "Le climat motivationnel orienté vers la maîtrise."
    ],
    "questions": [
      "Sur quels critères est-ce que j'évalue la progression de mes sportifs ?",
      "Suis-je capable d'identifier leurs progrès indépendamment de leurs résultats ?",
      "Est-ce que je valorise également leurs progrès mentaux et comportementaux ?",
      "Comment puis-je aider mes sportifs à reconnaître eux-mêmes leurs progrès ?",
      "Un sportif qui ne gagne pas peut néanmoins progresser. Encore faut-il qu'il puisse prendre conscience de cette progression."
    ]
  },
  {
    "id": "CLIM_03",
    "dimension": "CLIM",
    "title": "Participation active de chaque sportif",
    "affirmation": "Je donne à chaque sportif des occasions de participer activement, quel que soit son niveau de performance.",
    "practice": "Inclusion et participation active des sportifs.",
    "fort": [
      "Vous donnez régulièrement à chaque sportif des occasions de participer activement, quel que soit son niveau de performance.",
      "Cette pratique favorise le sentiment d'appartenance, l'engagement et le développement du potentiel de chacun."
    ],
    "renforcer": [
      "Vous donnez à chaque sportif des occasions de participer activement dans certaines situations.",
      "Porter davantage attention aux possibilités de participation offertes à chacun pourrait renforcer leur engagement et leur sentiment d'appartenance."
    ],
    "axe": [
      "Développer votre capacité à créer des occasions de participation active pour chaque sportif, indépendamment de son niveau de performance.",
      "En permettant à chacun de contribuer, d'expérimenter et de progresser, vous favorisez un environnement dans lequel chaque sportif peut trouver sa place et développer ses compétences."
    ],
    "ressources": [
      "Les trois besoins psychologiques fondamentaux.",
      "L'équité et l'inclusion dans le sport.",
      "L'identification des sportifs en retrait.",
      "La gestion de l'hétérogénéité d'un groupe.",
      "La distribution des rôles et des responsabilités.",
      "L'adaptation des modalités de participation.",
      "L'observation du niveau d'engagement individuel."
    ],
    "questions": [
      "Est-ce que chaque sportif trouve sa place dans les activités que je propose ?",
      "Est-ce que j'accorde davantage d'attention aux sportifs les plus performants ?",
      "Quels sportifs participent le moins activement et pour quelles raisons ?",
      "Comment puis-je créer davantage d'occasions de participation sans compromettre les objectifs de performance ?",
      "Est-ce que chaque sportif a la possibilité de contribuer à sa manière ?",
      "Chaque sportif a besoin d'occasions de participer pour pouvoir développer son potentiel, et pas uniquement parce qu'il a déjà démontré son potentiel."
    ]
  },
  {
    "id": "CLIM_04",
    "dimension": "CLIM",
    "title": "Attitude face aux erreurs des sportifs",
    "affirmation": "Face aux erreurs des sportifs, je conserve une attitude qui les encourage à continuer à prendre des initiatives.",
    "practice": "Maintien d'une attitude favorable à la prise d'initiative face aux erreurs.",
    "fort": [
      "Vous adoptez régulièrement une attitude qui encourage les sportifs à continuer à prendre des initiatives malgré leurs erreurs.",
      "Cette pratique favorise un environnement dans lequel les sportifs peuvent expérimenter, apprendre et développer leur confiance sans être excessivement préoccupés par la peur de se tromper."
    ],
    "renforcer": [
      "Vous adoptez une attitude favorable à la prise d'initiative face aux erreurs des sportifs dans certaines situations.",
      "Porter davantage attention à vos réactions, notamment lorsque les erreurs se répètent ou que les enjeux sportifs augmentent, pourrait aider les sportifs à maintenir leur engagement et leur volonté d'expérimenter."
    ],
    "axe": [
      "Développer votre capacité à adopter une attitude qui encourage les sportifs à poursuivre leurs initiatives malgré leurs erreurs.",
      "En créant des conditions dans lesquelles les sportifs peuvent se tromper et apprendre de leurs erreurs, vous favorisez leur confiance, leur autonomie et leur capacité à prendre des décisions."
    ],
    "ressources": [
      "La sécurité psychologique dans le sport.",
      "La peur de l'échec et la peur de décevoir.",
      "L'analyse des causes d'une erreur.",
      "Le feedback constructif face aux erreurs.",
      "La régulation émotionnelle de l'entraîneur.",
      "Le développement d'un climat orienté vers les apprentissages.",
      "L'observation des comportements d'évitement.",
      "La communication verbale, non verbale et paraverbale."
    ],
    "questions": [
      "Comment est-ce que je réagis lorsqu'un sportif commet une erreur ?",
      "Ma réaction est-elle différente lorsque cette erreur influence le résultat ?",
      "Est-ce que mes sportifs cherchent davantage à réussir leurs actions ou à éviter de commettre des erreurs ?",
      "Comment mes sportifs réagissent-ils après mes interventions ?",
      "Est-ce que je questionne également ma propre contribution aux erreurs des sportifs ?",
      "Un sportif préoccupé par la nécessité d'éviter les erreurs risque de consacrer moins de ressources à la recherche de solutions, à la prise d'initiative et à l'apprentissage."
    ]
  },
  {
    "id": "CLIM_05",
    "dimension": "CLIM",
    "title": "Reconnaissance des efforts",
    "affirmation": "Je reconnais les efforts des sportifs, indépendamment de leurs résultats.",
    "practice": "Valorisation des efforts indépendamment des résultats.",
    "fort": [
      "Vous reconnaissez régulièrement les efforts des sportifs, indépendamment de leurs résultats.",
      "Cette pratique favorise leur engagement et les aide à accorder de l'importance aux actions sur lesquelles ils peuvent agir, même lorsque les résultats ne correspondent pas à leurs attentes."
    ],
    "renforcer": [
      "Vous reconnaissez les efforts des sportifs dans certaines situations, indépendamment de leurs résultats.",
      "Rendre cette pratique plus régulière, notamment lorsque les résultats sont décevants, pourrait aider les sportifs à maintenir leur motivation et leur engagement dans les apprentissages."
    ],
    "axe": [
      "Développer l'habitude de reconnaître les efforts des sportifs, indépendamment de leurs résultats.",
      "En valorisant leur investissement dans les apprentissages et la réalisation de leurs objectifs, vous les encouragez à se concentrer sur les éléments qu'ils peuvent maîtriser et à persévérer face aux difficultés."
    ],
    "ressources": [
      "Les facteurs contrôlables et non contrôlables.",
      "Les objectifs de processus.",
      "Le climat motivationnel orienté vers la maîtrise.",
      "Le renforcement positif.",
      "La reconnaissance des efforts mentaux et comportementaux.",
      "Le dosage et l'orientation des efforts.",
      "La motivation autonome."
    ],
    "questions": [
      "Est-ce que ma reconnaissance des efforts varie selon le résultat de la compétition ?",
      "Quels types d'efforts est-ce que je valorise le plus souvent ?",
      "Est-ce que je reconnais également les efforts qui ne sont pas directement visibles dans la performance ?",
      "Comment puis-je aider les sportifs à reconnaître eux-mêmes la qualité de leur investissement ?",
      "Distinction avec les autres affirmations",
      "Le résultat ne reflète pas toujours la qualité de l'investissement du sportif. Reconnaître ses efforts, c'est donner de la valeur au processus qui contribue à sa progression."
    ]
  },
  {
    "id": "CLIM_06",
    "dimension": "CLIM",
    "title": "Intérêt porté à la personne au-delà de sa performance",
    "affirmation": "Je prends le temps de m'intéresser aux sportifs au-delà de leurs performances sportives.",
    "practice": "Reconnaissance du sportif en tant que personne.",
    "fort": [
      "Vous prenez régulièrement le temps de vous intéresser aux sportifs au-delà de leurs performances sportives.",
      "Cette pratique contribue à développer une relation de confiance dans laquelle les sportifs peuvent se sentir reconnus et considérés en tant que personnes, indépendamment de leurs résultats."
    ],
    "renforcer": [
      "Vous vous intéressez aux sportifs au-delà de leurs performances dans certaines situations.",
      "Accorder plus régulièrement du temps à ces échanges pourrait vous aider à mieux comprendre leurs besoins et à renforcer la qualité de votre relation avec eux."
    ],
    "axe": [
      "Développer l'habitude de vous intéresser aux sportifs au-delà de leurs performances sportives.",
      "En accordant de l'attention à la personne derrière le sportif, vous pouvez favoriser son sentiment d'appartenance, renforcer la confiance mutuelle et mieux comprendre les facteurs susceptibles d'influencer son engagement."
    ],
    "ressources": [
      "Les trois besoins psychologiques fondamentaux.",
      "La qualité de la relation entraîneur-sportif — modèle des 3+1C de Jowett.",
      "L'écoute active.",
      "L'empathie dans la posture d'entraîneur.",
      "La prise en compte de l'environnement du sportif.",
      "Les limites de la relation entraîneur-sportif.",
      "L'identité sportive et l'identité personnelle.",
      "Le maintien du lien avec les sportifs blessés ou non sélectionnés."
    ],
    "questions": [
      "Que connais-je de mes sportifs au-delà de leurs compétences sportives ?",
      "Est-ce que la qualité de mes échanges varie en fonction de leurs performances ?",
      "Comment est-ce que je maintiens le lien avec les sportifs blessés ou non sélectionnés ?",
      "Mes sportifs se sentent-ils considérés indépendamment de leur contribution aux résultats ?",
      "Est-ce que je respecte leurs limites lorsqu'ils ne souhaitent pas partager certains aspects de leur vie personnelle ?",
      "Le sportif a besoin de se sentir reconnu non seulement pour ce qu'il réalise, mais également pour ce qu'il est."
    ]
  },
  {
    "id": "COND_01",
    "dimension": "COND",
    "title": "Lien entre entraînement et compétition",
    "affirmation": "# O’MIND Coach | Cahier des charges fonctionnel",
    "practice": "Mise en évidence du lien entre entraînement et compétition.",
    "fort": [
      "Vous établissez régulièrement des liens entre les exercices proposés à l'entraînement et les situations de compétition.",
      "Cette pratique aide les sportifs à donner du sens à leurs apprentissages et à identifier les situations dans lesquelles ils pourront mobiliser leurs acquis."
    ],
    "renforcer": [
      "Vous établissez occasionnellement des liens entre les exercices proposés à l'entraînement et les situations de compétition.",
      "Rendre cette pratique plus régulière pourrait aider les sportifs à mieux comprendre l'utilité de leurs apprentissages et à identifier les occasions de les mobiliser en compétition."
    ],
    "axe": [
      "Développer l'habitude d'établir des liens entre les exercices proposés à l'entraînement et les situations de compétition.",
      "En aidant les sportifs à comprendre quand et dans quelles situations utiliser leurs acquis, vous favorisez une participation plus consciente aux apprentissages et leur transfert en compétition."
    ],
    "ressources": [
      "Donner du sens aux apprentissages.",
      "Le transfert des acquis entre entraînement et compétition.",
      "Les objectifs de processus.",
      "L'identification des situations d'utilisation des compétences.",
      "Le débriefing pédagogique.",
      "Le questionnement favorisant la compréhension des apprentissages."
    ],
    "questions": [
      "Mes sportifs comprennent-ils le lien entre ce que nous travaillons à l'entraînement et ce que j'attends d'eux en compétition ?",
      "Sont-ils capables d'identifier eux-mêmes les situations dans lesquelles ils peuvent mobiliser leurs acquis ?",
      "Est-ce que je fais référence aux apprentissages réalisés à l'entraînement lors de mes débriefings de compétition ?",
      "L'objectif n'est pas uniquement de savoir réaliser un exercice, mais de comprendre quand et pourquoi mobiliser les compétences qu'il permet de développer."
    ]
  },
  {
    "id": "COND_02",
    "dimension": "COND",
    "title": "Orientation de l'attention",
    "affirmation": "Je donne aux sportifs des repères pour orienter leur attention pendant les exercices.",
    "practice": "Orientation de l'attention des sportifs.",
    "fort": [
      "Vous donnez régulièrement aux sportifs des repères sur lesquels orienter leur attention.",
      "Cette pratique les aide à sélectionner les informations pertinentes, à mobiliser leurs ressources attentionnelles et à favoriser la qualité de leurs apprentissages."
    ],
    "renforcer": [
      "Vous précisez aux sportifs sur quoi porter leur attention dans certaines situations.",
      "Identifier plus régulièrement les éléments essentiels auxquels les sportifs doivent être attentifs pourrait les aider à mieux mobiliser leurs ressources attentionnelles pendant les exercices."
    ],
    "axe": [
      "Développer votre capacité à donner aux sportifs des repères attentionnels adaptés aux exercices proposés.",
      "En les aidant à identifier les informations pertinentes, vous favorisez leur concentration, la qualité de leurs apprentissages et le développement progressif de leur autonomie attentionnelle."
    ],
    "ressources": [
      "Les repères attentionnels.",
      "Le modèle attentionnel de Nideffer.",
      "Le focus attentionnel interne et externe.",
      "La flexibilité attentionnelle.",
      "La gestion de la charge cognitive.",
      "L'alternance entre mobilisation et récupération attentionnelles.",
      "L'identification des signes de décrochage attentionnel.",
      "Les routines de recentrage.",
      "La gestion de l'attention au sein d'un groupe."
    ],
    "questions": [
      "Lorsque je demande aux sportifs de se concentrer, savent-ils précisément sur quoi ?",
      "Comment est-ce que j'identifie une baisse de disponibilité attentionnelle ?",
      "Est-ce que j'adapte les exigences attentionnelles à l'âge, à l'expérience et à l'état de fatigue des sportifs ?",
      "Est-ce que je prévois des moments de récupération attentionnelle pendant mes entraînements ?",
      "Mes sportifs sont-ils progressivement capables d'identifier leurs propres repères attentionnels ?",
      "L'objectif n'est pas de demander aux sportifs d'être constamment concentrés, mais de leur apprendre à mobiliser les bonnes ressources attentionnelles au bon moment."
    ]
  },
  {
    "id": "COND_03",
    "dimension": "COND",
    "title": "Adaptation du niveau de difficulté",
    "affirmation": "Lorsque je constate qu'un exercice est trop facile ou trop difficile pour les sportifs, j'en ajuste le niveau de difficulté.",
    "practice": "Adaptation des exigences aux capacités des sportifs.",
    "fort": [
      "Vous ajustez régulièrement le niveau de difficulté des exercices lorsque celui-ci ne correspond pas aux capacités des sportifs.",
      "Cette pratique favorise leur engagement et leur progression en leur proposant des défis suffisamment stimulants et accessibles."
    ],
    "renforcer": [
      "Vous ajustez le niveau de difficulté des exercices dans certaines situations.",
      "Porter davantage attention aux signes indiquant qu'un exercice est trop facile ou trop difficile pourrait vous aider à mieux adapter les conditions d'apprentissage aux besoins des sportifs."
    ],
    "axe": [
      "Développer votre capacité à ajuster le niveau de difficulté des exercices aux capacités des sportifs.",
      "En leur proposant des défis adaptés à leur niveau, vous favorisez leur engagement, leur sentiment de compétence et leur progression."
    ],
    "ressources": [
      "Le Challenge Point Framework.",
      "La zone proximale de développement.",
      "L'identification des signes de surcharge cognitive.",
      "L'observation des comportements de désengagement.",
      "La différenciation pédagogique.",
      "L'adaptation des contraintes de l'exercice.",
      "La gestion de l'hétérogénéité d'un groupe.",
      "L'alternance entre stimulation et récupération attentionnelles."
    ],
    "questions": [
      "Comment est-ce que j'identifie qu'un exercice est trop facile ou trop difficile ?",
      "Lorsque les sportifs décrochent, est-ce que je questionne également la pertinence du niveau de difficulté ?",
      "Comment est-ce que je prends en compte les différences de niveau au sein d'un groupe ?",
      "Est-ce que j'adapte mes exercices en fonction des ressources disponibles des sportifs le jour de l'entraînement ?",
      "L'objectif n'est pas de rendre les exercices faciles, mais de proposer un niveau de difficulté qui stimule les apprentissages sans dépasser excessivement les ressources disponibles du sportif."
    ]
  },
  {
    "id": "COND_04",
    "dimension": "COND",
    "title": "Préparation aux exigences de la compétition",
    "affirmation": "Je crée à l'entraînement des conditions qui permettent aux sportifs de se préparer aux exigences de la compétition.",
    "practice": "Préparation à la mobilisation des acquis en compétition.",
    "fort": [
      "Vous créez régulièrement à l'entraînement des conditions qui préparent les sportifs aux exigences de la compétition.",
      "Cette pratique favorise leur capacité à mobiliser leurs acquis, à s'adapter aux contraintes de la compétition et à faire face aux situations imprévues."
    ],
    "renforcer": [
      "Vous créez des conditions d'entraînement qui préparent les sportifs aux exigences de la compétition dans certaines situations.",
      "Intégrer plus régulièrement les différentes contraintes auxquelles les sportifs peuvent être confrontés en compétition pourrait renforcer leur capacité d'adaptation et faciliter la mobilisation de leurs acquis."
    ],
    "axe": [
      "Développer votre capacité à intégrer les exigences de la compétition dans les situations d'entraînement.",
      "En permettant aux sportifs d'expérimenter différentes conditions de réalisation, vous les aidez à développer les ressources nécessaires pour mobiliser leurs compétences et s'adapter aux situations rencontrées en compétition."
    ],
    "ressources": [
      "L'acquisition et l'automatisation des compétences.",
      "Le transfert des apprentissages en compétition.",
      "L'entraînement sous pression (pressure training).",
      "L'influence du stress sur les automatismes.",
      "La flexibilité attentionnelle.",
      "Les routines de performance et de recentrage.",
      "La gestion des imprévus.",
      "L'identification des exigences mentales spécifiques à chaque discipline sportive.",
      "Le débriefing après une mise en situation sous pression."
    ],
    "questions": [
      "Quelles sont les principales exigences mentales auxquelles mes sportifs sont confrontés en compétition ?",
      "Est-ce que mes entraînements les préparent suffisamment à ces exigences ?",
      "Quelles compétences mes sportifs maîtrisent-ils à l'entraînement mais ont-ils du mal à mobiliser en compétition ?",
      "Comment puis-je introduire progressivement des contraintes sans compromettre la qualité des apprentissages ?",
      "Est-ce que mes sportifs sont capables de mobiliser leurs acquis sans mes interventions ?",
      "Préparer les sportifs à performer, ce n'est pas uniquement développer leurs compétences, mais également leur capacité à les mobiliser lorsque les conditions deviennent plus exigeantes."
    ]
  },
  {
    "id": "COND_05",
    "dimension": "COND",
    "title": "Gestion de la quantité d'informations",
    "affirmation": "Je limite le nombre d'informations que je transmets simultanément aux sportifs.",
    "practice": "Adaptation de la quantité d'informations transmises.",
    "fort": [
      "Vous limitez régulièrement le nombre d'informations que vous transmettez simultanément aux sportifs.",
      "Cette pratique facilite le traitement et l'assimilation des informations et aide les sportifs à concentrer leur attention sur les éléments essentiels à la réalisation de leurs actions."
    ],
    "renforcer": [
      "Vous limitez le nombre d'informations transmises simultanément aux sportifs dans certaines situations.",
      "Porter davantage attention à la quantité et à la complexité des informations transmises pourrait faciliter leur assimilation et leur utilisation par les sportifs."
    ],
    "axe": [
      "Développer votre capacité à sélectionner et à hiérarchiser les informations que vous transmettez aux sportifs.",
      "En privilégiant les informations essentielles et en les introduisant progressivement, vous aidez les sportifs à mieux mobiliser leurs ressources cognitives et attentionnelles pour réaliser leurs actions."
    ],
    "ressources": [
      "Le fonctionnement de la mémoire de travail.",
      "La théorie de la charge cognitive.",
      "Les effets du stress sur le traitement des informations.",
      "La sélection et la hiérarchisation des messages.",
      "La structuration progressive des consignes.",
      "L'utilisation de mots-clés.",
      "L'identification des signes de surcharge cognitive.",
      "La communication avant et pendant la compétition.",
      "L'adaptation des informations à l'âge et à l'expérience des sportifs."
    ],
    "questions": [
      "Parmi les informations que je transmets, lesquelles sont réellement essentielles à ce moment-là ?",
      "Est-ce que je laisse suffisamment de temps aux sportifs pour assimiler les informations avant d'en introduire de nouvelles ?",
      "Comment est-ce que j'identifie une surcharge cognitive chez mes sportifs ?",
      "Est-ce que j'adapte la quantité d'informations lorsque les sportifs sont sous pression ?",
      "Que retiennent réellement mes sportifs de mes interventions d'avant-match ou de mi-temps ?",
      "L'efficacité d'une intervention ne dépend pas de la quantité d'informations transmises, mais de la capacité des sportifs à les assimiler et à les mobiliser au moment opportun."
    ]
  },
  {
    "id": "CONS_01",
    "dimension": "CONS",
    "title": "Prise de recul sur ses interventions",
    "affirmation": "Je prends le temps d'identifier ce que je pourrais améliorer dans mes interventions auprès des sportifs.",
    "practice": "Analyse réflexive de ses interventions.",
    "fort": [
      "Vous prenez régulièrement le temps d'identifier ce que vous pourriez améliorer dans vos interventions auprès des sportifs.",
      "Cette pratique favorise votre développement en tant qu'entraîneur et vous aide à faire évoluer vos interventions en fonction des situations rencontrées et des besoins des sportifs."
    ],
    "renforcer": [
      "Vous prenez parfois le temps d'identifier des possibilités d'amélioration dans vos interventions auprès des sportifs.",
      "Rendre cette démarche plus régulière pourrait vous aider à mieux comprendre votre fonctionnement, à identifier vos habitudes et à développer de nouvelles possibilités d'intervention."
    ],
    "axe": [
      "Développer l'habitude de prendre du recul sur vos interventions auprès des sportifs.",
      "En identifiant ce qui fonctionne et ce que vous pourriez améliorer, vous transformez vos expériences quotidiennes en occasions d'apprentissage et de développement professionnel."
    ],
    "ressources": [
      "La pratique réflexive de l'entraîneur.",
      "Le cycle d'apprentissage de Kolb.",
      "Le journal de bord de l'entraîneur.",
      "La distinction entre faits et interprétations.",
      "L'analyse des situations réussies et difficiles.",
      "L'identification de ses habitudes comportementales.",
      "La définition d'objectifs de développement individuels.",
      "La démarche d'amélioration continue."
    ],
    "questions": [
      "Qu'est-ce qui a bien fonctionné dans mes interventions ?",
      "Quelles difficultés ai-je rencontrées ?",
      "Qu'ai-je observé dans les comportements de mes sportifs ?",
      "Qu'aurais-je pu faire différemment ?",
      "Qu'est-ce que je souhaite maintenir dans mes pratiques ?",
      "Qu'est-ce que je souhaite améliorer lors de ma prochaine intervention ?",
      "Ce n'est pas uniquement l'expérience qui permet à l'entraîneur de se développer, mais aussi sa capacité à en tirer des enseignements."
    ]
  },
  {
    "id": "CONS_02",
    "dimension": "CONS",
    "title": "Conscience de l'influence de ses émotions",
    "affirmation": "Je remarque lorsque mes émotions influencent ma manière d'intervenir auprès des sportifs.",
    "practice": "Prise de conscience de l'influence de ses émotions sur ses interventions.",
    "fort": [
      "Vous remarquez régulièrement lorsque vos émotions influencent votre manière d'intervenir auprès des sportifs.",
      "Cette prise de conscience vous aide à mieux comprendre vos réactions et à ajuster vos interventions en fonction des besoins de la situation."
    ],
    "renforcer": [
      "Vous remarquez l'influence de vos émotions sur vos interventions dans certaines situations.",
      "Porter davantage attention à vos réactions émotionnelles, notamment lorsque les enjeux sportifs sont importants, pourrait vous aider à mieux comprendre votre fonctionnement et à adapter votre posture."
    ],
    "axe": [
      "Développer votre capacité à reconnaître l'influence de vos émotions sur votre manière d'intervenir auprès des sportifs.",
      "En prenant conscience de vos réactions émotionnelles, vous pouvez développer une plus grande liberté dans le choix de vos comportements et mieux adapter vos interventions aux situations rencontrées."
    ],
    "ressources": [
      "La roue des émotions.",
      "L'identification des déclencheurs émotionnels.",
      "La reconnaissance des signaux corporels.",
      "Le journal émotionnel de l'entraîneur.",
      "L'observation de sa communication verbale, non verbale et paraverbale.",
      "La contagion émotionnelle.",
      "L'analyse vidéo de ses interventions.",
      "Les techniques de régulation émotionnelle.",
      "La routine de recentrage de l'entraîneur.",
      "Outil pour le futur journal de bord",
      "Situation",
      "Que s'est-il passé ?",
      "Émotion",
      "Qu'ai-je ressenti ?",
      "Comportement",
      "Comment cette émotion a-t-elle influencé mon intervention ?",
      "Observation",
      "Comment les sportifs ont-ils réagi ?",
      "Ajustement",
      "Comment pourrais-je intervenir dans une situation similaire ?"
    ],
    "questions": [
      "Quelles situations déclenchent chez moi les réactions émotionnelles les plus fortes ?",
      "Comment mon ton, mes gestes et mes paroles évoluent-ils lorsque je suis sous pression ?",
      "Est-ce que mes émotions influencent la quantité de consignes que je donne ?",
      "Quels signaux corporels pourraient m'aider à reconnaître plus rapidement mes réactions émotionnelles ?",
      "Comment mes sportifs perçoivent-ils mes interventions lorsque je ressens des émotions fortes ?",
      "L'objectif n'est pas de neutraliser ses émotions, mais de prendre conscience de leur influence afin de pouvoir choisir la manière dont on intervient."
    ]
  },
  {
    "id": "CONS_03",
    "dimension": "CONS",
    "title": "Conscience de son influence sur les sportifs",
    "affirmation": "Je prête attention à l'influence de mes comportements sur les réactions des sportifs.",
    "practice": "Conscience de son impact sur les sportifs.",
    "fort": [
      "Vous prêtez régulièrement attention à l'influence de vos comportements sur les réactions des sportifs.",
      "Cette prise de conscience vous aide à mieux comprendre comment votre attitude, vos paroles et vos réactions peuvent influencer leur état émotionnel, leur engagement et leurs comportements."
    ],
    "renforcer": [
      "Vous prêtez attention à l'influence de vos comportements sur les réactions des sportifs dans certaines situations.",
      "Porter davantage attention aux réactions des sportifs, notamment dans les situations à forte charge émotionnelle, pourrait vous aider à mieux comprendre l'impact de votre posture."
    ],
    "axe": [
      "Développer votre conscience de l'influence de vos propres comportements sur les sportifs.",
      "En prêtant davantage attention à leurs réactions, vous pouvez mieux comprendre les effets de vos paroles, de votre ton, de vos gestes et de votre attitude, et ajuster vos interventions en fonction de l'impact recherché.",
      "Exemples de prise de conscience"
    ],
    "ressources": [
      "Je recentrerais également la bibliothèque sur les notions suivantes :",
      "La contagion émotionnelle.",
      "L'apprentissage par observation — Bandura.",
      "L'influence sociale des émotions — modèle EASI de Van Kleef.",
      "L'impact de la communication non verbale et paraverbale.",
      "La distinction entre intention et impact.",
      "La conscience de son attitude corporelle.",
      "L'influence de l'entraîneur sur l'état mental collectif.",
      "L'observation vidéo de ses propres comportements.",
      "- Points de vigilance — Documentation interne",
      "- Fondements scientifiques",
      "- Exemples pour la future bibliothèque",
      "L'entraîneur influence les sportifs non seulement par ce qu'il leur demande de faire, mais aussi par ce qu'il exprime et par la manière dont il se comporte."
    ],
    "questions": []
  },
  {
    "id": "CONS_05",
    "dimension": "CONS",
    "title": "Recherche du regard des sportifs",
    "affirmation": "Je demande aux sportifs comment ils perçoivent ma manière d'intervenir auprès d'eux.",
    "practice": "Recherche active du feedback des sportifs.",
    "fort": [
      "Vous demandez régulièrement aux sportifs comment ils perçoivent votre manière d'intervenir auprès d'eux.",
      "Cette pratique vous permet de mieux comprendre comment vos interventions sont vécues par les sportifs et d'enrichir votre connaissance de votre propre fonctionnement."
    ],
    "renforcer": [
      "Vous demandez aux sportifs comment ils perçoivent vos interventions dans certaines situations.",
      "Rendre ces échanges plus réguliers pourrait vous aider à mieux comprendre leurs perceptions et à identifier les écarts éventuels entre vos intentions et leur vécu."
    ],
    "axe": [
      "Développer l'habitude d'échanger avec les sportifs sur la manière dont ils perçoivent vos interventions.",
      "En leur donnant l'occasion d'exprimer leur ressenti et leur point de vue, vous accédez à des informations complémentaires qui peuvent vous aider à mieux comprendre votre impact et à faire évoluer votre posture."
    ],
    "ressources": [
      "Adapter la recherche de feedback à l'âge et à la maturité des sportifs.",
      "Apprendre aux jeunes sportifs à exprimer leur ressenti.",
      "Créer les conditions favorables à un dialogue sincère.",
      "Formuler des questions ouvertes et neutres.",
      "Recevoir un feedback sans se mettre sur la défensive.",
      "Identifier les écarts entre intention et perception.",
      "Organiser des moments d'échange individuels et collectifs.",
      "Distinction entre les trois pratiques de conscience de soi",
      "Pour mieux comprendre son impact sur les sportifs, l'entraîneur gagne à s'intéresser non seulement à ce qu'il observe, mais également à ce que les sportifs ressentent et perçoivent."
    ],
    "questions": []
  },
  {
    "id": "CONS_06",
    "dimension": "CONS",
    "title": "Expérimentation de nouvelles pratiques",
    "affirmation": "Lorsque j'identifie un axe d'amélioration dans mes pratiques, j'expérimente une nouvelle manière d'intervenir.",
    "practice": "Expérimentation de nouvelles manières d'intervenir.",
    "fort": [
      "Vous expérimentez régulièrement de nouvelles manières d'intervenir lorsque vous identifiez un axe d'amélioration dans vos pratiques.",
      "Cette démarche vous permet d'enrichir progressivement votre répertoire d'interventions et de développer votre capacité à vous adapter aux besoins des sportifs."
    ],
    "renforcer": [
      "Vous expérimentez de nouvelles manières d'intervenir dans certaines situations lorsque vous identifiez un axe d'amélioration.",
      "Transformer plus régulièrement vos réflexions en expérimentations concrètes pourrait vous aider à élargir vos possibilités d'intervention et à faire évoluer vos pratiques."
    ],
    "axe": [
      "Développer l'habitude d'expérimenter de nouvelles manières d'intervenir lorsque vous identifiez un axe d'amélioration.",
      "En explorant différentes approches, vous pouvez découvrir de nouvelles possibilités d'accompagnement et identifier celles qui répondent le mieux aux besoins de vos sportifs."
    ],
    "ressources": [
      "Le cycle d'apprentissage expérientiel de Kolb.",
      "La démarche d'amélioration continue.",
      "La définition d'objectifs de développement.",
      "L'identification des habitudes comportementales.",
      "L'expérimentation de nouvelles pratiques.",
      "L'observation des effets d'un changement.",
      "L'évaluation et l'ajustement de ses interventions.",
      "Le développement de nouvelles habitudes.",
      "Application dans le futur espace personnel O'MIND Coach",
      "Cette démarche permettrait de faire le lien entre le bilan initial, les outils proposés dans l'espace personnel et leur application concrète sur le terrain.",
      "Tout comme les sportifs, l'entraîneur développe ses compétences en expérimentant, en observant les effets de ses actions et en ajustant progressivement ses pratiques.",
      "Public cible d'O'MIND Coach",
      "O'MIND Coach s'adresse aux entraîneurs qui accompagnent des sportifs dans une démarche de progression, de développement de leur potentiel et de préparation à la compétition.",
      "Le questionnaire est destiné aux entraîneurs de sports individuels et collectifs, indépendamment de l'âge des sportifs, de leur niveau de performance ou de leurs éventuelles situations de handicap.",
      "Il n'a pas été spécifiquement conçu pour les encadrants d'activités physiques et sportives exclusivement orientées vers le loisir, sans objectif de compétition.",
      "Limites méthodologiques d'O'MIND Coach",
      "O'MIND Coach est un questionnaire d'autoévaluation à visée réflexive et développementale.",
      "Les résultats reflètent la fréquence des pratiques déclarées par l'entraîneur au cours des trois derniers mois. Ils ne constituent ni une mesure objective de ses compétences, ni une évaluation directe de son efficacité ou de son impact sur les sportifs.",
      "Les réponses peuvent être influencées par différents facteurs, notamment la désirabilité sociale, les biais de perception, les limites de la mémoire, le niveau de conscience de soi et le contexte sportif."
    ],
    "questions": []
  }
];

/** Ordre provisoire fixe, identique pour tous — à valider par Aga. */
export const COACH5C_ORDER = [
  "COMC_01",
  "CLIM_01",
  "CONS_01",
  "COHC_01",
  "COND_01",
  "COMC_02",
  "CLIM_02",
  "CONS_02",
  "COHC_02",
  "COND_02",
  "COMC_03",
  "CLIM_03",
  "CONS_03",
  "COHC_03",
  "COND_03",
  "COMC_04",
  "CLIM_04",
  "CONS_05",
  "COHC_04",
  "COND_04",
  "COMC_05",
  "CLIM_05",
  "CONS_06",
  "COHC_05",
  "COND_05",
  "COMC_06",
  "CLIM_06"
];

/** Fondements scientifiques : références par dimension (rubrique dédiée). */
export const COACH5C_REFERENCES = [
  {
    "code": "C1",
    "key": "COMC",
    "name": "Communication",
    "references": [
      "Hattie, J., & Timperley, H. (2007). The power of feedback. Review of Educational Research, 77(1), 81–112. https://doi.org/10.3102/003465430298487",
      "Jowett, S. (2007). Interdependence analysis and the 3+1Cs in the coach-athlete relationship. In S. Jowett & D. Lavallee (Eds.), Social psychology in sport (pp. 15–27). Human Kinetics.",
      "Mageau, G. A., & Vallerand, R. J. (2003). The coach-athlete relationship: A motivational model. Journal of Sports Sciences, 21(11), 883–904. https://doi.org/10.1080/0264041031000140374",
      "Mason, R. J., Farrow, D., & Hattie, J. A. C. (2020). Sports coaches’ knowledge and beliefs about the provision, reception, and evaluation of verbal feedback. Frontiers in Psychology, 11, Article 571552. https://doi.org/10.3389/fpsyg.2020.571552",
      "Otte, F. W., Davids, K., Millar, S.-K., & Klatt, S. (2020). When and how to provide feedback and instructions to athletes?—How sport psychology and pedagogy insights can improve coaching interventions to enhance self-regulation in training. Frontiers in Psychology, 11, Article 1444. https://doi.org/10.3389/fpsyg.2020.01444",
      "Rogers, C. R., & Farson, R. E. (1957). Active listening. Industrial Relations Center, University of Chicago.",
      "Shute, V. J. (2008). Focus on formative feedback. Review of Educational Research, 78(1), 153–189. https://doi.org/10.3102/0034654307313795"
    ]
  },
  {
    "code": "C2",
    "key": "COHC",
    "name": "Cohérence",
    "references": [
      "Bandura, A. (1977). Social learning theory. Prentice Hall.",
      "Brown, M. E., Treviño, L. K., & Harrison, D. A. (2005). Ethical leadership: A social learning perspective for construct development and testing. Organizational Behavior and Human Decision Processes, 97(2), 117–134. https://doi.org/10.1016/j.obhdp.2005.03.002",
      "Mageau, G. A., & Vallerand, R. J. (2003). The coach-athlete relationship: A motivational model. Journal of Sports Sciences, 21(11), 883–904. https://doi.org/10.1080/0264041031000140374",
      "Mayer, R. C., Davis, J. H., & Schoorman, F. D. (1995). An integrative model of organizational trust. Academy of Management Review, 20(3), 709–734. https://doi.org/10.5465/amr.1995.9508080335",
      "Owens, B. P., & Hekman, D. R. (2012). Modeling how to grow: An inductive examination of humble leader behaviors, contingencies, and outcomes. Academy of Management Journal, 55(4), 787–818. https://doi.org/10.5465/amj.2010.0441",
      "Simons, T. (2002). Behavioral integrity: The perceived alignment between managers' words and deeds as a research focus. Organization Science, 13(1), 18–35. https://doi.org/10.1287/orsc.13.1.18.543"
    ]
  },
  {
    "code": "C3",
    "key": "CLIM",
    "name": "Climat motivationnel",
    "references": [
      "Ames, C. (1992). Classrooms: Goals, structures, and student motivation. Journal of Educational Psychology, 84(3), 261–271. https://doi.org/10.1037/0022-0663.84.3.261",
      "Bandura, A. (1997). Self-efficacy: The exercise of control. W. H. Freeman.",
      "Deci, E. L., & Ryan, R. M. (2000). The “what” and “why” of goal pursuits: Human needs and the self-determination of behavior. Psychological Inquiry, 11(4), 227–268. https://doi.org/10.1207/S15327965PLI1104_01",
      "Duda, J. L. (2013). The conceptual and empirical foundations of Empowering Coaching™: Setting the stage for the PAPA project. International Journal of Sport and Exercise Psychology, 11(4), 311–318. https://doi.org/10.1080/1612197X.2013.839414",
      "Duda, J. L., & Appleton, P. R. (2016). Empowering and disempowering coaching climates: Conceptualization, measurement considerations, and intervention implications. In M. Raab, P. Wylleman, R. Seiler, A.-M. Elbe, & A. Hatzigeorgiadis (Eds.), Sport and exercise psychology research: From theory to practice (pp. 373–388). Academic Press. https://doi.org/10.1016/B978-0-12-803634-1.00017-0",
      "Edmondson, A. (1999). Psychological safety and learning behavior in work teams. Administrative Science Quarterly, 44(2), 350–383. https://doi.org/10.2307/2666999",
      "Jowett, S. (2007). Interdependence analysis and the 3+1Cs in the coach-athlete relationship. In S. Jowett & D. Lavallee (Eds.), Social psychology in sport (pp. 15–27). Human Kinetics.",
      "Mageau, G. A., & Vallerand, R. J. (2003). The coach-athlete relationship: A motivational model. Journal of Sports Sciences, 21(11), 883–904. https://doi.org/10.1080/0264041031000140374",
      "Nicholls, J. G. (1989). The competitive ethos and democratic education. Harvard University Press."
    ]
  },
  {
    "code": "C4",
    "key": "COND",
    "name": "Conduite des apprentissages",
    "references": [
      "Baddeley, A. (1992). Working memory. Science, 255(5044), 556–559. https://doi.org/10.1126/science.1736359",
      "Chua, L.-K., Jimenez-Diaz, J., Lewthwaite, R., Kim, T., & Wulf, G. (2021). Superiority of external attentional focus for motor performance and learning: Systematic reviews and meta-analyses. Psychological Bulletin, 147(6), 618–645. https://doi.org/10.1037/bul0000335",
      "Cowan, N. (2001). The magical number 4 in short-term memory: A reconsideration of mental storage capacity. Behavioral and Brain Sciences, 24(1), 87–114. https://doi.org/10.1017/S0140525X01003922",
      "Deci, E. L., & Ryan, R. M. (2000). The “what” and “why” of goal pursuits: Human needs and the self-determination of behavior. Psychological Inquiry, 11(4), 227–268. https://doi.org/10.1207/S15327965PLI1104_01",
      "Guadagnoli, M. A., & Lee, T. D. (2004). Challenge point: A framework for conceptualizing the effects of various practice conditions in motor learning. Journal of Motor Behavior, 36(2), 212–224. https://doi.org/10.3200/JMBR.36.2.212-224",
      "Mageau, G. A., & Vallerand, R. J. (2003). The coach-athlete relationship: A motivational model. Journal of Sports Sciences, 21(11), 883–904. https://doi.org/10.1080/0264041031000140374",
      "Nideffer, R. M. (1976). Test of attentional and interpersonal style. Journal of Personality and Social Psychology, 34(3), 394–404. https://doi.org/10.1037/0022-3514.34.3.394",
      "Otte, F. W., Davids, K., Millar, S.-K., & Klatt, S. (2020). When and how to provide feedback and instructions to athletes?—How sport psychology and pedagogy insights can improve coaching interventions to enhance self-regulation in training. Frontiers in Psychology, 11, Article 1444. https://doi.org/10.3389/fpsyg.2020.01444",
      "Oudejans, R. R. D., & Pijpers, J. R. (2009). Training with anxiety has a positive effect on expert perceptual-motor performance under pressure. The Quarterly Journal of Experimental Psychology, 62(8), 1631–1647. https://doi.org/10.1080/17470210802557702",
      "Pinder, R. A., Davids, K., Renshaw, I., & Araújo, D. (2011). Representative learning design and functionality of research and practice in sport. Journal of Sport & Exercise Psychology, 33(1), 146–155. https://doi.org/10.1123/jsep.33.1.146",
      "Schmidt, R. A. (1975). A schema theory of discrete motor skill learning. Psychological Review, 82(4), 225–260. https://doi.org/10.1037/h0076770",
      "Sweller, J. (1988). Cognitive load during problem solving: Effects on learning. Cognitive Science, 12(2), 257–285. https://doi.org/10.1207/s15516709cog1202_4",
      "Vygotsky, L. S. (1978). Mind in society: The development of higher psychological processes (M. Cole, V. John-Steiner, S. Scribner, & E. Souberman, Eds.). Harvard University Press.",
      "Wulf, G. (2013). Attentional focus and motor learning: A review of 15 years. International Review of Sport and Exercise Psychology, 6(1), 77–104. https://doi.org/10.1080/1750984X.2012.723728",
      "Wulf, G., & Lewthwaite, R. (2016). Optimizing performance through intrinsic motivation and attention for learning: The OPTIMAL theory of motor learning. Psychonomic Bulletin & Review, 23(5), 1382–1414. https://doi.org/10.3758/s13423-015-0999-9"
    ]
  },
  {
    "code": "C5",
    "key": "CONS",
    "name": "Conscience de soi",
    "references": [
      "Ashford, S. J., & Cummings, L. L. (1983). Feedback as an individual resource: Personal strategies of creating information. Organizational Behavior and Human Performance, 32(3), 370–398. https://doi.org/10.1016/0030-5073(83)90156-3",
      "Bandura, A. (1986). Social foundations of thought and action: A social cognitive theory. Prentice Hall.",
      "Côté, J., & Gilbert, W. (2009). An integrative definition of coaching effectiveness and expertise. International Journal of Sports Science & Coaching, 4(3), 307–323. https://doi.org/10.1260/174795409789623892",
      "Gilbert, W. D., & Trudel, P. (2001). Learning to coach through experience: Reflection in model youth sport coaches. Journal of Teaching in Physical Education, 21(1), 16–34. https://doi.org/10.1123/jtpe.21.1.16",
      "Gross, J. J. (1998). The emerging field of emotion regulation: An integrative review. Review of General Psychology, 2(3), 271–299. https://doi.org/10.1037/1089-2680.2.3.271",
      "Gross, J. J. (2015). Emotion regulation: Current status and future prospects. Psychological Inquiry, 26(1), 1–26. https://doi.org/10.1080/1047840X.2014.940781",
      "Jowett, S. (2007). Interdependence analysis and the 3+1Cs in the coach-athlete relationship. In S. Jowett & D. Lavallee (Eds.), Social psychology in sport (pp. 15–27). Human Kinetics.",
      "Kolb, D. A. (1984). Experiential learning: Experience as the source of learning and development. Prentice Hall.",
      "Schön, D. A. (1983). The reflective practitioner: How professionals think in action. Basic Books.",
      "Van Kleef, G. A. (2009). How emotions regulate social life: The emotions as social information (EASI) model. Current Directions in Psychological Science, 18(3), 184–188. https://doi.org/10.1111/j.1467-8721.2009.01633.x"
    ]
  }
];

/** Mise en garde sur la portée des résultats. */
export const COACH5C_REFERENCE_NOTES = [
  "Les cinq dimensions reposent sur une sélection de pratiques fondamentales et ne prétendent pas couvrir l'ensemble des compétences de l'entraîneur.",
  "Les résultats constituent un point de départ pour la réflexion et le développement professionnel. Ils peuvent être enrichis par l'observation des pratiques, l'analyse de situations concrètes et le feedback des sportifs."
];
