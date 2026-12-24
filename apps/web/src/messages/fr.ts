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
    body: 'Choisissez un service pour voir ce qui est compris. Vous pouvez en demander plusieurs.',
    ask: 'Demander une soumission',
    compare: 'Voir l’avant et l’après',
  },

  beforeAfter: {
    before: 'Avant',
    after: 'Après',
    compare: 'Comparer l’avant et l’après',
    lawnAlt: 'Une pelouse trop longue d’un côté, et la même pelouse fraîchement tondue de l’autre',
    serviceAlt: '{service} : le même terrain avant et après',
  },

  steps: { title: 'Du premier message au terrain fini', short: 'Comment ça se passe' },

  spring: {
    alt: 'Une pelouse avant au début du printemps, encore brune après l’hiver',
    title: 'Inscrivez-vous sur ma liste du printemps {year}',
    body: 'Le gazon dort, alors c’est le bon moment pour planifier. Parlez-moi de votre terrain dès maintenant. Quand la neige aura fondu, je passerai le voir et on planifiera votre première tonte.',
    button: 'M’inscrire pour le printemps',
  },

  faq: { title: 'Les questions qu’on me pose' },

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
    thanks: 'Merci, {name}. C’est reçu.',
    thanksBody:
      'Je vais lire votre demande et vous répondre pour planifier une courte visite du terrain. Si vous avez des photos, envoyez-les-moi par texto et je pourrai me préparer.',
    textPhotos: 'Envoyer des photos par texto',
    again: 'Envoyer une autre demande',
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
    area: 'Pourquoi seulement {area}?',
    areaBody: [
      'Moins de route, c’est plus de temps sur votre pelouse. Et c’est plus facile pour moi de revenir quand la météo change les plans.',
      'Si vous habitez juste à côté du secteur, envoyez-moi un texto quand même. Je vous dirai honnêtement si je peux aider.',
    ],
    pictures: 'À propos des images de ce site',
    picturesBody:
      'Ce sont des exemples créés pour montrer chaque travail. Ce ne sont pas des photos du terrain d’un client. J’en ajouterai de vraies cette saison, et seulement quand le propriétaire dit oui.',
  },

  contact: {
    photoAlt: 'Une bordure de pelouse nette le long d’une entrée',
    form: 'Remplir le formulaire',
    text: 'Texto au {phone}',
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
      'Je demande seulement ce qu’il me faut pour m’occuper de votre terrain. Dernière mise à jour de cette page : 24 décembre 2026.',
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

  missing: {
    title: 'Cette page n’existe pas.',
    body: 'Le lien est peut-être ancien, ou l’adresse contient une faute.',
    home: 'Aller à l’accueil',
  },

  shareAlt: 'Une pelouse avant fraîchement tondue en bandes droites',
};
