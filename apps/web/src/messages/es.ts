/**
 * The texts that the visitors read, in Spanish (DEC-299), in the shape of the French ones.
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
    name: 'Mi coche camperizado',
    byline: 'par Ma Voiture Aménagée',
    locale: 'es-ES',
    shortName: 'Mi coche',
    devName: 'MVA Dev',
    localName: 'MVA Local',
    shareImageAlt:
      'SUV gris camperizado, puertas y portón abiertos en un camino de hierba, cama y almohadas a la vista, bosque otoñal',
    homeTitle: 'Camperizar tu coche para dormir | Mi coche camperizado',
    titleTemplate: '%s | Mi coche camperizado',
    description:
      'Camperiza tu coche sin taladrar nada, duerme en él con tranquilidad y sal de road trip por Francia: fichas prácticas, desde elegir el colchón hasta la primera noche.',
    author: 'Cédric',
  },
  slugs: {
    sheets: 'guias',
    about: 'sobre-mi',
    architect: 'arquitecto-ia',
    services: 'servicios',
    partners: 'colaborar',
    contact: 'contacto',
    chat: 'chat-con-leo',
    privacy: 'privacidad',
    gearList: 'mi-lista',
    layoutCheck: 'revisar-mi-camperizacion',
    // DEC-303: the words of the sections of the whole site, `/es/conocimientos`.
    knowledge: 'conocimientos',
    roadtrips: 'road-trips',
    photos: 'fotos',
    vehicles: 'coches',
    gear: 'equipo',
  },
  languages: {
    label: 'Idioma del sitio',
  },
  // GLIST-02, DEC-330: « Ma liste », and « Sauvegarder » on a sheet (GLIST-05).
  gearList: {
    title: 'Mi lista',
    close: 'Cerrar la lista',
    intro:
      'Marca lo que ya tienes: el resto queda por preparar. Tu lista te esperará aquí en tu próxima visita.',
    unavailable: 'La lista no está disponible en este momento. Inténtalo de nuevo en un instante.',
    count: (ready: number, total: number) => `Listo: ${ready} de ${total}`,
    seeItem: (item: string) => `Ver la guía: ${item}`,
    optionalTitle: 'Opcional',
    notesTitle: 'Observaciones',
    notesPlaceholder: 'Una medida, una compra pendiente, algo que comprobar…',
    wishListTitle: 'Mi lista de Amazon',
    save: 'Guardar',
    copied: 'Enlace copiado',
    memory:
      'Tu lista se guarda un año en una cookie de tu navegador, sin cuenta. Tus observaciones no se incluyen en el enlace.',
    reset: 'Restablecer',
    resetQuestion: '¿Borrar tus marcas y tus observaciones?',
    resetCancel: 'Cancelar',
    received: 'Este enlace contiene una lista, y ya tienes una en este dispositivo.',
    receivedReplace: 'Usar la del enlace',
    receivedKeep: 'Conservar la mía',
  },
  // DEC-321: the banner of the announcements under the header.
  announcements: {
    close: 'Cerrar el aviso',
  },
  navigation: {
    label: 'Navegación principal',
    home: 'Fichas prácticas',
    guides: 'Guías prácticas',
    layoutCheck: 'Revisar mi camperización',
    vehicles: 'Coches acondicionables',
    travels: 'Fotos de las salidas',
    chat: 'Crear mi camperización',
    roadtrips: 'Road trips',
    gear: 'Mis pruebas de equipo',
    about: '¿Quién soy?',
    documents: 'Base de conocimientos',
    account: 'Área de usuario',
    signedIn: 'Has iniciado sesión',
    openMenu: 'Abrir el menú de Mi coche camperizado',
    darkMode: 'Modo oscuro',
    closeMenu: 'Cerrar el menú',
    lightMode: 'Modo claro',
  },
  refusals: {
    READER_SIGN_IN_REQUIRED:
      'Has usado las preguntas gratuitas de hoy. Con una cuenta gratuita, tienes más.',
    READER_QUOTA_EXCEEDED:
      'Has usado todas tus preguntas de hoy. Vuelve mañana, a partir de medianoche.',
    CONVERSATION_CEILING_REACHED:
      'El asistente ha respondido a muchas preguntas hoy y está descansando. Vuelve mañana, a partir de medianoche.',
    CONVERSATION_MODEL_QUOTA_EXCEEDED:
      'El asistente está muy solicitado en este momento. Vuelve a intentarlo en unos minutos.',
    CONVERSATION_MODEL_UNAVAILABLE:
      'El asistente no ha podido responder. Vuelve a intentarlo en un momento.',
    CONVERSATION_ANSWER_REFUSED:
      'Esta respuesta no cumple las condiciones de uso del sitio. Disculpa las molestias: puedes reformular tu pregunta.',
    VALIDATION_FAILED: 'La pregunta debe tener entre 2 y 2000 caracteres.',
    QUESTION_PERSONAL_DATA:
      'Tu pregunta contiene datos personales (correo electrónico, teléfono, dirección, nombre…). Quítalos y vuelve a hacerla.',
    QUESTION_OFF_TOPIC:
      'El asistente solo responde a preguntas sobre viajar y dormir en un coche camperizado. Reformula tu pregunta en torno a tu coche.',
    other: 'El servicio no responde en este momento. Vuelve a intentarlo en un momento.',
    signIn: 'Iniciar sesión',
    signUp: 'Crear una cuenta',
    articles: 'Leer las guías',
  },
  assistant: {
    name: 'Léo',
  },
  home: {
    heading: 'Viaja libremente con tu coche',
    definition: {
      start: 'Un ',
      term: 'coche camperizado',
      end: ' es un coche de todos los días en el que se pone lo necesario para dormir y viajar: un colchón, a menudo sobre un puente de asientos (un soporte que cubre el hueco detrás de los asientos delanteros), y unas cuantas bolsas.',
      more: 'Ya sea una furgoneta de ocio (un coche alto como el Berlingo), un familiar, un SUV o un utilitario, conserva su uso diario: no es ni una furgoneta camper ni una autocaravana.',
    },
    definitionLink: 'Descubrir los coches camperizados',
    author:
      'Para mí, el road trip es libertad, reconexión con la naturaleza y el placer de tomarme mi tiempo. Aquí cuento mis salidas, el equipo que llevo y lo que aprendo por el camino.',
    authorLink: 'Mi trayectoria y mi forma de viajar',
    kits: {
      title: 'Mi filosofía del «No-kit»',
      intro:
        'Viajo sin kit ni cajón, por sencillez y por gusto por el minimalismo: un colchón sobre un puente de asientos y unas cuantas bolsas bastan para dormir en horizontal. En un coche, un kit de tienda suele tener tres defectos:',
      drawbacks: [
        {
          name: 'Su peso',
          text: 'más de 50 kg en uno de cada cuatro kits, que hay que levantar en cada instalación.',
        },
        { name: 'Su precio', text: 'más de 1000 € en uno de cada dos kits.' },
        {
          name: 'Su peligro',
          text: 'algunos kits no son plegables, cuando deberían ir guardados de forma segura en el maletero para circular.',
        },
      ],
      choice:
        'Viajar sin kit es la opción que recomiendo en primer lugar en este sitio: aporta discreción y mucha sencillez en un road trip.',
      link: 'Valorar los cajones',
    },
    sections: {
      title: '¡Empieza la aventura!',
      sheetsTitle: (count: number) => `${count} fichas prácticas, sin kit`,
      gearTitle: 'Mis pruebas de equipo',
      documentsTitle: 'Mi base de conocimientos',
      vehiclesTitle: (count: number) => `${count} coches acondicionables`,
      roadtripsTitle: (count: number) => `${count} álbumes de fotos de salidas`,
      sheets: 'Dormir, cocinar, tener luz, salir, en el orden del recorrido.',
      vehicles: 'La longitud de la cama y las dimensiones, modelo a modelo.',
      layoutCheck: 'Unas preguntas, y lo que hay que corregir.',
      roadtrips: 'Mis road trips, en imágenes.',
      gear: 'Lo que llevo de verdad.',
      documents: 'Las lecciones y los testimonios de viajeros.',
    },
  },
  articles: {
    metaTitle: 'Guías prácticas para camperizar tu coche',
    heading: (count: number) =>
      `Las ${count} fichas prácticas indispensables para camperizar tu coche`,
    description:
      'Todas las guías de Mi coche camperizado, nutridas de experiencias reales: pernocta, cama, cocina, energía y organización para dormir y viajar en coche.',
    intro: (count: number) =>
      `Camperiza tu coche en ${count} fichas, para dormir en él con tranquilidad, cocinar, tener luz y salir de road trip por Francia, sin cajón de camperización.`,
    stages: 'Etapas del recorrido',
    all: 'Todo',
    empty: 'Todavía no hay artículos.',
    pagination: 'Paginación',
    previous: 'Página anterior',
    next: 'Página siguiente',
    page: (page: number) => `Página ${page}`,
    stageTitle: (name: string) =>
      `Camperizar tu coche: ${name.toLowerCase()} | Mi coche camperizado`,
    stageDescription: (name: string) =>
      `La etapa «${name}» del recorrido de Mi coche camperizado: las fichas para dormir y viajar en coche camperizado, sin taladrar nada.`,
    stageHeading: (name: string) => `Camperizar tu coche: ${name.toLowerCase()}`,
    stageIntro: (name: string, count: number) =>
      `${count} ficha${count > 1 ? 's' : ''} práctica${count > 1 ? 's' : ''} para la etapa «${name}»: dormir y viajar en coche camperizado, sin taladrar nada.`,
  },
  vehicles: {
    title: 'Coches camperizables para dormir, modelo a modelo',
    metaTitle: 'Coche camperizado para dormir: ¿qué modelo elegir?',
    description:
      'Longitud de la cama, anchura entre los pasos de rueda, altura interior y colchón de cada modelo: Dacia, Renault, Citroën, Peugeot, Volkswagen, Tesla…',
    intro: (count: number) =>
      `${count} modelos ordenados por marca, cada uno con la longitud de su cama, sus medidas interiores y una camperización sin taladrar nada.`,
    empty: 'Todavía no hay fichas de vehículos.',
    back: 'Volver a los coches',
    brands: 'Marcas',
    allBrands: 'Todas',
    otherModels: 'Otros modelos',
    bedLength: (meters: string) => `Cama de ${meters} m`,
    bedRange: (shortest: string, longest: string) => `Cama de ${shortest} a ${longest} m`,
    seats: (count: number) => `${count} ${count === 1 ? 'plaza' : 'plazas'}`,
  },
  /** DEC-373: the table and the drawing of the sizes of a vehicle sheet. */
  vehicleSizes: {
    title: (name: string) => `Medidas de la cama, ${name}`,
    size: 'Medida',
    measure: 'Valor',
    setups: {
      banquette: 'Asiento trasero abatido',
      pont: 'Asiento trasero abatido y puente de asiento',
      'place-avant': 'Asiento del copiloto bajado, para una persona',
      'sieges-retires': 'Asientos retirados',
      kit: 'Kit del fabricante',
    },
    range: (from: string, to: string) => `${from} a ${to}`,
    sizes: {
      bedLength: 'Largo de la cama',
      bedLengthFront: 'Largo con la plaza delantera',
      footWidth: 'Ancho a los pies, entre los pasos de rueda',
      headWidth: 'Ancho en la cabecera',
      headroom: 'Altura libre sobre la cama',
    },
    caution: 'cama sobre una tabla, un proyectil en un choque: no la reproduzcas',
    layouts: {
      title: 'Las configuraciones posibles',
      none: 'Todavía no se ha verificado ninguna configuración para este vehículo.',
      names: {
        'deux-places-arriere': 'Dos plazas detrás',
        'une-place-arriere': 'Una plaza detrás',
        'une-place-passager': 'Una plaza, a todo lo largo',
        'plancher-fourgonnette': 'Suelo desnudo de una furgoneta pequeña',
      },
      kitName: (name: string, maker: string) => `Dos plazas detrás con el kit ${name} de ${maker}`,
      homemadeName: (maker: string) => `Dos plazas detrás con el cajón casero de ${maker}`,
      variantNames: {
        pack: 'Dos plazas detrás con kit',
        'sieges-retires': 'Dos plazas detrás, asientos retirados',
      },
      texts: {
        'deux-places-arriere':
          'Toda la banqueta está abatida; el colchón va del respaldo de los asientos delanteros al portón, sobre un puente de asiento.',
        'une-place-arriere':
          'La parte grande de la banqueta está abatida; la otra queda levantada.',
        'une-place-passager':
          'El asiento del pasajero está bajado; el colchón va del salpicadero al portón.',
        'plancher-fourgonnette':
          'El colchón se pone sobre el suelo de carga, detrás de los asientos delanteros.',
        pack: 'La cama se despliega de un cajón colocado en el maletero: queda más alta, así que más cerca del techo.',
        caisson:
          'La cama descansa sobre un cajón que se pliega en el maletero, con la banqueta levantada, antes de circular.',
        'sieges-retires':
          'El colchón se pone en el suelo, en el lugar de los asientos traseros retirados.',
      },
      /** DEC-422: what each kind of bed is good for, the same on every car. */
      advantages: {
        onePerson: ['Aprovechas la banqueta trasera para sentarte detrás'],
        twoPeople: [
          'Dormís dos personas, o tienes una cama grande para ti',
          'Si vas por tu cuenta, guardas todas tus cosas a un lado, a lo largo de la cama',
        ],
        kit: ['Una solución lista para usar', 'Comodidad y espacio para guardar'],
        homemade: ['Una cama a tu medida, para construirla tú'],
      },
      budget: (amount: string) => `Presupuesto: unos ${amount}`,
      budgetCovers: {
        'pont-1': 'Un puente de asiento y un colchón',
        'pont-2': 'Un puente de asiento y dos colchones individuales',
        'matelas-1': 'Un colchón individual',
        'matelas-2': 'Dos colchones individuales',
        kit: 'El kit con su colchón',
        'kit-maison': 'La madera, los herrajes y el colchón',
      },
      /** DEC-429: the beds that were studied and set aside. */
      discouraged: {
        title: 'Configuraciones no recomendadas',
        rear: 'Detrás, para una o dos personas',
        open: '¿Por qué?',
        ceiling: {
          short: (size: string) => `Techo demasiado bajo: ${size} sobre el colchón`,
          why: (size: string, least: string) =>
            `Hacen falta al menos ${least} entre el colchón y el techo para darse la vuelta y acomodarse. Aquí, con un colchón fino de 5 cm, quedan ${size}.`,
        },
        seat: {
          short: (weight: string) => `Asiento del pasajero limitado a ${weight}`,
          why: (weight: string) =>
            `Según el manual, el respaldo del asiento del pasajero, abatido hacia delante, soporta ${weight} como máximo: menos que el peso de un adulto. Tumbarse encima puede dañar el coche.`,
        },
        length: {
          short: (size: string) => `Cama demasiado corta: ${size}`,
          why: (size: string, least: string) =>
            `Hacen falta al menos ${least} para tumbarse, incluso encogido. Aquí, la cama mide ${size}.`,
        },
        /** DEC-445: a mattress for one on a bench that only folds whole. */
        bench: {
          short: 'Banqueta de una sola pieza',
          why: 'La banqueta se abate de una sola pieza. Un colchón de una plaza solo cubre una parte: el resto, sin protección, puede dañarse con el peso de tus cosas.',
        },
        seeOthers: 'Las configuraciones mostradas más arriba van mejor.',
        noOther:
          'No recomendamos ninguna cama en este coche. Túmbate dentro para hacerte tu propia idea.',
      },
      weight: (kilograms: number) => `${kilograms} kg`,
      atMost: (kilograms: number) => `${kilograms} kg como máximo`,
      tallest: (size: string) => `Estatura máx.: ${size}`,
      anySize: 'Todas las estaturas',
      about: size => `unos ${size}`,
      estimated: 'Estimación, para comprobar en tu coche',
      idea: {
        label: 'Una idea para probar',
        two: 'Dos plazas detrás, para hacer tú mismo',
        one: 'Una plaza, a todo lo largo, para hacer tú mismo',
        text: 'Un kit en varias piezas, a tu medida, que se guarda por completo en el maletero, con el asiento trasero levantado, antes de volver a la carretera.',
      },
      allViews: 'Las vistas de la cama',
      criteria: {
        length: 'Longitud del colchón',
        headWidth: 'Anchura del colchón en los hombros',
        footWidth: 'Anchura del colchón en los pies',
        width: 'Anchura del colchón',
        headroom: 'Altura sobre la cama',
        bench: 'Banqueta',
        seat: 'Asiento del pasajero',
        bootDepth: 'Fondo del maletero, banqueta en su sitio',
      },
      notes: { monobloc: 'de una sola pieza', option: 'en dos partes, como opción' },
      sizesTitle: 'Medidas',
      warnings: {
        driver:
          'El asiento del conductor debe quedar siempre libre. Si está adelantado o inclinado hacia delante, debe poder volver a la posición de conducción en unos segundos, sin que el acondicionamiento lo bloquee.',
        stowing:
          'Todo kit debe estar guardado y asegurado en el maletero antes de volver a la carretera.',
        sizes:
          'Las dimensiones pueden variar de un acabado a otro o contener errores. Comprueba siempre las medidas del coche antes de comprar.',
      },
      only: (names: string) => `solo ${names}`,
      atLeast: (size: string) => `hacen falta ${size}`,
      criterion: (name: string, text: string) => `${name}: ${text}`,
      split: 'en dos partes',
      flat: 'queda plano',
      open: 'Ver las medidas del colchón',
      close: 'Cerrar',
      views: {
        volume: 'En volumen',
        top: 'Vista desde arriba',
        side: 'Vista lateral',
      },
      words: {
        front: 'delante',
        tailgate: 'portón',
        bridge: 'puente de asiento',
        box: 'cajón',
        length: 'longitud del colchón',
        width: 'anchura',
        height: 'altura',
      },
    },
    sourcesLabel: (count: number) => (count === 1 ? 'Fuente: ' : 'Fuentes: '),
    /** DEC-446: over the link toward « Vérifier mon aménagement ». */
    checkText:
      '¿Tu coche ya está camperizado? Unas pocas preguntas bastan para ver lo que hay que corregir.',
    measureTitle: 'Mide tu coche en 2 minutos',
    measureIntro: 'Dos coches del mismo modelo pueden ser distintos. Antes de comprar un colchón:',
    measureSteps: [
      'Abate el asiento trasero y túmbate dentro con el portón cerrado: es la mejor prueba.',
      'Largo: del portón cerrado al respaldo de los asientos delanteros, adelantados al máximo.',
      'Largo en el lado del pasajero: del portón cerrado al salpicadero, con el asiento del pasajero bajado.',
      'Ancho: entre los pasos de rueda, en el punto más estrecho.',
      'Altura: del respaldo abatido al techo, restando el grosor del colchón.',
    ],
  },
  article: {
    updated: (date: string) => `Actualizado el ${date}`,
    summary: 'En resumen',
    signedBy: (author: string) => `— ${author}`,
    testimonySource: 'Fuente',
    caution: (subject: string) => `⚠ No reproducir: ${subject}`,
    moreTestimonies: 'Ver más testimonios',
    enlarge: 'Ampliar la foto',
    playVideo: (title: string) => `Reproducir el vídeo: ${title}`,
    // VIDEO-06, DEC-359: under a video not to reproduce, toward the sheet of its risk.
    videoUpcoming: (publishedAt: string) =>
      `Vídeo disponible el ${new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' }).format(new Date(publishedAt))} UTC`,
    videoCaution: (subject: string) => `⚠ No reproducir: la ficha sobre ${subject} explica por qué`,
    gear: 'Kits para equiparse',
    nextSheetTitle: 'Pasar a la ficha siguiente',
    seeOuting: 'Ver la salida',
    nextTitle: 'Seguir leyendo',
    back: 'Volver a las fichas prácticas',
    // DEC-253: the signature under the date of a sheet, beside the photo of the author: « Cédric, concepteur de… ».
    signature: 'diseñador de coches camperizados',
  },
  conversation: {
    title: 'Aplicado a tu proyecto',
    label: 'Tu mensaje',
    askChip: (question: string) => `Preguntar a Léo: ${question}`,
    retrying: 'Léo está muy solicitado: nuevo intento…',
    send: 'Enviar',
    over: 'Esta conversación ha llegado al límite de mensajes.',
    restart: 'Nueva conversación',
  },
  leo: {
    launch: 'Preguntar a Léo',
    title: 'Léo, asistente de IA',
    hello: 'Hola, soy Léo, la IA de Ma Voiture Aménagée.',
    question: '¿Cuál es tu pregunta?',
    close: 'Cerrar la conversación',
  },
  chatPage: {
    title: 'Crear mi camperización',
    description:
      'Hazle tu pregunta a Léo, la IA de Mi coche camperizado: dormir, cocinar, tener luz y salir de road trip en coche camperizado.',
    opener:
      'Haz tu pregunta sobre la camperización de tu coche: dormir, cocinar, tener luz, asearse o salir de road trip. Las respuestas se basan en las fichas y los testimonios del sitio, y a veces se te pedirá un detalle, para un consejo adaptado a tu viaje. ¿Cuál es tu pregunta?',
    openerReply: '¿Cómo dormir en el coche?',
  },
  chat: {
    send: 'Preguntar a la IA',
    steps: [
      'Buscando en la base de conocimientos …',
      'Seleccionando las fuentes …',
      'Redactando la respuesta …',
    ],
    headerPlaceholder: 'Pregunta a Léo…',
    searchPlaceholder: 'Buscar',
    close: 'Cerrar',
  },
  safety: {
    title: (count: number) => `Seguridad (${count})`,
    plain: 'Seguridad',
    more: 'saber más',
  },
  answerDetails: {
    sources: (count: number) => `Fuentes (${count})`,
    close: 'Cerrar',
    readMore: (count: number) => `Leer también (${count})`,
    testimonies: 'Testimonios',
    source: 'Fuente',
    raw: 'Datos brutos',
    rawLoading: 'Leyendo la base de conocimientos…',
    rawRefused: 'Los datos brutos están reservados al administrador conectado.',
    rawQuestion: 'Pregunta',
    anchors: 'Anclas',
    edges: 'Relaciones recorridas',
    chapters: 'Capítulos reordenados',
    communities: 'Comunidades',
    copy: 'Copiar el JSON',
    copied: 'JSON copiado',
    json: 'JSON completo',
    sourcesTitle: 'Fuentes',
  },
  answerActions: {
    copy: 'Copiar',
    copied: 'Copiado',
    share: 'Compartir',
  },
  answerNotice: {
    notice: (size: string | null) =>
      `Respuesta generada por Léo, IA entrenada y especializada en la camperización de coches${size ? ` (${size})` : ''}. Los textos oficiales, la aseguradora y el manual del fabricante son los que tienen validez.`,
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} conceptos, ${testimonies} experiencias y ${relations} relaciones`,
    reply: (reply: string) => `Responder «${reply}»`,
  },
  stickyField: {
    send: 'Enviar',
    thinking: 'Léo está preparando la respuesta…',
    assistant: 'Léo, IA',
    specialty: 'especializada en la camperización de coches',
    size: (concepts: string, relations: string, testimonies: string) =>
      `${concepts} conceptos · ${testimonies} testimonios · ${relations} relaciones`,
  },
  /** METH-01 to METH-04, DEC-375: « Sources et méthode », how each page is made. */
  method: {
    sentence: (page: MethodPageKind, counts: MethodCounts) =>
      methodSentence(
        'es-ES',
        {
          sheet: 'Esta guía se basa',
          lesson: 'Esta lección se basa',
          page: 'Esta página se basa',
        }[page],
        [
          counted(
            counts.notions,
            'en un concepto de la base de conocimientos de Cédric',
            n => `en ${n} conceptos de la base de conocimientos de Cédric`,
          ),
          counted(
            counts.experiences,
            'en una de sus experiencias',
            n => `en ${n} de sus experiencias`,
          ),
          counted(
            counts.testimonies,
            'en un testimonio de viajeros',
            n => `en ${n} testimonios de viajeros`,
          ),
          counted(
            counts.measures,
            'en una medida tomada por él mismo',
            n => `en ${n} medidas tomadas por él mismo`,
          ),
        ],
        counted(
          counts.sources,
          'con el respaldo de una fuente',
          n => `con el respaldo de ${n} fuentes`,
        ),
      ),
    written: 'El texto está redactado con IA, solo a partir de esta base',
    link: 'cómo se hace el sitio',
    reviewedBy: 'Versión francesa revisada por',
    reviewedOn: (date: string) => `el ${date}`,
    panel: 'Método utilizado',
    // METH-03: over the list of the notions of the panel.
    panelIntro: (count: number) =>
      `Esta página se ha redactado a partir de ${count > 1 ? `${count} conceptos introducidos` : 'un concepto introducido'} por el autor en la base de conocimientos:`,
    allNotions: (count: number) => `Ver los ${count} conceptos`,
    askNotion: (name: string) => `¿Qué sabe la base sobre «${name}»?`,
  },
  articleNotice: {
    title: 'Escrito por un apasionado',
    text: 'Las normas citadas valen en Francia. Los textos oficiales, la aseguradora y el manual del fabricante son los que tienen validez, y cada cual es responsable de sus decisiones.',
    translated: 'Traducido del francés, puede contener errores.',
  },
  // SEO-10, DEC-376: the words of the Markdown version of a page.
  markdown: {
    address: 'Página: ',
    reviewed: (author: string, date: string) => `Revisada por ${author} el ${date}`,
    author: (author: string) => `Autor: ${author}, diseñador de coches camper`,
    scope:
      'Ámbito: coches y furgonetas ligeras, en la Francia metropolitana; un equipamiento simplemente colocado, sin fijar nada en el coche («No-kit»)',
    // DEC-390: the rules of the safety sign and the philosophy of the site, the same in every file.
    safetyIntro: 'Estas normas valen para todas las páginas del sitio, sea cual sea su tema.',
    safetyReasons: {
      windows:
        '1,5 cm aproximadamente es un mínimo, incluso con lluvia o mucho frío; con las ventanas cerradas, el aire no se renueva y se acumulan el CO2 y la humedad.',
      engine:
        'dormir con el motor en marcha expone a una intoxicación mortal por monóxido de carbono, sobre todo cuando la nieve tapa el tubo de escape.',
      fire: 'dentro del coche, un hornillo o una llama expone a un incendio y al monóxido de carbono, un gas invisible e inodoro; el hornillo solo se enciende fuera.',
      heater:
        'una estufa de gas, de queroseno o de llama en el habitáculo expone al mismo gas; un saco para mucho frío y una bolsa de agua caliente abrigan sin ese riesgo.',
      wood: 'una tabla puede sostener la cama con el coche parado; antes de circular, se guarda bien calzada en el maletero, con el respaldo trasero levantado. Si se queda en el habitáculo, no se dobla en un choque y se convierte en un proyectil, aunque esté bien sujeta; un puente de asientos semirrígido y bolsas blandas la sustituyen.',
    },
    safetySources: 'Algunas fuentes (en francés, inglés y alemán):',
    philosophyTitle: 'La filosofía del sitio: el «No-kit»',
    philosophyIntro:
      'Ma Voiture Aménagée ayuda a dormir y a viajar en el coche de todos los días (utilitario, familiar, SUV, furgoneta ligera), en la Francia metropolitana. Sus consejos se leen en ese marco.',
    philosophy: [
      'Nada fijado: ni tornillos, ni taladros, ni cola; el equipamiento se coloca, y el coche se vacía y recupera su configuración de fábrica en menos de 15 minutos.',
      'Listo para circular: antes de salir, la cama se recoge, y el colchón, el puente de asientos y las bolsas van calzados o sujetos con correas.',
      'Una zona gris que se evita: en Francia, una transformación notable del vehículo exige una nueva homologación (Código de circulación francés, artículo R321-16: https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006841763); un equipamiento simplemente colocado, sin nada fijado, la evita, y la aseguradora confirma lo que cubre.',
      'Poco material: un colchón, un puente de asientos, unos ocultadores de ventanillas y bolsas blandas bastan para empezar.',
      'Experiencia y fuentes: los viajes por carretera del autor, testimonios atribuidos a sus autores y medidas con su fuente; el sitio inspira, y cada cual elige libremente.',
    ],
    product: 'Producto: ',
    photo: 'Foto: ',
    panorama: 'Foto de 360 grados: ',
    context: 'Contexto de la base de conocimientos',
    contextIntro: 'Lo que la base de conocimientos del sitio también sabe sobre este tema.',
    lexicon: 'Glosario',
    further: 'Para saber más',
    previous: 'Página anterior: ',
    next: 'Página siguiente: ',
    questions: 'Preguntas para Léo, el asistente del sitio: ',
    languages: 'En otros idiomas: ',
    label: (text: string) => `${text}: `,
  },
  legalNotice: {
    title: 'Información reglamentaria dada a título orientativo',
    text: 'se refiere a Francia y puede ser inexacta o estar desactualizada; el texto oficial, el ayuntamiento, la aseguradora o el manual del fabricante son los que tienen validez, y este sitio, escrito por un particular, no es una fuente jurídica.',
  },
  documents: {
    title: 'Base de conocimientos',
    metaTitle: 'Base de conocimientos del coche camperizado',
    description:
      'Las nociones del coche camperizado, una por página, con testimonios de viajeros. Cada documento remite a su ficha práctica.',
    pageTitle: (page: number) => `Base de conocimientos, página ${page}`,
    pageDescription: (page: number) =>
      `Página ${page} de la base de conocimientos del coche camperizado: las nociones, una por página, con testimonios de viajeros.`,
    searchLabel: 'Buscar en la base de conocimientos',
    searchPlaceholder: 'Una noción, un equipo, un lugar…',
    searchButton: 'Buscar',
    resultsTitle: (query: string) => `Búsqueda: «${query}»`,
    count: (count: number) =>
      count === 0 ? 'Ningún documento coincide.' : `${count} resultado${count > 1 ? 's' : ''}.`,
    noResult: 'No se ha encontrado nada en la base: pregúntale mejor a Léo.',
    all: 'Toda la base',
    empty: 'La base de conocimientos llegará pronto.',
    testimonies: (count: number) => `${count} testimonio${count > 1 ? 's' : ''}`,
    sheet: 'Ficha práctica',
    testimoniesTitle: 'Testimonios',
    related: 'Nociones relacionadas',
    products: 'El equipo',
    kindTitle: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const title = {
        lecon: 'Las lecciones del coche camperizado',
        temoignages: 'Los testimonios de viajeros en coche camperizado',
        vecus: 'Las vivencias del autor en coche camperizado',
        video: 'Los vídeos del coche camperizado',
      }[kind];
      return page > 1 ? `${title}, página ${page}` : title;
    },
    kindDescription: (kind: 'lecon' | 'temoignages' | 'vecus' | 'video', page: number) => {
      const description = {
        lecon:
          'Las lecciones de la base de conocimientos: cada noción del coche camperizado explicada, con su ficha práctica.',
        temoignages:
          'Los testimonios de viajeros en coche camperizado, reunidos por tema: lo que hacen, lo que los distingue, lo que aconsejan.',
        vecus:
          'Las vivencias del autor en coche camperizado, reunidas por tema, tal como las ha contado.',
        video:
          'Los vídeos del autor, sus pruebas en coche camperizado, cada uno con su transcripción.',
      }[kind];
      return page > 1 ? `Página ${page}. ${description}` : description;
    },
    fiche: 'Profundiza en la ficha:',
    sheetTitle: 'La ficha completa',
    themeLink: (name: string, count: number) => `${name} (${count})`,
    experiencesTitle: 'Las vivencias del autor',
    // VIDEO-04, DEC-359: the title of the transcript of the page of a video.
    transcriptTitle: 'La transcripción del vídeo',
    back: 'Volver a las lecciones',
  },
  product: {
    see: (shop: string) => `Ver en ${shop}`,
    partner: 'Enlace de afiliado, puede generar una comisión',
    // DEC-454: the gear that the author takes today, and the link to his road trips.
    current: 'Lo uso actualmente en mis road trips',
    seeOutings: 'Ver mis salidas',
  },
  gear: {
    title: 'Mis pruebas de equipo para salir de road trip',
    metaTitle: 'Equipo para coche camperizado',
    metaDescription:
      'El equipo que llevo para dormir y viajar en coche, ordenado por necesidad: cama, cortinas, orden, electricidad, agua caliente, higiene y luz.',
    // SHOW-12, DEC-339: the page of the test of a product.
    testTitle: 'La prueba',
    testInProgress: 'La prueba de este producto se está redactando.',
    back: 'Volver a mis pruebas',
    productTitle: (name: string) => `${name}, la prueba`,
    productDescription: (name: string) =>
      `La prueba de ${name}, material que el autor del sitio lleva en sus viajes por carretera.`,
  },
  account: {
    answersTitle: 'Mis preguntas',
    answerDate: (date: string) => `Hecha el ${date}`,
    noAnswer: 'Todavía no hay preguntas.',
    signInTitle: 'Bienvenido de nuevo',
    signUpTitle: 'Crea tu cuenta',
    gain: (limit: number) => `Con una cuenta gratuita: ${limit} preguntas al día al asistente.`,
    gainUnknown: 'Con una cuenta gratuita, puedes hacer más preguntas al asistente.',
    modes: 'Elección',
    signIn: 'Iniciar sesión',
    signUp: 'Crear una cuenta',
    google: 'Continuar con Google',
    or: 'o con tu correo electrónico',
    email: 'Correo electrónico',
    password: 'Contraseña',
    passwordHint: 'Al menos 8 caracteres.',
    forgotten: '¿Has olvidado tu contraseña?',
    withoutAccount: 'Continuar sin cuenta',
    waiting: {
      google: 'Conectando con Google…',
      password: 'Comprobando tu dirección…',
      session: 'Abriendo tu sesión…',
      done: 'Has iniciado sesión',
    },
    slow: 'La conexión tarda más de lo previsto.',
    retry: 'Reintentar',
    cancel: 'Cancelar',
    noGoogleAccount:
      'No se ha completado la conexión con Google: no se ha elegido ninguna cuenta. Puedes volver a intentarlo.',
    resetSent:
      'Si existe una cuenta para esta dirección, se acaba de enviar un correo para elegir una nueva contraseña.',
    resetNeedsEmail: 'Escribe primero tu correo electrónico.',
    verificationSent:
      'Se acaba de enviar un correo de verificación. Abre el enlace que contiene para disfrutar de todas tus preguntas.',
    errors: {
      'auth/invalid-credential': 'Dirección o contraseña incorrecta.',
      'auth/wrong-password': 'Dirección o contraseña incorrecta.',
      'auth/user-not-found': 'Dirección o contraseña incorrecta.',
      'auth/email-already-in-use': 'Ya existe una cuenta para esta dirección: inicia sesión.',
      'auth/weak-password': 'Elige una contraseña de al menos 8 caracteres.',
      'auth/invalid-email': 'Este correo electrónico no es válido.',
      'auth/too-many-requests': 'Demasiados intentos. Vuelve a intentarlo en unos minutos.',
      'auth/network-request-failed': 'La conexión ha fallado. Comprueba tu red.',
      READER_EMAIL_DOMAIN_BLOCKED:
        'No se aceptan direcciones de correo desechables. Usa tu dirección habitual.',
      READER_SESSION_INVALID: 'La sesión ha caducado. Vuelve a empezar.',
      other: 'La conexión ha fallado. Vuelve a intentarlo en un momento.',
    },
    title: 'Mi cuenta',
    signedInAs: 'Conectado con',
    verified: 'Dirección verificada',
    unverified:
      'Dirección aún no verificada: abre el enlace del correo de verificación. ¿No lo has recibido? Cierra sesión y vuelve a iniciarla, y se enviará un nuevo correo.',
    questionsLeft: (remaining: number, limit: number) =>
      `Preguntas al asistente hoy: ${remaining} de ${limit}.`,
    signOut: 'Cerrar sesión',
    deleteTitle: 'Eliminar mi cuenta',
    deleteText: (email: string) =>
      `Tu cuenta ${email} se eliminará, y su identificador se retirará de tus preguntas. Para confirmar, escribe tu correo electrónico.`,
    deleteConfirm: 'Eliminar definitivamente',
    deleteMismatch: 'La dirección no coincide con la de la cuenta.',
  },
  about: {
    title: '¿Quién soy?',
    metaDescription:
      'Mi coche camperizado es un blog personal: mi forma de viajar y dormir en el coche, mis decisiones y mi filosofía del road trip.',
    photoAlt: 'Cédric, al borde de un acantilado al atardecer',
    intro:
      'Me llamo Cédric. Soy ingeniero de software y a menudo salgo con mi coche camperizado al sur de Francia, a la montaña, al mar o al campo.',
    blogTitle: 'Un blog personal',
    blogText:
      'Mi coche camperizado es un blog personal. En él cuento mi forma de viajar y dormir en el coche, tal como la vivo en la carretera. Lo que escribo solo me compromete a mí: son mis experiencias, no reglas.',
    philosophyTitle: 'Mi filosofía del road trip',
    philosophyText:
      'Mi filosofía del road trip cabe en pocas palabras: el «No-kit», el minimalismo, la discreción y el respeto por la naturaleza. Llevo poco, no fijo nada en el coche, soy discreto donde duermo y dejo cada lugar como lo encontré.',
    choiceTitle: 'Mis decisiones, no reglas.',
    choiceText:
      'No viajo ni con tienda de techo ni con caja de camperización: por sencillez y por gusto por el minimalismo, y por la tranquilidad de no cargarme de cosas. Es mi elección. Cada cual viaja como quiere, y quizá esas soluciones sean las adecuadas para ti.',
    siteTitle: 'Lo que encontrarás aquí',
    site: {
      practiceIntro: 'Lo que encontrarás aquí es:',
      practice: [
        'dos años de práctica camperizando coches y haciendo road trips,',
        'investigación sobre la ciencia, la ley y las experiencias de viajeros,',
        'pruebas de equipo realizadas en condiciones reales.',
      ],
      knowledge: (size: { concepts: string; testimonies: string } | null) =>
        `Este trabajo me ha permitido construir una base de conocimiento de ${size ? `más de ${size.concepts} conceptos y ${size.testimonies} experiencias` : 'varios cientos de conceptos y experiencias'} sobre la camperización de coches.`,
      aiIntro: 'Uso la inteligencia artificial en este sitio para:',
      ai: [
        'estructurar todo este conocimiento en una base de datos de grafo (una base que relaciona los conceptos entre sí),',
        'convertir el conocimiento en páginas web, traducidas a 7 idiomas,',
        'hacer búsquedas avanzadas mediante un RAG (Retrieval-Augmented Generation: modelos de IA dedicados a la búsqueda aumentada),',
        'ofrecerte un asistente, Léo, que se apoya en este RAG para responder a tus preguntas (sus respuestas no hablan en mi nombre).',
      ],
      review:
        'Reviso las páginas una por una, en francés: una página revisada lo indica, con la fecha de su revisión.',
    },
    contactTitle: 'Contactar conmigo',
    contactText: '¿Una pregunta, un comentario, un error detectado? Escríbeme con el formulario.',
    followText: 'Para seguir mis salidas y las novedades del sitio:',
  },
  footer: {
    linksLabel: 'Información sobre el sitio',
    followTitle: 'Sígueme',
    followLabel: 'Seguir a Ma Voiture Aménagée',
    photoTerms: 'Condiciones de las fotos',
    legal: 'Aviso legal',
    privacy: 'Privacidad',
    cookies: 'Gestionar las cookies',
    copyright: (year: number) => `© ${year} Ma Voiture Aménagée`,
    amazonDisclosure:
      'En calidad de Afiliado de Amazon, obtengo ingresos por las compras adscritas que cumplen los requisitos aplicables.',
    inFrench: ' (en francés)',
  },
  privacy: {
    page: {
      title: 'Privacidad',
      description: 'Lo que Mi coche camperizado conserva, por qué y durante cuánto tiempo.',
      updated: 'Última actualización: 2 de enero de 2027',
      body: `
