// Volo su Empoli: un aereo arcade sopra i Photorealistic 3D Tiles di Google, trasmessi da Cesium ion.
// Posizioni in metri (est, nord, alto) dal piano tangente su Piazza Farinata, alto = 0 al suolo.
const $ = id => document.getElementById(id), q = new URLSearchParams(location.search);
const HOME = [10.94583, 43.71961], GROUND = 73, LIMIT = 4200, CEIL = 1800, R = 30, PENALTY = 5, MACH = 340;
// velocità in m/s; turn e climb: quanto stringe e quanto rallenta in salita; back e high: camera
const CRAFTS = {
  elica: { cruise: 42, fast: 72, slow: 25, turn: 15, bank: 1.02, climb: 14, pull: 1.1, back: 19, high: 5.5, eye: [1.2, 1.35], tail: 5 },
  caccia: { cruise: 100, fast: 355, slow: 60, turn: 40, bank: 1.15, climb: 30, pull: 0.7, back: 25, high: 6.5, eye: [6.2, 1.2], tail: 9 }
};
// paesi raggiungibili fuori da Empoli, ognuno con un corridoio largo 2 x WIDE
const TOWNS = [['Vinci', 10.92728, 43.78755], ['Montelupo', 11.02087, 43.73315], ['Cerreto Guidi', 10.87901, 43.75892, 235], ['Montespertoli', 11.07525, 43.64367, 355]], WIDE = 2400;
// comuni sorvolabili per intero: confini OpenStreetMap semplificati, con EDGE metri di margine
const EDGE = 400, BORDERS = [
  [[10.9001,43.7349],[10.8957,43.7338],[10.8862,43.7234],[10.8792,43.7198],[10.867,43.7176],[10.8498,43.7184],[10.825,43.7128],[10.8205,43.7139],[10.826,43.7192],[10.8271,43.7275],[10.8322,43.7335],[10.831,43.7367],[10.8385,43.749],[10.809,43.7589],[10.8127,43.7717],[10.8123,43.7881],[10.8475,43.803],[10.8539,43.8015],[10.8828,43.7812],[10.8767,43.7771],[10.891,43.7728],[10.8958,43.7652],[10.9039,43.7628],[10.9068,43.7583],[10.9006,43.7432]],
  [[11.0248,43.5984],[11.0119,43.603],[11.0142,43.6041],[11.0127,43.6094],[11.0148,43.6105],[11.0078,43.6187],[11.0081,43.623],[11.0127,43.6287],[11.0097,43.6331],[11.0099,43.6377],[10.9961,43.6376],[10.9912,43.646],[10.9708,43.6575],[10.9762,43.6637],[10.9884,43.662],[10.9884,43.6648],[10.9935,43.6702],[10.9858,43.6755],[11.0013,43.6804],[11.0011,43.6869],[11.0028,43.6869],[10.9996,43.6914],[11.0044,43.6933],[11.0034,43.6968],[11.0079,43.6992],[11.0073,43.705],[11.0229,43.6993],[11.0291,43.701],[11.0344,43.7063],[11.0407,43.6933],[11.0498,43.6966],[11.0576,43.6942],[11.0677,43.6971],[11.0659,43.7082],[11.0862,43.7027],[11.095,43.6965],[11.1258,43.6834],[11.139,43.6611],[11.1606,43.6485],[11.1569,43.6456],[11.1489,43.648],[11.1324,43.6438],[11.1281,43.6392],[11.1338,43.6307],[11.1393,43.6271],[11.133,43.6216],[11.1333,43.6177],[11.1514,43.611],[11.1633,43.6025],[11.1497,43.5914],[11.145,43.5933],[11.1435,43.585],[11.1327,43.5998],[11.1221,43.5948],[11.1095,43.5997],[11.093,43.601],[11.0841,43.6007],[11.0738,43.5952],[11.0642,43.6019],[11.0546,43.5943],[11.0445,43.5957],[11.0353,43.6001]]
];
// codice del sito su GoatCounter (la parte prima di .goatcounter.com); vuoto = nessun conteggio
const STATS = '';
const START = [10.9515, 43.7118, 130];
// il giro: nome, lon, lat, metri dal suolo (posizioni da OpenStreetMap)
const COURSE = [
  ['Stazione', 10.94923, 43.71587, 85], ['Piazza del Popolo', 10.94769, 43.71868, 65], ['Piazza della Vittoria', 10.94914, 43.71992, 60],
  ['Museo del Vetro', 10.94769, 43.72215, 65], ['Porta Pisana', 10.94420, 43.72010, 60], ['Largo della Resistenza', 10.94550, 43.71760, 60],
  ['Piazza Farinata', 10.94583, 43.71961, 62], ['Arno', 10.94268, 43.72279, 40], ['Ospedale', 10.93500, 43.72460, 80],
  ['Sovigliana', 10.93950, 43.72950, 70], ['Stadio Castellani', 10.95476, 43.72649, 70], ['Serravalle', 10.96081, 43.72950, 65],
  ['Pontorme', 10.96294, 43.72212, 70], ['Collegiata', 10.94700, 43.71975, 75]
];
// a piedi si riconoscono questi luoghi
const PLACES = [['Piazza Farinata', 10.94583, 43.71961], ['Collegiata', 10.94638, 43.71969], ['Palazzo Pretorio', 10.9462, 43.71934], ['Palazzo Ghibellino', 10.94552, 43.71943], ['Piazza della Vittoria', 10.94914, 43.71992],
  ['Madonna del Pozzo', 10.94908, 43.71946], ['Piazza del Popolo', 10.94769, 43.71868], ['Santo Stefano', 10.94681, 43.71871], ['Largo della Resistenza', 10.9455, 43.71833], ['Porta Pisana', 10.94459, 43.71956],
  ['Museo del Vetro', 10.94769, 43.72075], ['Stazione', 10.94923, 43.71587], ['Piazza Guido Guerra', 10.9476, 43.72232], ['Stadio Castellani', 10.95476, 43.72649], ['Ospedale', 10.93363, 43.72246], ['Serravalle', 10.96081, 43.73181], ['Pontorme', 10.96294, 43.72212], ['Sovigliana', 10.93782, 43.72843],
  ['Castello di Vinci', 10.92728, 43.78755], ['Montelupo', 11.02087, 43.73315], ['Museo della Ceramica', 11.02289, 43.7348],
  ['Villa Medicea', 10.87919, 43.75864], ['Santa Liberata', 10.87327, 43.76033], ['Stabbia', 10.83107, 43.78521], ['Lazzeretto', 10.86064, 43.78316], ['Bassa', 10.87394, 43.72343], ['Gavena', 10.85321, 43.72392],
  ['Montespertoli', 11.07525, 43.64367], ['Castello Sonnino', 11.08143, 43.64591], ['San Pietro in Mercato', 11.07326, 43.63085], ['Castello di Montegufoni', 11.08969, 43.67023], ['Castello di Poppiano', 11.1133, 43.64996],
  ['Montagnana', 11.1046, 43.67274], ['Baccaiano', 11.08454, 43.66448], ['Rocca di Castiglioni', 11.07719, 43.68875], ['Botinaccio', 11.02229, 43.69217], ['Ortimino', 11.02, 43.63489], ['Tresanti', 11.04675, 43.60552], ['Lucardo', 11.11856, 43.60022]];
