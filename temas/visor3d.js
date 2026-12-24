/* =====================================================================
   Visor 3D del sistema diédrico.
   Se pone en una página con una sola línea:
     <figure class="fig" data-visor="punto"></figure>
   y puede ser «punto», «recta» o «plano» (los ejemplos están al final).
   Coordenadas en milímetros: x a lo largo de la línea de tierra,
   y = alejamiento, z = cota. A la derecha se dibuja lo mismo en el papel.
   ===================================================================== */
(function () {
  var L = 70, M = 34;                       // largo de la línea de tierra y medio ancho de los planos
  var ESC = 3.2, CX = 190, CY = 172;        // escala y centro del dibujo en 3D
  var INICIO = { giro: 34, alto: 24 };
  var VISTAS = [['En el espacio', 34, 24], ['De frente', 0, 0], ['Desde arriba', 0, 90], ['De perfil', -90, 0]];
  var ORDINAL = ['', 'primero', 'segundo', 'tercero', 'cuarto'];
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
  var CAJA = [{ n: [1, 0, 0], d: 0 }, { n: [-1, 0, 0], d: -L }, { n: [0, 1, 0], d: -M }, { n: [0, -1, 0], d: -M }, { n: [0, 0, 1], d: -M }, { n: [0, 0, -1], d: -M }];

  /* Trozo de la recta que pasa por p con dirección v dentro de la caja, cortado donde cambia de cuadrante. */
  function trozos(p, v) {
    var a = -1e3, b = 1e3;
    CAJA.forEach(function (c) {
      var k = esc(c.n, v), h = dist(c, p);
      if (Math.abs(k) < 1e-9) return;
      if (k > 0) a = Math.max(a, -h / k); else b = Math.min(b, -h / k);
    });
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

  /* Ordena las piezas de atrás hacia delante: cada plano las separa en las de
     detrás, las que contiene y las de delante, y corta las que lo atraviesan. */
  function ordena(ps, planos, ojo) {
    if (!planos.length || !ps.length) return ps;
    var pl = planos[0], resto = planos.slice(1), s = esc(pl.n, ojo) >= 0 ? 1 : -1, det = [], en = [], del = [];
    ps.forEach(function (z) {
      var ds = z.p.map(function (p) { return s * dist(pl, p); });
      var mi = Math.min.apply(0, ds), ma = Math.max.apply(0, ds);
      function parte(q) { return { p: q, cl: z.cl, r: z.r, op: z.op }; }
      if (mi > -1e-6 && ma < 1e-6) en.push(z);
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
      var m = /^([A-Za-zα])([12])$/.exec(w);
      return m ? m[1] + '<tspan dy="3" font-size=".72em">' + m[2] + '</tspan><tspan dy="-3">\u200b</tspan>' : w;
    }).join(' ');
  }
  function rotulo(x, y, t, cl) { return '<text class="t-p t-halo ' + (cl || '') + '" x="' + n1(x) + '" y="' + n1(y) + '">' + nombre(t) + '</text>'; }
  function lista(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1]; }

  /* ---------- El visor ---------- */
  function visor(fig, escena) {
    var pie = fig.innerHTML, giro = INICIO.giro, alto = INICIO.alto, abat = 0, anim = 0, pedido = 0;
    fig.classList.add('visor');
    fig.innerHTML = '<p class="mueve">Figura en 3D: arrástrala para girarla</p>' + (escena.mandos || '') +
      '<div class="visor-dos"><div><svg class="visor-esp ancho" viewBox="0 0 380 344" tabindex="0" role="img" aria-label="' + escena.titulo +
      ' en el espacio, con los planos de proyección y los cuatro cuadrantes. Con las flechas del teclado se gira."></svg>' +
      '<div class="seg visor-vistas" role="group" aria-label="Punto de vista">' + VISTAS.map(function (v, i) { return '<button type="button" data-v="' + i + '">' + v[0] + '</button>'; }).join('') +
      '<button type="button" class="visor-abate" aria-pressed="false">Abatir hasta el papel</button></div></div>' +
      '<div><svg class="visor-pap" viewBox="0 0 250 250" role="img" aria-label="' + escena.titulo + ' en el papel, con sus dos proyecciones"></svg></div></div>' +
      '<p class="lectura" aria-live="polite"></p>' + pie;
    var esp = fig.querySelector('.visor-esp'), pap = fig.querySelector('.visor-pap'), lec = fig.querySelector('.lectura'), bAb = fig.querySelector('.visor-abate');
    var bVi = [].slice.call(fig.querySelectorAll('[data-v]'));

    function dibuja() {
      pedido = 0;
      var g = rad(giro), h = rad(alto), sg = Math.sin(g), cg = Math.cos(g), sh = Math.sin(h), ch = Math.cos(h);
      var ojo = [sg * ch, cg * ch, sh], w = rad(abat), cw = Math.cos(w), sw = Math.sin(w);
      function pant(p) { var x = p[0] - L / 2; return [CX + ESC * (x * cg - p[1] * sg), CY - ESC * (-x * sg * sh - p[1] * cg * sh + p[2] * ch)]; }
      function gira(p) { return [p[0], p[1] * cw, -p[1] * sw]; }        // un punto del horizontal, ya abatido
      var d = escena.datos(), ps = [], act = d.cuadrantes || [];
      function hay(a, b) { return act.indexOf(a) >= 0 || act.indexOf(b) >= 0 ? ' on' : ''; }
      function pieza(p, cl, r, op) { ps.push({ p: p, cl: cl, r: r, op: op }); }
      // Los dos planos, cada uno en dos mitades
      pieza([[0, 0, 0], [L, 0, 0], [L, 0, M], [0, 0, M]], 'v-pv' + hay(1, 2));
      pieza([[0, 0, 0], [L, 0, 0], [L, 0, -M], [0, 0, -M]], 'v-pv' + hay(3, 4));
      pieza([[0, 0, 0], [L, 0, 0], [L, M, 0], [0, M, 0]].map(gira), 'v-ph' + hay(1, 4));
      pieza([[0, 0, 0], [L, 0, 0], [L, -M, 0], [0, -M, 0]].map(gira), 'v-ph' + hay(2, 3));
      pieza([[0, 0, 0], [L, 0, 0]], 't-lt');
      var rot = [], planos = [{ n: [0, 1, 0], d: 0 }, { n: [0, sw, cw], d: 0 }];
      (d.piezas || []).forEach(function (z) {
        var q = z.h ? z.p.map(gira) : z.p;
        pieza(q, z.cl, z.r, z.cl === 'v-pla' ? 1 - 0.75 * abat / 90 : 1);
        if (z.t) rot.push({ p: pant(z.en ? (z.h ? gira(z.en) : z.en) : q[0]), t: z.t, cl: z.tc });
        if (z.h && z.arco && abat > 0) for (var i = 0; i < 12; i++) {       // camino que recorre P1 al abatir
          pieza([i, i + 1].map(function (k) { var a = w * k / 12; return [z.p[0][0], z.p[0][1] * Math.cos(a), -z.p[0][1] * Math.sin(a)]; }), 'v-arco');
        }
      });
      if (d.plano) planos.push(d.plano);
      var s = ordena(ps, planos, ojo).map(function (z) {
        var q = z.p.map(pant), o = z.op < 1 ? ' style="opacity:' + z.op.toFixed(2) + '"' : '';
        if (q.length === 1) return '<circle class="' + z.cl + '" cx="' + n1(q[0][0]) + '" cy="' + n1(q[0][1]) + '" r="' + (z.r || 3) + '"/>';
        if (q.length === 2) return '<line class="' + z.cl + '" x1="' + n1(q[0][0]) + '" y1="' + n1(q[0][1]) + '" x2="' + n1(q[1][0]) + '" y2="' + n1(q[1][1]) + '"/>';
        return '<polygon class="' + z.cl + '"' + o + ' points="' + q.map(function (p) { return n1(p[0]) + ',' + n1(p[1]); }).join(' ') + '"/>';
      }).join('');
      // Rótulos: siempre encima. Los cuadrantes, en su sitio del espacio
      if (abat < 1) [[1, 1, 1], [2, -1, 1], [3, -1, -1], [4, 1, -1]].forEach(function (c) {
        if (alto > 80 || alto < -80 || (Math.abs(alto) < 8 && Math.abs(sg) < 0.14)) return;  // de frente o desde arriba se tapan entre sí
        var q = pant([L - 1, c[1] * 23, c[2] * 23]);
        s += '<text class="v-cua' + (act.indexOf(c[0]) >= 0 ? ' on' : '') + '" x="' + n1(q[0]) + '" y="' + n1(q[1] + 5) + '">' + c[0] + '.º</text>';
      });
      var a = pant([4, 0, M - 5]), b = pant(gira([4, M - 5, 0]));
      if (Math.abs(cg * ch) > 0.12) s += rotulo(a[0], a[1], 'PV', 't-sua');
      if (Math.abs(esc([0, sw, cw], ojo)) > 0.12) s += rotulo(b[0], b[1], 'PH', 't-sua');
      // Si dos puntos se ven uno sobre otro, se rotulan juntos: P ≡ P2
      var jun = [];
      rot.forEach(function (r) {
        var j = jun.filter(function (k) { return Math.hypot(k.p[0] - r.p[0], k.p[1] - r.p[1]) < 3; })[0];
        if (j) j.t += ' ≡ ' + r.t; else jun.push({ p: r.p, t: r.t, cl: r.cl });
      });
      jun.forEach(function (r) { s += rotulo(r.p[0] + 7, r.p[1] - 6, r.t, r.cl); });
      esp.innerHTML = s;
      bVi.forEach(function (x, i) { x.setAttribute('aria-pressed', Math.abs(giro - VISTAS[i][1]) < 0.5 && Math.abs(alto - VISTAS[i][2]) < 0.5); });
      if (d !== dibuja.ult) { papel(d); if (lec.textContent !== d.lectura) lec.textContent = d.lectura; dibuja.ult = d; }
    }

    function papel(d) {
      var K = 3.1, X = 16, Y = 125, s = '<path class="t-lt" d="M' + X + ' 125h' + L * K + 'M' + X + ' 129.6h15M' + (X + L * K) + ' 129.6h-15"/>', jun = [];
      function q(p) { return [X + p[0] * K, Y - p[1] * K]; }
      (d.papel || []).forEach(function (z) {
        var a = q(z.p[0]), b = z.p[1] && q(z.p[1]);
        s += b ? '<line class="' + z.cl + '" x1="' + n1(a[0]) + '" y1="' + n1(a[1]) + '" x2="' + n1(b[0]) + '" y2="' + n1(b[1]) + '"/>'
          : z.cl ? '<circle class="' + z.cl + '" cx="' + n1(a[0]) + '" cy="' + n1(a[1]) + '" r="3"/>' : '';
        if (!z.t) return;
        var e = z.en ? q(z.en) : a, j = jun.filter(function (k) { return Math.hypot(k.p[0] - e[0], k.p[1] - e[1]) < 3; })[0];
        if (j) j.t += ' ≡ ' + z.t; else jun.push({ p: e, t: z.t });
      });
      pap.innerHTML = s + jun.map(function (r) { return rotulo(r.p[0] + 7, r.p[1] - 5, r.t); }).join('');
    }

    function pide() { if (!pedido) pedido = requestAnimationFrame(dibuja); }
    /* Lleva la vista y el abatimiento, poco a poco, hasta donde se pide. */
    function lleva(pasos) {
      cancelAnimationFrame(anim);
      var p = pasos.shift(); if (!p) return;
      var g0 = giro, a0 = alto, b0 = abat, t0 = 0;
      function va(u) {
        if (p.giro !== undefined) { giro = g0 + (p.giro - g0) * u; alto = a0 + (p.alto - a0) * u; }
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
      alto = Math.max(-90, Math.min(90, alto + dy)); pide();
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
    bVi.forEach(function (x, i) { x.addEventListener('click', function () { lleva([{ giro: VISTAS[i][1], alto: VISTAS[i][2], abat: abatido ? 90 : 0, ms: 700 }]); }); });
    bAb.addEventListener('click', function () {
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
      var n = c.pl.n, k = c.pl.d / esc(n, n), o = n.map(function (v) { return v * k; });
      // Un cuadrado muy grande sobre el plano, recortado a la caja
      var u = Math.abs(n[0]) < 1e-9 ? [1, 0, 0] : [-n[1], n[0], 0], w = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
      if (!esc(u, u)) u = [0, 1, 0];
      function esq(a, b) { var lu = 400 / Math.sqrt(esc(u, u)), lw = 400 / Math.sqrt(esc(w, w)); return [0, 1, 2].map(function (i) { return o[i] + a * lu * u[i] + b * lw * w[i]; }); }
      var pol = [esq(1, 1), esq(-1, 1), esq(-1, -1), esq(1, -1)];
      CAJA.forEach(function (b) { pol = recorta(pol, b, 1); });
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

  var ESCENAS = { punto: punto, recta: recta, plano: plano };
  [].forEach.call(document.querySelectorAll('[data-visor]'), function (f) { visor(f, ESCENAS[f.dataset.visor]()); });
})();
