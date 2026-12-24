/* Plan de estudio: recuerda las casillas marcadas, cuenta los capítulos y señala la semana actual.
   Las semanas (data-lunes) están en plan-de-estudio.html. */
(function () {
  var CLAVE = 'cefypo-plan-2027', hechas = {};
  try { hechas = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { /* sin permiso para guardar: funciona sin recordar */ }
  var casillas = document.querySelectorAll('.plan input'), caps = document.querySelectorAll('#temario input'), avance = document.getElementById('avance');
  var actual = null;

  // ---------- Semana actual: de lunes a domingo, con la fecha del dispositivo ----------
  var hoy = new Date(); hoy.setHours(0, 0, 0, 0);
  document.querySelectorAll('.semana').forEach(function (s) {
    var f = s.dataset.lunes.split('-'), lunes = new Date(f[0], f[1] - 1, f[2]), fin = new Date(f[0], f[1] - 1, +f[2] + 7);
    if (hoy < lunes || hoy >= fin) return;
    actual = s; s.id = 'esta-semana'; s.classList.add('hoy');
    var i = document.createElement('i'); i.textContent = 'Esta semana'; s.querySelector('.cuando').appendChild(i);
  });

  // ---------- Casillas ----------
  function cuenta() {
    var n = document.querySelectorAll('#temario input:checked').length;
    avance.textContent = n === caps.length ? 'Has terminado los ' + n + ' capítulos. Ahora, exámenes.' : 'Llevas ' + n + ' de ' + caps.length + ' capítulos. ';
    if (actual) { var a = document.createElement('a'); a.href = '#esta-semana'; a.textContent = 'Ir a esta semana'; avance.append(' ', a); }
    avance.hidden = false;
  }
  casillas.forEach(function (c) {
    c.checked = !!hechas[c.id];
    c.addEventListener('change', function () {
      if (c.checked) hechas[c.id] = 1; else delete hechas[c.id];
      try { localStorage.setItem(CLAVE, JSON.stringify(hechas)); } catch (e) { /* sin permiso para guardar */ }
      cuenta();
    });
  });
  cuenta();
})();
