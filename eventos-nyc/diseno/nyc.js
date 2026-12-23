/* Eventos NYC · prototipo navegable */
(function () {
  class DCLogic {
    constructor(p) { this.props = p || {}; this.state = {}; }
    setState(o) { Object.assign(this.state, typeof o === 'function' ? o(this.state) : o); if (this._r) this._r(); }
  }
  const BOOL = /^(disabled|checked|selected|hidden|readonly|required|open|multiple)$/i;
  const HOLE = /\{\{([\s\S]+?)\}\}/g;
  const cache = new Map();
  function ev(expr, scope) {
    let f = cache.get(expr);
    if (!f) { f = new Function('s', 'with (s) { return (' + expr + '); }'); cache.set(expr, f); }
    try { return f(scope); } catch (e) { return undefined; }
  }
  function single(v) { const m = v.match(/^\s*\{\{([\s\S]+?)\}\}\s*$/); return m ? m[1] : null; }
  function interp(v, scope) { return v.replace(HOLE, (_, e) => { const r = ev(e, scope); return r == null ? '' : String(r); }); }

  const comps = {};
  function loadClass(src) { return new Function('DCLogic', src + '\nreturn Component;')(DCLogic); }
  document.querySelectorAll('template[data-comp]').forEach((t) => {
    const s = document.querySelector('script[data-for="' + t.dataset.comp + '"]');
    comps[t.dataset.comp] = { tpl: t, cls: s ? loadClass(s.textContent) : null };
  });

  function renderChildren(src, scope, out) { src.childNodes.forEach((n) => renderNode(n, scope, out)); }
  function renderNode(n, scope, out) {
    if (n.nodeType === 3) { out.appendChild(document.createTextNode(n.nodeValue.includes('{{') ? interp(n.nodeValue, scope) : n.nodeValue)); return; }
    if (n.nodeType !== 1) return;
    let tag = n.localName;
    let kids = n;
    if (tag === 'template' && n.dataset.sc) { tag = 'sc-' + n.dataset.sc; kids = n.content; }
    if (tag === 'sc-for') {
      const list = ev(single(n.getAttribute('list')) || 'undefined', scope) || [];
      const as = n.getAttribute('as') || 'item';
      list.forEach((item, i) => { const s2 = Object.create(scope); s2[as] = item; s2.$index = i; renderChildren(kids, s2, out); });
      return;
    }
    if (tag === 'sc-if') {
      const v = n.getAttribute('value'); const e = single(v);
      if (e ? ev(e, scope) : v === 'true') renderChildren(kids, scope, out);
      return;
    }
    if (tag === 'dc-import') {
      const c = comps[n.getAttribute('name')]; if (!c) return;
      const props = {};
      for (const a of n.attributes) {
        if (a.name === 'name' || a.name.startsWith('hint-')) continue;
        const e = single(a.value); props[a.name] = e ? ev(e, scope) : (a.value.includes('{{') ? interp(a.value, scope) : a.value);
      }
      const inst = c.cls ? new c.cls(props) : null;
      const vals = inst && inst.renderVals ? inst.renderVals() : {};
      renderChildren(c.tpl.content, Object.assign(Object.create(null), props, vals), out);
      return;
    }
    const el = n.cloneNode(false);
    for (const a of Array.from(el.attributes)) {
      if (a.name.startsWith('hint-')) { el.removeAttribute(a.name); continue; }
      if (!a.value.includes('{{')) continue;
      const e = single(a.value);
      if (/^on[a-z]+$/i.test(a.name)) {
        el.removeAttribute(a.name);
        const fn = e ? ev(e, scope) : null;
        if (typeof fn === 'function') {
          const type = a.name.slice(2).toLowerCase();
          el.addEventListener(type, (evt) => { if (type === 'submit') evt.preventDefault(); fn(evt); });
        }
        continue;
      }
      const v = e ? ev(e, scope) : interp(a.value, scope);
      if (v === false || v == null || (v === 'false' && BOOL.test(a.name))) el.removeAttribute(a.name);
      else el.setAttribute(a.name, v === true ? '' : String(v));
      if (a.name === 'value' && 'value' in el) el.value = v == null ? '' : String(v);
    }
    if (tag === 'template') { el.content.appendChild(n.content.cloneNode(true)); }
    else renderChildren(n, scope, el);
    if (tag === 'select') {
      const sel = n.getAttribute('value'); if (sel) el.value = el.getAttribute('value') || '';
    }
    out.appendChild(el);
  }

  function boot() {
    const tpl = document.getElementById('dc-root');
    const s = document.querySelector('script[data-for="$root"]');
    const root = document.getElementById('app');
    const Cls = s ? loadClass(s.textContent) : null;
    const inst = Cls ? new Cls({}) : null;
    let first = true;
    const draw = () => {
      const keep = {};
      root.querySelectorAll('input[id],select[id],textarea[id]').forEach((x) => { keep[x.id] = x.value; });
      const focus = document.activeElement && document.activeElement.id;
      const vals = inst && inst.renderVals ? inst.renderVals() : {};
      const frag = document.createDocumentFragment();
      renderChildren(tpl.content, Object.assign(Object.create(null), vals), frag);
      root.replaceChildren(frag);
      if (!first) {
        document.documentElement.classList.add('dcr');
        Object.keys(keep).forEach((id) => { const x = document.getElementById(id); if (x && x.type !== 'file') x.value = keep[id]; });
        if (focus) { const x = document.getElementById(focus); if (x) x.focus(); }
      }
      first = false;
    };
    if (inst) inst._r = draw;
    draw();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
