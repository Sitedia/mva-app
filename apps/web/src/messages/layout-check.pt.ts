/**
 * The texts of « Vérifier mon aménagement » (CHECK-01, DEC-418), in Portuguese, in the shape of the French ones.
 */
import type { LayoutCheckMessages } from './layout-check.fr';

export const layoutCheckMessages: LayoutCheckMessages = {
  title: 'Verificar o meu carro equipado',
  metaTitle: 'Verificar o meu carro equipado',
  description:
    'Cama, arrumação, peso, ar, aquecimento, eletricidade: responda a algumas perguntas e veja o que corrigir no seu carro equipado.',
  intro:
    'Uma pergunta de cada vez, sobre o seu carro equipado. No fim, vê o que há a corrigir, o que há a verificar e o que já está bem feito.',
  shortNotice: 'Este resultado é uma ajuda: o manual do construtor e a lei prevalecem sempre.',
  notice:
    'Este resultado é uma ajuda, elaborada a partir das suas respostas. Não substitui nem o manual do construtor nem a lei, e não vincula nem as forças da ordem, nem o centro de inspeção, nem a sua seguradora. Em caso de dúvida, pergunte-lhes antes de partir.',
  memory: 'As suas respostas ficam neste navegador: o site nunca as recebe.',
  car: 'O seu carro tem alguma destas coisas? Se não, comece já.',
  start: 'Começar',
  position: (rank, count) => `Pergunta ${rank} de ${count}`,
  severalChoices: 'Pode escolher várias respostas',
  previous: 'Anterior',
  next: 'Seguinte',
  later: 'Continuar, corrijo mais tarde',
  lesson: 'Ler a lição',
  severities: { danger: 'Perigo', important: 'Importante', notice: 'A saber' },
  insteadLabel: 'Em vez disso:',
  resultTitle: 'O seu resultado',
  answeredOn: date => `Com base nas suas respostas de ${date}.`,
  toFix: 'Pontos a corrigir',
  nothingToFix: 'Nenhum ponto a corrigir com base nas suas respostas.',
  toCheck: 'A verificar',
  toCheckHelp:
    'Observe estes pontos no seu carro e no manual e volte depois para responder à pergunta.',
  done: 'Já bem feito',
  review: 'Voltar à pergunta',
  gearList: 'Preparar a minha checklist',
  erase: 'Apagar as minhas respostas',
  questions: {
    sleepers: 'Quem dorme no carro?',
    'air-for-three': 'Com três pessoas ou mais, como entra o ar durante a noite?',
    'bed-on-the-road': 'Para conduzir, o que acontece à cama?',
    'heavy-loads': 'O que segura as cargas pesadas (bateria, água, geleira)?',
    overhead: 'O que há por cima das cabeças?',
    bench: 'O banco traseiro e os cintos?',
    'front-seats': 'Os bancos da frente?',
    belts: 'Em viagem, cada um tem o seu banco e o seu cinto?',
    bulkhead: 'Furgão: a divisória atrás dos bancos?',
    weight: 'Onde está o peso?',
    view: 'Ao volante, o que vê?',
    'outside-load': 'Porta-bicicletas ou mala exterior: o que tapa?',
    cooking: 'Onde cozinha?',
    warmth: 'Como se mantém quente durante a noite?',
    air: 'Durante a noite, como se renova o ar?',
    carried: 'O que transporta no habitáculo?',
    power: 'De onde vem a eletricidade?',
    bodywork: 'A carroçaria, os documentos e as portas?',
  },
  choices: {
    van: 'Uma divisória de origem atrás dos bancos: é um furgão',
    rack: 'Um porta-bicicletas ou uma mala exterior',
    unsure: 'Não sei',
    'one-adult': 'Um adulto',
    'two-adults': 'Dois adultos',
    'adults-and-child': 'Adultos e uma criança',
    'three-or-more': 'Três pessoas ou mais',
    I1: 'Uma criança sozinha',
    'wide-openings': 'Várias aberturas, mais largas',
    E9: 'Como a dois',
    'mattress-stowed': 'Colchão ou espuma, arrumado',
    'board-stowed':
      'Tábua, estrado ou caixa, desmontado e calçado na bagageira, com o banco traseiro levantado',
    A1: 'Tábua ou estrado deixado no lugar',
    A2: 'Caixa ou cama que fica montada',
    straps: 'Cintas nos pontos de fixação de carga',
    'nothing-heavy': 'Nada de pesado a bordo',
    A3: 'Elásticos, esticadores ou cordel',
    A5: 'Nada',
    'nothing-rigid': 'Nada de rígido',
    A4: 'Uma prateleira, uma mesa ou uma tábua',
    'bench-original': 'De origem, no lugar',
    'seats-removed': 'Bancos retirados como o manual prevê',
    B1: 'Desmontados de forma não prevista no manual',
    B3: 'Móvel ou cama fixado às respetivas ancoragens',
    'front-original': 'De origem, sem nada à frente dos airbags',
    B5: 'Banco desmontado',
    B7: 'Capa ou acessório sobre um airbag',
    B9: 'Fivela de metal no encosto de cabeça',
    'belt-for-all': 'Sim, cadeira de criança incluída',
    B10: 'Não',
    I2: 'Já não há lugar para a cadeira de criança',
    'bulkhead-in-place': 'No lugar',
    B4: 'Retirada',
    'weight-low': 'Em baixo, repartido, abaixo do peso máximo do documento do carro',
    C1: 'Em altura',
    C4: 'Tejadilho carregado além do que o manual indica',
    C2: 'De um só lado',
    C3: 'Muito atrás',
    C5: 'Acima do peso máximo',
    'view-clear': 'Tudo',
    'view-mirrors': 'A traseira está tapada, mas os dois retrovisores exteriores estão livres',
    D1: 'Para-brisas ou vidros da frente escurecidos',
    D2: 'Traseira tapada, sem esses retrovisores',
    D3: 'Tapa-vidros que não se retira',
    D4: 'Um objeto estorva o volante, os pedais ou a alavanca',
    'load-hides-nothing': 'Nada, e não sobressai',
    D6: 'A matrícula ou as luzes',
    D7: 'Sobressai além das medidas permitidas',
    outside: 'Lá fora',
    'cold-meals': 'Refeições frias',
    electric: 'Aparelho elétrico adequado',
    E1: 'Fogareiro no habitáculo',
    E2: 'Fogareiro debaixo do portão traseiro ou num móvel de madeira',
    bedding: 'Saco-cama, cobertores',
    'fitted-heater': 'Aquecimento estacionário instalado por um profissional',
    E3: 'Chama ou fogão de aquecimento',
    E4: 'Motor a trabalhar',
    E5: 'Aquecimento a combustível instalado por si',
    F5: 'Cobertor elétrico',
    'windows-ajar': 'Vidros entreabertos',
    'roof-open': 'Teto de abrir aberto toda a noite',
    E8: 'Está tudo fechado, ou os tapa-vidros impedem o ar de entrar',
    'none-carried': 'Nada disto',
    E6: 'Botija de gás instalada ou ligada',
    E7: 'Combustível',
    E10: 'Gerador previsto dentro do carro ou encostado a ele',
    'no-power': 'Sem instalação',
    'power-station': 'Estação de energia portátil',
    'wired-battery': 'Bateria adicional, com fusível e cabos adequados',
    F1: 'Bateria sem fusível',
    F2: 'Inversor demasiado potente para a tomada de 12 V',
    F3: 'Cabos descarnados ou esmagados',
    untouched: 'Nada furado, os mesmos lugares do documento do carro, portas livres por dentro',
    G1: 'Furo ou móvel aparafusado',
    G4: 'Transformação sem homologação',
    G5: 'Número de lugares alterado',
  },
  points: {
    A1: {
      why: 'Num choque, uma tábua não dobra: nada a segura, e atravessa o habitáculo numa só peça.',
      instead:
        'um colchão sobre uma ponte de banco (um suporte macio que preenche o vazio atrás dos bancos); senão, um estrado desmontável, preso com cintas na bagageira antes de conduzir, com o banco traseiro levantado.',
    },
    A2: {
      why: 'Num choque, um bloco pesado deixado no lugar é projetado para a frente.',
      instead:
        'uma caixa ou uma cama que se dobra e se arruma na bagageira antes de partir, com o banco traseiro levantado.',
    },
    A3: {
      why: 'Num choque, uma carga pesa dezenas de vezes o seu peso: um elástico ou um cordel não a segura.',
      instead:
        'cintas presas às argolas da bagageira, com a carga em baixo, contra o banco traseiro levantado.',
    },
    A4: {
      why: 'Num choque ou numa travagem, um objeto rígido em altura cai ou voa à altura das cabeças.',
      instead:
        'o rígido e o pesado no piso, contra os encostos levantados; debaixo do teto, só coisas macias e leves, numa rede.',
    },
    A5: {
      why: 'Num choque, uma carga pesada e solta torna-se um projétil e pode fazer ceder os encostos.',
      instead:
        'um lugar no piso, contra os encostos levantados, e cintas nos pontos de fixação que o manual indica.',
    },
    B1: {
      why: 'O encosto levantado segura a carga num choque, e um cinto desmontado já não protege ninguém.',
      instead:
        'manter o banco traseiro e todos os cintos: rebatê-lo para a noite, levantá-lo antes de conduzir. Só se retiram os bancos que o manual diz serem amovíveis.',
    },
    B3: {
      why: 'Essas ancoragens servem para segurar uma pessoa com o cinto posto, não um móvel.',
      instead:
        'uma cama pousada, presa com cintas às argolas da bagageira; as ancoragens dos bancos e dos cintos servem só para eles.',
    },
    B4: {
      why: 'Sem a divisória, nada separa a carga dos bancos da frente num choque.',
      instead:
        'manter a divisória de origem e prender cada carga: a divisória não substitui a fixação.',
    },
    B5: {
      why: 'O carro foi concebido e testado com esse banco, o seu cinto e os seus airbags; um móvel no lugar dele não oferece nada disso.',
      instead:
        'manter o banco da frente: avançá-lo e incliná-lo para a noite, voltar a pô-lo no lugar antes de conduzir.',
    },
    B7: {
      why: 'Um airbag enche-se em poucos milissegundos: o que está à frente é projetado, e uma capa pode impedi-lo de sair.',
      instead:
        'deixar livres os locais dos airbags que o manual indica, muitas vezes marcados AIRBAG ou SRS, e retirar antes de conduzir o que lá estiver.',
    },
    B9: {
      why: 'Num choque, uma fivela de metal pode ferir a cabeça ou o pescoço.',
      instead: 'uma cinta com fivela rápida de plástico.',
    },
    B10: {
      why: 'Sem banco nem cinto, nada segura um passageiro. Em França, cada um viaja sentado num banco, com o cinto posto.',
      instead: 'manter um banco e um cinto por viajante; a cama só serve com o carro parado.',
    },
    C1: {
      why: 'O peso em altura torna o carro mais fácil de capotar, numa curva ou num desvio.',
      instead: 'o pesado no piso, o mais baixo possível, contra os encostos levantados.',
    },
    C2: {
      why: 'Na travagem, um carro carregado de um só lado tende a desviar-se.',
      instead: 'repartir a carga entre a esquerda e a direita.',
    },
    C3: {
      why: 'O peso muito atrás das rodas traseiras alivia a frente: o carro vira pior.',
      instead:
        'trazer o pesado para a parte da frente da bagageira, no piso, contra os encostos levantados.',
    },
    C4: {
      why: 'O tejadilho suporta uma carga limitada, indicada no manual, e todo esse peso em altura torna o carro menos estável.',
      instead:
        'barras previstas para o carro e uma carga, barras incluídas, abaixo do limite do manual.',
    },
    C5: {
      why: 'Em França, ultrapassar o peso máximo do documento do carro (o PTAC) é uma infração, e o carro pode ser imobilizado.',
      instead:
        'somar passageiros, equipamento, água e bagagem, e depois aliviar para ficar abaixo do peso máximo do documento do carro.',
    },
    D1: {
      why: 'Em França, é proibido: o para-brisas e os vidros da frente têm de deixar passar pelo menos 70 % da luz.',
      instead:
        'vidros da frente claros e tapa-vidros postos à noite e retirados antes de conduzir; só os vidros de trás podem ser escurecidos.',
    },
    D2: {
      why: 'Em França, o condutor tem de poder vigiar a estrada para trás, seja qual for a carga.',
      instead:
        'um equipamento abaixo da base dos vidros; senão, os dois retrovisores exteriores bem livres.',
    },
    D3: {
      why: 'Um tapa-vidros cria um ângulo morto quando fica no lugar durante a condução.',
      instead: 'tapa-vidros que se põem à noite e se retiram antes de partir.',
    },
    D4: {
      why: 'O condutor já não pode travar, virar ou mudar de velocidade à vontade.',
      instead:
        'uma cama que acaba atrás do banco do condutor, para manter o posto de condução sempre livre.',
    },
    D6: {
      why: 'Em França, a matrícula tem de ficar legível e as luzes traseiras visíveis, sob pena de multa.',
      instead:
        'uma segunda matrícula e uma barra de luzes, visíveis atrás do porta-bicicletas ou da mala.',
    },
    D7: {
      why: 'Uma carga demasiado comprida ou larga pode atingir um peão, um ciclista ou outro carro.',
      instead:
        'em França, nada que sobressaia à frente, 3 m no máximo atrás, 2,55 m de largura no máximo, tudo bem preso.',
    },
    E1: {
      why: 'Um fogareiro aceso no carro expõe ao incêndio e ao monóxido de carbono, um gás mortal e sem cheiro.',
      instead:
        'uma cozinha que se tira e se acende lá fora; a bordo, um jarro elétrico ligado a uma estação de energia portátil.',
    },
    E2: {
      why: 'A madeira, o colchão, o tecido e os revestimentos do portão traseiro podem pegar fogo.',
      instead: 'um fogareiro lá fora, sobre uma mesa, a pelo menos 1 m de tudo o que possa arder.',
    },
    E3: {
      why: 'Uma chama no habitáculo liberta monóxido de carbono, um gás mortal que não se sente chegar.',
      instead:
        'aquecer-se com a roupa de cama: saco-cama para muito frio, saco de água quente, roupa de dormir quente.',
    },
    E4: {
      why: 'Dormir com o motor a trabalhar expõe a uma intoxicação pelos gases de escape, sobretudo quando a neve tapa o escape.',
      instead:
        'aquecer-se com a roupa de cama e ir buscar a corrente da noite a uma estação de energia portátil.',
    },
    E5: {
      why: 'Uma instalação mal feita pode deixar escapar monóxido de carbono, um gás mortal e sem cheiro.',
      instead:
        'um aquecimento instalado e verificado por um especialista, com um detetor de monóxido de carbono.',
    },
    E6: {
      why: 'O gás é mais pesado do que o ar: uma fuga acumula-se no piso e pode explodir.',
      instead: 'uma botija ligada e usada lá fora, nunca no carro.',
    },
    E7: {
      why: 'Os vapores de gasolina acumulam-se num espaço fechado e podem pegar fogo.',
      instead: 'guardar o combustível fora do habitáculo, num recipiente arejado.',
    },
    E8: {
      why: 'Com os vidros fechados, o ar já não se renova: o CO2 da respiração acumula-se.',
      instead:
        'pelo menos um vidro entreaberto toda a noite, com 1,5 cm no mínimo, e tapa-vidros que deixem passar o ar.',
    },
    E9: {
      why: 'Com três pessoas no carro, o ar esgota-se muito mais depressa do que com duas.',
      instead:
        'os quatro vidros entreabertos pelo menos 2 cm, ou dois vidros abertos pelo menos um terço.',
    },
    E10: {
      why: 'Um gerador liberta monóxido de carbono, que entra pelos vidros entreabertos.',
      instead:
        'uma estação de energia portátil, carregada na tomada, com um painel solar ou em viagem.',
    },
    F1: {
      why: 'Sem fusível, um curto-circuito aquece os cabos e pode provocar um incêndio.',
      instead:
        'uma estação de energia portátil, sem nada para cablar; senão, uma cablagem protegida por um fusível, confiada a um profissional.',
    },
    F2: {
      why: 'Um inversor (transforma os 12 V do carro em 230 V) demasiado potente sobreaquece a tomada, com risco de incêndio.',
      instead:
        'um inversor abaixo do limite da tomada, indicado no manual; para mais potência, uma estação de energia portátil.',
    },
    F3: {
      why: 'Um cabo danificado pode provocar um curto-circuito e um incêndio.',
      instead:
        'cabos intactos, longe das portas e das calhas dos bancos, num circuito protegido por um fusível.',
    },
    F5: {
      why: 'Dobrado ou preso debaixo do colchão, um cobertor elétrico pode sobreaquecer e pegar fogo.',
      instead: 'um saco-cama para muito frio e um saco de água quente.',
    },
    G1: {
      why: 'Em França, um equipamento fixo está numa zona cinzenta: a seguradora e o centro de inspeção podem avaliá-lo de forma diferente.',
      instead: 'um equipamento pousado, sem nada fixo, que se retira em poucos minutos.',
    },
    G4: {
      why: 'Em França, uma transformação importante exige uma nova homologação da administração dos veículos (a DREAL) e, depois, a atualização do documento do carro.',
      instead:
        'um equipamento pousado, que não transforma o carro; senão, o pedido de homologação antes de conduzir.',
    },
    G5: {
      why: 'Em França, o documento do carro indica o número de lugares, e um banco em falta é anotado na inspeção.',
      instead: 'manter os bancos, ou voltar a montá-los nas ancoragens de origem.',
    },
    I1: {
      why: 'Sozinha no carro, uma criança pode mexer nos comandos ou soltar o travão de mão.',
      instead: 'as crianças dormem com um adulto.',
    },
    I2: {
      why: 'Sem o seu lugar e o seu cinto, a cadeira já não segura a criança num choque.',
      instead: 'manter livre, com o seu cinto, o lugar onde vai a cadeira de criança.',
    },
  },
};
