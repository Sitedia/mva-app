/**
 * The texts of « Vérifier mon aménagement » (CHECK-01, DEC-418), in Italian, in the shape of the French ones.
 */
import type { LayoutCheckMessages } from './layout-check.fr';

export const layoutCheckMessages: LayoutCheckMessages = {
  title: 'Verificare il mio allestimento',
  metaTitle: "Verificare l'allestimento della mia auto",
  description:
    'Letto, contenitori, peso, aria, riscaldamento, elettricità: rispondi a qualche domanda e vedi cosa correggere nella tua auto allestita.',
  intro:
    'Una domanda alla volta, sulla tua auto allestita. Alla fine vedi cosa correggere, cosa verificare e cosa è già ben fatto.',
  shortNotice:
    'Questo risultato è un aiuto: fanno sempre fede il manuale del costruttore e la legge.',
  notice:
    "Questo risultato è un aiuto, basato sulle tue risposte. Non sostituisce né il manuale del costruttore né la legge, e non impegna né le forze dell'ordine, né il centro di revisione, né la tua assicurazione. In caso di dubbio, chiedi a loro prima di partire.",
  memory: 'Le tue risposte restano in questo browser: il sito non le riceve mai.',
  car: 'La tua auto ha una di queste cose? Se no, comincia subito.',
  start: 'Comincia',
  position: (rank, count) => `Domanda ${rank} di ${count}`,
  severalChoices: 'Puoi scegliere più risposte',
  previous: 'Indietro',
  next: 'Avanti',
  later: 'Continua, correggerò più tardi',
  lesson: 'Leggi la lezione',
  severities: { danger: 'Pericolo', important: 'Importante', notice: 'Da sapere' },
  insteadLabel: 'Al suo posto:',
  resultTitle: 'Il tuo risultato',
  answeredOn: date => `In base alle tue risposte del ${date}.`,
  toFix: 'Punti da correggere',
  nothingToFix: 'Nessun punto da correggere in base alle tue risposte.',
  toCheck: 'Da verificare',
  toCheckHelp:
    'Guarda questi punti sulla tua auto e nel suo manuale, poi torna a rispondere alla domanda.',
  done: 'Già ben fatto',
  review: 'Torna alla domanda',
  gearList: 'Prepara la mia checklist',
  erase: 'Cancella le mie risposte',
  questions: {
    sleepers: 'Chi dorme in auto?',
    'air-for-three': "In tre o più, come entra l'aria di notte?",
    'bed-on-the-road': 'In viaggio, che cosa diventa il letto?',
    'heavy-loads': 'Che cosa tiene fermi i carichi pesanti (batteria, acqua, frigo portatile)?',
    overhead: "Che cosa c'è sopra le teste?",
    bench: 'Il divano posteriore e le cinture?',
    'front-seats': 'I sedili anteriori?',
    belts: 'In viaggio, ognuno ha il suo sedile e la sua cintura?',
    bulkhead: 'Furgone: la paratia dietro i sedili?',
    weight: "Dov'è il peso?",
    view: 'Al volante, che cosa vedi?',
    'outside-load': 'Portabici o box esterno: che cosa nasconde?',
    cooking: 'Dove cucini?',
    warmth: 'Come stai al caldo di notte?',
    air: "Di notte, come si rinnova l'aria?",
    carried: "Che cosa trasporti nell'abitacolo?",
    power: "Da dove viene l'elettricità?",
    bodywork: 'La carrozzeria, i documenti e le porte?',
  },
  choices: {
    van: 'Una paratia di serie dietro i sedili: è un furgone',
    rack: 'Un portabici o un box esterno',
    unsure: 'Non lo so',
    'one-adult': 'Un adulto',
    'two-adults': 'Due adulti',
    'adults-and-child': 'Adulti e un bambino',
    'three-or-more': 'Tre persone o più',
    I1: 'Un bambino da solo',
    'wide-openings': 'Più aperture, più ampie',
    E9: 'Come in due',
    'mattress-stowed': 'Materasso o gommapiuma, riposto',
    'board-stowed': 'Asse, rete o cassone, smontato e bloccato nel bagagliaio, divano rialzato',
    A1: 'Asse o rete lasciata al suo posto',
    A2: 'Cassone o letto che resta montato',
    straps: 'Cinghie ai punti di ancoraggio',
    'nothing-heavy': 'Niente di pesante a bordo',
    A3: 'Elastici, corde elastiche o spago',
    A5: 'Niente',
    'nothing-rigid': 'Niente di rigido',
    A4: "Una mensola, un tavolo o un'asse",
    'bench-original': 'Di serie, al loro posto',
    'seats-removed': 'Sedili tolti come prevede il manuale',
    B1: 'Smontati in un modo non previsto dal manuale',
    B3: 'Mobile o letto fissato ai loro ancoraggi',
    'front-original': 'Di serie, senza niente davanti agli airbag',
    B5: 'Sedile smontato',
    B7: 'Fodera o accessorio su un airbag',
    B9: 'Fibbia di metallo sul poggiatesta',
    'belt-for-all': 'Sì, seggiolino compreso',
    B10: 'No',
    I2: "Non c'è più posto per il seggiolino",
    'bulkhead-in-place': 'Al suo posto',
    B4: 'Tolta',
    'weight-low': 'In basso, distribuito, sotto il peso massimo della carta di circolazione',
    C1: 'In alto',
    C4: 'Tetto caricato oltre i limiti del manuale',
    C2: 'Da un solo lato',
    C3: 'Molto indietro',
    C5: 'Oltre il peso massimo',
    'view-clear': 'Tutto',
    'view-mirrors': 'Dietro non si vede, ma i due specchietti esterni sono liberi',
    D1: 'Parabrezza o vetri anteriori oscurati',
    D2: 'Dietro non si vede, senza quegli specchietti',
    D3: 'Oscurante che non si toglie',
    D4: 'Un oggetto intralcia il volante, i pedali o il cambio',
    'load-hides-nothing': 'Niente, e non sporge',
    D6: 'La targa o le luci',
    D7: 'Sporge oltre le misure consentite',
    outside: 'Fuori',
    'cold-meals': 'Pasti freddi',
    electric: 'Apparecchio elettrico adatto',
    E1: "Fornello nell'abitacolo",
    E2: 'Fornello sotto il portellone o in un mobile di legno',
    bedding: 'Sacco a pelo, coperte',
    'fitted-heater': 'Riscaldatore autonomo installato da un professionista',
    E3: 'Fiamma o stufa',
    E4: 'Motore acceso',
    E5: 'Riscaldatore a carburante installato da te',
    F5: 'Coperta elettrica',
    'windows-ajar': 'Finestrini socchiusi',
    'roof-open': 'Tetto apribile aperto tutta la notte',
    E8: "È tutto chiuso, o gli oscuranti bloccano l'aria",
    'none-carried': 'Niente di tutto questo',
    E6: 'Bombola del gas installata o collegata',
    E7: 'Carburante',
    E10: 'Generatore previsto in auto o contro di essa',
    'no-power': 'Nessun impianto',
    'power-station': 'Power station portatile',
    'wired-battery': 'Batteria aggiunta, con fusibile e cavi adatti',
    F1: 'Batteria senza fusibile',
    F2: 'Inverter troppo potente per la presa 12 V',
    F3: 'Cavi scoperti o schiacciati',
    untouched:
      "Niente di forato, gli stessi posti della carta di circolazione, porte libere dall'interno",
    G1: 'Foro o mobile avvitato',
    G4: 'Trasformazione senza omologazione',
    G5: 'Numero di posti cambiato',
  },
  points: {
    A1: {
      why: "In un urto, un'asse non si piega: niente la trattiene, e attraversa l'abitacolo in un pezzo solo.",
      instead:
        'un materasso su un ponte per sedile (un supporto morbido che riempie il vuoto dietro i sedili); altrimenti un piano smontabile, legato nel bagagliaio prima di partire, divano rialzato.',
    },
    A2: {
      why: 'In un urto, un blocco pesante lasciato al suo posto viene scagliato in avanti.',
      instead:
        'un cassone o un letto che si ripiega e si ripone nel bagagliaio prima di partire, divano rialzato.',
    },
    A3: {
      why: 'In un urto, un carico pesa decine di volte il suo peso: un elastico o uno spago non lo trattiene.',
      instead:
        'cinghie di ancoraggio agli anelli del bagagliaio, con il carico in basso, contro il divano rialzato.',
    },
    A4: {
      why: "In un urto o in una frenata, un oggetto rigido in alto cade o vola all'altezza delle teste.",
      instead:
        'le cose rigide e pesanti sul pianale, contro gli schienali rialzati; sotto il tetto solo cose morbide e leggere, in una rete.',
    },
    A5: {
      why: 'In un urto, un carico pesante e libero diventa un proiettile e può sfondare gli schienali.',
      instead:
        'un posto sul pianale, contro gli schienali rialzati, e cinghie ai punti di ancoraggio indicati dal manuale.',
    },
    B1: {
      why: 'Lo schienale rialzato trattiene il carico in un urto, e una cintura smontata non protegge più nessuno.',
      instead:
        'tenere il divano e tutte le cinture: abbatterlo per la notte, rialzarlo prima di partire. Si tolgono solo i sedili che il manuale dà per rimovibili.',
    },
    B3: {
      why: 'Quegli ancoraggi servono a trattenere una persona con la cintura, non un mobile.',
      instead:
        'un letto appoggiato, legato agli anelli del bagagliaio; gli ancoraggi dei sedili e delle cinture servono solo a loro.',
    },
    B4: {
      why: 'Senza la paratia, in un urto niente separa più il carico dai sedili anteriori.',
      instead:
        "tenere la paratia di serie e ancorare ogni carico: la paratia non sostituisce l'ancoraggio.",
    },
    B5: {
      why: "L'auto è stata progettata e provata con quel sedile, la sua cintura e i suoi airbag; un mobile al suo posto non offre niente di tutto questo.",
      instead:
        'tenere il sedile anteriore: portarlo avanti e inclinarlo per la notte, rimetterlo a posto prima di partire.',
    },
    B7: {
      why: 'Un airbag si gonfia in pochi millisecondi: ciò che ha davanti viene scagliato, e una fodera può impedirgli di uscire.',
      instead:
        'lasciare liberi i punti degli airbag indicati dal manuale, spesso segnati AIRBAG o SRS, e togliere prima di partire ciò che li copre.',
    },
    B9: {
      why: 'In un urto, una fibbia di metallo può ferire la testa o il collo.',
      instead: 'una cinghia con fibbia a sgancio rapido in plastica.',
    },
    B10: {
      why: 'Senza sedile né cintura, niente trattiene un passeggero. In Francia, ognuno viaggia seduto su un sedile, con la cintura allacciata.',
      instead: 'tenere un sedile e una cintura per ogni viaggiatore; il letto serve solo da fermi.',
    },
    C1: {
      why: "Il peso in alto rende l'auto più soggetta al ribaltamento, in curva o in uno scarto improvviso.",
      instead:
        'le cose pesanti sul pianale, il più in basso possibile, contro gli schienali rialzati.',
    },
    C2: {
      why: "In frenata, un'auto caricata da un solo lato tende a deviare.",
      instead: 'distribuire il carico tra sinistra e destra.',
    },
    C3: {
      why: "Il peso molto dietro le ruote posteriori alleggerisce il davanti: l'auto sterza peggio.",
      instead:
        'riportare le cose pesanti verso la parte anteriore del bagagliaio, sul pianale, contro gli schienali rialzati.',
    },
    C4: {
      why: "Il tetto porta un carico limitato, indicato dal manuale, e tanto peso in alto rende l'auto meno stabile.",
      instead:
        "barre previste per l'auto e un carico, barre comprese, sotto il limite del manuale.",
    },
    C5: {
      why: "In Francia, superare il peso massimo della carta di circolazione (il PTAC) è un'infrazione, e l'auto può essere fermata.",
      instead:
        'sommare passeggeri, allestimento, acqua e bagagli, poi alleggerire per restare sotto il peso massimo della carta di circolazione.',
    },
    D1: {
      why: 'In Francia è vietato: il parabrezza e i vetri anteriori devono lasciar passare almeno il 70 % della luce.',
      instead:
        'vetri anteriori chiari e oscuranti messi la sera e tolti prima di partire; solo i vetri posteriori possono essere oscurati.',
    },
    D2: {
      why: 'In Francia, chi guida deve poter sorvegliare la strada dietro di sé, qualunque sia il carico.',
      instead:
        'un allestimento sotto il bordo dei finestrini; altrimenti i due specchietti esterni ben liberi.',
    },
    D3: {
      why: 'Un oscurante (il pannello che copre un vetro) crea un angolo cieco se resta al suo posto durante la guida.',
      instead: 'oscuranti che si mettono la sera e si tolgono prima di partire.',
    },
    D4: {
      why: 'Chi guida non può più frenare, sterzare o cambiare marcia liberamente.',
      instead:
        'un letto che finisce dietro il sedile di guida, per lasciare il posto di guida sempre libero.',
    },
    D6: {
      why: 'In Francia, la targa deve restare leggibile e le luci posteriori visibili, pena una multa.',
      instead: 'una targa ripetuta e una barra luminosa, visibili dietro il portabici o il box.',
    },
    D7: {
      why: "Un carico troppo lungo o troppo largo può urtare un pedone, un ciclista o un'altra auto.",
      instead:
        'in Francia, niente che sporga davanti, al massimo 3 m dietro, al massimo 2,55 m di larghezza, tutto ben legato.',
    },
    E1: {
      why: "Un fornello acceso in auto espone all'incendio e al monossido di carbonio, un gas mortale e senza odore.",
      instead:
        'una cucina che si porta e si accende fuori; a bordo, un bollitore elettrico con una power station.',
    },
    E2: {
      why: 'Il legno, il materasso, la stoffa e i rivestimenti del portellone possono prendere fuoco.',
      instead: 'un fornello fuori, su un tavolo, ad almeno 1 m da tutto ciò che può bruciare.',
    },
    E3: {
      why: "Una fiamma nell'abitacolo sprigiona monossido di carbonio, un gas mortale che non si avverte.",
      instead:
        "scaldarsi con il letto: sacco a pelo per il grande freddo, borsa dell'acqua calda, indumenti da notte caldi.",
    },
    E4: {
      why: "Dormire a motore acceso espone a un'intossicazione da gas di scarico, soprattutto quando la neve ostruisce il tubo.",
      instead: 'scaldarsi con il letto, e prendere la corrente della notte da una power station.',
    },
    E5: {
      why: "Un'installazione fatta male può lasciar uscire monossido di carbonio, un gas mortale e senza odore.",
      instead:
        'un riscaldatore installato e controllato da uno specialista, con un rilevatore di monossido di carbonio.',
    },
    E6: {
      why: "Il gas è più pesante dell'aria: una perdita si accumula sul pianale e può esplodere.",
      instead: 'una bombola collegata e usata fuori, mai in auto.',
    },
    E7: {
      why: 'I vapori di benzina si accumulano in uno spazio chiuso e possono prendere fuoco.',
      instead: "riporre il carburante fuori dall'abitacolo, in un contenitore aerato.",
    },
    E8: {
      why: "A finestrini chiusi l'aria non si rinnova più: la CO2 del respiro si accumula.",
      instead:
        "almeno un finestrino socchiuso tutta la notte, di almeno 1,5 cm, con oscuranti che lasciano passare l'aria.",
    },
    E9: {
      why: "In tre in auto, l'aria si consuma molto più in fretta che in due.",
      instead:
        'i quattro finestrini socchiusi di almeno 2 cm, o due finestrini aperti di almeno un terzo.',
    },
    E10: {
      why: 'Un generatore sprigiona monossido di carbonio, che entra dai finestrini socchiusi.',
      instead:
        'una power station portatile, ricaricata alla presa, con un pannello solare o in viaggio.',
    },
    F1: {
      why: 'Senza fusibile, un cortocircuito scalda i cavi e può provocare un incendio.',
      instead:
        'una power station portatile, senza niente da cablare; altrimenti un cablaggio protetto da un fusibile, affidato a un professionista.',
    },
    F2: {
      why: "Un inverter (trasforma i 12 V dell'auto in 230 V) troppo potente surriscalda la presa, con un rischio di incendio.",
      instead:
        'un inverter sotto il limite della presa, indicato dal manuale; per più potenza, una power station.',
    },
    F3: {
      why: 'Un cavo rovinato può fare un cortocircuito e provocare un incendio.',
      instead:
        'cavi integri, lontani dalle porte e dalle guide dei sedili, su un circuito protetto da un fusibile.',
    },
    F5: {
      why: 'Piegata o incastrata sotto il materasso, una coperta elettrica può surriscaldarsi e prendere fuoco.',
      instead: "un sacco a pelo per il grande freddo e una borsa dell'acqua calda.",
    },
    G1: {
      why: "In Francia, un allestimento fissato è in una zona grigia: l'assicurazione e il centro di revisione possono valutarlo in modo diverso.",
      instead:
        'un allestimento appoggiato, senza niente di fissato, che si toglie in pochi minuti.',
    },
    G4: {
      why: "In Francia, una trasformazione importante richiede una nuova omologazione dell'ente dei veicoli (la DREAL), poi l'aggiornamento della carta di circolazione.",
      instead:
        "un allestimento appoggiato, che non trasforma l'auto; altrimenti la richiesta di omologazione prima di partire.",
    },
    G5: {
      why: 'In Francia, la carta di circolazione indica il numero di posti, e un sedile mancante viene annotato alla revisione.',
      instead: 'tenere i sedili, o rimontarli sui loro ancoraggi originali.',
    },
    I1: {
      why: 'Da solo in auto, un bambino può toccare i comandi o togliere il freno a mano.',
      instead: 'i bambini dormono con un adulto.',
    },
    I2: {
      why: 'Senza il suo posto e la sua cintura, il seggiolino non trattiene più il bambino in un urto.',
      instead: 'lasciare libero, con la sua cintura, il posto dove va il seggiolino.',
    },
  },
};