const COARSE = matchMedia('(pointer: coarse)').matches, LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
const clamp = (x, a, b) => Math.min(Math.max(x, a), b), ease = (r, dt) => 1 - Math.exp(-r * dt);
const say = (title, text) => { $('title').textContent = title; $('text').textContent = text; $('panel').hidden = false; };
const clock = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
let kind = 'elica';
try { if (localStorage.getItem('volo-aereo') === 'caccia') kind = 'caccia'; } catch { }
let craft = CRAFTS[kind];
const store = { get: () => { try { return +localStorage.getItem(`volo-record-${kind}`) || 0; } catch { return 0; } }, set: v => { try { localStorage.setItem(`volo-record-${kind}`, v); } catch { } } };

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
  const enu = C.Transforms.eastNorthUpToFixedFrame(V.fromDegrees(...HOME, GROUND)), inv = C.Matrix4.inverseTransformation(enu, new C.Matrix4());
  const world = (p, out) => C.Matrix4.multiplyByPoint(enu, p, out || new V()), dir = (v, out) => C.Matrix4.multiplyByPointAsVector(enu, v, out || new V());
  const local = (lon, lat, h) => C.Matrix4.multiplyByPoint(inv, V.fromDegrees(lon, lat, GROUND + h), new V());

  const tiles = await C.createGooglePhotorealistic3DTileset({ onlyUsingWithGoogleGeocoder: true }, { showCreditsOnScreen: true, maximumScreenSpaceError: 16, enableCollision: false, cacheBytes: (COARSE ? 256 : 1536) * 2 ** 20, maximumCacheOverflowBytes: (COARSE ? 192 : 1024) * 2 ** 20 });
  scene.primitives.add(tiles);
  // ---- luce: ora del giorno, ombre, raggi di sole ----
  const keep = { get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { } } };
  const mood = { dusk: keep.get('volo-ora') === 'tramonto', high: keep.get('volo-effetti', COARSE ? 'leggeri' : 'alti') === 'alti' };
  const sunDir = new C.Cartesian3(), sunUv = new C.Cartesian2(), hit = new C.Cartesian2();
  let glare = 0;
  const jet = { at: new C.Cartesian4(), f: new V(0, 0, 1), l: new V(1, 0, 0), sun: new V(0, 1, 0) };
  // raggi: si somma il cielo libero lungo la linea verso il sole; case e aereo fanno da maschera
  const rays = scene.postProcessStages.add(new C.PostProcessStage({
    fragmentShader: `
      uniform sampler2D colorTexture; uniform sampler2D depthTexture;
      uniform vec2 sun; uniform float power; uniform float dusk; uniform float aspect;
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
          for (int i = 0; i < 32; i++) {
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
    uniforms: { prop: () => kind === 'elica' ? 1 : 0, jet: () => jet.at, jetF: () => jet.f, jetL: () => jet.l, toSun: () => jet.sun, sun: () => sunUv, power: () => glare, dusk: () => mood.dusk ? 1 : 0, aspect: () => scene.canvas.clientWidth / scene.canvas.clientHeight }
  }));
  function light() {
    viewer.clock.currentTime = C.JulianDate.fromIso8601(mood.dusk ? '2026-06-21T17:35:00Z' : '2026-06-21T16:15:00Z');
    viewer.shadows = mood.high;
    Object.assign(viewer.shadowMap, { size: 2048, softShadows: true, maximumDistance: 900, darkness: 0.45 });
    tiles.shadows = mood.high ? C.ShadowMode.RECEIVE_ONLY : C.ShadowMode.DISABLED;
    rays.enabled = mood.high || mood.dusk;
    $('o-plane').textContent = `Aereo: ${kind}`;
    $('o-time').textContent = `Ora: ${mood.dusk ? 'tramonto' : 'giorno'}`;
    $('o-fx').textContent = `Effetti: ${mood.high ? 'alti' : 'leggeri'}`;
  }
  const flip = k => { mood[k] = !mood[k]; keep.set('volo-ora', mood.dusk ? 'tramonto' : 'giorno'); keep.set('volo-effetti', mood.high ? 'alti' : 'leggeri'); light(); };
  $('o-time').onclick = () => flip('dusk');
  $('o-plane').onclick = () => {
    kind = kind === 'elica' ? 'caccia' : 'elica';
    craft = CRAFTS[kind];
    keep.set('volo-aereo', kind);
    const seen = plane.show;
    plane.show = false;
    plane = kind === 'caccia' ? jetModel : propModel;
    plane.show = seen;
    if (s.mode === 'menu' || s.mode === 'end') $('text').textContent = intro();
    light();
  };
  $('o-fx').onclick = () => flip('high');
  function aimSun() {
    glare = 0;
    jet.at.w = 0;
    if (!mood.high) return;
    V.normalize(scene.context.uniformState.sunPositionWC, sunDir);
    if (s.mode === 'fly' || s.mode === 'lift' || (s.mode === 'pause' && s.was === 'fly')) {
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
  const places = PLACES.map(([name, lon, lat]) => ({ name, p: local(lon, lat, 0) }));
  const gates = COURSE.map(([name, lon, lat, h]) => ({ name, p: local(lon, lat, h) }));
  const start = local(...START), towns = [['Empoli', HOME[0], HOME[1]], ...TOWNS].map(([name, lon, lat, h = 140]) => {
    const el = document.createElement('div');
    el.className = 'town';
    $('hud').append(el);
    return { name, el, p: local(lon, lat, h) };
  });
  const borders = BORDERS.map(b => b.map(([lon, lat]) => local(lon, lat, 0)));
  const within = (b, x, y) => {
    let odd = false, near = Infinity;
    for (let i = 0, j = b.length - 1; i < b.length; j = i++) {
      const p = b[j], q = b[i], dx = q.x - p.x, dy = q.y - p.y, t = clamp(((x - p.x) * dx + (y - p.y) * dy) / (dx * dx + dy * dy), 0, 1);
      near = Math.min(near, Math.hypot(x - p.x - dx * t, y - p.y - dy * t));
      if ((p.y > y) !== (q.y > y) && x < p.x + dx * (y - p.y) / dy) odd = !odd;
    }
    return odd || near < EDGE;
  };
  // dentro il cerchio di Empoli, un comune intero o un corridoio verso i paesi
  const inside = (x, y) => Math.hypot(x, y) < LIMIT || borders.some(b => within(b, x, y)) || towns.some(({ p }) => { const t = clamp((x * p.x + y * p.y) / (p.x * p.x + p.y * p.y || 1), 0, 1); return Math.hypot(x - p.x * t, y - p.y * t) < WIDE; });
  gates.forEach((g, i) => {
    const a = i ? gates[i - 1].p : start, b = gates[i + 1]?.p || g.p, l = V.distance(a, g.p), m = V.distance(g.p, b) || 1;
    g.n = V.normalize(new V((g.p.x - a.x) / l + (b.x - g.p.x) / m, (g.p.y - a.y) / l + (b.y - g.p.y) / m, 0), new V());
  });
  await Promise.all(gates.map(async g => {
    g.model = await load('anello.glb');
    g.model.shadows = C.ShadowMode.DISABLED;
    g.model.modelMatrix = pose(g.p, g.n, new V(0, 0, 1), R);
  }));

  // matrice del modello da avanti e alto (assi Cesium: x avanti, y sinistra, z alto)
  function pose(p, f, up, s = 1, out = new C.Matrix4()) {
    const l = V.normalize(V.cross(up, f, new V()), new V()), u = V.cross(f, l, new V());
    const m = C.Matrix4.fromArray([f.x * s, f.y * s, f.z * s, 0, l.x * s, l.y * s, l.z * s, 0, u.x * s, u.y * s, u.z * s, 0, p.x, p.y, p.z, 1]);
    return C.Matrix4.multiply(enu, m, out);
  }

  const s = { p: V.clone(start), yaw: 0, pitch: 0, roll: 0, v: craft.cruise, mode: 'menu', race: false, next: 0, time: 0, crashes: 0, wait: 0, view: 0, invert: false, burn: 0, f: new V(0, 1, 0), u: new V(0, 0, 1) };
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

  // audio: reattori, anello, botto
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
  function paint() {
    gates.forEach((g, i) => {
      g.model.show = s.race && i >= s.next && i < s.next + 3;
      g.model.color = i === s.next ? C.Color.fromCssColorString('#f6d32d') : C.Color.WHITE.withAlpha(0.45);
    });
    $('time').hidden = $('mark').hidden = !s.race;
    if (s.race && gates[s.next]) { $('goal-name').textContent = gates[s.next].name; $('goal-n').textContent = `${s.next + 1} di ${gates.length}`; }
  }
  function begin(race) {
    track(`${race ? 'giro' : 'volo-libero'}-${kind}`);
    sound();
    keys.clear();
    Object.assign(s, { race, next: 0, time: 0, crashes: 0, wait: 0, mode: 'fly' });
    place(start, heading(start, gates[0].p));
    $('panel').hidden = true;
    $('hud').hidden = false;
    ghost = null;
    body.show = sail.show = rope.show = false;
    plane.show = true;
    detail();
    document.activeElement?.blur();
    paint();
    note(race ? 'Attraversa gli anelli gialli!' : 'Buon volo!');
  }
  const active = () => ['fly', 'air', 'walk', 'lift'].includes(s.mode);
  const buttons = (a, fa, b, fb) => { $('opts').hidden = false; $('race').textContent = a; $('race').onclick = fa; $('free').textContent = b; $('free').onclick = fb; $('buttons').hidden = false; $('race').focus(); };
  const menu = () => buttons('Giro dei monumenti', () => begin(true), 'Volo libero', () => begin(false));
  function pause() {
    if (!active()) return;
    s.was = s.mode;
    s.mode = 'pause';
    say('Pausa', s.race ? `${clock(s.time)}, anello ${s.next + 1} di ${gates.length}` : 'Volo libero');
    buttons('Riprendi', resume, 'Menu', () => { s.mode = 'menu'; $('hud').hidden = true; say('Volo su Empoli', intro()); menu(); });
  }
  function resume() { keys.clear(); s.mode = s.was; $('panel').hidden = true; document.activeElement?.blur(); }
  const intro = () => `Passa dentro ${gates.length} anelli sopra le piazze e i monumenti. Ogni schianto costa ${PENALTY} secondi.${store.get() ? `\nIl tuo record: ${clock(store.get())}` : ''}`;
  function finish() {
    track(`giro-finito-${kind}`);
    s.mode = 'end';
    const old = store.get(), best = !old || s.time < old;
    if (best) store.set(s.time);
    ding([523, 659, 784, 1047], 0.8);
    say(best ? 'Nuovo record!' : 'Giro completato', `Tempo: ${clock(s.time)}\nSchianti: ${s.crashes}\n${best ? (old ? `Record precedente: ${clock(old)}` : 'È il tuo primo giro.') : `Record: ${clock(old)}`}`);
    menu();
  }
  function crash() {
    s.crashes++;
    s.mode = 'crash';
    s.wait = 1.6;
    if (s.race) s.time += PENALTY;
    boom();
    $('flash').classList.add('on');
    setTimeout(() => $('flash').classList.remove('on'), 60);
    note(s.race ? `Schianto! +${PENALTY} secondi` : 'Schianto!');
    plane.show = false;
  }
  function respawn() {
    if (!s.race) {
      // in volo libero si riparte sopra il punto dello schianto
      place(new V(s.p.x, s.p.y, s.p.z + 160), s.yaw);
      plane.show = true;
      s.mode = 'fly';
      return;
    }
    const g = gates[s.next - 1], from = g ? g.p : start, to = gates[s.next].p;
    place(new V(from.x, from.y, Math.max(from.z, 60) + 15), heading(from, to));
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

  const carto = new C.Cartographic(), tmp = new V();
  function roof(p) {
    C.Cartographic.fromCartesian(world(p, tmp), undefined, carto);
    const h = tiles.getHeight(carto, scene);
    // il piano tangente si stacca dalla curva terrestre: si confrontano quote vere
    return h === undefined ? null : carto.height - h;
  }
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
  // quota della superficie (strada, tetto, chioma) sotto un punto; quella nota se lì non è ancora caricata
  const probe = new V();
  function surf(x, y) {
    V.fromElements(x, y, man.p.z, probe);
    const c = roof(probe);
    return c === null ? null : man.p.z - c;
  }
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
    Object.assign(man, { p: new V(s.p.x, s.p.y, s.p.z - 1.5), yaw: s.yaw, vx: s.f.x * Math.min(s.v, 70), vy: s.f.y * Math.min(s.v, 70), vz: 2, chute: false, ground: false, look: -0.4, t: 0 });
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
      const g = surf(man.p.x + x + x / m * 0.6, man.p.y + y + y / m * 0.6);
      if (g !== null && g - man.p.z > rise) continue;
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
    const g = surf(man.p.x, man.p.y);
    if (g !== null) man.floor = g;
    if (!man.chute && man.t > 0.6 && man.p.z - man.floor < 75) { open_(); note('Paracadute aperto'); }
    if (man.p.z <= man.floor + 0.05) {
      Object.assign(man, { vz: 0, ground: true, look: -0.15 });
      man.p.z = man.floor;
      sail.show = false;
      s.mode = 'walk';
      detail();
      cam.p = null;
      ding([392, 523], 0.3);
      note(`Atterrato: ${near().name}`, 2200);
    }
  }
  function walk(dt) {
    const a = axis(), run = on('ShiftLeft', 'ShiftRight');
    man.yaw += a.x * 2.3 * dt;
    man.v += (a.y * (a.y < 0 ? 2.5 : run ? 9.5 : 4.5) - man.v) * ease(9, dt);
    const d = man.v * dt;
    if (Math.abs(man.v) > 0.05 && !slide(Math.sin(man.yaw) * d, Math.cos(man.yaw) * d, 0.75)) man.v = 0;
    man.step += Math.abs(d) * (run ? 1.9 : 2.3);
    const g = surf(man.p.x, man.p.y);
    if (g !== null) man.floor = g;
    if (man.ground && on('Space')) { man.vz = 5.6; man.ground = false; }
    if (man.ground && man.p.z - man.floor > 0.6) man.ground = false;
    if (man.ground) man.p.z += (man.floor - man.p.z) * ease(18, dt);
    else {
      man.vz -= 15 * dt;
      man.p.z += man.vz * dt;
      if (man.p.z <= man.floor && man.vz <= 0) { man.p.z = man.floor; man.vz = 0; man.ground = true; }
    }
  }
  function lift(dt) {
    const T = 2.6, sx = Math.sin(man.yaw), sy = Math.cos(man.yaw), top = man.from.z + 60;
    man.t += dt;
    const d = (man.t - T) * Math.max(craft.cruise, 60), k = clamp((man.t - 1.1) / (T - 1.1), 0, 1);
    V.fromElements(man.from.x + sx * d, man.from.y + sy * d, top, s.p);
    s.f = new V(sx, sy, 0);
    s.u = new V(0, 0, 1);
    man.p.z = man.from.z + (top - 3 - man.from.z) * k * k;
    rope.show = man.t > 0.9;
    if (rope.show) rope.positions = [world(s.p), world(new V(man.p.x, man.p.y, man.p.z + 1.6))];
    if (man.t < T) return;
    rope.show = body.show = false;
    s.mode = 'fly';
    place(new V(man.p.x, man.p.y, top), man.yaw);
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
    if (s.safe <= 0 && (hits > 1 || s.p.z < -60)) return crash();
    if (!s.race) return;
    const g = gates[s.next], a_ = V.dot(V.subtract(old, g.p, new V()), g.n), b = V.dot(V.subtract(s.p, g.p, new V()), g.n);
    if (a_ * b <= 0 && a_ !== b && V.distance(V.lerp(old, s.p, a_ / (a_ - b), new V()), g.p) < R) {
      s.next++;
      if (s.next === gates.length) { gates.at(-1).model.show = false; return finish(); }
      ding([784, 1175]);
      note(`${g.name} ✓`, 900);
      paint();
    }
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
    if (!s.race) { const n = near(); $('goal-name').textContent = n.name; $('goal-n').textContent = `${Math.round(n.d)} m`; }
    for (const t of towns) {
      const d = V.distance(me, t.p), w = world(t.p), show = !s.race && s.mode !== 'walk' && d > 1200 && V.dot(V.subtract(w, camera.positionWC, new V()), camera.directionWC) > 0, pt = show && scene.cartesianToCanvasCoordinates(w, win);
      const n = $('nav').getBoundingClientRect(), y = pt ? clamp(pt.y, 130, innerHeight - 200) : 0;
      // non si sovrappone alla mappa laterale
      t.el.hidden = !pt || pt.x < 0 || pt.x > innerWidth || (pt.x > n.left - 70 && pt.x < n.right + 70 && y < n.bottom + 34);
      if (!t.el.hidden) { t.el.textContent = `${t.name} ${(d / 1000).toFixed(1)} km`; t.el.style.transform = `translate(${pt.x}px, ${y}px) translate(-50%, -100%)`; }
    }
    if (!s.race || !gates[s.next]) return;
    $('time').textContent = clock(s.time);
    const g = world(gates[s.next].p), W = innerWidth, H = innerHeight, m = $('mark');
    const v = V.subtract(g, camera.positionWC, new V()), front = V.dot(v, camera.directionWC) > 0, x = V.dot(v, camera.rightWC), y = V.dot(v, camera.upWC);
    const pt = front && scene.cartesianToCanvasCoordinates(g, win), inside = pt && pt.x > 50 && pt.x < W - 50 && pt.y > 90 && pt.y < H - 130;
    let px, py, rot;
    if (inside) { px = pt.x; py = pt.y; rot = Math.PI; }
    else { const l = Math.hypot(x, y) || 1, k = Math.min((W / 2 - 60) / Math.abs(x / l || 1e-6), (H / 2 - 140) / Math.abs(y / l || 1e-6)); px = W / 2 + x / l * k; py = H / 2 - y / l * k; rot = Math.atan2(x, y); }
    m.style.transform = `translate(${px}px, ${py}px) translate(-50%, ${inside ? '-140%' : '-50%'})`;
    m.firstElementChild.style.transform = `rotate(${rot}rad)`;
    m.lastElementChild.textContent = `${Math.round(V.distance(me, gates[s.next].p))} m`;
  }

  // ---- mappa laterale: gira con chi gioca, la direzione di marcia è in alto ----
  const pics = [['mappa-centro.webp', -1600, 1600, 3200], ['mappa.webp', -13500, 14500, 33000]].map(([src, x, y, size]) => { const img = new Image(); img.src = src; return { img, x, y, size }; });
  const dial = $('nav-map'), pen = dial.getContext('2d'), rows = Array.from({ length: 4 }, () => { const li = document.createElement('li'); li.innerHTML = '<i></i><span></span><b></b>'; $('nav-list').append(li); return li; });
  let reachM = 700, closest = [], listT = 0;
  const far = d => d < 1000 ? `${Math.round(d / 10) * 10} m` : `${(d / 1000).toFixed(1).replace('.', ',')} km`;
  function navigate(dt) {
    const me = who(), yaw = s.mode === 'fly' ? s.yaw : man.yaw, box = dial.clientWidth, dpr = Math.min(devicePixelRatio, 2);
    if (!box) return;
    if (dial.width !== box * dpr) dial.width = dial.height = box * dpr;
    const goal = s.mode === 'walk' ? 180 : s.mode === 'air' ? 400 : clamp(s.v * 14, 600, 2600);
    reachM += (goal - reachM) * ease(1.5, dt);
    const r = box / 2, k = r / reachM, turn = (x, y) => { const dx = (x - me.x) * k, dy = -(y - me.y) * k, c = Math.cos(yaw), n = Math.sin(yaw); return [dx * c + dy * n, dy * c - dx * n]; };
    pen.setTransform(dpr, 0, 0, dpr, 0, 0);
    pen.clearRect(0, 0, box, box);
    pen.save();
    pen.beginPath(); pen.arc(r, r, r - 1, 0, 7); pen.clip();
    pen.fillStyle = '#3a3f3a'; pen.fillRect(0, 0, box, box);
    pen.translate(r, r); pen.rotate(-yaw); pen.scale(k, k); pen.translate(-me.x, me.y);
    const center = Math.max(Math.abs(me.x), Math.abs(me.y)) + reachM * 0.4 < 1600 && reachM < 1300;
    for (const p of center ? [pics[1], pics[0]] : [pics[1]]) if (p.img.complete && p.img.naturalWidth) pen.drawImage(p.img, p.x, -p.y, p.size, p.size);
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
    for (const p of [...closest].reverse()) spot(p.p.x, p.p.y, '#f6d32d', 4.5);
    if (s.race) for (let i = Math.min(s.next + 2, gates.length - 1); i >= s.next; i--) spot(gates[i].p.x, gates[i].p.y, i === s.next ? '#ff7a2a' : '#ffffff', i === s.next ? 6.5 : 4);
    pen.fillStyle = '#ffffff'; pen.strokeStyle = '#141414'; pen.lineWidth = 2;
    pen.beginPath(); pen.moveTo(0, -10); pen.lineTo(7, 8); pen.lineTo(0, 4); pen.lineTo(-7, 8); pen.closePath(); pen.stroke(); pen.fill();
    const nx = -Math.sin(yaw) * (r - 26), ny = -Math.cos(yaw) * (r - 26);
    pen.beginPath(); pen.arc(nx, ny, 8, 0, 7); pen.fillStyle = '#141414'; pen.fill();
    pen.fillStyle = '#ffffff'; pen.font = '700 11px "JetBrains Mono", monospace'; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillText('N', nx, ny + 0.5);
    pen.restore();
    if ((listT -= dt) <= 0) {
      listT = 0.4;
      closest = places.map(p => ({ ...p, d: Math.hypot(p.p.x - me.x, p.p.y - me.y) })).sort((a, b) => a.d - b.d).slice(0, 4);
      rows.forEach((li, i) => { li.children[1].textContent = closest[i].name; li.children[2].textContent = far(closest[i].d); });
    }
    rows.forEach((li, i) => { const p = closest[i].p; li.firstElementChild.style.transform = `rotate(${Math.atan2(p.x - me.x, p.y - me.y) - yaw}rad)`; });
  }

  // il campo visivo si apre con la velocità
  const lens = dt => { const f = 1.05 + (s.mode === 'fly' ? clamp((s.v - craft.cruise) / (craft.fast - craft.cruise), 0, 1) * (kind === 'caccia' ? 0.3 : 0.12) : 0); camera.frustum.fov += (f - camera.frustum.fov) * ease(3, dt); };
  const wobble = new C.Matrix4();
  function step(dt) {
    lens(dt);

    const labels = { fly: 'Paracadute', air: man.chute ? '' : 'Apri', walk: 'Chiama aereo' }[s.mode] || '';
    if ($('act').dataset.t !== labels) { $('act').dataset.t = labels; $('act').hidden = !labels; $('act').textContent = labels + (COARSE ? '' : ' [B]'); }
    if (COARSE) {
      $('touch').hidden = !active();
      $('t1').hidden = $('t2').hidden = s.mode !== 'fly' && s.mode !== 'walk';
      $('t1').textContent = s.mode === 'walk' ? 'Salta' : 'Gas';
      $('t2').textContent = s.mode === 'walk' ? 'Corri' : 'Rallenta';
    }
    if (s.race && active()) s.time += dt;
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
    else if (s.mode === 'menu' || s.mode === 'end') {
      // il menu guarda dal punto di partenza, così la città lungo il percorso è già caricata
      const y = heading(start, gates[0].p);
      camera.setView({ destination: world(new V(start.x - Math.sin(y) * 19, start.y - Math.cos(y) * 19, start.z + 5.5)), orientation: { direction: dir(V.normalize(new V(Math.sin(y), Math.cos(y), -0.13), new V())), up: dir(new V(0, 0, 1)) } });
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
  setInterval(() => document.body.style.setProperty('--foot', `${Math.ceil(innerHeight - credits.getBoundingClientRect().top) + 10}px`), 1000);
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
  paint();
  let ready = false;
  const open = () => { if (!ready) { ready = true; $('text').textContent = intro(); menu(); } };
  light();
  step(0);
  tiles.allTilesLoaded.addEventListener(open);
  setTimeout(open, 60000);
  window.volo = { local, get agl() { return agl; }, get kind() { return kind; }, get closest() { return closest; }, mood, flip, light, cone, inside, towns, man, act, near, surf, stick, s, keys, gates, tiles, viewer, roof, begin, crash };
}
