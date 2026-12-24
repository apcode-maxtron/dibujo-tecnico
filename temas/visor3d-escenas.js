/* =====================================================================
   Figuras 3D de los temas 9, 10 y 11. El motor está en visor3d.js.
   Cada figura es un bloque E['nombre'] y se pone en una página con
     <figure class="fig" data-visor="nombre"></figure>
   Un punto se escribe [posición, alejamiento, cota], en milímetros.
   ===================================================================== */
(function () {
  var V = window.Visor3D, E = V.escenas, crea = V.crea, esc = V.esc, entre = V.entre;

  /* ---------- Cuentas ---------- */
  function mas(a, b, k) { k = k === undefined ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function men(a, b) { return mas(a, b, -1); }
  function vec(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function lar(a) { return Math.sqrt(esc(a, a)); }
  function uni(a) { return mas([0, 0, 0], a, 1 / lar(a)); }
  function d3(a, b) { return lar(men(a, b)); }
  function por(n, p) { return { n: n, d: esc(n, p) }; }                       // plano por p con normal n
  function tres(a, b, c) { return por(vec(men(b, a), men(c, a)), a); }        // plano por tres puntos
  /* Plano por sus trazas: corta a LT en v; por cada mm hacia la derecha, α1 se aleja m1 y α2 sube m2 */
  function trazas(v, m1, m2) { return { n: [1, -1 / m1, -1 / m2], d: v }; }
  function corta(p, v, pl) { return mas(p, v, (pl.d - esc(pl.n, p)) / esc(pl.n, v)); }   // recta y plano
  function comun(a, b) {                                                       // recta común a dos planos
    var v = vec(a.n, b.n), k = esc(v, v), p = mas(vec(b.n, v), [0, 0, 0]);
    return { p: mas(mas([0, 0, 0], p, a.d / k), vec(v, a.n), b.d / k), v: v };
  }
  function mm(n) { return n.toLocaleString('es-ES', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function gr(r) { return mm(r * 180 / Math.PI) + '°'; }
  function ph(p) { return [p[0], p[1], 0]; }
  function pv(p) { return [p[0], 0, p[2]]; }
  function p1(p) { return [p[0], -p[1]]; }
  function p2(p) { return [p[0], p[2]]; }

  /* ---------- Dibujo: cada función añade algo al espacio y al papel ---------- */
  function hoja(caja) {
    var d = { piezas: [], papel: [], planos: [], lectura: '' }, D = { d: d };
    D.esp = function (p, cl, x) { var z = { p: p, cl: cl }; for (var k in x) z[k] = x[k]; d.piezas.push(z); return D; };
    D.pap = function (p, cl, x) { var z = { p: p, cl: cl }; for (var k in x) z[k] = x[k]; d.papel.push(z); return D; };
    /* Punto con sus dos proyecciones */
    D.punto = function (P, n, cl) {
      D.esp([P, ph(P)], 't-ref').esp([P, pv(P)], 't-ref').esp([P], cl || 't-pto', { t: n, r: 3.4 });
      D.esp([ph(P)], 't-pto', { h: 1, r: 2.4, t: n && n + '1' }).esp([pv(P)], 't-pto', { r: 2.4, t: n && n + '2' });
      return D.pap([p1(P), p2(P)], 't-ref').pap([p1(P)], cl || 't-pto', { t: n && n + '1' }).pap([p2(P)], cl || 't-pto', { t: n && n + '2' });
    };
    /* Segmento, con la clase del espacio (cl) y la de sus proyecciones (cp) */
    D.seg = function (A, B, cl, cp, n, en) {
      var m = entre(A, B, en === undefined ? 0.5 : en); cp = cp || cl;
      D.esp([A, B], cl, { t: n, en: m });
      if (d3(ph(A), ph(B)) > 1e-6) D.esp([ph(A), ph(B)], cp, { h: 1 }).pap([p1(A), p1(B)], cp, { t: n && n + '1', en: p1(m) });
      if (d3(pv(A), pv(B)) > 1e-6) D.esp([pv(A), pv(B)], cp).pap([p2(A), p2(B)], cp, { t: n && n + '2', en: p2(m) });
      return D;
    };
    /* Recta entera: continua en el primer cuadrante. El papel solo lleva esa parte */
    D.recta = function (p, v, cl, ch, n, en) {
      V.trozos(p, v, caja).forEach(function (t) {
        if (t.c === 1) D.seg(t.a, t.b, cl, cl, n, en);
        else D.esp([t.a, t.b], ch).esp([ph(t.a), ph(t.b)], ch, { h: 1 }).esp([pv(t.a), pv(t.b)], ch);
      });
      return D;
    };
    /* Plano con sus trazas. rojo = true lo pinta en rojo */
    D.plano = function (pl, n, rojo) {
      var pol = V.planoEn(pl, caja); if (pol.length > 2) D.esp(pol, rojo ? 'v-pla2' : 'v-pla');
      d.planos.push(pl);
      [1, 2].forEach(function (i) {
        var j = 3 - i, m = pl.n, a = m[0] * m[0] + m[i] * m[i], p = [0, 0, 0], v = [0, 0, 0]; if (a < 1e-9) return;
        p[0] = m[0] * pl.d / a; p[i] = m[i] * pl.d / a; v[0] = -m[i]; v[i] = m[0]; if (v[0] < 0) v = [-v[0], -v[1], -v[2]];
        V.trozos(p, v, caja).forEach(function (t) {
          var vis = t.a[i] + t.b[i] > 0, e = Math.abs(t.a[i] - t.b[i]) < 1e-6 ? 0.86 : t.b[i] > t.a[i] ? 0.82 : 0.18, q = entre(t.a, t.b, e);
          D.esp([t.a, t.b], vis ? (rojo ? 'v-tr2' : 't-pln') : 'v-plo', { h: i === 1, t: vis && n + i, en: q, tc: rojo ? 'v-rojo' : 'v-azul' });
          if (vis) D.pap([t.a, t.b].map(i === 1 ? p1 : p2), rojo ? 'v-tr2' : 't-pln', { t: n + i, en: (i === 1 ? p1 : p2)(q) });
        });
      });
      return D;
    };
    /* Marca de ángulo recto en Q, entre las direcciones u y v */
    D.recto = function (Q, u, v, s) { s = s || 3; var a = mas(Q, uni(u), s), b = mas(Q, uni(v), s), c = mas(a, uni(v), s); return D.esp([a, c], 't-ang').esp([c, b], 't-ang'); };
    /* Arco de ángulo en Q, de la dirección u a la v */
    D.angulo = function (Q, u, v, r, n) {
      u = uni(u); v = uni(v); var f = Math.acos(Math.max(-1, Math.min(1, esc(u, v)))); if (f < 0.02) return D;
      function en(k) { return mas(Q, mas(mas([0, 0, 0], u, Math.sin(f * (1 - k)) / Math.sin(f)), v, Math.sin(f * k) / Math.sin(f)), r); }
      for (var i = 0; i < 8; i++) D.esp([en(i / 8), en((i + 1) / 8)], 't-ang');
      return D.esp([en(0.5)], 'v-nada', { t: n, tc: 'v-rojo' });
    };
    /* Verdadera magnitud en el papel: triángulo sobre la planta de AB con la diferencia de cotas */
    D.vm = function (A, B, n, lado) {
      var a = p1(A), b = p1(B), l = Math.hypot(b[0] - a[0], b[1] - a[1]), z = Math.abs(A[2] - B[2]) * (lado || 1), c = [a[0] - (b[1] - a[1]) / l * z, a[1] + (b[0] - a[0]) / l * z];
      return D.pap([a, c], 't-ref').pap([c, b], 't-vm', { t: n, en: [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2] });
    };
    D.lee = function (t) { d.lectura = t; return d; };
    return D;
  }

  /* =====================================================================
     TEMA 9
     ===================================================================== */

  /* 9.1 Intersección de dos planos */
  E['dos-planos'] = function () {
    return crea({
      titulo: 'Dos planos y su intersección', cuatro: 1, caja: { L: 72, Y: 34, Z: 34, primero: 1 }, casos: ['Dos oblicuos', 'Uno proyectante', 'Trazas paralelas'],
      hace: function (e, caja) {
        var a = [trazas(6, 0.62, 0.66), trazas(6, 0.7, 0.62), trazas(6, 0.75, 0.75)][e.caso];
        var b = [trazas(68, -0.72, -0.6), { n: [30, 32, 0], d: 1400 }, trazas(28, 0.75, -1.1)][e.caso];
        var i = comun(a, b), D = hoja(caja).plano(a, 'α').plano(b, 'β').recta(i.p, i.v, 't-sol', 't-soh', 'i');
        if (Math.abs(i.v[2]) > 1e-6) { var H = corta(i.p, i.v, { n: [0, 0, 1], d: 0 }); D.esp([H], 't-tra', { h: 1, t: 'H' }).pap([p1(H)], 't-tra', { t: 'H1' }); }
        var W = corta(i.p, i.v, { n: [0, 1, 0], d: 0 }); D.esp([W], 't-tra', { t: 'V' }).pap([p2(W)], 't-tra', { t: 'V2' });
        return D.lee(['La recta i une H, donde se cortan α₁ y β₁, con V, donde se cortan α₂ y β₂', 'β es vertical: i₁ coincide con β₁', 'α₁ y β₁ son paralelas: i es una horizontal de los dos planos'][e.caso]);
      }
    });
  };

  /* 9.1 Recta y plano, en tres pasos */
  E['recta-plano'] = function () {
    return crea({
      titulo: 'Recta r y plano α', cuatro: 1, caja: { L: 72, Y: 38, Z: 36, primero: 1 }, casos: ['1. Los datos', '2. El plano auxiliar', '3. El punto P'],
      hace: function (e, caja) {
        var a = trazas(6, 0.6, 0.62), A = [24, 5, 30], v = [30, 10, -16], D = hoja(caja), P = corta(A, v, a);
        D.plano(a, 'α');
        if (e.caso) { var b = por([v[1], -v[0], 0], A), i = comun(a, b); D.plano(b, 'β', 1).recta(i.p, i.v, 't-aux', 'v-plo', 'i', 0.12); }
        D.recta(A, v, 't-out', 't-hid', 'r', 0.4);
        if (e.caso === 2) D.punto(P, 'P', 't-tra');
        return D.lee(['¿Dónde atraviesa la recta r al plano α?', 'β contiene a r y es vertical: su traza β₁ coincide con r₁. Corta a α en la recta i', 'i y r están las dos en β. El punto donde se cortan, P, está en α y en r'][e.caso]);
      }
    });
  };

  /* 9.1 Las dos placas del ejercicio resuelto */
  E['placas'] = function () {
    return crea({
      titulo: 'Triángulo ABC y rectángulo vertical', caja: { L: 110, Y: 54, Z: 58, primero: 1 },
      hace: function (e, caja) {
        var A = [15, 20, 20], B = [70, 50, 10], C = [95, 10, 45], R = [[30, 45, 5], [100, 3, 5], [100, 3, 55], [30, 45, 55]], D = hoja(caja);
        var t = tres(A, B, C), q = tres(R[0], R[1], R[2]), I = corta(A, men(B, A), q), J = corta(A, men(C, A), q);
        D.d.planos.push(t, q);
        D.esp([A, B, C], 'v-placa').esp(R, 'v-placa2');
        [[A, B], [B, C], [C, A]].forEach(function (s) { D.esp(s, 't-out').esp([ph(s[0]), ph(s[1])], 't-ref', { h: 1 }).esp([pv(s[0]), pv(s[1])], 't-ref').pap([p1(s[0]), p1(s[1])], 't-out'); });
        R.forEach(function (p, i) { D.esp([p, R[(i + 1) % 4]], 't-rec').pap([p2(p), p2(R[(i + 1) % 4])], 't-rec').esp([pv(p), pv(R[(i + 1) % 4])], 't-ref'); });
        D.pap([p1(R[0]), p1(R[1])], 't-rec').esp([ph(R[0]), ph(R[1])], 't-ref', { h: 1 });
        // En el alzado, IBCJ está delante; de la parte de A solo se ve lo que asoma por la izquierda del rectángulo
        [[I, B], [B, C], [C, J]].forEach(function (s) { D.pap([p2(s[0]), p2(s[1])], 't-out'); });
        [I, J].forEach(function (p) { var m = corta(A, men(p, A), { n: [1, 0, 0], d: 30 }); D.pap([p2(A), p2(m)], 't-out').pap([p2(m), p2(p)], 't-hid'); });
        D.esp([I, J], 't-sol').pap([p1(I), p1(J)], 't-sol').pap([p2(I), p2(J)], 't-sol');
        [[A, 'A'], [B, 'B'], [C, 'C'], [I, 'I'], [J, 'J']].forEach(function (x) { D.esp([x[0]], 't-pto', { t: x[1], r: 2.4 }).pap([p1(x[0])], '', { t: x[1] + '1' }).pap([p2(x[0])], '', { t: x[1] + '2' }); });
        return D.lee('De frente se ve qué tapa el rectángulo. Desde arriba, el rectángulo es solo una línea');
      }
    });
  };

  /* 9.2 Paralelismo */
  E['paralelismo'] = function () {
    return crea({
      titulo: 'Rectas y planos paralelos', cuatro: 1, caja: { L: 72, Y: 36, Z: 34, primero: 1 }, casos: ['Dos rectas', 'Dos planos', 'Recta y plano'],
      hace: function (e, caja) {
        var D = hoja(caja), a = trazas(4, 0.7, 0.66);
        if (!e.caso) {
          var v = [30, 14, -16], A = [8, 14, 24], B = [32, 6, 30];
          D.seg(A, mas(A, v), 't-out', 't-out', 'r').seg(B, mas(B, v), 't-rec', 't-rec', 's');
          return D.lee('r₁ es paralela a s₁, y r₂, a s₂');
        }
        if (e.caso === 1) return D.plano(a, 'α').plano(trazas(30, 0.7, 0.66), 'β', 1).lee('α₁ es paralela a β₁, y α₂, a β₂');
        // s va de la traza horizontal a la vertical; r es la misma recta, trasladada
        var H = [40, 25.2, 0], W = [32, 0, 18.48], u = men(W, H), s = [entre(H, W, 0.1), entre(H, W, 0.9)], t = [14, 4, 3];
        D.plano(a, 'α').seg(s[0], s[1], 't-aux', 't-aux', 's').seg(mas(s[0], t), mas(s[1], t), 't-sol', 't-sol', 'r');
        return D.lee('r es paralela a s, que está en α. Por eso es paralela a α, aunque no lo sea a sus trazas');
      }
    });
  };

  /* 9.3 Perpendicularidad. El primer caso es el del ejercicio resuelto */
  E['perpendicularidad'] = function () {
    return crea({
      titulo: 'Recta perpendicular a un plano', cuatro: 1, caja: { L: 86, Y: 42, Z: 40, primero: 1 }, casos: ['Plano oblicuo', 'Plano paralelo a LT', 'Dos planos'],
      vistas: [{ t: 'De cara a α', n: function (e, d) { return d.planos[0].n; } }],
      hace: function (e, caja) {
        var D = hoja(caja), a = e.caso === 1 ? { n: [0, 26, 34], d: 884 } : trazas(11, 0.8, 0.7), P = e.caso === 1 ? [46, 30, 24] : [71, 10, 12], Q = corta(P, a.n, a);
        D.plano(a, 'α');
        if (e.caso === 2) {
          var b = por([a.n[1], -a.n[0], 0], P), i = comun(a, b);
          D.plano(b, 'β', 1).recta(i.p, i.v, 't-aux', 'v-plo', 'i', 0.25);
        }
        D.recta(P, a.n, 't-out', 't-hid', 'r', 0.26).punto(P, 'P').punto(Q, 'Q', 't-tra');
        var u = e.caso === 1 ? [1, 0, 0] : vec(a.n, [0, 0, 1]), w = vec(a.n, u); if (w[2] < 0) w = mas([0, 0, 0], w, -1);
        D.recto(Q, men(P, Q), u).recto(Q, men(P, Q), w);
        return D.lee(['r₁ es perpendicular a α₁, y r₂, a α₂. Q es el punto donde r corta a α', 'La recta r es de perfil: mírala de perfil para ver el ángulo recto', 'β contiene a r, que es perpendicular a α. Por eso β también lo es'][e.caso]);
      }
    });
  };

  /* 9.4 Distancia entre dos puntos */
  E['dist-puntos'] = function () {
    return crea({
      titulo: 'Distancia entre A y B', caja: { L: 66, Y: 42, Z: 32, primero: 1 },
      mandos: [{ k: 'y', t: 'Alejamiento de B', min: 2, max: 26, paso: 2, v: 20, u: ' mm' }, { k: 'z', t: 'Cota de B', min: 2, max: 26, paso: 2, v: 26, u: ' mm' }],
      vistas: [{ t: 'De cara al triángulo', n: function (e, d) { return d.tri; } }],
      hace: function (e, caja) {
        var D = hoja(caja), A = [14, 10, 10], B = [50, e.y, e.z], C = [50, e.y, 10], h = d3(A, C), z = Math.abs(e.z - 10), d = d3(A, B);
        D.d.tri = [10 - e.y, 36, 0];
        if (z) { D.d.planos.push(por(D.d.tri, A)); D.esp([A, B, C], 'v-tri').esp([A, C], 't-aux').esp([C, B], 't-aux', { t: 'Δz', en: entre(B, C, 0.5) }); D.recto(C, men(A, C), men(B, C)); D.vm(B, A, 'd'); }
        D.seg(A, B, 't-sol', 't-out').esp([entre(A, B, 0.5)], 'v-nada', { t: 'd', tc: 'v-rojo' }).punto(A, 'A').punto(B, 'B');
        return D.lee('Cateto horizontal, igual que A₁B₁: ' + mm(h) + ' mm · Δz: ' + mm(z) + ' mm\nDistancia AB: ' + mm(d) + ' mm');
      }
    });
  };

  /* 9.4 De un punto a un plano y a una recta, con los datos de los ejercicios resueltos */
  E['dist-plano'] = function () {
    return crea({
      titulo: 'Distancia de P al plano α', cuatro: 1, caja: { L: 86, Y: 42, Z: 40, primero: 1 },
      vistas: [{ t: 'α de canto', n: function (e, d) { return vec(d.planos[0].n, [0, 0, 1]); } }],
      hace: function (e, caja) {
        var a = trazas(11, 0.8, 0.7), P = [71, 10, 12], Q = corta(P, a.n, a), D = hoja(caja).plano(a, 'α');
        D.seg(P, Q, 't-sol', 't-out').punto(P, 'P').punto(Q, 'Q', 't-tra').recto(Q, men(P, Q), vec(a.n, [0, 0, 1])).vm(P, Q, 'd');
        return D.lee('Distancia de P a α: ' + mm(d3(P, Q)) + ' mm, medida sobre la perpendicular');
      }
    });
  };
  E['dist-recta'] = function () {
    return crea({
      titulo: 'Distancia de P a la recta r', cuatro: 1, caja: { L: 86, Y: 42, Z: 40, primero: 1 }, casos: ['1. Los datos', '2. El plano perpendicular', '3. La distancia'],
      vistas: [{ t: 'De cara a α', n: function () { return [11.2, -14, -16]; } }],
      hace: function (e, caja) {
        var A = [71, 10, 12], B = [59.8, 24, 28], P = [41, 12, 10.5], v = men(A, B), a = por(v, P), Q = corta(A, v, a), D = hoja(caja);
        if (e.caso === 1) D.plano(a, 'α');
        D.recta(A, v, 't-out', 't-hid', 'r', 0.8).punto(P, 'P');
        if (e.caso) D.punto(Q, 'Q', 't-tra');
        if (e.caso === 2) D.seg(P, Q, 't-sol', 't-out').recto(Q, men(P, Q), v).vm(P, Q, 'd');
        return D.lee(['Se busca el punto de r más cercano a P', 'α pasa por P y es perpendicular a r. La corta en Q', 'PQ es perpendicular a r. La distancia es de ' + mm(d3(P, Q)) + ' mm'][e.caso]);
      }
    });
  };

  /* 9.4 Rectas que se cruzan, con los datos del capítulo */
  E['dist-cruzan'] = function () {
    var H = [51, 32, 0], W = [31, 0, 14], B = [23, 23, 16], C = [33, 15, 30], u = men(W, H), v = men(C, B), n = vec(u, v);
    // M0 y N0: los extremos de la perpendicular común
    var M0 = corta(H, u, por(vec(v, n), B)), N0 = corta(B, v, por(vec(u, n), H)), S = [mas(B, v, -0.5), mas(B, v, 1.1)];
    return crea({
      titulo: 'Rectas r y s, que se cruzan', cuatro: 1, caja: { L: 62, Y: 36, Z: 34, primero: 1 }, casos: ['Prueba tú', 'La distancia mínima', 'Con el plano α'],
      mandos: [{ k: 'm', t: 'Posición de M en r', min: 0, max: 100, paso: 2, v: 16, u: ' %', solo: [0] }, { k: 'n', t: 'Posición de N en s', min: 0, max: 100, paso: 2, v: 80, u: ' %', solo: [0] }],
      vistas: [{ t: 'MN de punta', n: function () { return n; } }],
      hace: function (e, caja) {
        var D = hoja(caja), M = e.caso ? M0 : entre(H, W, e.m / 100), N = e.caso ? N0 : entre(S[0], S[1], e.n / 100), d = d3(M, N), mi = d3(M0, N0);
        if (e.caso === 2) D.plano(por(n, H), 'α');
        D.recta(H, u, 't-out', 't-hid', 'r', 0.4).recta(B, v, 't-rec', 'v-plo', 's', 0.92).seg(M, N, 't-sol', 't-sol').punto(M, 'M', 't-tra').punto(N, 'N', 't-tra');
        if (e.caso) D.recto(M, men(N, M), u).recto(N, men(M, N), v);
        return D.lee(e.caso === 2 ? 'α contiene a r y es paralelo a s: todos los puntos de s están a ' + mm(mi) + ' mm de él' :
          'MN mide ' + mm(d) + ' mm' + (d - mi < 0.05 ? '. Es la distancia entre las dos rectas: MN es perpendicular a r y a s' : '. Se puede acortar: mueve M y N'));
      }
    });
  };

  /* =====================================================================
     TEMA 10
     ===================================================================== */

  /* 10.1 Abatimiento, con el triángulo del ejercicio resuelto */
  E['abatimiento'] = function () {
    var a = trazas(8, 0.7, 0.6), w = uni([-0.7, 1, 0]), fi = Math.atan2(Math.hypot(a.n[0], a.n[1]), Math.abs(a.n[2]));
    function enPlano(x, y) { return [x, y, (a.d - x * a.n[0] - y * a.n[1]) / a.n[2]]; }
    function gira(P, t) {                                                     // gira P alrededor de α1
      var k = (P[1] - 0.7 * (P[0] - 8)) / (w[1] - 0.7 * w[0]), c = mas(ph(P), w, -k), h = Math.hypot(k, P[2]), b = (Math.PI - fi) * (1 - t);
      return { p: mas(mas(c, w, h * Math.cos(b)), [0, 0, 1], h * Math.sin(b)), c: c };
    }
    return crea({
      titulo: 'Abatimiento del plano α', caja: { L: 76, Y: 62, Z: 42, primero: 1 }, sinAbatir: 1,
      mandos: [{ k: 't', t: 'Giro alrededor de α₁', min: 0, max: 100, paso: 2, v: 0, u: ' %' }],
      vistas: [{ t: 'La charnela de punta', n: function () { return [1, 0.7, 0]; } }],
      hace: function (e, caja) {
        var D = hoja(caja), t = e.t / 100, T = [enPlano(34, 10), enPlano(66, 14), enPlano(52, 22)], G = T.map(function (p) { return gira(p, t); });
        D.plano(a, 'α');
        if (t) {
          var pol = V.planoEn(a, { L: 76, Y: 62, Z: 42, primero: 1 }).map(function (p) { return gira(p, t).p; });
          D.esp(pol, 'v-pla2'); if (t < 1) D.d.planos.push(tres(G[0].p, G[1].p, G[2].p));
        }
        T.forEach(function (p, i) {
          var q = T[(i + 1) % 3], l = 'ABC'[i];
          D.esp([p, q], t ? 't-ref' : 't-out').esp([ph(p), ph(q)], 't-out').pap([p1(p), p1(q)], 't-out').pap([p1(p)], 't-pto', { t: l + '1' }).esp([ph(p)], 't-pto', { r: 2.4, t: l + '1' });
          D.pap([p1(p), p1(gira(p, 1).p)], 't-ref').pap([p1(gira(p, 1).p), p1(gira(q, 1).p)], t === 1 ? 't-sol' : 't-hid').pap([p1(gira(p, 1).p)], 't-pto', { t: '(' + l + ')' });
          D.esp([G[i].p, G[(i + 1) % 3].p], 't-sol').esp([G[i].p], 't-tra', { r: 3, t: t === 1 ? '(' + l + ')' : l });
          for (var k = 0; k < 10 && t; k++) D.esp([gira(p, t * k / 10).p, gira(p, t * (k + 1) / 10).p], 'v-arco');
          D.esp([ph(p), G[i].c], 't-ref').esp([G[i].c, G[i].p], 't-ref');
        });
        return D.lee(t === 1 ? 'Abatido: ahora se mide en el horizontal\nAB = ' + mm(d3(T[0], T[1])) + ' mm · BC = ' + mm(d3(T[1], T[2])) + ' mm · CA = ' + mm(d3(T[2], T[0])) + ' mm' :
          t ? 'El triángulo gira con el plano sin deformarse' : 'Mueve el control para tumbar el plano sobre el horizontal');
      }
    });
  };

  /* 10.2 Cambio de plano vertical */
  E['cambio-plano'] = function () {
    var A = [20, 9, 8], B = [46, 24, 28], O = [33, 38, 0];
    return crea({
      titulo: 'Cambio de plano vertical', caja: { L: 72, Y: 66, Z: 34, primero: 1 }, sinAbatir: 1,
      mandos: [{ k: 'g', t: 'Giro del plano nuevo', min: -30, max: 60, paso: 5, v: -10, u: '°' }],
      vistas: [{ t: 'De cara al plano nuevo', n: function (e, d) { return mas([0, 0, 0], d.nuevo.n, 1); } }],
      hace: function (e, caja) {
        var D = hoja(caja), g = e.g * Math.PI / 180, u = [Math.cos(g), Math.sin(g), 0], n = [-Math.sin(g), Math.cos(g), 0], pl = por(n, O), X = mas(O, u, -30), Y = mas(O, u, 30);
        D.d.nuevo = pl; D.d.planos.push(pl);
        D.esp([X, Y, mas(Y, [0, 0, 32]), mas(X, [0, 0, 32])], 'v-pla2').esp([X, Y], 'v-tr2').pap([p1(X), p1(Y)], 't-lt').esp([mas(Y, [0, 0, 1])], 'v-nada', { t: 'L′T′', tc: 'v-rojo' }).pap([p1(Y)], '', { t: 'L′T′', en: p1(mas(Y, u, -9)) });
        function nue(P) { return mas(P, n, pl.d - esc(n, P)); }
        function enp(P) { return p1(mas(ph(nue(P)), n, P[2])); }               // P′2 en el papel: la cota se lleva desde L′T′
        D.seg(A, B, 't-out').punto(A, 'A').punto(B, 'B');
        [[A, 'A'], [B, 'B']].forEach(function (x) {
          var q = nue(x[0]);
          D.esp([x[0], q], 't-ref').esp([ph(x[0]), ph(q)], 't-ref').esp([ph(q), q], 'v-arco').esp([q], 't-tra', { r: 2.6, t: x[1] + '′2' });
          D.pap([p1(x[0]), p1(q)], 't-ref').pap([p1(q), enp(x[0])], 'v-arco').pap([enp(x[0])], 't-tra', { t: x[1] + '′2' });
        });
        D.esp([nue(A), nue(B)], 't-sol').pap([enp(A), enp(B)], 't-sol');
        var l = d3(nue(A), nue(B)), r = d3(A, B);
        return D.lee('A′₂B′₂ mide ' + mm(l) + ' mm · AB mide ' + mm(r) + ' mm' + (r - l < 0.05 ? '\nEl plano nuevo es paralelo a AB: está en verdadera magnitud' : ''));
      }
    });
  };

  /* 10.3 Giro alrededor de un eje vertical */
  E['giro'] = function () {
    return crea({
      titulo: 'Giro del segmento AB', caja: { L: 72, Y: 56, Z: 38, primero: 1 },
      mandos: [{ k: 'g', t: 'Ángulo de A₁B₁ con la línea de tierra', min: -40, max: 90, paso: 5, v: 50, u: '°' }],
      hace: function (e, caja) {
        var D = hoja(caja), A = [22, 22, 6], R = 30, z = 30;
        function en(g) { g *= Math.PI / 180; return [A[0] + R * Math.cos(g), A[1] + R * Math.sin(g), z]; }
        var B = en(e.g), arc = [];
        for (var g = -40; g <= 90; g += 10) arc.push(en(g));
        arc.forEach(function (p, i) { if (i) D.esp([arc[i - 1], p], 'v-arco').esp([ph(arc[i - 1]), ph(p)], 'v-arco', { h: 1 }); });
        D.pap(arc.map(p1), 'v-arco', { abierta: 1 }).pap([p2(en(0)), p2(en(90))], 'v-arco');
        D.esp([[22, 22, 0], [22, 22, 37]], 't-aux', { t: 'e', en: [22, 22, 36] }).esp([[22, 22, z], B], 't-ref');
        D.seg(A, B, 't-sol', 't-out').punto(A, 'A').punto(B, 'B', 't-tra');
        var l = d3(pv(A), pv(B)), r = d3(A, B);
        return D.lee('A₂B₂ mide ' + mm(l) + ' mm · AB mide ' + mm(r) + ' mm' + (r - l < 0.05 ? '\nAB es paralelo al vertical: A₂B₂ está en verdadera magnitud' : ''));
      }
    });
  };

  /* 10.4 Ángulos con los planos de proyección */
  E['angulos'] = function () {
    return crea({
      titulo: 'Ángulos con los planos de proyección', caja: { L: 72, Y: 40, Z: 38, primero: 1 }, casos: ['Recta y horizontal', 'Recta y vertical', 'Plano y horizontal', 'Plano y vertical'],
      mandos: [{ k: 'y', t: 'Alejamiento de B', min: 4, max: 36, paso: 2, v: 26, u: ' mm', solo: [0, 1] }, { k: 'z', t: 'Cota de B', min: 4, max: 34, paso: 2, v: 18, u: ' mm', solo: [0, 1] }],
      vistas: [{ t: 'De cara al ángulo', n: function (e, d) { return d.tri; } }],
      hace: function (e, caja) {
        var D = hoja(caja), k = e.caso % 2, n = k ? 'ψ' : 'φ', eje = k ? [0, 1, 0] : [0, 0, 1], otro = k ? 'vertical' : 'horizontal';
        function tri(P, Q, C) {                                               // ángulo en P, cateto PC paralelo al plano de proyección
          if (d3(Q, C) < 1e-6) return 0;
          D.d.tri = vec(men(Q, P), men(C, P)); D.d.planos.push(por(D.d.tri, P));
          D.esp([P, Q, C], 'v-tri').esp([P, C], 't-aux').esp([C, Q], 't-aux').recto(C, men(P, C), men(Q, C), 2.5).angulo(P, men(C, P), men(Q, P), 11, n);
          return Math.atan2(d3(Q, C), d3(P, C));
        }
        if (e.caso < 2) {
          var A = [14, 4, 4], B = [50, e.y, e.z], f = tri(A, B, k ? [50, 4, e.z] : [50, e.y, 4]);
          D.seg(A, B, 't-sol', 't-out').punto(A, 'A').punto(B, 'B');
          return D.lee('Ángulo ' + n + ' de AB con el plano ' + otro + ': ' + gr(f));
        }
        // Línea de máxima pendiente (o de máxima inclinación): la que forma en el plano el triángulo con las dos trazas
        var a = trazas(6, 0.65, 0.6), m = k ? 0.6 : 0.65, x = 34, j = k ? 2 : 1, y = (x - 6) * m / (1 + m * m);
        var P = [x - m * y, 0, 0], C = [x, 0, 0], Q = [x, 0, 0]; P[j] = y; Q[3 - j] = (x - 6) * (k ? 0.65 : 0.6);
        var g = tri(P, Q, C); D.plano(a, 'α').seg(P, Q, 't-sol', 't-out', 'p');
        return D.lee('Ángulo ' + n + ' de α con el plano ' + otro + ': ' + gr(g) + '\nEs el de p, su línea de máxima ' + (k ? 'inclinación' : 'pendiente') + ', que es perpendicular a α' + (k ? '₂' : '₁'));
      }
    });
  };

  /* =====================================================================
     TEMA 11
     ===================================================================== */

  /* Cuerpo a partir de sus vértices: las caras salen solas (sirve para los convexos).
     Cada arista guarda las normales de sus dos caras, para saber si se ve. */
  function cuerpo(vs, suave) {
    var caras = [], vis = {}, c = vs.reduce(function (a, b) { return mas(a, b, 1 / vs.length); }, [0, 0, 0]);
    for (var i = 0; i < vs.length; i++) for (var j = i + 1; j < vs.length; j++) for (var k = j + 1; k < vs.length; k++) {
      var n = vec(men(vs[j], vs[i]), men(vs[k], vs[i])); if (lar(n) < 1e-6) continue;
      n = uni(n); if (esc(n, men(vs[i], c)) < 0) n = mas([0, 0, 0], n, -1);
      var d = esc(n, vs[i]), en = [];
      if (vs.some(function (p, x) { var h = esc(n, p) - d; if (Math.abs(h) < 1e-4) en.push(x); return h > 1e-4; })) continue;
      var id = en.join(); if (vis[id]) continue; vis[id] = 1; caras.push(cara(en, n, vs));
    }
    return remata(caras, vs, suave);
  }
  function cara(en, n, vs) {
    var m = en.reduce(function (a, x) { return mas(a, vs[x], 1 / en.length); }, [0, 0, 0]), u = uni(men(vs[en[0]], m)), w = vec(n, u);
    en.sort(function (a, b) { function g(x) { var q = men(vs[x], m); return Math.atan2(esc(q, w), esc(q, u)); } return g(a) - g(b); });
    return { i: en, n: n };
  }
  function remata(caras, vs, suave) {
    var ar = {};
    caras.forEach(function (f) { f.i.forEach(function (a, x) { var b = f.i[(x + 1) % f.i.length], id = Math.min(a, b) + '-' + Math.max(a, b); (ar[id] = ar[id] || { p: [vs[a], vs[b]], n: [] }).n.push(f.n); }); });
    return {
      vs: vs, caras: caras.map(function (f) { return { p: f.i.map(function (x) { return vs[x]; }), n: f.n }; }),
      aristas: Object.keys(ar).map(function (x) { return ar[x]; }).filter(function (a) { return a.n.length === 2; }).map(function (a) { a.suave = suave && esc(a.n[0], a.n[1]) > 0.8; return a; })
    };
  }
  /* Superficie de revolución: perfil de radios y alturas, con «n» divisiones. Un radio cero es un vértice */
  function vuelta(per, n, C, giro, cambia) {
    var vs = [], fi = per.map(function (r) {
      var f = []; for (var i = 0; i < (r[0] ? n : 1); i++) { var g = 2 * Math.PI * i / n + (giro || 0); vs.push([C[0] + r[0] * Math.cos(g), C[1] + r[0] * Math.sin(g), r[1]]); f.push(vs.length - 1); } return f;
    }), caras = [], cen = [C[0], C[1], (per[0][1] + per[per.length - 1][1]) / 2];
    if (cambia) { vs = vs.map(cambia); cen = cambia(cen); }                  // para tumbar el cuerpo sobre otra cara
    function pon(ix) {
      var n = uni(vec(men(vs[ix[1]], vs[ix[0]]), men(vs[ix[2]], vs[ix[0]]))); if (esc(n, men(vs[ix[0]], cen)) < 0) n = mas([0, 0, 0], n, -1);
      caras.push({ i: ix, n: n });
    }
    for (var k = 1; k < fi.length; k++) for (var i = 0; i < n; i++) {
      var a = fi[k - 1], b = fi[k], j = (i + 1) % n;
      if (a.length === 1) pon([a[0], b[i], b[j]]); else if (b.length === 1) pon([a[i], a[j], b[0]]); else pon([a[i], a[j], b[j], b[i]]);
    }
    if (fi[0].length > 1) pon(fi[0]); if (fi[fi.length - 1].length > 1) pon(fi[fi.length - 1]);
    return remata(caras, vs, n > 10);
  }
  /* Dibuja un cuerpo: en el espacio y sus dos proyecciones. Con «pl», quita lo que queda por encima de ese plano */
  var DIEDRICO = [[p1, ph, [0, 0, 1], 1], [p2, pv, [0, 1, 0], 0]];           // [papel, espacio, desde dónde se mira, es la planta]
  function pinta(D, c, pl) {
    c.caras.forEach(function (f) { var p = pl ? V.recorta(f.p, pl, -1) : f.p; if (p.length > 2) D.esp(p, 'v-cara', { cara: f.n }); });
    c.aristas.forEach(function (a) {
      var p = a.p;
      if (pl) { var x = V.dist(pl, p[0]), y = V.dist(pl, p[1]); if (x > -1e-6 && y > -1e-6) p = null; else if (x * y < 0) { var m = entre(p[0], p[1], x / (x - y)); p = x < 0 ? [p[0], m] : [m, p[1]]; } }
      if (p) D.esp(p, '', { arista: a.n, suave: a.suave });
    });
    (D.caras || DIEDRICO).forEach(function (q) {
      var oc = [], vi = [];
      c.aristas.forEach(function (a) { var f = esc(a.n[0], q[2]) > 1e-6, k = esc(a.n[1], q[2]) > 1e-6; if (a.suave && f === k) return; if (d3(q[1](a.p[0]), q[1](a.p[1])) < 1e-6) return; (f || k ? vi : oc).push(a.p); });
      // Una arista oculta que cae justo sobre una vista no se dibuja
      function clave(p) { return p.map(function (x) { return q[0](x).map(function (v) { return Math.round(v * 20); }).join(); }).sort().join('|'); }
      var ya = {}; vi.forEach(function (p) { ya[clave(p)] = 1; });
      oc.forEach(function (p) { if (!ya[clave(p)]) D.pap(p.map(q[0]), 't-hid'); });
      vi.forEach(function (p) { D.pap(p.map(q[0]), 't-out').esp(p.map(q[1]), 'v-proy', { h: q[3] }); });
    });
  }

  /* Lo que usan también las figuras de axonometría */
  V.cuentas = { mas: mas, men: men, vec: vec, lar: lar, uni: uni, d3: d3, por: por, tres: tres, corta: corta, comun: comun, mm: mm, gr: gr };
  V.cuerpos = { cuerpo: cuerpo, cara: cara, vuelta: vuelta, pinta: pinta };

  /* 11.1 Cuerpos cortados por un plano proyectante vertical */
  E['secciones'] = function () {
    var C = [36, 27], R = 40 / Math.sqrt(3), esf = [];
    for (var i = 0; i <= 16; i++) esf.push([i % 16 ? 20 * Math.sin(Math.PI * i / 16) : 0, 20 - 20 * Math.cos(Math.PI * i / 16)]);
    var CU = [vuelta([[20, 0], [20, 38]], 5, C, 0.3), vuelta([[24, 0], [0, 42]], 4, C, 0.35), vuelta([[18, 0], [18, 38]], 48, C), vuelta([[R, 0], [0, 40]], 48, C), vuelta(esf, 32, C)];
    var NOM = ['', '', '', 'triángulo', 'cuadrilátero', 'pentágono', 'hexágono', 'heptágono'];
    return crea({
      titulo: 'Sección de un cuerpo por el plano α', caja: { L: 72, Y: 54, Z: 46, primero: 1 }, casos: ['Prisma', 'Pirámide', 'Cilindro', 'Cono', 'Esfera'],
      mandos: [{ k: 'g', t: 'Inclinación de α', min: 0, max: 80, paso: 5, v: 30, u: '°' }, { k: 'z', t: 'Altura del corte', min: 6, max: 34, paso: 2, v: 20, u: ' mm' }],
      conmuta: [{ k: 'q', t: 'Quitar la parte de arriba' }],
      vistas: [{ t: 'De cara al corte', n: function (e, d) { return d.planos[0].n; }, antes: function (e) { e.q = 1; } }],
      hace: function (e, caja) {
        var D = hoja(caja), g = e.g * Math.PI / 180, a = por([-Math.sin(g), 0, Math.cos(g)], [C[0], C[1], e.z]), c = CU[e.caso], S = [];
        D.plano(a, 'α'); pinta(D, c, e.q && a);
        c.aristas.forEach(function (x) {
          var s = V.dist(a, x.p[0]), t = V.dist(a, x.p[1]); if ((s > 0) === (t > 0)) return;
          var p = entre(x.p[0], x.p[1], s / (s - t)); if (!S.some(function (o) { return d3(o, p) < 1e-3; })) S.push(p);
        });
        if (S.length < 3) return D.lee('A esa altura el plano no corta al cuerpo');
        S = cara(S.map(function (p, i) { return i; }), a.n, S).i.map(function (i) { return S[i]; });
        D.esp(S, 'v-sec').pap(S.map(p1), 'v-sec');
        S = S.slice().sort(function (p, q) { return p[0] - q[0] || p[2] - q[2]; }); D.pap([p2(S[0]), p2(S[S.length - 1])], 't-sol');
        // ¿Corta también a la base (o a la tapa)? Entonces la curva no sale entera
        var base = S.some(function (p) { return p[2] < 1e-3; }) || (e.caso === 2 && S.some(function (p) { return p[2] > 37.999; })), t;
        if (e.caso < 2) t = 'La sección es un ' + (NOM[S.length] || 'polígono de ' + S.length + ' lados');
        else if (e.caso === 4) t = 'Circunferencia: en la esfera sale siempre, sea cual sea el plano';
        else if (!e.g) t = 'Circunferencia: el plano es paralelo a la base';
        else if (e.caso === 2) t = base ? 'Parte de una elipse: el plano también corta a una base' : 'Elipse';
        else t = e.g < 60 ? (base ? 'Parte de una elipse: el plano también corta a la base' : 'Elipse: α está menos inclinado que las generatrices, que forman 60°') :
          e.g === 60 ? 'Parábola: α está igual de inclinado que las generatrices, 60°' : 'Hipérbola: α está más inclinado que las generatrices, que forman 60°';
        return D.lee(t);
      }
    });
  };

  /* 11.2 Los cinco poliedros regulares */
  E['poliedros'] = function () {
    var F = (1 + Math.sqrt(5)) / 2, C = [36, 28];
    function signos(l) { var r = []; l.forEach(function (p) { [1, -1].forEach(function (a) { [1, -1].forEach(function (b) { [1, -1].forEach(function (c) { var q = [p[0] * a, p[1] * b, p[2] * c]; if (!r.some(function (o) { return d3(o, q) < 1e-6; })) r.push(q); }); }); }); }); return r; }
    function medio(a, b) { return entre(a, b, 0.5); }
    var X = [1, 0, 0], Yy = [0, 1, 0], Zz = [0, 0, 1], neg = function (p) { return mas([0, 0, 0], p, -1); };
    // vs: vértices · a: arista del modelo · mide: arista que se dibuja · abajo: dirección que se pone vertical · sec: sección principal
    var T = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], cu = signos([[1, 1, 1]]), cs = [[1, 1, 1], [1, 1, -1], [-1, -1, -1], [-1, -1, 1]];
    var PO = [
      { n: 'Tetraedro', vs: T, a: Math.sqrt(8), mide: 40, abajo: [1, 1, 1], sec: [T[0], T[1], medio(T[2], T[3])], t: 'triángulo isósceles, con una arista y dos alturas de cara' },
      { n: 'Cubo', vs: cu, a: 2, mide: 28, abajo: Zz, sec: cs, t: 'rectángulo, con dos aristas y dos diagonales de cara' },
      { n: 'Cubo en un vértice', vs: cu, a: 2, mide: 24, abajo: [1, 1, 1], sec: cs, t: 'rectángulo, con dos aristas y dos diagonales de cara' },
      { n: 'Octaedro', vs: signos([X, Yy, Zz]), a: Math.sqrt(2), mide: 30, abajo: Zz, sec: [Zz, medio(X, Yy), neg(Zz), medio(neg(X), neg(Yy))], t: 'rombo, con cuatro alturas de cara' },
      { n: 'Dodecaedro', vs: signos([[1, 1, 1], [0, 1 / F, F], [1 / F, F, 0], [F, 0, 1 / F]]), a: 2 / F, mide: 15, abajo: [0, F, 1] },
      { n: 'Icosaedro', vs: signos([[0, 1, F], [1, F, 0], [F, 0, 1]]), a: 2, mide: 21, abajo: [0, 1, F] }];
    function coloca(o, g) {
      var z = uni(o.abajo), x = uni(vec(z, Math.abs(z[0]) > 0.9 ? Yy : X)), y = vec(z, x), k = o.mide / o.a, cg = Math.cos(g), sg = Math.sin(g);
      function pon(p) { var a = esc(p, x) * k, b = esc(p, y) * k; return [C[0] + a * cg - b * sg, C[1] + a * sg + b * cg, esc(p, z) * k]; }
      var vs = o.vs.map(pon), mi = Math.min.apply(0, vs.map(function (p) { return p[2]; }));
      function sube(p) { return [p[0], p[1], p[2] - mi]; }
      return { vs: vs.map(sube), sec: o.sec && o.sec.map(pon).map(sube) };
    }
    return crea({
      titulo: 'Poliedro regular', caja: { L: 72, Y: 56, Z: 46, primero: 1 }, casos: PO.map(function (o) { return o.n; }),
      mandos: [{ k: 'g', t: 'Giro del cuerpo', min: 0, max: 180, paso: 5, v: 20, u: '°' }], conmuta: [{ k: 's', t: 'Cortar por la sección principal', solo: [0, 1, 2, 3] }],
      vistas: [{ t: 'De cara a la sección', n: function (e, d) { return d.sec; }, antes: function (e) { e.s = 1; } }],
      hace: function (e, caja) {
        var D = hoja(caja), o = PO[e.caso], q = coloca(o, e.g * Math.PI / 180), c = cuerpo(q.vs), h = Math.max.apply(0, q.vs.map(function (p) { return p[2]; }));
        var pl = q.sec && tres(q.sec[0], q.sec[1], q.sec[2]), corte = e.s && pl; D.d.sec = pl && pl.n;
        if (pl && pl.n[1] < 0) pl = { n: mas([0, 0, 0], pl.n, -1), d: -pl.d };   // se quita la mitad de delante
        pinta(D, c, corte && pl);
        if (corte) { D.d.planos.push(pl); D.esp(q.sec, 'v-sec').pap(q.sec.map(p1), 'v-sec').pap(q.sec.map(p2), 'v-sec'); }
        return D.lee(c.caras.length + ' caras, ' + c.vs.length + ' vértices y ' + c.aristas.length + ' aristas · Arista: ' + mm(o.mide) + ' mm · Altura: ' + mm(h) + ' mm' +
          (corte ? '\nSección principal: ' + o.t : ''));
      }
    });
  };
})();
