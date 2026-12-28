(function (g) {
  const { esc: e } = U, q = new URLSearchParams(location.search), marco = q.has('marco');
  const A = g.A = { S: { suc: 's1' }, V: {}, marco };
  const ses = { get: k => { try { return marco ? null : sessionStorage.getItem(k); } catch (x) { return null; } }, set: (k, v) => { try { if (!marco) sessionStorage.setItem(k, v); } catch (x) { return; } } };
  A.puesto = q.get('p') || ses.get('fd.puesto') || '';
  if (!D.PUESTOS.some(p => p.id === A.puesto)) A.puesto = '';
  const s0 = q.get('s') || ses.get('fd.suc'); if (D.SUC.some(s => s.id === s0)) A.S.suc = s0;
  const para = (q.get('para') || '').trim().slice(0, 40);
  if (para && M.db.config.nombre !== para) M.hacer('config', { nombre: para });
  if (marco) document.body.classList.add('marco');
  A.yo = () => D.PUESTOS.find(p => p.id === A.puesto);
  A.mods = () => { const p = M.db.config.permisos[A.puesto] || []; return A.yo().m.filter(m => p.includes(m)).concat(p.filter(m => !A.yo().m.includes(m))); };
  A.sis = () => D.SISTEMAS.find(s => s.p.includes(A.puesto));
  A.fija = () => !!A.puesto && A.sis().id !== 'conta';
  const rot = p => p === 'admin' ? 'Los tres sistemas' : p === 'conta' || p === 'socio' ? 'Sistema contable' : `Sistema de ${D.SISTEMAS.find(s => s.p.includes(p)).t}`;
  let eleg = String(ses.get('fd.sucs') || '').split(',').filter(x => D.SUC.some(s => s.id === x));
  A.sucs = () => eleg.length ? eleg : D.SUC.map(s => s.id);
  A.parte = () => A.sucs().length < D.SUC.length;
  A.enS = s => !A.parte() || eleg.includes(s);
  A.nomS = () => { if (!A.parte()) return 'Las cuatro sucursales'; const l = A.sucs().map(i => A.suc(i).corto); return l.length === 1 ? 'Solo ' + l[0] : l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1]; };
  A.ponS = id => { eleg = !id ? [] : D.SUC.map(s => s.id).filter(x => x === id ? !eleg.includes(x) : eleg.includes(x)); if (eleg.length === D.SUC.length) eleg = []; ses.set('fd.sucs', eleg.join(',')); Object.keys(A.S).forEach(k => { if (/^pg/.test(k) && k !== 'pgT') delete A.S[k]; }); };
  A.chipsS = () => `<div class="filtros por-s"><div class="chips" role="group" aria-label="Sucursales que se ven"><button type="button" class="chip" data-a="sucT" data-id="" aria-pressed="${!A.parte()}" title="Ver las cuatro juntas">Las cuatro</button>${D.SUC.map(s => { const si = eleg.includes(s.id); return `<button type="button" class="chip" data-a="sucT" data-id="${s.id}" aria-pressed="${si}" title="${si ? 'Quitar' : A.parte() ? 'Sumar' : 'Ver solo'} ${e(s.corto)}">${si ? U.ic('check') : ''}${e(s.corto)}</button>`; }).join('')}</div></div>`;
  A.puede = m => !!A.puesto && A.mods().includes(m);
  A.suc = id => D.SUC.find(s => s.id === id);
  A.emp = id => M.db.empleados.find(x => x.id === id);
  A.hacer = (t, d) => { const r = M.hacer(t, d, A.yo() ? A.yo().t : 'Demo'); U.aviso(r.error || r.txt, !!r.error); return r; };
  A.cruz = '<span class="cruz"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/></svg></span>';
  A.ruta = () => { const r = location.hash.replace(/^#\/?/, '').split('/'); return { m: r[0], s: r[1] }; };

  A.movil = () => innerWidth < 861;
  A.quien = () => { const p = A.yo(); if (p.yo) return p.yo; const x = M.db.empleados.find(z => z.puesto === p.id && z.suc === A.S.suc) || M.db.empleados.find(z => z.puesto === p.id); return x ? x.nombre : p.t; };
  A.menu = () => { const ms = A.mods(); return ms.includes('mostrador') ? ms.filter(m => m !== 'asistente') : ms; };
  const PARTES = {
    conta: [['Contabilidad', ['mes', 'libros', 'socios']], ['Sucursales', ['control', 'detalle', 'sucursales']], ['Negocio', ['compras', 'reportes']]],
    socio: [['Su negocio', ['socios', 'detalle', 'reportes']], ['Revisar', ['libros', 'compras', 'facturas', 'inventario']], ['Equipos', ['sucursales']]]
  };
  A.partes = () => {
    const ms = A.menu(), p = A.puesto === 'admin' ? D.GRUPOS.map(g => [g.t, g.m]) : PARTES[A.puesto]; if (!p || ms.length < 6) return [['', ms]];
    const l = p.map(([t, x]) => [t, x.filter(m => ms.includes(m))]).filter(x => x[1].length), ya = l.flatMap(x => x[1]), otras = ms.filter(m => !ya.includes(m));
    return otras.length ? [...l, ['Otras', otras]] : l;
  };
  function cuentas() {
    const b = M.db, s = A.S.suc;
    return { control: A.puede('control') && A.porResolver ? A.porResolver().length : 0, inventario: (A.corr ? A.corr('inventario').length : 0) + (A.puesto === 'bodega' && A.pendInv ? A.pendInv() : 0), caja: b.cola.filter(c => c.suc === s).length + (A.corr ? A.corr('caja').length : 0), recetas: b.recetas.filter(r => r.estado === 'pendiente' && r.suc === s).length, domicilios: b.domicilios.filter(d => d.suc === s && d.estado === (A.puesto === 'reparto' ? 'ruta' : 'preparar')).length, socios: A.puesto === 'conta' ? 0 : b.autorizaciones.filter(a => a.estado === 'pendiente').length, mes: A.pendMes ? A.pendMes() : 0, sucursales: D.SUC.filter(x => !M.enRed(x.id)).length };
  }
  const sol = (ic, a, t, d) => `<button type="button" class="sol" data-a="${a}" title="${e(d)}" aria-label="${e(t)}">${U.ic(ic)}</button>`;
  const cu = (c, l) => { const n = l.reduce((a, x) => a + (c[x] || 0), 0); return n ? `<span class="cuenta" title="${U.n(n)} por atender">${U.n(n)}</span>` : ''; };
  const enlaceM = (m, c) => `<a href="#/${m}" ${m === A.mod ? 'aria-current="page"' : ''} title="Abrir ${e(D.MOD[m].t)}">${U.ic(D.MOD[m].ic)}<span>${e(D.MOD[m].t)}<small>${e(D.MOD[m].d)}</small></span>${cu(c, [m])}</a>`;
  const grupoM = ([t, ms], c) => `<section>${t && !(ms.length === 1 && D.MOD[ms[0]].t === t) ? `<h2>${e(t)}</h2>` : ''}<div>${ms.map(m => enlaceM(m, c)).join('')}</div></section>`;
  const reparte = () => { const ps = A.partes(), solo = ps.filter(([t, ms]) => ps.length > 1 && ms.length === 1 && (!t || D.MOD[ms[0]].t === t)), gs = ps.filter(x => !solo.includes(x)), cols = []; let chica = null; gs.forEach(g => { if (gs.length < 4 || g[1].length > 3) cols.push([g]); else if (chica) chica.push(g); else cols.push(chica = [g]); }); return { solo, cols }; };
  const pantallas = () => { const c = cuentas(), { solo, cols } = reparte(); return (solo.length ? `<div class="m-solo">${solo.map(x => enlaceM(x[1][0], c)).join('')}</div>` : '') + `<div class="m-cols" style="--n:${cols.length}">${cols.map(col => `<div class="m-col">${col.map(g => grupoM(g, c)).join('')}</div>`).join('')}</div>`; };
  let mapa = false, recien = false, hojaM = null;
  const cerrarMapa = () => { mapa = false; const x = document.querySelector('.mapa-m'), b = document.getElementById('menu-b'); if (x) { x.classList.add('sale'); x.inert = true; setTimeout(() => x.remove(), Mov.nivel() ? 130 : 0); } if (b) b.setAttribute('aria-expanded', 'false'); };
  const placa = (p, act) => `<button type="button" class="placa" data-p="${p.id}" data-a="entrar" data-id="${p.id}" ${p.id === act ? 'aria-current="true"' : ''} title="Entrar como ${e(p.t)}"><i>${U.ic(p.ic)}</i><span><b>${e(p.t)}</b><small>${e(p.d)}</small></span></button>`;
  const elSuc = v => `<div class="el-suc"><h2>¿En qué sucursal?</h2><p class="mudo peq">Para Ventas e Inventario. Contabilidad ve las cuatro.</p>${U.chips('suc', D.SUC.map(s => [s.id, s.corto]), v, 'Trabajar en')}</div>`;
  const placas = act => `<div class="siss">${D.SISTEMAS.map(s => `<section class="sis" style="--n:${s.p.length}" aria-label="Sistema de ${s.t}"><header>${U.ic(s.ic)}<h2>${e(s.t)}</h2><small>${e(s.d)}</small></header><div class="placas">${s.p.map(i => placa(D.PUESTOS.find(p => p.id === i), act)).join('')}</div></section>`).join('')}</div>`;
  let actual = '', pend = false;
  A.pintar = () => {
    const raiz = document.getElementById('raiz'), doc = document.documentElement;
    if (!A.puesto) { actual = ''; delete doc.dataset.p; raiz.innerHTML = entrada(); document.title = `${M.db.config.nombre} · Entrada`; return; }
    doc.dataset.p = A.puesto;
    const yo = A.yo(), ms = A.mods(); let m = A.ruta().m; if (!ms.includes(m)) m = A.menu()[0];
    const V = A.V[m], nueva = actual !== m, ant = nueva ? null : Mov.antes(raiz); actual = m; A.mod = m; if (nueva) mapa = false;
    const act = document.activeElement, fid = act && act.id && raiz.contains(act) ? act.id : '', sel = fid ? act.selectionStart : 0, y = scrollY, tl = raiz.querySelector('.lineas'), ty = tl ? tl.scrollTop : 0, ll = raiz.querySelector('.lado'), ly = ll ? ll.scrollTop : 0;
    const c = cuentas(), ps = A.partes(), g = ps.find(x => x[1].includes(m)) || ps[0], movil = A.movil(), otras = A.menu().filter(x => x !== m), nm = m ? D.MOD[m].t : '';
    const osc = Tema.oscuro(), rama = V && !V.todas && !A.fija() ? U.lista('suc', D.SUC.map(s => [s.id, s.nombre]), A.S.suc, { t: 'Cambiar de sucursal' }) : V && V.porSuc ? `<button type="button" class="rama toca-s" data-a="sucs" title="Elegir qué sucursales se ven">${U.ic('store')}<span>${e(A.nomS())}</span>${U.ic('chevron-down')}</button>` : `<span class="rama">${U.ic('store')}${A.fija() ? e(A.suc(A.S.suc).nombre) : 'Las cuatro sucursales'}</span>`;
    const acc = marco ? sol(osc ? 'sun' : 'moon', 'tema', 'Cambiar colores', osc ? 'Pasar a modo claro' : 'Pasar a modo oscuro') : sol('arrow-left-right', 'cambiar', 'Cambiar de puesto', 'Ver los ocho puestos y entrar como otro') + sol('palette', 'gustos', 'Su pantalla', 'Elegir letra, colores claros u oscuros y forma de vender');
    const boton = otras.length ? `<button type="button" class="bm ${movil ? '' : 'solo-m'}" id="menu-b" data-a="menu" ${movil ? 'aria-haspopup="dialog"' : `aria-expanded="${mapa}"`} title="${mapa && !movil ? 'Cerrar el menú' : 'Abrir el menú con todas las pantallas'}">${movil ? `${U.ic(D.MOD[m].ic)}<span>${g[0] && g[0] !== nm ? `<small>${e(g[0])}</small>` : ''}<b>${e(nm)}</b></span>${cu(c, otras)}<em>${U.ic('menu')}Menú</em>` : `<i class="rayas" aria-hidden="true"><u></u><u></u><u></u></i><b>Menú</b>${cu(c, otras)}`}</button>` : '', donde = !movil && m ? `<div class="donde">${U.ic(D.MOD[m].ic)}<span>${g[0] && g[0] !== nm ? `<small>${e(g[0])}</small>` : ''}<b>${e(nm)}</b></span></div>` : '';
    raiz.innerHTML = `<div class="app"><header class="mt"><div class="fila1"><div class="yo"><i>${U.ic(yo.ic)}</i><span><strong>${e(yo.t)}</strong><small>${rot(yo.id)}</small></span></div>${movil || !boton ? '' : `<div class="abre-m">${boton}${mapa ? `<nav class="mapa-m ${recien ? 'abre' : ''}" style="--n:${reparte().cols.length}" aria-label="Todas las pantallas"><p class="m-t">¿A dónde quiere ir?</p>${pantallas()}</nav>` : ''}</div>`}${donde}<i class="hueco"></i>${rama}<div class="acc-m">${acc}</div></div></header>
    <main class="vista ${nueva ? 'entra' : ''}" id="vista">${m ? (V.todas || M.enRed(A.S.suc) ? '' : `<div class="franja">${U.ic('wifi-off')}<span><b>${e(A.suc(A.S.suc).corto)} está sin internet.</b> Siga trabajando: todo queda guardado aquí y sube al volver.</span></div>`) + (A.tiraCorr ? A.tiraCorr(m) : '') + V.html() : `<h1>Sin pantallas</h1><p>Este puesto no tiene permisos. Pídale a Administración que le active una pantalla.</p>`}</main>${movil && boton ? `<nav class="barra-m" aria-label="Menú">${boton}</nav>` : ''}</div>`;
    doc.style.setProperty('--alto', raiz.querySelector('.mt').offsetHeight + 'px'); if (recien) { const b = document.getElementById('menu-b'); b.setAttribute('aria-expanded', 'false'); void b.offsetWidth; b.setAttribute('aria-expanded', 'true'); } recien = false;
    document.title = `${m ? D.MOD[m].t : 'Sin pantallas'} · ${yo.t} · ${M.db.config.nombre}`;
    const nl = raiz.querySelector('.lineas'); if (nl) nl.scrollTop = ty; const nd = raiz.querySelector('.lado'); if (nd) nd.scrollTop = ly;
    U.ajusta(raiz); if (V && V.tras) V.tras(nueva); if (nueva) scrollTo(0, 0); else { scrollTo(0, y); Mov.despues(raiz, ant); if (fid) { const n = document.getElementById(fid); if (n) { n.focus({ preventScroll: true }); try { n.setSelectionRange(sel, sel); } catch (x) { return; } } } }
  };
  const repisa = `<div class="repisa" aria-hidden="true">${[['tableta', '.72 .09 184'], ['botella', '.78 .09 82'], ['frasco', '.7 .08 235'], ['cápsula', '.72 .09 25'], ['tubo', '.72 .07 300']].map(([f, c]) => EMPAQUE(f).replace('<svg', `<svg style="--c:oklch(${c})"`)).join('')}</div>`;
  function entrada() {
    return `<div class="entrada"><section class="ent-i"><div class="marca">${A.cruz}<span><b>${e(M.db.config.nombre)}</b><small>Demo con datos inventados</small></span></div><div>${repisa}<h1>¿Quién va a entrar?</h1><p class="di">Tres sistemas. Ventas e Inventario trabajan en cada sucursal. Contabilidad controla las cuatro.</p>${elSuc(A.S.suc)}</div><div class="arr"><a class="btn" href="presentar.html" title="Ver tres pantallas trabajando a la vez">${U.ic('monitor')}<span>En vivo</span></a>${U.icono(Tema.oscuro() ? 'sun' : 'moon', 'tema', '', Tema.oscuro() ? 'Pasar a modo claro' : 'Pasar a modo oscuro')}</div></section>${placas('')}</div>`;
  }
  A.poner = (k, v) => { if (k === 'suc') ses.set('fd.suc', v); const V = A.V[A.mod]; if (V && V.pon && V.pon(k, v)) { A.pintar(); return; } A.S[k] = v; if (k !== 'suc' && !k.startsWith('pg') && k !== 'q') A.S.sel = []; if (k === 'q') { A.S.ir = null; if (!v) { A.S.ic = []; A.S.ie = ''; } } if (!k.startsWith('pg')) Object.keys(A.S).forEach(x => { if (x.startsWith('pg')) delete A.S[x]; }); A.pintar(); };
  const GLOBAL = {
    menu() {
      if (!A.movil()) { if (mapa) cerrarMapa(); else { mapa = recien = true; A.pintar(); } return; }
      if (!hojaM) hojaM = U.hoja({ t: 'Menú', s: marco ? '' : 'Demo con datos inventados', cuerpo: () => `<nav class="todas" aria-label="Todas las pantallas">${pantallas()}</nav>`, pie: () => U.btn('Cerrar', '_x', '', { d: 'Cerrar el menú' }), alCerrar: () => { hojaM = null; } });
    },
    sucT(id) { A.ponS(id); A.pintar(); },
    sucs() { U.hoja({ t: '¿Qué sucursales quiere ver?', ic: 'store', ancho: 440, s: 'Puede marcar varias.', cuerpo: () => `<div class="pila">${D.SUC.map(s => U.conf(s.nombre, '', 'uno', eleg.includes(s.id) || !A.parte()).replace('data-a="uno"', `data-a="uno" data-id="${s.id}"`)).join('')}</div>`, pie: () => U.btn('Ver las cuatro', 'cuatro', '', { c: 'quieto', off: !A.parte(), d: 'Volver a ver todas' }) + U.btn('Listo', '_x', '', { c: 'pri', d: 'Cerrar' }), acc: { uno: id => { if (!A.parte()) eleg = D.SUC.map(s => s.id); if (eleg.length === 1 && eleg[0] === id) return U.aviso('Deje por lo menos una.', true); A.ponS(id); A.pintar(); U.pila[U.pila.length - 1].pintar(); }, cuatro: () => { A.ponS(''); A.pintar(); U.pila[U.pila.length - 1].pintar(); } } }); },
    cambiar() { const h = U.hoja({ t: 'Cambiar de puesto', ic: 'arrow-left-right', s: `Ahora está como ${A.yo().t}`, ancho: 760, f: { suc: A.S.suc }, cuerpo: h => elSuc(h.f.suc) + placas(A.puesto), pie: () => U.btn('Ir a la entrada', 'fuera', '', { ic: 'log-out', d: 'Salir de este puesto y volver a la entrada' }), acc: { entrar: id => { const s = h.f.suc; h.cerrar(); A.S.suc = s; ses.set('fd.suc', s); GLOBAL.entrar(id); }, fuera: () => { h.cerrar(); GLOBAL.salir(); } } }); },
    gustos() {
      const v = Tema.vista(), op = (t, k, l) => `<div class="campo"><span class="etq">${t}</span>${U.seg(k, l, h ? h.f[k] : f[k], { t })}</div>`, f = { tema: Tema.elegido(), ...v }; let h = null;
      h = U.hoja({ t: 'Su pantalla', ic: 'palette', s: 'Se guarda solo en este equipo.', f, cuerpo: () => `<div class="pila">${op('Colores', 'tema', [['', 'Como el equipo'], ['claro', 'Claro'], ['oscuro', 'Oscuro']])}${op('Tamaño de la letra', 'letra', [['normal', 'Normal'], ['grande', 'Grande']])}${op('Botón principal al terminar una venta', 'salida', [['caja', 'Enviar a caja'], ['cobrar', 'Cobrar aquí']])}${op('Efecto de vidrio', 'vidrio', [['si', 'Con vidrio'], ['no', 'Fondo sólido']])}${op('Movimiento', 'mov', [['si', 'Suave'], ['no', 'Sin movimiento']])}</div>`, pie: () => U.btn('Listo', '_x', '', { c: 'pri', d: 'Cerrar y seguir trabajando' }) });
      h.alPoner = (k, x) => { if (k === 'tema') Tema.poner(x); else Tema.ajustar(k, x); A.pintar(); };
    },
    entrar(id) { A.puesto = id; ses.set('fd.puesto', id); A.S = { suc: A.S.suc }; const m = A.menu()[0]; if (location.hash === '#/' + m) A.pintar(); else location.hash = '#/' + m; },
    salir() { A.puesto = ''; ses.set('fd.puesto', ''); history.replaceState(null, '', location.pathname + location.search); A.pintar(); scrollTo(0, 0); },
    tema() { Mov.tema(() => { Tema.cambiar(); A.pintar(); }); },
    pg(id) { const [k, n] = id.split('|'); A.poner('pg' + k, n); },
    ir(id) { const [m, k, v] = id.split('|'); if (k) A.S[k] = v; if (location.hash === '#/' + m) A.pintar(); else location.hash = '#/' + m; }
  };
  A.sel = () => A.S.sel || [];
  A.marca = (id, t) => `<input type="checkbox" id="m-${e(id)}" data-marca="${e(id)}" ${A.sel().includes(id) ? 'checked' : ''} aria-label="Marcar ${e(t)}" title="Marcar ${e(t)}">`;
  A.todos = ids => `<label class="acc peq"><input type="checkbox" id="m-todos" data-marca="*" data-ids="${ids.join(',')}" ${ids.length && ids.every(i => A.sel().includes(i)) ? 'checked' : ''}>Marcar todos</label>`;
  A.cab = (t, s, acc = '') => `<div class="cabeza"><div><h1>${e(t)}</h1>${s ? `<p>${e(s)}</p>` : ''}</div><div class="acc">${acc}</div></div>`;
  A.fichas = {};
  A.acc = GLOBAL;
  document.addEventListener('click', ev => {
    const en = ev.target.closest('a[href^="#/"]'); if (en && hojaM) hojaM.cerrar();
    if (mapa && !ev.target.closest('#menu-b') && (en || !ev.target.closest('.mapa-m'))) cerrarMapa();
    const p = ev.target.closest('[data-pon]'); const h = U.pila.find(x => x.el.contains(ev.target));
    if (p) { if (h) { h.f[p.dataset.pon] = p.dataset.v; if (h.alPoner) h.alPoner(p.dataset.pon, p.dataset.v); h.pintar(); } else { A.poner(p.dataset.pon, p.dataset.v); } return; }
    const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return;
    if (b.tagName === 'TR' && ev.target.closest('button, input, a')) return;
    const a = b.dataset.a, id = b.dataset.id;
    if (h) { if (a === '_x') return h.cerrar(); if (h.acc[a]) return h.acc[a](id, b); }
    const V = A.puesto && A.V[A.mod]; const fn = (V && V.acc && V.acc[a]) || A.fichas && A.fichas[a] || GLOBAL[a]; if (fn) fn(id, b);
  });
  document.addEventListener('input', ev => {
    const t = ev.target; const h = U.pila.find(x => x.el.contains(t));
    if (t.dataset.f && h) { h.f[t.dataset.f] = t.type === 'checkbox' ? t.checked : t.dataset.fecha != null ? U.leeFecha(t.value) : t.value; if (h.alEscribir) h.alEscribir(t.dataset.f, t); }
    if (t.dataset.e) { const V = A.V[A.mod]; if (V && V.escribe) V.escribe(t.dataset.e, t.value, t); }
    if (t.dataset.s) { if (h) { h.f[t.dataset.s] = t.value; h.pintar(); } else A.poner(t.dataset.s, t.value); }
  });
  document.addEventListener('change', ev => { const t = ev.target, m = t.dataset && t.dataset.marca; if (!m) return; let l = A.S.sel || []; const ids = m === '*' ? t.dataset.ids.split(',').filter(Boolean) : [m]; l = t.checked ? [...new Set([...l, ...ids])] : l.filter(x => !ids.includes(x)); A.S.sel = l; A.pintar(); });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && mapa) { cerrarMapa(); document.getElementById('menu-b').focus(); } if (ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.s && !U.pila.length) { const V = A.V[A.mod]; if (V && V.enter) V.enter(ev.target.dataset.s); } });
  let an = innerWidth; addEventListener('resize', () => { if (innerWidth !== an) { an = innerWidth; if (!U.pila.length) A.pintar(); } });
  addEventListener('hashchange', () => { if (A.puesto) A.pintar(); });
  M.alCambiar(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; if (!document.querySelector('.lista .caja-l')) A.pintar(); U.pila.forEach(h => { if (h.vivo) h.pintar(); }); }); });
  addEventListener('storage', x => { if (x.key === 'fd.tema' || x.key === 'fd.vista') A.pintar(); });
  g.addEventListener('DOMContentLoaded', () => A.pintar());
})(window);
