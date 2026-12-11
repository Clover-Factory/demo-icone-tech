/*!
 * dc-lite — micro-moteur de rendu pour les maquettes Icone Technologies.
 * Lit le gabarit <template id="dc">, relie les {{ trous }}, <sc-for>, <sc-if>
 * et les événements (onClick, onMouseEnter, onFocus, onSubmit…) à la classe
 * Component de la page. Mises à jour ciblées : pas de re-rendu global.
 */
(function () {
  'use strict';
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var SINGLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  var EVENTS = { onclick: 'click', onmouseenter: 'mouseenter', onfocus: 'focus', onsubmit: 'submit', oninput: 'input', onchange: 'change' };

  function literal(expr) {
    if (expr === 'true') return { ok: true, v: true };
    if (expr === 'false') return { ok: true, v: false };
    if (expr === 'null') return { ok: true, v: null };
    if (/^-?\d+(\.\d+)?$/.test(expr)) return { ok: true, v: Number(expr) };
    if (/^(['"]).*\1$/.test(expr)) return { ok: true, v: expr.slice(1, -1) };
    return { ok: false };
  }
  function resolve(expr, ctx) {
    var lit = literal(expr);
    if (lit.ok) return lit.v;
    var parts = expr.split('.');
    var locals = ctx.locals();
    var cur = Object.prototype.hasOwnProperty.call(locals, parts[0]) ? locals[parts[0]] : ctx.vals()[parts[0]];
    for (var i = 1; i < parts.length && cur != null; i++) cur = cur[parts[i]];
    return cur;
  }
  function interp(tpl, ctx) {
    return tpl.replace(HOLE, function (_, e) { var v = resolve(e, ctx); return v == null ? '' : String(v); });
  }

  function compile(root, ctx, out) {
    var walker = [];
    (function collect(node) {
      var kids = Array.prototype.slice.call(node.childNodes);
      for (var i = 0; i < kids.length; i++) walker.push(kids[i]);
    })(root);
    while (walker.length) {
      var n = walker.shift();
      if (n.nodeType === 3) {
        if (n.nodeValue.indexOf('{{') !== -1) {
          (function (node, tpl) { out.push(function () { var t = interp(tpl, ctx); if (node.nodeValue !== t) node.nodeValue = t; }); })(n, n.nodeValue);
        }
        continue;
      }
      if (n.nodeType !== 1) continue;
      var tag = n.tagName.toLowerCase();
      if (tag === 'sc-for') { out.push(compileFor(n, ctx)); continue; }
      if (tag === 'sc-if') { out.push(compileIf(n, ctx)); continue; }
      var attrs = Array.prototype.slice.call(n.attributes);
      for (var a = 0; a < attrs.length; a++) {
        var name = attrs[a].name, val = attrs[a].value;
        if (name.indexOf('hint-') === 0) { n.removeAttribute(name); continue; }
        if (EVENTS[name]) {
          n.removeAttribute(name);
          var m = SINGLE.exec(val);
          if (m) (function (el, type, expr) {
            el.addEventListener(type, function (ev) { var fn = resolve(expr, ctx); if (typeof fn === 'function') fn(ev); });
          })(n, EVENTS[name], m[1]);
          continue;
        }
        if (val.indexOf('{{') === -1) continue;
        (function (el, attr, tpl) {
          var single = SINGLE.exec(tpl);
          out.push(function () {
            if (single) {
              var v = resolve(single[1], ctx);
              if (v === false || v == null) { if (el.hasAttribute(attr)) el.removeAttribute(attr); }
              else { var s = v === true ? '' : String(v); if (el.getAttribute(attr) !== s) el.setAttribute(attr, s); }
            } else {
              var s2 = interp(tpl, ctx);
              if (el.getAttribute(attr) !== s2) el.setAttribute(attr, s2);
            }
          });
        })(n, name, val);
      }
      var kids = Array.prototype.slice.call(n.childNodes);
      for (var k = kids.length - 1; k >= 0; k--) walker.unshift(kids[k]);
    }
    return out;
  }

  function fragOf(el) {
    var f = document.createDocumentFragment();
    while (el.firstChild) f.appendChild(el.firstChild);
    return f;
  }
  function anchors(el, label) {
    var start = document.createComment(label), end = document.createComment('/' + label);
    el.parentNode.insertBefore(start, el);
    el.parentNode.insertBefore(end, el);
    el.parentNode.removeChild(el);
    return { start: start, end: end };
  }
  function clear(a) { while (a.start.nextSibling && a.start.nextSibling !== a.end) a.start.parentNode.removeChild(a.start.nextSibling); }
  function child(ctx, own) {
    return { vals: ctx.vals, locals: function () { var o = {}, p = ctx.locals(), k; for (k in p) o[k] = p[k]; for (k in own.v) o[k] = own.v[k]; return o; } };
  }

  function compileFor(el, ctx) {
    var m = SINGLE.exec(el.getAttribute('list') || ''), as = el.getAttribute('as') || 'item';
    var tpl = fragOf(el), a = anchors(el, 'sc-for'), inst = [];
    return function () {
      var list = (m && resolve(m[1], ctx)) || [];
      if (list.length !== inst.length) {
        clear(a); inst = [];
        for (var i = 0; i < list.length; i++) {
          var own = { v: {} }, f = tpl.cloneNode(true), c = child(ctx, own);
          inst.push({ own: own, b: compile(f, c, []) });
          a.end.parentNode.insertBefore(f, a.end);
        }
      }
      for (var j = 0; j < inst.length; j++) {
        inst[j].own.v[as] = list[j]; inst[j].own.v.$index = j;
        for (var q = 0; q < inst[j].b.length; q++) inst[j].b[q]();
      }
    };
  }
  function compileIf(el, ctx) {
    var m = SINGLE.exec(el.getAttribute('value') || '');
    var tpl = fragOf(el), a = anchors(el, 'sc-if'), inst = null;
    return function () {
      var on = !!(m && resolve(m[1], ctx));
      if (on && !inst) {
        var f = tpl.cloneNode(true);
        inst = compile(f, ctx, []);
        a.end.parentNode.insertBefore(f, a.end);
      } else if (!on && inst) { clear(a); inst = null; }
      if (inst) for (var i = 0; i < inst.length; i++) inst[i]();
    };
  }

  function DCLogic(props) { this.props = props || {}; this.state = {}; }
  DCLogic.prototype.setState = function (patch) {
    var p = typeof patch === 'function' ? patch(this.state) : patch, k;
    var next = {}; for (k in this.state) next[k] = this.state[k]; for (k in p) next[k] = p[k];
    this.state = next; this.__schedule && this.__schedule();
  };
  DCLogic.prototype.forceUpdate = function () { this.__schedule && this.__schedule(); };
  window.DCLogic = DCLogic;

  window.DC = {
    mount: function (Component) {
      var tpl = document.getElementById('dc'), host = document.getElementById('app');
      var comp = new Component({}), vals = {};
      var ctx = { vals: function () { return vals; }, locals: function () { return {}; } };
      var frag = tpl.content.cloneNode(true);
      var bindings = compile(frag, ctx, []);
      var queued = false;
      function update() { queued = false; vals = comp.renderVals() || {}; for (var i = 0; i < bindings.length; i++) bindings[i](); }
      comp.__schedule = function () { if (!queued) { queued = true; Promise.resolve().then(update); } };
      vals = comp.renderVals() || {};
      for (var i = 0; i < bindings.length; i++) bindings[i]();
      host.appendChild(frag);
      if (comp.componentDidMount) comp.componentDidMount();
    }
  };
})();
