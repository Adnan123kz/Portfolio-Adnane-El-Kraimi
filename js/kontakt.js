/* Seite "Kontakt": ein Brief auf Papier und daneben der Beleg.
   Verschickt wird über Web3Forms (wenn INHALT.versand.web3forms gesetzt ist) oder auf eigenem Webspace mit PHP (senden.php).
   Sonst, und bei jedem Fehler, öffnet sich das E-Mail-Fenster mit dem ausgefüllten Brief.
   "verschickt" steht nur da, wenn der Server es bestätigt hat. */
(() => {
  const { el, ruhig, mail, kopieren, merken } = UI;
  const seite = document.getElementById('a-kontakt');
  const form = seite.querySelector('form'), F = form.elements;
  const q = s => seite.querySelector(s);
  const platz = q('.briefplatz'), huelle = q('.bogen-huelle'), beleg = q('.beleg'), danke = q('.danke');
  const sendeKnopf = q('.abschicken'), entwurfMeldung = q('.entwurf'), siegel = q('.beleg-siegel');
  const WEICH = 'cubic-bezier(.22,1,.36,1)', GLEITEN = 'cubic-bezier(.33,.6,.15,1)';
  const ENTWURF = 'brief-entwurf', FELDER = ['betreff', 'email', 'firma', 'nachricht', 'name'], WARTEN = 12000;
  seite.prepend(el('h1', { class: 'sr', tabindex: '-1', text: 'Kontakt: Brief an Adnane El Kraimi' }));
  q('.bogen-zeichen').innerHTML = UI.zeichen;

  const zeit = o => new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', ...o }).format(new Date());
  const wert = n => String(F[n].value || '').trim();

  /* ---------- Beleg: die Zeilen füllen sich beim Schreiben ---------- */
  let nummer = '', seit = 0;
  const feld = n => q(`[data-beleg=${n}]`);
  const status = (text, art) => { feld('status').textContent = text; beleg.dataset.art = art || ''; };
  function neueNummer() {
    const t = zeit({ day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(/\D/g, '');
    nummer = t.slice(0, 4) + '-' + t.slice(4, 8);
    feld('nr').textContent = nummer;
    /* eigenes Streifenmuster: jede Ziffer gibt zwei Striche und ihre Abstände */
    let x = 0, d = '';
    for (const z of (nummer.replace('-', '') + '05' + nummer.replace('-', '').split('').reverse().join(''))) {
      const n = +z;
      for (const [breit, frei] of [[1 + n % 3, 1 + (n >> 1) % 2], [1 + (n >> 2), 2]]) { d += `M${x} 0h${breit}v30h${-breit}z`; x += breit + frei; }
    }
    q('.beleg-streifen').innerHTML = `<svg viewBox="0 0 ${x} 30" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg>`;
  }
  function belegStellen() {
    feld('betreff').textContent = wert('betreff');
    feld('von').textContent = wert('email') || '…';
  }

  /* ---------- Entwurf im Browser ---------- */
  let uhr = 0;
  function speichern() {
    const d = Object.fromEntries(FELDER.map(n => [n, F[n].value]));
    const leer = !d.email && !d.firma && !d.nachricht && !d.name;
    const text = leer ? null : JSON.stringify(d);
    merken.schreiben(ENTWURF, text);
    /* nur melden, was wirklich gespeichert wurde */
    entwurfMeldung.textContent = text && merken.lesen(ENTWURF) === text ? 'Entwurf gespeichert' : '';
  }
  function laden() {
    let d = null;
    try { d = JSON.parse(merken.lesen(ENTWURF)); } catch (e) {}
    if (!d || typeof d !== 'object') return;
    for (const n of FELDER) if (typeof d[n] === 'string' && d[n]) F[n].value = d[n];
    entwurfMeldung.textContent = 'Entwurf gespeichert';
  }

  /* Die Linien tragen die Schrift: das Feld wächst in ganzen Zeilen */
  function wachsen() {
    const t = F.nachricht;
    if (seite.hidden) return;
    const zeile = parseFloat(getComputedStyle(t).lineHeight) || 40;
    t.style.height = 'auto';
    t.style.height = Math.max(6, Math.ceil((t.scrollHeight - 1) / zeile)) * zeile + 'px';
  }

  /* ---------- Prüfen ---------- */
  const PRUEFUNG = {
    email: v => !v ? 'Bitte tragen Sie Ihre E-Mail-Adresse ein, sonst kann ich nicht antworten.'
      : !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(v) ? 'Diese Adresse ist noch nicht vollständig, zum Beispiel name@firma.de.' : '',
    nachricht: v => v ? '' : 'Der Brief ist noch leer. Ein paar Sätze reichen.',
    name: v => v ? '' : 'Mit welchem Namen unterschreiben Sie?'
  };
  function pruefe(n) {
    const t = PRUEFUNG[n](wert(n)), p = q('#f-' + n), x = F[n];
    p.textContent = t; p.hidden = !t;
    if (t) { x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', p.id); }
    else { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); }
    return !t;
  }

  form.addEventListener('input', e => {
    const n = e.target.name;
    if (e.target.getAttribute('aria-invalid')) pruefe(n);
    if (n === 'nachricht') wachsen();
    belegStellen();
    if (!laeuft) status('wird geschrieben');
    entwurfMeldung.textContent = '';
    clearTimeout(uhr); uhr = setTimeout(speichern, 450);
  });

  /* ---------- Abschicken ---------- */
  const WEB3 = 'https://api.web3forms.com/submit';
  const netz = () => /^https?:$/.test(location.protocol);
  const schluessel = () => String(INHALT.versand?.web3forms || '').trim();
  /* der Weg: 'web3forms' mit Schlüssel, sonst 'php' auf eigenem Webspace (auf github.io läuft kein PHP), sonst keiner */
  const weg = () => !netz() ? '' : /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(schluessel()) ? 'web3forms'
    : !/(^|\.)github\.io$/i.test(location.hostname) && INHALT.versand?.url ? 'php' : '';
  let laeuft = false;
  /* 'da' = bestätigt, 'nein' = nicht verschickt, 'unklar' = keine Antwort, niemand weiß es */
  async function senden(daten, ueber) {
    /* Falle und Mindestzeit prüft senden.php selbst, für Web3Forms hier */
    if (ueber === 'web3forms' && (daten.website || daten.dauer < 3000)) return 'nein';
    const abbruch = new AbortController(), frist = setTimeout(() => abbruch.abort(), WARTEN);
    const web3 = ueber === 'web3forms';
    const koerper = web3 ? { access_key: schluessel(), subject: `Portfolio, ${daten.betreff}: ${daten.name}`, name: daten.name, email: daten.email,
      Firma: daten.firma, Betreff: daten.betreff, message: daten.nachricht, botcheck: false } : daten;
    try {
      const a = await fetch(web3 ? WEB3 : INHALT.versand.url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(koerper), credentials: web3 ? 'omit' : 'same-origin', signal: abbruch.signal });
      let j = null;
      try { j = await a.json(); } catch (e) { if (abbruch.signal.aborted) return 'unklar'; }
      const ja = web3 ? a.status === 200 && j?.success === true : a.ok && j?.ok === true;
      return ja ? 'da' : 'nein';
    } catch (e) { return 'unklar'; }
    finally { clearTimeout(frist); }
  }
  function alsMail(unklar) {
    const d = Object.fromEntries(FELDER.map(n => [n, wert(n)]));
    status(unklar ? 'unklar' : 'noch nicht verschickt', 'offen');
    mail({
      betreff: `${d.betreff}: Nachricht von ${d.name}`,
      text: ['Hallo Adnane,', '', d.nachricht, '', 'Viele Grüße,', d.name, d.firma, 'Antwort an: ' + d.email].filter((z, i) => i !== 6 || z).join('\n'),
      hinweis: unklar ? 'Es kam keine Antwort vom Server. Ob Ihr Brief angekommen ist, ist nicht sicher. Sie können ihn zusätzlich über Ihr E-Mail-Programm schicken.'
        : 'Der direkte Versand geht hier nicht. Schicken Sie den Brief mit einem Klick über Ihr E-Mail-Programm.'
    });
  }
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (laeuft) return;
    const falsch = Object.keys(PRUEFUNG).filter(n => !pruefe(n));
    if (falsch.length) {
      /* zum ersten Fehler in der Reihenfolge des Briefs */
      F[falsch[0]].focus();
      return;
    }
    clearTimeout(uhr); speichern(); belegStellen();
    const ueber = weg();
    if (!ueber) return alsMail();
    laeuft = true; sendeKnopf.setAttribute('aria-disabled', 'true'); form.setAttribute('aria-busy', 'true');
    status('wird verschickt', 'unterwegs');
    const daten = { ...Object.fromEntries(FELDER.map(n => [n, wert(n)])), website: F.website.value, dauer: Math.round(performance.now() - seit) };
    const erg = await senden(daten, ueber);
    laeuft = false; sendeKnopf.removeAttribute('aria-disabled'); form.removeAttribute('aria-busy');
    if (erg === 'da') verschickt(daten.email);
    else if (!seite.hidden) alsMail(erg === 'unklar');
    else status(erg === 'unklar' ? 'unklar' : 'noch nicht verschickt', 'offen');
  });

  /* der Bogen faltet sich nach oben in den Himmel, der Beleg bleibt und bekommt seinen Stempel */
  let fertig = false;
  function verschickt(adresse) {
    fertig = true;
    merken.schreiben(ENTWURF, null); entwurfMeldung.textContent = '';
    status('verschickt', 'da');
    feld('eingang').textContent = zeit({ day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
    siegel.innerHTML = Stempel.bild({ id: 'post', oben: 'WIESBADEN', gross: zeit({ day: '2-digit', month: '2-digit', year: '2-digit' }), unten: 'EINGANG', motiv: 'brief' });
    q('.danke-adresse').textContent = adresse;
    let flug = null;
    const ankommen = () => {
      if (!fertig) return;
      /* wo der Beleg stand: von dort gleitet er in die Mitte */
      const vorher = beleg.getBoundingClientRect();
      huelle.hidden = true; flug?.cancel(); platz.classList.add('fertig'); danke.hidden = false;
      scrollTo(0, 0);
      danke.querySelector('button').focus({ preventScroll: true });
      if (!ruhig()) {
        const nach = beleg.getBoundingClientRect();
        beleg.animate([{ transform: `translate(${vorher.left - nach.left}px,${Math.max(-120, Math.min(120, vorher.top - nach.top))}px) rotate(1.2deg)` }, { transform: 'translate(0,0) rotate(1.2deg)' }], { duration: 900, easing: WEICH });
        danke.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 800, delay: 120, easing: WEICH, fill: 'backwards' });
        siegel.animate([{ opacity: 0, transform: 'scale(1.6) rotate(-4deg)' }, { opacity: 1, transform: 'scale(1) rotate(-12deg)' }], { duration: 260, delay: 620, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'backwards' });
      }
    };
    if (ruhig() || seite.hidden) return ankommen();
    huelle.inert = true;
    herStopp();
    flug = huelle.animate([{ transform: 'perspective(1400px) translateY(0) rotateX(0deg)', opacity: 1 },
      { transform: 'perspective(1400px) translateY(-45vh) rotateX(20deg)', opacity: 0 }],
      { duration: 1000, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
    flug.onfinish = ankommen;
  }
  function neu() {
    fertig = false;
    form.reset(); siegel.replaceChildren();
    huelle.hidden = false; huelle.inert = false; danke.hidden = true; platz.classList.remove('fertig');
    for (const n of Object.keys(PRUEFUNG)) { q('#f-' + n).hidden = true; F[n].removeAttribute('aria-invalid'); F[n].removeAttribute('aria-describedby'); }
    neueNummer(); feld('eingang').textContent = '…'; status('wird geschrieben'); belegStellen(); wachsen();
    seit = performance.now();
  }
  /* der Brief kommt von unten, der Beleg von oben, beide nur mit Lage und Deckkraft */
  let herAnim = [];
  function herStopp() { herAnim.forEach(a => a.cancel()); herAnim = []; }
  /* warten: solange beim Seitenwechsel noch Wolken davor sind, sieht man die Bewegung nicht */
  function herein(warten = 0) {
    herStopp();
    if (ruhig()) return;
    const weit = innerWidth < 1000 ? 48 : 90;
    herAnim = [
      huelle.animate([{ opacity: 0, transform: `translateY(${weit}px)` }, { opacity: 1, transform: 'translateY(0)' }], { duration: 1250, delay: warten, easing: GLEITEN, fill: 'backwards' }),
      beleg.animate([{ opacity: 0, transform: `translateY(${-weit}px) rotate(1.2deg)` }, { opacity: 1, transform: 'translateY(0) rotate(1.2deg)' }], { duration: 1250, delay: warten + 180, easing: GLEITEN, fill: 'backwards' })
    ];
  }

  q('.danke button').addEventListener('click', () => { neu(); herein(); F.email.focus({ preventScroll: true }); });
  q('.bogen-adresse').addEventListener('click', () => mail());
  q('.bogen-kopieren').addEventListener('click', e => kopieren(INHALT.email, e.currentTarget));
  addEventListener('resize', wachsen);
  /* ist "Abschicken" zu sehen (oder schon vorbei), braucht es den Hinweis "Weiter" nicht mehr */
  new IntersectionObserver(([e]) => document.body.classList.toggle('brief-unten', e.isIntersecting || e.boundingClientRect.top < 0)).observe(sendeKnopf);
  document.fonts?.ready.then(wachsen);
  document.addEventListener('ansicht', e => {
    if (e.detail.name !== 'kontakt') return;
    /* neu() leert den Bogen: nur nach einem verschickten Brief, nie über einen Entwurf */
    if (fertig) neu(); else if (!nummer) neueNummer();
    q('.bogen-datum').textContent = zeit({ day: 'numeric', month: 'long', year: 'numeric' });
    seit = performance.now();
    wachsen(); belegStellen();
    herein(Himmel.schleier.aktiv() ? e.detail.erst ? 760 : 340 : 0);
  });
  laden();
  window.kontakt = { stand: () => ({ weg: weg(), fertig, laeuft, nummer }) };
})();
