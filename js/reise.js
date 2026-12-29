/* Reise-Ansicht: Europa als Relief, ein Bogen von Barcelona nach Frankfurt, die Stationen als Punkte auf dem Weg.
   Die Karte steht still. Bewegt werden nur das Flugzeug (eigene Ebene) und die Spur. Danach startet die Seite. */
(() => {
  const { el, icon, ruhig, zurueck } = UI;
  const teil = document.getElementById('a-reise');
  const R = INHALT.reise, S = R.stationen, ENDE = S.length - 1;
  const BILD = [2576, 901], HORIZONT = .3;          // unterhalb davon ist die Karte überall deckend
  const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => { const x = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) x.setAttribute(k, v); return x; };

  /* ---------- Aufbau ---------- */
  /* beide Karten liegen übereinander und bleiben dekodiert: der Themenwechsel tauscht nur die Deckkraft */
  const ALT = 'Reliefkarte von Europa: der Weg von Reus in Spanien nach Wiesbaden';
  const karten = [['karte-bild dunkel', 'karte.webp', ALT], ['karte-bild hell', 'karte-hell.webp', '']]
    .map(([klasse, datei, alt]) => el('img', { class: klasse, src: 'bilder/' + datei, alt, draggable: 'false', decoding: 'async' }));
  const fuss = el('div', { class: 'karte-fuss', 'aria-hidden': 'true' });
  const flaeche = svgEl('svg', { class: 'reise-bogen', 'aria-hidden': 'true' });
  const pfad = (klasse, mutter = flaeche) => { const p = svgEl('path', { class: klasse, fill: 'none' }); mutter.append(p); return p; };
  const schatten = pfad('bogen-schatten'), grund = pfad('bogen-grund'), bahn = pfad('bogen-bahn'), schein = pfad('bogen-schein'), geflogen = pfad('bogen-spur');
  const dunst = svgEl('g', { class: 'bogen-dunst' }); flaeche.append(dunst);
  const wolke = Array.from({ length: 14 }, (_, i) => { const c = svgEl('circle', { r: 2.2 + i * .42, opacity: 0 }); dunst.append(c); return c; });
  const flieger = el('div', { class: 'flieger', tabindex: '0', role: 'slider', 'aria-label': 'Flugzeug auf dem Weg von Reus nach Wiesbaden', 'aria-valuemin': '0', 'aria-valuemax': '100',
    html: '<svg viewBox="-20 -16 40 32" width="40" height="32" aria-hidden="true"><path class="rumpf" d="M17 0q0 3-5 3H5l-8 11h-4l3-11h-7l-4 4h-3l2-7-2-7h3l4 4h7l-3-11h4l8 11h7q5 0 5 3z"/></svg>' });
  const punkteEl = S.map((s, i) => {
    const schild = el('span', { class: 'schild', 'aria-hidden': 'true' }, el('b', { text: s.titel }), el('span', { text: s.zeit }));
    if (s.seite) (schild.lastChild).append(el('em', { text: ' ›' }));
    const k = el('button', { type: 'button', class: 'station', 'data-station': i, 'aria-pressed': 'false', 'aria-label': `${s.zeit}: ${s.titel}` }, el('i', { 'aria-hidden': 'true' }), schild);
    if (s.seite) k.dataset.ziel = s.seite;
    /* erster Klick wählt, der zweite auf denselben Punkt öffnet die Seite. Enter auf dem gewählten Punkt öffnet gleich */
    k.addEventListener('click', e => {
      if (s.seite && (fest === i || (e.detail === 0 && aktiv === i))) return oeffne(i);
      hand = true; fest = i; zeige(i); gleite(s.wo); festZeigen();
    });
    k.addEventListener('focus', () => { hand = true; zeige(i); });
    k.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hand = true; zeige(i); } });
    return { s, i, k, schild };
  });
  /* Ortsnamen, klein: [Name, bevorzugte Seiten] */
  const STAEDTE = { reus: ['Reus', ['L', 'BL', 'TL', 'B']], barcelona: ['Barcelona', ['B', 'BL', 'BR', 'L']], wiesbaden: ['Wiesbaden', ['L', 'TL', 'BL', 'T']], frankfurt: ['Frankfurt', ['BL', 'B', 'L', 'BR']] };
  const staedte = Object.entries(STAEDTE).map(([ort, [name]]) => el('span', { class: 'stadt', 'data-ort': ort, text: name }));
  const welt = el('div', { class: 'welt' }, ...karten, fuss, flaeche, ...staedte, ...punkteEl.map(p => p.k), flieger);
  const titel = el('h1', { class: 'reise-titel', tabindex: '-1' });
  const monat = el('p', { class: 'reise-monat' }), erklaerung = el('p', { class: 'reise-erklaerung' });
  /* leiser Weg zur passenden Seite, neben dem Text */
  const ZIELE = { schule: 'Schule und Studium ansehen', telc: 'Zu den Deutschprüfungen', arbeit: 'Zur Seite Arbeit' };
  const wegText = el('span'), weg = el('a', { class: 'reise-weg', hidden: true, onclick: e => { e.preventDefault(); oeffne(aktiv); } }, wegText, icon('pfeil', 14));
  const neben = el('div', { class: 'reise-neben', 'aria-live': 'polite' }, monat, erklaerung, weg);
  const kopf = el('div', { class: 'reise-kopf' }, titel, neben);
  const zurueckKnopf = el('button', { type: 'button', class: 'knopf reise-zurueck', onclick: zurueck }, icon('links', 16), 'Zurück');
  teil.append(welt, kopf, zurueckKnopf);

  /* ---------- Überschrift wie eine Anzeigetafel: die Zeichen blättern kurz und bleiben stehen ---------- */
  const ZEICHEN = 'ABCDEFGHIKLMNOPRSTUVWZ0123456789';
  let blatt = 0;
  function schreibe(text, sofort) {
    cancelAnimationFrame(blatt);
    const sicht = el('span', { 'aria-hidden': 'true' }), z = [];
    text.split(' ').forEach((w, i) => {
      if (i) sicht.append(' ');
      sicht.append(el('span', { class: 'wort' }, ...[...w].map(c => { const s = el('span', { text: c }); z.push([s, c]); return s; })));
    });
    titel.replaceChildren(el('span', { class: 'sr', text }), sicht);
    if (sofort || ruhig()) return;
    const t0 = performance.now();
    (function lauf(t) {
      let offen = false;
      z.forEach(([s, c], i) => {
        const rest = 110 + i * 22 - (t - t0);
        const neu = rest <= 0 ? c : ZEICHEN[(i * 7 + Math.floor((t - t0) / 45) * 11) % ZEICHEN.length];
        if (rest > 0) offen = true;
        if (s.textContent !== neu) s.textContent = neu;
      });
      if (offen) blatt = requestAnimationFrame(lauf);
    })(t0);
  }

  /* ---------- Auswahl ---------- */
  let aktiv = -1, hand = false, fest = -1;
  const festZeigen = () => punkteEl.forEach((p, j) => p.k.classList.toggle('offen-bereit', j === fest && !!p.s.seite));
  /* die Station merkt sich der Verlauf: "Zurück" bringt genau hierher */
  function oeffne(i) {
    const s = S[i];
    if (!s?.seite) return;
    try { history.replaceState({ station: i }, ''); } catch (e) {}
    location.hash = s.seite;
  }
  function zeige(i, sofort) {
    if (i === aktiv && !sofort) return;
    aktiv = i;
    if (fest >= 0 && i !== fest) { fest = -1; festZeigen(); }
    punkteEl.forEach((p, j) => p.k.setAttribute('aria-pressed', String(j === i)));
    welt.classList.toggle('gewaehlt', i >= 0);
    const s = i < 0 ? null : S[i];
    schreibe(s ? s.titel : R.anfang, sofort);
    monat.textContent = s ? s.zeit : '';
    erklaerung.textContent = s ? s.text : R.hinweis;
    erklaerung.hidden = !!s && !s.text;
    weg.hidden = !s?.seite;
    if (s?.seite) { weg.href = '#' + s.seite; wegText.textContent = ZIELE[s.seite]; }
    erklaerung.classList.toggle('hinweis', !s);
    if (!ruhig() && !sofort) neben.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' });
  }

  /* ---------- Weg: einmal ausmessen, dann nur noch nachschlagen ---------- */
  const STUETZEN = 400, TX = new Float32Array(STUETZEN + 1), TY = new Float32Array(STUETZEN + 1);
  let laenge = 1;
  function tabelle() {
    laenge = bahn.getTotalLength();
    for (let i = 0; i <= STUETZEN; i++) { const p = bahn.getPointAtLength(i / STUETZEN * laenge); TX[i] = p.x; TY[i] = p.y; }
  }
  function an(a) {
    const x = klemme(a, 0, 1) * STUETZEN, i = Math.min(STUETZEN - 1, x | 0), f = x - i;
    return [TX[i] + (TX[i + 1] - TX[i]) * f, TY[i] + (TY[i + 1] - TY[i]) * f];
  }

  /* ---------- Schilder: so setzen, dass sich nichts berührt ---------- */
  const WUNSCH = [['R', 'BR', 'B', 'TL'], ['L', 'TL', 'BR'], ['L', 'TL', 'T'], ['T', 'TL', 'L'], ['T', 'TR', 'TL'], ['TR', 'R', 'T'], ['TR', 'R', 'T'], ['TR', 'R', 'BR', 'T', 'B']];
  function lageVon(seite, px, py, w, h, weit) {
    const a = 7 + weit, x = seite.includes('L') ? px - w - a : seite.includes('R') ? px + a : px - w / 2;
    let y = seite[0] === 'T' ? py - h - a : seite[0] === 'B' ? py + a : py - h / 2 - 5;
    if (seite.length === 2) y = seite[0] === 'T' ? py - h - a + 8 : py + a - 8;
    return { l: x, t: y, r: x + w, b: y + h };
  }
  const flaechenSchnitt = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));
  const kasten = (x, y, r) => ({ l: x - r, t: y - r, r: x + r, b: y + r });
  function setzeSchild(px, py, w, h, seiten, belegt, W, H) {
    let best = null, wert = Infinity;
    const alle = [...seiten, ...['R', 'L', 'T', 'B', 'TR', 'TL', 'BR', 'BL'].filter(s => !seiten.includes(s))];
    for (const weit of [0, 8, 18, 30, 46]) for (const s of alle) {
      const k = lageVon(s, px, py, w, h, weit);
      let v = 0;
      if (k.l < 4 || k.r > W - 4 || k.t < 0 || k.b > H - 4) v += 1e6;
      for (const b of belegt) v += flaechenSchnitt(k, b) * (b.gewicht || 1);
      if (!v) return k;
      v += weit * 4;
      if (v < wert) { wert = v; best = k; }
    }
    return best;
  }

  /* ---------- Geometrie ---------- */
  let ort = 0, lage = null, punkte = {}, schmal = false;
  function messen() {
    if (teil.hidden) return;
    const W = teil.clientWidth, H = teil.clientHeight;
    schmal = W < 900 || W < H * 1.1;
    const [bw, bh] = BILD, anteil = R.orte.frankfurt[0] - R.orte.reus[0];
    let mw, mh, x, y;
    if (!schmal) {
      /* etwa 62 % der Höhe, immer über die ganze Breite, die Strecke ganz im Bild */
      mw = Math.max(W + 26, H * .62 * bw / bh); mw = Math.min(mw, Math.max(W + 26, W * .86 / anteil));
      mh = mw * bh / bw;
      x = klemme(W / 2 - mw * (R.orte.reus[0] + R.orte.frankfurt[0]) / 2 - W * .01, W + 13 - mw, -13);
      y = Math.max(H - mh, H * .36) + 4;
    } else {
      mw = Math.max(W + 26, W * .8 / anteil); mh = mw * bh / bw;
      x = klemme(W / 2 - mw * (R.orte.reus[0] + R.orte.frankfurt[0]) / 2, W + 13 - mw, -13);
      y = H - mh - klemme(H * .11, 76, 130);
    }
    x = Math.round(x); y = Math.round(y); mw = Math.round(mw); mh = Math.round(mh);
    lage = { x, y, w: mw, h: mh };
    teil.classList.toggle('schmal', schmal);
    for (const k of karten) Object.assign(k.style, { left: x + 'px', top: y + 'px', width: mw + 'px', height: mh + 'px' });
    /* reicht die Karte nicht bis unten, läuft sie weich in den Grund aus */
    const frei = y + mh < H - 8;
    fuss.hidden = !frei;
    if (frei) Object.assign(fuss.style, { top: (y + mh * .68) + 'px', '--weich': mh * .3 + 'px' });
    fuss.style.setProperty('--weich', mh * .3 + 'px');
    Himmel.grenze(y + mh * HORIZONT);
    flaeche.setAttribute('viewBox', `0 0 ${W} ${H}`);
    punkte = Object.fromEntries(Object.entries(R.orte).map(([n, [px, py]]) => [n, [x + px * mw, y + py * mh]]));
    const [ax, ay] = punkte.barcelona, [bx, by] = punkte.frankfurt, dx = bx - ax;
    /* Scheitel nahe am Horizont, mit Platz für die Schilder unter dem Text */
    const kopfUnten = kopf.offsetTop + kopf.offsetHeight;
    const scheitel = Math.max(kopfUnten + (schmal ? 24 : 52), Math.min(by - 40, y + mh * (schmal ? -.6 : .07)));
    const cy = (8 * scheitel - ay - by) / 6;
    const d = `M${ax} ${ay}C${ax + dx * .2} ${cy} ${ax + dx * .66} ${cy} ${bx} ${by}`;
    for (const p of [bahn, schein, geflogen]) p.setAttribute('d', d);
    const boden = `M${ax} ${ay}Q${ax + dx * .5} ${Math.min(ay, by) - (ay - by) * .28} ${bx} ${by}`;
    grund.setAttribute('d', boden); schatten.setAttribute('d', boden);
    tabelle();

    /* erst die Punkte, dann die Ortsnamen, dann die Schilder */
    const orte = punkteEl.map(p => an(p.s.wo));
    punkteEl.forEach((p, i) => { p.k.style.left = orte[i][0] + 'px'; p.k.style.top = orte[i][1] + 'px'; });
    const frage = (e, oben) => ({ l: e.offsetLeft - 8, t: e.offsetTop - 4, r: e.offsetLeft + e.offsetWidth + 8, b: e.offsetTop + e.offsetHeight + oben, gewicht: 4 });
    const belegt = [frage(zurueckKnopf, 4), { l: 0, t: 0, r: W, b: kopfUnten + 4, gewicht: 4 }, ...orte.map(([px, py]) => ({ ...kasten(px, py, 8), gewicht: 6 }))];
    if (!schmal) belegt.push({ l: W / 2 - 78, t: H - 66, r: W / 2 + 78, b: H, gewicht: 4 });
    else belegt.push({ l: W - 146, t: H - 66, r: W, b: H, gewicht: 4 });
    /* das gelandete Flugzeug und der Weg selbst */
    /* wo das Flugzeug bei einer Auswahl steht, liegt kein Schild */
    S.forEach(p => belegt.push({ ...kasten(...an(p.wo - abstand(p.wo)), schmal ? 19 : 20), gewicht: p.wo === 1 ? 8 : 7 }));
    for (let i = 0; i <= 90; i++) belegt.push({ ...kasten(...an(i / 90), 2), gewicht: 2 });
    staedte.forEach(e => {
      const [px, py] = punkte[e.dataset.ort];
      const k = setzeSchild(px, py, e.offsetWidth, e.offsetHeight, STAEDTE[e.dataset.ort][1], belegt, W, H);
      e.style.left = k.l + 'px'; e.style.top = k.t + 'px'; belegt.push({ l: k.l - 10, t: k.t - 6, r: k.r + 10, b: k.b + 6, gewicht: 5 });
    });
    for (const n of Object.keys(R.orte)) if (n !== 'barcelona') belegt.push({ ...kasten(...punkte[n], 3), gewicht: 1 });
    punkteEl.forEach((p, i) => {
      const [px, py] = orte[i];
      const k = setzeSchild(px, py, p.schild.offsetWidth, p.schild.offsetHeight, WUNSCH[i], belegt, W, H);
      p.schild.style.left = (k.l - px) + 'px'; p.schild.style.top = (k.t - py) + 'px';
      p.schild.dataset.seite = k.r <= px ? 'links' : k.l >= px ? 'rechts' : 'mitte';
      belegt.push({ ...k, gewicht: 8 });
    });
    setzen(ort);
  }

  /* ---------- Flugzeug und Spur ---------- */
  const abstand = o => klemme(o / .1, 0, 1) * ((schmal ? 26 : 32) / laenge);
  function setzen(a) {
    ort = klemme(a, 0, 1);
    if (!lage) return;
    /* das Flugzeug bleibt kurz hinter der Stelle, so steht es nie auf einem Punkt */
    const sicht = ort - abstand(ort);
    const [px, py] = an(sicht), [qx, qy] = an(Math.min(1, sicht + .006)), [ox, oy] = an(Math.max(0, sicht - .006));
    const hoch = (schmal ? .7 : .9) * (1 + .34 * Math.sin(Math.PI * ort));            // höher = größer
    flieger.style.transform = `translate3d(${px.toFixed(2)}px,${py.toFixed(2)}px,0) rotate(${Math.atan2(qy - oy, qx - ox).toFixed(4)}rad) scale(${hoch.toFixed(3)})`;
    const l = (ort < 1 ? sicht : 1) * laenge, strich = `${l.toFixed(1)} ${(laenge + 10).toFixed(1)}`;
    geflogen.style.strokeDasharray = strich; schein.style.strokeDasharray = strich;
    const schritt = 9 / laenge;
    wolke.forEach((c, i) => {
      const t = sicht - (18 / laenge) - i * schritt;
      if (t <= 0 || ort >= 1) return c.setAttribute('opacity', 0);
      const [wx, wy] = an(t);
      c.setAttribute('cx', wx + Math.sin(i * 2.3) * i * .14); c.setAttribute('cy', wy + Math.cos(i * 1.7) * i * .14); c.setAttribute('opacity', (.3 * (1 - i / 15)).toFixed(3));
    });
    /* die Punkte leuchten auf, wenn das Flugzeug vorbeikommt */
    punkteEl.forEach(p => p.k.classList.toggle('da', ort >= p.s.wo - .004 && (ort > 0 || unterwegs)));
    const wert = Math.round(ort * 100);
    flieger.setAttribute('aria-valuenow', wert);
    flieger.setAttribute('aria-valuetext', `${wert} Prozent des Weges${aktiv >= 0 ? ', ' + S[aktiv].titel : ''}`);
  }
  const erreicht = a => { let n = -1; S.forEach((s, i) => { if (a >= s.wo - .02) n = i; }); return n; };

  let lauf = 0, gelandet = false, unterwegs = false;
  /* während das Flugzeug fliegt, warten die Wolken */
  function stopp() { cancelAnimationFrame(lauf); lauf = 0; Himmel.anhalten(false); }
  function fahre(von, nach, dauer, jedes, fertig) {
    stopp(); Himmel.anhalten(true);
    let t0 = 0, x = 0, vorher = 0;
    const schritt = t => {
      /* ein hängendes Bild lässt das Flugzeug nicht springen */
      x = Math.min(1, x + Math.min(t - (vorher || t), 50) / dauer); vorher = t;
      const e = -(Math.cos(Math.PI * x) - 1) / 2;
      setzen(von + (nach - von) * e); jedes?.();
      if (x < 1) lauf = requestAnimationFrame(schritt); else { stopp(); fertig?.(); }
    };
    lauf = requestAnimationFrame(schritt);
  }
  const fliege = () => { unterwegs = true; fahre(0, 1, 7200, () => { if (!hand) zeige(erreicht(ort)); }, () => { gelandet = true; }); };
  function gleite(nach) {
    unterwegs = true;
    if (ruhig()) return setzen(nach);
    fahre(ort, nach, 340 + Math.abs(nach - ort) * 700);
  }

  /* ---------- Ziehen und Tasten ---------- */
  let zieht = false, r0 = null;
  const naechste = e => {
    const x = e.clientX - r0.left, y = e.clientY - r0.top;
    let best = 0, bd = Infinity;
    for (let i = 0; i <= STUETZEN; i += 2) { const d = (TX[i] - x) ** 2 + (TY[i] - y) ** 2; if (d < bd) { bd = d; best = i / STUETZEN; } }
    return klemme(best + abstand(best), 0, 1);
  };
  const vonHand = a => { stopp(); hand = true; unterwegs = true; setzen(a); const n = erreicht(ort); if (n >= 0) zeige(n); if (ort > .995) gelandet = true; };
  flieger.addEventListener('pointerdown', e => { e.preventDefault(); zieht = true; r0 = welt.getBoundingClientRect(); stopp(); Himmel.anhalten(true); flieger.setPointerCapture(e.pointerId); flieger.focus({ preventScroll: true }); });
  flieger.addEventListener('pointermove', e => { if (zieht) { vonHand(naechste(e)); Himmel.anhalten(true); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => flieger.addEventListener(n, () => { if (zieht) { zieht = false; Himmel.anhalten(false); } }));
  flieger.addEventListener('keydown', e => {
    const s = { ArrowRight: .04, ArrowUp: .04, ArrowLeft: -.04, ArrowDown: -.04, PageUp: .2, PageDown: -.2, Home: -1, End: 1 }[e.key];
    if (s === undefined) return;
    e.preventDefault(); vonHand(ort + s);
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && UI.ansicht() === 'reise' && !e.defaultPrevented && !document.querySelector('dialog[open]')) { e.preventDefault(); zurueck(); } });
  addEventListener('resize', messen);
  document.fonts?.ready.then(messen);
  document.fonts?.load('800 40px Doto').then(messen).catch(() => {});
  let startUhr;
  document.addEventListener('ansicht', e => {
    if (e.detail.name !== 'reise') return;
    stopp(); clearTimeout(startUhr); gelandet = false; hand = false; unterwegs = false; zieht = false;
    karten.forEach(k => k.decode?.().catch(() => {}));
    ort = 0; fest = -1; festZeigen(); zeige(-1, true); messen();
    const merk = history.state?.station;
    if (Number.isInteger(merk) && S[merk]) {
      /* zurück von einer Seite: ohne neuen Flug an dieselbe Station */
      hand = true; unterwegs = true; fest = merk; setzen(S[merk].wo); zeige(merk, true); festZeigen(); gelandet = true; return;
    }
    if (ruhig()) { unterwegs = true; setzen(1); gelandet = true; return; }
    startUhr = setTimeout(() => { if (UI.ansicht() === 'reise' && !zieht && ort === 0) fliege(); }, 1100);
  });
  document.addEventListener('verlassen', () => { stopp(); clearTimeout(startUhr); cancelAnimationFrame(blatt); zieht = false; });
  window.reise = { stand: () => ({ ort, aktiv, fest, gelandet, lage, punkte }) };

  /* alle Ansichten sind angemeldet: los */
  UI.starten();
})();
