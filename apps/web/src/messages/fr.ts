import type { Messages } from './en';

/** Canadian French: "soumission" for a quote, "texto" for a text, "entrée" for a driveway, and no space before ? or !. */
export const fr: Messages = {
  textRemy: 'Texto à Remy',
  emailRemy: 'Courriel à Remy',
  freeQuote: 'Soumission gratuite',
  quote: 'Soumission',
  textMessage: 'Bonjour Remy, j’aimerais une soumission pour ma pelouse. Mon adresse est ',
  emailSubject: 'Demande de soumission pour ma pelouse',

  nav: {
    skip: 'Aller au contenu',
    main: 'Navigation principale',
    home: 'Accueil',
    menu: 'Menu',
    openMenu: 'Ouvrir le menu',
    closeMenu: 'Fermer le menu',
    nightMode: 'Mode nuit',
    language: 'Langue',
  },

  tour: {
    posterAlt: 'Une maison de brique à deux étages avec une pelouse fraîchement tondue',
    mowHint: 'Passez la souris sur le gazon long pour le tondre.',
    scrollHint: 'Faites défiler pour visiter le terrain, ou {skip}.',
    skip: 'passez la visite',
    includes: '{service} : ce qui est compris',
    map: 'Arrêts de la visite',
    stops: {
      arrive: 'Vue de la rue',
      mow: 'Pelouse avant',
      edge: 'Bord de l’entrée',
      leaves: 'Sous l’érable',
      garden: 'Plate-bande',
      home: 'Cour arrière',
    },
    jobs: {
      mow: {
        title: 'Le gazon long tombe en premier.',
        body: 'Je tonds à une hauteur saine, je taille autour des arbres et des poteaux, et je souffle les allées. Chaque semaine, aux deux semaines, ou une seule fois.',
        alt: [
          'Une pelouse avant qui monte aux genoux, avec des herbes en graines',
          'La même pelouse tondue en bandes droites',
        ],
      },
      edge: {
        title: 'Ensuite, les bords deviennent droits.',
        body: 'Une ligne nette le long de l’entrée, c’est ce qu’on remarque de la rue. Je taille les bordures et je dégage les rognures du pavé.',
        alt: [
          'Du gazon qui déborde sur une entrée',
          'La même entrée avec une bordure droite et nette',
        ],
      },
      leaves: {
        title: 'À l’automne, je ramasse les feuilles.',
        body: 'Une couche épaisse de feuilles étouffe la pelouse. Je les retire du gazon et je souffle l’entrée et les allées.',
        alt: [
          'Une pelouse couverte de feuilles d’érable',
          'La même pelouse libre de feuilles en octobre',
        ],
      },
      garden: {
        title: 'Les plates-bandes ont aussi leur ménage.',
        body: 'Du travail léger, à la main : enlever ce qui n’a pas sa place, tailler, nettoyer la bordure. Je laisse les gros aménagements aux paysagistes.',
        alt: [
          'Une plate-bande envahie, avec des fleurs séchées',
          'La même plate-bande taillée, propre et paillée',
        ],
      },
    },
    home: {
      title: 'Et vous rentrez chez vous devant ceci.',
      body: 'Parlez-moi de votre terrain. Je passe le voir, puis je vous envoie un prix clair par texto.',
      alt: 'Une pelouse arrière en bandes, dans la lumière du soir',
      note: 'Cette visite montre un terrain d’exemple, pas la maison d’un client.',
    },
  },

  lanes: {
    title: 'De quoi votre terrain a-t-il besoin?',
    body: 'Choisissez un service pour en voir plus. Vous pouvez en demander plusieurs.',
    ask: 'Demander une soumission',
    more: 'Voir ce qui est compris',
  },

  beforeAfter: {
    before: 'Avant',
    after: 'Après',
    compare: 'Comparer l’avant et l’après',
    lawnAlt: 'Une pelouse trop longue d’un côté, et la même pelouse fraîchement tondue de l’autre',
    serviceAlt: '{service} : le même terrain avant et après',
  },

  steps: 'Du premier message au terrain fini',

  band: {
    title: 'Vous voulez un prix pour votre terrain?',
    body: 'Dites-moi ce qu’il lui faut. Je passe le voir, puis je vous envoie un prix clair par texto.',
  },

  signposts: {
    title: 'Et maintenant?',
    list: [
      {
        href: '/before-and-after',
        photo: '/tour/edge-after-1600.webp',
        title: 'Voir la différence',
        body: 'Des images d’exemple de chaque travail, avant et après.',
      },
      {
        href: '/quote-visit',
        photo: '/tour/mow-before-1600.webp',
        title: 'Comment je calcule un prix',
        body: 'Je regarde d’abord le terrain. Ensuite, vous recevez le prix par texto.',
      },
      {
        href: '/about',
        photo: '/tour/home-after-1600.webp',
        title: 'Qui fait le travail',
        body: 'Moi, Remy. C’est la même personne chaque fois.',
      },
      {
        href: '/faq',
        photo: '/tour/leaves-before-1600.webp',
        title: 'Pluie, animaux et gazon très long',
        body: 'Les réponses aux questions qu’on me pose.',
      },
    ],
  },

  spring: {
    alt: 'Une pelouse avant au début du printemps, encore brune après l’hiver',
    title: 'Inscrivez-vous sur ma liste du printemps {year}',
    body: 'Le gazon dort, alors c’est le bon moment pour planifier. Parlez-moi de votre terrain dès maintenant. Quand la neige aura fondu, je passerai le voir et on planifiera votre première tonte.',
    button: 'M’inscrire pour le printemps',
  },

  faq: {
    title: 'Questions et réponses',
    description:
      'Les prix, la pluie, les animaux, le gazon long et mon secteur. Des réponses courtes de Remy, de The Lawn Guy Bradford.',
    heading: 'Les questions qu’on me pose',
    intro: 'Des réponses courtes, sans ordre précis. Si la vôtre n’y est pas, posez-la-moi.',
    index: 'Toutes les questions',
    other: 'Il manque votre question?',
    otherBody: 'Envoyez-la-moi et j’y répondrai.',
  },

  quoteSection: {
    title: 'Parlez-moi de votre terrain.',
    text: 'Texto ou appel',
    write: 'Écrivez-moi',
    email: 'Courriel',
    where: 'Où je travaille',
    only: '{area} seulement',
    send: 'Envoyer ma demande',
  },

  form: {
    name: 'Votre nom',
    contact: 'Téléphone ou courriel',
    address: 'Adresse ou rue',
    addressHelp: 'Continuez à taper l’adresse à la main.',
    service: 'Que vous faut-il?',
    cadence: 'À quelle fréquence?',
    size: 'Taille de la pelouse, si vous la connaissez',
    notes: 'Autre chose à savoir? (facultatif)',
    notesExample: 'Gazon très long, une pente, une barrière verrouillée, un chien',
    choose: 'Choisissez',
    unsure: 'Pas encore certain',
    springList: 'Tonte, à partir du printemps',
    cadences: ['Chaque semaine', 'Aux deux semaines', 'Une seule fois', 'Pas encore certain'],
    sending: 'Envoi en cours',
    errors: {
      name: 'Ajoutez votre nom',
      contact: 'Ajoutez un téléphone ou un courriel',
      address: 'Où est le terrain?',
      other: 'Vérifiez cette réponse',
    },
    missing: 'Il manque quelque chose. Vérifiez les cases marquées et renvoyez la demande.',
    tooMany:
      'Trop de demandes sont venues de votre connexion. Réessayez plus tard, ou envoyez-moi un texto.',
    failed:
      'Votre demande n’a pas été envoyée. Réessayez, ou envoyez-la-moi par texto. Je l’ai déjà remplie pour vous.',
    textInstead: 'L’envoyer à Remy par texto',
    textMessage: 'Bonjour Remy, ici {name}. J’aimerais une soumission pour {address}. {details}',
  },

  thanks: {
    title: 'Demande envoyée',
    description: 'Votre demande est en route vers Remy.',
    heading: 'Merci. C’est reçu.',
    named: 'Merci, {name}. C’est reçu.',
    body: 'Si vous avez des photos du terrain, envoyez-les-moi par texto et je pourrai me préparer.',
    photos: 'Envoyer des photos par texto',
    next: 'La suite',
    first: 'Je lis votre demande',
    firstBody: 'Ensuite, je vous réponds pour planifier une courte visite du terrain.',
    photoAlt: 'Une pelouse arrière en bandes, dans la lumière du soir',
  },

  chat: {
    title: 'Aide à la soumission',
    subtitle: 'Quelques questions rapides, puis Remy reçoit votre demande.',
    open: 'Ouvrir l’aide à la soumission',
    close: 'Fermer l’aide à la soumission',
    intro:
      'Bonjour! Je peux lancer votre demande de soumission. Le terrain est-il à Bradford West Gwillimbury?',
    failed: 'L’envoi n’a pas fonctionné. Réessayez, ou écrivez directement à Remy.',
    writing: 'Réponse en cours',
    yourMessage: 'Votre message',
    placeholder: 'Écrivez votre réponse',
    send: 'Envoyer',
    photos: 'Bonjour Remy, ici {name}. Voici des photos de mon terrain au {address}.',
    hello: 'Bonjour Remy, j’aimerais une soumission pour ma pelouse.',
    need: 'Il me faut : {service_need}.',
    often: 'Fréquence : {cadence}.',
    lawn: 'La pelouse en ce moment : {yard_state}.',
    address: 'Mon adresse est {address}',
  },

  footer: { serving: 'Au service de {area}, en Ontario.', signOff: 'Bien nette.' },

  services: {
    photoAlt: 'Une pelouse avant tondue en bandes droites',
    pictures:
      'Les images sont des exemples. Je les remplacerai par des photos de vrais terrains de Bradford au fil de la saison, avec l’accord des propriétaires.',
    seasons: 'Ce qu’il faut à un terrain, saison par saison',
    addOns: 'Vous pouvez ajouter ceci à une visite : {list}.',
  },

  service: {
    title: '{service} à Bradford',
    all: 'Tous les services',
    get: 'Ce qui est compris',
    often: 'Fréquence',
    price: 'Le prix',
    when: 'Le meilleur moment',
    know: 'Bon à savoir',
    tips: {
      mowing:
        'Je ne tonds pas une pelouse détrempée, parce que ça déchire le gazon et laisse des ornières. Pour une pelouse très longue, la première coupe a son propre prix. Ensuite, les tontes régulières sont plus simples.',
      'trimming-edging':
        'La taille autour des arbres, des poteaux et des clôtures fait déjà partie de chaque tonte régulière. Demandez les bordures seules si la tonte est déjà réglée.',
      'leaf-cleanup':
        'Une couche épaisse de feuilles étouffe une pelouse. Dites-moi si vous les voulez en sacs ou emportées, parce que ça change le prix.',
      'seasonal-cleanup':
        'Ça va bien avec la première ou la dernière tonte de l’année. Je peux donc faire les deux dans la même visite.',
      'seeding-fertilizing':
        'Le nouveau gazon demande de l’eau et du temps. Je regarde d’abord les endroits clairsemés avec vous, et je vous dis si ça vaut la peine de semer.',
      'garden-maintenance':
        'C’est du travail léger, fait à la main. Pour de nouvelles plates-bandes, de la pierre ou de grandes plantations, un paysagiste est la bonne personne.',
    },
    pictures: 'Ce sont des images d’exemple, pas le terrain d’un client.',
    others: 'Mes autres services',
  },

  results: {
    title: 'Avant et après',
    description:
      'Glissez la poignée pour comparer des terrains d’exemple avant et après la tonte, les bordures, les feuilles, l’ensemencement et les plates-bandes.',
    more: 'En savoir plus sur ce service',
  },

  area: {
    title: 'Où je travaille',
    description:
      'The Lawn Guy Bradford travaille à Bradford West Gwillimbury seulement. Voyez pourquoi, et quoi faire si vous habitez juste à côté.',
    heading: 'Je travaille seulement à {area}.',
    body: 'Je reste donc près de votre terrain, et assez près pour revenir.',
    photoAlt: 'Une maison de brique avec une pelouse fraîchement tondue',
    why: 'Ce que ça change pour vous',
    points: [
      {
        title: 'Plus de temps sur votre pelouse',
        body: 'Moins de route entre les terrains, c’est plus de temps pour le travail lui-même.',
      },
      {
        title: 'Facile de revenir',
        body: 'Si la météo change les plans, ou si j’ai oublié un coin, je ne suis jamais loin.',
      },
      {
        title: 'Une visite selon votre horaire',
        body: 'Je vois la plupart des nouveaux terrains le soir ou la fin de semaine, quand vous êtes là pour me les montrer.',
      },
    ],
    outside: 'Vous habitez juste à côté du secteur?',
    outsideBody: 'Envoyez-moi un texto quand même. Je vous dirai honnêtement si je peux aider.',
  },

  about: {
    photoAlt: 'Une maison de brique avec une pelouse fraîchement tondue',
    standards: 'Ce sur quoi vous pouvez compter',
    standardList: [
      {
        title: 'Tondre, tailler, souffler, vérifier',
        body: 'Chaque tonte régulière se termine par des bords taillés, un pavé propre et un dernier coup d’œil.',
      },
      {
        title: 'C’est par écrit',
        body: 'Après avoir vu le terrain, je vous envoie par texto ce qui est compris et ce que ça coûte. On peut tous les deux s’y référer.',
      },
      {
        title: 'Je ne tonds pas une pelouse détrempée',
        body: 'Ça déchire le gazon et laisse des ornières. Si la météo ne convient pas, je déplace votre visite au prochain beau jour.',
      },
      {
        title: 'Les oublis sont corrigés',
        body: 'Dites-le-moi, et je reviens dans les 48 heures quand la météo le permet.',
      },
    ],
    pictures: 'À propos des images de ce site',
    picturesBody:
      'Ce sont des exemples créés pour montrer chaque travail. Ce ne sont pas des photos du terrain d’un client. J’en ajouterai de vraies cette saison, et seulement quand le propriétaire dit oui.',
  },

  contact: {
    first: 'Vous voulez en savoir plus d’abord?',
    links: [
      { href: '/quote-visit', title: 'Comment se passe la visite' },
      { href: '/faq', title: 'Les questions qu’on me pose' },
      { href: '/service-area', title: 'Où je travaille' },
    ],
  },

  quoteVisit: {
    photoAlt: 'Une pelouse avant très longue, prête pour une première coupe',
    ask: 'Demander une visite',
    factors: 'Ce qui change le prix',
    factorsBody:
      'La visite est gratuite et vous n’avez pas à dire oui. Si vous voulez une seule coupe et rien d’autre, c’est ce que je calcule.',
    factorList: [
      {
        title: 'Taille et accès',
        body: 'La grandeur du terrain, et la présence de barrières, de pentes ou de coins serrés.',
      },
      {
        title: 'Longueur du gazon',
        body: 'Une pelouse très longue demande une première coupe plus lente qu’une pelouse tondue souvent.',
      },
      {
        title: 'Nettoyage',
        body: 'La quantité de feuilles ou de branches, et si vous voulez que je les emporte.',
      },
      {
        title: 'Fréquence',
        body: 'Le prix change selon que je viens chaque semaine, aux deux semaines ou une seule fois.',
      },
      {
        title: 'Extras',
        body: 'Les bordures, l’ensemencement ou les plates-bandes peuvent être compris dans le prix ou indiqués à part.',
      },
    ],
  },

  privacy: {
    title: 'Confidentialité',
    description: 'Ce que The Lawn Guy Bradford fait des renseignements que vous envoyez.',
    intro:
      'Je demande seulement ce qu’il me faut pour m’occuper de votre terrain. Dernière mise à jour de cette page : 26 décembre 2026.',
    parts: [
      {
        title: 'Ce que je recueille',
        body: 'Le formulaire et le clavardage demandent votre nom, un téléphone ou un courriel, votre adresse et ce qu’il faut à votre terrain. Le site note aussi votre adresse Internet et votre type de navigateur avec chaque demande, pour bloquer les pourriels.',
      },
      {
        title: 'À quoi ça sert',
        body: 'À vous répondre, à planifier les visites, à vous donner un prix et à faire le travail. Je ne vends pas vos renseignements et je ne m’en sers pas pour de la publicité.',
      },
      {
        title: 'Qui d’autre les traite',
        body: 'Votre demande est gardée sur un serveur que je gère. Elle m’est envoyée par courriel. Si vous avez donné une adresse courriel, le site vous confirme que votre demande est arrivée. Un outil d’IA peut lire votre demande pour m’aider à écrire une réponse, et je vérifie cette réponse avant l’envoi.',
      },
      {
        title: 'Comment je compte les visites',
        body: 'Le site compte les visites avec son propre logiciel, sur le serveur que je gère, sans témoins (cookies). Il note les pages que vous ouvrez, le site d’où vous venez, votre région, votre type d’appareil et ce sur quoi vous appuyez, mais pas ce que vous écrivez. Votre adresse Internet sert seulement à trouver votre région et à vous compter une fois par jour. Elle n’est pas gardée avec le compte. Les comptes sont effacés après 25 mois. Si votre navigateur envoie le signal Global Privacy Control, vous n’êtes pas compté.',
      },
      {
        title: 'Ce qui reste dans votre navigateur',
        body: 'Votre navigateur se souvient du mode nuit. Il garde aussi un clavardage commencé jusqu’à la fermeture de l’onglet.',
      },
      {
        title: 'Les voir ou les effacer',
        body: 'Écrivez-moi et je vous dirai ce que j’ai à votre sujet, je le corrigerai ou je l’effacerai.',
      },
    ],
    email: 'Mon courriel est {email}.',
  },

  partner: {
    title: 'Qui a fait ce site',
    description:
      'Un merci aux personnes qui ont aidé avec le site, le logo et la marque de The Lawn Guy Bradford.',
    heading: 'Les personnes derrière ce site',
    intro: 'J’ai eu de l’aide pour donner son allure à cette entreprise. Cette page est mon merci.',
    people: [
      {
        name: 'Alexander',
        role: 'Logo et images de marque',
        thanks:
          'Merci d’avoir donné à The Lawn Guy Bradford une allure qu’on reconnaît. Le logo a été la première partie de cette entreprise qui m’a semblé réelle.',
        link: {
          label: 'Alexander sur LinkedIn',
          href: 'https://www.linkedin.com/in/alexander-pinnell-209878328/',
        },
      },
    ],
  },

  terms: {
    title: 'Conditions',
    description:
      'Comment fonctionnent les soumissions, les visites et la météo chez The Lawn Guy Bradford, en mots simples.',
    intro:
      'Ma façon de travailler, en mots simples, pour éviter les surprises. Dernière mise à jour de cette page : 24 décembre 2026.',
    parts: [
      {
        title: 'Soumissions',
        body: 'Une soumission est gratuite, et vous n’avez pas à dire oui. Pour la plupart des nouveaux terrains, je passe d’abord les voir. Ensuite, je vous envoie par texto ce qui est compris et ce que ça coûte. On l’a donc tous les deux par écrit.',
      },
      {
        title: 'Avant ma visite',
        body: 'Ramassez derrière vos animaux, et parlez-moi de ce qui se cache dans le gazon, comme des arroseurs ou des fils. J’ai aussi besoin de savoir comment entrer. Après la première visite, vous n’avez pas à être là.',
      },
      {
        title: 'Météo',
        body: 'Je ne tonds pas une pelouse détrempée. Si la météo empêche une visite, je la déplace au prochain jour qui convient. Les clients reportés à cause de la pluie passent en premier.',
      },
      {
        title: 'Si j’oublie quelque chose',
        body: 'Dites-le-moi, et je reviens dans les 48 heures quand la météo le permet.',
      },
      {
        title: 'Ce que je ne fais pas',
        body: 'Je travaille à Bradford West Gwillimbury seulement. Dans les plates-bandes, je fais du travail léger à la main, et je laisse les gros aménagements aux paysagistes. Les semences et l’engrais prennent du temps, alors je ne promets pas de résultat du jour au lendemain.',
      },
      {
        title: 'Les images de ce site',
        body: 'Ce sont des exemples créés pour montrer chaque travail. Ce ne sont pas des photos du terrain d’un client.',
      },
    ],
    email: 'Quelque chose n’est pas clair? Écrivez-moi à {email} avant de dire oui.',
  },

  missing: {
    title: 'Page introuvable',
    heading: 'J’ai dû tondre cette page.',
    body: 'Le lien est peut-être ancien, ou l’adresse contient une faute. Ces pages sont encore debout :',
    home: 'Aller à l’accueil',
    scene: '404',
  },

  trouble: {
    title: 'Un problème est survenu',
    heading: 'La tondeuse a calé.',
    body: 'Un problème est survenu de mon côté. Réessayez dans un instant. Si ça continue, envoyez-moi plutôt un texto.',
    again: 'Réessayer',
    scene: 'Oups',
  },

  offline: {
    title: 'Vous êtes hors ligne',
    heading: 'Vous êtes hors ligne.',
    body: 'Cette page revient toute seule quand Internet revient. Si votre téléphone a du signal, vous pouvez toujours m’écrire un texto ou m’appeler.',
    call: 'Appeler le {phone}',
    scene: 'Hors ligne',
  },

  shareAlt: 'Une pelouse avant fraîchement tondue en bandes droites',
};
