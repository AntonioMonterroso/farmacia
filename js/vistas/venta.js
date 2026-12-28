(function () {
  const { esc: e, Q } = U, { PROD, CAT, CHOQUES } = D;
  const CT = 'fd.ticket', nuevo = () => ({ lineas: [], desc: 0, cliente: '', nit: '', nombre: '', receta: '' });
  let T = nuevo();
  try { if (!A.marco) T = { ...nuevo(), ...JSON.parse(localStorage.getItem(CT) || '{}') }; } catch (x) { T = nuevo(); }
  const guarda = () => { try { if (!A.marco) localStorage.setItem(CT, JSON.stringify(T)); } catch (x) { return; } };
  const cli = id => M.db.clientes.find(c => c.id === id);
  const uni = (p, n) => `${U.n(n)} ${n === 1 ? p.forma : p.formas}`;
  A.uni = uni;
  A.otra = (p, x) => `<div class="pq"><span>${e(x.corto)}${M.enRed(x.id) ? '' : `<small>Dato de las ${U.hora(M.red(x.id).t)}, sin internet</small>`}</span><b class="num">${uni(p, M.vista(p.id, x.id))}</b></div>`;
  A.recetaEt = p => p.rx === 2 ? U.et('Controlado', 'mal') : p.rx === 1 ? U.et('Con receta', 'cuida') : '';
  const datos = () => { const c = cli(T.cliente); return { suc: A.S.suc, lineas: T.lineas, desc: +T.desc, cliente: T.cliente, nombre: c ? c.nombre : T.nombre, nit: c ? c.nit : T.nit, receta: T.receta, vendedor: (M.db.empleados.find(x => x.puesto === 'mostrador' && x.suc === A.S.suc) || {}).id }; };
  const limpiar = () => { T = nuevo(); guarda(); A.S.q = ''; A.S.con = ''; A.S.ic = []; A.S.ie = ''; A.S.ir = null; A.S.paso = ''; A.pintar(); };
  const llevaCtl = () => T.lineas.some(l => M.prod[l.prod].rx === 2);
  const recOk = () => { if (!llevaCtl()) return true; const r = M.db.recetas.find(x => x.id === T.receta); return !!r && r.estado === 'validada'; };

  const sinCtl = (id, pr) => { const p = M.prod[id], pide = T.lineas.filter(x => x.prod === id).reduce((a, x) => a + x.cant * p.pres[x.pres].n, 0) + p.pres[pr].n; if (p.rx !== 2 || pide <= M.existencia(id, A.S.suc)) return false; U.aviso(`${p.nombre}: el sistema tiene ${uni(p, Math.max(0, M.existencia(id, A.S.suc)))}. Un controlado solo se vende con su lote.`, true); return true; };
  function agrega(id, pres) {
    A.S.hecha = null; const p = M.prod[id], pr = pres == null ? p.def : +pres; if (sinCtl(id, pr)) return; const l = T.lineas.find(x => x.prod === id && x.pres === pr);
    if (l) l.cant++; else T.lineas.push({ prod: id, pres: pr, cant: 1 });
    guarda(); const hay = M.existencia(id, A.S.suc), pide = T.lineas.filter(x => x.prod === id).reduce((a, x) => a + x.cant * p.pres[x.pres].n, 0);
    if (pide > hay) U.aviso(`${p.nombre}: el sistema tiene ${uni(p, Math.max(0, hay))}. Puede venderlo y queda por regularizar.`); else if (pres == null) U.aviso(`${p.nombre} en el carrito`);
    A.pintar();
  }
  function busca(q) {
    const c = A.S.cat || 'todo';
    const l = PROD.filter(p => (c === 'todo' || p.cat === c) && (!q || U.hay(q, p.nombre, p.principio, p.cod)));
    return l.slice().sort((a, b) => b.rot - a.rot);
  }
  const generico = p => p.ex ? null : PROD.find(x => x.ex && x.principio === p.principio && M.existencia(x.id, A.S.suc) > 0);

  const puedeIA = () => A.mods().includes('asistente');
  const empieza = q => { const x = U.norm(q).trim(); return PROD.some(p => U.norm(`${p.nombre} ${p.principio} ${p.cod}`).split(/[^a-z0-9]+/).some(w => w && w.startsWith(x.split(/\s+/)[0]) && U.hay(x, p.nombre, p.principio, p.cod))); };
  const esMalestar = q => puedeIA() && q.trim().length > 3 && !empieza(q) && (IA.reconoce(q) || !busca(q).length && (/\s/.test(q.trim()) || !!A.S.ir));
  const lleva = (id, i) => { const l = T.lineas.find(x => x.prod === id && x.pres === i); return l ? l.cant : 0; };
  const col = p => { const c = [null, null, null]; p.pres.forEach((x, i) => { c[i ? /^Caja/.test(x.t) ? 2 : 1 : 0] = { ...x, i }; }); return c; };
  const boton = (p, x, t) => { if (!x) return '<span class="mudo">—</span>'; const n = lleva(p.id, x.i); return `<button type="button" class="pp ${n ? 'si' : ''}" data-a="precio" data-id="${p.id}|${x.i}" title="Agregar ${e(p.nombre)}, ${e(x.t.toLowerCase())}">${t ? `<small>${e(t)}</small>` : ''}<b class="num">${Q(x.p)}</b>${x.n > 1 && !t ? `<small>de ${x.n}</small>` : ''}${n ? `<i>${n}</i>` : ''}</button>`; };
  const igual = p => PROD.filter(x => x.principio === p.principio && x.id !== p.id).sort((a, b) => (M.existencia(a.id, A.S.suc) <= 0) - (M.existencia(b.id, A.S.suc) <= 0));
  const esta = (p, h, q) => { const a = (A.S.ab || {})[p.id]; return a == null ? !!q && h <= 0 : a; };
  const parecidos = p => { const eq = igual(p), aqui = A.S.suc; return `<div class="pas"><div><h4>También le sirve</h4>${eq.map(x => { const h = M.existencia(x.id, aqui), z = col(x)[1] || col(x)[0]; return `<div class="pq"><span><b>${e(x.nombre)}</b><small>${h > 0 ? 'Hay ' + uni(x, h) : 'No hay en esta sucursal'}</small></span>${h > 0 ? boton(x, z, z.t) : U.et('Agotado', 'mal')}</div>`; }).join('') || `<p class="mudo peq">Ningún otro producto lleva ${e(p.principio.toLowerCase())}.</p>`}</div><div><h4>En otras sucursales</h4>${D.SUC.filter(x => x.id !== aqui).map(x => A.otra(p, x)).join('')}<button type="button" class="enlace" data-a="prod" data-id="${p.id}" title="Ver lotes y vencimientos de ${e(p.nombre)}">Ver lotes${U.ic('chevron-right')}</button></div></div>`; };
  const FORMA = { tableta: 'tabletas', cápsula: 'capsula', frasco: 'botella', botella: 'botella', inhalador: 'aire', ampolla: 'jeringa', sobre: 'paquete', paquete: 'paquete', tubo: 'botella', unidad: 'paquete' };
  const CORTO = { dolor: 'Dolor', anti: 'Antibiótico', cronico: 'Presión', resp: 'Gripe', gastro: 'Estómago', control: 'Controlado', vit: 'Vitaminas', cuidado: 'Cuidado' };
  const CIC = { dolor: 'tabletas', anti: 'capsula', cronico: 'corazon', resp: 'aire', gastro: 'botella', control: 'shield-check', vit: 'sol2', cuidado: 'paquete' };
  const sello = p => `<i class="ico-p" data-c="${p.cat}" title="${e(CAT[p.cat])}">${EMPAQUE(p.forma)}</i>`;
  A.sello = sello; A.tipos = { CORTO, CIC };
  const piezas = () => T.lineas.reduce((a, l) => a + l.cant, 0), pz = n => `${n} ${n === 1 ? 'pieza' : 'piezas'}`;
  const corta = x => x.t.replace(' de ', ' ');
  const precio = (p, x) => { const n = lleva(p.id, x.i); return `<button type="button" class="mo ${n ? 'si' : ''}" data-a="precio" data-id="${p.id}|${x.i}" title="Agregar ${e(p.nombre)}, ${e(x.t.toLowerCase())}"><small>${n ? `Lleva ${n}` : e(corta(x))}</small><b class="num">${Q(x.p)}</b></button>`; };
  const hayT = (p, h) => h > 0 ? `<small>Hay ${uni(p, h)}</small>` : '<small class="rojo">Agotado aquí</small>';
  const tarjeta = (p, q) => { const h = M.existencia(p.id, A.S.suc), ab = esta(p, h, q), n = p.pres.some((x, i) => lleva(p.id, i)); return `<article class="tj med ${n ? 'si' : ''} ${ab ? 'ab' : ''}" data-c="${p.cat}"><button type="button" class="tj-n" data-a="abre" data-id="${p.id}" aria-expanded="${ab}" title="Ver productos parecidos y otras sucursales">${sello(p)}<span><b>${e(p.nombre)}</b>${hayT(p, h)}${A.recetaEt(p)}</span>${U.ic('chevron-down')}</button><div class="mos">${col(p).filter(Boolean).map(x => precio(p, x)).join('')}</div>${ab ? parecidos(p) : ''}</article>`; };
  const TIPOS = () => [['todo', 'Lo más pedido'], ...Object.entries(CAT)];
  const lado = ca => `<nav class="lado" aria-label="Tipo de medicina"><h2>Tipo de medicina</h2>${TIPOS().map(([k, t]) => `<button type="button" class="tipo" ${k === 'todo' ? '' : `data-c="${k}"`} data-pon="cat" data-v="${k}" aria-pressed="${ca === k}" title="Ver ${e(t.toLowerCase())}"><i></i><span>${e(t)}</span></button>`).join('')}</nav>`;
  const productos = () => {
    const q = A.S.q || '', mal = esMalestar(q), ls = mal ? [] : busca(q), ca = A.S.cat || 'todo', tope = q || ca !== 'todo' || A.S.mas ? 40 : 12, c = cli(T.cliente), es = enEspera();
    const t = q ? (ls.length === 1 ? '1 producto' : `${ls.length} productos`) : ca === 'todo' ? 'Lo más pedido' : CAT[ca], v = ls.slice(0, tope);
    return `<div class="barra-b">${U.busca('q', q, puedeIA() ? innerWidth < 700 ? 'Producto o malestar' : 'Producto, código o lo que siente el cliente' : 'Producto o código', 'gran')}${es.length ? U.btn(`En espera, ${es.length}`, 'espera', '', { ic: 'clock', d: 'Ver las ventas que dejó en espera' }) : ''}</div>${mal ? `<section class="bloque">${A.asistente(true, c)}</section>` : `<div class="tit-l"><h2>${e(t)}</h2><div class="solo-ch">${U.lista('cat', TIPOS(), ca, { t: 'Tipo de medicina', corta: true })}</div></div>${v.length ? `<div class="tjs">${v.map(p => tarjeta(p, q)).join('')}</div>` + (ls.length > tope ? U.btn('Ver más productos', 'verMas', '', { c: 'lleno suave', d: 'Mostrar el resto de productos' }) : '') : U.vacio('No aparece ese producto', 'Pruebe con el principio activo o revise el código.')}`}`;
  };
  const recT = () => M.db.recetas.find(r => r.id === T.receta);
  const notas = () => {
    const pr = T.lineas.map(l => M.prod[l.prod].principio), ch = CHOQUES.filter(([a, b]) => pr.some(x => a.includes(x)) && pr.some(x => b.includes(x))), rec = recT(), anti = T.lineas.some(l => M.prod[l.prod].rx === 1);
    return ch.map(x => U.nota(`<b>Revise la combinación.</b> ${e(x[2])} Consulte al regente.`, 'cuida', 'triangle-alert')).join('') + (anti ? U.nota('Lleva un producto con receta. Pida verla antes de entregar.', '', 'clipboard-list') : '') + (llevaCtl() ? rec ? U.nota(`Receta ${rec.id}: <b>${{ pendiente: 'el regente la está revisando', validada: 'validada, ya puede cobrar', rechazada: 'rechazada', entregada: 'ya se usó' }[rec.estado]}</b>${rec.nota ? '. ' + e(rec.nota) : ''}`, rec.estado === 'validada' ? '' : rec.estado === 'pendiente' ? 'cuida' : 'mal', 'shield-check') : U.nota('Lleva un controlado. El regente debe validar la receta antes de cobrar.', 'cuida', 'shield-check') : '');
  };
  const total = (k, t = 'Total') => `<div class="total"><span>${t}${k.gravado ? `<small class="num">IVA ${Q(k.iva)} incluido</small>` : ''}</span><b class="num">${Q(k.total)}</b></div>`;
  const lineas = k => `<div class="lineas">${T.lineas.map((l, i) => { const p = M.prod[l.prod], g = generico(p); return `<div class="li"><div class="li-a"><span><b>${e(p.nombre)}</b><small>${e(p.pres[l.pres].t)} a ${Q(p.pres[l.pres].p)}</small></span><b class="num imp">${Q(k.lineas[i].sub)}</b></div><div class="li-b"><span class="cant"><button type="button" data-a="menos" data-id="${i}" title="Quitar uno" aria-label="Quitar uno de ${e(p.nombre)}">${U.ic(l.cant === 1 ? 'trash-2' : 'minus')}</button><input type="text" class="cant-n" id="cn-${i}" data-cant="${i}" value="${l.cant}" inputmode="numeric" maxlength="4" autocomplete="off" title="Escriba cuántos lleva" aria-label="Cuántos lleva de ${e(p.nombre)}"><button type="button" data-a="mas1" data-id="${i}" title="Agregar uno" aria-label="Agregar uno de ${e(p.nombre)}">${U.ic('plus')}</button></span>${g ? `<button type="button" class="enlace" data-a="generico" data-id="${i}" title="Cambiar por ${e(g.nombre)}">Genérico a ${Q(g.pres[Math.min(l.pres, g.pres.length - 1)].p)}</button>` : ''}</div></div>`; }).join('')}${notas()}</div>`;
  const fijas = k => `<div class="lineas">${k.lineas.map(l => { const p = M.prod[l.prod]; return `<div class="li fija"><b class="num">${l.cant}</b><span><b>${e(p.nombre)}</b><small>${e(p.pres[l.pres].t)}${l.ex ? ', exento de IVA' : ''}</small></span><b class="num">${Q(l.sub)}</b></div>`; }).join('')}</div>`;

  const ETAPA = { factura: 'Factura', pago: 'Cobro' };
  const etapas = (kp, va, primero) => { const l = [...(primero ? [['', primero]] : []), ...Object.entries(ETAPA)], n = va === 'listo' ? l.length : l.findIndex(x => x[0] === va); return `<ol class="etapas" aria-label="Pasos de la venta">${l.map(([k, t], i) => `<li class="${i < n ? 'ya' : i === n ? 'va' : ''}">${i < n && va !== 'listo' ? `<button type="button" data-pon="${kp}" data-v="${k}" title="Regresar a ${e(t.toLowerCase())}"><i>${U.ic('check')}</i><span>${t}</span></button>` : `<span ${i === n ? 'aria-current="step"' : ''}><i>${i < n ? U.ic('check') : i + 1}</i><span>${t}</span></span>`}</li>`).join('')}</ol>`; };
  const op = (a, id, ic, t, s, o = {}) => `<button type="button" class="op-g" data-a="${a}" data-id="${e(id)}" aria-pressed="${!!o.si}" title="${e(o.d || t)}" ${o.foco ? 'data-foco' : ''}>${U.ic(ic)}<span><b>${e(t)}</b><small>${s}</small></span></button>`;
  const FORMAS = [['Efectivo', 'banknote', 'Efectivo'], ['Tarjeta', 'wallet', 'Tarjeta'], ['Transferencia', 'landmark', 'Transferencia'], ['Mixto', 'arrow-left-right', 'Dos formas'], ['Crédito', 'user-round', 'Crédito']];
  const nitBien = x => { const n = String(x || '').toUpperCase().replace(/[^0-9K]/g, ''); if (/^\d{13}$/.test(n)) return n; if (!/^\d{1,11}[0-9K]$/.test(n)) return ''; const c = n.slice(0, -1), s = [...c].reduce((a, d, i) => a + +d * (c.length + 1 - i), 0), v = (11 - s % 11) % 11; return (v === 10 ? 'K' : String(v)) === n.slice(-1) ? c + '-' + n.slice(-1) : ''; };
  A.nitBien = nitBien;
  const diceNit = n => { const l = String(n || '').replace(/[^0-9kK]/g, ''); if (l.length < 4) return '<small>Con o sin guion</small>'; return nitBien(n) ? `<small class="bien">${U.ic('circle-check')}${l.length === 13 ? 'Se factura con DPI' : 'NIT válido'}</small>` : '<small>Siga escribiendo o revise el último dígito</small>'; };
  const pasoFactura = (id, nit) => {
    const q = A.S.cq || '', l = M.db.clientes.filter(c => !q || U.hay(q, c.nombre, c.nit, c.tel)).slice(0, q ? 8 : 5), x = A.S.otro;
    return `<h1 class="preg-g">¿A nombre de quién?</h1><div class="ops">${op('fCli', '', 'users', 'Consumidor final', 'Sin NIT, dice CF', { foco: !x, si: !x && !id && !nit, d: 'Facturar a consumidor final' })}${op('fOtro', '', 'pencil', 'Otro NIT o DPI', 'Alguien que no está en la lista', { si: !!x || (!id && !!nit), d: 'Escribir el NIT o el DPI' })}</div>
    ${x ? `<div class="caja-f"><div class="pila"><div class="rejilla">${U.campo('NIT o DPI', 'nit', x.nit, { e: true, ic: 'receipt', max: 20 })}${U.campo('Nombre en la factura', 'nom', x.nom, { e: true, ic: 'user-round', max: 80 })}</div><div id="nit-d" class="nit-d">${diceNit(x.nit)}</div>${U.conf('Guardarlo como cliente', 'La próxima vez aparece en la lista', 'fGuarda', x.gu)}${U.btn('Seguir al cobro', 'fUsa', '', { c: 'pri gran lleno', ic: 'arrow-right', d: 'Poner estos datos en la factura y cobrar' })}</div></div>` : `<div class="caja-f">${U.busca('cq', q, 'Buscar cliente por nombre, NIT o teléfono')}<div class="cls">${l.map(c => `<button type="button" class="fila-b" data-a="fCli" data-id="${c.id}" title="Facturar a ${e(c.nombre)}"><span><b>${e(c.nombre)}</b><small>NIT ${e(c.nit)}${c.tratamiento ? ', toma ' + e(c.tratamiento) : ''}</small></span>${c.id === id ? U.et('En esta venta', 'pri') : ''}${U.ic('chevron-right')}</button>`).join('') || U.vacio('No está en la lista', 'Use «Otro NIT o DPI».')}</div></div>`}`;
  };
  const nuevoCobro = (id, fo) => ({ de: id, fo: fo || 'Efectivo', re: null, ref: '', ok: false, mx: '', con: 'Tarjeta', fr: 0 });
  const cobro = id => { if (!A.S.co || A.S.co.de !== id) A.S.co = nuevoCobro(id); return A.S.co; };
  const num = x => { const n = parseFloat(x); return isNaN(n) ? 0 : D.r2(n); }, recibido = (o, t) => o.re == null ? t.toFixed(2) : o.re;
  const malCobro = (o, t, c) => {
    if (o.fo === 'Efectivo') return num(recibido(o, t)) < t ? `Faltan ${Q(D.r2(t - num(recibido(o, t))))}` : '';
    if (o.fo === 'Transferencia') return o.ok ? '' : 'Confirme que el dinero ya entró al banco';
    if (o.fo === 'Crédito') return !c || c.saldo + t > c.limite ? 'Pasa del límite de crédito de este cliente' : '';
    if (o.fo === 'Mixto') return !(num(o.mx) > 0) ? 'Escriba cuánto da en efectivo' : num(o.mx) >= t ? 'El efectivo debe ser menos que el total' : o.con === 'Transferencia' && !o.ok ? 'Confirme que el dinero ya entró al banco' : '';
    return '';
  };
  const comoCobro = (o, t) => ({ forma: o.fo, ref: o.fo === 'Efectivo' || o.fo === 'Crédito' ? '' : o.ref.trim(), ...(o.fo === 'Mixto' ? { pagos: [['Efectivo', num(o.mx)], [o.con, D.r2(t - num(o.mx))]] } : {}) });
  const cambioDe = (o, t) => o.fo === 'Efectivo' ? D.r2(num(recibido(o, t)) - t) : 0;
  const botonC = (o, t, c, off) => { const m = off ? 'Abra el turno para cobrar' : malCobro(o, t, c); return `${U.btn(`Cobrar ${Q(t)}`, 'paga', '', { c: 'pri gran lleno', ic: 'check', off: !!m, d: m || 'Cobrar y hacer la factura' })}<p class="falta-c">${m && !(o.fo === 'Efectivo') ? e(m) : ''}</p>`; };
  const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'x'];
  const teclado = () => `<div class="teclas" aria-label="Teclado">${TECLAS.map(t => `<button type="button" data-a="tecla" data-id="${t}" title="${t === 'x' ? 'Borrar el último número' : t}" ${t === 'x' ? 'aria-label="Borrar"' : ''}>${t === 'x' ? U.ic('chevron-left') : t}</button>`).join('')}</div>`;
  const refC = o => U.campo((o.fo === 'Mixto' ? o.con : o.fo) === 'Tarjeta' ? 'Autorización del voucher' : 'Número de boleta o referencia', 'ref', o.ref, { e: true, id: 'ref-v', op: true, max: 30, ic: 'receipt', ay: 'Ayuda a cuadrar con el banco' });
  const entro = o => U.conf('Ya vi el dinero en la cuenta', 'Revise la banca antes de entregar', 'coOk', o.ok);
  const restoM = (o, t) => { const m = num(o.mx), q = m > 0 && m < t ? D.r2(t - m) : t; return `<span>${o.con === 'Tarjeta' ? 'Pase en la terminal' : 'Debe entrar al banco'}</span><b class="num">${Q(q)}</b>`; };
  const panelCobro = (o, t, c, off, sinB) => {
    const cr = c && c.limite > 0; if (o.fo === 'Crédito' && !cr) o.fo = 'Efectivo';
    const bc = sinB ? '' : `<div id="bc">${botonC(o, t, c, off)}</div>`, re = recibido(o, t);
    const mets = `<div class="mets" role="group" aria-label="Forma de pago">${FORMAS.filter(f => f[0] !== 'Crédito' || cr).map(([f, ic, n]) => `<button type="button" class="met" data-a="fForma" data-id="${f}" aria-pressed="${o.fo === f}" title="${f === 'Mixto' ? 'Una parte en efectivo y otra con tarjeta o transferencia' : 'Paga con ' + n.toLowerCase()}">${U.ic(ic)}<span>${n}</span></button>`).join('')}</div>`;
    const P = {
      Efectivo: () => `<div class="pago-g"><div class="pila"><h2 class="sub-c"><label for="rec-v">¿Cuánto le dieron?</label></h2>${bils(t, re)}<div class="rec-g"><span>Q</span><input type="text" id="rec-v" data-e="re" value="${e(re)}" inputmode="${matchMedia('(pointer: fine)').matches ? 'decimal' : 'none'}" autocomplete="off" maxlength="9" aria-label="Cuánto le dieron, en quetzales"></div><div id="cambio" class="cambio">${vuelto(re, t)}</div>${bc}</div>${teclado()}</div>`,
      Tarjeta: () => `<div class="caja-f pila"><div class="monto-g"><span>Pase en la terminal</span><b class="num">${Q(t)}</b></div>${refC(o)}${bc}</div>`,
      Transferencia: () => `<div class="caja-f pila"><div class="monto-g"><span>Debe entrar al banco</span><b class="num">${Q(t)}</b></div>${entro(o)}${refC(o)}${bc}</div>`,
      Mixto: () => `<div class="caja-f pila"><div class="rejilla">${U.campo('¿Cuánto da en efectivo?', 'mx', o.mx, { e: true, id: 'mx-v', tipo: 'number', q: true })}<div class="campo"><span class="etq">El resto lo paga con</span>${U.seg('coCon', [['Tarjeta', 'Tarjeta', 'wallet'], ['Transferencia', 'Transferencia', 'landmark']], o.con, { a: true, t: 'El resto' })}</div></div><div class="monto-g" id="resto">${restoM(o, t)}</div>${o.con === 'Transferencia' ? entro(o) : ''}${refC(o)}${bc}</div>`,
      Crédito: () => `<div class="caja-f">${U.reng('Debe hoy', Q(c.saldo))}${U.reng('Esta venta', Q(t))}${U.reng('Quedaría debiendo', Q(D.r2(c.saldo + t)), 'gran')}${U.reng('Su límite', Q(c.limite))}${bc}</div>`
    };
    return mets + P[o.fo]();
  };
  const pasoPago = (o, t, c, off, cf) => `<h1 class="preg-g">¿Cómo paga?</h1>${cf && t >= 2500 ? U.nota('Desde Q\u00a02,500.00 la factura debe llevar NIT o DPI. Pregúntele al cliente.', 'cuida') : ''}${panelCobro(o, t, c, off)}`;
  const vivo = (o, t, c, en = document, off) => {
    const x = en.querySelector('#cambio'), y = en.querySelector('#resto'), z = en.querySelector('#bc'); if (x) x.innerHTML = vuelto(recibido(o, t), t); if (y) y.innerHTML = restoM(o, t);
    if (z) z.innerHTML = botonC(o, t, c, off); else { const b = en.querySelector('footer .pri'); if (b) { const m = malCobro(o, t, c); b.disabled = !!m; b.title = m || 'Cobrar y hacer la factura'; } }
    en.querySelectorAll('.bils button').forEach(b => b.setAttribute('aria-pressed', num(recibido(o, t)).toFixed(2) === (+b.dataset.id).toFixed(2)));
  };
  const accCobro = (dame, pinta, en = () => document) => ({
    fForma: f => { const { o } = dame(); Object.assign(o, nuevoCobro(o.de, f)); pinta(1); }, rec: x => { const { o } = dame(); o.re = x; o.fr = 0; pinta(1); }, coOk: () => { const { o } = dame(); o.ok = !o.ok; pinta(); }, coCon: x => { const { o } = dame(); o.con = x; o.ok = false; o.ref = ''; pinta(); },
    tecla: k => { const { o, t, c } = dame(), i = en().querySelector('#rec-v'); let w = o.fr ? i.value : ''; o.fr = 1; w = k === 'x' ? w.slice(0, -1) : k === '.' && w.includes('.') ? w : w.length < 9 ? w + k : w; o.re = w; i.value = w; vivo(o, t, c, en()); }
  });
  const escCobro = (k, w, x) => { if (!['re', 'ref', 'mx'].includes(k) || !x) return false; x.o[k] = w; if (k === 're') x.o.fr = 1; vivo(x.o, x.t, x.c); return true; };
  const listo = nx => { const v = A.S.hecha || A.S.hechaC; return `<div class="listo"><i>${U.ic('check')}</i><h1>Venta cobrada</h1>${v.cambio > 0 ? `<p>Entregue de cambio</p><b class="num">${Q(v.cambio)}</b>` : `<p>${e(v.como)}</p><b class="num">${Q(v.total)}</b>`}<div class="acc">${U.btn(nx, 'otra', '', { c: 'pri gran', ic: nx === 'Nueva venta' ? 'plus' : 'arrow-right', d: nx }).replace('<button', '<button data-foco')}${U.btn('Ver factura', 'verFac', '', { c: 'gran', ic: 'receipt', d: 'Abrir la factura de esta venta' })}</div></div>`; };
  const quien = () => { const c = cli(T.cliente); return c ? c.nombre : T.nombre || 'Consumidor final'; };
  const mini = (k, t) => `<div class="mini"><span>${e(t)}</span><b class="num">${Q(k.total)}</b></div>`;
  const cabP = (kp, atras, kb) => `<div class="cab-p"><button type="button" class="enlace" data-pon="${kp}" data-v="${atras[0]}" title="${e(atras[1])}">${U.ic('chevron-left')}${e(atras[1])}</button>${kb ? `<span class="mudo peq">${kb}</span>` : ''}</div>`;

  const CE = 'fd.espera', enEspera = () => { try { return JSON.parse(localStorage.getItem(CE) || '[]').filter(x => x.suc === A.S.suc); } catch (x) { return []; } };
  const ponEspera = f => { try { localStorage.setItem(CE, JSON.stringify(f(JSON.parse(localStorage.getItem(CE) || '[]')))); return true; } catch (x) { return false; } };
  const aparta = () => ponEspera(l => [...l, { ...T, eid: 'E' + Date.now(), suc: A.S.suc, t: M.ahora() }]);
  const deshacer = (txt, previo) => U.aviso(txt, false, { t: 'Deshacer', d: 'Regresar los productos', f: () => { T = previo; guarda(); A.pintar(); } }), copia = () => JSON.parse(JSON.stringify(T));

  const principal = (n, k) => {
    const cob = Tema.vista().salida === 'cobrar', r = recT();
    if (llevaCtl() && (!r || ['rechazada', 'entregada'].includes(r.estado))) return { b: U.btn('Enviar receta al regente', 'receta', '', { c: 'pri gran lleno', ic: 'shield-check', d: 'Pedir al regente que valide la receta' }) };
    if (llevaCtl() && r.estado === 'pendiente') return { b: U.btn('Esperando al regente', 'nada', '', { c: 'pri gran lleno', ic: 'clock', off: true, d: 'El regente está revisando la receta' }) };
    const a = c => U.btn(c ? `Cobrar ${Q(k.total)}` : 'Cobrar aquí', 'aPago', '', { c: c ? 'pri gran lleno' : '', ic: 'banknote', d: 'Pasar al cobro. También con la tecla F8' }), z = c => U.btn('Enviar a caja', 'acaja', '', { c: c ? 'pri gran lleno' : '', ic: 'send', d: 'Pasar esta venta a la fila de caja' });
    return cob ? { b: a(1), s: z(0) } : { b: z(1), s: a(0) };
  };
  const carrito = (k, paso) => {
    const n = piezas(), vu = A.S.con ? `<button type="button" class="enlace vuelve" data-a="volver" title="Agregar más productos sin perder el carrito">${U.ic('chevron-left')}Agregar más productos</button>` : '';
    if (!n) return `<aside class="venta-p" aria-label="Carrito"><header><h2>Carrito</h2></header>${U.vacio('Todavía no hay productos', 'Lea el código o toque un precio.')}<p class="teclas-t"><kbd>F2</kbd> buscar <kbd>F8</kbd> cobrar</p></aside>`;
    if (paso) return `<aside class="venta-p" aria-label="Carrito"><header><h2>Carrito</h2><span class="mudo peq">${pz(n)}</span></header>${fijas(k)}<div class="fin">${U.reng('Factura a', e(quien()), 's')}${+T.desc ? U.reng(`Descuento ${T.desc} %`, Q(k.total - M.calcular(T.lineas, 0).total), 's') : ''}${total(k)}</div></aside>`;
    const m = principal(n, k), lim = M.db.config.limDesc;
    return `<aside class="venta-p" aria-label="Carrito">${vu}<header><h2>Carrito</h2><span class="mudo peq">${pz(n)}</span><i class="hueco"></i>${U.icono('clock', 'aEspera', '', 'Dejar en espera y atender a otro cliente')}${U.icono('trash-2', 'vaciar', '', 'Vaciar el carrito')}</header>${lineas(k)}<div class="fin"><div class="fila-t"><span>Cliente</span><button type="button" class="enlace cl-b" data-a="eligeC" title="Elegir a quién se le vende"><span>${e(quien())}</span>${U.ic('chevron-down')}</button></div><div class="fila-t"><span>Descuento</span>${U.lista('desc', [0, 5, 10, 15, 20].filter(x => x <= lim).map(x => [x, x ? `${x} %` : 'Ninguno']), T.desc, { t: 'Descuento', corta: true })}</div>${total(k)}${m.b}<div class="sal2">${m.s || ''}${A.puede('domicilios') ? U.btn('A domicilio', 'domicilio', '', { ic: 'bike', d: 'Convertir la venta en pedido a domicilio' }) : ''}</div></div></aside>`;
  };
  const venta = () => {
    const k = M.calcular(T.lineas, +T.desc), n = piezas(), he = A.S.hecha; if (A.S.paso === 'forma') A.S.paso = 'pago'; if (!n && !he) A.S.paso = '';
    const p = he ? 'listo' : A.S.paso || '', c = cli(T.cliente);
    const atras = { factura: ['', 'Volver a los productos'], pago: ['factura', 'Cambiar a quién se factura'] }[p];
    const centro = p === 'listo' ? listo('Nueva venta') : p ? `${mini(k, quien())}${cabP('paso', atras)}${p === 'factura' ? pasoFactura(T.cliente, T.nit) : pasoPago(cobro('v'), k.total, c, false, !T.cliente && !T.nit)}` : productos();
    return `<div class="mesa ${p ? 'en-p' : ''} ${A.S.con ? 'con' : ''} ${p === 'listo' ? 'fin-v' : ''}">${p ? '' : lado(A.S.cat || 'todo')}<section class="centro" aria-label="${p ? 'Cobro' : 'Productos'}">${p ? etapas('paso', p, 'Productos') : ''}<div class="${p ? 'paso-c' : ''}">${centro}</div></section>${p === 'listo' ? '' : carrito(k, p)}</div>${n && !A.S.con && !p ? `<button type="button" class="btn pri gran ver-ticket" data-a="ticket" title="Ver el carrito para cobrar o enviar a caja"><span>Ver carrito, ${n}</span><span class="num">${Q(k.total)}</span></button>` : ''}`;
  };
  const fino = () => matchMedia('(pointer: fine)').matches, foco = () => { const x = document.querySelector('.vista [data-foco]') || (fino() && document.querySelector('#rec-v, #mx-v')); if (x) { x.focus({ preventScroll: true }); if (x.select) x.select(); } };
  const irPaso = (kp, v) => { A.S[kp] = v; A.S.pf = 1; A.pintar(); scrollTo(0, 0); };
  const escFac = (k, v) => { if (k !== 'nit' && k !== 'nom') return false; A.S.otro[k] = v; const d = document.getElementById('nit-d'); if (k === 'nit' && d) d.innerHTML = diceNit(v); return true; };
  const usaOtro = () => { const x = A.S.otro, li = v => String(v || '').replace(/[^0-9kK]/g, '').toUpperCase(), ya = li(x.nit) && M.db.clientes.find(c => li(c.nit) === li(x.nit)); if (ya) return { cliente: ya.id, nit: ya.nit, nombre: ya.nombre }; const n = nitBien(x.nit); if (U.falta({}, { nit: !n && 'No es válido. Revise los números y el último dígito.', nom: !x.nom.trim() && 'Escriba el nombre.' })) return null; if (x.gu) { const r = M.hacer('cliente', { nombre: x.nom.trim(), nit: n }, A.yo().t); if (!r.error) return { cliente: r.id, nit: n, nombre: x.nom.trim() }; } return { cliente: '', nit: n, nombre: x.nom.trim() }; };
  const enVenta = () => ({ o: cobro('v'), t: M.calcular(T.lineas, +T.desc).total, c: cli(T.cliente) });
  const repinta = f => { const y = scrollY; if (f) A.S.pf = 1; A.pintar(); scrollTo(0, y); };
  A.V.mostrador = {
    html: venta,
    tras(nueva) { if (A.S.pf) { A.S.pf = 0; A.S.fr = 0; foco(); } else if (nueva && fino()) { const b = document.getElementById('b-q'); if (b) b.focus({ preventScroll: true }); } },
    escribe(k, v) { if (!escFac(k, v)) escCobro(k, v, enVenta()); },
    enter(k) { if (k === 'cq') { const c = M.db.clientes.find(x => A.S.cq && U.hay(A.S.cq, x.nombre, x.nit, x.tel)); if (c) this.acc.fCli(c.id); return; } if (k !== 'q' || !(A.S.q || '').trim()) return; if (esMalestar(A.S.q)) return A.iaAcc.pregunta(); const p = busca(A.S.q || '')[0]; if (!p) return U.aviso('No aparece ese producto. Revise el código.', true); A.S.q = ''; agrega(p.id); },
    pon(k, v) { if (k === 'desc') { T.desc = +v; guarda(); return true; } if (k === 'paso') { A.S.paso = v; A.S.pf = 1; return true; } return false; },
    f2() { if (A.S.hecha) limpiar(); A.S.paso = ''; A.S.con = ''; A.pintar(); const b = document.getElementById('b-q'); if (b) { b.focus(); b.select(); } },
    f8() { if (piezas() && !A.S.paso && !A.S.hecha) this.acc.aPago(); },
    atras() { const a = { factura: '', pago: 'factura' }[A.S.paso]; if (a == null) return false; irPaso('paso', a); return true; },
    acc: {
      ...A.iaAcc, verMas: () => A.poner('mas', '1'),
      ...accCobro(enVenta, repinta), fGuarda: () => { A.S.otro.gu = !A.S.otro.gu; A.pintar(); }, otra: () => { A.S.hecha = null; A.S.paso = ''; A.S.con = ''; limpiar(); scrollTo(0, 0); const b = document.getElementById('b-q'); if (b && fino()) b.focus(); }, verFac: () => A.fichas.factura(A.S.hecha.id),
      aPago() { if (!recOk()) return U.aviso('Falta que el regente valide la receta del controlado.', true); A.S.co = null; A.S.cq = ''; A.S.otro = null; irPaso('paso', T.cliente || T.nit ? 'pago' : 'factura'); },
      fCli(id) { T.cliente = id; T.nit = ''; T.nombre = ''; A.S.otro = null; A.S.cq = ''; guarda(); irPaso('paso', 'pago'); },
      fOtro() { A.S.otro = { nit: T.nit || '', nom: T.nombre || '' }; A.pintar(); const i = document.getElementById('f-nit'); if (i) i.focus({ preventScroll: true }); },
      fUsa() { const x = usaOtro(); if (!x) return; Object.assign(T, x); A.S.otro = null; guarda(); irPaso('paso', 'pago'); },
      paga() { if (!recOk()) return U.aviso('Falta que el regente valide la receta del controlado.', true); const { o, t, c } = enVenta(), m = malCobro(o, t, c); if (m) return U.aviso(m + '.', true); const r = M.hacer('vender', { ...datos(), ...comoCobro(o, t) }, A.yo().t); if (r.error) return U.aviso(r.error, true); T = nuevo(); guarda(); A.S.q = ''; A.S.co = null; A.S.con = ''; A.S.hecha = { id: r.venta.id, como: M.como(r.venta), total: t, cambio: cambioDe(o, t) }; irPaso('paso', ''); },
      agrega: id => agrega(id), precio: x => { const [id, i] = x.split('|'); agrega(id, i); }, abre: id => { const h = M.existencia(id, A.S.suc); A.S.ab = { ...(A.S.ab || {}), [id]: !esta(M.prod[id], h, A.S.q) }; A.pintar(); }, volver: () => A.poner('con', ''), ticket: () => { A.S.con = '1'; A.pintar(); scrollTo(0, 0); },
      menos(i) { const l = T.lineas[i], an = copia(); if (--l.cant < 1) { T.lineas.splice(i, 1); deshacer(`${M.prod[l.prod].nombre} fuera del carrito`, an); } if (!llevaCtl()) T.receta = ''; if (!T.lineas.length) A.S.con = ''; guarda(); A.pintar(); },
      eligeC() {
        const pon = (x, h) => { Object.assign(T, x); guarda(); h.cerrar(); A.pintar(); };
        const h = U.hoja({ t: '¿A quién le vende?', ic: 'user-round', s: 'Con su nombre junta puntos y puede llevar al crédito.', f: { q: '' }, cuerpo: h => { const l = M.db.clientes.filter(c => !h.f.q || U.hay(h.f.q, c.nombre, c.nit, c.tel)).slice(0, 6); return `${U.busca('q', h.f.q, 'Nombre, NIT o teléfono')}<div class="cls">${l.map(c => `<button type="button" class="fila-b" data-a="este" data-id="${c.id}" title="Vender a ${e(c.nombre)}"><span><b>${e(c.nombre)}</b><small>NIT ${e(c.nit)}${c.tratamiento ? ', toma ' + e(c.tratamiento) : ''}</small></span>${c.id === T.cliente ? U.et('En esta venta', 'pri') : ''}${U.ic('chevron-right')}</button>`).join('') || U.vacio('No está en la lista', 'Puede escribir su NIT al cobrar.')}</div>`; }, pie: () => U.btn('Cancelar', '_x', '', { c: 'quieto', d: 'Dejarlo como estaba' }) + U.btn('Consumidor final', 'este', '', { ic: 'users', d: 'Vender sin nombre ni NIT' }), acc: { este: id => pon({ cliente: id, nit: '', nombre: '' }, h) } });
      },
      mas1(i) { if (sinCtl(T.lineas[i].prod, T.lineas[i].pres)) return; T.lineas[i].cant++; guarda(); A.pintar(); },
      generico(i) { const l = T.lineas[i], g = generico(M.prod[l.prod]), an = copia(); l.prod = g.id; l.pres = Math.min(l.pres, g.pres.length - 1); guarda(); A.pintar(); deshacer(`Cambiado por ${g.nombre}`, an); },
      vaciar() { const an = copia(); limpiar(); deshacer('Carrito vacío', an); },
      aEspera() { if (!aparta()) return U.aviso('No se pudo guardar. Revise el espacio del equipo.', true); limpiar(); U.aviso('Venta en espera. Atienda al siguiente cliente.'); },
      espera() {
        const h = U.hoja({ t: 'Ventas en espera', ic: 'clock', s: 'Quedan guardadas en este equipo.', cuerpo: () => enEspera().map(x => { const k = M.calcular(x.lineas, +x.desc), c = cli(x.cliente); return `<button type="button" class="fila-b" data-a="toma" data-id="${x.eid}" title="Seguir con esta venta"><span><b>${e(c ? c.nombre : x.nombre || M.prod[x.lineas[0].prod].nombre)}</b><small>${pz(x.lineas.reduce((a, l) => a + l.cant, 0))}, desde las ${U.hora(x.t)}</small></span><b class="num">${Q(k.total)}</b>${U.ic('chevron-right')}</button>`; }).join('') || U.vacio('Nada en espera', 'Aquí quedan las ventas que deja para después.'), pie: () => U.btn('Cerrar', '_x', '', { d: 'Cerrar sin tomar ninguna' }), acc: { toma: id => { const x = enEspera().find(z => z.eid === id); if (!x) return; if (piezas()) aparta(); ponEspera(l => l.filter(z => z.eid !== id)); T = { ...nuevo(), lineas: x.lineas, desc: x.desc, cliente: x.cliente, nit: x.nit || '', nombre: x.nombre || '', receta: x.receta }; guarda(); A.S.paso = ''; h.cerrar(); A.pintar(); } } });
      },
      acaja() { if (!recOk()) return U.aviso('Falta que el regente valide la receta del controlado.', true); const r = A.hacer('aCaja', datos()); if (!r.error) limpiar(); },
      receta() {
        const h = U.hoja({ t: 'Receta para el regente', ic: 'clipboard-list', s: 'Escriba los datos tal como están en la receta.', cuerpo: h => `<div class="pila">${U.campo('Paciente', 'pac', h.f.pac || '', { ic: 'user-round' })}<div class="rejilla">${U.campo('Médico', 'med', h.f.med || '', { ic: 'stethoscope' })}${U.campo('Número de colegiado', 'col', h.f.col || '', { modo: 'numeric', max: 12 })}</div></div>`, pie: () => U.pie('Enviar al regente', 'send'), acc: { ok: () => { const no = k => !(h.f[k] || '').trim(); if (U.falta(h, { pac: no('pac') && 'Escriba el paciente.', med: no('med') && 'Escriba el médico.', col: no('col') && 'Escriba el colegiado.' })) return; const r = A.hacer('pedirReceta', { suc: A.S.suc, paciente: h.f.pac.trim(), medico: h.f.med.trim(), colegiado: h.f.col.trim(), lineas: T.lineas.filter(l => M.prod[l.prod].rx === 2).map(l => ({ ...l })), de: 'Mostrador' }); if (r.id) { T.receta = r.id; guarda(); h.cerrar(); A.pintar(); } } } });
      },
      domicilio() {
        if (llevaCtl()) return U.aviso('Los controlados se entregan en el mostrador, con la receta en la mano.', true);
        const c = cli(T.cliente), h = U.hoja({ t: 'Pedido a domicilio', ic: 'bike', s: quien(), f: { forma: 'Efectivo', tel: c ? c.tel : '' }, cuerpo: h => `<div class="pila">${U.campo('Dirección', 'dir', h.f.dir || '', { ic: 'map', ej: 'Calle, número y alguna seña' })}<div class="rejilla">${U.campo('Zona o colonia', 'zona', h.f.zona || '')}${U.campo('Teléfono', 'tel', h.f.tel || '', { op: true, modo: 'tel', max: 15 })}</div>${U.campoS('¿Cómo va a pagar?', 'forma', FORMAS.slice(0, 3).map(([f, ic]) => [f, f, ic]), h.f.forma)}</div>`, pie: () => U.pie('Guardar pedido', 'bike'), acc: { ok: () => { if (U.falta(h, { dir: !(h.f.dir || '').trim() && 'Escriba la dirección.', zona: !(h.f.zona || '').trim() && 'Escriba la zona.' })) return; const r = A.hacer('nuevoDomicilio', { ...datos(), nombre: quien(), nit: c ? c.nit : T.nit || 'CF', dir: h.f.dir.trim(), zona: h.f.zona.trim(), tel: h.f.tel, forma: h.f.forma }); if (!r.error) { h.cerrar(); limpiar(); } } } });
      }
    }
  };
  A.fichas.agregaDe = id => agrega(id);

  const billetes = t => [...new Set([t, Math.ceil(t / 10) * 10, Math.ceil(t / 50) * 50, Math.ceil(t / 100) * 100, Math.ceil(t / 200) * 200])].slice(0, 4);
  const vuelto = (rec, t) => { const r = parseFloat(rec) || 0; return r < t ? U.reng('Falta', Q(t - r), 'gran') : U.reng('Cambio', Q(D.r2(r - t)), 'gran'); };
  const renglones = k => k.lineas.map(l => `<div class="renglon"><span>${l.cant} × ${e(M.prod[l.prod].nombre)}<br><span class="mudo">${e(M.prod[l.prod].pres[l.pres].t)}${l.ex ? ', exento de IVA' : ''}</span></span><b>${Q(l.sub)}</b></div>`).join('');
  const bils = (t, re) => `<div class="bils">${billetes(t).map((x, i) => `<button type="button" data-a="rec" data-id="${x}" aria-pressed="${(+re).toFixed(2) === x.toFixed(2)}" title="Recibió ${Q(x)}"><b class="num">${Q(x)}</b><small class="num">${i ? 'Cambio ' + Q(D.r2(x - t)) : 'Exacto'}</small></button>`).join('')}</div>`;

  A.cobrar = (d, luego) => {
    const k = M.calcular(d.lineas, d.desc), c = cli(d.cliente), o = nuevoCobro('m', d.forma), t = k.total, dentro = () => h.el;
    const h = U.hoja({ t: `Cobrar ${Q(t)}`, ic: 'banknote', s: `${d.nombre || 'Consumidor final'}, NIT ${d.nit || 'CF'}`, ancho: 680, f: o,
      cuerpo: () => `<div class="pila">${panelCobro(o, t, c, false, true).replace(/ data-e="/g, ' data-f="')}</div><details class="lleva"><summary>Qué lleva, ${pz(d.lineas.reduce((a, l) => a + l.cant, 0))}${U.ic('chevron-down')}</summary>${renglones(k)}</details>`,
      pie: () => U.pie('Cobrar y facturar', 'check'),
      acc: { ...accCobro(() => ({ o, t, c }), () => { h.pintar(); vivo(o, t, c, h.el); }, dentro), ok: () => { const m = malCobro(o, t, c); if (m) return U.aviso(m + '.', true); const r = A.hacer('vender', { ...d, ...comoCobro(o, t) }); if (r.error) return; h.cerrar(); if (luego) luego(); A.fichas.factura(r.venta.id); } } });
    h.alEscribir = q => { if (q === 're') o.fr = 1; vivo(o, t, c, h.el); }; vivo(o, t, c, h.el);
  };

  const tkAct = () => { const l = M.db.cola.filter(c => c.suc === A.S.suc).sort((x, y) => x.t - y.t); return l.find(c => c.id === A.S.tk) || l[0]; };
  const minutos = c => Math.max(0, Math.round((M.ahora() - c.t) / 60000)), espera = c => { const m = minutos(c); return m < 1 ? 'Acaba de llegar' : `Espera ${m < 60 ? m + ' min' : m < 1440 ? Math.floor(m / 60) + ' h' : 'desde el ' + U.fecha(c.t)}`; }, que = c => pz(c.lineas.reduce((a, l) => a + l.cant, 0));
  const boletaT = s => { const a = M.db.arqueos.filter(x => x.suc === s).pop(); return !a || !(a.contado > a.fondo) ? '' : a.boleta ? U.reng('Boleta del depósito', e(a.boleta)) : U.btn('Anotar boleta del depósito', 'boletaA', a.id, { c: 'lleno', ic: 'landmark', d: 'Anotar el número de la boleta del banco' }); };
  const deQuien = a => A.S.fx && A.S.fx.id === a.id ? A.S.fx : { cliente: a.cliente || '', nombre: a.nombre || '', nit: a.nit || '' };
  const etapaC = a => A.S.cpDe === a.id && ETAPA[A.S.cp] ? A.S.cp : a.cliente || a.nit ? 'pago' : 'factura';
  const irC = (a, v) => { A.S.cpDe = a.id; irPaso('cp', v); };
  const enCaja = () => { const a = tkAct(); return a && { o: cobro(a.id), t: M.calcular(a.lineas, a.desc).total, c: cli(deQuien(a).cliente) }; };
  A.V.caja = {
    html() {
      const s = A.S.suc, t = M.db.turnos_caja.find(x => x.suc === s), viejo = M.inicioDia(t.abre) < M.inicioDia(M.ahora()), col = M.db.cola.filter(c => c.suc === s).sort((x, y) => x.t - y.t), vs = M.ventas().filter(v => v.suc === s && v.t >= t.abre && v.estado === 'vigente'), ab = t.estado === 'abierto', su = x => vs.reduce((a, v) => a + M.pag(v, x), 0), he = A.S.hechaC, a = he ? null : tkAct(), chico = innerWidth < 761, uno = chico && (!!A.S.tk && !!a || !!he);
      const p = he ? 'listo' : a ? etapaC(a) : '', d = a ? deQuien(a) : null, k = a ? M.calcular(a.lineas, a.desc) : null, c = d ? cli(d.cliente) : null;
      const atras = p === 'pago' ? ['factura', 'Cambiar a quién se factura'] : null;
      const turno = `<section class="turno" aria-label="Su turno"><h2>Su turno</h2>${ab ? `<p class="${viejo ? 'rojo' : 'mudo'} peq">${viejo ? `Abierto desde el ${U.fecha(t.abre)}. Falta cerrarlo.` : `Abierto desde las ${U.hora(t.abre)}. ${vs.length} ${vs.length === 1 ? 'factura cobrada' : 'facturas cobradas'}.`}</p>${U.btn('Salida de efectivo', 'salida', '', { c: 'lleno', ic: 'hand-coins', d: 'Anotar dinero que sale de la caja' })}${U.btn('Ver detalle', 'turno', '', { c: 'lleno', ic: 'file-text', d: 'Ver facturas cobradas, tarjetas y salidas' })}${U.btn('Cerrar turno', 'cierre', '', { c: 'lleno ' + (viejo ? 'pri' : ''), ic: 'lock', d: 'Contar el efectivo y cerrar' })}` : `<p class="mudo peq">Cerrado a las ${U.hora(t.cierra)}.</p>`}</section>`;
      const fila = `<section class="lado cola" aria-label="Por cobrar"><header><h2>Por cobrar</h2>${col.length ? `<span class="cuenta">${col.length}</span>` : ''}</header><div class="tqs">${col.map(x => `<button type="button" class="tq" data-a="toma" data-id="${x.id}" aria-pressed="${x === a && !chico}" title="Cobrar la venta ${x.id}"><span><b>${e(x.nombre || 'Consumidor final')}</b><small>${espera(x)}, ${que(x)}</small></span><b class="m num">${Q(x.total)}</b></button>`).join('') || '<p class="mudo peq">Nadie espera. Las ventas del mostrador aparecen aquí solas.</p>'}</div>${turno}</section>`;
      const cerrada = `<div class="listo"><i>${U.ic('lock')}</i><h1>Caja cerrada</h1><p>Abra el turno para empezar a cobrar.</p><div class="acc">${U.btn('Abrir turno', 'abrir', '', { c: 'pri gran', ic: 'door-open' })}</div></div><section class="bloque cierre-u"><header><h2>Cierre de las ${U.hora(t.cierra)}</h2></header>${U.reng('Contado', Q(t.contado))}${U.reng('Según el sistema', Q(t.esperado))}${U.reng(t.dif < 0 ? 'Faltante' : t.dif > 0 ? 'Sobrante' : 'Diferencia', Q(Math.abs(t.dif)), 'gran')}${boletaT(s)}${t.nota ? `<p class="mudo peq">${e(t.nota)}</p>` : ''}</section>`;
      const centro = !ab ? cerrada : p === 'listo' ? listo(col.length ? 'Siguiente venta' : 'Listo') : a ? `${mini(k, d.nombre || 'Consumidor final')}${atras || uno ? cabP(atras ? 'cp' : 'tk', atras || ['', 'Ver todas las ventas'], a.id) : ''}${p === 'factura' ? pasoFactura(d.cliente, d.nit) : pasoPago(cobro(a.id), k.total, c, false, !d.cliente && !d.nit)}` : `<div class="listo quieto"><i>${U.ic('circle-check')}</i><h1>Nadie espera</h1><p>Cuando el mostrador envíe una venta, aquí la cobra.</p></div>`;
      const det = a && ab ? `<aside class="venta-p" aria-label="Venta ${a.id}"><header><h2>${a.id}</h2><span class="mudo peq">${que(a)}</span></header>${fijas(k)}<div class="fin">${U.reng('Factura a', e(d.nombre || 'Consumidor final'), 's')}${U.reng('NIT', e(d.nit || 'CF'), 's')}${total(k)}</div></aside>` : '';
      return `<div class="mesa caja-v ${uno ? 'uno' : ''} ${det ? '' : 'sin-v'}">${fila}<section class="centro" aria-label="Cobro"><h1 class="sr">Cobrar</h1>${(a || he) && ab ? etapas('cp', p) : ''}<div class="paso-c">${centro}</div></section>${det}</div>`;
    },
    tras() { if (A.S.pf) { A.S.pf = 0; A.S.fr = 0; foco(); } },
    escribe(k, v) { if (!escFac(k, v)) escCobro(k, v, enCaja()); },
    enter(k) { if (k === 'cq') { const c = M.db.clientes.find(x => A.S.cq && U.hay(A.S.cq, x.nombre, x.nit, x.tel)); if (c) this.acc.fCli(c.id); } },
    pon(k, v) { if (k !== 'cp') return false; const a = tkAct(); A.S.cp = v; A.S.cpDe = a ? a.id : ''; A.S.pf = 1; return true; },
    atras() { const a = tkAct(); if (!a || A.S.hechaC) return false; const b = { pago: 'factura' }[etapaC(a)]; if (!b) return false; irC(a, b); return true; },
    f8() { if (tkAct()) foco(); },
    acc: {
      toma(id) { A.S.hechaC = null; A.S.tk = id; A.S.cp = ''; A.S.co = null; A.S.cq = ''; A.S.otro = null; A.S.pf = 1; A.pintar(); if (innerWidth < 761) scrollTo(0, 0); },
      turno() { const s = A.S.suc, t = M.db.turnos_caja.find(x => x.suc === s), vs = M.ventas().filter(v => v.suc === s && v.t >= t.abre && v.estado === 'vigente'), su = x => vs.reduce((a, v) => a + M.pag(v, x), 0); U.hoja({ t: 'Su turno', ic: 'file-text', s: `Abierto desde las ${U.hora(t.abre)}`, ancho: 460, cuerpo: () => `${U.reng('Facturas cobradas', U.n(vs.length))}${U.reng('Con tarjeta', Q(su('Tarjeta')))}${U.reng('Por transferencia', Q(su('Transferencia')))}${U.reng('Fondo inicial', Q(t.fondo))}${t.salidas.map(x => U.reng(`Salida: ${x.motivo}`, Q(-x.monto))).join('')}${U.nota('El efectivo esperado no se enseña. Primero se cuenta, después se compara.')}`, pie: () => U.btn('Listo', '_x', '', { c: 'pri', d: 'Cerrar el detalle' }) }); },
      ...accCobro(enCaja, repinta), fGuarda() { A.S.otro.gu = !A.S.otro.gu; A.pintar(); },
      fCli(id) { const a = tkAct(), c = cli(id); A.S.fx = { id: a.id, cliente: id, nombre: c ? c.nombre : '', nit: c ? c.nit : '' }; A.S.otro = null; A.S.cq = ''; irC(a, 'pago'); },
      fOtro() { const d = deQuien(tkAct()); A.S.otro = { nit: d.cliente ? '' : d.nit, nom: d.cliente ? '' : d.nombre }; A.pintar(); const i = document.getElementById('f-nit'); if (i) i.focus({ preventScroll: true }); },
      fUsa() { const x = usaOtro(), a = tkAct(); if (!x) return; A.S.fx = { id: a.id, ...x }; A.S.otro = null; irC(a, 'pago'); },
      paga() { const a = tkAct(); if (!a) return; const { o, t, c } = enCaja(), d = deQuien(a), m = malCobro(o, t, c); if (m) return U.aviso(m + '.', true); const r = M.hacer('vender', { ...a, cliente: d.cliente, nombre: d.nombre, nit: d.nit, cola: a.id, ...comoCobro(o, t) }, A.yo().t); if (r.error) return U.aviso(r.error, true); A.S.hechaC = { id: r.venta.id, como: M.como(r.venta), total: t, cambio: cambioDe(o, t) }; A.S.co = null; A.S.tk = ''; A.S.cp = ''; irPaso('cp', ''); },
      otra() { A.S.hechaC = null; A.S.cp = ''; if (innerWidth < 761) { const a = tkAct(); A.S.tk = a ? a.id : ''; } A.S.pf = 1; A.pintar(); scrollTo(0, 0); },
      verFac() { A.fichas.factura(A.S.hechaC.id); },
      salida() { const h = U.hoja({ t: 'Salida de efectivo', ic: 'hand-coins', s: 'Se resta de lo que debe haber en caja.', ancho: 480, cuerpo: h => `<div class="pila">${U.campo('¿Cuánto sale?', 'm', h.f.m || '', { tipo: 'number', q: true })}${U.campo('¿Para qué fue?', 'mo', h.f.mo || '', { ej: 'Escriba el motivo', rap: ['Insumos de limpieza', 'Mensajería', 'Pago a proveedor'] })}</div>`, pie: () => U.pie('Guardar salida'), acc: { ok: () => { const m = parseFloat(h.f.m); if (U.falta(h, { m: !(m > 0) && 'Escriba el monto.', mo: !(h.f.mo || '').trim() && 'Escriba para qué fue.' })) return; if (!A.hacer('salida', { suc: A.S.suc, monto: D.r2(m), motivo: h.f.mo.trim() }).error) h.cerrar(); } } }); },
      cierre() {
        const den = [200, 100, 50, 20, 10, 5, 1], tot = h => D.r2(den.reduce((a, d) => a + d * (parseInt(h.f['d' + d]) || 0), 0) + (parseFloat(h.f.mon) || 0));
        const cu = h => `<span>Contado</span><b class="num">${Q(tot(h))}</b>`;
        const h = U.hoja({ t: 'Cerrar turno', ic: 'lock', s: 'Cuente el efectivo. La diferencia aparece al cerrar.', cuerpo: h => `<div class="cta">${den.map(d => `<div class="cta-f"><b class="num">Q ${d}</b>${U.campo(`Billetes de Q ${d}`, 'd' + d, h.f['d' + d] || '', { tipo: 'number', pasos: true })}<span class="num" id="s-${d}">${Q(d * (parseInt(h.f['d' + d]) || 0))}</span></div>`).join('')}<div class="cta-f mon"><b>Monedas</b>${U.campo('Total en monedas', 'mon', h.f.mon || '', { tipo: 'number', q: true })}</div></div><div class="monto-g" id="tot">${cu(h)}</div><div class="pila sep">${U.campo('Nota', 'nota', h.f.nota || '', { op: true, ej: 'Se dio mal un vuelto' })}</div>`, pie: () => U.pie('Cerrar turno', 'lock'), acc: { ok: async () => { const c = tot(h); if (!c) return U.aviso('Escriba cuántos billetes contó.', true); if (!await U.preguntar({ t: 'Cerrar con ' + Q(c), x: 'Después de cerrar ya no se cambia el conteo.', si: 'Cerrar turno' })) return; if (!A.hacer('cerrarTurno', { suc: A.S.suc, contado: c, nota: h.f.nota || '' }).error) h.cerrar(); } } });
        h.alEscribir = () => { h.el.querySelector('#tot').innerHTML = cu(h); den.forEach(d => { h.el.querySelector('#s-' + d).textContent = Q(d * (parseInt(h.f['d' + d]) || 0)); }); };
      },
      abrir() { const h = U.hoja({ t: 'Abrir turno', ic: 'door-open', ancho: 460, f: { f: '500' }, cuerpo: h => U.campo('¿Con cuánto empieza la caja?', 'f', h.f.f, { tipo: 'number', q: true, rap: ['200', '500', '1000'], ay: 'El fondo para dar cambio' }), pie: () => U.pie('Abrir turno', 'door-open'), acc: { ok: () => { if (U.falta(h, { f: !(parseFloat(h.f.f) >= 0) && 'Escriba el fondo.' })) return; if (!A.hacer('abrirTurno', { suc: A.S.suc, fondo: D.r2(parseFloat(h.f.f)) }).error) h.cerrar(); } } }); }
    }
  };

  document.addEventListener('focusin', ev => { if (ev.target.dataset && ev.target.dataset.cant != null) ev.target.select(); });
  document.addEventListener('change', ev => {
    const i = ev.target.dataset && ev.target.dataset.cant; if (i == null) return; const l = T.lineas[i], n = parseInt(ev.target.value); if (!l) return; if (!(n > 0)) return A.pintar();
    const p = M.prod[l.prod], hay = M.existencia(l.prod, A.S.suc), pide = T.lineas.reduce((a, x, j) => a + (x.prod === l.prod ? (j === +i ? n : x.cant) * p.pres[x.pres].n : 0), 0);
    if (pide > hay && p.rx === 2) { U.aviso(`${p.nombre}: el sistema tiene ${uni(p, Math.max(0, hay))}. Un controlado solo se vende con su lote.`, true); return A.pintar(); }
    l.cant = n; guarda(); if (pide > hay) U.aviso(`${p.nombre}: el sistema tiene ${uni(p, Math.max(0, hay))}. Puede venderlo y queda por regularizar.`); A.pintar();
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.dataset && ev.target.dataset.cant != null) ev.target.blur(); });

  document.addEventListener('keydown', ev => {
    const V = A.puesto && A.V[A.mod]; if (!V || U.pila.length || ev.defaultPrevented) return;
    if (ev.key === 'F2' && V.f2) { ev.preventDefault(); V.f2(); }
    else if (ev.key === 'F8' && V.f8) { ev.preventDefault(); V.f8(); }
    else if (ev.key === 'Escape' && V.atras && !document.querySelector('.caja-l, .mapa-m')) { if (V.atras()) ev.preventDefault(); }
    else if (ev.key === 'Enter' && ['rec-v', 'ref-v', 'mx-v'].includes(ev.target.id)) { ev.preventDefault(); V.acc.paga(); }
    else if (ev.key === 'Enter' && ['f-nit', 'f-nom'].includes(ev.target.id)) { ev.preventDefault(); V.acc.fUsa(); }
  });

  A.V.facturas = {
    html() {
      const q = A.S.q || '', f = A.S.ff || 'todas', an = A.S.fd === 'antes', or = A.S.of || '', w = innerWidth - (innerWidth > 1140 ? 252 : innerWidth > 860 ? 208 : 0) >= 700;
      const base = (an ? M.db.historial : M.db.ventas).filter(v => v.suc === A.S.suc), vs = base.filter(v => f === 'todas' || (f === 'anulada' ? v.estado === 'anulada' : f === 'local' ? !!v.local : M.partes(v).some(x => x[0] === f))).filter(v => !q || U.hay(q, v.id, v.nombre, v.nit)).slice().sort(or === 'total' ? (a, b) => b.total - a.total : or === 'cliente' ? (a, b) => a.nombre.localeCompare(b.nombre, 'es') || b.t - a.t : (a, b) => b.t - a.t), ok = vs.filter(v => v.estado === 'vigente'), s = k => ok.reduce((a, v) => a + v[k], 0), por = 15, p = Math.min(+(A.S.pgfac || 0), Math.max(0, Math.ceil(vs.length / por) - 1)), l = vs.slice(p * por, p * por + por);
      const et = v => v.estado === 'anulada' ? U.et('Nota de crédito', 'mal') : v.local ? U.et('Por certificar', 'cuida') : U.et('Certificada', 'bien'), cu = v => (an ? U.fecha(v.t) + ' ' : '') + U.hora(v.t), nom = (v, x) => `<button type="button" class="pn" data-a="factura" data-id="${v.id}" title="Ver la factura ${v.id}"><span><b>${v.id}</b><small>${x}</small></span></button>`;
      const cuerpo = !vs.length ? U.vacio('No hay facturas', 'Cambie el filtro o la búsqueda.') : w ? `<table class="pt inv"><thead><tr><th>Factura</th>${U.orden('of', 'cliente', 'Cliente', or, '', 'reciente')}<th>Pago</th><th>Estado</th>${U.orden('of', 'total', 'Total', or, 'der', 'reciente')}</tr></thead><tbody>${l.map(v => `<tr><td>${nom(v, cu(v))}</td><td>${e(v.nombre)}<small>${e(v.nit)}</small></td><td>${e(M.como(v))}</td><td>${et(v)}</td><td class="der"><b class="num">${Q(v.total)}</b></td></tr>`).join('')}</tbody></table>` : `<div class="pf">${l.map(v => `<article><div class="com">${nom(v, `${cu(v)}, ${e(v.nombre)}`)}<b class="num">${Q(v.total)}</b></div><div class="com"><span class="mudo peq">${e(M.como(v))}</span>${et(v)}</div></article>`).join('')}</div>`;
      return A.cab('Facturas', an ? 'Las de días anteriores en esta sucursal' : 'Las de hoy en esta sucursal') + `<section class="bloque"><div class="res"><div><h2>Facturado${an ? '' : ' hoy'}, ${ok.length} ${ok.length === 1 ? 'factura' : 'facturas'}</h2><p class="gran-n num">${Q(s('total'))}</p><p class="mudo">Exento ${Q(s('exento'))}, gravado ${Q(s('gravado'))}, IVA ${Q(s('iva'))}.</p></div></div>
      <div class="filtros">${U.busca('q', q, w ? 'Número, nombre o NIT' : 'Buscar factura')}${U.lista('fd', [['hoy', 'De hoy'], ['antes', 'De días anteriores']], an ? 'antes' : 'hoy', { t: 'Qué días ver', corta: true })}${U.lista('ff', [['todas', 'Todas'], ['local', 'Por certificar'], ['Efectivo', 'En efectivo'], ['Tarjeta', 'Con tarjeta'], ['Transferencia', 'Por transferencia'], ['Crédito', 'Al crédito'], ['anulada', 'Con nota de crédito']], f, { t: 'Qué facturas ver', corta: true })}</div>${cuerpo}${U.paginas('fac', p, por, vs.length)}</section>`;
    }
  };
  A.fichas.factura = id => {
    const v = () => M.ventas().find(x => x.id === id), h = U.hoja({ t: `Factura ${id}`, ic: 'receipt', ancho: 640, cuerpo: () => { const x = v(), lot = l => l.lotes.map(([i]) => { const z = M.db.lotes.find(y => y.id === i); return z ? `${z.lote}, vence ${U.fecha(z.vence)}` : 'por regularizar'; }).join(' · '); return `<div class="doc"><div class="cab"><div><b>${e(M.db.config.nombre)}</b><br><span class="mudo">${A.suc(x.suc).nombre}<br>NIT ${e(M.db.config.nit)}</span></div><div class="der"><span class="sello">DEMO SIN VALIDEZ</span><br>${x.local ? `<b>Documento en contingencia</b><br>Número de acceso ${x.acceso}` : `Factura ${x.id}`}<br>${U.fecha(x.t)} ${U.hora(x.t)}</div></div>${U.reng('Cliente', e(x.nombre))}${U.reng('NIT', e(x.nit))}
      <table><thead><tr><th>Cant.</th><th>Producto</th><th class="der">Total</th></tr></thead><tbody>${x.lineas.map(l => `<tr><td>${l.cant}</td><td>${e(M.prod[l.prod].nombre)}, ${e(M.prod[l.prod].pres[l.pres].t.toLowerCase())} ${l.ex ? U.et('Exento') : ''}<small>${e(lot(l))}</small></td><td class="der">${Q(l.sub)}</td></tr>`).join('')}</tbody></table>${x.exento ? U.reng('Exento', Q(x.exento)) : ''}${x.gravado ? U.reng('Gravado', Q(x.gravado)) + U.reng('IVA 12 %', Q(x.iva)) : ''}${U.reng('Total', Q(x.total), 'gran')}<p class="mudo peq">Pago: ${x.pagos ? x.pagos.map(p => `${e(p[0].toLowerCase())} ${Q(p[1])}`).join(' y ') : e(x.forma.toLowerCase())}.${x.exento ? ' Frase 4, escenario 9: medicamentos genéricos exentos de IVA.' : ''}</p>${x.local ? U.nota('Se vendió sin internet. Se certifica sola cuando la sucursal vuelva a conectarse.', 'cuida', 'wifi-off') : x.contingencia ? U.nota(`Se vendió sin internet con número de acceso ${x.acceso} y se certificó el ${U.fecha(x.llego)} a las ${U.hora(x.llego)}.`) : ''}${x.estado === 'anulada' ? U.nota(`Nota de crédito ${x.nc}: ${e(x.motivo)}`, 'mal') : ''}</div>`; },
      pie: () => (v().estado === 'vigente' && !v().local && ['admin', 'caja'].includes(A.puesto) ? U.btn('Hacer nota de crédito', 'nc', '', { ic: 'undo-2' }) : A.puesto === 'conta' && v().estado === 'vigente' ? U.btn('Pedir corrección', 'corr', '', { ic: 'message', d: 'Devolver esta factura a la sucursal con lo que hay que corregir' }) : '') + U.btn('Imprimir', 'imp', '', { ic: 'printer' }) + U.btn('Listo', '_x', '', { c: 'pri', d: 'Cerrar la factura' }),
      acc: { imp: () => print(), corr: () => A.pedirCorr({ suc: v().suc, f: M.inicioDia(v().t), area: 'caja', ref: id, txt: '' }, `Factura ${id}`), nc: () => { const n = U.hoja({ t: 'Nota de crédito', ic: 'undo-2', mal: true, ancho: 480, s: `Anula la factura ${id} y regresa el producto a su lote.`, cuerpo: n => U.campo('Motivo', 'm', n.f.m || '', { ej: 'Escriba el motivo', rap: ['Producto equivocado', 'Datos de la factura', 'Lo devolvió el cliente'] }), pie: () => U.pie('Hacer nota de crédito', 'undo-2', { c: 'mal' }), acc: { ok: () => { if (U.falta(n, { m: !(n.f.m || '').trim() && 'Escriba el motivo.' })) return; if (!A.hacer('anular', { id, motivo: n.f.m.trim() }).error) { n.cerrar(); h.pintar(); } } } }); } } });
  };
})();
