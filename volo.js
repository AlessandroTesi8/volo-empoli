// Volo su Empoli (e su Zurigo e Zugo): un aereo arcade sopra i Photorealistic 3D Tiles di Google, trasmessi da Cesium ion.
// Posizioni in metri (est, nord, alto) dal centro della zona: l'alto è la quota vera, 0 al suolo di Empoli o al lago di Zurigo.
// Il disegno usa un piano tangente che si sposta con chi gioca, così la curvatura terrestre non conta.
const $ = id => document.getElementById(id), q = new URLSearchParams(location.search);
const CEIL = 3500, MACH = 340;
const SEA = -26; // livello del mare rispetto a Empoli
// velocità in m/s; turn e climb: quanto stringe e quanto rallenta in salita; back e high: camera
const CRAFTS = {
  elica: { cruise: 42, fast: 72, slow: 25, turn: 15, bank: 1.02, climb: 14, pull: 1.1, back: 19, high: 5.5, eye: [1.2, 1.35], tail: 5 },
  caccia: { cruise: 100, fast: 355, slow: 60, turn: 40, bank: 1.15, climb: 30, pull: 0.7, back: 25, high: 6.5, eye: [6.2, 1.2], tail: 9 }
};
// zone di volo. home: origine dei metri; kx e ky: metri per grado a quella latitudine, come in data/minimap.py e data/zurigo.py; ground: quota ellissoidica dello zero
// towns: nomi in volo (longitudine, latitudine, quota dell'etichetta), il primo è il centro e i «small» che seguono si vedono solo da vicino
// from: partenze del menu, il punto da raggiungere e la quota; si arriva da est, col sole davanti. places: luoghi da riconoscere e visitare
const ZONES = {
  toscana: {
    label: 'Toscana', title: 'Volo su Empoli', home: [10.94583, 43.71961], kx: 80582.95, ky: 111106.77, ground: 73, limit: 65000, low: SEA, half: 70000, maps: 'mappa/', water: 'mare.json', wet: 'mare', hours: ['16:15', '17:35'], small: 5,
    centers: [['mappa-centro.webp', -1600, 1600]],
    intro: 'Vola sopra Empoli e mezza Toscana: Firenze, Siena, Pisa, il mare di Viareggio, le Apuane e l\'Abetone. La mappa indica i luoghi più vicini: buttati col paracadute e visitali a piedi.',
    towns: [['Empoli', 10.94583, 43.71961], ['Vinci', 10.92728, 43.78755], ['Montelupo', 11.02087, 43.73315], ['Cerreto Guidi', 10.87901, 43.75892, 235], ['Montespertoli', 11.07525, 43.64367, 355], ['Faltognano', 10.95096, 43.79516, 340],
      ['Firenze', 11.2558, 43.7731, 200], ['Fiesole', 11.29307, 43.80667, 400], ['Prato', 11.0982, 43.8803, 200], ['Pistoia', 10.9179, 43.9333, 200], ['Lucca', 10.506, 43.8434, 150], ['Pisa', 10.3966, 43.723, 150],
      ['Viareggio', 10.2465, 43.8685, 120], ['Livorno', 10.3086, 43.5508, 130], ['Siena', 11.3311, 43.3182, 440], ['Volterra', 10.8596, 43.4021, 630], ['San Gimignano', 11.0437, 43.4674, 430], ['Abetone', 10.6645, 44.1445, 1520], ['Alpi Apuane', 10.32411, 44.03446, 1950]],
    from: [['Empoli', 10.94583, 43.71961, 130], ['Firenze', 11.2566, 43.7731, 230], ['Viareggio', 10.2445, 43.8695, 130], ['Pisa', 10.3966, 43.723, 160], ['Siena', 11.3311, 43.3182, 480], ['Lucca', 10.506, 43.8434, 170], ['Livorno', 10.3029, 43.5521, 150], ['San Gimignano', 11.0437, 43.4674, 450], ['Volterra', 10.8596, 43.4021, 640], ['Abetone', 10.6645, 44.1445, 1700], ['Alpi Apuane', 10.32411, 44.03446, 2050]],
    places: [['Piazza Farinata', 10.94583, 43.71961], ['Collegiata', 10.94638, 43.71969], ['Palazzo Pretorio', 10.9462, 43.71934], ['Palazzo Ghibellino', 10.94552, 43.71943], ['Piazza della Vittoria', 10.94914, 43.71992],
      ['Madonna del Pozzo', 10.94908, 43.71946], ['Piazza del Popolo', 10.94769, 43.71868], ['Santo Stefano', 10.94681, 43.71871], ['Largo della Resistenza', 10.9455, 43.71833], ['Porta Pisana', 10.94459, 43.71956],
      ['Museo del Vetro', 10.94769, 43.72075], ['Stazione', 10.94923, 43.71587], ['Piazza Guido Guerra', 10.9476, 43.72232], ['Stadio Castellani', 10.95476, 43.72649], ['Ospedale', 10.93363, 43.72246], ['Serravalle', 10.96081, 43.73181], ['Pontorme', 10.96294, 43.72212], ['Sovigliana', 10.93782, 43.72843],
      ['Castello di Vinci', 10.92728, 43.78755], ['Montelupo', 11.02087, 43.73315], ['Museo della Ceramica', 11.02289, 43.7348],
      ['Villa Medicea', 10.87919, 43.75864], ['Santa Liberata', 10.87327, 43.76033], ['Stabbia', 10.83107, 43.78521], ['Lazzeretto', 10.86064, 43.78316], ['Bassa', 10.87394, 43.72343], ['Gavena', 10.85321, 43.72392],
      ['Montespertoli', 11.07525, 43.64367], ['Castello Sonnino', 11.08143, 43.64591], ['San Pietro in Mercato', 11.07326, 43.63085], ['Castello di Montegufoni', 11.08969, 43.67023], ['Castello di Poppiano', 11.1133, 43.64996],
      ['Montagnana', 11.1046, 43.67274], ['Baccaiano', 11.08454, 43.66448], ['Rocca di Castiglioni', 11.07719, 43.68875], ['Botinaccio', 11.02229, 43.69217], ['Ortimino', 11.02, 43.63489], ['Tresanti', 11.04675, 43.60552], ['Lucardo', 11.11856, 43.60022],
      ['BirrErcole', 10.94812, 43.72256], ['Circolino Santa Maria', 10.92885, 43.71952], ['Circolino Faltognano', 10.94372, 43.79639], ['Leccio di Faltognano', 10.95237, 43.79698], ['Macelleria Panchetti', 11.07786, 43.64383],
      ['Duomo di Firenze', 11.25657, 43.7731], ['Palazzo Vecchio', 11.25614, 43.76914], ['Ponte Vecchio', 11.25316, 43.76803], ['Piazzale Michelangelo', 11.26499, 43.76283], ['Santa Croce', 11.26302, 43.76837], ['Palazzo Pitti', 11.25026, 43.76528], ['Santa Maria Novella', 11.24799, 43.77636], ['Stadio Franchi', 11.28282, 43.78088], ['Certosa del Galluzzo', 11.22119, 43.73156], ['Fiesole', 11.29307, 43.80667],
      ['Torre di Pisa', 10.39663, 43.72302], ['Piazza dei Cavalieri', 10.40009, 43.71946], ['Pisa Centrale', 10.39834, 43.70846], ['Marina di Pisa', 10.27277, 43.67242], ['Pontedera', 10.63549, 43.66345],
      ['Piazza Mazzini, Viareggio', 10.24246, 43.87083], ['Cittadella del Carnevale', 10.24638, 43.893], ['Torre Matilde', 10.25375, 43.86631], ['Torre del Lago Puccini', 10.29122, 43.82806], ['Pontile di Forte dei Marmi', 10.16499, 43.95653], ['Camaiore', 10.30396, 43.93806],
      ['Piazza del Campo', 11.3311, 43.31822], ['Duomo di Siena', 11.32909, 43.31779], ['Monteriggioni', 11.22359, 43.38998], ['Greve in Chianti', 11.31688, 43.58232], ['Certaldo Alto', 11.04289, 43.54889], ['San Gimignano', 11.04373, 43.46738], ['Volterra', 10.85956, 43.40208], ['Castelfiorentino', 10.97125, 43.60561], ['San Miniato', 10.85009, 43.67975], ['Fucecchio', 10.8082, 43.7292],
      ['Torre Guinigi', 10.50699, 43.84372], ["Piazza dell'Anfiteatro", 10.50614, 43.84534], ['Duomo di Pistoia', 10.9179, 43.93333], ["Castello dell'Imperatore", 11.09819, 43.87893], ['Montecatini Alto', 10.78948, 43.89643], ['Collodi', 10.65324, 43.90028], ['Ponte del Diavolo', 10.55163, 43.98565], ['Barga', 10.48426, 44.07392],
      ['Fortezza Vecchia', 10.30286, 43.55207], ['Terrazza Mascagni', 10.29998, 43.53453],
      ['Abetone', 10.66446, 44.1445], ['Monte Cimone', 10.69888, 44.19377], ['Corno alle Scale', 10.83019, 44.11954], ['Pania della Croce', 10.32411, 44.03446], ['Monte Serra', 10.55342, 43.75104], ['Monte Falterona', 11.69664, 43.87362], ['Croce del Pratomagno', 11.64676, 43.65492], ['Mugello, autodromo', 11.37236, 43.99938], ['Lago di Bilancino', 11.25143, 43.98273]]
  },
  svizzera: {
    label: 'Zurigo e Zugo', title: 'Volo su Zurigo e Zugo', home: [8.6, 47.33], kx: 75586.45, ky: 111177.28, ground: 453, limit: 45000, low: -110, half: 52500, maps: 'zurigo/', water: 'zurigo/laghi.json', wet: 'lago', hours: ['16:30', '18:00'], small: 5,
    centers: [['zurigo/centro-zurigo.webp', -6007, 6236], ['zurigo/centro-zugo.webp', -7987, -16188]],
    intro: 'Vola sopra i cantoni di Zurigo e Zugo: i laghi, l\'Uetliberg, lo Zugerberg, Winterthur, il Rigi e le cascate del Reno. La mappa indica i luoghi più vicini: buttati col paracadute e visitali a piedi.',
    towns: [['Zurigo', 8.5417, 47.3717, 160], ['Baar', 8.52287, 47.19517, 150], ['Cham', 8.45748, 47.17827, 130], ['Rotkreuz', 8.43067, 47.14163, 150], ['Horgen', 8.59689, 47.26146, 130], ['Küsnacht', 8.58056, 47.31912, 130],
      ['Zugo', 8.51515, 47.16611, 140], ['Winterthur', 8.7287, 47.49898, 160], ['Uster', 8.7179, 47.34548, 180], ['Rapperswil', 8.81578, 47.22732, 130], ['Uetliberg', 8.49125, 47.34955, 580], ['Aeroporto', 8.5623, 47.4504, 150], ['Rigi', 8.48456, 47.05521, 1480], ['Lucerna', 8.30771, 47.05183, 150], ['Einsiedeln', 8.75234, 47.12678, 600], ['Cascate del Reno', 8.61487, 47.67836, 120]],
    from: [['Zurigo', 8.5417, 47.3717, 170], ['Zugo', 8.51515, 47.16611, 250], ['Winterthur', 8.7287, 47.49898, 200], ['Aeroporto di Zurigo', 8.5623, 47.4504, 200], ['Uetliberg', 8.49125, 47.34955, 600], ['Rapperswil', 8.81578, 47.22732, 150], ['Rigi', 8.48456, 47.05521, 1560], ['Lucerna', 8.30771, 47.05183, 190], ['Cascate del Reno', 8.61487, 47.67836, 200]],
    places: [['Grossmünster', 8.54391, 47.37012], ['Fraumünster', 8.5412, 47.36972], ['Stazione centrale di Zurigo', 8.53936, 47.3781], ['ETH', 8.54781, 47.37643], ['Paradeplatz', 8.53883, 47.36966], ['Lindenhof', 8.54083, 47.37305], ['Opera di Zurigo', 8.54685, 47.36495], ['Bürkliplatz', 8.54135, 47.36647],
      ['Museo nazionale', 8.5407, 47.37924], ['Kunsthaus', 8.54798, 47.37022], ['Europaallee', 8.53371, 47.37862], ['Stadelhofen', 8.54839, 47.36656], ['Stazione Enge', 8.53145, 47.3644], ['Prime Tower', 8.51727, 47.38609], ['Technopark', 8.51591, 47.38984], ['Stadio Letzigrund', 8.50374, 47.38282], ['Zoo di Zurigo', 8.5776, 47.38691],
      ['Giardino cinese', 8.55291, 47.35437], ['Rote Fabrik', 8.53647, 47.34328], ['Uetliberg', 8.49125, 47.34955], ['Hallenstadion', 8.55169, 47.41143], ['Aeroporto di Zurigo', 8.5623, 47.4504],
      ['Dietikon', 8.40518, 47.40479], ['Bülach', 8.53655, 47.52377], ['Castello di Regensberg', 8.43831, 47.48309], ['Aerodromo di Dübendorf', 8.6378, 47.40083], ['Castello di Uster', 8.7179, 47.34548], ['Castello di Greifensee', 8.67561, 47.36505], ['Pfäffikon', 8.78198, 47.36558], ['Bachtel', 8.88636, 47.29488],
      ['Winterthur', 8.7287, 47.49898], ['Technorama', 8.76441, 47.51394], ['Castello di Kyburg', 8.74372, 47.45833], ['Abbazia di Rheinau', 8.60693, 47.64256], ['Cascate del Reno', 8.61487, 47.67836], ['Munot, Sciaffusa', 8.63989, 47.69689],
      ['Thalwil', 8.56484, 47.29601], ['Horgen', 8.59689, 47.26146], ['Wädenswil', 8.67519, 47.2293], ['Küsnacht', 8.58056, 47.31912], ['Meilen', 8.6442, 47.26965], ['Castello di Rapperswil', 8.81578, 47.22732], ['Affoltern am Albis', 8.4468, 47.27617], ['Passo Albis', 8.52114, 47.27601],
      ['Zytturm', 8.51515, 47.16611], ['Landsgemeindeplatz', 8.51485, 47.16697], ['Stazione di Zugo', 8.51513, 47.17378], ['Bossard Arena', 8.50767, 47.17685], ['Zugerberg', 8.53378, 47.14376], ['Baar', 8.52287, 47.19517], ['Grotte Höllgrotten', 8.55789, 47.18892],
      ['Castello St. Andreas, Cham', 8.46633, 47.17872], ['Cham', 8.45748, 47.17827], ['Rotkreuz', 8.43067, 47.14163], ['Steinhausen', 8.47825, 47.19447], ['Hünenberg', 8.42596, 47.17518], ['Menzingen', 8.58993, 47.17829], ['Unterägeri', 8.58448, 47.13741], ['Oberägeri', 8.61327, 47.13474], ['Walchwil', 8.51685, 47.0987], ['Castello di Buonas', 8.47044, 47.14053],
      ['Abbazia di Einsiedeln', 8.75234, 47.12678], ['Ponte della Cappella, Lucerna', 8.30771, 47.05183], ['Stazione di Lucerna', 8.31113, 47.04958], ['Rigi Kulm', 8.48456, 47.05521]]
  }
};
const FROM = Object.values(ZONES).flatMap(zone => zone.from.map(([name, ...at]) => ({ name, at, zone }))), pick = n => FROM.find(f => f.name.toLowerCase() === n?.toLowerCase());
// partenza: Empoli, quella del menu o quella nell'indirizzo (?da=Zugo)
const EMPOLI = FROM[0], START = [10.9515, 43.7118, 130], EVENING = [10.9563, 43.7168, 120]; // al tramonto si parte da est, verso il sole
let from = pick(q.get('da')) || EMPOLI, zone = from.zone;
// codice del sito su GoatCounter (la parte prima di .goatcounter.com); vuoto = nessun conteggio
const STATS = 'aletesi8';
const COARSE = matchMedia('(pointer: coarse)').matches, LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const clamp = (x, a, b) => Math.min(Math.max(x, a), b), ease = (r, dt) => 1 - Math.exp(-r * dt);
const say = (title, text) => { $('title').textContent = title; $('text').textContent = text; $('panel').hidden = false; };
let kind = 'elica';
try { if (localStorage.getItem('volo-aereo') === 'caccia') kind = 'caccia'; } catch { }
let craft = CRAFTS[kind];

