(function (g) {
  const { r2, DIA } = D, n0 = F.n0;
  const COMO = [['Transferencia', 'Transferencia', 'arrow-left-right'], ['Cheque', 'Cheque', 'file-text'], ['Depósito', 'Depósito', 'landmark'], ['Tarjeta', 'Tarjeta', 'wallet'], ['Efectivo', 'Efectivo', 'banknote']];
  const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'], MESI = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

  function monto(s) {
    let t = String(s == null ? '' : s).replace(/\s/g, '').replace(/^(-?)(GTQ|Q\.?)/i, '$1'); if (!t || !/\d/.test(t)) return 0;
    const neg = /^\(.*\)$/.test(t) || /^-|-$/.test(t); t = t.replace(/[()\-+]/g, '').replace(/^(GTQ|Q\.?)/i, '');
    if (/,\d{1,2}$/.test(t) && !/\.\d{1,2}$/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); else t = t.replace(/,/g, '');
    return /^\d*\.?\d+(e[+-]?\d+)?$/i.test(t) ? r2(neg ? -t : +t) : 0;
  }
  const arma = (y, m, d) => { const x = new Date(y < 100 ? 2000 + y : y, m - 1, d, 12); return x.getMonth() === m - 1 && x.getDate() === d ? x.getTime() : 0; };
  function fecha(s, mesPrimero) {
    const t = String(s == null ? '' : s).trim(); let m;
    if (/^\d{5}(\.\d+)?$/.test(t) && +t > 40000 && +t < 70000) { const x = new Date(Math.round((Math.floor(+t) - 25569) * 86400000)); return arma(x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()); }
    if ((m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(t))) return arma(+m[1], +m[2], +m[3]);
    if ((m = /^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{2,4})/.exec(t))) return mesPrimero ? arma(+m[3], +m[1], +m[2]) : arma(+m[3], +m[2], +m[1]);
    if ((m = /^(\d{1,2})[-/. ]+(?:de )?([a-záéíóú]{3})[a-z]*\.?[-/. ]+(?:de )?(\d{2,4})/i.exec(t))) { const k = n0(m[2]), i = Math.max(MES3.indexOf(k), MESI.indexOf(k)); return i < 0 ? 0 : arma(+m[3], i + 1, +m[1]); }
    return 0;
  }
  function filas(texto) {
    const t = String(texto).replace(/^\ufeff/, ''), cab = t.split(/\r?\n/).slice(0, 25), sep = [',', ';', '\t', '|'].map(s => [s, cab.reduce((a, l) => Math.max(a, l.split(s).length), 0)]).sort((a, z) => z[1] - a[1])[0][0], out = []; let f = [], c = '', q = false;
    for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"' && !c.trim()) { q = true; c = ''; } else if (x === sep) { f.push(c.trim()); c = ''; } else if (x === '\n' || x === '\r') { if (x === '\r' && t[i + 1] === '\n') i++; f.push(c.trim()); out.push(f); f = []; c = ''; } else c += x; }
    if (c || f.length) { f.push(c.trim()); out.push(f); } return out;
  }
  const COL = { fecha: /^fecha|^date|^dia$/, des: /descrip|concepto|detalle|transacc|movimiento|operacion/, ref: /refer|documento|^doc|^no\.?$|numero|comprobante|boleta|cheque/, sale: /debito|cargo|retiro|^debe|egreso/, entra: /credito|abono|deposito|^haber|ingreso/, monto: /^monto|^valor|importe/, saldo: /saldo|balance/, tipo: /^tipo|d\/c|^signo/ };
  function columnas(f) {
    const c = {}; f.forEach((x, i) => { const t = n0(x); if (!t || t.length > 40) return; for (const k of ['fecha', 'saldo', 'sale', 'entra', 'monto', 'tipo', 'ref', 'des']) if (c[k] == null && COL[k].test(t)) { c[k] = i; break; } });
    return c.fecha != null && (c.monto != null || (c.sale != null && c.entra != null)) ? c : null;
  }
  function lee(fs) {
    let c = null, n = 0; for (; n < Math.min(fs.length, 60); n++) if ((c = columnas(fs[n]))) break;
    if (!c) return { error: 'No encontré las columnas. Necesita Fecha y los montos que entran y salen.' };
    const cuerpo = fs.slice(n + 1), fe = cuerpo.map(f => /^(\d{1,2})[-/. ](\d{1,2})[-/. ]\d{2,4}/.exec(String(f[c.fecha] || '').trim())).filter(Boolean), mp = fe.some(m => +m[2] > 12) && !fe.some(m => +m[1] > 12), l = []; let malas = 0;
    cuerpo.forEach(f => {
      const t = fecha(f[c.fecha], mp); let v;
      if (c.sale != null && c.entra != null) v = r2(Math.abs(monto(f[c.entra])) - Math.abs(monto(f[c.sale]))); else { v = monto(f[c.monto]); if (c.tipo != null && /^(d|cargo|debito|nd|ch)/.test(n0(f[c.tipo]))) v = -Math.abs(v); }
      if (!t) { if (v && f.filter(Boolean).length > 2 && !/total|saldo/.test(n0(f.join(' ')))) malas++; return; } if (!v) return;
      const s = c.saldo == null ? '' : String(f[c.saldo] == null ? '' : f[c.saldo]).trim();
      l.push({ t, d: String(f[c.des] || '').replace(/\s+/g, ' ').slice(0, 120) || (v > 0 ? 'Entrada' : 'Salida'), ref: c.ref == null ? '' : String(f[c.ref] || '').replace(/\.0$/, '').slice(0, 40), v, s: /\d/.test(s) ? monto(s) : null });
    });
    if (!l.length) return { error: 'El archivo no trae movimientos.' }; if (l.length > 5000) return { error: 'Trae más de 5,000 movimientos. Súbalo por mes.' };
    const alReves = l[0].t > l[l.length - 1].t || (l.length > 1 && l[0].s != null && l[1].s != null && Math.abs(r2(l[1].s + l[0].v) - l[0].s) < .01 && Math.abs(r2(l[0].s + l[1].v) - l[1].s) > .01); if (alReves) l.reverse();
    const fin = l[l.length - 1]; return { movs: l.map(({ s, ...x }) => x), saldo: fin.s, desde: Math.min(...l.map(x => x.t)), hasta: Math.max(...l.map(x => x.t)), malas };
  }

  async function abreZip(buf) {
    const v = new DataView(buf), u8 = new Uint8Array(buf); let i = buf.byteLength - 22; while (i >= 0 && v.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) throw new Error('zip');
    let p = v.getUint32(i + 16, true); const n = v.getUint16(i + 10, true), r = {};
    for (let j = 0; j < n; j++) { const me = v.getUint16(p + 10, true), ct = v.getUint32(p + 20, true), un = v.getUint32(p + 24, true), ln = v.getUint16(p + 28, true), lx = v.getUint16(p + 30, true), lc = v.getUint16(p + 32, true), of = v.getUint32(p + 42, true); r[new TextDecoder().decode(u8.subarray(p + 46, p + 46 + ln))] = { me, ct, un, of }; p += 46 + ln + lx + lc; }
    return async k => { const x = r[k]; if (!x) return ''; if (x.un > 3e7) throw new Error('grande'); const a = x.of + 30 + v.getUint16(x.of + 26, true) + v.getUint16(x.of + 28, true), d = u8.subarray(a, a + x.ct); return x.me ? new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(d); };
  }
  const xml = t => new DOMParser().parseFromString(t, 'text/xml'), et = (n, t) => [...n.getElementsByTagName('*')].filter(x => x.localName === t);
  async function excel(buf) {
    const z = await abreZip(buf), ss = await z('xl/sharedStrings.xml'), com = ss ? et(xml(ss), 'si').map(s => et(s, 't').map(x => x.textContent).join('')) : []; let mejor = [];
    for (let h = 1; h <= 5; h++) {
      const t = await z(`xl/worksheets/sheet${h}.xml`); if (!t) continue;
      const fs = et(xml(t), 'row').map(f => { const o = []; et(f, 'c').forEach((c, i) => { const m = /^([A-Z]+)/.exec(c.getAttribute('r') || ''), k = m ? [...m[1]].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1 : i, w = et(c, 'v')[0]; if (k > 200) return; o[k] = c.getAttribute('t') === 's' ? com[+w.textContent] || '' : c.getAttribute('t') === 'inlineStr' ? et(c, 't').map(x => x.textContent).join('') : w ? w.textContent : ''; }); return Array.from(o, x => x == null ? '' : x); });
      if (fs.slice(0, 60).some(columnas)) return fs; if (fs.length > mejor.length) mejor = fs;
    }
    return mejor;
  }
  async function archivo(f) {
    if (/\.pdf$/i.test(f.name)) return { error: 'El PDF no se puede leer. Baje el mismo estado en Excel o CSV desde la banca en línea.' };
    if (!/\.(csv|txt|xlsx|xls)$/i.test(f.name)) return { error: 'Tiene que ser Excel o CSV.' }; if (f.size > 5e6) return { error: 'Es muy grande para ser un estado de cuenta.' };
    const buf = await f.arrayBuffer(), u = new Uint8Array(buf);
    if (u[0] === 0x50 && u[1] === 0x4b) { try { return lee(await excel(buf)); } catch (e) { return { error: 'No se pudo abrir ese Excel. Guárdelo como CSV y súbalo.' }; } }
    if (u[0] === 0xd0 && u[1] === 0xcf) return { error: 'Es un Excel antiguo. Ábralo y guárdelo como .xlsx o CSV.' };
    let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { t = new TextDecoder('windows-1252').decode(buf); }
    if (/<table/i.test(t)) return lee([...new DOMParser().parseFromString(t, 'text/html').querySelectorAll('tr')].map(r => [...r.children].map(c => c.textContent.trim())));
    return lee(filas(t));
  }
  const como = d => { const t = n0(d); return /cheque|\bchq?\b/.test(t) ? 'Cheque' : /tarjeta|\bpos\b/.test(t) ? 'Tarjeta' : /deposito/.test(t) ? 'Depósito' : 'Transferencia'; };
  const limpia = s => String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/^0+/, ''), igualRef = (a, z) => { const x = limpia(a), y = limpia(z); return x.length > 2 && x === y; };
  const clave = d => n0(d).replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(x => x.length > 2).slice(0, 4).join(' ');
  const SUG = [[/comision|manejo de cuenta|cargo por|chequera/, 'Comisiones bancarias'], [/interes/, 'intg'], [/isr/, 'isrp'], [/igss/, 'igss'], [/aguinaldo|bono 14/, 'prest']];
  const sugiere = m => { const t = n0(m.d); if (/interes/.test(t) && m.v < 0) return ''; const x = SUG.find(y => y[0].test(t)); return x ? x[1] : ''; };
  g.B = { COMO, monto, fecha, filas, lee, archivo, como, igualRef, limpia, clave, sugiere, n0 };
})(window);
