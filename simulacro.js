/* Simulacro de examen: cronómetro y suma de la nota.
   Los minutos (data-min) y los puntos (data-p) están en la página de cada simulacro. */
(function () {
  // ---------- Cronómetro. Guarda la hora de fin, así sigue bien aunque se bloquee el móvil o se recargue la página ----------
  var caja = document.getElementById('crono'), hora = document.getElementById('crono-t'), aviso = document.getElementById('crono-m');
  var boton = document.getElementById('crono-i'), total = caja.dataset.min * 60000, CLAVE = caja.dataset.clave || 'cefypo-simulacro-1';
  var estado = { queda: total, fin: 0 }, reloj;
  function guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* sin permiso para guardar: sigue sin recordar */ } }
  function lee() { try { return JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { return null; } }
  function di(t) { if (aviso.textContent !== t) aviso.textContent = t; }
  function pinta() {
    var ms = estado.fin ? Math.max(0, estado.fin - Date.now()) : estado.queda, s = Math.ceil(ms / 1000);
    hora.textContent = Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2);
    if (ms === 0) { estado = { queda: 0, fin: 0 }; clearInterval(reloj); guarda(); }
    caja.classList.toggle('fin', ms === 0);
    di(ms === 0 ? 'Se acabó el tiempo. Deja el lápiz y corrígete.' : ms <= 600000 ? 'Quedan menos de diez minutos: repasa y acota.' : 'Unos 22 minutos por pregunta.');
    boton.hidden = ms === 0;
    boton.textContent = estado.fin ? 'Pausar' : estado.queda < total ? 'Seguir' : 'Empezar';
  }
  function anda() { clearInterval(reloj); if (estado.fin) reloj = setInterval(pinta, 500); pinta(); }
  boton.addEventListener('click', function () {
    estado = estado.fin ? { queda: Math.max(0, estado.fin - Date.now()), fin: 0 } : { queda: estado.queda, fin: Date.now() + estado.queda };
    guarda(); anda();
  });
  document.getElementById('crono-r').addEventListener('click', function () { estado = { queda: total, fin: 0 }; guarda(); anda(); });
  var antes = lee();
  if (antes && antes.queda >= 0) estado = antes;
  caja.hidden = false;
  anda();

  // ---------- Nota: solo cuenta la opción elegida en cada pregunta ----------
  var tablas = document.querySelectorAll('.corr'), nota = document.getElementById('total');
  function suma() {
    var t = 0, faltan = 0;
    tablas.forEach(function (c) {
      var q = c.dataset.q, elegida = q === '4' || !!document.querySelector('.elige input[value="' + q + '"]:checked');
      c.hidden = !elegida;
      if (elegida) c.querySelectorAll('select').forEach(function (s) { t += s.value * s.dataset.p; });
    });
    document.querySelectorAll('.elige').forEach(function (f) { if (!f.querySelector('input:checked')) faltan++; });
    nota.textContent = 'Tu nota: ' + (Math.round(t * 100) / 100).toFixed(2).replace('.', ',') + ' de 10.' + (faltan ? ' Te falta elegir opción en ' + (faltan === 1 ? 'una pregunta.' : faltan + ' preguntas.') : '');
    nota.hidden = false;
  }
  document.getElementById('corrige').addEventListener('change', suma);
  suma();
})();