const read = f => fetch(f, { cache: 'no-store' }).then(r => r.ok ? r.text() : '', () => '').then(t => t.match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/)?.[0]);
const demo = LOCAL && q.has('prova'), token = demo ? null : await read('token.txt') || (LOCAL ? await read('../centro/token.txt') : null);
document.body.classList.toggle('touch', COARSE);
$('tips').hidden = !COARSE;
if (!window.Cesium) say('Serve internet', 'Non riesco a caricare Cesium: la città arriva in diretta dalla rete.');
else if (!token && !demo) $('text').innerHTML = 'Manca il token di Cesium ion. Creane uno gratuito su <a href="https://ion.cesium.com/tokens" target="_blank" rel="noopener">ion.cesium.com</a> e incollalo in token.txt, nella cartella del gioco.' + (LOCAL ? '\nOppure <a href="?prova">gioca in prova senza account</a> (fino al 1° febbraio 2027).' : '');
else init().catch(e => {
  console.error(e);
  say('La città non si è caricata', e.statusCode === 401 ? 'Cesium ion non riconosce il token.' : e.statusCode === 429 ? 'Hai finito i caricamenti gratuiti di questo mese.' : `Errore: ${e.message || e.statusCode || e}`);
});

// conteggio anonimo delle visite: count.js registra l'apertura, track() gli eventi; in locale non conta nulla
if (STATS && !LOCAL) {
  const js = document.createElement('script');
  js.async = true; js.src = 'https://gc.zgo.at/count.js'; js.dataset.goatcounter = `https://${STATS}.goatcounter.com/count`;
  document.head.append(js);
  $('src').textContent += '. Visite contate in forma anonima con GoatCounter.';
}
const track = name => { if (!LOCAL) window.goatcounter?.count?.({ path: name, title: name, event: true }); };

