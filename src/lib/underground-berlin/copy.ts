// Words and sources for "Underground Berlin", English and German.
// House rule: no claim without evidence. The numbers were checked against the
// linked sources on 2026-12-25. Two of those pages could only be read as search
// excerpts that day, not in full: BER Airport and SZ Dossier. If you change a
// number, check it at the source first, and change COUNTS in network.ts with it
// when a picture counts it out.
import type { LineId } from './network'
import { COUNTS, RATES } from './network'

export type Lang = 'en' | 'de'
export type Text = Record<Lang, string>
export interface Source {
  label: Text
  url: string
}
export interface StationCopy {
  name: Text
  /** Label on the map when the name needs a line break ("|") there. */
  mapLabel?: string
  figure: Text
  claim: Text
  body: Text
  takes: Text
  forgets: Text
  status: Text
  /** What the mosaic shows, and what in it is made up. {cards} is filled in by the browser. */
  wall: Text
  /** Label of the running count next to the station name. */
  live?: Text
  exit: Source
  sources: Source[]
}

const same = (s: string): Text => ({ en: s, de: s })
const count = (n: number): Text => ({ en: n.toLocaleString('en-GB'), de: n.toLocaleString('de-DE') })

export const LINE_COPY: Record<LineId, { name: Text; takes: Text }> = {
  face: { name: { en: 'Face', de: 'Gesicht' }, takes: { en: 'takes how you look', de: 'nimmt, wie du aussiehst' } },
  movement: { name: { en: 'Movement', de: 'Bewegung' }, takes: { en: 'takes how you move', de: 'nimmt, wie du dich bewegst' } },
  place: { name: { en: 'Place', de: 'Ort' }, takes: { en: 'takes where you are', de: 'nimmt, wo du bist' } },
  file: { name: { en: 'File', de: 'Akte' }, takes: { en: 'keeps it', de: 'behält es' } },
  countback: { name: { en: 'Countback', de: 'Gegenmessung' }, takes: { en: 'lets you do the counting', de: 'zählt zurück' } },
}

