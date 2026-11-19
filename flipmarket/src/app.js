(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap;
  var anim = !!G && !reduce;
  function $(id){ return document.getElementById(id); }
  function cop(n){ return 'COP ' + Math.round(n).toLocaleString('es-CO'); }
  function num(s){ var n = parseInt(String(s).replace(/[^0-9]/g,''),10); return isNaN(n) ? 0 : n; }

  /* Aviso flotante */
  var tt;
  function toast(msg){ var t = $('toast'); $('toast-t').textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function(){ t.classList.remove('on'); }, 2600); }

  /* Ilustración de fachada, sin fotos: edificio o casa con ventanas, según una semilla */
  function art(seed, kind){
    var r = function(){ seed = (seed*9301+49297)%233280; return seed/233280; };
    var sky = ['#e9c98f','#d9a774','#b8c7c9','#c9b9a6','#e2b49a','#a9bfb0'][seed%6];
    var wall = ['#7a5a3a','#5c4a3e','#8d6b4f','#4d5a52','#6e4f3d','#857160'][(seed+2)%6];
    var s = '<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sk'+seed+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+sky+'"/><stop offset="1" stop-color="#f3ead9"/></linearGradient></defs><rect width="320" height="180" fill="url(#sk'+seed+')"/>';
    s += '<path d="M0 140 L60 96 L110 124 L170 84 L230 120 L320 92 V180 H0Z" fill="#6f7f73" opacity=".35"/>';
    if(kind === 'casa'){
      s += '<rect x="70" y="88" width="180" height="78" fill="'+wall+'"/><path d="M58 92 L160 40 L262 92Z" fill="#3b2a20"/>';
      for(var i=0;i<3;i++){ s += '<rect x="'+(88+i*56)+'" y="104" width="34" height="26" rx="2" fill="#f4e3c1" opacity="'+(0.55+r()*0.4).toFixed(2)+'"/>'; }
      s += '<rect x="146" y="136" width="28" height="30" fill="#2a1d15"/>';
    } else {
      var x = 92, w = 136, floors = 5 + Math.floor(r()*3);
      s += '<rect x="'+x+'" y="'+(170-floors*20-12)+'" width="'+w+'" height="'+(floors*20+12)+'" fill="'+wall+'"/>';
      s += '<rect x="'+(x-6)+'" y="'+(170-floors*20-18)+'" width="'+(w+12)+'" height="8" fill="#2f241c"/>';
      for(var f=0; f<floors; f++){ for(var c=0;c<4;c++){ s += '<rect x="'+(x+12+c*31)+'" y="'+(170-floors*20+f*20-4)+'" width="20" height="12" rx="1.5" fill="#f4e3c1" opacity="'+(0.3+r()*0.65).toFixed(2)+'"/>'; } }
      s += '<rect x="'+(x-58)+'" y="118" width="46" height="52" fill="#5f5246" opacity=".8"/><rect x="'+(x+w+14)+'" y="104" width="52" height="66" fill="#544a40" opacity=".8"/>';
    }
    s += '<rect y="166" width="320" height="14" fill="#3a3129"/></svg>';
    return s;
  }

  /* Fotos de ejemplo de Unsplash (licencia libre). Si una no carga, queda la ilustración de respaldo. */
  function ph(id, w, seed, kind){
    return '<img src="https://images.unsplash.com/'+id+'?auto=format&fit=crop&w='+w+'&q=70" alt="" loading="lazy" decoding="async" onerror="this.style.display=\'none\'"><span class="fb">'+art(seed||1, kind||'apto')+'</span>';
  }

  /* Precios editables (los mueve el panel de administración) */
  var cfg = {ct:25000, iva:19};
  function totals(){ var iva = Math.round(cfg.ct*cfg.iva/100); return {sub:cfg.ct, iva:iva, tot:cfg.ct+iva}; }

  /* ===== Comprador ===== */
  var P = [
    {c:'flip',k:'apto',t:'Apartamento · Chapinero Alto',p:420,m:72,h:3,b:2,q:1,roi:18,s:11,ph:'photo-1785970841472-ac4d3a690c13'},
    {c:'flip',k:'casa',t:'Casa · Teusaquillo',p:690,m:180,h:4,b:3,q:2,roi:22,s:23,ph:'photo-1728817603061-5d7af73f6c05'},
    {c:'flip',k:'apto',t:'Apartamento · Cedritos',p:365,m:64,h:2,b:2,q:1,roi:15,s:37,ph:'photo-1761253467093-af291f940e95'},
    {c:'flip',k:'apto',t:'Apartamento · La Soledad',p:310,m:58,h:2,b:1,q:0,roi:20,s:41,ph:'photo-1664246197582-77c466324d75'},
    {c:'rent',k:'apto',t:'Apartamento · Usaquén',p:395,m:60,h:2,b:2,q:1,s:53,ph:'photo-1665249934445-1de680641f50'},
    {c:'rent',k:'apto',t:'Apartaestudio · Chapinero Central',p:235,m:38,h:1,b:1,q:0,s:67,ph:'photo-1630699294897-723e02620662'},
    {c:'rent',k:'apto',t:'Apartamento · Suba Pinar',p:280,m:62,h:3,b:2,q:1,s:71,ph:'photo-1758448511320-05d7d28f4298'},
    {c:'rent',k:'casa',t:'Casa · Modelia',p:540,m:140,h:4,b:3,q:2,s:83,ph:'photo-1629964642991-4838222984e0'}
  ];
  var bs = {cat:'flip', range:'', open:{}, cur:null};
  var feed = $('b-feed'), screen = $('buyer');
  function renderFeed(){
    if(!feed) return;
    feed.textContent = '';
    var lo = 0, hi = 1e9; if(bs.range){ var a = bs.range.split('-'); lo = +a[0]; hi = +a[1]; }
    var list = P.filter(function(x){ return x.c === bs.cat && x.p >= lo && x.p < hi; });
    var n = document.createElement('p'); n.className = 'feed-n';
    n.textContent = list.length + (list.length === 1 ? ' inmueble' : ' inmuebles') + ' en Bogotá';
    feed.appendChild(n);
    list.forEach(function(x){
      var i = P.indexOf(x);
      var card = document.createElement('article'); card.className = 'card';
      var img = document.createElement('div'); img.className = 'card-img'; img.innerHTML = ph(x.ph, 720, x.s, x.k);
      var tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = x.c === 'flip' ? 'Flipping' : 'Renta'; img.appendChild(tag);
      if(x.roi){ var roi = document.createElement('span'); roi.className = 'roi'; roi.textContent = 'ROI est. ' + x.roi + ' %'; img.appendChild(roi); }
      var b = document.createElement('div'); b.className = 'card-b';
      var h = document.createElement('h4'); h.textContent = x.t;
      var pr = document.createElement('span'); pr.className = 'pr'; pr.textContent = cop(x.p*1e6);
      var mt = document.createElement('span'); mt.className = 'mt'; mt.textContent = x.m + ' m² · ' + x.h + ' hab. · ' + x.b + (x.b === 1 ? ' baño' : ' baños') + ' · ' + (x.q ? x.q + ' parq.' : 'sin parq.');
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'buy' + (bs.open[i] ? ' open' : '');
      btn.textContent = bs.open[i] ? '✓ Ver contacto' : 'Comprar contacto (' + cop(cfg.ct).replace('COP ','$') + ' + IVA)';
      btn.addEventListener('click', function(){ openSheet(i, !!bs.open[i]); });
      b.appendChild(h); b.appendChild(pr); b.appendChild(mt); b.appendChild(btn);
      card.appendChild(img); card.appendChild(b); feed.appendChild(card);
    });
    if(!list.length){ var e = document.createElement('p'); e.className = 'feed-n'; e.textContent = 'Sin inmuebles en este rango. Pruebe con otro.'; feed.appendChild(e); }
    if(anim) G.fromTo(feed.querySelectorAll('.card'),{y:14,opacity:0},{y:0,opacity:1,duration:.45,stagger:.06,ease:'power2.out'});
  }
  function showState(k){ ['st-pay','st-proc','st-ok'].forEach(function(id){ $(id).hidden = id !== k; }); }
  function openSheet(i, already){
    bs.cur = i; $('sh-t').textContent = P[i].t;
    var t = totals(); $('sh-sub').textContent = cop(t.sub); $('sh-iva').textContent = cop(t.iva); $('sh-tot').textContent = cop(t.tot);
    $('sh-go').textContent = 'Pagar ' + cop(t.tot) + ' con ePayco';
    document.querySelector('#b-sheet .lines div:nth-child(2) span').textContent = 'IVA ' + cfg.iva + ' %';
    showState(already ? 'st-ok' : 'st-pay');
    screen.classList.add('sheet-on'); $('b-sheet').setAttribute('aria-hidden','false');
  }
  function closeSheet(){ screen.classList.remove('sheet-on'); $('b-sheet').setAttribute('aria-hidden','true'); }
  if(feed){
    document.querySelectorAll('#b-seg button').forEach(function(b){
      b.addEventListener('click', function(){
        bs.cat = b.dataset.v; $('b-seg').dataset.v = bs.cat;
        document.querySelectorAll('#b-seg button').forEach(function(o){ o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        feed.scrollTop = 0; renderFeed();
      });
    });
    document.querySelectorAll('#b-price button').forEach(function(b){
      b.addEventListener('click', function(){
        bs.range = b.dataset.r;
        document.querySelectorAll('#b-price button').forEach(function(o){ o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        renderFeed();
      });
    });
    document.querySelectorAll('#sh-meth button').forEach(function(b){
      b.addEventListener('click', function(){ document.querySelectorAll('#sh-meth button').forEach(function(o){ o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); });
    });
    $('sh-x').addEventListener('click', closeSheet);
    $('b-dim').addEventListener('click', closeSheet);
    $('sh-done').addEventListener('click', closeSheet);
    $('sh-go').addEventListener('click', function(){
      showState('st-proc');
      setTimeout(function(){
        bs.open[bs.cur] = 1; showState('st-ok'); renderFeed();
        if(anim) G.fromTo('#st-ok .okmark',{scale:.4,opacity:0},{scale:1,opacity:1,duration:.6,ease:'back.out(2)'});
      }, 1300);
    });
    renderFeed();
  }

  /* ===== Segmentados con indicador (vista previa) ===== */
  function placeThumb(seg){ var b = seg.querySelector('[aria-selected="true"]'), t = seg.querySelector('.thumb'); if(!b || !t) return; t.style.width = b.offsetWidth+'px'; t.style.transform = 'translateX('+(b.offsetLeft-4)+'px)'; }
  var pvSeg = $('pv-seg');
  if(pvSeg){
    pvSeg.querySelectorAll('button').forEach(function(b){
      b.addEventListener('click', function(){
        pvSeg.querySelectorAll('button').forEach(function(o){ o.setAttribute('aria-selected', o === b ? 'true' : 'false'); });
        $('pv-vend').hidden = b.dataset.v !== 'vend'; $('pv-adm').hidden = b.dataset.v !== 'adm';
        placeThumb(pvSeg);
        var shown = b.dataset.v === 'vend' ? $('pv-vend') : $('pv-adm');
        if(anim){ G.fromTo(shown,{y:16,opacity:0},{y:0,opacity:1,duration:.5,ease:'power2.out'}); shown.querySelectorAll('.rv').forEach(function(el){ G.set(el,{y:0,opacity:1}); }); }
      });
    });
    window.addEventListener('resize', function(){ placeThumb(pvSeg); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ placeThumb(pvSeg); });
    placeThumb(pvSeg);
  }

  /* ===== Vendedor ===== */
  (function(){
    var v1 = $('v1'); if(!v1) return;
    var steps = document.querySelectorAll('#v-steps li');
    var titles = ['Paquete de pauta','Datos del inmueble','Solicitud enviada'];
    function go(n){
      [ 'v1','v2','v3' ].forEach(function(id, i){ $(id).hidden = i !== n; });
      steps.forEach(function(li, i){ li.classList.toggle('on', i === n); li.classList.toggle('done', i < n); });
      $('v-title').textContent = titles[n]; $('v-step').textContent = (n+1) + '/3';
      var cur = $(['v1','v2','v3'][n]); cur.scrollTop = 0;
      if(anim) G.fromTo(cur,{x:24,opacity:0},{x:0,opacity:1,duration:.45,ease:'power2.out'});
    }
    var price = 45000;
    document.querySelectorAll('#v-pk .pk').forEach(function(b){
      b.addEventListener('click', function(){
        document.querySelectorAll('#v-pk .pk').forEach(function(o){ o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        price = +b.dataset.p; $('v-pay').textContent = 'Pagar ' + cop(price) + ' con ePayco';
      });
    });
    var ups = $('v-ups'), add = ups.querySelector('em');
    ['photo-1785970841472-ac4d3a690c13','photo-1613575831056-0acd5da8f085','photo-1772797583328-f83bc3f94f80'].forEach(function(id, i){ var d = document.createElement('span'); d.innerHTML = ph(id, 200, 101+i*101, 'apto'); ups.insertBefore(d, add); });
    $('v-pay').addEventListener('click', function(){ var b = this; b.textContent = 'Confirmando con ePayco…'; setTimeout(function(){ b.textContent = 'Pagar ' + cop(price) + ' con ePayco'; go(1); }, 900); });
    $('v-send').addEventListener('click', function(){ go(2); });
    $('v-again').addEventListener('click', function(){ go(0); });
    steps.forEach(function(li, i){ li.style.cursor = 'pointer'; li.addEventListener('click', function(){ go(i); }); });
  })();

  /* ===== Administrador ===== */
  (function(){
    var list = $('q-list'); if(!list) return;
    var Q = [
      {t:'Apartamento · Chapinero Alto',k:'apto',s:11,pics:['photo-1785970841472-ac4d3a690c13','photo-1613575831056-0acd5da8f085','photo-1772797583328-f83bc3f94f80'],m:'72 m²',h:'3 hab. · 2 baños',q:'1 · cubierto',piso:'4 · Exterior',asc:'Sí',ano:'1978',pre:430,fin:420,cls:'flip',roi:'18',who:'Carolina R.'},
      {t:'Casa · Kennedy Central',k:'casa',s:23,pics:['photo-1728653345373-f19e3e4c6bd3','photo-1600493505873-cddd69453072','photo-1628592102751-ba83b0314276'],m:'126 m²',h:'4 hab. · 2 baños',q:'1 · descubierto',piso:'1 · Exterior',asc:'No',ano:'1985',pre:380,fin:365,cls:'flip',roi:'16',who:'Jorge M.'},
      {t:'Apartamento · Usaquén',k:'apto',s:53,pics:['photo-1738168279272-c08d6dd22002','photo-1738168246881-40f35f8aba0a','photo-1663756915304-40b7eda63e41'],m:'60 m²',h:'2 hab. · 2 baños',q:'1 · cubierto',piso:'7 · Exterior',asc:'Sí',ano:'2009',pre:410,fin:395,cls:'rent',roi:'',who:'Inmobiliaria Andes'}
    ];
    var cur = 0, det = $('q-det');
    function badge(){ $('q-bd').textContent = Q.length; $('q-bd').hidden = !Q.length; $('q-txt').textContent = Q.length ? Q.length + (Q.length === 1 ? ' inmueble espera revisión' : ' inmuebles esperan revisión') : 'Todo revisado'; }
    function renderQ(){
      list.textContent = '';
      if(!Q.length){
        var e = document.createElement('p'); e.className = 'q-empty'; e.textContent = 'No hay inmuebles pendientes. Los nuevos aparecen acá apenas el vendedor envía el formulario.'; list.appendChild(e);
        var again = document.createElement('button'); again.type = 'button'; again.className = 'abtn ghost'; again.textContent = 'Volver a cargar el ejemplo';
        again.addEventListener('click', function(){ Q = seed.slice(); cur = 0; renderQ(); });
        list.appendChild(again); det.hidden = true; badge(); return;
      }
      det.hidden = false;
      Q.forEach(function(x, i){
        var b = document.createElement('button'); b.type = 'button'; b.className = 'qi'; b.setAttribute('aria-pressed', i === cur ? 'true' : 'false');
        var th = document.createElement('span'); th.className = 'th'; th.innerHTML = ph(x.pics[0], 160, x.s, x.k);
        var d = document.createElement('div'); var bb = document.createElement('b'); bb.textContent = x.t; var sm = document.createElement('small'); sm.textContent = x.m + ' · pide ' + cop(x.pre*1e6);
        d.appendChild(bb); d.appendChild(sm); b.appendChild(th); b.appendChild(d);
        b.addEventListener('click', function(){ cur = i; renderQ(); });
        list.appendChild(b);
      });
      renderDet(); badge();
    }
    function cell(k, v){ return '<div><small>'+k+'</small><b>'+v+'</b></div>'; }
    function renderDet(){
      var x = Q[cur];
      det.innerHTML = '<div class="det-ph"><span>'+ph(x.pics[0],720,x.s,x.k)+'</span><span>'+ph(x.pics[1],360,x.s+5,'apto')+'</span><span>'+ph(x.pics[2],360,x.s+9,x.k)+'</span></div>'
        + '<h5></h5>'
        + '<div class="kv">'+cell('Metraje',x.m)+cell('Distribución',x.h)+cell('Parqueadero',x.q)+cell('Piso',x.piso)+cell('Ascensor',x.asc)+cell('Construcción',x.ano)+'</div>'
        + '<div class="dec"><small>Clasificación acordada con el vendedor</small><div class="cls"><button type="button" data-c="flip">Flipping</button><button type="button" data-c="rent">Inversión de renta</button></div>'
        + '<div class="in2"><label class="fi">Precio definitivo (COP)<input id="d-fin" type="text" inputmode="numeric"></label><label class="fi" id="d-roi-w">ROI estimado (%)<input id="d-roi" type="text" inputmode="numeric"></label></div></div>'
        + '<div class="acts"><button type="button" class="abtn" id="d-pub">Publicar</button><button type="button" class="abtn ghost" id="d-chg">Pedir cambios</button></div>';
      det.querySelector('h5').textContent = x.t + ' · ' + x.who;
      $('d-fin').value = (x.fin*1e6).toLocaleString('es-CO'); $('d-roi').value = x.roi;
      function setCls(c){ x.cls = c; det.querySelectorAll('.cls button').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.c === c ? 'true' : 'false'); }); var w = $('d-roi-w'); w.classList.toggle('off', c !== 'flip'); $('d-roi').disabled = c !== 'flip'; }
      det.querySelectorAll('.cls button').forEach(function(b){ b.addEventListener('click', function(){ setCls(b.dataset.c); }); });
      setCls(x.cls);
      $('d-pub').addEventListener('click', function(){
        var name = x.t; var cat = x.cls === 'flip' ? 'Flipping' : 'Inversión de renta';
        var fin = num($('d-fin').value);
        Q.splice(cur,1); cur = 0;
        toast('Publicado en ' + cat + ' · ' + cop(fin));
        renderQ();
      });
      $('d-chg').addEventListener('click', function(){ toast('Se le avisa al vendedor por correo qué debe corregir'); });
      if(anim) G.fromTo(det,{opacity:.4},{opacity:1,duration:.35});
    }
    var seed = Q.slice();
    renderQ();

    /* Pestañas del panel */
    var sb = document.querySelectorAll('.side button');
    sb.forEach(function(b){
      b.addEventListener('click', function(){
        sb.forEach(function(o){ o.setAttribute('aria-selected', o === b ? 'true' : 'false'); });
        document.querySelectorAll('.main .av').forEach(function(v){ v.hidden = v.dataset.v !== b.dataset.v; });
        var v = document.querySelector('.main .av[data-v="'+b.dataset.v+'"]');
        if(anim) G.fromTo(v,{y:10,opacity:0},{y:0,opacity:1,duration:.4,ease:'power2.out'});
      });
    });
    $('t-xls').addEventListener('click', function(){ toast('Excel descargado con las transacciones del mes'); });

    /* Precios y textos: cambian el teléfono del comprador */
    var ct = $('aj-ct'), iva = $('aj-iva');
    function save(){
      cfg.ct = num(ct.value) || 25000; cfg.iva = Math.min(num(iva.value), 100);
      ct.value = cfg.ct.toLocaleString('es-CO'); iva.value = cfg.iva;
      renderFeed(); toast('Guardado. El nuevo precio ya se ve en el catálogo: ' + cop(totals().tot) + ' con IVA');
    }
    $('aj-save').addEventListener('click', save);
    $('aj-reset').addEventListener('click', function(){ ct.value = '25.000'; iva.value = '19'; save(); });
    document.querySelectorAll('.set input').forEach(function(i){ i.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ e.preventDefault(); save(); } }); });
  })();

  /* ===== Firma ===== */
  (function(){
    var form = $('sign-form'); if(!form) return;
    document.querySelectorAll('#s-plan button').forEach(function(b){ b.addEventListener('click', function(){ if(form.dataset.locked) return; document.querySelectorAll('#s-plan button').forEach(function(o){ o.setAttribute('aria-checked', o === b ? 'true' : 'false'); }); }); });
    var pad = $('s-pad'), ctx = pad.getContext('2d'), hint = $('s-hint');
    var drawing = false, drawn = false, strokes = [], curS = null;
    var dateIn = $('s-date');
    try{ var d = new Date(); dateIn.value = String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear(); }catch(e){}
    function ink(){ return getComputedStyle(document.documentElement).getPropertyValue('--fg').trim() || '#000'; }
    function size(){ var r = pad.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; pad.width = Math.max(1, Math.round(r.width*dpr)); pad.height = Math.max(1, Math.round(r.height*dpr)); ctx.setTransform(dpr,0,0,dpr,0,0); redraw(); }
    function redraw(){ ctx.clearRect(0,0,pad.width,pad.height); ctx.strokeStyle = ink(); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; strokes.forEach(function(s){ ctx.beginPath(); s.forEach(function(p,i){ i ? ctx.lineTo(p[0],p[1]) : ctx.moveTo(p[0],p[1]); }); ctx.stroke(); }); }
    function pos(e){ var r = pad.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; }
    pad.addEventListener('pointerdown',function(e){ if(form.dataset.locked) return; drawing = true; curS = [pos(e)]; strokes.push(curS); pad.setPointerCapture(e.pointerId); hint.hidden = true; });
    pad.addEventListener('pointermove',function(e){ if(!drawing) return; curS.push(pos(e)); drawn = true; redraw(); });
    ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ pad.addEventListener(ev,function(){ drawing = false; }); });
    $('s-clear').addEventListener('click',function(){ if(form.dataset.locked) return; strokes = []; drawn = false; hint.hidden = false; redraw(); });
    window.addEventListener('resize', size);
    if(window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
    size();
    form.addEventListener('submit',function(e){
      e.preventDefault();
      if($('s-hp').value) return;
      var name = $('s-name').value.trim(), ok = $('s-ok').checked, err = $('s-err');
      var miss = [];
      if(!name) miss.push('su nombre y apellido');
      if(!drawn) miss.push('la firma');
      if(!ok) miss.push('marcar la aceptación');
      if(miss.length){ err.textContent = 'Falta completar ' + miss.join(', ') + '.'; err.hidden = false; return; }
      err.hidden = true;
      var role = $('s-role').value.trim(), doc = $('s-doc').value.trim(), fecha = dateIn.value || '';
      var now = new Date(), hora = String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
      var pl = document.querySelector('#s-plan [aria-checked="true"]');
      var plT = pl ? pl.dataset.t : 'Fases 1 + 2', plTot = pl ? pl.dataset.tot : 'US$ 3.500', plQ = pl ? pl.dataset.q : 'US$ 875';
      $('s-summary').textContent = name + (role ? ' ('+role+')' : '') + (doc ? ' · Cédula/NIT ' + doc : '') + ' aceptó la opción ' + plT + ' (' + plTot + ') el ' + fecha + ' a las ' + hora + '.';
      form.dataset.locked = '1';
      form.querySelectorAll('input, #s-plan button').forEach(function(i){ i.disabled = true; });
      $('s-submit').hidden = true;
      var st = $('sign-state'); st.textContent = 'Firmado'; st.className = 'chip c-ok';
      var done = $('s-done'); done.hidden = false;
      if(anim) G.fromTo(done,{y:12,opacity:0,scale:.98},{y:0,opacity:1,scale:1,duration:.6,ease:'back.out(1.6)'});
      var txt = 'Hola Lucas, acepto la propuesta de H&E FlipMarket: ' + plT + ' (' + plTot + ').\n'
        + 'Nombre: ' + name + (role ? ' · ' + role : '') + '\n'
        + (doc ? 'Cédula/NIT: ' + doc + '\n' : '')
        + 'Firmado el ' + fecha + ' a las ' + hora + '.\n'
        + 'Quedo atento a los datos para pagar la primera cuota de ' + plQ + '.';
      $('s-wa').href = 'https://wa.me/5491152400334?text=' + encodeURIComponent(txt);
    });
  })();

  if(!anim) return;
  if(window.ScrollTrigger) G.registerPlugin(ScrollTrigger);
  G.to('.b1',{x:'8vw',y:'6vh',duration:18,ease:'sine.inOut',yoyo:true,repeat:-1});
  G.to('.b2',{x:'-10vw',y:'-8vh',duration:22,ease:'sine.inOut',yoyo:true,repeat:-1});
  G.to('.b3',{x:'6vw',y:'-6vh',duration:20,ease:'sine.inOut',yoyo:true,repeat:-1});
  G.to('.b4',{x:'-5vw',y:'5vh',scale:1.2,duration:14,ease:'sine.inOut',yoyo:true,repeat:-1});
  var tl = G.timeline({defaults:{ease:'power4.out'}});
  tl.from('.nav',{y:-30,opacity:0,duration:.9})
    .from('.hero h1 .line > span',{yPercent:110,duration:1.1,stagger:.1},'-=.6')
    .from('.h-in',{y:20,opacity:0,duration:.8,stagger:.08},'-=.85')
    .from('.hero .phone',{y:50,opacity:0,rotate:2,scale:.96,duration:1.2},'-=1');
  if(!window.ScrollTrigger) return;
  var fold = window.innerHeight*0.92;
  document.querySelectorAll('.rv').forEach(function(el){ if(el.getBoundingClientRect().top > fold) G.set(el,{y:34,opacity:0}); });
  ScrollTrigger.batch('.rv',{ start:'top 92%', once:true, onEnter:function(b){ G.to(b,{y:0,opacity:1,duration:.9,stagger:.07,ease:'power3.out',overwrite:true}); } });
  document.querySelectorAll('.cnt').forEach(function(el){
    var to = +el.dataset.to, o = {v:0};
    ScrollTrigger.create({trigger:el, start:'top 90%', once:true, onEnter:function(){ G.to(o,{v:to,duration:1.4,ease:'power2.out',onUpdate:function(){ el.textContent = Math.round(o.v).toLocaleString('es-CO'); }}); }});
  });
  /* El teléfono del vendedor entra con un leve giro */
  G.from('#pv-vend .phone',{scrollTrigger:{trigger:'#pv-vend',start:'top 80%',once:true},y:40,opacity:0,rotate:-2,duration:1.1,ease:'power3.out'});
})();
