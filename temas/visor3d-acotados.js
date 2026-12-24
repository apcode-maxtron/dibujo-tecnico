/* =====================================================================
   Figuras 3D del tema 15: planos acotados, cubiertas y terreno.
   El motor está en visor3d.js, y las cuentas, en visor3d-escenas.js.
   Un punto se escribe [x, y, z], en milímetros del dibujo:
     x, y  posición en la planta, con la y cambiada de signo
     z     altura: la cota por los milímetros que ocupa cada metro
   Al lado se dibuja la planta, que es lo que lleva el papel.
   ===================================================================== */
(function () {
  var V = window.Visor3D, E = V.escenas, crea = V.crea, esc = V.esc, entre = V.entre, C = V.cuentas;
  var mas = C.mas, men = C.men, vec = C.vec, uni = C.uni, d3 = C.d3, por = C.por, tres = C.tres, corta = C.corta, comun = C.comun, mm = C.mm;
  var SUELO = { n: [0, 0, 1], d: 0 };

  /* Se mira en paralelo, como en diédrico: aquí no hay punto de vista */
  function vistas(giro, alto) { return { vistas: [['En el espacio', giro, alto], ['Desde arriba', 0, 90], ['De frente', 0, 0], ['De perfil', -90, 0]], ojo: function () { return { H: 0, D: Infinity }; } }; }
  function caja(x0, x1, y0, y1, z) { return { x: [x0, x1], y: [-y1, -y0], z: [0, z] }; }     // límites en la planta y altura
  function pla(p) { return [p[0], -p[1]]; }
  function baja(p) { return [p[0], p[1], 0]; }
  function coma(n, d) { return n.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d }); }

  function hoja(c) {
    var d = { piezas: [], papel: [], planos: [SUELO], lectura: '', marco: [c.x[0] - 3, c.x[1] + 3, -c.y[1] - 3, -c.y[0] + 3] }, O = { d: d };
    function anade(l) { return function (p, cl, x) { var z = { p: p, cl: cl }; for (var k in x) z[k] = x[k]; d[l].push(z); return O; }; }
    O.esp = anade('piezas'); O.pap = anade('papel');
    O.suelo = function () { return O.esp([[c.x[0], c.y[0], 0], [c.x[1], c.y[0], 0], [c.x[1], c.y[1], 0], [c.x[0], c.y[1], 0]], 'v-ph'); };
    /* Lo mismo en el espacio y en el papel */
    O.dos = function (p, cl, x, cp) { x = x || {}; var y = {}; for (var k in x) y[k] = x[k]; if (y.en) y.en = pla(y.en); return O.esp(p, cl, x).pap(p.map(pla), cp || cl, y); };
    /* Punto con su proyección en la planta y la línea que los une */
    O.punto = function (p, n, cl) {
      if (p[2] > 1e-6) O.esp([p, baja(p)], 't-ref').esp([baja(p)], 't-pto', { r: 2.2 });
      return O.esp([p], cl || 't-pto', { t: n, r: 3 }).pap([pla(p)], cl || 't-pto', { t: n });
    };
    /* Recta de cota constante de un plano, y su proyección. n es la cota */
    O.horizontal = function (pl, k, cl, n, o) {
      o = o || {}; var z = 10 * k, u = uni([-pl.n[1], pl.n[0], 0]), p0 = [pl.n[0], pl.n[1], 0], p = mas([0, 0, z], p0, (pl.d - pl.n[2] * z) / esc(p0, p0));
      if (u[1] > 0) u = mas([0, 0, 0], u, -1);
      var r = V.trozos(p, u, o.caja || { x: c.x, y: c.y, z: [-1, 99] }); if (!r.length) return null;
      var a = r[0].a, b = r[r.length - 1].b;
      O.esp([a, b], cl, { t: n && String(k), en: b }); if (z && !o.sinPlanta) O.esp([baja(a), baja(b)], 'v-proy');
      O.pap([pla(a), pla(b)], cl, { t: n && String(k), en: pla(b) });
      return { a: a, b: b, p: p, u: u };
    };
    O.lee = function (t) { d.lectura = t; return d; };
    return O;
  }
  /* Plano que pasa por p (cota z0), sube en la dirección «a» (grados, en la planta) y tiene ese intervalo en mm */
  function subida(p, z0, a, int) { var g = a * Math.PI / 180; return por(uni([-Math.cos(g), Math.sin(g), int / 10]), [p[0], -p[1], 10 * z0]); }
  function P(x, y, c) { return [x, -y, 10 * (c || 0)]; }                       // punto de la planta con su cota en metros, a 1:100

  /* =====================================================================
     15.1  Fundamentos
     ===================================================================== */

  /* Graduar una recta: el plano vertical que la contiene se abate alrededor de la horizontal de A */
  E['acotado-recta'] = function () {
    return crea({
      titulo: 'Recta AB graduada', caja: caja(0, 100, 0, 72, 52), conica: vistas(-28, 24),
      mandos: [{ k: 'a', t: 'Cota de A', min: 0, max: 5, v: 1, u: ' m' }, { k: 'b', t: 'Cota de B', min: 0, max: 5, v: 5, u: ' m' }, { k: 't', t: 'Abatir el plano vertical', min: 0, max: 100, paso: 2, v: 0, u: ' %' }],
      hace: function (e, c) {
        var O = hoja(c).suelo(), A = P(8, 10, e.a), B = P(88, 26, e.b), h = B[2] - A[2], v = uni(baja(men(B, A))), w = [v[1], -v[0], 0], g = e.t * Math.PI / 200, n = Math.abs(e.b - e.a), L = d3(baja(A), baja(B));
        if (w[1] > 0) w = mas([0, 0, 0], w, -1);
        function ab(f, z) { return mas(mas(mas(A, v, L * f), w, Math.abs(z) * Math.sin(g)), [0, 0, 1], z * Math.cos(g)); }      // punto a una altura z sobre A, ya girado
        var Q = ab(1, 0), Ba = ab(1, h), plano = por(vec(v, men(ab(0, h || 1), A)), A); O.d.planos.push(por(vec(v, [0, 0, 1]), A), plano);
        O.esp([baja(A), baja(B)], 't-ref').pap([pla(A), pla(B)], 't-out').esp([A, B], 't-out');
        if (n) {
          O.esp([A, Q, Ba], 'v-tri').esp([A, Q], 't-aux').esp([Q, Ba], 't-aux').esp([A, Ba], 't-sol');
          var b0 = mas(mas(A, v, L), w, Math.abs(h)); O.pap([pla(B), pla(b0)], 't-aux').pap([pla(A), pla(b0)], 't-sol').pap([pla(b0)], 't-tra', { t: '(B)' });
          for (var i = 1; i < n; i++) {
            var f = i / n, k = String(e.a + (e.b > e.a ? i : -i)), m = entre(A, B, f), x = mas(mas(A, v, L * f), w, Math.abs(h) * f), y = mas(mas(A, v, L), w, Math.abs(h) * f);
            O.punto(m, k).esp([ab(f, h * f), ab(1, h * f)], 't-ref').esp([ab(f, 0), ab(f, h * f)], 't-ref').pap([pla(m), pla(x)], 't-ref').pap([pla(x), pla(y)], 't-ref');
          }
        }
        O.punto(A, 'A(' + e.a + ')', 't-tra').punto(B, 'B(' + e.b + ')', 't-tra'); if (e.t && n) O.esp([Ba], 't-tra', { t: '(B)', r: 3 });
        return O.lee(n ? 'Desnivel ' + n + ' m en ' + coma(L / 10, 2) + ' m de distancia horizontal: pendiente del ' + coma(100 * n / (L / 10), 0) + ' %\nIntervalo: ' + coma(L / 10 / n, 2) + ' m. Longitud real de AB: ' + coma(Math.hypot(L, h) / 10, 2) + ' m' : 'A y B tienen la misma cota: la recta es horizontal y se mide directamente en la planta');
      }
    });
  };

  /* Un plano, sus horizontales y la escala de pendiente */
  E['acotado-plano'] = function () {
    return crea({
      titulo: 'Plano α con sus horizontales', caja: caja(0, 100, 0, 72, 52), conica: vistas(-34, 26),
      mandos: [{ k: 'p', t: 'Pendiente', min: 40, max: 120, paso: 5, v: 65, u: ' %' }],
      conmuta: [{ k: 'q', t: 'Quitar los planos horizontales' }],
      hace: function (e, c) {
        var O = hoja(c).suelo(), I = 1000 / e.p, pl = subida([12, 14], 0, 14, I), n = [0, 1, 2, 3, 4, 5].filter(function (k) { return 12 + k * I * 0.97 < 90; });
        O.esp(V.planoEn(pl, { x: c.x, y: c.y, z: [0, 10 * n[n.length - 1] + 0.01] }), 'v-pla'); O.d.planos.push(pl);
        n.forEach(function (k) {
          var h = O.horizontal(pl, k, 't-pln', 1); if (!h || e.q || !k) return;
          // Una franja de cada plano horizontal, detrás del corte
          var s = uni([pl.n[0], pl.n[1], 0]), q = mas(h.a, s, 9), r = mas(h.b, s, 9); O.esp([h.a, h.b, r, q], 'v-hor');
        });
        // Línea de máxima pendiente en el plano, y la escala de pendiente en la planta
        var a = [20, -12, 0], g = uni([-pl.n[0], -pl.n[1], 0]), p0 = mas(a, g, -(pl.d - esc(pl.n, a)) / esc(pl.n, [0, 0, 1]) * I / 10); p0 = baja(p0);
        var fin = mas(p0, g, n[n.length - 1] * I), w = [-g[1], g[0], 0];
        O.esp([p0, mas(fin, [0, 0, 1], 10 * n[n.length - 1])], 't-sol').dos([p0, fin], 't-lt').dos([mas(p0, w, 1.4), mas(fin, w, 1.4)], 't-lt');
        n.forEach(function (k) { var x = mas(p0, g, k * I); O.dos([mas(x, w, -1.6), mas(x, w, 2.8)], 't-lt'); if (k) O.esp([x, mas(x, [0, 0, 1], 10 * k)], 't-ref'); });
        return O.lee('Pendiente del ' + e.p + ' %: el intervalo es 1 / ' + coma(e.p / 100, 2) + ' = ' + coma(I / 10, 2) + ' m\nLa línea roja es la de máxima pendiente. Su proyección graduada, con doble trazo, es la escala de pendiente');
      }
    });
  };

  /* Dos planos: se cortan las horizontales de la misma cota */
  E['acotado-planos'] = function () {
    return crea({
      titulo: 'Intersección de los planos α y β', caja: caja(0, 92, -6, 72, 46), conica: vistas(-20, 34), casos: ['Pendientes distintas', 'La misma pendiente'],
      hace: function (e, c) {
        var O = hoja(c).suelo(), a = e.caso ? subida([10, 30], 0, 0, 13) : subida([3, 30], 0, 0, 11), b = e.caso ? subida([34, 4], 0, 72, 13) : subida([34, -1], 0, 72, 9), l = { x: c.x, y: c.y, z: [0, 45] }, i = comun(a, b), pts = [];
        O.esp(V.planoEn(a, l), 'v-pla').esp(V.planoEn(b, l), 'v-pla2'); O.d.planos.push(a, b);
        [1, 2, 3, 4].forEach(function (k) {
          O.horizontal(a, k, 't-pln', 1, { sinPlanta: 1 }); O.horizontal(b, k, 'v-tr2', 1, { sinPlanta: 1 });
          pts.push(corta(i.p, i.v, { n: [0, 0, 1], d: 10 * k }));
        });
        var x = V.trozos(i.p, i.v, l), p = x[0].a, q = x[x.length - 1].b; if (p[2] > q[2]) { var t = p; p = q; q = t; }
        O.dos([p, q], 't-out', { t: 'i', en: entre(p, q, 0.94) }).esp([baja(p), baja(q)], 't-aux');
        pts.forEach(function (m) { if (m[0] < c.x[1] && m[1] > c.y[0] && m[1] < c.y[1]) O.punto(m, '', 't-tra'); });
        return O.lee('Las horizontales de la misma cota se cortan en puntos de la recta i' + (e.caso ? '\nCon la misma pendiente, i se proyecta como la bisectriz de las horizontales' : '\nα tiene un ' + coma(100 / 1.1, 0) + ' % de pendiente, y β, un ' + coma(100 / 0.9, 0) + ' %'));
      }
    });
  };

  /* Recta y plano, con los datos del ejercicio resuelto */
  E['acotado-recta-plano'] = function () {
    var A = P(10, 10, 1), B = P(80, 22, 6), D = P(26, 58, 3), al = tres(A, B, D), R = P(16, 22, 5), S = P(92, 58, 1), u = uni([1, 0.5, 0]);
    if (al.n[2] < 0) al = { n: mas([0, 0, 0], al.n, -1), d: -al.d };
    var I = corta(R, men(S, R), al), be = por(vec(men(S, R), u), R), i = comun(al, be), hz = Math.hypot(al.n[0], al.n[1]), pend = 100 * hz / al.n[2];
    return crea({
      titulo: 'Plano α por tres puntos y recta RS', caja: caja(0, 104, 0, 72, 62), conica: vistas(12, 46), casos: ['1. El plano α', '2. El plano auxiliar', '3. El punto I'],
      hace: function (e, c) {
        var O = hoja(c).suelo(), l = { x: c.x, y: c.y, z: [0, 60] };
        O.esp(V.planoEn(al, l), 'v-pla'); O.d.planos.push(al);
        (e.caso ? [3, 4] : [1, 2, 3, 4, 5, 6]).forEach(function (k) { O.horizontal(al, k, 't-pln', 1, { sinPlanta: 1 }); });
        if (!e.caso) {
          O.dos([A, B], 't-aux').punto(A, 'A(1)', 't-tra').punto(B, 'B(6)', 't-tra').punto(D, 'C(3)', 't-tra');
          [2, 3, 4, 5].forEach(function (k) { O.dos([entre(A, B, (k - 1) / 5)], 't-pto', { r: 2.2 }); });
          return O.lee('AB se divide en cinco partes: una por cada metro de desnivel. El punto 3 y C tienen la misma cota\nEl intervalo mide ' + mm(1000 / pend) + ' mm y la pendiente es del ' + coma(pend, 0) + ' %');
        }
        O.dos([R, S], 't-out').punto(R, 'R(5)').punto(S, 'S(1)');
        [2, 3, 4].forEach(function (k) { O.dos([entre(R, S, (5 - k) / 4)], 't-pto', { r: 2.2, t: String(k) }); });
        O.esp(V.planoEn(be, { x: c.x, y: c.y, z: [10, 50] }), 'v-pla2'); O.d.planos.push(be);
        var m = [3, 4].map(function (k) { var g = entre(R, S, (5 - k) / 4), q = corta(i.p, i.v, { n: [0, 0, 1], d: 10 * k }); O.dos([g, q], 't-aux').punto(q, k === 3 ? 'M' : 'N', 't-tra'); return q; });
        if (e.caso === 1) return O.lee('El plano auxiliar, en rojo, contiene a RS. Sus horizontales 3 y 4 cortan a las de α en M y N');
        var v = uni(men(m[1], m[0])); O.dos([mas(m[0], v, -7), mas(m[1], v, 7)], 't-sol').punto(I, 'I', 't-tra');
        return O.lee('MN está en los dos planos y corta a RS en I\nI está a ' + mm(d3(baja(I), baja(R))) + ' mm de R en la planta, y su cota es ' + coma(I[2] / 10, 2) + ' m');
      }
    });
  };

  /* =====================================================================
     15.2  Cubiertas de igual pendiente, con los aleros a la misma altura
     ===================================================================== */

  /* v: esquinas en la planta, en sentido antihorario. ar: [faldón, faldón, extremo, extremo]; «v2» es la
     esquina 2, y «123», el nudo de los faldones 1, 2 y 3. m: metros que se sube por metro de planta */
  function cubierta(v, ar, m) {
    var n = v.length, nu = {};
    function d(i, q) { var a = v[i - 1], b = v[i % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return (-(q[0] - a[0]) * (b[1] - a[1]) + (q[1] - a[1]) * (b[0] - a[0])) / l; }
    function nudo(k) {
      if (nu[k]) return nu[k]; var q, z;
      if (k[0] === 'v') { q = v[k[1] - 1]; z = 0; } else {
        var i = +k[0], f = function (p) { return [d(i, p) - d(+k[1], p), d(i, p) - d(+k[2], p)]; }, o = f([0, 0]), x = f([1, 0]), y = f([0, 1]);
        var a = x[0] - o[0], b = y[0] - o[0], c = x[1] - o[1], g = y[1] - o[1], D = a * g - b * c; q = [(-o[0] * g + o[1] * b) / D, (-a * o[1] + c * o[0]) / D]; z = d(i, q) * m;
      }
      return nu[k] = [q[0], -q[1], z];
    }
    var fal = v.map(function (q, x) {                                          // contorno de cada faldón, siguiendo sus aristas
      var i = x + 1, ini = 'v' + i, c = 'v' + (i % n + 1), lis = [ini, c], es = ar.filter(function (a) { return a[0] === i || a[1] === i; });
      while (c !== ini) {
        for (var s = 0; s < es.length; s++) if (es[s][2] === c || es[s][3] === c) break;
        c = es[s][2] === c ? es[s][3] : es[s][2]; es.splice(s, 1); lis.push(c);
      }
      lis.pop(); var p = lis.map(nudo), pl = tres(p[0], p[1], p[2]); return { p: p, pl: pl.n[2] < 0 ? { n: uni(mas([0, 0, 0], pl.n, -1)), d: -pl.d / Math.sqrt(esc(pl.n, pl.n)) } : { n: uni(pl.n), d: pl.d / Math.sqrt(esc(pl.n, pl.n)) } };
    });
    return { nudo: nudo, faldones: fal, alto: Math.max.apply(0, Object.keys(nu).map(function (k) { return nu[k][2]; })),
      lineas: ar.map(function (a) {
        var p = nudo(a[2]), q = nudo(a[3]), plana = Math.abs(p[2] - q[2]) < 1e-6, hoya = a[4];
        return { p: [p, q], cl: plana ? 't-out' : hoya ? 't-pln' : 't-sol' };
      }) };
  }
  var ELE = [[0, 0], [104, 0], [88, 44], [30, 44], [30, 76], [0, 76]];         // la planta del ejercicio resuelto
  var LINEAS = [[1, 2, 'v2', '123'], [2, 3, 'v3', '123'], [1, 3, '123', '136'], [1, 6, 'v1', '136'], [3, 6, '346', '136'], [3, 4, 'v4', '346', 1], [4, 6, '346', '456'], [4, 5, 'v5', '456'], [5, 6, 'v6', '456']];
  var CUATRO = [[1, 2, 'v2', '123'], [2, 3, 'v3', '123'], [1, 3, '123', '134'], [3, 4, 'v4', '134'], [1, 4, 'v1', '134']];
  /* Los faldones, en el espacio. quita: plano; se dibuja solo lo que queda detrás */
  function tejado(O, q, quita, s) {
    q.faldones.forEach(function (f) { var p = quita ? V.recorta(f.p, quita, s) : f.p; if (p.length > 2) O.esp(p, 'v-cara', { cara: f.pl.n }); O.d.planos.push(f.pl); });
  }
  function dentro(p, q, pl, s) {                                                // trozo del segmento al lado s de un plano
    var a = s * V.dist(pl, p), b = s * V.dist(pl, q); if (a < 1e-6 && b < 1e-6) return null; if (a >= 0 && b >= 0) return [p, q];
    var m = entre(p, q, a / (a - b)); return a > 0 ? [p, m] : [m, q];
  }

  E['cubierta-partes'] = function () {
    return crea({
      titulo: 'Cubierta de planta en L', caja: caja(-4, 108, -4, 80, 24), conica: vistas(72, 42),
      mandos: [{ k: 'm', t: 'Pendiente', min: 20, max: 100, paso: 5, v: 50, u: ' %' }],
      conmuta: [{ k: 'n', t: 'Poner nombre a las líneas' }],
      hace: function (e, c) {
        var O = hoja(c).suelo(), q = cubierta(ELE, LINEAS, e.m / 100); tejado(O, q);
        ELE.forEach(function (p, i) { var s = ELE[(i + 1) % 6]; O.dos([P(p[0], p[1]), P(s[0], s[1])], 't-out', { t: e.n && !i ? 'alero' : '', en: P(60, 0) }); });
        q.lineas.forEach(function (l, i) { O.dos(l.p, l.cl, { t: e.n && { 2: 'cumbrera', 1: 'limatesa', 5: 'limahoya' }[i], en: entre(l.p[0], l.p[1], 0.5) }); });
        ['123', '456', '346', '136'].forEach(function (k, i) { if (!e.n) O.dos([q.nudo(k)], 't-pto', { t: 'ABCD'[i], r: 2.4 }); });
        return O.lee('Pendiente del ' + e.m + ' %. Alturas sobre los aleros: cumbrera AD, ' + coma(q.nudo('123')[2] / 10, 2) + ' m; cumbrera BC, ' + coma(q.nudo('456')[2] / 10, 2) + ' m\nDesde arriba la planta es siempre la misma, sea cual sea la pendiente');
      }
    });
  };

  /* Por qué sale la bisectriz: el corte horizontal se separa lo mismo de todos los aleros */
  E['cubierta-corte'] = function () {
    return crea({
      titulo: 'Cubierta cortada por un plano horizontal', caja: caja(-4, 108, -4, 80, 24), conica: vistas(38, 34),
      mandos: [{ k: 'z', t: 'Altura del corte', min: 0, max: 100, paso: 5, v: 40, u: ' cm' }],
      conmuta: [{ k: 'a', t: 'Dejar la parte de arriba' }],
      hace: function (e, c) {
        var O = hoja(c).suelo(), q = cubierta(ELE, LINEAS, 0.5), z = e.z / 10, pl = { n: [0, 0, 1], d: z }; tejado(O, q, e.a ? null : pl, -1); O.d.planos.push(pl);
        ELE.forEach(function (p, i) { var s = ELE[(i + 1) % 6]; O.dos([P(p[0], p[1]), P(s[0], s[1])], 't-out'); });
        q.lineas.forEach(function (l) { var x = e.a ? l.p : dentro(l.p[0], l.p[1], pl, -1); if (x) O.esp(x, l.cl); O.pap(l.p.map(pla), 't-ref'); });
        // Los lados del corte: la horizontal de cada faldón
        if (z) q.faldones.forEach(function (f) {
          var r = []; f.p.forEach(function (a, i) { var b = f.p[(i + 1) % f.p.length], u = a[2] - z, w = b[2] - z; if (u * w < 0) r.push(entre(a, b, u / (u - w))); });
          for (var i = 0; i + 1 < r.length; i += 2) O.dos([r[i], r[i + 1]], 't-sol').esp([baja(r[i]), baja(r[i + 1])], 't-soh');
        });
        return O.lee('El corte a ' + e.z + ' cm de altura está, en planta, a ' + coma(z / 5, 2) + ' m de cada alero (pendiente del 50 %)\nSus esquinas están a la misma distancia de dos aleros: recorren las bisectrices');
      }
    });
  };

  /* La sección que da la altura y la verdadera magnitud del faldón */
  E['cubierta-altura'] = function () {
    var R = [[0, 0], [92, 0], [92, 50], [0, 50]];
    return crea({
      titulo: 'Sección de una cubierta de cuatro faldones', caja: caja(-4, 96, -4, 54, 26), conica: vistas(-52, 28),
      mandos: [{ k: 'm', t: 'Pendiente', min: 20, max: 100, paso: 5, v: 80, u: ' %' }, { k: 't', t: 'Abatir la sección', min: 0, max: 100, paso: 2, v: 0, u: ' %' }],
      conmuta: [{ k: 'a', t: 'Dejar la cubierta entera' }],
      hace: function (e, c) {
        var O = hoja(c).suelo(), m = e.m / 100, q = cubierta(R, CUATRO, m), pl = { n: [1, 0, 0], d: 46 }, h = 25 * m, g = e.t * Math.PI / 200;
        tejado(O, q, e.a ? null : pl, 1); O.d.planos.push(pl);
        R.forEach(function (p, i) { var s = R[(i + 1) % 4], a = P(p[0], p[1]), b = P(s[0], s[1]), x = e.a ? [a, b] : dentro(a, b, pl, 1); if (x) O.esp(x, 't-out'); O.pap([pla(a), pla(b)], 't-out').esp([a, b], 't-ref'); });
        q.lineas.forEach(function (l) { var x = e.a ? l.p : dentro(l.p[0], l.p[1], pl, 1); if (x) O.esp(x, l.cl); O.pap(l.p.map(pla), l.cl); });
        function s(y, z, f) { f = f === undefined ? g : f; return [46 - z * Math.sin(f), -y, z * Math.cos(f)]; }            // punto de la sección, abatido hacia la izquierda
        O.d.planos.push({ n: [Math.cos(g), 0, Math.sin(g)], d: 46 * Math.cos(g) });
        O.esp([s(0, 0), s(25, h), s(50, 0)], 'v-sec').esp([s(25, 0), s(25, h)], 't-aux', { t: 'h', en: s(25, h * 0.45) }).esp([s(0, 0), s(25, h)], 't-vm', { t: 'm', en: s(11, h * 0.5) });
        O.pap([s(0, 0, Math.PI / 2), s(25, h, Math.PI / 2), s(50, 0, Math.PI / 2)].map(pla), 'v-sec').pap([s(25, 0, Math.PI / 2), s(25, h, Math.PI / 2)].map(pla), 't-aux', { t: 'h', en: pla(s(25, h * 0.6, Math.PI / 2)) }).pap([s(0, 0, Math.PI / 2), s(25, h, Math.PI / 2)].map(pla), 't-vm', { t: 'm', en: pla(s(11, h * 0.5, Math.PI / 2)) });
        return O.lee('La cumbrera está a 2,5 m del alero en planta. Altura: h = 2,5 × ' + coma(m, 2) + ' = ' + coma(h / 10, 2) + ' m\nm = ' + coma(Math.hypot(25, h) / 10, 2) + ' m es lo que mide el faldón de verdad, del alero a la cumbrera');
      }
    });
  };

  /* =====================================================================
     15.3  Terreno. En planta, 1 mm por metro; las alturas, al doble
     ===================================================================== */

  var BASE = 98, KV = 2, ANCHO = 100, FONDO = 52, KS = [100, 102, 104, 106, 108, 110, 112];
  /* Terreno inventado: suma de cerros [altura, x, y, ancho en x, ancho en y] sobre la cota 99 */
  function cerros(g) { return function (x, y) { return g.reduce(function (s, c) { return s + c[0] * Math.exp(-Math.pow((x - c[1]) / c[3], 2) / 2 - Math.pow((y - c[2]) / c[4], 2) / 2); }, 99); }; }
  function alt(k) { return (k - BASE) * KV; }
  function malla(f, p) {                                                       // triángulos de lado p, como puntos del espacio
    var t = [], x, y; function q(a, b) { return [a, -b, alt(f(a, b))]; }
    for (x = 0; x < ANCHO; x += p) for (y = 0; y < FONDO; y += p) t.push([q(x, y), q(x + p, y), q(x + p, y + p)], [q(x, y), q(x + p, y + p), q(x, y + p)]);
    return t;
  }
  /* Línea en que un plano corta a cada triángulo de la malla */
  function cortes(tr, pl) {
    var r = [];
    tr.forEach(function (t) {
      var q = []; t.forEach(function (a, i) { var b = t[(i + 1) % 3], u = V.dist(pl, a) + 1e-7, w = V.dist(pl, b) + 1e-7; if (u * w < 0) q.push(entre(a, b, u / (u - w))); });
      if (q.length === 2) r.push(q);
    });
    return r;
  }
  function cota(k) { return { n: [0, 0, 1], d: alt(k) }; }
  /* Terreno en una hoja. quita: plano vertical; se dibuja solo lo que está a su lado s */
  function terreno(f) {
    var g = malla(f, 4), fina = malla(f, 2), nv = KS.map(function (k) { return cortes(g, cota(k)); }), pap = KS.map(function (k) { return cortes(fina, cota(k)); }), bordes = [];
    [[[0, 0], [1, 0]], [[ANCHO, 0], [0, 1]], [[0, FONDO], [1, 0]], [[0, 0], [0, 1]]].forEach(function (b) {
      var l = b[1][0] ? ANCHO : FONDO, n = b[1][0] ? [0, b[0][1] ? -1 : 1, 0] : [b[0][0] ? 1 : -1, 0, 0];
      for (var i = 0; i < l; i += 4) { var x = b[0][0] + b[1][0] * i, y = b[0][1] + b[1][1] * i, u = x + b[1][0] * 4, w = y + b[1][1] * 4; bordes.push({ p: [[x, -y, 0], [u, -w, 0], [u, -w, alt(f(u, w))], [x, -y, alt(f(x, y))]], n: n }); }
    });
    return { f: f, malla: g, pon: function (O, quita, s, viva) {
      O.d.prof = 1; O.d.planos = [];
      g.forEach(function (t) { var p = quita ? V.recorta(t, quita, s) : t, n = uni(vec(men(t[1], t[0]), men(t[2], t[0]))); if (n[2] < 0) n = mas([0, 0, 0], n, -1); if (p.length > 2) O.esp(p, 'v-ter', { cara: n }); });
      bordes.forEach(function (b) { var p = quita ? V.recorta(b.p, quita, s) : b.p; if (p.length > 2) O.esp(p, 'v-ter', { cara: b.n }); });
      KS.forEach(function (k, i) {
        var cl = k === viva ? 't-sol' : 'v-niv';
        nv[i].forEach(function (q) { var p = quita ? dentro(q[0], q[1], quita, s) : q; if (p) O.esp(p, cl, { capa: 1 }); });
        pap[i].forEach(function (q) { O.pap(q.map(pla), k === viva ? 't-sol' : 't-ref'); });
      });
      O.pap([[0, 0], [ANCHO, 0], [ANCHO, FONDO], [0, FONDO]], 'v-lin');
    } };
  }

  E['terreno-curvas'] = function () {
    var t = terreno(cerros([[12.4, 48, 27, 17, 11]]));
    return crea({
      titulo: 'Terreno y sus curvas de nivel', caja: { x: [0, ANCHO], y: [-FONDO, 0], z: [0, 30] }, conica: vistas(-24, 34),
      mandos: [{ k: 'k', t: 'Cota del plano horizontal', min: 100, max: 110, paso: 2, v: 104, u: ' m' }],
      conmuta: [{ k: 'q', t: 'Quitar el plano' }],
      hace: function (e, c) {
        var O = hoja(c); t.pon(O, null, 0, e.k);
        if (!e.q) { var z = alt(e.k); O.d.planos.push(cota(e.k)); O.esp([[0, 0, z], [ANCHO, 0, z], [ANCHO, -FONDO, z], [0, -FONDO, z]], 'v-pla'); }
        return O.lee('El plano de cota ' + e.k + ' corta al terreno en la curva roja: todos sus puntos están a ' + e.k + ' m\nLas alturas están dibujadas al doble');
      }
    });
  };

  /* Punto de cota k al alejarse de o en la dirección a, como en el ejercicio resuelto */
  function busca(f, o, a, k) { var g = a * Math.PI / 180, s = 0; while (f(o[0] + Math.cos(g) * s, o[1] + Math.sin(g) * s) > k) s += 0.05; return [o[0] + Math.cos(g) * s, o[1] + Math.sin(g) * s]; }

  E['terreno-perfil'] = function () {
    var f = cerros([[14.3, 34, 26, 15, 11], [8.4, 78, 25, 11, 12]]), t = terreno(f), a = busca(f, [34, 26], 204, 102), b = busca(f, [78, 25], 30, 104), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    var A = [a[0], -a[1], alt(102)], B = [b[0], -b[1], alt(104)], v = uni(baja(men(B, A))), pl = por(uni(vec([0, 0, 1], v)), A), s = pl.n[1] > 0 ? -1 : 1;
    // El corte de todo el terreno, de borde a borde, y el tramo de A a B
    var bor = V.trozos(A, v, { x: [0, ANCHO], y: [-FONDO, 0], z: [-1, 99] }), b0 = bor[0].a, b1 = bor[bor.length - 1].b, todo = [];
    for (var j = 0; j <= 50; j++) { var w = entre(b0, b1, j / 50); todo.push([w[0], w[1], alt(f(w[0], -w[1]))]); }
    var per = []; for (var i = 0; i <= 80; i++) { var x = a[0] + (b[0] - a[0]) * i / 80, y = a[1] + (b[1] - a[1]) * i / 80; per.push([x, -y, alt(f(x, y))]); }
    return crea({
      titulo: 'Perfil del terreno entre A y B', caja: { x: [0, ANCHO], y: [-FONDO, 0], z: [0, 32] }, conica: vistas(-18, 28),
      conmuta: [{ k: 'q', t: 'Dejar el terreno entero' }],
      hace: function (e, c) {
        var O = hoja(c); O.d.marco = [-9, 105, -46, 56]; t.pon(O, e.q ? null : pl, s); O.d.planos.push(pl);
        O.esp([baja(b0)].concat(todo, [baja(b1)]), 'v-placa').esp([baja(A)].concat(per, [baja(B)]), 'v-pla2', { capa: 1 });
        for (var i = 0; i < 80; i++) O.esp([per[i], per[i + 1]], 't-sol', { capa: 2 });
        O.esp([A, B], 't-aux', { capa: 3 }).esp([A], 't-tra', { t: 'A', r: 3.2, capa: 4 }).esp([B], 't-tra', { t: 'B', r: 3.2, capa: 4 });
        O.pap([pla(A), pla(B)], 't-sol').pap([pla(A)], 't-tra', { t: 'A' }).pap([pla(B)], 't-tra', { t: 'B' });
        // El perfil, debajo de la planta, con la línea base en la cota 100
        function p(d, k) { return [14 + d, -42 + (k - 100) * KV]; }
        KS.concat(114).forEach(function (k) { O.pap([p(0, k), p(L, k)], k === 100 ? 't-lt' : 't-ref'); if (k % 4 === 0) O.pap([p(-20, k - 1.4)], '', { t: String(k) }); });
        O.pap(per.map(function (q) { return p(d3(baja(q), baja(A)), q[2] / KV + BASE); }), 'v-cir2', { abierta: 1 }).pap([p(0, 102), p(L, 104)], 't-aux').pap([p(0, 102)], 't-tra', { t: 'A' }).pap([p(L, 104)], 't-tra', { t: 'B' });
        return O.lee('El plano vertical que pasa por AB corta al terreno en el perfil\nLa visual de A a B, a trazos, queda por debajo del terreno: desde A no se ve B');
      }
    });
  };

  E['terreno-plano'] = function () {
    var t = terreno(cerros([[12.4, 52, 25, 18, 12]])), fina = malla(t.f, 2);
    return crea({
      titulo: 'Terreno cortado por un plano inclinado', caja: { x: [0, ANCHO], y: [-FONDO, 0], z: [0, 32] }, conica: vistas(-24, 34),
      mandos: [{ k: 'i', t: 'Separación entre horizontales', min: 9, max: 16, v: 11, u: ' m' }],
      hace: function (e, c) {
        var O = hoja(c), pl = por(uni([-2 * KV / e.i, 0, 1]), [14, 0, alt(100)]); t.pon(O); O.d.planos.push(pl); O.d.marco = [-3, 103, -3, 62];
        O.esp(V.planoEn(pl, { x: [0, ANCHO], y: [-FONDO, 0], z: [0, 32] }), 'v-pla');
        KS.forEach(function (k, i) { var x = 14 + i * e.i; if (x > ANCHO - 1) return; O.esp([[x, 0, alt(k)], [x, -FONDO, alt(k)]], 't-pln', { t: String(k), en: [x, -FONDO, alt(k)] }).pap([[x, 0], [x, FONDO]], 't-pln', { t: String(k), en: [x - 6, FONDO + 0.5] }); });
        cortes(t.malla, pl).forEach(function (q) { O.esp(q, 't-sol', { capa: 1 }); }); cortes(fina, pl).forEach(function (q) { O.pap(q.map(pla), 't-sol'); });
        return O.lee('Plano α con una pendiente del ' + coma(200 / e.i, 0) + ' %: sube 2 m cada ' + e.i + ' m\nDentro de la línea roja, el terreno asoma por encima del plano');
      }
    });
  };
})();
