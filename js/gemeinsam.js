/* Gemeinsamer Rahmen: Kopf, Marken, Aufklapper, Suche, Neuigkeiten, Farbthema, E-Mail,
   KI-Frage, Bild-Platzhalter, Hinweis "es geht weiter", Wechsel zwischen den Ansichten. */
const UI = (() => {
  const wurzel = document.documentElement;
  const zeigerFein = matchMedia('(hover:hover) and (pointer:fine)');
  const ruhigAbfrage = matchMedia('(prefers-reduced-motion: reduce)');
  const breit = matchMedia('(min-width: 1000px)');
  const ruhig = () => ruhigAbfrage.matches;
  /* das Impressum gibt es erst mit vollständiger Anschrift */
  const impressumDa = () => !!(INHALT.impressum?.strasse?.trim() && INHALT.impressum?.ort?.trim());

  /* ---------- Helfer ---------- */
  function el(tag, attrs = {}, ...kinder) {
    const x = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') x.className = v;
      else if (k === 'text') x.textContent = v;
      else if (k === 'html') x.innerHTML = v;               // nur eigene, feste Zeichnungen
      else if (k.startsWith('on')) x.addEventListener(k.slice(2), v);
      else x.setAttribute(k, v === true ? '' : v);
    }
    x.append(...kinder.filter(k => k !== null && k !== undefined && k !== false));
    return x;
  }
  const merken = {
    lesen(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    schreiben(k, v) { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} }
  };

  /* Zeichen, alle im selben Strich */
  /* Zeichen mit beweglichen Teilen sind eine Liste von Strichen */
  const PFADE = {
    glocke: 'M6 10a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20.5a2.2 2.2 0 0 0 4 0',
    sonne: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5',
    mond: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
    monitor: ['M3 5h18v11H3z', 'M8 20h8M12 16v4', 'M6 8h12v5H6z'],
    zu: 'M6 6l12 12M18 6L6 18',
    runter: 'M7 10l5 5 5-5',
    links: 'M15 5l-7 7 7 7',
    rechts: 'M9 5l7 7-7 7',
    menue: 'M4 7h16M4 12h16M4 17h16',
    suche: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14M16.5 16.5L21 21',
    koffer: ['M3 8h18v12H3zM3 13h18', 'M9 8V5h6v3'],
    hut: ['M2 9l10-4 10 4-10 4zM6 11v5c3.500 3 8.500 3 12 0v-5', 'M22 9v6'],
    brief: ['M3 6h18v12H3z', 'M3 7l9 7 9-7'],
    blatt: ['M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6'],
    gross: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
    kopie: 'M9 9h11v11H9zM15 9V4H4v11h5',
    pfeil: 'M4 12h15M13 6l6 6-6 6',
    weiter: 'M9 5l7 7-7 7',
    ort: 'M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11zM12 7.800a2.200 2.200 0 1 0 0 4.400a2.200 2.200 0 1 0 0-4.400',
    funke: ['M12 3l2 7 7 2-7 2-2 7-2-7-7-2 7-2z', 'M19 3v4M17 5h4', 'M5 16v4M3 18h4', 'M5 4v2.500M3.700 5.200h2.600']
  };
  const icon = (name, groesse = 18) => el('span', { class: 'ik ik-' + name, 'aria-hidden': 'true', html: `<svg width="${groesse}" height="${groesse}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${[].concat(PFADE[name]).map((d, i) => `<path class="t${i}" d="${d}"/>`).join('')}</svg>` });

  function kopieren(text, knopf) {
    const fertig = ok => {
      const ziel = knopf.querySelector('.kt') || knopf;
      if (!ziel.dataset.alt) ziel.dataset.alt = ziel.textContent;
      ziel.textContent = ok ? 'Kopiert' : 'Bitte von Hand kopieren';
      clearTimeout(knopf._uhr); knopf._uhr = setTimeout(() => ziel.textContent = ziel.dataset.alt, 2000);
    };
    const alt = () => {
      const t = el('textarea', { class: 'sr' }); t.value = text;
      (knopf.closest('dialog') || document.body).append(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      t.remove(); knopf.focus(); fertig(ok);
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => fertig(true), alt); else alt();
  }

  /* ---------- Bilder mit Platzhalter ---------- */
  const geladen = new Map();
  function slot(s) {
    const schluessel = s.datei || s.name;
    if (!geladen.has(schluessel)) {
      const wege = s.datei ? [s.datei] : ['png', 'jpg', 'webp', 'svg'].map(e => s.name + '.' + e);
      geladen.set(schluessel, new Promise(fertig => {
        const probiere = i => {
          if (i >= wege.length) return fertig(null);
          const b = new Image(); b.onload = () => fertig(b); b.onerror = () => probiere(i + 1); b.src = 'bilder/' + wege[i];
        };
        probiere(0);
      }));
    }
    return geladen.get(schluessel);
  }
  const dateiName = s => s.datei || s.name + '.png';
  function slotElement(s, { alt = '', klasse = '', mitText = true, ersatz = null } = {}) {
    const huelle = el('span', { class: 'slot ' + klasse });
    huelle.style.aspectRatio = s.w + ' / ' + s.h;
    const leer = ersatz ? ersatz() : el('span', { class: 'leer', role: 'img', 'aria-label': alt || dateiName(s), title: dateiName(s) + ' ' + s.w + 'x' + s.h },
      mitText ? el('span', { class: 'leer-text', 'aria-hidden': 'true', text: dateiName(s) + ' ' + s.w + 'x' + s.h }) : null);
    huelle.append(leer);
    slot(s).then(b => { if (b) { const k = b.cloneNode(); k.alt = alt; huelle.replaceChildren(k); huelle.classList.add('voll'); } });
    return huelle;
  }

  /* ---------- Ein Aufklapper zur Zeit ---------- */
  let offen = null, ohneFokusOeffnen = false;
  function schliessen(fokusZurueck = false) {
    if (!offen) return;
    const o = offen; offen = null;
    o.ausloeser?.setAttribute('aria-expanded', 'false');
    o.zu();
    if (fokusZurueck || o.flaeche.contains(document.activeElement)) { ohneFokusOeffnen = true; o.ausloeser?.focus({ preventScroll: true }); ohneFokusOeffnen = false; }
  }
  function anmelden(ausloeser, flaeche, zu) {
    schliessen();
    offen = { ausloeser, flaeche, zu };
    ausloeser?.setAttribute('aria-expanded', 'true');
  }
  /* kleines Fenster unter (oder über) dem Auslöser */
  function aufklappen(ausloeser, inhalt, { klasse = '', label, fokus = true } = {}) {
    if (offen && offen.ausloeser === ausloeser) return schliessen(true);
    const p = el('div', { class: 'pop ' + klasse, role: 'dialog', 'aria-label': label, tabindex: '-1' }, ...[].concat(inhalt));
    anmelden(ausloeser, p, () => { p.classList.remove('da'); p.inert = true; setTimeout(() => p.remove(), ruhig() ? 0 : 140); });
    /* direkt hinter den Auslöser hängen wir nicht: sonst würden Kanten abgeschnitten */
    (ausloeser.closest('dialog') || document.body).append(p);
    const a = ausloeser.getBoundingClientRect(), b = p.offsetWidth, h = p.offsetHeight, W = wurzel.clientWidth;
    const links = Math.max(8, Math.min(W - b - 8, a.left + a.width / 2 - b / 2));
    let oben = a.bottom + 8;
    const nachOben = oben + h > innerHeight - 8 && a.top - h - 8 > 8;
    if (nachOben) oben = a.top - h - 8;
    p.style.left = links + 'px'; p.style.top = oben + 'px';
    p.style.transformOrigin = `${a.left + a.width / 2 - links}px ${nachOben ? '100%' : '0'}`;
    if (!nachOben && oben + h > innerHeight - 8) p.style.maxHeight = Math.max(160, innerHeight - oben - 8) + 'px';
    p.getBoundingClientRect(); p.classList.add('da');
    if (fokus) p.focus({ preventScroll: true });
    mehrZeigen(p);
    return p;
  }
  addEventListener('pointerdown', e => {
    if (offen && !offen.flaeche.contains(e.target) && !offen.ausloeser?.contains(e.target)) schliessen();
  }, true);
  addEventListener('keydown', e => { if (e.key === 'Escape' && offen) { e.preventDefault(); schliessen(true); } });
  addEventListener('keydown', e => {
    if (!offen?.flaeche.classList.contains('menuefenster') || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') || !offen.flaeche.contains(e.target)) return;
    const alle = [...offen.flaeche.querySelectorAll('a,button')], i = alle.indexOf(document.activeElement);
    if (!alle.length) return;
    e.preventDefault(); alle[(i + (e.key === 'ArrowDown' ? 1 : alle.length - 1) + alle.length) % alle.length].focus();
  });
  /* Tab aus dem Fenster heraus schließt es */
  addEventListener('focusin', e => {
    if (offen && !offen.flaeche.contains(e.target) && e.target !== offen.ausloeser && !e.target.closest('dialog.suche')) schliessen();
  });
  let breiteVorher = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== breiteVorher) { breiteVorher = innerWidth; schliessen(); } });

  /* ---------- Farbthema ---------- */
  const thema = () => wurzel.dataset.theme || 'system';
  /* Ein Wechsel, ein Bild: während des Umschaltens ruhen alle CSS-Übergänge, der Himmel zeichnet sofort mit */
  let sofortUhr = 0;
  function sofort() {
    wurzel.classList.add('sofort');
    cancelAnimationFrame(sofortUhr);
    sofortUhr = requestAnimationFrame(() => { sofortUhr = requestAnimationFrame(() => wurzel.classList.remove('sofort')); });
  }
  function themaSetzen(t) {
    sofort();
    if (t === 'system') delete wurzel.dataset.theme; else wurzel.dataset.theme = t;
    themaZeigen();
    document.dispatchEvent(new Event('thema'));
    merken.schreiben('ansicht', t === 'system' ? null : t);
  }
  function themaZeigen() {
    document.querySelectorAll('.thema').forEach(g => g.querySelectorAll('button').forEach((k, i) => {
      const an = k.dataset.t === thema();
      k.setAttribute('aria-pressed', String(an));
      if (an) g.style.setProperty('--stelle', i);
    }));
  }
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { sofort(); document.dispatchEvent(new Event('thema')); });

  /* ---------- Projekt-Fenster ---------- */
  function fenster(klasse, titel, ...inhalt) {
    let vorher = document.activeElement;
    schliessen();
    /* nie zwei Fenster übereinander: das neue ersetzt das alte und erbt den Rückweg */
    document.querySelectorAll('dialog[open]').forEach(alt => { vorher = alt._vorher; alt._ersetzt = true; alt.close(); alt.remove(); });
    const d = el('dialog', { class: klasse, 'aria-label': titel });
    const zu = el('button', { class: 'zu', type: 'button', 'aria-label': 'Schließen', onclick: () => d.close() }, icon('zu'));
    d.append(el('div', { class: 'blatt' }, zu, ...inhalt));
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => {
      if (offen && d.contains(offen.flaeche)) schliessen();
      d.querySelectorAll('video').forEach(v => v.pause()); d.remove();
      if (!d._ersetzt && vorher?.isConnected) vorher.focus({ preventScroll: true });
    });
    d._vorher = vorher;
    document.body.append(d); d.showModal();
    return d;
  }
  /* Etiketten: kleine Schrift, senkrechte Haarstriche dazwischen */
  const etiketten = p => [...p.tags, p.status].filter(Boolean).map(t => el('span', { class: 'tag', text: t }));
  const projekt = i => { location.hash = 'projekt/' + INHALT.projekte[i].id; };
  /* Bild groß ansehen: eigenes Fenster über dem Projektfenster */
  function lupe(bild) {
    const d = el('dialog', { class: 'lupe', 'aria-label': bild.alt || 'Bild' },
      el('button', { type: 'button', class: 'zu', 'aria-label': 'Schließen' }, icon('zu')), el('img', { src: bild.src, alt: bild.alt }));
    d.addEventListener('click', () => d.close());
    d.addEventListener('close', () => d.remove());
    document.body.append(d); d.showModal();
  }
  const bildKnopf = (src, alt) => el('button', { type: 'button', class: 'bild', 'aria-label': alt + ': vergrößern', onclick: e => lupe(e.currentTarget.querySelector('img')) }, el('img', { src, alt }));
  /* Video ohne Bedienleiste: läuft stumm im Kreis, Klick oder Leertaste hält an */
  function film(src, poster, was) {
    const v = el('video', { src, poster, loop: true, playsinline: true, preload: poster ? 'metadata' : 'auto', 'aria-hidden': 'true' });
    v.muted = true;
    const k = el('button', { type: 'button', class: 'film' }, v, el('span', { class: 'pause', 'aria-hidden': 'true' }, el('i'), el('i')));
    const zeigen = steht => {
      k.classList.toggle('steht', steht);
      k.setAttribute('aria-label', 'Video: ' + was + '. ' + (steht ? 'Klicken spielt ab.' : 'Klicken hält an.'));
    };
    const los = () => { zeigen(false); v.play().catch(() => zeigen(true)); };
    k.addEventListener('click', () => { if (v.paused) los(); else { v.pause(); zeigen(true); } });
    if (ruhig()) zeigen(true); else los();
    return k;
  }
  /* Ort: nur eine kleine Nadel neben dem Namen */
  const karteLink = (q, name) => el('a', { class: 'ort-nadel', href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q), target: '_blank', rel: 'noopener', 'aria-label': 'Ort auf Google Maps öffnen: ' + name, title: 'Ort auf Google Maps öffnen: ' + name }, icon('ort', 16));
  /* einfarbiges Logo aus js/logos.js; ohne Logo ein kleines Wortzeichen */
  function logo(name, klasse = '') {
    const l = LOGOS[name];
    return el('span', { class: 'marken-logo ' + klasse + (l ? '' : ' wortzeichen'), 'aria-hidden': 'true',
      html: l ? `<svg viewBox="${l.v}" fill="currentColor" fill-rule="evenodd">${l.p.map(d => `<path d="${d}"/>`).join('')}</svg>` : (name === 'onetrainer' ? '1T' : name.slice(0, 2)) });
  }
  /* Werkzeug-Bild eines Projekts: 'logo-cpp' -> Logo cpp */
  const werkzeugLogo = datei => logo(datei.replace('logo-', ''));
  /* Aufklappen mit kleiner Bewegung, jederzeit umkehrbar */
  function klappen(box, auf, dauer = 200) {
    const von = box.hidden ? 0 : box.getBoundingClientRect().height, deckVon = box.hidden ? 0 : +getComputedStyle(box).opacity;
    box._a?.cancel(); box._a = null;
    box.hidden = false; box.inert = !auf;
    if (ruhig()) { box.hidden = !auf; return; }
    const nach = auf ? box.scrollHeight : 0;
    const a = box._a = box.animate([{ height: von + 'px', opacity: deckVon, overflow: 'clip' }, { height: nach + 'px', opacity: auf ? 1 : 0, overflow: 'clip' }],
      { duration: dauer, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
    a.onfinish = () => { if (box._a !== a) return; box._a = null; box.hidden = !auf; a.cancel(); };
  }

  /* ---------- "Es geht weiter": weiche Kante, kleines Zeichen, Name des nächsten Abschnitts ---------- */
  function mehrZeigen(box) {
    if (box === document.scrollingElement) return seitenHinweis();
    if (box._mz) return box._mz();
    const pfeil = el('span', { class: 'mz-pfeil', 'aria-hidden': 'true' }, el('i', { onclick: () => box.scrollBy({ top: box.clientHeight * .7, behavior: ruhig() ? 'auto' : 'smooth' }) }));
    box.classList.add('mz'); box.prepend(el('span', { class: 'mz-kopf', 'aria-hidden': 'true' })); box.append(pfeil);
    const stellen = () => {
      const unten = box.scrollHeight - box.clientHeight - box.scrollTop > 3, oben = box.scrollTop > 3;
      box.classList.toggle('mz-unten', unten); box.classList.toggle('mz-oben', oben);
      /* mit der Tastatur scrollbar: braucht Fokus */
      if (unten && !box.hasAttribute('tabindex')) box.tabIndex = 0;
    };
    box._mz = stellen;
    box.addEventListener('scroll', stellen, { passive: true });
    const beob = new ResizeObserver(stellen); beob.observe(box); [...box.children].forEach(k => beob.observe(k));
    box.addEventListener('click', () => requestAnimationFrame(stellen));
    box.addEventListener('toggle', stellen, true);
    requestAnimationFrame(stellen);
    return stellen;
  }
  let seite = null;
  function seitenHinweis() {
    if (seite) return seite();
    const oben = el('div', { class: 'mz-kante oben', 'aria-hidden': 'true' }), unten = el('div', { class: 'mz-kante unten', 'aria-hidden': 'true' });
    const name = el('span'), knopf = el('button', { type: 'button', class: 'weiter-hinweis', hidden: true }, name, el('i', { 'aria-hidden': 'true' }, el('b')));
    document.body.append(oben, unten, knopf);
    let naechster = null, uhr = 0;
    const wurzelS = document.scrollingElement;
    const stellen = () => {
      const rest = wurzelS.scrollHeight - innerHeight - scrollY;
      const da = rest > 24 && !document.body.classList.contains('karte-gross');
      naechster = [...document.querySelectorAll('.ansicht:not([hidden]) [data-abschnitt]')].find(x => x.getBoundingClientRect().top > innerHeight - 110) || null;   // noch nicht zu sehen
      knopf.hidden = !da; unten.classList.toggle('da', da); oben.classList.toggle('da', scrollY > 8);
      const t = naechster ? 'Weiter: ' + naechster.dataset.abschnitt : '';
      name.textContent = t; knopf.setAttribute('aria-label', t || 'Weiter nach unten');
    };
    knopf.addEventListener('click', () => {
      const ziel = naechster ? Math.max(scrollY + 80, naechster.getBoundingClientRect().top + scrollY - 40) : scrollY + innerHeight * .75;
      scrollTo({ top: ziel, behavior: ruhig() ? 'auto' : 'smooth' });
    });
    addEventListener('scroll', () => { knopf.classList.add('rollt'); clearTimeout(uhr); uhr = setTimeout(() => knopf.classList.remove('rollt'), 180); stellen(); }, { passive: true });
    addEventListener('resize', stellen);
    new ResizeObserver(stellen).observe(document.body);
    seite = stellen; stellen();
    return stellen;
  }

  /* ---------- E-Mail über das eigene Programm: hinter der Adresse und als Ausweg, wenn der Versand nicht geht.
     brief = { betreff, text, hinweis }: alles schon ausgefüllt ---------- */
  function mail(brief = {}) {
    const betreff = brief.betreff || INHALT.betreff, text = brief.text || '';
    const an = encodeURIComponent(INHALT.email), betr = encodeURIComponent(betreff), rumpf = text ? encodeURIComponent(text.replace(/\n/g, '\r\n')) : '';
    const weg = (name, href, neu) => el('a', { class: 'knopf', href, target: neu ? '_blank' : null, rel: neu ? 'noopener' : null }, name);
    const kopie = (name, was, klasse) => el('button', { type: 'button', class: 'knopf ' + klasse, onclick: e => kopieren(was, e.currentTarget) }, icon('kopie', 16), el('span', { class: 'kt', text: name }));
    return fenster('klein mailfenster', 'E-Mail schreiben',
      el('h2', { text: brief.text ? 'Per E-Mail schicken' : 'E-Mail schreiben' }),
      brief.hinweis ? el('p', { class: 'mail-hinweis', text: brief.hinweis }) : null,
      el('p', { class: 'mail-adresse', text: INHALT.email }),
      el('div', { class: 'mail-wege' },
        weg('Gmail öffnen', `https://mail.google.com/mail/?view=cm&fs=1&to=${an}&su=${betr}${rumpf && '&body=' + rumpf}`, true),
        weg('Outlook öffnen', `https://outlook.office.com/mail/deeplink/compose?to=${an}&subject=${betr}${rumpf && '&body=' + rumpf}`, true),
        weg('Mailprogramm öffnen', `mailto:${INHALT.email}?subject=${betr}${rumpf && '&body=' + rumpf}`),
        kopie('Adresse kopieren', INHALT.email, text ? '' : 'voll'),
        text ? kopie('Text kopieren', `An: ${INHALT.email}\nBetreff: ${betreff}\n\n${text}`, 'voll mail-brief') : null));
  }
  /* ---------- Inhalte der Menüpunkte: nur kurze Titel ---------- */
  const zu = () => { schliessen(); document.querySelector('dialog[open]')?.close(); };
  const punkt = ([name, ziel, extra]) => el('li', {}, el('a', { href: ziel, target: extra ? '_blank' : null, rel: extra ? 'noopener' : null, onclick: zu },
    extra === 'github' ? logo('github', 'mini') : null, name));
  const titelListe = liste => el('ul', { class: 'liste' }, ...liste.map(punkt));
  const projektListe = () => titelListe(INHALT.projekte.map(p => [p.name, '#projekt/' + p.id]));
  const lernwegListe = () => titelListe([['Reise', '#reise'], ['Schule und Studium', '#schule'], ['Deutschprüfungen', '#telc'], ['Arbeit', '#arbeit']]);
  const kenntnisListe = () => titelListe([['Programmieren', '#kenntnisse/programmieren'], ['Sprachen', '#kenntnisse/sprachen'], ['Programme', '#kenntnisse/programme']]);
  const kontaktListe = () => titelListe([['Kontakt schreiben', '#kontakt'], ['GitHub', INHALT.github, 'github'], ['Instagram', INHALT.kenntnisse.instagram.link, true], ['Lebenslauf', INHALT.lebenslauf, true]]);
  const zeilen = liste => el('ul', { class: 'verlauf' }, ...liste.map(([z, t]) => el('li', {}, el('span', { class: 'mono', text: z }), el('span', { text: t }))));
  /* klapp: auf dem Handy klappen die Titel auf, sonst ist der Punkt eine Zeile */
  const MENUE = [
    { id: 'start', name: 'Über mich', href: '#start' },
    { id: 'projekte', name: 'Projekte', href: '#projekte', bauen: projektListe },
    { id: 'lernweg', name: 'Lernweg', href: '#reise', bauen: lernwegListe, klapp: true },
    { id: 'kenntnisse', name: 'Kenntnisse', href: '#kenntnisse', bauen: kenntnisListe },
    { id: 'kontakt', name: 'Kontakt', href: '#kontakt', bauen: kontaktListe, klapp: true }
  ];

  /* ---------- Suche mit Strg K: Gruppen, Pfeil und Name links, Weg rechts ---------- */
  const gehe = h => () => { location.hash = h; };
  const oeffne = url => () => window.open(url, '_blank', 'noopener');
  /* [Name, Stichwörter, Weg rechts, Tat] */
  function eintraege() {
    const K = INHALT.kenntnisse;
    const seite = (name, worte, h) => [name, worte, '#' + h, gehe(h)];
    return [
      ['Seiten', [
        seite('Startseite, Über mich', 'Karte Stempel Brief', 'start'),
        seite('Projekte', 'Rad Übersicht', 'projekte'),
        seite('Von Spanien nach Deutschland', 'Reise Reus Wiesbaden Karte Lernweg', 'reise'),
        seite('Schule und Studium', 'Lernweg Abitur Bachillerato UNED Studium', 'schule'),
        seite('Deutschprüfungen', 'telc B1 B2 C1 Sprache', 'telc'),
        seite('Arbeit', 'Lernweg Bäckerei Verkäufer Job', 'arbeit'),
        seite('Kenntnisse', 'Können', 'kenntnisse'),
        seite('Programmieren', 'Kenntnisse ' + K.programmieren.sprachen.map(x => x[1]).join(' '), 'kenntnisse/programmieren'),
        seite('Sprachen', 'Kenntnisse ' + K.sprachen.map(x => x.name).join(' '), 'kenntnisse/sprachen'),
        seite('Programme', 'Kenntnisse Werkzeuge ' + K.programme.flatMap(([g, l]) => [g, ...l.map(x => x[1])]).join(' '), 'kenntnisse/programme'),
        seite('Kontakt schreiben', 'E-Mail Nachricht Brief Gmail Outlook Adresse', 'kontakt'),
        ...(impressumDa() ? [seite('Impressum', 'Anschrift Anbieter', 'impressum')] : [])
      ]],
      ['Projekte', INHALT.projekte.map(p => seite(p.name, 'Projekt ' + p.titel + ' ' + p.tags.join(' ') + ' ' + (p.suche || ''), 'projekt/' + p.id))],
      ['Links', [
        ['GitHub', 'Code Profil', 'github.com/Adnan123kz', oeffne(INHALT.github)],
        ['YouTube-Kanal', 'Video Trailer PS Menu', '@adnan_kz', oeffne(INHALT.projekte.find(p => p.youtube).youtube.kanal)],
        ['Instagram', 'Fotos Reisen', K.instagram.name, oeffne(K.instagram.link)],
        ['Lebenslauf', 'PDF CV', INHALT.lebenslauf, oeffne(INHALT.lebenslauf)]
      ]],
      ['Aktionen', [
        ['KI fragen', 'ChatGPT Claude Google Perplexity', '', () => kiAuf()],
        ['Helles Thema', 'Farbe hell', '', () => themaSetzen('light')],
        ['Dunkles Thema', 'Farbe dunkel', '', () => themaSetzen('dark')],
        ['Thema wie System', 'Farbe automatisch', '', () => themaSetzen('system')]
      ]]
    ];
  }
  function suche() {
    if (document.querySelector('dialog.suche')) return;
    const alle = eintraege();
    const feld = el('input', { type: 'text', role: 'combobox', 'aria-expanded': 'true', 'aria-controls': 'treffer', 'aria-label': 'Suchen', placeholder: 'Seite, Projekt oder Aktion suchen', autocomplete: 'off', spellcheck: 'false' });
    const liste = el('div', { id: 'treffer', role: 'listbox', 'aria-label': 'Treffer' });
    const rollt = el('div', { class: 'treffer' }, liste);
    const taste = (k, was) => el('span', {}, el('kbd', { text: k }), was);
    const d = fenster('suche', 'Suche', el('div', { class: 'suchzeile' }, icon('suche'), feld), rollt,
      el('p', { class: 'suchfuss', 'aria-hidden': 'true' }, taste('↑↓', 'Bewegen'), taste('Enter', 'Öffnen'), taste('Esc', 'Schließen')));
    mehrZeigen(rollt);
    let gewaehlt = 0, sicht = [], zeilenEl = [];
    const nimm = i => { const e = sicht[i]; if (!e) return; d._ersetzt = true; d.close(); d.remove(); d._vorher?.focus?.({ preventScroll: true }); e[3](); };
    const markieren = rollen => {
      zeilenEl.forEach((li, i) => li.setAttribute('aria-selected', String(i === gewaehlt)));
      const a = zeilenEl[gewaehlt];
      if (!a) return feld.removeAttribute('aria-activedescendant');
      feld.setAttribute('aria-activedescendant', a.id);
      if (rollen) { if (gewaehlt === 0) rollt.scrollTop = 0; else a.scrollIntoView({ block: 'nearest' }); }
    };
    const zeigen = () => {
      const q = feld.value.trim().toLowerCase();
      const passt = x => (x[0] + ' ' + x[1]).toLowerCase().includes(q), imNamen = x => x[0].toLowerCase().includes(q);
      let gruppen = alle.map(([g, l]) => [g, l.filter(passt).sort((a, b) => imNamen(b) - imNamen(a))]).filter(([, l]) => l.length);
      /* wer tippt, will zuerst die Treffer im Namen */
      if (q) gruppen.sort((a, b) => b[1].some(imNamen) - a[1].some(imNamen));
      sicht = []; zeilenEl = [];
      liste.replaceChildren(...gruppen.map(([g, l], n) => el('div', { role: 'group', 'aria-labelledby': 'sg' + n },
        el('div', { class: 'gruppe', id: 'sg' + n, role: 'presentation', text: g }),
        ...l.map(e => {
          const i = sicht.push(e) - 1;
          const z = el('div', { class: 'treffer-zeile', id: 'tr' + i, role: 'option', onclick: () => nimm(i), onpointermove: () => { if (gewaehlt !== i) { gewaehlt = i; markieren(); } } },
            icon('pfeil', 16), el('span', { class: 't-name', text: e[0] }), el('span', { class: 't-weg', text: e[2] }));
          zeilenEl.push(z); return z;
        }))));
      if (!sicht.length) liste.replaceChildren(el('div', { class: 'nichts', role: 'presentation', text: 'Nichts gefunden. Versuchen Sie „Projekt“ oder „Kontakt“.' }));
      gewaehlt = 0; rollt.scrollTop = 0; markieren();
      mehrZeigen(rollt);
    };
    feld.addEventListener('input', zeigen);
    feld.addEventListener('keydown', e => {
      const n = sicht.length;
      if (e.key === 'ArrowDown' && n) { gewaehlt = (gewaehlt + 1) % n; markieren(true); e.preventDefault(); }
      else if (e.key === 'ArrowUp' && n) { gewaehlt = (gewaehlt + n - 1) % n; markieren(true); e.preventDefault(); }
      else if (e.key === 'Enter') { e.preventDefault(); nimm(gewaehlt); }
    });
    zeigen(); feld.focus();
  }
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const d = document.querySelector('dialog.suche'); d ? d.close() : suche();
    }
  });

  /* ---------- Handy-Menü ---------- */
  function handyMenue() {
    /* Seiten sind Links, die anderen Punkte klappen ihre Titel auf */
    const teile = MENUE.map(m => !m.klapp
      ? el('a', { class: 'zeile', href: m.href, text: m.name, 'aria-current': bereich() === m.id ? 'page' : null, onclick: () => document.querySelector('dialog.blattmenue')?.close() })
      : el('details', { name: 'menue' }, el('summary', {}, m.name, icon('runter')), m.bauen()));
    fenster('blattmenue', 'Menü',
      el('button', { type: 'button', class: 'knopf suchknopf', onclick: () => suche() }, icon('suche', 16), 'Suchen'),
      el('nav', { 'aria-label': 'Menü' }, ...teile));
    mehrZeigen(document.querySelector('dialog.blattmenue'));
  }

  /* ---------- Bewegungen beim Darüberfahren ---------- */
  /* Leiste: ein gemeinsames Licht gleitet zum Eintrag, ein Strich bleibt unter der aktuellen Seite */
  const rollSchrift = text => el('span', { class: 'roll', 'aria-hidden': 'true' }, ...[...text].map((z, i) => {
    const b = el('i', { 'data-z': z, text: z }); b.style.transitionDelay = i * 12 + 'ms';
    return el('span', { class: 'bu' }, b);
  }));
  let leiste, pille, strich, pillenOrt = null;
  function pilleZu(ziel) {
    const nach = { left: ziel.offsetLeft, width: ziel.offsetWidth };
    const von = pillenOrt;
    pillenOrt = nach;
    Object.assign(pille.style, { left: nach.left + 'px', width: nach.width + 'px', opacity: 1 });
    if (!von || ruhig()) return;
    const l = Math.min(von.left, nach.left), w = Math.max(von.left + von.width, nach.left + nach.width) - l;
    pille.animate([{ left: von.left + 'px', width: von.width + 'px' }, { left: l + 'px', width: w + 'px', offset: .45 }, { left: nach.left + 'px', width: nach.width + 'px' }], { duration: 300, easing: 'cubic-bezier(.23,1,.32,1)' });
  }
  const pilleWeg = () => { pillenOrt = null; if (pille) pille.style.opacity = 0; };
  const BEREICH = { projekt: 'projekte', projekte: 'projekte', start: 'start', kenntnisse: 'kenntnisse', reise: 'lernweg', schule: 'lernweg', telc: 'lernweg', arbeit: 'lernweg', kontakt: 'kontakt', datenschutz: 'kontakt', impressum: 'kontakt' };
  const bereich = () => BEREICH[ansicht] || null;
  function strichSetzen() {
    if (!strich) return;
    const b = bereich(), z = b && leiste.querySelector(`[data-seite=${b}]`);
    if (!z) { strich.style.width = '0px'; return; }
    strich.style.left = z.offsetLeft + 12 + 'px'; strich.style.width = z.offsetWidth - 24 + 'px';
  }
  /* mit der Maus: nach 80 ms auf, nach 160 ms wieder zu. Ein Klick hält fest */
  let aufUhr = 0, zuUhr = 0;
  function menueAuf(k, m, { fokus = false, maus = false } = {}) {
    clearTimeout(aufUhr); clearTimeout(zuUhr);
    if (offen?.ausloeser === k) return offen.flaeche;
    const p = aufklappen(k, m.bauen(), { klasse: 'menuefenster schmal', label: m.name, fokus });
    offen.maus = maus;
    p.addEventListener('pointerenter', () => clearTimeout(zuUhr));
    p.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') baldZu(k); });
    return p;
  }
  function baldZu(k) {
    clearTimeout(aufUhr); clearTimeout(zuUhr);
    zuUhr = setTimeout(() => { if (offen?.ausloeser === k && offen.maus && !offen.flaeche.matches(':hover') && !k.matches(':hover')) schliessen(); }, 160);
  }
  function leisteBauen() {
    pille = el('i', { class: 'pille', 'aria-hidden': 'true' }); strich = el('i', { class: 'strich', 'aria-hidden': 'true' });
    leiste = el('nav', { class: 'leiste', 'aria-label': 'Hauptmenü' }, pille, strich);
    for (const m of MENUE) {
      const k = el('a', { href: m.href, 'aria-label': m.name, 'data-seite': m.id, 'data-menue': m.bauen ? m.id : null, 'aria-expanded': m.bauen ? 'false' : null }, rollSchrift(m.name), m.bauen ? icon('runter', 14) : null);
      leiste.append(k);
      k.addEventListener('pointerenter', e => {
        if (!zeigerFein.matches || e.pointerType !== 'mouse') return;
        pilleZu(k); clearTimeout(zuUhr); clearTimeout(aufUhr);
        if (m.bauen) aufUhr = setTimeout(() => menueAuf(k, m, { maus: true }), offen ? 0 : 80);
        else if (offen?.maus) schliessen();
      });
      k.addEventListener('pointerleave', e => { if (m.bauen && e.pointerType === 'mouse') baldZu(k); });
      k.addEventListener('focus', () => {
        if (!k.matches(':focus-visible')) return;
        pilleZu(k);
        if (m.bauen && !ohneFokusOeffnen) menueAuf(k, m);
      });
      k.addEventListener('keydown', e => {
        if (e.key !== 'ArrowDown' || !m.bauen) return;
        e.preventDefault();
        menueAuf(k, m); offen.maus = false;
        offen.flaeche.querySelector('a,button')?.focus({ preventScroll: true });
      });
      k.addEventListener('click', () => { clearTimeout(aufUhr); schliessen(); });   // der Link führt zur Seite
      k.addEventListener('pointerdown', () => {
        pille.classList.add('gedrueckt'); leiste.classList.remove('blitzt'); void leiste.offsetWidth; leiste.classList.add('blitzt');
      });
    }
    leiste.addEventListener('pointerleave', () => { pille.classList.remove('gedrueckt'); pilleWeg(); });
    leiste.addEventListener('focusout', e => { if (!leiste.contains(e.relatedTarget)) pilleWeg(); });
    addEventListener('pointerup', () => pille.classList.remove('gedrueckt'));
    return leiste;
  }

  /* ---------- Kopf ---------- */
  /* eigenes Zeichen: A, E und K teilen sich die Stämme */
  const zeichen = '<svg class="aek" viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><rect width="40" height="40" rx="9"/><path pathLength="1" d="M3 29 9 11l6 18h9M18 29V11h6M18 20h9M27 11v18M36 11l-9 9 9 9M5.300 22.500h7.400"/></svg>';
  const uhr = () => new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }).format(new Date());
  function heute() {
    const t = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit' }).format(new Date());
    const [j, m] = t.split('-').map(Number); return { j, m };
  }
  const monateHier = () => { const { j, m } = heute(); return (j - 2024) * 12 + (m - 10); };

  function kopf() {
    const chips = el('ul', { class: 'chips' }, ...INHALT.chips.map(c => el('li', { class: 'chip' + (c.kurz ? ' kurz' : ''), 'data-chip': c.id, text: c.fest || '' })));
    const setzen = (id, text) => { const k = chips.querySelector(`[data-chip=${id}]`); if (k.textContent !== text) k.textContent = text; };
    const zeitZeigen = () => { setzen('zeit', 'WIESBADEN::' + uhr()); setzen('monate', 'IN DEUTSCHLAND::' + monateHier() + ' MONATE'); };
    zeitZeigen(); setInterval(zeitZeigen, 5000);

    const logo = el('a', { class: 'logo', href: '#start', 'aria-label': 'Adnane El Kraimi, zur Startseite' },
      slotElement(INHALT.logo, { klasse: 'logoslot', ersatz: () => el('span', { html: zeichen }) }));

    const nav = leisteBauen();
    const strgk = el('button', { type: 'button', class: 'strgk', 'aria-label': 'Suche öffnen (Strg K)', onclick: suche }, el('kbd', { text: 'Strg' }), el('kbd', { text: 'K' }));
    const burger = el('button', { type: 'button', class: 'burger', onclick: handyMenue }, icon('menue'), 'Menü');

    const neueste = INHALT.news[0].datum;
    const glocke = el('button', { type: 'button', class: 'glocke', 'aria-label': 'Neuigkeiten', 'aria-expanded': 'false' }, icon('glocke'));
    if (merken.lesen('news') !== neueste) { glocke.append(el('i', { class: 'punkt' })); glocke.setAttribute('aria-label', 'Neuigkeiten, ungelesen'); }
    glocke.addEventListener('click', () => {
      aufklappen(glocke, [el('h2', { text: 'Neuigkeiten' }), zeilen(INHALT.news.map(n => [n.zeit, n.text]))], { label: 'Neuigkeiten' });
      merken.schreiben('news', neueste); glocke.querySelector('.punkt')?.remove(); glocke.setAttribute('aria-label', 'Neuigkeiten');
    });
    const themaGruppe = el('div', { class: 'thema', role: 'group', 'aria-label': 'Farbthema' }, el('i', { class: 'daumen', 'aria-hidden': 'true' }),
      ...[['light', 'Hell', 'sonne'], ['dark', 'Dunkel', 'mond'], ['system', 'System', 'monitor']].map(([t, n, z]) =>
        el('button', { type: 'button', 'data-t': t, 'aria-label': n, title: n, onclick: () => themaSetzen(t) }, icon(z, 16))));

    const kopfzeile = document.getElementById('kopf');
    kopfzeile.append(chips, el('div', { class: 'kopfreihe' }, logo, el('div', { class: 'mitte' }, nav, strgk), el('div', { class: 'rechts' }, burger, glocke, themaGruppe)));
    themaZeigen();
  }

  /* ---------- KI fragen ---------- */
  let ki, kiKnopf, kiKasten;
  function kiBauen() {
    const q = encodeURIComponent(INHALT.kiFrage);
    const hinweis = el('p', { class: 'ki-hinweis', role: 'status', hidden: true, text: INHALT.kiHinweis });
    /* die Frage liegt auch in der Zwischenablage, falls das Feld drüben leer bleibt. Der Link öffnet immer */
    const mitKopie = () => {
      const zeigen = () => { hinweis.hidden = false; };
      const t = el('textarea', { class: 'sr', readonly: true }); t.value = INHALT.kiFrage; kiKasten.append(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      t.remove();
      if (ok) zeigen();
      else navigator.clipboard?.writeText(INHALT.kiFrage).then(zeigen, () => {});
    };
    const inhalt = el('div', { class: 'ki-inhalt' },
      el('div', { class: 'ki-kopf' }, el('h2', { text: 'KI fragen' }), el('button', { type: 'button', class: 'zu', 'aria-label': 'Schließen', onclick: () => schliessen(true) }, icon('zu'))),
      el('p', { text: INHALT.kiSatz }),
      el('div', { class: 'ki-ziele' }, ...INHALT.kiZiele.map(([n, u]) => el('a', { class: 'knopf', href: u + q, target: '_blank', rel: 'noopener', onclick: mitKopie, text: n }))),
      hinweis,
      el('details', {}, el('summary', {}, 'Frage ansehen', icon('runter', 14)), el('p', { class: 'ki-text', text: INHALT.kiFrage })),
      el('button', { type: 'button', class: 'knopf', onclick: e => kopieren(INHALT.kiFrage, e.currentTarget) }, icon('kopie', 16), el('span', { class: 'kt', text: 'Frage kopieren' })));
    kiKnopf = el('button', { type: 'button', class: 'ki-knopf', 'aria-expanded': 'false', onclick: () => kiAuf() }, icon('funke', 16), 'KI fragen');
    kiKasten = el('div', { class: 'ki-kasten', role: 'dialog', 'aria-label': 'KI fragen', tabindex: '-1' }, inhalt);
    kiKasten.hidden = true;
    ki = el('div', { class: 'ki' }, kiKnopf, kiKasten);
    document.getElementById('ki-ort').append(ki);
    mehrZeigen(kiKasten); mehrZeigen(kiKasten.querySelector('.ki-text'));
  }
  function kiAuf() {
    if (offen?.flaeche === kiKasten) return;
    const start = kiKnopf.getBoundingClientRect();
    anmelden(kiKnopf, kiKasten, () => { ki.classList.remove('auf'); kiKasten.hidden = true; kiKnopf.hidden = false; });
    kiKasten.hidden = false; ki.classList.add('auf');
    const b = kiKasten.offsetWidth, h = kiKasten.offsetHeight;
    kiKnopf.hidden = true;
    if (!ruhig()) kiKasten.animate([{ width: start.width + 'px', height: start.height + 'px' }, { width: b + 'px', height: h + 'px' }], { duration: 360, easing: 'cubic-bezier(.34,1.25,.64,1)' });
    kiKasten.querySelector('.ki-hinweis').hidden = true;
    kiKasten.focus({ preventScroll: true });
    if (!breit.matches) kiKasten.scrollIntoView({ block: 'nearest', behavior: ruhig() ? 'auto' : 'smooth' });
  }

  /* ---------- Ansichten: eine Seite, mehrere Blätter, die Adresse merkt sich welches ---------- */
  const ANSICHTEN = {
    'start': { teil: 'a-start', titel: 'Adnane El Kraimi: Portfolio' },
    'kenntnisse': { teil: 'a-kenntnisse', titel: 'Kenntnisse: Adnane El Kraimi' },
    'projekte': { teil: 'a-projekte', titel: 'Projekte: Adnane El Kraimi' },
    'projekt': { teil: 'a-projekt', titel: p => p.name + ': Adnane El Kraimi' },
    'telc': { teil: 'a-telc', titel: 'Deutschprüfungen: Adnane El Kraimi' },
    'reise': { teil: 'a-reise', titel: 'Spanien nach Deutschland: Adnane El Kraimi' },
    'schule': { teil: 'a-schule', titel: 'Schule und Studium: Adnane El Kraimi' },
    'arbeit': { teil: 'a-arbeit', titel: 'Arbeit: Adnane El Kraimi' },
    'kontakt': { teil: 'a-kontakt', titel: 'Kontakt: Adnane El Kraimi' },
    'datenschutz': { teil: 'a-datenschutz', titel: 'Datenschutz: Adnane El Kraimi' },
    'impressum': { teil: 'a-impressum', titel: 'Impressum: Adnane El Kraimi' }
  };
  /* #start (alt: #ueber-mich), #projekte, #projekt/<id>, #telc, #reise, #schule, #arbeit, #kontakt, #datenschutz, #kenntnisse[/<teil>]. Alles andere: Start */
  function ausAdresse() {
    const h = location.hash.slice(1);
    if (h !== 'projekt' && h !== 'start' && h !== 'kenntnisse' && (h !== 'impressum' || impressumDa()) && Object.hasOwn(ANSICHTEN, h)) return h;
    if (/^kenntnisse(\/(programmieren|sprachen|programme))?$/.test(h)) return h;
    const m = h.match(/^projekt\/([\w-]+)$/);
    return m && INHALT.projekte.some(p => p.id === m[1]) ? h : 'start';
  }
  let ansicht = null, route = null, gewollt = null, schritte = 0;
  function zeigeAnsicht(ziel) {
    if (ziel === route) return;
    const erst = route === null, vorher = ansicht, [name, id] = ziel.split('/');
    schliessen();
    /* innerhalb der Kenntnisse wird nur gerollt */
    if (name === 'kenntnisse' && vorher === name) { route = ziel; document.dispatchEvent(new CustomEvent('teil', { detail: { id } })); return; }
    document.querySelectorAll('dialog[open]').forEach(d => { d._ersetzt = true; d.close(); d.remove(); });
    document.dispatchEvent(new CustomEvent('verlassen', { detail: { name: vorher } }));
    route = ziel; ansicht = name;
    document.body.dataset.seite = name;
    for (const [n, a] of Object.entries(ANSICHTEN)) document.getElementById(a.teil).hidden = n !== name;
    const t = ANSICHTEN[name].titel;
    document.title = typeof t === 'function' ? t(INHALT.projekte.find(p => p.id === id)) : t;
    leiste.querySelectorAll('[aria-current]').forEach(k => k.removeAttribute('aria-current'));
    if (bereich()) leiste.querySelector(`[data-seite=${bereich()}]`).setAttribute('aria-current', 'page');
    scrollTo(0, 0);
    document.dispatchEvent(new CustomEvent('ansicht', { detail: { name, id, erst, vorher } }));
    strichSetzen(); mehrZeigen(document.scrollingElement);
    if (!erst) document.querySelector('#' + ANSICHTEN[name].teil + ' h1')?.focus({ preventScroll: true });
  }
  addEventListener('hashchange', () => {
    const n = ausAdresse();
    if (n === gewollt) return;
    gewollt = n; schritte++;
    schliessen();
    if (ansicht === 'kenntnisse' && n.split('/')[0] === ansicht) return zeigeAnsicht(n);
    Himmel.schleier.wechsel(() => zeigeAnsicht(gewollt));
  });
  /* zurück zur vorigen Ansicht, auch wenn jemand direkt hier gelandet ist */
  const zurueck = () => { if (schritte > 0) history.back(); else location.hash = 'start'; };
  document.querySelector('.sprung').addEventListener('click', e => { e.preventDefault(); document.getElementById('inhalt').focus(); });
  addEventListener('resize', strichSetzen);
  function starten() {
    try { history.scrollRestoration = 'manual'; } catch (e) {}
    gewollt = ausAdresse();
    if (document.visibilityState !== 'hidden') Himmel.schleier.eintritt(INHALT.eintritt);
    zeigeAnsicht(gewollt);
    document.fonts?.ready.then(strichSetzen);
  }

  kopf(); kiBauen();
  /* Impressum: Links nur mit Anschrift */
  if (impressumDa()) {
    document.querySelectorAll('.impressum-link').forEach(a => a.hidden = false);
  }
  return { starten, zurueck, impressumDa, zeichen, etiketten, zeigerFein, ansicht: () => ansicht, el, icon, slot, slotElement, dateiName, aufklappen, anmelden, schliessen, fenster, lupe, bildKnopf, film, karteLink, logo, werkzeugLogo, klappen, mail, mehrZeigen, projekt, kopieren, ruhig, breit, merken, uhr, heute, offenBei: a => offen?.ausloeser === a };
})();
