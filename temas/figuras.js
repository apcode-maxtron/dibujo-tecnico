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
})();
