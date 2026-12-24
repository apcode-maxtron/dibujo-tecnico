/* Tests por temas. Con autoevaluacion.html?tema=8 monta el test del tema 8, y con ?tema=todo, el de todo el temario.
   Las preguntas están en preguntas.js.
   ▸ PARA CAMBIAR CUÁNTAS PREGUNTAS SALEN, cambia este número: */
(function () {
  var CUANTAS = 10;

  var CLAVE = 'cefypo-test', datos = {};
  try { datos = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { /* sin permiso para guardar: funciona sin recordar */ }
  datos.bien = datos.bien || {};   // preguntas ya acertadas
  datos.notas = datos.notas || {}; // último resultado de cada test: [aciertos, preguntas]
  function guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* sin permiso para guardar */ } }

  var tema = new URLSearchParams(location.search).get('tema');
  var caps = window.CAPITULOS.filter(function (c) { return tema === 'todo' || String(c.t) === tema; });

  // ---------- Sin tema elegido: el índice, con el último resultado de cada test ----------
  if (!caps.length) {
    document.querySelectorAll('[data-tema]').forEach(function (li) {
      var n = datos.notas[li.dataset.tema];
      if (n) (li.querySelector('.e') || li).textContent = 'Último: ' + n[0] + ' de ' + n[1];
    });
    return;
  }

  // ---------- Elegir las preguntas ----------
  function baraja(v) {
    for (var i = v.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = v[i]; v[i] = v[j]; v[j] = x; }
    return v;
  }
  function elige(cs, n) { // primero, las que aún no has acertado
    var todas = [];
    cs.forEach(function (c) { c.p.forEach(function (p) { p.cap = c; todas.push(p); }); });
    var faltan = baraja(todas.filter(function (p) { return !datos.bien[p.id]; }));
    var sabidas = baraja(todas.filter(function (p) { return datos.bien[p.id]; }));
    return baraja(faltan.concat(sabidas).slice(0, n));
  }
  var preguntas = [];
  if (tema === 'todo') {
    var temas = caps.map(function (c) { return c.t; }).filter(function (t, i, v) { return v.indexOf(t) === i; });
    temas.forEach(function (t) { preguntas = preguntas.concat(elige(caps.filter(function (c) { return c.t === t; }), 1)); });
    baraja(preguntas);
  } else preguntas = elige(caps, CUANTAS);

  // ---------- Montar la página ----------
  function el(etiqueta, clase, contenido) {
    var e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (contenido) e.innerHTML = contenido; // solo textos de preguntas.js, que son nuestros
    return e;
  }
  var caja = document.getElementById('test'), indice = document.getElementById('elegir');
  var enlace = tema !== 'todo' && indice.querySelector('[data-tema="' + tema + '"] a');
  var titulo = enlace ? enlace.textContent : 'Todo el temario';
  document.title = (enlace ? 'Test del tema ' + tema : 'Test de todo el temario') + ' · CEFYPO';
  indice.hidden = true;
  caja.hidden = false;
  var cabecera = el('section', 'hero corto', '<p class="migas"><a href="index.html">Inicio</a> · <a href="autoevaluacion.html">Autoevaluación</a></p><h1><span class="num-tema">' + (enlace ? 'Test del tema ' + tema : 'Test') + '</span>' + titulo + '</h1>');
  var hoja = el('section', 'sec hoja');
  caja.append(cabecera, hoja);

  var actual = 0, aciertos = 0, falladas = [];

  function muestra() {
    var p = preguntas[actual], contestada = false;
    hoja.textContent = '';
    var paso = el('p', 'paso', 'Pregunta ' + (actual + 1) + ' de ' + preguntas.length);
    var barra = el('div', 'barra', '<i style="width:' + 100 * actual / preguntas.length + '%"></i>');
    var q = el('h2', 'enunciado', p.q); q.tabIndex = -1;
    hoja.append(paso, barra, q);
    if (p.fig) hoja.append(el('div', 'fig quiz', p.fig));
    var lista = el('ul', 'ops'), resp = el('p', 'resp'), sigue = el('div', 'sigue');
    resp.setAttribute('role', 'status');
    var orden = p.o.map(function (o, i) { return i; });
    if (!p.fija) baraja(orden);
    orden.forEach(function (i) {
      var li = el('li'), b = el('button', 'op', '<span>' + p.o[i] + '</span>');
      b.type = 'button';
      if (i === p.ok) li.dataset.ok = '1';
      b.addEventListener('click', function () {
        if (contestada) return;
        contestada = true;
        var bien = i === p.ok;
        lista.querySelectorAll('.op').forEach(function (o) {
          o.setAttribute('aria-disabled', 'true');
          if (o.parentNode.dataset.ok) { o.classList.add('bien'); o.append(el('em', '', 'Correcta')); }
        });
        if (!bien) { b.classList.add('mal'); b.append(el('em', '', 'Tu respuesta')); falladas.push(p); delete datos.bien[p.id]; }
        else { aciertos++; datos.bien[p.id] = 1; }
        guarda();
        resp.className = 'resp ' + (bien ? 'bien' : 'mal');
        resp.innerHTML = '<b>' + (bien ? 'Correcto.' : 'No es esa.') + '</b> ' + p.e;
        barra.firstChild.style.width = 100 * (actual + 1) / preguntas.length + '%';
        var sig = el('button', 'btn', actual + 1 < preguntas.length ? 'Siguiente pregunta' : 'Ver el resultado');
        sig.type = 'button';
        sig.addEventListener('click', function () { actual++; if (actual < preguntas.length) muestra(); else resultado(); });
        sigue.append(sig, el('a', 'enlace', 'Repasar: ' + p.cap.n.toLowerCase()));
        sigue.lastChild.href = p.cap.url; sigue.lastChild.target = '_blank'; // en otra pestaña, para no perder el test
        sigue.lastChild.append(el('span', 'oculto', ' (se abre en otra pestaña)'));
        sigue.scrollIntoView({ block: 'nearest' });
      });
      li.append(b); lista.append(li);
    });
    hoja.append(lista, resp, sigue);
    if (actual) { q.focus({ preventScroll: true }); if (hoja.getBoundingClientRect().top < 0) hoja.scrollIntoView(); }
  }

  // ---------- Resultado: nota y capítulos que repasar ----------
  function resultado() {
    datos.notas[tema] = [aciertos, preguntas.length];
    guarda();
    hoja.textContent = '';
    var h = el('h2', '', 'Has acertado ' + aciertos + ' de ' + preguntas.length); h.tabIndex = -1;
    hoja.append(h);
    if (falladas.length) {
      hoja.append(el('p', 'sub', 'Esto es lo que te conviene repasar. Las preguntas que has fallado volverán a salir.'));
      window.CAPITULOS.forEach(function (c) {
        var suyas = falladas.filter(function (p) { return p.cap === c; });
        if (!suyas.length) return;
        var g = el('div', 'repaso', '<h3><a href="' + c.url + '">' + c.n + '. ' + c.nom + '</a></h3>');
        suyas.forEach(function (p) {
          if (p.fig) g.append(el('div', 'fig quiz mini', p.fig));
          g.append(el('p', '', p.q + ' <b>' + p.o[p.ok] + '.</b> ' + p.e));
        });
        hoja.append(g);
      });
    } else hoja.append(el('p', 'sub', 'Ningún fallo. Lo siguiente es el lápiz: haz ' + (enlace ? 'las láminas del tema.' : 'el simulacro de examen.')));
    var fin = el('div', 'sigue', '<a class="btn" href="autoevaluacion.html?tema=' + tema + '">Hacer otro test</a><a class="enlace" href="autoevaluacion.html">Elegir otro tema</a>');
    if (!falladas.length) fin.append(el('a', 'enlace', enlace ? 'Ir a las láminas' : 'Ir al simulacro'));
    if (!falladas.length) fin.lastChild.href = enlace ? 'laminas.html' : 'simulacro-madrid.html';
    hoja.append(fin);
    h.focus({ preventScroll: true });
    scrollTo(0, 0);
  }

  muestra();
})();
