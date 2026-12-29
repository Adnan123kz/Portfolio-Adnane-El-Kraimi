/* Seite "Kenntnisse": Programmieren, Sprachen, Programme. Teile: #kenntnisse/<teil> */
(() => {
  const { el, icon, logo, klappen, ruhig } = UI;
  const K = INHALT.kenntnisse;
  const seite = document.getElementById('a-kenntnisse');
  const TEILE = [['programmieren', 'Programmieren'], ['sprachen', 'Sprachen'], ['programme', 'Programme']];

  const teil = (id, name, links, ...rechts) => el('section', { class: 'kteil', id: 'k-' + id, 'data-abschnitt': name, 'aria-labelledby': 'kh-' + id },
    el('div', { class: 'kteil-kopf' }, el('h2', { id: 'kh-' + id, tabindex: '-1', text: name }), links), el('div', { class: 'kteil-inhalt' }, ...rechts));

  function programmieren() {
    const P = K.programmieren;
    return teil('programmieren', 'Programmieren', el('p', { text: P.text }),
      el('ul', { class: 'sprachcode' }, ...P.sprachen.map(([l, name, zusatz]) => el('li', {}, logo(l), el('b', { text: name }), zusatz ? el('small', { text: zusatz }) : null))));
  }

  let offen = null;
  function sprache(s, i) {
    const inhalt = el('div', { class: 'sprach-inhalt', id: 'sp-' + i, role: 'region', 'aria-label': s.name },
      el('div', { class: 'sprach-raum' }, el('p', { text: s.text }), s.link ? el('a', { class: 'knopf', href: s.link[0] }, s.link[1], icon('pfeil', 14)) : null));
    inhalt.hidden = true;
    const knopf = el('button', { type: 'button', class: 'sprach-knopf', 'aria-expanded': 'false', 'aria-controls': 'sp-' + i },
      el('b', { text: s.name }), el('span', { text: s.stufe }), icon('runter', 18));
    const eintrag = { knopf, inhalt, setzen: auf => { knopf.setAttribute('aria-expanded', String(auf)); klappen(inhalt, auf, 260); } };
    knopf.addEventListener('click', () => {
      const auf = knopf.getAttribute('aria-expanded') !== 'true';
      if (offen && offen !== eintrag) offen.setzen(false);
      eintrag.setzen(auf); offen = auf ? eintrag : null;
    });
    return el('li', {}, el('h3', {}, knopf), inhalt);
  }
  function sprachen() {
    const I = K.instagram;
    return teil('sprachen', 'Sprachen', null,
      el('ul', { class: 'sprachliste' }, ...K.sprachen.map(sprache)),
      el('p', { class: 'insta' }, el('a', { href: I.link, target: '_blank', rel: 'noopener' }, logo('instagram'), 'Meine Reisen auf Instagram: ' + I.name), el('span', { text: 'privates Profil, einfach anfragen' })));
  }

  function programme() {
    return teil('programme', 'Programme', el('p', { text: 'Womit ich arbeite' }),
      el('dl', { class: 'programme' }, ...K.programme.map(([gruppe, liste]) => el('div', {}, el('dt', { text: gruppe }),
        el('dd', {}, el('ul', {}, ...liste.map(([l, name]) => el('li', {}, logo(l), el('span', { text: name })))))))));
  }

  /* zu einem Teil rollen; die Überschrift bekommt den Fokus, damit Vorleser dort weiterlesen */
  function zu(id, sanft) {
    const x = id && document.getElementById('k-' + id);
    scrollTo({ top: x ? Math.max(0, x.getBoundingClientRect().top + scrollY - 72) : 0, behavior: sanft && !ruhig() ? 'smooth' : 'auto' });
    if (x) x.querySelector('h2').focus({ preventScroll: true });
  }
  function bauen() {
    offen = null;
    seite.replaceChildren(el('article', { class: 'seite kenntnisse' },
      el('header', { class: 'pruefkopf' },
        el('a', { class: 'seite-zurueck', href: '#start' }, icon('links', 16), 'Zur Startseite'),
        el('h1', { tabindex: '-1', text: 'Kenntnisse' }),
        el('nav', { class: 'teil-wege', 'aria-label': 'Teile dieser Seite' }, ...TEILE.map(([id, n]) => el('a', { href: '#kenntnisse/' + id, onclick: e => { if (location.hash === e.currentTarget.getAttribute('href')) { e.preventDefault(); zu(id, true); } } }, n)))),
      programmieren(), sprachen(), programme()));
    if (!ruhig()) [...seite.querySelectorAll('.pruefkopf > *, .kteil')].forEach((x, i) =>
      x.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + i * 55, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  }

  document.addEventListener('ansicht', e => {
    if (e.detail.name !== 'kenntnisse') return;
    bauen();
    if (e.detail.id) requestAnimationFrame(() => zu(e.detail.id));
  });
  document.addEventListener('teil', e => zu(e.detail.id, true));
  document.addEventListener('verlassen', () => seite.replaceChildren());
})();
