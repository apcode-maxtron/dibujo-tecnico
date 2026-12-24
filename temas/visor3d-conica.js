/* =====================================================================
   Figuras 3D del tema 13: sistema cónico.
   El motor está en visor3d.js, y las cuentas y los cuerpos, en
   visor3d-escenas.js. Un punto se escribe [x, y, z], en milímetros:
     x  a la derecha de P (negativa, a la izquierda)
     y  delante del cuadro (negativa, detrás, que es donde está el objeto)
     z  altura sobre el geometral
   El punto de vista es V = [0, D, H], y el cuadro, el plano y = 0.
   ===================================================================== */
(function () {
  var V = window.Visor3D, E = V.escenas, crea = V.crea, esc = V.esc, entre = V.entre, C = V.cuentas, B = V.cuerpos;
  var mas = C.mas, men = C.men, vec = C.vec, uni = C.uni, d3 = C.d3, por = C.por, corta = C.corta, comun = C.comun, mm = C.mm;
  var CUADRO = { n: [0, 1, 0], d: 0 }, SUELO = { n: [0, 0, 1], d: 0 };
  var VISTAS = [['En el espacio', 58, 20], ['Desde el ojo', 0, 0, 1], ['Desde arriba', 0, 90], ['De perfil', 90, 0]];

  /* giro y alto: desde dónde se mira al empezar, si no vale la vista normal */
  function conica(H, D, giro, alto) { return { vistas: giro ? [['En el espacio', giro, alto]].concat(VISTAS.slice(1)) : VISTAS, ojo: function (e) { return { H: e.H || H, D: e.D || D }; } }; }
  function pla(p) { return [p[0], p[2]]; }                                     // punto del cuadro, en el papel

  /* Hoja de dibujo con el punto de vista a una altura H y a una distancia D del cuadro.
     m = [x mínima, x máxima, z mínima, z máxima] de lo que se ve en el papel */
  function hoja(caja, H, D, m) {
    var d = { piezas: [], papel: [], planos: [CUADRO], lectura: '', marco: m }, O = { d: d, caras: [], V: [0, D, H] }, x0 = caja.x[0], x1 = caja.x[1];
    function anade(l) { return function (p, cl, x) { var z = { p: p, cl: cl }; for (var k in x) z[k] = x[k]; d[l].push(z); return O; }; }
    O.esp = anade('piezas'); O.pap = anade('papel');
    /* Algo que está en el plano del cuadro: sale en el espacio y en el papel */
    O.cua = function (p, cl, x) { x = x || {}; var y = {}; for (var k in x) y[k] = x[k]; if (y.en) y.en = pla(y.en); if (y.tp) y.t = y.tp; return O.esp(p, cl, x).pap(p.map(pla), cl, y); };
    /* Perspectiva de un punto: donde el rayo que sale de V corta al cuadro */
    O.per = function (p) { var t = D / (D - p[1]); return [p[0] * t, 0, H + (p[2] - H) * t]; };
    O.rayo = function (p, cl) { return O.esp([O.V, p], cl || 'v-arco'); };
    /* Punto del espacio y su perspectiva. n es su nombre; en el espacio, la perspectiva lleva una comilla */
    O.punto = function (p, n, o) {
      o = o || {}; if (o.rayo) O.rayo(p);
      return O.esp([p], o.cl || 't-pto', { t: n, r: 2.8 }).esp([O.per(p)], 't-tra', { t: o.comilla ? n + '′' : '', r: 2.6 }).pap([pla(O.per(p))], 't-tra', { t: n });
    };
    O.seg = function (a, b, cl, cp, x) { var y = {}; for (var k in x) y[k] = x[k]; if (x && x.en) y.en = pla(O.per(x.en)); return O.esp([a, b], cl, x).esp([O.per(a), O.per(b)], cp).pap([pla(O.per(a)), pla(O.per(b))], cp, y); };
    /* El cuadro, el geometral, LT, LH, V y P. o.suelo = false deja el geometral para la figura */
    O.base = function (o) {
      o = o || {}; var z0 = m[2] < 0 && o.bajo ? m[2] : 0, z1 = caja.z[1], y0 = caja.y[0], y1 = Math.max(caja.y[1], 0);
      if (o.suelo !== false) O.esp([[x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0]], 'v-ph');
      O.esp([[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]], 'v-cdr');
      if (o.horizonte) { O.esp([[x0, 0, H], [x1, 0, H], [x1, D, H], [x0, D, H]], 'v-hor'); d.planos.push({ n: [0, 0, 1], d: H }); }
      d.planos.push(SUELO);
      O.cua([[x0, 0, 0], [x1, 0, 0]], 't-lt').cua([[x0, 0, H], [x1, 0, H]], 't-lt');
      O.esp([[x1, 0, 0]], 'v-nada', { t: 'LT', tc: 't-sua' }).esp([[x1, 0, H]], 'v-nada', { t: 'LH', tc: 't-sua' });
      O.pap([[m[1] - 8, 0]], '', { t: 'LT' }).pap([[m[1] - 8, H]], '', { t: 'LH' });
      O.esp([O.V, [0, D, 0]], 't-ref').esp([O.V, [0, 0, H]], 't-ref').esp([O.V], 't-tra', { t: 'V', r: 4 });
      return O.cua([[0, 0, H]], 't-pto', { t: 'P', r: 2.8 });
    };
    /* Un plano por su traza (corta a LT en M) y su recta límite (corta a LH en N), las dos con pendiente s */
    O.plano = function (a, n, o) {
      o = o || {}; var pl = a.pl, c = { x: caja.x, y: [caja.y[0], 0], z: [0, caja.z[1]] }, p = V.planoEn(pl, c), rojo = o.rojo;
      if (p.length > 2) O.esp(p, rojo ? 'v-pla2' : 'v-pla'); d.planos.push(pl);
      O.enCuadro(a.M, a.u, rojo ? 'v-tr2' : 't-pln', 't' + n, rojo, o.et);
      if (!o.sinLimite) O.enCuadro(a.N, a.u, rojo ? 'v-tr2' : 't-pln', 'l' + n, rojo, o.el);
      if (o.porV) O.esp(V.planoEn({ n: pl.n, d: esc(pl.n, O.V) }, { x: caja.x, y: [0, D], z: [0, caja.z[1]] }), 'v-hor');
      return O;
    };
    /* Recta del cuadro, de borde a borde */
    O.enCuadro = function (p, u, cl, n, rojo, e) {
      var r = V.trozos(p, u, { x: caja.x, y: [-1, 1], z: [0, caja.z[1]] }); if (!r.length) return O;
      var a = r[0].a, b = r[r.length - 1].b; if (b[2] < a[2]) { var t = a; a = b; b = t; }
      return O.cua([a, b], cl, { t: n, en: entre(a, b, e === undefined ? 0.85 : e), tc: rojo ? 'v-rojo' : 'v-azul' });
    };
    O.lee = function (t) { d.lectura = t; return d; };
    return O;
  }
  /* s = pendiente; null, traza y límite verticales */
  function dado(M, N, s, H, D) {
    var u = s === null ? [0, 0, 1] : [1, 0, s], m = [M, 0, 0], n = [N, 0, H];
    return { M: m, N: n, u: u, pl: por(uni(vec(u, men(n, [0, D, H]))), m) };
  }
  function cruce(a, u, b, v) { var t = ((b[0] - a[0]) * v[2] - (b[2] - a[2]) * v[0]) / (u[0] * v[2] - u[2] * v[0]); return mas(a, u, t); }   // dos rectas del cuadro
  function caja8(o, l) { var r = []; [0, 1].forEach(function (i) { [0, 1].forEach(function (j) { [0, 1].forEach(function (k) { r.push([o[0] + i * l[0], o[1] + j * l[1], o[2] + k * l[2]]); }); }); }); return r; }
  /* Un cuerpo y su perspectiva en el cuadro. Las aristas se ven o no según dónde esté V */
  function cuerpo(O, vs, vista, oculta) {
    var c = B.cuerpo(vs); B.pinta(O, c);
    c.aristas.forEach(function (a) {
      var ve = a.n.some(function (n) { return esc(n, men(O.V, a.p[0])) > 1e-6; });
      O.cua(a.p.map(O.per), ve ? vista : oculta);
    });
    return c;
  }
  function polig(n, f) { var r = []; for (var i = 0; i < n; i++) r.push(f(i / n)); return r; }
  function lados(ps, f) { ps.forEach(function (p, i) { f(p, ps[(i + 1) % ps.length]); }); }

  /* =====================================================================
     13.1  Fundamentos
     ===================================================================== */

  /* Todos los elementos del sistema y la perspectiva de un punto */
  E['conica-elementos'] = function () {
    return crea({
      titulo: 'Elementos del sistema cónico', caja: { x: [-54, 58], y: [-60, 50], z: [0, 60] }, conica: conica(38, 50),
      mandos: [{ k: 'x', t: 'A la derecha de P', min: -40, max: 40, paso: 2, v: 24, u: ' mm' }, { k: 'y', t: 'Detrás del cuadro', min: 0, max: 60, paso: 2, v: 40, u: ' mm' }, { k: 'z', t: 'Altura', min: 0, max: 56, paso: 2, v: 14, u: ' mm' }],
      conmuta: [{ k: 'o', t: 'Quitar el plano del horizonte' }],
      hace: function (e, caja) {
        var O = hoja(caja, 38, 50, [-56, 60, -6, 62]).base({ horizonte: !e.o }), A = [e.x, -e.y, e.z], a = O.per(A);
        [[50, 'D'], [-50, 'D′']].forEach(function (q) { O.cua([[q[0], 0, 38]], 't-pto', { t: q[1], r: 2.8 }).esp([O.V, [q[0], 0, 38]], 't-ref'); });
        O.esp([A, [e.x, -e.y, 0]], 't-ref').punto(A, 'A', { rayo: 1, comilla: 1, cl: 't-tra' });
        return O.lee(e.y ? 'El rayo VA corta al cuadro en A′, que es la perspectiva de A\nEn el papel: ' + mm(Math.abs(a[0])) + ' mm a la ' + (a[0] < 0 ? 'izquierda' : 'derecha') + ' de P y ' + mm(a[2]) + ' mm sobre LT' : 'A está en el plano del cuadro: coincide con su perspectiva');
      }
    });
  };

  /* Un cubo, los rayos y su perspectiva */
  E['conica-cubo'] = function () {
    return crea({
      titulo: 'Cubo y su perspectiva cónica', caja: { x: [-46, 40], y: [-48, 80], z: [0, 62] }, conica: conica(44, 56),
      mandos: [{ k: 'H', t: 'Altura de V', min: 10, max: 60, paso: 2, v: 44, u: ' mm' }, { k: 'D', t: 'Distancia de V al cuadro', min: 24, max: 80, paso: 2, v: 56, u: ' mm' }],
      conmuta: [{ k: 'r', t: 'Quitar los rayos' }],
      hace: function (e, caja) {
        var O = hoja(caja, e.H, e.D, [-48, 42, -5, 64]).base(), vs = caja8([-38, -40, 0], [30, 30, 30]);
        cuerpo(O, vs, 't-sol', 't-soh');
        if (!e.r) vs.forEach(function (p) { O.rayo(p); });
        return O.lee('El cubo mide 30 mm de arista y está 10 mm detrás del cuadro\n' + (e.H > 30 ? 'V está más alto que el cubo: se ve su cara superior' : e.H === 30 ? 'V está a la altura de la cara superior: se ve de canto' : 'V está más bajo que el cubo: no se ve su cara superior'));
      }
    });
  };

  /* Recta del geometral, su traza T y su fuga F. La oblicua es la del ejercicio resuelto */
  E['conica-recta'] = function () {
    var R = [['Oblicua', [14, -28, 0]], ['Perpendicular al cuadro', [0, -1, 0]], ['A 45° con el cuadro', [1, -1, 0]], ['Paralela al cuadro', [1, 0, 0]]];
    return crea({
      titulo: 'Recta r del geometral, su traza y su punto de fuga', caja: { x: [-52, 60], y: [-70, 50], z: [0, 54] }, conica: conica(38, 50), casos: R.map(function (r) { return r[0]; }),
      hace: function (e, caja) {
        var O = hoja(caja, 38, 50, [-54, 62, -6, 56]).base({ horizonte: 1 }), v = R[e.caso][1], A = [-24, -12, 0];
        var f = V.trozos(A, v, { x: caja.x, y: [caja.y[0], 0], z: [-1, 1] }), a = f[0].a, b = f[f.length - 1].b; if (a[1] < b[1]) { var t = a; a = b; b = t; }
        O.seg(a, b, 't-out', 't-sol', { t: 'r', en: entre(a, b, 0.45) });
        if (!v[1]) { O.esp([[caja.x[0], 50, 38], [caja.x[1], 50, 38]], 't-soh'); return O.lee('La paralela a r trazada por V no corta al cuadro: no hay punto de fuga\nLa perspectiva de r es paralela a LT'); }
        var T = corta(A, v, CUADRO), F = corta(O.V, v, CUADRO);
        O.esp([O.V, F], 't-soh').cua([O.per(b), F], 't-soh').cua([T], 't-tra', { t: 'T', r: 3.2 }).cua([F], 't-tra', { t: 'F', r: 3.2 });
        return O.lee(['La paralela a r trazada por V corta al cuadro en F\nT está 30,0 mm a la izquierda de la vertical de P, y F, 25,0 mm a la derecha de P', 'La paralela a r trazada por V es VP: la fuga es P', 'F está a la misma distancia de P que V: es el punto de distancia D'][e.caso]);
      }
    });
  };

  /* Plano, su traza y su recta límite */
  E['conica-plano'] = function () {
    var H = 36, D = 50, P = [[-30, -14, 0.6], [-34, 6, null]];
    return crea({
      titulo: 'Plano α, su traza y su recta límite', caja: { x: [-54, 58], y: [-64, 50], z: [0, 62] }, conica: conica(H, D, -45, 26), casos: ['Oblicuo', 'Vertical'],
      conmuta: [{ k: 'q', t: 'Quitar el plano que pasa por V' }],
      hace: function (e, caja) {
        var O = hoja(caja, H, D, [-56, 60, -6, 64]).base(), q = P[e.caso], a = dado(q[0], q[1], q[2], H, D);
        O.plano(a, 'α', { porV: !e.q, et: e.caso ? 0.9 : 0.8, el: e.caso ? 0.9 : 0.85 });
        var T = mas(a.M, a.u, e.caso ? 14 : 14), F = mas(a.N, a.u, e.caso ? 8 : 20), v = men(F, O.V), b = mas(T, v, e.caso ? 1.1 : 1.05);
        O.seg(T, b, 't-out', 't-sol', { t: 'r', en: mas(T, v, 0.5) }).cua([O.per(b), F], 't-soh').esp([O.V, F], 't-soh').cua([T], 't-tra', { t: 'T', r: 3.2 }).cua([F], 't-tra', { t: 'F', r: 3.2 });
        return O.lee('El plano paralelo a α que pasa por V corta al cuadro en la recta límite\nLa recta r está en α: su traza T está en la traza del plano, y su fuga F, en la recta límite');
      }
    });
  };

  /* =====================================================================
     13.2  Intersecciones
     ===================================================================== */

  E['conica-planos'] = function () {
    var H = 36, D = 50, a = dado(-30, -14, 0.6, H, D), b = dado(26, 10, -1.2, H, D);
    return crea({
      titulo: 'Intersección de planos en cónica', caja: { x: [-54, 58], y: [-64, 50], z: [0, 62] }, conica: conica(H, D, 26, 24), casos: ['Dos planos', 'Un plano con el geometral'],
      hace: function (e, caja) {
        var O = hoja(caja, H, D, [-56, 60, -6, 64]).base(), T, F;
        O.plano(a, 'α', { et: 0.2, el: 0.12 });
        if (e.caso) { T = a.M; F = a.N; } else { O.plano(b, 'β', { rojo: 1, et: 0.2, el: 0.12 }); T = cruce(a.M, a.u, b.M, b.u); F = cruce(a.N, a.u, b.N, b.u); }
        var v = men(F, O.V), q = mas(T, v, 64 / D);
        O.seg(T, q, 't-out', 't-out', { t: e.caso ? 'g' : 'i', en: mas(T, v, 0.55) }).cua([O.per(q), F], 't-aux').esp([O.V, F], 't-aux');
        O.cua([T], 't-tra', { t: e.caso ? 'M' : 'T', r: 3.2 }).cua([F], 't-tra', { t: e.caso ? 'N' : 'F', r: 3.2 });
        return O.lee(e.caso ? 'g es la recta en que α toca el suelo: sale de M, en LT, y fuga en N, en LH' : 'Las trazas se cortan en T y las rectas límite, en F. La recta i sale de T y fuga en F');
      }
    });
  };

  /* Recta y plano, con los datos del ejercicio resuelto. El origen está en P: T queda 6 mm a la izquierda */
  E['conica-recta-plano'] = function () {
    var H = 36, D = 50, a = dado(-30, -14, 0.6, H, D), w = dado(-6, 34, null, H, D), T = [-6, 0, 34], F = [34, 0, 14];
    return crea({
      titulo: 'Intersección de la recta r con el plano α, en cónica', caja: { x: [-54, 58], y: [-74, 50], z: [0, 62] }, conica: conica(H, D, 26, 24), casos: ['1. Los datos', '2. El plano auxiliar', '3. El punto I'],
      hace: function (e, caja) {
        var O = hoja(caja, H, D, [-56, 60, -6, 64]).base(), v = men(F, O.V), I = corta(T, v, a.pl), fin = corta(T, v, { n: [0, 1, 0], d: -74 }), S = [-6, 0, 14.4], G = [34, 0, 64.8];
        O.plano(a, 'α', { et: 0.15, el: 0.1 });
        if (e.caso) O.plano(w, 'ω', { rojo: 1, et: 0.95, el: 0.25 });
        O.seg(T, I, 't-out', 't-out', { t: 'r', en: entre(T, I, 0.5) }).seg(I, fin, 't-hid', 't-hid').cua([O.per(fin), F], 't-hid').cua([T], 't-tra', { t: 'T', r: 3.2 }).cua([F], 't-tra', { t: 'F', r: 3.2 });
        if (e.caso === 0) return O.lee('α se da por su traza y su recta límite. La recta r, por T y F');
        var s = men(G, O.V), z = corta(S, s, { n: [0, 0, 1], d: 60 }); if (z[1] < -74) z = corta(S, s, { n: [0, 1, 0], d: -74 });
        O.seg(S, z, 't-sol', 't-sol', { t: 's', en: entre(S, z, 0.75) }).cua([S], 't-pto', { t: 'S', r: 2.8 });
        if (e.caso === 1) return O.lee('ω contiene a r y es vertical. Corta a α en la recta s, que sale de S');
        var i = O.per(I); O.punto(I, 'I', { rayo: 1, cl: 't-tra' });
        return O.lee('I está donde s corta a r. Desde V, el tramo que sigue queda detrás de α\nEn el dibujo, I está a ' + mm(d3(i, T)) + ' mm de T y ' + mm(i[2]) + ' mm por encima de LT');
      }
    });
  };

  /* =====================================================================
     13.3  Paralelismo
     ===================================================================== */

  E['conica-postes'] = function () {
    var H = 34, D = 50;
    return crea({
      titulo: 'Fila de postes iguales', caja: { x: [-54, 58], y: [-84, 50], z: [0, 52] }, conica: conica(H, D),
      mandos: [{ k: 'f', t: 'F, desde P', min: -40, max: 50, paso: 5, v: 30, u: ' mm' }, { k: 'h', t: 'Altura de los postes', min: 6, max: 44, paso: 2, v: 18, u: ' mm' }],
      conmuta: [{ k: 'r', t: 'Ver los rayos de los extremos' }],
      hace: function (e, caja) {
        var O = hoja(caja, H, D, [-56, 60, -6, 54]).base({ horizonte: 1 }), F = [e.f, 0, H], v = uni(men(F, O.V)), T = [-0.6 * e.f - 12, 0, 0], u = [0, 0, e.h], n = 5, fin = mas(T, v, 80);
        function en(k) { return mas(T, v, 6 + 16 * k); }
        for (var i = 0; i < n; i++) { var p = en(i); O.seg(p, mas(p, u), 't-out', 't-out'); if (e.r) O.rayo(mas(p, u)); }
        [[0, 0, 0], u].forEach(function (z) { var a = mas(T, z), b = mas(fin, z); O.seg(a, b, 't-sol', 't-sol').cua([O.per(b), F], 't-soh').cua([a], 't-pto', { r: 2.6 }); });
        O.esp([O.V, F], 't-soh').cua([F], 't-tra', { t: 'F', r: 3.2 });
        return O.lee('Las dos rectas rojas son paralelas, y la que sale de V también\nLas tres tienen el mismo punto de fuga, F' + (e.f ? '' : ', que aquí es P'));
      }
    });
  };

  /* Planos paralelos, con los datos del ejercicio resuelto */
  E['conica-paralelos'] = function () {
    var H = 36, D = 50, a = dado(-16, -16, 0.6, H, D), T1 = [40, 0, 0], T = [40, 0, 16], b = dado(40 - 16 / 0.6, -16, 0.6, H, D);
    return crea({
      titulo: 'Planos paralelos α y β', caja: { x: [-54, 58], y: [-60, 50], z: [0, 62] }, conica: conica(H, D, -45, 26), casos: ['1. Una recta de β', '2. El plano β'],
      conmuta: [{ k: 'q', t: 'Ver el plano paralelo que pasa por V' }],
      hace: function (e, caja) {
        var O = hoja(caja, H, D, [-56, 60, -6, 64]).base(), v = men(a.N, O.V), A = mas(T, v, 2 / 3), A1 = mas(T1, v, 2 / 3), f = mas(T, v, 1.15), f1 = mas(T1, v, 1.15);
        O.plano(a, 'α', { porV: e.q, et: 0.7, el: 0.1 });
        O.seg(T1, f1, 't-aux', 't-aux', { t: 'h1', en: mas(T1, v, 0.3) }).cua([O.per(f1), a.N], 't-aux').seg(T, f, 't-out', 't-out', { t: 'h', en: mas(T, v, 0.3) }).cua([O.per(f), a.N], 't-ref').cua([T1, T], 't-ref').seg(A1, A, 't-ref', 't-ref');
        O.esp([O.V, a.N], 't-aux').cua([a.N], 't-pto', { t: 'N', r: 2.8 }).cua([T1], 't-pto', { t: 'T1', r: 2.6 }).cua([T], 't-tra', { t: 'T', r: 3.2 }).punto(A1, 'A1').punto(A, 'A', { cl: 't-tra' });
        if (e.caso) O.plano(b, 'β', { rojo: 1, et: 0.12, sinLimite: 1 });
        return O.lee(e.caso ? 'La traza de β pasa por T y es paralela a la de α. La recta límite es la misma\nLa traza de β corta a LT a ' + mm(16 / 0.6) + ' mm a la izquierda de T₁' : 'h es horizontal y paralela a α, así que fuga en N\nT está ' + mm(16) + ' mm por encima de LT, que es la altura real de A');
      }
    });
  };

  /* =====================================================================
     13.4  Formas planas
     ===================================================================== */

  /* El geometral y el plano del horizonte giran a la vez: la perspectiva no cambia */
  E['conica-abatir'] = function () {
    var H = 30, D = 44, q = polig(4, function (k) { var g = (20 + 360 * k) * Math.PI / 180; return [-22 + 17 * Math.cos(g), 24 + 17 * Math.sin(g)]; });
    return crea({
      titulo: 'Abatimiento del geometral sobre el cuadro', caja: { x: [-50, 44], y: [-52, 46], z: [-50, 80] }, conica: { vistas: [['En el espacio', 40, 20], ['De frente', 0, 0], VISTAS[2], VISTAS[3]], ojo: conica(H, D).ojo },
      mandos: [{ k: 't', t: 'Giro alrededor de LT', min: 0, max: 100, paso: 2, v: 0, u: ' %' }],
      hace: function (e, caja) {
        var O = hoja(caja, H, D, [-50, 46, -50, 80]).base({ suelo: false, bajo: 1 }), w = e.t * Math.PI / 200, c = Math.cos(w), s = Math.sin(w), n = 'ABCE';
        function g(x, y) { return [x, -y * c, -y * s]; }                       // punto del geometral, y mm detrás del cuadro, ya girado
        var Vg = [0, D * c, H + D * s], pl = { n: [0, -s, c], d: 0 };
        O.d.planos.push(pl); O.esp([g(-50, 0), g(44, 0), g(44, 50), g(-50, 50)], 'v-ph');
        O.esp([[-50, 0, H], [44, 0, H], [44, D * c, H + D * s], [-50, D * c, H + D * s]], 'v-hor');
        O.d.planos.push({ n: [0, -s, c], d: H * c });
        var S = q.map(function (p) { return g(p[0], p[1]); }), R = q.map(function (p) { return O.per([p[0], -p[1], 0]); });
        O.esp(S, 'v-pla2'); lados(S, function (a, b) { O.esp([a, b], 't-out'); }); lados(R, function (a, b) { O.cua([a, b], 't-sol'); });
        S.forEach(function (p, i) { O.esp([Vg, p], 'v-arco').esp([p], 't-pto', { t: e.t ? '(' + n[i] + ')' : n[i], r: 2.6 }).cua([R[i]], 't-tra', { r: 2.4, tp: n[i] }); });
        if (e.t) O.esp([Vg], 't-tra', { t: '(V)', r: 3.6 });
        // En el papel, siempre abatido del todo
        var B0 = q.map(function (p) { return [p[0], -p[1]]; }), v0 = [0, H + D];
        lados(B0, function (a, b) { O.pap([a, b], 't-out'); }); B0.forEach(function (p, i) { O.pap([v0, p], 't-ref').pap([p], 't-pto', { t: '(' + n[i] + ')' }); });
        O.pap([v0], 't-tra', { t: '(V)' });
        return O.lee(e.t < 100 ? 'El geometral baja y el punto de vista sube, girando lo mismo\nLos rayos siguen pasando por la perspectiva, que no se mueve' : 'Todo está en el plano del cuadro: es el dibujo del papel\nEl cuadrado abatido y su perspectiva son homólogos, con centro (V) y eje LT');
      }
    });
  };

  /* Circunferencia: los rayos forman un cono, y el cuadro lo corta en una elipse */
  E['conica-circulo'] = function () {
    var N = 48;
    return crea({
      titulo: 'Circunferencia del geometral y su perspectiva', caja: { x: [-54, 50], y: [-66, 70], z: [0, 62] }, conica: conica(34, 48),
      mandos: [{ k: 'y', t: 'Del centro al cuadro', min: 20, max: 44, paso: 2, v: 20, u: ' mm' }, { k: 'H', t: 'Altura de V', min: 10, max: 60, paso: 2, v: 34, u: ' mm' }],
      hace: function (e, caja) {
        var O = hoja(caja, e.H, 48, [-56, 52, -6, 64]).base(), c = [-24, -e.y, 0], r = 20;
        var ps = polig(N, function (k) { return mas(c, [r * Math.cos(2 * Math.PI * k), r * Math.sin(2 * Math.PI * k), 0]); }), pe = ps.map(O.per);
        O.esp(ps, 'v-cir'); lados([[-1, 1], [1, 1], [1, -1], [-1, -1]].map(function (q) { return mas(c, [q[0] * r, q[1] * r, 0]); }), function (a, b) { O.seg(a, b, 't-ref', 't-ref'); });
        O.cua(pe, 'v-cir'); for (var i = 0; i < N; i += 4) O.rayo(ps[i]);
        var o = O.per(c), x = [1e9, -1e9]; pe.forEach(function (p) { x = [Math.min(x[0], p[2]), Math.max(x[1], p[2])]; });
        O.punto(c, 'C');
        return O.lee('Los rayos forman un cono, y el cuadro lo corta en una elipse\nLa perspectiva del centro está a ' + mm(o[2]) + ' mm de LT. El centro de la elipse, a ' + mm((x[0] + x[1]) / 2) + ' mm: no son el mismo punto');
      }
    });
  };

  /* La caja del ejercicio resuelto se desplaza de A a A′ */
  E['conica-caja'] = function () {
    var H = 46, D = 70, v = [25, -38, 0];
    return crea({
      titulo: 'Caja que se desplaza sobre el geometral', caja: { x: [-54, 62], y: [-76, 70], z: [0, 58] }, conica: conica(H, D),
      mandos: [{ k: 't', t: 'Desplazamiento', min: 0, max: 100, paso: 2, v: 100, u: ' %' }],
      hace: function (e, caja) {
        var O = hoja(caja, H, D, [-56, 64, -6, 60]).base({ horizonte: 1 }), o = [-44, -4, 0], l = [24, -28, 20], q = mas(o, v, e.t / 100), F = [D * 25 / 38, 0, H], fr = [[0, 0, 0], [24, 0, 0], [24, 0, 20], [0, 0, 20]];
        if (e.t) B.cuerpo(caja8(o, l)).aristas.forEach(function (a) { O.seg(a.p[0], a.p[1], 't-ref', 't-ref'); });
        fr.forEach(function (p) { var a = mas(o, p), b = mas(q, p); if (e.t) O.esp([a, b], 'v-arco'); O.cua([O.per(a), F], 'v-arco'); });
        cuerpo(O, caja8(q, l), 't-sol', 't-soh');
        O.esp([O.V, F], 'v-arco').cua([F], 't-tra', { t: 'F', r: 3.2 }).punto(o, 'A'); if (e.t) O.esp([q], 't-pto', { t: 'A′', r: 2.8 }).cua([O.per(q)], 't-tra', { r: 2.6, tp: 'A′' });
        var k = D / (D - q[1]);
        return O.lee('Todos los vértices se mueven en paralelo: sus trayectorias fugan en F, a ' + mm(F[0]) + ' mm de P\nEn el dibujo, la cara delantera mide ' + mm(24 * k) + ' × ' + mm(20 * k) + ' mm');
      }
    });
  };
})();
