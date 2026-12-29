/* Projekte: ein großes Rad aus Namen. Sein Mittelpunkt liegt links außerhalb des Bildes.
   Eine einzige Zahl "ort" bewegt Namen und Vorschau. GSAP treibt sie: Feder (Rad, Tasten, Klick),
   Draggable mit Schwung (Ziehen), Observer (Mausrad, Trackpad). Nur transform und opacity. */
(() => {
  const { el, icon, slot, slotElement, werkzeugLogo, aufklappen, ruhig, breit } = UI;
  const P = INHALT.projekte, N = P.length;
  const mod = gsap.utils.wrap(0, N), klemme = gsap.utils.clamp;
  const teil = document.getElementById('a-projekte');
  gsap.registerPlugin(Draggable, InertiaPlugin, Observer);
  gsap.ticker.lagSmoothing(60, 33);          // ein hängendes Bild wird nicht zum Sprung

  /* ---------- Aufbau ---------- */
  const namen = P.map(p => el('a', { class: 'radname', href: '#projekt/' + p.id, draggable: 'false' }, el('span', { text: p.name })));
  const rad = el('div', { class: 'namensrad', role: 'group', 'aria-label': 'Projekte: mit Mausrad, Pfeiltasten oder Ziehen drehen' }, ...namen);
  const marken = P.map(p => el('a', { class: 'radmarken', href: '#projekt/' + p.id, 'aria-label': p.name + ' ansehen' },
    el('span', { class: 'radstapel' }, ...p.marken.map(t => el('span', { class: 'radmarke', text: t }))), el('span', { class: 'radpfeil' }, icon('pfeil', 16))));
  const blicke = el('div', { class: 'blicke' });
  const vorschau = el('section', { class: 'vorschau', 'aria-label': 'Vorschau', 'data-abschnitt': 'Vorschau' }, blicke);
  const ansage = el('p', { class: 'sr', 'aria-live': 'polite' });
  const griff = el('div', { class: 'rad-griff', 'aria-hidden': 'true' });    // unsichtbar: Draggable bewegt ihn, das Rad folgt
  teil.append(el('h1', { class: 'sr', tabindex: '-1', text: 'Projekte' }), rad, ...marken, vorschau, ansage, griff);

  const setzer = x => ({ x: gsap.quickSetter(x, 'x', 'px'), y: gsap.quickSetter(x, 'y', 'px'), dreh: gsap.quickSetter(x, 'rotation', 'rad'),
    mass: gsap.quickSetter(x, 'scale'), deck: gsap.quickSetter(x, 'opacity'), sicht: null });
  const namenSetzer = namen.map(setzer);
  const sichtbar = (ziel, s, an) => { if (s.sicht !== an) { s.sicht = an; ziel.style.visibility = an ? '' : 'hidden'; } };

  /* ---------- Maße: nur bei Größenänderung gelesen, nie in der Bewegung ---------- */
  const M = {};
  function messen() {
    if (teil.hidden) return;
    const W = document.documentElement.clientWidth, desk = breit.matches;
    const H = desk ? teil.clientHeight : rad.clientHeight;
    const gross = desk ? klemme(44, 92, W * .056) : klemme(40, 64, W * .115);
    rad.style.fontSize = gross + 'px';
    const abstand = gross * (desk ? 1.28 : 1.14), R = desk ? Math.max(860, W * .72) : Math.max(420, W * 1.05);
    const oben = desk ? 0 : rad.offsetTop;
    Object.assign(M, { W, H, desk, gross, R, oben, schritt: Math.asin(Math.min(.5, abstand / R)), x0: desk ? Math.max(30, W * .058) : 18, cy: desk ? H * .53 : H * .5, breiten: namen.map(n => n.firstElementChild.offsetWidth) });
    marken.forEach((m, i) => gsap.set(m, { x: M.x0 + M.breiten[i] + (desk ? 22 : 12), y: oben + M.cy, yPercent: -50 }));
    wurf?.applyBounds();
    stellen();
  }

  /* -2.5 bis 2.5: jeder Name ist höchstens einmal zu sehen */
  const abstandVon = i => mod(i - stand.ort + N / 2) - N / 2;

  /* ---------- Malen: alles hängt stufenlos an "ort" ---------- */
  const stand = { ort: 0 };
  let aktiv = -1;
  function stellen() {
    if (!M.R) return;
    for (let i = 0; i < N; i++) {
      const d = abstandVon(i), ab = Math.abs(d), s = namenSetzer[i];
      const a = d * M.schritt, mitte = Math.min(1, ab);
      /* Mitte 1, Nachbarn .5, die äußeren nur angedeutet, am Rand nichts */
      let deck = ab <= 1 ? 1 - .5 * ab : ab <= 2 ? .5 - .3 * (ab - 1) : Math.max(0, .2 * (1 - (ab - 2) / .42));
      const x = M.x0 - M.R * (1 - Math.cos(a)), y = M.cy + M.R * Math.sin(a) + klemme(-1, 1, d) * M.gross * .2;
      {                                           // nie unter der Kopfzeile, auf Höhe des KI-Knopfs oder angeschnitten
        const hoch = Math.sin(a) * M.breiten[i] * (1 - .28 * mitte), halb = M.gross * .42 * (1 - .28 * mitte);
        const von = M.desk ? 72 : -8, bis = M.desk ? M.H - 56 : M.H + 8, weich = M.desk ? 22 : 20;
        deck *= klemme(0, 1, (y + Math.min(0, hoch) - halb - von) / weich) * klemme(0, 1, (bis - (y + Math.max(0, hoch) + halb)) / weich);
      }
      sichtbar(namen[i], s, deck > .01);
      s.x(x); s.y(y);
      s.dreh(a); s.mass(1 - .28 * mitte); s.deck(deck);
      const b = blickListe[i];
      if (b) {                                    // Vorschau dreht im selben Takt mit
        const bd = klemme(0, 1, 1.15 - 1.7 * ab);
        sichtbar(b.knoten, b.s, bd > .001);
        b.s.deck(bd); b.s.y(d * 90); b.s.dreh(d * .05);
      }
    }
    const jetzt = mod(Math.round(stand.ort));
    if (jetzt !== aktiv) waehlen(jetzt);
  }

  /* ---------- Vorschau: alle fünf stehen fertig und dekodiert bereit ---------- */
  let blickListe = [], wechselUhr = 0, halt = false;
  function neuerBlick(p) {
    const buehne = el('div', { class: 'bilder' }), daumen = el('div', { class: 'daumenreihe' });
    const b = { p, oben: 0, karten: [], buehne };
    const oeffnen = () => location.hash = 'projekt/' + p.id;
    function stapeln() {
      const n = b.karten.length;
      b.karten.forEach((k, j) => {
        const t = gsap.utils.wrap(0, n, j - b.oben);
        k.style.transform = t ? `translate(${t * 14}px,${-t * 10}px) rotate(${t % 2 ? 2.6 : -2.2}deg) scale(${1 - t * .035})` : 'none';
        k.style.zIndex = n - t; k.style.opacity = t > 2 ? 0 : 1 - t * .28;
      });
      [...daumen.children].forEach((k, j) => k.setAttribute('aria-pressed', String(j === b.oben)));
    }
    b.stapeln = stapeln;
    const karte = innen => {
      const k = el('div', { class: 'bildkarte', onclick: oeffnen }, innen);
      b.karten.push(k); buehne.append(k);
    };
    if (p.video) {
      const v = el('video', { src: p.video, loop: true, playsinline: true, muted: true, preload: 'auto', poster: 'bilder/' + p.foto.datei, 'aria-label': 'Video: die LED wird mit dem Drehknopf heller und dunkler' });
      v.muted = true; b.video = v; karte(v);
    } else {
      karte(slotElement(p.foto, { alt: p.fotoAlt || p.titel }));
      const mehr = p.vorschau || [...(p.fotos || []), ...(p.mehrFotos || []).map(([n, a]) => [{ name: n }, a])].filter(x => Array.isArray(x));
      /* erst alle prüfen, dann in fester Reihenfolge anhängen */
      Promise.all(mehr.map(([q, a]) => typeof q === 'string' ? [q, a] : slot(q).then(x => x ? [x.src, a] : null))).then(da => {
        da.filter(Boolean).slice(0, 3).forEach(([src, a]) => { const bild = el('img', { src, alt: a, decoding: 'async' }); karte(bild); bild.decode().catch(() => {}); });
        if (b.karten.length > 1) daumen.append(...b.karten.map((k, j) => {
          const bild = k.querySelector('img');
          /* das erste Bild lädt vielleicht noch: dann seine Datei nehmen */
          const src = bild ? bild.src : !j && p.foto.datei ? 'bilder/' + p.foto.datei : null;
          return el('button', { type: 'button', 'aria-label': 'Bild ' + (j + 1) + ' zeigen', onclick: () => { b.oben = j; stapeln(); takten(); } },
            src ? el('img', { src, alt: '' }) : el('i'));
        }));
        stapeln();
      });
    }
    slot(p.foto).then(x => x?.decode().catch(() => {}));
    b.knoten = el('div', { class: 'blick' },
      el('div', { class: 'rahmen' }, buehne, el('a', { class: 'rahmen-link', href: '#projekt/' + p.id, 'aria-label': p.name + ' ansehen' }), daumen),
      el('p', { class: 'zweizeiler' }, ...p.kurz.map(z => el('span', { text: z }))),
      el('div', { class: 'logos', role: 'group', 'aria-label': 'Werkzeuge zu diesem Projekt' }, ...p.werkzeuge.map(([datei, name, wofuer]) =>
        el('button', { type: 'button', class: 'logo-knopf', 'aria-label': name, 'aria-expanded': 'false',
          onclick: e => aufklappen(e.currentTarget, [el('h2', { text: name }), el('p', { text: wofuer })], { klasse: 'schmal', label: name }) },
          werkzeugLogo(datei), el('small', { 'aria-hidden': 'true', text: name })))));
    b.s = setzer(b.knoten);
    return b;
  }
  function blickeBauen() {
    if (!blickListe.length) { blickListe = P.map(neuerBlick); blicke.replaceChildren(...blickListe.map(b => b.knoten)); }
    else blickListe.forEach(b => { b.s.sicht = null; b.oben = 0; b.stapeln(); });
  }
  /* Fotos blättern alle 4 s, außer man schaut gerade hin */
  function takten() {
    clearInterval(wechselUhr);
    if (ruhig()) return;
    wechselUhr = setInterval(() => {
      const b = blickListe[aktiv];
      if (!b || halt || laeuft || document.hidden || UI.ansicht() !== 'projekte' || b.karten.length < 2) return;
      b.oben = (b.oben + 1) % b.karten.length; b.stapeln();
    }, 4000);
  }
  vorschau.addEventListener('pointerenter', () => halt = true);
  vorschau.addEventListener('pointerleave', () => halt = vorschau.contains(document.activeElement));
  vorschau.addEventListener('focusin', () => halt = true);
  vorschau.addEventListener('focusout', e => halt = vorschau.contains(e.relatedTarget));

  /* der Name in der Mitte: nur Kennzeichen, nichts, was neu umbricht */
  function waehlen(nr) {
    aktiv = nr;
    if (document.querySelector('.logo-knopf[aria-expanded=true]')) UI.schliessen();
    namen.forEach((n, i) => { if (i === nr) n.setAttribute('aria-current', 'true'); else n.removeAttribute('aria-current'); n.classList.toggle('vorn', i === nr); });
    blickListe.forEach((b, i) => { b.knoten.inert = i !== nr; b.knoten.toggleAttribute('data-an', i === nr); b.video?.pause(); });
    takten();
  }

  /* ---------- Bewegung ---------- */
  let ziel = 0, laeuft = false, feder = null;
  function los() {
    if (laeuft) return;
    laeuft = true; document.body.dataset.ruht = 'false';
    teil.classList.add('bewegt');
    Himmel.anhalten(true);                       // die Wolken warten, solange das Rad läuft
    marken.forEach(m => { m.classList.remove('da'); m.inert = true; });
  }
  /* angekommen: Schildchen gleiten herein, das Video läuft, die Wolken ziehen weiter */
  function ruhen(ansagen = true) {
    laeuft = false; feder = null;
    document.body.dataset.ruht = 'true';
    teil.classList.remove('bewegt');
    Himmel.anhalten(false);
    const m = marken[aktiv];
    if (!m || teil.hidden) return;
    m.classList.add('da'); m.inert = false;
    const v = blickListe[aktiv]?.video;
    if (v && !ruhig()) v.play().catch(() => {});
    if (ansagen) { const p = P[aktiv]; clearTimeout(ruhen.t); ruhen.t = setTimeout(() => ansage.textContent = `${p.name}. ${p.kurz.join(' ')}`, 250); }
  }

  /* Feder ohne Überschwingen, die die vorhandene Geschwindigkeit mitnimmt: so gibt es beim Umlenken keinen Ruck.
     x(t) = 1 - (1 + (w - v0) t) e^(-wt),  v0 = Startgeschwindigkeit je Strecke */
  function federn(nach, w = 11) {
    ziel = nach;
    wurf?.tween?.kill();
    const v = tempo();
    feder?.tween.kill(); feder = null;
    if (ruhig()) { stand.ort = nach; stellen(); return ruhen(); }
    let d = nach - stand.ort;
    if (Math.abs(d) < .002 && Math.abs(v) < .05) { stand.ort = nach; stellen(); return ruhen(false); }
    if (Math.abs(d) < .002) d = v < 0 ? -.002 : .002;
    const dauer = 8.6 / w, v0 = v / d, a = w - v0, x = t => 1 - (1 + a * t) * Math.exp(-w * t), ende = x(dauer);
    los();
    feder = { d, w, v0, a, ende, dauer };
    feder.tween = gsap.to(stand, { ort: nach, duration: dauer, overwrite: true, ease: p => x(p * dauer) / ende, onUpdate: stellen, onComplete: () => ruhen() });
  }
  /* Geschwindigkeit der laufenden Feder in Namen je Sekunde */
  function tempo() {
    if (!feder) return 0;
    const t = feder.tween.time(), { d, w, v0, a, ende } = feder;
    return d * Math.exp(-w * t) * (v0 + w * a * t) / ende;
  }
  const gehe = n => { if (n) federn(Math.round(ziel) + n); };
  /* auf kürzestem Weg zum Eintrag i */
  const zu = i => gehe(Math.round(mod(i - Math.round(ziel) + N / 2) - N / 2));

  /* ---------- Ziehen: 1:1 folgen, Schwung, auf einem Namen ausrollen ---------- */
  let px = 100, anfang = 0, gezogen = false;
  const folgen = function () { stand.ort = -this.y / px; ziel = stand.ort; stellen(); };
  const wurf = Draggable.create(griff, {
    type: 'y', trigger: rad, inertia: true, minimumMovement: 7, dragClickables: true, cursor: 'grab', activeCursor: 'grabbing',
    throwResistance: 2600, minDuration: .45, maxDuration: .85, overshootTolerance: 0,
    snap: { y: y => -klemme(anfang - 3, anfang + 3, Math.round(-y / px)) * px },
    onPress() {
      px = (M.R || 700) * (M.schritt || .15);
      feder?.tween.kill(); feder = null; gezogen = false;
      gsap.set(griff, { y: -stand.ort * px }); this.update();
      anfang = Math.round(stand.ort);
    },
    onDragStart() { gezogen = true; los(); },
    onDrag: folgen,
    onThrowUpdate: folgen,
    onThrowComplete() { folgen.call(this); stand.ort = ziel = Math.round(stand.ort); stellen(); ruhen(); },
    onRelease() {
      /* losgelassen ohne Wurf, etwa nach einem Antippen mitten in der Bewegung */
      gsap.delayedCall(.05, () => { if (!this.isThrowing && !this.isPressed && !feder && (laeuft || stand.ort !== Math.round(stand.ort))) federn(Math.round(stand.ort)); });
      setTimeout(() => gezogen = false, 40);
    }
  })[0];

  /* ---------- Bedienung ---------- */
  namen.forEach((n, i) => {
    n.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (gezogen) return e.preventDefault();
      if (i !== mod(Math.round(ziel))) { e.preventDefault(); zu(i); }
    });
    n.addEventListener('focus', () => { if (n.matches(':focus-visible')) zu(i); });
    n.addEventListener('dragstart', e => e.preventDefault());
  });
  addEventListener('keydown', e => {
    if (UI.ansicht() !== 'projekte' || document.querySelector('dialog[open], .pop.da') || e.target.closest?.('input, textarea, .ki, .thema, .leiste') || e.ctrlKey || e.metaKey || e.altKey) return;
    const s = { ArrowDown: 1, ArrowUp: -1, ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!s) return;
    if (!breit.matches && !rad.contains(e.target) && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) return;   // dort scrollen sie die Seite
    e.preventDefault(); gehe(s);
    if (rad.contains(document.activeElement)) namen[mod(Math.round(ziel))].focus({ preventScroll: true });
  });
  /* Mausrad: eine Raste = genau ein Name. Trackpad: Weg sammeln, das Rad folgt, am Ende einrasten */
  const gang = { summe: 0, von: 0, zuletzt: 0, offen: false };
  const ende = () => {
    if (!gang.offen) return;
    gang.offen = false;
    let n = Math.round(ziel);
    if (n === gang.von && Math.abs(gang.summe) > 30) n += Math.sign(gang.summe);
    federn(n);
  };
  let gangUhr = 0;
  Observer.create({
    target: teil, type: 'wheel', preventDefault: true, debounce: false,
    ignoreCheck: e => e.ctrlKey || !breit.matches,
    onWheel(o) {
      const e = o.event, f = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1;
      const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * f;
      if (!d) return;
      const jetzt = performance.now(), pause = jetzt - gang.zuletzt;
      gang.zuletzt = jetzt;
      clearTimeout(gangUhr);
      if (Math.abs(d) >= 50 && pause > 40) { gang.offen = false; return gehe(Math.sign(d)); }
      if (!gang.offen || pause > 220) { gang.offen = true; gang.summe = 0; gang.von = Math.round(ziel); }
      gang.summe += d;
      federn(gang.von + klemme(-4, 4, gang.summe / 110), 18);
      gangUhr = setTimeout(ende, 130);
    }
  });

  let uhr;
  addEventListener('resize', () => { clearTimeout(uhr); uhr = setTimeout(messen, 100); });
  document.fonts?.ready.then(messen);
  document.addEventListener('ansicht', e => {
    if (e.detail.name !== 'projekte') return;
    feder?.tween.kill(); feder = null; wurf.tween?.kill(); gang.offen = false;
    stand.ort = ziel = Math.round(ziel); aktiv = -1;
    blickeBauen();
    messen();
    if (ruhig()) return ruhen(false);
    /* Auftritt: das Rad dreht sich die letzte Strecke herein */
    const warten = e.detail.erst && Himmel.schleier.aktiv() ? 650 : 60;
    const nach = ziel;
    stand.ort = nach - 1.4; stellen();
    los();
    gsap.delayedCall(warten / 1000, () => { if (UI.ansicht() === 'projekte' && !wurf.isPressed && !feder) federn(nach, 8); });
    vorschau.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: warten + 140, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards', composite: 'add' });
  });
  document.addEventListener('verlassen', () => {
    feder?.tween.kill(); feder = null; wurf.tween?.kill(); clearInterval(wechselUhr);
    blickListe.forEach(b => b.video?.pause());
    laeuft = false; teil.classList.remove('bewegt'); Himmel.anhalten(false);
  });
  window.rad = { stand: () => ({ ort: stand.ort, ziel, aktiv, tempo: tempo(), laeuft, blick: blickListe[aktiv]?.oben }), masse: M };
})();
