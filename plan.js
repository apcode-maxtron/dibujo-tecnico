/* Plan de estudio: recuerda las casillas marcadas, cuenta los capítulos y señala por dónde vas.
   Las etapas están en plan-de-estudio.html. */
(function () {
  var CLAVE = 'cefypo-plan', hechas = {};
  try { hechas = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) { /* sin permiso para guardar: funciona sin recordar */ }
  var casillas = document.querySelectorAll('.plan input'), caps = document.querySelectorAll('#temario input'), avance = document.getElementById('avance');
  var aqui = document.createElement('i'); aqui.textContent = 'Vas por aquí';

  // ---------- Por dónde vas: la primera etapa a la que le falta algo ----------
  function situa() {
    var antes = document.querySelector('.etapa.hoy'), marcadas = document.querySelectorAll('.plan input:checked').length;
    if (antes) { antes.classList.remove('hoy'); antes.removeAttribute('id'); aqui.remove(); }
    var etapa = marcadas && Array.from(document.querySelectorAll('.etapa')).find(function (e) { return e.querySelector('input:not(:checked)'); });
    if (!etapa) return false;
    etapa.classList.add('hoy'); etapa.id = 'mi-etapa'; etapa.querySelector('b').appendChild(aqui);
    return true;
  }

  // ---------- Casillas ----------
  function cuenta() {
    var n = document.querySelectorAll('#temario input:checked').length;
    avance.textContent = n === caps.length ? 'Has terminado los ' + n + ' capítulos. Ahora, exámenes.' : 'Llevas ' + n + ' de ' + caps.length + ' capítulos.';
    if (situa()) { var a = document.createElement('a'); a.href = '#mi-etapa'; a.textContent = 'Ir a mi etapa'; avance.append(' ', a); }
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
