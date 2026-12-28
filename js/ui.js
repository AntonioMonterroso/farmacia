(function (g) {
  const U = {};
  const e = U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const f2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), f0 = new Intl.NumberFormat('en-US');
  U.Q = n => (n < 0 ? '-' : '') + 'Q\u00a0' + f2.format(Math.abs(n || 0));
  U.num = n => { const x = D.r2(n), v = f2.format(Math.abs(x)); return x < 0 ? `(${v})` : v; };
  U.n = n => f0.format(n || 0);
  U.ajusta = raiz => {
    const l = [...raiz.querySelectorAll('.num, b, strong')].filter(x => !x.children.length && /^[-(]?(Q\s)?[\d,]{9,}\.\d\d\)?$/.test(x.textContent.trim()));
    l.forEach(x => {
      if (x.textContent.length > 15) x.classList.add('largo');
      const p = x.parentElement, s = getComputedStyle(p), hay = p.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); if (!hay || s.display === 'inline') return;
      const r = document.createRange(); r.selectNodeContents(x); x.style.whiteSpace = 'nowrap'; const w = r.getBoundingClientRect().width;
      if (w > hay) x.style.fontSize = Math.max(11, Math.floor(parseFloat(getComputedStyle(x).fontSize) * hay / w * 10 - 1) / 10) + 'px';
    });
  };
  const dd = n => String(n).padStart(2, '0');
  U.fecha = t => { if (!t) return '—'; const d = new Date(t); return `${dd(d.getDate())}/${dd(d.getMonth() + 1)}/${d.getFullYear()}`; };
  U.hora = t => { const d = new Date(t); return `${dd(d.getHours())}:${dd(d.getMinutes())}`; };
  U.iso = t => { const d = new Date(t); return `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}`; };
  U.deIso = s => { if (!/^\d{4}-\d\d-\d\d$/.test(s)) return 0; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
  U.MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  U.norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  U.hay = (q, ...t) => { const x = U.norm(t.join(' ')); return U.norm(q).split(/\s+/).every(w => x.includes(w)); };
  U.ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n] || ''}</svg>`;
  U.et = (t, c = '') => `<span class="et ${c}">${e(t)}</span>`;
  U.btn = (t, a, id = '', o = {}) => `<button type="button" class="btn ${o.c || ''}" data-a="${a}" data-id="${e(id)}" title="${e(o.d || t)}" ${o.off ? 'disabled' : ''}>${o.ic ? U.ic(o.ic) : ''}<span>${e(t)}</span></button>`;
  U.icono = (ic, a, id, d) => `<button type="button" class="icono" data-a="${a}" data-id="${e(id)}" title="${e(d)}" aria-label="${e(d)}">${U.ic(ic)}</button>`;
  U.nota = (t, c = '', ic = 'info') => `<div class="nota ${c}">${U.ic(ic)}<div>${t}</div></div>`;
  U.vacio = (t, s) => `<div class="vacio"><b>${e(t)}</b>${e(s)}</div>`;
  U.cifra = (t, v, s = '') => `<div class="cifra"><span>${e(t)}</span><b>${v}</b>${s ? `<small>${e(s)}</small>` : ''}</div>`;
  U.reng = (t, v, c = '') => `<div class="renglon ${c}"><span>${e(t)}</span><b>${v}</b></div>`;
  const etq = (t, o) => `${e(t)}${o.op ? '<em>Opcional</em>' : ''}`;
  U.campo = (t, k, v, o = {}) => {
    const id = o.id || 'f-' + k, da = `${o.e ? 'data-e' : 'data-f'}="${k}"`, fe = o.tipo === 'date', nu = o.tipo === 'number', val = fe && U.deIso(v) ? U.fecha(U.deIso(v)) : v;
    const inp = o.area ? `<textarea id="${id}" ${da} ${o.ej ? `placeholder="${e(o.ej)}"` : ''}>${e(val)}</textarea>` : `<input id="${id}" ${da} type="${nu ? 'number' : 'text'}" value="${e(val)}" ${nu ? `inputmode="${o.pasos ? 'numeric' : 'decimal'}" step="any" min="0"` : ''} ${fe ? 'data-fecha inputmode="numeric" maxlength="10" placeholder="dd/mm/aaaa"' : o.ej ? `placeholder="${e(o.ej)}"` : ''} ${o.modo ? `inputmode="${o.modo}"` : ''} ${o.max ? `maxlength="${o.max}"` : ''} autocomplete="off">`;
    const pb = (n, ic, x) => `<button type="button" data-paso="${n}" data-de="${id}" title="${x} uno" aria-label="${x} uno en ${e(t.toLowerCase())}">${U.ic(ic)}</button>`;
    const caja = o.area ? inp : `<div class="ent ${o.pasos ? 'con-p' : ''} ${o.q ? 'plata' : ''}">${o.pasos ? pb(-1, 'minus', 'Quitar') : o.q ? '<span>Q</span>' : fe ? U.ic('calendar-clock') : o.ic ? U.ic(o.ic) : ''}${inp}${o.suf ? `<span>${e(o.suf)}</span>` : ''}${o.pasos ? pb(1, 'plus', 'Agregar') : ''}</div>`;
    return `<div class="campo" data-campo="${k}"><label for="${id}">${etq(t, o)}</label>${caja}${o.rap ? `<div class="rap">${o.rap.map(x => `<button type="button" data-rap="${e(x)}" data-de="${id}" title="Poner ${e(o.q ? U.Q(x) : x)}">${e(o.q ? U.Q(x).replace('.00', '') : x)}</button>`).join('')}</div>` : ''}${o.ay ? `<small>${e(o.ay)}</small>` : ''}</div>`;
  };
  U.seg = (k, ops, v, o = {}) => `<div class="seg" role="group" ${o.t ? `aria-label="${e(o.t)}"` : ''} style="--n:${ops.length}">${ops.map(([i, t, ic]) => `<button type="button" ${o.a ? `data-a="${k}" data-id="${e(i)}"` : `data-pon="${k}" data-v="${e(i)}"`} aria-pressed="${String(i) === String(v)}" title="${e(o.t || 'Elegir')}: ${e(t)}">${ic ? U.ic(ic) : ''}<span>${e(t)}</span></button>`).join('')}</div>`;
  U.campoS = (t, k, ops, v) => `<div class="campo" data-campo="${k}"><span class="etq">${e(t)}</span>${U.seg(k, ops, v, { t })}</div>`;
  U.conf = (t, s, a, si) => `<button type="button" class="conf" role="checkbox" aria-checked="${!!si}" data-a="${a}" title="${e(t)}"><i>${U.ic('check')}</i><span><b>${e(t)}</b>${s ? `<small>${e(s)}</small>` : ''}</span></button>`;
  U.pie = (t, ic = 'check', o = {}) => U.btn('Cancelar', '_x', '', { c: 'quieto', d: 'Cerrar sin guardar' }) + U.btn(t, 'ok', '', { c: o.c || 'pri', ic, d: o.d });
  U.falta = (h, x) => {
    const en = h.el || document, l = Object.entries(x).filter(y => y[1]); en.querySelectorAll('.campo.mal').forEach(limpia); let p = null;
    l.forEach(([k, m]) => { const c = en.querySelector(`[data-campo="${k}"]`); if (!c) { U.aviso(m, true); return; } c.classList.add('mal'); const s = document.createElement('p'); s.className = 'err'; s.id = 'err-' + k; s.setAttribute('role', 'alert'); s.innerHTML = U.ic('circle-alert') + e(m); c.appendChild(s); const i = c.querySelector('input, textarea, .lista > button'); if (i) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', s.id); p = p || i; } });
    if (p) p.focus(); return l.length > 0;
  };
  const limpia = c => { c.classList.remove('mal'); c.querySelectorAll('.err').forEach(x => x.remove()); c.querySelectorAll('[aria-invalid]').forEach(x => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); }); };
  const pone = (b, f) => { const i = document.getElementById(b.dataset.de); if (!i) return; i.value = f(i.value); i.dispatchEvent(new Event('input', { bubbles: true })); };
  document.addEventListener('click', ev => { const b = ev.target.closest('[data-paso], [data-rap]'); if (!b) return; if (b.dataset.paso) pone(b, v => Math.max(0, (parseFloat(v) || 0) + +b.dataset.paso)); else { pone(b, () => b.dataset.rap); const i = document.getElementById(b.dataset.de); if (i && matchMedia('(pointer: fine)').matches) i.focus(); } });
  document.addEventListener('input', ev => {
    const t = ev.target, c = t.closest('.campo.mal'); if (c) limpia(c);
    if (t.dataset.fecha == null) return; const n = t.value.replace(/\D/g, '').slice(0, 8), borra = ev.inputType && ev.inputType.startsWith('delete'); t.value = [n.slice(0, 2), n.slice(2, 4), n.slice(4)].filter(Boolean).join('/') + (!borra && (n.length === 2 || n.length === 4) ? '/' : '');
  }, true);
  U.leeFecha = s => { const m = /^(\d\d)\/(\d\d)\/(\d{4})$/.exec(s); if (!m) return s; const d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? U.iso(d) : s; };
  U.busca = (k, v, t, c = '', ic = 'search') => `<div class="busca ${c}">${U.ic(ic)}<input type="text" id="b-${k}" data-s="${k}" value="${e(v)}" placeholder="${e(t)}" aria-label="${e(t)}" autocomplete="off" autocorrect="off" spellcheck="false"></div>`;
  U.chips = (k, ops, v, p = 'Elegir') => `<div class="chips" role="group">${ops.map(([i, t]) => `<button type="button" class="chip" data-pon="${k}" data-v="${e(i)}" aria-pressed="${String(i) === String(v)}" title="${p}: ${e(t)}">${e(t)}</button>`).join('')}</div>`;
  U.pest = (k, ops, v) => `<div class="pest" role="tablist">${ops.map(([i, t, n]) => `<button type="button" role="tab" data-pon="${k}" data-v="${i}" aria-selected="${i === v}" title="Abrir ${e(t.toLowerCase())}">${e(t)}${n ? `<span class="cuenta">${U.n(n)}</span>` : ''}</button>`).join('')}</div>`;
  U.cuadros = (k, ops, v) => {
    const o = ops.find(x => x.i === v) || ops[0], s = String(o.s || ''), plata = /^-?Q/.test(o.v);
    return `<div class="pasos-t" role="group" aria-label="Partes de esta pantalla">${ops.map(x => `<button type="button" data-pon="${k}" data-v="${x.i}" data-mv="1" aria-pressed="${x === o}" title="${e(x.d || 'Ver ' + x.t.toLowerCase())}"><span>${e(x.t)}</span>${x.c ? `<span class="cuenta">${x.v}</span>` : ''}</button>`).join('')}</div><p class="dato ${o.c || ''}"><b class="num">${o.v}</b><span>${e(plata ? `${o.m || o.t}. ${s}` : s[0].toLowerCase() + s.slice(1))}</span></p>`;
  };
  U.cols = ds => { const mx = Math.max(...ds.map(d => d.v), 1); return `<div class="grf"><div class="cols">${ds.map(d => `<div class="${d.h ? 'h' : ''}"><u><span class="num">${U.Q(d.v)}</span><i style="--v:${(d.v / mx).toFixed(3)}"></i></u><span>${e(d.t)}</span></div>`).join('')}</div></div>`; };
  U.lista = (k, ops, v, o = {}) => { const x = ops.find(z => String(z[0]) === String(v)); return `<div class="lista ${o.corta ? 'corta' : ''}" data-lista="${k}"><button type="button" aria-haspopup="listbox" ${o.id ? `id="${o.id}"` : ''} aria-label="${e(o.t || 'Elegir')}: ${e(x ? x[1] : 'sin elegir')}" title="${e(o.t || 'Elegir de la lista')}" data-ops="${e(JSON.stringify(ops))}" data-v="${e(v)}"><span>${e(o.ver || (x ? x[1] : o.nada || 'Elegir'))}</span>${U.ic('chevron-down')}</button></div>`; };
  U.campoL = (t, k, ops, v, o = {}) => `<div class="campo" data-campo="${k}"><span class="etq">${e(t)}</span>${U.lista(k, ops, v, { ...o, t })}</div>`;

  U.tabla = o => {
    const por = o.por || 20, tot = o.filas.length, max = Math.max(0, Math.ceil(tot / por) - 1), p = Math.min(+(A.S['pg' + o.k] || 0), max);
    if (!tot) return `<div class="marco">${U.vacio(o.nada || 'No hay resultados', o.nadaS || 'Cambie el filtro o la búsqueda.')}</div>`;
    const fs = o.filas.slice(p * por, p * por + por);
    return `<div class="marco"><table class="tabla"><thead><tr>${o.cols.map(c => `<th class="${c.d ? 'der' : ''}">${c.t ? e(c.t) : '<span class="sr">Acción</span>'}</th>`).join('')}</tr></thead><tbody>${fs.map(r => `<tr${o.toca ? ` class="toca" data-a="${o.toca}" data-id="${e(r.id)}" title="${e(o.tocaD || 'Abrir el detalle')}"` : ''}>${o.cols.map((c, i) => `<td class="${c.d ? 'der' : ''} ${c.p ? 'prim' : ''} ${c.c || ''}" ${c.t && !c.p ? `data-l="${e(c.t)}"` : ''}>${c.h(r)}</td>`).join('')}</tr>`).join('')}</tbody></table>${tot > por ? `<div class="pag"><span>${U.n(p * por + 1)} a ${U.n(Math.min(tot, p * por + por))} de ${U.n(tot)}</span><span class="acc">${U.btn('Anterior', 'pg', `${o.k}|${p - 1}`, { c: 'chico', off: !p, d: 'Ver la página anterior' })}${U.btn('Siguiente', 'pg', `${o.k}|${p + 1}`, { c: 'chico', off: p >= max, d: 'Ver la página siguiente' })}</span></div>` : ''}</div>`;
  };

  U.orden = (k, i, t, v, c = '', nada = 'urgente') => `<th class="${c}" ${v === i ? 'aria-sort="ascending"' : ''}><button type="button" data-pon="${k}" data-v="${v === i ? '' : i}" title="${v === i ? 'Volver a lo más ' + nada : 'Ordenar por ' + e(t.toLowerCase())}">${e(t)}${v === i ? U.ic('chevron-down') : ''}</button></th>`;
  U.paginas = (k, p, por, tot) => tot > por ? `<div class="pag"><span>${U.n(p * por + 1)} a ${U.n(Math.min(tot, p * por + por))} de ${U.n(tot)}</span><span class="acc">${U.btn('Anterior', 'pg', `${k}|${p - 1}`, { c: 'chico', off: !p, d: 'Ver la página anterior' })}${U.btn('Siguiente', 'pg', `${k}|${p + 1}`, { c: 'chico', off: (p + 1) * por >= tot, d: 'Ver la página siguiente' })}</span></div>` : '';

  U.barras = (ds, o = {}) => {
    const W = Math.max(240, Math.min(o.w || 1100, innerWidth - 66)), H = o.h || (o.w ? 170 : 230), b = 22, cada = Math.max(o.cada || 1, Math.ceil(ds.length * 19 / W)), max = Math.max(...ds.map(d => d.v), 1), tope = max * 1.02, w = W / ds.length;
    return `<svg class="graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="${e(o.t || 'Gráfica')}"><line class="g" x1="0" x2="${W}" y1="${H - b}" y2="${H - b}"/>${ds.map((d, i) => { const h = Math.max(1, d.v / tope * (H - b - 18)); return `<rect class="b ${d.h ? 'h' : ''}" x="${(i * w + w * .14).toFixed(1)}" y="${(H - b - h).toFixed(1)}" width="${(w * .72).toFixed(1)}" height="${h.toFixed(1)}" rx="4"><title>${e(d.t)}: ${o.q === false ? U.n(d.v) : U.Q(d.v)}</title></rect>${d.v === max || (d.h && d.v < max * .9) ? `<text class="v" x="${Math.min(W - 34, Math.max(34, i * w + w / 2)).toFixed(1)}" y="${(H - b - h - 6).toFixed(1)}" text-anchor="middle">${o.q === false ? U.n(d.v) : U.Q(d.v)}</text>` : ''}${i % cada === 0 ? `<text x="${(i * w + w / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle">${e(d.c)}</text>` : ''}`; }).join('')}</svg>`;
  };
  U.barraH = (t, v, max, s) => `<div class="barra-h"><span>${e(t)}</span><b class="num">${s}</b><u><i style="width:${Math.max(1, v / (max || 1) * 100).toFixed(1)}%"></i></u></div>`;

  const pila = U.pila = []; let zi = 100;
  U.hoja = o => {
    const capa = document.createElement('div'), volver = document.activeElement; capa.className = 'capa'; capa.style.zIndex = ++zi;
    const h = { f: o.f || {}, acc: o.acc || {}, el: capa };
    h.pintar = () => {
      const act = document.activeElement, id = act && capa.contains(act) ? act.id : '', sel = id && act.selectionStart, sc = capa.querySelector('.cuerpo'), y = sc ? sc.scrollTop : 0, ant = sc ? Mov.antes(capa) : null;
      capa.innerHTML = `<section class="hoja" role="dialog" aria-modal="true" aria-label="${e(o.t)}" style="--ancho:${o.ancho || 540}px;${sc ? 'animation:none' : ''}"><header>${o.ic ? `<i class="h-ic ${o.mal ? 'mal' : ''}">${U.ic(o.ic)}</i>` : ''}<div><h2>${e(o.t)}</h2>${o.s ? `<p>${e(o.s)}</p>` : ''}</div>${U.icono('x', '_x', '', 'Cerrar esta ventana')}</header><div class="cuerpo">${o.cuerpo(h)}</div>${o.pie ? `<footer>${o.pie(h)}</footer>` : ''}</section>`;
      capa.querySelector('.cuerpo').scrollTop = y; if (capa.isConnected) U.ajusta(capa); Mov.despues(capa, ant);
      if (id) { const n = capa.querySelector('#' + CSS.escape(id)); if (n) { n.focus({ preventScroll: true }); try { n.setSelectionRange(sel, sel); } catch (x) { return; } } }
    };
    h.cerrar = () => { const i = pila.indexOf(h); if (i < 0) return; pila.splice(i, 1); capa.classList.add('sale'); capa.inert = true; setTimeout(() => capa.remove(), Mov.nivel() ? 190 : 0); if (!pila.length) document.body.style.overflow = ''; if (volver && volver.isConnected) volver.focus({ preventScroll: true }); if (o.alCerrar) o.alCerrar(); };
    capa.addEventListener('dblclick', x => { if (x.target === capa) h.cerrar(); });
    h.pintar(); document.body.appendChild(capa); U.ajusta(capa); document.body.style.overflow = 'hidden'; pila.push(h);
    const p = capa.querySelector(matchMedia('(pointer: fine)').matches ? '.cuerpo input, .cuerpo textarea, footer .pri, header .icono' : 'header .icono'); if (p) p.focus({ preventScroll: true });
    return h;
  };
  U.preguntar = o => new Promise(si => { let r = false; const h = U.hoja({ t: o.t, ic: o.mal ? 'triangle-alert' : 'circle-check', mal: o.mal, ancho: 440, cuerpo: () => `<p>${e(o.x)}</p>`, pie: () => U.btn('Cancelar', 'no', '', { c: 'quieto', d: 'Cerrar sin hacer cambios' }) + U.btn(o.si, 'si', '', { c: o.mal ? 'mal' : 'pri', d: o.d || o.si }), acc: { no: () => h.cerrar(), si: () => { r = true; h.cerrar(); } }, alCerrar: () => si(r) }); });
  U.aviso = (t, mal, ha) => {
    if (!t) return; let c = document.querySelector('.avisos');
    if (!c) { c = document.createElement('div'); c.className = 'avisos'; c.setAttribute('role', 'status'); document.body.appendChild(c); }
    if (ha) c.querySelectorAll('.aviso:has(button)').forEach(x => x.remove());
    const a = document.createElement('div'); a.className = 'aviso' + (mal ? ' mal' : ''); a.innerHTML = U.ic(mal ? 'circle-alert' : 'circle-check') + `<span>${e(t)}</span>`; if (ha) { const b = document.createElement('button'); b.type = 'button'; b.textContent = ha.t; b.title = ha.d || ha.t; b.onclick = () => { a.remove(); ha.f(); }; a.appendChild(b); } c.appendChild(a); while (c.children.length > 3) c.firstChild.remove();
    setTimeout(() => { a.classList.add('sale'); setTimeout(() => a.remove(), 160); }, mal || ha ? 6000 : 3000);
  };
  U.csv = (n, fs) => { const t = fs.map(r => r.map(c => { let s = String(c == null ? '' : c); if (/^[=+@]/.test(s)) s = "'" + s; return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\r\n'), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })); a.download = n + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); U.aviso('Se descargó ' + n + '.csv'); };

  const cerrarListas = m => document.querySelectorAll('.lista .caja-l').forEach(x => { if (!m || !m.contains(x)) x.remove(); });
  document.addEventListener('click', ev => {
    const op = ev.target.closest('.caja-l .opc'), b = ev.target.closest('.lista > button');
    if (op) { const l = op.closest('.lista'), k = l.dataset.lista, v = op.dataset.v; ev.stopPropagation(); cerrarListas(); elegir(l, k, v); return; }
    if (!b) { if (!ev.target.closest('.caja-l')) cerrarListas(); return; }
    const l = b.parentElement, abierta = l.querySelector('.caja-l'); cerrarListas(); if (abierta) return;
    const ops = JSON.parse(b.dataset.ops), c = document.createElement('div'); c.className = 'caja-l'; c.setAttribute('role', 'listbox');
    const pinta = q => ops.filter(o => !q || U.hay(q, o[1])).slice(0, 60).map(o => `<button type="button" class="opc" role="option" data-v="${e(o[0])}" aria-selected="${String(o[0]) === b.dataset.v}">${e(o[1])}</button>`).join('') || '<div class="opc mudo">Sin resultados</div>';
    c.innerHTML = (ops.length > 12 ? '<input type="text" placeholder="Buscar" aria-label="Buscar en la lista" autocomplete="off">' : '') + `<div>${pinta('')}</div>`; l.appendChild(c);
    if (c.getBoundingClientRect().right > innerWidth - 8) { c.style.left = 'auto'; c.style.right = '0'; }
    const i = c.querySelector('input'); if (i) { i.focus({ preventScroll: true }); i.addEventListener('input', () => c.lastElementChild.innerHTML = pinta(i.value)); }
  }, true);
  function elegir(l, k, v) { const h = pila.find(x => x.el.contains(l)); if (h) { h.f[k] = v; h.pintar(); } else A.poner(k, v); }
  document.addEventListener('keydown', ev => {
    const l = document.querySelector('.lista .caja-l');
    if (ev.key === 'Escape') { if (l) { const b = l.parentElement.querySelector('button'); l.remove(); b.focus(); } else if (pila.length) pila[pila.length - 1].cerrar(); return; }
    if (l && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) { ev.preventDefault(); const os = [...l.querySelectorAll('button.opc')], i = os.indexOf(document.activeElement); const n = os[(i + (ev.key === 'ArrowDown' ? 1 : -1) + os.length) % os.length]; if (n) n.focus(); }
    if (ev.key === 'Enter' && !ev.isComposing && pila.length && ev.target.matches('.hoja input[data-f]')) { const b = pila[pila.length - 1].el.querySelector('footer .btn:is(.pri, .mal):not([disabled])'); if (b) { ev.preventDefault(); b.click(); } return; }
    if (ev.key === 'Tab' && pila.length) { const fs = [...pila[pila.length - 1].el.querySelectorAll('button:not([disabled]), input, textarea, a[href]')]; if (!fs.length) return; const a = fs[0], z = fs[fs.length - 1]; if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); } }
  });
  g.U = U;
})(window);
