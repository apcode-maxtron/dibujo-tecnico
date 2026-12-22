/* Figura de los cuadrantes: al mover la cota y el alejamiento, redibuja el punto P
   en el espacio (primera figura) y en el papel (segunda). */
(function () {
  var al = document.getElementById('al'), co = document.getElementById('co');
  if (!al) return;
  var K = 3, X = 35;
  // De milímetros a píxeles. En el espacio, el alejamiento se dibuja en diagonal.
  function espacio(x, a, c) { return [(x + 18 - 0.5 * a) * K, (45 - c + 0.42 * a) * K]; }
  function papel(x, v) { return [(x + 18) * K, (45 - v) * K]; }
  function linea(p, q, c) { return '<line class="' + c + '" x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '"/>'; }
  function area(ps) { return '<polygon class="t-pla" points="' + ps.map(function (p) { return p.join(','); }).join(' ') + '"/>'; }
  function punto(p, n, sub, dy) {
    return '<circle class="t-pto" cx="' + p[0] + '" cy="' + p[1] + '" r="3"/><text class="t-p" x="' + (p[0] + 6) + '" y="' + (p[1] + dy) + '">' + n +
      (sub ? '<tspan dy="3" font-size=".72em">' + sub + '</tspan>' : '') + '</text>';
  }
  function texto(p, t) { return '<text class="t-p t-sua" x="' + p[0] + '" y="' + p[1] + '">' + t + '</text>'; }
  function dibuja() {
    var a = +al.value, c = +co.value, s;
    document.getElementById('alv').textContent = String(a).replace('-', '−');
    document.getElementById('cov').textContent = String(c).replace('-', '−');
    var P = espacio(X, a, c), P1 = espacio(X, a, 0), P2 = espacio(X, 0, c), O = espacio(X, 0, 0);
    s = area([espacio(0, 0, 34), espacio(70, 0, 34), espacio(70, 0, -34), espacio(0, 0, -34)]);
    s += area([espacio(0, 34, 0), espacio(70, 34, 0), espacio(70, -34, 0), espacio(0, -34, 0)]);
    s += linea(espacio(0, 0, 0), espacio(70, 0, 0), 't-lt') + texto(espacio(1, 0, 30), 'PV') + texto(espacio(2, 32, 0), 'PH');
    s += linea(P, P1, 't-ref') + linea(P, P2, 't-ref') + linea(P1, O, 't-ref') + linea(P2, O, 't-ref');
    s += punto(P1, 'P', '1', 13) + punto(P2, 'P', '2', -5) + punto(P, 'P', '', -5);
    document.getElementById('esp').innerHTML = s;
    s = linea(papel(0, 0), papel(70, 0), 't-lt') + linea(papel(0, -1.6), papel(5, -1.6), 't-lt') + linea(papel(65, -1.6), papel(70, -1.6), 't-lt');
    s += linea(papel(X, 0), papel(X, -a), 't-ref') + linea(papel(X, 0), papel(X, c), 't-ref');
    if (-a === c) {
      s += punto(papel(X, c), 'P', '1', c ? 5 : -6) + '<text class="t-p" x="' + (papel(X, c)[0] + 22) + '" y="' + (papel(X, c)[1] + (c ? 5 : -6)) + '">= P<tspan dy="3" font-size=".72em">2</tspan></text>';
    } else {
      s += punto(papel(X, -a), 'P', '1', -a > c ? -4 : 13) + punto(papel(X, c), 'P', '2', c > -a ? -4 : 13);
    }
    document.getElementById('dep').innerHTML = s;
    document.getElementById('cual').textContent =
      !a && !c ? 'En la línea de tierra' : !c ? 'En el plano horizontal: la cota es cero' : !a ? 'En el plano vertical: el alejamiento es cero' :
      c > 0 ? (a > 0 ? 'Primer cuadrante' : 'Segundo cuadrante') : (a < 0 ? 'Tercer cuadrante' : 'Cuarto cuadrante');
  }
  al.addEventListener('input', dibuja);
  co.addEventListener('input', dibuja);
  dibuja();
})();
