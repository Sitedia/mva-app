/**
 * The texts of « Vérifier mon aménagement » (CHECK-01, DEC-418), in German, in the shape of the French ones.
 */
import type { LayoutCheckMessages } from './layout-check.fr';

export const layoutCheckMessages: LayoutCheckMessages = {
  title: 'Meinen Ausbau prüfen',
  metaTitle: 'Meinen Autoausbau prüfen',
  description:
    'Bett, Stauraum, Gewicht, Luft, Heizung, Strom: Beantworte ein paar Fragen und sieh, was du an deinem ausgebauten Auto ändern solltest.',
  intro:
    'Eine Frage nach der anderen zu deinem ausgebauten Auto. Am Ende siehst du, was zu ändern ist, was zu prüfen ist und was schon gut gemacht ist.',
  shortNotice:
    'Dieses Ergebnis ist eine Hilfe: Maßgeblich sind immer die Betriebsanleitung und das Gesetz.',
  notice:
    'Dieses Ergebnis ist eine Hilfe auf Grundlage deiner Antworten. Es ersetzt weder die Betriebsanleitung des Herstellers noch das Gesetz und bindet weder die Polizei noch die Prüfstelle für die Hauptuntersuchung noch deine Versicherung. Frag im Zweifel dort nach, bevor du losfährst.',
  memory: 'Deine Antworten bleiben in diesem Browser: Die Website erhält sie nie.',
  car: 'Hat dein Auto etwas davon? Wenn nicht, fang direkt an.',
  start: 'Anfangen',
  position: (rank, count) => `Frage ${rank} von ${count}`,
  severalChoices: 'Mehrere Antworten möglich',
  previous: 'Zurück',
  next: 'Weiter',
  later: 'Weiter, ich ändere es später',
  lesson: 'Die Lektion lesen',
  severities: { danger: 'Gefahr', important: 'Wichtig', notice: 'Gut zu wissen' },
  insteadLabel: 'Stattdessen:',
  resultTitle: 'Dein Ergebnis',
  answeredOn: date => `Nach deinen Antworten vom ${date}.`,
  toFix: 'Zu ändern',
  nothingToFix: 'Nach deinen Antworten gibt es nichts zu ändern.',
  toCheck: 'Zu prüfen',
  toCheckHelp:
    'Sieh dir diese Punkte an deinem Auto und in der Betriebsanleitung an und beantworte dann die Frage.',
  done: 'Schon gut gemacht',
  review: 'Zurück zur Frage',
  gearList: 'Meine Checkliste vorbereiten',
  erase: 'Meine Antworten löschen',
  questions: {
    sleepers: 'Wer schläft im Auto?',
    'air-for-three': 'Zu dritt oder mehr: Wie kommt nachts Luft herein?',
    'bed-on-the-road': 'Was wird beim Fahren aus dem Bett?',
    'heavy-loads': 'Was hält die schweren Lasten (Batterie, Wasser, Kühlbox)?',
    overhead: 'Was ist über den Köpfen?',
    bench: 'Die Rückbank und die Gurte?',
    'front-seats': 'Die Vordersitze?',
    belts: 'Hat unterwegs jeder seinen Sitz und seinen Gurt?',
    bulkhead: 'Transporter: die Trennwand hinter den Sitzen?',
    weight: 'Wo ist das Gewicht?',
    view: 'Was siehst du am Steuer?',
    'outside-load': 'Fahrradträger oder Außenbox: Was verdeckt sie?',
    cooking: 'Wo kochst du?',
    warmth: 'Wie bleibst du nachts warm?',
    air: 'Wie erneuert sich nachts die Luft?',
    carried: 'Was transportierst du im Innenraum?',
    power: 'Woher kommt der Strom?',
    bodywork: 'Die Karosserie, die Papiere und die Türen?',
  },
  choices: {
    van: 'Eine originale Trennwand hinter den Sitzen: Es ist ein Transporter',
    rack: 'Einen Fahrradträger oder eine Außenbox',
    unsure: 'Ich weiß es nicht',
    'one-adult': 'Ein Erwachsener',
    'two-adults': 'Zwei Erwachsene',
    'adults-and-child': 'Erwachsene und ein Kind',
    'three-or-more': 'Drei Personen oder mehr',
    I1: 'Ein Kind allein',
    'wide-openings': 'Mehrere, größere Öffnungen',
    E9: 'Wie zu zweit',
    'mattress-stowed': 'Matratze oder Schaumstoff, verstaut',
    'board-stowed':
      'Brett, Lattenrost oder Box, abgebaut und im Kofferraum verkeilt, Rückbank aufgestellt',
    A1: 'Brett oder Lattenrost bleibt an seinem Platz',
    A2: 'Box oder Bett bleibt aufgebaut',
    straps: 'Gurte an den Verzurrösen',
    'nothing-heavy': 'Nichts Schweres an Bord',
    A3: 'Gummibänder, Spanner oder Schnur',
    A5: 'Nichts',
    'nothing-rigid': 'Nichts Hartes',
    A4: 'Ein Regal, ein Tisch oder ein Brett',
    'bench-original': 'Original, an ihrem Platz',
    'seats-removed': 'Sitze so ausgebaut, wie es die Betriebsanleitung vorsieht',
    B1: 'Anders ausgebaut, als es die Betriebsanleitung vorsieht',
    B3: 'Möbel oder Bett an ihren Verankerungen befestigt',
    'front-original': 'Original, nichts vor den Airbags',
    B5: 'Sitz ausgebaut',
    B7: 'Bezug oder Zubehör über einem Airbag',
    B9: 'Metallschnalle an der Kopfstütze',
    'belt-for-all': 'Ja, Kindersitz eingeschlossen',
    B10: 'Nein',
    I2: 'Kein Platz mehr für den Kindersitz',
    'bulkhead-in-place': 'An ihrem Platz',
    B4: 'Ausgebaut',
    'weight-low': 'Unten, verteilt, unter dem zulässigen Gesamtgewicht im Fahrzeugschein',
    C1: 'Oben',
    C4: 'Dach stärker beladen, als die Betriebsanleitung erlaubt',
    C2: 'Nur auf einer Seite',
    C3: 'Weit hinten',
    C5: 'Über dem zulässigen Gesamtgewicht',
    'view-clear': 'Alles',
    'view-mirrors': 'Hinten ist die Sicht verdeckt, aber beide Außenspiegel sind frei',
    D1: 'Getönte Frontscheibe oder vordere Seitenscheiben',
    D2: 'Sicht nach hinten verdeckt, ohne diese Spiegel',
    D3: 'Verdunkelung, die sich nicht abnehmen lässt',
    D4: 'Ein Gegenstand stört Lenkrad, Pedale oder Schalthebel',
    'load-hides-nothing': 'Nichts, und sie steht nicht über',
    D6: 'Das Kennzeichen oder die Leuchten',
    D7: 'Sie überschreitet die erlaubten Maße',
    outside: 'Draußen',
    'cold-meals': 'Kalte Mahlzeiten',
    electric: 'Passendes Elektrogerät',
    E1: 'Kocher im Innenraum',
    E2: 'Kocher unter der Heckklappe oder in einem Holzmöbel',
    bedding: 'Schlafsack, Decken',
    'fitted-heater': 'Standheizung, vom Fachbetrieb eingebaut',
    E3: 'Flamme oder Ofen',
    E4: 'Laufender Motor',
    E5: 'Selbst eingebaute Kraftstoffheizung',
    F5: 'Heizdecke',
    'windows-ajar': 'Fenster einen Spalt offen',
    'roof-open': 'Schiebedach die ganze Nacht offen',
    E8: 'Alles ist zu, oder die Verdunkelungen lassen keine Luft durch',
    'none-carried': 'Nichts davon',
    E6: 'Eingebaute oder angeschlossene Gasflasche',
    E7: 'Kraftstoff',
    E10: 'Stromerzeuger im Auto oder direkt daneben',
    'no-power': 'Keine Anlage',
    'power-station': 'Powerstation',
    'wired-battery': 'Zusatzbatterie mit Sicherung und passenden Kabeln',
    F1: 'Batterie ohne Sicherung',
    F2: 'Spannungswandler zu stark für die 12-V-Steckdose',
    F3: 'Blanke oder gequetschte Kabel',
    untouched: 'Nichts gebohrt, so viele Sitzplätze wie im Fahrzeugschein, Türen von innen frei',
    G1: 'Bohrung oder angeschraubtes Möbel',
    G4: 'Umbau ohne neue Abnahme',
    G5: 'Zahl der Sitzplätze geändert',
  },
  points: {
    A1: {
      why: 'Bei einem Aufprall gibt ein Brett nicht nach: Nichts hält es zurück, und es schießt in einem Stück durch den Innenraum.',
      instead:
        'eine Matratze auf einer Sitzbrücke (einer weichen Auflage, die die Lücke hinter den Sitzen füllt); sonst eine zerlegbare Liegefläche, die vor der Fahrt im Kofferraum festgezurrt wird, Rückbank aufgestellt.',
    },
    A2: {
      why: 'Bei einem Aufprall wird ein schwerer Block, der stehen bleibt, nach vorn geschleudert.',
      instead:
        'eine Box oder ein Bett, das sich zusammenklappen und vor der Fahrt im Kofferraum verstauen lässt, Rückbank aufgestellt.',
    },
    A3: {
      why: 'Bei einem Aufprall wiegt eine Last ein Vielfaches ihres Gewichts: Ein Gummiband oder eine Schnur hält sie nicht.',
      instead:
        'Zurrgurte an den Ösen im Kofferraum, die Last tief unten an der aufgestellten Rückbank.',
    },
    A4: {
      why: 'Bei einem Aufprall oder einer Bremsung fällt ein harter Gegenstand von oben herab oder fliegt auf Kopfhöhe.',
      instead:
        'Hartes und Schweres auf dem Boden an den aufgestellten Lehnen; unter dem Dach nur Weiches und Leichtes, in einem Netz.',
    },
    A5: {
      why: 'Bei einem Aufprall wird eine schwere, lose Last zum Geschoss und kann die Lehnen durchbrechen.',
      instead:
        'ein Platz auf dem Boden an den aufgestellten Lehnen und Gurte an den Verzurrösen, die die Betriebsanleitung nennt.',
    },
    B1: {
      why: 'Die aufgestellte Lehne hält bei einem Aufprall die Ladung zurück, und ein ausgebauter Gurt schützt niemanden mehr.',
      instead:
        'die Rückbank und alle Gurte behalten: für die Nacht umklappen, vor der Fahrt aufstellen. Nur Sitze, die laut Betriebsanleitung herausnehmbar sind, kommen heraus.',
    },
    B3: {
      why: 'Diese Verankerungen sind dafür gebaut, eine angeschnallte Person zu halten, kein Möbel.',
      instead:
        'ein frei stehendes Bett, an den Verzurrösen im Kofferraum festgezurrt; die Verankerungen der Sitze und Gurte dienen nur ihnen.',
    },
    B4: {
      why: 'Ohne Trennwand steht bei einem Aufprall nichts mehr zwischen der Ladung und den Vordersitzen.',
      instead:
        'die originale Trennwand behalten und jede Last festzurren: Die Trennwand ersetzt das Festzurren nicht.',
    },
    B5: {
      why: 'Das Auto wurde mit diesem Sitz, seinem Gurt und seinen Airbags entwickelt und getestet; ein Möbel an seiner Stelle bietet nichts davon.',
      instead:
        'den Vordersitz behalten: für die Nacht nach vorn schieben und neigen, vor der Fahrt zurückstellen.',
    },
    B7: {
      why: 'Ein Airbag entfaltet sich in wenigen Millisekunden: Was davor liegt, wird weggeschleudert, und ein Bezug kann ihn am Austreten hindern.',
      instead:
        'die Airbag-Stellen aus der Betriebsanleitung frei lassen, oft mit AIRBAG oder SRS gekennzeichnet, und vor der Fahrt entfernen, was dort liegt.',
    },
    B9: {
      why: 'Bei einem Aufprall kann eine Metallschnalle Kopf oder Hals verletzen.',
      instead: 'ein Gurt mit Steckschnalle aus Kunststoff.',
    },
    B10: {
      why: 'Ohne Sitz und Gurt hält einen Mitfahrer nichts zurück. In Frankreich fährt jeder angeschnallt auf einem Sitz mit.',
      instead:
        'für jeden Mitfahrer einen Sitz und einen Gurt behalten; das Bett ist nur für den Stand.',
    },
    C1: {
      why: 'Schweres weit oben macht das Auto kippanfälliger, in der Kurve oder beim Ausweichen.',
      instead: 'Schweres auf den Boden, so tief wie möglich, an die aufgestellten Lehnen.',
    },
    C2: {
      why: 'Beim Bremsen zieht ein einseitig beladenes Auto leicht aus der Spur.',
      instead: 'die Last links und rechts verteilen.',
    },
    C3: {
      why: 'Schweres weit hinter den Hinterrädern entlastet die Vorderachse: Das Auto lenkt schlechter.',
      instead:
        'Schweres im Kofferraum nach vorn holen, auf den Boden, an die aufgestellten Lehnen.',
    },
    C4: {
      why: 'Das Dach trägt nur eine begrenzte Last, die in der Betriebsanleitung steht, und so viel Gewicht oben macht das Auto unruhiger.',
      instead:
        'Dachträger, die für das Auto vorgesehen sind, und eine Last samt Träger unter dem Grenzwert der Betriebsanleitung.',
    },
    C5: {
      why: 'In Frankreich ist es ein Verstoß, das zulässige Gesamtgewicht im Fahrzeugschein (dort PTAC) zu überschreiten, und das Auto kann stillgelegt werden.',
      instead:
        'Mitfahrer, Ausbau, Wasser und Gepäck zusammenzählen und dann abspecken, bis das zulässige Gesamtgewicht im Fahrzeugschein eingehalten ist.',
    },
    D1: {
      why: 'In Frankreich ist das verboten: Die Frontscheibe und die vorderen Seitenscheiben müssen mindestens 70 % des Lichts durchlassen.',
      instead:
        'klare Scheiben vorn und Verdunkelungen, die du abends anbringst und vor der Fahrt abnimmst; nur die hinteren Scheiben dürfen getönt sein.',
    },
    D2: {
      why: 'In Frankreich muss der Fahrer die Straße hinter sich beobachten können, egal wie beladen ist.',
      instead: 'ein Ausbau unterhalb der Fensterkante; sonst zwei ganz freie Außenspiegel.',
    },
    D3: {
      why: 'Eine Verdunkelung, die beim Fahren dranbleibt, erzeugt einen toten Winkel.',
      instead: 'Verdunkelungen, die du abends anbringst und vor der Fahrt abnimmst.',
    },
    D4: {
      why: 'Der Fahrer kann nicht mehr ungehindert bremsen, lenken oder schalten.',
      instead:
        'ein Bett, das hinter dem Fahrersitz endet, damit der Fahrerplatz jederzeit frei bleibt.',
    },
    D6: {
      why: 'In Frankreich müssen das Kennzeichen lesbar und die Rückleuchten sichtbar bleiben, sonst droht ein Bußgeld.',
      instead:
        'ein zweites Kennzeichen und eine Leuchtenleiste, sichtbar hinter dem Träger oder der Box.',
    },
    D7: {
      why: 'Eine zu lange oder zu breite Ladung kann Fußgänger, Radfahrer oder andere Autos treffen.',
      instead:
        'in Frankreich vorn kein Überstand, hinten höchstens 3 m, höchstens 2,55 m breit, alles fest verzurrt.',
    },
    E1: {
      why: 'Ein im Auto angezündeter Kocher bringt Brandgefahr und Kohlenmonoxid, ein tödliches Gas ohne Geruch.',
      instead:
        'eine Küche, die nach draußen kommt und dort angezündet wird; im Auto ein Wasserkocher an der Powerstation.',
    },
    E2: {
      why: 'Holz, Matratze, Stoff und die Verkleidung der Heckklappe können Feuer fangen.',
      instead:
        'ein Kocher draußen auf einem Tisch, mindestens 1 m von allem entfernt, was brennen kann.',
    },
    E3: {
      why: 'Eine Flamme im Innenraum erzeugt Kohlenmonoxid, ein tödliches Gas, das du nicht bemerkst.',
      instead: 'Wärme über das Bettzeug: Winterschlafsack, Wärmflasche, warme Nachtwäsche.',
    },
    E4: {
      why: 'Bei laufendem Motor zu schlafen kann zu einer Abgasvergiftung führen, vor allem wenn Schnee den Auspuff verstopft.',
      instead: 'Wärme über das Bettzeug und Strom für die Nacht aus einer Powerstation.',
    },
    E5: {
      why: 'Bei einem schlechten Einbau kann Kohlenmonoxid austreten, ein tödliches Gas ohne Geruch.',
      instead: 'eine Heizung, die ein Fachbetrieb einbaut und prüft, mit Kohlenmonoxidmelder.',
    },
    E6: {
      why: 'Das Gas ist schwerer als Luft: Bei einem Leck sammelt es sich am Boden und kann explodieren.',
      instead: 'eine Flasche, die draußen angeschlossen und benutzt wird, nie im Auto.',
    },
    E7: {
      why: 'Benzindämpfe sammeln sich in einem geschlossenen Raum und können sich entzünden.',
      instead: 'den Kraftstoff außerhalb des Innenraums lagern, in einem belüfteten Behälter.',
    },
    E8: {
      why: 'Bei geschlossenen Fenstern erneuert sich die Luft nicht mehr: Das ausgeatmete CO2 sammelt sich an.',
      instead:
        'mindestens ein Fenster die ganze Nacht offen, mindestens 1,5 cm, mit Verdunkelungen, die Luft durchlassen.',
    },
    E9: {
      why: 'Zu dritt wird die Luft im Auto viel schneller schlecht als zu zweit.',
      instead: 'alle vier Fenster mindestens 2 cm offen oder zwei Fenster mindestens ein Drittel.',
    },
    E10: {
      why: 'Ein Stromerzeuger gibt Kohlenmonoxid ab, das durch die Fensterspalte hereinkommt.',
      instead: 'eine Powerstation, geladen an der Steckdose, mit dem Solarpanel oder beim Fahren.',
    },
    F1: {
      why: 'Ohne Sicherung erhitzt ein Kurzschluss die Kabel und kann einen Brand auslösen.',
      instead:
        'eine tragbare Powerstation, ganz ohne Verkabelung; sonst eine Verkabelung mit Sicherung vom Fachbetrieb.',
    },
    F2: {
      why: 'Ein zu starker Spannungswandler (er macht aus den 12 V des Autos 230 V) überhitzt die Steckdose, mit Brandgefahr.',
      instead:
        'ein Spannungswandler unter dem Grenzwert der Steckdose aus der Betriebsanleitung; für mehr Leistung eine Powerstation.',
    },
    F3: {
      why: 'Ein beschädigtes Kabel kann einen Kurzschluss und einen Brand auslösen.',
      instead:
        'unbeschädigte Kabel, weg von Türen und Sitzschienen, an einem Stromkreis mit Sicherung.',
    },
    F5: {
      why: 'Gefaltet oder unter der Matratze eingeklemmt kann eine Heizdecke überhitzen und Feuer fangen.',
      instead: 'ein Winterschlafsack und eine Wärmflasche.',
    },
    G1: {
      why: 'In Frankreich liegt ein fester Ausbau in einer Grauzone: Versicherung und Prüfstelle können ihn unterschiedlich beurteilen.',
      instead: 'ein frei stehender Ausbau ohne Befestigung, der in wenigen Minuten draußen ist.',
    },
    G4: {
      why: 'In Frankreich verlangt ein wesentlicher Umbau eine neue Abnahme durch die Fahrzeugbehörde (DREAL) und danach geänderte Fahrzeugpapiere.',
      instead:
        'ein frei stehender Ausbau, der das Auto nicht verändert; sonst der Antrag auf Abnahme, bevor du fährst.',
    },
    G5: {
      why: 'In Frankreich nennt der Fahrzeugschein die Zahl der Sitzplätze, und ein fehlender Sitz wird bei der Hauptuntersuchung vermerkt.',
      instead: 'die Sitze behalten oder an ihren originalen Verankerungen wieder einbauen.',
    },
    I1: {
      why: 'Allein im Auto kann ein Kind an die Bedienelemente kommen oder die Handbremse lösen.',
      instead: 'Kinder schlafen mit einem Erwachsenen.',
    },
    I2: {
      why: 'Ohne seinen Platz und seinen Gurt hält der Kindersitz das Kind bei einem Aufprall nicht mehr.',
      instead: 'den Platz des Kindersitzes samt Gurt frei halten.',
    },
  },
};
