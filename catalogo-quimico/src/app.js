(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = window.gsap;
  var anim = !!G && !reduce;

  /* Opción elegida (o1/o2). Todo lo marcado con data-o1/data-o2 se actualiza solo. */
  var state = {opt:'o1', pay:'h'};
  function pick(el){ var d = el.dataset; var v = d[state.opt+state.pay]; if(v === undefined) v = d[state.opt]; if(v === undefined) v = d[state.pay]; return v; }
  function when(spec){ var o = (spec.match(/o[12]/)||[])[0], m = spec.replace(/o[12]/,''); return (!o || o === state.opt) && (!m || m === state.pay); }
  function placeThumb(seg){ var b = seg.querySelector('[aria-selected="true"]'), t = seg.querySelector('.thumb'); if(!b || !t) return; t.style.width = b.offsetWidth+'px'; t.style.transform = 'translateX('+(b.offsetLeft-4)+'px)'; }
  function apply(first){
    document.body.dataset.opt = state.opt;
    document.querySelectorAll('.seg[data-g]').forEach(function(seg){
      seg.querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-selected', b.dataset.v === state.opt ? 'true' : 'false'); });
      placeThumb(seg);
    });
    document.querySelectorAll('.pv').forEach(function(el){ var v = pick(el); if(v !== undefined) el.textContent = v; });
    document.querySelectorAll('[data-when]').forEach(function(el){ el.hidden = !when(el.dataset.when); });
    document.querySelectorAll('.plans .plan').forEach(function(pl){ var on = pl.dataset.plan === state.opt; pl.classList.toggle('sel', on); var b = pl.querySelector('.choose'); b.textContent = on ? 'Opción elegida' : 'Elegir esta opción'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if(!first && anim){ G.fromTo('.pv',{opacity:.3},{opacity:1,duration:.45,ease:'power2.out'}); if(window.ScrollTrigger) ScrollTrigger.refresh(); }
  }
  document.querySelectorAll('.seg[data-g] button').forEach(function(b){ b.addEventListener('click',function(){ state.opt = b.dataset.v; apply(); }); });
  document.querySelectorAll('.choose').forEach(function(b){ b.addEventListener('click',function(){ state.opt = b.dataset.choose; apply(); }); });
  window.addEventListener('resize',function(){ document.querySelectorAll('.seg[data-g]').forEach(placeThumb); });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ document.querySelectorAll('.seg[data-g]').forEach(placeThumb); });
  apply(true);

  /* Demo del catálogo: buscar, filtrar y armar una cotización. Datos de ejemplo. */
  (function(){
    var P = [
      {n:'Acetona',f:'Solventes',cas:'67-64-1',spec:'Pureza 99.5 %',pres:'Tambor 200 L',use:'limpieza industrial pinturas'},
      {n:'Alcohol isopropílico',f:'Solventes',cas:'67-63-0',spec:'Pureza 99.8 %',pres:'Garrafa 20 L',use:'limpieza electrónica desinfección'},
      {n:'Ácido cítrico anhidro',f:'Ácidos',cas:'77-92-9',spec:'Grado alimenticio',pres:'Saco 25 kg',use:'alimentos bebidas'},
      {n:'Ácido sulfúrico',f:'Ácidos',cas:'7664-93-9',spec:'Concentración 98 %',pres:'Garrafa 20 L',use:'tratamiento de agua minería'},
      {n:'Hidróxido de sodio',f:'Bases',cas:'1310-73-2',spec:'Escamas 99 %',pres:'Saco 25 kg',use:'detergentes tratamiento de agua'},
      {n:'Glicerina USP',f:'Aditivos',cas:'56-81-5',spec:'Pureza 99.7 %',pres:'Tambor 250 kg',use:'cosmética farmacéutica alimentos'}
    ];
    var list = document.getElementById('d-list'); if(!list) return;
    var q = document.getElementById('d-q'), empty = document.getElementById('d-empty'), count = document.getElementById('d-count'), send = document.getElementById('d-send'), done = document.getElementById('d-done');
    var fam = '', added = {};
    function norm(s){ return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,''); }
    function render(){
      var t = norm(q.value.trim()); list.textContent = ''; var shown = 0;
      P.forEach(function(p, i){
        if(fam && p.f !== fam) return;
        if(t && norm(p.n+' '+p.cas+' '+p.use+' '+p.f).indexOf(t) < 0) return;
        shown++;
        var li = document.createElement('li');
        var info = document.createElement('div');
        var b = document.createElement('b'); b.textContent = p.n;
        var s = document.createElement('small'); s.textContent = 'CAS ' + p.cas + ' · ' + p.spec + ' · ' + p.pres;
        info.appendChild(b); info.appendChild(s);
        var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'd-add' + (added[i] ? ' on' : '');
        btn.textContent = added[i] ? 'Agregado' : '+ Cotizar';
        btn.setAttribute('aria-pressed', added[i] ? 'true' : 'false');
        btn.addEventListener('click', function(){ if(added[i]) delete added[i]; else added[i] = 1; done.hidden = true; render(); });
        li.appendChild(info); li.appendChild(btn); list.appendChild(li);
      });
      empty.hidden = shown > 0;
      var n = Object.keys(added).length;
      count.textContent = n + (n === 1 ? ' producto' : ' productos');
      send.disabled = n === 0;
    }
    q.addEventListener('input', render);
    document.querySelectorAll('#d-fam button').forEach(function(b){
      b.addEventListener('click', function(){
        fam = b.dataset.f;
        document.querySelectorAll('#d-fam button').forEach(function(o){ o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        render();
      });
    });
    send.addEventListener('click', function(){
      added = {}; render(); done.hidden = false;
      if(anim) G.fromTo(done,{y:8,opacity:0},{y:0,opacity:1,duration:.5,ease:'power2.out'});
    });
    render();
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
    .from('.diag',{y:40,opacity:0,scale:.96,duration:1.1},'-=1');
  if(!window.ScrollTrigger) return;
  var fold = window.innerHeight*0.92;
  document.querySelectorAll('.rv').forEach(function(el){ if(el.getBoundingClientRect().top > fold) G.set(el,{y:34,opacity:0}); });
  ScrollTrigger.batch('.rv',{ start:'top 92%', once:true, onEnter:function(b){ G.to(b,{y:0,opacity:1,duration:.9,stagger:.07,ease:'power3.out',overwrite:true}); } });
})();
