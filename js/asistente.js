(function (g) {
  const { esc: e, Q } = U, P = id => M.prod[id];
  const MAL = [
    { t: 'dolor de cabeza', k: /dolor (de|en la) cabeza|cabeza|migrana|jaqueca/, p: [['p01', 'Calma el dolor'], ['p03', 'Calma el dolor y desinflama']], q: '¿Es el dolor de siempre o algo nuevo? ¿Tiene presión alta?', m: 'Si es muy fuerte, llegó de golpe, no cede en 2 días o se repite cada semana.', d: 2 },
    { t: 'fiebre', k: /fiebre|calentura|temperatura alta/, p: [['p01', 'Baja la fiebre'], ['p28', 'Repone líquidos']], q: '¿Cuántos días lleva? ¿De cuánto es la temperatura?', m: 'Si pasa de 3 días, llega a 39 °C o aparecen manchas en la piel.', d: 3 },
    { t: 'gripe o resfriado', k: /gripe|gripa|resfri|catarro|congestion|mocos|nariz tapada|escalofrio/, p: [['p24', 'Alivia congestión y malestar'], ['p01', 'Para dolor o fiebre, si no lleva el antigripal'], ['p33', 'Complemento de vitamina C']], q: '¿Tiene fiebre, presión alta o ya tomó algo?', m: 'Si le cuesta respirar o la fiebre pasa de 3 días.', d: 7, n: 'El antigripal suele traer acetaminofén. No lo junte con otro que también lo tenga.' },
    { t: 'tos con flemas', k: /\btos\b|flema|carraspera/, p: [['p25', 'Ayuda a aflojar las flemas']], q: '¿Es seca o con flemas? ¿Cuántos días lleva?', m: 'Si pasa de 7 días, le silba el pecho o las flemas traen sangre.', d: 7 },
    { t: 'alergia', k: /alergia(?! a )|alergic(?!o a |a a )|estornud|rinitis|ojos llorosos|picazon|comezon|roncha|urticaria|picadura/, p: [['p21', 'Alivia estornudos y picazón'], ['p22', 'Alivia estornudos y picazón, puede dar sueño']], q: '¿Va a manejar? ¿Comió o tomó algo nuevo?', m: 'Si se hinchan los labios, la lengua o la cara, es una emergencia.', d: 7 },
    { t: 'dolor muscular o golpe', k: /muscul|espalda|cintura|golpe|torced|esguince|cuello|rodilla|desgarr|cuerpo cortado|dolor de cuerpo|articula/, p: [['p03', 'Calma el dolor y desinflama'], ['p01', 'Calma el dolor']], q: '¿Hubo un golpe fuerte? ¿Puede mover y apoyar?', m: 'Si no puede apoyar, está deforme o no mejora en 5 días.', d: 5 },
    { t: 'cólico menstrual', k: /colico(s)? menstrual|menstrua|regla|periodo/, p: [['p03', 'Calma el cólico'], ['p01', 'Calma el dolor']], q: '¿Puede estar embarazada?', m: 'Si el dolor es distinto al de siempre o el sangrado es muy abundante.', d: 3 },
    { t: 'dolor de muela', k: /muela|diente|encia/, p: [['p03', 'Calma el dolor y desinflama'], ['p01', 'Calma el dolor']], q: '¿Tiene la cara hinchada o fiebre?', m: 'Necesita odontólogo. Lo de aquí solo calma mientras llega.', d: 2 },
    { t: 'acidez', k: /acidez|agruras|reflujo|ardor (de|en el) estomago|arde (el|la) (estomago|pecho)|gastritis|indigestion|llenura/, p: [['p29', 'Alivio rápido, por ratos'], ['p26', 'Baja el ácido, tarda más en hacer efecto']], q: '¿Es de vez en cuando o todos los días? ¿Toma algo para el dolor?', m: 'Si es diario por más de 2 semanas, baja de peso o le cuesta tragar.', d: 14 },
    { t: 'diarrea', k: /diarrea|estomago flojo|soltura|suelto del estomago/, p: [['p28', 'Lo primero: reponer líquidos'], ['p27', 'Baja las evacuaciones']], q: '¿Tiene fiebre o sangre? ¿Cuántos días lleva?', m: 'Si pasa de 2 días, hay fiebre, sangre o señales de deshidratación.', d: 2 },
    { t: 'vómito o náusea', k: /vomit|nausea|asco|basca/, p: [['p28', 'Reponer líquidos a sorbos']], q: '¿Puede estar embarazada? ¿Retiene líquidos?', m: 'Si no retiene nada, pasa de 1 día o hay dolor fuerte.', d: 1 },
    { t: 'dolor de garganta', k: /garganta|amigdal|anginas/, p: [['p01', 'Calma el dolor'], ['p03', 'Calma el dolor y desinflama']], q: '¿Tiene fiebre o placas blancas?', m: 'Si hay fiebre, placas o le cuesta tragar. Un antibiótico solo lo indica el médico.', d: 3 },
    { t: 'herida o raspón', k: /herida|raspon|raspad|cortad|\bcorte\b|se corto|curacion/, p: [['p40', 'Para cubrir, ya lavada con agua y jabón']], q: '¿Es profunda? ¿Fue con metal o mordida?', m: 'Si es profunda, no deja de sangrar o fue una mordida.', d: 3 },
    { t: 'dolor de estómago', k: /dolor (de|en el|en la) (estomago|panza|barriga|vientre|abdomen)|retorcij|colico(?!s? menstr)/, p: [], q: '¿En qué parte le duele? ¿Desde cuándo? ¿Hay fiebre o vómito?', m: 'Si es fuerte, está de un solo lado, dura más de unas horas o hay embarazo.' },
    { t: 'cuidado del sol', k: /\bsol\b|protector|bloqueador|manchas en la cara/, p: [['p38', 'Protege, se repone cada 2 horas']], q: '¿Es para bebé? ¿Ya está quemado?', m: 'Si hay ampollas o fiebre.' },
    { t: 'posible embarazo', k: /embarazo|prueba de embarazo|retraso|atraso|quiere (quedar )?embaraz/, p: [['p39', 'Para confirmar en casa'], ['p35', 'Si planea embarazo, con guía médica']], q: '¿Cuántos días de retraso lleva?', m: 'Si sale positiva o hay dolor o sangrado.' },
    { t: 'cansancio', k: /cansancio|cansad|debilidad|decaid|defensas|vitamina/, p: [['p33', 'Complemento de vitamina C']], q: '¿Desde cuándo? ¿Come y duerme bien?', m: 'Si dura más de 2 semanas. Puede hacer falta un examen.', d: 14 }
  ];
  const REC = [
    [/infeccion|antibiotic|orinar|orina|pus|amoxicilina|azitromicina|ciproflox/, 'Una infección necesita receta', 'El antibiótico lo indica el médico después de revisar. Aquí no se recomienda ninguno.'],
    [/insomnio|dormir|no duerme|ansiedad|nervios|depresi|clonazepam|alprazolam|tramadol/, 'Esto lo ve el médico', 'Las medicinas para dormir o para la ansiedad son controladas. Se entregan solo con receta validada.'],
    [/asma|silba el pecho|inhalador|salbutamol/, 'El asma necesita receta', 'El inhalador lo indica el médico. Si ahora le falta el aire, es una emergencia.'],
    [/(subir|bajar|para) la (presion|azucar)|para la diabetes|colesterol|presion (alta|baja)$|azucar alta/, 'Es un tratamiento con médico', 'Presión, azúcar y colesterol se tratan con receta. Si ya la tiene, busque la medicina por su nombre.']
  ];
  const ROJO = [
    [/(dolor|opresion|presion) (de|en el) pecho/, 'dolor en el pecho'], [/falta (de |el )?aire|no puede respirar|cuesta respirar|se ahoga|ahogando/, 'dificultad para respirar'],
    [/(vomit|heces|popo|orina|excremento|diarrea|\btos\b|flema|evacua).*sangre|sangre.*(vomit|heces|popo|orina|excremento|diarrea|\btos\b|flema|evacua)/, 'sangre'], [/convuls|desmay|inconsciente|no despierta/, 'desmayo o convulsión'],
    [/brazo dormido|mitad del cuerpo|cara torcida|no mueve|paraliz|habla enredad|boca torcida/, 'señales de derrame'], [/(peor|mas fuerte) dolor|cuello (duro|rigido)|rigidez/, 'dolor de cabeza con señales graves'],
    [/envenen|intoxic|sobredosis|muchas pastillas/, 'posible intoxicación'], [/suicid|matarse|quitarse la vida|hacerse dano/, 'riesgo para su vida'], [/hincha\w* .*(labio|lengua|cara)|(labio|lengua|cara) hinchad/, 'hinchazón en la cara']
  ];
  const CON = [
    ['emb', 'Embarazo o lactancia', /embarazad|(semanas?|mes|meses) de embarazo|tiene embarazo|lactancia|amamant|dando pecho|da pecho/], ['pre', 'Presión alta o corazón', /presion alta|hipertens|corazon|cardiac|losartan|enalapril|amlodipino/], ['gas', 'Gastritis o úlcera', /gastritis|ulcera/],
    ['asm', 'Asma', /asma/], ['rin', 'Riñón', /rinon|renal|dialisis/], ['hig', 'Hígado', /higado|hepat|cirrosis/], ['dia', 'Diabetes', /diabet|azucar|metformina|insulina|glibenclamida/], ['ant', 'Toma anticoagulante', /anticoagul|warfarina|aspirina diaria|para la sangre/]
  ];
  const ANT = ['Ibuprofeno', 'Diclofenaco', 'Naproxeno', 'Ácido acetilsalicílico'], ACE = ['Acetaminofén', 'Combinación antigripal'];
  const FUERA = [
    ['nino', p => !['p28', 'p40', 'p38'].includes(p.id), 'Es menor de 12 años. La presentación y la dosis las indica el médico o el regente.'],
    ['emb', p => !['p01', 'p28', 'p29', 'p40', 'p36', 'p38', 'p39', 'p35'].includes(p.id), 'En embarazo o lactancia, solo con su médico.'],
    ['joven', p => p.principio === 'Combinación antigripal', 'Entre 12 y 17 años, primero pregunte al regente.'],
    ['mayor', p => ANT.includes(p.principio), 'Después de los 65 años, primero pregunte al regente.'],
    ['pre', p => ANT.includes(p.principio) || p.principio === 'Combinación antigripal', 'Puede subir la presión.'],
    ['gas', p => ANT.includes(p.principio), 'Puede irritar más el estómago.'],
    ['rin', p => ANT.includes(p.principio) || ['p29', 'p28'].includes(p.id), 'Con enfermedad del riñón, solo con su médico.'],
    ['hig', p => ACE.includes(p.principio), 'Con enfermedad del hígado, solo con su médico.'],
    ['ant', p => ANT.includes(p.principio), 'Aumenta el riesgo de sangrado.'],
    ['asm', p => ANT.includes(p.principio), 'Puede provocar una crisis de asma.'],
    ['fie', p => p.id === 'p27', 'Con fiebre no se debe frenar la diarrea.'],
    ['fie', p => ANT.includes(p.principio), 'Con fiebre, primero hay que descartar dengue.'],
    ['ret', p => ANT.includes(p.principio), 'Puede estar embarazada. Primero hay que confirmar.'],
    ['lar', p => p.id === 'p27', 'Lleva varios días. Primero que lo vea el médico.']
  ];
  const SOLO = /\b(sin|no tiene|no hay|niega|no presenta|ni) (fiebre|calentura|sangre|tos|vomito|diarrea|alergia\w*|gastritis|diabetes|presion alta|embarazo)/g;

  function leer(txt, cli) {
    const x = U.norm(txt).replace(/[.,;¿?¡!]/g, ' ').replace(/\s+/g, ' ').trim().replace(SOLO, ' ').replace(/duelen? (el|la|los|las|un|una) (?=\w)/g, 'dolor de '), c = new Set(), v = [], y = x.match(/(?:nin[oa]s?|bebe|hij[oa]|tiene|de|paciente|edad|senora?|nieto|nieta)\s*(?:de\s*)?(\d{1,3})\s*anos/) || x.match(/^(\d{1,3})\s*anos/);
    let edad = '';
    if (y) { const n = +y[1]; edad = n < 12 ? 'nino' : n < 18 ? 'joven' : n >= 65 ? 'mayor' : 'adulto'; v.push(`${n} años`); } else if (/\bnin[oa]s?\b|bebe|recien nacido|\d+ meses de edad/.test(x)) { edad = 'nino'; v.push('es niño'); } else if (/anciano|abuelit|adulto mayor|tercera edad/.test(x)) { edad = 'mayor'; v.push('adulto mayor'); }
    CON.forEach(([k, t, r]) => { if (r.test(x)) { c.add(k); v.push(t.toLowerCase()); } });
    if (cli && cli.tratamiento) { const k = /Losart|Enalap|Amlod/.test(cli.tratamiento) ? 'pre' : /Metform|Insulin|Gliben/.test(cli.tratamiento) ? 'dia' : /Omepra/.test(cli.tratamiento) ? 'gas' : ''; if (k && !c.has(k)) { c.add(k); v.push(`${cli.nombre} toma ${cli.tratamiento}`); } }
    const al = x.match(/alergic[oa]s? (?:a la |a las |al |a los |a )(\w+)|alergia (?:a la |al |a )(\w+)/), nom = al ? al[1] || al[2] : ''; if (nom) v.push('alergia a ' + nom);
    const s = x.match(/(\d+)\s*(dia|semana|mes)/), dias = s && !/meses de (edad|embarazo)/.test(x) ? s[1] * { dia: 1, semana: 7, mes: 30 }[s[2]] : /semanas/.test(x) ? 14 : 0;
    const xs = x.replace(/alergic[oa]s? (a la |a las |al |a los |a )\w+|alergia (a la |al |a )\w+/g, ' ');
    return { x: xs.trim() || x, crudo: x, edad, c, v, al: nom, dias };
  }
  g.IA = {
    MAL, CON,
    reconoce: t => { const x = U.norm(t); return x.length > 3 && (MAL.some(m => m.k.test(x)) || REC.some(r => r[0].test(x)) || ROJO.some(r => r[0].test(x))); },
    responder(txt, op, cli, suc) {
      const r = leer(txt, cli), c = new Set([...r.c, ...(op.con || [])]); if (!r.x) return null;
      const edad = op.edad || r.edad; if (edad) c.add(edad);
      const ro = ROJO.find(z => z[0].test(r.x)) || (c.has('emb') && (c.has('pre') || /sangr/.test(r.x)) ? [0, 'embarazo con presión alta o sangrado'] : null); if (ro) return { rojo: ro[1], visto: r.v };
      const rec = REC.find(z => z[0].test(r.x)); let ms = MAL.filter(m => m.k.test(r.x));
      if (c.has('emb')) ms = ms.filter(m => m.t !== 'posible embarazo');
      if (ms.some(m => m.t === 'dolor de cabeza') && /muela|diente/.test(r.x)) ms = ms.filter(m => m.t !== 'dolor de cabeza');
      if (/retraso|atraso/.test(r.x)) { c.add('ret'); ms = ms.filter(m => m.t !== 'cólico menstrual'); }
      if (rec && !ms.some(m => m.t !== 'cansancio')) return { receta: rec, visto: r.v };
      if (!ms.length) return { nada: true, visto: r.v };
      if (/fiebre|calentura/.test(r.x)) c.add('fie'); if (r.dias > 2) c.add('lar');
      return arma({ ms, c, r, rec, suc });
    },
    unir(ai, txt, op, cli, suc) {
      const r = leer(txt, cli), c = new Set([...r.c, ...(op.con || []), ...ai.condiciones, ...ai.senales]), ed = op.edad || r.edad || ai.edad, visto = [...new Set([...r.v, ...CON.filter(z => ai.condiciones.includes(z[0])).map(z => z[1].toLowerCase())])]; if (ed) c.add(ed);
      if (ai.tipo === 'emergencia') return { rojo: ai.motivo || 'señales graves', visto };
      if (ai.tipo === 'receta') return { receta: [0, 'Esto lo ve el médico', ai.motivo || 'Lo que pide necesita receta. Consulte al regente.'], visto };
      if (ai.tipo !== 'orientar') return { nada: true, preg: ai.preguntas, visto };
      const dias = r.dias || ai.dias; if (dias > 2) c.add('lar'); if (/fiebre|calentura/.test(r.x)) c.add('fie');
      const ms = [{ t: ai.malestar.join(' y ').toLowerCase(), p: ai.ofrecer.map(z => [z.id, z.por || 'Puede servirle']), qs: ai.preguntas, md: ai.medico }], loc = MAL.filter(m => m.k.test(r.x)); ms[0].d = Math.min(...loc.filter(m => m.d).map(m => m.d), 14);
      return arma({ ms, c, r: { ...r, v: visto, dias, als: [r.al, ...ai.alergias.map(U.norm)].filter(Boolean) }, suc, mas: ai.no_ofrecer });
    }
  };
  function arma({ ms, c, r, rec, suc, mas = [] }) {
    const si = [], no = [], ya = new Set(), als = r.als || (r.al ? [r.al] : []);
    ms.forEach(m => m.p.forEach(([id, por]) => {
      const p = P(id); if (ya.has(id) || !p || p.rx || ['cronico', 'control', 'anti'].includes(p.cat)) return; ya.add(id); const f = FUERA.find(z => c.has(z[0]) && z[1](p));
      const al = als.some(a => U.hay(a.slice(0, 6), p.principio, p.nombre) || (ANT.includes(p.principio) && /aspirin|ibupro|diclof|napro|antiinfl/.test(a)) || (/acetam|parace|panadol/.test(a) && ACE.includes(p.principio)));
      if (al) no.push([p, 'Dijo que es alérgico.']); else if (f) no.push([p, f[2]]); else { const op2 = [p, ...D.PROD.filter(z => z.id !== id && z.principio === p.principio && !z.rx && z.id !== 'p04')], hay = op2.find(z => M.existencia(z.id, suc) >= z.pres[z.def].n) || p; if (!si.some(z => z[0] === hay)) si.push([hay, por, op2.filter(z => z !== hay && M.existencia(z.id, suc) > 0)]); }
    }));
    mas.forEach(z => { const p = P(z.id); if (p && !ya.has(z.id) && z.porque) { ya.add(z.id); no.push([p, z.porque]); } });
    const gr = si.some(z => z[0].id === 'p24');
    if (gr) { const n = si.findIndex(z => z[0].principio === 'Acetaminofén'); if (n >= 0) si[n][1] = 'En lugar del antigripal, no los dos'; }
    const largo = ms.filter(m => m.d && r.dias > m.d), cu = ms.filter(m => m.n && gr).map(m => m.n); if (!gr) si.forEach(z => { if (/si no lleva el antigripal/.test(z[1])) z[1] = 'Para dolor o fiebre'; });
    if (gr && !cu.length) cu.push(MAL.find(m => m.n).n);
    if (rec) cu.push(rec[2]);
    if (c.has('dia') && si.some(z => ['p25', 'p28'].includes(z[0].id))) cu.push('Tiene diabetes: revise con el regente el azúcar del jarabe o del suero.');
    if (c.has('nino')) cu.push('Es menor de 12 años: antes de vender, llame al regente.'); if (c.has('emb')) cu.push('Embarazo o lactancia: confirme con el regente antes de vender.');
    return { ms, si, no, visto: r.v, largo, cu, dias: r.dias };
  }

  const EJ = ['Dolor de cabeza y tiene presión alta', 'Gripe con fiebre', 'Acidez', 'Diarrea desde ayer', 'Alergia y estornudos', 'Niño de 6 años con tos'];
  const EDAD = [['', 'Adulto'], ['nino', 'Menor de 12'], ['joven', 'De 12 a 17'], ['mayor', 'Mayor de 65']];
  const lis = (l, ic, c = '') => `<ul class="no-l ${c}">${l.map(t => `<li>${U.ic(ic)}<span>${t}</span></li>`).join('')}</ul>`;
  const guia = (t, h, c = '') => h ? `<div class="guia ${c}"><h3>${t}</h3><div>${h}</div></div>` : '';
  const op = () => ({ con: A.S.ic || [], edad: A.S.ie || '' }), clave = () => JSON.stringify([(A.S.q || '').trim(), op()]);
  let ia = { activa: false }, quien = null;
  if (/^http/.test(location.protocol) && document.documentElement.dataset.ia !== 'no') fetch('api/ia/estado').then(r => r.ok ? r.json() : null).then(x => { if (x && x.activa) { ia = x; if (A.puesto) A.pintar(); } }).catch(() => { ia = { activa: false }; });

  A.asistente = (vende, cli) => {
    quien = cli; const t = A.S.q || '', o = op(), s = A.S.suc, loc = IA.responder(t, o, cli, s), ir = A.S.ir && A.S.ir.k === clave() ? A.S.ir : null, r = ir && ir.r ? IA.unir(ir.r, t, o, cli, s) : loc, firme = loc && (loc.rojo || loc.receta);
    if (!r) return `<div class="tit-l"><h3>Por ejemplo</h3></div><div class="chips ejem">${EJ.map(x => `<button type="button" class="chip" data-a="iej" data-id="${e(x)}" title="Preguntar: ${e(x)}">${e(x)}</button>`).join('')}</div>`;
    let h = '';
    if (r.rojo) h = U.nota(`<b>No venda nada para esto. Es una emergencia: ${e(r.rojo)}.</b><br>Llame a Bomberos, 122 o 123, y avise al regente ahora.`, 'mal', 'siren');
    else if (r.receta) h = U.nota(`<b>${e(r.receta[1])}.</b><br>${e(r.receta[2])}`, 'cuida', 'clipboard-list');
    else if (r.nada) h = r.preg && r.preg.length ? guia('Pregunte', lis(r.preg.map(e), 'message', 'si')) : U.vacio('No reconozco ese malestar', 'Escríbalo más simple, por ejemplo «dolor de cabeza» o «acidez». Si hay duda, pregunte al regente.');
    else {
      const de = [EDAD.find(z => z[0] === o.edad)[1].toLowerCase(), ...CON.filter(z => o.con.includes(z[0])).map(z => z[1].toLowerCase())], tomo = [...new Set([...(o.edad || !r.visto.some(z => /años|niñ|mayor/.test(z)) ? [de[0]] : []), ...de.slice(1), ...r.visto])];
      const pro = ([p, por, ot]) => { const x = M.existencia(p.id, s), pr = p.pres[p.def], hay = x >= pr.n, otra = D.SUC.find(z => z.id !== s && M.enRed(z.id) && M.existencia(p.id, z.id) >= pr.n); return `<div class="rec"><div><b>${e(p.nombre)}</b><p>${e(por)}</p>${hay ? '' : `<small class="rojo">${otra ? 'Aquí no hay, sí en ' + e(otra.corto) : 'Agotado'}</small>`}</div><b class="num">${Q(pr.p)}<small>${e(pr.t)}</small></b>${vende ? U.btn('Agregar', 'agrega', p.id, { c: 'chico', ic: 'plus', off: !hay, d: `Agregar ${p.nombre}, ${pr.t.toLowerCase()}` }) : ''}</div>`; };
      h = `<div class="tit-l"><div><h3 class="gr">Para ${e(r.ms.map(m => m.t).join(' y '))}</h3><p class="peq mudo">Lo toma: ${e(tomo.join(', '))}</p></div>${U.btn('Cambiar', 'quien', '', { c: 'chico', ic: 'user-round', d: 'Decir la edad y si tiene presión alta, embarazo u otra condición' })}</div>
      ${r.largo.length ? U.nota(`<b>Lleva ${r.dias} días. Ya necesita médico.</b> Lo de abajo solo calma mientras lo ven.`, 'mal', 'triangle-alert') : ''}${r.cu.map(x => U.nota(e(x), 'cuida', 'triangle-alert')).join('')}
      ${guia('Puede ofrecer', r.si.map(pro).join('') || '<p>Nada sin consultar. Que primero lo vea el regente o el médico.</p>', 'pro')}${guia('No le ofrezca', r.no.length ? lis(r.no.map(([p, m]) => `<b>${e(p.nombre)}.</b> ${e(m)}`), 'ban') : '')}${guia('Pregunte antes', lis(r.ms.flatMap(m => m.qs || [m.q]).filter(Boolean).map(e), 'message', 'si'))}${guia('Al médico', lis(r.ms.flatMap(m => m.md || [m.m]).filter(Boolean).map(e), 'stethoscope', 'si'))}`;
    }
    const pide = ia.activa && !firme && !(ir && ir.r) ? U.btn(ir && ir.va ? 'Consultando…' : 'Preguntar a la IA', 'pregunta', '', { c: 'chico', ic: 'message', off: ir && ir.va, d: 'Enviar esta pregunta a la inteligencia artificial, sin datos del cliente' }) : '';
    return `<div class="ia-r" aria-live="polite">${h}<footer>${ir && ir.er ? `<p class="rojo">${e(ir.er)}</p>` : ''}<p>${ir && ir.r ? 'Respondió la IA y se revisó con las reglas de la farmacia.' : 'Respondieron las reglas de la farmacia.'} Orienta, no diagnostica.${ia.activa ? ' No escriba el nombre del cliente.' : ''}</p>${pide}</footer></div>`;
  };
  A.iaAcc = {
    iej: x => A.poner('q', x),
    quien() {
      const h = U.hoja({ t: '¿Quién lo va a tomar?', ic: 'user-round', f: { ie: A.S.ie || '' }, cuerpo: h => `<div class="pila"><div class="campo"><span class="etq">Edad</span>${U.chips('ie', EDAD, h.f.ie, 'Lo toma')}</div><div class="campo"><span class="etq">¿Tiene algo de esto?</span><div class="chips">${CON.map(([k, x]) => { const y = (A.S.ic || []).includes(k); return `<button type="button" class="chip" data-a="icon" data-id="${k}" aria-pressed="${y}" title="${y ? 'Quitar' : 'Tomar en cuenta'}: ${e(x)}">${e(x)}</button>`; }).join('')}</div></div></div>`, pie: () => U.btn('Listo', '_x', '', { c: 'pri', ic: 'check', d: 'Cerrar y ver qué se le puede ofrecer' }), acc: { icon: k => { const l = A.S.ic || []; A.S.ic = l.includes(k) ? l.filter(x => x !== k) : [...l, k]; h.pintar(); A.pintar(); } } });
      h.alPoner = (k, v) => { A.S.ie = v; A.pintar(); };
    },
    async pregunta() {
      const t = (A.S.q || '').trim(), k = clave(), o = op(), loc = IA.responder(t, o, quien, A.S.suc); if (!ia.activa || t.length < 4 || (loc && (loc.rojo || loc.receta)) || (A.S.ir && A.S.ir.k === k && (A.S.ir.va || A.S.ir.r))) return;
      const l = leer(t, quien); A.S.ir = { k, va: true }; A.pintar(); let y;
      try { const r = await fetch('api/ia/preguntar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texto: t.slice(0, 300), edad: o.edad || (l.edad === 'adulto' ? '' : l.edad), condiciones: [...new Set([...l.c, ...o.con])] }) }), d = await r.json(); y = r.ok && d.respuesta ? { k, r: d.respuesta } : { k, er: d.error || 'La IA no respondió. Se usan las reglas.' }; } catch (x) { y = { k, er: 'No hubo conexión con la IA. Se usan las reglas.' }; }
      if (clave() === k) { A.S.ir = y; A.pintar(); }
    }
  };
  A.V.asistente = { html: () => A.cab('Asistente', 'Escriba lo que siente el cliente y vea qué se le puede ofrecer') + `<section class="bloque" aria-label="Preguntar">${U.busca('q', A.S.q || '', 'Dolor de cabeza y tiene presión alta', 'gran', 'stethoscope')}${A.asistente(false)}</section>`, enter: () => A.iaAcc.pregunta(), acc: A.iaAcc };
})(window);