async function init() {
  const C = Cesium, V = C.Cartesian3;
  if (token) C.Ion.defaultAccessToken = token;
  const viewer = new C.Viewer('map', {
    globe: false, skyBox: false, skyAtmosphere: new C.SkyAtmosphere(), baseLayerPicker: false, geocoder: false, homeButton: false, sceneModePicker: false, navigationHelpButton: false,
    animation: false, timeline: false, fullscreenButton: false, infoBox: false, selectionIndicator: false
  });
  const { scene, camera } = viewer;
  scene.backgroundColor = C.Color.fromCssColorString('#8fb8de');
  scene.screenSpaceCameraController.enableInputs = false;
  scene.sun = new C.Sun();
  viewer.clock.shouldAnimate = false;
  const enu = new C.Matrix4(), lonlat = (x, y, a = zone) => [a.home[0] + x / a.kx, a.home[1] + y / a.ky];
  // il piano tangente segue chi gioca: si rifà a ogni fotogramma
  function anchor(p) {
    C.Transforms.eastNorthUpToFixedFrame(V.fromDegrees(...lonlat(p.x, p.y), zone.ground), undefined, enu);
    C.Matrix4.multiplyByTranslation(enu, new V(-p.x, -p.y, 0), enu);
  }
  anchor(V.ZERO);
  const world = (p, out) => C.Matrix4.multiplyByPoint(enu, p, out || new V()), dir = (v, out) => C.Matrix4.multiplyByPointAsVector(enu, v, out || new V());
  const local = (lon, lat, h) => new V((lon - zone.home[0]) * zone.kx, (lat - zone.home[1]) * zone.ky, h);

  const tiles = await C.createGooglePhotorealistic3DTileset({ onlyUsingWithGoogleGeocoder: true }, { showCreditsOnScreen: true, maximumScreenSpaceError: 16, enableCollision: false, cacheBytes: (COARSE ? 256 : 1536) * 2 ** 20, maximumCacheOverflowBytes: (COARSE ? 192 : 1024) * 2 ** 20 });
  scene.primitives.add(tiles);
  // ---- acqua: specchi con la loro quota. Google al largo mostra il fondale, quindi il mare si disegna a parte; i laghi si vedono già bene ----
  async function flood(a) {
    if (a.waters) return;
    a.waters = [];
    const got = await fetch(a.water).then(r => r.ok ? r.json() : [], () => []);
    a.waters = got.map(w => w.rings ? w : { z: SEA, rings: w }).map(w => { const xs = w.rings[0].map(p => p[0]), ys = w.rings[0].map(p => p[1]); return { ...w, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }; });
    if (a !== ZONES.toscana || !got.length) return;
    const ring = b => b.map(([x, y]) => V.fromDegrees(...lonlat(x, y, a)));
    a.surface = scene.primitives.add(new C.Primitive({
      asynchronous: true, shadows: C.ShadowMode.DISABLED, show: zone === a,
      geometryInstances: got.map(([b, ...holes]) => new C.GeometryInstance({ geometry: new C.PolygonGeometry({ polygonHierarchy: new C.PolygonHierarchy(ring(b), holes.map(h => new C.PolygonHierarchy(ring(h)))), height: a.ground + SEA, granularity: C.Math.toRadians(0.03), vertexFormat: C.EllipsoidSurfaceAppearance.VERTEX_FORMAT }) })),
      appearance: new C.EllipsoidSurfaceAppearance({ aboveGround: true, translucent: false, material: new C.Material({ fabric: { type: 'Water', uniforms: { normalMap: C.buildModuleUrl('Assets/Textures/waterNormals.jpg'), baseWaterColor: C.Color.fromCssColorString('#2f6273'), blendColor: C.Color.fromCssColorString('#2f6273'), frequency: 9000, animationSpeed: 0.02, amplitude: 4, specularIntensity: 0.4 } } }) })
    }));
  }
  // quota dell'acqua in un punto, null all'asciutto
  function pool(x, y) {
    for (const { z, rings, box } of zone.waters) {
      if (x < box[0] || y < box[1] || x > box[2] || y > box[3]) continue;
      let odd = false;
      for (const b of rings) for (let i = 0, j = b.length - 1; i < b.length; j = i++) if ((b[j][1] > y) !== (b[i][1] > y) && x < b[j][0] + (b[i][0] - b[j][0]) * (y - b[j][1]) / (b[i][1] - b[j][1])) odd = !odd;
      if (odd) return z;
    }
    return null;
  }
  const sea = (x, y) => pool(x, y) !== null;
  await flood(zone);
  // ---- luce: ora del giorno, ombre, raggi di sole ----
  const keep = { get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
  const mood = { dusk: keep.get('volo-ora', 'tramonto') === 'tramonto', high: keep.get('volo-effetti', COARSE ? 'leggeri' : 'alti') === 'alti' };
  const sunDir = new C.Cartesian3(), sunUv = new C.Cartesian2(), hit = new C.Cartesian2();
  let glare = 0;
  const jet = { at: new C.Cartesian4(), f: new V(0, 0, 1), l: new V(1, 0, 0), sun: new V(0, 1, 0) };
  // raggi: si somma il cielo libero lungo la linea verso il sole; case e aereo fanno da maschera
  const rays = scene.postProcessStages.add(new C.PostProcessStage({
    fragmentShader: `
      uniform sampler2D colorTexture; uniform sampler2D depthTexture;
      uniform vec2 sun; uniform float power; uniform float dusk; uniform float aspect; uniform float full;
      uniform vec4 jet; uniform vec3 jetF; uniform vec3 jetL; uniform vec3 toSun; uniform float prop;
      in vec2 v_textureCoordinates;
      float sky(vec2 p) { return step(0.99999, czm_unpackDepth(texture(depthTexture, p))); }
      // ombra del caccia: da ogni punto della scena si risale verso il sole e si guarda se si incontra la sagoma
      float shade(vec2 uv) {
        vec4 e = czm_windowToEyeCoordinates(gl_FragCoord.xy, czm_unpackDepth(texture(depthTexture, uv)));
        vec3 p = e.xyz / e.w, up = normalize(cross(jetF, jetL)), c = jet.xyz;
        float facing = dot(toSun, up);
        if (abs(facing) < 0.08) return 0.0;
        float t = dot(c - p, up) / facing;
        if (t < 6.0 || t > 900.0) return 0.0;
        vec3 q = p + toSun * t - c;
        float x = abs(dot(q, jetL)), z = dot(q, jetF), b = 0.25 + t * 0.012;
        float body = max(x - 1.25 * smoothstep(9.0, 3.0, z), abs(z - 0.7) - 8.0);
        float wing = max(max((z - 2.4) * 0.55 + (x - 0.9) * 0.83, -5.3 - z), x - 5.5);
        float fore = max(max((z - 5.0) * 0.8 + (x - 0.55) * 0.6, 3.5 - z), x - 2.0);
        if (prop > 0.5) {
          body = max(x - 0.6, abs(z + 0.7) - 3.7);
          wing = max(abs(z - 0.4) - 0.75, x - 4.9);
          fore = max(abs(z + 3.7) - 0.45, x - 1.65);
        }
        return (1.0 - smoothstep(-b, b, min(min(body, wing), fore))) * mix(0.62, 0.3, clamp(t / 700.0, 0.0, 1.0));
      }
      void main() {
        vec2 uv = v_textureCoordinates;
        vec4 c = texture(colorTexture, uv);
        float open = sky(uv);
        vec3 col = c.rgb;
        if (jet.w > 0.5 && open < 0.5) col *= 1.0 - shade(uv);
        // al tramonto la foto diurna della città si scalda e si abbassa
        vec3 warm = col * vec3(0.98, 0.76, 0.58);
        col = mix(col, mix(warm, vec3(dot(warm, vec3(0.3, 0.6, 0.1))) * vec3(0.9, 0.85, 1.0), 0.15), dusk * (1.0 - open));
        if (power > 0.003) {
          float jitter = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
          vec2 stepv = (sun - uv) / 32.0;
          float sum = 0.0, w = 1.0, total = 0.0;
          // effetti leggeri: solo il bagliore, senza cercare gli ostacoli lungo il raggio
          if (full < 0.5) { sum = 0.2; total = 1.0; }
          else for (int i = 0; i < 32; i++) {
            vec2 p = uv + stepv * (float(i) + jitter);
            vec2 d = (p - sun) * vec2(aspect, 1.0);
            float inside = step(0.0, p.x) * step(p.x, 1.0) * step(0.0, p.y) * step(p.y, 1.0);
            sum += mix(1.0, sky(clamp(p, 0.0, 1.0)), inside) * exp(-dot(d, d) * 26.0) * w;
            total += w; w *= 0.985;
          }
          vec2 e = (uv - sun) * vec2(aspect, 1.0);
          float near = exp(-dot(e, e) * 1.6);
          float r = sum / total * exp(-dot(e, e) * 0.9) * mix(2.6, 0.45, open);
          float disc = length(e);
          col += open * vec3(1.0, 0.9, 0.7) * (smoothstep(0.03, 0.022, disc) + 0.35 * exp(-disc * 14.0)) * power;
          // cielo del tramonto: arancio intorno al sole, senza bruciarsi
          col = mix(col, vec3(1.0, 0.62, 0.32) * (0.75 + 0.35 * near), dusk * open * near * 0.75);
          col += r * power * mix(vec3(1.0, 0.95, 0.82), vec3(1.0, 0.66, 0.34), dusk) * (1.0 - 0.5 * col);
        }
        out_FragColor = vec4(col, c.a);
      }`,
    uniforms: { full: () => mood.high ? 1 : 0, prop: () => kind === 'elica' ? 1 : 0, jet: () => jet.at, jetF: () => jet.f, jetL: () => jet.l, toSun: () => jet.sun, sun: () => sunUv, power: () => glare, dusk: () => mood.dusk ? 1 : 0, aspect: () => scene.canvas.clientWidth / scene.canvas.clientHeight }
  }));
  function light() {
    viewer.clock.currentTime = C.JulianDate.fromIso8601(`2026-06-21T${zone.hours[+mood.dusk]}:00Z`);
    viewer.shadows = mood.high;
    Object.assign(viewer.shadowMap, { size: 2048, softShadows: true, maximumDistance: 900, darkness: 0.45 });
    tiles.shadows = mood.high ? C.ShadowMode.RECEIVE_ONLY : C.ShadowMode.DISABLED;
    rays.enabled = mood.high || mood.dusk;
    $('o-plane').textContent = `Aereo: ${kind}`;
    $('o-time').textContent = `Ora: ${mood.dusk ? 'tramonto' : 'giorno'}`;
    $('o-fx').textContent = `Effetti: ${mood.high ? 'alti' : 'leggeri'}`;
  }
  const flip = k => { mood[k] = !mood[k]; keep.set('volo-ora', mood.dusk ? 'tramonto' : 'giorno'); keep.set('volo-effetti', mood.high ? 'alti' : 'leggeri'); light(); };
  // cosa si vede in volo: chiave, etichetta, acceso sul telefono; sul PC parte tutto acceso
  const PARTS = [['mappa', 'Mappa', 1], ['nome', 'Nome del luogo', 1], ['lista', 'Luoghi vicini', 0], ['strumenti', 'Velocità e altezza', 0], ['paesi', 'Nomi dei paesi', 0], ...(COARSE ? [['rallenta', 'Tasto Rallenta', 0], ['vista', 'Tasto Vista', 0]] : [])];
  let shown = {};
  try { shown = JSON.parse(keep.get('volo-mostra', '{}')) || {}; } catch { }
  for (const [key, label, phone] of PARTS) {
    const b = document.createElement('button'), set = v => { shown[key] = v; b.setAttribute('aria-pressed', v); document.body.classList.toggle(`no-${key}`, !v); };
    b.textContent = label;
    set(shown[key] ?? (!COARSE || !!phone));
    b.onclick = () => { set(!shown[key]); keep.set('volo-mostra', JSON.stringify(shown)); };
    $('show-list').append(b);
  }
  $('o-time').onclick = () => flip('dusk');
  $('o-plane').onclick = () => {
    kind = kind === 'elica' ? 'caccia' : 'elica';
    craft = CRAFTS[kind];
    keep.set('volo-aereo', kind);
    const seen = plane.show;
    plane.show = false;
    plane = kind === 'caccia' ? jetModel : propModel;
    plane.show = seen;
    if (s.mode === 'menu') $('text').textContent = intro();
    light();
  };
  $('o-fx').onclick = () => flip('high');
  function aimSun() {
    glare = 0;
    jet.at.w = 0;
    if (!mood.high && !mood.dusk) return;
    V.normalize(scene.context.uniformState.sunPositionWC, sunDir);
    if (mood.high && (s.mode === 'fly' || s.mode === 'lift' || (s.mode === 'pause' && s.was === 'fly'))) {
      // tutto in coordinate della camera, come la profondità letta dallo shader
      const m = camera.viewMatrix, eye = (v, out) => C.Matrix4.multiplyByPointAsVector(m, v, out), p = C.Matrix4.multiplyByPoint(m, world(s.p), new V());
      C.Cartesian4.fromElements(p.x, p.y, p.z, 1, jet.at);
      eye(dir(s.f), jet.f); eye(dir(V.cross(s.u, s.f, new V())), jet.l); eye(sunDir, jet.sun);
    }
    const front = V.dot(sunDir, camera.directionWC);
    if (front < 0.15) return;
    const pt = scene.cartesianToCanvasCoordinates(V.add(camera.positionWC, V.multiplyByScalar(sunDir, 1e6, new V()), new V()), hit);
    if (!pt) return;
    sunUv.x = pt.x / scene.canvas.clientWidth; sunUv.y = 1 - pt.y / scene.canvas.clientHeight;
    glare = clamp((front - 0.15) / 0.5, 0, 1) * (mood.dusk ? 0.95 : 0.5);
  }

  const load = url => C.Model.fromGltfAsync({ url, scene }).then(m => scene.primitives.add(m));
  const [jetModel, propModel, fire, body, sail, cone] = await Promise.all(['aereo.glb', 'elica.glb', 'fiamma.glb', 'pilota.glb', 'vela.glb', 'vapore.glb'].map(load));
  cone.shadows = fire.shadows = C.ShadowMode.DISABLED;
  cone.show = jetModel.show = propModel.show = false;
  let plane = kind === 'caccia' ? jetModel : propModel;
  let places, towns;
  // cambia zona: luoghi, nomi, acqua, luce e titolo
  function enter() {
    for (const t of towns || []) t.el.hidden = true;
    if (ZONES.toscana.surface) ZONES.toscana.surface.show = zone === ZONES.toscana;
    places = zone.places.map(([name, lon, lat]) => ({ name, p: local(lon, lat, 0) }));
    towns = zone.shown ??= zone.towns.map(([name, lon, lat, h = 140], i) => {
      const el = document.createElement('div');
      el.className = 'town';
      $('hud').append(el);
      return { name, el, small: i > 0 && i <= zone.small, p: local(lon, lat, h), w: V.fromDegrees(lon, lat, zone.ground + h) };
    });
    light();
    flood(zone);
  }
  const aimed = () => from === EMPOLI ? V.ZERO : local(...from.at), origin = () => from === EMPOLI ? local(...(mood.dusk ? EVENING : START)) : V.add(aimed(), new V(1100, -250, 0), new V());
  for (const a of Object.values(ZONES)) {
    const g = document.createElement('optgroup');
    g.label = a.label;
    g.append(...a.from.map(f => new Option(f[0])));
    $('o-from').append(g);
  }
  function choose(n) {
    from = pick(n) || EMPOLI;
    $('o-from').value = from.name;
    if (zone !== from.zone) { zone = from.zone; enter(); }
    if (s.mode === 'menu') { $('title').textContent = zone.title; $('text').textContent = intro(); }
  }
  $('o-from').value = from.name;
  $('o-from').onchange = e => choose(e.target.value);
  enter();
  const start = origin();
  const inside = (x, y) => Math.hypot(x, y) < zone.limit;
  // matrice del modello da avanti e alto (assi Cesium: x avanti, y sinistra, z alto)
  function pose(p, f, up, s = 1, out = new C.Matrix4()) {
    const l = V.normalize(V.cross(up, f, new V()), new V()), u = V.cross(f, l, new V());
    const m = C.Matrix4.fromArray([f.x * s, f.y * s, f.z * s, 0, l.x * s, l.y * s, l.z * s, 0, u.x * s, u.y * s, u.z * s, 0, p.x, p.y, p.z, 1]);
    return C.Matrix4.multiply(enu, m, out);
  }

  const s = { p: V.clone(start), yaw: 0, pitch: 0, roll: 0, v: craft.cruise, mode: 'menu', crashes: 0, wait: 0, view: 0, invert: false, burn: 0, f: new V(0, 1, 0), u: new V(0, 0, 1) };
  const keys = new Set(), cam = { p: null, up: new V(0, 0, 1) };
  const heading = (a, b) => Math.atan2(b.x - a.x, b.y - a.y);
  function place(p, yaw) {
    V.clone(p, s.p);
    Object.assign(s, { yaw, pitch: 0, roll: 0, v: craft.cruise, safe: 1.5 });
    cam.p = null;
    clearSmoke();
  }

  // scie: fumo tricolore dai motori, vortici bianchi dalle estremità alari; sfumano verso la coda
  const lines = scene.primitives.add(new C.PolylineCollection());
  const fading = (color, alpha) => new C.Material({ translucent: true, fabric: { uniforms: { color: C.Color.fromCssColorString(color).withAlpha(alpha) }, source: `
    czm_material czm_getMaterial(czm_materialInput m) { czm_material o = czm_getDefaultMaterial(m); float e = 1.0 - pow(abs(m.st.t * 2.0 - 1.0), 2.0);
    o.diffuse = color.rgb; o.emission = color.rgb * 0.35; o.alpha = color.a * e * smoothstep(0.0, 0.6, m.st.s); return o; }` } });
  const wake = (side, back, color, width, alpha, max) => ({ side, back, max, pts: [], line: lines.add({ width, show: false, positions: [new V(), new V(1)], material: fading(color, alpha) }) });
  const smoke = ['#1fa04b', '#ffffff', '#d3282f'].map((c, i) => wake((i - 1) * 1.6, 9, c, 8, 0.8, 90)), tips = [-1, 1].map(k => wake(k * 5.45, 5, '#ffffff', 5, 0.7, 34));
  const rope = lines.add({ width: 3, show: false, positions: [new V(), new V(1)], material: C.Material.fromType('Color', { color: C.Color.fromCssColorString('#222222') }) });
  let puff = 0;
  function clearSmoke() { for (const k of [...smoke, ...tips]) { k.pts = []; k.line.show = false; } }
  function trail(dt, gas, pull) {
    const drop = (puff += dt) >= 0.05, left = V.cross(s.u, s.f, new V());
    if (drop) puff = 0;
    for (const k of [...smoke, ...tips]) {
      if (k.max > 50) k.back = craft.tail;
      const on = k.max > 50 ? gas : kind === 'caccia' && pull > 0.35, p = world(new V(s.p.x - s.f.x * k.back + left.x * k.side, s.p.y - s.f.y * k.back + left.y * k.side, s.p.z - s.f.z * k.back + left.z * k.side));
      if (drop) {
        if (on) k.pts.push(p);
        if (k.pts.length > k.max || !on) k.pts.shift();
      }
      k.line.show = k.pts.length > 1;
      // l'ultimo punto resta attaccato all'aereo a ogni fotogramma
      if (k.line.show) k.line.positions = on ? [...k.pts, p] : k.pts;
      if (k.max < 50) k.line.material.uniforms.color.alpha += (clamp(pull, 0, 1) * 0.75 - k.line.material.uniforms.color.alpha) * ease(5, dt);
    }
  }

  // bagliore dei motori: due aloni sempre rivolti alla camera
  const halo = document.createElement('canvas');
  halo.width = halo.height = 128;
  const hc = halo.getContext('2d'), hg = hc.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [t, c] of [[0, '#fff3d8ff'], [0.12, '#ffc06ad0'], [0.4, '#ff7a2a50'], [1, '#ff5a1000']]) hg.addColorStop(t, c);
  hc.fillStyle = hg; hc.fillRect(0, 0, 128, 128);
  const glows = scene.primitives.add(new C.BillboardCollection({ scene, blendOption: C.BlendOption.TRANSLUCENT })), engines = [-0.55, 0.55].map(side => ({ side, b: glows.add({ image: halo, sizeInMeters: true, show: false, width: 4, height: 4 }) }));
  function jets(on) {
    on = on && kind === 'caccia';
    fire.show = on;
    if (on) fire.modelMatrix = pose(s.p, s.f, s.u);
    const left = V.cross(s.u, s.f, new V());
    for (const { side, b } of engines) {
      b.show = on;
      if (!on) continue;
      b.position = world(new V(s.p.x - s.f.x * 7.9 + left.x * side, s.p.y - s.f.y * 7.9 + left.y * side, s.p.z - s.f.z * 7.9 + left.z * side));
      b.width = b.height = 2.2 + s.burn * 3.6 + Math.random() * 0.3;
      b.color = C.Color.WHITE.withAlpha(0.35 + s.burn * 0.55);
    }
    // il vapore si forma avvicinandosi al muro del suono e si stacca subito dopo
    const near = s.mode === 'fly' && !s.view ? clamp((s.v - 285) / 35, 0, 1) * clamp((MACH + 9 - s.v) / 8, 0, 1) : 0;
    cone.show = near > 0.01;
    if (cone.show) {
      cone.modelMatrix = pose(s.p, s.f, s.u, 0.85 + near * 0.15 + Math.random() * 0.03);
      cone.color = C.Color.WHITE.withAlpha(near * (0.8 + Math.random() * 0.15));
    }
  }

  // audio: motori, avvisi, botto
  let audio = null, muted = false;
  function sound() {
    if (audio) return void audio.ctx.resume();
    const ctx = new AudioContext(), out = ctx.createGain(), low = ctx.createBiquadFilter(), eng = ctx.createGain(), whine = ctx.createGain(), a = ctx.createOscillator(), b = ctx.createBufferSource();
    // rombo: rumore filtrato in ciclo; sibilo della turbina: una nota sottile che segue la velocità
    b.buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = b.buffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    b.loop = true; whine.gain.value = 0.05;
    a.type = 'sine'; low.type = 'lowpass'; low.frequency.value = 420; eng.gain.value = 0; out.gain.value = muted ? 0 : 0.5;
    a.connect(whine); whine.connect(eng); b.connect(low); low.connect(eng); eng.connect(out); out.connect(ctx.destination); a.start(); b.start();
    const saw = ctx.createOscillator(), sq = ctx.createOscillator(), soft = ctx.createBiquadFilter(), prop = ctx.createGain();
    saw.type = 'sawtooth'; sq.type = 'square'; soft.type = 'lowpass'; soft.frequency.value = 420; prop.gain.value = 0;
    saw.connect(soft); sq.connect(soft); soft.connect(prop); prop.connect(out); saw.start(); sq.start();
    audio = { ctx, out, low, eng, a, b, saw, sq, prop };
  }
  function ding(fs, len = 0.35) {
    if (!audio) return;
    fs.forEach((f, i) => {
      const t = audio.ctx.currentTime + i * 0.09, o = audio.ctx.createOscillator(), g = audio.ctx.createGain();
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g); g.connect(audio.out); o.start(t); o.stop(t + len);
    });
  }
  function boom() {
    if (!audio) return;
    const n = audio.ctx.sampleRate, buf = audio.ctx.createBuffer(1, n, n), d = buf.getChannelData(0), src = audio.ctx.createBufferSource(), f = audio.ctx.createBiquadFilter();
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-5 * i / n);
    f.type = 'lowpass'; f.frequency.value = 500; src.buffer = buf; src.connect(f); f.connect(audio.out); src.start();
  }

  let noteT = 0;
  const note = (t, ms = 1500) => { $('note').textContent = t; $('note').classList.add('on'); clearTimeout(noteT); noteT = setTimeout(() => $('note').classList.remove('on'), ms); };
  function begin() {
    track(`volo-${kind}`);
    sound();
    keys.clear();
    Object.assign(s, { crashes: 0, wait: 0, mode: 'fly' });
    if (from !== EMPOLI) track(`parti-${from.name}`);
    place(origin(), heading(origin(), aimed()));
    ground.clear(); ground.last = undefined; agl = 130;
    man.swim = false;
    $('panel').hidden = true;
    $('hud').hidden = false;
    ghost = null;
    body.show = sail.show = rope.show = false;
    plane.show = true;
    detail();
    document.activeElement?.blur();
    note('Buon volo!');
  }
  const active = () => ['fly', 'air', 'walk', 'lift'].includes(s.mode);
  const buttons = (a, fa, b, fb) => { $('opts').hidden = $('show').hidden = false; $('from').hidden = s.mode !== 'menu'; $('main').textContent = a; $('main').onclick = fa; $('other').hidden = !b; $('other').textContent = b || ''; $('other').onclick = fb; $('buttons').hidden = false; $('main').focus(); };
  const menu = () => buttons('Vola', begin);
  function pause() {
    if (!active()) return;
    s.was = s.mode;
    s.mode = 'pause';
    say('Pausa', '');
    buttons('Riprendi', resume, 'Menu', () => { s.mode = 'menu'; $('hud').hidden = true; say(zone.title, intro()); menu(); });
  }
  function resume() { keys.clear(); s.mode = s.was; $('panel').hidden = true; document.activeElement?.blur(); }
  const intro = () => zone.intro;
  function crash() {
    s.crashes++;
    s.mode = 'crash';
    s.wait = 1.6;
    boom();
    $('flash').classList.add('on');
    setTimeout(() => $('flash').classList.remove('on'), 60);
    note('Schianto!');
    plane.show = false;
  }
  function respawn() {
    // si riparte sopra il punto dello schianto
    place(new V(s.p.x, s.p.y, Math.min(s.p.z + (s.p.z > 250 ? 450 : 160), CEIL)), s.yaw); // in montagna più in alto
    plane.show = true;
    s.mode = 'fly';
  }

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (active() && (e.code.startsWith('Arrow') || e.code === 'Space')) e.preventDefault();
    keys.add(e.code);
    if (e.repeat) return;
    if (e.code === 'KeyC') view();
    if (e.code === 'KeyB') act();
    if (e.code === 'KeyT') { flip('dusk'); if (active()) note(mood.dusk ? 'Tramonto' : 'Giorno'); }
    if (e.code === 'KeyI') { s.invert = !s.invert; note(s.invert ? 'Comandi invertiti: ↓ sale' : 'Comandi normali: ↑ sale'); }
    if (e.code === 'KeyM') { muted = !muted; if (audio) audio.out.gain.value = muted ? 0 : 0.5; note(muted ? 'Audio spento' : 'Audio acceso'); }
    if (e.code === 'Escape' || e.code === 'KeyP') s.mode === 'pause' ? resume() : pause();
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => { keys.clear(); pause(); });

  const carto = new C.Cartographic();
  // quota della superficie in un punto; in mare conta l'acqua, non il fondale. null se lì non è ancora caricata
  function top(x, y) {
    const [lon, lat] = lonlat(x, y), h = tiles.getHeight(C.Cartographic.fromDegrees(lon, lat, 0, carto), scene), z = h === undefined ? null : h - zone.ground;
    // nei laghi conta la superficie di Google, se è già caricata
    if (z === null || (zone.surface && z < SEA)) { const w = pool(x, y); if (w !== null) return w; }
    return z !== null && z < zone.low - 40 ? null : z; // più giù del mare = terreno ancora sgranato
  }
  const roof = p => { const z = top(p.x, p.y); return z === null ? null : p.z - z; };
  const view = () => { s.view = 1 - s.view; cam.p = null; };

  // comandi touch: leva analogica e pulsanti
  const stick = { x: 0, y: 0, id: null };
  function lever(e) {
    const b = $('stick').getBoundingClientRect(), r = b.width / 2, x = (e.clientX - b.left - r) / r, y = -(e.clientY - b.top - r) / r, l = Math.max(1, Math.hypot(x, y));
    const dead = v => Math.abs(v) < 0.12 ? 0 : v;
    Object.assign(stick, { x: dead(x / l), y: dead(y / l) });
    $('stick').firstElementChild.style.transform = `translate(${x / l * r * 0.7}px, ${-y / l * r * 0.7}px)`;
  }
  const loose = () => { Object.assign(stick, { x: 0, y: 0, id: null }); $('stick').firstElementChild.style.transform = ''; };
  $('stick').onpointerdown = e => { e.preventDefault(); stick.id = e.pointerId; $('stick').setPointerCapture(e.pointerId); lever(e); };
  $('stick').onpointermove = e => { if (e.pointerId === stick.id) lever(e); };
  $('stick').onpointerup = $('stick').onpointercancel = loose;
  for (const [id, key] of [['t1', 'Space'], ['t2', 'ShiftLeft']]) {
    const el = $(id), up = () => { keys.delete(key); el.classList.remove('down'); };
    el.onpointerdown = e => { e.preventDefault(); el.setPointerCapture(e.pointerId); keys.add(key); el.classList.add('down'); };
    el.onpointerup = el.onpointercancel = up;
  }
  for (const [id, f] of [['act', () => act()], ['t-view', view], ['t-pause', pause]]) $(id).onpointerdown = e => { e.preventDefault(); f(); };
  addEventListener('contextmenu', e => e.preventDefault());
  const on = (...k) => k.some(x => keys.has(x));
  const axis = () => ({ x: clamp(on('ArrowRight', 'KeyD') - on('ArrowLeft', 'KeyA') + stick.x, -1, 1), y: clamp(on('ArrowUp', 'KeyW') - on('ArrowDown', 'KeyS') + stick.y, -1, 1) });

  // ---- paracadute, camminata, richiamo dell'aereo ----
  const man = { p: new V(), yaw: 0, vx: 0, vy: 0, vz: 0, v: 0, step: 0, chute: false, ground: false, floor: 0, look: -0.15, t: 0 };
  let ghost = null, reach = 1, seen = 0;
  const surf = top;
  // dove poggiano i piedi: in acqua si sta immersi fino alle spalle; moli e barche restano asciutti
  const DEEP = 1.2, wet = (x, y, g) => { if (g === null) return false; const w = pool(x, y); return w !== null && g < w + (zone.surface ? 0.8 : 1.5); };
  function feet(x, y) { const g = surf(x, y); return wet(x, y, g) ? g - DEEP : g; }
  // da terra servono dettagli più fini che dall'aereo
  const detail = () => {
    const low = s.mode === 'walk';
    tiles.maximumScreenSpaceError = s.mode === 'fly' ? (COARSE ? 28 : 16) : COARSE ? 16 : 8;
    // in strada l'orizzonte è coperto dalle case: meno dettaglio lontano
    tiles.dynamicScreenSpaceErrorDensity = low ? 0.006 : 0.0002;
    tiles.dynamicScreenSpaceErrorFactor = low ? 40 : 24;
  };
  function act() {
    if (s.mode === 'fly') jump();
    else if (s.mode === 'air' && !man.chute) open_();
    else if (s.mode === 'walk') call();
  }
  function jump() {
    track('paracadute');
    Object.assign(man, { p: new V(s.p.x, s.p.y, s.p.z - 1.5), yaw: s.yaw, vx: s.f.x * Math.min(s.v, 70), vy: s.f.y * Math.min(s.v, 70), vz: 2, chute: false, ground: false, swim: false, floor: s.p.z - agl, look: -0.4, t: 0 });
    ghost = { p: V.clone(s.p), yaw: s.yaw, t: 0 };
    s.mode = 'air';
    cam.p = null;
    reach = 1;
    clearSmoke();
    body.show = !s.view;
    detail();
    note(COARSE ? 'Lancio! Tocca Apri' : 'Lancio! Apri con B');
  }
  function open_() { man.chute = true; sail.show = true; ding([330, 440], 0.25); }
  function call() {
    s.mode = 'lift';
    man.t = 0;
    man.v = 0;
    man.from = V.clone(man.p);
    plane.show = true;
    ghost = null;
    note('Aereo in arrivo!');
  }
  // sposta senza entrare nei muri: se è bloccato prova a scivolare lungo un asse
  function slide(dx, dy, rise) {
    const l = Math.hypot(dx, dy);
    if (l < 1e-5) return false;
    for (const [x, y] of [[dx, dy], [dx, 0], [0, dy]]) {
      const m = Math.hypot(x, y);
      if (m < l * 0.2) continue;
      const g = feet(man.p.x + x + x / m * 0.6, man.p.y + y + y / m * 0.6);
      if (g !== null && g - man.p.z > (man.swim ? 2.8 : rise)) continue;
      if (!inside(man.p.x + x, man.p.y + y)) continue;
      man.p.x += x; man.p.y += y;
      return true;
    }
    return false;
  }
  function air(dt) {
    const a = axis(), sx = Math.sin(man.yaw), sy = Math.cos(man.yaw);
    man.t += dt;
    man.yaw += a.x * (man.chute ? 1.1 : 1.6) * dt;
    const go = man.chute ? 9 + a.y * 3 : 14, k = ease(man.chute ? 1.6 : 0.5, dt);
    man.vx += (sx * go - man.vx) * k;
    man.vy += (sy * go - man.vy) * k;
    man.vz += ((man.chute ? -6.5 - a.y * 2.5 : -48) - man.vz) * ease(man.chute ? 2.6 : 0.32, dt);
    if (!slide(man.vx * dt, man.vy * dt, 1.5)) man.vx = man.vy = 0;
    man.p.z += man.vz * dt;
    const g = feet(man.p.x, man.p.y);
    if (g !== null) man.floor = g;
    if (!man.chute && man.t > 0.6 && man.p.z - man.floor < 75) { open_(); note('Paracadute aperto'); }
    if (man.p.z <= man.floor + 0.05) {
      Object.assign(man, { vz: 0, ground: true, look: -0.15 });
      man.p.z = man.floor;
      sail.show = false;
      s.mode = 'walk';
      detail();
      cam.p = null;
      man.swim = wet(man.p.x, man.p.y, surf(man.p.x, man.p.y));
      const here = near();
      if (man.swim) { splash(); note(`Splash! Sei nel ${zone.wet}`, 2200); }
      else { ding([392, 523], 0.3); note(here.d < 700 ? `Atterrato: ${here.name}` : `Atterrato a ${far(here.d)} da ${here.name}`, 2200); }
    }
  }
  // tuffo: spruzzi bianchi che ricadono e un fruscio
  const foam = scene.primitives.add(new C.PointPrimitiveCollection()), drops = Array.from({ length: 60 }, () => ({ b: foam.add({ show: false, color: C.Color.WHITE }) }));
  let foamT = 9, foamZ = 0;
  function splash() {
    foamT = 0;
    foamZ = pool(man.p.x, man.p.y) ?? man.p.z;
    for (const d of drops) { const a = Math.random() * 6.28, k = 1 + Math.random() * 2.5; Object.assign(d, { x: man.p.x, y: man.p.y, vx: Math.sin(a) * k, vy: Math.cos(a) * k, vz: 3 + Math.random() * 5, size: 0.03 + Math.random() * 0.08 }); }
    if (!audio) return;
    const n = audio.ctx.sampleRate, buf = audio.ctx.createBuffer(1, n, n), w = buf.getChannelData(0), src = audio.ctx.createBufferSource(), f = audio.ctx.createBiquadFilter();
    for (let i = 0; i < n; i++) w[i] = (Math.random() * 2 - 1) * Math.exp(-4.5 * i / n) * 0.7;
    f.type = 'bandpass'; f.frequency.value = 1400; f.Q.value = 0.5; src.buffer = buf; src.connect(f); f.connect(audio.out); src.start();
  }
  function spray(dt) {
    if (foamT > 1.6) return;
    foamT += dt;
    for (const d of drops) {
      const z = foamZ + d.vz * foamT - 4.9 * foamT * foamT;
      d.b.show = foamT < 1.6 && z > foamZ - 0.3;
      if (d.b.show) { d.b.position = world(new V(d.x + d.vx * foamT, d.y + d.vy * foamT, z)); d.b.pixelSize = d.size * innerHeight / Math.max(V.distance(d.b.position, camera.positionWC), 1); d.b.color = C.Color.WHITE.withAlpha(clamp(1.6 - foamT, 0, 0.9)); }
    }
  }
  function walk(dt) {
    const a = axis(), run = on('ShiftLeft', 'ShiftRight') || Math.hypot(stick.x, stick.y) > 0.95; // sul telefono si corre spingendo la leva fino in fondo
    man.yaw += a.x * 2.3 * dt;
    man.v += (a.y * (man.swim ? (a.y < 0 ? 1 : run ? 3.2 : 1.8) : a.y < 0 ? 2.5 : run ? 9.5 : 4.5) - man.v) * ease(9, dt);
    const d = man.v * dt;
    if (Math.abs(man.v) > 0.05 && !slide(Math.sin(man.yaw) * d, Math.cos(man.yaw) * d, 0.75)) man.v = 0;
    man.step += man.swim ? dt * (2 + Math.abs(man.v) * 1.5) : Math.abs(d) * (run ? 1.9 : 2.3);
    const g = feet(man.p.x, man.p.y);
    if (g !== null) man.floor = g;
    const swim = wet(man.p.x, man.p.y, surf(man.p.x, man.p.y));
    if (swim && !man.swim) splash();
    man.swim = swim;
    if (man.ground && !man.swim && on('Space')) { man.vz = 5.6; man.ground = false; }
    if (man.ground && man.p.z - man.floor > 0.6) man.ground = false;
    if (man.ground) man.p.z += (man.floor - man.p.z) * ease(18, dt);
    else {
      man.vz -= 15 * dt;
      man.p.z += man.vz * dt;
      if (man.p.z <= man.floor && man.vz <= 0) { man.p.z = man.floor; man.vz = 0; man.ground = true; }
    }
  }
  function lift(dt) {
    const T = 2.6, sx = Math.sin(man.yaw), sy = Math.cos(man.yaw), high = man.from.z + (man.from.z > 250 ? 130 : 60);
    man.t += dt;
    const d = (man.t - T) * Math.max(craft.cruise, 60), k = clamp((man.t - 1.1) / (T - 1.1), 0, 1);
    V.fromElements(man.from.x + sx * d, man.from.y + sy * d, high, s.p);
    s.f = new V(sx, sy, 0);
    s.u = new V(0, 0, 1);
    man.p.z = man.from.z + (high - 3 - man.from.z) * k * k;
    rope.show = man.t > 0.9;
    if (rope.show) rope.positions = [world(s.p), world(new V(man.p.x, man.p.y, man.p.z + 1.6))];
    if (man.t < T) return;
    rope.show = body.show = false;
    s.mode = 'fly';
    place(new V(man.p.x, man.p.y, high), man.yaw);
    agl = high - man.from.z;
    s.safe = 2.5;
    keys.delete('KeyB');
    detail();
    note('Di nuovo in volo!');
  }
  const near = () => places.reduce((b, p) => { const d = Math.hypot(p.p.x - who().x, p.p.y - who().y); return d < b.d ? { name: p.name, d } : b; }, { d: Infinity, name: '' });
  const who = () => s.mode === 'fly' ? s.p : man.p;
  const limb = (n, x, y, a, out = 0) => { body.getNode(n).matrix = C.Matrix4.fromTranslationQuaternionRotationScale(new V(x, y, 0), C.Quaternion.multiply(C.Quaternion.fromAxisAngle(V.UNIT_Z, out), C.Quaternion.fromAxisAngle(V.UNIT_X, a), new C.Quaternion()), new V(1, 1, 1)); };
  function draw(dt) {
    const f = new V(Math.sin(man.yaw), Math.cos(man.yaw), 0), z = new V(0, 0, 1), fall = s.mode === 'air' && !man.chute;
    // in caduta libera il corpo è disteso a pancia in giù
    body.modelMatrix = fall ? pose(man.p, V.normalize(new V(f.x * 0.25, f.y * 0.25, -0.97), new V()), V.normalize(new V(f.x * 0.97, f.y * 0.97, 0.25), new V())) : pose(man.p, f, z);
    body.show = !s.view;
    if (sail.show) sail.modelMatrix = pose(man.p, f, z, clamp(0.25 + (sail.t = Math.min((sail.t || 0) + dt, 1)) * 1.5, 0, 1));
    else sail.t = 0;
    if (!body.ready) return;
    const w = s.mode === 'walk' && man.ground ? Math.sin(man.step) * clamp(Math.abs(man.v) / 6, 0, 1) * 0.95 : 0;
    const up = s.mode === 'air' ? (fall ? 2.2 : 2.75) : s.mode === 'lift' && man.t > 1.1 ? 3 : 0, leg = fall ? 0.35 : man.ground ? 0 : 0.25;
    limb('gambaS', 0.1, 0.88, w + leg, fall ? 0.35 : 0); limb('gambaD', -0.1, 0.88, -w - leg, fall ? -0.35 : 0);
    if (s.mode === 'walk' && man.swim) {
      // a nuoto le braccia remano davanti al petto
      const k = Math.sin(man.step) * 0.5;
      limb('braccioS', 0.26, 1.42, -1.5 + k, 0.35 + k * 0.6); limb('braccioD', -0.26, 1.42, -1.5 + k, -0.35 - k * 0.6);
      return;
    }
    limb('braccioS', 0.26, 1.42, -w * 0.8 - up, 0.12); limb('braccioD', -0.26, 1.42, w * 0.8 - up, -0.12);
  }
  // camera a piedi: dietro le spalle, più vicina se dietro c'è un muro
  function follow(dt) {
    const free = s.mode === 'air' ? (man.chute ? 17 : 8) : s.mode === 'lift' ? 9 : 5, up = man.chute && s.mode === 'air' ? 3 : 1.65;
    const look = s.mode === 'lift' ? 0.35 : man.look, c = Math.cos(look), d = new V(Math.sin(man.yaw) * c, Math.cos(man.yaw) * c, Math.sin(look));
    const eye = new V(man.p.x, man.p.y, man.p.z + up), at = k => new V(eye.x - d.x * free * k, eye.y - d.y * free * k, eye.z - d.z * free * k + 0.35);
    let want = eye;
    if (!s.view) {
      if (seen++ % 3 === 0) reach = [1, 0.7, 0.45, 0.25].find(k => { const p = at(k), g = surf(p.x, p.y); return g === null || p.z > g + 0.3 || man.p.z - g > 2; }) ?? 0.25;
      cam.k = cam.p ? cam.k + (reach - cam.k) * ease(reach < cam.k ? 14 : 3, dt) : reach;
      want = at(cam.k);
      const g = surf(want.x, want.y);
      if (g !== null && g - man.p.z < 1.5) want.z = Math.max(want.z, g + 0.35);
    }
    cam.p = want;
    const r = V.normalize(V.cross(d, new V(0, 0, 1), new V()), new V());
    camera.setView({ destination: world(want), orientation: { direction: dir(d), up: dir(V.cross(r, d, new V())) } });
  }
  let drag = null;
  scene.canvas.addEventListener('pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id || (s.mode !== 'walk' && s.mode !== 'air')) return;
    man.yaw += (e.clientX - drag.x) * 0.005;
    man.look = clamp(man.look - (e.clientY - drag.y) * 0.004, -1.1, 0.75);
    drag.x = e.clientX; drag.y = e.clientY;
  });
  for (const e of ['pointerup', 'pointercancel']) addEventListener(e, x => { if (drag?.id === x.pointerId) drag = null; });

  let clear = null, tick = 0, hits = 0, agl = START[2];
  // Cesium misura solo il terreno inquadrato: da alti si legge quello davanti e lo si ricorda quando ci si passa sopra
  const ground = new Map(), cell = (x, y) => `${Math.round(x / 80)},${Math.round(y / 80)}`;
  function altitude() {
    if (clear !== null) { ground.set(cell(s.p.x, s.p.y), s.p.z - clear); return void (agl = clear); }
    if (tick % 4 === 0) for (const k of [1.2, 2, 3.5, 6]) {
      const d = Math.max(agl, 60) * k, p = new V(s.p.x + Math.sin(s.yaw) * d, s.p.y + Math.cos(s.yaw) * d, s.p.z), h = roof(p);
      if (h === null) continue;
      ground.last = p.z - h;
      ground.set(cell(p.x, p.y), ground.last);
      break;
    }
    agl = s.p.z - (ground.get(cell(s.p.x, s.p.y)) ?? ground.last ?? 0);
  }
  function fly(dt) {
    const gas = on('Space') && inside(s.p.x, s.p.y), slow = on('ShiftLeft', 'ShiftRight'), a = axis();
    let turn = a.x, lift = a.y * (s.invert ? -1 : 1);
    if (!inside(s.p.x, s.p.y)) {
      const home = towns.reduce((a, b) => Math.hypot(a.p.x - s.p.x, a.p.y - s.p.y) < Math.hypot(b.p.x - s.p.x, b.p.y - s.p.y) ? a : b);
      const a = C.Math.negativePiToPi(Math.atan2(home.p.x - s.p.x, home.p.y - s.p.y) - s.yaw);
      if (Math.abs(a) > 0.3) { turn = Math.sign(a); note(`Si torna verso ${home.name}`, 600); }
    }
    if (s.p.z > CEIL) lift = Math.min(lift, -0.3);
    s.v += ((gas ? craft.fast : slow ? craft.slow : craft.cruise) - s.pitch * craft.climb - s.v) * ease(gas ? craft.pull : 1.1, dt);
    s.burn += ((gas ? 1 : 0.12) - s.burn) * ease(6, dt);
    s.roll += (turn * craft.bank - s.roll) * ease(4, dt);
    s.pitch += (lift * 0.6 - s.pitch) * ease(2.4, dt);
    s.yaw += craft.turn * Math.tan(s.roll) / s.v * dt;
    const cp = Math.cos(s.pitch), old = V.clone(s.p);
    s.f = new V(Math.sin(s.yaw) * cp, Math.cos(s.yaw) * cp, Math.sin(s.pitch));
    const right = new V(Math.cos(s.yaw), -Math.sin(s.yaw), 0), up0 = V.cross(right, s.f, new V());
    s.u = V.add(V.multiplyByScalar(up0, Math.cos(s.roll), new V()), V.multiplyByScalar(right, Math.sin(s.roll), new V()), new V());
    V.add(s.p, V.multiplyByScalar(s.f, s.v * dt, new V()), s.p);
    trail(dt, gas, Math.max(Math.abs(s.roll) - 0.45, Math.abs(lift - s.pitch / 0.6) * 0.5) * 1.6);
    if (s.v > MACH && !s.sonic) { s.sonic = true; boom(); note('Muro del suono!'); }
    else if (s.v < MACH - 40) s.sonic = false;
    if (tick++ % 2 === 0 || clear < 40) clear = roof(new V(s.p.x + s.f.x * 2.5, s.p.y + s.f.y * 2.5, s.p.z + s.f.z * 2.5));
    altitude();
    // molto sotto la superficie = modello ancora sgranato, non un urto; servono due letture di fila
    s.safe -= dt;
    hits = clear !== null && clear < 1.6 && clear > -12 ? hits + 1 : 0;
    if (s.safe <= 0 && (hits > 1 || s.p.z < zone.low - 40)) return crash();
  }

  function shoot(dt) {
    const back = s.view ? -craft.eye[0] : craft.back, high = s.view ? craft.eye[1] : craft.high, z = new V(0, 0, 1);
    const want = V.add(s.p, V.add(V.multiplyByScalar(s.f, -back, new V()), V.multiplyByScalar(s.view ? s.u : z, high, new V()), new V()), new V());
    const up = V.normalize(V.lerp(z, s.u, s.view ? 1 : 0.35, new V()), new V());
    if (!cam.p || s.view) { cam.p = want; cam.up = up; }
    else {
      // la camera segue in ritardo la direzione, non la velocità
      const o = V.subtract(cam.p, cam.last, new V()), w = V.subtract(want, s.p, new V()), k = ease(4, dt);
      cam.p = V.add(s.p, V.lerp(o, w, k, new V()), new V());
      cam.up = V.normalize(V.lerp(cam.up, up, k, new V()), new V());
    }
    cam.last = V.clone(s.p);
    const aim = V.add(s.p, V.multiplyByScalar(s.f, s.view ? 200 : 30, new V()), new V()), d = V.normalize(V.subtract(aim, cam.p, new V()), new V());
    const r = V.normalize(V.cross(d, cam.up, new V()), new V());
    camera.setView({ destination: world(cam.p), orientation: { direction: dir(d), up: dir(V.cross(r, d, new V())) } });
  }

  const win = new C.Cartesian2();
  function hud() {
    const flying = s.mode === 'fly', me = who(), v0 = flying ? s.v : s.mode === 'air' ? Math.hypot(man.vx, man.vy, man.vz) : Math.abs(man.v);
    $('speed').firstElementChild.textContent = Math.round(v0 * 3.6);
    $('alt').firstElementChild.textContent = Math.max(0, Math.round(flying ? s.mode === 'fly' ? agl : clear ?? s.p.z : man.p.z - man.floor));
    $('alt').hidden = s.mode === 'walk';
    $('alt').classList.toggle('low', flying && clear !== null && clear < 30);
    const here = near();
    $('goal-name').textContent = here.name; $('goal-n').textContent = far(here.d);
    // al massimo sei nomi, i più vicini, senza sovrapporli fra loro né alla mappa laterale
    const n = $('nav').getBoundingClientRect(), used = [];
    for (const t of towns) t.d = V.distance(me, t.p);
    // il centro della zona per primo; i paesi piccoli solo da vicino
    for (const t of [...towns].sort((a, b) => (b === towns[0]) - (a === towns[0]) || a.d - b.d)) {
      const show = used.length < 6 && s.mode !== 'walk' && t.d > 1200 && t.d < (t.small ? 12000 : 45000) && V.dot(V.subtract(t.w, camera.positionWC, new V()), camera.directionWC) > 0, pt = show && scene.cartesianToCanvasCoordinates(t.w, win);
      const y = pt ? clamp(pt.y, 130, innerHeight - 200) : 0;
      t.el.hidden = !pt || pt.x < 0 || pt.x > innerWidth || (pt.x > n.left - 70 && pt.x < n.right + 70 && y < n.bottom + 34) || used.some(([a, b]) => Math.abs(a - pt.x) < 170 && Math.abs(b - y) < 30);
      if (t.el.hidden) continue;
      used.push([pt.x, y]);
      t.el.textContent = `${t.name} ${(t.d / 1000).toFixed(1)} km`; t.el.style.transform = `translate(${pt.x}px, ${y}px) translate(-50%, -100%)`;
    }
  }

  // ---- mappa laterale: gira con chi gioca, la direzione di marcia è in alto ----
  const photo = (src, x, y, size) => { const img = new Image(); img.src = src; return { img, x, y, size }; };
  // riquadri della mappa (vedi data/minimap.py e data/zurigo.py): si scaricano solo quelli vicini e si tengono gli ultimi nove
  const SIDE = 17500, sheets = new Map();
  function sheet(r, c) {
    const k = `${zone.maps}${r}-${c}.webp`, x = -zone.half + c * SIDE, y = zone.half - r * SIDE;
    const got = sheets.get(k) || (Math.hypot(clamp(0, x, x + SIDE), clamp(0, y - SIDE, y)) < zone.limit + 2000 ? photo(k, x, y, SIDE) : null);
    if (!got) return null;
    sheets.delete(k); sheets.set(k, got);
    if (sheets.size > 9) sheets.delete(sheets.keys().next().value);
    return got;
  }
  const dial = $('nav-map'), pen = dial.getContext('2d'), rows = Array.from({ length: 4 }, () => { const li = document.createElement('li'); li.innerHTML = '<i></i><span></span><b></b>'; $('nav-list').append(li); return li; });
  let reachM = 700, closest = [], listT = 0;
  const far = d => d < 995 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`;
  function navigate(dt) {
    const me = who(), yaw = s.mode === 'fly' ? s.yaw : man.yaw, box = dial.clientWidth, dpr = Math.min(devicePixelRatio, 2);
    if ((listT -= dt) <= 0) {
      listT = 0.4;
      closest = places.map(p => ({ ...p, d: Math.hypot(p.p.x - me.x, p.p.y - me.y) })).sort((a, b) => a.d - b.d).slice(0, 4);
      rows.forEach((li, i) => { li.children[1].textContent = closest[i].name; li.children[2].textContent = far(closest[i].d); });
    }
    rows.forEach((li, i) => { const p = closest[i].p; li.firstElementChild.style.transform = `rotate(${Math.atan2(p.x - me.x, p.y - me.y) - yaw}rad)`; });
    if (!box) return;
    if (dial.width !== box * dpr) dial.width = dial.height = box * dpr;
    const goal = s.mode === 'walk' ? 180 : s.mode === 'air' ? 400 : clamp(Math.max(s.v * 14, agl * 1.5), 600, 4200);
    reachM += (goal - reachM) * ease(1.5, dt);
    const r = box / 2, k = r / reachM, turn = (x, y) => { const dx = (x - me.x) * k, dy = -(y - me.y) * k, c = Math.cos(yaw), n = Math.sin(yaw); return [dx * c + dy * n, dy * c - dx * n]; };
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.clearRect(0, 0, box, box);
    pen.save();
    pen.beginPath(); pen.arc(r, r, r - 1, 0, 7); pen.clip();
    pen.fillStyle = sea(me.x, me.y) ? '#3f7ea6' : '#3a3f3a'; pen.fillRect(0, 0, box, box);
    pen.translate(r, r); pen.rotate(-yaw); pen.scale(k, k); pen.translate(-me.x, me.y);
    const center = reachM < 1300 && zone.centers.find(([, x, y]) => Math.max(Math.abs(me.x - x - 1600), Math.abs(me.y - y + 1600)) + reachM * 0.4 < 1600);
    const view = [], cell = v => Math.floor((v + zone.half) / SIDE);
    for (let r = cell(-me.y - reachM); r <= cell(-me.y + reachM); r++) for (let c = cell(me.x - reachM); c <= cell(me.x + reachM); c++) view.push(sheet(r, c));
    if (center) view.push(center.photo ??= photo(...center, 3200));
    for (const p of view) if (p?.img.complete && p.img.naturalWidth) pen.drawImage(p.img, p.x, -p.y, p.size + 12, p.size + 12);
    pen.restore();
    pen.save();
    pen.translate(r, r);
    // punto se è sulla mappa, freccia sul bordo se è fuori
    const spot = (x, y, color, size) => {
      const [a, b] = turn(x, y), l = Math.hypot(a, b), edge = r - 11;
      pen.fillStyle = color; pen.strokeStyle = '#141414'; pen.lineWidth = 2;
      pen.beginPath();
      if (l < edge) pen.arc(a, b, size, 0, 7);
      else { const t = Math.atan2(b, a), q = (d, o) => [Math.cos(t + o) * d, Math.sin(t + o) * d]; pen.moveTo(...q(r - 3, 0)); pen.lineTo(...q(r - 16, 0.09)); pen.lineTo(...q(r - 16, -0.09)); pen.closePath(); }
      pen.stroke(); pen.fill();
    };
    // tutti i luoghi in vista, più grandi i quattro vicini; frecce sul bordo solo per questi
    for (const p of places) if (Math.hypot(p.p.x - me.x, p.p.y - me.y) * k < r - 11) spot(p.p.x, p.p.y, '#f6d32d', 3);
    for (const p of [...closest].reverse()) spot(p.p.x, p.p.y, '#f6d32d', 4.5);
    pen.fillStyle = '#ffffff'; pen.strokeStyle = '#141414'; pen.lineWidth = 2;
    pen.beginPath(); pen.moveTo(0, -10); pen.lineTo(7, 8); pen.lineTo(0, 4); pen.lineTo(-7, 8); pen.closePath(); pen.stroke(); pen.fill();
    const nx = -Math.sin(yaw) * (r - 26), ny = -Math.cos(yaw) * (r - 26);
    pen.beginPath(); pen.arc(nx, ny, 8, 0, 7); pen.fillStyle = '#141414'; pen.fill();
    pen.fillStyle = '#ffffff'; pen.font = '700 11px "JetBrains Mono", monospace'; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillText('N', nx, ny + 0.5);
    pen.restore();
  }

  // il campo visivo si apre con la velocità
  const lens = dt => { const f = 1.05 + (s.mode === 'fly' ? clamp((s.v - craft.cruise) / (craft.fast - craft.cruise), 0, 1) * (kind === 'caccia' ? 0.3 : 0.12) : 0); camera.frustum.fov += (f - camera.frustum.fov) * ease(3, dt); };
  const wobble = new C.Matrix4();
  function step(dt) {
    const mode = s.mode === 'pause' ? s.was : s.mode;
    anchor(mode === 'menu' ? origin() : mode === 'air' || mode === 'walk' ? man.p : s.p);
    lens(dt);
    spray(dt);

    const labels = { fly: 'Paracadute', air: man.chute ? '' : 'Apri', walk: 'Chiama aereo' }[s.mode] || '';
    if ($('act').dataset.t !== labels) { $('act').dataset.t = labels; $('act').hidden = !labels; $('act').textContent = labels + (COARSE ? '' : ' [B]'); }
    if (COARSE) {
      $('touch').hidden = !active();
      $('t1').hidden = s.mode !== 'fly' && s.mode !== 'walk';
      $('t2').hidden = s.mode !== 'fly';
      $('t1').textContent = s.mode === 'walk' ? 'Salta' : 'Gas';
    }
    if (s.mode === 'air' || s.mode === 'walk' || s.mode === 'lift') {
      ({ air, walk, lift })[s.mode](dt);
      if (s.mode !== 'fly') {
        if (ghost) {
          // l'aereo vuoto prosegue e sparisce
          const g = ghost;
          g.t += dt;
          g.f = V.normalize(new V(Math.sin(g.yaw), Math.cos(g.yaw), 0.25), new V());
          V.add(g.p, V.multiplyByScalar(g.f, craft.cruise * 1.2 * dt, new V()), g.p);
          plane.modelMatrix = pose(g.p, g.f, V.normalize(new V(-g.f.x * g.f.z, -g.f.y * g.f.z, 1), new V()));
          if (g.t > 7) { ghost = null; plane.show = false; }
        } else if (s.mode === 'lift') plane.modelMatrix = pose(s.p, s.f, s.u);
        follow(dt);
        draw(dt);
        hud();
        navigate(dt);
        return;
      }
    }
    if (s.mode === 'fly') fly(dt);
    else if (s.mode === 'crash' && (s.wait -= dt) <= 0) respawn();
    else if (s.mode === 'menu') {
      // il menu guarda dal punto di partenza, così la città lungo il percorso è già caricata
      const o = origin(), y = heading(o, aimed());
      camera.setView({ destination: world(new V(o.x - Math.sin(y) * 19, o.y - Math.cos(y) * 19, o.z + 5.5)), orientation: { direction: dir(V.normalize(new V(Math.sin(y), Math.cos(y), -0.13), new V())), up: dir(new V(0, 0, 1)) } });
      return;
    }
    if (s.mode !== 'fly') return;
    plane.modelMatrix = pose(s.p, s.f, s.u, 1, wobble);
    plane.show = !s.view;
    if (kind === 'elica') {
      s.spin = (s.spin || 0) + dt * (22 + s.burn * 16);
      if (propModel.ready) propModel.getNode('elica').matrix = C.Matrix4.fromTranslationQuaternionRotationScale(new V(0, 0, 2.95), C.Quaternion.fromAxisAngle(V.UNIT_Z, s.spin), new V(1, 1, 1));
    } else if (fire.ready) {
      const l = s.burn * (0.9 + Math.random() * 0.2);
      fire.getNode('fiamma').matrix = C.Matrix4.fromTranslationQuaternionRotationScale(new V(0, 0, -7.3), C.Quaternion.IDENTITY, new V(1, 1, l));
    }
    shoot(dt);
    hud();
    navigate(dt);
  }
  // i crediti di Google e Cesium devono restare leggibili: i comandi stanno sopra
  const credits = viewer.container.querySelector('.cesium-widget-credits');
  setInterval(() => document.body.style.setProperty('--foot', `${Math.ceil(innerHeight - credits.getBoundingClientRect().top) + (COARSE ? 6 : 10)}px`), 1000);
  let last = performance.now();
  scene.preUpdate.addEventListener(() => {
    const now = performance.now(), dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    step(dt);
    // dopo il movimento, altrimenti fiamme e aloni restano un fotogramma indietro
    jets(s.mode === 'fly' && !s.view || s.mode === 'lift' || (s.mode === 'pause' && s.was === 'fly' && !s.view));
    aimSun();
    if (audio) {
      const t = audio.ctx.currentTime;
      audio.a.frequency.setTargetAtTime(700 + s.v * 5, t, 0.2);
      audio.low.frequency.setTargetAtTime(280 + s.v * 2 + s.burn * 700, t, 0.1); const near = s.mode === 'fly' || s.mode === 'lift' ? 1 : ghost ? 0.3 : 0, f = 46 + s.v * 0.75;
      audio.eng.gain.setTargetAtTime(kind === 'caccia' ? near * (0.22 + s.burn * 0.25) : 0, t, 0.15);
      audio.prop.gain.setTargetAtTime(kind === 'elica' ? near * 0.16 : 0, t, 0.15);
      audio.saw.frequency.setTargetAtTime(f, t, 0.1); audio.sq.frequency.setTargetAtTime(f * 0.502, t, 0.1);
    }
  });
  jetModel.show = propModel.show = body.show = sail.show = false;
  let ready = false;
  const open = () => { if (!ready) { ready = true; $('title').textContent = zone.title; $('text').textContent = intro(); menu(); } };
  step(0);
  tiles.allTilesLoaded.addEventListener(open);
  setTimeout(open, 60000);
  window.volo = { local, splash, foam, top, sea, feet, get from() { return from; }, set from(n) { choose(n); }, get zone() { return zone; }, get places() { return places; }, get towns() { return towns; }, pool, hud, get agl() { return agl; }, get kind() { return kind; }, get closest() { return closest; }, mood, flip, light, cone, inside, man, act, near, surf, stick, s, keys, tiles, viewer, roof, begin, crash };
}
