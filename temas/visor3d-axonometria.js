/* =====================================================================
   Figuras 3D del tema 12: axonometría, caballera y militar.
   El motor está en visor3d.js, y las cuentas y los cuerpos, en
   visor3d-escenas.js. Los ejes van como en los apuntes: X hacia la
   izquierda, Y hacia la derecha y Z hacia arriba. Un punto es [x, y, z], en mm.
   ===================================================================== */
(function () {
  var V = window.Visor3D, E = V.escenas, crea = V.crea, esc = V.esc, entre = V.entre, C = V.cuentas, B = V.cuerpos;
  var mas = C.mas, men = C.men, vec = C.vec, uni = C.uni, d3 = C.d3, por = C.por, tres = C.tres, corta = C.corta, mm = C.mm, gr = C.gr;
  var ISO = Math.asin(1 / Math.sqrt(3)) * 180 / Math.PI;

  /* ---------- Desde dónde se mira ----------
     Cada vista: nombre, giro, altura y sesgo (1 = rayos inclinados, caballera) */
  var CARAS = [['De frente', 90, 0], ['Desde arriba', 90, 90], ['De perfil', 0, 0]];
  var AXO = { vistas: [['Isométrica', 45, ISO]].concat(CARAS) };
  function caballera(ang, k) {                                                // ángulo XOY y coeficiente
    var g = ang * Math.PI / 180;
    return { vistas: [['Caballera', 90, 0, 1], ['Isométrica', 45, ISO]].concat(CARAS), sesgo: function (e) { return [-k * Math.cos(g), k * Math.sin(g)]; } };
  }

  /* La militar se mira desde arriba, con la planta girada «a» grados; ahí el sesgo levanta las alturas */
  function militar(a, k) {
    return { vistas: [['Militar', 90 - a, 90, 1], ['Isométrica', 45, ISO]].concat(CARAS), escala: 0.76, sesgo: function () { return [0, 0, k]; } };
  }

  /* ---------- Las tres caras: XOY, XOZ e YOZ ----------
     [en el papel, en el espacio, desde dónde se ve, 0, coordenada que vale cero] */
  var TRES = [
    [function (p) { return [-p[0], -p[1]]; }, function (p) { return [p[0], p[1], 0]; }, [0, 0, 1], 0, 2],
    [function (p) { return [-p[0], p[2]]; }, function (p) { return [p[0], 0, p[2]]; }, [0, 1, 0], 0, 1],
    [function (p) { return [p[1], p[2]]; }, function (p) { return [0, p[1], p[2]]; }, [1, 0, 0], 0, 0]];

  function hoja(caja) {
    var d = { piezas: [], papel: [], planos: [], lectura: '' }, D = { d: d, caras: TRES };
    function anade(l) { return function (p, cl, x) { var z = { p: p, cl: cl }; for (var k in x) z[k] = x[k]; d[l].push(z); return D; }; }
    D.esp = anade('piezas'); D.pap = anade('papel');
    /* Punto con las proyecciones que se pidan (por defecto, las tres) */
    D.punto = function (P, n, cl, cuales) {
      D.esp([P], cl || 't-tra', { t: n, r: 3.4 });
      (cuales || [1, 2, 3]).forEach(function (i) {
        var c = TRES[i - 1], q = c[1](P);
        if (d3(P, q) > 1e-6) D.esp([P, q], 't-ref').esp([q], 't-pto', { r: 2.4, t: n && n + i });
        D.pap([c[0](P)], cl || 't-pto', { t: n && n + i });
      });
      return D;
    };
    D.seg = function (A, Q, cl, cp, n, en, cuales) {
      var m = entre(A, Q, en === undefined ? 0.5 : en); D.esp([A, Q], cl, { t: n, en: m });
      (cuales || [1, 2, 3]).forEach(function (i) {
        var c = TRES[i - 1], a = c[1](A), b = c[1](Q); if (d3(a, b) < 1e-6) return;
        D.esp([a, b], cp || 't-aux', { t: n && n + i, en: c[1](m) }).pap([c[0](A), c[0](Q)], cl, { t: n && n + i, en: c[0](m) });
      });
      return D;
    };
    D.recta = function (p, v, cl, cp, n, en, cuales) { V.trozos(p, v, caja).forEach(function (t) { D.seg(t.a, t.b, cl, cp, n, en, cuales); }); return D; };
    /* Plano y sus trazas: los lados que quedan en cada cara */
    D.plano = function (pl, n, rojo) {
      var pol = V.planoEn(pl, caja); if (pol.length < 3) return D;
      D.esp(pol, rojo ? 'v-pla2' : 'v-pla'); d.planos.push(pl);
      pol.forEach(function (a, i) {
        var b = pol[(i + 1) % pol.length]; if (d3(a, b) < 1e-6) return;
        TRES.forEach(function (c, k) {
          if (Math.abs(a[c[4]]) > 1e-6 || Math.abs(b[c[4]]) > 1e-6) return;
          var m = entre(a, b, 0.5); D.esp([a, b], rojo ? 'v-tr2' : 't-pln', { t: n + (k + 1), en: m, tc: rojo ? 'v-rojo' : 'v-azul' }).pap([c[0](a), c[0](b)], rojo ? 'v-tr2' : 't-pln', { t: n + (k + 1), en: c[0](m) });
        });
      });
      return D;
    };
    D.traza = function (P, n, k) { return D.esp([P], 't-tra', { t: n, r: 3.2 }).pap([TRES[k - 1][0](P)], 't-tra', { t: n }); };
    D.recto = function (Q, u, v, s) { s = s || 3; var a = mas(Q, uni(u), s), b = mas(Q, uni(v), s), c = mas(a, uni(v), s); return D.esp([a, c], 't-ang').esp([c, b], 't-ang'); };
    D.lee = function (t) { d.lectura = t; return d; };
    return D;
  }
  function ejesEn(a, b, c) { return { n: [1 / a, 1 / b, 1 / c], d: 1 }; }      // plano que corta a los ejes en a, b y c
  function caras(D, vs, cl) { B.pinta(D, B.cuerpo(vs)); return D; }
  function caja8(o, l) { var r = []; [0, 1].forEach(function (i) { [0, 1].forEach(function (j) { [0, 1].forEach(function (k) { r.push([o[0] + i * l[0], o[1] + j * l[1], o[2] + k * l[2]]); }); }); }); return r; }

  /* =====================================================================
     12.1 y 12.4  Qué se proyecta y cómo
     ===================================================================== */

  /* Dirección en la que se mira: n. En el plano del cuadro, R va a la derecha y U hacia arriba */
  function cuadro(n) {
    n = uni(n); var R = uni([-n[1], n[0], 0]), U = vec(n, R);
    return { n: n, R: R, U: U, ve: function (p) { return [esc(p, R), esc(p, U)]; }, coef: [0, 1, 2].map(function (i) { return Math.sqrt(1 - n[i] * n[i]); }) };
  }
  var TIPOS = [['Isométrica', [1, 1, 1]], ['Dimétrica', [1, 1, 0.62]], ['Trimétrica', [0.8, 1.15, 0.75]]];
  function dosDec(n) { return n.toFixed(2).replace('.', ','); }

  /* El cubo, el plano del cuadro y los rayos perpendiculares */
  E['cuadro'] = function () {
    return crea({
      titulo: 'Triedro, cubo y plano del cuadro', caja: { L: 52, Y: 52, Z: 52, primero: 1 }, casos: TIPOS.map(function (t) { return t[0]; }),
      triedro: { vistas: [['En el espacio', 82, 14]].concat(CARAS) },
      vistas: [{ t: 'Perpendicular al cuadro', n: function (e, d) { return d.planos[0].n; } }],
      hace: function (e, caja) {
        var D = hoja(caja), c = cuadro(TIPOS[e.caso][1]), a = 14, vs = caja8([0, 0, 0], [a, a, a]), k = c.n.map(function (v) { return 36 * v; });
        var dd = Math.min(48 * Math.min(c.n[0], c.n[1], c.n[2]), 99), pl = { n: c.n, d: dd }, tr = [0, 1, 2].map(function (i) { var p = [0, 0, 0]; p[i] = dd / c.n[i]; return p; });
        function en(p) { return mas(p, c.n, dd - esc(c.n, p)); }
        D.d.planos.push(pl); D.esp(tr, 'v-pla');
        ['A', 'B', 'C'].forEach(function (l, i) { D.esp([tr[i], tr[(i + 1) % 3]], 't-pln').esp([tr[i]], 't-pto', { t: l, r: 2.6 }).pap([c.ve(tr[i]), c.ve(tr[(i + 1) % 3])], 't-pln').pap([[0, 0], c.ve(tr[i])], 't-ref').pap([c.ve(tr[i])], 't-pto', { t: l }).esp([en([0, 0, 0]), tr[i]], 't-ref'); });
        var q = B.cuerpo(vs); D.caras = []; B.pinta(D, q);
        q.aristas.forEach(function (x) {
          var ve = esc(x.n[0], c.n) > 1e-6 || esc(x.n[1], c.n) > 1e-6;
          D.esp(x.p.map(en), ve ? 't-sol' : 't-soh').pap(x.p.map(c.ve), ve ? 't-sol' : 't-soh');
        });
        vs.forEach(function (p) { D.esp([p, en(p)], 'v-arco'); });
        var l = tr.map(c.ve), xs = l.map(function (p) { return p[0]; }), ys = l.map(function (p) { return p[1]; });
        D.d.marco = [Math.min.apply(0, xs) - 4, Math.max.apply(0, xs) + 6, Math.min.apply(0, ys) - 4, Math.max.apply(0, ys) + 6];
        D.pap([[0, 0]], '', { t: 'O' });
        return D.lee(TIPOS[e.caso][0] + '. Coeficientes: X ' + dosDec(c.coef[0]) + ' · Y ' + dosDec(c.coef[1]) + ' · Z ' + dosDec(c.coef[2]) + '\nLos rayos, a trazos, llegan perpendiculares al plano del cuadro');
      }
    });
  };

  /* Un cubo que se gira: ángulos y coeficientes según desde dónde se mira */
  E['ejes'] = function () {
    return crea({
      titulo: 'Cubo en un triedro', caja: { L: 44, Y: 44, Z: 44, primero: 1 }, triedro: { vistas: [['Isométrica', 45, ISO], ['Dimétrica', 45, 20], ['Trimétrica', 60, 28]].concat(CARAS) },
      hace: function (e, caja) {
        var D = hoja(caja); caras(D, caja8([0, 0, 0], [28, 28, 28]));
        return D.lee(function (R, U) {
          var c = [0, 1, 2].map(function (i) { return Math.hypot(R[i], U[i]); });
          function an(i, j) { return Math.acos(Math.max(-1, Math.min(1, (R[i] * R[j] + U[i] * U[j]) / c[i] / c[j]))) * 180 / Math.PI; }
          if (Math.min.apply(0, c) < 0.05) return 'Un eje se ve de punta: es una vista diédrica, no una axonometría';
          var ojo = vec(R, U); if (Math.min.apply(0, ojo) < 0.03) return 'Desde aquí no se ven las tres caras del cubo';
          function ig(a, b, t) { return Math.abs(a - b) < t; }
          var n = [ig(c[0], c[1], 0.006), ig(c[1], c[2], 0.006), ig(c[0], c[2], 0.006)].filter(Boolean).length;
          return (n > 1 ? 'Isométrica' : n ? 'Dimétrica' : 'Trimétrica') + '\nÁngulos: XOY ' + Math.round(an(0, 1)) + '° · XOZ ' + Math.round(an(0, 2)) + '° · YOZ ' + Math.round(an(1, 2)) + '°\nCoeficientes: X ' + dosDec(c[0]) + ' · Y ' + dosDec(c[1]) + ' · Z ' + dosDec(c[2]);
        });
      }
    });
  };

  /* La cara XOY se abate sobre el cuadro, alrededor de AB */
  E['abatir-cara'] = function () {
    var c = cuadro([0.95, 1.1, 0.85]), dd = 17, A = [dd / c.n[0], 0, 0], Q = [0, dd / c.n[1], 0], Z = [0, 0, dd / c.n[2]], O = [0, 0, 0];
    var pie = mas(A, men(Q, A), esc(men(O, A), men(Q, A)) / esc(men(Q, A), men(Q, A))), h = d3(O, pie), u0 = uni(men(O, pie)), u1 = uni(vec(men(Q, A), c.n));
    if (esc(u1, Z) > 0) u1 = mas([0, 0, 0], u1, -1);                          // (O) queda al otro lado de C
    var f = Math.acos(esc(u0, u1));
    function gira(p, t) {                                                     // p es un punto de la cara XOY
      var k = esc(men(p, A), uni(men(Q, A))), m = mas(A, uni(men(Q, A)), k), l = d3(p, m), g = f * t;
      return mas(mas(m, u0, l * Math.sin(f - g) / Math.sin(f)), u1, l * Math.sin(g) / Math.sin(f));
    }
    return crea({
      titulo: 'Abatimiento de la cara XOY sobre el plano del cuadro', caja: { L: 48, Y: 48, Z: 48, primero: 1 },
      triedro: { vistas: [['En el espacio', 72, 14]].concat(CARAS) },
      mandos: [{ k: 't', t: 'Giro alrededor de AB', min: 0, max: 100, paso: 2, v: 40, u: ' %' }],
      vistas: [{ t: 'Perpendicular al cuadro', n: function () { return c.n; } }],
      hace: function (e, caja) {
        var D = hoja(caja), t = e.t / 100, Oa = gira(O, t), O1 = gira(O, 1), ve = c.ve;
        D.esp([A, Q, Z], 'v-pla'); D.d.planos.push({ n: c.n, d: dd });
        D.esp([A, Q], 't-pln').esp([Q, Z], 't-pln').esp([Z, A], 't-pln').esp([A, Q, Oa], 'v-pla2').esp([Oa, A], 't-sol').esp([Oa, Q], 't-sol');
        if (t < 1 && t > 0) D.d.planos.push(tres(A, Q, Oa));
        for (var i = 0; i < 10 && t; i++) D.esp([gira(O, t * i / 10), gira(O, t * (i + 1) / 10)], 'v-arco');
        [[A, 'A'], [Q, 'B'], [Z, 'C']].forEach(function (x) { D.esp([x[0]], 't-pto', { t: x[1], r: 2.6 }).pap([ve(x[0])], 't-pto', { t: x[1] }).pap([[0, 0], ve(x[0])], 't-out'); });
        D.esp([Oa], 't-tra', { t: t ? '(O)' : 'O', r: 3.2 });
        // En el papel: el triángulo de trazas, la semicircunferencia y los ejes abatidos
        var a = ve(A), b = ve(Q), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], r = Math.hypot(a[0] - m[0], a[1] - m[1]), g0 = Math.atan2(a[1] - m[1], a[0] - m[0]), arc = [];
        for (i = 0; i <= 24; i++) arc.push([m[0] + r * Math.cos(g0 + Math.PI * i / 24), m[1] + r * Math.sin(g0 + Math.PI * i / 24)]);
        D.pap([a, b], 't-pln').pap([b, ve(Z)], 't-pln').pap([ve(Z), a], 't-pln').pap(arc, 'v-lin', { abierta: 1 }).pap([[0, 0], ve(O1)], 't-ref').pap([ve(O1), a], 't-sol').pap([ve(O1), b], 't-sol').pap([ve(O1)], 't-tra', { t: '(O)' }).pap([[0, 0]], '', { t: 'O' });
        D.d.marco = [Math.min(a[0], m[0] - r) - 4, Math.max(b[0], m[0] + r) + 4, ve(O1)[1] - 5, ve(Z)[1] + 6];
        return D.lee(t < 1 ? 'La cara XOY gira hasta apoyarse en el plano del cuadro' : 'Abatida: (O)A mide lo mismo que OA, ' + mm(A[0]) + ' mm\nSin abatir, en el papel OA se ve de ' + mm(A[0] * c.coef[0]) + ' mm');
      }
    });
  };

  /* Un punto y sus tres proyecciones */
  function punto(tri, v, extra) {
    return function () {
      return crea({
        titulo: 'Punto P y sus tres proyecciones', caja: { L: 40, Y: 40, Z: 40, primero: 1 }, triedro: tri,
        mandos: ['x', 'y', 'z'].map(function (k, i) { return { k: k, t: k, min: 0, max: 36, paso: 2, v: v[i], u: ' mm' }; }),
        hace: function (e, caja) {
          var D = hoja(caja), P = [e.x, e.y, e.z], x = [e.x, 0, 0], y = [0, e.y, 0], z = [0, 0, e.z], q = [[e.x, e.y, 0], [e.x, 0, e.z], [0, e.y, e.z]];
          [[x, q[0]], [y, q[0]], [x, q[1]], [z, q[1]], [y, q[2]], [z, q[2]]].forEach(function (s) { if (d3(s[0], s[1])) D.esp(s, 't-ref'); });
          D.pap([[-e.x, -e.y], [-e.x, e.z]], 't-ref').pap([[-e.x, e.z], [e.y, e.z]], 't-ref').pap([[e.y, 0], [e.y, e.z]], 't-ref').pap([[-e.x, -e.y], [0, -e.y]], 't-ref');
          D.punto(P, 'P');
          var c = [!e.z && 'XOY', !e.y && 'XOZ', !e.x && 'YOZ'].filter(Boolean);
          return D.lee(c.length === 3 ? 'P está en el origen, O' : c.length === 2 ? 'P está en el eje ' + (e.x ? 'X' : e.y ? 'Y' : 'Z') + ': coincide con dos de sus proyecciones' :
            c.length ? 'P está en la cara ' + c[0] + ': coincide con su proyección sobre ella' : (extra ? extra(e) : 'P₁ está en XOY, P₂ en XOZ y P₃ en YOZ'));
        }
      });
    };
  }
  E['punto-axo'] = punto(AXO, [26, 14, 20]);
  E['punto-cab'] = punto(caballera(135, 2 / 3), [18, 24, 22], function (e) { return 'De P a P₂ hay ' + e.y + ' mm. En la caballera se dibujan ' + mm(e.y * 2 / 3) + ' mm, porque el coeficiente es 2/3'; });

  /* 12.4 La caballera como sombra: rayos inclinados sobre la cara XOZ */
  E['caballera'] = function () {
    return crea({
      titulo: 'Cubo y su caballera sobre la cara XOZ', caja: { L: 46, Y: 46, Z: 46, primero: 1 },
      triedro: { vistas: [['En el espacio', 48, 24]].concat(CARAS) },
      mandos: [{ k: 'g', t: 'Ángulo XOY', min: 105, max: 165, paso: 5, v: 135, u: '°' }, { k: 'c', t: 'Coeficiente', min: 0.3, max: 1, paso: 0.1, v: 0.5 }],
      hace: function (e, caja) {
        var D = hoja(caja), g = e.g * Math.PI / 180, a = -e.c * Math.cos(g), b = e.c * Math.sin(g), l = 18, o = [20, 12, 20], vs = caja8(o, [l, l, l]);
        function som(p) { return [p[0] - a * p[1], 0, p[2] - b * p[1]]; }     // dónde llega el rayo que pasa por p
        function pp(p) { var s = som(p); return [-s[0], s[2]]; }
        var q = B.cuerpo(vs), ojo = [a, 1, b]; D.caras = []; B.pinta(D, q);
        q.aristas.forEach(function (x) { var ve = esc(x.n[0], ojo) > 1e-6 || esc(x.n[1], ojo) > 1e-6; D.esp(x.p.map(som), ve ? 't-sol' : 't-soh').pap(x.p.map(pp), ve ? 't-sol' : 't-soh'); });
        vs.forEach(function (p) { D.esp([p, som(p)], 'v-arco'); });
        D.d.marco = [-42, -2, -4, 42];
        return D.lee('El cubo mide ' + l + ' mm de arista. En el papel, las aristas paralelas a Y miden ' + mm(l * e.c) + ' mm\nLos rayos, a trazos, llegan inclinados a la cara XOZ');
      }
    });
  };

  /* 12.7 La militar como sombra: rayos inclinados sobre la cara XOY */
  E['militar'] = function () {
    return crea({
      titulo: 'Cubo y su perspectiva militar sobre la cara XOY', caja: { L: 46, Y: 46, Z: 46, primero: 1 },
      triedro: { vistas: [['En el espacio', 48, 24]].concat(CARAS) },
      mandos: [{ k: 'g', t: 'Giro de la planta', min: 30, max: 60, paso: 15, v: 30, u: '°' }, { k: 'c', t: 'Coeficiente de las alturas', min: 0.5, max: 1, paso: 0.1, v: 1 }],
      hace: function (e, caja) {
        var D = hoja(caja), g = e.g * Math.PI / 180, s = Math.sin(g), c = Math.cos(g), a = e.c * s, b = e.c * c, l = 16, o = [27, 27, 12], vs = caja8(o, [l, l, l]);
        function som(p) { return [p[0] - a * p[2], p[1] - b * p[2], 0]; }     // dónde llega el rayo que pasa por p
        function pp(p) { return [-p[0] * c + p[1] * s, -p[0] * s - p[1] * c + e.c * p[2]]; }
        var q = B.cuerpo(vs), ojo = [a, b, 1]; D.caras = []; B.pinta(D, q);
        q.aristas.forEach(function (x) { var ve = esc(x.n[0], ojo) > 1e-6 || esc(x.n[1], ojo) > 1e-6; D.esp(x.p.map(som), ve ? 't-sol' : 't-soh').pap(x.p.map(pp), ve ? 't-sol' : 't-soh'); });
        vs.forEach(function (p) { D.esp([p, som(p)], 'v-arco'); });
        var m = pp([o[0] + l / 2, o[1] + l / 2, o[2] + l / 2]); D.d.marco = [m[0] - 22, m[0] + 22, m[1] - 24, m[1] + 24];
        return D.lee('El cubo mide ' + l + ' mm de arista. En el papel, las alturas miden ' + mm(l * e.c) + ' mm' + (e.c === 1 ? ', sin reducir' : '') + '\nLos rayos, a trazos, llegan inclinados a la cara XOY');
      }
    });
  };

  /* =====================================================================
     12.2 y 12.5  Rectas y planos
     ===================================================================== */

  E['recta-axo'] = function () {
    var R = [['Corta a XOY y a XOZ', [14, 34, 0], [30, 0, 28]], ['Corta a XOY y a YOZ', [34, 12, 0], [0, 26, 30]], ['Horizontal', [36, 0, 18], [0, 30, 18]], ['Paralela a Z', [22, 20, 0], [22, 20, 38]]];
    return crea({
      titulo: 'Recta r y sus proyecciones', caja: { L: 42, Y: 42, Z: 38, primero: 1 }, triedro: AXO, casos: R.map(function (r) { return r[0]; }),
      hace: function (e, caja) {
        var D = hoja(caja), r = R[e.caso], v = men(r[2], r[1]);
        D.recta(r[1], v, 't-sol', 't-aux', 'r', 0.45);
        [['H', 2, 1], ['V', 1, 2], ['W', 0, 3]].forEach(function (t) {
          if (Math.abs(v[t[1]]) < 1e-9) return; var n = [0, 0, 0]; n[t[1]] = 1; var P = corta(r[1], v, { n: n, d: 0 });
          if (P.every(function (x, i) { return x > -1e-6 && x < [42, 42, 38][i] + 1e-6; })) D.traza(P, t[0], t[2]);
        });
        return D.lee(['H está en XOY, donde r corta a r₁. V está en XOZ, donde r corta a r₂', 'H está en XOY, donde r corta a r₁. W está en YOZ, donde r corta a r₃', 'r es paralela a XOY: no tiene traza H, y r₁ es paralela a r', 'r₁ es un punto, que coincide con H'][e.caso]);
      }
    });
  };

  function dosPlanos(tri, a, b, c, caja) {
    return function () {
      return crea({
        titulo: 'Planos α y β', caja: caja, triedro: tri, casos: ['Se cortan', 'Son paralelos'],
        hace: function (e, caja) {
          var D = hoja(caja).plano(a, 'α').plano(e.caso ? c : b, 'β', 1);
          if (e.caso) return D.lee('Las trazas de cada cara son paralelas: α₁ con β₁, α₂ con β₂ y α₃ con β₃');
          var i = C.comun(a, b), H = corta(i.p, i.v, { n: [0, 0, 1], d: 0 }), W = corta(i.p, i.v, { n: [0, 1, 0], d: 0 });
          D.esp([H, W], 't-sol', { t: 'i', en: entre(H, W, 0.5), tc: 'v-rojo' }).traza(H, 'H', 1).traza(W, 'V', 2);
          TRES.slice(0, 2).forEach(function (q) { D.pap([q[0](H), q[0](W)], 't-sol'); });
          return D.lee('α₁ y β₁ se cortan en H; α₂ y β₂, en V. La recta i pasa por los dos');
        }
      });
    };
  }
  E['planos-axo'] = dosPlanos(AXO, ejesEn(26, 42, 40), ejesEn(46, 24, 22), ejesEn(16.25, 26.25, 25), { L: 48, Y: 44, Z: 42, primero: 1 });
  E['planos-cab'] = dosPlanos(caballera(135, 0.5), ejesEn(26, 60, 40), ejesEn(46, 36, 22), ejesEn(16.25, 37.5, 25), { L: 48, Y: 62, Z: 42, primero: 1 });

  /* Recta y plano, con los datos de los dos ejercicios resueltos. «eje»: 0, auxiliar perpendicular a XOY; 1, a XOZ */
  function rectaPlano(tri, a, H, W, eje, caja) {
    return function () {
      return crea({
        titulo: 'Recta r y plano α', caja: caja, triedro: tri, casos: ['1. Los datos', '2. El plano auxiliar', '3. El punto I'],
        hace: function (e, caja) {
          var D = hoja(caja).plano(a, 'α'), v = men(W, H), I = corta(H, v, a), cu = [eje ? 2 : 1];
          if (e.caso) {
            var b = por(eje ? [v[2], 0, -v[0]] : [v[1], -v[0], 0], H), i = C.comun(a, b);
            D.plano(b, 'β', 1).recta(i.p, i.v, 't-aux', 't-ref', 's', 0.85, cu);
          }
          D.seg(H, W, e.caso === 2 ? 'v-nada' : 't-out', 't-aux', 'r', 0.2, cu).traza(H, 'H', 1).traza(W, 'V', 2);
          if (e.caso === 2) {
            D.esp([H, I], 't-out').esp([I, W], 't-out').esp([I], 't-tra', { t: 'I', r: 3.6 });
            var q = TRES[eje ? 1 : 0][0]; D.pap([q(H), q(W)], 't-out').pap([q(I)], 't-tra', { t: eje ? 'I2' : 'I1' });
          }
          return D.lee(['La recta r va de H, en XOY, a V, en XOZ', eje ? 'β contiene a r y es perpendicular a XOZ: su traza β₂ coincide con r₂' : 'β contiene a r y es perpendicular a XOY: su traza β₁ coincide con r₁',
            's es la recta común a α y β. Corta a r en I\nI: x = ' + mm(I[0]) + ' · y = ' + mm(I[1]) + ' · z = ' + mm(I[2]) + ' mm'][e.caso]);
        }
      });
    };
  }
  E['recta-plano-axo'] = rectaPlano(AXO, ejesEn(40, 44, 42), [16, 44, 0], [18, 0, 16], 0, { L: 44, Y: 48, Z: 44, primero: 1 });
  E['recta-plano-cab'] = rectaPlano(caballera(135, 0.5), ejesEn(48, 64, 44), [26, 80, 0], [20, 0, 14], 1, { L: 52, Y: 84, Z: 46, primero: 1 });

  /* =====================================================================
     12.3 y 12.6  Circunferencias, cuerpos, secciones y distancias
     ===================================================================== */

  /* Cubo con una circunferencia en cada cara vista */
  function circunferencias(tri, texto) {
    return function () {
      return crea({
        titulo: 'Cubo con una circunferencia en cada cara', caja: { L: 46, Y: 46, Z: 46, primero: 1 }, triedro: tri, conmuta: [{ k: 'r', t: 'Marcar el mismo radio en las tres' }],
        hace: function (e, caja) {
          var D = hoja(caja), a = 40, vs = caja8([0, 0, 0], [a, a, a]); caras(D, vs);
          D.d.piezas = D.d.piezas.filter(function (z) { return z.cl !== 'v-proy'; });
          [[2, 0, 1, 0], [1, 0, 2, 1], [0, 1, 2, 2]].forEach(function (c) {
            function en(g) { var p = [0, 0, 0]; p[c[0]] = a; p[c[1]] = 20 + 20 * Math.cos(g); p[c[2]] = 20 + 20 * Math.sin(g); return p; }
            var ce = [20, 20, 20], pu = []; ce[c[0]] = a; for (var i = 0; i < 48; i++) pu.push(en(Math.PI * i / 24));
            var n = [0, 0, 0]; n[c[0]] = 1;
            D.esp(pu, 'v-cir', { capaCara: n }).pap(pu.map(TRES[c[3]][0]), 'v-cir2');
            if (e.r) { D.esp([ce, en(0.6)], 't-out', { capaCara: n }).pap([TRES[c[3]][0](ce), TRES[c[3]][0](en(0.6))], 't-out'); }
          });
          return D.lee(texto);
        }
      });
    };
  }
  E['circulos-axo'] = circunferencias(AXO, 'Las tres circunferencias son iguales. Mira de frente, desde arriba y de perfil: cada vez se ve una sin deformar');
  E['circulos-cab'] = circunferencias(caballera(135, 0.5), 'En la caballera, la circunferencia de la cara frontal se ve sin deformar. Las otras dos son elipses');

  E['circulos-mil'] = circunferencias(militar(30, 1), 'En la militar, la circunferencia de la cara de arriba se ve sin deformar. Las otras dos son elipses');

  function cuerpos(tri, cab) {
    return function () {
      var c = [22, 22], pr = [[8, 8], [38, 8], [38, 32], [8, 32]], vs = [];
      pr.forEach(function (p) { vs.push([p[0], p[1], 0], [p[0], p[1], 30]); });
      var L = [['Prisma', B.cuerpo(vs)], ['Pirámide', B.cuerpo(pr.map(function (p) { return [p[0], p[1], 0]; }).concat([[23, 20, 36]]))],
        ['Cilindro', B.vuelta([[16, 0], [16, 32]], 48, c)], ['Cono', B.vuelta([[17, 0], [0, 38]], 48, c)]];
      if (cab) L.push(['Cilindro tumbado', B.vuelta([[16, 4], [16, 38]], 48, [22, 18], 0, function (p) { return [p[0], p[2], p[1]]; })]);
      return crea({
        titulo: 'Cuerpos en el triedro', caja: { L: 44, Y: 44, Z: 42, primero: 1 }, triedro: tri, casos: L.map(function (x) { return x[0]; }),
        hace: function (e, caja) {
          var D = hoja(caja); B.pinta(D, L[e.caso][1]);
          return D.lee(e.caso === 4 ? 'Con el eje paralelo a Y, las dos bases se ven como circunferencias en la caballera' : e.caso % 2 ? 'El vértice está en la vertical del centro de la base' : 'La base de arriba es igual que la de abajo, y las aristas son paralelas a Z'.replace('las aristas', e.caso ? 'el contorno es' : 'las aristas').replace('es son paralelas', 'es paralelo'));
        }
      });
    };
  }
  E['cuerpos-axo'] = cuerpos(AXO);
  E['cuerpos-cab'] = cuerpos(caballera(135, 0.5), 1);

  /* Corta un cuerpo por un plano y devuelve los vértices de la sección, en orden */
  function seccion(c, pl) {
    var S = [];
    function pon(p) { if (!S.some(function (o) { return d3(o, p) < 1e-3; })) S.push(p); }
    c.aristas.forEach(function (x) {
      var s = V.dist(pl, x.p[0]), t = V.dist(pl, x.p[1]);
      if (Math.abs(s) < 1e-6) pon(x.p[0]); if (Math.abs(t) < 1e-6) pon(x.p[1]);
      if (s * t < -1e-9) pon(entre(x.p[0], x.p[1], s / (s - t)));
    });
    return S.length < 3 ? S : B.cara(S.map(function (p, i) { return i; }), uni(pl.n), S).i.map(function (i) { return S[i]; });
  }

  /* 12.3 Sección de un cubo por tres puntos, con los datos del ejercicio resuelto */
  E['seccion-cubo'] = function () {
    var cu = B.cuerpo(caja8([0, 0, 0], [40, 40, 40]));
    return crea({
      titulo: 'Sección de un cubo por P, Q y R', caja: { L: 46, Y: 46, Z: 46, primero: 1 }, triedro: AXO,
      mandos: [{ k: 'p', t: 'P, en su arista', min: 4, max: 36, paso: 2, v: 22, u: ' mm' }, { k: 'q', t: 'Q, en su arista', min: 4, max: 36, paso: 2, v: 8, u: ' mm' }, { k: 'r', t: 'R, en su arista', min: 4, max: 36, paso: 2, v: 6, u: ' mm' }],
      conmuta: [{ k: 's', t: 'Quitar la parte de delante' }],
      vistas: [{ t: 'De cara al corte', n: function (e, d) { return d.planos[0].n; }, antes: function (e) { e.s = 1; } }],
      hace: function (e, caja) {
        var D = hoja(caja), P = [40, e.p, 40], Q = [e.q, 40, 40], R = [40, e.r, 0], pl = tres(P, Q, R);
        if (V.dist(pl, [0, 0, 0]) > 0) pl = { n: mas([0, 0, 0], pl.n, -1), d: -pl.d };
        var S = seccion(cu, pl); D.d.planos.push(pl);
        B.pinta(D, cu, e.s && pl); D.d.piezas = D.d.piezas.filter(function (z) { return z.cl !== 'v-proy'; });
        D.esp(S, 'v-sec'); TRES.forEach(function (c) { D.pap(S.map(c[0]), 'v-sec'); });
        // Los lados de la sección, sobre las caras del cubo
        S.forEach(function (a, i) {
          var b = S[(i + 1) % S.length], n = [0, 0, 0];
          [0, 1, 2].forEach(function (k) { if (Math.abs(a[k] - b[k]) < 1e-6 && (Math.abs(a[k]) < 1e-6 || Math.abs(a[k] - 40) < 1e-6) && !n[0] && !n[1] && !n[2]) n[k] = a[k] > 20 ? 1 : -1; });
          D.esp([a, b], 't-sol', { lado: n });
        });
        [[P, 'P'], [Q, 'Q'], [R, 'R']].forEach(function (x) { D.esp([x[0]], 't-tra', { t: x[1], r: 3.2, capa: 4 }); });
        return D.lee('La sección tiene ' + S.length + ' lados. Los que están en caras opuestas son paralelos');
      }
    });
  };

  /* 12.6 Prisma cortado por un plano, con los datos del ejercicio resuelto */
  E['seccion-prisma'] = function () {
    var pr = B.cuerpo(caja8([12, 16, 0], [22, 28, 44])), a = ejesEn(70, 110, 50);
    return crea({
      titulo: 'Prisma cortado por el plano α', caja: { L: 74, Y: 114, Z: 54, primero: 1 }, triedro: caballera(135, 0.5),
      conmuta: [{ k: 'p', t: 'Ver el plano entero' }, { k: 'q', t: 'Dejar la parte de arriba' }],
      vistas: [{ t: 'De cara al corte', n: function () { return a.n; } }],
      hace: function (e, caja) {
        var D = hoja(caja), al = function (x, y) { return 50 * (1 - x / 70 - y / 110); };
        var S = [['A', 34, 44], ['B', 12, 44], ['C', 12, 16], ['D', 34, 16]].map(function (p) { return { n: p[0], p: [p[1], p[2], al(p[1], p[2])] }; }), pol = S.map(function (s) { return s.p; });
        D.d.planos.push(a);
        if (e.p) D.plano(a, 'α'); else {
          var T = [[70, 0, 0], [0, 110, 0], [0, 0, 50]]; [[0, 1, 0], [0, 2, 1], [1, 2, 2]].forEach(function (x) { var m = entre(T[x[0]], T[x[1]], 0.5); D.esp([T[x[0]], T[x[1]]], 't-pln', { t: 'α' + (x[2] + 1), en: m, tc: 'v-azul' }).pap([TRES[x[2]][0](T[x[0]]), TRES[x[2]][0](T[x[1]])], 't-pln', { t: 'α' + (x[2] + 1), en: TRES[x[2]][0](m) }); });
        }
        B.pinta(D, pr, !e.q && a); D.d.piezas = D.d.piezas.filter(function (z) { return z.cl !== 'v-proy'; });
        // En las tres caras, el prisma ya cortado
        D.d.papel = D.d.papel.filter(function (z) { return z.cl === 't-pln'; });
        TRES.forEach(function (c) { for (var i = 0; i < 4; i++) { var p = pol[i], q = pol[(i + 1) % 4], b = [p[0], p[1], 0], b2 = [q[0], q[1], 0]; D.pap([c[0](b), c[0](b2)], 't-out').pap([c[0](b), c[0](p)], 't-out'); } D.pap(pol.map(c[0]), 'v-sec'); });
        D.esp(pol, 'v-sec'); S.forEach(function (s) { D.esp([s.p], 't-pto', { t: s.n, r: 2.4 }); });
        return D.lee('Alturas: ' + S.map(function (s) { return s.n + ' = ' + mm(s.p[2]); }).join(' · ') + ' mm\nEn cada cara del prisma, el lado de la sección es paralelo a una traza de α');
      }
    });
  };

  /* Distancia entre dos puntos: los dos triángulos rectángulos, en su sitio */
  function distancia(tri, x, y, z) {
    return function () {
      return crea({
        titulo: 'Distancia entre A y B', caja: { L: 40, Y: 40, Z: 38, primero: 1 }, triedro: tri,
        mandos: [['x', x], ['y', y], ['z', z]].map(function (m) { return { k: m[0], t: 'Diferencia en ' + m[0].toUpperCase(), min: 2, max: 30, paso: 2, v: m[1], u: ' mm' }; }),
        vistas: [{ t: 'De cara al triángulo rojo', n: function (e) { return [e.y, e.x, 0]; } }],
        hace: function (e, caja) {
          var D = hoja(caja), A = [6 + e.x, 6, 4], Q = [6, 6 + e.y, 4 + e.z], T = [6, 6 + e.y, 4], M = [6, 6, 4], d1 = Math.hypot(e.x, e.y), d = Math.hypot(d1, e.z);
          D.d.planos.push(por([0, 0, 1], M), tres(A, Q, T));
          D.esp([A, M, T], 'v-pla').esp([A, T, Q], 'v-tri').esp([A, M], 't-aux', { t: 'x', en: entre(A, M, 0.5) }).esp([M, T], 't-aux', { t: 'y', en: entre(M, T, 0.5) }).esp([T, Q], 't-aux', { t: 'z', en: entre(T, Q, 0.5) });
          D.esp([A, T], 't-vm', { t: 'd1', en: entre(A, T, 0.5), tc: 'v-azul' }).esp([A, Q], 't-sol', { t: 'd', en: entre(A, Q, 0.5), tc: 'v-rojo' }).recto(M, [1, 0, 0], [0, 1, 0], 2.5).recto(T, men(A, T), [0, 0, 1], 2.5);
          TRES.forEach(function (c, i) { D.pap([c[0](A), c[0](Q)], i ? 't-out' : 't-vm', i ? {} : { t: 'd1', en: c[0](entre(A, Q, 0.5)) }).pap([c[0](A)], 't-pto', { t: 'A' + (i + 1) }).pap([c[0](Q)], 't-pto', { t: 'B' + (i + 1) }); });
          D.esp([A], 't-pto', { t: 'A', r: 3 }).esp([Q], 't-pto', { t: 'B', r: 3 });
          return D.lee('Con x e y sale d₁ = ' + mm(d1) + ' mm\nCon d₁ y z sale la distancia, d = ' + mm(d) + ' mm');
        }
      });
    };
  }
  E['distancia-axo'] = distancia(AXO, 26, 18, 22);
  E['distancia-cab'] = distancia(caballera(135, 0.5), 24, 28, 22);
})();