export const COPY: Record<string, StationCopy> = {
  ber: {
    name: { en: 'BER Airport', de: 'Flughafen BER' },
    figure: { en: '3 years + 1 day', de: '3 Jahre + 1 Tag' },
    claim: {
      en: 'That is how long the EU’s entry system keeps four of your fingerprints and an image of your face.',
      de: 'So lange bleiben vier Fingerabdrücke und ein Gesichtsbild im Einreisesystem der EU.',
    },
    body: {
      en: 'It applies to people who enter visa-free, without an EU passport, for a short stay. Since 10 April 2026 the system has been in full operation at every German airport and seaport. At BER, kiosks in front of passport control take passport, face and fingers. If no exit is recorded, the data stays for five years.',
      de: 'Betroffen ist, wer visumfrei und ohne EU-Pass für kurze Zeit einreist. Seit dem 10. April 2026 läuft das System an allen deutschen Flug- und Seehäfen voll. Am BER erfassen Automaten vor der Grenzkontrolle Pass, Gesicht und Finger. Fehlt die Ausreise im System, bleiben die Daten fünf Jahre.',
    },
    takes: { en: 'Your face and four fingers', de: 'Gesicht und vier Finger' },
    forgets: { en: '3 years and 1 day after you leave', de: '3 Jahre und 1 Tag nach der Ausreise' },
    status: { en: 'In operation', de: 'in Betrieb' },
    wall: { en: 'Four fingertips of the right hand, no thumb, the way the kiosk wants them.', de: 'Vier Fingerkuppen der rechten Hand ohne Daumen, so wie das Gerät sie verlangt.' },
    exit: { label: { en: 'Your rights in the entry system', de: 'Deine Rechte im Einreisesystem' }, url: 'https://www.bfdi.bund.de/DE/Buerger/Inhalte/Polizei-Strafjustiz/International/Neue_europaeische_Systeme.html?nn=340980' },
    sources: [
      { label: { en: 'BER Airport on the system', de: 'Flughafen BER zum System' }, url: 'https://ber.berlin-airport.de/de/fliegen/kontrollen/pass-und-ausweiskontrolle/ees.html' },
      { label: { en: 'Federal Police, 13 April 2026', de: 'Bundespolizei, 13. April 2026' }, url: 'https://bundespolizei.de/fileadmin/user_upload/Downloads/Aktuelles/Pressemitteilungen/2026/Pressemitteilung_Vollinbetriebnahme_EES.pdf' },
      { label: { en: 'Data protection commissioner on storage periods', de: 'Bundesdatenschutzbeauftragte zu den Speicherfristen' }, url: 'https://www.bfdi.bund.de/DE/Buerger/Inhalte/Polizei-Strafjustiz/International/Neue_europaeische_Systeme.html?nn=340980' },
    ],
  },
  suedkreuz: {
    name: same('Südkreuz'),
    figure: count(COUNTS.passersBy),
    claim: { en: 'people a day passed the test cameras. 312 of them had volunteered.', de: 'Menschen am Tag liefen durch die Testkameras. Zugestimmt hatten 312.' },
    body: {
      en: 'For a year, until 31 July 2018, the Federal Police tried out face recognition here on three of the station’s 77 cameras. In the second phase the combined system gave a false match for 0.34 percent of the people it was not looking for. The interior ministry called the test a success.',
      de: 'Ein Jahr lang, bis zum 31. Juli 2018, erprobte die Bundespolizei hier Gesichtserkennung an drei der 77 Bahnhofskameras. In der zweiten Phase schlug das Gesamtsystem bei 0,34 Prozent der Unbeteiligten falsch an. Das Innenministerium nannte den Test einen Erfolg.',
    },
    takes: { en: 'Your face', de: 'Gesicht' },
    forgets: { en: 'Footage after up to 30 days', de: 'Bilder nach bis zu 30 Tagen' },
    status: { en: 'Test ended on 31 July 2018', de: 'Test beendet am 31. Juli 2018' },
    wall: {
      en: `One white figure for every ${RATES.strangersPerVolunteer} dark ones. That is 312 volunteers against 26,000 people a day.`,
      de: `Eine weiße Figur auf ${RATES.strangersPerVolunteer} dunkle. So verhalten sich 312 Freiwillige zu 26.000 Menschen am Tag.`,
    },
    exit: { label: { en: 'Read the police report yourself', de: 'Den Abschlussbericht selbst lesen' }, url: 'https://bundespolizei.de/fileadmin/user_upload/Downloads/Aktuelles/VDateien/180918_Abschlussbericht_Teilprojekt_1_Biometrische_Gesichtserkennung_Sicherheitsbahnhof.pdf' },
    sources: [
      { label: { en: 'Bundestag 19/6076 (26,000 a day)', de: 'Bundestag 19/6076 (26.000 am Tag)' }, url: 'https://dserver.bundestag.de/btd/19/060/1906076.pdf' },
      { label: { en: 'Bundestag 19/3750 (312 volunteers)', de: 'Bundestag 19/3750 (312 Freiwillige)' }, url: 'https://dserver.bundestag.de/btd/19/037/1903750.pdf' },
      { label: { en: 'Final report of the Federal Police', de: 'Abschlussbericht der Bundespolizei' }, url: 'https://bundespolizei.de/fileadmin/user_upload/Downloads/Aktuelles/VDateien/180918_Abschlussbericht_Teilprojekt_1_Biometrische_Gesichtserkennung_Sicherheitsbahnhof.pdf' },
      { label: { en: 'Interior ministry, October 2018', de: 'Innenministerium, Oktober 2018' }, url: 'https://www.bmi.bund.de/SharedDocs/pressemitteilungen/DE/2018/10/gesichtserkennung-suedkreuz.html' },
    ],
  },
  alexanderplatz: {
    name: same('Alexanderplatz'),
    figure: same('?'),
    claim: { en: 'The operator could not say how many iris codes it had deleted.', de: 'Wie viele Iris-Codes gelöscht wurden, konnte der Betreiber nicht sagen.' },
    body: {
      en: 'In late 2023 an Orb by Worldcoin, now called World, stood in the Saturn store on Alexanderplatz. It scans eyes and turns each iris into a code. In December 2024 the Bavarian data protection authority ordered World to delete data it had collected without a sufficient legal basis. World says it had already deleted the codes in May 2024, and announced an appeal.',
      de: 'Ende 2023 stand im Saturn am Alexanderplatz ein Orb von Worldcoin, heute World. Er scannt Augen und macht aus jeder Iris einen Code. Im Dezember 2024 ordnete die bayerische Datenschutzaufsicht an, Daten zu löschen, die ohne ausreichende Rechtsgrundlage erhoben worden waren. World sagt, die Codes seien schon im Mai 2024 gelöscht worden, und kündigte Rechtsmittel an.',
    },
    takes: { en: 'Your iris', de: 'Iris' },
    forgets: { en: 'Disputed', de: 'strittig' },
    status: { en: 'On site in 2023, today unknown', de: '2023 vor Ort, heute offen' },
    wall: { en: 'An iris made of tiles. It follows you.', de: 'Eine Iris aus Kacheln. Sie folgt dir.' },
    exit: { label: { en: 'Template letter: demand deletion', de: 'Musterbrief: Löschung verlangen' }, url: 'https://www.datenschutz-berlin.de/buergerinnen-und-buerger/selbstdatenschutz/ueberpruefung-ihrer-daten' },
    sources: [
      { label: { en: 'World on its Berlin Orbs, December 2023', de: 'World zu den Berliner Orbs, Dezember 2023' }, url: 'https://world.org/blog/announcements/interest-world-id-continues-grow-iberia-500k-verifications' },
      { label: { en: 'Bavarian authority, 19 December 2024', de: 'Bayerische Aufsicht, 19. Dezember 2024' }, url: 'https://www.lda.bayern.de/media/pm/pm2024_08_en.pdf' },
      { label: { en: 'DL News, 10 July 2025', de: 'DL News, 10. Juli 2025' }, url: 'https://www.dlnews.com/articles/web3/altman-crypto-venture-world-pauses-iris-scanning-in-germany' },
    ],
  },
  'schoenhauser-allee': {
    name: same('Schönhauser Allee'),
    figure: count(COUNTS.supermarketCameras),
    claim: { en: 'cameras hang in one supermarket of 380 square metres.', de: 'Kameras hängen in einem Supermarkt von 380 Quadratmetern.' },
    body: {
      en: 'On top of that come more than 1,000 weight sensors in the shelves. Since November 2022 you could leave the REWE at Schönhauser Allee 130 without stopping at a till. REWE says the system recognises goods, not faces. The trial ends in early January 2027. When the cameras come down is still open.',
      de: 'Dazu kommen über 1.000 Gewichtssensoren in den Regalen. Seit November 2022 konnte man den REWE an der Schönhauser Allee 130 verlassen, ohne an einer Kasse zu halten. Erkannt werden laut REWE Waren, keine Gesichter. Anfang Januar 2027 endet der Versuch. Wann die Kameras abgebaut werden, ist offen.',
    },
    takes: { en: 'Every reach into the shelf', de: 'jeden Griff ins Regal' },
    forgets: { en: 'We found no public figure', de: 'keine öffentliche Angabe gefunden' },
    status: { en: 'Ends in early January 2027', de: 'endet Anfang Januar 2027' },
    wall: { en: 'There are exactly 400 eyes. They follow you.', de: 'Es sind genau 400 Augen. Sie folgen dir.' },
    exit: { label: { en: 'Template letter: ask what they store', de: 'Musterbrief: Auskunft über deine Daten' }, url: 'https://www.datenschutz-berlin.de/buergerinnen-und-buerger/selbstdatenschutz/ueberpruefung-ihrer-daten' },
    sources: [
      { label: { en: 'Berliner Zeitung, 10 November 2022', de: 'Berliner Zeitung, 10. November 2022' }, url: 'https://www.berliner-zeitung.de/article/wie-klauen-nur-legal-supermarkt-40-in-berlin-eroeffnet-285294' },
      { label: { en: 'REWE Group on the launch', de: 'REWE Group zum Start' }, url: 'https://www.rewe-group.com/de/presse-und-medien/newsroom/pressemitteilungen/offizieller-start-in-berlin-rewe-pickgo-bringt-hybriden-supermarkt-mit-kassenloser-bezahlmoeglichkeit-fuer-alle-kundinnen-und-kunden-in-die-hauptstadt' },
      { label: { en: 'Monsterdealz on the end of the trial, 2026', de: 'Monsterdealz zum Ende des Versuchs, 2026' }, url: 'https://www.monsterdealz.de/magazin/rewe-pick-and-go' },
    ],
  },
  oberbaumbruecke: {
    name: same('Oberbaumbrücke'),
    mapLabel: 'Oberbaum-|brücke',
    figure: count(COUNTS.bikeRides),
    claim: { en: 'bike rides were counted here in 2025 by loops in the road.', de: 'Radfahrten zählten hier 2025 Schleifen im Asphalt.' },
    body: {
      en: 'That is 11,066 a day on average. The loops notice that a bike passes, not who is riding it. All the figures are open. So a city can be measured without recognising anyone.',
      de: 'Im Schnitt sind das 11.066 am Tag. Die Schleifen merken, dass ein Rad kommt, aber nicht, wer darauf sitzt. Alle Werte sind offen. Eine Stadt lässt sich also messen, ohne jemanden zu erkennen.',
    },
    takes: { en: 'That a bike passed', de: 'dass ein Rad kam' },
    forgets: { en: 'Remembers no one', de: 'merkt sich niemanden' },
    status: { en: 'In operation since June 2015, with a break until May 2022', de: 'in Betrieb seit Juni 2015, mit Baupause bis Mai 2022' },
    wall: { en: 'One bike every eight seconds, at the average pace of 2025.', de: 'Alle acht Sekunden ein Rad, im Tempo des Jahresdurchschnitts 2025.' },
    live: { en: 'Bikes since you got here', de: 'Räder, seit du hier stehst' },
    exit: { label: { en: 'Download all the counts', de: 'Alle Zähldaten herunterladen' }, url: 'https://daten.berlin.de/datensaetze/radzahldaten-in-berlin' },
    sources: [
      { label: { en: 'infraVelo, figures for 2025', de: 'infraVelo, Jahreswerte 2025' }, url: 'https://www.infravelo.de/steckbriefe-zaehlstellen' },
      { label: { en: 'Tagesspiegel on the break', de: 'Tagesspiegel zur Baupause' }, url: 'https://www.tagesspiegel.de/berlin/bald-mit-warmebildkameras-wie-der-strassenverkehr-in-berlin-gezahlt-wird-9499856.html' },
    ],
  },
  'kottbusser-tor': {
    name: same('Kottbusser Tor'),
    figure: count(COUNTS.squareCameras),
    claim: { en: 'cameras film the square. Software decides when an officer looks.', de: 'Kameras filmen den Platz. Eine Software entscheidet, wann ein Mensch hinsieht.' },
    body: {
      en: 'Since 23 November 2026 it has been evaluating real footage around the clock. It lays stick figures over people and alerts the police station when it sees a punch, a kick or someone lying motionless. Warschauer Brücke, Alexanderplatz and Görlitzer Park are planned next.',
      de: 'Seit dem 23. November 2026 wertet sie rund um die Uhr echte Bilder aus. Sie legt Strichmännchen über Menschen und alarmiert die Wache bei Schlägen, Tritten oder wenn jemand reglos am Boden liegt. Warschauer Brücke, Alexanderplatz und Görlitzer Park sollen folgen.',
    },
    takes: { en: 'Your posture, and the full picture', de: 'Körperhaltung, dazu das volle Bild' },
    forgets: { en: 'After 28 days', de: 'nach 28 Tagen' },
    status: { en: 'In operation', de: 'in Betrieb' },
    wall: { en: '30 eyes at 15 sites. The scene is made up, the stick figures are not.', de: '30 Augen an 15 Standorten. Die Szene ist erfunden, die Strichmännchen sind es nicht.' },
    exit: { label: { en: 'The police’s answers and site map', de: 'Fragen und Lageplan der Polizei' }, url: 'https://www.berlin.de/polizei/polizeimeldungen/fakten-hintergruende/artikel.1694896.php' },
    sources: [
      { label: { en: 'SZ Dossier, 22 December 2026', de: 'SZ Dossier, 22. Dezember 2026' }, url: 'https://www.sueddeutsche.de/dossier/tiefgaenge/wie-die-berliner-polizei-den-kotti-mit-ki-ueberwacht-ac7f35b3' },
      { label: { en: 'Berlin police', de: 'Polizei Berlin' }, url: 'https://www.berlin.de/polizei/polizeimeldungen/fakten-hintergruende/artikel.1694896.php' },
      { label: { en: 'CILIP, 24 November 2026', de: 'CILIP, 24. November 2026' }, url: 'https://www.cilip.de/2026/11/24/berlin-startet-verhaltensscanner-im-oeffentlichen-raum' },
      { label: { en: 'Berlin parliament 19/26970 (next sites)', de: 'Abgeordnetenhaus 19/26970 (nächste Orte)' }, url: 'https://pardok.parlament-berlin.de/starweb/adis/citat/VT/19/SchrAnfr/S19-26970.pdf' },
    ],
  },
  tauentzienstrasse: {
    name: same('Tauentzienstraße'),
    mapLabel: 'Tauentzien-|straße',
    figure: { en: '17.3 million', de: '17,3 Mio.' },
    claim: { en: 'people walked through a curtain of laser light in 2025.', de: 'Menschen gingen 2025 durch einen Vorhang aus Laserlicht.' },
    body: {
      en: 'Day and night, scanners on the façades count everyone taller than 90 centimetres, and which way they walk. No personal data is recorded, says the Federal Statistical Office. Property firms use the figures to compare locations.',
      de: 'Scanner an den Fassaden zählen Tag und Nacht alle, die größer sind als 90 Zentimeter, samt Laufrichtung. Personenbezogene Daten werden dabei laut Statistischem Bundesamt nicht erfasst. Immobilienfirmen vergleichen mit den Zahlen Lagen.',
    },
    takes: { en: 'Your step and its direction', de: 'Schritt und Richtung' },
    forgets: { en: 'Remembers no one', de: 'merkt sich niemanden' },
    status: { en: 'In operation since November 2018', de: 'in Betrieb seit November 2018' },
    wall: { en: 'One person every 1.8 seconds, at the average pace of 2025. The dog does not count.', de: 'Alle 1,8 Sekunden ein Mensch, im Tempo des Jahresdurchschnitts 2025. Der Hund zählt nicht.' },
    live: { en: 'People since you got here', de: 'Menschen, seit du hier stehst' },
    exit: { label: { en: 'See today’s counts at hystreet', de: 'Die Zahlen bei hystreet ansehen' }, url: 'https://hystreet.com/' },
    sources: [
      { label: { en: 'BNP Paribas Real Estate (17.3 million)', de: 'BNP Paribas Real Estate (17,3 Mio.)' }, url: 'https://www.realestate.bnpparibas.de/presse/immobilienmaerkte/breitgefaechertes-vermietungsgeschehen-2025-expansionsaktivitaeten-ziehen-an-konsolidierungsprozesse' },
      { label: { en: 'Federal Statistical Office on the method', de: 'Statistisches Bundesamt zur Methode' }, url: 'https://www.destatis.de/DE/Service/EXSTAT/Datensaetze/passantenfrequenz-einzelhandel.html' },
      { label: { en: 'Deal-Magazin, 6 September 2021', de: 'Deal-Magazin, 6. September 2021' }, url: 'http://www.deal-magazin.com/news/105739/Digitale-Passantenfrequenz-Messung-jetzt-an-sechs-Standorten-in-Berlin' },
    ],
  },
  hauptbahnhof: {
    name: same('Hauptbahnhof'),
    figure: { en: '€9.61', de: '9,61 €' },
    claim: { en: 'buys a thousand contacts on the advertising screens in Berlin’s stations.', de: 'kosten tausend Kontakte auf den Werbeschirmen der Berliner Bahnhöfe.' },
    body: {
      en: 'Ströer sells the network as one package: 281 screens in 21 stations, 9,203,018 contacts from Monday to Sunday. A partner models which audience is where, and when, from movements in the mobile phone network. The partner says the data is aggregated and anonymised.',
      de: 'Ströer bietet das Netz als Paket an: 281 Schirme in 21 Stationen, 9.203.018 Kontakte von Montag bis Sonntag. Welche Zielgruppe wann wo ist, modelliert ein Partner aus Bewegungen im Mobilfunknetz. Die Daten sind laut Partner zusammengefasst und anonymisiert.',
    },
    takes: { en: 'Your glance, and your phone’s route', de: 'deinen Blick und den Weg deines Telefons' },
    forgets: { en: 'Keeps only groups, the partner says', de: 'führt laut Partner nur Gruppen' },
    status: { en: 'In operation, prices for 2026', de: 'in Betrieb, Preise für 2026' },
    wall: { en: 'There are exactly 281 screens. A new spot starts every ten seconds.', de: 'Es sind genau 281 Schirme. Alle zehn Sekunden läuft ein neuer Spot.' },
    live: { en: 'List price of all glances since you got here', de: 'Listenpreis aller Blicke, seit du hier stehst' },
    exit: { label: { en: 'Look at the price list', de: 'Die Preisliste ansehen' }, url: 'http://www.stroeer.de/media/02_downloads/planen_und_buchen/aussenwerbung/media_guides_city/media_guide_city_berlin_2026.pdf' },
    sources: [
      { label: { en: 'Ströer, Media Guide Berlin 2026', de: 'Ströer, Media Guide Berlin 2026' }, url: 'http://www.stroeer.de/media/02_downloads/planen_und_buchen/aussenwerbung/media_guides_city/media_guide_city_berlin_2026.pdf' },
      { label: { en: 'Invenium on its work for Ströer', de: 'Invenium über die Arbeit für Ströer' }, url: 'https://invenium.io/stroeer' },
    ],
  },
  mollstrasse: {
    name: same('Mollstraße'),
    figure: { en: '3.6 billion', de: '3,6 Mrd.' },
    claim: { en: 'phone locations from Germany were handed out as a free sample.', de: 'Standorte von Handys in Deutschland gab es als Gratisprobe.' },
    body: {
      en: 'In July 2024 netzpolitik.org and the broadcaster BR reported on the data set of a US broker. The contact came through Datarade, a marketplace whose company gives Mollstraße 32 as its address today. Datarade says it hosts no data itself.',
      de: 'Im Juli 2024 berichteten netzpolitik.org und der Bayerische Rundfunk über den Datensatz eines US-Händlers. Der Kontakt kam über Datarade zustande, einen Marktplatz, dessen Firma heute die Mollstraße 32 als Adresse angibt. Datarade sagt, es speichere selbst keine Daten.',
    },
    takes: { en: 'Every move of your phone', de: 'jeden Weg deines Telefons' },
    forgets: { en: 'Unknown', de: 'unbekannt' },
    status: { en: 'The marketplace is in operation', de: 'Marktplatz in Betrieb' },
    wall: {
      en: `An invented trace of ${RATES.pointsPerDevice} points. That is the average for each of the 11 million device IDs in the sample.`,
      de: `Eine erfundene Spur mit ${RATES.pointsPerDevice} Punkten. So viele kommen im Schnitt auf jede der 11 Millionen Geräte-Kennungen.`,
    },
    exit: { label: { en: 'Delete your phone’s advertising ID', de: 'Werbe-ID am Handy löschen' }, url: 'https://www.verbraucherzentrale.de/wissen/digitale-welt/apps-und-software/android-und-ios-apptracking-abschalten-59791' },
    sources: [
      { label: { en: 'netzpolitik.org, overview of the investigation', de: 'netzpolitik.org, Überblick zur Recherche' }, url: 'https://netzpolitik.org/2024/databroker-files-die-grosse-datenhaendler-recherche-im-ueberblick' },
      { label: { en: 'Datarade, legal notice', de: 'Datarade, Impressum' }, url: 'https://datarade.ai/company/legal-notice' },
      { label: { en: 'Datarade’s answer (netzpolitik.org, 2025)', de: 'Antwort von Datarade (netzpolitik.org, 2025)' }, url: 'https://netzpolitik.org/2025/databroker-files-new-data-set-reveals-40000-apps-behind-location-tracking' },
    ],
  },
  luftbruecke: {
    name: same('Platz der Luftbrücke'),
    mapLabel: 'Platz der|Luftbrücke',
    figure: { en: '79 million', de: '79 Mio.' },
    claim: { en: 'At least that many phone records ended up with the Berlin police in 2019.', de: 'Mindestens so viele Handydatensätze landeten 2019 bei der Berliner Polizei.' },
    body: {
      en: 'At least 612 times it was allowed to find out which phones had been in a radio cell. That is 21 records per resident. The last report to parliament dates from May 2020. A service that told people by text message was switched off at the end of 2023.',
      de: 'Mindestens 612 Mal durfte sie erfahren, welche Telefone in einer Funkzelle waren. Rechnerisch sind das 21 Datensätze pro Kopf. Der letzte Bericht ans Abgeordnetenhaus stammt vom Mai 2020. Das System, das Betroffene per SMS benachrichtigte, wurde Ende 2023 abgeschaltet.',
    },
    takes: { en: 'Who was nearby, and when', de: 'wer wann in der Nähe war' },
    forgets: { en: 'We have not checked this yet', de: 'noch nicht recherchiert' },
    status: { en: 'No longer reported to parliament', de: 'wird dem Parlament nicht mehr berichtet' },
    wall: { en: 'The dark tiles are phones. Whoever is inside the radio cell turns yellow.', de: 'Dunkel sind Telefone. Wer in der Funkzelle steht, wird gelb.' },
    exit: { label: { en: 'Ask by letter what the police store', de: 'Per Brief fragen, was die Polizei speichert' }, url: 'https://berlin.de/polizei/verschiedenes/artikel.90228.php' },
    sources: [
      { label: { en: 'netzpolitik.org, 12 June 2020', de: 'netzpolitik.org, 12. Juni 2020' }, url: 'https://netzpolitik.org/2020/berlin-12-funkzellenabfragen-pro-woche' },
      { label: { en: 'Berlin parliament 19/12700 (last report)', de: 'Abgeordnetenhaus 19/12700 (letzter Bericht)' }, url: 'https://pardok.parlament-berlin.de/starweb/adis/citat/VT/19/SchrAnfr/S19-12700.pdf' },
      { label: { en: 'netzpolitik.org on the end of the text service', de: 'netzpolitik.org zum Ende des SMS-Systems' }, url: 'https://netzpolitik.org/2024/rolle-rueckwaerts-berlin-beendet-transparenz-ueber-funkzellenabfragen' },
    ],
  },
  marienpark: {
    name: same('Marienpark'),
    figure: { en: '57.6 MW', de: '57,6 MW' },
    claim: { en: 'of computing load are being built on an old gasworks in Mariendorf.', de: 'Rechenleistung entstehen auf einem alten Gaswerk in Mariendorf.' },
    body: {
      en: 'VIRTUS is putting up four buildings, due to open in 2027. All of Berlin had about 146 megawatts installed in 2025. Whose data will sit in the racks has not been announced.',
      de: 'Vier Gebäude baut VIRTUS hier, 2027 sollen sie in Betrieb gehen. In ganz Berlin waren 2025 rund 146 Megawatt installiert. Wessen Daten in den Schränken liegen werden, ist nicht bekannt gegeben.',
    },
    takes: { en: 'Nothing yet', de: 'noch nichts' },
    forgets: { en: 'Up to its customers', de: 'entscheiden die Kunden' },
    status: { en: 'Under construction', de: 'im Bau' },
    wall: { en: 'Four buildings going up. How far they have got is drawn, not measured.', de: 'Vier Gebäude im Rohbau. Der Baufortschritt ist gezeichnet, nicht gemessen.' },
    exit: { label: { en: 'What Berlin says about data centres', de: 'Was Berlin über Rechenzentren sagt' }, url: 'https://www.berlin.de/sen/wirtschaft/digitalisierung/digitale-infrastruktur/rechenzentren-1566416.php' },
    sources: [
      { label: { en: 'VIRTUS, locations in Germany', de: 'VIRTUS, Standorte in Deutschland' }, url: 'https://de.virtusdatacentres.com/standorte/deutschland' },
      { label: { en: 'Data Center Dynamics on the site', de: 'Data Center Dynamics zum Gelände' }, url: 'https://datacenterdynamics.com/en/news/virtus-breaks-ground-on-data-center-campus-in-berlin-germany' },
      { label: { en: 'State of Berlin (146 MW)', de: 'Land Berlin (146 MW)' }, url: 'https://www.berlin.de/sen/wirtschaft/digitalisierung/digitale-infrastruktur/rechenzentren-1566416.php' },
    ],
  },
  holzmarktstrasse: {
    name: same('Holzmarktstraße'),
    mapLabel: 'Holzmarkt-|straße',
    figure: { en: '6,932', de: '6.932' },
    claim: { en: 'cameras watch the stations of BVG, Berlin’s public transport company.', de: 'Kameras hängen in den Bahnhöfen der BVG.' },
    body: {
      en: 'Its head office is here. All its underground trains, trams and buses have cameras as well. Since January 2026 footage has been kept for 72 hours, before that it was 48. In 2025 investigators asked for video 9,902 times, more than in any of the four years before.',
      de: 'Ihr Sitz ist hier. Dazu kommen Kameras in allen U-Bahnen, Trams und Bussen. Seit Januar 2026 bleiben die Bilder 72 Stunden gespeichert, vorher waren es 48. Ermittler fragten 2025 in 9.902 Fällen nach Videos, mehr als in jedem der vier Jahre davor.',
    },
    takes: { en: 'Every ride', de: 'jede Fahrt' },
    forgets: { en: 'After 72 hours', de: 'nach 72 Stunden' },
    status: { en: 'In operation', de: 'in Betrieb' },
    wall: { en: '72 boxes for 72 hours. One records, and the oldest is wiped.', de: '72 Felder für 72 Stunden. Eines zeichnet auf, das älteste wird gelöscht.' },
    exit: { label: { en: 'Ask for your footage before 72 hours are up', de: 'Auskunft verlangen, bevor 72 Stunden um sind' }, url: 'https://www.bvg.de/de/service-und-kontakt/video' },
    sources: [
      { label: { en: 'BVG, security in figures 2025', de: 'BVG, Sicherheit in Zahlen 2025' }, url: 'https://bvg.de/dam/jcr:b7562b7e-acac-4a97-878c-d43f2f26d9b0/Sicherheit%20in%20Zahlen%202025.pdf' },
      { label: { en: 'BVG on video surveillance', de: 'BVG zur Videoüberwachung' }, url: 'https://www.bvg.de/de/service-und-kontakt/video' },
    ],
  },
  normannenstrasse: {
    name: same('Normannenstraße'),
    mapLabel: 'Normannen-|straße',
    figure: { en: '22.8 million', de: '22,8 Mio.' },
    claim: { en: 'index cards of the Stasi, the East German secret police, are kept in Berlin.', de: 'Karteikarten der Stasi liegen in Berlin.' },
    body: {
      en: 'Add 44.2 kilometres of files. One thing is different from the other stations: here you may read what was collected about you. In 2025, 31,120 people applied to see files.',
      de: 'Dazu kommen 44,2 Kilometer Akten. Eines ist anders als an den übrigen Stationen: Hier darfst du lesen, was über dich gesammelt wurde. 2025 stellten 31.120 Menschen einen Antrag auf Akteneinsicht.',
    },
    takes: { en: 'Nothing any more', de: 'nichts mehr' },
    forgets: { en: 'Never. The files stay as evidence', de: 'nie, die Akten bleiben als Beweis' },
    status: { en: 'Closed in 1990, an archive since', de: 'geschlossen 1990, seitdem Archiv' },
    wall: { en: 'Each tile on this wall stands for {cards} index cards.', de: 'Jede Kachel an dieser Wand steht für {cards} Karteikarten.' },
    exit: { label: { en: 'The archive in figures, and how to apply', de: 'Das Archiv in Zahlen und der Weg zum Antrag' }, url: 'https://www.bundesarchiv.de/stasi-unterlagen-archiv/das-stasi-unterlagen-archiv-in-zahlen' },
    sources: [
      { label: { en: 'Federal Archives, Stasi Records in figures', de: 'Bundesarchiv, Stasi-Unterlagen-Archiv in Zahlen' }, url: 'https://www.bundesarchiv.de/stasi-unterlagen-archiv/das-stasi-unterlagen-archiv-in-zahlen' },
    ],
  },
  yorckstrasse: {
    name: same('Yorckstraße'),
    figure: count(COUNTS.windows),
    claim: { en: 'windows count back.', de: 'Fenster zählen zurück.' },
    body: {
      en: 'That is roughly how many counters the cycling club ADFC Berlin lends out for free. Its office is at Yorckstraße 25. The devices sit in the window and count cars, bikes and people on foot. They see so coarsely that no person or number plate can be recognised, and the figures are open to everyone.',
      de: 'So viele Zählgeräte etwa verleiht der ADFC Berlin kostenlos, sein Büro ist in der Yorckstraße 25. Sie hängen am Fenster und erfassen Autos, Räder und Menschen zu Fuß. Sie sehen so grob, dass weder Personen noch Kennzeichen zu erkennen sind, und die Zahlen stehen allen offen.',
    },
    takes: { en: 'The traffic outside your door', de: 'Verkehr vor der Haustür' },
    forgets: { en: 'Recognises no one, keeps the count', de: 'erkennt niemanden, behält die Zahl' },
    status: { en: 'In operation', de: 'in Betrieb' },
    wall: { en: 'There are exactly 200 windows. A counter sits in each and watches the street.', de: 'Es sind genau 200 Fenster. In jedem sitzt ein Zähler und schaut auf die Straße.' },
    exit: { label: { en: 'Borrow a counter for your window', de: 'Zähler leihen und ans Fenster hängen' }, url: 'https://berlin.adfc.de/artikel/berlin-zaehlt' },
    sources: [
      { label: { en: 'ADFC Berlin (about 200 devices)', de: 'ADFC Berlin (etwa 200 Geräte)' }, url: 'https://berlin.adfc.de/artikel/berlin-zaehlt' },
      { label: { en: 'Bikeexplorer, 19 December 2026', de: 'Bikeexplorer, 19. Dezember 2026' }, url: 'https://bikeexplorer.de/2026/12/19/berlin-zaehlt-mobilitaet-adfc-macht-aus-dem-zaehlpilot-eine-dauerhafte-datenquelle/' },
    ],
  },
}

