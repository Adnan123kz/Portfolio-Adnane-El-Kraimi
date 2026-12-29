/* Eigene Seiten: Arbeit, Schule und Studium, Datenschutz */
(() => {
  const { el, icon, logo, slotElement, karteLink, ruhig } = UI;
  const arbeitSeite = document.getElementById('a-arbeit'), schuleSeite = document.getElementById('a-schule'), datenSeite = document.getElementById('a-datenschutz'), impressumSeite = document.getElementById('a-impressum');
  const eintrag = id => INHALT.lernen.find(l => l.id === id);
  const stempel = s => el('span', { class: 'pruef-stempel', 'aria-hidden': 'true', html: Stempel.bild(s) });
  const kopf = (titel, ziel = '#start', zurueck = 'Zur Startseite') => el('header', { class: 'pruefkopf' },
    el('a', { class: 'seite-zurueck', href: ziel }, icon('links', 16), zurueck),
    el('h1', { tabindex: '-1', text: titel }));
  const ort = (name, frage, zusatz) => el('span', { class: 'ortzeile' }, el('span', { text: name }), frage ? karteLink(frage, name) : null, zusatz ? el('small', { text: zusatz }) : null);
  function herein(seite) {
    if (ruhig()) return;
    [...seite.querySelectorAll('.pruefkopf > *, .stelle, .etappe, .mitnehmen')].slice(0, 6).forEach((x, i) =>
      x.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: 70 + i * 65, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  }

  /* ---------- Arbeit: zwei Kapitel, das neueste oben ---------- */
  function arbeitBauen() {
    const stelle = a => el('section', { class: 'stelle', 'data-abschnitt': a.firma },
      el('h2', { class: 'firma', text: a.firma }),
      el('div', { class: 'stelle-daten' },
        el('p', { class: 'rolle', text: a.rolle }),
        el('p', { class: 'mono', text: a.zeit }),
        el('p', {}, ort(a.stadt, a.karten[0][1])),
        stempel(a.stempel)),
      el('div', { class: 'stelle-text' },
        el('p', { text: a.text }),
        a.aufgaben ? el('ul', { class: 'aufgaben', 'aria-label': 'Aufgaben' }, ...a.aufgaben.map(t => el('li', { text: t }))) : null));
    arbeitSeite.replaceChildren(el('article', { class: 'seite arbeit' }, kopf('Arbeit'),
      ...INHALT.arbeit.map(stelle),
      el('section', { class: 'mitnehmen', 'data-abschnitt': 'Was ich mitnehme' }, el('h2', { text: 'Was ich mitnehme' }),
        el('ul', {}, ...INHALT.mitnehmen.map(t => el('li', { text: t }))))));
    herein(arbeitSeite);
  }

  /* ---------- Schule und Studium: das neueste oben, an einer Linie mit Stempeln ---------- */
  const etappe = (marke, name, zeit, ...inhalt) => el('section', { class: 'etappe', 'data-abschnitt': name },
    stempel(marke),
    el('div', { class: 'etappe-kopf' }, el('h2', { text: name }), zeit ? el('p', { class: 'mono', text: zeit }) : null),
    el('div', { class: 'etappe-inhalt' }, ...inhalt));
  const unter = (titel, zeit, ...inhalt) => el('div', { class: 'unter' }, el('div', { class: 'unter-kopf' }, el('h3', { text: titel }), zeit ? el('span', { class: 'mono', text: zeit }) : null), ...inhalt);
  function schuleBauen() {
    const S = Object.fromEntries(INHALT.stempel.map(s => [s.id, s]));
    const uned = S.uned.warum, bach = eintrag('bach'), pau = eintrag('pau'), eso = eintrag('eso');
    const kurs = id => { const k = eintrag(id); return el('li', {}, el('span', { class: 'mono', text: k.zeit }), el('b', { text: k.rolle }), ort(k.ort, k.karten[0][1])); };
    schuleSeite.replaceChildren(el('article', { class: 'seite schule' }, kopf('Schule und Studium'),
      el('div', { class: 'etappen' },
        etappe(S.uned, 'UNED', 'seit 10/2026',
          slotElement(uned.logo, { alt: 'Logo der UNED', klasse: 'uni-logo gross-logo', mitText: false }),
          el('p', { class: 'etappe-was', text: 'Informatik im Fernstudium in Teilzeit' }),
          el('ul', { class: 'aufgaben', 'aria-label': 'Module' }, el('li', { text: 'Grundlagen der Programmierung' }), el('li', { text: 'Mathematische Grundlagen der Informatik' })),
          unter(uned.titel, null, el('p', { text: uned.text }), el('a', { class: 'knopf', href: uned.link, target: '_blank', rel: 'noopener' }, uned.linkText))),
        etappe({ id: 'deutsch', oben: 'DEUTSCH', gross: 'B2', unten: 'KURSE', motiv: 'blasen' }, 'Deutsch', '10/2024 bis 01/2026',
          el('ul', { class: 'kursliste' }, kurs('hsrm'), kurs('b1')),
          el('a', { class: 'knopf voll', href: '#telc' }, 'Zu den Deutschprüfungen', icon('pfeil', 14))),
        etappe(S.abitur, 'Abitur (Bachillerato)', bach.zeit,
          el('p', { class: 'etappe-was', text: 'Schwerpunkt Mathematik und Technik' }),
          el('ul', { class: 'kursliste' }, ...bach.namen.map((n, i) => el('li', {}, el('span', { class: 'mono', text: (i + 1) + '. Jahr' }), ort(n, bach.karten[i][1])))),
          unter('PAU, die Hochschulaufnahmeprüfung', pau.zeit, el('p', {}, ort(pau.ort, pau.karten[0][1])),
            el('p', { text: 'In Spanien kommt nach dem Abitur noch eine eigene Prüfung für den Zugang zur Universität.' })),
          unter('Anerkennung in Deutschland', '12/2025', el('p', { text: 'Das Schulamt Darmstadt hat den Abschluss für berufliche Zwecke der allgemeinen Hochschulreife gleichgestellt.' }))),
        etappe(S.reus, 'Gymnasium (ESO, Spanien)', eso.zeit,
          el('p', { class: 'etappe-was' }, ort(eso.ort, eso.karten[0][1]))))));
    herein(schuleSeite);
  }

  /* ---------- Datenschutz: kurz und in einfachen Worten ---------- */
  function datenBauen() {
    const teil = (titel, ...absaetze) => el('section', { class: 'd-teil' }, el('h2', { text: titel }), ...absaetze.filter(Boolean).map(t => typeof t === 'string' ? el('p', { text: t }) : t));
    const link = (text, href) => el('p', {}, el('a', { href, target: '_blank', rel: 'noopener', text }));
    const web3 = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(INHALT.versand?.web3forms || '').trim());
    /* GitHub Pages (auch beim Öffnen als Datei) oder eigener Webspace */
    const github = location.protocol === 'file:' || /(^|\.)github\.io$/i.test(location.hostname);
    datenSeite.replaceChildren(el('article', { class: 'seite datenschutz' }, kopf('Datenschutz', '#kontakt', 'Zurück zum Brief'),
      teil('Was das Formular schickt', 'Ihren Namen, Ihre E-Mail-Adresse, die Firma (wenn Sie sie eintragen), den Betreff und Ihre Nachricht.'),
      teil('Wohin und wozu', 'Die Angaben gehen als E-Mail an Adnane El Kraimi. Er nutzt sie nur, um Ihnen zu antworten.',
        web3 ? null : github ? 'Ein direkter Versand ist hier nicht eingerichtet: Es öffnet sich ein Fenster, und Sie schicken den Brief selbst über Ihr E-Mail-Programm.' : 'Der Anbieter des Webspace verarbeitet sie dabei technisch.'),
      web3 ? teil('Web3Forms', 'Wenn Sie abschicken, gehen Name, E-Mail-Adresse, Firma, Betreff und Nachricht über den Dienst Web3Forms an sein Postfach.', link('Datenschutzerklärung von Web3Forms', 'https://web3forms.com/privacy')) : null,
      github ? teil('Hosting', 'Diese Seite liegt bei GitHub Pages. Beim Aufruf verarbeitet GitHub Ihre IP-Adresse.')
        : teil('Hosting', 'Beim Aufruf verarbeitet der Anbieter des Webspace Ihre IP-Adresse.'),
      teil('YouTube', 'Den Trailer zu PS Menu lädt die Seite erst, wenn Sie auf Abspielen klicken. Dann verbindet sich Ihr Browser mit YouTube, einem Dienst der Google Ireland Limited. Google erhält dabei Ihre IP-Adresse und technische Daten zu Ihrem Gerät.',
        link('Datenschutzerklärung von Google', 'https://policies.google.com/privacy')),
      teil('Was nicht passiert', 'Die Seite selbst setzt keine Cookies und verfolgt niemanden. Für den Trailer gilt, was unter YouTube steht.'),
      teil('Entwurf', 'Was Sie schreiben, merkt sich nur Ihr eigener Browser, damit nichts verloren geht. Nach dem Versand wird der Entwurf gelöscht. Auch das Farbthema und gelesene Neuigkeiten merkt sich nur Ihr Browser.'),
      teil('Löschen', 'Schreiben Sie eine E-Mail an ' + INHALT.email + ', dann werden Ihre Angaben gelöscht.')));
    herein(datenSeite);
  }

  /* ---------- Impressum: nur mit vollständiger Anschrift (INHALT.impressum) ---------- */
  function impressumBauen() {
    const I = INHALT.impressum;
    impressumSeite.replaceChildren(el('article', { class: 'seite datenschutz' }, kopf('Impressum'),
      el('section', { class: 'd-teil' }, ...[I.name, I.strasse, I.ort].map(t => el('p', { text: t })),
        el('p', {}, 'E-Mail: ', el('a', { href: '#kontakt', text: INHALT.email })))));
    herein(impressumSeite);
  }

  const BAUEN = { arbeit: arbeitBauen, schule: schuleBauen, datenschutz: datenBauen, impressum: impressumBauen };
  document.addEventListener('ansicht', e => BAUEN[e.detail.name]?.());
  document.addEventListener('verlassen', () => [arbeitSeite, schuleSeite, datenSeite, impressumSeite].forEach(s => s.replaceChildren()));
})();
