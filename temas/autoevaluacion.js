/* Autoevaluación: al elegir una respuesta, dice si es correcta y enseña la explicación.
   Las preguntas y las explicaciones están en el archivo .html de cada capítulo. */
(function () {
  var preguntas = document.querySelectorAll('.preg');
  preguntas.forEach(function (p) {
    p.addEventListener('change', function (e) {
      var bien = e.target.value === p.dataset.ok;
      var r = p.querySelector('.resp');
      p.classList.toggle('bien', bien);
      p.classList.toggle('mal', !bien);
      r.querySelector('b').textContent = bien ? 'Correcto.' : 'No es esa.';
      r.hidden = false;
      var hechas = document.querySelectorAll('.preg.bien, .preg.mal').length;
      var aciertos = document.querySelectorAll('.preg.bien').length;
      if (hechas === preguntas.length) {
        document.getElementById('nota-final').textContent = 'Tienes bien ' + aciertos + ' de ' + preguntas.length + '. Puedes cambiar cualquier respuesta.';
      }
    });
  });
})();
