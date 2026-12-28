(function (g) {
  const T = { pc: [1280, 800], tab: [820, 1040], tel: [390, 780] };
  const cargar = v => { const f = v.firstElementChild; if (f && f.dataset.src) { f.src = f.dataset.src; delete f.dataset.src; } };
  const Ap = g.Aparato = {
    url: (p, m) => `index.html?marco=1&p=${p}${m ? '#/' + m : ''}`,
    poner(el, tipo, p, m, nota) {
      const [w, h] = T[tipo], t = D.PUESTOS.find(x => x.id === p).t;
      el.innerHTML = `<div class="marco-d" ${tipo === 'tel' ? 'style="max-width:380px;margin:0 auto"' : ''}><div class="vis" data-w="${w}" data-h="${h}"><iframe title="Pantalla de ${U.esc(t)}" width="${w}" height="${h}" data-src="${Ap.url(p, m)}"></iframe></div></div>${nota ? `<figcaption class="pie-d">${U.esc(nota)}</figcaption>` : ''}`;
      Ap.medir(); const v = el.querySelector('.vis'), r = v.getBoundingClientRect(); if (r.top < innerHeight + 300 && r.bottom > -300) cargar(v); else ver.observe(v);
    },
    medir() { document.querySelectorAll('.vis').forEach(v => { const k = v.clientWidth / +v.dataset.w, f = v.firstElementChild; if (!k) return; f.style.transform = `scale(${k})`; v.style.height = Math.round(k * +v.dataset.h) + 'px'; }); }
  };
  const ver = new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting) return; cargar(x.target); ver.unobserve(x.target); }), { rootMargin: '300px' });
  addEventListener('resize', () => Ap.medir());
  const b = document.getElementById('tema');
  if (b) { const p = () => b.innerHTML = U.ic(Tema.oscuro() ? 'sun' : 'moon'); p(); b.addEventListener('click', () => { Tema.cambiar(); p(); }); }
})(window);
