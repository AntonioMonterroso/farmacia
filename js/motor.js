(function (g) {
  const { DIA, SUC, PROD, PROV, PUESTOS, r2, VERSION } = D;
  const CLAVE = 'fd.base', COPIA = 'fd.base.copia', oyentes = [];
  const prod = Object.fromEntries(PROD.map(p => [p.id, p]));
  let db = null, previo = null;
  function azar(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const inicioDia = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const hoyReal = () => inicioDia(Date.now());
  const reloj = r => { const i = inicioDia(r), h = (r - i) / 3600000; return Math.round(i + (h < 12 ? 11 + h / 12 : h <= 20 ? h : 20 + (h - 20) / 4) * 3600000); };
  const ahora = () => reloj(Date.now());
  const sig = (b, k) => { b.series[k] = (b.series[k] || 0) + 1; return b.series[k]; };
  const pad = (n, l) => String(n).padStart(l, '0');

  const r4 = n => Math.round((n + Number.EPSILON) * 1e4) / 1e4, neto = (p, c) => r4(prod[p].ex ? c : c / 1.12), PT = SUC.reduce((a, s) => a + s.peso, 0);
  const enRed = (b, s) => b.red[s].ok, nomS = s => SUC.find(x => x.id === s).corto;
  const mesDe = t => { const d = new Date(t); return `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}`; };

  const lotesDe = (b, p, s) => b.lotes.filter(l => l.prod === p && (!s || l.suc === s) && l.cant > 0);
  const util = (l, t) => !l.bloqueado && l.vence > t;
  function existencia(b, p, s) {
    const t = ahoraDe(b); let n = 0;
    for (const l of b.lotes) if (l.prod === p && (!s || l.suc === s) && util(l, t)) n += l.cant;
    for (const f of b.faltantes) if (f.prod === p && (!s || f.suc === s)) n -= f.cant;
    return n;
  }
  const ahoraDe = () => ahora();

  function mover(b, o) { b.movimientos.push({ t: o.t || ahoraDe(b), prod: o.prod, suc: o.suc, lote: o.lote, tipo: o.tipo, cant: o.cant, ref: o.ref || '' }); if (b.movimientos.length > 4000) b.movimientos.splice(0, 500); }

  function calcular(lineas, desc = 0) {
    let ex = 0, gr = 0;
    const ls = lineas.map(l => {
      const p = prod[l.prod], pr = p.pres[l.pres];
      const sub = r2(pr.p * l.cant * (1 - desc / 100));
      if (p.ex) ex = r2(ex + sub); else gr = r2(gr + sub);
      return { prod: l.prod, pres: l.pres, cant: l.cant, precio: pr.p, sub, ex: p.ex };
    });
    const base = r2(gr / 1.12);
    return { lineas: ls, exento: ex, gravado: base, iva: r2(gr - base), total: r2(ex + gr) };
  }

  function descontar(b, suc, l, t, ref) {
    let falta = l.cant * prod[l.prod].pres[l.pres].n, costo = 0; const usados = [];
    const ls = lotesDe(b, l.prod, suc).filter(x => util(x, t)).sort((x, y) => x.vence - y.vence);
    for (const x of ls) {
      if (!falta) break;
      const c = Math.min(falta, x.cant); x.cant -= c; falta -= c; costo += c * x.costo; usados.push([x.id, c]);
      mover(b, { t, prod: l.prod, suc, lote: x.lote, tipo: 'Venta', cant: -c, ref });
    }
    if (falta) { costo += falta * neto(l.prod, prod[l.prod].costo); b.faltantes.push({ prod: l.prod, suc, cant: falta, ref }); mover(b, { t, prod: l.prod, suc, lote: 'Por regularizar', tipo: 'Venta', cant: -falta, ref }); usados.push(['', falta]); }
    return { costo: r4(costo), usados };
  }

  function hacerVenta(b, d, t) {
    const n = sig(b, 'fac' + d.suc), id = SUC.find(s => s.id === d.suc).serie + '-' + pad(n, 6), c = calcular(d.lineas, d.desc);
    let costo = 0;
    c.lineas.forEach(l => { const x = descontar(b, d.suc, l, t, id); l.lotes = x.usados; l.cta = F.deProd(b, l.prod); costo += x.costo; });
    const v = { id, t, suc: d.suc, ...c, desc: d.desc || 0, costo: r4(costo), cliente: d.cliente || '', nombre: d.nombre || 'Consumidor final', nit: d.nit || 'CF', forma: d.forma || 'Efectivo', vendedor: d.vendedor, canal: d.canal || 'Mostrador', receta: d.receta || '', ref: d.ref || '', estado: 'vigente' };
    if (d.pagos) { v.forma = 'Mixto'; v.pagos = d.pagos.map(x => [x[0], r2(x[1])]); }
    if (!enRed(b, d.suc)) { v.local = true; v.acceso = String(100000000 + (n * 7919 + SUC.findIndex(s => s.id === d.suc) * 104729) % 900000000); }
    b.ventas.push(v);
    const cl = b.clientes.find(x => x.id === d.cliente);
    if (cl) { cl.puntos += Math.floor(v.total / 10); cl.ultima = t; cl.saldo = r2(cl.saldo + pag(v, 'Crédito')); }
    return v;
  }

  function sembrar() {
    const R = azar(20261), ent = (a, z) => a + Math.floor(R() * (z - a + 1));
    const hoy = hoyReal();
    const t0 = ahora();
    const b = {
      version: VERSION, dia: hoy, series: { facs1: 18240, facs2: 15310, facs3: 12975, facs4: 9460, oc: 412, rec: 860, dom: 230, nc: 74, tr: 118 },
      config: { nombre: 'Farmacia Demo', comision: 1, reserva: 5, limDesc: 10, limOrden: 25000, permisos: Object.fromEntries(PUESTOS.map(p => [p.id, p.m.slice()])) },
      sucursales: SUC, lotes: [], movimientos: [], faltantes: [], ventas: [], dias: [], clientes: [], cola: [], recetas: [], domicilios: [], ordenes: [], por_pagar: [], turnos_caja: [], empleados: [], socios: [], socio_movimientos: [], autorizaciones: [], frio: [], red: Object.fromEntries(SUC.map(s => [s.id, { ok: true, t: t0 }])), ajustes_inv: [], salidas: [], cierres_caja: [], llegadas: [], reglas: {}, cierres: [], traslados: [], conteos: [], bitacora: []
    };
    const peso = Object.fromEntries(SUC.map(s => [s.id, s.peso]));
    let nl = 0;
    for (const p of PROD) for (const s of SUC) {
      const dem = p.rot * peso[s.id], k = ent(1, 3), i = PROD.indexOf(p) * SUC.length + SUC.indexOf(s);
      const flaco = i % 11 === 4, seco = i % 37 === 9;
      for (let j = 0; j < k; j++) {
        const dias = j === 0 && i % 9 === 2 ? ent(8, 28) : j === 0 && i % 7 === 3 ? ent(34, 88) : ent(120, 720);
        let cant = Math.max(2, Math.round(dem * (flaco ? 1.6 : ent(6, 15)) / k + 2));
        if (dias < 90) cant = Math.max(2, Math.round(cant * .6));
        if (seco) cant = 0;
        b.lotes.push({ id: 'l' + (++nl), prod: p.id, suc: s.id, lote: 'L' + ent(20000, 98999), vence: hoy + dias * DIA, cant, costo: neto(p.id, p.costo) });
      }
    }
    [[7, 's1', 56, 6], [20, 's2', 88, 11], [32, 's1', 160, 3], [27, 's4', 18, 2]].forEach(([i, s, c, d]) => b.lotes.push({ id: 'l' + (++nl), prod: PROD[i].id, suc: s, lote: 'L' + ent(10000, 19999), vence: hoy - d * DIA, cant: c, costo: neto(PROD[i].id, PROD[i].costo) }));
    for (const l of b.lotes) if (l.cant) mover(b, { t: hoy - ent(4, 20) * DIA + 9 * 3600000, prod: l.prod, suc: l.suc, lote: l.lote, tipo: 'Compra', cant: l.cant, ref: 'Saldo de recepción' });
    b.movimientos.sort((x, y) => x.t - y.t);

    const trat = [['Losartán', 30], ['Metformina', 30], ['Enalapril', 30], ['Atorvastatina', 30], ['Insulina NPH', 28], ['Omeprazol', 30]];
    for (let i = 1; i <= 26; i++) {
      const cr = i % 2 === 0 ? trat[(i / 2) % trat.length] : null, toca = cr ? ent(-6, 18) : 0;
      b.clientes.push({ id: 'c' + i, nombre: 'Cliente ' + pad(i, 2), nit: i % 5 === 0 ? 'CF' : `${1000000 + i * 73219}-${i % 10}`, tel: '0000-' + pad(i * 37, 4), puntos: ent(10, 420), saldo: 0, limite: i % 4 === 0 ? 500 : 0, tratamiento: cr ? cr[0] : '', cada: cr ? cr[1] : 0, toca: cr ? hoy + toca * DIA : 0, ultima: hoy - ent(2, 26) * DIA, avisado: false });
    }
    const nEmp = [['Auxiliar 1', 'mostrador', 's1'], ['Auxiliar 2', 'mostrador', 's1'], ['Auxiliar 3', 'mostrador', 's2'], ['Auxiliar 4', 'mostrador', 's2'], ['Auxiliar 5', 'mostrador', 's3'], ['Cajero 1', 'caja', 's1'], ['Cajero 2', 'caja', 's2'], ['Cajero 3', 'caja', 's3'], ['Regente 1', 'regente', 's1'], ['Bodeguero 1', 'bodega', 's1'], ['Repartidor 1', 'reparto', 's1'], ['Repartidor 2', 'reparto', 's2'], ['Auxiliar 6', 'mostrador', 's3'], ['Auxiliar 7', 'mostrador', 's4'], ['Auxiliar 8', 'mostrador', 's4'], ['Cajero 4', 'caja', 's4'], ['Regente 2', 'regente', 's2'], ['Regente 3', 'regente', 's3'], ['Regente 4', 'regente', 's4'], ['Bodeguero 2', 'bodega', 's2'], ['Bodeguero 3', 'bodega', 's3'], ['Bodeguero 4', 'bodega', 's4']];
    nEmp.forEach(([n, p, s], i) => b.empleados.push({ id: 'e' + (i + 1), nombre: n, puesto: p, suc: s, horario: Array.from({ length: 7 }, (_, d) => (d + i) % 7 === 6 ? 'D' : i % 2 ? 'T' : 'M'), entrada: i === 3 ? 0 : hoy + (i % 2 ? 11.5 : 7) * 3600000 + ent(-9, 14) * 60000, mes: p === 'mostrador' ? ent(118000, 196000) : 0 }));

    for (let k = 60; k >= 1; k--) for (const s of SUC) {
      const f = hoy - k * DIA, dom = new Date(f).getDay() === 0;
      const v = r2((12400 + R() * 3600) * peso[s.id] * (dom ? .62 : 1)), x = r2(v * (.5 + R() * .1)), net = x + (v - x) / 1.12;
      b.dias.push({ f, suc: s.id, v, x, c: r4(net * (.6 + R() * .04)), n: Math.round(v / (52 + R() * 12)), e: r2(v * (.56 + R() * .08)), k: 0 });
    }
    const bolsa = []; PROD.forEach(p => { if (p.rx !== 2) for (let i = 0; i < Math.ceil(Math.sqrt(p.rot) * 2); i++) bolsa.push(p); });
    const abre = hoy + 7 * 3600000, tot = [];
    for (const s of SUC) for (let i = 0; i < Math.round(230 * peso[s.id] * Math.min(1, (t0 - abre) / (13 * 3600000))); i++) tot.push({ s: s.id, t: abre + R() * (t0 - abre - 600000) });
    tot.sort((x, y) => x.t - y.t);
    tot.forEach((q, i) => {
      const ls = [], k = ent(1, 3);
      for (let j = 0; j < k; j++) { const p = bolsa[ent(0, bolsa.length - 1)]; if (ls.some(l => l.prod === p.id)) continue; const pr = p.pres.length > 1 ? (R() < .72 ? 1 : R() < .4 ? p.pres.length - 1 : 0) : 0; if (existencia(b, p.id, q.s) < p.pres[pr].n * 3) continue; ls.push({ prod: p.id, pres: pr, cant: pr === 0 && p.pres.length > 1 ? ent(2, 6) : ent(1, 2) }); }
      if (!ls.length) ls.push({ prod: 'p33', pres: 0, cant: 2 });
      const c = R() < .4 ? b.clientes[ent(0, 25)] : null, u = R(), vs = b.empleados.filter(e => e.puesto === 'mostrador' && e.suc === q.s);
      hacerVenta(b, { suc: q.s, lineas: ls, cliente: c ? c.id : '', nombre: c ? c.nombre : '', nit: c ? c.nit : '', forma: u < .6 ? 'Efectivo' : u < .9 ? 'Tarjeta' : u < .97 || !c || !c.limite ? 'Transferencia' : 'Crédito', vendedor: vs[ent(0, vs.length - 1)].id }, q.t);
    });
    SUC.forEach(s => b.turnos_caja.push({ id: 't-' + s.id, suc: s.id, abre, fondo: 1500, estado: 'abierto', salidas: s.id === 's1' ? [{ t: abre + 3 * 3600000, monto: 85, motivo: 'Compra de bolsas' }] : [] }));

    const est = ['pedida', 'camino', 'pedida', 'recibida'];
    est.forEach((e, i) => { const ps = PROD.filter(p => p.prov === PROV[i].id).slice(i, i + 4); const ls = ps.map(p => { const pr = p.pres[p.pres.length - 1]; return { prod: p.id, cant: Math.max(1, Math.ceil(p.rot * 14 / pr.n)) * pr.n, costo: p.costo }; }); const o = { id: 'OC-' + pad(sig(b, 'oc'), 5), prov: PROV[i].id, suc: SUC[i % 4].id, t: hoy - (i + 1) * DIA, llega: hoy + (i === 1 ? 0 : i + 1) * DIA, lineas: ls, total: r2(ls.reduce((a, l) => a + l.cant * l.costo, 0)), estado: e }; b.ordenes.push(o); });
    [[-3, 'v2', 24960.5], [4, 'v1', 39260.25], [11, 'v4', 8520], [24, 'v3', 29840.8]].forEach(([d, v, m], i) => b.por_pagar.push({ id: 'pp' + i, prov: v, suc: SUC[i].id, x: r2(m * .55), doc: 'Factura ' + (51200 + i * 311), vence: hoy + d * DIA, monto: m, pagado: false }));

    [['p30', 1, 'Paciente 01'], ['p32', 1, 'Paciente 02']].forEach(([p, c, n], i) => b.recetas.push({ id: 'R-' + pad(sig(b, 'rec'), 5), t: t0 - (i * 7 + 4) * 60000, suc: 's1', paciente: n, medico: 'Médico ' + (i + 1), colegiado: String(10450 + i * 913), lineas: [{ prod: p, pres: 1, cant: c }], estado: 'pendiente', de: 'Auxiliar ' + (i + 1) }));
    ['p30', 'p31', 'p32'].forEach((p, i) => { for (let k = 6; k > 0; k--) b.recetas.push({ id: 'R-' + pad(sig(b, 'rec'), 5), t: hoy - k * DIA * 2 + (9 + i) * 3600000, suc: 's1', paciente: 'Paciente ' + pad(10 + k + i * 6, 2), medico: 'Médico ' + (k % 4 + 1), colegiado: String(10450 + (k % 4) * 913), lineas: [{ prod: p, pres: 1, cant: 1 }], estado: 'entregada', de: 'Auxiliar 1' }); });

    const zonas = ['Zona 1', 'Zona 3', 'Colonia El Prado', 'Barrio San Juan', 'Zona 2'];
    ['preparar', 'preparar', 'ruta', 'ruta', 'entregado'].forEach((e, i) => { const ls = [{ prod: PROD[[12, 16, 25, 0, 22][i]].id, pres: PROD[[12, 16, 25, 0, 22][i]].def, cant: i % 2 + 1 }, { prod: PROD[[32, 23, 27, 20, 3][i]].id, pres: PROD[[32, 23, 27, 20, 3][i]].def, cant: 1 }]; const c = b.clientes[i * 3]; b.domicilios.push({ id: 'D-' + pad(sig(b, 'dom'), 4), t: t0 - (50 - i * 9) * 60000, suc: 's1', cliente: c.id, nombre: c.nombre, nit: c.nit, tel: c.tel, zona: zonas[i], dir: `${i + 2}a calle ${i + 4}-${10 + i * 7}`, lineas: ls, total: calcular(ls).total, forma: i % 2 ? 'Tarjeta' : 'Efectivo', estado: e, rep: e === 'preparar' ? '' : i === 3 ? 'Repartidor 2' : 'Repartidor 1' }); });

    [['s1', 1, 9, [['p01', 1, 2], ['p24', 1, 1]]], ['s1', 4, 6, [['p13', 2, 1], ['p17', 2, 1]]], ['s1', 0, 2, [['p26', 1, 1], ['p28', 0, 2], ['p33', 1, 1]]], ['s2', 7, 3, [['p03', 1, 1]]]].forEach(([s, ci, m, ls]) => { const c = ci ? b.clientes[ci] : null, l = ls.map(([p, r, n]) => ({ prod: p, pres: r, cant: n })); b.cola.push({ id: 'T' + pad(sig(b, 'tk'), 3), t: t0 - m * 60000, suc: s, lineas: l, desc: 0, cliente: c ? c.id : '', nombre: c ? c.nombre : '', nit: c ? c.nit : '', vendedor: s === 's1' ? 'e1' : 'e3', total: calcular(l).total }); });

    b.socios = [{ id: 'so1', nombre: 'Socio 1', pct: 50 }, { id: 'so2', nombre: 'Socio 2', pct: 30 }, { id: 'so3', nombre: 'Socio 3', pct: 20 }];
    const im = new Date(hoy); im.setDate(1);
    b.socio_movimientos = [{ t: im.getTime() + 10 * 3600000, socio: 'so1', tipo: 'Retiro', monto: 12000, nota: 'A cuenta de utilidades' }, { t: im.getTime() + 11 * 3600000, socio: 'so3', tipo: 'Retiro', monto: 5000, nota: 'A cuenta de utilidades' }, { t: im.getTime() + 12 * 3600000, socio: 'so2', tipo: 'Aporte', monto: 20000, nota: 'Apertura de Sucursal Sur' }];
    b.gastos_mes = [['Planilla', 168000], ['Alquiler de locales', 92000], ['Energía eléctrica', 31500], ['Internet y teléfono', 5200], ['Otros gastos', 24000]];
    b.autorizaciones = [
      { id: 'a1', t: t0 - 95 * 60000, tipo: 'Orden de compra grande', txt: 'Pedido de temporada de gripe a Droguería A', monto: 12480, pide: 'Bodega y compras', estado: 'pendiente' },
      { id: 'a2', t: t0 - 40 * 60000, tipo: 'Descuento mayor al límite', txt: 'Descuento de 18 % a una clínica', monto: 342.5, pide: 'Administración', estado: 'pendiente' }
    ];
    for (let k = 24; k >= 0; k--) ['Refrigerador 1', 'Refrigerador 2'].forEach((r, i) => b.frio.push({ t: t0 - k * 3600000, eq: r, c: Math.round((4.6 + i * .7 + Math.sin((k + i * 3) / 3) * .8 + R() * .5 + (i === 1 && k === 9 ? 3.1 : 0)) * 10) / 10 }));
    b.bitacora = [{ t: abre, quien: 'Caja', txt: 'Abrió los turnos del día' }];
    return completar(b);
  }

  const valorDe = (b, s) => { let n = 0; for (const l of b.lotes) if (!s || l.suc === s) n += l.cant * l.costo; for (const f of b.faltantes) if (!s || f.suc === s) n -= f.cant * neto(f.prod, prod[f.prod].costo); return n; };
  const GASTOS = F.claves.filter(k => F.clase(k) === 6 && !['menores', 'difc'].includes(k));
  const fijoCta = { 'Alquiler de locales': 'Alquiler de locales', 'Energía eléctrica': 'Energía eléctrica', 'Internet y teléfono': 'Internet y teléfono', 'Otros gastos': 'Otros gastos' };
  const netoG = (c, v) => c === 'Planilla' ? v : r2(v / 1.12);
  function fijosDe(b, k, tope) {
    const [y, m] = k.split('-').map(Number), fin = new Date(y, m, 0).getDate(), g = Object.fromEntries(b.gastos_mes), f = (d, clase, quien, txt, monto, cta) => ({ id: `fijo-${k}-${d}-${clase}`, tipo: 'fijo', clase: 'g', rubro: clase, t: new Date(y, m - 1, d, 9).getTime(), quien, txt, monto: r2(monto), estado: 'pagada', cta });
    return [f(1, 'Alquiler de locales', 'Arrendante', 'Alquiler de locales', g['Alquiler de locales'], 'Alquiler de locales'), f(8, 'Luz, teléfono y otros', 'Empresa eléctrica', 'Energía eléctrica', g['Energía eléctrica'], 'Energía eléctrica'), f(10, 'Luz, teléfono y otros', 'Empresa de telefonía', 'Internet y teléfono', g['Internet y teléfono'], 'Internet y teléfono'), f(12, 'Luz, teléfono y otros', 'Varios', 'Otros gastos', g['Otros gastos'], 'Otros gastos'), f(15, 'Planilla', 'Personal', 'Planilla, primera quincena', g.Planilla / 2, 'Planilla'), f(fin, 'Planilla', 'Personal', 'Planilla, segunda quincena', g.Planilla / 2, 'Planilla')].filter(x => x.t <= tope);
  }
  const NC = Object.fromEntries(F.claves.map(k => [k, F.CTAS[k][1]]));
  const ctaDe = (b, k) => { const x = (b.ctas || []).find(c => c.k === k); return x ? [x.cod, x.k] : F.CTAS[k] || ['', k]; }, claseDe = (b, k) => +(ctaDe(b, k)[0][0] || 6), esIng = (b, k) => claseDe(b, k) === 4;
  const mete = (cu, k, ex, v, s) => { const o = cu[k] = cu[k] || [0, 0]; o[ex ? 0 : 1] = F.r8(o[ex ? 0 : 1] + v * s); }, lineasEn = (cu, v, s) => v.lineas.forEach(l => mete(cu, l.cta || (l.ex ? 'vex' : 'vgr'), l.ex, l.sub, s)), cuDe = d => d.cu || (d.cu = { vex: [d.x, 0], vgr: [0, r2(d.v - d.x)] });
  function aDia(b, f, v, s) { let d = b.dias.find(x => x.f === f && x.suc === v.suc); if (!d) { d = { f, suc: v.suc, v: 0, x: 0, c: 0, n: 0, e: 0, k: 0, cu: {} }; b.dias.push(d); } lineasEn(cuDe(d), v, s); d.v = r2(d.v + s * v.total); d.x = r2(d.x + s * v.exento); d.c = r4(d.c + s * v.costo); d.n += s; d.e = r2(d.e + s * pag(v, 'Efectivo')); d.k = r2(d.k + s * pag(v, 'Crédito')); }
  const listo = d => !d.anulada && d.items.every(i => i.cta), tDoc = d => d.tl || d.t, contraDe = d => d.forma === 'Crédito' ? d.lado === 'compra' ? 'prov' : 'clientes' : d.forma === 'Bancos' ? 'bancos' : 'caja', debeDoc = (b, l) => r2(b.docs.filter(d => d.lado === l && listo(d) && d.forma === 'Crédito' && !d.pago).reduce((a, d) => a + F.signo(d) * d.total, 0));

  const sale = x => x.pg && x.pg.como === 'Efectivo' ? 'caja' : 'bancos', kPago = x => x.pg && x.pg.ref ? `r:${x.pg.como}|${B.limpia(x.pg.ref)}` : `p:${x.id}`, usados = b => new Set(b.banco.map(m => m.k).filter(Boolean)), nomP = id => PROV.find(v => v.id === id).nombre;
  function enBanco(b, k) {
    const j = {}, en = t => mesDe(t) === k, pon = (k, t, quien, txt, v, ref, hoy) => { v = r2(v); if (!v) return; if (j[k]) { j[k].v = r2(j[k].v + v); j[k].txt += `, ${txt}`; } else j[k] = { k, t, quien, txt, v, ref: ref || '', hoy: !!hoy }; };
    b.transito.forEach(x => { j[x.k] = { ...x, hoy: false }; });
    const local = b.historial.filter(v => v.local && v.estado === 'vigente' && en(v.t)), fu = (l, d) => l.filter(x => x.suc === d.suc && inicioDia(x.t) === d.f);
    b.dias.forEach(d => { if (!en(d.f)) return; const lo = fu(local, d), q = f => lo.reduce((a, v) => a + f(v), 0), t = d.f + 18 * 3600000; pon(`tj:${d.suc}|${d.f}`, t, nomS(d.suc), 'Tarjetas y transferencias del día', d.v - d.e - d.k - q(v => v.total - pag(v, 'Efectivo') - pag(v, 'Crédito'))); const a = b.arqueos.find(x => x.suc === d.suc && x.f === d.f); pon(`dep:${d.suc}|${d.f}`, t, nomS(d.suc), 'Depósito del efectivo', d.e - q(v => pag(v, 'Efectivo')) - fu(b.salidas, d).reduce((a, x) => a + x.monto, 0) + fu(b.cierres_caja, d).reduce((a, x) => a + x.dif, 0), a && a.boleta); });
    SUC.forEach(s => pon(`tj:${s.id}|${b.dia}`, b.dia + 18 * 3600000, s.corto, 'Tarjetas y transferencias de hoy', b.ventas.filter(v => v.suc === s.id && v.estado === 'vigente' && !v.local && en(v.t)).reduce((a, v) => a + v.total - pag(v, 'Efectivo') - pag(v, 'Crédito'), 0), '', true));
    const paga = (x, t, quien, txt, v) => { if (en(t) && sale(x) === 'bancos') pon(kPago(x), t, quien, txt, v, x.pg && x.pg.ref); };
    b.por_pagar.forEach(p => { if (p.pagado) paga(p, p.pago || p.recibida, nomP(p.prov), p.doc, -p.monto); }); b.gastos.forEach(g => { if (g.estado === 'pagada' && g.cta) paga(g, g.pago || g.t, g.quien, g.txt, -g.monto); });
    b.docs.forEach(d => { if (!listo(d)) return; const v = (d.lado === 'venta' ? 1 : -1) * F.signo(d) * d.total, n = `Factura ${d.serie}-${d.num}`; if (d.pago) paga(d, Math.max(d.pago, tDoc(d)), d.quien, n, v); else if (d.forma === 'Bancos' && en(tDoc(d))) pon(`p:${d.id}`, tDoc(d), d.quien, n, v); });
    fijosDe(b, k, Math.min(ahora(), new Date(+k.split('-')[0], +k.split('-')[1], 1).getTime() - 1)).forEach(g => pon(g.id, g.t, g.quien, g.txt, -g.monto)); const ia = b.iva_ant; if (ia && ia.pago) paga({ id: 'iva:' + ia.mes, pg: ia.pg }, ia.pago, 'SAT', 'IVA del mes anterior', -ia.monto);
    b.socio_movimientos.forEach((x, i) => { if (en(x.t)) pon(`so:${i}`, x.t, b.socios.find(s => s.id === x.socio).nombre, x.tipo, x.tipo === 'Retiro' ? -x.monto : x.monto); }); b.manuales.forEach(x => { if (en(x.t)) pon(`mn:${x.id}`, x.t, 'Partida a mano', x.desc, x.l.reduce((a, y) => a + (y[0] === 'bancos' ? y[1] : 0), 0)); });
    return Object.values(j).filter(x => x.v);
  }
  const suelto = m => !m.k && !m.cta, cerca = (m, x) => m.t - x.t > -4 * DIA && m.t - x.t < 10 * DIA;
  function cuadrar(b) {
    const us = usados(b), l = enBanco(b, b.apertura.mes).filter(x => !x.hoy && !us.has(x.k)), por = {}; let n = 0; l.forEach(x => { const c = Math.round(x.v * 100); (por[c] = por[c] || []).push(x); });
    const pe = b.banco.filter(m => suelto(m) && !m.no), ig = m => (por[Math.round(m.v * 100)] || []).filter(x => !x.u), une = (m, x) => { x.u = true; m.k = x.k; m.con = `${x.quien}, ${x.txt}`.slice(0, 120); n++; };
    pe.forEach(m => { const x = m.ref ? ig(m).filter(y => y.ref && B.igualRef(y.ref, m.ref)) : []; if (x.length === 1) une(m, x[0]); });
    pe.filter(suelto).forEach(m => { const x = ig(m).filter(y => cerca(m, y) && !(y.ref && m.ref)); if (x.length === 1 && pe.filter(o => suelto(o) && o.v === m.v && cerca(o, x[0])).length === 1) une(m, x[0]); });
    const rs = Object.keys(b.reg).filter(k => k.startsWith('bk:')); pe.filter(suelto).forEach(m => { const t = B.clave(m.d), k = rs.find(y => t === y.slice(3)); if (k && (claseDe(b, b.reg[k]) !== 4 || m.v > 0)) { m.cta = b.reg[k]; m.auto = true; n++; } });
    return n;
  }
  const debidas = b => [...b.por_pagar.filter(p => !p.pagado).map(p => ({ id: p.id, quien: nomP(p.prov), txt: p.doc, v: -p.monto, t: p.recibida || 0 })), ...b.gastos.filter(g => g.estado === 'pagar' && g.cta).map(g => ({ id: g.id, quien: g.quien, txt: g.txt, v: -g.monto, t: g.t })), ...b.docs.filter(d => listo(d) && d.forma === 'Crédito' && !d.pago && F.signo(d) > 0).map(d => ({ id: d.id, quien: d.quien, txt: `Factura ${d.serie}-${d.num}`, v: d.lado === 'venta' ? d.total : -d.total, t: tDoc(d) })), ...(b.iva_ant && b.iva_ant.monto && !b.iva_ant.pago ? [{ id: 'iva', quien: 'SAT', txt: 'IVA del mes anterior', v: -b.iva_ant.monto, t: 0 }] : [])];
  const suelta = (b, k) => b.banco.forEach(m => { if (m.k === k) { delete m.k; delete m.con; } });
  function diaPago(b, d, desde) {
    const h = ahoraDe(b), t = !d.t || inicioDia(d.t) === inicioDia(h) ? h : inicioDia(d.t) + 12 * 3600000; if (t > h) return { error: 'La fecha no puede ser futura.', en: 't' }; if (mesDe(t) < b.apertura.mes) return { error: 'Ese mes ya está cerrado.', en: 't' }; if (desde && inicioDia(t) < inicioDia(desde)) return { error: `La factura es del ${U.fecha(desde)}. No se pudo pagar antes.`, en: 't' }; return { t };
  }
  const pgDe = d => d.como ? { como: d.como, ref: d.como === 'Efectivo' ? '' : String(d.ref || '').trim().slice(0, 40) } : null, dicho = p => p ? ` con ${p.como.toLowerCase()}${p.ref ? ' ' + p.ref : ''}` : '';
  function libros(b, k, tope, cerrar) {
    const [y, m] = k.split('-').map(Number), i0 = new Date(y, m - 1, 1).getTime(), fin = new Date(y, m, 0).getDate(), en = t => t >= i0 && t <= tope;
    const P = [], S = { ...b.apertura.s }, U$ = Object.fromEntries(SUC.map(s => [s.id, { neto: 0, costo: 0, gasto: 0, otros: 0, gs: {}, vs: {} }]));
    const vs = b.ventas.filter(v => v.estado === 'vigente' && !v.local && en(v.t)), ds = b.dias.filter(d => en(d.f)), espera = todas(b).filter(v => v.local);
    const enDias = b.historial.filter(v => v.local && v.estado === 'vigente' && en(v.t));
    const partida = (t, id, ls, docs) => { const j = {}; ls.forEach(([c, v]) => { j[c] = (j[c] || 0) + v; }); const l = Object.entries(j).map(([c, v]) => [c, r2(v)]).filter(x => x[1]); if (!l.length) return; const dif = r2(l.reduce((a, x) => a + x[1], 0)); if (dif && Math.abs(dif) < .05) { const lb = l.filter(x => !F.esBal(x[0])), z = (lb.length ? lb : l).reduce((a, x) => Math.abs(x[1]) > Math.abs(a[1]) ? x : a); z[1] = r2(z[1] - dif); } l.forEach(([c, v]) => S[c] = r2((S[c] || 0) + v)); P.push({ id, t, l: l.filter(x => x[1] > 0).concat(l.filter(x => x[1] < 0)), docs }); };
    const a = SUC.map(s => { const o = { s: s.id, v: 0, x: 0, c: 0, e: 0, k: 0, n: 0 }; ds.forEach(d => { if (d.suc === s.id) { o.v += d.v; o.x += d.x; o.c += d.c; o.e += d.e; o.k += d.k; o.n += d.n; } }); enDias.forEach(v => { if (v.suc === s.id) { o.v -= v.total; o.x -= v.exento; o.c -= v.costo; o.n--; o.e -= pag(v, 'Efectivo'); o.k -= pag(v, 'Crédito'); } }); o.ea = o.e; vs.forEach(v => { if (v.suc === s.id) { o.v += v.total; o.x += v.exento; o.c += v.costo; o.n++; o.e += pag(v, 'Efectivo'); o.k += pag(v, 'Crédito'); } }); o.v = r2(o.v); o.x = r2(o.x); o.g = r2((o.v - o.x) / 1.12); o.iva = r2(o.v - o.x - o.g); U$[s.id].neto = r2(o.x + o.g); U$[s.id].costo = r2(o.c);
      const cu = {}; ds.forEach(d => { if (d.suc === s.id) Object.entries(cuDe(d)).forEach(([c, [x, y]]) => { mete(cu, c, true, x, 1); mete(cu, c, false, y, 1); }); }); enDias.forEach(v => { if (v.suc === s.id) lineasEn(cu, v, -1); }); vs.forEach(v => { if (v.suc === s.id) lineasEn(cu, v, 1); });
      const q = Object.entries(cu).map(([c, [x, y]]) => [c, r2(x + y / 1.12)]).filter(x => x[1]), dq = r2(U$[s.id].neto - q.reduce((z, x) => z + x[1], 0)); if (dq && q.length) { const z = q.reduce((x, y) => y[1] > x[1] ? y : x); z[1] = r2(z[1] + dq); } U$[s.id].vs = Object.fromEntries(q); return o; });
    const tt = c => a.reduce((z, o) => z + o[c], 0), T = Object.fromEntries(['v', 'x', 'c', 'e', 'k', 'g', 'iva', 'ea', 'n'].map(c => [c, r2(tt(c))]));
    const reparteN = (suc, v, pon) => { if (suc) return pon(U$[suc], v); let q = v; SUC.forEach((s, i) => { const w = i === SUC.length - 1 ? r2(q) : r2(v * s.peso / PT); q = r2(q - w); pon(U$[s.id], w); }); };
    { const z = U$[SUC[SUC.length - 1].id]; z.costo = r2(T.c - SUC.slice(0, -1).reduce((q, s) => q + U$[s.id].costo, 0)); }
    partida(tope, 'Ventas', [['caja', T.e], ['clientes', T.k], ['bancos', r2(T.v - T.e - T.k)], ...SUC.flatMap(s => Object.entries(U$[s.id].vs).map(([c, v]) => [c, -v])), ['ivad', -T.iva]], a.map(o => [`${nomS(o.s)}, ${U.n(o.n)} facturas`, o.v]));
    partida(tope, 'Costo de lo vendido', [['costo', T.c], ['inv', -T.c]], a.map(o => [nomS(o.s), r2(o.c)]));
    const pp = b.por_pagar.filter(p => en(p.recibida)), cx = p => { const x = p.x == null ? 0 : p.x, g = r2((p.monto - x) / 1.12); return { x, g, iva: r2(p.monto - x - g) }; };
    const ci = pp.map(cx), aj = pp.reduce((z, p, i) => z + (p.al == null ? 0 : p.al - ci[i].x - ci[i].g), 0);
    partida(tope, 'Compras de medicina', [['inv', ci.reduce((z, c) => z + c.x + c.g, 0)], ['ivac', ci.reduce((z, c) => z + c.iva, 0)], ['prov', -pp.reduce((z, p) => z + p.monto, 0)]], pp.map(p => [`${PROV.find(v => v.id === p.prov).nombre}, ${p.doc.toLowerCase()}`, p.monto]));
    const dcs = b.docs.filter(d => listo(d) && en(tDoc(d))), dC = dcs.filter(d => d.lado === 'compra'), dV = dcs.filter(d => d.lado === 'venta'), nomD = d => `${d.quien}, ${d.serie}-${d.num}`, porC = l => { const j = {}; l.forEach(d => d.items.forEach(i => { j[i.cta] = (j[i.cta] || 0) + F.signo(d) * i.base; if (i.ot) j['Impuesto a combustibles'] = (j['Impuesto a combustibles'] || 0) + F.signo(d) * i.ot; })); return j; };
    const contra = (l, s) => l.map(d => [contraDe(d), s * F.signo(d) * d.total]), sD = (l, k) => l.reduce((a, d) => a + F.suma(d, k), 0);
    partida(tope, 'Ventas con factura subida', [...contra(dV, 1), ...Object.entries(porC(dV)).map(([c, v]) => [c, -v]), ['ivad', -sD(dV, 'iva')]], dV.map(d => [nomD(d), F.signo(d) * d.total]));
    partida(tope, 'Compras con factura subida', [...Object.entries(porC(dC)), ['ivac', sD(dC, 'iva')], ...contra(dC, -1)], dC.map(d => [nomD(d), F.signo(d) * d.total]));
    const dCo = P.find(p => p.id === 'Compras con factura subida'), dVe = P.find(p => p.id === 'Ventas con factura subida');
    const cola = (p, l, s, pon) => { if (!p) return; const q = Object.fromEntries(p.l); l.forEach(d => Object.entries(porC([d])).forEach(([c, v]) => { if (F.esBal(c)) return; const w = r2(v); q[c] = r2((q[c] || 0) - s * w); reparteN(d.suc, w, (o, x) => pon(o, c, x)); })); Object.entries(q).forEach(([c, v]) => { if (!F.esBal(c) && r2(v)) pon(U$[SUC[0].id], c, r2(s * v)); }); };
    cola(dVe, dV, -1, (o, c, v) => { o.vs[c] = r2((o.vs[c] || 0) + v); o.neto = r2(o.neto + v); }); cola(dCo, dC, 1, (o, c, v) => { o.gs[c] = r2((o.gs[c] || 0) + v); });
    const rec = b.docs.filter(d => d.recibida && listo(d) && en(Math.max(d.recibida, tDoc(d))));
    if (rec.length) { const q = rec.map(d => { const bt = r2(d.items.filter(i => i.cta === 'trans').reduce((a, i) => a + i.base, 0)), cerca = Math.abs(bt - d.alinv) < 1; return [d, d.alinv, cerca ? bt : d.alinv]; }); partida(tope, 'Mercadería recibida', [['inv', q.reduce((a, x) => a + x[1], 0)], ['trans', -q.reduce((a, x) => a + x[2], 0)], ['perd', q.reduce((a, x) => a + x[2] - x[1], 0)]], q.map(x => [nomD(x[0]), r2(x[1])])); q.forEach(x => { const o = U$[x[0].srec]; o.otros = r2(o.otros + x[2] - x[1]); }); }
    if (r2(aj)) partida(tope, 'Centavos de las compras', [['inv', aj], ['perd', -aj]], []);
    const f = cerrar ? 1 : new Date(tope).getDate() / fin, dv = b.gastos_mes.map(([c, v]) => [c, r2(netoG(c, v) * f)]);
    [['Planilla del mes', dv.filter(x => x[0] === 'Planilla')], ['Gastos fijos del mes', dv.filter(x => x[0] !== 'Planilla')]].forEach(([id, z]) => partida(tope, id, z.map(([c, v]) => [c, v]).concat([['gpp', -z.reduce((q, x) => q + x[1], 0)]]), z));
    dv.forEach(([c, v]) => reparteN('', v, (o, w) => { o.gs[c] = r2((o.gs[c] || 0) + w); }));
    const gs = b.gastos.filter(g => en(g.t) && ['pagar', 'pagada'].includes(g.estado) && g.cta);
    if (gs.length) { partida(tope, 'Otros gastos con factura', gs.flatMap(g => [[g.cta, r2(g.monto / 1.12)], ['ivac', r2(g.monto - r2(g.monto / 1.12))], ['prov', -g.monto]]), gs.map(g => [`${g.quien}, ${g.txt.toLowerCase()}`, g.monto])); gs.forEach(g => reparteN(g.suc, r2(g.monto / 1.12), (o, w) => { o.gs[g.cta] = r2((o.gs[g.cta] || 0) + w); })); }
    const pagos = [], fj = fijosDe(b, k, tope), pg = b.por_pagar.filter(p => p.pagado && en(p.pago || p.recibida)), gp = b.gastos.filter(g => g.estado === 'pagada' && g.cta && en(g.pago || g.t));
    pg.forEach(p => pagos.push([`${PROV.find(v => v.id === p.prov).nombre}, ${p.doc.toLowerCase()}`, p.monto])); gp.forEach(g => pagos.push([g.quien, g.monto])); fj.forEach(g => pagos.push([g.txt, g.monto]));
    const fn = fj.map(g => netoG(g.cta, g.monto)), sum = z => z.reduce((q, x) => q + x, 0);
    const tP = d => Math.max(d.pago || 0, tDoc(d)), dp = b.docs.filter(d => d.lado === 'compra' && listo(d) && d.pago && en(tP(d))), dcob = b.docs.filter(d => d.lado === 'venta' && listo(d) && d.pago && en(tP(d))), mD = l => l.reduce((a, d) => a + F.signo(d) * d.total, 0); dp.forEach(d => pagos.push([nomD(d), F.signo(d) * d.total]));
    if (dcob.length) partida(tope, 'Cobros a clientes', [...dcob.map(d => [sale(d), F.signo(d) * d.total]), ['clientes', -mD(dcob)]], dcob.map(d => [nomD(d), F.signo(d) * d.total]));
    const ia = b.iva_ant && b.iva_ant.pago && en(b.iva_ant.pago) ? b.iva_ant.monto : 0; if (ia) pagos.push(['SAT, IVA del mes anterior', ia]);
    partida(tope, 'Pagos', [['prov', sum(pg.concat(gp).map(p => p.monto)) + mD(dp)], ['gpp', sum(fn)], ['ivac', sum(fj.map((g, i) => g.monto - fn[i]))], ['ivap', ia], ...pg.concat(gp).map(p => [sale(p), -p.monto]), ...dp.map(d => [sale(d), -F.signo(d) * d.total]), ['bancos', -(sum(fj.map(g => g.monto)) + ia)]], pagos);
    const sa = b.salidas.filter(x => en(x.t)), cc = b.cierres_caja.filter(x => en(x.t)), ant = x => cerrar || inicioDia(x.t) < b.dia;
    if (sa.length) { partida(tope, 'Salidas de caja', [['menores', sum(sa.map(x => x.monto))], ['caja', -sum(sa.map(x => x.monto))]], sa.map(x => [`${nomS(x.suc)}, ${x.motivo.toLowerCase()}`, x.monto])); sa.forEach(x => U$[x.suc].otros = r2(U$[x.suc].otros + x.monto)); }
    if (cc.length) { partida(tope, 'Diferencias al cerrar caja', [['caja', sum(cc.map(x => x.dif))], ['difc', -sum(cc.map(x => x.dif))]], cc.map(x => [nomS(x.suc), x.dif])); cc.forEach(x => U$[x.suc].otros = r2(U$[x.suc].otros - x.dif)); }
    const dep = r2((cerrar ? T.e : T.ea) - sum(sa.filter(ant).map(x => x.monto)) + sum(cc.filter(ant).map(x => x.dif)));
    partida(tope, 'Depósitos del efectivo', [['bancos', dep], ['caja', -dep]], a.map(o => [nomS(o.s), r2(cerrar ? o.e : o.ea)]));
    const ai = b.ajustes_inv.filter(x => en(x.t)); if (ai.length) { partida(tope, 'Bajas y conteos de inventario', [['inv', sum(ai.map(x => x.v))], ['perd', -sum(ai.map(x => x.v))]], ai.map(x => [`${nomS(x.suc)}, ${x.ref.toLowerCase()}`, r2(x.v)])); ai.forEach(x => U$[x.suc].otros = r2(U$[x.suc].otros - x.v)); }
    const sm = b.socio_movimientos.filter(x => en(x.t)), re = sum(sm.filter(x => x.tipo === 'Retiro').map(x => x.monto)), ap = sum(sm.filter(x => x.tipo !== 'Retiro').map(x => x.monto));
    partida(tope, 'Socios', [['retiros', re], ['capital', -ap], ['bancos', r2(ap - re)]], sm.map(x => [`${b.socios.find(s => s.id === x.socio).nombre}, ${x.tipo.toLowerCase()}`, x.monto]));
    b.manuales.filter(x => en(x.t)).forEach(x => { partida(x.t, x.desc, x.l.map(y => y.slice()), []); P[P.length - 1].man = x.id; x.l.forEach(([c, v]) => { if (!F.esBal(c) && claseDe(b, c) > 3) reparteN('', v, (o, w) => { o.gs[c] = r2((o.gs[c] || 0) + w); }); }); });
    const bm = b.banco.filter(m => m.cta && en(m.tl || m.t)); if (bm.length) { partida(tope, 'Movimientos del banco', bm.flatMap(m => [['bancos', m.v], [m.cta, -m.v]]), bm.map(m => [m.d, m.v])); bm.forEach(m => { if (claseDe(b, m.cta) > 3) reparteN('', -m.v, (o, w) => { if (esIng(b, m.cta)) { o.vs[m.cta] = r2((o.vs[m.cta] || 0) - w); o.neto = r2(o.neto - w); } else o.gs[m.cta] = r2((o.gs[m.cta] || 0) + w); }); }); }
    const deb = r2(-(S.ivad || 0)), cre = r2(S.ivac || 0), cruza = Math.min(deb, cre), ivaPagar = r2(Math.max(0, deb - cre));
    const antes = { ...S };
    if (cerrar && deb) partida(tope, 'Regularización del IVA', [['ivad', deb], ['ivac', -cruza], ['ivap', -ivaPagar]], [['IVA de ventas', deb], ['IVA de compras y gastos', cre]]);
    const RG = ['Ventas', 'Ventas con factura subida', 'Costo de lo vendido', 'Cobros a clientes', 'Depósitos del efectivo', 'Compras de medicina', 'Centavos de las compras', 'Compras con factura subida', 'Mercadería recibida', 'Regularización del IVA', 'Planilla del mes'], rg = p => { const i = RG.indexOf(p.id); return i < 0 ? 99 : i; };
    P.sort((x, y) => (x.man ? 1 : 0) - (y.man ? 1 : 0) || rg(x) - rg(y)); P.forEach((p, i) => p.n = b.apertura.n0 ? b.apertura.n0 + i : i + 2);
    const orC = (x, y) => ctaDe(b, x[0])[0].localeCompare(ctaDe(b, y[0])[0]), pygK = Object.keys(S).filter(c => !F.esBal(c)), ingC = pygK.filter(c => esIng(b, c) && S[c]).map(c => [c, r2(-S[c])]).sort(orC), gasC = pygK.filter(c => S[c] && !esIng(b, c) && !['costo', 'perd', 'difc', 'menores'].includes(c)).map(c => [c, S[c]]).sort(orC), otros = r2((S.menores || 0) + (S.difc || 0) + (S.perd || 0)), neto$ = r2(ingC.reduce((z, x) => z + x[1], 0)), gasto = r2(gasC.reduce((z, x) => z + x[1], 0)), util$ = r2(neto$ - (S.costo || 0) - gasto - otros);
    SUC.forEach(s => { const o = U$[s.id]; o.gasto = r2(Object.values(o.gs).reduce((z, x) => z + x, 0)); o.util = r2(o.neto - o.costo - o.gasto - o.otros); });
    const finS = { ...S }; pygK.forEach(c => delete finS[c]); finS.acum = r2((finS.acum || 0) - util$);
    const comprado = r2(sum(pp.map(p => p.monto)) + sum(fj.map(g => g.monto)) + sum(b.gastos.filter(g => en(g.t) && ['pagar', 'pagada'].includes(g.estado)).map(g => g.monto)) + sum(b.docs.filter(d => d.lado === 'compra' && !d.anulada && F.signo(d) > 0 && en(tDoc(d))).map(d => d.total)));
    const medD = dC.flatMap(d => d.items.filter(i => i.cta === 'trans').map(i => ({ ...i, s: F.signo(d) }))), mx = f => r2(medD.filter(f).reduce((a, i) => a + i.s * i.base, 0)), mi = r2(medD.reduce((a, i) => a + i.s * i.iva, 0)), dvx = r2(dV.reduce((a, d) => a + F.signo(d) * d.items.filter(i => i.ex).reduce((z, i) => z + i.base, 0), 0)), dvi = r2(sD(dV, 'iva')), dvt = r2(mD(dV));
    const LC = [...pp.map((p, i) => ({ t: p.recibida, tipo: 'Factura', num: p.doc.replace('Factura ', ''), quien: PROV.find(v => v.id === p.prov).nombre, x: ci[i].x, g: ci[i].g, iva: ci[i].iva, v: p.monto, cta: 'inv', suc: p.suc })), ...gs.map(g => { const n = r2(g.monto / 1.12); return { t: g.t, tipo: 'Gasto', num: g.id, quien: g.quien, x: 0, g: n, iva: r2(g.monto - n), v: g.monto, cta: g.cta, suc: g.suc }; }), ...fj.filter(g => g.cta !== 'Planilla').map(g => { const n = netoG(g.cta, g.monto); return { t: g.t, tipo: 'Gasto fijo', num: '', quien: g.quien, x: 0, g: n, iva: r2(g.monto - n), v: g.monto, cta: g.cta }; }), ...dC.map(d => { const s = F.signo(d), x = r2(s * d.items.filter(i => i.ex).reduce((a, i) => a + i.base, 0) + F.suma(d, 'ot')), iv = r2(F.suma(d, 'iva')); return { t: d.t, tipo: F.TIPOS[d.tipo], num: `${d.serie}-${d.num}`, quien: d.quien, x, g: r2(s * d.total - x - iv), iva: iv, v: r2(s * d.total), cta: d.items[0].cta, doc: d.id, suc: d.suc }; })].sort((x, y) => x.t - y.t);
    return { ing: ingC, compras: LC, mes: k, tope, cerrado: !!cerrar, nIni: b.apertura.n0 || 0, P, S, ini: b.apertura.s, fin: finS, suc: U$, T, gastos: gasC, gasto, otros, neto: neto$, costo: r2(S.costo || 0), util: util$, comprado, iva: { x: r2(T.x + dvx), g: r2(T.g + dvt - dvx - dvi), deb: r2(-(antes.ivad || 0)), cre, cx: r2(sum(ci.map(c => c.x)) + mx(i => i.ex)), cg: r2(sum(ci.map(c => c.g)) + mx(i => !i.ex)), civa: r2(sum(ci.map(c => c.iva)) + mi), giva: r2(cre - (b.apertura.s.ivac || 0) - sum(ci.map(c => c.iva)) - mi), rem: r2(b.apertura.s.ivac || 0) }, ivaPagar, ivaFavor: r2(Math.max(0, cre - deb)), ventas: a.map(o => ({ s: o.s, n: o.n, x: o.x, g: o.g, iva: o.iva, v: o.v })).concat(dV.length ? [{ s: 'subidas', n: dV.length, x: dvx, g: r2(dvt - dvx - dvi), iva: dvi, v: dvt }] : []), espera: { n: espera.length, v: r2(sum(espera.map(v => v.total))), c: sum(espera.map(v => v.costo)) } };
  }
  function abrirLibros(b) {
    const k = mesDe(b.dia), d = new Date(b.dia), im = new Date(d.getFullYear(), d.getMonth(), 1).getTime(), s0 = { caja: SUC.length * 1500, bancos: 640000, clientes: 0, inv: 0, ivac: 0, mob: 402000, prov: 0, ivap: -38420, capital: -900000, retiros: 0, acum: 0 };
    s0.prov = -r2(b.por_pagar.filter(p => !p.pagado && p.recibida < im).reduce((a, p) => a + p.monto, 0));
    if (!b.iva_ant) b.iva_ant = { mes: mesDe(im - DIA), monto: 38420, pago: b.dia >= im + 19 * DIA ? im + 19 * DIA + 10 * 3600000 : 0 };
    b.apertura = { mes: k, s: s0 };
    const l = libros(b, k, ahora());
    s0.inv = r2(valorDe(b) - (l.S.inv || 0)); s0.acum = -r2(Object.entries(s0).reduce((a, [c, v]) => a + (c === 'acum' ? 0 : v), 0));
    return { mes: k, s: s0 };
  }

  function completar(b) {
    const hoy = b.dia, R = azar(7719), d0 = new Date(hoy), im = new Date(d0.getFullYear(), d0.getMonth(), 1).getTime();
    b.historial = b.historial || []; b.gastos = b.gastos || [];
    if (!b.precios) b.precios = Object.fromEntries(PROD.map((p, i) => [p.id, Object.fromEntries(PROV.map((v, j) => [v.id, v.id === p.prov ? p.costo : (i + j) % 5 === 3 ? null : r2(p.costo * [.94, 1.07, .98, 1.03][(i * 3 + j) % 4])]))]));
    if (!b.compras_mes) { b.compras_mes = {}; [1214480.5, 1249310.25, 1224875, 1287640.75, 1251205.4].forEach((m, i) => b.compras_mes[mesDe(new Date(d0.getFullYear(), d0.getMonth() - 5 + i, 1).getTime())] = m); }
    b.por_pagar.forEach(p => { if (!p.recibida) p.recibida = p.vence - PROV.find(v => v.id === p.prov).dias * DIA; });
    if (!b.por_pagar.some(p => p.ejemplo)) for (let t = im + DIA, i = 0; t < hoy; t += DIA, i++) { const mt = r2(28400 + R() * 6200); b.por_pagar.push({ id: 'pf' + sig(b, 'pf'), prov: PROV[i % 4].id, suc: SUC[i % SUC.length].id, x: r2(mt * .55), doc: 'Factura ' + (50110 + i * 87), recibida: t, vence: t + PROV[i % 4].dias * DIA, monto: mt, pagado: true, pago: t, ejemplo: true }); }
    const a1 = b.autorizaciones.find(a => a.id === 'a1' && a.estado === 'pendiente' && !a.orden);
    if (a1) {
      const ls = [['p25', 1600], ['p21', 12000], ['p01', 18000]].map(([p, c]) => ({ prod: p, cant: c, costo: b.precios[p].v1 })), o = { id: 'OC-' + pad(sig(b, 'oc'), 5), prov: 'v1', suc: 's1', t: a1.t, llega: hoy + 2 * DIA, lineas: ls, total: r2(ls.reduce((a, l) => a + l.cant * l.costo, 0)), estado: 'autorizar', nota: 'Pedido de temporada de gripe' };
      b.ordenes.push(o); a1.orden = o.id; a1.monto = o.total;
    }
    if (!b.gastos.length) {
      const g = { id: 'GA-' + pad(sig(b, 'ga'), 4), t: b.autorizaciones.length ? b.autorizaciones[0].t : hoy, quien: 'Taller eléctrico', txt: 'Reparación de planta eléctrica', suc: 's2', monto: 27400, estado: 'autorizar' };
      b.gastos.push(g, { id: 'GA-' + pad(sig(b, 'ga'), 4), t: hoy - 2 * DIA + 10 * 3600000, quien: 'Ferretería', txt: 'Repuestos de estantería', suc: 's4', monto: 1640, estado: 'pagada', pago: hoy - 2 * DIA + 10 * 3600000 }, { id: 'GA-' + pad(sig(b, 'ga'), 4), t: hoy - DIA + 11 * 3600000, quien: 'Imprenta', txt: 'Bolsas con logo', suc: 's1', monto: 4850, estado: 'pagar' }); b.autorizaciones.push({ id: 'au' + sig(b, 'au'), t: g.t, tipo: 'Gasto grande', txt: `${g.txt}, ${g.quien}`, monto: g.monto, pide: 'Administración', estado: 'pendiente', gasto: g.id });
    }
    fisc(b); if (!b.apertura) b.apertura = abrirLibros(b);
    tres(b);
    b.version = VERSION; return b;
  }
  const FUNC = () => Object.fromEntries(F.FUNC.map(x => [x[0], true])), veda = { subir: 'subir', regla: 'reglas', manual: 'manual', subirBanco: 'banco', bancoEs: 'banco', bancoPaga: 'banco', bancoCta: 'banco', bancoSuelta: 'banco', quitarManual: 'manual', cuentaNueva: 'cuentas', revIva: 'iva', aprobarMes: 'cierre' };
  function fisc(b) {
    b.banco = b.banco || []; b.estados = b.estados || []; b.transito = b.transito || [];
    if (b.sis4 === 2) return; b.sis4 = 2;
    b.docs = b.docs || []; b.manuales = b.manuales || []; b.ctas = b.ctas || []; b.reg = b.reg || { ...F.REG }; b.reglas = b.reglas || {}; if (!b.config.nit) b.config.nit = '0000000-0';
    b.rev = b.rev || {}; b.config.func = { ...FUNC(), ...(b.config.func || {}) };
    const pm = b.config.permisos; Object.keys(pm).forEach(p => pm[p] = pm[p].filter(m => m !== 'clasifica')); ['admin', 'conta'].forEach(p => { if (pm[p] && !pm[p].includes('mes')) pm[p].unshift('mes'); });
    b.historial.concat(b.ventas).forEach(v => v.lineas.forEach(l => { if (!l.cta) l.cta = F.deProd(b, l.prod); }));
    const R = azar(4411); b.dias.forEach(d => { if (d.cu) return; const g = r2(d.v - d.x), c = r2(d.x * (.05 + R() * .02)), a = r2(d.x * (.01 + R() * .01)), v = r2(g * (.2 + R() * .05)), h = r2(g * (.26 + R() * .06)); d.cu = { vex: [r2(d.x - c - a), 0], vctl: [c, 0], vgr: [0, r2(g - v - h)], vvit: [a, v], vcui: [0, h] }; });
  }
  function llena(b) { let n = 0; b.docs.forEach(d => { if (d.anulada || mesDe(tDoc(d)) < b.apertura.mes) return; d.items.forEach(i => { if (i.cta) return; const c = F.clasifica(b, d, i); if (c) { i.cta = c; n++; } }); }); return n; }
  function reclas(b, si) { let n = 0; todas(b).forEach(v => { if (mesDe(v.t) < b.apertura.mes) return; v.lineas.forEach(l => { if (l.m || !si(l)) return; const c = F.deProd(b, l.prod); if (c !== l.cta) { ponCta(b, v, l, c); n++; } }); }); return n; }
  function ponCta(b, v, l, c) { if (v.estado === 'vigente' && b.historial.includes(v)) { const d = b.dias.find(x => x.f === inicioDia(v.t) && x.suc === v.suc); if (d) { mete(cuDe(d), l.cta, l.ex, l.sub, -1); mete(cuDe(d), c, l.ex, l.sub, 1); } } l.cta = c; }
  function tres(b) {
    if (b.sis3) return;
    b.sis3 = true; b.arqueos = b.arqueos || []; b.dias_rev = b.dias_rev || []; b.correcciones = b.correcciones || [];
    const pm = b.config.permisos; ['admin', 'socio', 'conta'].forEach(p => { const x = PUESTOS.find(y => y.id === p), l = pm[p] || []; pm[p] = p === 'conta' ? x.m.slice() : x.m.filter(m => l.includes(m) || ['control', 'detalle'].includes(m)); });
    const h = b.dia, suma = l => r2(l.reduce((a, x) => a + x, 0));
    for (let k = 7; k >= 1; k--) SUC.forEach((s, i) => {
      const f = h - k * DIA, f0 = inicioDia(f + DIA / 2), d = b.dias.find(x => x.f === f0 && x.suc === s.id), tu = b.turnos_caja.find(x => x.suc === s.id); if (!d || (tu.estado === 'abierto' && inicioDia(tu.abre) <= f0)) return;
      const ya = b.cierres_caja.filter(x => x.suc === s.id && inicioDia(x.t) === f0), sal = suma(b.salidas.filter(x => x.suc === s.id && inicioDia(x.t) === f0).map(x => x.monto)); let dif = suma(ya.map(x => x.dif)), t = f0 + 20 * 3600000 + (5 + i * 4) * 60000;
      if (!ya.length && (k === 1 && s.id === 's2' || k === 4 && s.id === 's1')) { dif = k === 1 ? -35.5 : -12; b.cierres_caja.push({ t, suc: s.id, dif }); }
      const esp = r2(1500 + d.e - sal), a = { id: 'AQ-' + pad(sig(b, 'aq'), 4), suc: s.id, f: f0, t, abre: f0 + 7 * 3600000, fondo: 1500, ef: d.e, sal, esperado: esp, contado: r2(esp + dif), dif, nota: '', boleta: k === 1 && s.id === 's4' ? '' : String(70412000 + k * 137 + i * 29) }; b.arqueos.push(a);
      if (k === 4 && dif) b.correcciones.push({ id: 'CO-' + pad(sig(b, 'co'), 4), t: t + 12 * 3600000, suc: s.id, f: f0, area: 'caja', ref: a.id, txt: `Faltan ${U.Q(-dif)} en el cierre. ¿Qué pasó?`, estado: 'lista', resp: 'Se dio mal un vuelto de Q 12.00.', tr: t + 13 * 3600000, fin: t + 14 * 3600000 });
      if ((k > 1 || s.id === 's3') && !revisa(b, s.id, f0).falta) b.dias_rev.push({ suc: s.id, f: f0, t: t + 13 * 3600000, v: vendidoF(b, s.id, f0).v });
    });
  }
  function vendidoF(b, s, f) {
    if (f === b.dia) { const o = { v: 0, x: 0, n: 0, e: 0, k: 0 }; b.ventas.forEach(v => { if (v.suc !== s || v.estado !== 'vigente') return; o.v += v.total; o.x += v.exento; o.n++; o.e += pag(v, 'Efectivo'); o.k += pag(v, 'Crédito'); }); Object.keys(o).forEach(c => o[c] = r2(o[c])); return o; }
    const d = b.dias.find(x => x.suc === s && x.f === f); return d ? { v: r2(d.v), x: r2(d.x), n: d.n, e: r2(d.e), k: r2(d.k) } : { v: 0, x: 0, n: 0, e: 0, k: 0 };
  }
  const plural = (n, a, z) => `${U.n(n)} ${n === 1 ? a : z}`;
  function revisa(b, s, f) {
    const hoy = f === b.dia, sinRed = hoy && !enRed(b, s), v = vendidoF(b, s, f), t = b.turnos_caja.find(x => x.suc === s), ab = t.estado === 'abierto' && inicioDia(t.abre) <= f, ar = b.arqueos.filter(a => a.suc === s && a.f <= f && inicioDia(a.t) >= f);
    const loc = todas(b).filter(x => x.local && x.suc === s && inicioDia(x.t) === f), gs = b.gastos.filter(g => g.suc === s && !g.cta && ['pagar', 'pagada'].includes(g.estado) && inicioDia(g.t) === f), co = b.correcciones.filter(c => c.suc === s && c.f === f), viva = co.filter(c => c.estado !== 'lista');
    const bien = r => b.correcciones.some(c => c.ref === r && c.estado === 'lista'), dif = ar.filter(a => a.dif), pend = dif.filter(a => !bien(a.id)), sinB = ar.filter(a => !a.boleta && r2(a.contado - a.fondo) > 0), refD = `dia|${s}|${f}`;
    const caja = sinRed ? [1, 'Espera internet'] : ab ? [1, hoy ? 'Caja abierta' : 'Sin cerrar'] : !ar.length ? v.v && !bien(refD) ? [1, 'Sin cierre'] : [0, v.v ? 'Explicado' : 'Sin ventas'] : pend.length ? [1, `${pend[0].dif < 0 ? 'Faltan' : 'Sobran'} ${U.Q(Math.abs(pend[0].dif))}`] : dif.length ? [0, 'Explicada'] : [0, 'Cuadra'];
    const bol = sinRed ? [1, 'Espera internet'] : ab || (!ar.length && caja[0]) ? [1, 'Falta el cierre', 1] : sinB.length ? [1, 'Falta anotarla'] : [0, ar.length ? 'Anotada' : 'No hubo'];
    const filas = [
      { k: 'sat', t: 'Facturas en la SAT', mal: loc.length || sinRed ? 1 : 0, x: loc.length ? `${U.n(loc.length)} por subir` : sinRed ? 'Sin internet' : v.n ? 'Al día' : 'Sin ventas' },
      { k: 'caja', t: 'Cierre de caja', mal: caja[0], x: caja[1], ab: ab && hoy }, { k: 'boleta', t: 'Boleta del depósito', mal: bol[0], x: bol[1], es: !!bol[2] },
      { k: 'gastos', t: 'Gastos con cuenta', mal: gs.length ? 1 : 0, x: gs.length ? `${U.n(gs.length)} por aprobar` : 'Al día' }, { k: 'corr', t: 'Correcciones', mal: viva.length ? 1 : 0, x: viva.length ? plural(viva.length, 'pendiente', 'pendientes') : co.length ? 'Resueltas' : 'Ninguna' }
    ];
    const falta = filas.filter(x => x.mal).length, c = b.dias_rev.find(x => x.suc === s && x.f === f);
    return { s, f, hoy, v, filas, falta, arqueos: ar, turno: t, abierta: ab, locales: loc, gastos: gs, corr: co, pend, sinB, refD, cerrado: c, cambio: !!c && (falta > 0 || r2(c.v - v.v) !== 0), hay: v.n > 0 || ar.length > 0 || hoy };
  }
  function corte(b) {
    const h = hoyReal(); if (b.dia >= h) return false;
    const mv = mesDe(b.dia), cambia = mv !== mesDe(h), foto = cambia ? libros(b, mv, new Date(new Date(b.dia).getFullYear(), new Date(b.dia).getMonth() + 1, 1).getTime() - 1, true) : null;
    b.ventas.forEach(v => {
      if (v.estado !== 'vigente') return;
      aDia(b, inicioDia(v.t), v, 1);
    });
    const igual = mesDe(b.dia) === mesDe(h);
    b.empleados.forEach(e => { e.mes = igual ? r2(e.mes + b.ventas.filter(v => v.vendedor === e.id && v.estado === 'vigente').reduce((a, v) => a + v.total, 0)) : 0; e.entrada = 0; });
    b.historial.push(...b.ventas); b.ventas = []; b.dia = h; if (cambia) { b.docs.forEach(d => { if (!d.anulada && mesDe(tDoc(d)) <= mv && !d.items.every(i => i.cta)) d.tl = h; }); const us = usados(b); b.transito = b.estados.some(e => mesDe(e.hasta) === mv) ? enBanco(b, mv).filter(x => !us.has(x.k)) : []; b.banco.forEach(m => { if (!m.k && !m.cta) m.tl = h; }); }
    if (cambia) { b.cierres.push(foto); b.compras_mes[mv] = foto.comprado; b.apertura = { mes: mesDe(h), s: foto.fin, n0: new Date(h).getFullYear() === +mv.split('-')[0] ? (foto.P.length ? foto.P[foto.P.length - 1].n + 1 : foto.nIni || 2) : 0 }; b.iva_ant = { mes: mv, monto: foto.ivaPagar, pago: 0 }; }
    return true;
  }
  function abrir(k) {
    try { const x = JSON.parse(localStorage.getItem(k)); return x && x.config && Array.isArray(x.lotes) && Array.isArray(x.ventas) && x.version === VERSION && x.red && x.apertura ? x : null; } catch (e) { return null; }
  }
  const respaldar = b => { try { localStorage.setItem(COPIA, JSON.stringify(b)); } catch (e) { return false; } return true; };
  function leer() {
    let x = abrir(CLAVE), cambia = false;
    if (!x) { x = abrir(COPIA); cambia = !!x; }
    if (!x) { x = sembrar(); try { const v = localStorage.getItem(CLAVE); if (v) { localStorage.removeItem(COPIA); const n = JSON.parse(v); if (n.config && n.config.nombre) x.config.nombre = n.config.nombre; localStorage.setItem('fd.base.anterior', v); } } catch (e) { cambia = false; } guardar(x); return x; }
    if (!x.sis3) { respaldar(x); tres(x); cambia = true; }
    if (x.sis4 !== 2) { respaldar(x); fisc(x); cambia = true; }
    if (!x.banco) { fisc(x); cambia = true; }
    if (x.dia < hoyReal()) { respaldar(x); corte(x); cambia = true; }
    if (cambia) guardar(x);
    return x;
  }
  function guardar(b) { try { localStorage.setItem(CLAVE, JSON.stringify(b)); } catch (e) { return false; } return true; }
  const todas = b => b.historial.concat(b.ventas);
  const emitir = () => oyentes.forEach(f => f());

  const OPS = {
    vender(b, d) {
      if (!d.lineas.length) return { error: 'El carrito está vacío. Agregue un producto para cobrar.' };
      if (d.lineas.some(l => prod[l.prod].rx === 2)) {
        const r = b.recetas.find(x => x.id === d.receta);
        const suma = ls => ls.filter(l => prod[l.prod].rx === 2).reduce((a, l) => { a[l.prod] = (a[l.prod] || 0) + l.cant * prod[l.prod].pres[l.pres].n; return a; }, {});
        if (!r || r.estado !== 'validada') return { error: 'Lleva un controlado y la receta no está validada. Pídale al regente que la valide.' };
        const pide = suma(d.lineas), ok = suma(r.lineas);
        if (Object.keys(pide).some(k => pide[k] > (ok[k] || 0))) return { error: 'La venta lleva más controlado que el que autoriza la receta.' };
        const t = ahoraDe(b), corto = Object.keys(pide).find(k => pide[k] > lotesDe(b, k, d.suc).filter(x => util(x, t)).reduce((a, x) => a + x.cant, 0));
        if (corto) return { error: `${prod[corto].nombre}: no hay suficiente. Un controlado solo se vende con su lote.` };
        r.estado = 'entregada'; r.entregada = ahoraDe(b);
      }
      if (d.pagos && (d.pagos.length !== 2 || d.pagos.some(x => !(x[1] > 0)) || r2(d.pagos.reduce((a, x) => a + x[1], 0)) !== calcular(d.lineas, d.desc).total)) return { error: 'Las dos partes del pago no suman el total.' };
      const v = hacerVenta(b, d, ahoraDe(b));
      if (d.cola) b.cola = b.cola.filter(c => c.id !== d.cola);
      if (d.domicilio) { const x = b.domicilios.find(y => y.id === d.domicilio); if (x) { x.estado = 'entregado'; x.factura = v.id; } }
      return { venta: v, txt: `Factura ${v.id} por ${U.Q(v.total)}${v.local ? ', guardada en la sucursal' : ''}` };
    },
    aCaja(b, d) {
      if (!d.lineas.length) return { error: 'El carrito está vacío. Agregue un producto para enviarlo.' };
      const n = 'T' + pad(sig(b, 'tk') % 1000, 3);
      b.cola.push({ id: n, t: ahoraDe(b), ...d, total: calcular(d.lineas, d.desc).total });
      return { id: n, txt: `Venta ${n} enviada a caja` };
    },
    anular(b, d) {
      const v = todas(b).find(x => x.id === d.id); if (!v || v.estado !== 'vigente') return { error: 'Esta factura ya tiene nota de crédito.' };
      if (v.local || !enRed(b, v.suc)) return { error: 'La nota de crédito necesita internet. Hágala cuando la sucursal vuelva a conectarse.' };
      v.estado = 'anulada'; v.motivo = d.motivo; v.nc = 'NC' + pad(sig(b, 'nc'), 5); v.tnc = ahoraDe(b);
      if (b.historial.includes(v)) aDia(b, mesDe(v.t) === mesDe(b.dia) ? inicioDia(v.t) : b.dia, v, -1);
      v.lineas.forEach(l => l.lotes.forEach(([id, c]) => { if (!id) { b.faltantes = b.faltantes.filter(f => !(f.ref === v.id && f.prod === l.prod)); return; } const x = b.lotes.find(y => y.id === id); if (x) { x.cant += c; mover(b, { prod: l.prod, suc: v.suc, lote: x.lote, tipo: 'Devolución', cant: c, ref: v.nc }); } }));
      const c = b.clientes.find(x => x.id === v.cliente); if (c) { c.puntos = Math.max(0, c.puntos - Math.floor(v.total / 10)); if (v.forma === 'Crédito') c.saldo = r2(Math.max(0, c.saldo - v.total)); }
      return { txt: `Nota de crédito ${v.nc} hecha. El inventario regresó a su lote.` };
    },
    pedirReceta(b, d) { const r = { id: 'R-' + pad(sig(b, 'rec'), 5), t: ahoraDe(b), estado: 'pendiente', ...d }; b.recetas.push(r); return { id: r.id, txt: `Receta ${r.id} enviada al regente` }; },
    validarReceta(b, d) { const r = b.recetas.find(x => x.id === d.id); if (!r || r.estado !== 'pendiente') return { error: 'Esta receta ya fue revisada.' }; r.estado = d.ok ? 'validada' : 'rechazada'; r.nota = d.nota || ''; return { txt: `Receta ${r.id} ${d.ok ? 'validada' : 'rechazada'}` }; },
    temperatura(b, d) { b.frio.push({ t: ahoraDe(b), eq: d.eq, c: d.c }); return { txt: `Lectura de ${d.eq}: ${d.c} °C` }; },
    domicilio(b, d) { const x = b.domicilios.find(y => y.id === d.id); if (!x) return { error: 'No se encontró el pedido.' }; if (d.estado === 'ruta') { x.rep = d.rep; x.sale = ahoraDe(b); } x.estado = d.estado; return { txt: `Pedido ${x.id} ${d.estado === 'ruta' ? 'salió con ' + d.rep : 'actualizado'}` }; },
    nuevoDomicilio(b, d) { const x = { id: 'D-' + pad(sig(b, 'dom'), 4), t: ahoraDe(b), estado: 'preparar', rep: '', ...d, total: calcular(d.lineas, d.desc).total }; b.domicilios.push(x); return { txt: `Pedido ${x.id} listo para preparar` }; },
    salida(b, d) { const t = b.turnos_caja.find(x => x.suc === d.suc); t.salidas.push({ t: ahoraDe(b), monto: d.monto, motivo: d.motivo }); b.salidas.push({ t: ahoraDe(b), suc: d.suc, monto: d.monto, motivo: d.motivo }); return { txt: `Salida de caja por ${U.Q(d.monto)}` }; },
    cerrarTurno(b, d) { const t = b.turnos_caja.find(x => x.suc === d.suc); const e = esperado(b, d.suc); Object.assign(t, { estado: 'cerrado', cierra: ahoraDe(b), contado: d.contado, esperado: e, dif: r2(d.contado - e), nota: d.nota }); if (t.dif) b.cierres_caja.push({ t: ahoraDe(b), suc: d.suc, dif: t.dif }); const sal = r2(t.salidas.reduce((a, x) => a + x.monto, 0)); b.arqueos.push({ id: 'AQ-' + pad(sig(b, 'aq'), 4), suc: d.suc, f: inicioDia(t.abre), t: t.cierra, abre: t.abre, fondo: t.fondo, ef: r2(e - t.fondo + sal), sal, esperado: e, contado: d.contado, dif: t.dif, nota: d.nota || '', boleta: '' }); return { txt: `Turno cerrado en ${SUC.find(s => s.id === d.suc).corto}` }; },
    deposito(b, d) {
      const a = b.arqueos.find(x => x.id === d.id), n = String(d.boleta || '').trim(); if (!a) return { error: 'No se encontró ese cierre de caja.' }; if (!n) return { error: 'Escriba el número de la boleta.' };
      if (a.boleta) return { error: 'Este depósito ya tiene su boleta.' }; const ya = b.arqueos.find(x => x.boleta === n); if (ya) return { error: `Esa boleta ya está anotada en ${nomS(ya.suc)}, el ${U.fecha(ya.f)}.` };
      a.boleta = n; a.tb = ahoraDe(b); return { txt: `Boleta ${n} anotada en ${nomS(a.suc)}` };
    },
    cerrarDia(b, d) {
      const r = revisa(b, d.suc, d.f); if (r.falta) return { error: `A ${nomS(d.suc)} todavía le falta algo para cerrar.` }; if (r.cerrado && !r.cambio) return { error: 'Ese día ya estaba cerrado.' };
      b.dias_rev = b.dias_rev.filter(x => x !== r.cerrado); b.dias_rev.push({ suc: d.suc, f: d.f, t: ahoraDe(b), v: r.v.v }); return { txt: `${nomS(d.suc)} quedó cerrada el ${U.fecha(d.f)}` };
    },
    reabrirDia(b, d) { const n = b.dias_rev.length; b.dias_rev = b.dias_rev.filter(x => !(x.suc === d.suc && x.f === d.f)); return n === b.dias_rev.length ? { error: 'Ese día no estaba cerrado.' } : { txt: `${nomS(d.suc)}, ${U.fecha(d.f)}: abierto otra vez` }; },
    pedirCorr(b, d) {
      const x = String(d.txt || '').trim(); if (!x) return { error: 'Escriba qué hay que corregir.' }; if (d.ref && b.correcciones.some(c => c.ref === d.ref && c.estado !== 'lista')) return { error: 'Ya hay una corrección pedida por esto.' };
      const c = { id: 'CO-' + pad(sig(b, 'co'), 4), t: ahoraDe(b), suc: d.suc, f: d.f, area: d.area, ref: d.ref || '', txt: x, estado: 'abierta', resp: '' }; b.correcciones.push(c); return { id: c.id, txt: `${c.id} enviada a ${nomS(d.suc)}` };
    },
    respCorr(b, d) {
      const c = b.correcciones.find(x => x.id === d.id), x = String(d.resp || '').trim(); if (!c || c.estado !== 'abierta') return { error: 'Esta corrección ya fue contestada.' }; if (!x) return { error: 'Escriba qué pasó o qué corrigió.' }; if (!enRed(b, c.suc)) return { error: 'La respuesta se manda cuando la sucursal tenga internet.' };
      c.estado = 'respondida'; c.resp = x; c.tr = ahoraDe(b); return { txt: `${c.id} contestada. Contabilidad la revisa.` };
    },
    resCorr(b, d) {
      const c = b.correcciones.find(x => x.id === d.id); if (!c || c.estado !== 'respondida') return { error: 'Esta corrección todavía no tiene respuesta.' };
      if (d.ok) { c.estado = 'lista'; c.fin = ahoraDe(b); return { txt: `${c.id} aceptada` }; } const x = String(d.txt || '').trim(); if (!x) return { error: 'Escriba qué falta aclarar.' }; c.antes = (c.antes || []).concat({ txt: c.txt, resp: c.resp }); c.txt = x; c.resp = ''; c.estado = 'abierta'; return { txt: `${c.id} regresó a ${nomS(c.suc)}` };
    },
    abrirTurno(b, d) { const t = b.turnos_caja.find(x => x.suc === d.suc); Object.assign(t, { estado: 'abierto', abre: ahoraDe(b), fondo: d.fondo, salidas: [] }); delete t.cierra; delete t.contado; delete t.dif; return { txt: 'Turno abierto' }; },
    lotes(b, d) {
      const ls = b.lotes.filter(l => d.ids.includes(l.id));
      if (d.accion === 'baja') { ls.forEach(l => { mover(b, { prod: l.prod, suc: l.suc, lote: l.lote, tipo: 'Baja', cant: -l.cant, ref: d.motivo }); b.ajustes_inv.push({ t: ahoraDe(b), suc: l.suc, tipo: 'Baja', v: -r4(l.cant * l.costo), ref: `Lote ${l.lote}, ${d.motivo.toLowerCase()}` }); l.baja = l.cant; l.cant = 0; }); return { txt: `${ls.length} ${ls.length === 1 ? 'lote dado' : 'lotes dados'} de baja` }; }
      ls.forEach(l => l.gestion = 'Cambio pedido'); return { txt: `Cambio pedido a la droguería por ${ls.length} ${ls.length === 1 ? 'lote' : 'lotes'}` };
    },
    trasladar(b, d) {
      const t = ahoraDe(b); let f = d.cant;
      if (existencia(b, d.prod, d.de) < f) return { error: 'No hay tantas unidades en la sucursal que envía.' };
      const sin = [d.de, d.a].find(s => !enRed(b, s)); if (sin) return { error: `${nomS(sin)} está sin internet. El traslado se hace cuando vuelva.` };
      const id = 'TR-' + pad(sig(b, 'tr'), 4), van = [];
      for (const l of lotesDe(b, d.prod, d.de).filter(x => util(x, t)).sort((x, y) => x.vence - y.vence)) { if (!f) break; const c = Math.min(f, l.cant); l.cant -= c; f -= c; van.push({ lote: l.lote, vence: l.vence, costo: l.costo, prov: l.prov, cant: c }); mover(b, { prod: l.prod, suc: d.de, lote: l.lote, tipo: 'Traslado', cant: -c, ref: id }); }
      b.traslados.push({ id, t, prod: d.prod, de: d.de, a: d.a, cant: d.cant, van, estado: 'camino' }); return { txt: `${id} salió de ${nomS(d.de)}. Falta que ${nomS(d.a)} lo reciba.` };
    },
    recibirT(b, d) {
      const x = b.traslados.find(y => y.id === d.id); if (!x || x.estado !== 'camino') return { error: 'Este traslado ya fue recibido. No se duplicó nada.' };
      x.van.forEach(l => { let z = b.lotes.find(y => y.prod === x.prod && y.suc === x.a && y.lote === l.lote && y.costo === l.costo); if (!z) { z = { ...l, id: 'l' + (b.lotes.length + 1), prod: x.prod, suc: x.a, cant: 0 }; b.lotes.push(z); } z.cant += l.cant; mover(b, { prod: x.prod, suc: x.a, lote: l.lote, tipo: 'Traslado', cant: l.cant, ref: x.id }); });
      x.estado = 'recibido'; x.llego = ahoraDe(b); return { txt: `${x.id} recibido en ${nomS(x.a)}` };
    },
    red(b, d) {
      const r = b.red[d.suc], t = ahoraDe(b); if (r.ok === d.ok) return { error: d.ok ? 'Esta sucursal ya está en línea.' : 'Esta sucursal ya está sin internet.' };
      if (!d.ok) { b.red[d.suc] = { ok: false, t, foto: Object.fromEntries(PROD.map(p => [p.id, existencia(b, p.id, d.suc)])) }; return { txt: `${nomS(d.suc)} se quedó sin internet y sigue vendiendo` }; }
      const vs = todas(b).filter(v => v.local && v.suc === d.suc); vs.forEach(v => { delete v.local; v.llego = t; v.contingencia = true; });
      const pasa = (f, v, k) => aDia(b, f, v, k);
      vs.forEach(v => { if (mesDe(v.t) < b.apertura.mes) { pasa(inicioDia(v.t), v, -1); pasa(b.dia, v, 1); } });
      b.red[d.suc] = { ok: true, t }; const m = r2(vs.reduce((a, v) => a + v.total, 0)); b.llegadas.unshift({ t, desde: r.t, suc: d.suc, n: vs.length, monto: m }); b.llegadas.length = Math.min(b.llegadas.length, 40);
      return { n: vs.length, txt: vs.length ? `${nomS(d.suc)} volvió. ${vs.length === 1 ? 'Llegó 1 factura' : `Llegaron ${vs.length} facturas`} por ${U.Q(m)}` : `${nomS(d.suc)} volvió. No había nada pendiente.` };
    },
    cuenta(b, d) { const g = b.gastos.find(x => x.id === d.id); if (!g || g.cta) return { error: 'Este gasto ya tiene su cuenta.' }; g.cta = d.cta; if (d.siempre) b.reglas[g.quien] = d.cta; return { txt: `${g.txt} pasó a ${d.cta}` }; },
    subir(b, { docs, suc }) {
      const hoy = ahoraDe(b); let n = 0; const res = docs.map(x => {
        const d = { ...x, items: x.items.map(i => ({ ...i })) }, cu = `${d.serie}-${d.num}`;
        if (b.docs.some(y => y.id === d.id)) return 'Ya estaba';
        if (d.lado === 'venta' && todas(b).some(v => v.id === cu)) return 'Ya estaba: la hizo una caja';
        if (d.lado === 'compra' && b.por_pagar.some(p => p.doc === 'Factura ' + d.num && PROV.find(v => v.id === p.prov).nombre === d.quien)) return 'Ya estaba: la anotó Bodega';
        if (mesDe(d.t) < b.apertura.mes) return 'Es de un mes ya cerrado'; if (d.t > hoy + DIA) return 'Tiene fecha futura';
        d.suc = suc || ''; d.carga = hoy; const o = d.ref && b.docs.find(y => y.id === d.ref); if (o) { d.forma = o.forma; d.items.forEach(i => { i.cta = o.items[0].cta === 'trans' ? 'Devoluciones sobre compras' : o.items[0].cta; }); } else d.items.forEach(i => { i.cta = F.clasifica(b, d, i); });
        b.docs.push(d); n++; return '';
      });
      return { res, n, txt: n ? `${plural(n, 'factura cargada', 'facturas cargadas')}` : 'No había facturas nuevas' };
    },
    clasDoc(b, d) {
      const x = b.docs.find(y => y.id === d.id), i = x && x.items[d.i]; if (!i) return { error: 'Esa factura ya no está.' }; if (mesDe(tDoc(x)) < b.apertura.mes) return { error: 'Ese mes ya está cerrado.' };
      i.cta = d.cta; i.m = true; if (d.regla === 'item') b.reg[(x.lado === 'venta' ? 'iv:' : 'it:') + F.n0(i.d)] = d.cta; if (d.regla === 'quien') b.reglas[x.quien] = d.cta; const n = d.regla ? llena(b) : 0;
      return { txt: `${i.d.slice(0, 40)}: ${ctaDe(b, d.cta)[1]}${n ? `. También se ${n === 1 ? 'clasificó 1 más' : `clasificaron ${n} más`}` : ''}` };
    },
    clasVenta(b, d) {
      const v = todas(b).find(y => y.id === d.id), l = v && v.lineas[d.i]; if (!l) return { error: 'Esa factura ya no está.' }; if (mesDe(v.t) < b.apertura.mes) return { error: 'Ese mes ya está cerrado.' };
      let n = 0; if (!d.regla) { ponCta(b, v, l, d.cta); l.m = true; n = 1; } else { const k = d.regla === 'prod' ? 'prod:' + l.prod : 'cat:' + prod[l.prod].cat; b.reg[k] = d.cta; delete l.m; n = reclas(b, y => d.regla === 'prod' ? y.prod === l.prod : prod[y.prod].cat === prod[l.prod].cat); }
      return { txt: `${ctaDe(b, d.cta)[1]}: ${plural(n, 'venta cambiada', 'ventas cambiadas')}` };
    },
    regla(b, d) {
      if (d.quita) { if (d.k.startsWith('quien:')) delete b.reglas[d.k.slice(6)]; else delete b.reg[d.k]; const n = d.mes ? reclas(b, () => true) : 0; return { txt: `Regla quitada${n ? `. ${plural(n, 'venta cambió', 'ventas cambiaron')}` : ''}` }; }
      if (d.k.startsWith('quien:')) b.reglas[d.k.slice(6)] = d.cta; else b.reg[d.k] = d.cta; const n = d.mes ? reclas(b, () => true) : 0, m = llena(b);
      return { txt: `Regla guardada${n + m ? `. ${plural(n + m, 'producto se clasificó', 'productos se clasificaron')}` : ''}` };
    },
    formaDoc(b, d) { const x = b.docs.find(y => y.id === d.id); if (!x || mesDe(tDoc(x)) < b.apertura.mes) return { error: 'Ese mes ya está cerrado.' }; if (x.pago) return { error: 'Ya está pagada. Su forma de pago no cambia.' }; if (d.forma === 'Crédito' && x.lado === 'venta' && x.nit === 'CF') return { error: 'Una venta a Consumidor final no puede quedar al crédito.' }; x.forma = d.forma; return { txt: `Forma de pago: ${d.forma === 'Crédito' ? 'al crédito' : d.forma.toLowerCase()}` }; },
    sucDoc(b, d) { const x = b.docs.find(y => y.id === d.id); if (!x || mesDe(tDoc(x)) < b.apertura.mes) return { error: 'Ese mes ya está cerrado.' }; x.suc = d.suc || ''; return { txt: x.suc ? `Es de ${nomS(x.suc)}` : 'Es de toda la farmacia' }; },
    anularDoc(b, d) { const x = b.docs.find(y => y.id === d.id); if (!x || mesDe(tDoc(x)) < b.apertura.mes) return { error: 'Ese mes ya está cerrado.' }; if (x.recibida) return { error: 'Bodega ya recibió esta mercadería. Primero hay que corregir la entrada.' }; if (x.pago) return { error: 'Ya está pagada. No se puede marcar como anulada.' }; x.anulada = !x.anulada; return { txt: x.anulada ? 'Marcada como anulada. Salió de los libros.' : 'Vuelve a contar en los libros' }; },
    cuentaNueva(b, d) {
      const n = String(d.nombre || '').trim(), q = F.n0(n); if (!n) return { error: 'Escriba el nombre de la cuenta.' }; const ya = Object.values(F.CTAS).map(x => x[1]).concat(b.ctas.map(x => x.k)).find(x => F.n0(x) === q); if (ya || F.CTAS[n]) return { error: `Ya existe la cuenta ${ya || n}.` };
      const pre = d.clase === 'ingreso' ? '4.1.1.' : '6.1.8.', num = Math.max(d.clase === 'ingreso' ? 6 : 0, ...b.ctas.filter(x => x.cod.startsWith(pre)).map(x => +x.cod.split('.')[3])) + 1; b.ctas.push({ k: n, cod: pre + pad(num, 2) }); return { k: n, txt: `Cuenta ${pre}${pad(num, 2)} ${n} creada` };
    },
    manual(b, d) {
      const l = d.l.map(([c, v]) => [c, r2(v)]).filter(x => x[1]), t = d.t || ahoraDe(b); if (!String(d.desc || '').trim()) return { error: 'Escriba de qué es la partida.' }; if (l.length < 2) return { error: 'Una partida lleva por lo menos dos cuentas.' }; if (r2(l.reduce((a, x) => a + x[1], 0))) return { error: 'El debe y el haber no son iguales.' }; if (l.some(x => F.AUX.includes(x[0]) || claseDe(b, x[0]) === 4)) return { error: 'Esa cuenta se mueve sola con sus documentos.' };
      if (mesDe(t) !== mesDe(b.dia)) return { error: 'La fecha debe ser del mes en curso.' }; if (d.pl && b.manuales.some(x => x.pl === d.pl && mesDe(x.t) === mesDe(t))) return { error: 'Esta partida ya se hizo este mes. No se duplicó nada.' };
      const id = 'PM-' + pad(sig(b, 'pm'), 4); b.manuales.push({ id, t: Math.min(t, ahoraDe(b)), desc: d.desc.trim(), l, pl: d.pl || '' }); return { txt: `${id} guardada: ${d.desc.trim()}` };
    },
    revIva(b, d) { b.rev[d.mes] = { t: ahoraDe(b), v: d.v }; return { txt: 'IVA revisado. Si algo cambia, se lo volvemos a pedir.' }; },
    funciones(b, d) { b.config.func = { ...b.config.func, ...d }; const k = Object.keys(d), x = F.FUNC.find(y => y[0] === k[0]); return { txt: k.length === 1 ? `${x[1]}: ${d[k[0]] ? 'encendida' : 'apagada'}` : 'Funciones guardadas' }; },
    quitarManual(b, d) { const x = b.manuales.find(y => y.id === d.id); if (!x) return { error: 'Esa partida ya no está.' }; if (mesDe(x.t) < b.apertura.mes) return { error: 'Ese mes ya está cerrado.' }; b.manuales = b.manuales.filter(y => y !== x); return { txt: `${x.id} quitada: ${x.desc}` }; },
    aprobarMes(b, d) { const c = b.cierres.find(x => x.mes === d.mes); if (!c || c.aprob) return { error: 'Este mes ya estaba aprobado.' }; c.aprob = ahoraDe(b); return { txt: 'Cierre aprobado' }; },
    pagarIva(b, d) { const ia = b.iva_ant; if (!ia || ia.pago || !ia.monto) return { error: 'Este IVA ya estaba pagado. No se duplicó nada.' }; const f = diaPago(b, d); if (f.error) return f; const p = pgDe(d); if (p && p.como === 'Efectivo') return { error: 'El IVA se paga por el banco.' }; ia.pago = f.t; if (p) { ia.pg = p; suelta(b, kPago({ id: 'iva:' + ia.mes, pg: p })); } cuadrar(b); return { txt: `IVA pagado${dicho(p)}: ${U.Q(ia.monto)}` }; },
    quitarPago(b, { id }) {
      const iv = id === 'iva', x = iv ? b.iva_ant : b.docs.find(y => y.id === id) || b.gastos.find(y => y.id === id) || b.por_pagar.find(y => y.id === id), g = b.gastos.includes(x); if (!x || !x.pago) return { error: 'Esa factura no tiene pago anotado.' }; if (mesDe(x.pago) < b.apertura.mes) return { error: 'Ese mes ya está cerrado.' };
      suelta(b, kPago({ id: iv ? 'iva:' + x.mes : x.id, pg: x.pg })); if (iv) x.pago = 0; else delete x.pago; delete x.pg; if (g) x.estado = 'pagar'; else if ('pagado' in x) x.pagado = false; return { txt: 'Pago quitado. Vuelve a estar pendiente.' };
    },
    clasVarios(b, d) {
      let n = 0, nom = ''; for (const y of d.l) {
        nom = ctaDe(b, y.cta)[1]; if (y.g) { const g = b.gastos.find(x => x.id === y.g); if (!g || g.cta) return { error: 'Este gasto ya tiene su cuenta.' }; if (claseDe(b, y.cta) !== 6) return { error: 'Un gasto va a una cuenta de gasto.' }; g.cta = y.cta; if (d.regla) b.reglas[g.quien] = y.cta; n++; continue; }
        const x = b.docs.find(z => z.id === y.id), i = x && x.items[y.i]; if (!i) return { error: 'Esa factura ya no está.' }; if (mesDe(tDoc(x)) < b.apertura.mes) return { error: 'Ese mes ya está cerrado.' }; i.cta = y.cta; i.m = true; n++; if (d.regla === 'item') b.reg[(x.lado === 'venta' ? 'iv:' : 'it:') + F.n0(i.d)] = y.cta; if (d.regla === 'quien') b.reglas[x.quien] = y.cta;
      }
      const m = d.regla ? llena(b) : 0; if (b.banco.length) cuadrar(b); return { txt: `${d.l.length === 1 || new Set(d.l.map(x => x.cta)).size === 1 ? `Va a ${nom}` : `${plural(n, 'cosa clasificada', 'cosas clasificadas')}`}${m ? `. También se ${m === 1 ? 'clasificó 1 más' : `clasificaron ${m} más`}` : ''}` };
    },
    subirBanco(b, d) {
      const hoy = ahoraDe(b), c = {}, ll = m => `${inicioDia(m.t)}|${m.v}|${B.limpia(m.ref)}|${F.n0(m.d)}`; b.banco.forEach(m => { const k = ll(m); c[k] = (c[k] || 0) + 1; }); let n = 0, ya = 0, viejo = 0, fut = 0; const ids = new Set();
      d.movs.forEach(m => { if (mesDe(m.t) < b.apertura.mes) { viejo++; return; } if (m.t > hoy + DIA) { fut++; return; } const k = ll(m); if (c[k] > 0) { c[k]--; ya++; return; } const id = 'BK-' + pad(sig(b, 'bk'), 5); b.banco.push({ id, t: m.t, d: m.d, ref: m.ref, v: m.v }); ids.add(id); n++; });
      if (!n && !ya) return { error: viejo ? 'Todo es de un mes ya cerrado.' : 'Sus fechas son futuras. Revise el archivo.' };
      cuadrar(b); b.estados.push({ nombre: String(d.nombre || '').slice(0, 80), t: hoy, desde: d.desde, hasta: d.hasta, saldo: d.saldo == null ? null : d.saldo, n }); if (b.estados.length > 24) b.estados.shift();
      const nu = b.banco.filter(m => ids.has(m.id)), falta = nu.filter(suelto).length; return { n, ya, viejo, fut, falta, bien: nu.length - falta, txt: n ? `${plural(n, 'movimiento nuevo', 'movimientos nuevos')} del banco` : 'Ese estado de cuenta ya estaba. No se duplicó nada.' };
    },
    bancoEs(b, d) { const m = b.banco.find(y => y.id === d.id), x = enBanco(b, b.apertura.mes).find(y => y.k === d.k); if (!m || !suelto(m) || !x || usados(b).has(d.k)) return { error: 'Ese movimiento ya cambió. Revise de nuevo.' }; if (Math.abs(x.v - m.v) >= .005) return { error: 'Los montos no son iguales.' }; m.k = x.k; m.con = `${x.quien}, ${x.txt}`.slice(0, 120); delete m.no; return { txt: `Cuadró con ${x.quien}` }; },
    bancoPaga(b, d) {
      const m = b.banco.find(y => y.id === d.id), x = debidas(b).find(y => y.id === d.paga); if (!m || !suelto(m) || !x) return { error: 'Ese movimiento ya cambió. Revise de nuevo.' }; if (Math.abs(x.v - m.v) >= .005) return { error: 'Los montos no son iguales.' };
      const p = { id: d.paga, como: B.como(m.d), ref: m.ref, t: m.tl || m.t }, no = m.no; m.no = true; const r = d.paga === 'iva' ? OPS.pagarIva(b, p) : OPS.pagar(b, p); if (r.error) { if (!no) delete m.no; return r; } const o = d.paga === 'iva' ? { id: 'iva:' + b.iva_ant.mes, pg: b.iva_ant.pg } : b.docs.find(y => y.id === d.paga) || b.gastos.find(y => y.id === d.paga) || b.por_pagar.find(y => y.id === d.paga); m.k = kPago(o); m.con = `${x.quien}, ${x.txt}`; delete m.no; return { txt: `Pago de ${x.quien} anotado y cuadrado` };
    },
    bancoCta(b, d) {
      const m = b.banco.find(y => y.id === d.id); if (!m || !suelto(m)) return { error: 'Ese movimiento ya cambió. Revise de nuevo.' }; if (!d.cta || F.AUX.includes(d.cta) || d.cta === 'bancos') return { error: 'Elija otra cuenta.' }; if (mesDe(m.tl || m.t) < b.apertura.mes) return { error: 'Ese mes ya está cerrado.' };
      m.cta = d.cta; delete m.no; let n = 0; if (d.regla && B.clave(m.d)) { b.reg['bk:' + B.clave(m.d)] = d.cta; n = cuadrar(b); } return { txt: `Va a ${ctaDe(b, d.cta)[1]}${n ? `. También ${plural(n, 'movimiento más', 'movimientos más')}` : ''}` };
    },
    bancoSuelta(b, d) { const m = b.banco.find(y => y.id === d.id); if (!m || suelto(m)) return { error: 'Ese movimiento no está cuadrado.' }; if (mesDe(m.tl || m.t) < b.apertura.mes) return { error: 'Ese mes ya está cerrado.' }; delete m.k; delete m.con; delete m.cta; delete m.auto; m.no = true; return { txt: 'Vuelve a estar por revisar' }; },
    contar(b, d) {
      const t = ahoraDe(b), antes = valorDe(b, d.suc); let n = 0;
      d.lineas.forEach(({ prod: p, cant }) => { const hay = existencia(b, p, d.suc), dif = cant - hay; b.conteos.push({ t, suc: d.suc, prod: p, sistema: hay, contado: cant }); if (!dif) return; n++; b.faltantes = b.faltantes.filter(f => !(f.prod === p && f.suc === d.suc)); const ls = lotesDe(b, p, d.suc).filter(x => util(x, t)).sort((x, y) => x.vence - y.vence); let suma = ls.reduce((a, l) => a + l.cant, 0), falta = cant - suma; if (falta >= 0) { const z = ls[ls.length - 1] || b.lotes.find(l => l.prod === p && l.suc === d.suc && util(l, t)); if (z) z.cant += falta; } else for (const l of ls) { const q = Math.min(l.cant, -falta); l.cant -= q; falta += q; if (!falta) break; } mover(b, { prod: p, suc: d.suc, lote: 'Conteo', tipo: 'Conteo', cant: dif, ref: d.motivo || 'Conteo físico' }); });
      const dv = r4(valorDe(b, d.suc) - antes); if (dv) b.ajustes_inv.push({ t, suc: d.suc, tipo: 'Conteo', v: dv, ref: 'Conteo físico' });
      return { txt: n ? `Conteo guardado con ${n} ${n === 1 ? 'diferencia' : 'diferencias'}` : 'Conteo guardado, todo cuadra' };
    },
    ordenar(b, d) {
      const total = r2(d.lineas.reduce((a, l) => a + l.cant * l.costo, 0)), pv = PROV.find(p => p.id === d.prov);
      const o = { id: 'OC-' + pad(sig(b, 'oc'), 5), prov: d.prov, suc: d.suc, t: ahoraDe(b), llega: hoyReal() + pv.entrega * DIA, lineas: d.lineas, total, estado: total > b.config.limOrden ? 'autorizar' : 'pedida' };
      b.ordenes.push(o);
      if (o.estado === 'autorizar') b.autorizaciones.push({ id: 'au' + sig(b, 'au'), t: o.t, tipo: 'Orden de compra grande', txt: `${o.id} a ${pv.nombre}`, monto: total, pide: 'Bodega y compras', estado: 'pendiente', orden: o.id });
      return { txt: o.estado === 'autorizar' ? `${o.id} enviada a los socios para autorizar` : `${o.id} pedida a ${pv.nombre}` };
    },
    recibir(b, d) {
      const o = b.ordenes.find(x => x.id === d.id); if (!o || o.estado === 'recibida') return { error: 'Esta orden ya fue recibida. No se duplicó nada.' };
      let monto = 0, x = 0; const inv = valorDe(b);
      d.lineas.forEach(l => { if (!l.cant) return; b.lotes.push({ id: 'l' + (b.lotes.length + 1), prod: l.prod, suc: o.suc, lote: l.lote, vence: l.vence, cant: l.cant, costo: neto(l.prod, l.costo), prov: o.prov }); monto += l.cant * l.costo; if (prod[l.prod].ex) x += l.cant * l.costo; mover(b, { prod: l.prod, suc: o.suc, lote: l.lote, tipo: 'Compra', cant: l.cant, ref: o.id }); });
      o.estado = 'recibida'; o.doc = d.doc; o.recibida = ahoraDe(b); o.recibido = r2(monto); const pv = PROV.find(p => p.id === o.prov), dt = b.docs.find(y => y.lado === 'compra' && !y.anulada && !y.recibida && y.quien === pv.nombre && F.signo(y) > 0 && [y.num, `${y.serie}-${y.num}`].includes(String(d.doc).trim()) && y.items.some(i => i.cta === 'trans'));
      if (dt) { dt.recibida = ahoraDe(b); dt.alinv = r4(valorDe(b) - inv); dt.srec = o.suc; dt.orden = o.id; return { txt: `${o.id} recibida y ligada a la factura que subió Contabilidad` }; }
      b.por_pagar.push({ id: 'pf' + sig(b, 'pf'), orden: o.id, suc: o.suc, x: r2(x), al: r4(valorDe(b) - inv), recibida: ahoraDe(b), prov: o.prov, doc: 'Factura ' + d.doc, vence: hoyReal() + pv.dias * DIA, monto: r2(monto), pagado: false });
      return { txt: `${o.id} recibida. Los lotes ya se pueden vender.` };
    },
    gasto(b, d) {
      const g = { id: 'GA-' + pad(sig(b, 'ga'), 4), t: ahoraDe(b), quien: d.quien, txt: d.txt, suc: d.suc || '', monto: d.monto, estado: d.monto > b.config.limOrden ? 'autorizar' : d.pagado ? 'pagada' : 'pagar' }; if (g.estado === 'pagada') g.pago = g.t; if (b.reglas[g.quien]) g.cta = b.reglas[g.quien]; b.gastos.push(g);
      if (g.estado === 'autorizar') b.autorizaciones.push({ id: 'au' + sig(b, 'au'), t: g.t, tipo: 'Gasto grande', txt: `${g.txt}, ${g.quien}`, monto: g.monto, pide: 'Administración', estado: 'pendiente', gasto: g.id });
      return { txt: g.estado === 'autorizar' ? 'El gasto espera autorización' : `Gasto de ${U.Q(g.monto)} anotado` };
    },
    respuesta(b, d) {
      const l = b.lotes.find(x => x.id === d.id); if (!l || !l.cant || l.gestion !== 'Cambio pedido') return { error: 'Este cambio ya tiene respuesta.' };
      if (!d.ok) { l.gestion = 'No aceptado'; return { txt: 'Anotado: el proveedor no aceptó el cambio' }; }
      const c = l.cant; mover(b, { prod: l.prod, suc: l.suc, lote: l.lote, tipo: 'Cambio', cant: -c, ref: 'Regresa al proveedor' }); l.cant = 0; l.gestion = 'Cambiado';
      b.lotes.push({ id: 'l' + (b.lotes.length + 1), prod: l.prod, suc: l.suc, lote: d.lote, vence: d.vence, cant: c, costo: l.costo, prov: l.prov }); mover(b, { prod: l.prod, suc: l.suc, lote: d.lote, tipo: 'Cambio', cant: c, ref: 'Lote nuevo' });
      return { txt: 'Cambio recibido. El lote nuevo ya se puede vender.' };
    },
    pagar(b, d) {
      const ya = { error: 'Este pago ya estaba anotado. No se duplicó nada.' }, x = b.docs.find(y => y.id === d.id) || b.gastos.find(y => y.id === d.id) || b.por_pagar.find(y => y.id === d.id), doc = b.docs.includes(x), g = b.gastos.includes(x);
      if (!x || (doc ? x.pago || x.anulada || x.forma !== 'Crédito' : g ? x.estado !== 'pagar' : x.pagado)) return ya;
      const f = diaPago(b, d, doc ? tDoc(x) : g ? x.t : x.recibida); if (f.error) return f; const p = pgDe(d), v = doc ? x.total : x.monto, cob = doc && x.lado === 'venta';
      if (p && p.como === 'Efectivo' && !cob) { const hay = r2(libros(b, mesDe(ahora()), ahora()).S.caja || 0); if (v > hay) return { error: `En Caja hay ${U.Q(Math.max(0, hay))}. No alcanza.`, en: 'como' }; }
      if (p) suelta(b, kPago({ id: x.id, pg: p })); x.pago = f.t; if (p) x.pg = p; if (g) x.estado = 'pagada'; else if (!doc) x.pagado = true; if (b.banco.length) cuadrar(b);
      return { txt: `${cob ? 'Cobrada' : 'Pagada'}${dicho(p)}: ${U.Q(v)}` };
    },
    autorizar(b, d) { const a = b.autorizaciones.find(x => x.id === d.id); if (!a || a.estado !== 'pendiente') return { error: 'Ya fue resuelta por otro socio.' }; a.estado = d.ok ? 'aprobada' : 'rechazada'; a.res = ahoraDe(b); const o = b.ordenes.find(x => x.id === a.orden); if (o) o.estado = d.ok ? 'pedida' : 'rechazada'; const g = b.gastos.find(x => x.id === a.gasto); if (g) g.estado = d.ok ? 'pagar' : 'rechazada'; if (a.retiro && d.ok) b.socio_movimientos.push({ t: ahoraDe(b), ...a.retiro }); return { txt: `${a.tipo}: ${d.ok ? 'aprobada' : 'rechazada'}` }; },
    socioMov(b, d) { if (d.pide) { b.autorizaciones.push({ id: 'au' + sig(b, 'au'), t: ahoraDe(b), tipo: 'Retiro mayor a lo disponible', txt: `${b.socios.find(s => s.id === d.mov.socio).nombre} pide un retiro`, monto: d.mov.monto, pide: 'Socios', estado: 'pendiente', retiro: d.mov }); return { txt: 'El retiro espera la autorización de los otros socios' }; } b.socio_movimientos.push({ t: ahoraDe(b), ...d.mov }); return { txt: `${d.mov.tipo} de ${U.Q(d.mov.monto)} anotado` }; },
    entrada(b, d) { const e = b.empleados.find(x => x.id === d.id); e.entrada = ahoraDe(b); return { txt: `Entrada de ${e.nombre} marcada` }; },
    horario(b, d) { b.empleados.forEach(e => { if (d.h[e.id]) e.horario = d.h[e.id]; }); return { txt: 'Horario guardado' }; },
    permisos(b, d) { b.config.permisos = d.p; return { txt: 'Permisos guardados' }; },
    config(b, d) { Object.assign(b.config, d); return { txt: 'Ajustes guardados' }; },
    avisado(b, d) { b.clientes.filter(c => d.ids.includes(c.id)).forEach(c => c.avisado = true); return { txt: d.ids.length === 1 ? 'Recordatorio marcado como enviado' : `${d.ids.length} recordatorios marcados como enviados` }; },
    cliente(b, d) { const c = b.clientes.find(x => x.id === d.id); if (c) Object.assign(c, d); else b.clientes.push({ puntos: 0, saldo: 0, limite: 0, tratamiento: '', cada: 0, toca: 0, ultima: 0, avisado: false, ...d, id: 'c' + (b.clientes.length + 1) }); return { txt: 'Cliente guardado', id: d.id || 'c' + b.clientes.length }; }
  };

  function pag(v, f) { return partes(v).reduce((a, x) => a + (x[0] === f ? x[1] : 0), 0); }
  function partes(v) { return v.pagos || [[v.forma, v.total]]; }
  function esperado(b, s) {
    const t = b.turnos_caja.find(x => x.suc === s);
    const ef = todas(b).filter(v => v.suc === s && v.t >= t.abre && v.estado === 'vigente').reduce((a, v) => a + pag(v, 'Efectivo'), 0);
    return r2(t.fondo + ef - t.salidas.reduce((a, x) => a + x.monto, 0));
  }

  const M = {
    get db() { return db; }, prod, ahora, inicioDia, calcular, esperado: s => esperado(db, s),
    pag, partes, como: v => partes(v).map((x, i) => i ? x[0].toLowerCase() : x[0]).join(' y '),
    existencia: (p, s) => existencia(db, p, s),
    lotes: (p, s) => lotesDe(db, p, s).sort((x, y) => x.vence - y.vence),
    util: l => util(l, ahora()),
    hacer(tipo, d, quien) {
      db = leer(); const antes = JSON.stringify(db), r = db.config.func[veda[tipo]] === false ? { error: 'Esa función está apagada.' } : OPS[tipo](db, d || {});
      if (r.error) { db = leer(); return r; }
      db.bitacora.push({ t: ahora(), quien: quien || 'Demo', txt: r.txt }); if (db.bitacora.length > 300) db.bitacora.shift();
      if (!guardar(db)) { db = leer(); return { error: 'El navegador no pudo guardar. Libere espacio o reinicie el demo en Ajustes.' }; }
      previo = { antes, n: db.bitacora[db.bitacora.length - 1].t + db.bitacora[db.bitacora.length - 1].txt, l: db.bitacora.length }; emitir(); return r;
    },
    deshacer() { db = leer(); const u = db.bitacora[db.bitacora.length - 1]; if (!previo || !u || previo.n !== u.t + u.txt || previo.l !== db.bitacora.length) return { error: 'Ya hubo otros cambios después. Corríjalo a mano.' }; db = JSON.parse(previo.antes); previo = null; guardar(db); emitir(); return { txt: 'Quedó como estaba' }; },
    func: k => db.config.func[k] !== false,
    alCambiar(f) { oyentes.push(f); },
    reiniciar() { const n = db.config.nombre; db = sembrar(); db.config.nombre = n; guardar(db); emitir(); },
    mes(suc) {
      const h = inicioDia(ahora()), im = new Date(h); im.setDate(1); const i0 = im.getTime();
      const o = { v: 0, x: 0, c: 0, n: 0 };
      db.dias.forEach(d => { if (d.f >= i0 && d.f <= h && (!suc || d.suc === suc)) { o.v += d.v; o.x += d.x; o.c += d.c; o.n += d.n; } });
      const y = M.hoy(suc); o.v += y.v; o.x += y.x; o.c += y.c; o.n += y.n;
      o.neto = r2(o.x + (o.v - o.x) / 1.12); o.v = r2(o.v); o.c = r2(o.c); o.x = r2(o.x); o.bruta = r2(o.neto - o.c); return o;
    },
    hoy(suc, conL) { const o = { v: 0, x: 0, c: 0, n: 0, iva: 0, grav: 0 }; db.ventas.forEach(v => { if (v.estado === 'vigente' && (conL || !v.local) && (!suc || v.suc === suc)) { o.v += v.total; o.x += v.exento; o.c += v.costo; o.iva += v.iva; o.grav += v.gravado; o.n++; } }); Object.keys(o).forEach(k => o[k] = r2(o[k])); return o; },
    resultado() {
      const l = libros(db, mesDe(ahora()), ahora()), d = new Date(ahora()), dm = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), gastos = l.gastos.concat(l.otros ? [['Caja y pérdidas de inventario', l.otros]] : []), res = l.util > 0 ? r2(l.util * db.config.reserva / 100) : 0;
      return { v: l.T.v, x: l.T.x, n: l.T.n, neto: l.neto, c: l.costo, bruta: r2(l.neto - l.costo), gastos, gasto: r2(l.gasto + l.otros), util: l.util, reserva: res, repartir: Math.max(0, r2(l.util - res)), dia: d.getDate(), dm };
    },
    socio(id) { const r = M.resultado(), s = db.socios.find(x => x.id === id), le = r2(r.repartir * s.pct / 100), ret = r2(db.socio_movimientos.filter(m => m.socio === id && m.tipo === 'Retiro').reduce((a, m) => a + m.monto, 0)); return { ...s, le, ret, disp: r2(le - ret) }; },
    ventas: () => todas(db), mesDe,
    fijos: k => fijosDe(db, k, ahora()), GASTOS, NC, neto, nom: k => ctaDe(db, k)[1], cod: k => ctaDe(db, k)[0], clase: k => claseDe(db, k), listo, tDoc,
    cuentas(cl) { return F.claves.concat(db.ctas.map(c => c.k)).filter(k => !cl || cl.includes(claseDe(db, k))).sort((x, y) => ctaDe(db, x)[0].localeCompare(ctaDe(db, y)[0])); },
    abierto: t => mesDe(t) >= db.apertura.mes,
    faltan: () => db.docs.filter(d => !d.anulada && d.items.some(i => !i.cta)),
    revisa: (s, f) => revisa(db, s, f == null ? db.dia : f), vendido: (s, f) => vendidoF(db, s, f), valor: s => valorDe(db, s),
    dias: n => [...new Set(db.dias.map(d => d.f))].filter(f => f < db.dia).sort((a, z) => z - a).slice(0, n || 7),
    enRed: s => enRed(db, s), red: s => db.red[s],
    vista: (p, s) => { const r = db.red[s]; return Math.max(0, r.ok ? existencia(db, p, s) : r.foto[p]); },
    libros: k => { const h = mesDe(ahora()); return !k || k === h ? libros(db, h, ahora()) : db.cierres.find(c => c.mes === k); },
    meses: () => [mesDe(ahora()), ...db.cierres.map(c => c.mes).reverse()],
    debidas: () => debidas(db), dicho,
    pagos() {
      const k = db.apertura.mes, l = [], en = t => mesDe(t) === k, pon = (id, x, t, quien, txt, v, cob) => l.push({ id, t, quien, txt, v, cob, pg: x.pg || null, banco: db.banco.some(m => m.k === kPago({ id: id === 'iva' ? 'iva:' + x.mes : x.id, pg: x.pg })) });
      db.por_pagar.forEach(p => { if (p.pagado && en(p.pago || p.recibida)) pon(p.id, p, p.pago || p.recibida, nomP(p.prov), p.doc, p.monto); }); db.gastos.forEach(g => { if (g.estado === 'pagada' && en(g.pago || g.t)) pon(g.id, g, g.pago || g.t, g.quien, g.txt, g.monto); });
      db.docs.forEach(d => { if (d.pago && !d.anulada && en(d.pago)) pon(d.id, d, d.pago, d.quien, `Factura ${d.serie}-${d.num}`, d.total, d.lado === 'venta'); }); const ia = db.iva_ant; if (ia && ia.pago && ia.monto && en(ia.pago)) pon('iva', ia, ia.pago, 'SAT', 'IVA del mes anterior', ia.monto);
      return l.sort((x, y) => y.t - x.t);
    },
    banco() {
      const k = db.apertura.mes, us = usados(db), l = enBanco(db, k), fal = l.filter(x => !us.has(x.k)), mv = db.banco.filter(m => mesDe(m.tl || m.t) === k), de = debidas(db), ig = (x, m) => Math.abs(x.v - m.v) < .005, sum = z => r2(z.reduce((a, x) => a + x.v, 0));
      const pend = mv.filter(suelto).map(m => ({ m, paga: de.filter(x => ig(x, m)), libros: fal.filter(x => ig(x, m) && !x.hoy), sug: B.sugiere(m) })), es = db.estados.filter(e => mesDe(e.hasta) === k), con = es.filter(e => e.saldo != null).sort((a, z) => a.hasta - z.hasta || a.t - z.t).pop();
      const o = { hay: es.length > 0 || mv.length > 0, estados: es, mv, pend, falta: fal, bien: mv.filter(m => !suelto(m)), ult: es.length ? Math.max(...es.map(e => e.hasta)) : 0 };
      if (con) { const li = libros(db, k, ahora()).S.bancos || 0, tr = sum(fal), nu = sum(pend.map(x => x.m)); o.con = { libros: r2(li), transito: tr, nuevos: nu, espera: r2(li - tr + nu), banco: con.saldo, dif: r2(con.saldo - (li - tr + nu)) }; }
      return o;
    },
    ejemploBanco() {
      const b = db, k = b.apertura.mes, im = new Date(b.dia); im.setDate(1); const i0 = im.getTime() + 12 * 3600000, h = t => { let x = 7; for (const c of t) x = (x * 31 + c.charCodeAt(0)) % 8999999; return String(1000000 + x); }, PA = 'TRANSFERENCIA A PROVEEDOR', antes = b.banco.find(m => m.d === PA), dia = n => Math.max(i0, b.dia - n * DIA + 12 * 3600000);
      let l = enBanco(b, k).filter(x => !x.hoy && x.t < b.dia && !(antes && antes.k === x.k)); const dp = l.filter(x => x.k.startsWith('dep:')).sort((x, y) => y.t - x.t || x.k.localeCompare(y.k)).slice(0, 2); l = l.filter(x => !dp.includes(x));
      const D$ = x => x.k.startsWith('tj:') ? 'LIQUIDACION DE TARJETAS' : x.k.startsWith('dep:') ? 'DEPOSITO EN EFECTIVO' : x.v > 0 ? 'ABONO EN CUENTA' : x.txt.startsWith('Planilla') ? 'PAGO DE PLANILLA' : 'PAGO ELECTRONICO', fs = l.map(x => ({ t: Math.max(i0, x.t), d: D$(x), ref: x.ref || h(x.k), v: x.v })), pe = b.por_pagar.filter(p => !p.pagado && inicioDia(p.recibida || 0) <= dia(2)).sort((x, y) => x.vence - y.vence)[0];
      if (antes) fs.push({ t: antes.t, d: PA, ref: antes.ref, v: antes.v }); else if (pe) fs.push({ t: dia(2), d: PA, ref: h(pe.id), v: -pe.monto });
      fs.push({ t: dia(3), d: 'COMISION POR MANEJO DE CUENTA', ref: h('com' + k), v: -75 }, { t: dia(1), d: 'INTERESES GANADOS', ref: h('int' + k), v: 118.42 }, { t: dia(2), d: 'COMPRA CON TARJETA FERRETERIA', ref: h('fer' + k), v: -385 }, { t: dia(1), d: 'DEBITO AUTOMATICO SERVICIO', ref: h('deb' + k), v: -640 }); fs.sort((x, y) => x.t - y.t);
      let s = r2((b.apertura.s.bancos || 0) - b.transito.reduce((a, x) => a + x.v, 0)); return ['Fecha,Descripción,Referencia,Débito,Crédito,Saldo', ...fs.map(f => { s = r2(s + f.v); return [U.fecha(f.t), f.d, f.ref, f.v < 0 ? (-f.v).toFixed(2) : '', f.v > 0 ? f.v.toFixed(2) : '', s.toFixed(2)].join(','); })].join('\r\n');
    },
    cuadre() { const l = libros(db, mesDe(ahora()), ahora()), deb = r2(l.P.reduce((a, p) => a + p.l.reduce((z, x) => z + Math.max(0, x[1]), 0), 0)), hab = r2(l.P.reduce((a, p) => a - p.l.reduce((z, x) => z + Math.min(0, x[1]), 0), 0)), tr = db.traslados.filter(t => t.estado === 'camino').reduce((a, t) => a + t.van.reduce((z, x) => z + x.cant * x.costo, 0), 0), pr = db.por_pagar.filter(p => !p.pagado).reduce((a, p) => a + p.monto, 0) + db.gastos.filter(g => g.estado === 'pagar' && g.cta).reduce((a, g) => a + g.monto, 0) + debeDoc(db, 'compra'); return [['Debe igual a haber', deb, hab], ['Inventario en libros y por lote', r2(l.S.inv), r2(valorDe(db) + tr + l.espera.c)], ['Proveedores y facturas por pagar', r2(-(l.S.prov || 0)), r2(pr)], ['Clientes y saldos al crédito', r2(l.S.clientes || 0), r2(debeDoc(db, 'venta') + db.clientes.reduce((a, c) => a + c.saldo, 0) - todas(db).filter(v => v.local && v.forma === 'Crédito').reduce((a, v) => a + v.total, 0))]]; },
    pendientes: s => todas(db).filter(v => v.local && (!s || v.suc === s)),
    compras() {
      const pv = id => PROV.find(p => p.id === id).nombre, con = new Set(db.por_pagar.concat(db.docs).map(p => p.orden).filter(Boolean)), ks = Object.keys(db.compras_mes).sort(), l = [];
      db.ordenes.forEach(o => { if (!con.has(o.id)) l.push({ id: o.id, suc: o.suc, tipo: 'orden', clase: 'm', rubro: 'Medicina y producto', t: o.t, quien: pv(o.prov), txt: o.nota || `Pedido ${o.id}`, monto: o.total, estado: { pedida: 'camino', recibida: 'pagada' }[o.estado] || o.estado, o }); });
      db.por_pagar.forEach(p => l.push({ id: p.id, suc: p.suc, tipo: 'doc', clase: 'm', rubro: 'Medicina y producto', t: p.recibida, quien: pv(p.prov), txt: p.doc, monto: p.monto, estado: p.pagado ? 'pagada' : 'pagar', vence: p.vence, o: db.ordenes.find(o => o.id === p.orden) }));
      db.docs.forEach(d => { if (d.lado !== 'compra' || d.anulada || F.signo(d) < 0) return; const med = d.items.some(i => i.cta === 'trans'); l.push({ id: d.id, suc: d.suc, tipo: 'doc', clase: med ? 'm' : 'g', rubro: med ? 'Medicina y producto' : 'Reparaciones y compras del local', t: d.t, quien: d.quien, txt: `Factura ${d.serie}-${d.num}`, monto: d.total, estado: d.forma === 'Crédito' && !d.pago ? 'pagar' : 'pagada', vence: d.t + 30 * DIA, o: db.ordenes.find(o => o.id === d.orden) }); });
      db.gastos.forEach(g => l.push({ id: g.id, suc: g.suc, tipo: 'gasto', clase: 'g', rubro: 'Reparaciones y compras del local', t: g.t, quien: g.quien, txt: g.txt, monto: g.monto, estado: g.estado }));
      const d = new Date(ks[ks.length - 1] + '-15T12:00:00'); d.setMonth(d.getMonth() + 1);
      for (; mesDe(d) <= mesDe(ahora()); d.setMonth(d.getMonth() + 1)) l.push(...M.fijos(mesDe(d)));
      return l.sort((a, b) => b.t - a.t);
    },
    comprasMes(k) { return db.compras_mes[k] != null ? db.compras_mes[k] : r2(M.compras().filter(x => mesDe(x.t) === k && ['pagar', 'pagada'].includes(x.estado)).reduce((a, x) => a + x.monto, 0)); },
    sugerido(suc) {
      return PROD.map(p => { const hay = M.existencia(p.id, suc), cam = db.ordenes.filter(o => o.suc === suc && ['pedida', 'camino', 'autorizar'].includes(o.estado)).reduce((a, o) => a + o.lineas.filter(l => l.prod === p.id).reduce((s, l) => s + l.cant, 0), 0), dias = Math.max(0, hay) / p.rot, pr = p.pres[p.pres.length - 1]; const f = p.rot * 21 - hay - cam; return { p, hay, cam, dias, cant: dias < 7 && f > 0 ? Math.ceil(f / pr.n) * pr.n : 0 }; }).filter(x => x.cant > 0).sort((a, z) => a.dias - z.dias);
    },
    simular() {
      const R = Math.random, el = a => a[Math.floor(R() * a.length)], s = el(SUC).id, u = R(); db = leer();
      if (u < .42 || (u < .8 && !db.cola.length)) {
        const ls = []; for (let i = 0; i < 1 + Math.floor(R() * 3); i++) { const p = el(PROD.filter(x => x.rx !== 2)); if (!ls.some(l => l.prod === p.id) && M.existencia(p.id, 's1') > p.pres[p.def].n * 2) ls.push({ prod: p.id, pres: p.def, cant: 1 }); }
        if (!ls.length) return { txt: '' };
        const c = R() < .5 ? el(db.clientes) : null; return M.hacer('aCaja', { suc: 's1', lineas: ls, desc: 0, cliente: c ? c.id : '', nombre: c ? c.nombre : '', nit: c ? c.nit : '', vendedor: el(['e1', 'e2']) }, 'Mostrador');
      }
      if (u < .8) { const c = db.cola[0]; return M.hacer('vender', { ...c, cola: c.id, forma: R() < .65 ? 'Efectivo' : 'Tarjeta' }, 'Caja'); }
      if (u < .88) { const d = db.domicilios.find(x => x.estado === 'preparar'); if (d) return M.hacer('domicilio', { id: d.id, estado: 'ruta', rep: el(['Repartidor 1', 'Repartidor 2']) }, 'Reparto'); const p = el(PROD.filter(x => x.cat === 'cronico' && !x.frio)), c = el(db.clientes); return M.hacer('nuevoDomicilio', { suc: 's1', cliente: c.id, nombre: c.nombre, nit: c.nit, tel: c.tel, zona: el(['Zona 1', 'Zona 2', 'Zona 3']), dir: '3a calle 4-20', lineas: [{ prod: p.id, pres: p.def, cant: 1 }], forma: 'Efectivo' }, 'Mostrador'); }
      if (u < .94) { const d = db.domicilios.find(x => x.estado === 'ruta'); if (d) return M.hacer('vender', { suc: d.suc, lineas: d.lineas, cliente: d.cliente, nombre: d.nombre, nit: d.nit, forma: d.forma, canal: 'Domicilio', domicilio: d.id, vendedor: 'e1' }, 'Reparto'); }
      const p = el(PROD.filter(x => !x.rx)); if (M.existencia(p.id, s) < p.pres[p.def].n) return { txt: '' }; return M.hacer('vender', { suc: s, lineas: [{ prod: p.id, pres: p.def, cant: 1 }], forma: 'Efectivo', vendedor: { s1: 'e1', s2: 'e3', s3: 'e5', s4: 'e14' }[s] }, 'Caja');
    }
  };
  db = leer(); respaldar(db);
  addEventListener('storage', e => { if (e.key === CLAVE && e.newValue && e.newValue !== e.oldValue) { db = leer(); emitir(); } });
  const otroDia = () => { if (!document.hidden && db.dia < hoyReal()) { db = leer(); emitir(); } };
  document.addEventListener('visibilitychange', otroDia); setInterval(otroDia, 60000);
  g.M = M;
})(window);
