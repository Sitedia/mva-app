/** The texts of the pages of the author (AUTH-01, DEC-380), in European Portuguese. */
import type { AuthorMessages } from './author.fr';

export const authorMessages: AuthorMessages = {
  navigation: {
    label: 'Páginas do autor',
    about: 'O meu percurso',
    architect: 'Arquiteto de IA',
    services: 'Serviços',
    partners: 'Trabalhar em conjunto',
    contact: 'Contacto',
  },
  architect: {
    title: 'Arquiteto de IA',
    metaDescription:
      'Arquiteto de software, concebi a IA deste site: grafo de conhecimento, RAG, assistente com regras rigorosas e servidor MCP. Estudo de caso e CV.',
    intro:
      'Sou arquiteto de software há dez anos. Este site é também o meu projeto de inteligência artificial: concebi-o de ponta a ponta, e é assim que funciona.',
    figures: ({ concepts, relations }) =>
      `Hoje, o grafo conta com mais de ${concepts} conceitos e ${relations} relações.`,
    linkedin: 'O meu perfil no LinkedIn',
    sections: [
      {
        title: 'O problema a resolver',
        paragraphs: [
          'Um assistente generalista responde com toda a confiança, mesmo quando não sabe. Quando se dorme no carro, um erro pode ser perigoso: um fogareiro aceso no habitáculo, os vidros fechados toda a noite. Era preciso, portanto, um assistente que se apoie em conhecimentos verificados e que diga o que não sabe.',
        ],
      },
      {
        title: 'O que construí',
        items: [
          'Um grafo de conhecimento: cada conceito tem a sua ficha, ligada às outras, com as fontes dos seus factos. Uma ontologia (a lista dos tipos de ficha e das ligações permitidas) controla-o antes de qualquer envio.',
          'Uma pesquisa aumentada (RAG): a pergunta encontra os conceitos mais próximos, segue as suas ligações no grafo e, depois, dois modelos especializados ordenam os resultados.',
          'Um assistente sujeito a regras rigorosas: o Léo redige a partir destes resultados, segundo normas de segurança, de direito e de proteção de dados. Os avisos são acrescentados pelo código, não pelo modelo.',
          'Um site em oito línguas: um modelo traduz, um segundo revê e controlos automáticos verificam cada página.',
          'Um servidor MCP: outros assistentes, como o ChatGPT, podem consultar a base.',
          'Uma medição de audiência própria e anónima.',
        ],
      },
      {
        title: 'As minhas escolhas',
        items: [
          'O que tem de ser seguro está escrito no código e testado; o modelo apenas redige.',
          'Uma pergunta sem resposta fica registada: mostra o que falta à base.',
          'Poucos componentes: Next.js, funções Google Cloud e Firestore, sem servidor para manter.',
          'Desenvolvo com agentes de IA, como o Claude Code, que oriento com especificações, regras escritas e testes.',
        ],
      },
      {
        title: 'Experiência',
        items: [
          'Desde 2018, arquiteto de software Java, especialista em API, na Airbus: criação da aplicação web que gere as API da plataforma (catálogo, configurações, revisões de segurança, implementações, supervisão, direitos de acesso) e depois a sua manutenção. Responsável técnico de uma equipa de 3 a 7 programadores, em França e na Índia.',
          '2016-2017, responsável técnico Java na banca: implementação de uma solução internacional, protegida com especialistas internos e externos. Chefe de uma equipa de backend de 5 pessoas.',
          '2015-2016, responsável técnico Java no setor espacial: arquitetura de um software que modela as cargas úteis dos satélites de telecomunicações. Chefe de uma equipa europeia de 4 pessoas.',
          '2011-2012, responsável por um serviço de suporte informático e arquiteto de software nas telecomunicações: suporte às filiais europeias, em inglês, e gestão de projetos Java com 2 a 4 pessoas.',
          'Desde 2025, arquiteto de software TypeScript e IA em projetos próprios, entre os quais este site.',
          '2012-2018, tenente da reserva operacional da Gendarmerie francesa: comando de cerca de cinquenta reservistas em grandes eventos.',
          '2011, chefe de projeto técnico do ARES, premiado pela Direção-Geral da Gendarmerie francesa.',
        ],
      },
      {
        title: 'Competências',
        items: [
          'Linguagens: Java, TypeScript, JavaScript, SQL, HTML.',
          'Frameworks: Spring Boot, Spring Cloud, NestJS, Next.js, React.',
          'IA: GraphRAG, embeddings e reranking, Gemini, Claude, servidores MCP, modelos locais.',
          'Ferramentas: Google Cloud, Firebase, AWS, Docker, PostgreSQL, Git, Jenkins, SonarQube, Artifactory.',
        ],
      },
      {
        title: 'Formação',
        items: [
          '2007: diploma de engenheiro em informática pela 3iL, especialidade de segurança informática (segundo do curso).',
          '2004: licence professionnelle (licenciatura profissionalizante) em desenvolvimento para Internet e intranet (segundo do curso).',
          '2003: DUT de informática (diploma universitário de tecnologia de dois anos) (primeiro do curso).',
        ],
      },
    ],
    button: 'Contactar-me para uma vaga',
  },
  services: {
    title: 'Serviços',
    metaDescription:
      'Uma resposta pessoal às suas perguntas sobre o carro camperizado e saídas entre viajantes a partir de 2027. É tudo gratuito.',
    intro: 'O site não vende nada: o que proponho aqui é gratuito e faço-o por paixão.',
    sections: [
      {
        title: 'Responder às suas perguntas',
        paragraphs: [
          'Hesita entre duas formas de dormir, ou o seu carro não está nas fichas? Se o site e o Léo não chegarem, escreva-me: respondo-lhe por e-mail.',
          'Partilho a minha experiência. Para o seguro, a regulamentação ou a segurança do seu veículo, fazem fé a sua seguradora e o manual do fabricante.',
        ],
      },
      {
        title: 'Partir em conjunto',
        paragraphs: [
          'A partir do início de 2027, vou organizar saídas gratuitas com a aplicação Frimake. Cada um viaja no seu próprio veículo e continua responsável por si.',
          'Para receber um aviso sobre a próxima saída, escreva-me escolhendo o assunto «As saídas».',
        ],
      },
    ],
    button: 'Escrever-me',
  },
  partners: {
    title: 'Trabalhar em conjunto',
    metaDescription:
      'Marcas e fabricantes: o que Ma Voiture Aménagée lhe pode oferecer, testes em condições reais e um site em oito línguas.',
    intro:
      'Fabrica ou vende equipamento útil para dormir e viajar de carro? Eis o que o site pode oferecer à sua marca.',
    audience: visits =>
      `O site recebe mais de ${visits} visitas por mês, ao ritmo dos últimos 7 dias registados, segundo a sua própria medição de audiência.`,
    sections: [
      {
        title: 'O que o site lhe oferece',
        items: [
          'Leitores que preparam uma compra: procuram como dormir, cozinhar ou ter luz no carro.',
          'Fichas práticas, fichas por modelo de carro e road trips, em oito línguas.',
          'Um conhecimento detalhado das necessidades, retirado das perguntas que os leitores fazem ao assistente do site, sem qualquer dado pessoal.',
        ],
      },
      {
        title: 'O que podemos fazer',
        items: [
          'Um teste do seu produto em condições reais, durante um road trip, com as minhas próprias fotografias.',
          'Um lugar nas fichas em que o seu produto responde mesmo à necessidade do leitor.',
          'Um vídeo ou um Short que o mostre em utilização.',
        ],
      },
      {
        title: 'A minha forma de trabalhar',
        paragraphs: [
          'Só apresento equipamento que uso ou que testei, com os seus pontos fortes e as suas limitações. Uma parceria é sempre assinalada ao leitor: é isso que dá valor a uma recomendação.',
        ],
      },
    ],
    button: 'Propor uma parceria',
  },
  contact: {
    title: 'Contacto',
    metaDescription:
      'Escrever ao Cédric: uma pergunta sobre o seu carro camperizado, uma proposta de emprego, uma parceria ou as próximas saídas.',
    intro: 'Leio todas as mensagens e respondo-lhe por e-mail. Respondo em francês ou em inglês.',
    subjectLabel: 'Assunto',
    subjects: {
      project: 'Uma pergunta sobre o meu projeto',
      hiring: 'Proposta de emprego',
      partnership: 'Parceria',
      trips: 'As saídas',
      other: 'Outro',
    },
    nameLabel: 'Nome (opcional)',
    emailLabel: 'O seu endereço de e-mail',
    messageLabel: 'A sua mensagem',
    messageHelper: 'Entre 10 e 5000 caracteres.',
    consent:
      'Aceito que o meu endereço e a minha mensagem sejam conservados durante 12 meses, apenas para me responder.',
    requiredNote: '* Campos obrigatórios',
    submit: 'Enviar',
    sending: 'A enviar…',
    sent: 'Obrigado, a sua mensagem foi enviada.',
    invalid:
      'Verifique o seu endereço de e-mail e escreva uma mensagem com pelo menos 10 caracteres.',
    rateLimited: 'Enviou várias mensagens recentemente. Tente novamente dentro de alguns minutos.',
    error: 'Não foi possível enviar de momento. Tente novamente dentro de alguns minutos.',
  },
  sheetLine: {
    question: 'Não encontrou a sua resposta?',
    leo: 'Pergunte ao Léo',
    or: ' ou',
    write: 'escreva-me',
  },
  writeToAuthor: 'Escrever ao Cédric',
};
