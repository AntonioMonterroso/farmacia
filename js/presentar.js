(function () {
  const $ = s => document.getElementById(s), op = D.PUESTOS.map(p => [p.id, p.t]);
  const ps = [['pc', 'mostrador'], ['tab', 'socio'], ['tel', 'caja']], angosto = matchMedia('(max-width: 760px)');
  $('nom').textContent = M.db.config.nombre;
  const uno = i => { const f = $('vivo').children[i], [t, p] = ps[i]; Aparato.poner(f.lastElementChild, angosto.matches ? 'tel' : t, p); };
  const cab = i => $('vivo').children[i].firstElementChild.innerHTML = U.lista('ap' + i, op, ps[i][1], { corta: true, t: 'Puesto de esta pantalla' });
  $('vivo').innerHTML = ps.map(() => '<div><div class="ap-t"></div><figure></figure></div>').join('');
  ps.forEach((x, i) => { cab(i); uno(i); });
  window.A = { poner(k, v) { const i = +k.slice(2); ps[i][1] = v; cab(i); uno(i); } };
  angosto.addEventListener('change', () => ps.forEach((x, i) => uno(i)));
  let r = 0, n = 0;
  const bot = () => $('pico').innerHTML = U.ic(r ? 'pause' : 'play') + `<span>${r ? 'Pausar' : 'Hora pico'}</span>`;
  const paso = () => { const x = M.simular(); if (x && x.txt) { n++; $('nOps').textContent = `${U.n(n)} ${n === 1 ? 'operación' : 'operaciones'}`; $('ult').textContent = x.txt; } };
  $('pico').addEventListener('click', () => { if (r) { clearInterval(r); r = 0; } else { paso(); r = setInterval(paso, 1300); } bot(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && r) { clearInterval(r); r = 0; bot(); } });
  bot();
})();
