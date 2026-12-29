/* Start: Brief mit Briefmarke und Stempeln, Zwischenstand, Arduino. */
(() => {
  const { el, icon, slot, slotElement, logo, fenster, aufklappen, anmelden, schliessen, projekt, ruhig, breit, zeigerFein, uhr, heute, karteLink, klappen, mehrZeigen } = UI;
  const tisch = document.getElementById('tisch');

  /* ---------- Tafeln, die sich aus der Karte schieben ---------- */
  let karte, klappe;
  function tafel(ausloeser, titel, ...inhalt) {
    if (UI.offenBei(ausloeser)) return schliessen(true);
    const t = el('section', { class: 'tafel', role: 'dialog', 'aria-label': titel, tabindex: '-1' },
      el('div', { class: 'tafel-kopf' }, el('h2', { text: titel }), el('button', { type: 'button', class: 'zu', 'aria-label': 'Schließen', onclick: () => schliessen(true) }, icon('zu'))),
      ...inhalt);
    anmelden(ausloeser, t, () => { t.classList.remove('da'); t.inert = true; setTimeout(() => t.remove(), ruhig() ? 0 : 320); });
    klappe.append(t); mehrZeigen(t); t.getBoundingClientRect(); t.classList.add('da');
    t.focus({ preventScroll: true });
    if (!breit.matches) klappe.scrollIntoView({ block: 'nearest', behavior: ruhig() ? 'auto' : 'smooth' });
  }
  const eintrag = id => typeof id === 'string' ? INHALT.lernen.find(l => l.id === id) : id;
  /* Ortsname mit kleiner Nadel für die Karte; manche Einträge haben zwei Orte */
  const orte = e => (e.namen || [e.ort]).map((n, i) => el('span', { class: 'ort' }, el('b', { text: n }), e.karten ? karteLink(e.karten[i][1], e.karten[i][0]) : null));
  /* Tabelle: Markierung, Ort und Rolle, Zeitraum. Ein Klick auf die Zeile klappt die Beschreibung auf */
  function tabelle(eintraege) {
    const zeilen = eintraege.map(e => {
      const mehr = el('div', { class: 'mehr' }, el('p', { text: e.mehr })); mehr.hidden = true;
      const knopf = el('button', { type: 'button', class: 'zeile-knopf', 'aria-expanded': 'false', 'aria-label': `Mehr zu ${e.ort}: ${e.rolle}`, onclick: () => {
        const auf = knopf.getAttribute('aria-expanded') !== 'true';
        knopf.setAttribute('aria-expanded', String(auf)); klappen(mehr, auf);
      } }, icon('runter', 14));
      return el('tr', {}, el('td', {}, el('div', { class: 'reihe' }, el('i', { 'aria-hidden': 'true' }),
        el('div', {}, el('div', { class: 'orte' }, ...orte(e)), el('small', { text: e.rolle })), el('span', { class: 'mono', text: e.zeit }), knopf), mehr));
    });
    return el('table', {}, el('tbody', {}, ...zeilen));
  }
  /* In den Stempel-Tafeln steht alles offen da */
  const reihe = e => el('li', { class: 'eintrag' },
    el('div', { class: 'eintrag-kopf' }, el('b', { text: e.rolle }), e.zeit ? el('span', { class: 'mono', text: e.zeit }) : null),
    el('div', { class: 'orte eintrag-ort' }, ...orte(e)),
    el('p', { text: e.mehr }));
  const reihen = liste => el('ul', { class: 'eintraege' }, ...liste.map(id => reihe(eintrag(id))));
  function stempelInhalt(s) {
    if (s.bloecke) return s.bloecke.map(b => el('section', { class: 'block' }, el('h3', { text: b.titel }), el('p', { text: b.text }),
      b.zeilen ? el('ul', { class: 'eintraege' }, ...b.zeilen.map(([t, q]) => el('li', { class: 'eintrag eng orte' }, el('span', { class: 'ort' }, el('b', { text: t }), karteLink(q, t.replace(/^\d\. Jahr: /, '')))))) : null,
      b.eintraege ? reihen(b.eintraege) : null));
    const teile = [reihen(s.eintraege)];
    if (s.alle) teile.push(el('a', { class: 'knopf voll alle-pruefungen', href: '#telc' }, 'Alle Prüfungen ansehen'));
    if (s.warum) teile.push(el('section', { class: 'block warum' }, el('h3', { text: s.warum.titel }), el('p', { text: s.warum.text }),
      el('div', { class: 'warum-fuss' }, slotElement(s.warum.logo, { alt: 'Logo der UNED', klasse: 'uni-logo', mitText: false }),
        el('a', { class: 'knopf', href: s.warum.link, target: '_blank', rel: 'noopener', text: s.warum.linkText }))));
    return teile;
  }

  const ganzeSeite = href => el('a', { class: 'knopf voll ganze-seite', href }, 'Ganze Seite ansehen', icon('pfeil', 14));

  /* ---------- Der Brief "Über mich": ein eigenes Blatt, das ganz leise schwebt ---------- */
  /* [Wort](#ziel) im Text wird zu einem leisen Link */
  const absatz = t => el('p', {}, ...t.split(/(\[[^\]]+\]\(#[\w/-]+\))/).map(x => { const m = x.match(/^\[([^\]]+)\]\((#[\w/-]+)\)$/); return m ? el('a', { href: m[2], text: m[1] }) : x; }));
  function briefOeffnen() {
    const [gruss, ...rest] = INHALT.brief;
    const name = el('p', { class: 'brief-name', text: 'Adnane El Kraimi' }), schluss = el('div', { class: 'brief-schluss' }, name);
    /* ein Bild der Unterschrift nur, wenn es die Datei gibt */
    slot(INHALT.unterschrift).then(b => { if (!b) return; const k = b.cloneNode(); k.alt = 'Unterschrift von Adnane El Kraimi'; k.className = 'unterschrift'; name.replaceWith(k); });
    const d = fenster('brief', 'Über mich', el('div', { class: 'brief-raster' }, el('h2', { text: 'Über mich' }), el('p', { class: 'gruss', text: gruss }), el('div', { class: 'brief-text' }, ...rest.map(absatz)), schluss));
    d.tabIndex = -1; d.focus({ preventScroll: true });
    mehrZeigen(d);
    const a = schweben(d);
    d.addEventListener('close', () => a?.cancel());
  }
  /* höchstens 2 px und 0,3 Grad, acht Sekunden je Runde. Nur transform, also auf dem Compositor */
  function schweben(x, warten = 260) {
    if (ruhig()) return null;
    return x.animate([{ transform: 'translateY(0) rotate(0deg)' }, { transform: 'translateY(-1px) rotate(-.11deg)', offset: .25 }, { transform: 'translateY(0) rotate(0deg)', offset: .5 },
      { transform: 'translateY(1px) rotate(.11deg)', offset: .75 }, { transform: 'translateY(0) rotate(0deg)' }], { duration: 8000, delay: warten, iterations: Infinity, easing: 'linear', id: 'schweben' });
  }

  /* ---------- Die Karte gibt unter dem Zeiger leise nach ---------- */
  const KIPP = 2.2, TIEFE = -8;
  const ist = { x: 0, y: 0, z: 0 }, soll = { x: 0, y: 0, z: 0 };
  let kippLauf = 0, kippZeit = 0;
  const kippbar = () => !gross && !ruhig() && zeigerFein.matches && !klappe.firstChild;
  function kippSchritt(t) {
    const dt = Math.min(48, t - kippZeit || 16.7); kippZeit = t;
    const zurueck = !soll.z, k = 1 - Math.pow(1 - (zurueck ? .06 : .12), dt / 16.7);
    let weit = 0;
    for (const a of ['x', 'y', 'z']) { ist[a] += (soll[a] - ist[a]) * k; weit = Math.max(weit, Math.abs(soll[a] - ist[a])); }
    if (weit < .012) Object.assign(ist, soll);
    /* in Ruhe ohne transform: dann steht die Schrift wieder ganz scharf */
    karte.style.transform = ist.z || ist.x || ist.y ? `perspective(1100px) translateZ(${ist.z.toFixed(3)}px) rotateX(${ist.x.toFixed(3)}deg) rotateY(${ist.y.toFixed(3)}deg)` : '';
    kippLauf = weit < .012 ? 0 : requestAnimationFrame(kippSchritt);
  }
  function kippeZu(x, y, z) {
    soll.x = x; soll.y = y; soll.z = z;
    if (!kippLauf) { kippZeit = 0; kippLauf = requestAnimationFrame(kippSchritt); }
  }
  function kippenAus() { cancelAnimationFrame(kippLauf); kippLauf = 0; Object.assign(ist, { x: 0, y: 0, z: 0 }); Object.assign(soll, ist); if (karte) karte.style.transform = ''; }
  function kippenAn() {
    brief.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      if (!kippbar()) { if (soll.z) kippeZu(0, 0, 0); return; }
      const r = brief.getBoundingClientRect(), m = v => Math.max(-1, Math.min(1, v));
      const nx = m((e.clientX - r.left) / r.width * 2 - 1), ny = m((e.clientY - r.top) / r.height * 2 - 1);
      kippeZu(-ny * KIPP, nx * KIPP, TIEFE);       // die Seite unter dem Zeiger weicht nach hinten
    });
    brief.addEventListener('pointerleave', () => { if (soll.z) kippeZu(0, 0, 0); });
  }

  /* ---------- Karte ---------- */
  function briefBauen() {
    const marke = el('div', { class: 'marke' },
      slotElement(INHALT.portrait, { alt: 'Porträt von Adnane El Kraimi' }),
      el('span', { class: 'marke-fuss' }, el('span', { class: 'marke-name', text: 'Adnane El Kraimi' }),
        el('span', { 'aria-hidden': 'true', html: '<svg class="welle" viewBox="0 0 26 12" width="26" height="12"><path d="M1 2.500q4-2.6 8 0t8 0t8 0M1 6q4-2.6 8 0t8 0t8 0M1 9.500q4-2.6 8 0t8 0t8 0"/></svg>' })));

    const stellen = { ankunft: ['-3%', '-2%', -9], abitur: ['27%', '6%', 8], b1: ['56%', '22%', -7], b2: ['77%', '52%', 9], uned: ['47%', '58%', -5], reus: ['12%', '50%', 6] };
    const stempel = INHALT.stempel.map(s => {
      const [links, oben, dreh] = stellen[s.id];
      const k = el('button', { type: 'button', class: 'stempel', 'data-stempel': s.id, 'aria-label': `Stempel ${s.titel}: Station ansehen`, 'aria-expanded': 'false', html: Stempel.bild(s),
        onclick: e => tafel(e.currentTarget, s.titel, ...[].concat(stempelInhalt(s))) });
      Object.assign(k.style, { left: links, top: oben, rotate: dreh + 'deg' });
      return k;
    });
    marken = stempel;
    const feld = el('div', { class: 'stempelfeld' }, ...stempel);
    const ecke = el('div', { class: 'ecke' },
      el('button', { type: 'button', class: 'gestrichelt nur-fokus', id: 'vergroessern', 'aria-label': 'Karte vergrößern', title: 'Karte vergrößern', onclick: e => vergroessern(e.currentTarget) }, icon('gross', 20)),
      el('button', { type: 'button', class: 'gestrichelt', 'data-tafel': 'arbeit', 'aria-label': 'Wo ich gearbeitet habe', title: 'Wo ich gearbeitet habe', 'aria-expanded': 'false', onclick: e => tafel(e.currentTarget, 'Wo ich gearbeitet habe', tabelle(INHALT.arbeit), ganzeSeite('#arbeit')) }, icon('koffer', 20)),
      el('button', { type: 'button', class: 'gestrichelt', 'data-tafel': 'lernen', 'aria-label': 'Was ich gelernt habe', title: 'Was ich gelernt habe', 'aria-expanded': 'false', onclick: e => tafel(e.currentTarget, 'Was ich gelernt habe', tabelle(INHALT.lernen), ganzeSeite('#schule')) }, icon('hut', 20)));
    const verweis = (name, z, href) => el('a', { href, 'aria-label': name, title: name, target: '_blank', rel: 'noopener' }, z === 'github' ? logo('github', 'karten-logo') : icon(z, 22));
    const ueberKnopf = el('button', { type: 'button', class: 'knopf voll', id: 'ueber-knopf', 'aria-haspopup': 'dialog', onclick: briefOeffnen }, 'Über mich');
    const rest = el('div', { class: 'rest' }, ecke, feld,
      el('div', { class: 'icons' }, verweis('GitHub', 'github', INHALT.github),
        el('a', { class: 'mail-knopf', href: '#kontakt', 'aria-label': 'E-Mail schreiben', title: 'E-Mail schreiben' }, icon('brief', 22)),
        verweis('Lebenslauf als PDF', 'blatt', INHALT.lebenslauf)),
      el('div', { class: 'fusszeile' }, ueberKnopf,
        el('a', { class: 'wege', href: '#reise', 'aria-label': 'Spanien nach Deutschland, 01.10.24: Reise ansehen' },
          el('span', { text: 'SPANIEN → DEUTSCHLAND' }), el('small', { text: '01.10.24' }))));

    klappe = el('div', { class: 'klappe' });
    karte = el('article', { class: 'karte', tabindex: '-1', 'aria-label': 'Karte mit Foto, Stempeln und Kontakt' }, marke, rest, klappe);
    karte.addEventListener('click', e => { if (!e.target.closest('button, a, .tafel, .klappe') && !gross) vergroessern(); });
    brief = el('div', { class: 'ziehbar z-brief', 'data-abschnitt': 'Karte' }, karte);
    kippenAn();
    return brief;
  }

  /* ---------- Stempel verblassen und kommen wieder ----------
     Je zwei teilen sich einen Takt, um eine halbe Runde versetzt: so sind immer mindestens drei gut zu sehen.
     Nur Deckkraft, vom Compositor bewegt */
  let marken = [], brief, zyklus = [];
  const TAKTE = { abitur: [18, 0], uned: [18, .5], b1: [23, .2], reus: [23, .7], b2: [28, .35], ankunft: [28, .85] };
  const HELL = .9, BLASS = .14, SANFT = 'cubic-bezier(.45,0,.55,1)';
  const BILDER = [{ opacity: HELL }, { opacity: HELL, offset: .22, easing: SANFT }, { opacity: BLASS, offset: .5 }, { opacity: BLASS, offset: .56, easing: SANFT }, { opacity: HELL, offset: .84 }, { opacity: HELL }];
  function markenAn() {
    markenAus();
    if (ruhig()) return;
    zyklus = marken.map(k => { const [dauer, versatz] = TAKTE[k.dataset.stempel]; return k.firstElementChild.animate(BILDER, { duration: dauer * 1000, iterations: Infinity, iterationStart: versatz }); });
  }
  function markenAus() { zyklus.forEach(a => a.cancel()); zyklus = []; }

  /* ---------- Karte vergrößern ---------- */
  let gross = null;
  function vergroessern(von) {
    if (gross) return;
    schliessen();
    brief.style.translate = '';
    const r = brief.getBoundingClientRect(), W = document.documentElement.clientWidth, H = innerHeight;
    const mass = Math.max(1, Math.min(1.18, (W - 12) / r.width, breit.matches ? (H - 150) / r.height : 1.18));
    const dunkel = el('div', { class: 'abdunkeln', onclick: () => verkleinern() });
    const zu = el('button', { type: 'button', class: 'gross-zu', 'aria-label': 'Karte verkleinern', onclick: () => verkleinern() }, icon('zu', 20));
    tisch.append(dunkel, zu);
    /* alles andere ist solange stumm */
    const still = [...document.querySelectorAll('#kopf, .fuss, .sprung, .bildzeile, #tisch > *')].filter(x => x !== brief && x !== dunkel && x !== zu);
    still.forEach(x => x.inert = true);
    gross = { dunkel, zu, still, von: von || null };
    brief.classList.add('gross'); document.body.classList.add('karte-gross');
    brief.style.scale = mass;
    brief.style.translate = `${W / 2 - (r.left + r.width / 2)}px ${breit.matches ? H / 2 - 12 - (r.top + r.height / 2) : 0}px`;
    if (!breit.matches) brief.scrollIntoView({ block: 'center', behavior: ruhig() ? 'auto' : 'smooth' });
    fertigAuftritt(); markenAus(); kippenAus();
    gross.schwebt = schweben(karte, 480);
    karte.focus({ preventScroll: true });
  }
  function verkleinern(fokus = true) {
    if (!gross) return;
    const g = gross; gross = null;
    schliessen(); g.schwebt?.cancel();
    g.dunkel.remove(); g.zu.remove(); g.still.forEach(x => x.inert = false);
    brief.classList.remove('gross'); document.body.classList.remove('karte-gross');
    brief.style.scale = ''; brief.style.translate = '';
    if (fokus) (g.von || karte).focus({ preventScroll: true });
    if (UI.ansicht() === 'start') markenAn();
  }
  addEventListener('keydown', e => {
    if (!gross || document.querySelector('dialog[open]')) return;
    if (e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); verkleinern(); return; }
    if (e.key !== 'Tab') return;
    /* der Fokus bleibt in der Karte und auf dem Schließen-Knopf */
    const bereich = karte.querySelector('.tafel.da') ? karte.querySelector('.tafel.da') : karte;
    const alle = [...bereich.querySelectorAll('button, a[href]'), gross.zu].filter(x => x.offsetParent || x === gross.zu);
    const i = alle.indexOf(document.activeElement), n = alle.length;
    e.preventDefault(); alle[i < 0 ? (e.shiftKey ? n - 1 : 0) : (i + (e.shiftKey ? n - 1 : 1)) % n].focus();
  });
  addEventListener('resize', () => verkleinern(false));

  /* ---------- Zwischenstand ---------- */
  const MONATSNAMEN = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
  function monate() {
    const { j, m } = heute(), liste = [];
    for (let jj = 2024, mm = 10; jj < j || (jj === j && mm <= m); mm === 12 ? (jj++, mm = 1) : mm++) {
      const id = jj + '-' + String(mm).padStart(2, '0');
      liste.push({ name: MONATSNAMEN[mm - 1] + ' ' + jj, dinge: INHALT.zeitraeume.filter(([von, bis]) => id >= von && (!bis || id <= bis)).map(z => z[2]) });
    }
    return liste;
  }
  function standBauen() {
    const zeit = el('dd'), stellen = () => zeit.textContent = uhr();
    stellen(); setInterval(stellen, 5000);
    const dl = el('dl', {},
      el('dt', { text: 'ORT' }), el('dd', { text: 'Wiesbaden' }),
      el('dt', { text: 'POS' }), el('dd', { text: 'N 50°04\'58" / E 8°14\'24"' }),
      el('dt', { text: 'ZEIT' }), zeit,
      /* die Stufen, darunter eine dünne Linie, die kurz vor C1 endet */
      el('dt', { text: 'DEUTSCH' }), el('dd', {}, el('a', { class: 'deutsch', href: '#telc', 'aria-label': 'Deutsch: auf dem Weg zu C1' },
        el('span', { 'aria-hidden': 'true' }, 'A0 > B1 > B2 > C1'), el('i', { 'aria-hidden': 'true' }, el('b')))));
    const alle = monate();
    const gitter = el('div', { class: 'monate', role: 'group', 'aria-label': 'Monate seit Oktober 2024' }, ...alle.map(mo => {
      const k = el('button', { type: 'button', class: 'monat', 'aria-label': `${mo.name}: ${mo.dinge.join(', ') || 'kein Eintrag'}`, 'aria-expanded': 'false',
        onclick: e => aufklappen(e.currentTarget, [el('h2', { text: mo.name }), ...(mo.dinge.length ? mo.dinge : ['Kein Eintrag']).map(t => el('p', { text: t }))], { klasse: 'schmal', label: mo.name }) });
      k.style.setProperty('--h', [7, 24, 46, 70, 90][Math.min(4, mo.dinge.length)]);
      /* kleine Welle zu den Nachbarn */
      k.addEventListener('pointerenter', () => {
        if (ruhig() || !UI.zeigerFein.matches) return;
        const weite = k.offsetWidth + 4;
        for (const n of k.parentElement.children) {
          const d = Math.hypot(n.offsetLeft - k.offsetLeft, n.offsetTop - k.offsetTop) / weite;
          if (d < 2.3) n.animate([{ scale: 1, filter: 'brightness(1)' }, { scale: 1 + .24 / (1 + d), filter: `brightness(${1 + 1.2 / (1 + d)})` }, { scale: 1, filter: 'brightness(1)' }], { duration: 230, delay: d * 40 });
        }
      });
      return k;
    }));
    return el('div', { class: 'ziehbar z-stand', 'data-abschnitt': 'Zwischenstand' }, el('section', { class: 'daten', 'aria-label': 'Zwischenstand' },
      el('h2', { text: 'ZWISCHENSTAND' }), el('i', { class: 'led', 'aria-hidden': 'true' }), dl, gitter,
      el('p', { class: 'hinweis' }, el('span', { text: '10/2024' }), el('span', { text: 'Feld anklicken' }), el('span', { text: 'heute' }))));
  }

  /* ---------- Arduino ---------- */
  function arduinoSVG(n) {
    let loecher = '';
    for (let x = 0; x < 16; x++) for (let y = 0; y < 10; y++) if (y !== 4 && y !== 5) loecher += `<circle cx="${196 + x * 11.500}" cy="${40 + y * 13}" r="1.800"/>`;
    let stifte = '';
    for (let i = 0; i < 14; i++) stifte += `<rect x="${27 + i * 9}" y="39" width="5" height="5"/><rect x="${27 + i * 9}" y="156" width="5" height="5"/>`;
    let rillen = '';
    for (let i = 0; i < 28; i++) { const w = i / 28 * Math.PI * 2; rillen += `M${(Math.cos(w) * 27).toFixed(1)} ${(Math.sin(w) * 27).toFixed(1)}L${(Math.cos(w) * 32).toFixed(1)} ${(Math.sin(w) * 32).toFixed(1)}`; }
    let skala = '';
    for (let i = 0; i <= 18; i++) { const w = (-225 + i * 15) * Math.PI / 180; skala += `M${(Math.cos(w) * 39).toFixed(1)} ${(Math.sin(w) * 39).toFixed(1)}L${(Math.cos(w) * 43).toFixed(1)} ${(Math.sin(w) * 43).toFixed(1)}`; }
    return `<svg viewBox="0 0 400 300" role="group" aria-label="Arduino mit Steckbrett, LED und Drehknopf">
      <rect x="0" y="0" width="400" height="300" rx="8" fill="#141414"/>
      <g fill="#5c5c5c"><circle cx="10" cy="10" r="3"/><circle cx="390" cy="10" r="3"/><circle cx="10" cy="290" r="3"/><circle cx="390" cy="290" r="3"/></g>
      <rect x="18" y="32" width="140" height="138" rx="7" fill="#2e2e2e"/>
      <rect x="6" y="52" width="34" height="34" rx="3" fill="#a8a8a8"/><rect x="8" y="120" width="30" height="28" rx="3" fill="#151515"/>
      <g fill="#111">${stifte}</g>
      <rect x="62" y="88" width="80" height="24" rx="2" fill="#141414"/><circle cx="70" cy="94" r="2.500" fill="#555"/>
      <text x="52" y="74" fill="#d8d8d8" font-family="Geist Mono, monospace" font-size="11">ARDUINO</text>
      <rect x="184" y="24" width="198" height="150" rx="6" fill="#232323" stroke="#444"/>
      <g fill="#5e5e5e">${loecher}</g>
      <polygon id="kegel${n}" points="300,54 238,2 362,2" fill="url(#licht${n})" opacity="0"/>
      <defs><linearGradient id="licht${n}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <radialGradient id="schein${n}"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".45" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <path d="M294 72v30M306 72v30" stroke="#777" stroke-width="2"/>
      <path d="M290 72V56q0-12 10-12t10 12v16z" fill="#6c6c6c"/>
      <path id="led-licht${n}" d="M290 72V56q0-12 10-12t10 12v16z" fill="#fff" opacity="0"/>
      <rect x="287" y="70" width="26" height="4" fill="#565656"/>
      <circle id="hof${n}" cx="300" cy="57" r="52" fill="url(#schein${n})" opacity="0"/>
      <g fill="none" stroke-width="3.500" stroke-linecap="round">
        <path d="M110 44C114 6 190 10 242 66" stroke="#9a9a9a"/>
        <path d="M70 158C66 214 150 250 214 236" stroke="#c4c4c4"/>
        <path d="M88 158C92 196 160 214 216 214" stroke="#6e6e6e"/>
        <path d="M262 214C300 196 270 150 294 102" stroke="#b0b0b0"/>
        <path d="M306 102C330 130 352 120 356 92" stroke="#6e6e6e"/>
      </g>
      <rect x="196" y="190" width="88" height="88" rx="8" fill="#242424"/>
      <g id="knauf${n}" class="knauf" role="slider" tabindex="0" aria-label="Drehknopf für die Helligkeit" aria-valuemin="0" aria-valuemax="100" transform="translate(240 234)">
        <path class="skala" d="${skala}" stroke="#fff" stroke-width="1.600"/>
        <circle class="knauf-ring" r="36" fill="#3a3a3a" stroke="#111" stroke-width="1.500"/>
        <g id="drehteil${n}"><path d="${rillen}" stroke="#171717" stroke-width="2.500"/><circle r="25" fill="#4c4c4c"/><path d="M0-6V-24" stroke="#f4f4f2" stroke-width="4" stroke-linecap="round"/></g>
      </g>
      <g font-family="Geist Mono, monospace" font-size="11" fill="#9a9a9a"><text x="178" y="282">0</text><text x="292" y="282">100</text><text x="318" y="228">drehen</text></g>
      <path d="M324 236q-6 26-28 30" fill="none" stroke="#8a8a8a" stroke-width="1.500"/><path d="M302 260l-7 6 8 4" fill="none" stroke="#8a8a8a" stroke-width="1.500"/>
    </svg>`;
  }
  function arduinoBauen(n = '', mitKnopf = true) {
    const wert = el('span', { class: 'hell-wert' }), an = el('span', { class: 'led-an' });
    const ansehen = el('button', { type: 'button', onclick: () => projekt(INHALT.projekte.findIndex(p => p.id === 'led')) }, 'Projekt ansehen');
    const geraet = el('section', { class: 'geraet', 'aria-label': 'Nachbau: dimmbares LED-Licht' });
    geraet.innerHTML = arduinoSVG(n);
    geraet.append(el('div', { class: 'streifen' }, el('div', {}, wert, el('br'), an), mitKnopf ? ansehen : null));
    const q = s => geraet.querySelector(s.startsWith('#') ? s + n : s), knauf = q('#knauf');
    let stand = 62;
    function setzen(v) {
      stand = Math.round(Math.max(0, Math.min(100, v)));
      const a = stand / 100;
      q('#drehteil').setAttribute('transform', `rotate(${-135 + a * 270})`);
      q('#led-licht').setAttribute('opacity', a ? .25 + .75 * a : 0);
      q('#hof').setAttribute('opacity', a); q('#hof').setAttribute('r', 28 + 34 * a);
      q('#kegel').setAttribute('opacity', a * .9);
      knauf.setAttribute('aria-valuenow', stand); knauf.setAttribute('aria-valuetext', stand + ' Prozent');
      wert.textContent = `HELLIGKEIT ${stand} %`; an.textContent = stand ? 'LED AN' : 'LED AUS';
    }
    setzen(stand);
    /* Drehen mit dem Zeiger: Winkel zur Knopfmitte */
    let dreht = false, winkelVorher = 0, genau = 0;
    const winkel = e => { const r = q('.knauf-ring').getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; };
    knauf.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); dreht = true; winkelVorher = winkel(e); genau = stand; knauf.setPointerCapture(e.pointerId); knauf.focus({ preventScroll: true }); });
    knauf.addEventListener('pointermove', e => {
      if (!dreht) return;
      const w = winkel(e); let d = w - winkelVorher; if (d > 180) d -= 360; if (d < -180) d += 360;
      winkelVorher = w; genau = Math.max(0, Math.min(100, genau + d / 2.7)); setzen(genau);
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => knauf.addEventListener(n, () => dreht = false));
    geraet.addEventListener('wheel', e => { if (e.ctrlKey || !e.target.closest('#knauf')) return; e.preventDefault(); setzen(stand + (e.deltaY < 0 ? 5 : -5)); }, { passive: false });
    knauf.addEventListener('keydown', e => {
      const t = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5, PageUp: 20, PageDown: -20, Home: -100, End: 100 }[e.key];
      if (t === undefined) return;
      e.preventDefault(); setzen(stand + t);
    });
    return el('div', { class: 'ziehbar z-arduino', 'data-abschnitt': 'LED-Licht zum Ausprobieren' }, geraet);
  }

  /* ---------- Die drei Dinge lassen sich etwas verschieben und federn zurück ---------- */
  function ziehbar(x) {
    let start = null, gezogen = false;
    x.addEventListener('pointerdown', e => {
      if (!breit.matches || ruhig() || gross || e.pointerType === 'touch' || e.button || e.target.closest('.knauf, .tafel')) return;
      start = { x: e.clientX, y: e.clientY }; gezogen = false;
    });
    addEventListener('pointermove', e => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!gezogen && Math.hypot(dx, dy) < 6) return;
      gezogen = true; x.classList.add('zieht'); getSelection().removeAllRanges(); e.preventDefault();
      const weich = v => 46 * Math.tanh(v / 130);                  // nie weit weg
      x.style.translate = weich(dx) + 'px ' + weich(dy) + 'px';
    });
    const los = () => { if (!start) return; start = null; x.classList.remove('zieht'); x.style.translate = ''; };
    addEventListener('pointerup', los); addEventListener('pointercancel', los);
    x.addEventListener('dragstart', e => e.preventDefault());
    /* nach einem Zug nicht zusätzlich klicken */
    x.addEventListener('click', e => { if (gezogen) { e.stopPropagation(); e.preventDefault(); gezogen = false; } }, true);
  }

  document.getElementById('a-start').prepend(el('h1', { class: 'sr', tabindex: '-1', text: 'Adnane El Kraimi' }));
  const teile = [briefBauen(), standBauen(), arduinoBauen()];
  tisch.append(...teile);
  teile.forEach(ziehbar);
  window.arduino = n => arduinoBauen(n, false).firstElementChild;

  /* Auftritt: der Brief schiebt sich herein, die Stempel sind einfach da */
  let auftritt = [];
  const AUS_CSS = 'cubic-bezier(.16,1,.3,1)';
  function einfliegen(warten) {
    auftritt.forEach(a => a.cancel()); auftritt = [];
    markenAn();
    if (ruhig()) return;
    const neu = (x, bilder, o) => auftritt.push(x.animate(bilder, o));
    neu(brief, [{ opacity: 0, transform: 'translateY(56px) rotate(1.6deg)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: warten, easing: AUS_CSS, fill: 'backwards' });
    [teile[1], teile[2]].forEach((x, i) => neu(x, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: warten + 180 + i * 110, easing: AUS_CSS, fill: 'backwards' }));
  }
  /* jede Eingabe beendet den Auftritt sofort: nichts wird blockiert */
  function fertigAuftritt() { auftritt.forEach(a => a.finish()); }
  addEventListener('pointerdown', fertigAuftritt, true);
  addEventListener('keydown', fertigAuftritt, true);
  document.addEventListener('ansicht', e => {
    if (e.detail.name !== 'start') return;
    einfliegen(e.detail.erst && Himmel.schleier.aktiv() ? 620 : 100);
  });
  document.addEventListener('verlassen', () => { verkleinern(false); markenAus(); kippenAus(); auftritt.forEach(a => a.cancel()); auftritt = []; });
  window.ueber = { stand: () => ({ kipp: { ...ist }, schwebt: document.getAnimations().filter(a => a.id === 'schweben' && a.playState === 'running').length, auftritt: auftritt.filter(a => a.playState !== 'finished').length, zyklus: zyklus.length, gross: !!gross, werte: marken.map(k => +getComputedStyle(k.firstElementChild).opacity) }),
    zeit: t => zyklus.forEach(a => { a.currentTime = t * 1000; }) };
})();
