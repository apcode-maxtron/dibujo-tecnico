/* Buscador de glosario.html.
   Busca a la vez en el glosario (que está en la propia página) y en el texto de
   los capítulos y las láminas (buscador-indice.js). Todo ocurre en el navegador:
   lo que se escribe no se envía a ningún sitio. */
(function(){
  var q=document.getElementById('q'), form=document.getElementById('buscar'),
      caja=document.getElementById('resultados'), glos=document.getElementById('glosario'),
      cuenta=document.getElementById('cuenta'), POCOS=8; // resultados que se ven antes de «Ver más»
  if(!q||!window.INDICE) return;

  /* ---------- Comparar palabras sin tildes, mayúsculas ni plurales ---------- */
  var NUM='₀₁₂₃₄₅₆₇₈₉';
  // Devuelve un texto con las mismas posiciones que el original, para poder marcarlo después
  function llano(s){
    var r='';
    for(var i=0;i<s.length;i++){
      var c=s[i], n=NUM.indexOf(c);
      c=n>=0?String(n):c.normalize('NFD')[0].toLowerCase();
      r+=c.length===1?c:s[i];
    }
    return r;
  }
  var VACIAS=' a al con de del e el en es la las lo los o para por que se un una y '.split(' ');
  function formas(p){ // «bisectrices» también encuentra «bisectriz», y al revés
    var f=[p];
    if(/ces$/.test(p)) f.push(p.slice(0,-3)+'z');
    else if(/es$/.test(p)&&p.length>5) f.push(p.slice(0,-2));
    if(/s$/.test(p)&&p.length>3) f.push(p.slice(0,-1));
    if(/z$/.test(p)) f.push(p.slice(0,-1)+'ces');
    return f;
  }
  function palabras(t){
    var todas=llano(t).split(/[^a-z0-9α-ω,]+/).map(function(p){return p.replace(/^,+|,+$/g,'')}).filter(Boolean),
        utiles=todas.filter(function(p){return VACIAS.indexOf(p)<0}); // «de la» sola no busca nada
    return utiles;
  }
  // Expresión que busca una palabra: entera (con su plural) o solo su comienzo
  function expr(p,entera){
    var f=formas(p).map(function(x){return x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|');
    return new RegExp('(^|[^a-z0-9α-ω])('+f+')'+(entera?'(?:s|es)?(?![a-z0-9α-ω])':'[a-z0-9α-ω]*'),'g');
  }

  /* ---------- Lo que se puede encontrar ---------- */
  function ficha(o){o.t=llano(o.titulo);o.x=llano(o.texto);o.l=llano(o.lugar||'');return o}
  var voces=[].map.call(glos.querySelectorAll('.voz'),function(v){
    return ficha({nodo:v,titulo:v.querySelector('dt').textContent,texto:v.querySelector('dd').textContent,lugar:v.dataset.otras});
  });
  var secciones=INDICE.secciones.map(function(e){return ficha({titulo:e[0],url:e[1],lugar:e[2],texto:e[3],entera:e[4]})});
  var laminas=INDICE.laminas.map(function(e){return ficha({titulo:e[0],url:e[1],lugar:e[2],texto:e[3],pdf:true})});

  /* ---------- Puntuar: cuenta más el título que el texto, y la frase seguida que las palabras sueltas ---------- */
  function busca(lista,ps){
    var enteras=ps.map(function(p){return expr(p,true)}), comienzos=ps.map(function(p){return expr(p,false)});
    var frase=ps.length>1?new RegExp('(^|[^a-z0-9α-ω])'+ps.map(function(p){
      return '(?:'+formas(p).join('|')+')[a-z0-9]*'}).join('(?:\\s+(?:de|del|la|el|los|las|y|a|al|un|una|en))*\\s+')):null;
    var hay=function(r,s){r.lastIndex=0;return r.test(s)};
    var sale=[];
    lista.forEach(function(e){
      var n=0, nombre=true; // nombre: todas las palabras están en el título o en el capítulo
      for(var i=0;i<ps.length;i++){
        var m=0;
        if(hay(enteras[i],e.t)) m=30; else if(hay(comienzos[i],e.t)) m=16;
        if(hay(enteras[i],e.l)) m+=8; else if(hay(comienzos[i],e.l)) m+=4;
        if(!m) nombre=false;
        var v=(e.x.match(enteras[i])||[]).length;
        if(v) m+=3+Math.min(v,6); else if(hay(comienzos[i],e.x)) m+=2;
        if(!m) return;
        n+=m;
      }
      n/=ps.length;
      if(frase){ if(frase.test(e.t)) n+=30; if(frase.test(e.x)) n+=14; if(frase.test(e.l)) n+=6; }
      e.nombre=nombre; if(nombre&&ps.length>1) n+=20;
      if(e.entera&&n>=16) n+=12; // el capítulo entero, antes que uno de sus apartados
      if(e.t.indexOf(ps[0])===0) n+=4;
      e.n=n; sale.push(e);
    });
    return sale.sort(function(a,b){return b.n-a.n});
  }

  /* ---------- Escribir los resultados ---------- */
  function el(tag,clase,txt){var e=document.createElement(tag);if(clase)e.className=clase;if(txt)e.textContent=txt;return e}
  function marcado(destino,s,ps){
    var l=llano(s), zonas=[];
    ps.forEach(function(p){
      var r=expr(p,false),m;
      while((m=r.exec(l))){zonas.push([m.index+m[1].length,m.index+m[0].length]);if(!m[0].length)r.lastIndex++}
    });
    zonas.sort(function(a,b){return a[0]-b[0]});
    var i=0;
    zonas.forEach(function(z){
      if(z[0]<i) return;
      destino.append(s.slice(i,z[0]),el('mark','',s.slice(z[0],z[1]))); i=z[1];
    });
    destino.append(s.slice(i));
  }
  function trozo(e,ps){ // el fragmento del texto donde aparece lo buscado
    var s=e.texto, largo=190; if(s.length<=largo) return s;
    var puesto=-1, mejor=0;
    var sitios=[]; ps.forEach(function(p,k){var r=expr(p,false),m;while((m=r.exec(e.x)))sitios.push([m.index,k])});
    sitios.forEach(function(a){
      var ve={}; sitios.forEach(function(b){if(b[0]>=a[0]&&b[0]<a[0]+largo-70)ve[b[1]]=1});
      var n=Object.keys(ve).length; if(n>mejor){mejor=n;puesto=a[0]}
    });
    if(puesto<0) puesto=0;
    var ini=0, corte=s.lastIndexOf('. ',puesto);
    if(corte>=0&&puesto-corte<90) ini=corte+2; else if(puesto>60) ini=s.indexOf(' ',puesto-50)+1;
    var fin=ini+largo; if(fin<s.length) fin=s.lastIndexOf(' ',fin); else fin=s.length;
    return (ini&&corte+2!==ini?'… ':'')+s.slice(ini,fin)+(fin<s.length?' …':'');
  }
  function grupo(titulo,lista,ps,pinta,pocos){
    if(!lista.length) return;
    var s=el('section','grupo'); s.append(el('h2','',titulo));
    var ul=el('ul','hallado'); s.append(ul); caja.append(s);
    function pon(a,b){lista.slice(a,b).forEach(function(e){ul.append(pinta(e,ps))})}
    pon(0,pocos);
    if(lista.length>pocos){
      var b=el('button','btn claro','Ver '+(lista.length-pocos)+' más'); b.type='button';
      b.addEventListener('click',function(){
        b.remove(); pon(pocos,lista.length);
        var a=ul.children[pocos].querySelector('a'); if(a) a.focus({preventScroll:true});
      });
      s.append(b);
    }
  }
  function pintaVoz(e){
    var li=el('li'), v=e.nodo;
    li.append(el('b','',e.titulo));
    var p=el('p'); [].forEach.call(v.querySelector('dd').childNodes,function(n){p.append(n.cloneNode(true))});
    li.append(p); return li;
  }
  function pintaEnlace(e,ps){
    var li=el('li'), a=el('a','tit'); a.href=e.url; marcado(a,e.titulo,ps);
    li.append(a);
    if(e.lugar) li.append(el('span','lugar',e.pdf?'PDF · '+e.lugar:e.lugar));
    if(e.texto){var p=el('p'); marcado(p,trozo(e,ps),ps); li.append(p)}
    return li;
  }

  /* ---------- Erratas: propone el término del glosario más parecido ---------- */
  function distancia(a,b){
    var f=[],i,j; for(j=0;j<=b.length;j++) f[j]=j;
    for(i=1;i<=a.length;i++){
      var ant=f[0]; f[0]=i;
      for(j=1;j<=b.length;j++){var t=f[j]; f[j]=Math.min(f[j]+1,f[j-1]+1,ant+(a[i-1]===b[j-1]?0:1)); ant=t}
    }
    return f[b.length];
  }
  function parecido(t){
    var s=llano(t).trim(), mejor=null, d=s.length>7?3:s.length>3?2:1;
    voces.forEach(function(v){
      [v.t].concat(v.t.split(/[^a-z0-9]+/).filter(function(p){return p.length>4})).forEach(function(c){
        var x=distancia(s,c); if(x<=d){d=x-1;mejor=c===v.t?v.titulo:v.titulo.split(/[^\p{L}\d]+/u).filter(function(p){return llano(p)===c})[0]}
      });
    });
    return mejor;
  }

  /* ---------- Cada vez que se escribe ---------- */
  function actualiza(){
    var t=q.value.trim(), ps=palabras(t);
    caja.textContent=''; cuenta.textContent='';
    var activo=ps.length>0&&llano(t).replace(/[^a-z0-9α-ω]/g,'').length>1;
    caja.hidden=!activo; glos.hidden=activo;
    if(!activo) return;
    var v=busca(voces,ps), s=busca(secciones,ps), l=busca(laminas,ps);
    // Del glosario, las voces que se llaman así; si no hay, las que lo tienen entre sus otras palabras
    v=v.filter(function(e){return e.nombre});
    var buenas=v.filter(function(e){return e.n>=16}); if(buenas.length) v=buenas;
    var n=v.length+s.length+l.length;
    if(!n){
      cuenta.append('No hay nada con «'+t+'». ');
      var p=parecido(t);
      if(p){
        var b=el('button','quiza',p.charAt(0).toLowerCase()+p.slice(1)); b.type='button';
        b.addEventListener('click',function(){q.value=b.textContent;actualiza();guarda();q.focus()});
        cuenta.append('¿Querías decir ',b,'?');
      } else cuenta.append('Prueba con otra palabra o con una sola.');
      return;
    }
    cuenta.textContent=n===1?'1 resultado':n+' resultados';
    grupo('En el glosario',v,ps,pintaVoz,3);
    grupo('En los capítulos',s,ps,pintaEnlace,POCOS);
    grupo('Láminas para practicar',l,ps,pintaEnlace,4);
  }
  // La búsqueda queda en la dirección: se puede compartir y funciona el botón «Atrás»
  function guarda(){
    var t=q.value.trim();
    history.replaceState(null,'',location.pathname+(t?'?q='+encodeURIComponent(t):''));
  }
  var espera;
  q.addEventListener('input',function(){clearTimeout(espera);espera=setTimeout(function(){actualiza();guarda()},120)});
  form.addEventListener('submit',function(ev){ev.preventDefault();clearTimeout(espera);actualiza();guarda();q.blur()});
  q.value=new URLSearchParams(location.search).get('q')||q.value;
  actualiza();
  // Al llegar desde «Buscar», el cursor ya está en la casilla
  function alBuscar(){ if(location.hash==='#buscar') setTimeout(function(){q.focus({preventScroll:true})},0) }
  if(document.readyState==='complete') alBuscar(); else window.addEventListener('load',alBuscar);
  window.addEventListener('hashchange',alBuscar);
})();
