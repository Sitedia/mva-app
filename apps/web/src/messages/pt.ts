/**
 * The texts that the visitors read, in Portuguese (DEC-299), in the shape of the French ones.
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
    name: 'O meu carro camperizado',
    byline: 'par Ma Voiture Aménagée',
    locale: 'pt-PT',
    shortName: 'O meu carro',
    devName: 'MVA Dev',
    localName: 'MVA Local',
    shareImageAlt:
      'SUV cinzento camperizado, portas e porta da bagageira abertas num caminho de erva, cama e almofadas à vista, bosque de outono',
    homeTitle: 'Camperizar o carro para dormir | O meu carro camperizado',
    titleTemplate: '%s | O meu carro camperizado',
    description:
      'Camperizar o carro sem furar nada, dormir nele com tranquilidade e partir em road trip por França: fichas práticas, da escolha do colchão à primeira noite.',
    author: 'Cédric',
  },
  slugs: {
    sheets: 'guias',
    about: 'sobre-mim',
    architect: 'arquiteto-ia',
    services: 'servicos',
    partners: 'colaborar',
    contact: 'contacto',
    chat: 'conversar-com-leo',
    privacy: 'privacidade',
    gearList: 'a-minha-lista',
    layoutCheck: 'verificar-o-meu-carro-equipado',
    // DEC-303, DEC-323: the words of the sections of the whole site, `/pt/conhecimentos`.
    knowledge: 'conhecimentos',
    roadtrips: 'road-trips',
    photos: 'fotos',
    vehicles: 'carros',
    gear: 'equipamento',
  },
  languages: {
    label: 'Idioma do site',
  },
  // GLIST-02, DEC-330: « Ma liste », and « Sauvegarder » on a sheet (GLIST-05).
  gearList: {
    title: 'A minha checklist',
    close: 'Fechar a lista',
    intro:
      'Assinale o que já tem: o resto está por preparar. A sua checklist espera por si aqui na próxima visita.',
    unavailable: 'A checklist não está disponível de momento. Tente novamente dentro de instantes.',
    count: (ready: number, total: number) => `Pronto: ${ready} de ${total}`,
    seeItem: (item: string) => `Ver o guia: ${item}`,
    optionalTitle: 'Opcional',
    notesTitle: 'Observações',
    notesPlaceholder: 'Uma medida, uma compra a fazer, algo a verificar…',
    wishListTitle: 'A minha lista Amazon',
    save: 'Guardar',
    copied: 'Link copiado',
    memory:
      'A sua checklist é guardada um ano num cookie do seu navegador, sem conta. As suas observações não seguem no link.',
    reset: 'Repor',
    resetQuestion: 'Apagar as suas marcas e as suas observações?',
    resetCancel: 'Cancelar',
    received: 'Este link contém uma checklist, e já tem uma neste dispositivo.',
    receivedReplace: 'Usar a do link',
    receivedKeep: 'Manter a minha',
  },
  // DEC-321: the banner of the announcements under the header.
  announcements: {
    close: 'Fechar o aviso',
  },
  navigation: {
    label: 'Navegação principal',
    home: 'Fichas práticas',
    guides: 'Guias práticos',
    layoutCheck: 'Verificar o meu carro equipado',
    vehicles: 'Carros adaptáveis',
    travels: 'Fotos das saídas',
    chat: 'Criar a minha camperização',
    roadtrips: 'Road trips',
    gear: 'Os meus testes de equipamento',
    about: 'Quem sou eu?',
    documents: 'Base de conhecimento',
    account: 'Área de utilizador',
    signedIn: 'Sessão iniciada',
    openMenu: 'Abrir o menu de O meu carro camperizado',
    darkMode: 'Modo escuro',
    closeMenu: 'Fechar o menu',
    lightMode: 'Modo claro',
  },
  refusals: {
    READER_SIGN_IN_REQUIRED:
      'Já usou as perguntas gratuitas de hoje. Com uma conta gratuita, tem mais.',
    READER_QUOTA_EXCEEDED:
      'Já usou todas as suas perguntas de hoje. Volte amanhã, a partir da meia-noite.',
    CONVERSATION_CEILING_REACHED:
      'O assistente respondeu a muitas perguntas hoje e está a descansar. Volte amanhã, a partir da meia-noite.',
    CONVERSATION_MODEL_QUOTA_EXCEEDED:
      'O assistente está muito solicitado neste momento. Tente novamente dentro de alguns minutos.',
    CONVERSATION_MODEL_UNAVAILABLE:
      'O assistente não conseguiu responder. Tente novamente daqui a pouco.',
    CONVERSATION_ANSWER_REFUSED:
      'Esta resposta não respeita as condições de utilização do site. Pedimos desculpa pelo incómodo: pode reformular a sua pergunta.',
    VALIDATION_FAILED: 'A pergunta deve ter entre 2 e 2000 caracteres.',
    QUESTION_PERSONAL_DATA:
      'A sua pergunta contém dados pessoais (endereço de e-mail, telefone, morada, nome…). Retire-os e volte a fazer a pergunta.',
    QUESTION_OFF_TOPIC:
      'O assistente só responde a perguntas sobre viajar e passar a noite num carro camperizado. Reformule a sua pergunta em torno do seu carro.',
    other: 'O serviço não está a responder de momento. Tente novamente daqui a pouco.',
    signIn: 'Iniciar sessão',
    signUp: 'Criar uma conta',
    articles: 'Ler os guias',
  },
  assistant: {
    name: 'Léo',
  },
  home: {
    heading: 'Viaje livremente com o seu carro',
    definition: {
      start: 'Um ',
      term: 'carro camperizado',
      end: ' é um carro de todos os dias onde se pousa o necessário para dormir e viajar: um colchão, muitas vezes sobre uma ponte entre bancos (um suporte que preenche o vazio atrás dos bancos da frente), e alguns sacos.',
      more: 'Seja um ludospace (um carro alto como o Berlingo), uma carrinha, um SUV ou um citadino, mantém o uso do dia a dia: não é nem uma furgoneta nem uma autocaravana.',
    },
    definitionLink: 'Descobrir os carros camperizados',
    author:
      'Para mim, o road trip é a liberdade, a reconexão com a natureza e o prazer de viajar sem pressa. Conto aqui as minhas saídas, o equipamento que levo e o que aprendo pelo caminho.',
    authorLink: 'O meu percurso e a minha forma de viajar',
    kits: {
      title: 'A minha filosofia do «No-kit»',
      intro:
        'Viajo sem kit nem caixa, por simplicidade e gosto pelo minimalismo: um colchão sobre uma ponte entre bancos e alguns sacos bastam para dormir na horizontal. Num carro, um kit comprado tem muitas vezes três defeitos:',
      drawbacks: [
        {
          name: 'O peso',
          text: 'mais de 50 kg num kit em cada quatro, que é preciso levantar em cada instalação.',
        },
        { name: 'O preço', text: 'mais de 1 000 € num em cada dois kits.' },
        {
          name: 'O perigo',
          text: 'alguns kits não são dobráveis, quando deviam ir arrumados em segurança na bagageira durante a condução.',
        },
      ],
      choice:
        'Viajar sem kit é a escolha que recomendo em primeiro lugar neste site: traz discrição e muita simplicidade num road trip.',
      link: 'Avaliar o interesse das caixas',
    },
    sections: {
      title: 'Comece a aventura!',
      sheetsTitle: (count: number) => `${count} fichas práticas, sem kit`,
      gearTitle: 'Os meus testes de equipamento',
      documentsTitle: 'A minha base de conhecimento',
      vehiclesTitle: (count: number) => `${count} carros adaptáveis`,
      roadtripsTitle: (count: number) => `${count} álbuns de fotos das saídas`,
      sheets: 'Dormir, cozinhar, ter luz, partir, pela ordem do percurso.',
      vehicles: 'O comprimento da cama e as dimensões, modelo a modelo.',
      layoutCheck: 'Algumas perguntas, e o que há a corrigir.',
      roadtrips: 'Os meus road trips, em imagens.',
      gear: 'O que levo mesmo.',
      documents: 'As lições e os testemunhos de viajantes.',
    },
  },
  articles: {
    metaTitle: 'Guias práticos para camperizar o carro',
    heading: (count: number) =>
      `As ${count} fichas práticas indispensáveis para camperizar o carro`,
    description:
      'Todos os guias, alimentados por experiências reais: pernoita, cama, cozinha, energia e organização para dormir e viajar de carro.',
    intro: (count: number) =>
      `Camperize o seu carro em ${count} ${count === 1 ? 'ficha' : 'fichas'}, para nele dormir com tranquilidade, cozinhar, ter luz e partir em road trip por França, sem caixa de arrumação.`,
    stages: 'Etapas do percurso',
    all: 'Tudo',
    empty: 'Ainda não há artigos.',
    pagination: 'Paginação',
    previous: 'Página anterior',
    next: 'Página seguinte',
    page: (page: number) => `Página ${page}`,
    stageTitle: (name: string) =>
      `Camperizar o carro: ${name.toLowerCase()} | O meu carro camperizado`,
    stageDescription: (name: string) =>
      `A etapa «${name}» do percurso: as fichas para dormir e viajar num carro camperizado, sem furar nada.`,
    stageHeading: (name: string) => `Camperizar o carro: ${name.toLowerCase()}`,
    stageIntro: (name: string, count: number) =>
      `${count} ${count === 1 ? 'ficha prática' : 'fichas práticas'} para a etapa «${name}»: dormir e viajar num carro camperizado, sem furar nada.`,
  },
  vehicles: {
    title: 'Carros camperizáveis para dormir, modelo a modelo',
    metaTitle: 'Carro camperizado para dormir: que modelo escolher?',
    description:
      'Comprimento da cama, largura entre as caixas das rodas, altura interior e colchão de cada modelo: Dacia, Renault, Citroën, Peugeot, Volkswagen, Tesla…',
    intro: (count: number) =>
      `${count} ${count === 1 ? 'modelo ordenado' : 'modelos ordenados'} por marca, cada um com o comprimento da cama, as dimensões interiores e uma camperização sem furar nada.`,
    empty: 'Ainda não há fichas de veículos.',
    back: 'Voltar aos carros',
    brands: 'Marcas',
    allBrands: 'Todas',
    otherModels: 'Outros modelos',
    bedLength: (meters: string) => `Cama de ${meters} m`,
    bedRange: (shortest: string, longest: string) => `Cama de ${shortest} a ${longest} m`,
    seats: (count: number) => `${count} ${count === 1 ? 'lugar' : 'lugares'}`,
  },
  /** DEC-373: the table and the drawing of the sizes of a vehicle sheet. */
  vehicleSizes: {
    title: (name: string) => `Medidas da cama, ${name}`,
    size: 'Medida',
    measure: 'Valor',
    setups: {
      banquette: 'Banco traseiro rebatido',
      pont: 'Banco traseiro rebatido e ponte entre bancos',
      'place-avant': 'Banco do passageiro rebaixado, para uma pessoa',
      'sieges-retires': 'Bancos retirados',
      kit: 'Kit do fabricante',
    },
    range: (from: string, to: string) => `${from} a ${to}`,
    sizes: {
      bedLength: 'Comprimento da cama',
      bedLengthFront: 'Comprimento com o lugar da frente',
      footWidth: 'Largura aos pés, entre as cavas das rodas',
      headWidth: 'Largura à cabeça',
      headroom: 'Altura livre acima da cama',
    },
    caution: 'cama sobre uma tábua, um projétil num choque: a não reproduzir',
    layouts: {
      title: 'As configurações possíveis',
      none: 'Ainda não foi verificada nenhuma configuração para este veículo.',
      names: {
        'deux-places-arriere': 'Dois lugares atrás',
        'une-place-arriere': 'Um lugar atrás',
        'une-place-passager': 'Um lugar, a todo o comprimento',
        'plancher-fourgonnette': 'Piso nu de um pequeno furgão',
      },
      kitName: (name: string, maker: string) => `Dois lugares atrás com o kit ${name} da ${maker}`,
      homemadeName: (maker: string) => `Dois lugares atrás com a caixa feita em casa de ${maker}`,
      variantNames: {
        pack: 'Dois lugares atrás com kit',
        'sieges-retires': 'Dois lugares atrás, bancos retirados',
      },
      texts: {
        'deux-places-arriere':
          'Todo o banco traseiro está rebatido; o colchão vai das costas dos bancos da frente ao portão, sobre uma ponte de banco.',
        'une-place-arriere':
          'A parte grande do banco traseiro está rebatida; a outra fica levantada.',
        'une-place-passager':
          'O banco do passageiro está rebatido; o colchão vai do tablier ao portão.',
        'plancher-fourgonnette': 'O colchão pousa no piso de carga, atrás dos bancos da frente.',
        pack: 'A cama desdobra-se de uma caixa pousada na bagageira: fica mais alta, logo mais perto do teto.',
        caisson:
          'A cama assenta numa caixa que se dobra na bagageira, com o banco traseiro levantado, antes de circular.',
        'sieges-retires': 'O colchão pousa no piso, no lugar dos bancos traseiros retirados.',
      },
      /** DEC-422: what each kind of bed is good for, the same on every car. */
      advantages: {
        onePerson: ['Aproveita o banco traseiro para se sentar atrás'],
        twoPeople: [
          'Dormem duas pessoas, ou fica com uma cama grande só para si',
          'A viajar só, arruma todas as suas coisas ao longo da cama, de um lado',
        ],
        kit: ['Uma solução chave na mão', 'Conforto e arrumação'],
        homemade: ['Uma cama à sua medida, para construir por si'],
      },
      budget: (amount: string) => `Orçamento: cerca de ${amount}`,
      budgetCovers: {
        'pont-1': 'Uma ponte de banco e um colchão',
        'pont-2': 'Uma ponte de banco e dois colchões individuais',
        'matelas-1': 'Um colchão individual',
        'matelas-2': 'Dois colchões individuais',
        kit: 'O kit com o seu colchão',
        'kit-maison': 'A madeira, as ferragens e o colchão',
      },
      /** DEC-429: the beds that were studied and set aside. */
      discouraged: {
        title: 'Configurações não recomendadas',
        rear: 'Atrás, para uma ou duas pessoas',
        open: 'Porquê?',
        ceiling: {
          short: (size: string) => `Teto demasiado baixo: ${size} acima do colchão`,
          why: (size: string, least: string) =>
            `São precisos pelo menos ${least} entre o colchão e o teto para se virar e se instalar. Aqui, com um colchão fino de 5 cm, restam ${size}.`,
        },
        seat: {
          short: (weight: string) => `Banco do passageiro limitado a ${weight}`,
          why: (weight: string) =>
            `Segundo o manual, o encosto do banco do passageiro, rebatido para a frente, suporta no máximo ${weight}: menos do que o peso de um adulto. Deitar-se em cima pode danificar o carro.`,
        },
        length: {
          short: (size: string) => `Cama demasiado curta: ${size}`,
          why: (size: string, least: string) =>
            `São precisos pelo menos ${least} para se deitar, mesmo encolhido. Aqui, a cama mede ${size}.`,
        },
        /** DEC-445: a mattress for one on a bench that only folds whole. */
        bench: {
          short: 'Banco traseiro de uma só peça',
          why: 'O banco traseiro rebate-se de uma só vez. Um colchão de um lugar cobre apenas uma parte: o resto, sem proteção, pode estragar-se com o peso das suas coisas.',
        },
        seeOthers: 'As configurações apresentadas mais acima são mais adequadas.',
        noOther:
          'Não recomendamos nenhuma cama neste carro. Deite-se lá dentro para formar a sua própria opinião.',
      },
      weight: (kilograms: number) => `${kilograms} kg`,
      atMost: (kilograms: number) => `no máximo ${kilograms} kg`,
      tallest: (size: string) => `Altura máx.: ${size}`,
      anySize: 'Todas as alturas',
      about: size => `cerca de ${size}`,
      estimated: 'Estimativa, a verificar no seu carro',
      idea: {
        label: 'Uma ideia a experimentar',
        two: 'Dois lugares atrás, para construir por si',
        one: 'Um lugar, a todo o comprimento, para construir por si',
        text: 'Um kit em vários elementos, à sua medida, que se arruma por completo na bagageira, com o banco traseiro levantado, antes de voltar à estrada.',
      },
      allViews: 'As vistas da cama',
      criteria: {
        length: 'Comprimento do colchão',
        headWidth: 'Largura do colchão nos ombros',
        footWidth: 'Largura do colchão aos pés',
        width: 'Largura do colchão',
        headroom: 'Altura acima da cama',
        bench: 'Banco traseiro',
        seat: 'Banco do passageiro',
        bootDepth: 'Profundidade da bagageira, banco traseiro no lugar',
      },
      notes: { monobloc: 'de uma só peça', option: 'em duas partes, em opção' },
      sizesTitle: 'Medidas',
      warnings: {
        driver:
          'O banco do condutor deve ficar sempre livre. Se estiver avançado ou inclinado para a frente, tem de poder voltar à posição de condução em poucos segundos, sem ser bloqueado pelo equipamento instalado.',
        stowing: 'Qualquer kit deve estar arrumado e fixo na bagageira antes de voltar à estrada.',
        sizes:
          'As dimensões podem variar de uma versão de equipamento para outra, ou conter erros. Verifique sempre as medidas do carro antes de comprar.',
      },
      only: (names: string) => `apenas ${names}`,
      atLeast: (size: string) => `são precisos ${size}`,
      criterion: (name: string, text: string) => `${name}: ${text}`,
      split: 'em duas partes',
      flat: 'fica plano',
      open: 'Ver as medidas do colchão',
      close: 'Fechar',
      views: {
        volume: 'Em volume',
        top: 'Vista de cima',
        side: 'Vista de lado',
      },
      words: {
        front: 'frente',
        tailgate: 'portão',
        bridge: 'ponte de banco',
        box: 'caixa',
        length: 'comprimento do colchão',
        width: 'largura',
        height: 'altura',
      },
    },
    sourcesLabel: (count: number) => (count === 1 ? 'Fonte: ' : 'Fontes: '),
    /** DEC-446: over the link toward « Vérifier mon aménagement ». */
    checkText:
      'O seu carro já está equipado? Bastam algumas perguntas para ver o que há a corrigir.',
    measureTitle: 'Medir o carro em 2 minutos',
    measureIntro: 'Dois carros do mesmo modelo podem ser diferentes. Antes de comprar um colchão:',
    measureSteps: [
      'Rebater o banco traseiro e deitar-se lá dentro, com a porta da bagageira fechada: é o melhor teste.',
      'Comprimento: da porta da bagageira fechada às costas dos bancos da frente, avançados ao máximo.',
      'Comprimento do lado do passageiro: da porta da bagageira fechada ao tablier, com o banco do passageiro rebaixado.',
      'Largura: entre as cavas das rodas, no ponto mais estreito.',
      'Altura: do encosto rebatido ao teto, menos a espessura do colchão.',
    ],
  },
  article: {
    updated: (date: string) => `Atualizado a ${date}`,
    summary: 'Em resumo',
    signedBy: (author: string) => `— ${author}`,
    testimonySource: 'Fonte',
    caution: (subject: string) => `⚠ Não reproduzir: ${subject}`,
    moreTestimonies: 'Ver mais testemunhos',
    enlarge: 'Ampliar a foto',
    playVideo: (title: string) => `Ver o vídeo: ${title}`,
    // VIDEO-06, DEC-359: under a video not to reproduce, toward the sheet of its risk.
    videoUpcoming: (publishedAt: string) =>
      `Vídeo disponível a ${new Intl.DateTimeFormat('pt-PT', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(publishedAt))} UTC`,
    videoCaution: (subject: string) => `⚠ Não reproduzir: a ficha sobre ${subject} explica porquê`,
    gear: 'Kits para se equipar',
    nextSheetTitle: 'Passar à ficha seguinte',
    seeOuting: 'Ver a saída',
    nextTitle: 'Continuar a leitura',
    back: 'Voltar às fichas práticas',
    // DEC-253: the signature under the date of a sheet, beside the photo of the author: « Cédric, concepteur de… ».
    signature: 'conceptor de carros camperizados',
  },
  conversation: {
    title: 'Aplicação ao seu projeto',
    label: 'A sua mensagem',
    askChip: (question: string) => `Perguntar ao Léo: ${question}`,
    retrying: 'O Léo está muito solicitado: nova tentativa…',
    send: 'Enviar',
    over: 'Esta conversa chegou ao limite de mensagens.',
    restart: 'Nova conversa',
  },
  leo: {
    launch: 'Perguntar ao Léo',
    title: 'Léo, assistente de IA',
    hello: 'Olá, sou o Léo, a IA do Ma Voiture Aménagée.',
    question: 'Qual é a sua pergunta?',
    close: 'Fechar a conversa',
  },
  chatPage: {
    title: 'Criar a minha camperização',
    description:
      'Faça a sua pergunta ao Léo, a IA de Ma Voiture Aménagée: dormir, cozinhar, ter luz e partir em road trip num carro camperizado.',
    opener:
      'Faça a sua pergunta sobre a camperização do seu carro: dormir, cozinhar, ter luz, lavar-se ou partir em road trip. As respostas baseiam-se nas fichas e nos testemunhos do site, e por vezes ser-lhe-á pedido um pormenor, para um conselho adaptado à sua viagem. Qual é a sua pergunta?',
    openerReply: 'Como dormir no carro?',
  },
  chat: {
    send: 'Perguntar à IA',
    steps: [
      'A pesquisar na base de conhecimento …',
      'A selecionar as fontes …',
      'A redigir a resposta …',
    ],
    headerPlaceholder: 'Perguntar ao Léo…',
    searchPlaceholder: 'Pesquisar',
    close: 'Fechar',
  },
  safety: {
    title: (count: number) => `Segurança (${count})`,
    plain: 'Segurança',
    more: 'saber mais',
  },
  answerDetails: {
    sources: (count: number) => `Fontes (${count})`,
    close: 'Fechar',
    readMore: (count: number) => `Ler também (${count})`,
    testimonies: 'Testemunhos',
    source: 'Fonte',
    raw: 'Dados brutos',
    rawLoading: 'A ler a base de conhecimento…',
    rawRefused: 'Os dados brutos estão reservados ao administrador com sessão iniciada.',
    rawQuestion: 'Pergunta',
    anchors: 'Âncoras',
    edges: 'Relações percorridas',
    chapters: 'Capítulos reclassificados',
    communities: 'Comunidades',
    copy: 'Copiar o JSON',
    copied: 'JSON copiado',
    json: 'JSON completo',
    sourcesTitle: 'Fontes',
  },
  answerActions: {
    copy: 'Copiar',
    copied: 'Copiado',
    share: 'Partilhar',
  },
  answerNotice: {
    notice: (size: string | null) =>
      `Resposta gerada pelo Léo, IA treinada e especializada na camperização de carros${size ? ` (${size})` : ''}. Os textos oficiais, a seguradora e o manual do fabricante fazem fé.`,
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} conceitos, ${testimonies} relatos de experiência e ${relations} relações`,
    reply: (reply: string) => `Responder «${reply}»`,
  },
  stickyField: {
    send: 'Enviar',
    thinking: 'O Léo está a preparar a resposta…',
    assistant: 'Léo, IA',
    specialty: 'especializada na camperização de carros',
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} conceitos · ${testimonies} testemunhos · ${relations} relações`,
  },
  /** METH-01 to METH-04, DEC-375: « Sources et méthode », how each page is made. */
  method: {
    sentence: (page: MethodPageKind, counts: MethodCounts) =>
      methodSentence(
        'pt-PT',
        {
          sheet: 'Este guia baseia-se',
          lesson: 'Esta lição baseia-se',
          page: 'Esta página baseia-se',
        }[page],
        [
          counted(
            counts.notions,
            'num conceito da base de conhecimento do Cédric',
            n => `em ${n} conceitos da base de conhecimento do Cédric`,
          ),
          counted(
            counts.experiences,
            'numa das suas experiências',
            n => `em ${n} das suas experiências`,
          ),
          counted(
            counts.testimonies,
            'num testemunho de viajantes',
            n => `em ${n} testemunhos de viajantes`,
          ),
          counted(
            counts.measures,
            'numa medida que ele próprio tirou',
            n => `em ${n} medidas que ele próprio tirou`,
          ),
        ],
        counted(counts.sources, 'com o apoio de uma fonte', n => `com o apoio de ${n} fontes`),
      ),
    written: 'O texto é redigido com IA, apenas a partir desta base',
    link: 'como o site é feito',
    reviewedBy: 'Versão francesa revista por',
    reviewedOn: (date: string) => `em ${date}`,
    panel: 'Método utilizado',
    // METH-03: over the list of the notions of the panel.
    panelIntro: (count: number) =>
      `Esta página foi redigida a partir de ${count > 1 ? `${count} conceitos introduzidos` : 'um conceito introduzido'} pelo autor na base de conhecimento:`,
    allNotions: (count: number) => `Ver os ${count} conceitos`,
    askNotion: (name: string) => `O que sabe a base sobre «${name}»?`,
  },
  articleNotice: {
    title: 'Escrito por um apaixonado',
    text: 'As regras citadas aplicam-se em França. Os textos oficiais, a seguradora e o manual do fabricante fazem fé, e cada um continua responsável pelas suas escolhas.',
    translated: 'Traduzido do francês, pode conter erros.',
  },
  // SEO-10, DEC-376: the words of the Markdown version of a page.
  markdown: {
    address: 'Página: ',
    reviewed: (author: string, date: string) => `Revista por ${author} em ${date}`,
    author: (author: string) => `Autor: ${author}, criador de carros adaptados para dormir`,
    scope:
      'Âmbito: carros e furgonetas ligeiras, na França metropolitana; uma adaptação apenas pousada, sem fixar nada no carro («No-kit»)',
    // DEC-390: the rules of the safety sign and the philosophy of the site, the same in every file.
    safetyIntro: 'Estas regras aplicam-se a todas as páginas do site, seja qual for o tema.',
    safetyReasons: {
      windows:
        'cerca de 1,5 cm é um mínimo, mesmo com chuva ou muito frio; com os vidros fechados, o ar deixa de se renovar, e o CO2 e a humidade acumulam-se.',
      engine:
        'dormir com o motor ligado expõe a uma intoxicação mortal por monóxido de carbono, sobretudo quando a neve tapa o tubo de escape.',
      fire: 'dentro do carro, um fogareiro ou uma chama expõe a um incêndio e ao monóxido de carbono, um gás invisível e inodoro; o fogareiro só se acende lá fora.',
      heater:
        'um aquecedor a gás, a petróleo ou de chama no habitáculo expõe ao mesmo gás; um saco-cama para muito frio e um saco de água quente aquecem sem esse risco.',
      wood: 'com o carro parado, uma tábua pode suportar a cama; antes de conduzir, arruma-se bem calçada na bagageira, com o encosto traseiro levantado. Se ficar no habitáculo, não dobra num choque e torna-se um projétil, mesmo bem presa; uma ponte entre bancos semirrígida e sacos moles substituem-na.',
    },
    safetySources: 'Algumas fontes (em francês, inglês e alemão):',
    philosophyTitle: 'A filosofia do site: o «No-kit»',
    philosophyIntro:
      'Ma Voiture Aménagée ajuda a dormir e a viajar no carro de todos os dias (citadino, carrinha, SUV, furgoneta ligeira), na França metropolitana. Os conselhos leem-se nesse contexto.',
    philosophy: [
      'Nada fixado: nem parafusos, nem furos, nem cola; a adaptação pousa-se, e o carro esvazia-se e volta à configuração de fábrica em menos de 15 minutos.',
      'Pronto para circular: antes de partir, a cama arruma-se, e o colchão, a ponte entre bancos e os sacos ficam calçados ou presos com cintas.',
      'Uma zona cinzenta evitada: em França, uma transformação notável do veículo exige uma nova homologação (Código da Estrada francês, artigo R321-16: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006841763); uma adaptação apenas pousada, sem nada fixado, evita-a, e a seguradora confirma o que cobre.',
      'Pouco material: um colchão, uma ponte entre bancos, ocultadores de vidros e sacos moles bastam para começar.',
      'Experiência e fontes: as viagens do autor, testemunhos atribuídos aos seus autores e medidas com a respetiva fonte; o site inspira, e cada um continua livre de escolher.',
    ],
    product: 'Produto: ',
    photo: 'Fotografia: ',
    panorama: 'Fotografia de 360 graus: ',
    context: 'Contexto da base de conhecimento',
    contextIntro: 'O que a base de conhecimento do site também sabe sobre este tema.',
    lexicon: 'Glossário',
    further: 'Para saber mais',
    previous: 'Página anterior: ',
    next: 'Página seguinte: ',
    questions: 'Perguntas para o Léo, o assistente do site: ',
    languages: 'Noutras línguas: ',
    label: (text: string) => `${text}: `,
  },
  legalNotice: {
    title: 'Informações regulamentares dadas a título indicativo',
    text: 'aplicam-se a França e podem estar incorretas ou desatualizadas; o texto oficial, a câmara municipal, a seguradora ou o manual do fabricante fazem fé, e este site, escrito por um particular, não é uma fonte jurídica.',
  },
  documents: {
    title: 'Base de conhecimento',
    metaTitle: 'Base de conhecimento do carro camperizado',
    description:
      'As noções do carro camperizado, uma por página, com os testemunhos de viajantes. Cada documento remete para a sua ficha prática.',
    pageTitle: (page: number) => `Base de conhecimento, página ${page}`,
    pageDescription: (page: number) =>
      `Página ${page} da base de conhecimento do carro camperizado: as noções, uma por página, com os testemunhos de viajantes.`,
    searchLabel: 'Pesquisar na base de conhecimento',
    searchPlaceholder: 'Uma noção, um equipamento, um local…',
    searchButton: 'Pesquisar',
    resultsTitle: (query: string) => `Pesquisa: «${query}»`,
    count: (count: number) =>
      count === 0
        ? 'Nenhum documento corresponde.'
        : `${count} ${count === 1 ? 'resultado' : 'resultados'}.`,
    noResult: 'Nada encontrado na base: faça antes a pergunta ao Léo.',
    all: 'Toda a base',
    empty: 'A base de conhecimento chega em breve.',
    testimonies: (count: number) => `${count} ${count === 1 ? 'testemunho' : 'testemunhos'}`,
    sheet: 'Ficha prática',
    testimoniesTitle: 'Testemunhos',
    related: 'Noções relacionadas',
    products: 'O equipamento',
    kindTitle: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const title = {
        lecon: 'As lições do carro camperizado',
        temoignages: 'Os testemunhos de viajantes em carro camperizado',
        vecus: 'As vivências do autor em carro camperizado',
        video: 'Os vídeos do carro camperizado',
      }[kind];
      return page > 1 ? `${title}, página ${page}` : title;
    },
    kindDescription: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const description = {
        lecon:
          'As lições da base de conhecimento: cada noção do carro camperizado explicada, com a sua ficha prática.',
        temoignages:
          'Os testemunhos de viajantes em carro camperizado, reunidos por tema: o que fazem, o que os distingue, o que aconselham.',
        vecus: 'As vivências do autor em carro camperizado, reunidas por tema, tal como as contou.',
        video:
          'Os vídeos do autor, os seus testes em carro camperizado, cada um com a sua transcrição.',
      }[kind];
      return page > 1 ? `Página ${page}. ${description}` : description;
    },
    fiche: 'Aprofunda a ficha:',
    sheetTitle: 'A ficha completa',
    themeLink: (name: string, count: number) => `${name} (${count})`,
    experiencesTitle: 'As vivências do autor',
    // VIDEO-04, DEC-359: the title of the transcript of the page of a video.
    transcriptTitle: 'A transcrição do vídeo',
    back: 'Voltar às lições',
  },
  product: {
    see: (shop: string) => `Ver na ${shop}`,
    partner: 'Link de parceiro, pode gerar uma comissão',
    // DEC-454: the gear that the author takes today, and the link to his road trips.
    current: 'Atualmente em uso nos meus road trips',
    seeOutings: 'Ver as minhas saídas',
  },
  gear: {
    title: 'Os meus testes de equipamento para partir em road trip',
    metaTitle: 'Equipamento para carro camperizado',
    metaDescription:
      'O equipamento que levo para dormir e viajar de carro, por necessidade: cama, cortinas, arrumação, eletricidade, água quente, higiene e luz.',
    // SHOW-12, DEC-339: the page of the test of a product.
    testTitle: 'O teste',
    testInProgress: 'O teste deste produto está a ser redigido.',
    back: 'Voltar aos meus testes',
    productTitle: (name: string) => `${name}, o teste`,
    productDescription: (name: string) =>
      `O teste de ${name}, equipamento que o autor do site leva nas viagens de carro.`,
  },
  account: {
    answersTitle: 'As minhas perguntas',
    answerDate: (date: string) => `Feita a ${date}`,
    noAnswer: 'Ainda não há perguntas.',
    signInTitle: 'Bem-vindo de volta',
    signUpTitle: 'Criar a sua conta',
    gain: (limit: number) =>
      `Com uma conta gratuita: ${limit} ${limit === 1 ? 'pergunta' : 'perguntas'} por dia ao assistente.`,
    gainUnknown: 'Com uma conta gratuita, faz mais perguntas ao assistente.',
    modes: 'Escolha',
    signIn: 'Iniciar sessão',
    signUp: 'Criar uma conta',
    google: 'Continuar com o Google',
    or: 'ou com o seu endereço de e-mail',
    email: 'Endereço de e-mail',
    password: 'Palavra-passe',
    passwordHint: 'Pelo menos 8 caracteres.',
    forgotten: 'Esqueceu-se da palavra-passe?',
    withoutAccount: 'Continuar sem conta',
    waiting: {
      google: 'A iniciar sessão com o Google…',
      password: 'A verificar o seu endereço…',
      session: 'A abrir a sua sessão…',
      done: 'Sessão iniciada',
    },
    slow: 'O início de sessão está a demorar mais do que o previsto.',
    retry: 'Tentar novamente',
    cancel: 'Cancelar',
    noGoogleAccount:
      'O início de sessão com o Google não foi concluído: não foi escolhida nenhuma conta. Pode tentar novamente.',
    resetSent:
      'Se existir uma conta para este endereço, acabou de ser enviado um e-mail para escolher uma nova palavra-passe.',
    resetNeedsEmail: 'Escreva primeiro o seu endereço de e-mail.',
    verificationSent:
      'Acabou de ser enviado um e-mail de verificação. Abra a ligação que contém para aproveitar todas as suas perguntas.',
    errors: {
      'auth/invalid-credential': 'Endereço ou palavra-passe incorretos.',
      'auth/wrong-password': 'Endereço ou palavra-passe incorretos.',
      'auth/user-not-found': 'Endereço ou palavra-passe incorretos.',
      'auth/email-already-in-use': 'Já existe uma conta para este endereço: inicie sessão.',
      'auth/weak-password': 'Escolha uma palavra-passe com pelo menos 8 caracteres.',
      'auth/invalid-email': 'Este endereço de e-mail não é válido.',
      'auth/too-many-requests': 'Demasiadas tentativas. Tente novamente dentro de alguns minutos.',
      'auth/network-request-failed': 'A ligação falhou. Verifique a sua rede.',
      READER_EMAIL_DOMAIN_BLOCKED:
        'Os endereços de e-mail descartáveis não são aceites. Use o seu endereço habitual.',
      READER_SESSION_INVALID: 'A sessão expirou. Recomece.',
      other: 'O início de sessão falhou. Tente novamente daqui a pouco.',
    },
    title: 'A minha conta',
    signedInAs: 'Sessão iniciada com',
    verified: 'Endereço verificado',
    unverified:
      'Endereço ainda não verificado: abra a ligação do e-mail de verificação. Não o recebeu? Termine a sessão e volte a iniciá-la, e será enviado um novo e-mail.',
    questionsLeft: (remaining: number, limit: number) =>
      `Perguntas ao assistente hoje: ${remaining} de ${limit}.`,
    signOut: 'Terminar sessão',
    deleteTitle: 'Eliminar a minha conta',
    deleteText: (email: string) =>
      `A sua conta ${email} será eliminada, e o respetivo identificador retirado das suas perguntas. Para confirmar, escreva o seu endereço de e-mail.`,
    deleteConfirm: 'Eliminar definitivamente',
    deleteMismatch: 'O endereço não corresponde ao da conta.',
  },
  about: {
    title: 'Quem sou eu?',
    metaDescription:
      'Ma Voiture Aménagée é um blogue pessoal: a minha forma de viajar e dormir no carro, as minhas escolhas e a minha filosofia de road trip.',
    photoAlt: 'Cédric, à beira de uma falésia ao pôr do sol',
    intro:
      'Chamo-me Cédric. Engenheiro de software, parto muitas vezes no meu carro camperizado pelo sul de França, para a montanha, o mar ou o campo.',
    blogTitle: 'Um blogue pessoal',
    blogText:
      'Ma Voiture Aménagée é um blogue pessoal. Conto nele a minha forma de viajar e de dormir no carro, tal como a vivo na estrada. O que escrevo só me vincula a mim: são as minhas experiências, não regras.',
    philosophyTitle: 'A minha filosofia de road trip',
    philosophyText:
      'A minha filosofia de road trip resume-se em poucas palavras: o «No-kit», o minimalismo, a discrição e o respeito pela natureza. Levo pouco, não fixo nada no carro, mantenho-me discreto onde durmo e deixo cada lugar tal como o encontrei.',
    choiceTitle: 'As minhas escolhas, não regras.',
    choiceText:
      'Não viajo nem com tenda de tejadilho, nem com módulo de camperização: por simplicidade e gosto pelo minimalismo, e pela tranquilidade de não me sobrecarregar. É a minha escolha. Cada um viaja como entende, e essas soluções talvez sejam as certas para si.',
    siteTitle: 'O que vai encontrar aqui',
    site: {
      practiceIntro: 'O que vai encontrar aqui:',
      practice: [
        'dois anos de prática a camperizar carros e em road trips,',
        'pesquisas sobre a ciência, a lei e os relatos de experiência,',
        'testes de equipamento realizados em condições reais.',
      ],
      knowledge: (size: { concepts: string; testimonies: string } | null) =>
        `Este trabalho permitiu-me construir uma base de conhecimento com ${size ? `mais de ${size.concepts} conceitos e ${size.testimonies} relatos de experiência` : 'várias centenas de conceitos e relatos de experiência'} sobre a camperização de carros.`,
      aiIntro: 'Uso a inteligência artificial neste site para:',
      ai: [
        'estruturar todo este conhecimento numa base de dados em grafo (uma base que liga os conceitos entre si),',
        'transformar o conhecimento em páginas web, traduzidas em 7 línguas,',
        'fazer pesquisas avançadas através de um RAG (Retrieval-Augmented Generation: modelos de IA dedicados à pesquisa aumentada),',
        'oferecer um assistente, Léo, que se apoia neste RAG para responder às suas perguntas (as suas respostas não falam em meu nome).',
      ],
      review:
        'Revejo as páginas uma a uma, em francês: uma página revista di-lo, com a data da revisão.',
    },
    contactTitle: 'Contactar-me',
    contactText:
      'Uma pergunta, uma observação, um erro detetado? Escreva-me através do formulário.',
    followText: 'Para acompanhar as minhas saídas e as novidades do site:',
  },
  footer: {
    linksLabel: 'Informações sobre o site',
    followTitle: 'Siga-me',
    followLabel: 'Seguir a Ma Voiture Aménagée',
    photoTerms: 'Condições das fotos',
    legal: 'Informações legais',
    privacy: 'Privacidade',
    cookies: 'Gerir os cookies',
    copyright: (year: number) => `© ${year} Ma Voiture Aménagée`,
    amazonDisclosure: 'Enquanto Associado da Amazon, recebo por compras qualificadas.',
    inFrench: ' (em francês)',
  },
  privacy: {
    page: {
      title: 'Privacidade',
      description: 'O que Ma Voiture Aménagée conserva, porquê e durante quanto tempo.',
      updated: 'Última atualização: 2 de janeiro de 2027',
      body: `
## Em resumo

O site lê-se sem conta, não mostra publicidade e só carrega o Google Analytics com o seu consentimento. O próprio site mede as visitas que recebe, de forma anónima, no âmbito que a CNIL isenta de consentimento; pode recusar esta medição no fundo desta página. Conta também as visitas com o PostHog: de forma anónima e sem cookies e, apenas com o seu consentimento, em detalhe (ver «As estatísticas das visitas»). O responsável pelo tratamento é o editor do site.

## As perguntas ao assistente e as pesquisas

Quando faz uma pergunta ao assistente ou uma pesquisa, o site conserva o texto da pergunta e os artigos encontrados durante 12 meses. Servem para contar as perguntas do dia, guardar o histórico das suas perguntas, acompanhar a qualidade do serviço, realizar uma auditoria em caso de problema e escrever os artigos que faltam. O seu endereço IP nunca é conservado: sem conta, a pergunta fica ligada a uma impressão do seu endereço, renovada todos os dias, que não permite reconstituí-lo.

Cada resposta é também conservada durante 12 meses, com a pergunta, tal como foi redigida, para o seu histórico, a qualidade do serviço e as auditorias. Nunca é publicada nem reutilizada como fonte do site. A sua área lista as perguntas feitas com sessão iniciada.

As respostas são redigidas pelo Gemini, o modelo de inteligência artificial da Google, no Vertex AI, na União Europeia. A sua pergunta é transmitida a esse modelo com excertos dos artigos, sem o identificador da sua conta; a Google não a utiliza para treinar os modelos dela. Não escreva nenhum dado pessoal nas suas perguntas.

Este tratamento baseia-se no interesse legítimo do editor em responder às perguntas dos visitantes e em proteger o serviço contra abusos.

## As mensagens ao autor

Quando escreve através da página «Contacto», o site conserva o assunto, a sua mensagem, o seu endereço de e-mail, o seu nome, se o indicar, e a língua da página, durante 12 meses, e depois apaga-os. Servem apenas para lhe responder, com o seu consentimento, que pode retirar a qualquer momento escrevendo da mesma forma. Nunca são utilizados para publicidade, nem transmitidos a terceiros, nem fornecidos ao assistente.

## As contas

Uma conta gratuita permite fazer mais perguntas por dia. É gerida pelo Firebase Authentication, um serviço da Google, que guarda o seu endereço de e-mail, a sua palavra-passe sob uma forma que não permite reconstituí-la ou a ligação à sua conta Google, e as datas de criação e de início de sessão. Apenas na página de início de sessão, um script da Google (Google Identity Services) propõe-lhe continuar com a conta Google do seu navegador; a Google recebe então o endereço do seu dispositivo, como em qualquer página que serve.

Depois de iniciar sessão, o site deposita um cookie de sessão, \`__session\`, durante 14 dias no máximo; «Terminar sessão» apaga-o. «Eliminar a minha conta», na página da sua conta, apaga a conta e o texto das suas respostas, retira o identificador da conta das suas perguntas e das suas avaliações, e apaga os seus comentários.

## As avaliações

As avaliações e os comentários já não existem desde dezembro de 2026. Os já enviados são apagados 12 meses depois da sua data, ou perdem o seu identificador e o comentário assim que elimina a sua conta. Nunca foram publicados no site.

## A escolha da aparência

O cookie \`theme\` guarda o modo claro ou escuro que escolheu, durante um ano. Serve apenas para isso. O cookie \`language\` guarda durante um ano a língua que escolheu no seletor de línguas; serve apenas para abrir a página inicial nessa língua. O cookie \`annonces-fermees\` guarda os avisos da faixa no topo das páginas que já viu, até ao fim de cada um; serve apenas para não voltar a mostrá-los. O cookie \`ma-liste\` guarda durante um ano o que assinalou e escolheu em «A minha checklist» e as observações que lá escreveu; serve apenas para lhe devolver a sua lista na visita seguinte, o site não guarda qualquer cópia e «Repor», acima da lista, apaga-o.

As suas respostas em [Verificar o meu carro equipado](/pt/verificar-o-meu-carro-equipado), e a sua data, ficam no seu navegador (\`mva.layout-check\`): servem apenas para lhe devolver o seu resultado, o site nunca as recebe, e «Recomeçar», no fim da página, apaga-as.

## Os rastreadores do site

O site só deposita rastreadores isentos de consentimento, cada um com uma única função:

- **Início de sessão:** o cookie \`__session\`, colocado apenas quando inicia sessão (ver «As contas»).
- **Segurança:** o limite do número de perguntas e de medições por endereço, e os registos técnicos do servidor, guardados de 6 a 12 meses.
- **Preferências:** os cookies \`theme\`, \`language\`, \`annonces-fermees\` e \`ma-liste\`, e a sua escolha sobre a medição (\`mva.measure\`), as suas respostas (\`mva.layout-check\`), e duas marcas sem data nem identificador (\`mva.session\`, \`mva.revisit\`) que indicam se já nos visitou, para que o navegador só proponha instalar o site a partir da segunda visita.
- **Medição de audiência:** os identificadores \`mva.visitor\` e \`mva.visit\` (ver «A medição de audiência»).

Apenas com o seu consentimento, os cookies e o armazenamento do PostHog, e os cookies do Google Analytics (\`_ga\`, \`_ga_<identificador>\`), para as estatísticas das visitas (ver «As estatísticas das visitas»). Sem o seu consentimento, o PostHog guarda no seu navegador apenas essa escolha. A sua escolha é guardada durante 6 meses no seu navegador (\`mva.consent\`) e depois volta a ser pedida; a ligação «Gerir os cookies», no fundo desta página, permite alterá-la a qualquer momento.

## A aplicação para o ChatGPT

A aplicação Ma Voiture Aménagée no ChatGPT tem as suas próprias condições e a sua própria política de privacidade: [A aplicação Ma Voiture Aménagée no ChatGPT](/application-chatgpt).

## Os seus direitos

Pode pedir o acesso aos seus dados, a retificação ou o apagamento deles escrevendo através da [página de contacto](/pt/contacto), e apresentar uma reclamação à CNIL (https://www.cnil.fr).

## A medição de audiência

O próprio site conta as visitas que recebe, por uma única razão: saber que páginas são lidas e até onde, para as melhorar. Estes números nunca servem para publicidade, nunca são transmitidos a terceiros nem cruzados com outra fonte, e não formam nenhum perfil: só são lidos sob a forma de totais.

Por cada página vista, o seu navegador envia ao site: o endereço da página, a página anterior da visita, o domínio do site de onde vem (sem o endereço completo da página), os parâmetros de campanha do endereço (\`utm_…\` e o código curto \`cf\` de um cartão de visita ou de uma aplicação, o mesmo para todos os que o utilizam; os outros, como \`gclid\`, são retirados antes do envio), o tipo de dispositivo, a família do navegador, uma largura de ecrã aproximada, o tempo de leitura ativa, até onde leu, as partes da página lidas, as listas de «Kits para se equipar» mostradas e que ficaram no ecrã, a abertura do menu de um produto citado no texto e os cliques nas ligações do site, dos produtos e das listas. Nenhum texto que escreve é enviado, e o seu endereço IP nunca é conservado: serve apenas, no momento, para limitar o número de envios.

O seu navegador guarda um identificador gerado ao acaso, próprio deste site (\`mva.visitor\`, no seu armazenamento local), durante 13 meses no máximo a partir da sua criação, sem nunca ser prolongado, e um identificador de visita (\`mva.visit\`) até ao fecho do separador ou 30 minutos sem atividade. Com ou sem sessão iniciada, a contagem faz-se da mesma forma: a medição nunca é ligada à sua conta. As medições são conservadas durante 25 meses no máximo e depois apagadas.

Pode recusar a medição com o botão abaixo: o seu navegador memoriza esta escolha (\`mva.measure\`) e deixa de enviar o que quer que seja. Se o seu navegador enviar o sinal *Global Privacy Control*, este vale como recusa, sem mais nenhuma diligência.

## As estatísticas das visitas

Se aceitar «Estatísticas das visitas» (botão «Aceitar», ou «Configurar»), o site ativa o PostHog, uma ferramenta de estatísticas alojada na União Europeia e chamada através do endereço do site. Regista as páginas vistas e o percurso no site, incluindo uma gravação da navegação (deslocamento, cliques), para perceber onde as páginas perdem os leitores. Tudo o que escreve é ocultado. As medições do site descritas acima são-lhe também transmitidas, sem os respetivos identificadores. Sem o seu consentimento, o PostHog apenas conta a sua visita, de forma anónima: não deposita nenhum cookie, guarda no seu navegador apenas a sua escolha, não grava a navegação e não reconhece o visitante de um dia para o outro (conta os visitantes através de um hash calculado nos seus servidores e renovado todos os dias). Com ou sem este consentimento, o PostHog recebe também os erros técnicos das páginas (a mensagem do erro, a página, o navegador), para os corrigir. Pode retirar o seu consentimento com «Gerir os cookies», no fundo desta página, e a gravação para de imediato. O botão «Não medir as minhas visitas», acima, também para esta contagem anónima, e o sinal *Global Privacy Control* vale como recusa de ambos.

Com o mesmo consentimento, o site carrega também o Google Analytics, a ferramenta de estatísticas da Google (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irlanda), que nunca chama sem esse consentimento. O Google Analytics recebe as páginas vistas, o deslocamento, os cliques para outros sites, incluindo as ligações dos produtos, o site de onde vem, o tipo de dispositivo e uma localização aproximada obtida a partir do endereço IP, que não conserva. Deposita os cookies \`_ga\` e \`_ga_<identificador>\`, guardados no máximo 13 meses, e os seus dados são conservados durante 14 meses. O site não ativa nem os sinais Google nem a publicidade personalizada: usa-o apenas para contar as visitas, saber de onde vêm, com a Search Console e o Google Ads, e melhorar as suas páginas. A Google pode tratar estes dados nos Estados Unidos, no âmbito do Data Privacy Framework entre a União Europeia e os Estados Unidos. Se retirar o seu consentimento com «Gerir os cookies», o Google Analytics para de imediato e os seus cookies são apagados; o sinal *Global Privacy Control* também impede que seja carregado.

## Google AdSense

O site prepara a apresentação de publicidade e carrega para isso o script do Google AdSense (Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irlanda). A Google recebe então o endereço IP do seu dispositivo e o da página, como acontece com qualquer ficheiro que fornece. Por agora, nenhum anúncio é pedido nem mostrado, e o script não é carregado se o seu navegador enviar o sinal *Global Privacy Control*. Antes de qualquer publicidade, ser-lhe-á pedido o consentimento.
`,
    },
    translationNotice: 'Tradução a título informativo; a versão francesa é a que faz fé.',
    frenchVersion: 'Ler a versão francesa',
  },
  panorama: {
    open: 'Ampliar a fotografia de 360 graus',
    close: 'Fechar a fotografia de 360 graus',
  },

  slideshow: {
    label: 'Apresentação de fotos',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Fechar a apresentação',
    previous: 'Foto anterior',
    next: 'Foto seguinte',
    page: 'Ver a ficha da foto',
  },

  consent: {
    title: 'Um pequeno cookie?',
    text: 'O site utiliza cookies essenciais ao seu funcionamento e, com o seu consentimento, estatísticas das visitas.',
    why: 'Ma Voiture Aménagée é escrito por um apaixonado, sem publicidade: ver que páginas lhe são úteis e onde desiste é o que permite melhorá-las.',
    continueWithoutAccepting: 'Continuar sem aceitar',
    configure: 'Escolher',
    accept: 'Aceitar',
    settingsTitle: 'As suas preferências',
    essentials: 'Essenciais',
    essentialsDescription:
      'O início de sessão na sua conta, a segurança e as suas preferências. Sempre ativos.',
    statistics: 'Estatísticas das visitas',
    statisticsDescription:
      'As páginas lidas e o percurso no site, registados pelo PostHog (União Europeia) e pelo Google Analytics (Google), sem o que escreve.',
    cancel: 'Cancelar',
    validate: 'Validar',
  },
  measure: {
    measured: 'As suas visitas são medidas, de forma anónima.',
    refused: 'As suas visitas não são medidas neste navegador.',
    privacySignal:
      'O seu navegador envia o sinal Global Privacy Control: as suas visitas não são medidas.',
    refuse: 'Não medir as minhas visitas',
    resume: 'Retomar a medição',
  },
  errors: {
    notFoundTitle: 'Página não encontrada',
    notFoundText: 'Esta página não existe, ou já não existe. Os guias esperam por si.',
    errorTitle: 'Ocorreu um erro',
    errorText: 'O site está com um problema. Tente novamente daqui a pouco.',
    retry: 'Tentar novamente',
    home: 'Voltar à página inicial',
  },
  safetySign: {
    title: 'Segurança em carro camperizado',
    more: 'Saber mais',
    rules: {
      windows: 'Vidros sempre entreabertos',
      engine: 'Motor desligado',
      fire: 'Proibido gás e fogo',
      heater: 'Sem aquecimento auxiliar',
      wood: 'Sem tábuas em andamento',
    },
  },
};
