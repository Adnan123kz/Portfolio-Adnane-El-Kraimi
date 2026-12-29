/* Himmel hinter allem: schwarze Fläche, Wolken (WebGL), Frankfurt, Dunst davor, Blitz.
   Dazu der Schleier aus Wolken beim Laden und beim Seitenwechsel. */
const Himmel = (() => {
  const wurzel = document.documentElement;
  const ruhigAbfrage = matchMedia('(prefers-reduced-motion: reduce)');
  const ruhig = () => ruhigAbfrage.matches;
  const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
  const istHell = () => !getComputedStyle(wurzel).colorScheme.includes('dark');

  /* feste Zufallszahlen: die Wolken sehen bei jedem Besuch gleich aus */
  let saat = 20241001;
  const zufall = () => (saat = (saat * 16807) % 2147483647) / 2147483647;
  const RAUSCH = new Uint8Array(65536);
  for (let i = 0; i < 65536; i++) RAUSCH[i] = zufall() * 256 | 0;

  /* 3D-Zellrauschen (48 x 48 x 48), als Bogen mit 7 x 7 Scheiben. R, G, B: runde Ballen in drei Größen, A: weiches Rauschen */
  function ballenBogen() {
    const G = 48, S = G + 2, B = S * 7, aus = new Uint8Array(B * B * 4);
    const punkte = z => Float32Array.from({ length: z * z * z * 3 }, zufall);
    const lagen = [4, 8, 12].map(z => ({ z, p: punkte(z) }));
    const werte = Float32Array.from({ length: 512 }, zufall);
    const weich = (x, y, z) => {
      const xi = x | 0, yi = y | 0, zi = z | 0, s = t => t * t * (3 - 2 * t), fx = s(x - xi), fy = s(y - yi), fz = s(z - zi);
      const w = (a, b, c) => werte[((c & 7) * 64) + ((b & 7) * 8) + (a & 7)], m = (a, b, t) => a + (b - a) * t;
      return m(m(m(w(xi, yi, zi), w(xi + 1, yi, zi), fx), m(w(xi, yi + 1, zi), w(xi + 1, yi + 1, zi), fx), fy),
        m(m(w(xi, yi, zi + 1), w(xi + 1, yi, zi + 1), fx), m(w(xi, yi + 1, zi + 1), w(xi + 1, yi + 1, zi + 1), fx), fy), fz);
    };
    const zelle = ({ z: n, p }, x, y, z) => {
      const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
      let best = 9;
      for (let c = -1; c <= 1; c++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        const i = ((((zi + c + n) % n) * n + (yi + b + n) % n) * n + (xi + a + n) % n) * 3;
        const dx = xi + a + p[i] - x, dy = yi + b + p[i + 1] - y, dz = zi + c + p[i + 2] - z, d = dx * dx + dy * dy + dz * dz;
        if (d < best) best = d;
      }
      return Math.max(0, 1 - Math.sqrt(best) * .95);
    };
    const roh = new Uint8Array(G * G * G * 4);
    for (let z = 0; z < G; z++) for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const i = ((z * G + y) * G + x) * 4, u = (x + .5) / G, v = (y + .5) / G, w = (z + .5) / G;
      for (let k = 0; k < 3; k++) roh[i + k] = zelle(lagen[k], u * lagen[k].z, v * lagen[k].z, w * lagen[k].z) * 255;
      roh[i + 3] = weich(u * 8, v * 8, w * 8) * 255;
    }
    for (let z = 0; z < G; z++) for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const q = ((z * G + (y + G - 1) % G) * G + (x + G - 1) % G) * 4;
      const o = ((((z / 7) | 0) * S + y) * B + (z % 7) * S + x) * 4;
      aus[o] = roh[q]; aus[o + 1] = roh[q + 1]; aus[o + 2] = roh[q + 2]; aus[o + 3] = roh[q + 3];
    }
    return [aus, B];
  }

  /* ================= Schatten-Programme ================= */
  const ECKEN = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';

  /* 1. Durchgang: Wolken in kleiner Auflösung. r = Helligkeit (Wurzel), g = Dichte */
  const WOLKEN = `precision highp float;
uniform vec2 uRes;uniform float uT,uSchritte,uLicht,uHub;
uniform sampler2D uBallen,uFeld;
uniform vec3 uBlitz,uZeiger;
/* 3D-Rauschen aus einem Bilderbogen mit 48 Scheiben */
vec4 n3(vec3 p){
  p=fract(p)*48.;float z=p.z-.5;float z0=mod(floor(z),48.),z1=mod(z0+1.,48.),f=fract(z);
  vec2 xy=p.xy+1.;
  float r0=floor((z0+.5)/7.),r1=floor((z1+.5)/7.);
  vec4 a=texture2D(uBallen,(vec2(z0-7.*r0,r0)*50.+xy)/350.);
  vec4 b=texture2D(uBallen,(vec2(z1-7.*r1,r1)*50.+xy)/350.);
  return mix(a,b,f);
}
/* Bedeckung wie auf dem Vorbild: eine Wolkenwand unten und rechts, oben offen */
float decke(vec2 q){
  float a=uRes.x/uRes.y;float u=q.x/a;
  float kamm=uHub+.56+.20*sin(u*7.1+1.3)*.6+.24*smoothstep(.55,.98,u)+.10*smoothstep(.3,.0,u);
  float c=smoothstep(kamm+.30,kamm-.22,q.y)*.52-.30;
  c+=(n3(vec3(q*.21+vec2(uT*.0012,0.),.37)).a-.5)*1.0;
  return c;
}
/* grobe Form (Ballen) und feine Körnung getrennt, damit Licht weich über die Ballen läuft */
float form(vec3 p,float c,out vec3 w){
  vec3 d=vec3(uT*.0042,uT*.0009,uT*.0017);
  vec4 g=n3(p*vec3(.5,.6,.55)+d+.21);
  w=p+vec3(g.a-.5,g.b-.5,0.)*.06;
  vec4 k=n3(w*1.5+d*2.3+.31);
  return c+(g.r*.6+g.g*.4-.47)*1.3+(k.r*.62+k.g*.38-.47)*.62-abs(p.z-.42)*.55;
}
float korn(vec3 w){
  vec4 m=n3(w*5.3+vec3(uT*.0062,uT*.0013,uT*.0025)+.77);
  return (m.r*.5+m.g*.3+m.b*.2-.47)*.25;
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;
  vec4 fd=texture2D(uFeld,uv);
  vec2 versatz=(fd.rg-.502)*.7;
  vec2 q=gl_FragCoord.xy/uRes.y-versatz;
  /* die Furche des Zeigers: dort wird die Decke dünner, ihre Ränder fangen Licht */
  vec2 tx=vec2(1./112.,0.),ty=vec2(0.,1./63.);
  vec2 steig=vec2(texture2D(uFeld,uv+tx).b-texture2D(uFeld,uv-tx).b,texture2D(uFeld,uv+ty).b-texture2D(uFeld,uv-ty).b);
  float kante=clamp(length(steig)*2.9,0.,1.);
  float c=decke(q)-fd.b*.34+kante*.10;
  vec3 L=normalize(vec3(-.38,.80,-.47));
  float alpha=0.,lum=0.;
  float dz=1./uSchritte;
  float start=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  vec2 bz=q-uBlitz.xy;
  float nahB=uBlitz.z*exp(-dot(bz,bz)*13.);
  vec2 zz=q-uZeiger.xy;
  float nahZ=uZeiger.z*exp(-dot(zz,zz)*22.);
  for(int i=0;i<28;i++){
    if(float(i)>=uSchritte||alpha>.97||c<-.55)break;
    float z=(float(i)+start*.14)*dz;
    vec3 p=vec3(q,z*.9),w,w2;
    float s0=form(p,c,w);
    if(s0<-.11)continue;
    float m=korn(w),f0=s0+m;
    if(f0>0.){
      float d=clamp(f0*11.,0.,1.);
      float f1=form(p+L*.07,c,w2);
      float fn=clamp((m-korn(w+L*.013))*10.,-1.,1.);
      float g1=max(0.,(s0-f1)*4.+.22);
      float relief=(1.-exp(-g1*g1*1.6))*(1.+.65*fn)*.75;
      float schatten=uLicht>1.5?exp(-max(form(p+L*.14,c,w2),0.)*4.):exp(-max(f1,0.)*4.);
      float tiefe=1.-z*.80;
      float hoch=.30+.70*smoothstep(-.05,.75,q.y);
      float l=(.003+relief*.44*(.35+.65*schatten)+.012*schatten)*tiefe*tiefe*hoch;
      l+=nahB*(.16+.9*relief+.3*schatten)*(.4+z*.9);
      l+=nahZ*(.005+relief*.06);
      l+=kante*(.014+relief*.42*(.4+schatten));
      float a_=d*min(.9,17.6*dz);
      lum+=(1.-alpha)*a_*l;
      alpha+=(1.-alpha)*a_;
    }
  }
  gl_FragColor=vec4(sqrt(clamp(lum,0.,1.)),alpha,0.,1.);
}`;

  /* 2. Durchgang in voller Auflösung: Himmel, Wolken, Blitz, Stadt, Dunst, Randschatten */
  const BILD = `precision highp float;
uniform vec2 uRes;uniform float uT,uHell,uStadtDa,uBlitzI,uBlitzAn;
uniform vec4 uStadt;uniform vec3 uBlitz;
uniform sampler2D uWolken,uSkyline,uNoise,uBlitzBild;
float rn(vec2 p){return texture2D(uNoise,p/256.).r;}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec2 uv=gl_FragCoord.xy/uRes;
  vec4 w=texture2D(uWolken,uv);
  float lum=w.r*w.r,al=w.g;
  vec3 dunkel=vec3(lum);
  vec3 papier=vec3(.8392,.8392,.8353);
  float hl=clamp(.79+pow(lum,.6)*.34,0.,.985);
  vec3 hell=mix(papier,vec3(hl),al*.92);
  vec3 col=mix(dunkel,hell,uHell);
  vec2 q=gl_FragCoord.xy/uRes.y;
  float naheB=0.;
  if(uBlitzAn>.5){
    float b=texture2D(uBlitzBild,vec2(uv.x,1.-uv.y)).r;
    col+=vec3(b*uBlitzI*(1.-al*.45));
    vec2 v=q-uBlitz.xy;naheB=exp(-dot(v,v)*9.)*uBlitzI;
  }
  float stadtA=0.;
  if(uStadtDa>0.){
    vec2 st=(px-uStadt.xy)/uStadt.zw;
    float innen=step(0.,st.x)*step(st.x,1.)*step(0.,st.y)*step(st.y,1.)*uStadtDa;
    vec4 s=texture2D(uSkyline,st,-.45)*innen;
    stadtA=s.a;
    vec3 sr=s.rgb*mix(.74,.86,uHell)+vec3(.17)*uHell*s.a;
    col=col*(1.-s.a)+sr;
    if(naheB>.004){
      vec2 zu=normalize(vec2(uBlitz.x-q.x,q.y-uBlitz.y)+vec2(.0001))*2.5/uStadt.zw;
      float rand=s.a*(1.-texture2D(uSkyline,st+zu,-.45).a);
      col+=vec3(rand*naheB*.75);
      col+=s.rgb*smoothstep(.35,.85,s.g)*naheB*.8;
    }
  }
  /* Dunst vor der unteren Hälfte der Türme */
  float h=(uRes.y-px.y)/max(1.,uRes.y-uStadt.y);
  float band=smoothstep(.62,.16,h)*smoothstep(-.02,.16,h);
  if(band>0.){
    float n=rn(q*vec2(9.,22.)+vec2(uT*.22,0.))*.6+rn(q*vec2(21.,44.)-vec2(uT*.35,0.))*.4;
    float menge=band*smoothstep(.34,.92,n);
    col=mix(col,mix(vec3(.08),vec3(.80),uHell),menge*.56);
  }
  vec2 v=uv-.5;
  float rand=smoothstep(.36,.82,length(v*vec2(1.,1.05)));
  col*=1.-rand*mix(.85,.12,uHell)*(1.-stadtA*.55);
  float dth=fract(sin(dot(gl_FragCoord.xy,vec2(41.31,289.17)))*23421.631)-.5;
  col=max(col-(1.-uHell)*1.5/255.,0.);
  col+=dth*(1.4/255.)*step(.006,col.r);
  gl_FragColor=vec4(col,1.);
}`;

  /* ================= Aufbau ================= */
  const huelle = document.createElement('div');
  huelle.className = 'himmel'; huelle.setAttribute('aria-hidden', 'true');
  let leinwand = document.createElement('canvas');
  huelle.append(leinwand);
  document.body.prepend(huelle);

  let gl = null, zwei = false, progW, progB, texFeld, texWolken, texStadt, texBlitz, fbo, oW = {}, oB = {};
  let W = 0, H = 0, dpr = 1, fw = 0, fh = 0, stadt = [0, 0, 1, 1], stadtDa = 0, stadtBreite = 0;
  /* Sparstufen betreffen nur die Wolken. Die Stadt bleibt immer scharf */
  const STUFEN = [
    { teil: .5, schritte: 22, licht: 2, fps: 60 },
    { teil: .35, schritte: 18, licht: 2, fps: 60 },
    { teil: .25, schritte: 14, licht: 1, fps: 60 },
    { teil: .25, schritte: 12, licht: 1, fps: 8 }
  ];
  let stufe = innerWidth < 700 ? 1 : 0, bilder = 0;
  /* Reise-Ansicht: nur der Streifen über der Karte wird gerechnet, dafür immer in ordentlicher Schärfe.
     Die Wolken ziehen so langsam, dass wenige Bilder je Sekunde reichen */
  let grenzePx = 0;
  const nurOben = () => karteZiel === 1 && grenzePx > 0;
  const guete = () => nurOben() ? { teil: stufe ? .4 : .5, schritte: 18, licht: 2, fps: stufe > 1 ? 6 : 20 } : STUFEN[stufe];

  function css() {                       // ohne WebGL: Verlauf und Bild
    gl = null;
    huelle.classList.add('ersatz');
    const b = new Image(); b.alt = ''; b.src = SKYLINE; b.className = 'ersatz-stadt';
    huelle.replaceChildren(b);
  }
  function programm(fs) {
    const p = gl.createProgram();
    for (const [art, quelle] of [[gl.VERTEX_SHADER, ECKEN], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(art); gl.shaderSource(s, quelle); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    return p;
  }
  function textur(einheit, { wdh = false } = {}) {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + einheit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wdh ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wdh ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    return t;
  }
  /* Stadt laden: mit Mipmaps; verkleinert nur, wenn die Grafikkarte oder das Handy es braucht */
  function stadtLaden(bild) {
    const grenze = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const handy = Math.min(screen.width, screen.height) < 700;
    let quelle = bild, bw = bild.naturalWidth, bh = bild.naturalHeight;
    const hoechstens = Math.min(grenze, handy ? 2048 : 4096);
    let zw = Math.min(bw, hoechstens), zh = Math.round(bh * zw / bw);
    /* WebGL1 braucht für Mipmaps Zweierpotenzen; die Koordinaten sind 0..1, das Seitenverhältnis bleibt am Schirm */
    if (!zwei) {
      const pot = (v, max) => { let p = 1; while (p < v && p * 2 <= max) p *= 2; return p; };
      zw = pot(zw, hoechstens); zh = pot(zh, hoechstens);
    }
    if (zw !== bw || zh !== bh) {
      quelle = document.createElement('canvas'); quelle.width = zw; quelle.height = zh;
      const c = quelle.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(bild, 0, 0, zw, zh);
    }
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, texStadt);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, quelle);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    stadtDa = 1; stadtBreite = zw; neuZeichnen();
  }
  function starten() {
    try {
      const o = { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' };
      gl = leinwand.getContext('webgl2', o); zwei = !!gl;
      if (!gl) gl = leinwand.getContext('webgl', o);
      if (!gl) return css();
      progW = programm(WOLKEN); progB = programm(BILD);
    } catch (e) { return css(); }
    for (const n of ['uRes', 'uT', 'uSchritte', 'uLicht', 'uHub', 'uBallen', 'uFeld', 'uBlitz', 'uZeiger']) oW[n] = gl.getUniformLocation(progW, n);
    for (const n of ['uRes', 'uT', 'uHell', 'uStadt', 'uStadtDa', 'uBlitz', 'uBlitzI', 'uBlitzAn', 'uWolken', 'uSkyline', 'uNoise', 'uBlitzBild']) oB[n] = gl.getUniformLocation(progB, n);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const rg = new Uint8Array(256 * 256 * 4);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const i = (y * 256 + x) * 4;
      rg[i] = RAUSCH[y * 256 + x]; rg[i + 1] = RAUSCH[((y + 17) & 255) * 256 + ((x + 37) & 255)]; rg[i + 3] = 255;
    }
    textur(0, { wdh: true }); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, rg);
    texFeld = textur(1); texWolken = textur(2); texStadt = textur(3);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    texBlitz = textur(4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    fbo = gl.createFramebuffer();
    const [bogen, kante] = ballenBogen();
    textur(5); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, kante, kante, 0, gl.RGBA, gl.UNSIGNED_BYTE, bogen);
    feldSchreiben();

    const bild = new Image();
    bild.onload = () => { if (gl) stadtLaden(bild); };
    bild.src = SKYLINE;
    leinwand.addEventListener('webglcontextlost', e => { e.preventDefault(); css(); });
  }

  /* wo die Stadt steht: unten, so breit wie der Schirm (Maße in Gerätepunkten) */
  function stadtLage() {
    const [bw, bh] = SKYLINE_MASS, cw = leinwand.width, ch = leinwand.height;
    let w, h, x, y;
    if (W >= H * .9) {
      w = cw; h = w * bh / bw;
      /* Türme etwa 40 % der Höhe; was mehr wäre, verschwindet unten */
      const tiefer = klemme(h * .66 - ch * .40, 0, h * .24);
      x = 0; y = ch - h + tiefer;
    } else {
      h = ch * .34; w = h * bw / bh;
      if (w < cw) { w = cw; h = w * bh / bw; }
      x = klemme(cw * .80 - .82 * w, cw - w, 0); y = ch - h;
    }
    stadt = [Math.round(x), Math.round(y), Math.round(w), Math.round(h)];
  }
  let breiteAlt = 0, hoeheAlt = 0, neu = true;
  function groesse() {
    const nw = innerWidth, nh = Math.max(innerHeight, 1);
    /* auf dem Handy ändert die Adressleiste nur die Höhe: dann nicht springen */
    if (!neu && nw === breiteAlt && nw < 700 && Math.abs(nh - hoeheAlt) < 120) return;
    W = breiteAlt = nw; H = hoeheAlt = nh; neu = false;
    huelle.style.height = H + 'px';
    if (!gl) return;
    dpr = Math.min(devicePixelRatio || 1, 2);
    leinwand.width = Math.round(W * dpr); leinwand.height = Math.round(H * dpr);
    wolkenFlaeche(); stadtLage(); neuZeichnen();
  }
  function wolkenFlaeche() {
    const s = guete(), nw = Math.max(2, Math.round(W * s.teil)), nh = Math.max(2, Math.round(H * s.teil));
    fw = nw; fh = nh;
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, texWolken);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fw, fh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texWolken, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /* ================= Zeigerfeld: eine weiche Furche, die sich langsam schließt =================
     Ziel (z...) wird vom Zeiger gesetzt und klingt ab, das Gezeigte folgt weich: nichts schwingt nach */
  const FX = 112, FY = 63, N = FX * FY;
  const dx = new Float32Array(N), dy = new Float32Array(N), furche = new Float32Array(N);
  const zx = new Float32Array(N), zy = new Float32Array(N), zf = new Float32Array(N);
  const feldBytes = new Uint8Array(N * 4);
  let energie = 0;
  function feldSchreiben() {
    for (let i = 0; i < N; i++) {
      feldBytes[i * 4] = klemme(128 + dx[i] / .35 * 127, 0, 255);
      feldBytes[i * 4 + 1] = klemme(128 + dy[i] / .35 * 127, 0, 255);
      feldBytes[i * 4 + 2] = klemme(furche[i] * 255, 0, 255);
      feldBytes[i * 4 + 3] = 255;
    }
    if (!gl) return;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, texFeld);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FX, FY, 0, gl.RGBA, gl.UNSIGNED_BYTE, feldBytes);
  }
  /* Spur an der Stelle (x,y) in Höhen-Einheiten, y nach oben. hart = Ziehen. Die Wolken weichen seitlich aus */
  function stoss(x, y, bx, by, hart) {
    const a = W / H, r = hart ? .14 : .09, weit = hart ? .15 : .095;
    const lang = Math.hypot(bx, by), tempo = Math.min(1, lang * 70), ex = bx / (lang || 1), ey = by / (lang || 1);
    const i0 = Math.max(0, Math.floor((x - r * 1.7) / a * FX)), i1 = Math.min(FX - 1, Math.ceil((x + r * 1.7) / a * FX));
    const j0 = Math.max(0, Math.floor((y - r * 1.7) * FY)), j1 = Math.min(FY - 1, Math.ceil((y + r * 1.7) * FY));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const ux = (i + .5) / FX * a - x, uy = (j + .5) / FY - y, g = Math.exp(-(ux * ux + uy * uy) / (r * r) * 1.5);
      if (g < .03) continue;
      const n = j * FX + i, seite = klemme((-ey * ux + ex * uy) / (r * .45), -1, 1);
      const mischen = g * (.35 + .65 * tempo);
      zx[n] += ((-ey * seite + ex * .25) * weit - zx[n]) * mischen * .7;
      zy[n] += ((ex * seite + ey * .25) * weit - zy[n]) * mischen * .7;
      zf[n] = Math.max(zf[n], g * (hart ? 1 : .5 + .45 * tempo));
    }
    energie = Math.max(energie, .5);
  }
  function feldLauf(dt) {
    if (energie <= 0) return false;
    const d = Math.min(dt, .1), ab = Math.exp(-d / 1.15), folgt = 1 - Math.exp(-d * 11);
    let rest = 0;
    for (let n = 0; n < N; n++) {
      zx[n] *= ab; zy[n] *= ab; zf[n] *= ab;
      dx[n] += (zx[n] - dx[n]) * folgt; dy[n] += (zy[n] - dy[n]) * folgt; furche[n] += (zf[n] - furche[n]) * folgt;
      const v = Math.max(Math.abs(dx[n]) + Math.abs(dy[n]), furche[n] * .3, zf[n] * .3);
      if (v > rest) rest = v;
    }
    if (rest < .012) { for (const f of [dx, dy, furche, zx, zy, zf]) f.fill(0); energie = 0; }
    else energie = rest;
    feldSchreiben();
    return true;
  }

  /* ================= Blitz ================= */
  const blitzLw = document.createElement('canvas');
  let blitzStart = -1e9, blitzOrt = [0, 0], blitze = 0, weich = false;
  function pfad(x1, y1, x2, y2, streuung, tiefe) {
    if (tiefe === 0) return [[x1, y1], [x2, y2]];
    const mx = (x1 + x2) / 2 + (Math.random() - .5) * streuung, my = (y1 + y2) / 2 + (Math.random() - .5) * streuung * .45;
    return pfad(x1, y1, mx, my, streuung / 2, tiefe - 1).concat(pfad(mx, my, x2, y2, streuung / 2, tiefe - 1).slice(1));
  }
  function blitzZeichnen(x, y) {
    blitzLw.width = Math.round(W); blitzLw.height = Math.round(H);
    const c = blitzLw.getContext('2d');
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; c.lineCap = 'round';
    const lang = Math.min(H, 900);
    const haupt = pfad(x + (Math.random() - .5) * lang * .3, y - lang * (.26 + Math.random() * .1), x + (Math.random() - .5) * lang * .06, y + lang * .09, lang * .15, 6);
    const zweige = [];
    for (let z = 0; z < 4; z++) {
      const i = 6 + Math.floor(Math.random() * (haupt.length - 20)), [sx, sy] = haupt[i], s = Math.random() < .5 ? -1 : 1;
      zweige.push(pfad(sx, sy, sx + s * lang * (.05 + Math.random() * .12), sy + lang * (.03 + Math.random() * .1), lang * .06, 4));
    }
    const strich = (p, breite, farbe) => { c.strokeStyle = farbe; c.lineWidth = breite; c.beginPath(); p.forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke(); };
    for (const [breite, a] of [[16, .045], [8, .09], [3.6, .28]]) { strich(haupt, breite, `rgba(255,255,255,${a})`); zweige.forEach(z => strich(z, breite * .6, `rgba(255,255,255,${a * .7})`)); }
    strich(haupt, 1.9, '#fff'); zweige.forEach(z => strich(z, .9, 'rgba(255,255,255,.75)'));
    if (!gl) return;
    gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, texBlitz);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, blitzLw);
  }
  /* höchstens zwei Blitze je Sekunde */
  function blitz(x, y) {
    const jetzt = performance.now();
    if (jetzt - blitzStart < 500) return false;
    blitzStart = jetzt; blitze++; weich = ruhig();
    blitzOrt = [x / H, 1 - y / H];
    if (!weich) blitzZeichnen(x, y);
    huelle.dataset.blitze = blitze;
    wecken();
    return true;
  }
  /* Verlauf der Helligkeit: kurz hell, ein Nachflackern, dann Nachleuchten */
  function blitzStaerke(t) {
    const s = t - blitzStart;
    if (weich) return s > 900 || s < 0 ? 0 : .22 * Math.sin(Math.PI * s / 900);
    if (s > 640 || s < -40) return 0;
    if (s < 70) return 1;
    if (s < 120) return .35;
    if (s < 190) return .85;
    return .6 * (1 - (s - 190) / 450) ** 2;
  }

  /* ================= Zeichnen ================= */
  /* Reise-Ansicht: keine Stadt, die Wolken rücken an den Horizont der Karte */
  const TEMPO = .14;
  let karte = 0, karteZiel = 0;
  let zeit = 40, hell = istHell() ? 1 : 0, licht = [0, 0, 0], laeuft = false, letzte = 0, letztesBild = 0, mittel = 16, schlecht = 0, pause = false, fest = null;
  /* Ausschnitt: nur die oberen Zeilen, wenn darunter ohnehin die Karte liegt */
  const ausschnitt = (breite, hoehe) => {
    if (!nurOben()) return gl.disable(gl.SCISSOR_TEST);
    const zeilen = Math.min(hoehe, Math.ceil(hoehe * grenzePx / H) + 1);
    gl.enable(gl.SCISSOR_TEST); gl.scissor(0, hoehe - zeilen, breite, zeilen);
  };
  function wolken(st) {
    const s = guete();
    gl.useProgram(progW);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, fw, fh); ausschnitt(fw, fh);
    gl.uniform2f(oW.uRes, fw, fh); gl.uniform1f(oW.uT, zeit * TEMPO); gl.uniform1f(oW.uHub, karte * .24);
    gl.uniform1f(oW.uSchritte, s.schritte); gl.uniform1f(oW.uLicht, s.licht);
    gl.uniform1i(oW.uBallen, 5); gl.uniform1i(oW.uFeld, 1);
    gl.uniform3f(oW.uBlitz, blitzOrt[0], blitzOrt[1], st);
    gl.uniform3f(oW.uZeiger, licht[0], licht[1], licht[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function mischen(st) {
    gl.useProgram(progB);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, leinwand.width, leinwand.height);
    if (nurOben()) { const g = hell ? .839 : 0; gl.disable(gl.SCISSOR_TEST); gl.clearColor(g, g, g * .995, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
    ausschnitt(leinwand.width, leinwand.height);
    gl.uniform2f(oB.uRes, leinwand.width, leinwand.height); gl.uniform1f(oB.uT, zeit * TEMPO); gl.uniform1f(oB.uHell, hell);
    gl.uniform4f(oB.uStadt, ...stadt); gl.uniform1f(oB.uStadtDa, nurOben() ? 0 : stadtDa * (1 - karte));
    gl.uniform3f(oB.uBlitz, blitzOrt[0], blitzOrt[1], st); gl.uniform1f(oB.uBlitzI, st); gl.uniform1f(oB.uBlitzAn, st > 0 && !weich ? 1 : 0);
    gl.uniform1i(oB.uNoise, 0); gl.uniform1i(oB.uWolken, 2); gl.uniform1i(oB.uSkyline, 3); gl.uniform1i(oB.uBlitzBild, 4);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function zeichnen(jetzt) {
    if (!gl) return;
    const st = fest ?? blitzStaerke(jetzt);
    wolken(st); mischen(st);
    bilder++;
  }
  /* Reise-Ansicht: schafft der Rechner ein Himmelbild nicht rechtzeitig, steht der Himmel still,
     damit Flug und Karte flüssig bleiben. Er wird nur noch gezeichnet, wenn sich wirklich etwas ändert */
  let gemalt = false, davor = 0, zaeh = 0, traege = false, faellig = true;
  function takt(t) {
    if (!gl) { laeuft = false; return; }
    if (gemalt && t - davor < 1000) { zaeh = t - davor > 40 ? zaeh + 1 : Math.max(0, zaeh - 1); if (zaeh >= 5) traege = true; }
    davor = t; gemalt = false;
    const s = guete();
    /* hinter den abgedunkelten Seiten reicht die halbe Bildrate */
    const bildrate = /^(projekt|telc)$/.test(document.body.dataset.seite) ? Math.min(30, s.fps) : s.fps;
    if (t - letztesBild < 1000 / bildrate - 3) { requestAnimationFrame(takt); return; }
    const abstand = t - letzte; letzte = letztesBild = t;
    const dt = klemme(abstand / 1000, 0, .1);
    /* zu langsam: eine Stufe sparsamer */
    if (abstand > 0 && abstand < 3000 && s.fps === 60 && bildrate === 60 && !ruhig()) {
      mittel += (abstand - mittel) * .12;
      if (mittel > 26) schlecht++; else schlecht = Math.max(0, schlecht - 1);
      if ((schlecht > 24 || (mittel > 120 && schlecht > 3)) && stufe < STUFEN.length - 1) {
        stufe++; schlecht = 0; mittel = 16; neu = true; groesse(); huelle.dataset.stufe = stufe;
      }
    }
    if (!ruhig()) zeit += dt;
    if (karte !== karteZiel) karte = ruhig() || Math.abs(karteZiel - karte) < .004 ? karteZiel : karte + (karteZiel - karte) * (1 - Math.exp(-dt * 5));
    licht[2] *= Math.exp(-2.2 * dt); if (licht[2] < .004) licht[2] = 0;
    const regt = feldLauf(dt);
    const verdeckt = document.hidden || pause || document.querySelector('dialog.blattmenue[open]');
    if (!verdeckt && traege && nurOben() && !faellig && !regt && karte === karteZiel && t - blitzStart > 1000) { laeuft = false; return; }
    if (!verdeckt) { zeichnen(t); gemalt = nurOben(); faellig = false; }
    /* bei "weniger Bewegung" steht das Bild, außer es passiert gerade etwas */
    if (ruhig() && karte === karteZiel && t - blitzStart > 1000) { zeichnen(t); laeuft = false; return; }
    requestAnimationFrame(takt);
  }
  function wecken() { if (!laeuft && gl) { laeuft = true; letzte = performance.now(); requestAnimationFrame(takt); } }
  function neuZeichnen() { faellig = true; if (ruhig()) zeichnen(performance.now()); wecken(); }

  /* ================= Zeiger ================= */
  const KEIN_HINTERGRUND = 'button,a,input,textarea,summary,label,video,img,dialog,[role=slider],[role=dialog],.pop,.ki,.karte,.daten,.geraet,.kenntnisse,.kopfreihe,.chips,.namensrad,.radmarken,.vorschau,.seite,.reise-kopf,.flieger,.station,.abdunkeln';
  const hintergrund = e => e.target instanceof Element && !e.target.closest(KEIN_HINTERGRUND);
  let druck = null, vorher = null;
  addEventListener('pointerdown', e => {
    if (e.button || !hintergrund(e)) return;
    /* ein Klick, der nur etwas schließt, soll nicht blitzen */
    if (document.querySelector('.pop.da, .ki.auf, .tafel.da, .z-brief.gross')) return;
    druck = { x: e.clientX, y: e.clientY, t: performance.now(), weit: false };
    vorher = [e.clientX, e.clientY];
  }, true);
  addEventListener('pointermove', e => {
    if (ruhig() || (traege && nurOben())) return;
    const x = e.clientX, y = e.clientY, alt = vorher;
    vorher = [x, y];
    if (druck && Math.hypot(x - druck.x, y - druck.y) > 7) { druck.weit = true; document.body.classList.add('wolkenzug'); }
    if (!alt) return;
    const bx = (x - alt[0]) / H, by = -(y - alt[1]) / H;
    if (Math.abs(bx) + Math.abs(by) < .001 || Math.hypot(bx, by) > .5) return;
    if (document.querySelector('dialog[open]')) return;
    /* wer am Rad oder an einer Karte zieht, verschiebt keine Wolken */
    if (e.buttons && !druck) return;
    stoss(x / H, 1 - y / H, bx, by, !!druck);
    licht = [x / H, 1 - y / H, Math.min(.8, licht[2] + Math.hypot(bx, by) * 4)];
    wecken();
  });
  const los = e => {
    const d = druck; druck = null; document.body.classList.remove('wolkenzug');
    if (d && e.type === 'pointerup' && !d.weit && performance.now() - d.t < 600) blitz(e.clientX, e.clientY);
  };
  addEventListener('pointerup', los); addEventListener('pointercancel', los);
  let uhr;
  addEventListener('resize', () => { clearTimeout(uhr); uhr = setTimeout(groesse, 120); });
  /* Themenwechsel: sofort und im selben Bild wie die Oberfläche. Die Wolken bleiben, nur neu gemischt */
  document.addEventListener('thema', () => {
    hell = istHell() ? 1 : 0;
    if (gl) mischen(fest ?? blitzStaerke(performance.now()));
    wecken();
    /* das nächste Wolkenbild erst danach, damit es nicht im selben Bild mitläuft */
    letztesBild = performance.now() + 60;
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) neuZeichnen(); });
  ruhigAbfrage.addEventListener('change', wecken);

  document.addEventListener('ansicht', e => {
    const vorher = karteZiel;
    karteZiel = e.detail.name === 'reise' ? 1 : 0;
    if (e.detail.erst) karte = karteZiel;
    if (vorher !== karteZiel && gl && W) { if (karteZiel) karte = karteZiel; wolkenFlaeche(); zeichnen(performance.now()); }
    neuZeichnen();
  });

  starten();
  groesse(); wecken();

  /* ================= Schleier ================= */
  /* eine dünne Wolkenschicht: oben und unten haben eine eigene, weiche Kante (0 = Oberkante) */
  const Schleier = (() => {
    const AUS = 1.3, EIN = -.3;
    let lw = null, c, bild, w, h, lauf = 0, kanten = [EIN, AUS], richtung = 'hoch', nachher = null, sicher = 0;
    const probe = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
      const a = (yi & 255) * 256, b = ((yi + 1) & 255) * 256, i = xi & 255, j = (xi + 1) & 255;
      return ((RAUSCH[a + i] * (1 - fx) + RAUSCH[a + j] * fx) * (1 - fy) + (RAUSCH[b + i] * (1 - fx) + RAUSCH[b + j] * fx) * fy) / 255;
    };
    function malen(t) {
      const [oben, unten] = kanten, d = bild.data, hl = istHell(), sek = t / 1000;
      for (let y = 0; y < h; y++) {
        let v = (y + .5) / h; if (richtung === 'runter') v = 1 - v;
        for (let x = 0; x < w; x++) {
          const u = x / h;
          const n = probe(u * 5 + sek * .5, v * 9 + sek * 1.5) * .6 + probe(u * 13 - sek * .7, v * 22 + sek * 3) * .28 + probe(u * 31, v * 48 + sek * 5) * .12;
          const zackig = (n - .5) * .46;
          const a = klemme((unten + zackig - v) / .2 + .5, 0, 1) * klemme((v - oben - zackig) / .2 + .5, 0, 1);
          const k = (y * w + x) * 4, m = klemme((n - .3) * 2.2, 0, 1);
          const g = hl ? 196 + m * 52 : 3 + m * m * 66;
          d[k] = d[k + 1] = d[k + 2] = g;
          d[k + 3] = a * (232 + m * 23);
        }
      }
      c.putImageData(bild, 0, 0);
    }
    function anlegen() {
      if (lw) return;
      lw = document.createElement('canvas'); lw.className = 'schleier'; lw.setAttribute('aria-hidden', 'true');
      w = Math.max(90, Math.round(innerWidth / 8)); h = Math.max(60, Math.round(innerHeight / 8));
      lw.width = w; lw.height = h; c = lw.getContext('2d'); bild = c.createImageData(w, h);
      document.body.append(lw);
    }
    function weg() {
      cancelAnimationFrame(lauf); clearTimeout(sicher); lw?.remove(); lw = null; kanten = [EIN, AUS];
      const f = nachher; nachher = null; f?.();
    }
    /* Kanten von hier nach dort bewegen */
    function fahren(ziel, dauer, fertig) {
      cancelAnimationFrame(lauf);
      const von = kanten.slice(), t0 = performance.now();
      const schritt = jetzt => {
        try {
          const x = klemme((jetzt - t0) / dauer, 0, 1), e = x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
          kanten = [von[0] + (ziel[0] - von[0]) * e, von[1] + (ziel[1] - von[1]) * e];
          malen(jetzt);
          if (x < 1) lauf = requestAnimationFrame(schritt); else fertig();
        } catch (f) { weg(); }
      };
      lauf = requestAnimationFrame(schritt);
    }
    /* Notbremse: der Schleier bleibt nie liegen */
    const absichern = ms => { clearTimeout(sicher); sicher = setTimeout(weg, ms); };
    function eintritt(art) {
      if (ruhig()) return false;
      try {
        richtung = art === 'runter' ? 'runter' : 'hoch';
        anlegen(); kanten = [EIN, AUS]; malen(performance.now()); absichern(2600);
        lw.dataset.art = 'eintritt';
        fahren([EIN, EIN], 1900, weg);
        const skip = () => { if (lw && lw.dataset.art === 'eintritt') weg(); };
        addEventListener('pointerdown', skip, { once: true, capture: true });
        addEventListener('keydown', skip, { once: true, capture: true });
        return true;
      } catch (e) { weg(); return false; }
    }
    /* Seitenwechsel: zuziehen, tauschen, weiterziehen. Jederzeit neu ansetzbar */
    function wechsel(tausch) {
      if (ruhig()) { if (lw) { nachher = null; weg(); } tausch(); return; }
      try {
        const frisch = !lw;
        anlegen(); delete lw.dataset.art;
        if (frisch) kanten = [AUS, AUS];
        nachher = tausch; absichern(1800);
        fahren([EIN, AUS], 330, () => {
          const f = nachher; nachher = null; f?.();
          fahren([EIN, EIN], 420, weg);
        });
      } catch (e) { weg(); tausch(); }
    }
    return { eintritt, wechsel, aktiv: () => !!lw, weg };
  })();

  return {
    blitz, schleier: Schleier,
    /* die Reise-Ansicht meldet, bis wohin der Himmel zu sehen ist (CSS-Pixel von oben) */
    grenze: y => { const vorher = nurOben(); grenzePx = Math.max(0, y); if (gl && W && karteZiel) { if (!vorher) wolkenFlaeche(); zeichnen(performance.now()); } },
    stand: () => ({ modus: gl ? 'webgl' : 'css', webgl2: zwei, stufe, bilder, blitze, energie, hell, karte, grenze: grenzePx, wolkenGroesse: [fw, fh], pause, laeuft, licht: licht[2], stadt: stadt.slice(), stadtBreite, dpr, traege }),
    anhalten: x => { pause = x; },
    /* nur zum Prüfen: Sparstufe festlegen */
    stufe: n => { stufe = n; mittel = 16; schlecht = -1e9; neu = true; groesse(); },
    /* nur zum Prüfen: ein Bild zu einer festen Zeit, auf Wunsch mit stehendem Blitz */
    bild: (t = zeit, b = null) => { zeit = t; fest = b; zeichnen(performance.now()); fest = null; }
  };
})();
