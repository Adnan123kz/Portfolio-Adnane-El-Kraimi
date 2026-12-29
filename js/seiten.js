/* Eigene Seiten: ein Projekt (#projekt/<id>) und die Deutschprüfungen (#telc) */
(() => {
  const { el, icon, slot, slotElement, bildKnopf, film, karteLink, logo, werkzeugLogo, ruhig, etiketten } = UI;
  const P = INHALT.projekte;
  const projektSeite = document.getElementById('a-projekt'), telcSeite = document.getElementById('a-telc');

  const abschnitt = (name, ...kinder) => el('section', { class: 'abschnitt', 'data-abschnitt': name }, el('h2', { text: name }), ...kinder);
  /* Seiten kommen Stück für Stück herein */
  function herein(seite) {
    if (ruhig()) return;
    [...seite.querySelectorAll('.held-text > *, .held-medium, .pruefkopf > *')].forEach((x, i) =>
      x.animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 620, delay: 80 + i * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  }

  /* ---------- Ein Projekt ---------- */
  /* weitere Fotos: Abschnitt erscheint erst, wenn eine Datei da ist */
  const LED_WAS = 'Die LED wird mit dem Drehknopf heller und dunkler';
  function mehrBilder(p) {
    const liste = [...(p.fotos || []).map(f => Array.isArray(f) ? { quelle: f[0], alt: f[1], unter: f[2] } : { ...f, quelle: f.poster }),
      ...(p.mehrFotos || []).map(([n, alt]) => ({ quelle: { name: n }, alt }))];
    if (p.video) liste.unshift({ quelle: 'bilder/' + p.foto.datei, alt: p.name + ': die Schaltung' });
    if (!liste.length) return null;
    const gitter = el('div', { class: 'fotos' + (liste.some(x => x.unter) ? ' beschriftet' : p.video ? ' drei' : '') }), teil = abschnitt(p.fotosTitel || 'Mehr Bilder', gitter);
    teil.hidden = true;
    liste.forEach(({ quelle, alt, video, unter }) => {
      const platz = el('span', { class: 'platz', hidden: true }); gitter.append(platz);
      const zeigen = k => { const knoten = unter ? el('figure', {}, k, el('figcaption', { text: unter })) : k; platz.replaceWith(knoten); teil.hidden = false; UI.mehrZeigen(document.scrollingElement); };
      const bild = src => {
        const k = bildKnopf(src, alt), i = k.querySelector('img');
        i.addEventListener('load', () => k.classList.toggle('hoch', i.naturalHeight > i.naturalWidth));
        zeigen(k);
      };
      if (video) zeigen(film(video, quelle, alt));
      else if (typeof quelle === 'string') bild(quelle); else slot(quelle).then(b => b ? bild(b.src) : platz.remove());
    });
    return teil;
  }
  /* Trailer: erst nur das eigene Vorschaubild. YouTube wird erst beim Klick geladen */
  function trailer(p) {
    const y = p.youtube, ansehen = 'https://www.youtube.com/watch?v=' + y.id;
    /* aus einer Datei lässt YouTube sich nicht einbetten (Fehler 153): dort ein echter Link */
    const datei = location.protocol === 'file:';
    const knopf = el(datei ? 'a' : 'button', { ...(datei ? { href: ansehen, target: '_blank', rel: 'noopener' } : { type: 'button' }), class: 'trailer-start', 'aria-label': 'Trailer abspielen' },
      el('img', { src: y.bild || 'bilder/' + p.foto.datei, alt: '' }), el('span', { class: 'trailer-knopf', 'aria-hidden': 'true' }),
      y.dauer ? el('span', { class: 'trailer-dauer mono', 'aria-hidden': 'true', text: y.dauer }) : null);
    if (!datei) knopf.addEventListener('click', () => {
      const rahmen = el('iframe', { src: `https://www.youtube-nocookie.com/embed/${y.id}?autoplay=1&rel=0&hl=de`, title: y.titel,
        allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' });
      knopf.replaceWith(rahmen);
      rahmen.focus({ preventScroll: true });
    });
    const link = (text, href) => el('a', { href, target: '_blank', rel: 'noopener', text });
    return abschnitt('Trailer', el('div', { class: 'trailer' }, knopf),
      el('div', { class: 'trailer-fuss' }, el('p', { text: 'Beim Abspielen verbindet sich Ihr Browser mit YouTube.' }),
        el('p', {}, link('Auf YouTube ansehen', ansehen), link('Mein Kanal', y.kanal))));
  }
  const inspiration = liste => abschnitt('Inspiration', el('ul', { class: 'inspiration' }, ...liste.map(([name, href, wofuer]) => el('li', {},
    href ? el('a', { href, target: '_blank', rel: 'noopener', text: name }) : el('span', { text: name }), wofuer ? el('small', { text: wofuer }) : null))));
  function werkzeugListe(p) {
    if (!p.werkzeuge.length) return null;
    return abschnitt('Werkzeuge', el('ul', { class: 'werkzeuge' }, ...p.werkzeuge.map(([datei, name, wofuer]) => el('li', {},
      werkzeugLogo(datei), el('div', {}, el('b', { text: name }), el('p', { text: wofuer }))))));
  }
  function projektBauen(id) {
    const i = P.findIndex(p => p.id === id), p = P[i], n = P[(i + 1) % P.length];
    let medium;
    if (p.video) medium = film(p.video, 'bilder/' + p.foto.datei, LED_WAS);
    else {
      const alt = p.fotoAlt || p.titel;
      medium = slotElement(p.foto, { alt, klasse: 'gross' });
      slot(p.foto).then(b => { if (!b) return; const k = bildKnopf(b.src, alt); medium.replaceWith(k); k.classList.add('held-medium'); });
    }
    medium.classList.add('held-medium');
    projektSeite.replaceChildren(el('article', { class: 'seite', 'data-projekt': p.id },
      el('header', { class: 'held' },
        el('div', { class: 'held-text' },
          el('a', { class: 'seite-zurueck', href: '#projekte' }, icon('links', 16), 'Alle Projekte'),
          el('h1', { tabindex: '-1', text: p.name }),
          el('div', { class: 'tags' }, ...etiketten(p)),
          el('p', { class: 'zweizeiler' }, ...p.kurz.map(z => el('span', { text: z }))),
          p.link || p.download ? el('div', { class: 'held-knoepfe' },
            p.download ? el('a', { class: 'knopf voll', href: p.download, rel: 'noopener' }, 'Für Windows herunterladen') : null,
            p.link ? el('a', { class: p.download ? 'knopf' : 'knopf voll', href: p.link, target: '_blank', rel: 'noopener' }, logo('github', 'mini'), 'Code auf GitHub') : null) : null),
        medium),
      p.youtube ? trailer(p) : null,
      abschnitt('Worum es geht', ...p.text.map(t => el('p', { text: t })), p.stand ? el('p', { class: 'stand', text: p.stand }) : null),
      p.haltung ? abschnitt(p.haltung.titel, ...p.haltung.text.map(t => el('p', { text: t }))) : null,
      p.inspiration ? inspiration(p.inspiration) : null,
      abschnitt('So ist es entstanden', el('ol', { class: 'schritte' }, ...p.schritte.map(([k, t]) => el('li', {}, el('b', { text: k }), el('p', { text: t }))))),
      p.id === 'led' ? abschnitt('Selbst ausprobieren', el('p', { text: 'Drehen Sie am Knopf, mit der Maus, dem Finger oder den Pfeiltasten.' }), window.arduino('-s')) : null,
      mehrBilder(p),
      werkzeugListe(p),
      el('nav', { class: 'naechstes', 'data-abschnitt': 'Nächstes Projekt', 'aria-label': 'Nächstes Projekt' },
        el('a', { href: '#projekt/' + n.id }, el('small', { text: 'Nächstes Projekt' }), el('span', { text: n.name })))));
    herein(projektSeite);
  }

  /* ---------- Deutschprüfungen ---------- */
  /* telc wertet den schriftlichen und den mündlichen Teil: ein Zeichen und ein Wort je Teil, in einer Zeile */
  const teil = (name, da) => el('span', { class: 'teil' + (da ? ' da' : '') }, el('i', { 'aria-hidden': 'true' }), name + ': ', el('b', { text: da ? 'bestanden' : 'offen' }));
  function pruefung(e) {
    const offen = !(e.schrift && e.muendlich);
    /* ohne Ergebnis genügt ein Zeichen */
    const zeichen = e.wort ? [el('span', { class: 'teil' }, el('i', { 'aria-hidden': 'true' }), el('b', { text: e.wort }))]
      : [teil('Schriftlich', e.schrift), ' ', teil('Mündlich', e.muendlich), e.zusatz ? el('small', { text: e.zusatz }) : null];
    return el('li', { class: 'pruefung' + (offen ? ' offen' : ''), 'data-stufe': e.stufe, 'data-abschnitt': e.name.replace('Deutsch ', '') },
      el('span', { class: 'pruef-stempel', 'aria-hidden': 'true', html: Stempel.bild(e.stempel) }),
      el('div', { class: 'pruef-inhalt' },
        el('p', { class: 'stufe', 'aria-hidden': 'true', text: e.stufe }),
        el('div', { class: 'pruef-daten' },
          el('h2', { text: e.name }),
          el('p', { class: 'mono', text: e.datum }),
          el('p', { class: 'zentrum' }, el('span', { text: e.zentrum }), karteLink(e.karte, e.zentrum))),
        el('p', { class: 'teile' }, ...zeichen)));
  }
  const kurs = e => el('li', { class: 'kurs' }, el('span', { class: 'mono', text: e.zeit }), el('p', { text: e.text }), karteLink(e.karte, e.ort));
  function telcBauen() {
    telcSeite.replaceChildren(el('article', { class: 'seite telc' },
      el('header', { class: 'pruefkopf' },
        el('a', { class: 'seite-zurueck', href: '#start' }, icon('links', 16), 'Zur Startseite'),
        el('h1', { tabindex: '-1', text: 'Deutschprüfungen' }),
        el('p', { text: 'Vier Prüfungen und zwei Kurse.' })),
      el('ol', { class: 'weg' }, ...INHALT.telc.map(e => e.stufe ? pruefung(e) : kurs(e)))));
    herein(telcSeite);
  }

  document.addEventListener('ansicht', e => {
    if (e.detail.name === 'projekt') projektBauen(e.detail.id);
    if (e.detail.name === 'telc') telcBauen();
  });
  document.addEventListener('verlassen', () => {
    projektSeite.querySelectorAll('video').forEach(v => v.pause());
    projektSeite.replaceChildren(); telcSeite.replaceChildren();
  });
})();