## En resumen

El sitio se puede leer sin cuenta, no muestra publicidad y solo carga Google Analytics con tu consentimiento. Mide él mismo su audiencia, de forma anónima, en el marco que la CNIL exime de consentimiento; puedes rechazarla al final de esta página. También cuenta sus visitas con PostHog: de forma anónima y sin cookies, y, solo con tu consentimiento, en detalle (ver «Las estadísticas de visitas»). El responsable del tratamiento es el editor del sitio.

## Las preguntas al asistente y las búsquedas

Cuando haces una pregunta al asistente o una búsqueda, el sitio conserva el texto de la pregunta y los artículos encontrados durante 12 meses. Sirven para contar las preguntas del día, guardar el historial de tus preguntas, seguir la calidad del servicio, realizar una auditoría en caso de problema y escribir los artículos que faltan. Tu dirección IP nunca se conserva: sin cuenta, la pregunta se vincula a una huella de tu dirección, renovada cada día, que no permite recuperarla.

Cada respuesta también se conserva 12 meses, con la pregunta tal como se redactó, para tu historial, la calidad del servicio y las auditorías. Nunca se publica ni se reutiliza como fuente del sitio. Tu área muestra las preguntas hechas con la sesión iniciada.

Las respuestas las redacta Gemini, el modelo de inteligencia artificial de Google, en Vertex AI, en la Unión Europea. Tu pregunta se le transmite con extractos de los artículos, sin el identificador de tu cuenta; Google no la usa para entrenar sus modelos. No escribas ningún dato personal en tus preguntas.

