(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap;
  var anim = !!G && !reduce;
  var mode = 'h';

  /* Anillos del diagnóstico */
  var C = 2*Math.PI*27;
  document.querySelectorAll('.ring .pr').forEach(function(c){
    var v = +c.dataset.v; c.style.strokeDasharray = C; c.style.strokeDashoffset = anim ? C : C*(1-v/100);
    if(anim) G.to(c,{strokeDashoffset:C*(1-v/100),duration:1.6,delay:.6,ease:'power3.out'});
  });

  /* Segmented control */
  function segment(root, onPick){
    var thumb = root.querySelector('.thumb'), btns = root.querySelectorAll('button');
    function place(b){ thumb.style.width = b.offsetWidth+'px'; thumb.style.transform = 'translateX('+(b.offsetLeft-4)+'px)'; }
    btns.forEach(function(b){
      b.addEventListener('click',function(){
        btns.forEach(function(o){ o.setAttribute('aria-selected', o===b ? 'true' : 'false'); });
        place(b); onPick(b);
      });
    });
    function current(){ return root.querySelector('[aria-selected="true"]'); }
    place(current());
    window.addEventListener('resize',function(){ place(current()); });
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ place(current()); });
  }

  /* Forma de pago: todos los montos se actualizan solos */
  segment(document.getElementById('seg-pay'), function(b){
    mode = b.dataset.m;
    document.querySelectorAll('.pv').forEach(function(el){ el.textContent = el.dataset[mode]; });
    document.querySelectorAll('.pv-html').forEach(function(el){ el.innerHTML = el.dataset[mode]; el.classList.toggle('c4', mode==='c'); });
    document.querySelectorAll('.pv-row').forEach(function(el){ el.hidden = el.dataset.only !== mode; });
    if(anim) G.fromTo('.pv, .pv-html > div, .pv-row:not([hidden])',{opacity:.25,y:4},{opacity:1,y:0,duration:.45,stagger:.01,ease:'power2.out'});
  });

  /* Demo de WCK */
  (function(){
    var T = {
      es:{name:'Apart Matute Bustillo',desc:'Departamento para cuatro, a 200 metros de Playa Bonita, con el lago Nahuel Huapi enfrente.',promo:'15 % off en 7 noches',from:'Por noche, desde',book:'Reservar',pp:'personas',url:'/apart-bustillo/',
        s:{wifi:'Wi-Fi',park:'Cochera',grill:'Parrilla',pool:'Pileta',lake:'Vista al lago'}},
      en:{name:'Apart Matute Bustillo',desc:'Apartment for four, 200 meters from Playa Bonita, facing Lake Nahuel Huapi.',promo:'15% off 7 nights',from:'Per night, from',book:'Book now',pp:'guests',url:'/en/apart-bustillo/',
        s:{wifi:'Wi-Fi',park:'Parking',grill:'Grill',pool:'Pool',lake:'Lake view'}},
      pt:{name:'Apart Matute Bustillo',desc:'Apartamento para quatro, a 200 metros da Playa Bonita, de frente para o lago Nahuel Huapi.',promo:'15% off em 7 noites',from:'Por noite, a partir de',book:'Reservar',pp:'pessoas',url:'/pt-br/apart-bustillo/',
        s:{wifi:'Wi-Fi',park:'Garagem',grill:'Churrasqueira',pool:'Piscina',lake:'Vista do lago'}}
    };
    var lang = 'es', cap = 4, price = 95000;
    function $(id){ return document.getElementById(id); }
    var nameIn = $('w-name'), descIn = $('w-desc'), promoIn = $('w-promo-t'), capIn = $('w-cap'), priceIn = $('w-price'), promoOn = $('w-promo');
    function load(){
      var t = T[lang];
      nameIn.value = t.name; descIn.value = t.desc; promoIn.value = t.promo;
      capIn.value = cap; priceIn.value = price;
      document.querySelectorAll('#w-srv [data-s]').forEach(function(s){ s.textContent = t.s[s.dataset.s]; });
    }
    function save(){ var t = T[lang]; t.name = nameIn.value; t.desc = descIn.value; t.promo = promoIn.value; cap = +capIn.value || 1; price = +priceIn.value || 0; }
    function render(){
      var t = T[lang];
      $('p-url').textContent = 'apartbungalowsmatute.com' + t.url;
      $('p-name').textContent = nameIn.value || '—';
      $('p-desc').textContent = descIn.value;
      var p = $('p-promo'); p.textContent = promoIn.value; p.hidden = !promoOn.checked || !promoIn.value.trim();
      $('p-from').textContent = t.from;
      $('p-price').textContent = '$ ' + (+priceIn.value||0).toLocaleString('es-AR');
      $('p-book').textContent = t.book;
      var meta = [(+capIn.value||1) + ' ' + t.pp];
      document.querySelectorAll('#w-srv input:checked').forEach(function(c){ meta.push(t.s[c.value]); });
      var m = $('p-meta'); m.textContent = '';
      meta.forEach(function(x){ var s = document.createElement('span'); s.textContent = x; m.appendChild(s); });
    }
    function dirty(){ $('w-saved').textContent = 'Cambios sin guardar'; render(); }
    ['w-name','w-desc','w-promo-t','w-cap','w-price'].forEach(function(id){ $(id).addEventListener('input', dirty); });
    promoOn.addEventListener('change', dirty);
    document.querySelectorAll('#w-srv input').forEach(function(c){ c.addEventListener('change', dirty); });
    document.querySelectorAll('.lang button').forEach(function(b){
      b.addEventListener('click',function(){
        save(); lang = b.dataset.l;
        document.querySelectorAll('.lang button').forEach(function(o){ o.setAttribute('aria-pressed', o===b ? 'true' : 'false'); });
        load(); render();
        if(anim) G.fromTo('#p-unit',{opacity:.4,y:6},{opacity:1,y:0,duration:.45,ease:'power2.out'});
      });
    });
    document.querySelectorAll('#w-pics [data-p]').forEach(function(s){
      s.style.cursor = 'pointer';
      s.addEventListener('click',function(){ $('p-pic').querySelector('use').setAttribute('href','#'+s.dataset.p); dirty(); });
    });
    $('w-save').addEventListener('click',function(){
      save(); var d = new Date();
      $('w-saved').textContent = 'Actualizado a las ' + String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0');
      var u = $('p-unit'); u.classList.remove('flash'); void u.offsetWidth; u.classList.add('flash');
    });
    load(); render();
  })();

  /* Firma */
  (function(){
    var form = document.getElementById('sign-form'); if(!form) return;
    var pad = document.getElementById('s-pad'), ctx = pad.getContext('2d'), hint = document.getElementById('s-hint');
    var drawing = false, drawn = false, strokes = [], cur = null;
    var dateIn = document.getElementById('s-date');
    try{ var d = new Date(); dateIn.value = String(d.getDate()).padStart(2,'0')+'/'+String(d.getMonth()+1).padStart(2,'0')+'/'+d.getFullYear(); }catch(e){}
    function ink(){ return getComputedStyle(document.documentElement).getPropertyValue('--fg').trim() || '#000'; }
    function size(){
      var r = pad.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      pad.width = Math.max(1, Math.round(r.width*dpr)); pad.height = Math.max(1, Math.round(r.height*dpr));
      ctx.setTransform(dpr,0,0,dpr,0,0); redraw();
    }
    function redraw(){
      ctx.clearRect(0,0,pad.width,pad.height);
      ctx.strokeStyle = ink(); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      strokes.forEach(function(s){ ctx.beginPath(); s.forEach(function(p,i){ i ? ctx.lineTo(p[0],p[1]) : ctx.moveTo(p[0],p[1]); }); ctx.stroke(); });
    }
    function pos(e){ var r = pad.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; }
    pad.addEventListener('pointerdown',function(e){ if(form.dataset.locked) return; drawing = true; cur = [pos(e)]; strokes.push(cur); pad.setPointerCapture(e.pointerId); hint.hidden = true; });
    pad.addEventListener('pointermove',function(e){ if(!drawing) return; cur.push(pos(e)); drawn = true; redraw(); });
    ['pointerup','pointercancel','pointerleave'].forEach(function(ev){ pad.addEventListener(ev,function(){ drawing = false; }); });
    document.getElementById('s-clear').addEventListener('click',function(){ if(form.dataset.locked) return; strokes = []; drawn = false; hint.hidden = false; redraw(); });
    window.addEventListener('resize', size);
    if(window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', redraw);
    size();
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var name = document.getElementById('s-name').value.trim(), ok = document.getElementById('s-ok').checked, err = document.getElementById('s-err');
      var miss = [];
      if(!name) miss.push('tu nombre y apellido');
      if(!drawn) miss.push('la firma');
      if(!ok) miss.push('marcar la aceptación');
      if(miss.length){ err.textContent = 'Falta completar ' + miss.join(', ') + '.'; err.hidden = false; return; }
      err.hidden = true;
      var role = document.getElementById('s-role').value.trim(), doc = document.getElementById('s-doc').value.trim(), fecha = dateIn.value || '';
      var now = new Date(), hora = String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
      var plan = mode === 'c' ? 'US$ 780 en 4 cuotas de US$ 195' : 'US$ 750 por hitos';
      document.getElementById('s-summary').textContent = name + (role ? ' ('+role+')' : '') + (doc ? ' · DNI/CUIT ' + doc : '') + ' aceptó la propuesta de ' + plan + ' el ' + fecha + ' a las ' + hora + '.';
      form.dataset.locked = '1';
      form.querySelectorAll('input').forEach(function(i){ i.disabled = true; });
      document.querySelectorAll('#seg-pay button').forEach(function(b){ b.disabled = true; });
      document.getElementById('s-submit').hidden = true;
      var st = document.getElementById('sign-state'); st.textContent = 'Firmado'; st.className = 'chip c-ok';
      var done = document.getElementById('s-done'); done.hidden = false;
      if(anim) G.fromTo(done,{y:12,opacity:0,scale:.98},{y:0,opacity:1,scale:1,duration:.6,ease:'back.out(1.6)'});
      var txt = 'Hola Lucas, acepto la propuesta del sitio de Apart Matute (' + plan + ', mantenimiento US$ 60 por mes).\n'
        + 'Nombre: ' + name + (role ? ' · ' + role : '') + '\n'
        + (doc ? 'DNI/CUIT: ' + doc + '\n' : '')
        + 'Firmado el ' + fecha + ' a las ' + hora + '.';
      document.getElementById('s-wa').href = 'https://wa.me/5491152400334?text=' + encodeURIComponent(txt);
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
    .from('.diag',{y:40,opacity:0,scale:.96,duration:1.1},'-=1')
    .from('.ring',{y:14,opacity:0,duration:.7,stagger:.08,ease:'back.out(1.6)'},'-=.7');

  if(!window.ScrollTrigger) return;
  var fold = window.innerHeight*0.92;
  document.querySelectorAll('.rv').forEach(function(el){
    if(el.getBoundingClientRect().top > fold) G.set(el,{y:34,opacity:0});
  });
  ScrollTrigger.batch('.rv',{
    start:'top 92%', once:true,
    onEnter:function(b){ G.to(b,{y:0,opacity:1,duration:.9,stagger:.07,ease:'power3.out',overwrite:true}); }
  });
  G.from('.gantt .gb',{scaleX:0,duration:.9,stagger:.07,ease:'power3.out',scrollTrigger:{trigger:'.gantt',start:'top 82%',once:true}});
  G.to('.diag',{y:-40,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
})();
