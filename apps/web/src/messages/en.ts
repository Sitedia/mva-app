/**
 * The texts that the visitors read, in English (DEC-299), in the shape of the French ones.
 */
import {
  counted,
  methodSentence,
  type MethodCounts,
  type MethodPageKind,
} from '@/text/method-sentence';
import type { Messages } from './fr';

export const messages: Messages = {
  site: {
    name: 'My Car Camper',
    byline: 'par Ma Voiture Aménagée',
    locale: 'en-GB',
    shortName: 'My Car Camper',
    devName: 'MVA Dev',
    localName: 'MVA Local',
    shareImageAlt:
      'Grey SUV fitted out for sleeping, doors and tailgate open on a grassy track, bed and pillows in view, autumn woodland',
    homeTitle: 'Convert your car to sleep in it | My Car Camper',
    titleTemplate: '%s | My Car Camper',
    description:
      'Fit out your car without drilling a hole, sleep in it peacefully and set off on a road trip in France: practical guides, from choosing the mattress to the first night.',
    author: 'Cédric',
  },
  slugs: {
    sheets: 'guides',
    about: 'about',
    architect: 'ai-architect',
    services: 'services',
    partners: 'work-together',
    contact: 'contact',
    chat: 'chat-with-leo',
    privacy: 'privacy',
    gearList: 'my-list',
    layoutCheck: 'check-my-conversion',
    // DEC-303: the words of the sections of the whole site, `/en/knowledge`.
    knowledge: 'knowledge',
    roadtrips: 'road-trips',
    photos: 'photos',
    vehicles: 'vehicles',
    gear: 'gear',
  },
  languages: {
    label: 'Site language',
  },
  // GLIST-02, DEC-330: « Ma liste », and « Sauvegarder » on a sheet (GLIST-05).
  gearList: {
    title: 'My checklist',
    close: 'Close the checklist',
    intro:
      'Tick what you already have: the rest is still to get. Your checklist will be waiting here on your next visit.',
    unavailable: 'The checklist is not available right now. Please try again in a moment.',
    count: (ready: number, total: number) => `Ready: ${ready} of ${total}`,
    seeItem: (item: string) => `View the guide: ${item}`,
    optionalTitle: 'Optional',
    notesTitle: 'Notes',
    notesPlaceholder: 'A measurement, something to buy, something to check…',
    wishListTitle: 'My Amazon list',
    save: 'Save',
    copied: 'Link copied',
    memory:
      'Your checklist is kept for one year in a cookie in your browser, without an account. Your notes are not included in the link.',
    reset: 'Reset',
    resetQuestion: 'Clear your ticks and your notes?',
    resetCancel: 'Cancel',
    received: 'This link contains a checklist, and you already have one on this device.',
    receivedReplace: 'Use the one in the link',
    receivedKeep: 'Keep mine',
  },
  // DEC-321: the banner of the announcements under the header.
  announcements: {
    close: 'Close the announcement',
  },
  navigation: {
    label: 'Main navigation',
    home: 'Practical guides',
    guides: 'Practical guides',
    layoutCheck: 'Check my conversion',
    vehicles: 'Cars to convert',
    travels: 'Trip photos',
    chat: 'Plan my conversion',
    roadtrips: 'Road trips',
    gear: 'My gear tests',
    about: 'About me',
    documents: 'Knowledge base',
    account: 'User area',
    signedIn: 'You are signed in',
    openMenu: 'Open the My Car Camper menu',
    darkMode: 'Dark mode',
    closeMenu: 'Close the menu',
    lightMode: 'Light mode',
  },
  refusals: {
    READER_SIGN_IN_REQUIRED:
      "You have used today's free questions. With a free account, you get more.",
    READER_QUOTA_EXCEEDED:
      "You have used all of today's questions. Come back tomorrow, from midnight.",
    CONVERSATION_CEILING_REACHED:
      'The assistant has answered a lot of questions today and is resting. Come back tomorrow, from midnight.',
    CONVERSATION_MODEL_QUOTA_EXCEEDED:
      'The assistant is in high demand right now. Try again in a few minutes.',
    CONVERSATION_MODEL_UNAVAILABLE: "The assistant couldn't answer. Try again in a moment.",
    CONVERSATION_ANSWER_REFUSED:
      "This answer doesn't comply with the site's terms of use. Sorry for the inconvenience: you can rephrase your question.",
    VALIDATION_FAILED: 'The question must be between 2 and 2,000 characters long.',
    QUESTION_PERSONAL_DATA:
      'Your question contains personal data (email address, phone number, address, name…). Remove it, then ask again.',
    QUESTION_OFF_TOPIC:
      'The assistant only answers questions about travelling and sleeping in a converted car. Rephrase your question around your car.',
    other: 'The service is not responding at the moment. Try again in a moment.',
    signIn: 'Sign in',
    signUp: 'Create an account',
    articles: 'Read the guides',
  },
  assistant: {
    name: 'Léo',
  },
  home: {
    heading: 'Travel freely with your car',
    definition: {
      start: 'A ',
      term: 'car camper',
      end: ', or converted car, is an everyday car in which you place what you need to sleep and travel: a mattress, often on a seat bridge (a support that fills the gap behind the front seats), and a few bags.',
      more: 'Whether it is an MPV (a tall car like the Berlingo), an estate, an SUV or a city car, it keeps its everyday use: it is neither a van nor a motorhome.',
    },
    definitionLink: 'Discover car campers',
    author:
      'To me, a road trip means freedom, reconnecting with nature and the pleasure of taking my time. Here I write about my trips, the gear I take and what I learn along the way.',
    authorLink: 'My story and my way of travelling',
    kits: {
      title: 'My “No-kit” philosophy',
      intro:
        'I travel without a kit or a storage box, for simplicity and a taste for minimalism: a mattress on a seat bridge and a few bags are enough to sleep flat. In a car, a shop-bought kit often has three drawbacks:',
      drawbacks: [
        {
          name: 'Its weight',
          text: 'over 50 kg for one kit in four, to be lifted every time you fit it.',
        },
        { name: 'Its price', text: 'more than €1,000 for one kit in two.' },
        {
          name: 'Its danger',
          text: "some kits don't fold, although they should be stowed safely in the boot for driving.",
        },
      ],
      choice:
        'Travelling without a kit is the choice I recommend first on this site: it keeps you discreet and makes a road trip much simpler.',
      link: 'Weigh up storage boxes',
    },
    sections: {
      title: 'Start the adventure!',
      sheetsTitle: (count: number) => `${count} practical guides, without a kit`,
      gearTitle: 'My gear tests',
      documentsTitle: 'My knowledge base',
      vehiclesTitle: (count: number) => `${count} cars to convert`,
      roadtripsTitle: (count: number) => `${count} trip photo albums`,
      sheets: 'Sleeping, cooking, lighting, setting off, in the order of the journey.',
      vehicles: 'The length of the bed and the dimensions, model by model.',
      layoutCheck: 'A few questions, and what to put right.',
      roadtrips: 'My road trips, in pictures.',
      gear: 'What I really take with me.',
      documents: "Lessons and travellers' stories.",
    },
  },
  articles: {
    metaTitle: 'Practical guides to converting your car',
    heading: (count: number) => `The ${count} essential practical guides to converting your car`,
    description:
      'All the guides of My Car Camper, drawn from real experience: wild camping, bedding, cooking, power and organisation for sleeping and travelling by car.',
    intro: (count: number) =>
      `Fit out your car in ${count} guides, to sleep in it peacefully, cook, have light and set off on a road trip across France, without a fitted storage box.`,
    stages: 'Stages of the journey',
    all: 'All',
    empty: 'No articles yet.',
    pagination: 'Pagination',
    previous: 'Previous page',
    next: 'Next page',
    page: (page: number) => `Page ${page}`,
    stageTitle: (name: string) => `Converting your car: ${name.toLowerCase()} | My Car Camper`,
    stageDescription: (name: string) =>
      `The “${name}” stage of the My Car Camper journey: the guides for sleeping and travelling in a converted car, without drilling anything.`,
    stageHeading: (name: string) => `Converting your car: ${name.toLowerCase()}`,
    stageIntro: (name: string, count: number) =>
      `${count} practical guide${count > 1 ? 's' : ''} for the “${name}” stage: sleeping and travelling in a converted car, without drilling anything.`,
  },
  vehicles: {
    title: 'Cars you can convert for sleeping, model by model',
    metaTitle: 'Converted car for sleeping: which model to choose?',
    description:
      'Bed length, width between the wheel arches, interior height and mattress for each model: Dacia, Renault, Citroën, Peugeot, Volkswagen, Tesla…',
    intro: (count: number) =>
      `${count} models sorted by brand, each with its bed length, its interior dimensions and a conversion without drilling anything.`,
    empty: 'No vehicle guides yet.',
    back: 'Back to the cars',
    brands: 'Brands',
    allBrands: 'All',
    otherModels: 'Other models',
    bedLength: (meters: string) => `Bed ${meters} m`,
    bedRange: (shortest: string, longest: string) => `Bed ${shortest} to ${longest} m`,
    seats: (count: number) => `${count} ${count === 1 ? 'seat' : 'seats'}`,
  },
  /** DEC-373: the table and the drawing of the sizes of a vehicle sheet. */
  vehicleSizes: {
    title: (name: string) => `Bed dimensions, ${name}`,
    size: 'Dimension',
    measure: 'Measurement',
    setups: {
      banquette: 'Rear seat folded',
      pont: 'Rear seat folded, with a seat bridge',
      'place-avant': 'Passenger seat lowered, for one person',
      'sieges-retires': 'Seats removed',
      kit: 'Manufacturer’s kit',
    },
    range: (from: string, to: string) => `${from} to ${to}`,
    sizes: {
      bedLength: 'Bed length',
      bedLengthFront: 'Length using the front seat',
      footWidth: 'Width at the feet, between the wheel arches',
      headWidth: 'Width at the head',
      headroom: 'Headroom above the bed',
    },
    caution: 'bed on a wooden board, a projectile in a crash: do not copy',
    layouts: {
      title: 'Possible configurations',
      none: 'No configuration has been checked for this vehicle yet.',
      names: {
        'deux-places-arriere': 'Two people in the back',
        'une-place-arriere': 'One person in the back',
        'une-place-passager': 'One person, along the whole length',
        'plancher-fourgonnette': 'Bare floor of a small van',
      },
      kitName: (name: string, maker: string) =>
        `Two people in the back with the ${name} kit by ${maker}`,
      homemadeName: (maker: string) => `Two people in the back with the homemade box of ${maker}`,
      variantNames: {
        pack: 'Two people in the back with a kit',
        'sieges-retires': 'Two people in the back, seats removed',
      },
      texts: {
        'deux-places-arriere':
          'The whole rear bench is folded; the mattress runs from the back of the front seats to the tailgate, over a seat bridge.',
        'une-place-arriere': 'The larger part of the bench is folded; the other stays up.',
        'une-place-passager':
          'The passenger seat is lowered; the mattress runs from the dashboard to the tailgate.',
        'plancher-fourgonnette': 'The mattress lies on the load floor, behind the front seats.',
        pack: 'The bed unfolds from a box in the boot: it is higher, so closer to the ceiling.',
        caisson: 'The bed rests on a box, which folds into the boot, bench up, before driving.',
        'sieges-retires': 'The mattress lies on the floor, in place of the removed rear seats.',
      },
      /** DEC-422: what each kind of bed is good for, the same on every car. */
      advantages: {
        onePerson: ['You can use the rear bench to sit in the back'],
        twoPeople: [
          'You sleep as a couple, or have a large bed to yourself',
          'Alone, you can store all your things along one side of the bed',
        ],
        kit: ['A ready-made solution', 'Comfort and storage'],
        homemade: ['A bed made to your measurements, to build yourself'],
      },
      budget: (amount: string) => `Budget: about ${amount}`,
      budgetCovers: {
        'pont-1': 'A seat bridge and a mattress',
        'pont-2': 'A seat bridge and two single mattresses',
        'matelas-1': 'A single mattress',
        'matelas-2': 'Two single mattresses',
        kit: 'The kit with its mattress',
        'kit-maison': 'The wood, the hardware, and the mattress',
      },
      /** DEC-429: the beds that were studied and set aside. */
      discouraged: {
        title: 'Configurations we don’t recommend',
        rear: 'In the back, for one or two people',
        open: 'Why?',
        ceiling: {
          short: (size: string) => `Ceiling too low: ${size} above the mattress`,
          why: (size: string, least: string) =>
            `You need at least ${least} between the top of the mattress and the ceiling to turn over and settle in. Here, with a thin 5 cm mattress, ${size} is left.`,
        },
        seat: {
          short: (weight: string) => `Passenger seat limited to ${weight}`,
          why: (weight: string) =>
            `According to the owner’s manual, the backrest of the passenger seat, folded forward, bears ${weight} at most: less than the weight of an adult. Lying on it can damage the car.`,
        },
        length: {
          short: (size: string) => `Bed too short: ${size}`,
          why: (size: string, least: string) =>
            `You need at least ${least} to lie down, even curled up. Here, the bed is ${size} long.`,
        },
        /** DEC-445: a mattress for one on a bench that only folds whole. */
        bench: {
          short: 'Bench seat in one piece',
          why: 'The bench seat folds as a single piece. A mattress for one covers only part of it: the rest, unprotected, may get damaged under the weight of your things.',
        },
        seeOthers: 'The configurations shown above suit this car better.',
        noOther: 'We don’t recommend any bed in this car. Lie down in it to make up your own mind.',
      },
      weight: (kilograms: number) => `${kilograms} kg`,
      atMost: (kilograms: number) => `${kilograms} kg at most`,
      tallest: (size: string) => `Max height: ${size}`,
      anySize: 'Any height',
      about: size => `about ${size}`,
      estimated: 'An estimate, to check in your car',
      idea: {
        label: 'An idea to try',
        two: 'Two people in the back, to build yourself',
        one: 'One person, along the whole length, to build yourself',
        text: 'A kit in several parts, made to your measurements, that stows entirely in the boot, with the rear bench up, before you drive off.',
      },
      allViews: 'The views of the bed',
      criteria: {
        length: 'Mattress length',
        headWidth: 'Mattress width at the shoulders',
        footWidth: 'Mattress width at the feet',
        width: 'Mattress width',
        headroom: 'Height above the bed',
        bench: 'Rear bench',
        seat: 'Passenger seat',
        bootDepth: 'Boot depth, rear seat up',
      },
      notes: { monobloc: 'in one piece', option: 'split, as an option' },
      sizesTitle: 'Measurements',
      warnings: {
        driver:
          'The driver’s seat must always stay free. If it is moved or tilted forward, it must be able to go back to the driving position in a few seconds, without being blocked by the conversion.',
        stowing: 'Any kit must be stowed and secured in the boot before you get back on the road.',
        sizes:
          'The sizes can vary from one trim to another, or contain mistakes. Always check the measurements of the car before you buy.',
      },
      only: (names: string) => `${names} only`,
      atLeast: (size: string) => `${size} needed`,
      criterion: (name: string, text: string) => `${name}: ${text}`,
      split: 'split in two',
      flat: 'folds flat',
      open: 'See the mattress dimensions',
      close: 'Close',
      views: {
        volume: 'In volume',
        top: 'From above',
        side: 'From the side',
      },
      words: {
        front: 'front',
        tailgate: 'tailgate',
        bridge: 'seat bridge',
        box: 'box',
        length: 'mattress length',
        width: 'width',
        height: 'height',
      },
    },
    sourcesLabel: (count: number) => (count === 1 ? 'Source: ' : 'Sources: '),
    /** DEC-446: over the link toward « Vérifier mon aménagement ». */
    checkText:
      'Is your car already converted? A few questions are enough to see what to put right.',
    measureTitle: 'Measure your car in 2 minutes',
    measureIntro: 'Two cars of the same model can differ. Before you buy a mattress:',
    measureSteps: [
      'Fold the rear seat, lie down inside and close the tailgate: it’s the best test.',
      'Length: from the closed tailgate to the back of the front seats, moved fully forward.',
      'Length on the passenger side: from the closed tailgate to the dashboard, passenger seat lowered.',
      'Width: between the wheel arches, at the narrowest point.',
      'Height: from the folded backrest to the ceiling, minus the thickness of the mattress.',
    ],
  },
  article: {
    updated: (date: string) => `Updated on ${date}`,
    summary: 'In short',
    signedBy: (author: string) => `— ${author}`,
    testimonySource: 'Source',
    caution: (subject: string) => `⚠ Do not copy: ${subject}`,
    moreTestimonies: 'See more testimonies',
    enlarge: 'Enlarge the photo',
    playVideo: (title: string) => `Play the video: ${title}`,
    // VIDEO-06, DEC-359: under a video not to reproduce, toward the sheet of its risk.
    videoUpcoming: (publishedAt: string) =>
      `Video online on ${new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(publishedAt))} UTC`,
    videoCaution: (subject: string) => `⚠ Do not copy: the guide on ${subject} explains why`,
    gear: 'Kits to get equipped',
    nextSheetTitle: 'Go to the next guide',
    seeOuting: 'See the trip',
    nextTitle: 'Keep reading',
    back: 'Back to the practical guides',
    // DEC-253: the signature under the date of a sheet, beside the photo of the author: « Cédric, concepteur de… ».
    signature: 'designer of converted cars',
  },
  conversation: {
    title: 'Applying it to your project',
    label: 'Your message',
    askChip: (question: string) => `Ask Léo: ${question}`,
    retrying: 'Léo is in high demand: trying again…',
    send: 'Send',
    over: 'This conversation has reached its message limit.',
    restart: 'New conversation',
  },
  leo: {
    launch: 'Ask Léo',
    title: 'Léo, AI assistant',
    hello: 'Hello, I’m Léo, the AI of Ma Voiture Aménagée.',
    question: 'What is your question?',
    close: 'Close the conversation',
  },
  chatPage: {
    title: 'Plan my conversion',
    description:
      'Ask Léo, the AI of My Car Camper, your question: sleeping, cooking, lighting and setting off on a road trip in a converted car.',
    opener:
      'Ask your question about converting your car: sleeping, cooking, lighting, washing or setting off on a road trip. The answers draw on the guides and testimonies of the site, and you may sometimes be asked for a detail, so the advice fits your trip. What is your question?',
    openerReply: 'How do I sleep in my car?',
  },
  chat: {
    send: 'Ask the AI',
    steps: ['Searching the knowledge base …', 'Selecting the sources …', 'Writing the answer …'],
    headerPlaceholder: 'Ask Léo…',
    searchPlaceholder: 'Search',
    close: 'Close',
  },
  safety: {
    title: (count: number) => `Safety (${count})`,
    plain: 'Safety',
    more: 'learn more',
  },
  answerDetails: {
    sources: (count: number) => `Sources (${count})`,
    close: 'Close',
    readMore: (count: number) => `Read also (${count})`,
    testimonies: 'Testimonies',
    source: 'Source',
    raw: 'Raw data',
    rawLoading: 'Reading the knowledge base…',
    rawRefused: 'The raw data is reserved for the signed-in administrator.',
    rawQuestion: 'Question',
    anchors: 'Anchors',
    edges: 'Relations followed',
    chapters: 'Reranked chapters',
    communities: 'Communities',
    copy: 'Copy the JSON',
    copied: 'JSON copied',
    json: 'Full JSON',
    sourcesTitle: 'Sources',
  },
  answerActions: {
    copy: 'Copy',
    copied: 'Copied',
    share: 'Share',
  },
  answerNotice: {
    notice: (size: string | null) =>
      `Answer generated by Léo, an AI trained and specialised in car conversions${size ? ` (${size})` : ''}. Official texts, your insurer and the manufacturer's manual are authoritative.`,
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} concepts, ${testimonies} first-hand accounts and ${relations} relations`,
    reply: (reply: string) => `Reply “${reply}”`,
  },
  stickyField: {
    send: 'Send',
    thinking: 'Léo is preparing the answer…',
    assistant: 'Léo, AI',
    specialty: 'specialised in car conversions',
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} concepts · ${testimonies} testimonies · ${relations} relations`,
  },
  /** METH-01 to METH-04, DEC-375: « Sources et méthode », how each page is made. */
  method: {
    sentence: (page: MethodPageKind, counts: MethodCounts) =>
      methodSentence(
        'en-GB',
        {
          sheet: 'This guide is drawn',
          lesson: 'This lesson is drawn',
          page: 'This page is drawn',
        }[page],
        [
          counted(
            counts.notions,
            "from one concept in Cédric's knowledge base",
            n => `from ${n} concepts in Cédric's knowledge base`,
          ),
          counted(
            counts.experiences,
            'from one of his own experiences',
            n => `from ${n} of his own experiences`,
          ),
          counted(
            counts.testimonies,
            "from one traveller's account",
            n => `from ${n} travellers' accounts`,
          ),
          counted(
            counts.measures,
            'from one measurement he took himself',
            n => `from ${n} measurements he took himself`,
          ),
        ],
        counted(counts.sources, 'backed by one source', n => `backed by ${n} sources`),
      ),
    written: 'The text is written with AI, from this knowledge base only',
    link: 'how the site is made',
    reviewedBy: 'French version reviewed by',
    reviewedOn: (date: string) => `on ${date}`,
    panel: 'Method used',
    // METH-03: over the list of the notions of the panel.
    panelIntro: (count: number) =>
      `This page was written from ${count > 1 ? `${count} concepts` : 'one concept'} entered by the author in the knowledge base:`,
    allNotions: (count: number) => `See all ${count} concepts`,
    askNotion: (name: string) => `What does the knowledge base know about “${name}”?`,
  },
  articleNotice: {
    title: 'Written by an enthusiast',
    text: "The rules mentioned apply in France. Official texts, your insurer and the manufacturer's manual are authoritative, and everyone remains responsible for their own choices.",
    translated: 'Translated from French, it may contain errors.',
  },
  // SEO-10, DEC-376: the words of the Markdown version of a page.
  markdown: {
    address: 'Page: ',
    reviewed: (author: string, date: string) => `Reviewed by ${author} on ${date}`,
    author: (author: string) => `Author: ${author}, designer of car campers`,
    scope:
      'Scope: cars and small vans, in mainland France; a conversion that is simply set down, with nothing fixed to the car (“No-kit”)',
    // DEC-390: the rules of the safety sign and the philosophy of the site, the same in every file.
    safetyIntro: 'These rules apply to every page of the site, whatever its topic.',
    safetyReasons: {
      windows:
        'about 1.5 cm is a minimum, even in the rain or in severe cold; with the windows closed, the air is no longer renewed, and CO2 and moisture build up.',
      engine:
        'sleeping with the engine running exposes you to fatal carbon monoxide poisoning, especially when snow blocks the exhaust pipe.',
      fire: 'inside the car, a stove or a flame can cause a fire and carbon monoxide poisoning, an invisible, odourless gas; the stove is only lit outdoors.',
      heater:
        'a gas, paraffin or flame heater inside the car exposes you to the same gas; a cold-weather sleeping bag and a hot-water bottle keep you warm without this risk.',
      wood: 'a plank can support the bed while parked; before you drive, stow and wedge it in the boot, with the rear seat back up. Left inside the car, it does not bend in a crash and becomes a projectile, even when firmly secured; a semi-rigid seat bridge and soft bags replace it.',
    },
    safetySources: 'Some sources (in French, English and German):',
    philosophyTitle: 'The philosophy of the site: “No-kit”',
    philosophyIntro:
      'Ma Voiture Aménagée helps you sleep and travel in your everyday car (city car, estate, SUV, small van), in mainland France. Its advice is to be read in that context.',
    philosophy: [
      'Nothing fixed: no screws, no drilling, no glue; the conversion is simply set down, and the car is emptied and back to its factory layout in under 15 minutes.',
      'Ready to drive: before setting off, the bed is packed away, and the mattress, the seat bridge and the bags are wedged or strapped down.',
      'A grey area avoided: in France, a significant modification of the vehicle requires a new type approval (French Highway Code, article R321-16: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006841763); a conversion that is simply set down, with nothing fixed, steers clear of it, and your insurer confirms what is covered.',
      'Little gear: a mattress, a seat bridge, window covers and soft bags are enough to start.',
      "Real experience and sources: the author's road trips, testimonies credited to their authors and sourced measurements; the site inspires, and everyone remains free to choose.",
    ],
    product: 'Product: ',
    photo: 'Photo: ',
    panorama: '360-degree photo: ',
    context: 'Context from the knowledge base',
    contextIntro: "What the site's knowledge base also knows about this topic.",
    lexicon: 'Glossary',
    further: 'Further reading',
    previous: 'Previous page: ',
    next: 'Next page: ',
    questions: "Questions to ask Léo, the site's assistant: ",
    languages: 'In other languages: ',
    label: (text: string) => `${text}: `,
  },
  legalNotice: {
    title: 'Regulatory information given for guidance only',
    text: "it applies to France and may be inaccurate or out of date; the official text, the town hall, your insurer or the manufacturer's manual are authoritative, and this site, written by a private individual, is not a legal source.",
  },
  documents: {
    title: 'Knowledge base',
    metaTitle: 'The converted car knowledge base',
    description:
      'The notions of the converted car, one per page, with travellers’ testimonies. Each document leads to its practical guide.',
    pageTitle: (page: number) => `Knowledge base, page ${page}`,
    pageDescription: (page: number) =>
      `Page ${page} of the converted car knowledge base: the notions, one per page, with travellers’ testimonies.`,
    searchLabel: 'Search the knowledge base',
    searchPlaceholder: 'A notion, a piece of gear, a place…',
    searchButton: 'Search',
    resultsTitle: (query: string) => `Search: “${query}”`,
    count: (count: number) =>
      count === 0 ? 'No document matches.' : `${count} result${count > 1 ? 's' : ''}.`,
    noResult: 'Nothing found in the base: ask Léo instead.',
    all: 'The whole base',
    empty: 'The knowledge base is coming soon.',
    testimonies: (count: number) => `${count} testimon${count > 1 ? 'ies' : 'y'}`,
    sheet: 'Practical guide',
    testimoniesTitle: 'Testimonies',
    related: 'Related notions',
    products: 'The gear',
    kindTitle: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const title = {
        lecon: 'Lessons on the converted car',
        temoignages: 'Testimonies of travellers in converted cars',
        vecus: "The author's experiences in a converted car",
        video: 'Videos of the converted car',
      }[kind];
      return page > 1 ? `${title}, page ${page}` : title;
    },
    kindDescription: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const description = {
        lecon:
          'The lessons of the knowledge base: each notion of the converted car explained, with its practical guide.',
        temoignages:
          'Testimonies of travellers in converted cars, grouped by theme: what they do, what sets them apart, what they recommend.',
        vecus: "The author's experiences in a converted car, grouped by theme, as he told them.",
        video: "The author's videos, his tests in a converted car, each with its transcript.",
      }[kind];
      return page > 1 ? `Page ${page}. ${description}` : description;
    },
    fiche: 'Goes deeper into the guide:',
    sheetTitle: 'The full guide',
    themeLink: (name: string, count: number) => `${name} (${count})`,
    experiencesTitle: "The author's experiences",
    // VIDEO-04, DEC-359: the title of the transcript of the page of a video.
    transcriptTitle: 'The transcript of the video',
    back: 'Back to the lessons',
  },
  product: {
    see: (shop: string) => `See on ${shop}`,
    partner: 'Partner link, may earn a commission',
    // DEC-454: the gear that the author takes today, and the link to his road trips.
    current: 'Currently used on my road trips',
    seeOutings: 'See my trips',
  },
  gear: {
    title: 'My gear tests for a road trip',
    metaTitle: 'Gear for a converted car',
    metaDescription:
      'The gear I take to sleep and travel by car, sorted by need: bedding, curtains, storage, power, hot water, washing and lighting.',
    // SHOW-12, DEC-339: the page of the test of a product.
    testTitle: 'The test',
    testInProgress: 'The test of this product is being written.',
    back: 'Back to my tests',
    productTitle: (name: string) => `${name}, the test`,
    productDescription: (name: string) =>
      `The test of ${name}, gear taken on road trips by the author of the site.`,
  },
  account: {
    answersTitle: 'My questions',
    answerDate: (date: string) => `Asked on ${date}`,
    noAnswer: 'No questions yet.',
    signInTitle: 'Welcome back',
    signUpTitle: 'Create your account',
    gain: (limit: number) => `With a free account: ${limit} questions a day to the assistant.`,
    gainUnknown: 'With a free account, you can ask the assistant more questions.',
    modes: 'Choice',
    signIn: 'Sign in',
    signUp: 'Create an account',
    google: 'Continue with Google',
    or: 'or with your email address',
    email: 'Email address',
    password: 'Password',
    passwordHint: 'At least 8 characters.',
    forgotten: 'Forgotten your password?',
    withoutAccount: 'Continue without an account',
    waiting: {
      google: 'Signing in with Google…',
      password: 'Checking your address…',
      session: 'Opening your session…',
      done: 'You are signed in',
    },
    slow: 'Signing in is taking longer than expected.',
    retry: 'Try again',
    cancel: 'Cancel',
    noGoogleAccount:
      "The sign-in with Google didn't complete: no account was chosen. You can try again.",
    resetSent:
      'If an account exists for this address, an email to choose a new password has just been sent.',
    resetNeedsEmail: 'First enter your email address.',
    verificationSent:
      'A verification email has just been sent. Open the link it contains to enjoy all your questions.',
    errors: {
      'auth/invalid-credential': 'Incorrect address or password.',
      'auth/wrong-password': 'Incorrect address or password.',
      'auth/user-not-found': 'Incorrect address or password.',
      'auth/email-already-in-use': 'An account already exists for this address: sign in.',
      'auth/weak-password': 'Choose a password of at least 8 characters.',
      'auth/invalid-email': 'This email address is not valid.',
      'auth/too-many-requests': 'Too many attempts. Try again in a few minutes.',
      'auth/network-request-failed': 'The connection failed. Check your network.',
      READER_EMAIL_DOMAIN_BLOCKED:
        'Disposable email addresses are not accepted. Use your usual address.',
      READER_SESSION_INVALID: 'The session has expired. Start again.',
      other: 'The connection failed. Try again in a moment.',
    },
    title: 'My account',
    signedInAs: 'Signed in with',
    verified: 'Address verified',
    unverified:
      "Address not verified yet: open the link in the verification email. Didn't receive it? Sign out and sign in again, and a new email will be sent.",
    questionsLeft: (remaining: number, limit: number) =>
      `Questions to the assistant today: ${remaining} of ${limit}.`,
    signOut: 'Sign out',
    deleteTitle: 'Delete my account',
    deleteText: (email: string) =>
      `Your account ${email} will be deleted, and its identifier removed from your questions. To confirm, type your email address.`,
    deleteConfirm: 'Delete permanently',
    deleteMismatch: "The address doesn't match the account's.",
  },
  about: {
    title: 'About me',
    metaDescription:
      'My Car Camper is a personal blog: my way of travelling and sleeping in a car, my choices and my road trip philosophy.',
    photoAlt: 'Cédric, at the edge of a cliff at sunset',
    intro:
      "My name is Cédric. I'm a software engineer, and I often set off in my converted car to the south of France, to the mountains, the sea or the countryside.",
    blogTitle: 'A personal blog',
    blogText:
      'My Car Camper is a personal blog. I write about my way of travelling and sleeping in a car, as I live it on the road. What I write is my own view only: these are my experiences, not rules.',
    philosophyTitle: 'My road trip philosophy',
    philosophyText:
      'My road trip philosophy fits in a few words: “No-kit”, minimalism, discretion and respect for nature. I take little with me, I fix nothing in the car, I stay discreet where I sleep, and I leave every place as I found it.',
    choiceTitle: 'My choices, not rules.',
    choiceText:
      "I travel with neither a roof tent nor a conversion box: for simplicity and a taste for minimalism, and for the peace of mind of not being weighed down. That's my choice. Everyone travels as they wish, and these solutions may well be the right ones for you.",
    siteTitle: "What you'll find here",
    site: {
      practiceIntro: "What you'll find here is:",
      practice: [
        'two years of practice converting cars and going on road trips,',
        'research into science, the law and first-hand accounts,',
        'gear tested in real conditions.',
      ],
      knowledge: (size: { concepts: string; testimonies: string } | null) =>
        `This work has let me build a knowledge base of ${size ? `more than ${size.concepts} concepts and ${size.testimonies} first-hand accounts` : 'several hundred concepts and first-hand accounts'} on converting cars.`,
      aiIntro: 'I use artificial intelligence on this site to:',
      ai: [
        'structure all this knowledge in a graph database (a base that links the concepts to one another),',
        'turn the knowledge into web pages, translated into 7 languages,',
        'run advanced searches through a RAG (Retrieval-Augmented Generation: AI models dedicated to augmented search),',
        "offer you an assistant, Léo, that relies on this RAG to answer your questions (its answers don't speak on my behalf).",
      ],
      review:
        'I review the pages one by one, in French: a reviewed page says so, with the date of its review.',
    },
    contactTitle: 'Contact me',
    contactText: 'A question, a comment, a mistake spotted? Write to me with the form.',
    followText: "To follow my trips and what's new on the site:",
  },
  footer: {
    linksLabel: 'Information about the site',
    followTitle: 'Follow me',
    followLabel: 'Follow Ma Voiture Aménagée',
    photoTerms: 'Photo terms',
    legal: 'Legal notice',
    privacy: 'Privacy',
    cookies: 'Manage cookies',
    copyright: (year: number) => `© ${year} Ma Voiture Aménagée`,
    amazonDisclosure: 'As an Amazon Associate I earn from qualifying purchases.',
    inFrench: ' (in French)',
  },
  privacy: {
    page: {
      title: 'Privacy',
      description: 'What My Car Camper keeps, why and for how long.',
      updated: 'Last updated: 2 January 2027',
      body: `
## In short

The site can be read without an account, shows no advertising and loads Google Analytics only with your consent. It measures its own traffic, anonymously, within the framework that the CNIL exempts from consent; you can refuse it at the bottom of this page. It also counts its visits with PostHog: anonymously and without cookies, and in detail only with your consent (see “Visit statistics”). The data controller is the publisher of the site.

## Questions to the assistant and searches

When you ask the assistant a question or run a search, the site keeps the text of the question and the articles found, for 12 months. They are used to count the day's questions, keep the history of your questions, monitor the quality of the service, carry out an audit if there is a problem and write the articles that are missing. Your IP address is never kept: without an account, the question is linked to a fingerprint of your address, renewed every day, which does not allow it to be recovered.

Each answer is also kept for 12 months, with the question, as it was written, for your history, the quality of the service and audits. It is never published or reused as a source for the site. Your area lists the questions asked while signed in.

The answers are written by Gemini, Google's artificial intelligence model, on Vertex AI, in the European Union. Your question is sent to it with extracts from the articles, without your account identifier; Google does not use it to train its models. Do not write any personal data in your questions.

This processing is based on the publisher's legitimate interest in answering visitors' questions and protecting the service against abuse.

## Messages to the author

When you write through the “Contact” page, the site keeps the subject, your message, your email address, your name if you give it and the language of the page, for 12 months, then erases them. They are used only to answer you, on the basis of your consent, which you can withdraw at any time by writing in the same way. They are never used for advertising, never passed on to a third party and never given to the assistant.

## Accounts

A free account lets you ask more questions per day. It is managed by Firebase Authentication, a Google service, which keeps your email address, your password in a form that does not allow it to be recovered, or the link with your Google account, and the dates of creation and sign-in. On the sign-in page only, a Google script (Google Identity Services) offers to let you continue with the Google account of your browser; Google then receives the address of your device, as for any page it serves.

Once you are signed in, the site sets a session cookie, \`__session\`, for 14 days at most; “Sign out” deletes it. “Delete my account”, on your account page, deletes your account and the text of your answers, removes its identifier from your questions and your reviews, and deletes your comments.

## Reviews

Ratings and comments no longer exist since December 2026. Those already given are erased 12 months after their date, or lose your identifier and their comment as soon as you delete your account. They were never published on the site.

## Choice of appearance

The \`theme\` cookie keeps the light or dark mode you have chosen, for one year. That is its only use. The \`language\` cookie keeps, for one year, the language you have chosen in the language selector; it only serves to open the home page in that language. The \`annonces-fermees\` cookie keeps the announcements of the banner at the top of the pages that you have already seen, until each one ends; it only serves to stop showing them to you. The \`ma-liste\` cookie keeps, for one year, what you have ticked and chosen in “My checklist”, and the notes you have written in it; it only serves to give you back your list on your next visit, the site keeps no copy of it, and “Reset”, above the list, deletes it.

Your answers to [Check my conversion](/en/check-my-conversion), and their date, stay in your browser (\`mva.layout-check\`): they only serve to give you back your result, the site never receives them, and “Start again”, at the bottom of the page, erases them.

## The site's trackers

The site only sets trackers that are exempt from consent, each for a single purpose:

- **Sign-in:** the \`__session\` cookie, set only when you sign in (see “Accounts”).
- **Security:** the limit on the number of questions and measurements per address, and the server's technical logs, kept for 6 to 12 months.
- **Preferences:** the \`theme\`, \`language\`, \`annonces-fermees\` and \`ma-liste\` cookies, and your choice about the measurement (\`mva.measure\`), your answers (\`mva.layout-check\`), and two marks without a date or an identifier (\`mva.session\`, \`mva.revisit\`) that tell whether you have been here before, so that your browser only offers to install the site from the second visit.
- **Audience measurement:** the identifiers \`mva.visitor\` and \`mva.visit\` (see “Audience measurement”).

Only with your consent, the PostHog cookies and storage, and the Google Analytics cookies (\`_ga\`, \`_ga_<identifier>\`), for visit statistics (see “Visit statistics”). Without your consent, PostHog keeps only that choice in your browser. Your choice is kept for 6 months in your browser (\`mva.consent\`), then asked again; the “Manage cookies” link, at the bottom of this page, lets you change it at any time.

## The application for ChatGPT

The Ma Voiture Aménagée application in ChatGPT has its own terms and its own privacy policy: [The Ma Voiture Aménagée application in ChatGPT](/application-chatgpt).

## Your rights

You can request access to your data, its rectification or its erasure by writing through the [contact page](/en/contact), and lodge a complaint with the CNIL (https://www.cnil.fr).

## Audience measurement

The site counts its own visits, for one reason only: to know which pages are read and how far, in order to improve them. These figures are never used for advertising, never passed on to a third party or combined with another source, and form no profile: they are only read as totals.

For each page viewed, your browser sends the site: the address of the page, the previous page of the visit, the domain of the site you come from (without the full address of its page), the campaign parameters of the address (\`utm_…\` and the short code \`cf\` of a business card or an application, the same for everyone who uses it; the others, such as \`gclid\`, are removed before sending), the type of device, the browser family, an approximate screen width, the active reading time, how far you read, the parts of the page read, the lists of “Kits to get equipped” shown and kept on screen, the opening of the menu of a product mentioned in the text and the clicks on the links of the site, of products and of lists. No text you write is sent, and your IP address is never kept: at the time, it is only used to limit the number of sends.

Your browser keeps a randomly drawn identifier, specific to this site (\`mva.visitor\`, in its local storage), for 13 months at most from its creation, never extended, and a visit identifier (\`mva.visit\`) until the tab is closed or after 30 minutes without activity. Signed in or not, you are counted in the same way: the measurement is never linked to your account. The measurements are kept for 25 months at most, then deleted.

You can refuse the measurement with the button below: your browser remembers this choice (\`mva.measure\`) and no longer sends anything. If your browser sends the *Global Privacy Control* signal, it counts as a refusal, with no further step.

## Visit statistics

If you accept “Visit statistics” (“Accept” button, or “Choose”), the site turns on PostHog, a statistics tool hosted in the European Union and called through the site's address. It records the pages viewed and the path through the site, including a recording of the browsing (scrolling, clicks), to understand where the pages lose you. Everything you write is masked. The site's measurements described above are also passed on to it, without their identifiers. Without your consent, PostHog only counts your visit, anonymously: it sets no cookie, keeps only your choice in your browser, does not record your browsing and does not recognise you from one day to the next (it counts visitors with a hash computed on its servers and renewed every day). With or without this consent, PostHog also receives the technical errors of the pages (the error message, the page, the browser), so that they can be fixed. You can withdraw your consent with “Manage cookies”, at the bottom of this page, and the recording stops immediately. The “Don't measure my visits” button above also stops this anonymous count, and the *Global Privacy Control* signal counts as a refusal of both.

With the same consent, the site also loads Google Analytics, Google's statistics tool (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland), which it never calls without that consent. Google Analytics receives the pages viewed, scrolling, clicks to other sites, including product links, the site you came from, the type of device and an approximate location derived from the IP address, which it does not keep. It sets the cookies \`_ga\` and \`_ga_<identifier>\`, kept for 13 months at most, and its data is kept for 14 months. The site turns on neither Google signals nor personalised advertising: it uses it only to count its visits, know where they come from, with Search Console and Google Ads, and improve its pages. Google may process this data in the United States, under the EU-US Data Privacy Framework. If you withdraw your consent with “Manage cookies”, Google Analytics stops at once and its cookies are erased; the *Global Privacy Control* signal also prevents it from loading.

## Google AdSense

The site is preparing to show advertising and loads the Google AdSense script for this purpose (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland). Google then receives the IP address of your device and the address of the page, as for any file it serves. No advertisement is requested or shown for now, and the script is not loaded if your browser sends the *Global Privacy Control* signal. You will be asked for your consent before any advertising.
`,
    },
    translationNotice: 'Translation for information; the French version is authoritative.',
    frenchVersion: 'Read the French version',
  },
  panorama: {
    open: 'Enlarge the 360-degree photo',
    close: 'Close the 360-degree photo',
  },

  slideshow: {
    label: 'Photo slideshow',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Close the slideshow',
    previous: 'Previous photo',
    next: 'Next photo',
    page: 'See the photo page',
  },

  consent: {
    title: 'A little cookie?',
    text: 'The site uses cookies essential to its operation and, with your consent, visit statistics.',
    why: 'My Car Camper is written by an enthusiast, without advertising: seeing which pages help you and where you drop off is what makes it possible to improve them.',
    continueWithoutAccepting: 'Continue without accepting',
    configure: 'Choose',
    accept: 'Accept',
    settingsTitle: 'Your preferences',
    essentials: 'Essential',
    essentialsDescription: 'Sign-in to your account, security and your preferences. Always active.',
    statistics: 'Visit statistics',
    statisticsDescription:
      'The pages read and the path through the site, recorded by PostHog (European Union) and Google Analytics (Google), without what you type.',
    cancel: 'Cancel',
    validate: 'Confirm',
  },
  measure: {
    measured: 'Your visits are measured, anonymously.',
    refused: 'Your visits are not measured in this browser.',
    privacySignal:
      'Your browser sends the Global Privacy Control signal: your visits are not measured.',
    refuse: "Don't measure my visits",
    resume: 'Resume the measurement',
  },
  errors: {
    notFoundTitle: 'Page not found',
    notFoundText: "This page doesn't exist, or no longer does. The guides are waiting for you.",
    errorTitle: 'An error occurred',
    errorText: 'The site has run into a problem. Try again in a moment.',
    retry: 'Try again',
    home: 'Back to the home page',
  },
  safetySign: {
    title: 'Car camping safety',
    more: 'Learn more',
    rules: {
      windows: 'Windows always cracked open',
      engine: 'Engine off',
      fire: 'No gas or fire',
      heater: 'No auxiliary heater',
      wood: 'No planks while driving',
    },
  },
};
