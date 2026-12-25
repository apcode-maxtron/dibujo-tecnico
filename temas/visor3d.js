/* =====================================================================
   Visor 3D del sistema diédrico.
   Se pone en una página con una sola línea:
     <figure class="fig" data-visor="punto"></figure>
   Aquí están «punto», «recta» y «plano» (al final); las figuras de los
   temas 9, 10 y 11 están en visor3d-escenas.js, y las de axonometría y
   caballera (tema 12), en visor3d-axonometria.js, y las de perspectiva
   cónica (tema 13) y planos acotados (tema 15), en visor3d-conica.js y
   visor3d-acotados.js.
   Coordenadas en milímetros: x a lo largo de la línea de tierra,
   y = alejamiento, z = cota. Al lado se dibuja lo mismo en el papel.
   ===================================================================== */
(function () {
  var L = 70, M = 34;                       // largo de la línea de tierra y medio ancho de los planos
  var CX = 190, CY = 172;                   // centro del dibujo en 3D
  var INICIO = { giro: 34, alto: 24 };
  var VISTAS = [['En el espacio', 34, 24], ['De frente', 0, 0], ['Desde arriba', 0, 90], ['De perfil', -90, 0]];
  var ORDINAL = ['', 'primero', 'segundo', 'tercero', 'cuarto'];
  var movil = window.matchMedia && matchMedia('(max-width:640px)');
  var quieto = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---------- Geometría ---------- */
  function rad(g) { return g * Math.PI / 180; }
  function esc(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function entre(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function cuadrante(y, z) { return z > 0 ? (y > 0 ? 1 : 2) : (y < 0 ? 3 : 4); }
  function dist(pl, p) { return esc(pl.n, p) - pl.d; }

  /* Parte de un polígono que queda al lado «s» (1 o -1) de un plano. */
  function recorta(ps, pl, s) {
    var out = [];
    ps.forEach(function (p, i) {
      var q = ps[(i + 1) % ps.length], a = s * dist(pl, p), b = s * dist(pl, q);
      if (a >= 0) out.push(p);
      if (a * b < 0) out.push(entre(p, q, a / (a - b)));
    });
    return out;
  }
  /* Caja que se dibuja: L de largo, Y de alejamiento y Z de cota. Con «primero», solo el primer cuadrante. */
  var ENTERA = { L: L, Y: M, Z: M };
  function lados(c) {
    if (c.x) return [c.x, c.y, c.z].reduce(function (l, r, i) {                // caja dada por sus límites: [mínimo, máximo] en cada eje
      var a = [0, 0, 0], b = [0, 0, 0]; a[i] = 1; b[i] = -1; return l.concat({ n: a, d: r[0] }, { n: b, d: -r[1] });
    }, []);
    return [{ n: [1, 0, 0], d: 0 }, { n: [-1, 0, 0], d: -c.L }, { n: [0, 1, 0], d: c.primero ? 0 : -c.Y }, { n: [0, -1, 0], d: -c.Y },
      { n: [0, 0, 1], d: c.primero ? 0 : -c.Z }, { n: [0, 0, -1], d: -c.Z }];
  }

  /* Trozo de la recta que pasa por p con dirección v dentro de la caja, cortado donde cambia de cuadrante. */
  function trozos(p, v, caja) {
    var a = -1e3, b = 1e3;
    lados(caja || ENTERA).forEach(function (c) {
      var k = esc(c.n, v), h = dist(c, p);
      if (Math.abs(k) < 1e-9) { if (h < -1e-9) b = -2e3; return; }      // paralela a esa cara y fuera de la caja
      if (k > 0) a = Math.max(a, -h / k); else b = Math.min(b, -h / k);
    });
    if (b - a < 1e-6) return [];
    var ts = [a, b];
    [1, 2].forEach(function (i) { if (v[i]) { var t = -p[i] / v[i]; if (t > a + 1e-6 && t < b - 1e-6) ts.push(t); } });
    ts.sort(function (x, y) { return x - y; });
    function en(t) { return [p[0] + v[0] * t, p[1] + v[1] * t, p[2] + v[2] * t]; }
    var res = [];
    for (var i = 1; i < ts.length; i++) if (ts[i] - ts[i - 1] > 1e-6) {
      var m = en((ts[i] + ts[i - 1]) / 2);
      res.push({ a: en(ts[i - 1]), b: en(ts[i]), c: cuadrante(m[1], m[2]) });
    }
    return res;
  }

  /* Parte de un plano (n·p = d) que cabe en la caja: un cuadrado muy grande, recortado. */
  function planoEn(pl, caja) {
    var n = pl.n, k = pl.d / esc(n, n), o = n.map(function (v) { return v * k; });
    var u = Math.abs(n[0]) < 1e-9 ? [1, 0, 0] : [-n[1], n[0], 0];
    if (!esc(u, u)) u = [0, 1, 0];
    var w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
    var lu = 400 / Math.sqrt(esc(u, u)), lw = 400 / Math.sqrt(esc(w, w));
    var pol = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(function (q) { return [0, 1, 2].map(function (i) { return o[i] + q[0] * lu * u[i] + q[1] * lw * w[i]; }); });
    lados(caja || ENTERA).forEach(function (b) { if (pol.length) pol = recorta(pol, b, 1); });
    return pol;
  }

  /* Positivo si el ojo está del lado hacia el que apunta n en el plano n·p = d. El ojo es una dirección o,
     en las vistas cónicas (ojo.k > 0), un punto que se acerca desde el infinito */
  function frente(n, d, ojo) { return esc(n, ojo) + (ojo.k ? ojo.k * (esc(n, ojo.P) - d) : 0); }

  /* Ordena las piezas de atrás hacia delante: cada plano las separa en las de
     detrás, las que contiene y las de delante, y corta las que lo atraviesan. */
  function ordena(ps, planos, ojo) {
    if (!ps.length) return ps;
    // En un mismo hueco: las caras de detrás del cuerpo, sus aristas ocultas, las caras de delante y las vistas
    if (!planos.length && ojo.prof) return ps.map(function (z) {           // un terreno: del trozo más lejano al más cercano
      var h = 0; z.p.forEach(function (p) { h += esc(p, ojo) / z.p.length; }); return [z, h + 3 * (z.capa || 0)];
    }).sort(function (a, b) { return a[1] - b[1]; }).map(function (x) { return x[0]; });
    if (!planos.length) return ps.map(function (z, i) { return [z, i]; }).sort(function (a, b) { return (a[0].capa || 0) - (b[0].capa || 0) || a[1] - b[1]; }).map(function (x) { return x[0]; });
    var pl = planos[0], resto = planos.slice(1), s = frente(pl.n, pl.d, ojo) >= 0 ? 1 : -1, det = [], en = [], del = [];
    ps.forEach(function (z) {
      var ds = z.p.map(function (p) { return s * dist(pl, p); });
      var mi = Math.min.apply(0, ds), ma = Math.max.apply(0, ds);
      function parte(q) { return { p: q, cl: z.cl, r: z.r, op: z.op, capa: z.capa, tono: z.tono }; }
      if (mi > -1e-6 && ma < 1e-6) (z.capa === 9 ? del : en).push(z);        // capa 9: aristas de una pieza, encima de las caras que tocan
      else if (mi > -1e-6) del.push(z);
      else if (ma < 1e-6) det.push(z);
      else if (z.p.length === 2) {
        var m = entre(z.p[0], z.p[1], ds[0] / (ds[0] - ds[1]));
        (ds[0] < 0 ? det : del).push(parte([z.p[0], m]));
        (ds[1] < 0 ? det : del).push(parte([m, z.p[1]]));
      } else { det.push(parte(recorta(z.p, pl, -s))); del.push(parte(recorta(z.p, pl, s))); }
    });
    en.sort(function (a, b) { return (a.p.length > 2 ? 0 : 3 - a.p.length) - (b.p.length > 2 ? 0 : 3 - b.p.length); });
    return ordena(det, resto, ojo).concat(en, ordena(del, resto, ojo));
  }

  /* ---------- Piezas de texto y de dibujo ---------- */
  function n1(n) { return (Math.round(n * 10) / 10).toString(); }
  /* «P1» se escribe con el 1 como subíndice */
  function nombre(t) {
    return t.split(' ').map(function (w) {
      var m = /^(\(?[A-Za-zαβ][′″]?)([123αβω])(\)?)$/.exec(w);
      return m ? m[1] + '<tspan dy="3" font-size=".72em">' + m[2] + '</tspan><tspan dy="-3">\u200b' + m[3] + '</tspan>' : w;
    }).join(' ');
  }
  function rotulo(x, y, t, cl) { return '<text class="t-p t-halo ' + (cl || '') + '" x="' + n1(x) + '" y="' + n1(y) + '">' + nombre(t) + '</text>'; }
  /* Pone cada rótulo junto a su punto. Si pisa a otro, prueba debajo, a la izquierda y más lejos. */
  function coloca(rs, k) {
    var ya = [];
    return rs.slice().sort(function (a, b) { return !!b.pto - !!a.pto; }).map(function (r) {
      var w = (4 + 6 * r.t.length) * k, h = 13 * k, q;
      [[7, -6], [7, 15], [-3 - w, -6], [-3 - w, 15], [16, 4], [7, -18], [7, 27]].some(function (o) {
        var c = [r.p[0] + o[0], r.p[1] + o[1]]; q = q || c;
        if (ya.some(function (y) { return c[0] < y[0] + y[2] && y[0] < c[0] + w && Math.abs(c[1] - y[1]) < h; })) return false;
        q = c; return true;
      });
      ya.push([q[0], q[1], w]);
      return rotulo(q[0], q[1], r.t, r.cl);
    }).join('');
  }
  function lista(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]; }

  /* ---------- El visor ---------- */
  function visor(fig, escena) {
    /* tri: la figura es un triedro de ejes X, Y, Z. sesgo: 1 en caballera, 0 en las vistas ortogonales.
       con: figura de perspectiva cónica; ahí, sesgo = 1 es mirar desde el punto de vista V */
    var tri = escena.triedro, con = escena.conica, eje = tri || con, caja = escena.caja || ENTERA, vistas = (eje ? eje.vistas : VISTAS).concat(escena.vistas || []);
    var pie = fig.innerHTML, giro = eje ? vistas[0][1] : INICIO.giro, alto = eje ? vistas[0][2] : INICIO.alto, sesgo = eje && vistas[0][3] || 0, abat = 0, anim = 0, pedido = 0;
    fig.classList.add('visor');
    fig.innerHTML = '<p class="mueve">Figura en 3D: arrástrala para girarla</p>' + (escena.mandos || '') +
      '<div class="visor-dos"><div><svg class="visor-esp ancho" viewBox="' + (con && caja.z[1] - caja.z[0] < 70 ? '0 36 380 272' : '0 0 380 344') + '" tabindex="0" role="img" aria-label="' + escena.titulo +
      ' en el espacio, con los planos de proyección. Con las flechas del teclado se gira."></svg>' +
      '<div class="seg visor-vistas" role="group" aria-label="Punto de vista">' + vistas.map(function (v, i) { return '<button type="button" data-v="' + i + '">' + v[0] + '</button>'; }).join('') +
      (escena.sinAbatir ? '' : '<button type="button" class="visor-abate" aria-pressed="false">Abatir hasta el papel</button>') +
      (escena.cuatro ? '<button type="button" class="visor-cuatro" aria-pressed="false">Los 4 cuadrantes</button>' : '') + '</div></div>' +
      '<div><svg class="visor-pap" viewBox="0 0 250 250" role="img" aria-label="' + escena.titulo + (eje ? ' en el papel' : ' en el papel, con sus dos proyecciones') + '"></svg></div></div>' +
      '<p class="lectura" aria-live="polite"></p>' + pie;
    var esp = fig.querySelector('.visor-esp'), pap = fig.querySelector('.visor-pap'), lec = fig.querySelector('.lectura'), bAb = fig.querySelector('.visor-abate'), bCu = fig.querySelector('.visor-cuatro');
    var bVi = [].slice.call(fig.querySelectorAll('[data-v]'));

    /* Dirección de una vista: fija, o la que mira de cara a un plano de la figura (se da su normal). */
    function mira(i) {
      var v = vistas[i]; if (typeof v[1] === 'number') return [v[1], v[2], v[3] || 0];
      var n = v[1](); if (!n) return null;
      var m = Math.sqrt(esc(n, n)), s = n[2] < -1e-6 || (n[2] < 1e-6 && n[1] < 0) ? -1 : 1, al = Math.asin(s * n[2] / m) * 180 / Math.PI;
      if (tri) { s = n[0] + n[1] + n[2] < 0 ? -1 : 1; return [Math.atan2(s * n[1], s * n[0]) * 180 / Math.PI, Math.asin(s * n[2] / m) * 180 / Math.PI, 0]; }
      return [al > 89.9 ? 0 : Math.atan2(s * n[0], s * n[1]) * 180 / Math.PI, al, 0];
    }

    function dibuja() {
      pedido = 0;
      var g = rad(giro), h = rad(alto), sg = Math.sin(g), cg = Math.cos(g), sh = Math.sin(h), ch = Math.cos(h);
      var ojo = [sg * ch, cg * ch, sh], w = rad(abat), cw = Math.cos(w), sw = Math.sin(w);
      var LX = caja.L, Y = caja.Y, Z = caja.Z, pri = caja.primero;
      var E = Math.min(312 / Math.hypot(LX, pri ? Y : 2 * Y), 312 / (Y + Z));
      var my = pri ? Y / 2 * (1 - abat / 90) : 0, mz = pri ? Z / 2 - Y / 2 * abat / 90 : 0;   // centro de lo dibujado
      function pant(p) { var x = p[0] - LX / 2, y = p[1] - my, z = p[2] - mz; return [CX + E * (x * cg - y * sg), CY - E * (-x * sg * sh - y * cg * sh + z * ch)]; }
      var R, U;
      if (tri) {                                       // R y U: lo que avanza cada eje hacia la derecha y hacia arriba del papel
        var ob = tri.sesgo ? tri.sesgo() : [0, 0];
        R = [-sg, cg + sesgo * ob[0], 0]; U = [-cg * sh, -sg * sh - sesgo * ob[1], ch + sesgo * (ob[2] || 0)];
        ojo = [R[1] * U[2] - R[2] * U[1], R[2] * U[0] - R[0] * U[2], R[0] * U[1] - R[1] * U[0]];
        E = 330 * (tri.escala || 1) / Math.sqrt(LX * LX + Y * Y + Z * Z);
        pant = function (p) { var q = [p[0] - LX / 2, p[1] - Y / 2, p[2] - Z / 2]; return [CX + E * esc(q, R), CY - E * esc(q, U)]; };
      }
      var corte = 0;
      if (con) {
        // Mirar desde V: lo que está lejos del cuadro se reduce. Lo que hay entre V y el cuadro no se dibuja
        var oj = con.ojo(), k = sesgo / oj.D, cx = (caja.x[0] + caja.x[1]) / 2, cz = (caja.z[0] + caja.z[1]) / 2, cy = (caja.y[0] + caja.y[1]) / 2 * (1 - sesgo);
        var ax = caja.x[1] - caja.x[0], ay = caja.y[1] - caja.y[0], az = caja.z[1] - caja.z[0], g0 = rad(vistas[0][1]), h0 = rad(vistas[0][2]), E0 = Math.min(345 / Math.hypot(ax, ay), 318 / (az + 0.36 * ay), (az < 70 ? 262 : 330) / Math.max(ay, az * Math.cos(h0) + (ax * Math.abs(Math.sin(g0)) + ay * Math.abs(Math.cos(g0))) * Math.sin(h0)));
        E = E0 + (Math.min(320 / ax, (az < 70 ? 256 : 310) / az) - E0) * sesgo; corte = sesgo > 1e-3 ? oj.D * (1 - sesgo) : 0;
        ojo.k = sesgo > 1e-3 ? k * ojo[1] : 0; ojo.P = [0, 0, oj.H];
        pant = function (p) {
          var v = 1 - k * p[1], x = p[0] / v - cx, y = p[1] / v - cy, z = oj.H + (p[2] - oj.H) / v - cz;
          return [CX - 10 * sesgo + E * (x * cg - y * sg), CY - E * (-x * sg * sh - y * cg * sh + z * ch)];
        };
      }
      function gira(p) { return [p[0], p[1] * cw, -p[1] * sw]; }        // un punto del horizontal, ya abatido
      var d = escena.datos(), ps = [], act = d.cuadrantes || [];
      ojo.prof = d.prof;
      function hay(a, b) { return act.indexOf(a) >= 0 || act.indexOf(b) >= 0 ? ' on' : ''; }
      function pieza(p, cl, r, op, capa, tono) {
        if (con && sesgo > 1e-3) {                       // desde V, se quita lo que queda delante del cuadro
          var pc = { n: [0, 1, 0], d: corte + 1e-6 }, a = dist(pc, p[0]), b = p.length === 2 ? dist(pc, p[1]) : a;
          if (cl === 'v-hor') return;
          if (p.length > 2) p = recorta(p, pc, -1); else if (a > 0 && b > 0) return; else if (a * b < 0) p = a > 0 ? [entre(p[0], p[1], a / (a - b)), p[1]] : [p[0], entre(p[0], p[1], a / (a - b))];
          if (!p.length) return;
        }
        ps.push({ p: p, cl: cl, r: r, op: op, capa: capa, tono: tono }); }
      if (tri) {
        pieza([[0, 0, 0], [LX, 0, 0], [LX, Y, 0], [0, Y, 0]], 'v-ph');
        pieza([[0, 0, 0], [LX, 0, 0], [LX, 0, Z], [0, 0, Z]], 'v-pv');
        pieza([[0, 0, 0], [0, Y, 0], [0, Y, Z], [0, 0, Z]], 'v-pf');
        [[LX, 0, 0], [0, Y, 0], [0, 0, Z]].forEach(function (p) { pieza([[0, 0, 0], p], 't-lt'); });
      } else if (!con) {
      // Los dos planos, cada uno en dos mitades
      pieza([[0, 0, 0], [LX, 0, 0], [LX, 0, Z], [0, 0, Z]], 'v-pv' + hay(1, 2));
      pieza([[0, 0, 0], [LX, 0, 0], [LX, Y, 0], [0, Y, 0]].map(gira), 'v-ph' + hay(1, 4));
      if (!pri) {
        pieza([[0, 0, 0], [LX, 0, 0], [LX, 0, -Z], [0, 0, -Z]], 'v-pv' + hay(3, 4));
        pieza([[0, 0, 0], [LX, 0, 0], [LX, -Y, 0], [0, -Y, 0]].map(gira), 'v-ph' + hay(2, 3));
      }
      pieza([[0, 0, 0], [LX, 0, 0]], 't-lt');
      }
      var rot = [], planos = (con ? [] : [{ n: [0, 1, 0], d: 0 }, { n: [0, sw, cw], d: 0 }]).concat(tri ? { n: [1, 0, 0], d: 0 } : []);
      (d.piezas || []).forEach(function (z) {
        var q = z.h ? z.p.map(gira) : z.p;
        var cl = z.cl, capa = z.capa, tono;
        if (z.cara) {                                      // cara de un cuerpo, con su sombra
          capa = d.prof ? 0 : frente(z.cara, esc(z.cara, q[0]), ojo) > 0 ? 1 : -2; tono = 0.74 + 0.26 * Math.max(0, esc(z.cara, [tri ? 0.2 : -0.35, 0.55, 0.8]));
        } else if (z.arista) {                             // arista: se ve si se ve alguna de sus dos caras
          var f = frente(z.arista[0], esc(z.arista[0], q[0]), ojo) > 1e-6, k = frente(z.arista[1], esc(z.arista[1], q[0]), ojo) > 1e-6;
          if (z.suave && f === k) return;
          capa = f || k ? 2 : -1; cl = f || k ? 't-out' : 't-hid';
        }
        if (z.capaCara) { if (esc(z.capaCara, ojo) <= 0) return; capa = 3; }                       // dibujo sobre una cara: solo se ve si se ve la cara
        if (z.lado && esc(z.lado, ojo) <= 0) { cl = 't-soh'; }                                      // lado de una sección en una cara que no se ve
        pieza(q, cl, z.r, /^v-pla/.test(cl) ? 1 - 0.75 * abat / 90 : 1, capa, tono);
        if (z.t && !(corte && (z.en || q[0])[1] > corte + 1e-3)) rot.push({ p: pant(z.en ? (z.h ? gira(z.en) : z.en) : q[0]), t: z.t, cl: z.tc, pto: q.length === 1 });
        if (z.arco && abat > 0) for (var i = 0; i < 12; i++) {       // camino que recorre P1 al abatir
          pieza([i, i + 1].map(function (k) { var a = w * k / 12; return [z.p[0][0], z.p[0][1] * Math.cos(a), -z.p[0][1] * Math.sin(a)]; }), 'v-arco');
        }
      });
      planos = planos.concat(d.plano || [], d.planos || []);
      if (d.canto) planos = planos.map(function (p) { return [p, p.antes ? 1e9 : Math.abs(frente(p.n, p.d, ojo))]; }).sort(function (a, b) { return b[1] - a[1]; }).map(function (x) { return x[0]; });   // los planos vistos de canto, los últimos
      var s = ordena(ps, planos, ojo).map(function (z) {
        var q = z.p.map(pant), o = z.op < 1 ? ' style="opacity:' + z.op.toFixed(2) + '"' : '';
        if (q.length === 1) return '<circle class="' + z.cl + '" cx="' + n1(q[0][0]) + '" cy="' + n1(q[0][1]) + '" r="' + (z.r || 3) + '"/>';
        if (q.length === 2) return '<line class="' + z.cl + '" x1="' + n1(q[0][0]) + '" y1="' + n1(q[0][1]) + '" x2="' + n1(q[1][0]) + '" y2="' + n1(q[1][1]) + '"/>';
        if (z.tono) { var tn = 'rgb(' + [228, 217, 194].map(function (v) { return Math.round(v * z.tono + 12); }).join(',') + ')'; o = ' style="fill:' + tn + (z.cl === 'v-ter' ? ';stroke:' + tn : '') + '"'; }
        return '<polygon class="' + z.cl + '"' + o + ' points="' + q.map(function (p) { return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '"/>';
      }).join('');
      // Rótulos: siempre encima. Los cuadrantes, en su sitio del espacio
      if (abat < 1 && !pri && !eje) [[1, 1, 1], [2, -1, 1], [3, -1, -1], [4, 1, -1]].forEach(function (c) {
        if (alto > 80 || alto < -80 || (Math.abs(alto) < 8 && Math.abs(sg) < 0.14)) return;  // de frente o desde arriba se tapan entre sí
        var q = pant([LX - 1, c[1] * Y * 0.68, c[2] * Z * 0.68]);
        s += '<text class="v-cua' + (act.indexOf(c[0]) >= 0 ? ' on' : '') + '" x="' + n1(q[0]) + '" y="' + n1(q[1] + 5) + '">' + c[0] + '.º</text>';
      });
      var a = !con && pant([LX * 0.05, 0, Z - LX * 0.07]), b = !con && pant(gira([LX * 0.05, Y - LX * 0.07, 0]));
      if (tri) {
        [['X', 0], ['Y', 1], ['Z', 2]].forEach(function (e) {
          var v = Math.hypot(R[e[1]], U[e[1]]); if (v < 0.12) return;       // el eje se ve de punta
          var q = [0, 0, 0]; q[e[1]] = [LX, Y, Z][e[1]]; q = pant(q);
          s += '<text class="t-p t-halo v-eje" x="' + n1(q[0] + 11 * R[e[1]] / v) + '" y="' + n1(q[1] - 11 * U[e[1]] / v + 5) + '">' + e[0] + '</text>';
        });
      } else if (!con) {
      if (Math.abs(cg * ch) > 0.12) s += rotulo(a[0], a[1], 'PV', 't-sua');
      if (Math.abs(esc([0, sw, cw], ojo)) > 0.12) s += rotulo(b[0], b[1], 'PH', 't-sua');
      }
      // Si dos puntos se ven uno sobre otro, se rotulan juntos: P ≡ P2
      var jun = [];
      rot.forEach(function (r) {
        var j = jun.filter(function (k) { return (k.pto && r.pto) && Math.hypot(k.p[0] - r.p[0], k.p[1] - r.p[1]) < 3; })[0];
        if (j) j.t += ' ≡ ' + r.t; else jun.push(r);
      });
      s += coloca(jun, movil && movil.matches ? 1.3 : 1);
      esp.innerHTML = s;
      bVi.forEach(function (x, i) { x.hidden = !mira(i); x.setAttribute('aria-pressed', !!mira(i) && Math.abs(giro - mira(i)[0]) < 0.5 && Math.abs(alto - mira(i)[1]) < 0.5 && Math.abs(sesgo - mira(i)[2]) < 0.05); });
      var lee = d.lectura.call ? d.lectura(R, U) : d.lectura;             // puede depender de cómo se mira
      if (lec.textContent !== lee) lec.textContent = lee;
      if (d !== dibuja.ult) { papel(d); dibuja.ult = d; }
    }

    function papel(d) {
      var K = Math.min(217 / caja.L, 232 / (caja.Y + caja.Z)), X = 125 - caja.L * K / 2, Y = 125 + (caja.Z - caja.Y) * K / 2, jun = [];
      var s = '<path class="t-lt" d="M' + n1(X) + ' ' + n1(Y) + 'h' + n1(caja.L * K) + 'M' + n1(X) + ' ' + n1(Y + 4.6) + 'h15M' + n1(X + caja.L * K) + ' ' + n1(Y + 4.6) + 'h-15"/>';
      if (eje) {
        // marco = [x mínima, x máxima, y mínima, y máxima]. Sin él se dibujan las tres caras desplegadas alrededor de O
        var m = d.marco || [-caja.L, caja.Y, -caja.Y, caja.Z];
        K = Math.min(224 / (m[1] - m[0]), 224 / (m[3] - m[2])); X = 125 - (m[0] + m[1]) / 2 * K; Y = 125 + (m[2] + m[3]) / 2 * K; s = '';
        if (!d.marco) {
          s = '<path class="t-lt" d="M' + n1(X - caja.L * K) + ' ' + n1(Y) + 'H' + n1(X + caja.Y * K) + 'M' + n1(X) + ' ' + n1(Y - caja.Z * K) + 'V' + n1(Y + caja.Y * K) + '"/>';
          [['X', -caja.L, 0, 2, -5], ['Y', caja.Y, 0, -10, -5], ['Z', 0, caja.Z, 5, 10], ['Y', 0, -caja.Y, 5, -1]].forEach(function (e) { s += rotulo(X + e[1] * K + e[3], Y - e[2] * K + e[4], e[0], 't-sua'); });
        }
      }
      function q(p) { return [X + p[0] * K, Y - p[1] * K]; }
      (d.papel || []).forEach(function (z) {
        var a = q(z.p[0]), b = z.p[1] && q(z.p[1]);
        if (z.p.length > 2) s += '<' + (z.abierta ? 'polyline' : 'polygon') + ' class="' + z.cl + '" points="' + z.p.map(q).map(function (p) { return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '"/>';
        else s += b ? '<line class="' + z.cl + '" x1="' + n1(a[0]) + '" y1="' + n1(a[1]) + '" x2="' + n1(b[0]) + '" y2="' + n1(b[1]) + '"/>'
          : z.cl ? '<circle class="' + z.cl + '" cx="' + n1(a[0]) + '" cy="' + n1(a[1]) + '" r="3"/>' : '';
        if (!z.t) return;
        var e = z.en ? q(z.en) : a, j = jun.filter(function (k) { return k.pto && !b && Math.hypot(k.p[0] - e[0], k.p[1] - e[1]) < 3; })[0];
        if (j) j.t += ' ≡ ' + z.t; else jun.push({ p: e, t: z.t, pto: !b });
      });
      pap.innerHTML = s + coloca(jun, 1);
    }

    function pide() { if (!pedido) pedido = requestAnimationFrame(dibuja); }
    /* Lleva la vista y el abatimiento, poco a poco, hasta donde se pide. */
    function lleva(pasos) {
      cancelAnimationFrame(anim);
      var p = pasos.shift(); if (!p) return;
      var g0 = giro, a0 = alto, b0 = abat, s0 = sesgo, t0 = 0;
      function va(u) {
        if (p.giro !== undefined) { giro = g0 + (p.giro - g0) * u; alto = a0 + (p.alto - a0) * u; }
        if (p.sesgo !== undefined) sesgo = s0 + (p.sesgo - s0) * u;
        if (p.abat !== undefined) abat = b0 + (p.abat - b0) * u;
        dibuja();
      }
      if (quieto) { va(1); lleva(pasos); return; }
      anim = requestAnimationFrame(function paso(t) {
        t0 = t0 || t; var u = Math.min(1, (t - t0) / p.ms); va(u * u * (3 - 2 * u));
        if (u < 1) anim = requestAnimationFrame(paso); else lleva(pasos);
      });
    }

    var antes = null, abatido = false;
    function mueve(dx, dy) {
      giro += dx; if (giro > 180) giro -= 360; if (giro < -180) giro += 360;
      alto = Math.max(-90, Math.min(90, alto + dy)); sesgo = sesgo < 0.05 ? 0 : sesgo * 0.85; pide();
    }
    /* Al girar a mano se para el giro automático, pero el abatimiento termina. */
    function para() { cancelAnimationFrame(anim); if (abat !== (abatido ? 90 : 0)) lleva([{ abat: abatido ? 90 : 0, ms: 400 }]); }
    esp.addEventListener('pointerdown', function (e) { if (e.button) return; antes = [e.clientX, e.clientY]; esp.setPointerCapture(e.pointerId); esp.classList.add('cogida'); cancelAnimationFrame(anim); });
    esp.addEventListener('pointermove', function (e) { if (!antes) return; mueve(-(e.clientX - antes[0]) * 0.5, (e.clientY - antes[1]) * 0.5); antes = [e.clientX, e.clientY]; });
    ['pointerup', 'pointercancel'].forEach(function (n) { esp.addEventListener(n, function () { if (antes) para(); antes = null; esp.classList.remove('cogida'); }); });
    esp.addEventListener('keydown', function (e) {
      var k = { ArrowLeft: [6, 0], ArrowRight: [-6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }[e.key];
      if (k) { para(); mueve(k[0], k[1]); e.preventDefault(); }
    });
    bVi.forEach(function (x, i) { x.addEventListener('click', function () { var m = mira(i); if (!m) return; if (vistas[i][2] && vistas[i][2].call) vistas[i][2](); lleva([{ giro: m[0], alto: m[1], sesgo: m[2], abat: abatido ? 90 : 0, ms: 700 }]); }); });
    if (bCu) bCu.addEventListener('click', function () { caja.primero = !caja.primero; bCu.setAttribute('aria-pressed', !caja.primero); escena.rehace(); pide(); });
    if (bAb) bAb.addEventListener('click', function () {
      abatido = !abatido;
      bAb.setAttribute('aria-pressed', abatido); bAb.textContent = abatido ? 'Volver al espacio' : 'Abatir hasta el papel';
      lleva(abatido ? [{ giro: INICIO.giro, alto: INICIO.alto, ms: 400 }, { abat: 90, ms: 1500 }, { giro: 0, alto: 0, ms: 900 }]
        : [{ giro: INICIO.giro, alto: INICIO.alto, ms: 900 }, { abat: 0, ms: 1300 }]);
    });
    escena.prepara(fig, pide);
    dibuja();
  }

  /* Botones para elegir un caso (tipo de recta o de plano) */
  function botones(casos) {
    return '<div class="seg" role="group" aria-label="Posición">' + casos.map(function (c, i) { return '<button type="button" data-c="' + i + '" aria-pressed="' + !i + '">' + c.n + '</button>'; }).join('') + '</div>';
  }
  function elige(fig, casos, hecho) {
    var bs = [].slice.call(fig.querySelectorAll('[data-c]'));
    bs.forEach(function (b, i) { b.addEventListener('click', function () { bs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); }); hecho(casos[i]); }); });
  }

  /* ---------- Ejemplo 1: un punto, con su alejamiento y su cota ---------- */
  function punto() {
    var y = 20, z = 25, x = 35, d;
    function calcula() {
      var P = [x, y, z], P1 = [x, y, 0], P2 = [x, 0, z], O = [x, 0, 0], q = y && z ? cuadrante(y, z) : 0;
      d = {
        cuadrantes: q ? [q] : [],
        piezas: [{ p: [P, P1], cl: 't-ref' }, { p: [P, P2], cl: 't-ref' }, { p: [P1, O], cl: 't-ref', h: 1 }, { p: [P2, O], cl: 't-ref' },
          { p: [P], cl: 't-tra', r: 4, t: 'P' }, { p: [P1], cl: 't-pto', h: 1, arco: 1, t: 'P1' }, { p: [P2], cl: 't-pto', t: 'P2' }],
        papel: [{ p: [[x, 0], [x, -y]], cl: 't-ref' }, { p: [[x, 0], [x, z]], cl: 't-ref' }, { p: [[x, -y]], cl: 't-pto', t: 'P1' }, { p: [[x, z]], cl: 't-pto', t: 'P2' }],
        lectura: q ? ['', 'Primer', 'Segundo', 'Tercer', 'Cuarto'][q] + ' cuadrante' : !y && !z ? 'En la línea de tierra' :
          !z ? 'En el plano horizontal: la cota es cero' : 'En el plano vertical: el alejamiento es cero'
      };
    }
    function mando(k, t, v) { return '<label><span>' + t + ': <span data-l="' + k + '">' + v + '</span> mm</span><input type="range" data-k="' + k + '" min="-30" max="30" step="5" value="' + v + '"></label>'; }
    return {
      titulo: 'Punto P', mandos: '<div class="calc visor-calc">' + mando('y', 'Alejamiento', y) + mando('z', 'Cota', z) + '</div>',
      datos: function () { return d; },
      prepara: function (fig, pide) {
        calcula();
        [].forEach.call(fig.querySelectorAll('[data-k]'), function (i) {
          i.addEventListener('input', function () {
            if (i.dataset.k === 'y') y = +i.value; else z = +i.value;
            fig.querySelector('[data-l="' + i.dataset.k + '"]').textContent = i.value.replace('-', '−'); calcula(); pide();
          });
        });
      }
    };
  }

  /* ---------- Ejemplo 2: una recta en sus siete posiciones ---------- */
  function recta() {
    var casos = [
      { n: 'Oblicua', p: [20, 0, 22], v: [30, 24, -22], t: 'no se mide directamente en ninguna proyección' },
      { n: 'Horizontal', p: [18, 0, 20], v: [32, 26, 0], t: 'se mide en r₁' },
      { n: 'Frontal', p: [54, 18, 0], v: [-34, 0, 24], t: 'se mide en r₂' },
      { n: 'Paralela a LT', p: [0, 18, 20], v: [1, 0, 0], t: 'se mide en las dos proyecciones' },
      { n: 'Vertical', p: [35, 18, 0], v: [0, 0, 1], corta: 1, t: 'r₁ es un punto y se mide en r₂' },
      { n: 'De punta', p: [35, 0, 20], v: [0, 1, 0], corta: 1, t: 'r₂ es un punto y se mide en r₁' },
      { n: 'De perfil', p: [35, 0, 24], v: [0, 20, -24], corta: 1, t: 'se mide en la vista de perfil' }], d;
    function calcula(c) {
      var ts = trozos(c.p, c.v), uno = ts.filter(function (t) { return t.c === 1; })[0], m = entre(uno.a, uno.b, 0.5);
      var vm1 = !c.v[2], vm2 = !c.v[1], es1 = !c.v[0] && !c.v[1], es2 = !c.v[0] && !c.v[2];
      d = { cuadrantes: ts.map(function (t) { return t.c; }), piezas: [], papel: [], lectura: '' };
      function pon(z) { d.piezas.push(z); }
      ts.forEach(function (t) {
        var v = t.c === 1;
        pon({ p: [t.a, t.b], cl: v ? 't-sol' : 't-soh', t: v && 'r', en: m, tc: 'v-rojo' });
        if (!es1) pon({ p: [[t.a[0], t.a[1], 0], [t.b[0], t.b[1], 0]], h: 1, cl: v ? (vm1 ? 't-vm' : 't-out') : 't-hid', t: v && 'r1', en: [m[0], m[1], 0] });
        if (!es2) pon({ p: [[t.a[0], 0, t.a[2]], [t.b[0], 0, t.b[2]]], cl: v ? (vm2 ? 't-vm' : 't-out') : 't-hid', t: v && 'r2', en: [m[0], 0, m[2]] });
        if (!v && c.corta) return;               // en el papel se montarían las dos proyecciones
        if (!es1) d.papel.push({ p: [[t.a[0], -t.a[1]], [t.b[0], -t.b[1]]], cl: v ? (vm1 ? 't-vm' : 't-out') : 't-hid', t: v && 'r1', en: [m[0], -m[1]] });
        if (!es2) d.papel.push({ p: [[t.a[0], t.a[2]], [t.b[0], t.b[2]]], cl: v ? (vm2 ? 't-vm' : 't-out') : 't-hid', t: v && 'r2', en: [m[0], m[2]] });
      });
      if (es1) { pon({ p: [[m[0], m[1], 0]], h: 1, cl: 't-pto', t: 'r1' }); d.papel.push({ p: [[m[0], -m[1]]], cl: 't-pto', t: 'r1' }); }
      if (es2) { pon({ p: [[m[0], 0, m[2]]], cl: 't-pto', t: 'r2' }); d.papel.push({ p: [[m[0], m[2]]], cl: 't-pto', t: 'r2' }); }
      // Trazas: donde la cota o el alejamiento valen cero
      function corta(i) { var t = -c.p[i] / c.v[i]; return entre(c.p, [c.p[0] + c.v[0], c.p[1] + c.v[1], c.p[2] + c.v[2]], t); }
      if (c.v[2]) { var H = corta(2); pon({ p: [H], h: es1 ? 0 : 1, cl: 't-tra', t: 'H' }); if (!es1) d.papel.push({ p: [[H[0], -H[1]]], cl: 't-tra', t: 'H1' }); }
      if (c.v[1]) { var V = corta(1); pon({ p: [V], cl: 't-tra', t: 'V' }); if (!es2) d.papel.push({ p: [[V[0], V[2]]], cl: 't-tra', t: 'V2' }); }
      var qs = d.cuadrantes.map(function (q) { return ORDINAL[q]; });
      d.lectura = c.n + ': ' + c.t + '\n' + (qs.length > 1 ? 'Pasa por los cuadrantes ' + lista(qs) : 'Está entera en el cuadrante ' + qs[0]);
    }
    return { titulo: 'Recta r', mandos: botones(casos), datos: function () { return d; }, prepara: function (fig, pide) { calcula(casos[0]); elige(fig, casos, function (c) { calcula(c); pide(); }); } };
  }

  /* ---------- Ejemplo 3: un plano en sus siete posiciones ----------
     n y d son los de la ecuación del plano: n·(x, y, z) = d */
  function plano() {
    var casos = [
      { n: 'Oblicuo', pl: { n: [34, -50, -42], d: 272 }, t: 'las dos trazas se cortan en la línea de tierra' },
      { n: 'Horizontal', pl: { n: [0, 0, 1], d: 20 }, t: 'solo tiene traza vertical, α₂' },
      { n: 'Frontal', pl: { n: [0, 1, 0], d: 18 }, t: 'solo tiene traza horizontal, α₁' },
      { n: 'Proyectante horizontal', pl: { n: [34, -44, 0], d: 476 }, t: 'desde arriba se ve de canto, sobre α₁' },
      { n: 'Proyectante vertical', pl: { n: [34, 0, 44], d: 1904 }, t: 'de frente se ve de canto, sobre α₂' },
      { n: 'Paralelo a LT', pl: { n: [0, 24, 26], d: 624 }, t: 'las dos trazas son paralelas a la línea de tierra' },
      { n: 'De perfil', pl: { n: [1, 0, 0], d: 35 }, t: 'las dos trazas son perpendiculares a la línea de tierra' }], d;
    function calcula(c) {
      var n = c.pl.n, pol = planoEn(c.pl);
      d = { plano: c.pl, piezas: [{ p: pol, cl: 'v-pla' }], papel: [], lectura: c.n + ': ' + c.t };
      // Traza con el horizontal (i = 1, alejamiento) y con el vertical (i = 2, cota)
      [1, 2].forEach(function (i) {
        var j = 3 - i;                                     // en la traza, la coordenada j vale cero
        if (!n[0] && !n[i]) return;
        var p = [0, 0, 0], v = [0, 0, 0], a = n[0] * n[0] + n[i] * n[i];
        p[0] = n[0] * c.pl.d / a; p[i] = n[i] * c.pl.d / a; v[0] = -n[i]; v[i] = n[0];
        trozos(p, v).forEach(function (t) {
          var vis = (t.a[i] + t.b[i]) / 2 > 0, m = entre(t.a, t.b, t.b[i] > t.a[i] ? 0.8 : 0.2);
          if (v[i] === 0) m = entre(t.a, t.b, t.b[0] > t.a[0] ? 0.85 : 0.15);
          d.piezas.push({ p: [t.a, t.b], h: i === 1, cl: vis ? 't-pln' : 'v-plo', t: vis && 'α' + i, en: m, tc: 'v-azul' });
          if (vis) d.papel.push({ p: [t.a, t.b].map(function (q) { return [q[0], i === 1 ? -q[1] : q[2]]; }), cl: 't-pln', t: 'α' + i, en: [m[0], i === 1 ? -m[1] : m[2]] });
        });
      });
    }
    return { titulo: 'Plano α', mandos: botones(casos), datos: function () { return d; }, prepara: function (fig, pide) { calcula(casos[0]); elige(fig, casos, function (c) { calcula(c); pide(); }); } };
  }

  /* ---------- Escena con mandos: la forma corta de hacer una figura nueva ----------
     o.casos    nombres de los botones de arriba
     o.mandos   controles deslizantes: k (clave), t (texto), min, max, paso, v (valor), u (unidad), solo (casos en los que sale)
     o.conmuta  botones de sí o no: k (clave), t (texto), solo
     o.vistas   puntos de vista propios: t (texto), n (normal del plano que se mira de cara)
     o.conica   perspectiva cónica: vistas y ojo(e), que da la altura H y la distancia D del punto de vista
     o.cuatro   pone el botón «Los 4 cuadrantes»
     o.hace(e, caja)  devuelve lo que hay que dibujar según el estado «e» */
  function crea(o) {
    var e = { caso: 0 }, d, fig, casos = (o.casos || []).map(function (n) { return { n: n }; }), mandos = o.mandos || [], conm = o.conmuta || [];
    mandos.forEach(function (m) { e[m.k] = m.v; });
    function num(v) { return String(v).replace('-', '\u2212').replace('.', ','); }
    function rehace() {
      d = o.hace(e, o.caja);
      mandos.forEach(function (m) { if (m.solo) fig.querySelector('[data-k="' + m.k + '"]').parentNode.hidden = m.solo.indexOf(e.caso) < 0; });
      conm.forEach(function (c) { fig.querySelector('[data-s="' + c.k + '"]').setAttribute('aria-pressed', !!e[c.k]); if (c.solo) fig.querySelector('[data-s="' + c.k + '"]').hidden = c.solo.indexOf(e.caso) < 0; });
    }
    return {
      titulo: o.titulo, caja: o.caja, cuatro: o.cuatro, sinAbatir: o.sinAbatir || o.triedro || o.conica,
      conica: o.conica && { vistas: o.conica.vistas, ojo: function () { return o.conica.ojo(e); } },
      triedro: o.triedro && { vistas: o.triedro.vistas, escala: o.triedro.escala, sesgo: function () { return o.triedro.sesgo ? o.triedro.sesgo(e) : [0, 0]; } }, rehace: rehace,
      vistas: (o.vistas || []).map(function (v) { return [v.t, function () { return v.n(e, d); }, function () { if (v.antes) { v.antes(e); rehace(); } }]; }),
      mandos: (casos.length ? botones(casos) : '') +
        (mandos.length ? '<div class="calc visor-calc">' + mandos.map(function (m) {
          return '<label><span>' + m.t + ': <span data-l="' + m.k + '">' + num(m.v) + '</span>' + (m.u || '') + '</span><input type="range" data-k="' + m.k + '" min="' + m.min + '" max="' + m.max + '" step="' + (m.paso || 1) + '" value="' + m.v + '"></label>';
        }).join('') + '</div>' : '') +
        (conm.length ? '<div class="seg">' + conm.map(function (c) { return '<button type="button" data-s="' + c.k + '" aria-pressed="false">' + c.t + '</button>'; }).join('') + '</div>' : ''),
      datos: function () { return d; },
      prepara: function (f, pide) {
        fig = f; rehace();
        elige(fig, casos, function (c) { e.caso = casos.indexOf(c); rehace(); pide(); });
        mandos.forEach(function (m) {
          fig.querySelector('[data-k="' + m.k + '"]').addEventListener('input', function () { e[m.k] = +this.value; fig.querySelector('[data-l="' + m.k + '"]').textContent = num(this.value); rehace(); pide(); });
        });
        conm.forEach(function (c) { fig.querySelector('[data-s="' + c.k + '"]').addEventListener('click', function () { e[c.k] = !e[c.k]; rehace(); pide(); }); });
      }
    };
  }

  var ESCENAS = { punto: punto, recta: recta, plano: plano };
  window.Visor3D = { escenas: ESCENAS, crea: crea, esc: esc, entre: entre, dist: dist, recorta: recorta, trozos: trozos, planoEn: planoEn };
  document.addEventListener('DOMContentLoaded', function () {
    [].forEach.call(document.querySelectorAll('[data-visor]'), function (f) { visor(f, ESCENAS[f.dataset.visor]()); });
  });
})();
