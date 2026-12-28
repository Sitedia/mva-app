/**
 * The texts of « Vérifier mon aménagement » (CHECK-01, DEC-418), in Spanish, in the shape of the French ones.
 */
import type { LayoutCheckMessages } from './layout-check.fr';

export const layoutCheckMessages: LayoutCheckMessages = {
  title: 'Revisar mi camperización',
  metaTitle: 'Revisar la camperización de mi coche',
  description:
    'Cama, almacenaje, peso, aire, calefacción, electricidad: responde a unas preguntas y ve qué corregir en tu coche camperizado.',
  intro:
    'Una pregunta cada vez, sobre tu coche camperizado. Al final ves qué hay que corregir, qué hay que comprobar y qué está ya bien hecho.',
  shortNotice: 'Este resultado es una ayuda: el manual del fabricante y la ley prevalecen siempre.',
  notice:
    'Este resultado es una ayuda, elaborada a partir de tus respuestas. No sustituye ni al manual del fabricante ni a la ley, y no compromete ni a las fuerzas del orden, ni al centro de inspección técnica, ni a tu aseguradora. En caso de duda, pregúntales antes de salir.',
  memory: 'Tus respuestas se quedan en este navegador: el sitio no las recibe nunca.',
  car: '¿Tu coche tiene algo de esto? Si no, empieza directamente.',
  start: 'Empezar',
  position: (rank, count) => `Pregunta ${rank} de ${count}`,
  severalChoices: 'Puedes elegir varias respuestas',
  previous: 'Anterior',
  next: 'Siguiente',
  later: 'Continuar, lo corregiré más tarde',
  lesson: 'Leer la lección',
  severities: { danger: 'Peligro', important: 'Importante', notice: 'Conviene saberlo' },
  insteadLabel: 'En su lugar:',
  resultTitle: 'Tu resultado',
  answeredOn: date => `Según tus respuestas del ${date}.`,
  toFix: 'Puntos por corregir',
  nothingToFix: 'Ningún punto por corregir según tus respuestas.',
  toCheck: 'Por comprobar',
  toCheckHelp: 'Mira estos puntos en tu coche y en su manual, y vuelve a responder a la pregunta.',
  done: 'Ya bien hecho',
  review: 'Volver a la pregunta',
  gearList: 'Preparar mi lista',
  erase: 'Borrar mis respuestas',
  questions: {
    sleepers: '¿Quién duerme en el coche?',
    'air-for-three': 'Si sois tres o más, ¿cómo entra el aire por la noche?',
    'bed-on-the-road': 'Para circular, ¿qué pasa con la cama?',
    'heavy-loads': '¿Qué sujeta las cargas pesadas (batería, agua, nevera)?',
    overhead: '¿Qué hay por encima de las cabezas?',
    bench: '¿El asiento trasero y los cinturones?',
    'front-seats': '¿Los asientos delanteros?',
    belts: 'En marcha, ¿cada uno tiene su asiento y su cinturón?',
    bulkhead: 'Furgoneta: ¿la mampara detrás de los asientos?',
    weight: '¿Dónde está el peso?',
    view: 'Al volante, ¿qué ves?',
    'outside-load': 'Portabicicletas o cofre exterior: ¿qué tapa?',
    cooking: '¿Dónde cocinas?',
    warmth: '¿Cómo te abrigas por la noche?',
    air: 'Por la noche, ¿cómo se renueva el aire?',
    carried: '¿Qué llevas en el habitáculo?',
    power: '¿De dónde viene la electricidad?',
    bodywork: '¿La carrocería, los papeles y las puertas?',
  },
  choices: {
    van: 'Una mampara de origen detrás de los asientos: es una furgoneta',
    rack: 'Un portabicicletas o un cofre exterior',
    unsure: 'No lo sé',
    'one-adult': 'Un adulto',
    'two-adults': 'Dos adultos',
    'adults-and-child': 'Adultos y un niño',
    'three-or-more': 'Tres personas o más',
    I1: 'Un niño solo',
    'wide-openings': 'Varias aberturas, más grandes',
    E9: 'Como si fuéramos dos',
    'mattress-stowed': 'Colchón o espuma, recogido',
    'board-stowed':
      'Tabla, somier o cajón, desmontado y encajado en el maletero, con el asiento trasero levantado',
    A1: 'Tabla o somier que se queda puesto',
    A2: 'Cajón o cama que se queda montado',
    straps: 'Correas en los puntos de amarre',
    'nothing-heavy': 'Nada pesado a bordo',
    A3: 'Gomas, pulpos o cuerda',
    A5: 'Nada',
    'nothing-rigid': 'Nada rígido',
    A4: 'Un estante, una mesa o una tabla',
    'bench-original': 'De origen, en su sitio',
    'seats-removed': 'Asientos retirados como prevé el manual',
    B1: 'Desmontados sin que lo prevea el manual',
    B3: 'Mueble o cama fijado a sus anclajes',
    'front-original': 'De origen, sin nada delante de los airbags',
    B5: 'Asiento desmontado',
    B7: 'Funda o accesorio sobre un airbag',
    B9: 'Hebilla metálica en el reposacabezas',
    'belt-for-all': 'Sí, silla infantil incluida',
    B10: 'No',
    I2: 'Ya no hay sitio para la silla infantil',
    'bulkhead-in-place': 'En su sitio',
    B4: 'Retirada',
    'weight-low': 'Abajo, repartido, por debajo del peso máximo del permiso de circulación',
    C1: 'En alto',
    C4: 'Techo cargado por encima de lo que indica el manual',
    C2: 'En un solo lado',
    C3: 'Muy atrás',
    C5: 'Por encima del peso máximo',
    'view-clear': 'Todo',
    'view-mirrors':
      'La parte trasera está tapada, pero los dos retrovisores exteriores están despejados',
    D1: 'Parabrisas o ventanillas delanteras tintados',
    D2: 'Parte trasera tapada, sin esos retrovisores',
    D3: 'Oscurecedor que no se quita',
    D4: 'Un objeto estorba el volante, los pedales o la palanca',
    'load-hides-nothing': 'Nada, y no sobresale',
    D6: 'La matrícula o las luces',
    D7: 'Sobresale más de lo permitido',
    outside: 'Fuera',
    'cold-meals': 'Comidas frías',
    electric: 'Aparato eléctrico adecuado',
    E1: 'Hornillo dentro del habitáculo',
    E2: 'Hornillo bajo el portón o en un mueble de madera',
    bedding: 'Saco de dormir, mantas',
    'fitted-heater': 'Calefacción estacionaria instalada por un profesional',
    E3: 'Llama o estufa',
    E4: 'Motor en marcha',
    E5: 'Calefacción de combustible instalada por ti',
    F5: 'Manta eléctrica',
    'windows-ajar': 'Ventanillas entreabiertas',
    'roof-open': 'Techo solar abierto toda la noche',
    E8: 'Todo está cerrado, o los oscurecedores tapan el aire',
    'none-carried': 'Nada de esto',
    E6: 'Bombona de gas instalada o conectada',
    E7: 'Combustible',
    E10: 'Generador previsto dentro del coche o pegado a él',
    'no-power': 'Sin instalación',
    'power-station': 'Estación de energía portátil',
    'wired-battery': 'Batería añadida, con fusible y cables adecuados',
    F1: 'Batería sin fusible',
    F2: 'Inversor demasiado potente para la toma de 12 V',
    F3: 'Cables pelados o aplastados',
    untouched:
      'Nada perforado, las mismas plazas que en el permiso de circulación, puertas libres desde dentro',
    G1: 'Perforación o mueble atornillado',
    G4: 'Transformación sin homologación',
    G5: 'Número de plazas cambiado',
  },
  points: {
    A1: {
      why: 'En un choque, una tabla no se dobla: nada la retiene y atraviesa el habitáculo de una sola pieza.',
      instead:
        'un colchón sobre un puente de asiento (un soporte blando que rellena el hueco detrás de los asientos); si no, una plataforma desmontable, amarrada en el maletero antes de circular, con el asiento trasero levantado.',
    },
    A2: {
      why: 'En un choque, un bloque pesado que se queda puesto sale despedido hacia delante.',
      instead:
        'un cajón o una cama que se pliega y se guarda en el maletero antes de salir, con el asiento trasero levantado.',
    },
    A3: {
      why: 'En un choque, una carga pesa decenas de veces su peso: una goma o una cuerda no la retiene.',
      instead:
        'correas de amarre sujetas a las anillas del maletero, con la carga abajo, contra el asiento trasero levantado.',
    },
    A4: {
      why: 'En un choque o un frenazo, un objeto rígido en alto cae o sale disparado a la altura de las cabezas.',
      instead:
        'lo rígido y lo pesado en el suelo, contra los respaldos levantados; bajo el techo, solo cosas blandas y ligeras, en una red.',
    },
    A5: {
      why: 'En un choque, una carga pesada y suelta se convierte en un proyectil y puede vencer los respaldos.',
      instead:
        'un sitio en el suelo, contra los respaldos levantados, y correas en los puntos de amarre que indica el manual.',
    },
    B1: {
      why: 'El respaldo levantado retiene la carga en un choque, y un cinturón desmontado ya no protege a nadie.',
      instead:
        'conservar el asiento trasero y todos los cinturones: abatirlo para la noche y levantarlo antes de circular. Solo se retiran los asientos que el manual da por extraíbles.',
    },
    B3: {
      why: 'Esos anclajes están pensados para retener a una persona con el cinturón puesto, no un mueble.',
      instead:
        'una cama apoyada, amarrada a las anillas del maletero; los anclajes de los asientos y de los cinturones son solo para ellos.',
    },
    B4: {
      why: 'Sin la mampara, nada separa la carga de los asientos delanteros en un choque.',
      instead:
        'conservar la mampara de origen y amarrar cada carga: la mampara no sustituye al amarre.',
    },
    B5: {
      why: 'El coche se diseñó y se probó con ese asiento, su cinturón y sus airbags; un mueble en su lugar no ofrece nada de eso.',
      instead:
        'conservar el asiento delantero: adelantarlo e inclinarlo para la noche, y volver a colocarlo antes de circular.',
    },
    B7: {
      why: 'Un airbag se infla en unos milisegundos: lo que tiene delante sale despedido, y una funda puede impedirle salir.',
      instead:
        'dejar libres los lugares de los airbags que indica el manual, a menudo marcados AIRBAG o SRS, y quitar antes de circular lo que haya en ellos.',
    },
    B9: {
      why: 'En un choque, una hebilla metálica puede herir la cabeza o el cuello.',
      instead: 'una correa con hebilla rápida de plástico.',
    },
    B10: {
      why: 'Sin asiento ni cinturón, nada retiene a un pasajero. En Francia, cada uno viaja sentado en un asiento, con el cinturón abrochado.',
      instead:
        'conservar un asiento y un cinturón por viajero; la cama solo sirve con el coche parado.',
    },
    C1: {
      why: 'El peso en alto hace que el coche vuelque con más facilidad, en una curva o al esquivar.',
      instead: 'lo pesado en el suelo, lo más bajo posible, contra los respaldos levantados.',
    },
    C2: {
      why: 'Al frenar, un coche cargado en un solo lado tiende a desviarse.',
      instead: 'repartir la carga entre la izquierda y la derecha.',
    },
    C3: {
      why: 'El peso muy por detrás de las ruedas traseras aligera la parte delantera: el coche gira peor.',
      instead:
        'acercar lo pesado a la parte delantera del maletero, en el suelo, contra los respaldos levantados.',
    },
    C4: {
      why: 'El techo admite una carga limitada, indicada en el manual, y tanto peso en alto hace el coche menos estable.',
      instead:
        'barras previstas para el coche y una carga, barras incluidas, por debajo del límite del manual.',
    },
    C5: {
      why: 'En Francia, superar el peso máximo del permiso de circulación (el PTAC) es una infracción, y el coche puede quedar inmovilizado.',
      instead:
        'sumar pasajeros, equipamiento, agua y equipaje, y aligerar para quedar por debajo del peso máximo del permiso de circulación.',
    },
    D1: {
      why: 'En Francia está prohibido: el parabrisas y las ventanillas delanteras deben dejar pasar al menos el 70 % de la luz.',
      instead:
        'ventanillas delanteras claras y oscurecedores que se ponen por la noche y se quitan antes de circular; solo pueden tintarse las traseras.',
    },
    D2: {
      why: 'En Francia, el conductor debe poder vigilar la carretera hacia atrás, sea cual sea la carga.',
      instead:
        'un equipamiento por debajo de las ventanillas; si no, los dos retrovisores exteriores bien despejados.',
    },
    D3: {
      why: 'Un oscurecedor (la pieza que tapa una ventanilla) crea un ángulo muerto si se queda puesto al conducir.',
      instead: 'oscurecedores que se ponen por la noche y se quitan antes de salir.',
    },
    D4: {
      why: 'El conductor ya no puede frenar, girar o cambiar de marcha con libertad.',
      instead:
        'una cama que termina detrás del asiento del conductor, para dejar libre el puesto de conducción en todo momento.',
    },
    D6: {
      why: 'En Francia, la matrícula debe seguir legible y las luces traseras visibles, bajo pena de multa.',
      instead:
        'una segunda matrícula y una barra de luces, visibles detrás del portabicicletas o del cofre.',
    },
    D7: {
      why: 'Una carga demasiado larga o ancha puede golpear a un peatón, a un ciclista o a otro coche.',
      instead:
        'en Francia, nada que sobresalga por delante, 3 m como máximo por detrás, 2,55 m de ancho como máximo, todo bien amarrado.',
    },
    E1: {
      why: 'Un hornillo encendido en el coche expone a un incendio y al monóxido de carbono, un gas mortal y sin olor.',
      instead:
        'una cocina que se saca y se enciende fuera; a bordo, un hervidor eléctrico con una estación de energía portátil.',
    },
    E2: {
      why: 'La madera, el colchón, la tela y el revestimiento del portón (la puerta del maletero) pueden arder.',
      instead: 'un hornillo fuera, sobre una mesa, a 1 m como mínimo de todo lo que pueda arder.',
    },
    E3: {
      why: 'Una llama en el habitáculo desprende monóxido de carbono, un gas mortal que no se nota.',
      instead:
        'abrigarse con la ropa de cama: saco para mucho frío, bolsa de agua caliente, ropa de noche abrigada.',
    },
    E4: {
      why: 'Dormir con el motor en marcha expone a una intoxicación por los gases de escape, sobre todo cuando la nieve tapa el tubo.',
      instead:
        'abrigarse con la ropa de cama y tomar la corriente de la noche de una estación de energía portátil.',
    },
    E5: {
      why: 'Una instalación mal hecha puede dejar escapar monóxido de carbono, un gas mortal y sin olor.',
      instead:
        'una calefacción instalada y revisada por un especialista, con un detector de monóxido de carbono.',
    },
    E6: {
      why: 'El gas pesa más que el aire: una fuga se acumula en el suelo y puede explotar.',
      instead: 'una bombona conectada y usada fuera, nunca en el coche.',
    },
    E7: {
      why: 'Los vapores de gasolina se acumulan en un espacio cerrado y pueden arder.',
      instead: 'guardar el combustible fuera del habitáculo, en un recipiente ventilado.',
    },
    E8: {
      why: 'Con las ventanillas cerradas, el aire ya no se renueva: el CO2 de la respiración se acumula.',
      instead:
        'al menos una ventanilla entreabierta toda la noche, 1,5 cm como mínimo, con oscurecedores que dejen pasar el aire.',
    },
    E9: {
      why: 'Con tres personas en el coche, el aire se vicia mucho más rápido que con dos.',
      instead:
        'las cuatro ventanillas entreabiertas 2 cm como mínimo, o dos ventanillas abiertas al menos un tercio.',
    },
    E10: {
      why: 'Un generador desprende monóxido de carbono, que entra por las ventanillas entreabiertas.',
      instead:
        'una estación de energía portátil, cargada en un enchufe, con un panel solar o en marcha.',
    },
    F1: {
      why: 'Sin fusible, un cortocircuito calienta los cables y puede provocar un incendio.',
      instead:
        'una estación de energía portátil, sin nada que cablear; si no, un cableado protegido por un fusible y confiado a un profesional.',
    },
    F2: {
      why: 'Un inversor (convierte los 12 V del coche en 230 V) demasiado potente recalienta la toma, con riesgo de incendio.',
      instead:
        'un inversor por debajo del límite de la toma, indicado en el manual; para más potencia, una estación de energía portátil.',
    },
    F3: {
      why: 'Un cable dañado puede provocar un cortocircuito y un incendio.',
      instead:
        'cables intactos, lejos de las puertas y de los raíles de los asientos, en un circuito protegido por un fusible.',
    },
    F5: {
      why: 'Doblada o atrapada bajo el colchón, una manta eléctrica puede recalentarse y arder.',
      instead: 'un saco para mucho frío y una bolsa de agua caliente.',
    },
    G1: {
      why: 'En Francia, un equipamiento fijo está en una zona gris: la aseguradora y el centro de inspección pueden valorarlo de forma distinta.',
      instead: 'un equipamiento apoyado, sin nada fijado, que se retira en unos minutos.',
    },
    G4: {
      why: 'En Francia, una transformación importante exige una nueva homologación de la administración de vehículos (la DREAL) y, después, un permiso de circulación actualizado.',
      instead:
        'un equipamiento apoyado, que no transforma el coche; si no, la solicitud de homologación antes de circular.',
    },
    G5: {
      why: 'En Francia, el permiso de circulación indica el número de plazas, y un asiento que falta se anota en la inspección técnica.',
      instead: 'conservar los asientos, o volver a montarlos en sus anclajes de origen.',
    },
    I1: {
      why: 'Solo en el coche, un niño puede tocar los mandos o soltar el freno de mano.',
      instead: 'los niños duermen con un adulto.',
    },
    I2: {
      why: 'Sin su sitio y su cinturón, la silla infantil ya no retiene al niño en un choque.',
      instead: 'dejar libre, con su cinturón, el sitio donde va la silla infantil.',
    },
  },
};
