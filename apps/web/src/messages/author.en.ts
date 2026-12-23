/** The texts of the pages of the author (AUTH-01, DEC-380), in English. */
import type { AuthorMessages } from './author.fr';

export const authorMessages: AuthorMessages = {
  navigation: {
    label: 'Author pages',
    about: 'My background',
    architect: 'AI architect',
    services: 'Services',
    partners: 'Work together',
    contact: 'Contact',
  },
  architect: {
    title: 'AI architect',
    metaDescription:
      "A software architect, I designed this site's AI: knowledge graph, RAG, an assistant bound by strict rules and an MCP server. Case study and CV.",
    intro:
      'I have been a software architect for ten years. This site is also my artificial intelligence project: I designed it from start to finish, and here is how it works.',
    figures: ({ concepts, relations }) =>
      `Today, the graph holds more than ${concepts} concepts and ${relations} relationships.`,
    linkedin: 'My LinkedIn profile',
    sections: [
      {
        title: 'The problem to solve',
        paragraphs: [
          "A general-purpose assistant answers with confidence, even when it doesn't know. When you sleep in your car, a mistake can be dangerous: a stove lit inside the cabin, windows closed all night. What was needed was an assistant that relies on verified knowledge and says what it doesn't know.",
        ],
      },
      {
        title: 'What I built',
        items: [
          'A knowledge graph: each concept has its own entry, linked to the others, with the sources of its facts. An ontology (the list of entry types and allowed links) checks it before anything is sent.',
          'Retrieval-augmented generation (RAG): the question finds the closest concepts, follows their links in the graph, then two specialised models rank the results.',
          'An assistant bound by strict rules: Léo writes from these results, following rules on safety, law and data protection. The warnings are added by the code, not by the model.',
          'A site in eight languages: one model translates, a second one reviews, and automated checks verify every page.',
          'An MCP server: other assistants, such as ChatGPT, can query the knowledge base.',
          'In-house, anonymous audience analytics.',
        ],
      },
      {
        title: 'My choices',
        items: [
          'What has to be safe is written in the code and tested; the model only does the writing.',
          'A question without an answer is recorded: it shows what the knowledge base is missing.',
          'Few components: Next.js, Google Cloud functions and Firestore, with no server to maintain.',
          'I develop with AI agents, such as Claude Code, which I keep on track with specifications, written rules and tests.',
        ],
      },
      {
        title: 'Experience',
        items: [
          "Since 2018, Java software architect, specialised in APIs, at Airbus: creation of the web application that manages the platform's APIs (catalogue, configurations, security reviews, deployments, monitoring, access rights), then its maintenance. Technical lead of a team of 3 to 7 developers, in France and India.",
          '2016-2017, Java technical lead in banking: set up an international solution, secured with internal and external experts. Head of a backend team of 5.',
          '2015-2016, Java technical lead in the space industry: architecture of software that models the payloads of telecommunications satellites. Head of a European team of 4.',
          '2011-2012, head of an IT support team and software architect in telecommunications: support for the European subsidiaries, in English, and management of Java projects with 2 to 4 people.',
          'Since 2025, TypeScript and AI software architect on my own projects, including this site.',
          '2012-2018, lieutenant in the operational reserve of the French Gendarmerie: in command of about fifty reservists during major events.',
          '2011, technical project manager of ARES, which received an award from the Directorate General of the French Gendarmerie.',
        ],
      },
      {
        title: 'Skills',
        items: [
          'Languages: Java, TypeScript, JavaScript, SQL, HTML.',
          'Frameworks: Spring Boot, Spring Cloud, NestJS, Next.js, React.',
          'AI: GraphRAG, embeddings and reranking, Gemini, Claude, MCP servers, local models.',
          'Tools: Google Cloud, Firebase, AWS, Docker, PostgreSQL, Git, Jenkins, SonarQube, Artifactory.',
        ],
      },
      {
        title: 'Education',
        items: [
          '2007: engineering degree in computer science from 3iL, specialising in IT security (second in my year).',
          "2004: licence professionnelle (vocational bachelor's degree) in Internet and intranet development (second in my year).",
          '2003: DUT (two-year university diploma of technology) in computer science (top of my year).',
        ],
      },
    ],
    button: 'Contact me about a job',
  },
  services: {
    title: 'Services',
    metaDescription:
      'A personal answer to your questions about converted cars, and outings between travellers from 2027. Everything is free.',
    intro: 'The site sells nothing: what I offer here is free, and I do it out of passion.',
    sections: [
      {
        title: 'Answering your questions',
        paragraphs: [
          "Torn between two sleeping setups, or is your car missing from the guides? If the site and Léo aren't enough, write to me: I'll answer you by email.",
          "I share my experience. For insurance, regulations or the safety of your vehicle, your insurer and the manufacturer's manual have the final say.",
        ],
      },
      {
        title: 'Setting off together',
        paragraphs: [
          "From early 2027, I'll organise free outings with the Frimake app. Everyone travels in their own vehicle and remains responsible for themselves.",
          'To hear about the next outing, write to me and choose the subject “Outings”.',
        ],
      },
    ],
    button: 'Write to me',
  },
  partners: {
    title: 'Work together',
    metaDescription:
      'Brands and manufacturers: what My Car Camper can offer you, tests in real conditions and a site in eight languages.',
    intro:
      'Do you make or sell useful gear for sleeping and travelling in a car? Here is what the site can do for your brand.',
    audience: visits =>
      `The site receives more than ${visits} visits a month, based on the last 7 recorded days, according to its own audience analytics.`,
    sections: [
      {
        title: 'What the site offers you',
        items: [
          'Readers preparing a purchase: they want to know how to sleep, cook or have light in their car.',
          'Practical guides, guides by car model and road trips, in eight languages.',
          "Detailed insight into readers' needs, drawn from the questions they ask the site's assistant, without any personal data.",
        ],
      },
      {
        title: 'What we can do',
        items: [
          'A test of your product in real conditions, on a road trip, with my own photos.',
          "A place in the guides where your product truly meets the reader's need.",
          'A video or a Short that shows it in use.',
        ],
      },
      {
        title: 'The way I work',
        paragraphs: [
          'I only present gear that I use or have tested, with its strengths and its limits. A partnership is always disclosed to the reader: that is what gives a recommendation its value.',
        ],
      },
    ],
    button: 'Propose a partnership',
  },
  contact: {
    title: 'Contact',
    metaDescription:
      'Write to Cédric: a question about your converted car, a job offer, a partnership or the next outings.',
    intro: 'I read every message and answer you by email. I answer in French or English.',
    subjectLabel: 'Subject',
    subjects: {
      project: 'A question about my project',
      hiring: 'Job offer',
      partnership: 'Partnership',
      trips: 'Outings',
      other: 'Other',
    },
    nameLabel: 'Name (optional)',
    emailLabel: 'Your email address',
    messageLabel: 'Your message',
    messageHelper: 'Between 10 and 5,000 characters.',
    consent: 'I agree that my address and my message are kept for 12 months, only to answer me.',
    requiredNote: '* Required fields',
    submit: 'Send',
    sending: 'Sending…',
    sent: 'Thank you, your message has been sent.',
    invalid: 'Check your email address and write a message of at least 10 characters.',
    rateLimited: 'You have sent several messages recently. Try again in a few minutes.',
    error: "The message couldn't be sent for now. Try again in a few minutes.",
  },
  sheetLine: {
    question: "Didn't find your answer?",
    leo: 'Ask Léo',
    or: ', or',
    write: 'write to me',
  },
  writeToAuthor: 'Write to Cédric',
};
