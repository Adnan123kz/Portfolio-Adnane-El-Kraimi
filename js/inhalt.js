/* Alle Texte und Daten der Seite. Zum Ändern reicht diese Datei.
   Bilder: {name:'pc'} sucht bilder/pc.png, .jpg, .webp, .svg.
   Wenn die Datei sicher da ist, {datei:'astronaut.jpg'} schreiben. */
const INHALT = {
  /* Schleier beim Laden: 'hoch' = hebt sich nach oben, 'runter' = öffnet sich von oben nach unten */
  eintritt: 'hoch',
  email: 'adnaplus6@gmail.com',
  github: 'https://github.com/Adnan123kz',
  portfolio: 'https://adnan123kz.github.io/Portfolio-Adnane-El-Kraimi/',
  lebenslauf: 'Lebenslauf.pdf',
  logo: { name: 'logo', w: 256, h: 256 },
  portrait: { datei: 'portrait.jpg', name: 'portrait', w: 720, h: 922 },
  unterschrift: { name: 'unterschrift', w: 600, h: 200 },

  /* Kleine Marken am oberen Rand, reiner Text. kurz = bleibt auf dem Handy sichtbar */
  chips: [
    { id: 'zeit', kurz: true }, { id: 'monate' },
    { id: 'deutsch', kurz: true, fest: 'DEUTSCH::B2' }, { id: 'projekte', fest: 'PROJEKTE::5' }
  ],
  /* Kontaktseite: wohin der Brief geschickt wird (nur auf eigenem Webspace mit PHP) */
  /* web3forms: hier den Zugangsschlüssel von web3forms.com zwischen die Anführungszeichen setzen.
     Er ist öffentlich und darf im Code stehen. Leer = es geht nichts an Web3Forms.
     url: senden.php, nur auf eigenem Webspace mit PHP */
  versand: { url: 'senden.php', web3forms: '357042da-87dc-412a-8127-cdec569d62c7' },
  /* Impressum: erscheint nur, wenn strasse UND ort ausgefüllt sind */
  impressum: { name: 'Adnane El Kraimi Zouicha', strasse: '', ort: '' },

  projekte: [
    {
      id: 'spielmenue',
      name: 'PS Menu', marken: ['C++', 'v1.0.0'],
      kurz: ['Menü über dem Spiel, geöffnet mit dem PS5-\u2060Controller.', 'Idee und Tests von mir, Code von der KI Claude.'],
      suche: 'Trailer Video YouTube Remotion OBS',
      youtube: { id: 'j0wfvRN_DNQ', kanal: 'https://www.youtube.com/@adnan_kz', titel: 'PS Menu: Trailer', dauer: '0:57', bild: 'bilder/trailer.jpg' },
      schritte: [['Suche', 'Zuerst habe ich nach fertigen Programmen gesucht, auch auf GitHub. Keins konnte alles, was ich wollte.'],
        ['Aufteilung', 'Ich lege fest, was das Menü können soll, teste es an meinem PC und sage, was nicht passt. Claude plant und schreibt den Code in C++.'],
        ['Testen', 'Das Programm schreibt bei jedem Test ein Protokoll. So sieht man, an welcher Stelle etwas hakt.'],
        ['Erster Fehler', 'Am Anfang hat das Spiel jeden Knopfdruck im Menü mitbekommen. Jetzt ist der Controller für das Spiel gesperrt, solange das Menü offen ist.'],
        ['Zweiter Fehler', 'Die Aufnahme hat nur Tastenkürzel an NVIDIA geschickt, und nichts ist passiert. Jetzt läuft sie über die Game Bar von Windows.'],
        ['Versionen', 'Version 0.6.0 kam am 18.12.2026 auf GitHub, Version 0.9.0 am 26.12.2026 mit YouTube Music, Discord und neuem Design. Seit dem 29.12.2026 gibt es Version 1.0.0 mit Installer, Tutorial und vier Sprachen.'],
        ['Trailer', 'Die Spielszenen aus Rocket League habe ich mit OBS aufgenommen. Das Video selbst ist mit Remotion gebaut, also aus Code statt in einem Schnittprogramm. Den Code dafür hat auch Claude geschrieben.']],
      fotos: [['bilder/spielmenue-2.jpg', 'PS Menu: Party mit Discord'], ['bilder/spielmenue-3.jpg', 'PS Menu: YouTube Music im Menü']],
      titel: 'Spielmenü für den PC',
      satz: 'Ein Druck auf den Controller, und das Menü liegt über dem Spiel.',
      tags: ['C++', 'PS5-\u2060Controller'], status: 'v1.0.0',
      foto: { datei: 'spielmenue.jpg', name: 'spielmenue', w: 1190, h: 669 },
      fotoAlt: 'PS Menu: Aufnahmen und Screenshots neben dem laufenden Spiel',
      text: [
        'PS Menu ist ein kleines Windows-Programm. Wer am PC mit dem PS5-\u2060Controller spielt, hält die PS-Taste gedrückt und bekommt ein Menü über dem laufenden Spiel. Darin stellt man die Lautstärke jeder App ein, steuert die Musik und Discord, macht Aufnahmen oder schaltet den PC aus.',
        'Es ist mein erstes ernsthaftes Projekt mit KI. Vorher hatte ich mir schon kleine Sachen für mich selbst gebaut, zum Beispiel eine Seite für meine Finanzen und Apps zum Lernen.'
      ],
      stand: 'Version 1.0.0 ist fertig und kostenlos. Sie läuft unter Windows 10 und 11 mit einem PS5-\u2060Controller über Bluetooth.',
      link: 'https://github.com/Adnan123kz/ps-menu',
      download: 'https://github.com/Adnan123kz/ps-menu/raw/main/descargar/PSMenu-Instalar.exe',
      werkzeuge: [
        ['logo-cpp', 'C++', 'In dieser Sprache ist PS Menu geschrieben. Den Code hat die KI Claude nach meinen Vorgaben geschrieben.'],
        ['logo-github', 'GitHub', 'Dort liegen der Code und der Installer, zurzeit Version 1.0.0.'],
        ['logo-claude', 'Claude', 'Die KI hat den Code nach meinen Vorgaben geschrieben.'],
        ['logo-remotion', 'Remotion', 'Damit ist der Trailer entstanden: ein Video, das aus Code gebaut wird.'],
        ['logo-obs', 'OBS', 'Damit habe ich die Spielszenen aufgenommen.']
      ]
    },
    {
      id: 'ki-bilder',
      name: 'KI-Bilder', marken: ['LoRA', 'ComfyUI'],
      kurz: ['Ein Bildmodell, das mein Gesicht kennt.', 'Trainiert auf meinem eigenen Laptop, ohne Cloud.'],
      schritte: [['Anlass', 'Eigene Hintergrundbilder für den PC, angefangen mit einer Videoanleitung.'], ['Fotos', 'Fotos von mir gesammelt.'], ['Training', 'Zusatzmodell (LoRA) mit OneTrainer trainiert, auf dem Laptop mit RTX 4060, 8 GB VRAM.'], ['Bilder', 'Mit ComfyUI Bilder erzeugt.']],
      titel: 'KI-Bilder von mir selbst',
      satz: 'Ein Bildmodell, das mein Gesicht kennt, trainiert auf dem eigenen Laptop.',
      tags: ['OneTrainer', 'ComfyUI', 'RTX 4060, 8 GB VRAM'],
      foto: { datei: 'astronaut.jpg', name: 'astronaut', w: 1280, h: 736 },
      text: [
        'Ich habe mit Fotos von mir ein eigenes Zusatzmodell (LoRA) trainiert. Seitdem kann die KI mich in Szenen zeigen, in denen ich nie war, zum Beispiel im Raumanzug.',
        'Angefangen habe ich mit einer Videoanleitung, weil ich eigene Hintergrundbilder für den PC wollte. Das Training lief komplett auf meinem Laptop, ohne Cloud.'
      ],
      fotos: [['bilder/gala.jpg', 'KI-Bild: Adnane im Smoking auf einer Gala'], ['bilder/lora-1.jpg', 'KI-Bild von Adnane im gelben Regenmantel'], ['bilder/lora-2.jpg', 'KI-Bild von Adnane mit Brille'],
        ['bilder/lora-3.jpg', 'KI-Bild von Adnane im Anzug'], ['bilder/lora-4.jpg', 'KI-Bild von Adnane bei rotem Licht'],
        ['bilder/lora-5.jpg', 'KI-Bild von Adnane in einer schwarzen Rüstung'], ['bilder/lora-6.jpg', 'KI-Bild von Adnane in einem rot-blauen Heldenanzug'], ['bilder/onetrainer.jpg', 'Einstellungen für das Training in OneTrainer']],
      /* weitere Bilder: erscheinen nur, wenn die Datei in bilder/ liegt */
      mehrFotos: [['onetrainer-2', 'Training in OneTrainer, weiteres Bild 2'], ['onetrainer-3', 'Training in OneTrainer, weiteres Bild 3'], ['onetrainer-4', 'Training in OneTrainer, weiteres Bild 4']],
      werkzeuge: [
        ['logo-onetrainer', 'OneTrainer', 'Damit habe ich das Zusatzmodell mit meinen Fotos trainiert.'],
        ['logo-comfyui', 'ComfyUI', 'Damit habe ich mit dem trainierten Modell Bilder erzeugt.'],
        ['logo-nvidia', 'RTX 4060', 'Die Grafikkarte in meinem damaligen Laptop, mit 8 GB VRAM. Darauf lief das Training.']
      ]
    },
    {
      id: 'led',
      name: 'LED-Licht', marken: ['Arduino'],
      kurz: ['Am Drehknopf drehen, und die LED wird heller.', 'Aufgebaut mit Arduino auf einem Steckbrett.'],
      schritte: [['Schaltung', 'Schaltung auf dem Steckbrett aufgebaut.'], ['Drehknopf', 'Drehknopf (Potentiometer) angeschlossen, er gibt dem Arduino einen Wert.'], ['Regelung', 'Der Arduino regelt damit die Helligkeit.']],
      fotos: [['bilder/led-2.jpg', 'Größere Schaltung mit zwei Boards und vielen LEDs'],
        { video: 'bilder/led-3.mp4', poster: 'bilder/led-3.jpg', alt: 'Adnane neben dem Laptop mit der Schaltung' }],
      titel: 'Dimmbares LED-Licht',
      satz: 'Am Drehknopf drehen, und die LED wird heller oder dunkler.',
      tags: ['Arduino'],
      foto: { datei: 'led.jpg', name: 'led', w: 1280, h: 736 },
      text: ['Ein Drehknopf (Potentiometer) gibt dem Arduino einen Wert, und der Arduino regelt damit die Helligkeit der LED. Die Schaltung habe ich auf einem Steckbrett aufgebaut.'],
      video: 'bilder/led.mp4',
      werkzeuge: [['logo-arduino', 'Arduino', 'Liest den Drehknopf und regelt damit die Helligkeit der LED.']]
    },
    {
      id: 'pc',
      name: 'PC-Eigenbau', marken: ['Hardware', 'Treiber'],
      kurz: ['Teile eingebaut, Windows installiert.', 'Treiber und System selbst eingerichtet.'],
      schritte: [['2020', 'Alter Laptop von Windows 7 auf Windows 10.'], ['Einbau', 'Im September 2024 die Teile eingebaut.'], ['Windows', 'Windows installiert.'], ['System', 'Treiber und System eingerichtet.']],
      fotos: [['bilder/pc-2.jpg', 'Der fertige PC auf meinem Schreibtisch']],
      titel: 'PC selbst gebaut',
      satz: 'Teile zusammengesetzt, Windows installiert, Treiber eingerichtet.',
      tags: ['Hardware', 'Treiber'],
      foto: { datei: 'pc.jpg', name: 'pc', w: 1400, h: 1050 },
      fotoAlt: 'Die Teile für meinen PC, noch in den Kartons',
      text: [
        'Meinen PC habe ich selbst zusammengebaut und eingerichtet: Hardware einbauen, Windows installieren, Treiber und System einstellen.',
        'Angefangen hat es 2020 mit einem alten, geschenkten Laptop. Den habe ich mit Anleitungen aus dem Internet von Windows 7 auf Windows 10 gebracht. Das hat lange gedauert, aber am Ende lief er.'
      ],
      werkzeuge: []
    },
    {
      id: 'website',
      name: 'Diese Website', marken: ['online'],
      kurz: ['Mein Weg und meine Projekte, zum Anklicken.', 'Richtung und Auswahl von mir, Code von Claude.'],
      suche: 'Awwwards Inspiration Design KI Claude',
      schritte: [['Anfang', 'Im April 2026 kam mein erstes Portfolio online, eine einfache Seite mit violetten Akzenten.'],
        ['Neustart', 'Im Dezember 2026 habe ich neu angefangen. Auf Awwwards und in Portfolios von Kollegen habe ich gesammelt, was mir gefällt. Am nächsten dran war carterogunsola.com.'],
        ['Verworfen', 'Den ersten Entwurf im Luftpost-Stil habe ich verworfen.'],
        ['Ablauf', 'Vor jeder Version stellt mir Claude Fragen und schreibt einen Plan. Ein zweites KI-Modell setzt ihn um, das erste prüft nach. Dann schaue ich mir alles an und schreibe die nächste Liste.'],
        ['Versionen', 'Bis jetzt sind es sieben Versionen. Für Version 5 standen 31 Punkte auf meiner Liste.']],
      fotosTitel: 'Von früher bis heute',
      /* [Datei, Beschreibung, Bildunterschrift (freiwillig)] */
      fotos: [['bilder/website-alt.jpg', 'April 2026: mein erstes Portfolio, Texte unscharf gemacht', 'April 2026: mein erstes Portfolio'],
        ['bilder/website-alt-2.jpg', 'April 2026: das Arduino-Projekt', 'April 2026: das Arduino-Projekt'],
        ['bilder/website-v2.jpg', 'Version 2: noch mit Platzhaltern', 'Version 2: noch mit Platzhaltern'],
        ['bilder/website-v4.jpg', 'Version 4: Karte und Skyline', 'Version 4: Karte und Skyline'],
        ['bilder/website-2.jpg', 'Heute: die Reise auf der Landkarte', 'Heute'],
        ['bilder/website-3.jpg', 'Heute: der Brief auf der Kontaktseite', 'Heute']],
      /* Bilder in der Vorschau am Rad (sonst die ersten aus fotos) */
      vorschau: [['bilder/website-2.jpg', 'Diese Website: die Reise'], ['bilder/website-3.jpg', 'Diese Website: der Brief']],
      titel: 'Diese Website',
      satz: 'Mein Weg nach Deutschland und meine Projekte, zum Drehen und Anklicken.',
      tags: ['HTML', 'CSS', 'JavaScript', 'Canvas'], status: 'online',
      foto: { datei: 'website.jpg', name: 'website', w: 1280, h: 736 },
      text: [
        'Ich habe die Inhalte, die Richtung und die Auswahl vorgegeben. Den Code hat die KI Claude geschrieben.',
        'Die Seite kommt ohne Cookies und ohne Tracking aus.'
      ],
      haltung: { titel: 'Warum sie nicht nach KI aussehen soll', text: [
        'Viele Seiten, die mit KI entstehen, sehen gleich aus: ein Farbverlauf, drei Karten, überall runde Ecken. Eine KI baut von allein das, was am häufigsten vorkommt.',
        'Deshalb braucht es jemanden, der eine Vorstellung hat und auch Nein sagt. Bei dieser Seite war das meine Aufgabe: die Skyline von Frankfurt, Schwarz und Weiß statt bunter Farben und Details, die man erst beim zweiten Hinsehen findet.'
      ] },
      /* [Name, Adresse oder null, wofür] */
      inspiration: [['Awwwards', 'https://www.awwwards.com', 'Sammlung ausgezeichneter Websites'],
        ['carterogunsola.com', 'https://carterogunsola.com', 'Vorbild für Idee und Aufbau'],
        ['Portfolios von Kollegen', null, '']],
      link: 'https://github.com/Adnan123kz/Portfolio-Adnane-El-Kraimi',
      werkzeuge: [
        ['logo-html', 'HTML', 'Aufbau der Seite. Den Code hat die KI Claude geschrieben.'],
        ['logo-css', 'CSS', 'Gestaltung, helles und dunkles Thema. Den Code hat die KI Claude geschrieben.'],
        ['logo-js', 'JavaScript', 'Rad, Karte, Himmel und Bedienung. Den Code hat die KI Claude geschrieben.'],
        ['logo-claude', 'Claude', 'Die KI hat die Seite nach meinen Vorgaben umgesetzt.']
      ]
    }
  ],

  /* karten: [Name für den Knopf, Suche bei Google Maps]. Die Seite #arbeit nutzt firma, seit, text, aufgaben */
  arbeit: [
    { ort: 'Backhaus Schröer, Wiesbaden', rolle: 'Verkäufer in Vollzeit', zeit: 'seit 02/2026', mehr: 'Kundenberatung, Kasse, Frühschicht, internationales Team.', karten: [['Backhaus Schröer, Wiesbaden', 'Backhaus Schröer Wiesbaden']],
      firma: 'Backhaus Schröer', stadt: 'Wiesbaden', text: 'Über einen Kontakt kam ich zu Backhaus Schröer, einer Bäckerei mit Bistro. Hier ist mehr los, und mein Deutsch ist jeden Tag mehr gefordert.',
      aufgaben: ['Kundenberatung', 'Kasse', 'Frühschicht', 'internationales Team'],
      stempel: { id: 'job1', oben: 'BACKHAUS', gross: '02/2026', unten: 'WIESBADEN', motiv: 'brezel' } },
    { ort: 'Bäcker Dries, Rheingau', rolle: 'Verkäufer in Teilzeit', zeit: '06/2025 bis 11/2025', mehr: 'Bewusst gewählt, um Deutsch im Alltag zu üben.', karten: [['Bäcker Dries, Rheingau', 'Bäcker Dries Rheingau']],
      firma: 'Bäcker Dries', stadt: 'Rheingau', text: 'Mein erster Job in Deutschland. Hier habe ich das Deutsch gelernt, das in keinem Kurs vorkommt. Seitdem spreche ich natürlicher und weniger nach Lehrbuch. Aufgehört habe ich, weil die Arbeitszeiten nicht mehr zu meinem Unterricht passten.',
      stempel: { id: 'job2', oben: 'BÄCKER DRIES', gross: '06/2025', unten: 'RHEINGAU', motiv: 'brezel' } }
  ],
  mitnehmen: ['Deutsch, wie man es im Alltag spricht.', 'Pünktlichkeit und sauberes Arbeiten.'],

  lernen: [
    { id: 'c1h', ort: 'MainLingua Language Center, Frankfurt', rolle: 'telc C1 Hochschule: Ergebnis offen', zeit: '19.12.2026', mehr: 'Prüfung am 19.12.2026, Ergebnis offen.', karten: [['MainLingua Language Center', 'MainLingua Language Center, Zeil 41, 60313 Frankfurt am Main']] },
    { id: 'uned', ort: 'UNED, Fernstudium', rolle: 'Informatik in Teilzeit', zeit: 'seit 10/2026', mehr: 'Module: Grundlagen der Programmierung, Mathematische Grundlagen der Informatik.' },
    { id: 'c1', ort: 'VAkademie, Mainz', rolle: 'telc C1: schriftlicher Teil offen', zeit: '30.07.2026', mehr: 'Mündlich geprüft, der schriftliche Teil ist offen.', karten: [['VAkademie, Mainz', 'VAkademie, Binger Straße 22, 55122 Mainz']] },
    { id: 'b2', ort: 'german studios, Frankfurt', rolle: 'telc Deutsch B2', zeit: '08.05.2026', mehr: 'Neben der Arbeit.', karten: [['german studios, Frankfurt', 'german studios Frankfurt, Kaiserstraße 12, 60311 Frankfurt am Main']] },
    { id: 'hsrm', ort: 'Prepare@HSRM, Hochschule RheinMain', rolle: 'Deutschkurs B2', zeit: '09/2025 bis 01/2026', mehr: 'Vorbereitung auf die Prüfung B2.', karten: [['Hochschule RheinMain', 'Hochschule RheinMain Wiesbaden']] },
    { id: 'gleich', ort: 'Schulamt Darmstadt', rolle: 'Schulabschluss anerkannt', zeit: '12/2025', mehr: 'Für berufliche Zwecke der allgemeinen Hochschulreife gleichgestellt.' },
    { id: 'b1p', ort: 'did deutsch-institut Frankfurt', rolle: 'telc Deutsch B1', zeit: '13.03.2025', mehr: 'Prüfung am 13.03.2025.', karten: [['did deutsch-institut Frankfurt', 'did deutsch-institut Frankfurt, Gutleutstraße 32, 60329 Frankfurt am Main']] },
    { id: 'b1', ort: 'Evolanguage Mainz', rolle: 'Deutsch-Intensivkurs bis B1', zeit: '10/2024 bis 04/2025', mehr: 'Angefangen ohne Deutsch.', karten: [['Evolanguage Mainz', 'Evolanguage Sprachschule Mainz']] },
    { id: 'pau', ort: 'Universitat Rovira i Virgili (URV)', rolle: 'Hochschulaufnahmeprüfung (PAU)', zeit: '07/2024', mehr: 'Die Prüfung für den Zugang zur Universität, am 01.07.2024.', karten: [['Universitat Rovira i Virgili (URV)', 'Universitat Rovira i Virgili Reus']] },
    { id: 'bach', ort: 'Institut Gaudí und Institut Salvador Vilaseca, Reus', namen: ['Institut Gaudí', 'Institut Salvador Vilaseca'], rolle: 'Schwerpunkt Mathematik und Technik', zeit: '09/2022 bis 05/2024', mehr: 'Abitur (Bachillerato): das Bachillerato ist das spanische Abitur.',
      karten: [['Institut Gaudí, Reus', 'Institut Gaudí, Carrer d\'Osca 1, 43206 Reus'], ['Institut Salvador Vilaseca, Reus', 'Institut Salvador Vilaseca, Carrer de Misericòrdia 12 Bis, 43205 Reus']] },
    { id: 'eso', ort: 'Col·legi La Presentació, Reus', rolle: 'Gymnasium (ESO, Spanien)', zeit: '09/2018 bis 06/2022', mehr: 'Pflichtschule in Spanien.', karten: [['Col·legi La Presentació, Reus', 'Col·legi La Presentació, Reus']] }
  ],

  /* Poststempel auf der Karte. eintraege = welche Zeilen aus "lernen" (oder eigene Zeilen) */
  stempel: [
    { id: 'abitur', titel: 'Abitur (Bachillerato)', kurz: 'Abitur', oben: 'ABITUR', gross: '2024', unten: 'REUS', motiv: 'hut',
      bloecke: [
        { titel: 'Abitur (Bachillerato)', text: '09/2022 bis 05/2024, Schwerpunkt Mathematik und Technik.',
          zeilen: [['1. Jahr: Institut Gaudí', 'Institut Gaudí, Carrer d\'Osca 1, 43206 Reus'], ['2. Jahr: Institut Salvador Vilaseca', 'Institut Salvador Vilaseca, Carrer de Misericòrdia 12 Bis, 43205 Reus']] },
        { titel: 'PAU, die Hochschulaufnahmeprüfung', text: 'Im Juli 2024. In Spanien kommt nach dem Abitur noch eine eigene Prüfung für den Zugang zur Universität.', eintraege: ['gleich'] }
      ] },
    { id: 'b1', titel: 'Deutsch B1', kurz: 'B1', oben: 'telc DEUTSCH', gross: 'B1', unten: '13.03.2025', motiv: 'blase', eintraege: ['b1p', 'b1'] },
    { id: 'b2', titel: 'Deutsch B2 und C1', kurz: 'B2', oben: 'telc DEUTSCH', gross: 'B2', unten: '05/2026', motiv: 'blasen', eintraege: ['b2', 'hsrm', 'c1', 'c1h'], alle: true },
    { id: 'uned', titel: 'UNED', kurz: 'UNED', oben: 'UNED', gross: '10/2026', unten: 'INFORMATIK', motiv: 'laptop', eintraege: ['uned'],
      warum: { titel: 'Warum ich an der UNED studiere', text: 'Ich will die theoretische Grundlage schon vor der Ausbildung haben. Und ich will das Jahr nicht verlieren, während ich einen Ausbildungsplatz suche.',
        logo: { datei: 'logo-uned.png', w: 432, h: 158 }, link: 'https://www.uned.es', linkText: 'UNED ansehen' } },
    { id: 'ankunft', titel: 'Ankunft in Wiesbaden', kurz: 'Ankunft', oben: 'WIESBADEN', gross: '01.10.24', unten: 'ANKUNFT', motiv: 'flug',
      eintraege: [{ ort: 'Wiesbaden', rolle: 'Ankunft aus Reus', zeit: '01.10.24', mehr: 'Gekommen aus Reus in Spanien, ohne Deutsch.' }] },
    { id: 'reus', titel: 'Reus', kurz: 'Reus', oben: 'REUS', gross: '2018-22', unten: 'ESPAÑA', motiv: 'turm', eintraege: ['eso'] }
  ],

  /* Seite "Deutschprüfungen", neueste oben. telc wertet den schriftlichen Teil als Ganzes und den mündlichen:
     schrift / muendlich: 1 = bestanden, 0 = offen */
  telc: [
    { stufe: 'C1', name: 'telc Deutsch C1 Hochschule', datum: '19.12.2026', zentrum: 'MainLingua Frankfurt', karte: 'MainLingua Language Center, Zeil 41, 60313 Frankfurt am Main',
      schrift: 0, muendlich: 0, wort: 'Ergebnis offen', stempel: { id: 'tc1h', oben: 'telc DEUTSCH', gross: 'C1', unten: 'HOCHSCHULE', motiv: 'blasen' } },
    { stufe: 'C1', name: 'telc Deutsch C1', datum: '30.07.2026', zentrum: 'VAkademie Mainz', karte: 'VAkademie, Binger Straße 22, 55122 Mainz',
      schrift: 0, muendlich: 1, stempel: { id: 'tc1', oben: 'telc DEUTSCH', gross: 'C1', unten: '30.07.2026', motiv: 'blase' } },
    { stufe: 'B2', name: 'telc Deutsch B2', datum: '08.05.2026', zentrum: 'german studios Frankfurt', karte: 'german studios Frankfurt, Kaiserstraße 12, 60311 Frankfurt am Main',
      zusatz: 'neben der Arbeit', schrift: 1, muendlich: 1, stempel: { id: 'tb2', oben: 'telc DEUTSCH', gross: 'B2', unten: '08.05.2026', motiv: 'blasen' } },
    { zeit: '09/2025 bis 01/2026', text: 'Deutschkurs B2, Prepare@HSRM, Hochschule RheinMain', ort: 'Hochschule RheinMain', karte: 'Hochschule RheinMain Wiesbaden' },
    { stufe: 'B1', name: 'telc Deutsch B1', datum: '13.03.2025', zentrum: 'did deutsch-institut Frankfurt', karte: 'did deutsch-institut Frankfurt, Gutleutstraße 32, 60329 Frankfurt am Main',
      schrift: 1, muendlich: 1, stempel: { id: 'tb1', oben: 'telc DEUTSCH', gross: 'B1', unten: '13.03.2025', motiv: 'blase' } },
    { zeit: '10/2024 bis 04/2025', text: 'Deutsch-Intensivkurs bis B1, Evolanguage Mainz', ort: 'Evolanguage Mainz', karte: 'Evolanguage Sprachschule Mainz' }
  ],

  /* Reise auf der Landkarte. Orte: Anteil von Breite und Höhe in bilder/karte.webp.
     wo = Lage auf dem Flugweg (0 = Barcelona, 1 = Frankfurt) */
  reise: {
    anfang: 'Von Reus nach Wiesbaden', hinweis: 'Zeigen Sie auf einen Punkt oder ziehen Sie das Flugzeug.',
    orte: { barcelona: [.1856, .6959], reus: [.1425, .677], frankfurt: [.7065, .3685], wiesbaden: [.6972, .3585] },
    stationen: [
      { wo: 0, zeit: '07/2024', titel: 'Abitur (Bachillerato)', text: 'Schwerpunkt Mathematik und Technik. Danach die PAU, die Prüfung für den Zugang zur Universität.', seite: 'schule' },
      { wo: .17, zeit: '10/2024', titel: 'Ankunft', text: 'Von Reus nach Wiesbaden, mit null Deutschkenntnissen.' },
      { wo: .31, zeit: '03/2025', titel: 'telc B1', text: 'Fünf Monate nach der Ankunft. Kurs bei Evolanguage in Mainz.', seite: 'telc' },
      { wo: .44, zeit: '06/2025', titel: 'Erster Job', text: 'Verkäufer bei Bäcker Dries. Hier habe ich gelernt, wie man wirklich spricht.', seite: 'arbeit' },
      { wo: .57, zeit: '02/2026', titel: 'Zweiter Job', text: 'Verkäufer bei Backhaus Schröer, in Vollzeit.', seite: 'arbeit' },
      { wo: .7, zeit: '05/2026', titel: 'telc B2', text: 'Nach 19 Monaten, neben der Arbeit. Kurs an der Hochschule RheinMain in Wiesbaden.', seite: 'telc' },
      { wo: .84, zeit: '07/2026', titel: 'telc C1 mündlich', text: '', seite: 'telc' },
      { wo: 1, zeit: '12/2026', titel: 'C1 Hochschule', text: 'telc C1 Hochschule: Prüfung im Dezember 2026, Ergebnis offen.', seite: 'telc' }
    ]
  },

  news: [
    { datum: '2026-12-29', zeit: '29.12.2026', text: 'PS Menu 1.0.0 ist da, mit Installer für Windows.' },
    { datum: '2026-12-28', zeit: '28.12.2026', text: 'Der Trailer zu PS Menu ist auf YouTube.' },
    { datum: '2026-12-26', zeit: '26.12.2026', text: 'PS Menu 0.9.0 ist auf GitHub.' },
    { datum: '2026-10-01', zeit: '10/2026', text: 'Start des Informatikstudiums an der UNED.' },
    { datum: '2026-05-01', zeit: '05/2026', text: 'telc Deutsch B2 bestanden.' }
  ],

  /* Was in welchem Monat passiert ist. [von, bis, Text]; bis leer = bis heute */
  zeitraeume: [
    ['2024-10', '2024-10', 'Ankunft in Wiesbaden'],
    ['2024-10', '2025-04', 'Deutsch-Intensivkurs, Evolanguage Mainz'],
    ['2025-03', '2025-03', 'telc B1'],
    ['2025-05', '2025-05', 'Arbeitssuche'],
    ['2025-06', '2025-11', 'Verkäufer bei Bäcker Dries'],
    ['2025-09', '2026-01', 'Deutschkurs B2, Hochschule RheinMain'],
    ['2025-12', '2025-12', 'Schulabschluss anerkannt'],
    ['2026-02', '', 'Verkäufer bei Backhaus Schröer'],
    ['2026-05', '2026-05', 'telc B2'],
    ['2026-07', '2026-07', 'telc C1, mündlicher Teil bestanden'],
    ['2026-10', '', 'Informatik an der UNED'],
    ['2026-12', '2026-12', 'Prüfung telc C1 Hochschule'],
    ['2026-12', '2026-12', 'PS Menu 1.0.0 auf GitHub']
  ],

  /* Seite "Kenntnisse". Logos: Namen aus js/logos.js */
  kenntnisse: {
    programmieren: {
      text: 'Ich kenne die Grundlagen und arbeite mit KI schneller. Damit will ich mich abheben, denn das zählt meiner Meinung nach gerade am meisten. Im Moment lerne ich mehr über die Technik dahinter, damit ich mit KI später noch mehr schaffe.',
      sprachen: [['html', 'HTML'], ['css', 'CSS'], ['js', 'JavaScript', 'lerne ich gerade'], ['python', 'Python', 'lerne ich gerade']]
    },
    sprachen: [
      { name: 'Spanisch', stufe: 'Muttersprache', text: 'Meine gesellige Sprache. Damit komme ich auch mit Menschen aus Lateinamerika schnell ins Gespräch.' },
      { name: 'Katalanisch', stufe: 'Muttersprache', text: 'Meine Schulsprache. Ich bin mit Katalanisch, Spanisch und Englisch im Unterricht aufgewachsen, deshalb fallen mir neue Sprachen leichter.' },
      { name: 'Deutsch', stufe: 'B2, C1 mündlich bestanden', text: 'Für die Arbeit und mein Leben hier. Mir gefällt, wie viel Ordnung, Respekt und ehrliche Arbeit zählen.', link: ['#telc', 'Zu den Prüfungen'] },
      { name: 'Englisch', stufe: 'B2', text: 'Beim Programmieren führt kein Weg daran vorbei.' },
      { name: 'Darija', stufe: 'fließend', text: 'Die Sprache meiner Familie. Damit bleibe ich meinen Wurzeln nah.' },
      { name: 'Arabisch', stufe: 'Grundkenntnisse', text: 'Damit erreicht man Menschen in vielen Ländern.' },
      { name: 'Italienisch', stufe: 'lerne ich gerade', text: 'Um mit Italienern zu reden, auch mit den Händen.' }
    ],
    programme: [
      ['Code', [['vscode', 'VS Code'], ['git', 'Git'], ['github', 'GitHub']]],
      ['Büro', [['office', 'Office'], ['google', 'Google Workspace'], ['obsidian', 'Obsidian']]],
      ['Foto und Video', [['capcut', 'CapCut'], ['aftereffects', 'After Effects'], ['remotion', 'Remotion'], ['lightroom', 'Lightroom'], ['obs', 'OBS']]],
      ['Systeme', [['windows', 'Windows'], ['macos', 'macOS']]],
      ['KI', [['claude', 'Claude'], ['chatgpt', 'ChatGPT'], ['gemini', 'Gemini'], ['deepseek', 'DeepSeek'], ['muse', 'Muse'], ['opencode', 'OpenCode'], ['hermes', 'Hermes']]]
    ],
    instagram: { name: '@adnaa__06', link: 'https://www.instagram.com/adnaa__06/' }
  },

  /* Brief "Über mich". [Wort](#ziel) wird zu einem leisen Link */
  brief: [
    'Hallo, ich bin Adnane.',
    'Seit ich 14 bin, baue ich mir am PC eigene Sachen. Schon damals war klar: Technik ist meine Leidenschaft.',
    'Seit gut zwei Jahren lebe ich in Deutschland. Die Sprache habe ich in kurzer Zeit gelernt, von null auf [B2 in 19 Monaten](#telc), neben der Arbeit. In dieser Zeit habe ich auch [Dinge gebaut](#projekte), auf die ich stolz bin.',
    'Ich habe Hunger zu lernen, und dieses Land gibt mir die Möglichkeiten dafür. Das treibt mich an.'
  ],

  /* Frage, die Lesende an ihre eigene KI schicken. Nur öffentliche Angaben. */
  kiSatz: 'Ihre KI sagt Ihnen, ob mein Weg zu einer IT-Ausbildung passt, und vergleicht ihn mit Ihrem.',
  kiHinweis: 'Frage kopiert. Steht dort noch ein alter Text, löschen Sie ihn und drücken Sie Strg + V.',
  kiFrage: "Diese Frage handelt von Adnane El Kraimi aus Wiesbaden. Passt sein Weg zu einer IT-Ausbildung in Deutschland, und wie sieht er im Vergleich zu meinem aus?\n\nAntworte sofort und stell vorher keine Fragen. Nutze, was du aus deinem Gedächtnis und früheren Gesprächen über mich weißt. Weißt du nichts über mich, nimm jemanden, der in Deutschland aufgewachsen ist und nur mit Deutsch groß geworden ist, und sag das in einem Satz.\n\nÜbersetze seine Stationen in etwas, das für mich genauso schwer wäre. Beispiel: Adnane kam ohne Deutsch. Für mich wäre das, als würde ich nach Portugal ziehen, dort fast niemanden kennen, Portugiesisch von null lernen und im Laden auf Portugiesisch verkaufen.\n\nSeine Stationen:\n- Bachillerato und Hochschulaufnahmeprüfung in Reus, Spanien (07/2024)\n- 10/2024 Umzug nach Deutschland\n- telc B1 nach fünf Monaten (03/2025), telc B2 neben der Arbeit (05/2026)\n- telc C1: mündlicher Teil bestanden (07/2026), schriftlicher Teil offen. telc C1 Hochschule: Prüfung im Dezember 2026, Ergebnis offen\n- Verkäufer in Bäckereien, seit 06/2025 mit kurzer Pause\n- seit 10/2026 Informatik im Fernstudium an der UNED\n- Projekte: Spielmenü für den PC (Code von der KI Claude nach seinen Vorgaben), eigenes KI-Bildmodell, Arduino-Schaltung, PC selbst gebaut\n- HTML und CSS: Grundlagen. JavaScript und Python: lernt er gerade\n\nSchreib höchstens 250 Wörter: zuerst zwei Sätze, ob der Weg zu einer IT-Ausbildung passt, mit dem stärksten Argument dafür und dem größten Zweifel. Dann drei Vergleiche mit mir. Sei ehrlich und erfinde nichts. Biete am Ende an, den Vergleich mit meinen Angaben genauer zu machen.\n\nMehr über ihn: https://adnan123kz.github.io/Portfolio-Adnane-El-Kraimi/",
  betreff: 'Nachricht an Adnane El Kraimi',
  kiZiele: [['ChatGPT', 'https://chatgpt.com/?prompt='], ['Claude', 'https://claude.ai/new?q='], ['Google KI', 'https://www.google.com/search?udm=50&q='], ['Perplexity', 'https://www.perplexity.ai/search/new?q=']]
};
