/**
 * The texts of « Vérifier mon aménagement » (CHECK-01, DEC-418), in Dutch, in the shape of the French ones.
 */
import type { LayoutCheckMessages } from './layout-check.fr';

export const layoutCheckMessages: LayoutCheckMessages = {
  title: 'Mijn inrichting nakijken',
  metaTitle: 'Mijn auto-inrichting nakijken',
  description:
    'Bed, opbergruimte, gewicht, lucht, warmte, stroom: beantwoord een paar vragen en zie wat je aan je omgebouwde auto kunt verbeteren.',
  intro:
    'Eén vraag tegelijk, over je omgebouwde auto. Aan het eind zie je wat je moet aanpassen, wat je moet nakijken en wat al goed gedaan is.',
  shortNotice:
    'Dit resultaat is een hulpmiddel: de handleiding van de fabrikant en de wet gaan altijd voor.',
  notice:
    'Dit resultaat is een hulpmiddel, op basis van je antwoorden. Het vervangt de handleiding van de fabrikant en de wet niet, en de politie, het keuringsstation en je verzekeraar zijn er niet aan gebonden. Vraag het hun bij twijfel voordat je vertrekt.',
  memory: 'Je antwoorden blijven in deze browser: de site ontvangt ze nooit.',
  car: 'Heeft je auto een van deze dingen? Zo niet, begin dan meteen.',
  start: 'Beginnen',
  position: (rank, count) => `Vraag ${rank} van ${count}`,
  severalChoices: 'Je kunt meer antwoorden kiezen',
  previous: 'Vorige',
  next: 'Volgende',
  later: 'Doorgaan, ik pas het later aan',
  lesson: 'De les lezen',
  severities: { danger: 'Gevaar', important: 'Belangrijk', notice: 'Goed om te weten' },
  insteadLabel: 'In plaats daarvan:',
  resultTitle: 'Je resultaat',
  answeredOn: date => `Op basis van je antwoorden van ${date}.`,
  toFix: 'Aan te passen',
  nothingToFix: 'Volgens je antwoorden hoef je niets aan te passen.',
  toCheck: 'Na te kijken',
  toCheckHelp:
    'Bekijk deze punten aan je auto en in de handleiding, en kom dan terug om de vraag te beantwoorden.',
  done: 'Al goed gedaan',
  review: 'Terug naar de vraag',
  gearList: 'Mijn checklist voorbereiden',
  erase: 'Mijn antwoorden wissen',
  questions: {
    sleepers: 'Wie slaapt er in de auto?',
    'air-for-three': "Met drie of meer: hoe komt er 's nachts lucht binnen?",
    'bed-on-the-road': 'Wat gebeurt er met het bed als je rijdt?',
    'heavy-loads': 'Wat houdt de zware lading vast (accu, water, koelbox)?',
    overhead: 'Wat zit er boven de hoofden?',
    bench: 'De achterbank en de gordels?',
    'front-seats': 'De voorstoelen?',
    belts: 'Heeft iedereen onderweg een eigen stoel en gordel?',
    bulkhead: 'Bestelauto: het tussenschot achter de stoelen?',
    weight: 'Waar zit het gewicht?',
    view: 'Wat zie je achter het stuur?',
    'outside-load': 'Fietsendrager of bagagebox buiten: wat verbergt die?',
    cooking: 'Waar kook je?',
    warmth: "Hoe blijf je 's nachts warm?",
    air: "Hoe wordt de lucht 's nachts ververst?",
    carried: 'Wat vervoer je in het interieur?',
    power: 'Waar komt de stroom vandaan?',
    bodywork: 'De carrosserie, de papieren en de deuren?',
  },
  choices: {
    van: 'Een origineel tussenschot achter de stoelen: het is een bestelauto',
    rack: 'Een fietsendrager of een bagagebox buiten',
    unsure: 'Ik weet het niet',
    'one-adult': 'Eén volwassene',
    'two-adults': 'Twee volwassenen',
    'adults-and-child': 'Volwassenen en een kind',
    'three-or-more': 'Drie personen of meer',
    I1: 'Een kind alleen',
    'wide-openings': 'Meerdere, grotere openingen',
    E9: "Net als met z'n tweeën",
    'mattress-stowed': 'Matras of schuim, opgeborgen',
    'board-stowed':
      'Plank, lattenbodem of kist, gedemonteerd en klemgezet in de kofferbak, achterbank rechtop',
    A1: 'Plank of lattenbodem blijft liggen',
    A2: 'Kist of bed blijft opgebouwd',
    straps: 'Spanbanden aan de sjorpunten',
    'nothing-heavy': 'Niets zwaars aan boord',
    A3: 'Elastiek, snelbinders of touw',
    A5: 'Niets',
    'nothing-rigid': 'Niets hards',
    A4: 'Een plankje, een tafel of een plank',
    'bench-original': 'Origineel, op hun plaats',
    'seats-removed': 'Stoelen verwijderd zoals de handleiding het voorziet',
    B1: 'Verwijderd op een manier die de handleiding niet voorziet',
    B3: 'Meubel of bed vastgemaakt aan hun verankering',
    'front-original': 'Origineel, met niets voor de airbags',
    B5: 'Stoel verwijderd',
    B7: 'Hoes of accessoire over een airbag',
    B9: 'Metalen gesp aan de hoofdsteun',
    'belt-for-all': 'Ja, kinderzitje inbegrepen',
    B10: 'Nee',
    I2: 'Geen plaats meer voor het kinderzitje',
    'bulkhead-in-place': 'Op zijn plaats',
    B4: 'Verwijderd',
    'weight-low': 'Laag, verdeeld, onder het maximumgewicht op het kentekenbewijs',
    C1: 'Hoog',
    C4: 'Dak zwaarder beladen dan de handleiding toestaat',
    C2: 'Aan één kant',
    C3: 'Ver naar achteren',
    C5: 'Boven het maximumgewicht',
    'view-clear': 'Alles',
    'view-mirrors': 'Het zicht naar achteren is weg, maar beide buitenspiegels zijn vrij',
    D1: 'Getinte voorruit of voorste zijruiten',
    D2: 'Geen zicht naar achteren, zonder die spiegels',
    D3: 'Verduistering die er niet af kan',
    D4: 'Een voorwerp zit het stuur, de pedalen of de versnellingspook in de weg',
    'load-hides-nothing': 'Niets, en hij steekt niet uit',
    D6: 'De kentekenplaat of de lichten',
    D7: 'Hij steekt verder uit dan is toegestaan',
    outside: 'Buiten',
    'cold-meals': 'Koude maaltijden',
    electric: 'Geschikt elektrisch apparaat',
    E1: 'Kooktoestel in het interieur',
    E2: 'Kooktoestel onder de achterklep of in een houten meubel',
    bedding: 'Slaapzak, dekens',
    'fitted-heater': 'Standkachel ingebouwd door een vakman',
    E3: 'Vlam of kachel',
    E4: 'Draaiende motor',
    E5: 'Zelf ingebouwde brandstofkachel',
    F5: 'Elektrische deken',
    'windows-ajar': 'Ruiten op een kier',
    'roof-open': 'Schuifdak de hele nacht open',
    E8: 'Alles is dicht, of de verduistering houdt de lucht tegen',
    'none-carried': 'Niets van dit alles',
    E6: 'Ingebouwde of aangesloten gasfles',
    E7: 'Brandstof',
    E10: 'Aggregaat in de auto of ertegenaan',
    'no-power': 'Geen installatie',
    'power-station': 'Powerstation',
    'wired-battery': 'Extra accu, met zekering en geschikte kabels',
    F1: 'Accu zonder zekering',
    F2: 'Omvormer te krachtig voor de 12V-aansluiting',
    F3: 'Blote of platgedrukte kabels',
    untouched:
      'Niets geboord, evenveel zitplaatsen als op het kentekenbewijs, deuren vrij van binnenuit',
    G1: 'Boorgat of vastgeschroefd meubel',
    G4: 'Ombouw zonder nieuwe goedkeuring',
    G5: 'Aantal zitplaatsen veranderd',
  },
  points: {
    A1: {
      why: 'Bij een botsing buigt een plank niet: niets houdt haar tegen, en ze schiet in één stuk door de auto.',
      instead:
        'een matras op een stoelbrug (een zachte steun die het gat achter de stoelen vult); anders een demontabel plateau, vastgesjord in de kofferbak voordat je rijdt, achterbank rechtop.',
    },
    A2: {
      why: 'Bij een botsing wordt een zwaar blok dat blijft staan naar voren geslingerd.',
      instead:
        'een kist of een bed dat je inklapt en in de kofferbak opbergt voordat je vertrekt, achterbank rechtop.',
    },
    A3: {
      why: 'Bij een botsing weegt lading tientallen keren haar eigen gewicht: elastiek of touw houdt haar niet tegen.',
      instead:
        'spanbanden aan de ogen in de kofferbak, met de lading laag tegen de rechtopstaande achterbank.',
    },
    A4: {
      why: 'Bij een botsing of een noodstop valt een hard voorwerp van boven naar beneden of vliegt het op hoofdhoogte.',
      instead:
        'harde en zware dingen op de vloer, tegen de rechtopstaande rugleuningen; onder het dak alleen zachte en lichte dingen, in een net.',
    },
    A5: {
      why: 'Bij een botsing wordt zware, losse lading een projectiel dat de rugleuningen kan laten bezwijken.',
      instead:
        'een plek op de vloer, tegen de rechtopstaande rugleuningen, en spanbanden aan de sjorpunten uit de handleiding.',
    },
    B1: {
      why: 'De rechtopstaande rugleuning houdt de lading tegen bij een botsing, en een verwijderde gordel beschermt niemand meer.',
      instead:
        'de achterbank en alle gordels houden: voor de nacht neerklappen, voor het rijden weer rechtop. Alleen stoelen die volgens de handleiding uitneembaar zijn, gaan eruit.',
    },
    B3: {
      why: 'Die verankering is gemaakt om een persoon in de gordel vast te houden, geen meubel.',
      instead:
        'een losstaand bed, vastgesjord aan de ogen in de kofferbak; de verankering van stoelen en gordels is alleen voor hen.',
    },
    B4: {
      why: 'Zonder tussenschot zit er bij een botsing niets meer tussen de lading en de voorstoelen.',
      instead:
        'het originele tussenschot houden en alle lading vastsjorren: het tussenschot vervangt het vastsjorren niet.',
    },
    B5: {
      why: 'De auto is ontworpen en getest met deze stoel, zijn gordel en zijn airbags; een meubel op die plek biedt daar niets van.',
      instead:
        'de voorstoel houden: voor de nacht naar voren schuiven en kantelen, voor het rijden terugzetten.',
    },
    B7: {
      why: 'Een airbag blaast zich in enkele milliseconden op: wat ervoor zit, vliegt weg, en een hoes kan hem tegenhouden.',
      instead:
        'de plaatsen van de airbags uit de handleiding vrij laten, vaak gemerkt met AIRBAG of SRS, en voor het rijden weghalen wat er zit.',
    },
    B9: {
      why: 'Bij een botsing kan een metalen gesp het hoofd of de nek verwonden.',
      instead: 'een band met een kunststof klikgesp.',
    },
    B10: {
      why: 'Zonder stoel of gordel houdt niets een passagier tegen. In Frankrijk reist iedereen zittend op een stoel, met de gordel om.',
      instead:
        'voor elke reiziger een stoel en een gordel houden; het bed is er alleen voor als je stilstaat.',
    },
    C1: {
      why: 'Zwaar gewicht hoog in de auto laat hem sneller kantelen, in een bocht of bij het uitwijken.',
      instead: 'zware dingen op de vloer, zo laag mogelijk, tegen de rechtopstaande rugleuningen.',
    },
    C2: {
      why: 'Bij het remmen trekt een auto die aan één kant beladen is, snel scheef.',
      instead: 'de lading verdelen over links en rechts.',
    },
    C3: {
      why: 'Zwaar gewicht ver achter de achterwielen maakt de voorkant lichter: de auto stuurt minder goed.',
      instead:
        'zware dingen naar voren halen in de kofferbak, op de vloer, tegen de rechtopstaande rugleuningen.',
    },
    C4: {
      why: 'Het dak draagt een beperkte last, vermeld in de handleiding, en al dat gewicht bovenop maakt de auto minder stabiel.',
      instead:
        'dakdragers die voor de auto bedoeld zijn, en een last, dragers inbegrepen, onder de grens uit de handleiding.',
    },
    C5: {
      why: 'In Frankrijk is het een overtreding om het maximumgewicht op het kentekenbewijs (daar PTAC) te overschrijden, en de auto kan worden stilgezet.',
      instead:
        'passagiers, inrichting, water en bagage optellen, en dan lichter maken tot je onder het maximumgewicht op het kentekenbewijs blijft.',
    },
    D1: {
      why: 'In Frankrijk is dit verboden: de voorruit en de voorste zijruiten moeten minstens 70% van het licht doorlaten.',
      instead:
        "heldere ruiten voorin, en verduistering die je 's avonds aanbrengt en voor het rijden weghaalt; alleen de achterste ruiten mogen getint zijn.",
    },
    D2: {
      why: 'In Frankrijk moet de bestuurder de weg achter zich in de gaten kunnen houden, wat de lading ook is.',
      instead: 'een inrichting onder de rand van de ruiten; anders twee goed vrije buitenspiegels.',
    },
    D3: {
      why: 'Verduistering die tijdens het rijden blijft zitten, geeft een dode hoek.',
      instead: "verduistering die je 's avonds aanbrengt en weghaalt voordat je vertrekt.",
    },
    D4: {
      why: 'De bestuurder kan niet meer vrij remmen, sturen of schakelen.',
      instead:
        'een bed dat achter de bestuurdersstoel ophoudt, zodat de bestuurdersplaats altijd vrij blijft.',
    },
    D6: {
      why: 'In Frankrijk moeten de kentekenplaat leesbaar en de achterlichten zichtbaar blijven, anders riskeer je een boete.',
      instead: 'een tweede kentekenplaat en een lichtbalk, zichtbaar achter de drager of de box.',
    },
    D7: {
      why: 'Te lange of te brede lading kan een voetganger, een fietser of een andere auto raken.',
      instead:
        'in Frankrijk niets dat vooraan uitsteekt, hoogstens 3 m achteraan, hoogstens 2,55 m breed, alles stevig vastgemaakt.',
    },
    E1: {
      why: 'Een brandend kooktoestel in de auto geeft kans op brand en op koolmonoxide, een dodelijk gas zonder geur.',
      instead:
        'een keuken die naar buiten gaat en daar wordt aangestoken; aan boord een waterkoker op een powerstation.',
    },
    E2: {
      why: 'Hout, het matras, stof en de bekleding van de achterklep kunnen vlam vatten.',
      instead: 'een kooktoestel buiten, op een tafel, minstens 1 m van alles wat kan branden.',
    },
    E3: {
      why: 'Een vlam in de auto geeft koolmonoxide af, een dodelijk gas dat je niet opmerkt.',
      instead:
        'je warm houden met je beddengoed: een slaapzak voor strenge kou, een kruik, warme nachtkleding.',
    },
    E4: {
      why: 'Slapen met draaiende motor geeft kans op vergiftiging door uitlaatgassen, vooral als sneeuw de uitlaat verstopt.',
      instead:
        'je warm houden met je beddengoed, en de stroom voor de nacht uit een powerstation halen.',
    },
    E5: {
      why: 'Door een slechte inbouw kan koolmonoxide vrijkomen, een dodelijk gas zonder geur.',
      instead: 'een kachel die een specialist inbouwt en controleert, met een koolmonoxidemelder.',
    },
    E6: {
      why: 'Het gas is zwaarder dan lucht: bij een lek hoopt het zich op de vloer op en kan het ontploffen.',
      instead: 'een fles die je buiten aansluit en gebruikt, nooit in de auto.',
    },
    E7: {
      why: 'Benzinedampen hopen zich op in een gesloten ruimte en kunnen vlam vatten.',
      instead: 'de brandstof buiten het interieur bewaren, in een geventileerde bak.',
    },
    E8: {
      why: 'Met dichte ruiten wordt de lucht niet meer ververst: de CO2 die je uitademt, hoopt zich op.',
      instead:
        'minstens één ruit de hele nacht op een kier, van minstens 1,5 cm, met verduistering die lucht doorlaat.',
    },
    E9: {
      why: 'Met drie personen in de auto raakt de lucht veel sneller op dan met twee.',
      instead: 'alle vier de ruiten minstens 2 cm open, of twee ruiten minstens een derde open.',
    },
    E10: {
      why: 'Een aggregaat geeft koolmonoxide af, dat door de kieren van de ruiten binnenkomt.',
      instead:
        'een powerstation, opgeladen aan het stopcontact, met een zonnepaneel of tijdens het rijden.',
    },
    F1: {
      why: 'Zonder zekering maakt kortsluiting de kabels heet en kan er brand ontstaan.',
      instead:
        'een draagbaar powerstation, zonder iets te bedraden; anders bedrading met een zekering, door een vakman gedaan.',
    },
    F2: {
      why: 'Een te krachtige omvormer (hij maakt van de 12 V van de auto 230 V) oververhit de aansluiting, met kans op brand.',
      instead:
        'een omvormer onder de grens van de aansluiting, vermeld in de handleiding; voor meer vermogen een powerstation.',
    },
    F3: {
      why: 'Een beschadigde kabel kan kortsluiting en brand veroorzaken.',
      instead:
        'onbeschadigde kabels, weg van de deuren en de stoelrails, op een circuit met een zekering.',
    },
    F5: {
      why: 'Opgevouwen of klem onder het matras kan een elektrische deken oververhit raken en vlam vatten.',
      instead: 'een slaapzak voor strenge kou en een kruik.',
    },
    G1: {
      why: 'In Frankrijk valt een vaste inrichting in een grijs gebied: de verzekeraar en het keuringsstation kunnen er verschillend over oordelen.',
      instead:
        'een losstaande inrichting, zonder iets vast te maken, die er in een paar minuten uit is.',
    },
    G4: {
      why: 'In Frankrijk vraagt een grote ombouw een nieuwe goedkeuring van de voertuigdienst (de DREAL) en daarna een aangepast kentekenbewijs.',
      instead:
        'een losstaande inrichting die de auto niet verandert; anders de aanvraag van de goedkeuring voordat je rijdt.',
    },
    G5: {
      why: 'In Frankrijk staat het aantal zitplaatsen op het kentekenbewijs, en een ontbrekende stoel wordt bij de keuring genoteerd.',
      instead: 'de stoelen houden, of ze terugzetten op hun originele verankering.',
    },
    I1: {
      why: 'Alleen in de auto kan een kind aan de bediening komen of de handrem losmaken.',
      instead: 'kinderen slapen bij een volwassene.',
    },
    I2: {
      why: 'Zonder zijn plaats en zijn gordel houdt het kinderzitje het kind bij een botsing niet meer tegen.',
      instead: 'de plaats van het kinderzitje vrij houden, met de gordel.',
    },
  },
};
