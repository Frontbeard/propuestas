(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap;
  var anim = !!G && !reduce;
  function $(id){ return document.getElementById(id); }
  /* Eventos para Vercel Analytics (si no está, no hace nada) */
  var seen = {};
  function track(name, data, once){ if(once){ if(seen[name+JSON.stringify(data||{})]) return; seen[name+JSON.stringify(data||{})] = 1; } try{ if(window.va) window.va('event', {name:name, data:data}); }catch(e){} }
  function $$(sel, root){ return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function usd(n){ return 'US$ ' + Math.round(n).toLocaleString('es-AR'); }
  function n0(n){ return Math.round(n).toLocaleString('es-AR'); }
  function countK(k, to){
    $$('[data-k="'+k+'"]').forEach(function(el){
      var from = parseInt(el.textContent.replace(/[^0-9]/g,''), 10) || 0;
      if(!anim || from === to || !from){ el.textContent = n0(to); return; }
      var o = {v:from};
      G.to(o, {v:to, duration:.7, ease:'power3.out', overwrite:true, onUpdate:function(){ el.textContent = n0(o.v); }});
      var box = el.closest('.price, .h-total');
      if(box) G.fromTo(box, {scale:1.04}, {scale:1, duration:.6, ease:'back.out(2)'});
    });
  }
  function setK(k, v, html){ $$('[data-k="'+k+'"]').forEach(function(el){ if(html) el.innerHTML = v; else el.textContent = v; }); }

  /* Aviso flotante */
  var tt;
  function toast(msg){ var t = $('toast'); $('toast-t').textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function(){ t.classList.remove('on'); }, 2600); }
  var st;
  function sxToast(msg){ var t = $('sx-toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(st); st = setTimeout(function(){ t.classList.remove('on'); }, 2400); }

  /* Segmentados con indicador */
  function placeThumb(seg){
    var b = seg.querySelector('[aria-selected="true"]'), t = seg.querySelector('.thumb'); if(!b || !t) return;
    t.style.width = b.offsetWidth + 'px'; t.style.height = b.offsetHeight + 'px';
    t.style.transform = 'translate(' + (b.offsetLeft - 4) + 'px,' + (b.offsetTop - 4) + 'px)';
  }
  function seg(id, onPick){
    var s = $(id); if(!s) return;
    $$('button', s).forEach(function(b){
      b.addEventListener('click', function(){
        $$('button', s).forEach(function(o){ o.setAttribute('aria-selected', o === b ? 'true' : 'false'); });
        placeThumb(s); onPick(b.dataset.v);
      });
    });
    placeThumb(s);
    window.addEventListener('resize', function(){ placeThumb(s); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ placeThumb(s); });
    return s;
  }
  function pickSeg(id, v){ var b = document.querySelector('#'+id+' button[data-v="'+v+'"]'); if(b) b.click(); }

  /* ===== Vista previa ===== */
  var URLS = {bg:'brendagamarra.com', ogg:'onegreengrape.com', ok:'oneklick.com', oki:'oneklick.com/industrial'};
  var stage = $('stage');
  function closeTc(){ stage.classList.remove('tc-on'); $('tc').setAttribute('aria-hidden','true'); }
  seg('pv-seg', function(v){
    closeTc(); track('Vista previa', {web:v}, true);
    $$('.site', stage).forEach(function(s){ s.hidden = s.dataset.site !== v; });
    $('pv-url').textContent = URLS[v];
    var cur = stage.querySelector('.site[data-site="'+v+'"]'); cur.scrollTop = 0;
    if(anim){ G.fromTo(cur, {opacity:0, y:14}, {opacity:1, y:0, duration:.5, ease:'power2.out'}); siteIn(v); }
  });
  seg('dev-seg', function(v){ stage.classList.toggle('mob', v === 'mob'); });

  /* Abanico del hero: abre esa web en la vista previa */
  $$('.mini').forEach(function(a){ a.addEventListener('click', function(){ pickSeg('pv-seg', a.dataset.go); }); });

  /* Clics que interesa medir */
  $$('a[href*="calendly.com"]').forEach(function(a){ a.addEventListener('click', function(){ track('Abrió Calendly'); }); });
  var wa = $('s-wa'); if(wa) wa.addEventListener('click', function(){ track('Envió WhatsApp'); });
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ track('Llegó a', {seccion:e.target.id}, true); io.unobserve(e.target); } }); }, {threshold:.35});
    ['preview','presupuesto','condiciones','aceptacion'].forEach(function(id){ var el = $(id); if(el) io.observe(el); });
  }

  /* Inglés / español en cada maqueta */
  $$('.site').forEach(function(site){
    var btn = site.querySelector('.sx-lang'); if(!btn) return;
    btn.addEventListener('click', function(){
      var en = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', en ? 'true' : 'false');
      $$('[data-en]', site).forEach(function(el){
        if(el.dataset.es === undefined) el.dataset.es = el.textContent;
        el.textContent = en ? el.dataset.en : el.dataset.es;
      });
      sxToast(en ? 'English version · Polylang' : 'Versión en español');
    });
  });

  /* Saltos internos dentro de cada maqueta */
  $$('[data-jump]').forEach(function(b){
    b.addEventListener('click', function(){
      var site = b.closest('.site'), to = $(b.dataset.jump);
      site.scrollTo({top: to.offsetTop - 70, behavior: reduce ? 'auto' : 'smooth'});
    });
  });

  /* Chips */
  $$('.site .chips').forEach(function(c){
    var one = c.hasAttribute('data-one');
    $$('button', c).forEach(function(b){
      b.setAttribute('aria-pressed','false');
      b.addEventListener('click', function(){
        var on = b.getAttribute('aria-pressed') !== 'true';
        if(one) $$('button', c).forEach(function(o){ o.setAttribute('aria-pressed','false'); });
        b.setAttribute('aria-pressed', on || one ? 'true' : 'false');
        c.dispatchEvent(new Event('change'));
      });
    });
  });

  /* Formularios de las maquetas */
  $$('.sx-form').forEach(function(f){
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var empty = $$('input', f).some(function(i){ return !i.value.trim(); });
      if(empty){ sxToast('Completen los campos para probar el envío'); return; }
      sxToast(f.dataset.ok + ' · ejemplo'); f.reset();
    });
  });

  /* One Green Grape: Discovery que califica */
  (function(){
    var qs = $$('.ogg-disc .chips'); if(!qs.length) return;
    var res = $('ogg-res-t'), book = $('ogg-book'), bar = $('ogg-bar');
    var MAP = {'Modelo de negocio':'Arquitectura completa','Posicionamiento':'Posicionamiento y propuesta de valor','Oferta y pricing':'Oferta y pricing','Estrategia comercial':'Estrategia comercial'};
    function picked(q){ return $$('button[aria-pressed="true"]', q).map(function(b){ return b.dataset.es || b.textContent; }); }
    function upd(){
      var a = picked(qs[0]), b = picked(qs[1]), c = picked(qs[2]);
      var done = (a.length ? 1 : 0) + (b.length ? 1 : 0) + (c.length ? 1 : 0);
      bar.style.width = (done/3*100) + '%';
      if(a.length && b.length){
        var svc = b.length > 2 ? 'Arquitectura completa' : MAP[b[0]];
        res.innerHTML = 'Encaja con <b></b>. La reunión llega al equipo con estas respuestas.';
        res.querySelector('b').textContent = svc;
        book.disabled = false;
      } else {
        res.textContent = 'Completen las dos primeras preguntas para ver qué servicio encaja.';
        book.disabled = true;
      }
    }
    qs.forEach(function(q){ q.addEventListener('change', upd); });
    book.addEventListener('click', function(){ if(!book.disabled) sxToast('Se abre TidyCal con las respuestas del Discovery'); });
  })();

  /* Brenda: reserva con TidyCal y pago con Stripe (simulado) */
  (function(){
    var tc = $('tc'); if(!tc) return;
    var item = {t:'Sesión estratégica 1:1', p:120};
    function step(n){
      ['tc-1','tc-2','tc-3'].forEach(function(id, i){ $(id).hidden = i !== n; });
      if(anim) G.fromTo($(['tc-1','tc-2','tc-3'][n]), {x:18, opacity:0}, {x:0, opacity:1, duration:.4, ease:'power2.out'});
    }
    function pressGroup(id){ $$('#'+id+' button').forEach(function(b){ b.addEventListener('click', function(){ $$('#'+id+' button').forEach(function(o){ o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); }); }); }); }
    pressGroup('tc-days'); pressGroup('tc-times');
    $$('.s-bg [data-book]').forEach(function(b){
      b.addEventListener('click', function(){
        var card = b.closest('.bg-card');
        if(card && card.classList.contains('dk')) item = {t:card.querySelector('h4').textContent, p:420};
        else item = {t:$('bgc-t').textContent, p:parseInt($('bgc-p').textContent.replace(/[^0-9]/g,''),10) || 120};
        $('tc-t').textContent = item.t; $('tc-n').textContent = item.t; $('tc-p').textContent = usd(item.p);
        step(0); stage.classList.add('tc-on'); tc.setAttribute('aria-hidden','false');
      });
    });
    $('tc-next').addEventListener('click', function(){
      var d = document.querySelector('#tc-days [aria-pressed="true"]'), h = document.querySelector('#tc-times [aria-pressed="true"]');
      $('tc-when').textContent = d.querySelector('small').textContent + ' ' + d.lastChild.textContent + ' · ' + h.textContent;
      $('tc-pay').textContent = 'Pagar ' + usd(item.p) + ' con Stripe';
      step(1);
    });
    $('tc-pay').addEventListener('click', function(){
      var b = this; b.textContent = 'Procesando con Stripe…';
      setTimeout(function(){ step(2); if(anim) G.fromTo('#tc-3 .okmark', {scale:.4, opacity:0}, {scale:1, opacity:1, duration:.6, ease:'back.out(2)'}); }, 1100);
    });
    $('tc-x').addEventListener('click', closeTc);
    $('tc-dim').addEventListener('click', closeTc);
    $('tc-done').addEventListener('click', closeTc);
  })();

  /* ===== Edición con WCK: el panel cambia la tarjeta ===== */
  (function(){
    var t = $('w-t'); if(!t) return;
    var EN = {t:'1:1 strategy session', d:'One hour to review the business and leave with three clear priorities.'};
    var ES = {t:t.value, d:$('w-d').value};
    var lang = 'es';
    function render(){
      var m = parseInt($('w-m').value, 10) || 60, p = parseInt($('w-p').value, 10) || 0;
      $('pv-t').textContent = t.value || 'Sin título';
      $('pv-d').textContent = $('w-d').value;
      $('pv-m').textContent = m + ' min · online';
      $('pv-p').textContent = usd(p);
      $('pv-stamp').classList.toggle('off', !$('w-feat').checked);
      if(lang === 'es'){
        /* La mentoría de la maqueta de arriba usa los mismos datos */
        $('bgc-t').textContent = $('pv-t').textContent; $('bgc-d').textContent = $('pv-d').textContent;
        $('bgc-m').textContent = $('pv-m').textContent; $('bgc-p').textContent = $('pv-p').textContent;
      }
      $('w-saved').textContent = 'Cambios sin guardar';
    }
    ['w-t','w-d','w-m','w-p','w-l'].forEach(function(id){ $(id).addEventListener('input', render); });
    $('w-feat').addEventListener('change', render);
    $('w-save').addEventListener('click', function(){
      $('w-saved').textContent = 'Guardado hace un momento';
      var c = $('pv-card');
      if(anim) G.fromTo(c, {boxShadow:'0 0 0 3px #c8385f'}, {boxShadow:'0 14px 30px rgba(35,19,31,.12)', duration:1});
      toast('Mentoría actualizada en la home y en Mentorías');
    });
    $$('.lang button').forEach(function(b){
      b.addEventListener('click', function(){
        $$('.lang button').forEach(function(o){ o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        if(lang === 'es'){ ES = {t:t.value, d:$('w-d').value}; } else { EN = {t:t.value, d:$('w-d').value}; }
        lang = b.dataset.l;
        var src = lang === 'en' ? EN : ES;
        t.value = src.t; $('w-d').value = src.d;
        render(); $('w-saved').textContent = lang === 'en' ? 'Editando la versión en inglés' : 'Editando la versión en español';
      });
    });
  })();

  /* ===== Presupuesto ===== */
  var P = [
    {name:'Brenda Gamarra', sub:'4 páginas · TidyCal y Stripe', d:280, dev:540},
    {name:'One Green Grape', sub:'4 páginas · Discovery', d:260, dev:490},
    {name:'OneKlick', sub:'4 páginas · selector de servicio', d:260, dev:490},
    {name:'OneKlick Industrial', sub:'Landing de una página', d:120, dev:280}
  ];
  var BIL = 0, DISC = {o1:200, o2:120}, FEE = 1.04;
  var S = {opt:'o1', lang:'bi', pay:'hitos'};
  function calc(opt, lang, pay){
    var d = 0, dev = 0;
    P.forEach(function(p){ if(opt === 'o1') d += p.d; dev += p.dev; });
    var bil = lang === 'bi' ? BIL : 0;
    var base = d + dev + bil - DISC[opt];
    var cuota = Math.round(base*FEE/4/5)*5;
    var total = pay === 'cuotas' ? cuota*4 : base;
    var a = Math.round(base*.4), b = Math.round(base*.3), c = base - a - b;
    return {d:d, dev:dev, bil:bil, base:base, cuota:cuota, total:total, fee:total-base, hitos:[a,b,c], weeks:(opt === 'o1' ? 6 : 5)};
  }
  function render(){
    var r = calc(S.opt, S.lang, S.pay);
    var optName = S.opt === 'o1' ? 'Opción 1 · Diseño + desarrollo' : 'Opción 2 · Solo desarrollo';
    var langName = S.lang === 'bi' ? 'español e inglés' : 'en español';
    var payName = S.pay === 'cuotas' ? '4 cuotas de ' + usd(r.cuota) : 'por hitos';
    ['o1','o2'].forEach(function(o){
      var x = calc(o, S.lang, S.pay);
      countK(o+'-total', x.total);
      setK(o+'-sub', 'Las cuatro webs · ' + x.weeks + ' semanas · ' + (o === 'o1' ? 'la que prefieren' : 'con sus Figma finales'));
      var pays = S.pay === 'cuotas'
        ? [1,2,3,4].map(function(i){ return '<div><b>'+usd(x.cuota)+'</b><span>Cuota '+i+'<br>'+(i === 1 ? 'al firmar' : 'mes '+i)+'</span></div>'; }).join('')
        : '<div><b>40 %</b><span>'+usd(x.hitos[0])+'<br>al firmar</span></div><div><b>30 %</b><span>'+usd(x.hitos[1])+'<br>'+(o === 'o1' ? 'diseños aprobados' : 'dos webs en prueba')+'</span></div><div><b>30 %</b><span>'+usd(x.hitos[2])+'<br>publicación</span></div>';
      $$('[data-k="'+o+'-pays"]').forEach(function(el){ el.innerHTML = pays; el.classList.toggle('c4', S.pay === 'cuotas'); });
    });
    $$('.plan').forEach(function(p){
      var on = p.dataset.plan === S.opt; p.classList.toggle('sel', on);
      var b = p.querySelector('.choose'); b.textContent = on ? 'Elegida' : 'Elegir esta opción';
    });
    /* Tabla por proyecto */
    var rows = P.map(function(p){
      var d = S.opt === 'o1' ? p.d : 0;
      return '<tr><td class="l"><b>'+p.name+'</b><small>'+p.sub+'</small><small class="m-only">'+(d ? 'Diseño '+n0(d)+' · ' : '')+'Desarrollo '+n0(p.dev)+'</small></td><td class="'+(d ? '' : 'dash')+'">'+(d ? usd(d) : '—')+'</td><td>'+usd(p.dev)+'</td><td>'+usd(d+p.dev)+'</td></tr>';
    }).join('');
    rows += '<tr class="disc"><td class="l"><b>Versión en inglés</b><small>Polylang · las cuatro webs</small></td><td></td><td></td><td>Sin costo</td></tr>';
    rows += '<tr class="sub"><td class="l">Subtotal</td><td>'+(r.d ? usd(r.d) : '—')+'</td><td>'+usd(r.dev+r.bil)+'</td><td>'+usd(r.d+r.dev+r.bil)+'</td></tr>';
    rows += '<tr class="disc"><td class="l">Precio por contratar las cuatro</td><td></td><td></td><td>− '+usd(DISC[S.opt])+'</td></tr>';
    if(S.pay === 'cuotas') rows += '<tr class="fee"><td class="l">Recargo por pagar en 4 cuotas</td><td></td><td></td><td>+ '+usd(r.fee)+'</td></tr>';
    rows += '<tr class="sub fin"><td class="l">Total</td><td></td><td></td><td>'+usd(r.total)+'</td></tr>';
    $('ptable').innerHTML = rows;
    setK('det-sub', (S.opt === 'o1' ? 'Opción 1' : 'Opción 2') + ' · ' + (S.lang === 'bi' ? 'Español + inglés' : 'Español') + ' · ' + (S.pay === 'cuotas' ? '4 cuotas' : 'por hitos'));
    setK('extra-page', S.opt === 'o1' ? 'US$ 60' : 'US$ 35');

    /* Cronograma */
    var W = S.opt === 'o1' ? [
      ['1','23–27/11','Kick-off','Dirección visual de las cuatro marcas','Revisión de los manuales y las webs de referencia con Fernando, estructura de contenidos y una dirección visual por marca.','ustedes eligen la dirección de cada marca.',''],
      ['2','30/11–4/12','Diseño','Brenda Gamarra y One Green Grape en Figma','Todas las páginas en escritorio y celular, con Fernando en las revisiones.','diseños de las dos primeras webs aprobados.',''],
      ['3','7–11/12','Diseño y desarrollo','OneKlick y la landing en Figma, y arranca el código','Mientras se diseñan las dos últimas, se programan los temas de Brenda Gamarra y One Green Grape con WCK y Elementor.','las cuatro webs diseñadas y aprobadas.','Pago 2'],
      ['4','14–18/12','Primera publicación','Brenda Gamarra y One Green Grape, online','Versión en inglés, TidyCal, Stripe, formularios y newsletter; pruebas en celular y publicación con sus dominios.','dos webs online, en español e inglés.',''],
      ['5','21–24/12','Desarrollo','OneKlick y OneKlick Industrial','Temas, selector de servicio, formulario B2B y versión en inglés, sobre la base ya probada.','las dos últimas webs en el sitio de prueba.',''],
      ['6','28–30/12','Entrega','Publicación final y capacitación','Pruebas, publicación de OneKlick y la landing, documentación y capacitación grabada.','las cuatro webs online antes de fin de año.','Pago 3']
    ] : [
      ['1','23–27/11','Kick-off','Revisión de sus Figma y base técnica','Revisamos los diseños, marcamos ajustes para WordPress y armamos la base común de los cuatro temas.','lista de ajustes acordada.',''],
      ['2','30/11–4/12','Desarrollo','Brenda Gamarra y One Green Grape','Temas en PHP, WCK, Elementor, TidyCal, Stripe, formularios y newsletter.','las dos primeras webs en el sitio de prueba.','Pago 2'],
      ['3','7–11/12','Primera publicación','Inglés, pruebas y publicación','Versión en inglés y pruebas en celular de las dos primeras; publicación con sus dominios.','dos webs online, en español e inglés.',''],
      ['4','14–18/12','Desarrollo','OneKlick y OneKlick Industrial','Mismo proceso, con la versión en inglés incluida.','las dos últimas webs en el sitio de prueba.',''],
      ['5','21–23/12','Entrega','Publicación final y capacitación','Pruebas, publicación, documentación y capacitación grabada.','las cuatro webs online antes de Navidad.','Pago 3']
    ];
    setK('cron-lead', S.opt === 'o1'
      ? 'Las cuatro webs online antes de fin de año, como pidieron: Brenda Gamarra y One Green Grape el 18/12, OneKlick y la landing el 30/12. Para llegar, hay que firmar antes del viernes 20/11; la semana 1 arranca el lunes 23/11 y cada viernes hay demo.'
      : 'Las cuatro webs online antes de fin de año, como pidieron: Brenda Gamarra y One Green Grape el 11/12, OneKlick y la landing el 23/12. Para llegar, hay que firmar antes del viernes 20/11; la semana 1 arranca el lunes 23/11 y cada viernes hay demo.');
    var cuotaOn = S.pay === 'cuotas';
    $('weeks').innerHTML = W.map(function(w){
      var payTag = !cuotaOn && w[6] ? '<span class="payb">'+w[6]+' · '+usd(w[6] === 'Pago 2' ? r.hitos[1] : r.hitos[2])+'</span>' : '';
      return '<li class="wk2 glass'+(payTag ? ' pay' : '')+'"><div class="wk-n"><small>Semana</small><b>'+w[0]+'</b><span class="dt">'+w[1]+'</span></div><div class="wk-w"><span class="ph">'+w[2]+'</span><h3>'+w[3]+'</h3><p>'+w[4]+'</p><p class="fri"><b>Al cierre:</b> '+w[5]+'</p></div><div class="wk-h">'+payTag+'</div></li>';
    }).join('');
    setK('weeks', r.weeks + ' semanas');

    /* Pagos */
    var H = cuotaOn
      ? [1,2,3,4].map(function(i){ return ['Cuota '+i, i === 1 ? 'Al firmar' : 'Mes '+i, i === 1 ? 'Reserva la agenda' : 'Del 1 al 10 del mes', i === 1 ? 'Anticipo' : 'Cuota mensual', i === 1 ? 'Confirma el proyecto. La semana 1 arranca el lunes siguiente.' : 'Sigue el trabajo según el cronograma, sin importar en qué semana caiga.', r.cuota, '25 %']; })
      : [
        ['Pago 1','Al firmar','Antes del 20/11','Anticipo','Confirma el proyecto. La semana 1 arranca el lunes 23/11.', r.hitos[0], '40 %'],
        ['Pago 2', S.opt === 'o1' ? 'Viernes 11/12' : 'Viernes 4/12', 'Contra entrega', S.opt === 'o1' ? 'Diseños aprobados' : 'Dos webs en prueba', S.opt === 'o1' ? 'Las cuatro webs diseñadas en Figma y aprobadas por ustedes.' : 'Brenda Gamarra y One Green Grape funcionando en el sitio de prueba.', r.hitos[1], '30 %'],
        ['Pago 3', S.opt === 'o1' ? 'Miércoles 30/12' : 'Miércoles 23/12','Contra entrega','Publicación','Las cuatro webs online, documentación entregada y equipo capacitado.', r.hitos[2], '30 %']
      ];
    $('hitos').innerHTML = H.map(function(h, i){
      return '<li class="hito glass'+(i === 0 ? ' hl' : '')+'"><div class="h-when"><span class="h-n">'+h[0]+'</span><b>'+h[1]+'</b><small>'+h[2]+'</small></div><div class="h-what"><h3>'+h[3]+'</h3><p>'+h[4]+'</p></div><div class="h-pay"><b>'+usd(h[5])+'</b><small>'+h[6]+'</small></div></li>';
    }).join('');
    setK('pay-title', cuotaOn ? 'Cuatro cuotas, <em>en dólares</em>' : 'Tres pagos, <em>en dólares</em>', true);
    countK('pay-total', r.total);
    setK('pay-note', cuotaOn ? '4 cuotas de ' + usd(r.cuota) + ' · incluye 4 % de recargo' : 'Por hitos · 40 / 30 / 30');
    setK('first', usd(cuotaOn ? r.cuota : r.hitos[0]));
    setK('sum-opt', S.opt === 'o1' ? 'Opción 1' : 'Opción 2');
    setK('sum-lang', langName);
    setK('sum-pay', payName);
    S.r = r; S.optName = optName; S.langName = langName; S.payName = payName;
  }
  $$('.choose').forEach(function(b){ b.addEventListener('click', function(){ S.opt = b.dataset.pick; render(); track('Eligió opción', {opcion:S.opt}); }); });
  $$('.plan').forEach(function(p){ p.addEventListener('click', function(e){ if(e.target.closest('a')) return; if(S.opt !== p.dataset.plan){ S.opt = p.dataset.plan; render(); } }); });
  seg('pay-seg', function(v){ S.pay = v; render(); });
  render();

  /* ===== Firma ===== */
  (function(){
    var form = $('sign-form'); if(!form) return;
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
      if(!name) miss.push('el nombre y apellido');
      if(!drawn) miss.push('la firma');
      if(!ok) miss.push('marcar la aceptación');
      if(miss.length){ err.textContent = 'Falta completar ' + miss.join(', ') + '.'; err.hidden = false; return; }
      err.hidden = true;
      var role = $('s-role').value.trim(), doc = $('s-doc').value.trim(), fecha = dateIn.value || '';
      var now = new Date(), hora = String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
      $('s-summary').textContent = name + (role ? ' ('+role+')' : '') + (doc ? ' · NIF/CIF ' + doc : '') + ' aceptó la ' + S.optName + ', ' + S.langName + ', ' + S.payName + ', por ' + usd(S.r.total) + ', el ' + fecha + ' a las ' + hora + '.';
      form.dataset.locked = '1';
      form.querySelectorAll('input').forEach(function(i){ i.disabled = true; });
      $$('.choose, #pay-seg button').forEach(function(b){ b.disabled = true; });
      $('s-submit').hidden = true;
      var stt = $('sign-state'); stt.textContent = 'Firmado'; stt.className = 'chip c-ok';
      var done = $('s-done'); done.hidden = false;
      if(anim) G.fromTo(done,{y:12,opacity:0,scale:.98},{y:0,opacity:1,scale:1,duration:.6,ease:'back.out(1.6)'});
      var txt = 'Hola Lucas, acepto la propuesta de las cuatro webs (Brenda Gamarra, One Green Grape, OneKlick y OneKlick Industrial).\n'
        + S.optName + ', ' + S.langName + '.\n'
        + 'Pago: ' + S.payName + '. Total: ' + usd(S.r.total) + '.\n'
        + 'Nombre: ' + name + (role ? ' · ' + role : '') + '\n'
        + (doc ? 'NIF/CIF: ' + doc + '\n' : '')
        + 'Firmado el ' + fecha + ' a las ' + hora + '.\n'
        + 'Quedo atenta a los datos para el primer pago de ' + usd(S.pay === 'cuotas' ? S.r.cuota : S.r.hitos[0]) + '.';
      $('s-wa').href = 'https://wa.me/5491152400334?text=' + encodeURIComponent(txt);
      track('Firmó', {opcion:S.opt, pago:S.pay, total:S.r.total});
    });
  })();


  /* ===== Partir texto en palabras o letras (para animar) ===== */
  function splitText(el, mode){
    function walk(node){
      Array.prototype.slice.call(node.childNodes).forEach(function(n){
        if(n.nodeType === 3){
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function(part){
            if(!part) return;
            if(/^\s+$/.test(part)){ frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span');
            if(mode === 'chars'){
              w.className = 'wd';
              part.split('').forEach(function(c){ var s = document.createElement('span'); s.className = 'ch'; s.textContent = c; w.appendChild(s); });
            } else if(mode === 'mask'){
              w.className = 'sw-w'; var i = document.createElement('span'); i.className = 'sw-i'; i.textContent = part; w.appendChild(i);
            } else { w.className = 'wd'; w.textContent = part; }
            frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if(n.nodeType === 1){ walk(n); }
      });
    }
    walk(el);
  }

  /* Cada maqueta entra con su propio gesto */
  function siteIn(v){
    var s = '.site[data-site="'+v+'"] ';
    if(v === 'bg') G.from(s+'.bg-h > *', {yPercent:60, opacity:0, duration:.9, stagger:.12, ease:'power4.out', delay:.1});
    if(v === 'ogg') G.from(s+'.ogg-stack span', {y:-36, opacity:0, duration:.6, stagger:{each:.08, from:'end'}, ease:'back.out(1.6)', clearProps:'transform,opacity', delay:.15});
    if(v === 'ok'){ G.from(s+'.ok-h > span', {xPercent:-14, opacity:0, duration:.8, stagger:.1, ease:'power4.out'}); G.from(s+'.ok-bars i', {scaleY:0, transformOrigin:'50% 100%', duration:.7, stagger:.06, ease:'power3.out', delay:.25}); }
    if(v === 'oki') G.from(s+'.oki-spec li', {x:30, opacity:0, duration:.6, stagger:.08, ease:'power3.out', delay:.2});
  }

  /* ===== Demo de animaciones en Elementor ===== */
  (function(){
    var h = $('el-h'); if(!h) return;
    var mode = 'words', tw;
    function build(){
      h.textContent = $('el-text').value || ' ';
      splitText(h, mode === 'chars' ? 'chars' : 'words');
    }
    function play(){
      if(tw) tw.kill();
      G && G.set(h.querySelectorAll('.wd, .ch'), {clearProps:'all'}); G && G.set(h, {clearProps:'all'});
      if(!anim || mode === 'none') return;
      var dur = $('el-dur').value/10, del = $('el-del').value/10;
      if(mode === 'words') tw = G.from(h.querySelectorAll('.wd'), {yPercent:90, opacity:0, rotate:4, duration:dur, delay:del, stagger:dur*.12, ease:'power4.out'});
      if(mode === 'chars') tw = G.from(h.querySelectorAll('.ch'), {y:24, opacity:0, duration:dur*.6, delay:del, stagger:.025, ease:'power3.out'});
      if(mode === 'rise') tw = G.from(h, {y:60, opacity:0, duration:dur, delay:del, ease:'expo.out'});
    }
    function fmt(v){ return (v/10).toLocaleString('es-AR',{minimumFractionDigits: v % 10 ? 1 : 0}) + ' s'; }
    $('el-dur').addEventListener('input', function(){ $('el-dur-v').textContent = fmt(this.value); });
    $('el-del').addEventListener('input', function(){ $('el-del-v').textContent = fmt(this.value); });
    $('el-dur').addEventListener('change', play); $('el-del').addEventListener('change', play);
    $('el-text').addEventListener('input', function(){ build(); });
    $('el-text').addEventListener('change', function(){ build(); play(); });
    $$('#el-opts button').forEach(function(b){
      b.addEventListener('click', function(){
        $$('#el-opts button').forEach(function(o){ o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        mode = b.dataset.a; build(); play();
      });
    });
    $('el-play').addEventListener('click', function(){ build(); play(); if(!anim) toast('El movimiento reducido está activado en este dispositivo'); });
    build();
    if(anim && window.ScrollTrigger) ScrollTrigger.create({trigger:'.el-canvas', start:'top 70%', once:true, onEnter:play});
  })();

  if(!anim) return;
  if(window.ScrollTrigger) G.registerPlugin(ScrollTrigger);
  G.to('.b1',{x:'8vw',y:'6vh',duration:18,ease:'sine.inOut',yoyo:true,repeat:-1});
  G.to('.b2',{x:'-10vw',y:'-8vh',duration:22,ease:'sine.inOut',yoyo:true,repeat:-1});
  G.to('.b3',{x:'6vw',y:'-6vh',duration:20,ease:'sine.inOut',yoyo:true,repeat:-1});
  G.to('.b4',{x:'-5vw',y:'5vh',scale:1.2,duration:14,ease:'sine.inOut',yoyo:true,repeat:-1});
  $$('.hero h1 .line > span').forEach(function(l){ splitText(l, 'chars'); });
  var tl = G.timeline({defaults:{ease:'power4.out'}});
  tl.from('.nav',{y:-30,opacity:0,duration:.9})
    .from('.hero h1 .ch',{yPercent:115,rotate:8,duration:1,stagger:.022},'-=.6')
    .from('.h-in',{y:20,opacity:0,duration:.8,stagger:.08},'-=.85')
    .from('.mini',{y:60,opacity:0,rotate:0,duration:1.1,stagger:.1,clearProps:'transform,opacity'},'-=1');
  if(!window.ScrollTrigger) return;
  var fold = window.innerHeight*0.92;
  $$('.rv').forEach(function(el){ if(el.getBoundingClientRect().top > fold) G.set(el,{y:34,opacity:0}); });
  ScrollTrigger.batch('.rv',{ start:'top 92%', once:true, onEnter:function(b){ G.to(b,{y:0,opacity:1,duration:.9,stagger:.07,ease:'power3.out',overwrite:true,clearProps:'transform'}); } });


  /* Titulares de sección: palabras que suben desde una máscara */
  $$('.sec-head h2').forEach(function(h){
    if(h.hasAttribute('data-k') || h.querySelector('[data-k]')) return;
    splitText(h, 'mask');
    G.from(h.querySelectorAll('.sw-i'), {yPercent:110, duration:1, stagger:.05, ease:'power4.out', scrollTrigger:{trigger:h, start:'top 88%', once:true}});
  });

  /* La ventana de la vista previa se abre al entrar */
  G.fromTo('#pv-win', {scale:.92, opacity:.6}, {scale:1, opacity:1, ease:'none', scrollTrigger:{trigger:'#pv-win', start:'top 98%', end:'top 40%', scrub:.6}});

  /* Abanico del hero: sigue al puntero */
  var fan = document.querySelector('.fan');
  if(fan && window.matchMedia('(hover: hover)').matches){
    G.set(fan, {transformPerspective:1000});
    var rx = G.quickTo(fan, 'rotationX', {duration:.8, ease:'power3.out'}), ry = G.quickTo(fan, 'rotationY', {duration:.8, ease:'power3.out'});
    document.querySelector('.hero').addEventListener('pointermove', function(e){
      var r = fan.getBoundingClientRect();
      ry(((e.clientX - (r.left + r.width/2)) / window.innerWidth) * 16);
      rx(-((e.clientY - (r.top + r.height/2)) / window.innerHeight) * 12);
    });
    document.querySelector('.hero').addEventListener('pointerleave', function(){ rx(0); ry(0); });
  }

  /* Cronograma: la línea avanza y marca la semana en curso */
  var fill = document.querySelector('.wk-fill');
  ScrollTrigger.create({trigger:'#weeks', start:'top 60%', end:'bottom 60%', onUpdate:function(self){
    if(fill) G.set(fill, {scaleY:self.progress});
    var mid = window.innerHeight*.6;
    $$('#weeks .wk2').forEach(function(li){ li.classList.toggle('on', li.getBoundingClientRect().top < mid); });
  }});
  if(fill) G.set(fill, {scaleY:0});

  /* Pagos: cada hito entra con su monto */
  ScrollTrigger.create({trigger:'#hitos', start:'top 85%', once:true, onEnter:function(){ G.from('#hitos .h-pay b', {y:20, opacity:0, duration:.7, stagger:.1, ease:'back.out(2)'}); }});

  /* La firma de Hako se escribe sola */
  G.fromTo('.sig-hako', {clipPath:'inset(0 100% 0 0)'}, {clipPath:'inset(0 0% 0 0)', duration:1.8, ease:'power2.inOut', scrollTrigger:{trigger:'.sig-hako', start:'top 85%', once:true}});

  /* Los planes se inclinan apenas con el puntero */
  if(window.matchMedia('(hover: hover)').matches) $$('.plan, .stk, .req').forEach(function(card){
    var tx = G.quickTo(card, 'rotationY', {duration:.6, ease:'power3.out'}), ty = G.quickTo(card, 'rotationX', {duration:.6, ease:'power3.out'});
    G.set(card, {transformPerspective:1200});
    card.addEventListener('pointerenter', function(){ G.set(card, {transformPerspective:1200}); });
    card.addEventListener('pointermove', function(e){ var r = card.getBoundingClientRect(); tx(((e.clientX-r.left)/r.width-.5)*5); ty(-((e.clientY-r.top)/r.height-.5)*5); });
    card.addEventListener('pointerleave', function(){ tx(0); ty(0); });
  });
})();
