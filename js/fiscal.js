(function (g) {
  const { r2, PROD } = D, n0 = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(), nit = s => String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  const r8 = n => Math.round((n + Number.EPSILON) * 1e8) / 1e8;
  const CTAS = {
    caja: ['1.1.1.01', 'Caja'], bancos: ['1.1.1.02', 'Bancos'], clientes: ['1.1.2.01', 'Clientes'], inv: ['1.1.3.01', 'Inventario de medicinas'], trans: ['1.1.3.02', 'Mercadería por recibir'], ivac: ['1.1.4.01', 'IVA crédito fiscal'], antic: ['1.1.5.01', 'Gastos pagados por anticipado'], mob: ['1.2.1.01', 'Mobiliario y equipo'], depac: ['1.2.1.02', 'Depreciación acumulada'],
    prov: ['2.1.1.01', 'Proveedores'], gpp: ['2.1.2.01', 'Gastos por pagar'], ivad: ['2.1.3.01', 'IVA débito fiscal'], ivap: ['2.1.3.02', 'IVA por pagar'], isrp: ['2.1.3.03', 'ISR por pagar'], igss: ['2.1.4.01', 'Cuotas del IGSS por pagar'], prest: ['2.1.4.02', 'Prestaciones laborales por pagar'],
    capital: ['3.1.1.01', 'Capital de los socios'], retiros: ['3.1.1.02', 'Retiros de los socios'], acum: ['3.1.2.01', 'Resultados acumulados'],
    vex: ['4.1.1.01', 'Venta de medicina genérica'], vctl: ['4.1.1.02', 'Venta de medicina controlada'], vgr: ['4.1.1.03', 'Venta de medicina de marca'], vvit: ['4.1.1.04', 'Venta de vitaminas'], vcui: ['4.1.1.05', 'Venta de cuidado personal'], votr: ['4.1.1.06', 'Otras ventas'], intg: ['4.2.1.01', 'Intereses ganados'],
    costo: ['5.1.1.01', 'Costo de ventas'], perd: ['5.1.1.02', 'Pérdidas de inventario'], 'Devoluciones sobre compras': ['5.1.1.03', 'Devoluciones sobre compras'],
    Planilla: ['6.1.1.01', 'Planilla'], 'Cuotas patronales': ['6.1.1.02', 'Cuotas patronales'], 'Prestaciones laborales': ['6.1.1.03', 'Prestaciones laborales'],
    'Alquiler de locales': ['6.1.2.01', 'Alquiler de locales'], 'Energía eléctrica': ['6.1.2.02', 'Energía eléctrica'], 'Internet y teléfono': ['6.1.2.03', 'Internet y teléfono'], 'Reparaciones y mantenimiento': ['6.1.2.04', 'Reparaciones y mantenimiento'], 'Limpieza y vigilancia': ['6.1.2.05', 'Limpieza y vigilancia'],
    'Papelería y empaque': ['6.1.3.01', 'Papelería y empaque'], Publicidad: ['6.1.3.02', 'Publicidad'], 'Honorarios profesionales': ['6.1.3.03', 'Honorarios profesionales'], 'Combustible de reparto': ['6.1.3.04', 'Combustible de reparto'], 'Impuesto a combustibles': ['6.1.3.05', 'Impuesto a combustibles (IDP)'], 'Comisiones bancarias': ['6.1.3.06', 'Comisiones bancarias'], Depreciaciones: ['6.1.4.01', 'Depreciaciones'],
    'Otros gastos': ['6.1.9.01', 'Otros gastos'], menores: ['6.1.9.02', 'Gastos menores de caja'], difc: ['6.1.9.03', 'Sobrantes y faltantes de caja'], 'ISR del período': ['7.1.1.01', 'ISR del período']
  };
  const cod = k => (CTAS[k] || [''])[0], clase = k => +(cod(k)[0] || 0), claves = Object.keys(CTAS);
  const esBal = k => clase(k) > 0 && clase(k) < 4, AUX = ['caja', 'clientes', 'inv', 'trans', 'prov', 'ivac', 'ivad', 'ivap', 'retiros', 'acum', 'costo', 'perd', 'menores', 'difc'];
  const REG = { 'gen:ex': 'vex', 'gen:gr': 'vgr', 'cat:control': 'vctl', 'cat:vit': 'vvit', 'cat:cuidado': 'vcui', 'it:gasolina': 'Combustible de reparto', 'it:diesel': 'Combustible de reparto', 'it:papel': 'Papelería y empaque', 'it:bolsa': 'Papelería y empaque', 'it:honorarios': 'Honorarios profesionales', 'it:publicidad': 'Publicidad', 'it:reparacion': 'Reparaciones y mantenimiento' };
  const PRV = ['Droguería A', 'Droguería B', 'Laboratorio C', 'Distribuidora D'];
  const deProd = (b, id) => { const r = b.reg || REG, p = PROD.find(x => x.id === id); return r['prod:' + id] || r['cat:' + p.cat] || (p.ex ? r['gen:ex'] : r['gen:gr']); };
  const porTexto = (b, d) => { const t = n0(d), k = Object.keys(b.reg || REG).filter(x => x.startsWith('it:') && t.includes(x.slice(3))).sort((x, y) => y.length - x.length)[0]; return k ? [b.reg[k], k] : null; };
  const producto = d => { const t = n0(d); return PROD.slice().sort((a, z) => z.nombre.length - a.nombre.length).find(p => t.includes(n0(p.nombre))); };
  function clasifica(b, d, i) {
    if (d.lado === 'venta') { const p = producto(i.d); if (p) return deProd(b, p.id); const x = (b.reg || REG)['iv:' + n0(i.d)]; return x || ''; }
    const x = porTexto(b, i.d); if (x && !(clase(x[0]) === 4)) return x[0];
    return b.reglas[d.quien] || (PRV.includes(d.quien) ? 'trans' : '');
  }

  const PISTAS = [[/refrigerador|computador|impresora|escritorio|estante|vitrina|mostrador|aire acondicionado|camara|monitor/, 'mob'], [/tableta|capsula|jarabe|ampolla|suspension|\b\d+ ?(mg|ml|mcg)\b|alcohol|gasa|jeringa|mascarilla/, 'trans'], [/seguro|suscripcion anual/, 'antic'], [/honorario|asesoria|legal|contable|auditoria/, 'Honorarios profesionales'], [/limpieza|vigilancia|seguridad|fumigacion/, 'Limpieza y vigilancia'], [/energia|electricidad/, 'Energía eléctrica'], [/internet|telefon|datos moviles/, 'Internet y teléfono'], [/alquiler|arrendamiento|renta de local/, 'Alquiler de locales'], [/volante|anuncio|publicidad|rotulo|manta/, 'Publicidad'], [/reparacion|mantenimiento|pintura|repuesto|instalacion/, 'Reparaciones y mantenimiento'], [/papel|bolsa|tinta|toner|sobre|empaque|etiqueta/, 'Papelería y empaque'], [/gasolina|diesel|combustible/, 'Combustible de reparto'], [/comision/, 'Comisiones bancarias']];
  function sugiere(b, d, i) {
    if (d.lado === 'venta') return /capacitacion|servicio|consulta|toma de|aplicacion/.test(n0(i.d)) ? { cta: 'votr', por: 'Es un servicio' } : { cta: i.ex ? 'vex' : 'vgr', por: i.ex ? 'Va sin IVA' : 'Lleva IVA' };
    const an = b.docs.filter(x => x !== d && x.quien === d.quien && !x.anulada).flatMap(x => x.items).filter(x => x.cta).pop(); if (an && !d.gasto) return { cta: an.cta, por: 'Igual que la vez pasada' };
    if (!d.gasto && producto(i.d)) return { cta: 'trans', por: 'Es un producto que usted vende' };
    const t = n0(i.d), p = PISTAS.find(x => x[0].test(t) && !(d.gasto && clase(x[1]) !== 6)); return p ? { cta: p[1], por: `Dice ${t.match(p[0])[0]}` } : null;
  }

  const hijos = (n, t) => [...n.getElementsByTagName('*')].filter(x => x.localName === t), uno = (n, t) => hijos(n, t)[0], txt = (n, t) => { const x = uno(n, t); return x ? x.textContent.trim() : ''; }, dir = (n, t) => { const x = [...n.children].find(y => y.localName === t); return x ? x.textContent.trim() : ''; }, nu = s => { const x = parseFloat(String(s).replace(/,/g, '')); return isNaN(x) ? 0 : x; };
  const TIPOS = { FACT: 'Factura', FCAM: 'Factura cambiaria', FPEQ: 'Factura de pequeño contribuyente', FCAP: 'Factura cambiaria de pequeño contribuyente', FESP: 'Factura especial', NCRE: 'Nota de crédito', NDEB: 'Nota de débito', NABN: 'Nota de abono', RECI: 'Recibo', RDON: 'Recibo por donación' };
  function leer(xml, miNit) {
    if (String(xml).length > 3e6) return { error: 'El archivo es muy grande para ser una factura.' };
    const x = new DOMParser().parseFromString(String(xml).replace(/^\ufeff/, ''), 'text/xml'); if (x.getElementsByTagName('parsererror').length) return { error: 'No es un XML que se pueda leer.' };
    const dg = uno(x, 'DatosGenerales'), em = uno(x, 'Emisor'), re = uno(x, 'Receptor'), au = uno(x, 'NumeroAutorizacion'), gt = txt(x, 'GranTotal'); if (!dg || !em || !re || !au || !gt) return { error: 'No es una factura certificada por la SAT.' };
    const tipo = dg.getAttribute('Tipo'); if (!TIPOS[tipo]) return { error: `Es un documento ${tipo || 'desconocido'} y todavía no se lee.` }; if ((dg.getAttribute('CodigoMoneda') || 'GTQ') !== 'GTQ') return { error: 'No está en quetzales. Regístrela con una partida manual.' };
    const e = nit(em.getAttribute('NITEmisor')), r = nit(re.getAttribute('IDReceptor')), yo = nit(miNit), lado = e === yo ? 'venta' : r === yo ? 'compra' : ''; if (!lado) return { error: 'No es de esta farmacia: su NIT no está ni como emisor ni como receptor.' };
    const m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(dg.getAttribute('FechaHoraEmision') || ''); if (!m) return { error: 'La factura no trae su fecha.' };
    const items = hijos(x, 'Item').map(n => { const im = hijos(n, 'Impuesto').map(y => [txt(y, 'NombreCorto').toUpperCase(), nu(txt(y, 'MontoImpuesto')), nu(txt(y, 'MontoGravable'))]), iva = r8(im.filter(y => y[0] === 'IVA').reduce((a, y) => a + y[1], 0)), ot = r8(im.filter(y => y[0] !== 'IVA').reduce((a, y) => a + y[1], 0)), tot = nu(dir(n, 'Total')); return { d: dir(n, 'Descripcion').slice(0, 160) || 'Sin descripción', c: nu(dir(n, 'Cantidad')) || 1, tot, iva, ot, base: r8(tot - iva - ot), ex: !iva, cta: '' }; }); if (!items.length) return { error: 'La factura no trae productos ni servicios.' };
    const total = nu(gt), dif = r8(total - items.reduce((a, i) => a + i.tot, 0)); if (Math.abs(dif) > .05) return { error: 'Sus productos no suman el total. Revise el archivo.' }; if (dif) { const z = items.reduce((a, i) => i.base > a.base ? i : a); z.base = r8(z.base + dif); z.tot = r8(z.tot + dif); }
    const ref = uno(x, 'ReferenciasNota'), otro = lado === 'compra' ? em : re;
    return { doc: { id: au.textContent.trim().toUpperCase(), lado, tipo, serie: au.getAttribute('Serie') || '', num: au.getAttribute('Numero') || '', t: new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 12), +(m[5] || 0)).getTime(), nit: lado === 'compra' ? e : r, quien: (otro.getAttribute(lado === 'compra' ? 'NombreComercial' : 'NombreReceptor') || otro.getAttribute('NombreEmisor') || 'Sin nombre').slice(0, 90), forma: /^FCA/.test(tipo) && !(lado === 'venta' && r === 'CF') ? 'Crédito' : 'Caja', total: r2(total), ref: ref ? (ref.getAttribute('NumeroAutorizacionDocumentoOrigen') || '').toUpperCase() : '', items } };
  }
  const signo = d => /^(NCRE|NABN)$/.test(d.tipo) ? -1 : 1, suma = (d, k) => signo(d) * d.items.reduce((a, i) => a + i[k], 0);

  function ejemplos(mio, ahora) {
    const h = new Date(ahora), dd = n => String(n).padStart(2, '0'), f = k => { const d = new Date(Math.max(ahora - k * D.DIA, new Date(h.getFullYear(), h.getMonth(), 1).getTime())); return `${d.getFullYear()}-${dd(d.getMonth() + 1)}-${dd(d.getDate())}T09:${dd(10 + k)}:00`; };
    const it = (l, i) => { const [d, c, t, o = {}] = l, idp = o.idp || 0, ex = o.ex, base = ex ? t : r2((t - idp) / 1.12), iva = ex ? 0 : r2(t - idp - base); return `<dte:Item BienOServicio="${o.s ? 'S' : 'B'}" NumeroLinea="${i + 1}"><dte:Cantidad>${c}</dte:Cantidad><dte:UnidadMedida>UNI</dte:UnidadMedida><dte:Descripcion>${d}</dte:Descripcion><dte:PrecioUnitario>${(t / c).toFixed(6)}</dte:PrecioUnitario><dte:Precio>${t}</dte:Precio><dte:Descuento>0</dte:Descuento><dte:Impuestos><dte:Impuesto><dte:NombreCorto>IVA</dte:NombreCorto><dte:CodigoUnidadGravable>${ex ? 2 : 1}</dte:CodigoUnidadGravable><dte:MontoGravable>${base}</dte:MontoGravable><dte:MontoImpuesto>${iva}</dte:MontoImpuesto></dte:Impuesto>${idp ? `<dte:Impuesto><dte:NombreCorto>PETROLEO</dte:NombreCorto><dte:CodigoUnidadGravable>1</dte:CodigoUnidadGravable><dte:MontoImpuesto>${idp}</dte:MontoImpuesto></dte:Impuesto>` : ''}</dte:Impuestos><dte:Total>${t}</dte:Total></dte:Item>`; };
    const F = (n, tipo, k, quien, venta, ls) => { const yo = `NITEmisor="${nit(mio)}" NombreEmisor="Farmacia Demo" NombreComercial="Farmacia Demo"`, el = `NITEmisor="${900000 + n}K" NombreEmisor="${quien}" NombreComercial="${quien}"`, tot = r2(ls.reduce((a, l) => a + l[2], 0)); return { nombre: `ejemplo-${n}-${tipo}.xml`, texto: `<?xml version="1.0" encoding="UTF-8"?><dte:GTDocumento xmlns:dte="http://www.sat.gob.gt/dte/fel/0.2.0" Version="0.1"><dte:SAT ClaseDocumento="dte"><dte:DTE ID="DatosCertificados"><dte:DatosEmision ID="DatosEmision"><dte:DatosGenerales CodigoMoneda="GTQ" FechaHoraEmision="${f(k)}" Tipo="${tipo}"/><dte:Emisor ${venta ? yo : el}/><dte:Receptor IDReceptor="${venta ? 900000 + n + 'K' : nit(mio)}" NombreReceptor="${venta ? quien : 'Farmacia Demo'}"/><dte:Items>${ls.map(it).join('')}</dte:Items><dte:Totales><dte:GranTotal>${tot}</dte:GranTotal></dte:Totales></dte:DatosEmision><dte:Certificacion><dte:NumeroAutorizacion Numero="${880000 + n * 37}" Serie="DEMO${n}">DEMO000${n}-${h.getFullYear()}-${dd(h.getMonth() + 1)}00-0000-00000000000${n}</dte:NumeroAutorizacion></dte:Certificacion></dte:DTE></dte:SAT></dte:GTDocumento>` }; };
    return [
      F(1, 'FCAM', 3, 'Droguería A', false, [['Losartán 50 mg, caja de 30', 400, 6480, { ex: 1 }], ['Protector solar FPS 50', 24, 1872]]),
      F(2, 'FACT', 2, 'Gasolinera', false, [['Gasolina superior', 14, 462, { idp: 65.8 }]]),
      F(3, 'FACT', 4, 'Librería', false, [['Papel bond carta, resma', 12, 540], ['Bolsa de papel kraft', 2000, 780]]),
      F(4, 'FCAM', 1, 'Servicio de limpieza', false, [['Limpieza mensual de cuatro sucursales', 1, 3360, { s: 1 }]]),
      F(5, 'FACT', 2, 'Despacho contable', false, [['Honorarios del mes', 1, 2800, { s: 1 }]]),
      F(6, 'FCAM', 1, 'Clínica del barrio', true, [['Vitamina C 500 mg, caja de 100', 10, 1100], ['Acetaminofén 500 mg, caja de 100', 20, 880, { ex: 1 }], ['Capacitación de primeros auxilios', 1, 560, { s: 1 }]]),
      F(7, 'FCAM', 1, 'Distribuidora E', false, [['Ácido fólico 5 mg, caja de 100', 60, 1320, { ex: 1 }], ['Alcohol en gel, 1 litro', 48, 1344]]),
      F(8, 'FACT', 3, 'Tienda de tecnología', false, [['Impresora de etiquetas', 2, 2464]]),
      F(9, 'FACT', 2, 'Taller gráfico', false, [['Volantes de temporada', 3000, 896], ['Diseño', 1, 336, { s: 1 }]])
    ];
  }
  const FUNC = [
    ['subir', 'Subir facturas', 'Cargar los XML de compras y ventas'], ['reglas', 'Reglas propias', 'Decir a qué cuenta va cada producto o proveedor'], ['banco', 'Estado de cuenta', 'Comparar el banco con los libros'], ['iva', 'IVA del mes', 'Cuánto se debe o queda a favor'], ['compven', 'Libros de compras y ventas', 'Factura por factura, con su IVA'],
    ['mayor', 'Cuentas y saldos', 'Cuánto tiene cada cuenta'], ['cuentas', 'Crear cuentas', 'Agregar cuentas al catálogo'], ['manual', 'Partidas a mano', 'Depreciaciones, prestaciones e ISR'], ['estados', 'Estados financieros', 'Resultados y balance'], ['cierre', 'Aprobar el cierre', 'Dejar firme el mes terminado'], ['bajar', 'Descargar e imprimir', 'Sacar libros y estados del sistema']
  ];
  g.F = { FUNC, CTAS, REG, AUX, TIPOS, cod, clase, claves, esBal, deProd, clasifica, sugiere, producto, leer, signo, suma, ejemplos, n0, nit, r8 };
})(window);
