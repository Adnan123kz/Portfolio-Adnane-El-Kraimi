/* Poststempel, selbst gezeichnet. Für die Karte und die Prüfungsseite */
const Stempel = (() => {
  /* ---------- Poststempel, selbst gezeichnet ---------- */
  const MOTIVE = {
    hut: 'M-13 -2 0 -8 13 -2 0 4zM-7 1v6q7 5 14 0V1M13 -2v9',
    blase: 'M-11 -7h22v12H-1l-6 5v-5h-4zM-6 -2h12M-6 1h8',
    blasen: 'M-13 -8h17v10H-6l-4 4V2h-3zM6 -3h8v10h-2v4l-4-4h-8V5',
    brezel: 'M0 9C-10 9-14 2-12-4S-3-11 0-6C3-11 10-10 12-4S10 9 0 9M-7 7.500C-6 1 1 0 3-7M7 7.500C6 1-1 0-3-7',
    brief: 'M-12 -7h24v15h-24zM-12 -7l12 9 12-9',
    laptop: 'M-9 -8h18v12H-9zM-13 7h26l-2 3h-22zM-4 -3h8',
    flug: 'M13 0q0 2-3 2H4l-6 8h-3l2-8h-5l-3 3h-2l1-5-1-5h2l3 3h5l-2-8h3l6 8h6q3 0 3 2z',
    turm: 'M-4 10V-5h8v15M-6 -5h12M-2 -5v-4h4v4M0 -9v-4M-13 10V1h9M4 -1h8v11M-15 10h30M-1 0h2M-1 4h2'
  };
  const stern = (x, y) => `<path class="voll" d="M${x} ${y - 3.6}l1 2.6h2.6l-2 1.8.8 2.8-2.4-1.6-2.4 1.6.8-2.8-2-1.8h2.600z"/>`;
  let nummer = 0;
  function bild(s) {
    const id = s.id + '-' + (++nummer);
    const gr = s.gross.length > 6 ? 13.5 : s.gross.length > 3 ? 14.5 : 21;
    const ringe = `<circle cx="60" cy="60" r="55" stroke-width="2.6" stroke-dasharray="96 3 61 2 118 5 40 2"/><circle cx="60" cy="60" r="51" stroke-width=".8"/>
      <circle cx="60" cy="60" r="33.500" stroke-width="1.2" stroke-dasharray="52 3 78 2 60 4"/>`;
    const wellen = ['ankunft', 'b1', 'post'].includes(s.id) ? [0, 1, 2, 3].map(i => `<path d="M${s.id === 'b1' ? 108 : 112} ${44 + i * 10}q8 -6 16 0t16 0t16 0t16 0" stroke-width="1.700" opacity=".75"/>`).join('') : '';
    return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><path id="o-${id}" d="M18 60a42 42 0 0 1 84 0"/><path id="u-${id}" d="M12.500 60a47.500 47.500 0 0 0 95 0"/></defs>
      <g filter="url(#tinte)">
        <g class="versatz" transform="translate(1.300 -.9)">${ringe}</g>
        ${ringe}${wellen}
        <text class="rund"><textPath href="#o-${id}" startOffset="50%" text-anchor="middle">${s.oben}</textPath></text>
        <text class="rund"><textPath href="#u-${id}" startOffset="50%" text-anchor="middle">${s.unten}</textPath></text>
        ${stern(15.500, 60)}${stern(104.500, 60)}
        <path d="${MOTIVE[s.motiv]}" transform="translate(60 47)" stroke-width="1.700"/>
        <path d="M34 61h52M36 82h48" stroke-width=".9"/>
        <text class="zahl" x="60" y="${71.500 + gr * .16}" text-anchor="middle" font-size="${gr}">${s.gross}</text>
      </g></svg>`;
  }
  /* raue Stempeltinte: fleckig und leicht ausgefranst, steht still */
  const TINTE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="tinte" x="-10%" y="-10%" width="190%" height="120%">
    <feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="7" result="r"/>
    <feDisplacementMap in="SourceGraphic" in2="r" scale="2.200" result="d"/>
    <feColorMatrix in="r" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -4.5 3.500" result="f"/>
    <feComposite in="d" in2="f" operator="in"/></filter></svg>`;
  document.body.insertAdjacentHTML('beforeend', TINTE);
  return { bild };
})();
