(g => {
  const raiz = document.documentElement, menos = matchMedia('(prefers-reduced-motion: reduce)');
  const SALE = 'cubic-bezier(.23, 1, .32, 1)', PASA = 'cubic-bezier(.77, 0, .175, 1)';
  const nivel = () => raiz.dataset.mov === 'no' ? 0 : menos.matches ? 1 : 2;
  const anima = (el, pasos, ms, curva = SALE, mas = {}) => el.animate(pasos, { duration: ms, easing: curva, ...mas });
  const llave = b => [b.dataset.a || b.dataset.pon, b.dataset.id || b.dataset.v].join('|');
  const lista = (el, s) => [...el.querySelectorAll(s)];
  const grupos = el => lista(el, '.pasos-t, .seg').map(x => { const bs = [...x.children]; return { x, bs, k: bs.map(llave).join(), n: bs.findIndex(b => b.getAttribute('aria-pressed') === 'true') }; }).filter(x => x.n >= 0);
  const caja = b => ({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth });
  const antes = el => {
    if (!nivel()) return null;
    return {
      gr: new Map(grupos(el).map(q => [q.k, { n: q.n, c: caja(q.bs[q.n]) }])),
      ab: new Map(lista(el, '[aria-expanded][data-a][data-id]').map(b => [llave(b), { v: b.getAttribute('aria-expanded'), h: b.parentElement.offsetHeight }])),
      sw: new Map(lista(el, '.inter[role=switch]').map(b => [llave(b), { v: b.getAttribute('aria-checked'), c: getComputedStyle(b.querySelector('i')).backgroundColor }])),
      av: lista(el, '.av-n u i').map(i => getComputedStyle(i).transform)
    };
  };
  const pastilla = (q, a) => {
    const b = q.bs[q.n], c = caja(b), s = getComputedStyle(b);
    if (c.y !== a.c.y || !c.w) return;
    const p = document.createElement('i'); p.className = 'res-p'; p.setAttribute('aria-hidden', 'true');
    p.style.cssText = `left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${b.offsetHeight}px;background:${s.background};box-shadow:${s.boxShadow};border-radius:${s.borderRadius}`;
    q.x.appendChild(p); b.style.background = 'transparent'; b.style.boxShadow = 'none';
    const fin = () => { p.remove(); b.style.transition = 'none'; b.style.background = b.style.boxShadow = ''; void b.offsetWidth; b.style.transition = ''; };
    const m = anima(p, [{ transform: `translateX(${a.c.x - c.x}px) scaleX(${a.c.w / c.w})` }, { transform: 'none' }], 240, PASA); m.onfinish = m.oncancel = fin;
  };
  const contenido = (tabs, dir) => { let n = tabs.nextElementSibling; while (n) { anima(n, nivel() === 2 ? [{ opacity: 0, transform: `translateX(${dir * 12}px)` }, { opacity: 1, transform: 'none' }] : [{ opacity: 0 }, { opacity: 1 }], 220); n = n.nextElementSibling; } };
  const despues = (el, a) => {
    const v = nivel(); if (!a || !v) return;
    grupos(el).forEach(q => { const o = a.gr.get(q.k); if (!o || o.n === q.n) return; if (v === 2) pastilla(q, o); if (q.x.classList.contains('pasos-t')) contenido(q.x, Math.sign(q.n - o.n)); });
    lista(el, '[aria-expanded][data-a][data-id]').forEach(b => {
      const o = a.ab.get(llave(b)), abre = b.getAttribute('aria-expanded') === 'true'; if (!o || (o.v === 'true') === abre) return;
      const p = b.parentElement, fl = b.lastElementChild, tr = b.closest('tr');
      if (v === 2 && fl && fl.classList.contains('ic')) anima(fl, [{ transform: `rotate(${abre ? 0 : 180}deg)` }, { transform: `rotate(${abre ? 180 : 0}deg)` }], 200);
      if (tr) { if (abre && tr.nextElementSibling) anima(tr.nextElementSibling, [{ opacity: 0 }, { opacity: 1 }], 200); return; }
      const h = p.offsetHeight; if (v === 2 && h !== o.h) anima(p, [{ height: o.h + 'px', minHeight: 0, overflow: 'clip' }, { height: h + 'px', minHeight: 0, overflow: 'clip' }], abre ? 240 : 180);
      if (abre) { let n = b.nextElementSibling; while (n) { if (!n.classList.contains('mos')) anima(n, [{ opacity: 0 }, { opacity: 1 }], 220); n = n.nextElementSibling; } }
    });
    lista(el, '.inter[role=switch]').forEach(b => {
      const o = a.sw.get(llave(b)), si = b.getAttribute('aria-checked') === 'true'; if (!o || (o.v === 'true') === si) return;
      const i = b.querySelector('i'); anima(i, [{ backgroundColor: o.c }, { backgroundColor: getComputedStyle(i).backgroundColor }], 180);
      if (v === 2) anima(i, [{ transform: `translateX(${si ? 0 : 20}px)` }, { transform: `translateX(${si ? 20 : 0}px)` }], 180, SALE, { pseudoElement: '::after' });
    });
    if (v === 2) lista(el, '.av-n u i').forEach((i, n) => { const t = getComputedStyle(i).transform; if (a.av[n] && a.av[n] !== t) anima(i, [{ transform: a.av[n] }, { transform: t }], 280); });
  };
  const tema = f => { if (!nivel() || !document.startViewTransition || document.hidden) { f(); return; } document.startViewTransition(f); };
  g.Mov = { nivel, antes, despues, tema };
})(window);
