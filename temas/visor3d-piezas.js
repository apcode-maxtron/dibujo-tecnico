/* =====================================================================
   Piezas en 3D con sus vistas (tema 14) y el juego «Adivina la vista».
   El motor está en visor3d.js.
   Una pieza se hace con cubos de 10 mm, como un juego de construcción:
     x  hacia la derecha, y  hacia delante, z  hacia arriba
   Un cubo puede estar cortado por la diagonal: así salen rampas y biseles.
   Las vistas, con sus aristas ocultas, se calculan a partir de los cubos.
   ===================================================================== */
(function () {
  var V = window.Visor3D, E = V.escenas, crea = V.crea;
  var ISO = Math.asin(1 / Math.sqrt(3)) * 180 / Math.PI, HUECO = 0.8;          // separación entre vistas: el doble de HUECO, en cubos
  var MIRAR = [['Isométrica', -45, ISO], ['Alzado', 0, 0], ['Planta', 0, 90], ['Perfil izquierdo', -90, 0]];
  function mirar(v) { return { vistas: v, ojo: function () { return { H: 0, D: Infinity }; } }; }

  /* ---------- Construir piezas ---------- */
  function pieza() {
    var c = {}, P = { c: c };
    function cada(x0, x1, y0, y1, z0, z1, f) { for (var i = x0; i < x1; i++) for (var j = y0; j < y1; j++) for (var k = z0; k < z1; k++) f([i, j, k]); return P; }
    P.pon = function (x0, x1, y0, y1, z0, z1) { return cada(x0, x1, y0, y1, z0, z1, function (q) { c[q] = 1; }); };
    P.quita = function (x0, x1, y0, y1, z0, z1) { return cada(x0, x1, y0, y1, z0, z1, function (q) { delete c[q]; }); };
    /* Corta un cubo por la diagonal. Queda el material pegado a los lados que se dicen: [eje, 0 o 1, eje, 0 o 1] */
    P.bisel = function (x0, x1, y0, y1, z0, z1, l) { return cada(x0, x1, y0, y1, z0, z1, function (q) { c[q] = l; }); };
    /* Rampa que sube n cubos hacia la derecha (s = 1) o hacia la izquierda (s = 0) */
    P.rampa = function (x0, n, y0, y1, z0, s) {
      for (var i = 0; i < n; i++) { var x = s ? x0 + i : x0 + n - 1 - i; P.pon(x, x + 1, y0, y1, z0, z0 + i); P.bisel(x, x + 1, y0, y1, z0 + i, z0 + i + 1, [0, s, 2, 0]); }
      return P;
    };
    P.copia = function () { var o = pieza(); for (var k in c) o.c[k] = c[k]; return o; };
    return P;
  }
  function dentro(l, p, q) {                                                   // ¿está p en el material del cubo que empieza en q?
    if (l === 1) return true; if (!l) return false;
    var a = p[l[0]] - q[l[0]], b = p[l[2]] - q[l[2]]; return (l[1] ? 1 - a : a) + (l[3] ? 1 - b : b) < 1;
  }
  function lleno(c, p) { var q = p.map(Math.floor); return dentro(c[q], p, q); }

  /* Superficie: caras que no tocan otro cubo, y aristas donde cambia la dirección de la cara */
  function superficie(P) {
    var c = P.c, tri = {}, cua = [], ar = {}, m = [0, 0, 0];
    function clave(ps) { return ps.map(String).sort().join('|'); }
    Object.keys(c).forEach(function (k) {
      var q = k.split(',').map(Number), l = c[k]; m = m.map(function (v, i) { return Math.max(v, q[i] + 1); });
      for (var e = 0; e < 3; e++) for (var s = 0; s < 2; s++) {
        var f = (e + 1) % 3, g = (e + 2) % 3, n = [0, 0, 0], ce = q.slice(), es = [[0, 0], [1, 0], [1, 1], [0, 1]].map(function (t) { var p = q.slice(); p[e] += s; p[f] += t[0]; p[g] += t[1]; return p; });
        n[e] = s ? 1 : -1; ce[e] += s; ce[f] += 0.5; ce[g] += 0.5; var ks = [];
        es.forEach(function (p, i) {
          var r = es[(i + 1) % 4], t = [ce, p, r], b = [0, 1, 2].map(function (x) { return (ce[x] + p[x] + r[x]) / 3; });
          if (!dentro(l, b, q)) return; var id = clave(t); ks.push(id); if (tri[id]) delete tri[id]; else tri[id] = { p: t, n: n };
        });
        if (ks.length === 4) cua.push({ p: es, n: n, ks: ks });
      }
      if (l !== 1) {                                                           // la cara inclinada, en dos mitades
        var a = l[0], b = l[2], o = 3 - a - b, h = [0, 0, 0], u = Math.SQRT1_2; h[a] = l[1] ? -u : u; h[b] = l[3] ? -u : u;
        [[0, 0.5], [0.5, 1]].forEach(function (r) {
          var ps = [[r[0], 0], [r[1], 0], [r[1], 1], [r[0], 1]].map(function (t) { var p = q.slice(); p[a] += l[1] ? 1 - t[0] : t[0]; p[b] += l[3] ? t[0] : 1 - t[0]; p[o] += t[1]; return p; });
          tri[clave(ps)] = { p: ps, n: h };
        });
      }
    });
    var caras = [], junta = {};
    function lado(p, r, n) { var id = clave([p, r]); (ar[id] = ar[id] || { p: [p, r], n: [] }).n.push(n.map(function (x) { return x.toFixed(2); }).join()); }
    for (var id in tri) { var t = tri[id]; t.p.forEach(function (p, i) { lado(p, t.p[(i + 1) % t.p.length], t.n); }); }
    cua.forEach(function (x) { if (x.ks.every(function (k) { return tri[k]; })) { caras.push({ p: x.p, n: x.n }); x.ks.forEach(function (k) { junta[k] = 1; }); } });
    for (id in tri) if (!junta[id]) caras.push(tri[id]);
    return { caras: caras, medidas: m, aristas: Object.keys(ar).map(function (k) { return ar[k]; }).filter(function (a) { return a.n.length !== 2 || a.n[0] !== a.n[1]; }).map(function (a) { return a.p; }) };
  }

  /* ---------- Vistas ----------
     h y v: ancho y alto en el papel. d: hacia el que mira. m = medidas de la pieza */
  var VISTA = {
    alzado: { d: [0, 1, 0], f: function (p) { return [p[0], p[2]]; } },
    planta: { d: [0, 0, 1], f: function (p, m) { return [p[0], m[1] - p[1]]; } },
    perfil: { d: [-1, 0, 0], f: function (p) { return [p[1], p[2]]; } },
    derecho: { d: [1, 0, 0], f: function (p, m) { return [m[1] - p[1], p[2]]; } },
    posterior: { d: [0, -1, 0], f: function (p, m) { return [m[0] - p[0], p[2]]; } },
    inferior: { d: [0, 0, -1], f: function (p) { return [p[0], p[1]]; } }
  };
  /* Lista de segmentos [a, b, vista], ya unidos. Un tramo se ve si desde uno de sus dos lados no hay material delante */
  function vista(P, S, n) {
    var W = VISTA[n], d = W.d, m = S.medidas, tr = {};
    S.aristas.forEach(function (a) {
      var pa = W.f(a[0], m), pb = W.f(a[1], m), l = Math.max(Math.abs(pa[0] - pb[0]), Math.abs(pa[1] - pb[1])); if (l < 1e-6) return;
      var k = Math.round(l * 2), i;
      for (i = 0; i < k; i++) {
        var p = [0, 1, 2].map(function (x) { return a[0][x] + (a[1][x] - a[0][x]) * (i + 0.5) / k; }), u = [0, 1, 2].map(function (x) { return a[1][x] - a[0][x]; });
        var w = [u[1] * d[2] - u[2] * d[1], u[2] * d[0] - u[0] * d[2], u[0] * d[1] - u[1] * d[0]], lw = Math.hypot(w[0], w[1], w[2]);
        var ve = [0.01, -0.01].some(function (s) { for (var t = 0.03; t < 8; t += 0.12) if (lleno(P.c, p.map(function (x, j) { return x + w[j] / lw * s + d[j] * t; }))) return false; return true; });
        var A = [pa[0] + (pb[0] - pa[0]) * i / k, pa[1] + (pb[1] - pa[1]) * i / k], B = [pa[0] + (pb[0] - pa[0]) * (i + 1) / k, pa[1] + (pb[1] - pa[1]) * (i + 1) / k];
        if (A[0] > B[0] || (A[0] === B[0] && A[1] > B[1])) { var x = A; A = B; B = x; }
        var id = A + ';' + B; tr[id] = { a: A, b: B, ve: ve || !!(tr[id] && tr[id].ve) };
      }
    });
    var ls = Object.keys(tr).sort().map(function (k) { return tr[k]; }), sal = [];
    ls.sort(function (a, b) { return a.a[0] - b.a[0] || a.a[1] - b.a[1]; }).forEach(function (t) {
      var u = [t.b[0] - t.a[0], t.b[1] - t.a[1]], j = sal.filter(function (s) { return s.ve === t.ve && s.b[0] === t.a[0] && s.b[1] === t.a[1] && Math.sign(s.b[0] - s.a[0]) === Math.sign(u[0]) && Math.sign(s.b[1] - s.a[1]) === Math.sign(u[1]); })[0];
      if (j) j.b = t.b; else sal.push(t);
    });
    return sal.sort(function (a, b) { return a.ve - b.ve; });
  }
  function firma(v) { return v.map(function (s) { return s.a + '>' + s.b + s.ve; }).sort().join(' '); }

  /* ---------- Dibujo ---------- */
  function hoja() {
    var d = { piezas: [], papel: [], planos: [], canto: true, lectura: '' }, O = { d: d };
    function anade(l) { return function (p, cl, x) { var z = { p: p, cl: cl }; for (var k in x) z[k] = x[k]; d[l].push(z); return O; }; }
    O.esp = anade('piezas'); O.pap = anade('papel');
    /* La pieza, a 10 mm por cubo, con su esquina en o */
    O.pieza = function (S, o, cristal) {
      function q(p) { return [0, 1, 2].map(function (i) { return 10 * p[i] + o[i]; }); }
      S.caras.forEach(function (f) { O.esp(f.p.map(q), cristal ? 'v-cri' : 'v-ter', { cara: f.n }); });
      S.aristas.forEach(function (a) { O.esp(a.map(q), 't-out', { capa: 9 }); });
      for (var e = 0; e < 3; e++) for (var i = 0; i <= S.medidas[e]; i++) { var n = [0, 0, 0]; n[e] = 1; d.planos.push({ n: n, d: 10 * i + o[e] }); }
      S.caras.forEach(function (f) { if (f.n.every(function (x) { return Math.abs(x) < 0.99; })) { var p = q(f.p[0]); d.planos.push({ n: f.n, d: f.n[0] * p[0] + f.n[1] * p[1] + f.n[2] * p[2] }); } });   // y las caras inclinadas
      return O;
    };
    /* Una vista en el papel, con su esquina de abajo a la izquierda en (x, y) */
    O.vista = function (v, x, y) { v.forEach(function (s) { O.pap([[10 * s.a[0] + x, 10 * s.a[1] + y], [10 * s.b[0] + x, 10 * s.b[1] + y]], s.ve ? 't-out' : 't-hid'); }); return O; };
    O.lee = function (t) { d.lectura = t; return d; };
    return O;
  }
  /* Dónde va cada vista en el sistema europeo, con el alzado en el origen */
  function sitio(n, m) { var g = 20 * HUECO; return { alzado: [0, 0], planta: [0, -g - 10 * m[1]], perfil: [10 * m[0] + g, 0] }[n]; }
  function marco(m) { var g = 20 * HUECO; return [-3, 10 * (m[0] + m[1]) + g + 3, -g - 10 * m[1] - 3, 10 * m[2] + 3]; }
  function prepara(P) { var S = superficie(P), v = {}; return { P: P, S: S, m: S.medidas, v: function (n) { return v[n] = v[n] || vista(P, S, n); } }; }
  function centro(m, c) { return [(c.x[1] - 10 * m[0]) / 2, (c.y[1] - 10 * m[1]) / 2, (c.z[1] - 10 * m[2]) / 2]; }

  /* ---------- Las piezas ---------- */
  var PIEZAS = {
    ejercicio: function () { return pieza().pon(0, 5, 0, 4, 0, 1).pon(0, 5, 0, 2, 1, 2).pon(3, 5, 0, 2, 2, 3).quita(1, 3, 0, 1, 0, 2).quita(0, 1, 3, 4, 0, 1); },       // 14.3
    ele: function () { return pieza().pon(0, 5, 0, 4, 0, 1).pon(0, 5, 0, 1, 1, 3); },                                                                              // 14.6, paso 2
    perspectiva: function () { return PIEZAS.ele().pon(4, 5, 1, 3, 1, 2).quita(1, 3, 0, 1, 2, 3).quita(0, 2, 3, 4, 0, 1); },                                       // 14.6, acabada
    rampa: function () { return pieza().pon(0, 5, 0, 4, 0, 1).rampa(1, 2, 0, 2, 1, 1).pon(3, 5, 0, 2, 1, 3).quita(3, 4, 0, 1, 0, 3); },
    tunel: function () { return pieza().pon(0, 5, 0, 3, 0, 2).pon(1, 4, 0, 1, 2, 3).quita(2, 3, 0, 3, 0, 1).quita(0, 1, 2, 3, 1, 2); },
    bisel: function () { return pieza().pon(0, 4, 0, 4, 0, 2).pon(0, 2, 0, 2, 2, 3).bisel(0, 1, 3, 4, 0, 2, [0, 1, 1, 0]).quita(3, 4, 3, 4, 1, 2); },
    escalera: function () { return pieza().pon(0, 4, 0, 4, 0, 1).pon(0, 4, 0, 3, 1, 2).pon(0, 3, 0, 1, 2, 3).quita(1, 2, 2, 4, 0, 2); },
    torre: function () { return pieza().pon(0, 5, 0, 3, 0, 1).pon(2, 4, 1, 3, 1, 3).rampa(4, 1, 1, 3, 1, 0).quita(0, 1, 0, 1, 0, 1).quita(3, 4, 2, 3, 2, 3); },
    tejado: function () { return pieza().pon(0, 4, 0, 3, 0, 1).rampa(0, 2, 0, 3, 1, 1).rampa(2, 2, 0, 3, 1, 0).quita(1, 3, 0, 1, 0, 1); },
    canal: function () { return pieza().pon(0, 5, 0, 3, 0, 3).quita(1, 4, 0, 3, 2, 3).quita(2, 3, 1, 3, 1, 2).quita(4, 5, 2, 3, 1, 3); },
    silla: function () { return pieza().pon(0, 3, 0, 4, 0, 1).pon(0, 3, 0, 1, 1, 3).pon(0, 1, 1, 3, 1, 2).bisel(2, 3, 0, 1, 2, 3, [0, 0, 2, 0]).quita(1, 2, 3, 4, 0, 1); }
  }, hechas = {};
  function dame(n) { return hechas[n] = hechas[n] || prepara(PIEZAS[n]()); }

  /* =====================================================================
     14.3  Figuras
     ===================================================================== */

  /* Los tres planos con las vistas, que se abren hasta quedar como en el papel */
  E['pieza-despliegue'] = function () {
    var X = dame('ejercicio'), m = X.m, h = 10 * HUECO, A = [5, 2, 3];
    return crea({
      titulo: 'Pieza con sus tres vistas en los planos de proyección', caja: { x: [-h, 72], y: [-h, 44], z: [-8, 34] }, conica: mirar([['En el espacio', -34, 26], ['De frente', 0, 0], ['Desde arriba', 0, 90], ['De perfil', -90, 0]]),
      mandos: [{ k: 't', t: 'Abrir los planos', min: 0, max: 100, paso: 2, v: 0, u: ' %' }], conmuta: [{ k: 'q', t: 'Quitar la pieza' }],
      hace: function (e) {
        var O = hoja(), w = e.t * Math.PI / 200, c = Math.cos(w), s = Math.sin(w), x1 = 10 * m[0] + h, z1 = 10 * m[2] + 4, f = 10 * m[1] + 2 * h;
        // Punto de cada plano: t es la distancia a la charnela
        var en = {
          alzado: function (p) { return [p[0], -h, p[1]]; },
          planta: function (p) { var t = h + 10 * m[1] - p[1]; return [p[0], -h + t * c, -h - t * s]; },
          perfil: function (p) { var t = h + p[0]; return [x1 + t * s, -h + t * c, p[1]]; }
        };
        O.esp([[-h, -h, -h], [x1, -h, -h], [x1, -h, z1], [-h, -h, z1]], 'v-pv');
        O.esp([[-h, -h, -h], [x1, -h, -h], [x1, -h + f * c, -h - f * s], [-h, -h + f * c, -h - f * s]], 'v-ph');
        O.esp([[x1, -h, -h], [x1, -h, z1], [x1 + f * s, -h + f * c, z1], [x1 + f * s, -h + f * c, -h]], 'v-pf');
        O.d.planos = [{ n: [0, 1, 0], d: -h, antes: 1 }, { n: [0, s, c], d: -h * s - h * c, antes: 1 }, { n: [c, -s, 0], d: x1 * c + h * s, antes: 1 }];
        if (!e.q) O.pieza(X.S, [0, 0, 0]);
        ['alzado', 'planta', 'perfil'].forEach(function (n) {
          X.v(n).forEach(function (l) { O.esp([l.a, l.b].map(function (p) { return en[n]([10 * p[0], 10 * p[1]]); }), l.ve ? 't-out' : 't-hid'); });
          var o = sitio(n, m), a = VISTA[n].f(A, m), p = [10 * a[0], 10 * a[1]], q = en[n](p); O.vista(X.v(n), o[0], o[1]);
          if (!e.q && !e.t) O.esp([[50, 20, 30], q], 'v-arco');
          O.esp([q], 't-tra', { r: 2.8 }).pap([[p[0] + o[0], p[1] + o[1]]], 't-tra', { t: 'A' });
        });
        if (!e.q) O.esp([[50, 20, 30]], 't-tra', { t: 'A', r: 3.2, capa: 9 });
        // Abiertos ocupan casi el doble: se aleja el dibujo a la vez que se abren, para que quepa
        var r = Math.pow(s, 0.5), k = 1 - 0.37 * r, de = [25 + 28 * r, 20 - 28 * r, 13 - 32 * r], a = [25, 20, 13];
        O.d.piezas.forEach(function (z) { z.p = z.p.map(function (p) { return p.map(function (v, i) { return (v - de[i]) * k + a[i]; }); }); });
        O.d.planos.forEach(function (p) { p.d = p.n.reduce(function (t, v, i) { return t + v * (a[i] - k * de[i]); }, k * p.d); });
        O.d.marco = marco(m);
        return O.lee(e.t < 100 ? 'Cada vista se proyecta en el plano que queda detrás de la pieza\nAl abrir los planos, la planta baja y el perfil izquierdo gira a la derecha' : 'Los tres planos ya son uno solo, el del papel. Pulsa «De frente»\nA está en la misma vertical en alzado y planta, y a la misma altura en alzado y perfil');
      }
    });
  };

  /* Varias piezas para girar */
  E['pieza-vistas'] = function () {
    var L = [['Ejercicio resuelto', 'ejercicio'], ['Con rampa', 'rampa'], ['Con canal', 'canal'], ['Con bisel', 'bisel'], ['Con túnel', 'tunel']];
    return crea({
      titulo: 'Pieza', caja: { x: [0, 50], y: [0, 40], z: [0, 30] }, conica: mirar(MIRAR), casos: L.map(function (l) { return l[0]; }), conmuta: [{ k: 'c', t: 'Hacerla transparente' }],
      hace: function (e, c) {
        var X = dame(L[e.caso][1]), O = hoja().pieza(X.S, centro(X.m, c), e.c), oc = 0; O.d.marco = marco(X.m);
        ['alzado', 'planta', 'perfil'].forEach(function (n) { var o = sitio(n, X.m); O.vista(X.v(n), o[0], o[1]); if (X.v(n).some(function (s) { return !s.ve; })) oc++; });
        return O.lee('Mide ' + X.m.map(function (v) { return 10 * v; }).join(' × ') + ' mm (ancho, fondo y alto)\n' + (oc ? 'Hay aristas ocultas en ' + (oc === 1 ? 'una vista' : oc + ' vistas') + '. Con la pieza transparente se ve de dónde salen' : 'No hay aristas ocultas en estas tres vistas'));
      }
    });
  };

  /* 14.6  La pieza del ejercicio, paso a paso */
  E['pieza-pasos'] = function () {
    var L = [['ele', 'La base y la pared de atrás forman la L del perfil'], ['perspectiva', 'Se quitan el rebaje de la pared y la esquina de la base, y se añade el bloque de la derecha']];
    return crea({
      titulo: 'Pieza dentro de su caja envolvente', caja: { x: [0, 50], y: [0, 40], z: [0, 30] }, conica: mirar(MIRAR), casos: ['1. La caja', '2. El volumen principal', '3. Los detalles'],
      hace: function (e) {
        var O = hoja(), X = dame('perspectiva'), v = [], i, j, k; O.d.marco = marco(X.m);
        for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) for (k = 0; k < 2; k++) v.push([50 * i, 40 * j, 30 * k]);
        v.forEach(function (a, x) { v.slice(x + 1).forEach(function (b) { if ((a[0] !== b[0]) + (a[1] !== b[1]) + (a[2] !== b[2]) === 1) O.esp([a, b], e.caso ? 't-aux' : 't-out'); }); });
        if (e.caso) O.pieza(dame(L[e.caso - 1][0]).S, [0, 0, 0]);
        ['alzado', 'planta', 'perfil'].forEach(function (n) { var o = sitio(n, X.m); O.vista(X.v(n), o[0], o[1]); });
        return O.lee(e.caso ? L[e.caso - 1][1] : 'La caja mide lo mismo que la pieza: 50 × 40 × 30 mm');
      }
    });
  };

  /* =====================================================================
     Juego: ¿cuál es la vista que falta?
     Cada pregunta: pieza, vista que falta y los errores que se ofrecen
     ===================================================================== */
  var NOMBRE = { alzado: 'el alzado', planta: 'la planta', perfil: 'el perfil izquierdo' };
  var ERROR = {
    contraria: { alzado: 'Es la vista posterior: la pieza está mirada desde atrás.', planta: 'Es la vista inferior: la pieza está mirada desde abajo.', perfil: 'Es el perfil derecho. El izquierdo se mira desde la izquierda, y la parte de atrás queda junto al alzado.' },
    todas: 'Alguna línea continua tendría que ir a trazos: desde ahí la tapa el material.',
    faltan: 'Faltan las aristas ocultas. Se dibujan a trazos.',
    otra: 'Casi: a esa pieza le falta un trozo. Compara el contorno y las líneas de dentro con la figura.'
  };
  var CONTRARIA = { alzado: 'posterior', planta: 'inferior', perfil: 'derecho' };
  var RETO = [['escalera', 'perfil', 'contraria', 'faltan'], ['torre', 'planta', 'contraria', 'otra', [2, 3, 1, 2, 2, 3]], ['tejado', 'alzado', 'todas', 'faltan'], ['canal', 'perfil', 'contraria', 'todas'],
    ['silla', 'alzado', 'contraria', 'otra', [0, 1, 1, 3, 1, 2]], ['bisel', 'planta', 'contraria', 'otra', [0, 2, 0, 1, 2, 3]], ['tunel', 'perfil', 'contraria', 'todas'], ['rampa', 'alzado', 'contraria', 'faltan']];
  function opciones(r) {
    var X = dame(r[0]), n = r[1], v = X.v(n), o = [{ v: v, bien: 1 }];
    r.slice(2, 4).forEach(function (t) {
      var w = t === 'contraria' ? X.v(CONTRARIA[n]) : t === 'todas' ? v.map(function (s) { return { a: s.a, b: s.b, ve: true }; }) : t === 'faltan' ? v.filter(function (s) { return s.ve; })
        : (function () { var P = X.P.copia(); P.quita.apply(P, r[4]); return prepara(P).v(n); })();
      o.push({ v: w, por: t === 'contraria' ? ERROR.contraria[n] : ERROR[t] });
    });
    return o;
  }

  E['pieza-reto'] = function () {
    var i = 0, puntos = 0, hecha = false, zona, orden;
    var s = crea({
      titulo: 'Pieza del reto', caja: { x: [0, 50], y: [0, 40], z: [0, 30] }, conica: mirar([['Volver a la isométrica', -45, ISO]]),
      hace: function (e, c) {
        var r = RETO[i], X = dame(r[0]), O = hoja().pieza(X.S, centro(X.m, c)); O.d.marco = marco(X.m);
        ['alzado', 'planta', 'perfil'].forEach(function (n) {
          var o = sitio(n, X.m), a = n === 'perfil' ? X.m[1] : X.m[0], b = n === 'planta' ? X.m[1] : X.m[2];
          if (n !== r[1] || hecha) O.vista(X.v(n), o[0], o[1]);
          else O.pap([[o[0], o[1]], [o[0] + 10 * a, o[1]], [o[0] + 10 * a, o[1] + 10 * b], [o[0], o[1] + 10 * b]], 'v-falta').pap([[o[0] + 5 * a - 3, o[1] + 5 * b - 3]], '', { t: '?' });
        });
        return O.lee('');
      }
    }), antes = s.prepara;
    function dibujo(v) {
      var xs = [], ys = []; v.forEach(function (l) { xs.push(l.a[0], l.b[0]); ys.push(l.a[1], l.b[1]); });
      var w = Math.max.apply(0, xs), h = Math.max.apply(0, ys), k = 18;
      return '<svg viewBox="' + [(-(5 - w) / 2 - 0.2) * k, (-(4 - h) / 2 - 0.2) * k, 5.4 * k, 4.4 * k].join(' ') + '" aria-hidden="true">' + v.map(function (l) { return '<line class="' + (l.ve ? 't-out' : 't-hid') + '" x1="' + l.a[0] * k + '" y1="' + (h - l.a[1]) * k + '" x2="' + l.b[0] * k + '" y2="' + (h - l.b[1]) * k + '"/>'; }).join('') + '</svg>';
    }
    s.prepara = function (fig, pide) {
      antes(fig, pide);
      zona = document.createElement('div'); zona.className = 'reto'; fig.insertBefore(zona, fig.querySelector('.lectura').nextSibling);
      function muestra() {
        var o = opciones(RETO[i]); hecha = false; orden = [[0, 1, 2], [1, 0, 2], [2, 1, 0], [1, 2, 0], [0, 2, 1], [2, 0, 1]][(i * 5 + 3) % 6].map(function (x) { return o[x]; });
        zona.innerHTML = '<p class="reto-p"><b>Pieza ' + (i + 1) + ' de ' + RETO.length + '.</b> ¿Cuál es ' + NOMBRE[RETO[i][1]] + '? En la isométrica, el alzado se mira desde la derecha y el perfil izquierdo, desde la izquierda.</p><div class="reto-op">' +
          orden.map(function (x, j) { return '<button type="button" aria-label="Opción ' + 'ABC'[j] + '">' + dibujo(x.v) + '<span>' + 'ABC'[j] + '</span></button>'; }).join('') + '</div><p class="reto-r" aria-live="polite"></p>';
        s.rehace(); pide();
        [].forEach.call(zona.querySelectorAll('.reto-op button'), function (b, j) { b.addEventListener('click', function () { responde(j); }); });
      }
      function responde(j) {
        if (hecha) return; hecha = true; if (orden[j].bien) puntos++;
        [].forEach.call(zona.querySelectorAll('.reto-op button'), function (b, k) { b.disabled = true; if (orden[k].bien) b.classList.add('bien'); else if (k === j) b.classList.add('mal'); });
        var fin = i === RETO.length - 1, r = zona.querySelector('.reto-r');
        r.innerHTML = '<b>' + (orden[j].bien ? 'Correcto.' : 'No es esa.') + '</b> ' + (orden[j].bien ? 'Ya está colocada con las otras dos.' : orden[j].por + ' La buena es la ' + 'ABC'[orden.findIndex(function (x) { return x.bien; })] + '.') +
          (fin ? ' Has acertado ' + puntos + ' de ' + RETO.length + '.' : '') + ' <button type="button" class="reto-sig">' + (fin ? 'Empezar otra vez' : 'Siguiente pieza') + '</button>';
        s.rehace(); pide();
        r.querySelector('.reto-sig').addEventListener('click', function () { if (fin) { i = 0; puntos = 0; } else i++; muestra(); zona.querySelector('.reto-op button').focus({ preventScroll: true }); });
      }
      muestra();
    };
    return s;
  };

  /* Para comprobar el juego: las tres opciones de cada pregunta tienen que ser distintas */
  V.piezas = { reto: RETO, opciones: opciones, firma: firma, dame: dame };
})();
