/** The texts of the pages of the author (AUTH-01, DEC-380), in Spanish. */
import type { AuthorMessages } from './author.fr';

export const authorMessages: AuthorMessages = {
  navigation: {
    label: 'Páginas del autor',
    about: 'Mi trayectoria',
    architect: 'Arquitecto de IA',
    services: 'Servicios',
    partners: 'Trabajar juntos',
    contact: 'Contacto',
  },
  architect: {
    title: 'Arquitecto de IA',
    metaDescription:
      'Arquitecto de software, he diseñado la IA de este sitio: grafo de conocimiento, RAG, asistente con reglas estrictas y servidor MCP. Caso práctico y CV.',
    intro:
      'Soy arquitecto de software desde hace diez años. Este sitio es también mi proyecto de inteligencia artificial: lo he diseñado de principio a fin, y así funciona.',
    figures: ({ concepts, relations }) =>
      `Hoy el grafo cuenta con más de ${concepts} conceptos y ${relations} relaciones.`,
    linkedin: 'Mi perfil de LinkedIn',
    sections: [
      {
        title: 'El problema que había que resolver',
        paragraphs: [
          'Un asistente generalista responde con total seguridad, incluso cuando no sabe. Cuando se duerme en el coche, un error puede ser peligroso: un hornillo encendido en el habitáculo, las ventanillas cerradas toda la noche. Hacía falta, por tanto, un asistente que se apoye en conocimientos verificados y que diga lo que no sabe.',
        ],
      },
      {
        title: 'Lo que he construido',
        items: [
          'Un grafo de conocimiento: cada concepto tiene su ficha, enlazada con las demás, con las fuentes de sus datos. Una ontología (la lista de los tipos de ficha y de los enlaces permitidos) lo controla antes de cualquier envío.',
          'Una búsqueda aumentada (RAG): la pregunta encuentra los conceptos más cercanos, sigue sus enlaces en el grafo y después dos modelos especializados ordenan los resultados.',
          'Un asistente sujeto a reglas estrictas: Léo redacta a partir de estos resultados, según normas de seguridad, de derecho y de protección de datos. Las advertencias las añade el código, no el modelo.',
          'Un sitio en ocho idiomas: un modelo traduce, otro revisa y unos controles automáticos verifican cada página.',
          'Un servidor MCP: otros asistentes, como ChatGPT, pueden consultar la base.',
          'Una medición de audiencia propia y anónima.',
        ],
      },
      {
        title: 'Mis decisiones',
        items: [
          'Lo que debe ser seguro está escrito en el código y probado; el modelo solo redacta.',
          'Una pregunta sin respuesta queda anotada: muestra lo que le falta a la base.',
          'Pocos componentes: Next.js, funciones de Google Cloud y Firestore, sin servidores que mantener.',
          'Desarrollo con agentes de IA, como Claude Code, a los que guío con especificaciones, reglas escritas y pruebas.',
        ],
      },
      {
        title: 'Experiencia',
        items: [
          'Desde 2018, arquitecto de software Java, especialista en API, en Airbus: creación de la aplicación web que gestiona las API de la plataforma (catálogo, configuraciones, revisiones de seguridad, despliegues, supervisión, permisos de acceso) y después su mantenimiento. Responsable técnico de un equipo de 3 a 7 desarrolladores, en Francia y en la India.',
          '2016-2017, responsable técnico Java en la banca: puesta en marcha de una solución internacional, protegida con la ayuda de expertos internos y externos. Jefe de un equipo backend de 5 personas.',
          '2015-2016, responsable técnico Java en el sector espacial: arquitectura de un software que modela las cargas útiles de los satélites de telecomunicaciones. Jefe de un equipo europeo de 4 personas.',
          '2011-2012, responsable de un soporte informático y arquitecto de software en telecomunicaciones: soporte a las filiales europeas, en inglés, y dirección de proyectos Java con 2 a 4 personas.',
          'Desde 2025, arquitecto de software TypeScript e IA en mis propios proyectos, entre ellos este sitio.',
          '2012-2018, teniente de la reserva operativa de la Gendarmerie francesa: dirección de unos cincuenta reservistas en grandes eventos.',
          '2011, jefe de proyecto técnico de ARES, premiado por la Dirección General de la Gendarmerie francesa.',
        ],
      },
      {
        title: 'Competencias',
        items: [
          'Lenguajes: Java, TypeScript, JavaScript, SQL, HTML.',
          'Frameworks: Spring Boot, Spring Cloud, NestJS, Next.js, React.',
          'IA: GraphRAG, embeddings y reranking, Gemini, Claude, servidores MCP, modelos locales.',
          'Herramientas: Google Cloud, Firebase, AWS, Docker, PostgreSQL, Git, Jenkins, SonarQube, Artifactory.',
        ],
      },
      {
        title: 'Formación',
        items: [
          '2007: título de ingeniero en informática por 3iL, especialidad en seguridad informática (segundo de mi promoción).',
          '2004: licence professionnelle (grado profesional) en desarrollo de Internet e intranet (segundo de mi promoción).',
          '2003: DUT de informática (diploma universitario técnico de dos años) (primero de mi promoción).',
        ],
      },
    ],
    button: 'Contactar conmigo para un puesto',
  },
  services: {
    title: 'Servicios',
    metaDescription:
      'Una respuesta personal a tus preguntas sobre el coche camperizado y salidas entre viajeros a partir de 2027. Todo es gratis.',
    intro: 'El sitio no vende nada: lo que ofrezco aquí es gratis y lo hago por pasión.',
    sections: [
      {
        title: 'Responder a tus preguntas',
        paragraphs: [
          '¿Dudas entre dos formas de dormir o tu coche no aparece en las fichas? Si el sitio y Léo no bastan, escríbeme: te respondo por correo electrónico.',
          'Comparto mi experiencia. Para el seguro, la normativa o la seguridad de tu vehículo, prevalece lo que digan tu aseguradora y el manual del fabricante.',
        ],
      },
      {
        title: 'Viajar juntos',
        paragraphs: [
          'A partir de principios de 2027, organizaré salidas gratuitas con la aplicación Frimake. Cada cual viaja en su propio vehículo y sigue siendo responsable de sí mismo.',
          'Para que te avise de la próxima salida, escríbeme eligiendo el asunto «Las salidas».',
        ],
      },
    ],
    button: 'Escribirme',
  },
  partners: {
    title: 'Trabajar juntos',
    metaDescription:
      'Marcas y fabricantes: lo que «Mi coche camperizado» puede aportarte, pruebas en condiciones reales y un sitio en ocho idiomas.',
    intro:
      '¿Fabricas o vendes material útil para dormir y viajar en coche? Esto es lo que el sitio puede aportar a tu marca.',
    audience: visits =>
      `El sitio recibe más de ${visits} visitas al mes, al ritmo de los últimos 7 días registrados, según su propia medición de audiencia.`,
    sections: [
      {
        title: 'Lo que el sitio te aporta',
        items: [
          'Lectores que preparan una compra: buscan cómo dormir, cocinar o iluminarse en su coche.',
          'Fichas prácticas, fichas por modelo de coche y road trips, en ocho idiomas.',
          'Un conocimiento detallado de las necesidades, obtenido de las preguntas que los lectores hacen al asistente del sitio, sin ningún dato personal.',
        ],
      },
      {
        title: 'Lo que podemos hacer',
        items: [
          'Una prueba de tu producto en condiciones reales, en un road trip, con mis propias fotos.',
          'Un lugar en las fichas donde tu producto responde de verdad a lo que necesita el lector.',
          'Un vídeo o un Short que lo muestre en uso.',
        ],
      },
      {
        title: 'Mi forma de trabajar',
        paragraphs: [
          'Solo presento material que uso o que he probado, con sus puntos fuertes y sus límites. La colaboración siempre se indica al lector: eso es lo que da valor a una recomendación.',
        ],
      },
    ],
    button: 'Proponer una colaboración',
  },
  contact: {
    title: 'Contacto',
    metaDescription:
      'Escribir a Cédric: una pregunta sobre tu coche camperizado, una oferta de empleo, una colaboración o las próximas salidas.',
    intro:
      'Leo todos los mensajes y te respondo por correo electrónico. Respondo en francés o en inglés.',
    subjectLabel: 'Asunto',
    subjects: {
      project: 'Una pregunta sobre mi proyecto',
      hiring: 'Oferta de empleo',
      partnership: 'Colaboración',
      trips: 'Las salidas',
      other: 'Otro',
    },
    nameLabel: 'Nombre (opcional)',
    emailLabel: 'Tu dirección de correo',
    messageLabel: 'Tu mensaje',
    messageHelper: 'Entre 10 y 5000 caracteres.',
    consent: 'Acepto que mi dirección y mi mensaje se conserven 12 meses, solo para responderme.',
    requiredNote: '* Campos obligatorios',
    submit: 'Enviar',
    sending: 'Enviando…',
    sent: 'Gracias, tu mensaje se ha enviado.',
    invalid: 'Comprueba tu dirección de correo y escribe un mensaje de al menos 10 caracteres.',
    rateLimited:
      'Has enviado varios mensajes hace poco. Vuelve a intentarlo dentro de unos minutos.',
    error: 'El envío ha fallado por ahora. Vuelve a intentarlo dentro de unos minutos.',
  },
  sheetLine: {
    question: '¿No has encontrado tu respuesta?',
    leo: 'Pregúntale a Léo',
    or: ' o',
    write: 'escríbeme',
  },
  writeToAuthor: 'Escribir a Cédric',
};
