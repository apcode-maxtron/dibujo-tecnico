/* =====================================================================
   Figuras interactivas de los apuntes.
   Cada bloque busca su dibujo por su id (por ejemplo «ac» = arco capaz)
   y, si está en la página, deja arrastrar sus puntos rojos.
   Los puntos se mueven con el ratón, con el dedo o con las flechas.
   ===================================================================== */
(function(){
  function f(n){return (Math.round(n*10)/10).toString();}
  function $(id){return document.getElementById(id);}
  function pos(el,x,y){el.setAttribute('cx',f(x));el.setAttribute('cy',f(y));}
  function txt(el,x,y){el.setAttribute('x',f(x));el.setAttribute('y',f(y));}
  function num(n){return Math.round(n).toLocaleString('es-ES');}
  function dec(n){return n.toLocaleString('es-ES',{minimumFractionDigits:1,maximumFractionDigits:1});}

  /* Pone encima del dibujo el aviso de que se puede mover y qué punto hay que arrastrar. */
  function avisa(svg,nombre){
    var fig=svg.closest('figure'), p=fig.querySelector('.mueve');
    if(p){p.textContent=p.textContent.replace('el punto','los puntos')+' y\u00a0'+nombre; return;}
    p=document.createElement('p'); p.className='mueve'; p.textContent='Figura interactiva: arrastra el punto '+nombre;
    fig.insertBefore(p,fig.firstChild);
  }

  /* Hace arrastrable el punto «el» de la figura «svg».
     mover(q) recibe la posición del puntero en coordenadas del dibujo.
     tecla(dx,dy) recibe el movimiento de las flechas del teclado. */
  function arrastrable(svg,el,nombre,mover,tecla){
    var ns='http://www.w3.org/2000/svg';
    var asa=document.createElementNS(ns,'circle');
    asa.setAttribute('r','10'); asa.setAttribute('class','asa');
    el.style.fill='var(--red)';
    avisa(svg,nombre);
    asa.setAttribute('tabindex','0'); asa.setAttribute('role','slider');
    asa.setAttribute('aria-label','Mover el punto '+nombre);
    asa.style.cursor='grab'; asa.style.touchAction='none';
    svg.appendChild(asa);
    function sigue(){asa.setAttribute('cx',el.getAttribute('cx'));asa.setAttribute('cy',el.getAttribute('cy'));}
    function aDibujo(ev){var p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;return p.matrixTransform(svg.getScreenCTM().inverse());}
    var activo=false;
    asa.addEventListener('pointerdown',function(ev){activo=true;asa.setPointerCapture(ev.pointerId);asa.style.cursor='grabbing';ev.preventDefault();});
    asa.addEventListener('pointermove',function(ev){if(activo){mover(aDibujo(ev));sigue();}});
    asa.addEventListener('pointerup',function(){activo=false;asa.style.cursor='grab';});
    asa.addEventListener('keydown',function(ev){
      var d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[ev.key];
      if(d){tecla(d[0],d[1]);sigue();ev.preventDefault();}
    });
    sigue();
    return sigue;
  }
  function lim(v,a,b){return Math.max(a,Math.min(b,v));}

  /* ---------- Mediatriz: P se mueve por la mediatriz ---------- */
  (function(){
    var svg=$('med'); if(!svg) return;
    var y=95;
    function dibuja(){
      pos($('med-p'),180,y); txt($('med-pl'),190,y-4);
      $('med-l').setAttribute('d','M180 '+f(y)+' L60 150 M180 '+f(y)+' L300 150');
      var d=Math.hypot(120,y-150)/2;
      $('med-d').textContent='PA = '+dec(d)+' mm · PB = '+dec(d)+' mm';
    }
    dibuja();
    arrastrable(svg,$('med-p'),'P',function(q){y=lim(q.y,40,260);if(Math.abs(y-150)<12)y=y<150?138:162;dibuja();},
      function(dx,dy){y=lim(y+dy*4,40,260);dibuja();});
  })();

  /* ---------- Bisectriz: P se mueve por la bisectriz ---------- */
  (function(){
    var svg=$('bis'); if(!svg) return;
    var V={x:40,y:240}, u={x:Math.cos(20*Math.PI/180),y:-Math.sin(20*Math.PI/180)}, w={x:Math.cos(40*Math.PI/180),y:-Math.sin(40*Math.PI/180)};
    var s=200;
    function dibuja(){
      var P={x:V.x+s*u.x,y:V.y+s*u.y};
      var pr=s*Math.cos(20*Math.PI/180), F2={x:V.x+pr*w.x,y:V.y+pr*w.y};
      pos($('bis-p'),P.x,P.y); txt($('bis-pl'),P.x+6,P.y-4);
      $('bis-l').setAttribute('d','M'+f(P.x)+' '+f(P.y)+' L'+f(P.x)+' 240 M'+f(P.x)+' '+f(P.y)+' L'+f(F2.x)+' '+f(F2.y));
      txt($('bis-d1'),P.x+8,(P.y+240)/2+4); txt($('bis-d2'),(P.x+F2.x)/2-12,(P.y+F2.y)/2-4);
      var d=(240-P.y)/2;
      $('bis-d').textContent='Distancia a cada lado: '+dec(d)+' mm y '+dec(d)+' mm';
    }
    dibuja();
    arrastrable(svg,$('bis-p'),'P',function(q){s=lim((q.x-V.x)*u.x+(q.y-V.y)*u.y,60,285);dibuja();},
      function(dx,dy){s=lim(s+(dx-dy)*4,60,285);dibuja();});
  })();

  /* ---------- Ángulo inscrito: V se mueve por la circunferencia ---------- */
  (function(){
    var svg=$('ins'); if(!svg) return;
    var O={x:170,y:150}, R=110, A={x:66.6,y:187.6}, B={x:273.4,y:187.6};
    var t=Math.PI/2;
    function dibuja(){
      var V={x:O.x+R*Math.cos(t),y:O.y-R*Math.sin(t)};
      pos($('ins-p'),V.x,V.y);
      $('ins-l').setAttribute('d','M66.6 187.6 L'+f(V.x)+' '+f(V.y)+' L273.4 187.6');
      var ua={x:A.x-V.x,y:A.y-V.y}, ub={x:B.x-V.x,y:B.y-V.y}, la=Math.hypot(ua.x,ua.y), lb=Math.hypot(ub.x,ub.y);
      var g=Math.acos((ua.x*ub.x+ua.y*ub.y)/(la*lb))*180/Math.PI;
      var bx=ua.x/la+ub.x/lb, by=ua.y/la+ub.y/lb, l=Math.hypot(bx,by);
      txt($('ins-a'),V.x+40*bx/l-14,V.y+40*by/l+6); $('ins-a').textContent=Math.round(g)+'°';
      var ox=V.x-O.x, oy=V.y-O.y; txt($('ins-pl'),V.x+16*ox/R-6,V.y+16*oy/R+6);
    }
    dibuja();
    arrastrable(svg,$('ins-p'),'V',function(q){var a=Math.atan2(O.y-q.y,q.x-O.x);if(a<-Math.PI/2)a+=2*Math.PI;t=lim(a,10*Math.PI/180,170*Math.PI/180);dibuja();},
      function(dx,dy){t=lim(t-dx*3*Math.PI/180,10*Math.PI/180,170*Math.PI/180);dibuja();});
  })();

  /* ---------- Ángulo interior y exterior: V se mueve dentro y fuera de la circunferencia ---------- */
  (function(){
    var svg=$('vin'); if(!svg) return;
    var O={x:135,y:152}, R=70, G=Math.PI/180;
    function en(a){return {x:O.x+R*Math.cos(a),y:O.y-R*Math.sin(a)};}
    var A=en(200*G), B=en(340*G), V={x:120,y:22};
    function otro(P){                                      /* segundo corte de la recta PV con la circunferencia, y su posición en ella */
      var u={x:V.x-P.x,y:V.y-P.y}, k=-2*((P.x-O.x)*u.x+(P.y-O.y)*u.y)/(u.x*u.x+u.y*u.y), q={x:P.x+k*u.x,y:P.y+k*u.y};
      q.a=Math.atan2(O.y-q.y,q.x-O.x); q.k=k; return q;
    }
    function rotulo(id,p){var d=Math.hypot(p.x-O.x,p.y-O.y)||1; txt($(id),p.x+15*(p.x-O.x)/d-5,p.y+15*(p.y-O.y)/d+5);}
    function arco(p,q){return 'M'+f(p.x)+' '+f(p.y)+' A70 70 0 0 0 '+f(q.x)+' '+f(q.y);}  /* de p a q en sentido antihorario */
    function dibuja(){
      var C=otro(A), D=otro(B), d=Math.hypot(V.x-O.x,V.y-O.y), en0=Math.abs(d-R)<.5, dentro=d<R;
      var de=dentro?C:D, a=dentro?D:C, w=en0?0:(a.a-de.a+4*Math.PI)%(2*Math.PI), n=Math.round(w/G), v=(dentro?140+n:140-n)/2;
      pos($('vin-v'),V.x,V.y);
      [['a',A],['b',B],['c',C],['d',D]].forEach(function(z){pos($('vin-p'+z[0]),z[1].x,z[1].y); rotulo('vin-'+z[0]+'l',z[1]);});
      ['vin-pc','vin-pd','vin-cl','vin-dl'].forEach(function(i){$(i).style.display=en0?'none':'';});
      $('vin-s').setAttribute('d',linea(A.x,A.y,V.x,V.y)+linea(B.x,B.y,V.x,V.y));
      $('vin-x').setAttribute('d',dentro&&!en0?linea(V.x,V.y,C.x,C.y)+linea(V.x,V.y,D.x,D.y):'M0 0');
      $('vin-e').setAttribute('d',arco(A,B)+(en0?'':' M'+f(de.x)+' '+f(de.y)+' A70 70 0 '+(w>Math.PI?1:0)+' 0 '+f(a.x)+' '+f(a.y)));
      if(dentro&&!en0) txt($('vin-vl'),V.x-5,V.y+22); else rotulo('vin-vl',V);
      var g=v.toLocaleString('es-ES')+'°';
      $('vin-t').textContent=en0?'V en la circunferencia: 140° / 2 = 70°':dentro?'V dentro: (140° + '+n+'°) / 2 = '+g:'V fuera: (140° − '+n+'°) / 2 = '+g;
    }
    function cabe(){var h=A.y; function l(P){var q=otro(P);return q.k>0&&Math.hypot(q.x-P.x,q.y-P.y)>34;} return V.y<h-22&&l(A)&&l(B)&&V.x>16&&V.x<254&&V.y>18;}
    function pon(x,y){
      var o=V, k, d;
      for(k=40;k>0;k--){V={x:o.x+(x-o.x)*k/40,y:o.y+(y-o.y)*k/40}; if(cabe()) break;}
      if(!k) V=o;
      d=Math.hypot(V.x-O.x,V.y-O.y);
      if(Math.abs(d-R)<12) V={x:O.x+(V.x-O.x)*R/d,y:O.y+(V.y-O.y)*R/d};   /* cerca de la circunferencia, se queda en ella */
      dibuja();
    }
    dibuja();
    arrastrable(svg,$('vin-v'),'V',function(q){pon(q.x,q.y);},function(dx,dy){pon(V.x+dx*13,V.y+dy*13);});
  })();

  /* ---------- Arco capaz: P se mueve por el arco ---------- */
  (function(){
    var svg=$('ac'); if(!svg) return;
    var O={x:200,y:192.3}, R=115.5, A={x:100,y:250}, B={x:300,y:250};
    var t=120*Math.PI/180, MIN=0, MAX=Math.PI;
    function dibuja(){
      var P={x:O.x+R*Math.cos(t), y:O.y-R*Math.sin(t)};
      pos($('ac-p'),P.x,P.y);
      $('ac-lados').setAttribute('d','M'+f(P.x)+' '+f(P.y)+' L100 250 M'+f(P.x)+' '+f(P.y)+' L300 250');
      var ua={x:A.x-P.x,y:A.y-P.y}, ub={x:B.x-P.x,y:B.y-P.y}, la=Math.hypot(ua.x,ua.y), lb=Math.hypot(ub.x,ub.y);
      ua.x/=la; ua.y/=la; ub.x/=lb; ub.y/=lb;
      var r=27, cruz=ua.x*ub.y-ua.y*ub.x;
      $('ac-marca').setAttribute('d','M'+f(P.x+r*ua.x)+' '+f(P.y+r*ua.y)+' A27 27 0 0 '+(cruz<0?0:1)+' '+f(P.x+r*ub.x)+' '+f(P.y+r*ub.y));
      var g=Math.acos(lim(ua.x*ub.x+ua.y*ub.y,-1,1))*180/Math.PI;
      var bx=ua.x+ub.x, by=ua.y+ub.y, l=Math.hypot(bx,by);
      txt($('ac-ang'),P.x+46*bx/l-14,P.y+46*by/l+6); $('ac-ang').textContent=Math.round(g)+'°';
      var ox=P.x-O.x, oy=P.y-O.y; txt($('ac-pl'),P.x+18*ox/R-6,P.y+18*oy/R+6);
    }
    dibuja();
    arrastrable(svg,$('ac-p'),'P',function(q){var a=Math.atan2(O.y-q.y,q.x-O.x);if(a<-Math.PI/2)a+=2*Math.PI;t=lim(a,MIN,MAX);dibuja();},
      function(dx,dy){t=lim(t-dx*3*Math.PI/180,MIN,MAX);dibuja();});
  })();

  /* ---------- Arco capaz según el ángulo: O se mueve por la mediatriz ---------- */
  (function(){
    var svg=$('acv'); if(!svg) return;
    var X=135, Y=150, M=50, G=Math.PI/180, g=60;            /* M: mitad de AB; g: ángulo en grados */
    function dibuja(){
      var h=M/Math.tan(g*G), R=M/Math.sin(g*G), oy=Y-h, t=(90+(180-g)*.4)*G, px=X+R*Math.cos(t), py=oy-R*Math.sin(t);
      pos($('acv-o'),X,oy); pos($('acv-p'),px,py);
      $('acv-a').setAttribute('d','M85 150 A'+f(R)+' '+f(R)+' 0 '+(g<90?1:0)+' 1 185 150');
      $('acv-l').setAttribute('d',linea(px,py,85,Y)+linea(px,py,185,Y));
      $('acv-r').setAttribute('d',linea(X,oy,85,Y)+linea(X,oy,185,Y));
      txt($('acv-pl'),px-16,py-5); txt($('acv-ol'),X+10,oy+(g<=90?-6:18));
      $('acv-t').textContent='α = '+g+'°: '+(g<90?'O está en el lado del arco':g>90?'O está al otro lado de AB':'O es el punto medio de AB');
    }
    dibuja();
    arrastrable(svg,$('acv-o'),'O',function(q){g=Math.round(Math.atan2(M,Y-q.y)/G);if(Math.abs(g-90)<4)g=90;g=lim(g,42,138);dibuja();},
      function(dx,dy){g=lim(g+(dx+dy)*3,42,138);dibuja();});
  })();

  /* ---------- Potencia: se gira la secante moviendo B′ ---------- */
  (function(){
    var svg=$('pot'); if(!svg) return;
    var P={x:40,y:150}, C={x:230,y:150}, R=80;
    var tmax=Math.asin(R/190)-2*Math.PI/180, a=12*Math.PI/180;   /* a: ángulo de la secante con PC */
    function dibuja(){
      var u={x:Math.cos(a),y:-Math.sin(a)}, b=u.x*(P.x-C.x)+u.y*(P.y-C.y), c=190*190-R*R, disc=Math.sqrt(b*b-c);
      var t1=-b-disc, t2=-b+disc;
      var B1={x:P.x+t1*u.x,y:P.y+t1*u.y}, B2={x:P.x+t2*u.x,y:P.y+t2*u.y};
      pos($('pot-b'),B1.x,B1.y); pos($('pot-b2'),B2.x,B2.y);
      $('pot-s').setAttribute('d','M40 150 L'+f(P.x+(t2+22)*u.x)+' '+f(P.y+(t2+22)*u.y));
      var up=a>=0?-1:1;
      txt($('pot-bl'),B1.x-8,B1.y+(up<0?-8:18)); txt($('pot-b2l'),B2.x+4,B2.y+(up<0?-8:18));
      $('pot-d').textContent='PB = '+dec(t1/2)+' mm · PB′ = '+dec(t2/2)+' mm · PB · PB′ = '+num(t1/2*t2/2)+' mm² = PT²';
    }
    dibuja();
    arrastrable(svg,$('pot-b2'),'B′',function(q){a=lim(Math.atan2(P.y-q.y,q.x-P.x),-tmax,tmax);dibuja();},
      function(dx,dy){a=lim(a-dy*Math.PI/180,-tmax,tmax);dibuja();});
  })();

  /* ---------- Inversión: A y B se mueven, A′ y B′ se calculan ---------- */
  (function(){
    var svg=$('inv'); if(!svg) return;
    var O={x:40,y:150}, k=10000;   /* potencia de inversión: radio de la circunferencia de puntos dobles = 100 */
    var A={x:110,y:150}, B={x:178.6,y:70};
    function inv(X){var dx=X.x-O.x, dy=X.y-O.y, d2=dx*dx+dy*dy; return {x:O.x+k*dx/d2, y:O.y+k*dy/d2};}
    function limita(X){
      X.x=lim(X.x,O.x+40,280); X.y=lim(X.y,28,175);
      var dx=X.x-O.x, dy=X.y-O.y, d=Math.hypot(dx,dy);
      if(d<68){X.x=O.x+68*dx/d; X.y=O.y+68*dy/d;}
      return X;
    }
    function dibuja(){
      var A2=inv(A), B2=inv(B);
      pos($('inv-a'),A.x,A.y); pos($('inv-b'),B.x,B.y); pos($('inv-a2'),A2.x,A2.y); pos($('inv-b2'),B2.x,B2.y);
      function rayo(X,Y){var far=Math.hypot(X.x-O.x,X.y-O.y)>Math.hypot(Y.x-O.x,Y.y-O.y)?X:Y, dx=far.x-O.x, dy=far.y-O.y, d=Math.hypot(dx,dy);return 'M40 150 L'+f(O.x+(d+40)*dx/d)+' '+f(O.y+(d+40)*dy/d);}
      $('inv-r').setAttribute('d',rayo(A,A2)+' '+rayo(B,B2));
      $('inv-ab').setAttribute('d','M'+f(A.x)+' '+f(A.y)+' L'+f(B.x)+' '+f(B.y));
      $('inv-ab2').setAttribute('d','M'+f(A2.x)+' '+f(A2.y)+' L'+f(B2.x)+' '+f(B2.y));
      /* circunferencia que pasa por A, B y sus inversos */
      var T=[[A,A2,B],[A,B,B2]].map(function(t){return {t:t,s:(t[1].x-t[0].x)*(t[2].y-t[0].y)-(t[1].y-t[0].y)*(t[2].x-t[0].x)};})
                               .sort(function(p,q){return Math.abs(q.s)-Math.abs(p.s);})[0];
      var p=T.t[0], q=T.t[1], r=T.t[2], c=$('inv-c');
      var q2=(q.x-p.x)*(q.x-p.x)+(q.y-p.y)*(q.y-p.y), r2=(r.x-p.x)*(r.x-p.x)+(r.y-p.y)*(r.y-p.y);
      var ux=((r.y-p.y)*q2-(q.y-p.y)*r2)/(2*T.s), uy=((q.x-p.x)*r2-(r.x-p.x)*q2)/(2*T.s), rad=Math.hypot(ux,uy);
      if(Math.abs(T.s)>200&&rad<600){pos(c,p.x+ux,p.y+uy); c.setAttribute('r',f(rad)); c.style.display='';}
      else c.style.display='none';
      function eti(el,X,dx,dy){txt(el,X.x+dx,X.y+dy);}
      eti($('inv-al'),A,-6,20); eti($('inv-a2l'),A2,4,20); eti($('inv-bl'),B,6,-6); eti($('inv-b2l'),B2,-18,-8);
      function d(X){return Math.hypot(X.x-O.x,X.y-O.y)/4;}
      $('inv-d').innerHTML='OA · OA′ = '+dec(d(A))+' · '+dec(d(A2))+' = '+num(d(A)*d(A2))+' mm²<br>OB · OB′ = '+dec(d(B))+' · '+dec(d(B2))+' = '+num(d(B)*d(B2))+' mm²';
    }
    dibuja();
    var sA=arrastrable(svg,$('inv-a'),'A',function(q){A=limita({x:q.x,y:q.y});dibuja();sB();},function(dx,dy){A=limita({x:A.x+dx*4,y:A.y+dy*4});dibuja();});
    var sB=arrastrable(svg,$('inv-b'),'B',function(q){B=limita({x:q.x,y:q.y});dibuja();sA();},function(dx,dy){B=limita({x:B.x+dx*4,y:B.y+dy*4});dibuja();});
  })();

  /* ---------- Inversa de una recta: X se mueve por r, y P acerca o aleja la recta ---------- */
  (function(){
    var svg=$('rci'); if(!svg) return;
    var ox=84, oy=120, R=80, K=.25, d=112, y=48;             /* R: radio de puntos dobles; d: distancia de O a r; K: milímetros por unidad del dibujo */
    function dibuja(){
      var dx=d, dy=y-oy, L=Math.hypot(dx,dy), q=R*R/(L*L), x2=ox+q*dx, y2=oy+q*dy, c=R*R/d, s=dy<0?-1:1;
      $('rci-r').setAttribute('d',linea(ox+d,14,ox+d,226)); txt($('rci-rl'),ox+d+7,s<0?224:24);
      $('rci-x').setAttribute('d',linea(ox,oy,ox+Math.max(d,c),oy)+(L>R?linea(ox,oy,ox+d,y):linea(ox,oy,x2,y2)));
      $('rci-c').setAttribute('cx',f(ox+c/2)); $('rci-c').setAttribute('r',f(c/2));
      pos($('rci-q'),ox+d,oy); pos($('rci-q2'),ox+c,oy); pos($('rci-x1'),ox+d,y); pos($('rci-x2'),x2,y2);
      txt($('rci-ql'),ox+d+8,oy+(s<0?17:-7)); txt($('rci-q2l'),ox+c+5,oy+(s<0?17:-7)); txt($('rci-xl'),d<R?ox+d-22:ox+d+9,y+5); $('rci-q2l').style.display=d===R?'none':''; txt($('rci-x2l'),x2-6,y2+(s<0?-9:20));
      $('rci-t').textContent='OX · OX′ = '+dec(L*K)+' · '+dec(q*L*K)+' = '+num(R*R*K*K)+' mm²';
    }
    function ponY(v){y=lim(v,22,218); if(Math.abs(y-oy)<24) y=y<oy?oy-24:oy+24;}
    dibuja();
    var sX=arrastrable(svg,$('rci-x1'),'X',function(q){ponY(q.y);dibuja();},function(dx,dy){ponY(y+dy*(Math.abs(y+dy*4-oy)<24?52:4));dibuja();});
    arrastrable(svg,$('rci-q'),'P',function(q){d=lim(q.x-ox,56,164);if(Math.abs(d-R)<12)d=R;dibuja();sX();},function(dx,dy){d=lim(d+dx*(Math.abs(d+dx*4-R)<12?12:4),56,164);if(Math.abs(d-R)<12)d=R;dibuja();sX();});
  })();

  /* ---------- Afinidad: se mueve A′ y se recalcula el triángulo afín ---------- */
  (function(){
    var svg=$('afi'); if(!svg) return;
    var E=260, A={x:120,y:60}, B={x:260,y:110}, C={x:170,y:200};
    var A2={x:170,y:160};
    function af(X){var r=(E-X.y)/(E-A.y); return {x:X.x+r*(A2.x-A.x), y:X.y+r*(A2.y-A.y)};}
    function dibuja(){
      var B2=af(B), C2=af(C);
      $('afi-t').setAttribute('points',[A2,B2,C2].map(function(p){return f(p.x)+','+f(p.y);}).join(' '));
      pos($('afi-a2'),A2.x,A2.y);
      $('afi-d').setAttribute('d','M120 60 L'+f(A2.x)+' '+f(A2.y)+' M260 110 L'+f(B2.x)+' '+f(B2.y)+' M170 200 L'+f(C2.x)+' '+f(C2.y));
      $('afi-e').setAttribute('d','M170 200 L191.4 260 M'+f(C2.x)+' '+f(C2.y)+' L191.4 260 M170 200 L110 260 M'+f(C2.x)+' '+f(C2.y)+' L110 260');
      txt($('afi-a2l'),A2.x+8,A2.y-6); txt($('afi-b2l'),B2.x+6,B2.y+5); txt($('afi-c2l'),C2.x-26,C2.y+6);
    }
    dibuja();
    arrastrable(svg,$('afi-a2'),'A′',function(q){A2={x:lim(q.x,90,330),y:lim(q.y,75,245)};dibuja();},
      function(dx,dy){A2={x:lim(A2.x+dx*4,90,330),y:lim(A2.y+dy*4,75,245)};dibuja();});
  })();

  /* ---------- Distancia entre dos puntos: B se mueve en la planta y en el alzado ---------- */
  (function(){
    var svg=$('dis'); if(!svg) return;
    var T=126, e=3;                                   /* altura de la línea de tierra y unidades por milímetro */
    var A={x:54,y:36,z:30}, B={x:195,y:78,z:90};      /* posición, alejamiento y cota */
    function dibuja(){
      var a1=T+A.y, b1=T+B.y, dz=Math.abs(B.z-A.z), L=Math.hypot(B.x-A.x,B.y-A.y);
      var ux=(A.x-B.x)/L, uy=(a1-b1)/L, wx=-uy, wy=ux;   /* w es perpendicular a la proyección AB */
      var sx=B.x+wx*dz, sy=b1+wy*dz, m=Math.min(7,dz);
      pos($('dis-b1'),B.x,b1); pos($('dis-b2'),B.x,T-B.z);
      $('dis-r').setAttribute('d','M54 96 V162 M'+f(B.x)+' '+f(T-B.z)+' V'+f(b1));
      $('dis-p').setAttribute('d','M54 162 L'+f(B.x)+' '+f(b1)+' M54 96 L'+f(B.x)+' '+f(T-B.z));
      $('dis-c').setAttribute('d','M'+f(B.x)+' '+f(b1)+' L'+f(sx)+' '+f(sy));
      $('dis-m').setAttribute('d','M'+f(B.x+ux*m)+' '+f(b1+uy*m)+' L'+f(B.x+(ux+wx)*m)+' '+f(b1+(uy+wy)*m)+' L'+f(B.x+wx*m)+' '+f(b1+wy*m));
      $('dis-d').setAttribute('d','M54 162 L'+f(sx)+' '+f(sy));
      txt($('dis-b1l'),B.x+11,b1+11); txt($('dis-b2l'),B.x+11,T-B.z-2);
      txt($('dis-dl'),A.x+(sx-A.x)*.45,a1+(sy-a1)*.45-7);
      txt($('dis-zl'),(B.x+sx)/2+8,(b1+sy)/2+5); $('dis-zl').style.display=dz<18?'none':'';
      $('dis-t').textContent=('Proyección horizontal = '+dec(L/e)+' mm · Δz = '+dec(dz/e)+' mm · d = '+dec(Math.hypot(L,dz)/e)+' mm').replace(/ (=|mm)/g,'\u00a0$1').replace(/= /g,'=\u00a0');   /* espacios que no se parten */
    }
    function planta(x,y){B.x=lim(x,110,235);B.y=lim(y,12,100);dibuja();}
    function alzado(x,z){B.x=lim(x,110,235);B.z=lim(z,6,112);dibuja();}
    dibuja();
    var s1=arrastrable(svg,$('dis-b1'),'B₁',function(q){planta(q.x,q.y-T);s2();},function(dx,dy){planta(B.x+dx*3,B.y+dy*3);s2();});
    var s2=arrastrable(svg,$('dis-b2'),'B₂',function(q){alzado(q.x,T-q.y);s1();},function(dx,dy){alzado(B.x+dx*3,B.z-dy*3);s1();});
  })();

  /* ---------- Rectas que se cruzan: r es vertical; M se mueve por r y N por s ---------- */
  (function(){
    var svg=$('crz'); if(!svg) return;
    var LT=126, R={x:105,y:215}, A={x:75,y:140,z:20}, D={x:160,y:65,z:90}, e=3;   /* línea de tierra, planta de r, un punto de s, su dirección y unidades por mm */
    var k0=((R.x-A.x)*D.x+(R.y-A.y)*D.y)/(D.x*D.x+D.y*D.y), z0=A.z+k0*D.z;         /* posición de N y cota de los dos cuando MN es mínimo */
    var k=.8, z=88;                                                               /* posición de N en s y cota de M */
    function dibuja(){
      var x=A.x+k*D.x, y=A.y+k*D.y, h=A.z+k*D.z, p=Math.hypot(x-R.x,y-R.y), L=Math.hypot(p,h-z), ok=k===k0&&z===z0;
      $('crz-l').setAttribute('d',linea(x,y,x,LT-h)+linea(R.x,R.y,R.x,120));
      $('crz-m').setAttribute('d',linea(R.x,R.y,x,y)+linea(R.x,LT-z,x,LT-h));
      var u=(R.x-x)/p*8, v=(R.y-y)/p*8;
      $('crz-a').setAttribute('d',k===k0?'M'+f(x+u)+' '+f(y+v)+' L'+f(x+u-v)+' '+f(y+v+u)+' L'+f(x-v)+' '+f(y+u):'');
      pos($('crz-r'),R.x,R.y); pos($('crz-n1'),x,y); pos($('crz-n2'),x,LT-h); pos($('crz-m2'),R.x,LT-z);
      txt($('crz-n1l'),x+4,y-10); txt($('crz-n2l'),x+5,LT-h+17); txt($('crz-m2l'),R.x-29,LT-z+5);
      $('crz-t').textContent='MN = '+dec(L/e)+' mm'+(ok?' \u00b7 es la distancia mínima':'');
    }
    function planta(v){v=lim(v,.04,.96); k=Math.abs(v-k0)<.025?k0:v; dibuja();}
    function alzado(v){v=lim(v,10,106); z=Math.abs(v-z0)<3?z0:v; dibuja();}
    dibuja();
    arrastrable(svg,$('crz-n1'),'N₁',function(q){planta(((q.x-A.x)*D.x+(q.y-A.y)*D.y)/(D.x*D.x+D.y*D.y));},function(dx,dy){planta(k+(dx+dy)*.03);});
    arrastrable(svg,$('crz-m2'),'M₂',function(q){alzado(LT-q.y);},function(dx,dy){alzado(z-dy*4);});
  })();

  /* ---------- Recta de perfil: se mueven A1 y A2 y se dibuja la vista de perfil ---------- */
  (function(){
    var svg=$('prf'); if(!svg) return;
    var T=120, X=130, x=56, e=3;                            /* línea de tierra, plano de perfil, posición de la recta y unidades por milímetro */
    var A={y:22,z:70}, B={y:64,z:24};                       /* alejamiento y cota */
    function lleva(P){return 'M'+x+' '+f(T+P.y)+' H'+X+' A'+f(P.y)+' '+f(P.y)+' 0 0 0 '+f(X+P.y)+' '+T+' V'+f(T-P.z)+' H'+x+' ';}
    function dibuja(){
      var m=(A.z-B.z)/(B.y-A.y), vz=B.z+m*B.y, hy=B.y+B.z/m, L=Math.hypot(A.z-B.z,B.y-A.y);
      $('prf-l').setAttribute('d',lleva(A)+lleva(B));
      $('prf-r').setAttribute('d',linea(x,T+A.y,x,T+B.y)+linea(x,T-A.z,x,T-B.z));
      $('prf-x').setAttribute('d',linea(X,T-vz,X+hy,T));
      $('prf-s').setAttribute('d',linea(X+A.y,T-A.z,X+B.y,T-B.z));
      [['a',A],['b',B]].forEach(function(w){
        var P=w[1], k='prf-'+w[0]; pos($(k+'1'),x,T+P.y); pos($(k+'2'),x,T-P.z); pos($(k+'3'),X+P.y,T-P.z);
        txt($(k+'1l'),x-26,T+P.y+5); txt($(k+'2l'),x-26,T-P.z+5); txt($(k+'3l'),X+P.y+8,T-P.z-4);
      });
      pos($('prf-v'),X,T-vz); pos($('prf-h'),X+hy,T); txt($('prf-vl'),X-24,T-vz+4); txt($('prf-hl'),X+hy-3,T+18);
      $('prf-t').textContent='AB = '+dec(L/e)+' mm · ángulo con PH = '+Math.round(Math.atan(m)*180/Math.PI)+'°';
    }
    function planta(y){y=lim(y,8,B.y-14); A.y=lim(y,B.y-(A.z-B.z)/.42,B.y-(A.z-B.z)/1.27); dibuja();}
    function alzado(z){A.z=lim(z,B.z+.42*(B.y-A.y),B.z+1.27*(B.y-A.y)); dibuja();}
    dibuja();
    arrastrable(svg,$('prf-a1'),'A₁',function(q){planta(q.y-T);},function(dx,dy){planta(A.y+dy*3);});
    arrastrable(svg,$('prf-a2'),'A₂',function(q){alzado(T-q.y);},function(dx,dy){alzado(A.z-dy*3);});
  })();

  /* ===== Figuras de diédrico. T es la altura de la línea de tierra en el dibujo.
     En la planta se mide hacia abajo (alejamiento) y en el alzado, hacia arriba (cota). ===== */
  var T=120;
  function linea(){var s='',a=arguments;for(var i=0;i<a.length;i+=4)s+='M'+f(a[i])+' '+f(a[i+1])+' L'+f(a[i+2])+' '+f(a[i+3])+' ';return s;}
  function aviso(svg,t){svg.closest('figure').querySelector('.mueve').textContent='Figura interactiva: '+t;}

  /* ---------- Punto de un plano: se mueve P1 y se calcula P2 con una horizontal ---------- */
  (function(){
    var svg=$('pla'); if(!svg) return;
    var N=24, m=.7, n=.8, x=160, y=48;                /* vértice del plano y pendientes de sus trazas */
    function dibuja(){
      x=lim(x,62,226);
      y=lim(y,Math.max(8,m*(x-N-84/n)),Math.min(88,m*(x-N-8/n)));
      var v=x-y/m, z=n*(v-N);
      $('pla-r').setAttribute('d',linea(v,T,v,T-z,x,T-z,x,T+y));
      $('pla-h').setAttribute('d',linea(v,T,x+20,T+y+20*m,v,T-z,x+20,T-z));
      pos($('pla-v'),v,T-z); pos($('pla-w'),v,T); pos($('pla-p1'),x,T+y); pos($('pla-p2'),x,T-z);
      txt($('pla-vl'),v-20,T-z-5); txt($('pla-p1l'),x+12,T+y-5); txt($('pla-p2l'),x-3,T-z-8);
      txt($('pla-h1l'),x+23,T+y+20*m+6); txt($('pla-h2l'),x+24,T-z+4);
      $('pla-t').textContent=('Alejamiento de P = '+dec(y/3)+' mm · Cota de P = '+dec(z/3)+' mm').replace(/ (=|mm)/g,'\u00a0$1').replace(/= /g,'=\u00a0');
    }
    dibuja();
    arrastrable(svg,$('pla-p1'),'P₁',function(q){x=q.x;y=q.y-T;dibuja();},function(dx,dy){x+=dx*3;y+=dy*3;dibuja();});
  })();

  /* ---------- Intersección de dos planos: se mueve y se gira el plano β ---------- */
  (function(){
    var svg=$('int'); if(!svg) return;
    var A={N:24,m:.9,n:.4}, B={N:240,m:.4,n:.8};      /* vértice y pendientes de las trazas de cada plano */
    var R=52;                                         /* distancia del vértice de β a los puntos de giro */
    function dibuja(){
      var v=(B.n*B.N+A.n*A.N)/(A.n+B.n), z=A.n*(v-A.N), h=(B.m*B.N+A.m*A.N)/(A.m+B.m), y=A.m*(h-A.N);
      var c1=Math.hypot(1,B.m), c2=Math.hypot(1,B.n);
      function b1(d){return [B.N-d/c1,T+d*B.m/c1];}
      function b2(d){return [B.N-d/c2,T-d*B.n/c2];}
      var e1=b1((B.N-h)*c1+20), e2=b2((B.N-v)*c2+20), g1=b1(R), g2=b2(R);
      $('int-b').setAttribute('d',linea(B.N,T,e1[0],e1[1],B.N,T,e2[0],e2[1]));
      $('int-r').setAttribute('d',linea(v,T,v,T-z,h,T,h,T+y));
      $('int-i').setAttribute('d',linea(v,T,h,T+y,h,T,v,T-z));
      pos($('int-v'),v,T-z); pos($('int-h'),h,T+y); pos($('int-v1'),v,T); pos($('int-h2'),h,T);
      pos($('int-n'),B.N,T); pos($('int-g1'),g1[0],g1[1]); pos($('int-g2'),g2[0],g2[1]);
      txt($('int-b1l'),e1[0]-20,e1[1]+4); txt($('int-b2l'),e2[0]-20,e2[1]);
      txt($('int-vl'),v-2,T-z-9); txt($('int-hl'),h-5,T+y+19);
      txt($('int-i2l'),h+.45*(v-h)+8,T-.45*z+9); txt($('int-i1l'),v+.45*(h-v)-17,T+.45*y+1);
    }
    function vertice(x){B.N=lim(x,180,246);dibuja();}
    function giro1(m){B.m=lim(m,.25,.9);dibuja();}
    function giro2(n){B.n=lim(n,.35,1.5);dibuja();}
    function pend(dx,dy){return dy/Math.max(dx,1);}
    dibuja();
    var sN=arrastrable(svg,$('int-n'),'del vértice de β',function(q){vertice(q.x);s1();s2();},function(dx){vertice(B.N+dx*3);s1();s2();});
    var s1=arrastrable(svg,$('int-g1'),'que gira β₁',function(q){giro1(pend(B.N-q.x,q.y-T));},function(dx,dy){giro1(B.m+(dy+dx)*.03);});
    var s2=arrastrable(svg,$('int-g2'),'que gira β₂',function(q){giro2(pend(B.N-q.x,T-q.y));},function(dx,dy){giro2(B.n+(dx-dy)*.03);});
    aviso(svg,'arrastra los puntos rojos para mover el plano β o girar sus trazas');
  })();

  /* ---------- Recta perpendicular a un plano: se giran las trazas ---------- */
  (function(){
    var svg=$('per'); if(!svg) return;
    var N=40, L=150, P={x:172,y:28,z:28}, g1=31*Math.PI/180, g2=38*Math.PI/180;
    /* traza con ángulo g en la planta (s=1) o en el alzado (s=-1), y pie de la perpendicular desde P */
    function traza(g,s,p){
      var c=Math.cos(g), k=Math.sin(g), t=(P.x-N)*c+p*k, q=[N+t*c,T+s*t*k], a=[P.x,T+s*p], d=Math.hypot(a[0]-q[0],a[1]-q[1]), w=[(a[0]-q[0])/d,(a[1]-q[1])/d], u=[-c,-s*k];
      return {fin:[N+L*c,T+s*L*k], pie:q, w:w, marca:'M'+f(q[0]+7*u[0])+' '+f(q[1]+7*u[1])+' L'+f(q[0]+7*(u[0]+w[0]))+' '+f(q[1]+7*(u[1]+w[1]))+' L'+f(q[0]+7*w[0])+' '+f(q[1]+7*w[1])+' '};
    }
    function dibuja(){
      var a=traza(g1,1,P.y), b=traza(g2,-1,P.z);
      $('per-a').setAttribute('d',linea(N,T,a.fin[0],a.fin[1],N,T,b.fin[0],b.fin[1]));
      $('per-l').setAttribute('d',linea(P.x,T+P.y,P.x,T-P.z));
      $('per-r').setAttribute('d',linea(P.x,T+P.y,a.pie[0],a.pie[1],P.x,T-P.z,b.pie[0],b.pie[1]));
      $('per-m').setAttribute('d',a.marca+b.marca);
      pos($('per-p1'),P.x,T+P.y); pos($('per-p2'),P.x,T-P.z);
      pos($('per-g1'),a.fin[0],a.fin[1]); pos($('per-g2'),b.fin[0],b.fin[1]);
      txt($('per-a1l'),a.fin[0]+14,a.fin[1]+8); txt($('per-a2l'),b.fin[0]+14,b.fin[1]+2);
      txt($('per-r1l'),(P.x+a.pie[0])/2+9,(T+P.y+a.pie[1])/2+9); txt($('per-r2l'),(P.x+b.pie[0])/2+9,(T-P.z+b.pie[1])/2);
      txt($('per-p1l'),P.x+8,T+P.y+2); txt($('per-p2l'),P.x+8,T-P.z+5);
    }
    function ang(v){return lim(v,24*Math.PI/180,45*Math.PI/180);}
    dibuja();
    arrastrable(svg,$('per-g1'),'que gira α₁',function(q){g1=ang(Math.atan2(q.y-T,q.x-N));dibuja();},function(dx,dy){g1=ang(g1+(dy-dx)*Math.PI/180);dibuja();});
    arrastrable(svg,$('per-g2'),'que gira α₂',function(q){g2=ang(Math.atan2(T-q.y,q.x-N));dibuja();},function(dx,dy){g2=ang(g2+(-dy-dx)*Math.PI/180);dibuja();});
    aviso(svg,'arrastra los puntos rojos para girar las trazas');
  })();

  /* ---------- Abatimiento de un punto: se mueve P1 ---------- */
  (function(){
    var svg=$('aba'); if(!svg) return;
    var N=24, m=.7, n=.6, c=Math.hypot(1,m), P={x:150,y:30};      /* vértice y pendientes de las trazas de α */
    var u=[1/c,m/c], w=[-m/c,1/c];                                 /* dirección de la charnela y su perpendicular */
    function calcula(x,y){
      var z=n*(x-N-y/m), k=(m*(x-N)-y)/c, h=Math.hypot(k,z), C=[x+k*w[0],T+y+k*w[1]];
      return {x:x,y:y,z:z,k:k,h:h,C:C,S:[x+z*u[0],T+y+z*u[1]],O:[C[0]+h*w[0],C[1]+h*w[1]]};
    }
    function cabe(q){return q.y>=8&&q.z>=12&&q.z<=95&&q.S[0]<=255&&q.O[0]>=22&&q.O[1]<=300&&q.C[1]+q.h<=310&&q.C[0]<=200;}
    function dibuja(){
      var q=calcula(P.x,P.y), y1=T+q.y;
      $('aba-r').setAttribute('d',linea(q.x,T-q.z,q.x,y1,q.x,y1,q.O[0],q.O[1])+'M'+f(q.S[0])+' '+f(q.S[1])+' A'+f(q.h)+' '+f(q.h)+' 0 0 1 '+f(q.O[0])+' '+f(q.O[1]));
      $('aba-x').setAttribute('d',linea(q.x,y1,q.S[0],q.S[1],q.C[0],q.C[1],q.S[0],q.S[1]));
      $('aba-s').setAttribute('d',linea(q.C[0],q.C[1],q.O[0],q.O[1]));
      $('aba-m').setAttribute('d','M'+f(q.x+6*u[0])+' '+f(y1+6*u[1])+' L'+f(q.x+6*(u[0]+w[0]))+' '+f(y1+6*(u[1]+w[1]))+' L'+f(q.x+6*w[0])+' '+f(y1+6*w[1]));
      pos($('aba-p1'),q.x,y1); pos($('aba-p2'),q.x,T-q.z); pos($('aba-f'),q.C[0],q.C[1]); pos($('aba-s1'),q.S[0],q.S[1]); pos($('aba-o'),q.O[0],q.O[1]);
      txt($('aba-p1l'),q.x+9,y1-7); txt($('aba-p2l'),q.x+7,T-q.z+5); txt($('aba-ol'),q.O[0]-26,q.O[1]+4); txt($('aba-fl'),q.C[0]-16,q.C[1]+2);
      txt($('aba-zl'),(q.x+q.S[0])/2+5,(y1+q.S[1])/2-4); $('aba-zl').style.display=q.z<26?'none':'';
      $('aba-t').textContent=('En la planta, a '+dec(q.k/3)+' mm de la charnela · Cota = '+dec(q.z/3)+' mm · Distancia real = '+dec(q.h/3)+' mm').replace(/ (=|mm)/g,'\u00a0$1').replace(/= /g,'=\u00a0');
    }
    /* si el punto pedido se sale del dibujo, avanza hasta donde cabe y luego resbala por el borde */
    function mueve(x,y){avanza(x,y);avanza(x,P.y);avanza(P.x,y);dibuja();}
    function avanza(x,y){
      var a=0,b=1,i,t;
      if(cabe(calcula(x,y))) a=1;
      else for(i=0;i<14;i++){t=(a+b)/2; if(cabe(calcula(P.x+t*(x-P.x),P.y+t*(y-P.y)))) a=t; else b=t;}
      P={x:P.x+a*(x-P.x),y:P.y+a*(y-P.y)};
    }
    dibuja();
    arrastrable(svg,$('aba-p1'),'P₁',function(q){mueve(q.x,q.y-T);},function(dx,dy){mueve(P.x+dx*3,P.y+dy*3);});
  })();

  /* ---------- Cambio de plano: se gira la nueva línea de tierra L′T′ ---------- */
  (function(){
    var svg=$('cam'); if(!svg) return;
    var A={x:66,y:150,z:20}, B={x:180,y:186,z:70};     /* planta de A y B en el dibujo, y sus cotas */
    var O=[132,226], R=104, g=-.12;                    /* centro, medio largo y giro de L′T′ */
    var par=Math.atan2(B.y-A.y,B.x-A.x), real=Math.hypot(B.x-A.x,B.y-A.y,B.z-A.z);
    function dibuja(){
      var e=[Math.cos(g),Math.sin(g)], n=[-e[1],e[0]];
      function punto(s,d){return [O[0]+s*e[0]+d*n[0],O[1]+s*e[1]+d*n[1]];}
      function nueva(P){return punto((P.x-O[0])*e[0]+(P.y-O[1])*e[1],P.z);}
      var a=nueva(A), b=nueva(B), i=punto(-R,0), d=punto(R,0), i1=punto(-R,-4.8), i2=punto(-R+15,-4.8), d1=punto(R,-4.8), d2=punto(R-15,-4.8), v=Math.hypot(a[0]-b[0],a[1]-b[1]), q=punto(R-12,-14);
      $('cam-l').setAttribute('d',linea(i[0],i[1],d[0],d[1],i1[0],i1[1],i2[0],i2[1],d1[0],d1[1],d2[0],d2[1]));
      $('cam-r').setAttribute('d',linea(A.x,A.y,a[0],a[1],B.x,B.y,b[0],b[1]));
      $('cam-v').setAttribute('d',linea(a[0],a[1],b[0],b[1]));
      pos($('cam-a'),a[0],a[1]); pos($('cam-b'),b[0],b[1]); pos($('cam-g'),d[0],d[1]);
      txt($('cam-al'),a[0]-24,a[1]+9); txt($('cam-bl'),b[0]+8,b[1]+7); txt($('cam-ll'),q[0],q[1]);
      $('cam-t').textContent=(g===par?'L′T′ paralela a A₁B₁: A′₂B′₂ = '+dec(v/3)+' mm, verdadera magnitud':'A′₂B′₂ = '+dec(v/3)+' mm · Distancia real AB = '+dec(real/3)+' mm').replace(/ (=|mm)/g,'\u00a0$1').replace(/= /g,'=\u00a0');
    }
    /* cerca de la paralela, encaja en ella */
    function gira(a,iman){g=lim(a,-.36,.56);if(Math.abs(g-par)<iman)g=par;dibuja();}
    dibuja();
    arrastrable(svg,$('cam-g'),'que gira L′T′',function(q){gira(Math.atan2(q.y-O[1],Math.max(q.x-O[0],1)),.03);},function(dx,dy){gira(g+(dx+dy)*Math.PI/180,.008);});
    aviso(svg,'arrastra el punto rojo para girar L′T′');
  })();

  /* ---------- Giro de un segmento AB alrededor de un eje vertical que pasa por A ---------- */
  (function(){
    var svg=$('gir'); if(!svg) return;
    var X=130, Y=192, R=58, A2=95, B2=40, g=.75;                  /* planta de A, radio, alturas de A₂ y B₂, y ángulo de giro */
    var real=Math.hypot(R,A2-B2);
    function dibuja(){
      var c=Math.cos(g), s=Math.sin(g), x=X+R*c, y=Y+R*s, frontal=Math.abs(s)<1e-9;
      $('gir-r').setAttribute('d',linea(x,y,x,B2,X,Y,X,T));
      $('gir-h').setAttribute('d',linea(X,Y,x,y));
      $('gir-v').setAttribute('d',linea(X,A2,x,B2));
      pos($('gir-b1'),x,y); pos($('gir-b2'),x,B2);
      txt($('gir-b1l'),c<0?x-25:x+10,y+(s<0?-6:14)); txt($('gir-b2l'),c<0?x-20:x+4,B2-8);
      txt($('gir-al'),c<0?X+8:X-23,Y+(s<0?14:-5)); txt($('gir-cl'),c<0?X+7:X-23,A2+7);
      $('gir-t').textContent=(frontal?'A₁B₁ paralela a la línea de tierra: A₂B₂ = '+dec(real/3)+' mm, verdadera magnitud':'A₂B₂ = '+dec(Math.hypot(x-X,A2-B2)/3)+' mm · Distancia real AB = '+dec(real/3)+' mm').replace(/ (=|mm)/g,'\u00a0$1').replace(/= /g,'=\u00a0');
    }
    /* cerca de la posición frontal, encaja en ella */
    function gira(a,iman){var k=Math.round(a/Math.PI)*Math.PI;g=Math.abs(a-k)<iman?k:a;dibuja();}
    dibuja();
    arrastrable(svg,$('gir-b1'),'B₁',function(q){gira(Math.atan2(q.y-Y,q.x-X),.06);},function(dx,dy){gira(g+(dx+dy)*Math.PI/90,.017);});
    aviso(svg,'arrastra el punto B₁');
  })();

  /* ---------- Ángulos de un segmento AB con los dos planos de proyección ---------- */
  (function(){
    var svg=$('agl'); if(!svg) return;
    var A={x:60,y:14,z:14}, B={x:175,y:44,z:60};                  /* posición, alejamiento y cota */
    /* triángulo rectángulo sobre el segmento ab: h es el otro cateto y v indica hacia dónde se abre (1 abajo, -1 arriba) */
    function triangulo(a,b,h,v){
      var dx=b[0]-a[0], dy=b[1]-a[1], L=Math.hypot(dx,dy), u=L<.01?[1,0]:[dx/L,dy/L], n=[-u[1],u[0]], r=26;
      if(n[1]*v<0||(Math.abs(n[1])<.01&&n[0]>0)) n=[-n[0],-n[1]];
      var s=[b[0]+h*n[0],b[1]+h*n[1]], H=Math.hypot(L,h), giro=u[0]*n[1]-u[1]*n[0]>0?1:0;
      return {s:s,g:Math.atan2(h,L)*180/Math.PI,L:L,
        arco:L<r+4||h<1?'':'M'+f(a[0]+r*u[0])+' '+f(a[1]+r*u[1])+' A'+r+' '+r+' 0 0 '+giro+' '+f(a[0]+r*(s[0]-a[0])/H)+' '+f(a[1]+r*(s[1]-a[1])/H)};
    }
    function dibuja(){
      var a1=[A.x,T+A.y], a2=[A.x,T-A.z], b1=[B.x,T+B.y], b2=[B.x,T-B.z];
      var p=triangulo(a1,b1,Math.abs(B.z-A.z),1), q=triangulo(a2,b2,Math.abs(B.y-A.y),-1);
      $('agl-r').setAttribute('d',linea(b1[0],b1[1],b2[0],b2[1]));
      $('agl-h').setAttribute('d',linea(a1[0],a1[1],b1[0],b1[1],a2[0],a2[1],b2[0],b2[1]));
      $('agl-x').setAttribute('d',linea(b1[0],b1[1],p.s[0],p.s[1],b2[0],b2[1],q.s[0],q.s[1]));
      $('agl-s').setAttribute('d',linea(a1[0],a1[1],p.s[0],p.s[1],a2[0],a2[1],q.s[0],q.s[1]));
      $('agl-m').setAttribute('d',p.arco+q.arco);
      pos($('agl-b1'),b1[0],b1[1]); pos($('agl-b2'),b2[0],b2[1]);
      txt($('agl-b1l'),b1[0]+12,b1[1]+3); txt($('agl-b2l'),b2[0]+12,b2[1]+7);
      $('agl-t').textContent=('Con el horizontal, '+dec(p.g)+'° · Con el vertical, '+dec(q.g)+'° · Suma, '+dec(p.g+q.g)+'°'+(B.x===A.x?' (recta de perfil)':'')).replace(/, /g,',\u00a0');
    }
    /* B no se acerca tanto a A que el dibujo deje de leerse; cerca del perfil, encaja en él */
    function mueve(x,y,z,iman){
      x=lim(x,A.x,222); if(x-A.x<iman) x=A.x;
      y=lim(y,14,66); z=lim(z,14,66);
      if(Math.hypot(x-A.x,y-A.y,z-A.z)<30) return;
      B={x:x,y:y,z:z}; dibuja(); sigue1(); sigue2();
    }
    dibuja();
    var sigue1=arrastrable(svg,$('agl-b1'),'B₁',function(q){mueve(q.x,q.y-T,B.z,6);},function(dx,dy){mueve(B.x+dx*3,B.y+dy*3,B.z,2);});
    var sigue2=arrastrable(svg,$('agl-b2'),'B₂',function(q){mueve(q.x,B.y,T-q.y,6);},function(dx,dy){mueve(B.x+dx*3,B.y,B.z-dy*3,2);});
    aviso(svg,'arrastra B₁ o B₂');
  })();

  /* ---------- Secciones del cono: se inclina un plano proyectante vertical ---------- */
  (function(){
    var svg=$('sup'); if(!svg) return;
    var X=135, Y=182, R=48, H=96, I={x:16,z:40}, L=74;            /* eje, centro de la planta, radio, altura, punto fijo del plano y largo de α₂ */
    var GEN=Math.atan2(H,R), g=.45;                                 /* inclinación de las generatrices y del plano */
    function dibuja(){
      var t=Math.tan(g), k=H/R, P=[], i, n=90, fin, tipo;
      /* cada generatriz corta al plano a una distancia r del eje; fin es la última que lo corta por encima de la base */
      fin=t<1e-9?Math.PI:Math.acos(lim(((H-I.z+t*I.x)/R-k)/t,-1,1));
      for(i=-n;i<=n;i++){var a=fin*i/n, r=(H-I.z+t*I.x)/(k+t*Math.cos(a)); P.push([r*Math.cos(a),r*Math.sin(a)]);}
      function z(x){return I.z+t*(x-I.x);}
      var x0=P[0][0], x1=P[n][0];
      $('sup-s').setAttribute('d','M'+P.map(function(p){return f(X+p[0])+' '+f(Y+p[1]);}).join(' L')+' Z '+linea(X+x0,T-z(x0),X+x1,T-z(x1)));
      /* α₂ llega hasta la línea de tierra o hasta el borde; α₁ solo se ve si su corte con la línea de tierra cabe */
      var ex=X+I.x+L*Math.cos(g), ey=T-I.z-L*Math.sin(g), v=X+I.x-I.z/t, cabe=v>=14, bx=cabe?v:14, by=cabe?T:T-(I.z+t*(14-X-I.x));
      $('sup-a').setAttribute('d',linea(ex,ey,bx,by)+(cabe?linea(v,T,v,246):''));
      pos($('sup-g'),ex,ey); txt($('sup-a2'),ex+12,ey+5);
      txt($('sup-a1'),v+6,248); $('sup-a1').style.display=cabe?'':'none';
      tipo=g===0?'circunferencia':g===GEN?'parábola':g<GEN?'elipse'+(fin<Math.PI-1e-6?', cortada por la base':''):'hipérbola';
      $('sup-t').textContent=('Plano a '+dec(g*180/Math.PI)+'° · Generatrices a '+dec(GEN*180/Math.PI)+'° · Sección: '+tipo).replace(/ a /g,' a\u00a0').replace(/: /g,':\u00a0');
    }
    /* encaja en el plano horizontal y en el paralelo a una generatriz */
    function gira(a,iman){
      g=lim(a,0,80*Math.PI/180);
      [0,GEN].forEach(function(k){if(Math.abs(g-k)<iman)g=k;});
      dibuja();
    }
    dibuja();
    arrastrable(svg,$('sup-g'),'que inclina el plano α',function(q){gira(Math.atan2(T-I.z-q.y,Math.max(q.x-X-I.x,0)),.035);},function(dx,dy){gira(g-(dy-dx)*Math.PI/90*(dx?-1:1),.0174);});
    aviso(svg,'arrastra el punto rojo para inclinar el plano');
  })();

  /* ---------- Poliedros regulares: se elige uno y se gira alrededor de un eje vertical ---------- */
  (function(){
    var svg=$('pol'); if(!svg) return;
    var X=135, Y=184, L=72, g=2.7, cual=2, q2=Math.SQRT2;          /* centro de la planta, arista, giro y poliedro elegido */
    /* corona de n vértices a distancia r del eje y cota z */
    function corona(n,r,z){var v=[],i;for(i=0;i<n;i++)v.push([r*Math.cos(2*Math.PI*i/n),r*Math.sin(2*Math.PI*i/n),z]);return v;}
    var P=[
      {n:'Tetraedro',r:L/Math.sqrt(3),h:L*Math.sqrt(2/3),v:corona(3,L/Math.sqrt(3),0).concat([[0,0,L*Math.sqrt(2/3)]]),c:[[0,1,2],[0,1,3],[1,2,3],[2,0,3]]},
      {n:'Cubo',r:L/q2,h:L,v:corona(4,L/q2,0).concat(corona(4,L/q2,L)),c:[[0,1,2,3],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]},
      {n:'Octaedro',r:L/q2,h:L*q2,v:corona(4,L/q2,L/q2).concat([[0,0,0],[0,0,L*q2]]),c:[[0,1,4],[1,2,4],[2,3,4],[3,0,4],[0,1,5],[1,2,5],[2,3,5],[3,0,5]]}
    ];
    function dibuja(){
      var p=P[cual], co=Math.cos(g), se=Math.sin(g), A={}, k, ve='', oc='', re='';
      var v=p.v.map(function(a){return [a[0]*co-a[1]*se,a[0]*se+a[1]*co,a[2]];});   /* x, alejamiento, cota */
      /* una arista se ve si se ve alguna de sus dos caras; una cara se ve según hacia dónde mira */
      p.c.forEach(function(c){
        var a=v[c[0]], b=v[c[1]], d=v[c[2]], u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]];
        var n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];
        var s=n[0]*a[0]+n[1]*a[1]+n[2]*(a[2]-(cual===0?p.h/4:p.h/2))<0?-1:1;      /* que mire hacia fuera */
        c.forEach(function(i,j){
          var e=c[(j+1)%c.length], id=Math.min(i,e)+'-'+Math.max(i,e), t=A[id]||(A[id]={a:i,b:e,pl:false,al:false});
          if(s*n[2]>1) t.pl=true;
          if(s*n[1]>1) t.al=true;
        });
      });
      for(k in A){
        var a=v[A[k].a], b=v[A[k].b], pl=linea(X+a[0],Y+a[1],X+b[0],Y+b[1]), al=linea(X+a[0],T-a[2],X+b[0],T-b[2]);
        if(A[k].pl) ve+=pl; else oc+=pl;
        if(A[k].al) ve+=al; else oc+=al;
      }
      v.forEach(function(a){re+=linea(X+a[0],Y+a[1],X+a[0],T-a[2]);});
      /* las aristas vistas se dibujan encima de las ocultas */
      $('pol-r').setAttribute('d',re); $('pol-o').setAttribute('d',oc); $('pol-v').setAttribute('d',ve);
      pos($('pol-g'),X+v[0][0],Y+v[0][1]); txt($('pol-l'),X+v[0][0]+(v[0][0]<0?-26:12),Y+v[0][1]+(v[0][1]>0?15:1));
      $('pol-t').textContent=(p.n+' · Arista = '+dec(L/3)+' mm · Altura = '+dec(p.h/3)+' mm').replace(/ (=|mm)/g,'\u00a0$1').replace(/= /g,'=\u00a0');
    }
    dibuja();
    var sigue=arrastrable(svg,$('pol-g'),'A₁',function(q){g=Math.atan2(q.y-Y,q.x-X);dibuja();},function(dx,dy){g+=(dx+dy)*Math.PI/60;dibuja();});
    aviso(svg,'elige un poliedro y arrastra A₁ para girarlo');
    var b=$('pol-b').querySelectorAll('button');
    b.forEach(function(x,i){x.addEventListener('click',function(){
      cual=i; b.forEach(function(y){y.setAttribute('aria-pressed',y===x?'true':'false');}); dibuja(); sigue();
    });});
  })();

  /* ---------- Axonometría: se mueven los ejes X e Y y cambian el tipo y los coeficientes ---------- */
  (function(){
    var svg=$('axo'); if(!svg) return;
    var OX=135, OY=122, L=62, E=98, MIN=95, b=110, a=130;         /* origen, arista, largo de los ejes, ángulo mínimo, ángulos XOZ e YOZ en grados */
    var R=Math.PI/180;
    function dos(n){return n.toFixed(3).replace('.',',');}
    function junto(t){return t.replace(/ /g,'\u00a0');}           /* para que no se parta al cambiar de línea */
    function dibuja(){
      var g=360-a-b, w=[a,b,g].map(function(t){return -Math.sin(2*t*R);}), s=w[0]+w[1]+w[2];
      var c=w.map(function(t){return Math.sqrt(2*t/s);});          /* coeficientes de X, Y, Z: sus cuadrados suman 2 */
      var u=[[-Math.sin(b*R),-Math.cos(b*R)],[Math.sin(a*R),-Math.cos(a*R)],[0,-1]];   /* direcciones de los ejes en pantalla */
      function q(x,y,z){var v=[x*c[0]*L,y*c[1]*L,z*c[2]*L];return [OX+v[0]*u[0][0]+v[1]*u[1][0],OY+v[0]*u[0][1]+v[1]*u[1][1]+v[2]*u[2][1]];}
      function l(m,n){return linea(m[0],m[1],n[0],n[1]);}
      var o=q(0,0,0), e=[q(1,0,0),q(0,1,0),q(0,0,1)], h=[q(1,1,0),q(0,1,1),q(1,0,1)], t=q(1,1,1), f=u.map(function(v){return [OX+E*v[0],OY+E*v[1]];});
      $('axo-e').setAttribute('d',l(e[0],f[0])+l(e[1],f[1])+l(e[2],f[2]));
      $('axo-o').setAttribute('d',l(o,e[0])+l(o,e[1])+l(o,e[2]));
      $('axo-v').setAttribute('d',l(e[0],h[0])+l(h[0],e[1])+l(e[1],h[1])+l(h[1],e[2])+l(e[2],h[2])+l(h[2],e[0])+l(h[0],t)+l(h[1],t)+l(h[2],t));
      pos($('axo-x'),f[0][0],f[0][1]); pos($('axo-y'),f[1][0],f[1][1]);
      txt($('axo-xl'),f[0][0]-22,f[0][1]+4); txt($('axo-yl'),f[1][0]+12,f[1][1]+4);
      var tipo=a===b&&b===g?'Isométrica':(a===b||b===g||a===g?'Dimétrica':'Trimétrica');
      $('axo-t').textContent=[tipo,'XOY '+g+'°','XOZ '+b+'°','YOZ '+a+'°'].map(junto).join(' · ')+'\n'+junto('Coeficientes: X '+dos(c[0])+' · Y '+dos(c[1])+' · Z '+dos(c[2]));
    }
    /* ángulo con el eje Z, en grados enteros para poder clavar 120° */
    function ang(q){return Math.round(Math.acos(lim((OY-q.y)/(Math.hypot(q.x-OX,q.y-OY)||1),-1,1))/R);}
    function ponX(v){b=lim(v,MIN,360-MIN-a);dibuja();}
    function ponY(v){a=lim(v,MIN,360-MIN-b);dibuja();}
    dibuja();
    arrastrable(svg,$('axo-x'),'X',function(q){if(q.x<OX)ponX(ang(q));},function(dx,dy){ponX(b+(dx+dy>0?1:-1));});
    arrastrable(svg,$('axo-y'),'Y',function(q){if(q.x>OX)ponY(ang(q));},function(dx,dy){ponY(a+(dy-dx>0?1:-1));});
  })();

  /* ---------- Axonometría: intersección de recta y plano ---------- */
  (function(){
    var svg=$('axi'); if(!svg) return;
    var OX=135, OY=124, E=2.8, K=Math.sqrt(3)/2;                   /* origen y unidades del dibujo por milímetro */
    var P={a:38,b:42,c:34}, MIN={a:26,b:26,c:24}, MAX={a:46,b:46,c:38};   /* cortes de α con los ejes, en mm, y sus límites */
    var H=[16,44,0], V=[14,0,10];                                  /* la recta r: H en XOY y V en XOZ */
    function q(p){return [OX+E*K*(p[1]-p[0]),OY-E*(p[2]-(p[0]+p[1])/2)];}
    function l(m,n){m=q(m);n=q(n);return linea(m[0],m[1],n[0],n[1]);}
    function en(p){return p[0]/P.a+p[1]/P.b+p[2]/P.c;}             /* 1 si p está en α */
    function entre(m,n){var u=en(m),w=en(n),t=(1-u)/(w-u);return m.map(function(v,i){return v+t*(n[i]-v);});}
    function pon(id,p,dx,dy){var s=q(p);pos($('axi-'+id),s[0],s[1]);if(dx!==undefined)txt($('axi-'+id+'l'),s[0]+dx,s[1]+dy);}
    function dibuja(){
      var O=[0,0,0], A=[P.a,0,0], B=[0,P.b,0], C=[0,0,P.c], V1=[V[0],0,0];
      var M=entre(H,V1), N=[V[0],0,P.c*(1-V[0]/P.a)], I=entre(H,V);
      $('axi-e').setAttribute('d',l(O,[50,0,0])+l(O,[0,50,0])+l(O,[0,0,42]));
      $('axi-p').setAttribute('d',l(A,B)+l(B,C)+l(C,A));
      $('axi-f').setAttribute('d',l(H,V1)+l(V1,N));
      $('axi-s').setAttribute('d',l(M,N));
      $('axi-o').setAttribute('d',l(I,V)); $('axi-v').setAttribute('d',l(H,I));
      pon('m',M); pon('n',N); pon('h',H); pon('w',V); pon('i',I,8,-3);
      pon('a',A,-10,-10); pon('b',B,2,-10); pon('c',C,10,2);
      var r=q([H[0]+.1*(V[0]-H[0]),H[1]*.9,V[2]*.1]), s=q(M.map(function(v,i){return .55*v+.45*I[i];})); txt($('axi-rl'),r[0]+8,r[1]-2); txt($('axi-sl'),s[0]-13,s[1]+6);
      $('axi-t').textContent='I: '+['x','y','z'].map(function(n,i){return n+'\u00a0=\u00a0'+dec(I[i])+'\u00a0mm';}).join(' · ');
    }
    dibuja();
    /* cada punto se mueve por su eje: u es la dirección del eje en el dibujo */
    [['a','A',-K,.5],['b','B',K,.5],['c','C',0,-1]].forEach(function(e){
      function pone(v){P[e[0]]=lim(v,MIN[e[0]],MAX[e[0]]);dibuja();}
      arrastrable(svg,$('axi-'+e[0]),e[1],function(q){pone(((q.x-OX)*e[2]+(q.y-OY)*e[3])/E);},function(dx,dy){pone(P[e[0]]+(dx*e[2]+dy*e[3]>0?1:-1));});
    });
    aviso(svg,'arrastra los puntos A,\u00a0B\u00a0y\u00a0C');
  })();

  /* ---------- Axonometría: sección de un cubo por el plano que pasa por tres puntos ---------- */
  (function(){
    var svg=$('sco'); if(!svg) return;
    var OX=135, OY=119, E=2.6, A=40, K=Math.sqrt(3)/2;             /* vértice O, unidades por milímetro y arista en mm */
    var p=22, c=8, r=6;                                            /* P=(A,p,A), Q=(c,A,A), R=(A,r,0) */
    function q(v){return [OX+E*K*(v[1]-v[0]),OY-E*(v[2]-(v[0]+v[1])/2)];}
    function l(m,n){m=q(m);n=q(n);return linea(m[0],m[1],n[0],n[1]);}
    function largo(m,n){return dec(Math.hypot(m[0]-n[0],m[1]-n[1],m[2]-n[2]));}
    var O=[0,0,0], X=[A,0,0], Y=[0,A,0], Z=[0,0,A], XY=[A,A,0], YZ=[0,A,A], XZ=[A,0,A], V=[A,A,A];
    $('sco-o').setAttribute('d',l(O,X)+l(O,Y)+l(O,Z));
    $('sco-v').setAttribute('d',l(X,XY)+l(XY,Y)+l(Y,YZ)+l(YZ,Z)+l(Z,XZ)+l(XZ,X)+l(XY,V)+l(YZ,V)+l(XZ,V));
    function pon(id,v,dx,dy){var s=q(v);pos($('sco-'+id),s[0],s[1]);if(dx!==undefined)txt($('sco-'+id+'l'),s[0]+dx,s[1]+dy);}
    function dibuja(){
      var P=[A,p,A], Q=[c,A,A], R=[A,r,0], S, T, U=null, vis='', oc='';
      var y=r+A*(A-p)/(A-c);                                       /* donde la paralela a PQ por R corta al eje Y */
      if(r>=A) S=[P,Q,R];
      else if(y>=A){T=[A-(A-r)*(A-c)/(A-p),A,0]; S=[P,Q,T,R];}
      else {T=[0,y,0]; U=[0,A,(A-y)*A/(p-r)]; S=[P,Q,U,T,R];}
      S.forEach(function(m,i){
        var n=S[(i+1)%S.length], ve=[0,1,2].some(function(k){return Math.abs(m[k]-A)<1e-6&&Math.abs(n[k]-A)<1e-6;});
        if(ve) vis+=l(m,n); else oc+=l(m,n);
      });
      $('sco-s').setAttribute('d',vis); $('sco-h').setAttribute('d',oc);
      $('sco-u').style.display=U?'':'none';
      pon('m',T||R); if(U) pon('u',U);
      pon('p',P,4,-10); pon('q',Q,-14,-10); pon('r',R,-16,14);
      $('sco-t').textContent='Sección de '+S.length+' lados · PQ\u00a0=\u00a0'+largo(P,Q)+'\u00a0mm · PR\u00a0=\u00a0'+largo(P,R)+'\u00a0mm';
    }
    dibuja();
    /* P y R se mueven en la dirección del eje Y; Q, en la del eje X */
    arrastrable(svg,$('sco-p'),'P',function(m){var o=q([A,0,A]);p=lim(((m.x-o[0])*K+(m.y-o[1])*.5)/E,4,32);dibuja();},function(dx,dy){p=lim(p+(dx+dy>0?1:-1),4,32);dibuja();});
    arrastrable(svg,$('sco-q'),'Q',function(m){var o=q([0,A,A]);c=lim(((o[0]-m.x)*K+(m.y-o[1])*.5)/E,4,32);dibuja();},function(dx,dy){c=lim(c+(dy-dx>0?1:-1),4,32);dibuja();});
    arrastrable(svg,$('sco-r'),'R',function(m){var o=q([A,0,0]);r=lim(((m.x-o[0])*K+(m.y-o[1])*.5)/E,0,A);if(r>A-1)r=A;dibuja();},function(dx,dy){r=lim(r+(dx+dy>0?1:-1),0,A);dibuja();});
    aviso(svg,'arrastra los puntos P,\u00a0Q\u00a0y\u00a0R');
  })();

  /* ---------- Caballera: se mueve un vértice del cubo y cambian el ángulo del eje Y y el coeficiente ---------- */
  (function(){
    var svg=$('cab'); if(!svg) return;
    var OX=146, OY=122, L=84, G=Math.PI/180;                       /* origen y arista del cubo en el dibujo */
    var a=135, c=.5;                                               /* ángulo XOY en grados y coeficiente */
    function dibuja(){
      var u=[-Math.cos(a*G),Math.sin(a*G)];                        /* dirección del eje Y en pantalla */
      function q(x,y,z){return [OX-L*x+L*c*y*u[0],OY-L*z+L*c*y*u[1]];}
      function l(m,n){return linea(m[0],m[1],n[0],n[1]);}
      var O=q(0,0,0), X=q(1,0,0), Y=q(0,1,0), Z=q(0,0,1), XY=q(1,1,0), XZ=q(1,0,1), YZ=q(0,1,1), V=q(1,1,1), f=[OX+106*u[0],OY+106*u[1]];
      $('cab-e').setAttribute('d',l(X,[OX-106,OY])+l(Z,[OX,OY-108])+l(Y,f));
      $('cab-o').setAttribute('d',l(O,X)+l(O,Y)+l(O,Z));
      $('cab-v').setAttribute('d',l(X,XY)+l(X,XZ)+l(XZ,Z)+l(Z,YZ)+l(XZ,V));
      $('cab-f').setAttribute('d',l(XY,Y)+l(Y,YZ)+l(YZ,V)+l(V,XY));
      pos($('cab-a'),Y[0],Y[1]); txt($('cab-al'),Y[0]+12,Y[1]-6); txt($('cab-yl'),f[0]+6,f[1]+5);
      $('cab-t').textContent='Ángulo XOY\u00a0=\u00a0'+a+'° · Coeficiente\u00a0=\u00a0'+c.toFixed(2).replace('.',',');
    }
    function pon(g,k){a=lim(g,105,165);c=lim(Math.round(k*20)/20,.3,1);dibuja();}
    dibuja();
    arrastrable(svg,$('cab-a'),'A',function(q){
      var x=q.x-OX, y=q.y-OY, g=Math.round(180-Math.atan2(Math.max(y,1),x)/G);
      if(Math.abs(g-135)<3) g=135;                                 /* se ajusta a 135° al pasar cerca */
      pon(g,Math.hypot(x,y)/L);
    },function(dx,dy){pon(a+dx,c+dy*.05);});
  })();

  /* ---------- Militar: A gira la planta y C cambia el coeficiente de las alturas ---------- */
  (function(){
    var svg=$('mil'); if(!svg) return;
    var OX=135, OY=106, L=70, G=Math.PI/180;                       /* origen y arista del cubo en el dibujo */
    var a=30, c=1;                                                 /* giro de la planta en grados y coeficiente de Z */
    function dibuja(){
      var co=Math.cos(a*G), si=Math.sin(a*G);
      function q(x,y,z){return [OX+L*(y*si-x*co),OY+L*(x*si+y*co-c*z)];}
      function l(m,n){return linea(m[0],m[1],n[0],n[1]);}
      var O=q(0,0,0), X=q(1,0,0), Y=q(0,1,0), Z=q(0,0,1), XY=q(1,1,0), XZ=q(1,0,1), YZ=q(0,1,1), V=q(1,1,1), K=q(.5,.5,1), ex=q(1.3,0,0), ey=q(0,1.3,0);
      $('mil-e').setAttribute('d',l(X,ex)+l(Y,ey)+l(Z,[OX,12]));
      $('mil-o').setAttribute('d',l(O,X)+l(O,Y)+l(O,Z));
      $('mil-v').setAttribute('d',l(X,XY)+l(XY,Y)+l(X,XZ)+l(Y,YZ)+l(XY,V));
      $('mil-f').setAttribute('d',l(Z,XZ)+l(XZ,V)+l(V,YZ)+l(YZ,Z));
      pos($('mil-k'),K[0],K[1]); $('mil-k').setAttribute('r',L/2);
      pos($('mil-a'),X[0],X[1]); txt($('mil-al'),X[0]-16,X[1]-6);
      pos($('mil-c'),Z[0],Z[1]); txt($('mil-cl'),Z[0]-18,Z[1]-6);
      txt($('mil-xl'),ex[0]-12,ex[1]+8); txt($('mil-yl'),ey[0]+5,ey[1]+8);
      $('mil-t').textContent='Planta girada '+a+'° · Coeficiente de Z\u00a0=\u00a0'+c.toFixed(2).replace('.',',')+'\nXOY\u00a0=\u00a090° · XOZ\u00a0=\u00a0'+(90+a)+'° · YOZ\u00a0=\u00a0'+(180-a)+'°';
    }
    function gira(g){a=lim(Math.round(g),15,75);[30,45,60].forEach(function(k){if(Math.abs(a-k)<2) a=k;});dibuja();}
    function alto(k){c=lim(Math.round(k*20)/20,.5,1);dibuja();}
    dibuja();
    arrastrable(svg,$('mil-a'),'A',function(q){gira(Math.atan2(q.y-OY,OX-q.x)/G);},function(dx,dy){a=lim(a+(dx+dy>0?1:-1),15,75);dibuja();});
    arrastrable(svg,$('mil-c'),'C',function(q){alto((OY-q.y)/L);},function(dx,dy){alto(c+(dx-dy)*.05);});
  })();

  /* ---------- Caballera: intersección de dos planos ---------- */
  (function(){
    var svg=$('cin'); if(!svg) return;
    var OX=158, OY=110, E=2.5, D=.5*Math.SQRT1_2;                  /* origen, unidades por mm y lo que avanza el eje Y por mm */
    var F=[28,54,26], P=[44,36,16], MIN=[12,22,9], MAX=[48,82,36]; /* cortes con los ejes, en mm: α fijo, β móvil y sus límites */
    function q(p){return [OX-E*p[0]+E*D*p[1],OY-E*p[2]+E*D*p[1]];}
    function l(m,n){m=q(m);n=q(n);return linea(m[0],m[1],n[0],n[1]);}
    function tri(p){var a=[p[0],0,0],b=[0,p[1],0],c=[0,0,p[2]];return l(a,b)+l(b,c)+l(c,a);}
    /* punto en que se cortan las trazas de α y β en la cara de los ejes i, j; null si no está dentro del triedro */
    function cruce(i,j){
      var d=1/(F[i]*P[j])-1/(F[j]*P[i]); if(Math.abs(d)<1e-7) return null;
      var x=(1/P[j]-1/F[j])/d, y=(1/F[i]-1/P[i])/d, r=[0,0,0];
      if(!(x>=0&&y>=0)) return null;
      r[i]=x; r[j]=y; return r;
    }
    function pon(id,p,dx,dy){var s=q(p);pos($('cin-'+id),s[0],s[1]);txt($('cin-'+id+'l'),s[0]+dx,s[1]+dy);}
    $('cin-e').setAttribute('d',l([0,0,0],[53,0,0])+l([0,0,0],[0,92,0])+l([0,0,0],[0,0,40]));
    $('cin-p').setAttribute('d',tri(F));
    function dibuja(){
      $('cin-pb').setAttribute('d',tri(P));
      pon('a',[P[0],0,0],-6,-10); pon('b',[0,P[1],0],11,0); pon('c',[0,0,P[2]],10,1);
      var N=[], Q=[];
      [['h',0,1,'H (cara XOY)',-4,18],['v',0,2,'V (cara XOZ)',-14,-6],['w',1,2,'W (cara YOZ)',9,-4]].forEach(function(e){
        var p=cruce(e[1],e[2]), v=p?'':'none';
        $('cin-'+e[0]).style.display=v; $('cin-'+e[0]+'l').style.display=v;
        if(p){pon(e[0],p,e[4],e[5]); N.push(e[3]); Q.push(p);}
      });
      $('cin-i').setAttribute('d',Q.length>1?l(Q[0],Q[1]):'');
      $('cin-t').textContent=Q.length>1?'Las trazas se cortan en '+N.join(' y en '):'Los planos no se cortan dentro del triedro';
    }
    dibuja();
    /* cada punto se mueve por su eje: u es la dirección del eje en el dibujo y k, lo que avanza por mm */
    [['a','A',0,-1,0,1],['b','B',1,Math.SQRT1_2,Math.SQRT1_2,.5],['c','C',2,0,-1,1]].forEach(function(e){
      function pone(v){P[e[2]]=lim(v,MIN[e[2]],MAX[e[2]]);dibuja();}
      arrastrable(svg,$('cin-'+e[0]),e[1],function(m){pone(((m.x-OX)*e[3]+(m.y-OY)*e[4])/E/e[5]);},function(dx,dy){pone(P[e[2]]+(dx*e[3]+dy*e[4]>0?1:-1));});
    });
    aviso(svg,'arrastra los puntos A,\u00a0B\u00a0y\u00a0C');
  })();

  /* ---------- Caballera: la misma circunferencia en tres caras de un cubo ---------- */
  (function(){
    var svg=$('cel'); if(!svg) return;
    var OX=178, OY=144, E=3.2, D=.5*Math.SQRT1_2, A=40, C=A/2, g=130; /* origen, unidades por mm, avance del eje Y, arista, radio y giro de P */
    function q(p){return [OX-E*p[0]+E*D*p[1],OY-E*p[2]+E*D*p[1]];}
    function l(m,n){m=q(m);n=q(n);return linea(m[0],m[1],n[0],n[1]);}
    /* las tres caras: pasan un punto (u, w) de la cara frontal a su sitio en el cubo */
    var K=[['p',function(u,w){return [u,A,w];}],['q',function(u,w){return [u,A-w,A];}],['s',function(u,w){return [A,A-u,w];}]];
    function en(t){return [C+C*Math.cos(t*Math.PI/180),C+C*Math.sin(t*Math.PI/180)];}
    $('cel-v').setAttribute('d',K.map(function(c){var a=c[1](0,0),b=c[1](A,0),d=c[1](A,A),e=c[1](0,A);return l(a,b)+l(b,d)+l(d,e)+l(e,a);}).join(''));
    $('cel-c').setAttribute('d',K.map(function(c){
      var d='', t, s; for(t=0;t<360;t+=4){s=en(t);s=q(c[1](s[0],s[1]));d+=(t?'L':'M')+f(s[0])+' '+f(s[1]);} return d+'Z';
    }).join(''));
    function dibuja(){
      var e=en(g), r=[], d='';
      K.forEach(function(c){
        var o=c[1](C,C), p=c[1](e[0],e[1]), a=q(o), b=q(p), n=Math.hypot(b[0]-a[0],b[1]-a[1]);
        d+=l(o,p); r.push(n/E); pos($('cel-'+c[0]),b[0],b[1]);
        /* P lleva el rótulo hacia fuera; P′, encima; P″, a la izquierda: así no se pisan */
        if(c[0]==='p') txt($('cel-pl'),b[0]+13*(b[0]-a[0])/n,b[1]+5+13*(b[1]-a[1])/n);
        else txt($('cel-'+c[0]+'l'),b[0]+(c[0]==='q'?2:-19),b[1]+(c[0]==='q'?-8:5));
      });
      $('cel-r').setAttribute('d',d);
      $('cel-t').textContent='El radio mide '+dec(r[0])+' mm en la cara frontal, '+dec(r[1])+' en la superior y '+dec(r[2])+' en la lateral';
    }
    dibuja();
    arrastrable(svg,$('cel-p'),'P',function(m){
      var c=q([C,A,C]); g=Math.atan2(c[1]-m.y,c[0]-m.x)*180/Math.PI; dibuja();
    },function(dx,dy){g+=(dx||dy)>0?3:-3;dibuja();});
    aviso(svg,'arrastra el punto P');
  })();

  /* ---------- Cónica: el mismo cubo desde distintos puntos de vista ---------- */
  (function(){
    var svg=$('con'); if(!svg) return;
    var OX=95, OY=205, E=2, A=30, X0=-15;    /* origen en LT, unidades por mm, arista del cubo y su lado izquierdo */
    var px=22, h=58, d=50;                   /* punto principal, altura del horizonte y distancia, en mm */
    function c(x,y){return [OX+E*x,OY-E*y];}
    function per(p){var t=d/(d+p[1]);return c(px+(p[0]-px)*t,h+(p[2]-h)*t);}  /* p: a lo ancho, detrás del cuadro y altura */
    function l(m,n){return linea(m[0],m[1],n[0],n[1]);}
    var V=[[0,0,0],[1,0,0],[1,0,1],[0,0,1],[0,1,0],[1,1,0],[1,1,1],[0,1,1]].map(function(v){return [X0+A*v[0],A*v[1],A*v[2]];});
    /* aristas que no son de la cara delantera, con las dos caras a las que pertenecen: i izquierda, d derecha, s superior, b inferior, t trasera */
    var R=[[0,4,'ib'],[1,5,'db'],[2,6,'ds'],[3,7,'is'],[4,5,'bt'],[5,6,'dt'],[6,7,'st'],[7,4,'it']];
    function dibuja(){
      var q=V.map(per), P=c(px,h), D=c(px+d,h), vis='', hid='';
      var ve={i:px<X0, d:px>X0+A, s:h>A, b:false, t:false};
      R.forEach(function(e){var s=l(q[e[0]],q[e[1]]); if(ve[e[2].charAt(0)]||ve[e[2].charAt(1)]) vis+=s; else hid+=s;});
      $('con-e').setAttribute('d',linea(4,OY,266,OY)+linea(4,P[1],266,P[1]));
      $('con-r').setAttribute('d',[0,1,2,3].map(function(i){return l(q[i],P);}).join(''));
      $('con-a').setAttribute('d',l(q[0],D));
      $('con-v').setAttribute('d',vis); $('con-o').setAttribute('d',hid);
      $('con-f').setAttribute('d',l(q[0],q[1])+l(q[1],q[2])+l(q[2],q[3])+l(q[3],q[0]));
      pos($('con-p'),P[0],P[1]); pos($('con-d'),D[0],D[1]);
      txt($('con-pl'),P[0]-4,P[1]-10); txt($('con-dl'),D[0]-4,D[1]-10); txt($('con-hl'),4,P[1]-5);
      $('con-t').textContent='Punto de vista a '+num(h)+' mm de altura y a '+num(d)+' mm del cuadro';
    }
    function ponP(x,y){px=lim(x,-32,38); h=lim(y,6,88); d=lim(d,25,82-px); dibuja();}
    function ponD(v){d=lim(v,25,82-px); dibuja();}
    dibuja();
    var a=arrastrable(svg,$('con-p'),'P',function(m){ponP((m.x-OX)/E,(OY-m.y)/E);b();},function(dx,dy){ponP(px+(dx?(dx>0?1:-1):0),h-(dy?(dy>0?1:-1):0));b();});
    var b=arrastrable(svg,$('con-d'),'D',function(m){ponD((m.x-OX)/E-px);},function(dx,dy){ponD(d+((dx||-dy)>0?1:-1));});
    aviso(svg,'arrastra los puntos P\u00a0y\u00a0D');
  })();

  /* ---------- Cónica: intersección de dos planos ---------- */
  (function(){
    var svg=$('coi'); if(!svg) return;
    var OX=128, OY=184, E=2.2, H=36, LQ=60;           /* origen en LT, unidades por mm, altura de LH y distancia de M a Q */
    var AM=-30, AN=-14, AP=.6;                        /* plano α: cortes con LT y con LH, y pendiente */
    var m=30, n=40, g=115;                            /* plano β: cortes con LT y con LH, y ángulo de sus trazas */
    var X0=6, X1=264, Y0=10, Y1=222;                  /* zona de dibujo */
    function c(x,y){return [OX+E*x,OY-E*y];}
    /* recta que pasa por el punto p con la dirección v, recortada a la zona de dibujo */
    function rec(p,v){
      var a=-1e4, b=1e4, k=[[p[0],v[0],X0,X1],[p[1],v[1],Y0,Y1]];
      k.forEach(function(q){if(Math.abs(q[1])<1e-9) return; var s=(q[2]-q[0])/q[1], t=(q[3]-q[0])/q[1]; a=Math.max(a,Math.min(s,t)); b=Math.min(b,Math.max(s,t));});
      return linea(p[0]+a*v[0],p[1]+a*v[1],p[0]+b*v[0],p[1]+b*v[1]);
    }
    function cruce(p,v,q,w){var d=v[0]*w[1]-v[1]*w[0], t=((q[0]-p[0])*w[1]-(q[1]-p[1])*w[0])/d; return [p[0]+t*v[0],p[1]+t*v[1]];}
    function dentro(p){return p[0]>X0+4&&p[0]<X1-4&&p[1]>Y0+4&&p[1]<Y1-4;}
    function pon(id,p,dx,dy,si){
      $('coi-'+id).style.display=$('coi-'+id+'l').style.display=si?'':'none';
      pos($('coi-'+id),p[0],p[1]); txt($('coi-'+id+'l'),p[0]+dx,p[1]+dy);
    }
    $('coi-e').setAttribute('d',linea(X0,OY,X1,OY)+linea(X0,OY-E*H,X1,OY-E*H));
    var ta=c(AM,0), la=c(AN,H), va=[1,-AP];
    $('coi-al').setAttribute('d',rec(ta,va)+rec(la,va));
    function dibuja(){
      var r=g*Math.PI/180, v=[Math.cos(r),-Math.sin(r)], M=c(m,0), N=c(n,H), T=cruce(ta,va,M,v), F=cruce(la,va,N,v), a=dentro(T), b=dentro(F);
      $('coi-be').setAttribute('d',rec(M,v)+rec(N,v));
      $('coi-g').setAttribute('d',linea(M[0],M[1],N[0],N[1]));
      $('coi-i').setAttribute('d',a&&b?linea(T[0],T[1],F[0],F[1]):'');
      pon('m',M,-6,20,true); pon('n',N,8,17,true); pon('q',[M[0]+E*LQ*v[0],M[1]+E*LQ*v[1]],-24,4,true);
      pon('tt',T,-18,3,a); pon('ff',F,-6,-10,b);
      $('coi-t').textContent=a&&b?'La recta de intersección va de T a F':(!a&&!b?'T y F quedan':a?'F queda':'T queda')+' fuera del dibujo';
    }
    dibuja();
    var q=function(){}, s=function(){sm();sn();q();};   /* al mover un punto, los demás van detrás */
    var sm=arrastrable(svg,$('coi-m'),'M',function(p){m=lim((p.x-OX)/E,-12,44);dibuja();s();},function(dx){m=lim(m+(dx>0?1:-1),-12,44);dibuja();s();});
    var sn=arrastrable(svg,$('coi-n'),'N',function(p){n=lim((p.x-OX)/E,-4,54);dibuja();s();},function(dx){n=lim(n+(dx>0?1:-1),-4,54);dibuja();s();});
    q=arrastrable(svg,$('coi-q'),'Q',function(p){
      var M=c(m,0), a=Math.atan2(M[1]-p.y,p.x-M[0])*180/Math.PI; if(a<-90) a+=360; g=lim(a,75,130); dibuja(); s();
    },function(dx,dy){g=lim(g+((dx||dy)>0?-2:2),75,130);dibuja();s();});
    aviso(svg,'arrastra los puntos M,\u00a0N\u00a0y\u00a0Q');
  })();

  /* ---------- Cónica: una fila de postes iguales ---------- */
  (function(){
    var svg=$('cpa'); if(!svg) return;
    var OX=135, OY=206, E=2.4, H=44, DV=60, S=16, N=6;  /* origen bajo P, unidades por mm, altura de LH, distancia al cuadro, separación y número de postes */
    var t=-42, a=24, x=26;                              /* sitio del primer poste en LT, altura de los postes y posición de F en LH, en mm */
    function c(u,v){return [OX+E*u,OY-E*v];}
    function l(m,n){return linea(m[0],m[1],n[0],n[1]);}
    $('cpa-e').setAttribute('d',linea(6,OY,264,OY)+linea(6,OY-E*H,264,OY-E*H));
    var P=c(0,H); pos($('cpa-pp'),P[0],P[1]); txt($('cpa-ppl'),P[0]-16,P[1]-8);
    function dibuja(){
      var F=c(x,H), T=c(t,0), A=c(t,a), g=Math.atan2(DV,Math.abs(x)), d='', k, s;
      for(k=0;k<N;k++){
        s=DV/(DV+k*S*Math.sin(g));                      /* reducción del poste según lo lejos que está del cuadro */
        d+=l(c(x+(t-x)*s,H-H*s),c(x+(t-x)*s,H+(a-H)*s));
      }
      $('cpa-v').setAttribute('d',d); $('cpa-s').setAttribute('d',l(T,F)+l(A,F));
      pos($('cpa-f'),F[0],F[1]); pos($('cpa-g'),T[0],T[1]); pos($('cpa-h'),A[0],A[1]);
      txt($('cpa-fl'),F[0]-4,F[1]-11); txt($('cpa-gl'),T[0]-4,T[1]+20); txt($('cpa-hl'),A[0]-4,A[1]-11);
      $('cpa-t').textContent='La fila forma '+num(g*180/Math.PI)+'° con el cuadro. Los postes miden '+num(a)+' mm';
    }
    dibuja();
    var sh=function(){};
    arrastrable(svg,$('cpa-f'),'F',function(m){x=lim((m.x-OX)/E,-50,50);dibuja();},function(dx){x=lim(x+(dx>0?1:-1),-50,50);dibuja();});
    arrastrable(svg,$('cpa-g'),'T',function(m){t=lim((m.x-OX)/E,-50,50);dibuja();sh();},function(dx){t=lim(t+(dx>0?1:-1),-50,50);dibuja();sh();});
    sh=arrastrable(svg,$('cpa-h'),'A',function(m){a=lim((OY-m.y)/E,12,76);dibuja();},function(dx,dy){a=lim(a+((dx||-dy)>0?1:-1),12,76);dibuja();});
    aviso(svg,'arrastra los puntos F,\u00a0T\u00a0y\u00a0A');
  })();

  /* ---------- Cónica: un cuadrado abatido y su perspectiva ---------- */
  (function(){
    var svg=$('cfp'); if(!svg) return;
    var OX=135, OY=150, E=1.9, H=30, DV=42, RC=15;   /* origen en LT, unidades por mm, altura de LH, distancia al cuadro y radio del cuadrado */
    var x=-26, y=22, g=115;                          /* centro del cuadrado (y, detrás del cuadro) y giro de A, en grados */
    function c(u,v){return [OX+E*u,OY-E*v];}
    function per(p){var s=DV/(DV+p[1]); return c(p[0]*s,H-H*s);}
    function l(m,n){return linea(m[0],m[1],n[0],n[1]);}
    var V=c(0,H+DV);
    $('cfp-e').setAttribute('d',linea(6,OY,264,OY)+linea(6,OY-E*H,264,OY-E*H));
    pos($('cfp-v'),V[0],V[1]); txt($('cfp-vl'),V[0]+8,V[1]+5);
    function dibuja(){
      var q=[0,1,2,3].map(function(k){var a=(g+90*k)*Math.PI/180; return [x+RC*Math.cos(a),y+RC*Math.sin(a)];});
      var b=q.map(function(p){return c(p[0],-p[1]);}), z=q.map(per), C=c(x,-y), r='', u='', w='', k, j;
      for(k=0;k<4;k++){j=(k+1)%4; r+=l(b[k],V); u+=l(b[k],b[j]); w+=l(z[k],z[j]);}
      $('cfp-r').setAttribute('d',r); $('cfp-b').setAttribute('d',u); $('cfp-s').setAttribute('d',w);
      pos($('cfp-c'),C[0],C[1]); txt($('cfp-cl'),C[0]+7,C[1]+4);
      pos($('cfp-a'),b[0][0],b[0][1]); txt($('cfp-al'),b[0][0]+11*(b[0][0]>=C[0]?1:-1)-(b[0][0]>=C[0]?0:20),b[0][1]+6);
      pos($('cfp-z'),z[0][0],z[0][1]); txt($('cfp-zl'),z[0][0]-4,z[0][1]-9);
      var a=((g+45)%90+90)%90; a=Math.min(a,90-a);   /* giro de los lados respecto a LT */
      $('cfp-t').textContent=a<.5?'Dos lados son paralelos a LT y los otros dos fugan en P':'Los lados forman '+num(a)+'° y '+num(90-Math.round(a))+'° con LT';
    }
    function pon(u,v){x=lim(u,-36,36); y=lim(v,16,25); dibuja();}
    dibuja();
    var s=function(){};
    arrastrable(svg,$('cfp-c'),'C',function(m){pon((m.x-OX)/E,(m.y-OY)/E);s();},function(dx,dy){pon(x+dx,y+dy);s();});
    s=arrastrable(svg,$('cfp-a'),'(A)',function(m){g=Math.atan2((m.y-OY)/E-y,(m.x-OX)/E-x)*180/Math.PI; g=Math.round(g); dibuja();},function(dx,dy){g+=(dx||dy)>0?3:-3; dibuja();});
    aviso(svg,'arrastra los puntos C\u00a0y\u00a0(A)');
  })();

  /* ---------- Planos acotados: pendiente e intervalo de una recta ---------- */
  (function(){
    var svg=$('acf'); if(!svg) return;
    var OX=30, OY=124, E=18, PY=164;       /* origen del perfil, unidades por metro y altura de la planta */
    var a=[1,1], b=[9,5];                  /* distancia horizontal y cota de A y de B, en metros */
    function X(u){return OX+E*u;} function Y(z){return OY-E*z;}
    var r='', k; for(k=1;k<6;k++) r+=linea(22,Y(k),262,Y(k)); $('acf-e').setAttribute('d',r);
    function dibuja(){
      var L=b[0]-a[0], H=b[1]-a[1], v='', g='', c, u;
      for(c=0;c<6;c++){
        var t=$('acf-k'+c), q=H?(c-a[1])/H:-1;
        if(q>1e-6&&q<1-1e-6){u=X(a[0]+L*q); v+=linea(u,Y(c),u,PY); g+=linea(u,PY-4,u,PY+4); t.textContent=E*L/Math.abs(H)<11?'':c; txt(t,u-3,PY+17);} else t.textContent='';
      }
      v+=linea(X(a[0]),Y(a[1]),X(a[0]),PY)+linea(X(b[0]),Y(b[1]),X(b[0]),PY);
      $('acf-v').setAttribute('d',v); $('acf-g').setAttribute('d',g);
      $('acf-s').setAttribute('d',linea(X(a[0]),Y(a[1]),X(b[0]),Y(b[1])));
      $('acf-r').setAttribute('d',linea(X(a[0]),PY,X(b[0]),PY));
      [['a',a,-1],['b',b,1]].forEach(function(w){
        var n=w[0], p=w[1], s=w[2], G=n.toUpperCase();
        pos($('acf-'+n),X(p[0]),Y(p[1])); txt($('acf-'+n+'l'),X(p[0])+(s<0?-18:9),Y(p[1])-7);
        pos($('acf-p'+n),X(p[0]),PY); $('acf-p'+n+'l').textContent=G+'('+p[1]+')'; txt($('acf-p'+n+'l'),X(p[0])+(s<0?-26:3),PY-8);
      });
      $('acf-t').textContent=H?'Pendiente '+num(100*Math.abs(H)/L)+' % · intervalo '+dec(L/Math.abs(H))+' m':'Recta horizontal: todos sus puntos tienen la misma cota';
    }
    function pon(p,u,z){p[0]=p===a?lim(u,1,b[0]-2):lim(u,a[0]+2,11); p[1]=Math.round(lim(z,0,5)); p[0]=Math.round(p[0]*2)/2; dibuja();}
    dibuja();
    var s=function(){};
    arrastrable(svg,$('acf-a'),'A',function(m){pon(a,(m.x-OX)/E,(OY-m.y)/E);s();},function(dx,dy){pon(a,a[0]+(dx>0?.5:dx<0?-.5:0),a[1]-(dy>0?1:dy<0?-1:0));s();});
    s=arrastrable(svg,$('acf-b'),'B',function(m){pon(b,(m.x-OX)/E,(OY-m.y)/E);},function(dx,dy){pon(b,b[0]+(dx>0?.5:dx<0?-.5:0),b[1]-(dy>0?1:dy<0?-1:0));});
    aviso(svg,'arrastra los puntos A\u00a0y\u00a0B');
  })();

  /* ---------- Cubierta de planta en L ---------- */
  (function(){
    var svg=$('cub'); if(!svg) return;
    var OX=15, OY=195, E=15, W=16, H=12;   /* esquina inferior izquierda, unidades por metro y medidas de la planta */
    var b=6, a=7;                          /* ancho del cuerpo vertical y del horizontal, en metros */
    function l(p,q){return linea(OX+E*p[0],OY-E*p[1],OX+E*q[0],OY-E*q[1]);}
    function dibuja(){
      var m=Math.min(a,b)/2, h=Math.max(a,b)/2;
      var P=[a/2,a/2], Q=[W-a/2,a/2], S=[b/2,H-b/2], D=[h,h], C=[b-m,a-m];   /* extremos de las cumbreras y nudos del encuentro */
      var c=a>=b?l(D,Q)+l(C,S):l(D,S)+l(C,Q);
      $('cub-o').setAttribute('d',l([0,0],[W,0])+l([W,0],[W,a])+l([W,a],[b,a])+l([b,a],[b,H])+l([b,H],[0,H])+l([0,H],[0,0]));
      $('cub-m').setAttribute('d',l([0,0],D)+l(D,C)+l([W,0],Q)+l([W,a],Q)+l([0,H],S)+l([b,H],S));
      $('cub-h').setAttribute('d',l([b,a],C)); $('cub-c').setAttribute('d',c);
      pos($('cub-e'),OX+E*b,OY-E*a); txt($('cub-el'),OX+E*b+9,OY-E*a-9);
      $('cub-t').textContent=a===b?'Las dos cumbreras están a '+dos(a/4)+' m sobre los aleros':'Cuerpo horizontal: cumbrera a '+dos(a/4)+' m. Cuerpo vertical: a '+dos(b/4)+' m';
    }
    function dos(n){return n.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});}
    function pon(u,v){b=Math.round(lim(u,3,9)*2)/2; a=Math.round(lim(v,3,9)*2)/2; dibuja();}
    dibuja();
    arrastrable(svg,$('cub-e'),'E',function(m){pon((m.x-OX)/E,(OY-m.y)/E);},function(dx,dy){pon(b+(dx>0?.5:dx<0?-.5:0),a-(dy>0?.5:dy<0?-.5:0));});
    aviso(svg,'arrastra el punto E');
  })();

  /* ---------- Perfil de un terreno por la recta AB ---------- */
  (function(){
    var svg=$('ter'); if(!svg) return;
    var OX=15, OY=128, E=2.4, PX=34, PY=218, U=2, V=4.4;   /* plano: origen y escala; perfil: origen y unidades por metro */
    var a=[17.6,18.7], b=[88,31];                          /* A y B, en metros desde la esquina del plano */
    function campana(p,h,x,y,m,n){return h*Math.exp(-Math.pow((p[0]-x)/m,2)/2-Math.pow((p[1]-y)/n,2)/2);}
    function cota(p){return 99+campana(p,14.3,34,26,15,11)+campana(p,8.4,78,25,11,12);}   /* las mismas dos lomas que las curvas dibujadas */
    function Y(z){return PY-V*(z-100);}
    function dibuja(){
      var L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=120, d='', q='', r='', k, i, z0, z, alto=-1e9, x;
      for(k=100;k<=114;k+=2) r+=linea(PX,Y(k),PX+U*L,Y(k));
      for(i=0;i<=n;i++){
        z=cota([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]); alto=Math.max(alto,z);
        d+=(i?' L':'M')+f(PX+U*L*i/n)+' '+f(Y(z));
        if(i) for(k=100;k<=114;k+=2) if((z0-k)*(z-k)<0){
          var t=(i-1+(k-z0)/(z-z0))/n; x=OX+E*(a[0]+(b[0]-a[0])*t); var y=OY-E*(a[1]+(b[1]-a[1])*t);
          q+=linea(x-2.5,y-2.5,x+2.5,y+2.5)+linea(x-2.5,y+2.5,x+2.5,y-2.5)+linea(PX+U*L*t,Y(k)-3,PX+U*L*t,Y(k)+3);
        }
        z0=z;
      }
      $('ter-e').setAttribute('d',r); $('ter-s').setAttribute('d',d); $('ter-q').setAttribute('d',q);
      $('ter-l').setAttribute('d',linea(OX+E*a[0],OY-E*a[1],OX+E*b[0],OY-E*b[1]));
      [['a',a],['b',b]].forEach(function(w){var X=OX+E*w[1][0], Z=OY-E*w[1][1]; pos($('ter-'+w[0]),X,Z); txt($('ter-'+w[0]+'l'),X+(w[1]===(a[0]<b[0]?a:b)?-19:9),Z-7);});
      pos($('ter-pa'),PX,Y(cota(a))); pos($('ter-pb'),PX+U*L,Y(cota(b)));
      $('ter-t').textContent='A está a '+dec(cota(a))+' m, B a '+dec(cota(b))+' m y el punto más alto del perfil, a '+dec(alto)+' m';
    }
    function pon(p,o,u,v){u=lim(u,4,96); v=lim(v,4,46); if(Math.hypot(u-o[0],v-o[1])<14) return; p[0]=u; p[1]=v; dibuja();}
    dibuja();
    arrastrable(svg,$('ter-a'),'A',function(m){pon(a,b,(m.x-OX)/E,(OY-m.y)/E);},function(dx,dy){pon(a,b,a[0]+dx,a[1]-dy);});
    arrastrable(svg,$('ter-b'),'B',function(m){pon(b,a,(m.x-OX)/E,(OY-m.y)/E);},function(dx,dy){pon(b,a,b[0]+dx,b[1]-dy);});
    aviso(svg,'arrastra los puntos A\u00a0y\u00a0B del plano');
  })();

  /* ---------- Circunferencia que pasa por tres puntos ---------- */
  (function(){
    var svg=$('tre'); if(!svg) return;
    var P=[[72,150],[118,52],[214,112]], K=.5;             /* A, B y C; K: milímetros por unidad del dibujo */
    function calcula(q){                                   /* centro y radio, o null si no caben en el dibujo */
      var a=q[0], b=q[1], c=q[2], D=2*(a[0]*(b[1]-c[1])+b[0]*(c[1]-a[1])+c[0]*(a[1]-b[1]));
      if(Math.abs(D)<400) return null;
      var A=a[0]*a[0]+a[1]*a[1], B=b[0]*b[0]+b[1]*b[1], C=c[0]*c[0]+c[1]*c[1];
      var x=(A*(b[1]-c[1])+B*(c[1]-a[1])+C*(a[1]-b[1]))/D, y=(A*(c[0]-b[0])+B*(a[0]-c[0])+C*(b[0]-a[0]))/D, r=Math.hypot(a[0]-x,a[1]-y);
      if(x-r<4||x+r>266||y-r<4||y+r>236) return null;
      for(var i=0;i<3;i++) if(Math.hypot(q[i][0]-q[(i+1)%3][0],q[i][1]-q[(i+1)%3][1])<34) return null;
      return {x:x,y:y,r:r};
    }
    function dibuja(){
      var c=calcula(P), m='';
      pos($('tre-c'),c.x,c.y); $('tre-c').setAttribute('r',f(c.r)); pos($('tre-o'),c.x,c.y);
      [[P[0],P[1],'tre-m1'],[P[1],P[2],'tre-m2']].forEach(function(w){
        var a=w[0], b=w[1], n=[(a[0]+b[0])/2,(a[1]+b[1])/2], L=Math.hypot(b[0]-a[0],b[1]-a[1]), u=[(b[1]-a[1])/L,(a[0]-b[0])/L];
        if((n[0]-c.x)*u[0]+(n[1]-c.y)*u[1]<0) u=[-u[0],-u[1]];
        m+=linea(c.x-14*u[0],c.y-14*u[1],n[0]+14*u[0],n[1]+14*u[1]); pos($(w[2]),n[0],n[1]);
      });
      $('tre-m').setAttribute('d',m);
      $('tre-s').setAttribute('d',linea(P[0][0],P[0][1],P[1][0],P[1][1])+linea(P[1][0],P[1][1],P[2][0],P[2][1]));
      txt($('tre-ol'),c.x-5,c.y+20);
      ['a','b','d'].forEach(function(k,i){                 /* la letra va hacia dentro, para no salirse del dibujo */
        var p=P[i], u=[(c.x-p[0])/c.r,(c.y-p[1])/c.r]; pos($('tre-'+k),p[0],p[1]); txt($('tre-'+k+'l'),p[0]+19*u[0]-5,p[1]+19*u[1]+5);
      });
      $('tre-t').textContent='OA = OB = OC = '+dec(c.r*K)+'\u00a0mm';
    }
    function pon(i,x,y){                                   /* si la posición pedida no cabe, se acerca todo lo que puede */
      [[1,1],[1,0],[0,1]].forEach(function(w){
        var o=P[i].slice(), d=[w[0]*(x-o[0]),w[1]*(y-o[1])], k, q;
        for(k=1;k<=40;k++){q=P.slice(); q[i]=[o[0]+d[0]*k/40,o[1]+d[1]*k/40]; if(!calcula(q)) break; P=q;}
      });
      dibuja();
    }
    dibuja();
    ['a','b','d'].forEach(function(k,i){
      arrastrable(svg,$('tre-'+k),'ABC'[i],function(m){pon(i,m.x,m.y);},function(dx,dy){pon(i,P[i][0]+3*dx,P[i][1]+3*dy);});
    });
    aviso(svg,'arrastra los puntos A, B\u00a0y\u00a0C');
  })();

  /* ---------- Eje radical de dos circunferencias ---------- */
  (function(){
    var svg=$('eje'); if(!svg) return;
    var X0=80, Y=115, R1=44, R2=28, d=115, y=62, K=.5;      /* K: milímetros por unidad del dibujo */
    function tangente(px,py,cx,r,s){                        /* punto de tangencia desde P; s elige el lado */
      var D=Math.hypot(cx-px,Y-py), t=Math.sqrt(D*D-r*r), b=Math.atan2(Y-py,cx-px)+s*Math.asin(r/D);
      return [px+t*Math.cos(b),py+t*Math.sin(b)];
    }
    function dibuja(){
      var cx=X0+d, x=X0+(d*d+R1*R1-R2*R2)/(2*d), p=((x-X0)*(x-X0)+(y-Y)*(y-Y)-R1*R1)*K*K, fuera=p>.5;
      $('eje-c').setAttribute('cx',f(cx)); $('eje-c').setAttribute('cy',Y);
      $('eje-e').setAttribute('d',linea(x,32,x,198));
      pos($('eje-o'),cx,Y); txt($('eje-ol'),cx+7,Y+18);
      pos($('eje-x'),x,y); txt($('eje-xl'),x+10,y<48?y+12:y-4);
      var s=y<Y?1:-1, T=fuera?tangente(x,y,X0,R1,s):[x,y], U=fuera?tangente(x,y,cx,R2,d>R1-R2?-s:s):[x,y];
      $('eje-r').setAttribute('d',fuera?linea(x,y,T[0],T[1])+linea(x,y,U[0],U[1]):'');
      [['pt',T,-16],['pu',U,8]].forEach(function(w){
        $('eje-'+w[0]).style.display=$('eje-'+w[0]+'l').style.display=fuera?'':'none';
        pos($('eje-'+w[0]),w[1][0],w[1][1]); txt($('eje-'+w[0]+'l'),w[1][0]+w[2],w[1][1]+(s>0?-6:16));
      });
      var caso=d>R1+R2+.5?'Exteriores':d>R1+R2-.5?'Tangentes exteriores':d>R1-R2+.5?'Secantes':d>R1-R2-.5?'Tangentes interiores':'Una dentro de la otra';
      $('eje-t').textContent=caso+'. Potencia de X respecto a las dos: '+(p<-.5?'−':'')+num(Math.abs(p))+'\u00a0mm²'+(fuera?'. XT = XU = '+dec(Math.sqrt(p))+'\u00a0mm':'');
    }
    function pon(nd,ny){d=lim(nd,9,150); y=lim(ny,38,192); dibuja();}
    dibuja();
    var so, sx;
    so=arrastrable(svg,$('eje-o'),'O₂',function(m){pon(m.x-X0,y);sx();},function(dx){pon(d+3*dx,y);sx();});
    sx=arrastrable(svg,$('eje-x'),'X',function(m){pon(d,m.y);},function(dx,dy){pon(d,y+3*dy);});
    aviso(svg,'arrastra los puntos O₂\u00a0y\u00a0X');
  })();

  /* ---------- Tangencias: circunferencias por A y B tangentes a una recta ---------- */
  (function(){
    var svg=$('tan'); if(!svg) return;
    var Y=205, a=[135,176], b=[140,146];
    function calcula(p,q){                 /* devuelve M, la distancia MT y las dos soluciones, o null si no caben en el dibujo */
      if(Math.abs(p[1]-q[1])<8) return null;
      var m=p[0]+(Y-p[1])*(q[0]-p[0])/(q[1]-p[1]), ma=Math.hypot(p[0]-m,p[1]-Y), mb=Math.hypot(q[0]-m,q[1]-Y), t=Math.sqrt(ma*mb), s=[];
      for(var i=-1;i<2;i+=2){
        var x=m+i*t, h=Y-p[1], r=((p[0]-x)*(p[0]-x)+h*h)/(2*h);
        if(x<10||x>260||2*r>168||x-r<4||x+r>266) return null;
        s.push([x,r]);
      }
      return {m:m,t:t,ma:ma,mb:mb,s:s};
    }
    function dibuja(){
      var c=calcula(a,b), alto=a[1]<b[1]?a:b;
      $('tan-m').setAttribute('d',linea(c.m,Y,alto[0]+(alto[0]-c.m)*.15,alto[1]-(Y-alto[1])*.15));
      var r='';
      [['1',c.s[0]],['2',c.s[1]]].forEach(function(w){
        var o=$('tan-c'+w[0]), x=w[1][0], q=w[1][1];
        o.setAttribute('cx',f(x)); o.setAttribute('cy',f(Y-q)); o.setAttribute('r',f(q)); r+=linea(x,Y,x,Y-q);
        pos($('tan-t'+w[0]),x,Y); pos($('tan-o'+w[0]),x,Y-q); txt($('tan-t'+w[0]+'l'),x-5,Y+17);
      });
      $('tan-r').setAttribute('d',r);
      pos($('tan-pm'),c.m,Y); txt($('tan-pml'),c.m-6,Y+17);
      var g=a[0]>b[0]?1:-1;
      pos($('tan-a'),a[0],a[1]); txt($('tan-al'),a[0]+(g>0?10:-21),a[1]+5); pos($('tan-b'),b[0],b[1]); txt($('tan-bl'),b[0]+(g>0?-21:10),b[1]+5);
      var K=.5;                            /* milímetros por unidad del dibujo */
      $('tan-t').textContent='MA = '+dec(c.ma*K)+' mm, MB = '+dec(c.mb*K)+' mm, MT = MU = '+dec(c.t*K)+' mm. MA · MB = MT² = '+num(c.t*c.t*K*K)+' mm²';
    }
    function pon(p,o,x,y){
      x=lim(x,40,230); y=lim(y,60,190);
      /* si la posición pedida no cabe, se acerca a ella todo lo que puede: en línea recta y luego en horizontal o en vertical */
      [[1,1],[1,0],[0,1]].forEach(function(w){
        var d=[w[0]*(x-p[0]),w[1]*(y-p[1])], q=[p[0],p[1]], k, n;
        for(k=1;k<=40;k++){n=[q[0]+d[0]*k/40,q[1]+d[1]*k/40]; if(Math.hypot(n[0]-o[0],n[1]-o[1])<18||!calcula(n,o)) break; p[0]=n[0]; p[1]=n[1];}
      });
      dibuja();
    }
    dibuja();
    arrastrable(svg,$('tan-a'),'A',function(m){pon(a,b,m.x,m.y);},function(dx,dy){pon(a,b,a[0]+3*dx,a[1]+3*dy);});
    arrastrable(svg,$('tan-b'),'B',function(m){pon(b,a,m.x,m.y);},function(dx,dy){pon(b,a,b[0]+3*dx,b[1]+3*dy);});
    aviso(svg,'arrastra los puntos A\u00a0y\u00a0B');
  })();

  /* ---------- Enlace de una recta con una circunferencia ---------- */
  (function(){
    var svg=$('enl'); if(!svg) return;
    var OX=6, OY=184, E=2.4, R=14;          /* origen en la recta, unidades por mm y radio de la circunferencia */
    var t=30, o=[78,40];                    /* T, en mm desde la izquierda, y centro O */
    function X(u){return OX+E*u;} function Y(v){return OY-E*v;}
    function dibuja(){
      var dx=o[0]-t, r=(dx*dx+o[1]*o[1]-R*R)/(2*(o[1]+R)), g=Math.atan2(o[1]-r,dx), v=[t+r*Math.cos(g),r+r*Math.sin(g)];
      $('enl-r').setAttribute('d',linea(6,OY,X(t),OY)); $('enl-x').setAttribute('d',linea(X(t),OY,264,OY));
      var c=$('enl-o'); c.setAttribute('cx',f(X(o[0]))); c.setAttribute('cy',f(Y(o[1]))); c.setAttribute('r',f(E*R));
      $('enl-l').setAttribute('d',linea(X(t),OY,X(t),Y(r))+linea(X(t),Y(r),X(o[0]),Y(o[1])));
      $('enl-s').setAttribute('d','M'+f(X(t))+' '+f(OY)+' A'+f(E*r)+' '+f(E*r)+' 0 0 0 '+f(X(v[0]))+' '+f(Y(v[1])));
      pos($('enl-v'),X(v[0]),Y(v[1])); txt($('enl-vl'),X(v[0])-5+17*Math.cos(g+2.36),Y(v[1])+5-17*Math.sin(g+2.36));
      pos($('enl-c'),X(t),Y(r)); txt($('enl-cl'),X(t)-18,Y(r)+4);
      pos($('enl-pt'),X(t),OY); txt($('enl-ptl'),X(t)-5,OY+20);
      pos($('enl-po'),X(o[0]),Y(o[1])); txt($('enl-pol'),X(o[0])+9,Y(o[1])-7);
      $('enl-t').textContent='Radio del arco: '+dec(r)+' mm. CO = '+dec(r)+' + '+R+' = '+dec(r+R)+' mm';
    }
    dibuja();
    var s=arrastrable(svg,$('enl-pt'),'T',function(m){pt((m.x-OX)/E);},function(dx,dy){pt(t+(dx||-dy));});
    function pt(u){t=lim(u,Math.max(9,o[0]-68),o[0]-10); dibuja();}
    function po(u,v){o=[lim(u,Math.max(18,t+10),Math.min(92,t+68)),lim(v,30,58)]; dibuja();}
    arrastrable(svg,$('enl-po'),'O',function(m){po((m.x-OX)/E,(OY-m.y)/E);s();},function(dx,dy){po(o[0]+dx,o[1]-dy);s();});
    aviso(svg,'arrastra los puntos T\u00a0y\u00a0O');
  })();

  /* ---------- Elipse: la suma de distancias a los focos ---------- */
  (function(){
    var svg=$('eli'); if(!svg) return;
    var OX=135, OY=120, E=2.35, A=44;        /* centro, unidades por mm y semieje mayor en mm */
    var c=29, g=1;                          /* semidistancia focal, en mm, y ángulo que sitúa a P */
    function dibuja(){
      var b=Math.sqrt(A*A-c*c), x=A*Math.cos(g), y=b*Math.sin(g), X=OX+E*x, Y=OY-E*y, e=$('eli-e');
      e.setAttribute('rx',f(E*A)); e.setAttribute('ry',f(E*b));
      $('eli-x').setAttribute('d',linea(OX-E*A,OY,OX+E*A,OY)+linea(OX,OY-E*b,OX,OY+E*b));
      $('eli-r').setAttribute('d',linea(OX-E*c,OY,X,Y)+linea(X,Y,OX+E*c,OY));
      pos($('eli-f'),OX+E*c,OY); pos($('eli-g'),OX-E*c,OY); pos($('eli-p'),X,Y);
      var s=y>0?18:-9; txt($('eli-fl'),OX+E*c-4,OY+s); txt($('eli-gl'),OX-E*c-6,OY+s);
      var n=Math.hypot(x,y); txt($('eli-pl'),X-5+15*x/n,Y+5-14*y/n);
      var p=Math.round(10*Math.hypot(x-c,y))/10;
      $('eli-t').textContent='PF + PF\u2032 = '+dec(p)+' + '+dec(2*A-p)+' = '+dec(2*A)+' mm';
    }
    dibuja();
    var sp=arrastrable(svg,$('eli-p'),'P',function(m){g=Math.atan2((OY-m.y)/Math.sqrt(A*A-c*c),(m.x-OX)/A); dibuja();},function(dx,dy){g-=(dx-dy)*.03; dibuja();});
    function pf(v){c=lim(v,8,36); dibuja(); sp();}
    arrastrable(svg,$('eli-f'),'F',function(m){pf((m.x-OX)/E);},function(dx,dy){pf(c+(dx||-dy));});
  })();

  /* ---------- Elipse: dos diámetros conjugados; se mueve N ---------- */
  (function(){
    var svg=$('cnj'); if(!svg) return;
    var OX=135, OY=110, E=2.3, A=44, B=27, g=.55;           /* centro, unidades por mm, semiejes en mm y posición de N */
    function dibuja(){
      var n={x:A*Math.cos(g),y:B*Math.sin(g)}, r={x:-A*Math.sin(g),y:B*Math.cos(g)}, d='', L=Math.hypot(r.x,r.y);
      function q(i,j){return [OX+E*(i*n.x+j*r.x),OY-E*(i*n.y+j*r.y)];}
      function seg(p,s){return linea(p[0],p[1],s[0],s[1]);}
      $('cnj-d').setAttribute('d',seg(q(-1,0),q(1,0))+seg(q(0,-1),q(0,1)));
      var k=24/L; $('cnj-t').setAttribute('d',seg(q(1,-k),q(1,k))+seg(q(-1,-k),q(-1,k)));
      [.6,-.6].forEach(function(i){d+=seg(q(i,-.8),q(i,.8));}); $('cnj-c').setAttribute('d',d);
      function pon(id,i,j,l){
        var p=q(i,j); pos($(id),p[0],p[1]); if(!l) return;
        var vx=p[0]-OX, vy=p[1]-OY, h=Math.hypot(vx,vy); txt($(id+'l'),p[0]-5+15*vx/h,p[1]+5+14*vy/h);
      }
      pon('cnj-g',.6,0); pon('cnj-h',-.6,0); pon('cnj-m',-1,0,1); pon('cnj-n',1,0,1); pon('cnj-r',0,1,1); pon('cnj-s',0,-1,1);
      var N=Math.hypot(n.x,n.y), w=Math.acos(Math.min(1,Math.abs(n.x*r.x+n.y*r.y)/N/L))*180/Math.PI;
      $('cnj-lee').textContent='MN = '+dec(2*N)+' \u00b7 RS = '+dec(2*L)+' mm \u00b7 '+(w>89.5?'son los ejes':'ángulo = '+Math.round(w)+'°');
    }
    function gira(v){var c=Math.round(v/(Math.PI/2))*Math.PI/2; g=Math.abs(v-c)<.05?c:v; dibuja();}
    dibuja();
    arrastrable(svg,$('cnj-n'),'N',function(m){gira(Math.atan2((OY-m.y)/B,(m.x-OX)/A));},function(dx,dy){g-=(dx-dy)*.06; dibuja();});
  })();

  /* ---------- Hipérbola: la diferencia de distancias a los focos ---------- */
  (function(){
    var svg=$('hip'); if(!svg) return;
    var OX=135, OY=120, E=2.2, A=20, H=48, L=57;   /* centro, unidades por mm, semieje real y límites del dibujo en mm */
    var c=30, y=26, k=1;                    /* semidistancia focal, altura de P y rama en la que está (1 o -1) */
    function dibuja(){
      var b=Math.sqrt(c*c-A*A), t=Math.min(H,b*Math.sqrt(L*L/A/A-1)), d='', i, s, v;
      y=lim(y,-t,t);
      function X(v){return A*Math.sqrt(1+v*v/b/b);}
      for(s=-1;s<2;s+=2) for(i=0;i<=40;i++){v=-t+t*i/20; d+=(i?'L':'M')+f(OX+E*s*X(v))+' '+f(OY-E*v);}
      $('hip-c').setAttribute('d',d);
      var q=Math.min(H,L*b/A), w=q*A/b;
      $('hip-a').setAttribute('d',linea(OX-E*w,OY-E*q,OX+E*w,OY+E*q)+linea(OX-E*w,OY+E*q,OX+E*w,OY-E*q));
      $('hip-x').setAttribute('d',linea(OX-E*L,OY,OX+E*L,OY));
      var x=k*X(y), PX=OX+E*x, PY=OY-E*y;
      $('hip-r').setAttribute('d',linea(OX-E*c,OY,PX,PY)+linea(PX,PY,OX+E*c,OY));
      pos($('hip-f'),OX+E*c,OY); pos($('hip-g'),OX-E*c,OY); pos($('hip-p'),PX,PY);
      s=y>0?18:-9; txt($('hip-fl'),OX+E*c-4,OY+s); txt($('hip-gl'),OX-E*c-6,OY+s);
      if(Math.abs(x)>49) txt($('hip-pl'),PX-5-k*14,PY+(y>0?-3:13)); else txt($('hip-pl'),PX-5+k*15,PY+(Math.abs(y)<7?(y>0?-8:18):5));
      var p=Math.round(10*Math.hypot(x-k*c,y))/10;
      $('hip-t').textContent=(k>0?'PF\u2032 \u2212 PF':'PF \u2212 PF\u2032')+' = '+dec(p+2*A)+' \u2212 '+dec(p)+' = '+dec(2*A)+' mm';
    }
    dibuja();
    var sp=arrastrable(svg,$('hip-p'),'P',function(m){k=m.x<OX?-1:1; y=(OY-m.y)/E; dibuja();},function(dx,dy){if(dx) k=dx; y-=dy; dibuja();});
    function pf(v){c=lim(v,25,42); dibuja(); sp();}
    arrastrable(svg,$('hip-f'),'F',function(m){pf((m.x-OX)/E);},function(dx,dy){pf(c+(dx||-dy));});
  })();

  /* ---------- Parábola: misma distancia al foco y a la directriz ---------- */
  (function(){
    var svg=$('par'); if(!svg) return;
    var OX=40, OY=120, E=2.4, H=42, L=92;   /* directriz, eje, unidades por mm y límites del dibujo en mm */
    var p=24, y=28;                         /* distancia del foco a la directriz y altura de P, en mm */
    function dibuja(){
      var t=Math.min(H,Math.sqrt(2*p*(L-p/2))), d='', i, v;
      y=lim(y,-t,t);
      function X(v){return p/2+v*v/2/p;}      /* distancia a la directriz */
      for(i=0;i<=48;i++){v=-t+t*i/24; d+=(i?'L':'M')+f(OX+E*X(v))+' '+f(OY-E*v);}
      $('par-c').setAttribute('d',d); $('par-x').setAttribute('d',linea(OX-14,OY,264,OY));
      var PX=OX+E*X(y), PY=OY-E*y, FX=OX+E*p, VX=OX+E*p/2;
      $('par-r').setAttribute('d',linea(OX,PY,PX,PY)+linea(PX,PY,FX,OY));
      pos($('par-f'),FX,OY); pos($('par-v'),VX,OY); pos($('par-d'),OX,PY); pos($('par-p'),PX,PY);
      var s=y>0?19:-10; txt($('par-fl'),FX-3,OY+s); txt($('par-vl'),VX-14,OY+s);
      txt($('par-dl'),OX-19,PY+(Math.abs(PY-14)<16?12:5)); txt($('par-pl'),PX-5,PY+(y>0?-9:19));
      $('par-t').textContent='PF = PD = '+dec(X(y))+' mm';
    }
    dibuja();
    var sp=arrastrable(svg,$('par-p'),'P',function(m){y=(OY-m.y)/E; dibuja();},function(dx,dy){y-=dy||-dx; dibuja();});
    function pf(v){p=lim(v,16,48); dibuja(); sp();}
    arrastrable(svg,$('par-f'),'F',function(m){pf((m.x-OX)/E);},function(dx,dy){pf(p+(dx||-dy));});
  })();

  /* ---------- Homología: triángulo homólogo y rectas límite ---------- */
  (function(){
    var svg=$('hol'); if(!svg) return;
    var OX=135, OY=134, E=2.36, H=50;       /* origen en el eje, unidades por mm y altura del centro O */
    var l=34, a=[-18,6], b=[4,14], c=[20,5];  /* altura de la recta límite L y vértices, en mm */
    function X(u){return OX+E*u;} function Y(v){return OY-E*v;}
    function hom(p){var k=l/(l-p[1]); return [p[0]*k,H+(p[1]-H)*k];}
    function tri(p,q,r){return 'M'+[p,q,r].map(function(z){return f(X(z[0]))+' '+f(Y(z[1]));}).join(' L')+' Z';}
    function dibuja(){
      var A=hom(a), B=hom(b), C=hom(c), x='';
      $('hol-u').setAttribute('d',tri(a,b,c)); $('hol-h').setAttribute('d',tri(A,B,C));
      $('hol-r').setAttribute('d',[A,B,C].map(function(z){return linea(OX,Y(H),X(z[0]),Y(z[1]));}).join(''));
      [[a,b,A,B],[b,c,B,C],[a,c,A,C]].forEach(function(w){      /* prolonga cada lado y su homólogo hasta el eje */
        if(Math.abs(w[0][1]-w[1][1])<.3) return;
        var m=w[0][0]-w[0][1]*(w[1][0]-w[0][0])/(w[1][1]-w[0][1]); if(Math.abs(m)>50) return;
        var p=w[0][1]<w[1][1]?w[0]:w[1], q=w[0][1]<w[1][1]?w[2]:w[3];
        x+=linea(X(p[0]),Y(p[1]),X(m),OY)+linea(X(q[0]),Y(q[1]),X(m),OY);
      });
      $('hol-x').setAttribute('d',x);
      $('hol-l').setAttribute('d',linea(8,Y(l),250,Y(l))+linea(8,Y(H-l),250,Y(H-l)));
      txt($('hol-ll'),255,Y(l)+5); txt($('hol-ml'),253,Y(H-l)+5);
      [['a',a,-17,-3],['b',b,-3,-9],['c',c,8,-3],['a2',A,-20,12],['b2',B,-3,20],['c2',C,8,12]].forEach(function(w){
        pos($('hol-'+w[0]),X(w[1][0]),Y(w[1][1])); txt($('hol-'+w[0]+'l'),X(w[1][0])+w[2],Y(w[1][1])+w[3]);
      });
      $('hol-t').textContent='De O a L: '+dec(H-l)+' mm. De e a L\u2032: '+dec(H-l)+' mm';
    }
    dibuja();
    var s2, s1=arrastrable(svg,$('hol-a'),'A',function(m){pa((m.x-OX)/E,(OY-m.y)/E);},function(dx,dy){pa(a[0]+dx,a[1]-dy);});
    function pa(u,v){a=[lim(u,-24,-4),lim(v,3,14)]; dibuja(); s2();}
    function pl(v){l=lim(v,30,43); dibuja();}
    s2=arrastrable(svg,$('hol-a2'),'A\u2032',function(m){
      var u=(m.x-OX)/E, v=(OY-m.y)/E-H, n=(u*a[0]+v*(a[1]-H))/(a[0]*a[0]+(a[1]-H)*(a[1]-H));   /* OA'/OA sobre la recta OA */
      pl(n>1.02?n*a[1]/(n-1):43);
    },function(dx,dy){pl(l-(dy||-dx)*.5);});
  })();

  /* ---------- Homotecia: razón positiva y negativa ---------- */
  (function(){
    var svg=$('htc'); if(!svg) return;
    var E=2.4, o=[96,140], k=1.7;           /* unidades por mm, centro y razón */
    var T=[['a',[136,92]],['b',[168,122]],['c',[132,132]]];
    function hom(p){return [o[0]+k*(p[0]-o[0]),o[1]+k*(p[1]-o[1])];}
    function topes(){                       /* razones con las que toda la figura cabe en el dibujo */
      var a=-9, b=9;
      T.forEach(function(w){[[0,23,250],[1,18,220]].forEach(function(z){
        var d=w[1][z[0]]-o[z[0]]; if(Math.abs(d)<1) return;
        var p=(z[1]-o[z[0]])/d, q=(z[2]-o[z[0]])/d; a=Math.max(a,Math.min(p,q)); b=Math.min(b,Math.max(p,q));
      });});
      return [a,b];
    }
    function dibuja(){
      var t=topes(), r='', P=[], Q=[]; k=lim(k,t[0],t[1]);
      if(Math.abs(k+1)<.03) k=-1;
      if(Math.abs(k)<.4) k=k<0?-.4:.4;
      T.forEach(function(w){
        var q=hom(w[1]), n=Math.hypot(w[1][0]-o[0],w[1][1]-o[1]), i=w[0], g=(T[0][1][0]+T[1][1][0]+T[2][1][0])/3, h=(T[0][1][1]+T[1][1][1]+T[2][1][1])/3;
        var u=[w[1][0]-g,w[1][1]-h], m=Math.hypot(u[0],u[1]); u=[u[0]/m,u[1]/m];
        P.push(f(w[1][0])+' '+f(w[1][1])); Q.push(f(q[0])+' '+f(q[1]));
        r+=k>0?linea(o[0],o[1],k>1?q[0]:w[1][0],k>1?q[1]:w[1][1]):linea(q[0],q[1],w[1][0],w[1][1]);
        pos($('htc-'+i),w[1][0],w[1][1]); txt($('htc-'+i+'l'),w[1][0]-5+13*u[0],w[1][1]+5+13*u[1]);
        var s=k<0?-1:1; pos($('htc-'+i+'2'),q[0],q[1]); txt($('htc-'+i+'2l'),q[0]-6+15*s*u[0],q[1]+5+15*s*u[1]);
      });
      $('htc-p').setAttribute('d','M'+P.join(' L')+' Z'); $('htc-q').setAttribute('d','M'+Q.join(' L')+' Z'); $('htc-r').setAttribute('d',r);
      pos($('htc-o'),o[0],o[1]); txt($('htc-ol'),o[0]+3,o[1]+20);
      var A=T[0][1], d=Math.hypot(A[0]-o[0],A[1]-o[1])/E, z=k.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2}).replace('-','\u2212');
      $('htc-t').textContent='k = '+z+(Math.abs(k+1)<.005?' (simetría central)':'')+'. OA = '+dec(d)+' mm. OA\u2032 = '+dec(d*Math.abs(k))+' mm';
    }
    dibuja();
    var s2, s1=arrastrable(svg,$('htc-o'),'O',function(m){po(m.x,m.y);},function(dx,dy){po(o[0]+2*dx,o[1]+2*dy);});
    function po(x,y){o=[lim(x,96,116),lim(y,118,150)]; dibuja(); s2();}
    s2=arrastrable(svg,$('htc-a2'),'A\u2032',function(m){
      var u=T[0][1][0]-o[0], v=T[0][1][1]-o[1]; k=((m.x-o[0])*u+(m.y-o[1])*v)/(u*u+v*v);
      if(Math.abs(k+1)<.06) k=-1;
      dibuja();
    },function(dx,dy){k+=(dx||-dy)*.05; if(Math.abs(k)<.4) k=(dx||-dy)>0?.4:-.4; dibuja();});
  })();

  /* ---------- Proyectividad: la razón doble se conserva ---------- */
  (function(){
    var svg=$('prv'); if(!svg) return;
    var E=2.4, h=98, o=[134,26], xd=180;   /* unidades por mm, altura de r, centro V y punto D */
    var A=100, B=121, C=148, S=[[14,216],[258,146]];   /* A, B y C en r; extremos de s */
    function enS(x){                        /* corte del rayo que sale de V y pasa por el punto x de r con la recta s */
      var u=[x-o[0],h-o[1]], v=[S[1][0]-S[0][0],S[1][1]-S[0][1]], w=[S[0][0]-o[0],S[0][1]-o[1]];
      var t=(w[0]*v[1]-w[1]*v[0])/(u[0]*v[1]-u[1]*v[0]); return [o[0]+t*u[0],o[1]+t*u[1]];
    }
    function n2(v){return v.toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});}
    function dibuja(){
      var r='', q=[], p=[A,B,C,xd];
      p.forEach(function(x,i){
        var k='abcd'[i], z=enS(x); q.push(z[0]); r+=linea(o[0],o[1],z[0],z[1]);
        pos($('prv-'+k),x,h); txt($('prv-'+k+'l'),x<o[0]?x-15:x+6,h-7);
        pos($('prv-'+k+'2'),z[0],z[1]); txt($('prv-'+k+'2l'),z[0]-4,z[1]+19);
      });
      $('prv-v').setAttribute('d',r); $('prv-r').setAttribute('d',linea(30,h,240,h)); $('prv-s').setAttribute('d',linea(S[0][0],S[0][1],S[1][0],S[1][1]));
      pos($('prv-o'),o[0],o[1]); txt($('prv-ol'),o[0]+10,o[1]-4); txt($('prv-ml'),244,h+4); txt($('prv-nl'),254,137);
      function simple(v){return (v[2]-v[0])/(v[2]-v[1]);}
      function doble(v){return simple(v)/((v[3]-v[0])/(v[3]-v[1]));}
      $('prv-t').textContent='Razón doble: '+n2(doble(p))+' en r y '+n2(doble(q))+' en s. Razón simple AC / BC: '+n2(simple(p))+' en r y '+n2(simple(q))+' en s';
    }
    dibuja();
    arrastrable(svg,$('prv-o'),'V',function(m){pv(m.x,m.y);},function(dx,dy){pv(o[0]+2*dx,o[1]+2*dy);});
    function pv(x,y){o=[lim(x,118,148),lim(y,20,30)]; dibuja();}
    arrastrable(svg,$('prv-d'),'D',function(m){xd=lim(m.x,170,188); dibuja();},function(dx,dy){xd=lim(xd+2*(dx||-dy),170,188); dibuja();});
  })();

  /* ---------- Media proporcional: teorema de la altura ---------- */
  (function(){
    var svg=$('mep'); if(!svg) return;
    var E=2.4, a=33, b=237, y=178, R=(b-a)/2, h=112;   /* unidades por mm, extremos del diámetro, su altura, radio y punto H */
    function dibuja(){
      var m=(a+b)/2, c=y-Math.sqrt((h-a)*(b-h));
      $('mep-arc').setAttribute('d','M'+a+' '+y+' A'+R+' '+R+' 0 0 1 '+b+' '+y);
      $('mep-l').setAttribute('d',linea(a,y,h,c)+linea(h,c,b,y)); $('mep-dia').setAttribute('d',linea(a,y,b,y)); $('mep-s').setAttribute('d',linea(h,y,h,c));
      pos($('mep-a'),a,y); pos($('mep-b'),b,y); pos($('mep-c'),h,c); pos($('mep-h'),h,y);
      txt($('mep-al'),a-5,y+21); txt($('mep-bl'),b-4,y+21); txt($('mep-hl'),h-5,y+24); txt($('mep-cl'),h+(h-m)/R*14-5,c-9);
      var p=(h-a)/E, q=(b-h)/E;
      $('mep-t').textContent='AH = '+dec(p)+' mm. HB = '+dec(q)+' mm. CH = '+dec(Math.sqrt(p*q))+' mm. AH \u00b7 HB = CH\u00b2 = '+Math.round(p*q)+' mm\u00b2';
    }
    function mueve(x){h=lim(x,a+18,b-18); dibuja();}
    dibuja();
    arrastrable(svg,$('mep-h'),'H',function(m){mueve(m.x);},function(dx,dy){mueve(h+2*(dx||-dy));});
  })();

  /* ---------- Triángulo de escalas ---------- */
  (function(){
    var svg=$('tue'); if(!svg) return;
    var x0=22, L=220, y0=24, H=180, i=4;    /* vértice O, base de 10 cm (220 unidades), altura y escala inicial */
    var V=[[.2,'1:5'],[.25,'1:4'],[.3,'3:10'],[.4,'2:5'],[.5,'1:2'],[.6,'3:5'],[.7,'7:10'],[.75,'3:4'],[.8,'4:5'],[.9,'9:10'],[1,'1:1']];
    var r='', b=linea(x0,y0,x0,y0+H)+linea(x0,y0+H,x0+L,y0+H), n;
    for(n=1;n<11;n++){r+=linea(x0,y0,x0+n*L/10,y0+H); b+=linea(x0+n*L/10,y0+H-4,x0+n*L/10,y0+H+4);}
    $('tue-r').setAttribute('d',r); $('tue-b').setAttribute('d',b);
    pos($('tue-o'),x0,y0); txt($('tue-ol'),x0+9,y0-3); txt($('tue-al'),x0-3,y0+H+20); txt($('tue-bl'),x0+L-26,y0+H+20);
    function dibuja(){
      var k=V[i][0], y=y0+k*H, d=linea(x0,y,x0+k*L,y);
      for(var j=0;j<11;j++) d+=linea(x0+j*k*L/10,y-4,x0+j*k*L/10,y+4);
      $('tue-s').setAttribute('d',d); pos($('tue-p'),x0+k*L,y); txt($('tue-pl'),x0+k*L+11,y-7);
      $('tue-t').textContent='E '+V[i][1]+'. 10 cm reales se dibujan con '+Math.round(100*k)+' mm';
    }
    dibuja();
    arrastrable(svg,$('tue-p'),'P',function(m){
      var k=((m.x-x0)*L+(m.y-y0)*H)/(L*L+H*H);   /* escala más cercana a la posición del dedo o del ratón */
      V.forEach(function(v,j){if(Math.abs(v[0]-k)<Math.abs(V[i][0]-k)) i=j;}); dibuja();
    },function(dx,dy){i=lim(i+(dx||dy),0,V.length-1); dibuja();});
  })();

  /* ---------- Triángulos equivalentes: misma base y misma altura ---------- */
  (function(){
    var svg=$('eqt'); if(!svg) return;
    var E=2.4, A=[87,186], B=[183,186], C=[112,66], x=198;   /* unidades por mm, triángulo dado y posición de C prima */
    $('eqt-x').setAttribute('d',linea(18,C[1],252,C[1])); $('eqt-n').setAttribute('d','M'+A.join(' ')+' L'+B.join(' ')+' L'+C.join(' ')+' Z');
    pos($('eqt-a'),A[0],A[1]); pos($('eqt-b'),B[0],B[1]); pos($('eqt-c'),C[0],C[1]);
    txt($('eqt-al'),A[0]-6,A[1]+21); txt($('eqt-bl'),B[0]-4,B[1]+21); txt($('eqt-cl'),C[0]-5,C[1]-10);
    function dibuja(){
      $('eqt-s').setAttribute('d','M'+A.join(' ')+' L'+x+' '+C[1]+' L'+B.join(' '));
      $('eqt-h').setAttribute('d',linea(x,C[1],x,A[1])+(x>B[0]?linea(B[0],B[1],x+6,A[1]):x<A[0]?linea(A[0],A[1],x-6,A[1]):''));
      pos($('eqt-d'),x,C[1]); var cerca=Math.abs(x-C[0])<26; txt($('eqt-dl'),x-5,cerca?C[1]+26:C[1]-13);
      var b=B[0]-A[0], h=A[1]-C[1], p=b+Math.hypot(x-A[0],h)+Math.hypot(x-B[0],h);
      $('eqt-t').textContent='Área = '+dec(b/E)+' \u00b7 '+dec(h/E)+' / 2 = '+Math.round(b*h/2/E/E)+' mm\u00b2. Perímetro = '+dec(p/E)+' mm';
    }
    function mueve(v){x=lim(v,28,242); dibuja();}
    dibuja();
    arrastrable(svg,$('eqt-d'),'C\u2032',function(m){mueve(m.x);},function(dx,dy){mueve(x+2*(dx||-dy));});
  })();

  /* ---------- Puntos notables del triángulo y recta de Euler ---------- */
  (function(){
    var svg=$('pno'); if(!svg) return;
    var E=2.4, A=[36,204], B=[228,204], C=[92,58];   /* unidades por mm y vértices */
    pos($('pno-a'),A[0],A[1]); pos($('pno-b'),B[0],B[1]); txt($('pno-al'),A[0]-6,A[1]+20); txt($('pno-bl'),B[0]-4,B[1]+20);
    function dibuja(){
      var m=(A[0]+B[0])/2, y0=A[1], h=y0-C[1], w=m-A[0], x=C[0]-m;
      var o=[m,y0-(x*x+h*h-w*w)/(2*h)], g=[(A[0]+B[0]+C[0])/3,(2*y0+C[1])/3], q=[C[0],y0-(w*w-x*x)/h];   /* circuncentro, baricentro y ortocentro */
      var L=Math.hypot(q[0]-o[0],q[1]-o[1]), u=[(q[0]-o[0])/L,(q[1]-o[1])/L];
      $('pno-n').setAttribute('d','M'+A.join(' ')+' L'+B.join(' ')+' L'+C.join(' ')+' Z');
      $('pno-x').setAttribute('d',linea(m,Math.max(y0,o[1]),m,Math.min(o[1],y0)-14)+linea(C[0],C[1],m,y0)+linea(C[0],Math.min(C[1],q[1]),C[0],y0));
      $('pno-e').setAttribute('d',linea(o[0]-5*u[0],o[1]-5*u[1],q[0]+5*u[0],q[1]+5*u[1]));
      pos($('pno-c'),C[0],C[1]); var junto=Math.abs(q[1]-C[1])<26; txt($('pno-cl'),C[0]+((x<0)!==junto?-20:12),C[1]-6);   /* si H queda junto a C, los rótulos van a lados distintos */
      var s=x<0?1:-1;
      pos($('pno-o'),o[0],o[1]); txt($('pno-ol'),o[0]+(s>0?8:-19),o[1]+4);
      pos($('pno-g'),g[0],g[1]); txt($('pno-gl'),g[0]+(s>0?4:-14),g[1]-9);
      pos($('pno-h'),q[0],q[1]); txt($('pno-hl'),q[0]+(s>0?-19:8),q[1]+5);
      var a=Math.hypot(g[0]-o[0],g[1]-o[1])/E;
      $('pno-t').textContent='OG = '+dec(a)+' mm. GH = '+dec(2*a)+' mm';
    }
    function mueve(x,y){
      var m=(A[0]+B[0])/2; x=lim(x,56,208); if(Math.abs(x-m)<22) x=x<m?m-22:m+22;   /* sin llegar al isósceles, donde las tres líneas coinciden */
      C=[x,lim(y,40,126)]; dibuja();
    }
    dibuja();
    arrastrable(svg,$('pno-c'),'C',function(p){mueve(p.x,p.y);},function(dx,dy){
      var m=(A[0]+B[0])/2, x=C[0]+3*dx; if(Math.abs(x-m)<22&&dx) x=m+22*dx;
      mueve(x,C[1]+3*dy);
    });
  })();

  /* ---------- Cuadrilátero inscriptible: ángulos opuestos ---------- */
  (function(){
    var svg=$('cui'); if(!svg) return;
    var O=[135,124], R=84, g=122, q=R;      /* centro y radio de la circunferencia; ángulo y distancia de D al centro */
    function P(a,r){a=a*Math.PI/180; return [O[0]+r*Math.cos(a),O[1]-r*Math.sin(a)];}
    var A=P(214,R), B=P(326,R), C=P(48,R);
    $('cui-x').setAttribute('d','M'+(O[0]-R)+' '+O[1]+' a'+R+' '+R+' 0 1 0 '+2*R+' 0 a'+R+' '+R+' 0 1 0 '+(-2*R)+' 0');
    $('cui-n').setAttribute('d','M'+A.join(' ')+' L'+B.join(' ')+' L'+C.join(' '));
    [['a',A],['b',B],['c',C]].forEach(function(w){pos($('cui-'+w[0]),w[1][0],w[1][1]);});
    txt($('cui-al'),A[0]-18,A[1]+13); txt($('cui-bl'),B[0]+8,B[1]+13); txt($('cui-cl'),C[0]+8,C[1]-5);
    function ang(v,m,n){                    /* ángulo de vértice v y su marca */
      var a=Math.atan2(m[1]-v[1],m[0]-v[0]), b=Math.atan2(n[1]-v[1],n[0]-v[0]), d=b-a;
      while(d>Math.PI) d-=2*Math.PI; while(d<-Math.PI) d+=2*Math.PI;
      return [Math.abs(d)*180/Math.PI,'M'+f(v[0]+18*Math.cos(a))+' '+f(v[1]+18*Math.sin(a))+' A18 18 0 0 '+(d>0?1:0)+' '+f(v[0]+18*Math.cos(b))+' '+f(v[1]+18*Math.sin(b))];
    }
    function dibuja(){
      var D=P(g,q), b=ang(B,A,C), d=ang(D,A,C), en=q===R;
      $('cui-s').setAttribute('d','M'+C.join(' ')+' L'+D.join(' ')+' L'+A.join(' ')); $('cui-m').setAttribute('d',b[1]+' '+d[1]);
      var l=P(g,q+19); pos($('cui-d'),D[0],D[1]); txt($('cui-dl'),l[0]-5,l[1]+5);
      $('cui-t').textContent='B = '+dec(b[0])+'\u00b0. D = '+dec(d[0])+'\u00b0. B + D = '+(en?'180':dec(b[0]+d[0]))+'\u00b0. D est\u00e1 '+(en?'en la circunferencia':q>R?'fuera':'dentro');
    }
    function mueve(a,r){g=lim(a,84,178); q=lim(r,52,104); if(Math.abs(q-R)<5) q=R; dibuja();}
    dibuja();
    arrastrable(svg,$('cui-d'),'D',function(m){
      var a=Math.atan2(O[1]-m.y,m.x-O[0])*180/Math.PI; if(a<-90) a+=360; mueve(a,Math.hypot(m.x-O[0],m.y-O[1]));
    },function(dx,dy){mueve(g-3*dx,q-6*dy);});   /* flechas: izquierda y derecha giran D; arriba y abajo lo alejan o acercan */
  })();

  /* ---------- Polígonos estrellados: número de puntos y paso ---------- */
  (function(){
    var svg=$('est'); if(!svg) return;
    var O=[135,122], R=92, n=7, i=3, bs=$('est-b').querySelectorAll('button'), sigue;   /* centro, radio, puntos y punto elegido */
    var G={3:'tri\u00e1ngulos',4:'cuadrados',5:'pent\u00e1gonos',6:'hex\u00e1gonos'};
    function V(j,r){var a=2*Math.PI*j/n-Math.PI/2; return [O[0]+(r||R)*Math.cos(a),O[1]+(r||R)*Math.sin(a)];}
    function mcd(a,b){return b?mcd(b,a%b):a;}
    function vuelta(j,p){                   /* trazo cerrado que empieza en el punto j */
      var d='M'+V(j).map(f).join(' '), k=(j+p)%n; while(k!==j){d+=' L'+V(k).map(f).join(' '); k=(k+p)%n;} return d+' Z';
    }
    $('est-c').setAttribute('d','M'+(O[0]-R)+' '+O[1]+' a'+R+' '+R+' 0 1 0 '+2*R+' 0 a'+R+' '+R+' 0 1 0 '+(-2*R)+' 0');
    function dibuja(){
      var p=Math.min(i,n-i), m=mcd(n,p), t='', g='', j, v, l;
      for(j=1;j<m;j++) t+=vuelta(j,p);
      for(j=0;j<n;j++){v=V(j); l=V(j,R+15); g+='<circle class="t-pto" r="2.4" cx="'+f(v[0])+'" cy="'+f(v[1])+'"/><text class="t-p t-halo" text-anchor="middle" x="'+f(l[0])+'" y="'+f(l[1]+5)+'">'+(j+1)+'</text>';}
      $('est-s').setAttribute('d',vuelta(0,p)); $('est-n').setAttribute('d',t); $('est-g').innerHTML=g;
      v=V(i); pos($('est-p'),v[0],v[1]);
      $('est-t').textContent=n+' puntos, paso '+p+'. '+(p===1?'Pol\u00edgono convexo de '+n+' lados':m===1?'Estrella de '+n+' puntas':n/m===5&&p/m===2?'Dos estrellas de 5 puntas superpuestas':'Salen '+m+' '+G[n/m]+', no una estrella');
    }
    function elige(j){j=lim(j,1,n-1); if(2*j===n) j+=j>i?1:-1; i=j; dibuja();}   /* el diámetro no vale como paso */
    [].forEach.call(bs,function(b){b.addEventListener('click',function(){
      n=+b.textContent; i=n===6||n===5?2:3; [].forEach.call(bs,function(c){c.setAttribute('aria-pressed',c===b?'true':'false');}); dibuja(); sigue();
    });});
    dibuja();
    sigue=arrastrable(svg,$('est-p'),'rojo',function(m){
      var a=(Math.atan2(m.y-O[1],m.x-O[0])+Math.PI/2)*n/(2*Math.PI); elige(Math.round((a+n)%n));
    },function(dx,dy){elige(i+(dx||dy));});
    aviso(svg,'elige los puntos y arrastra el rojo');
  })();

  /* ---------- Óvalo dados los dos ejes: C cambia el eje menor ---------- */
  (function(){
    var svg=$('ovl'); if(!svg) return;
    var O=[135,120], a=95, b=56, K=40/a;    /* centro, semiejes en el dibujo y milímetros por unidad */
    function arco(p,q,r){return 'M'+p.map(f).join(' ')+' A'+f(r)+' '+f(r)+' 0 0 1 '+q.map(f).join(' ')+' ';}
    function dibuja(){
      var c=Math.hypot(a,b), k=(c-a+b)/2, r=k*c/a, R=(a-b+k)*c/b, h=R-b, m=a-r;   /* k: mitad de AF */
      function T(x,y){var u=R/(R-r); return [O[0]+x*m*u,O[1]+y*(h-h*u)];}      /* punto de unión, en la recta de los centros */
      var t=[T(-1,1),T(1,1),T(1,-1),T(-1,-1)], P=[O[0],O[1]+h], Q=[O[0],O[1]-h], x='', g='';
      [P,P,Q,Q].forEach(function(p,i){x+=linea(p[0],p[1],t[i][0],t[i][1]);});
      t.concat([[O[0]-m,O[1]],[O[0]+m,O[1]],P,Q,[O[0]-a,O[1]],[O[0]+a,O[1]],[O[0],O[1]+b]]).forEach(function(p){g+='<circle class="t-pto" r="2.4" cx="'+f(p[0])+'" cy="'+f(p[1])+'"/>';});
      $('ovl-e').setAttribute('d',linea(O[0]-a,O[1],O[0]+a,O[1],O[0],O[1]-b,O[0],O[1]+b)); $('ovl-x').setAttribute('d',x); $('ovl-g').innerHTML=g;
      $('ovl-s').setAttribute('d',arco(t[0],t[1],R)+arco(t[1],t[2],r)+arco(t[2],t[3],R)+arco(t[3],t[0],r));
      pos($('ovl-c'),O[0],O[1]-b);
      txt($('ovl-al'),O[0]-a-16,O[1]+5); txt($('ovl-bl'),O[0]+a+7,O[1]+5); txt($('ovl-cl'),O[0]+8,O[1]-b-7); txt($('ovl-dl'),O[0]+8,O[1]+b+16);
      txt($('ovl-ml'),O[0]-m-6,O[1]+18); txt($('ovl-nl'),O[0]+m-4,O[1]+18); txt($('ovl-pl'),O[0]-18,O[1]+h+5); txt($('ovl-ql'),O[0]-18,O[1]-h+5);
      $('ovl-t').textContent='CD = '+dec(2*b*K)+' mm. Radios: '+dec(r*K)+' y '+dec(R*K)+' mm';
    }
    function mueve(v){b=lim(v,52,78); dibuja();}
    dibuja();
    arrastrable(svg,$('ovl-c'),'C',function(m){mueve(O[1]-m.y);},function(dx,dy){mueve(b-2*dy);});
    aviso(svg,'arrastra C para cambiar el eje menor');
  })();

  /* ---------- Curvas cíclicas: la ruleta rueda sobre una recta o una circunferencia ---------- */
  (function(){
    var svg=$('cic'); if(!svg) return;
    var V=2*Math.PI, modo=0, t=3.6, sigue, bs=$('cic-e').querySelectorAll('button');   /* curva elegida y ángulo girado */
    var M=[{r:26,x:53.3,y:150,fin:V},{r:21,R:63,s:1,fin:3*V},{r:25,R:100,s:-1,fin:4*V}], O=[135,120];
    function e(c,r,a){return [c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)];}
    function C(u){var m=M[modo]; return modo?e(O,m.R+m.s*m.r,u*m.r/m.R-V/4):[m.x+m.r*u,m.y-m.r];}
    function Q(u){var m=M[modo]; return modo?e(O,m.R,u*m.r/m.R-V/4):[m.x+m.r*u,m.y];}   /* punto de contacto */
    function B(u,g){                        /* punto de la ruleta que está a un ángulo g del contacto */
      var m=M[modo], a=modo?u*m.r/m.R-V/4+(m.s>0?V/2:0):V/4; return e(C(u),m.r,a+(m.s<0?-g:g));
    }
    function traza(h,a,b){var d='',n=Math.max(2,Math.ceil(Math.abs(b-a)/.08)),i; for(i=0;i<=n;i++) d+=(i?'L':'M')+h(a+(b-a)*i/n).map(f).join(' ')+' '; return d;}
    function P(u){return B(u,u);}
    function dibuja(){
      var m=M[modo], g=t-V*Math.floor(Math.max(0,t-1e-6)/V), c=C(t), q=Q(t), p=P(t), k=function(x){return B(t,x);};
      $('cic-b').setAttribute('d',modo?traza(Q,0,m.fin):linea(8,m.y,262,m.y));
      $('cic-r').setAttribute('d',traza(k,0,V)); $('cic-s').setAttribute('d',traza(P,0,t)); $('cic-n').setAttribute('d',traza(P,t,m.fin));
      $('cic-m').setAttribute('d',traza(Q,t-g,t)+traza(k,0,g));
      pos($('cic-c'),c[0],c[1]); pos($('cic-q'),q[0],q[1]); pos($('cic-p'),p[0],p[1]);
      var w=[(p[0]-c[0])/m.r,(p[1]-c[1])/m.r]; txt($('cic-pl'),p[0]+13*w[0]-5,p[1]+13*w[1]+5); txt($('cic-cl'),c[0]-13*w[0]-5,c[1]-13*w[1]+5);
      $('cic-t').textContent='Los dos arcos gruesos miden '+dec(g*10)+' mm';
    }
    function mueve(u){t=lim(u,0,M[modo].fin); dibuja();}
    [].forEach.call(bs,function(b,i){b.addEventListener('click',function(){
      modo=i; t=[3.6,8.6,8.2][i]; [].forEach.call(bs,function(c){c.setAttribute('aria-pressed',c===b?'true':'false');}); dibuja(); sigue();
    });});
    dibuja();
    sigue=arrastrable(svg,$('cic-c'),'C',function(q){
      var m=M[modo]; if(!modo){mueve((q.x-m.x)/m.r);return;}
      var a=Math.atan2(q.y-O[1],q.x-O[0])+V/4-t*m.r/m.R; a-=V*Math.round(a/V); mueve(t+a*m.R/m.r);   /* por el camino corto, sin saltos */
    },function(dx,dy){mueve(t+.15*(dx||dy));});
    aviso(svg,'elige la curva y arrastra el centro C');
  })();

  /* ---------- Vistas: un hueco en una esquina, y sus aristas vistas u ocultas ---------- */
  (function(){
    var svg=$('vis'); if(!svg) return;
    var W=60, D=40, H=40, z=20, K=1.75, X=14, Y=92, G=16, a=25, b=18, izq=true, del=true, sigue;   /* medidas en mm; z: altura del suelo del hueco */
    var bs=$('vis-b').querySelectorAll('button');
    function al(x,h){return [X+K*x,Y-K*h];}
    function pl(x,y){return [X+K*x,Y+G+K*y];}
    function pe(y,h){return [X+K*W+G+K*y,Y-K*h];}
    function is(x,y,h){return [146+1.2*.866*(x+y),190-1.2*((x-y)/2+h)];}
    function une(P,cerrada){return 'M'+P.map(function(p){return p.map(f).join(' ');}).join(' L')+(cerrada?' Z':'')+' ';}
    function dibuja(){
      var x=izq?a:W-a, y=del?D-b:b, x0=izq?0:W, y0=del?D:0, v='', o='', g='', q;
      v+=une([al(0,0),al(W,0),al(W,H),al(0,H)],1)+une([pl(0,0),pl(W,0),pl(W,D),pl(0,D)],1)+une([pe(0,0),pe(D,0),pe(D,H),pe(0,H)],1);
      v+=une([pl(x,y0),pl(x,y),pl(x0,y)]);
      q=une([al(x,H),al(x,z),al(x0,z)]); if(del) v+=q; else o+=q;
      q=une([pe(y,H),pe(y,z),pe(y0,z)]); if(izq) v+=q; else o+=q;
      /* perspectiva: primero las caras del hueco y encima las de fuera, que las tapan si están delante */
      function cara(P){g+='<path class="t-out" style="fill:var(--card,#fffef9)" d="'+une(P,1)+'"/>';}
      cara([is(x0,y0,z),is(x,y0,z),is(x,y,z),is(x0,y,z)]);
      if(del) cara([is(x0,y,z),is(x,y,z),is(x,y,H),is(x0,y,H)]);
      if(izq) cara([is(x,y0,z),is(x,y,z),is(x,y,H),is(x,y0,H)]);
      cara(!del?[is(0,D,0),is(W,D,0),is(W,D,H),is(0,D,H)]:izq?[is(0,D,0),is(W,D,0),is(W,D,H),is(x,D,H),is(x,D,z),is(0,D,z)]:[is(0,D,0),is(W,D,0),is(W,D,z),is(x,D,z),is(x,D,H),is(0,D,H)]);
      cara(!izq?[is(0,0,0),is(0,D,0),is(0,D,H),is(0,0,H)]:del?[is(0,0,0),is(0,D,0),is(0,D,z),is(0,y,z),is(0,y,H),is(0,0,H)]:[is(0,0,0),is(0,D,0),is(0,D,H),is(0,y,H),is(0,y,z),is(0,0,z)]);
      cara([is(W-x0,y0,H),is(x,y0,H),is(x,y,H),is(x0,y,H),is(x0,D-y0,H),is(W-x0,D-y0,H)]);
      $('vis-v').setAttribute('d',v); $('vis-o').setAttribute('d',o); $('vis-i').innerHTML=g;
      [[al(x,z),'1'],[pe(y,z),'2'],[is(x,y,H),'3'],[pl(x,y),'p']].forEach(function(w){pos($('vis-'+w[1]),w[0][0],w[0][1]);});
      $('vis-t').textContent='Aristas del hueco. Alzado: '+(del?'vistas':'ocultas')+'. Perfil: '+(izq?'vistas':'ocultas');
    }
    function mueve(x,y){a=lim(izq?x:W-x,10,50); b=lim(del?D-y:y,10,30); dibuja();}
    [].forEach.call(bs,function(w,i){w.addEventListener('click',function(){
      izq=i%2===0; del=i<2; [].forEach.call(bs,function(c){c.setAttribute('aria-pressed',c===w?'true':'false');}); dibuja(); sigue();
    });});
    dibuja();
    sigue=arrastrable(svg,$('vis-p'),'rojo',function(m){mueve((m.x-X)/K,(m.y-Y-G)/K);},function(dx,dy){mueve((izq?a:W-a)+2*dx,(del?D-b:b)+2*dy);});
    aviso(svg,'elige la esquina y arrastra el punto rojo');
  })();

  /* ---------- Perspectivas de una pieza: las tres medidas de un vértice sobre los ejes ---------- */
  (function(){
    var svg=$('psp'); if(!svg) return;
    /* por perspectiva: ejes (ancho, fondo, alto), aristas vistas y vértices vistos, en decenas de milímetro de la pieza */
    var D=[{e:[[0.707,0.408],[0.707,-0.408],[0,0.816]],a:[[0,0,0,0,0,2],[0,0,0,0,3,0],[0,0,2,0,2,2],[0,0,2,1,0,2],[0,2,1,0,2,2],[0,2,1,0,3,1],[0,2,1,5,2,1],[0,2,2,3,2,2],[0,3,0,0,3,1],[0,3,0,1,3,0],[0,3,1,1,3,1],[1,0,2,1,1,2],[1,1,2,3,1,2],[1,3,0,1,3,1],[1,3,0,1,4,0],[1,3,1,1,4,1],[1,4,0,1,4,1],[1,4,0,5,4,0],[1,4,1,5,4,1],[3,0,1,3,0,3],[3,0,3,3,2,3],[3,0,3,5,0,3],[3,1,2,3,2,2],[3,2,2,3,2,3],[3,2,3,5,2,3],[5,0,3,5,2,3],[5,2,1,5,2,3],[5,2,1,5,4,1],[5,4,0,5,4,1]],v:[[0,0,0],[0,0,2],[0,2,1],[0,2,2],[0,3,0],[0,3,1],[1,0,2],[1,1,2],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[3,0,3],[3,1,2],[3,2,2],[3,2,3],[5,0,3],[5,2,1],[5,2,3],[5,4,0],[5,4,1]]},{e:[[0.993,0.122],[0.372,-0.335],[0,1]],a:[[0,0,0,0,0,2],[0,0,0,0,3,0],[0,0,2,0,2,2],[0,0,2,1,0,2],[0,2,1,0,2,2],[0,2,1,0,3,1],[0,2,1,5,2,1],[0,2,2,3,2,2],[0,3,0,0,3,1],[0,3,0,1,3,0],[0,3,1,1,3,1],[1,0,2,1,1,2],[1,1,2,3,1,2],[1,3,0,1,3,1],[1,3,0,1,4,0],[1,3,1,1,4,1],[1,4,0,1,4,1],[1,4,0,5,4,0],[1,4,1,5,4,1],[3,0,1.62,3,0,3],[3,0,3,3,2,3],[3,0,3,5,0,3],[3,1,2,3,2,2],[3,2,2,3,2,3],[3,2,3,5,2,3],[5,0,3,5,2,3],[5,2,1,5,2,3],[5,2,1,5,4,1],[5,4,0,5,4,1]],v:[[0,0,0],[0,0,2],[0,2,1],[0,2,2],[0,3,0],[0,3,1],[1,0,2],[1,1,2],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[3,0,3],[3,1,2],[3,2,2],[3,2,3],[5,0,3],[5,2,1],[5,2,3],[5,4,0],[5,4,1]]},{e:[[1,0],[0.354,-0.354],[0,1]],a:[[0,0,0,0,0,2],[0,0,0,0,3,0],[0,0,2,0,2,2],[0,0,2,1,0,2],[0,2,1,0,2,2],[0,2,1,0,3,1],[0,2,1,5,2,1],[0,2,2,3,2,2],[0,3,0,0,3,1],[0,3,0,1,3,0],[0,3,1,1,3,1],[1,0,2,1,1,2],[1,1,2,3,1,2],[1,3,0,1,3,1],[1,3,0,1,4,0],[1,3,1,1,4,1],[1,4,0,1,4,1],[1,4,0,5,4,0],[1,4,1,5,4,1],[3,0,1.646,3,0,3],[3,0,3,3,2,3],[3,0,3,5,0,3],[3,1,2,3,2,2],[3,2,2,3,2,3],[3,2,3,5,2,3],[5,0,3,5,2,3],[5,2,1,5,2,3],[5,2,1,5,4,1],[5,4,0,5,4,1]],v:[[0,0,0],[0,0,2],[0,2,1],[0,2,2],[0,3,0],[0,3,1],[1,0,2],[1,1,2],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[3,0,3],[3,1,2],[3,2,2],[3,2,3],[5,0,3],[5,2,1],[5,2,3],[5,4,0],[5,4,1]]},{e:[[0.906,0.198],[0.423,-0.425],[0,0.883]],a:[[0,0,0,0,0,2],[0,0,0,0,3,0],[0,0,2,0,2,2],[0,0,2,1,0,2],[0,2,1,0,2,2],[0,2,1,0,3,1],[0,2,1,5,2,1],[0,2,2,3,2,2],[0,3,0,0,3,1],[0,3,0,1,3,0],[0,3,1,1,3,1],[1,0,2,1,1,2],[1,1,2,3,1,2],[1,3,0,1,3,1],[1,3,0,1,4,0],[1,3,1,1,4,1],[1,4,0,1,4,1],[1,4,0,5,4,0],[1,4,1,5,4,1],[3,0,1.413,3,0,3],[3,0,3,3,2,3],[3,0,3,5,0,3],[3,1,2,3,2,2],[3,2,2,3,2,3],[3,2,3,5,2,3],[5,0,3,5,2,3],[5,2,1,5,2,3],[5,2,1,5,4,1],[5,4,0,5,4,1]],v:[[0,0,0],[0,0,2],[0,2,1],[0,2,2],[0,3,0],[0,3,1],[1,0,2],[1,1,2],[1,3,0],[1,3,1],[1,4,0],[1,4,1],[3,0,3],[3,1,2],[3,2,2],[3,2,3],[5,0,3],[5,2,1],[5,2,3],[5,4,0],[5,4,1]]}];
    var K=[['0,82','0,82','0,82'],['1','0,5','1'],['1','0,5','1'],['0,93','0,60','0,88']], F=4, S=30, modo=0, p=[5,4,1], A, sigue;
    var bs=$('psp-b').querySelectorAll('button');
    function pr(x,y,z){var e=D[modo].e; return [x*e[0][0]+y*e[1][0]+z*e[2][0],x*e[0][1]+y*e[1][1]+z*e[2][1]];}
    function P(x,y,z){var q=pr(x,y,z); return [A[0]+S*q[0],A[1]-S*q[1]];}
    function centra(){                      /* coloca la pieza en el centro del dibujo */
      var a=1e9,b=-1e9,c=1e9,d=-1e9; D[modo].v.forEach(function(v){var q=pr(v[0],v[1],v[2]); a=Math.min(a,q[0]); b=Math.max(b,q[0]); c=Math.min(c,q[1]); d=Math.max(d,q[1]);});
      A=[135-S*(a+b)/2,118+S*(c+d)/2];
    }
    function dibuja(){
      var o=P(0,F,0), x=P(p[0],F,0), y=P(p[0],p[1],0), z=P(p[0],p[1],p[2]), t='';
      D[modo].a.forEach(function(v){var m=P(v[0],v[1],v[2]), n=P(v[3],v[4],v[5]); t+=linea(m[0],m[1],n[0],n[1]);});
      $('psp-v').setAttribute('d',t); $('psp-m').setAttribute('d','M'+[o,x,y,z].map(function(q){return q.map(f).join(' ');}).join(' L'));
      pos($('psp-o'),o[0],o[1]); pos($('psp-p'),z[0],z[1]);
      $('psp-t').textContent=[['Ancho',p[0]],['Fondo',F-p[1]],['Alto',p[2]]].map(function(w,i){return w[0]+'\u00a0'+10*w[1]+'\u00a0\u00d7\u00a0'+K[modo][i];}).join(' \u00b7 ');
    }
    function cerca(x,y,no){                 /* vértice visto más próximo */
      var m=1e9,r=p; D[modo].v.forEach(function(v){var q=P(v[0],v[1],v[2]), d=Math.hypot(q[0]-x,q[1]-y); if(d<m&&!(no&&no(q))){m=d;r=v;}}); return r;
    }
    [].forEach.call(bs,function(w,i){w.addEventListener('click',function(){
      modo=i; [].forEach.call(bs,function(c){c.setAttribute('aria-pressed',c===w?'true':'false');}); centra(); var q=P(p[0],p[1],p[2]); p=cerca(q[0],q[1]); dibuja(); sigue();
    });});
    centra(); dibuja();
    sigue=arrastrable(svg,$('psp-p'),'rojo',function(m){p=cerca(m.x,m.y); dibuja();},function(dx,dy){
      var q=P(p[0],p[1],p[2]); p=cerca(q[0]+22*dx,q[1]+22*dy,function(u){return (u[0]-q[0])*dx+(u[1]-q[1])*dy<2;}); dibuja();   /* flechas: al vértice siguiente en esa dirección */
    });
    aviso(svg,'elige la perspectiva y arrastra el punto rojo');
  })();

  /* ---------- Formatos y escalas: qué medida real cabe en un A3 ---------- */
  (function(){
    var svg=$('fmt'); if(!svg) return;
    var K=.6, X=9, Y=26, x0=40, y0=30, w=240, h=150, n=50;   /* px por mm de papel, esquina de la hoja, esquina del dibujo y sus medidas en mm */
    var bs=$('fmt-b').querySelectorAll('button');
    function caja(x,y,a,b){return 'M'+f(X+K*x)+' '+f(Y+K*y)+' h'+f(K*a)+' v'+f(K*b)+' h'+f(-K*a)+' Z ';}
    $('fmt-h').setAttribute('d',caja(0,0,420,297)); $('fmt-m').setAttribute('d',caja(20,10,390,277)+caja(230,247,180,40));
    function real(v){return n<10?num(v*n):(v*n/1000).toLocaleString('es-ES',{maximumFractionDigits:2});}
    function dibuja(){
      $('fmt-s').setAttribute('d',caja(x0,y0,w,h)); pos($('fmt-p'),X+K*(x0+w),Y+K*(y0+h));
      txt($('fmt-e'),X+K*(x0+w/2),Y+K*(y0+h/2)+5); $('fmt-e').textContent='E 1:'+n;
      $('fmt-t').textContent='Papel: '+w+' \u00d7 '+h+' mm. Realidad: '+real(w)+' \u00d7 '+real(h)+(n<10?' mm':' m');
    }
    function mueve(a,b){w=5*Math.round(lim(a,60,370)/5); h=5*Math.round(lim(b,40,215)/5); dibuja();}
    [].forEach.call(bs,function(b){b.addEventListener('click',function(){
      n=+b.textContent.slice(2); [].forEach.call(bs,function(c){c.setAttribute('aria-pressed',c===b?'true':'false');}); dibuja();
    });});
    dibuja();
    arrastrable(svg,$('fmt-p'),'rojo',function(m){mueve((m.x-X)/K-x0,(m.y-Y)/K-y0);},function(dx,dy){mueve(w+5*dx,h+5*dy);});
    aviso(svg,'elige la escala y arrastra la esquina roja');
  })();
})();