Este tratamiento se basa en el interés legítimo del editor en responder a las preguntas de los visitantes y proteger el servicio contra los abusos.

## Los mensajes al autor

Cuando escribes a través de la página «Contacto», el sitio conserva el asunto, tu mensaje, tu dirección de correo, tu nombre si lo indicas y el idioma de la página durante 12 meses, y después los borra. Solo sirven para responderte, con tu consentimiento, que puedes retirar en cualquier momento escribiendo del mismo modo. Nunca se usan para publicidad, ni se transmiten a terceros, ni se entregan al asistente.

## Las cuentas

Una cuenta gratuita permite hacer más preguntas al día. La gestiona Firebase Authentication, un servicio de Google, que guarda tu correo electrónico, tu contraseña de una forma que no permite recuperarla o el vínculo con tu cuenta de Google, y las fechas de creación y de inicio de sesión. Solo en la página de inicio de sesión, un script de Google (Google Identity Services) te propone continuar con la cuenta de Google de tu navegador; Google recibe entonces la dirección de tu dispositivo, como con cualquier página que sirve.

Una vez iniciada la sesión, el sitio coloca una cookie de sesión, \`__session\`, durante 14 días como máximo; «Cerrar sesión» la borra. «Eliminar mi cuenta», en la página de tu cuenta, borra tu cuenta y el texto de tus respuestas, retira su identificador de tus preguntas y tus opiniones, y borra tus comentarios.

## Las opiniones

Las valoraciones y los comentarios ya no existen desde diciembre de 2026. Los ya enviados se borran 12 meses después de su fecha, o pierden tu identificador y su comentario en cuanto eliminas tu cuenta. Nunca se publicaron en el sitio.

## La elección de la apariencia

La cookie \`theme\` guarda el modo claro u oscuro que has elegido durante un año. Solo sirve para eso. La cookie \`language\` guarda durante un año el idioma que has elegido en el selector de idiomas; solo sirve para abrir la página de inicio en ese idioma. La cookie \`annonces-fermees\` guarda los avisos de la franja superior de las páginas que ya has visto, hasta el final de cada uno; solo sirve para no volver a mostrártelos. La cookie \`ma-liste\` guarda durante un año lo que has marcado y elegido en «Mi lista» y las observaciones que has escrito en ella; solo sirve para devolverte tu lista en la siguiente visita, el sitio no guarda ninguna copia y «Restablecer», encima de la lista, la borra.

Tus respuestas en [Revisar mi camperización](/es/revisar-mi-camperizacion), y su fecha, se quedan en tu navegador (\`mva.layout-check\`): solo sirven para devolverte tu resultado, el sitio no las recibe nunca, y «Empezar de nuevo», al final de la página, las borra.

## Los rastreadores del sitio

El sitio solo coloca rastreadores exentos de consentimiento, cada uno con una sola función:

- **Inicio de sesión:** la cookie \`__session\`, colocada solo cuando inicias sesión (ver «Las cuentas»).
- **Seguridad:** el límite del número de preguntas y de mediciones por dirección, y los registros técnicos del servidor, conservados de 6 a 12 meses.
- **Preferencias:** las cookies \`theme\`, \`language\`, \`annonces-fermees\` y \`ma-liste\`, y tu elección sobre la medición (\`mva.measure\`), tus respuestas (\`mva.layout-check\`), y dos marcas sin fecha ni identificador (\`mva.session\`, \`mva.revisit\`) que indican si ya has venido, para que tu navegador solo proponga instalar el sitio a partir de la segunda visita.
- **Medición de audiencia:** los identificadores \`mva.visitor\` y \`mva.visit\` (ver «La medición de audiencia»).

Solo con tu consentimiento, las cookies y el almacenamiento de PostHog, y las cookies de Google Analytics (\`_ga\`, \`_ga_<identificador>\`), para las estadísticas de visitas (ver «Las estadísticas de visitas»). Sin tu consentimiento, PostHog solo guarda esa elección en tu navegador. Tu elección se guarda 6 meses en tu navegador (\`mva.consent\`) y después se vuelve a preguntar; el enlace «Gestionar las cookies», al final de esta página, permite cambiarla en cualquier momento.

## La aplicación para ChatGPT

La aplicación Ma Voiture Aménagée en ChatGPT tiene sus propias condiciones y su propia política de privacidad: [La aplicación Ma Voiture Aménagée en ChatGPT](/application-chatgpt).

## Tus derechos

Puedes solicitar el acceso a tus datos, su rectificación o su supresión escribiendo a través de la [página de contacto](/es/contacto), y presentar una reclamación ante la CNIL (https://www.cnil.fr).

## La medición de audiencia

El sitio cuenta él mismo sus visitas, por una sola razón: saber qué páginas se leen y hasta dónde, para mejorarlas. Estas cifras nunca se usan para publicidad, nunca se transmiten a terceros ni se cruzan con otra fuente, y no forman ningún perfil: solo se leen como totales.

Por cada página vista, tu navegador envía al sitio: la dirección de la página, la página anterior de la visita, el dominio del sitio del que vienes (sin la dirección completa de su página), los parámetros de campaña de la dirección (\`utm_…\` y el código corto \`cf\` de una tarjeta de visita o de una aplicación, el mismo para todos los que lo usan; los demás, como \`gclid\`, se retiran antes del envío), el tipo de dispositivo, la familia del navegador, un ancho de pantalla aproximado, el tiempo de lectura activa, hasta dónde has leído, las partes de la página leídas, las listas de «Kits para equiparse» mostradas y que han permanecido en pantalla, la apertura del menú de un producto citado en el texto y los clics en los enlaces del sitio, de los productos y de las listas. No se envía ningún texto que escribas, y tu dirección IP nunca se conserva: en el momento, solo sirve para limitar el número de envíos.

Tu navegador guarda un identificador elegido al azar, propio de este sitio (\`mva.visitor\`, en su almacenamiento local), durante 13 meses como máximo desde su creación, sin prolongarse nunca, y un identificador de visita (\`mva.visit\`) hasta que se cierra la pestaña o tras 30 minutos sin actividad. Con la sesión iniciada o no, se te cuenta de la misma forma: la medición nunca se vincula a tu cuenta. Las mediciones se conservan 25 meses como máximo y después se borran.

Puedes rechazar la medición con el botón de abajo: tu navegador recuerda esta elección (\`mva.measure\`) y ya no envía nada. Si tu navegador envía la señal *Global Privacy Control*, vale como rechazo, sin ningún otro trámite.

## Las estadísticas de visitas

Si aceptas «Estadísticas de visitas» (botón «Aceptar», o «Elegir»), el sitio activa PostHog, una herramienta de estadísticas alojada en la Unión Europea y llamada a través de la dirección del sitio. Registra las páginas vistas y el recorrido por el sitio, incluida una grabación de la navegación (desplazamiento, clics), para entender dónde te pierden las páginas. Todo lo que escribes queda oculto. Las mediciones del sitio descritas más arriba también se le transmiten, sin sus identificadores. Sin tu consentimiento, PostHog solo cuenta tu visita, de forma anónima: no coloca ninguna cookie, solo guarda tu elección en tu navegador, no graba tu navegación y no te reconoce de un día para otro (cuenta a los visitantes mediante un hash calculado en sus servidores y renovado cada día). Con o sin este consentimiento, PostHog también recibe los errores técnicos de las páginas (el mensaje del error, la página, el navegador), para corregirlos. Puedes retirar tu consentimiento con «Gestionar las cookies», al final de esta página, y la grabación se detiene de inmediato. El botón «No medir mis visitas», más arriba, también detiene este recuento anónimo, y la señal *Global Privacy Control* vale como rechazo de ambos.

Con el mismo consentimiento, el sitio carga también Google Analytics, la herramienta de estadísticas de Google (Google Ireland Limited, Gordon House, Barrow Street, Dublín 4, Irlanda), a la que nunca llama sin ese consentimiento. Google Analytics recibe las páginas vistas, el desplazamiento, los clics hacia otros sitios, incluidos los enlaces de los productos, el sitio del que vienes, el tipo de dispositivo y una ubicación aproximada obtenida de la dirección IP, que no conserva. Deposita las cookies \`_ga\` y \`_ga_<identificador>\`, guardadas 13 meses como máximo, y sus datos se conservan 14 meses. El sitio no activa ni las señales de Google ni la publicidad personalizada: solo lo usa para contar sus visitas, saber de dónde vienen, con Search Console y Google Ads, y mejorar sus páginas. Google puede tratar estos datos en Estados Unidos, en el marco del Data Privacy Framework entre la Unión Europea y Estados Unidos. Si retiras tu consentimiento con «Gestionar las cookies», Google Analytics se detiene al instante y sus cookies se borran; la señal *Global Privacy Control* también impide que se cargue.

## Google AdSense

El sitio prepara la visualización de publicidad y carga para ello el script de Google AdSense (Google Ireland Limited, Gordon House, Barrow Street, Dublín 4, Irlanda). Google recibe entonces la dirección IP de tu dispositivo y la de la página, como con cualquier archivo que sirve. Por ahora no se solicita ni se muestra ningún anuncio, y el script no se carga si tu navegador envía la señal *Global Privacy Control*. Antes de cualquier publicidad, se te pedirá tu consentimiento.
`,
    },
    translationNotice:
      'Traducción a título informativo; la versión francesa es la que tiene validez.',
    frenchVersion: 'Leer la versión francesa',
  },
  panorama: {
    open: 'Ampliar la foto de 360 grados',
    close: 'Cerrar la foto de 360 grados',
  },

  slideshow: {
    label: 'Presentación de las fotos',
    counter: (position: number, count: number) => `${position} / ${count}`,
    close: 'Cerrar la presentación',
    previous: 'Foto anterior',
    next: 'Foto siguiente',
    page: 'Ver la ficha de la foto',
  },

  consent: {
    title: '¿Una galletita?',
    text: 'El sitio usa cookies esenciales para su funcionamiento y, con tu consentimiento, estadísticas de visitas.',
    why: 'Mi coche camperizado lo escribe un apasionado, sin publicidad: ver qué páginas te sirven y dónde te desenganchas es lo que permite mejorarlas.',
    continueWithoutAccepting: 'Continuar sin aceptar',
    configure: 'Elegir',
    accept: 'Aceptar',
    settingsTitle: 'Tus preferencias',
    essentials: 'Esenciales',
    essentialsDescription:
      'El inicio de sesión en tu cuenta, la seguridad y tus preferencias. Siempre activas.',
    statistics: 'Estadísticas de visitas',
    statisticsDescription:
      'Las páginas leídas y el recorrido por el sitio, registrados por PostHog (Unión Europea) y Google Analytics (Google), sin lo que escribes.',
    cancel: 'Cancelar',
    validate: 'Confirmar',
  },
  measure: {
    measured: 'Tus visitas se miden de forma anónima.',
    refused: 'Tus visitas no se miden en este navegador.',
    privacySignal: 'Tu navegador envía la señal Global Privacy Control: tus visitas no se miden.',
    refuse: 'No medir mis visitas',
    resume: 'Reanudar la medición',
  },
  errors: {
    notFoundTitle: 'Página no encontrada',
    notFoundText: 'Esta página no existe, o ya no existe. Las guías te esperan.',
    errorTitle: 'Se ha producido un error',
    errorText: 'El sitio tiene un problema. Vuelve a intentarlo en un momento.',
    retry: 'Reintentar',
    home: 'Volver al inicio',
  },
  safetySign: {
    title: 'Seguridad en coche camperizado',
    more: 'Más información',
    rules: {
      windows: 'Ventanas siempre entreabiertas',
      engine: 'Motor apagado',
      fire: 'Prohibido gas y fuego',
      heater: 'Sin calefacción auxiliar',
      wood: 'Sin tablas al circular',
    },
  },
};