/** Everything on the page that does not belong to one station. */
export const UI = {
  title: { en: 'Underground Berlin', de: 'Untergrund Berlin' },
  description: {
    en: 'A map of Berlin’s data underground: fourteen real places where people are counted, filmed, scanned or stored. Every number has a source, and every station has an exit.',
    de: 'Ein Netzplan des Daten-Untergrunds von Berlin: vierzehn echte Orte, an denen Menschen gezählt, gefilmt, gescannt oder gespeichert werden. Jede Zahl hat eine Quelle, jede Station einen Ausgang.',
  },
  intro: {
    en: 'Fourteen places where the city counts, films, scans or stores people. Pick an eye or get on.',
    de: 'Vierzehn Orte, an denen die Stadt Menschen zählt, filmt, scannt oder speichert. Tipp auf ein Auge oder steig ein.',
  },
  board: { en: 'Get on', de: 'Einsteigen' },
  view: { en: 'View', de: 'Ansicht' },
  map: { en: 'Map', de: 'Plan' },
  city: { en: 'City', de: 'Stadt' },
  lines: { en: 'Lines', de: 'Linien' },
  stations: { en: 'Stations', de: 'Stationen' },
  berFar: { en: 'BER, 19 km from Alex', de: 'BER, 19 km ab Alex' },
  note: {
    en: 'As of 25 December 2026. The dots mark the nearest stop, not the device. Most sources are in German.',
    de: 'Stand 25. Dezember 2026. Die Punkte liegen auf der nächsten Haltestelle, nicht auf dem Gerät.',
  },
  stops: { en: 'Stops', de: 'Haltestellen' },
  stopsSource: { en: 'https://unternehmen.vbb.de/en/digital-services/datasets', de: 'https://unternehmen.vbb.de/digitale-services/datensaetze' },
  stopsChanged: { en: 'simplified', de: 'vereinfacht' },
  cityNote: {
    en: 'The thin lines join neighbouring stops. They are not streets.',
    de: 'Die feinen Striche verbinden benachbarte Haltestellen, es sind keine Straßen.',
  },
  pauseAll: { en: 'Stop the motion', de: 'Bewegung anhalten' },
  resumeAll: { en: 'Start the motion', de: 'Bewegung starten' },
  pause: { en: 'Pause', de: 'Anhalten' },
  resume: { en: 'Resume', de: 'Weiter' },
  takes: { en: 'Takes', de: 'Nimmt' },
  forgets: { en: 'Forgets', de: 'Vergisst' },
  status: { en: 'Status', de: 'Stand' },
  exit: { en: 'Exit', de: 'Ausgang' },
  sources: { en: 'Sources', de: 'Quellen' },
  back: { en: 'Back', de: 'Zurück' },
  next: { en: 'Next', de: 'Weiter' },
  terminus: { en: 'Terminus', de: 'Endstation' },
  ride: { en: 'Ride', de: 'Fahrt' },
  wallAlt: { en: 'Moving mosaic.', de: 'Bewegtes Mosaik.' },
  marks: { en: 'Home|Work|Doctor|Friday night', de: 'Wohnung|Arbeit|Praxis|Freitagabend' },
  nextCity: { en: 'Berlin is the first city. If you want to map yours, write to', de: 'Berlin ist die erste Stadt. Wenn du deine kartieren willst, schreib an' },
  by: { en: 'datavism is a project by', de: 'datavism ist ein Projekt von' },
  imprint: { en: 'Imprint & privacy', de: 'Impressum & Datenschutz' },
  source: { en: 'Source code', de: 'Quellcode' },
} satisfies Record<string, Text>
