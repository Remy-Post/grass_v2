type Pair = [string, string];

/** Every word on the public site that is not edited in the admin panel. fr.ts has the same shape. */
export const en = {
  textRemy: 'Text Remy',
  emailRemy: 'Email Remy',
  freeQuote: 'Get a free quote',
  quote: 'Get a quote',
  textMessage: 'Hi Remy, I would like a quote for my lawn. My address is ',
  emailSubject: 'Lawn care quote request',

  nav: {
    skip: 'Skip to content',
    main: 'Main',
    home: 'Home',
    menu: 'Menu',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    nightMode: 'Night mode',
    language: 'Language',
  },

  tour: {
    posterAlt: 'A two-storey brick home with a freshly mowed front lawn',
    mowHint: 'Move your mouse over the long grass to mow it.',
    scrollHint: 'Scroll to walk the yard, or {skip}.',
    skip: 'skip the tour',
    includes: 'What {service} includes',
    map: 'Stops on the tour',
    stops: {
      arrive: 'From the street',
      mow: 'Front lawn',
      edge: 'Driveway edge',
      leaves: 'Under the maple',
      garden: 'Garden bed',
      home: 'Back yard',
    },
    jobs: {
      mow: {
        title: 'The long grass comes down first.',
        body: 'I cut at a healthy height, trim around the trees and posts, and blow the walks clean. Every week, every two weeks, or just once.',
        alt: [
          'A front lawn grown knee-high, with weeds and seed heads',
          'The same lawn freshly mowed in straight stripes',
        ] as Pair,
      },
      edge: {
        title: 'Then the edges go straight.',
        body: 'A clean line along the driveway is what people notice from the street. I trim the borders and clear the clippings off the pavement.',
        alt: [
          'Grass creeping over the edge of a driveway',
          'The same driveway with a sharp, straight lawn edge',
        ] as Pair,
      },
      leaves: {
        title: 'In fall, I clear the leaves.',
        body: 'A thick layer of leaves smothers the lawn under it. I take them off the grass and blow the driveway and walks clean.',
        alt: [
          'A lawn buried in fallen maple leaves',
          'The same lawn cleared of leaves in October',
        ] as Pair,
      },
      garden: {
        title: 'The garden beds get a tidy too.',
        body: 'Light work by hand: pulling what should not be there, trimming back, cleaning up the border. I leave the big landscaping to landscapers.',
        alt: [
          'An overgrown garden bed with dried flowers',
          'The same bed trimmed, tidy and freshly mulched',
        ] as Pair,
      },
    },
    home: {
      title: 'Then you come home to this.',
      body: 'Tell me about your yard. I come and take a look, then text you a clear price.',
      alt: 'A striped back lawn in warm evening light',
      note: "This tour shows an example yard, not a customer's home.",
    },
  },

  lanes: {
    title: 'What does your yard need?',
    body: 'Pick one to see more. You can ask for any mix of these.',
    ask: 'Ask for a quote',
    more: 'See what you get',
  },

  beforeAfter: {
    before: 'Before',
    after: 'After',
    compare: 'Compare before and after',
    lawnAlt: 'An overgrown front lawn on one side, and the same lawn freshly mowed on the other',
    serviceAlt: '{service}: the same yard before and after',
  },

  steps: 'From first message to finished yard',

  /** At the end of every page that does not have the form itself */
  band: {
    title: 'Want a price for your yard?',
    body: 'Tell me what it needs. I come and take a look, then text you a clear price.',
  },

  signposts: {
    title: 'Where to next?',
    list: [
      {
        href: '/before-and-after',
        photo: '/tour/edge-after-1600.webp',
        title: 'See the difference',
        body: 'Example pictures of every job, before and after.',
      },
      {
        href: '/quote-visit',
        photo: '/tour/mow-before-1600.webp',
        title: 'How I work out a price',
        body: 'I look at the yard first. Then you get the price by text.',
      },
      {
        href: '/about',
        photo: '/tour/home-after-1600.webp',
        title: 'Who does the work',
        body: "Me, Remy. It's the same person every time.",
      },
      {
        href: '/faq',
        photo: '/tour/leaves-before-1600.webp',
        title: 'Rain, pets and very long grass',
        body: 'Answers to the questions people ask me.',
      },
    ],
  },

  spring: {
    alt: 'A front lawn in early spring, still brown from winter',
    title: 'Get on my list for spring {year}',
    body: "The grass is asleep, so this is the easy time to plan. Tell me about your yard now. When the snow is gone, I'll come and take a look, and we'll set up your first mow.",
    button: 'Join the spring list',
  },

  faq: {
    title: 'Questions and answers',
    description:
      'Prices, rain, pets, long grass and where I work. Short answers from Remy at The Lawn Guy Bradford.',
    heading: 'Questions people ask me',
    intro: 'Short answers, in no special order. If yours is not here, just ask.',
    index: 'All questions',
    other: 'Is your question missing?',
    otherBody: 'Send it to me and I will answer it.',
  },

  quoteSection: {
    title: 'Tell me about your yard.',
    text: 'Text or call',
    write: 'Write to me',
    email: 'Email',
    where: 'Where I work',
    only: '{area} only',
    send: 'Send my request',
  },

  form: {
    name: 'Your name',
    contact: 'Phone number or email',
    address: 'Address or street',
    addressHelp: 'Keep typing the address manually.',
    service: 'What do you need?',
    cadence: 'How often?',
    size: 'Lawn size, if you know it',
    notes: 'Anything I should know? (optional)',
    notesExample: 'Very long grass, a slope, a locked gate, a dog',
    choose: 'Choose one',
    unsure: 'Not sure yet',
    springList: 'Mowing, starting in spring',
    /** In the same order as CADENCES in QuoteForm.tsx */
    cadences: ['Every week', 'Every two weeks', 'Just once', 'Not sure yet'],
    sending: 'Sending',
    errors: {
      name: 'Please add your name',
      contact: 'Add a phone number or an email',
      address: 'Where is the yard?',
      other: 'Please check this',
    },
    missing: 'Something is missing. Check the marked boxes and send it again.',
    tooMany: 'Too many requests came in from your connection. Try again later, or text me instead.',
    failed:
      'Your request did not go through. Try again, or send it to me as a text. I filled it in for you.',
    textInstead: 'Text it to Remy',
    textMessage: "Hi Remy, it's {name}. I would like a quote for {address}. {details}",
  },

  thanks: {
    title: 'Request sent',
    description: 'Your request is on its way to Remy.',
    heading: "Thanks. I've got it.",
    named: "Thanks, {name}. I've got it.",
    body: 'If you have photos of the yard, text them to me and I can plan ahead.',
    photos: 'Text me photos',
    next: 'What happens now',
    first: 'I read your request',
    firstBody: 'Then I get back to you to set up a quick look at the yard.',
    photoAlt: 'A striped back lawn in warm evening light',
  },

  chat: {
    title: 'Quote helper',
    subtitle: 'A few quick questions, then Remy gets your request.',
    open: 'Open quote helper',
    close: 'Close quote helper',
    intro: 'Hi! I can get your quote started. Is the yard in Bradford West Gwillimbury?',
    failed: 'I could not send that. Try again, or write to Remy directly.',
    writing: 'Writing an answer',
    yourMessage: 'Your message',
    placeholder: 'Type your answer',
    send: 'Send',
    photos: "Hi Remy, it's {name}. Here are photos of my yard at {address}.",
    hello: 'Hi Remy, I would like a quote for my lawn.',
    need: 'I need: {service_need}.',
    often: 'How often: {cadence}.',
    lawn: 'The lawn now: {yard_state}.',
    address: 'My address is {address}',
  },

  footer: { serving: 'Serving {area}, Ontario.', signOff: 'Cut clean.' },

  services: {
    photoAlt: 'A front lawn mowed in straight stripes',
    pictures:
      "The pictures are examples. I will swap in photos of real Bradford yards, with the owners' okay, as the season goes on.",
    seasons: 'What a yard needs, season by season',
    addOns: 'You can add these to any visit: {list}.',
  },

  /** The page of one service. The rest of its words come from the admin panel. */
  service: {
    title: '{service} in Bradford',
    all: 'All services',
    get: 'What you get',
    often: 'How often',
    price: 'What it costs',
    when: 'Best time',
    know: 'Good to know',
    tips: {
      mowing:
        'I will not mow a soaked lawn, because it tears the grass and leaves ruts. A very long lawn is priced on its own for the first cut. After that, regular mows are simpler.',
      'trimming-edging':
        'Trimming around trees, posts and fences is already part of every standard mow. Ask for edges on their own if the mowing is taken care of.',
      'leaf-cleanup':
        'A thick layer of leaves smothers a lawn. Tell me if you want them bagged or taken away, because that changes the price.',
      'seasonal-cleanup':
        'It goes well with the first or the last mow of the year, so I can do both in one visit.',
      'seeding-fertilizing':
        'New grass needs water and time. I look at the thin spots with you first, and tell you if seeding is worth it.',
      'garden-maintenance':
        'This is light work, done by hand. For new beds, stonework or big plantings, a landscaper is the right person.',
    } as Record<string, string>,
    pictures: "These are example pictures, not a customer's yard.",
    others: 'Other jobs I do',
  },

  results: {
    title: 'Before and after',
    description:
      'Drag the handle to compare example yards before and after mowing, edging, leaf cleanup, seeding and garden work in Bradford.',
    more: 'More about this job',
  },

  area: {
    title: 'Where I work',
    description:
      'The Lawn Guy Bradford works in Bradford West Gwillimbury only. See why, and what to do if you live just outside it.',
    heading: 'I only work in {area}.',
    body: 'That keeps me close to your yard, and close enough to come back.',
    photoAlt: 'A brick home with a freshly mowed front lawn',
    why: 'What that means for you',
    points: [
      {
        title: 'More time on your lawn',
        body: 'Less driving between yards leaves more time for the work itself.',
      },
      {
        title: 'Easy to come back',
        body: 'If the weather changes the plan, or I missed a spot, I am never far away.',
      },
      {
        title: 'A look on your schedule',
        body: 'I see most new yards on an evening or a weekend, when you are home to show me around.',
      },
    ],
    outside: 'Do you live just outside the area?',
    outsideBody: 'Send me a text anyway. I will tell you honestly if I can help.',
  },

  about: {
    photoAlt: 'A brick home with a freshly mowed front lawn',
    standards: 'What you can count on',
    standardList: [
      {
        title: 'Cut, trim, blow, check',
        body: 'Every standard mow ends with trimmed edges, clean pavement and a last look around.',
      },
      {
        title: 'It is in writing',
        body: 'After I see the yard, I text you what is included and what it costs. We both have it to look back on.',
      },
      {
        title: 'I will not mow a soaked lawn',
        body: 'It tears the grass and leaves ruts. If the weather is wrong, I move your visit to the next good day.',
      },
      {
        title: 'Missed spots get fixed',
        body: 'Tell me, and I come back within 48 hours when the weather allows.',
      },
    ],
    pictures: 'About the pictures on this site',
    picturesBody:
      "They are examples made to show what each job looks like. They are not photos of a customer's yard. I will add real ones this season, and only when the owner says yes.",
  },

  contact: {
    first: 'Want to know more first?',
    links: [
      { href: '/quote-visit', title: 'How a quote visit works' },
      { href: '/faq', title: 'Questions people ask me' },
      { href: '/service-area', title: 'Where I work' },
    ],
  },

  quoteVisit: {
    photoAlt: 'A front lawn grown long, ready for a first cut',
    ask: 'Ask for a visit',
    factors: 'What changes the price',
    factorsBody:
      'The visit is free and you do not have to say yes. If you want one cut and nothing else, that is what I price.',
    factorList: [
      {
        title: 'Size and access',
        body: 'How big the yard is, and whether there are gates, slopes or tight spots.',
      },
      {
        title: 'How long the grass is',
        body: 'A very long lawn needs a slower first cut than one that is mowed often.',
      },
      {
        title: 'Cleanup',
        body: 'How many leaves or sticks there are, and whether you want them taken away.',
      },
      {
        title: 'How often I come',
        body: 'Weekly, every two weeks and one-time visits are priced differently.',
      },
      {
        title: 'Extras',
        body: 'Edging, seeding or a garden tidy can be part of the price or listed on their own.',
      },
    ],
  },

  privacy: {
    title: 'Privacy',
    description: 'What The Lawn Guy Bradford does with the details you send.',
    intro:
      'I only ask for what I need to look after your yard. This page was last updated on December 26, 2026.',
    parts: [
      {
        title: 'What I collect',
        body: 'The quote form and the chat ask for your name, a phone number or email, your address, and what your yard needs. The site also records your internet address and browser type with each request, to stop spam.',
      },
      {
        title: 'What I use it for',
        body: 'To answer you, plan visits, give you a price and do the work. I do not sell your details or use them for ads.',
      },
      {
        title: 'Who else handles it',
        body: 'Your request is stored on a server I run. It is sent to me by email. If you gave an email address, the site sends you a note that your request arrived. An AI tool may read your request to help me write a reply, and I check that reply before it goes to you.',
      },
      {
        title: 'How I count visits',
        body: 'The site counts visits with its own software, on the server I run, without cookies. It notes the pages you open, the site you came from, your region, your type of device and what you press, but not what you type. Your internet address is only used to find your region and to count you once a day. It is not kept with the count. Counts are deleted after 25 months. If your browser sends the Global Privacy Control signal, you are not counted.',
      },
      {
        title: 'What stays in your browser',
        body: 'Your browser remembers night mode. It also keeps a chat you started until you close the tab.',
      },
      {
        title: 'Seeing or deleting it',
        body: 'Email me and I will tell you what I have about you, fix it, or delete it.',
      },
    ],
    email: 'My email is {email}.',
  },

  partner: {
    title: 'Who made this website',
    description:
      'A thank-you to the people who helped with the website, logo and brand of The Lawn Guy Bradford.',
    heading: 'The people behind this website',
    intro: 'I had help making this business look the way it does. This page is my thank-you.',
    people: [
      {
        name: 'Alexander',
        role: 'Logo and brand images',
        thanks:
          'Thank you for giving The Lawn Guy Bradford a look people can recognize. The logo was the first part of this business that felt real.',
        link: {
          label: 'Alexander on LinkedIn',
          href: 'https://www.linkedin.com/in/alexander-pinnell-209878328/',
        },
      },
    ],
  },

  terms: {
    title: 'Terms',
    description: 'How quotes, visits and weather work at The Lawn Guy Bradford, in plain words.',
    intro:
      'How I work, in plain words, so there are no surprises. This page was last updated on December 24, 2026.',
    parts: [
      {
        title: 'Quotes',
        body: 'A quote is free, and you do not have to say yes. For most new yards I come and take a look first. Then I text you what is included and what it costs, so we both have it in writing.',
      },
      {
        title: 'Before I come',
        body: 'Please pick up after your pets, and tell me about anything hidden in the grass, like sprinkler heads or wires. I also need to know how to get in. After the first look, you do not have to be home.',
      },
      {
        title: 'Weather',
        body: 'I do not mow a soaked lawn. If the weather stops a visit, I move it to the next day that works. Rained-out customers go first.',
      },
      {
        title: 'If I miss something',
        body: 'Tell me, and I come back within 48 hours when the weather allows.',
      },
      {
        title: 'What I do not do',
        body: 'I work in Bradford West Gwillimbury only. Garden work is light work by hand, and I leave the big landscaping to landscapers. Seed and fertilizer take time, so I do not promise overnight results.',
      },
      {
        title: 'The pictures on this site',
        body: "They are examples made to show what each job looks like. They are not photos of a customer's yard.",
      },
    ],
    email: 'Is something not clear? Ask me at {email} before you say yes.',
  },

  missing: {
    title: 'Page not found',
    heading: 'I must have mowed over this page.',
    body: 'The link may be old, or the address has a typo. These pages are still standing:',
    home: 'Go to the home page',
    scene: '404',
  },

  trouble: {
    title: 'Something went wrong',
    heading: 'The mower stalled.',
    body: 'Something went wrong on my side. Try again in a moment. If it keeps happening, send me a text instead.',
    again: 'Try again',
    scene: 'Oops',
  },

  offline: {
    title: 'You are offline',
    heading: 'You are offline.',
    body: 'This page comes back by itself when your internet does. If your phone has a signal, you can still text or call me.',
    call: 'Call {phone}',
    scene: 'Offline',
  },

  shareAlt: 'A freshly mowed front lawn with straight stripes',
};

export type Messages = typeof en;
