(function (g) {
  const DIA = 86400000;
  const SUC = [
    { id: 's1', nombre: 'Sucursal Centro', corto: 'Centro', serie: 'F1', peso: 1.2 },
    { id: 's2', nombre: 'Sucursal Norte', corto: 'Norte', serie: 'F2', peso: 1 },
    { id: 's3', nombre: 'Sucursal Terminal', corto: 'Terminal', serie: 'F3', peso: .9 },
    { id: 's4', nombre: 'Sucursal Sur', corto: 'Sur', serie: 'F4', peso: .9 }
  ];
  const CAT = { dolor: 'Dolor y fiebre', anti: 'Antibióticos', cronico: 'Presión y diabetes', resp: 'Gripe y alergia', gastro: 'Estómago', control: 'Controlados', vit: 'Vitaminas', cuidado: 'Cuidado personal' };
  const L = [
    ['Acetaminofén 500 mg', 'tableta', 'Acetaminofén', 'dolor', .28, .5, 10, 100, 1, 0, 0, 95],
    ['Acetaminofén 500 mg de marca', 'tableta', 'Acetaminofén', 'dolor', 1.05, 1.75, 10, 50, 0, 0, 0, 38],
    ['Ibuprofeno 400 mg', 'tableta', 'Ibuprofeno', 'dolor', .42, .85, 10, 100, 1, 0, 0, 70],
    ['Ibuprofeno 600 mg de marca', 'tableta', 'Ibuprofeno', 'dolor', 2.1, 3.5, 10, 30, 0, 0, 0, 16],
    ['Diclofenaco 50 mg', 'tableta', 'Diclofenaco', 'dolor', .38, .8, 10, 50, 1, 0, 0, 34],
    ['Naproxeno 550 mg', 'tableta', 'Naproxeno', 'dolor', .95, 1.8, 10, 20, 1, 0, 0, 18],
    ['Ácido acetilsalicílico 100 mg', 'tableta', 'Ácido acetilsalicílico', 'dolor', .22, .45, 10, 100, 1, 0, 0, 30],
    ['Amoxicilina 500 mg', 'cápsula', 'Amoxicilina', 'anti', .72, 1.4, 10, 100, 1, 1, 0, 52],
    ['Amoxicilina 250 mg/5 ml suspensión', 'frasco', 'Amoxicilina', 'anti', 13.5, 24, 1, 1, 1, 1, 0, 4],
    ['Azitromicina 500 mg', 'tableta', 'Azitromicina', 'anti', 4.2, 8.5, 3, 3, 1, 1, 0, 9],
    ['Ciprofloxacina 500 mg', 'tableta', 'Ciprofloxacina', 'anti', .9, 1.9, 10, 20, 1, 1, 0, 14],
    ['Trimetoprim sulfa 800/160 mg', 'tableta', 'Trimetoprim sulfametoxazol', 'anti', .55, 1.15, 10, 100, 1, 1, 0, 15],
    ['Losartán 50 mg', 'tableta', 'Losartán', 'cronico', .6, 1.25, 10, 30, 1, 0, 0, 62],
    ['Losartán 50 mg de marca', 'tableta', 'Losartán', 'cronico', 4.8, 7.6, 10, 30, 0, 0, 0, 12],
    ['Enalapril 20 mg', 'tableta', 'Enalapril', 'cronico', .35, .75, 10, 100, 1, 0, 0, 36],
    ['Amlodipino 5 mg', 'tableta', 'Amlodipino', 'cronico', .48, 1, 10, 30, 1, 0, 0, 28],
    ['Metformina 850 mg', 'tableta', 'Metformina', 'cronico', .44, .9, 10, 30, 1, 0, 0, 74],
    ['Glibenclamida 5 mg', 'tableta', 'Glibenclamida', 'cronico', .3, .65, 10, 100, 1, 0, 0, 24],
    ['Atorvastatina 20 mg', 'tableta', 'Atorvastatina', 'cronico', 1.3, 2.75, 10, 30, 1, 0, 0, 22],
    ['Insulina NPH 100 UI/ml', 'frasco', 'Insulina NPH', 'cronico', 62, 98, 1, 1, 1, 1, 1, 1.4],
    ['Loratadina 10 mg', 'tableta', 'Loratadina', 'resp', .4, .9, 10, 20, 1, 0, 0, 33],
    ['Cetirizina 10 mg', 'tableta', 'Cetirizina', 'resp', .45, 1, 10, 20, 1, 0, 0, 25],
    ['Salbutamol 100 mcg inhalador', 'inhalador', 'Salbutamol', 'resp', 24, 42, 1, 1, 1, 1, 0, 2.2],
    ['Antigripal día y noche', 'sobre', 'Combinación antigripal', 'resp', 2.6, 4.5, 6, 24, 0, 0, 0, 40],
    ['Ambroxol jarabe 120 ml', 'frasco', 'Ambroxol', 'resp', 14, 25, 1, 1, 1, 0, 0, 5],
    ['Omeprazol 20 mg', 'cápsula', 'Omeprazol', 'gastro', .46, 1.1, 10, 30, 1, 0, 0, 58],
    ['Loperamida 2 mg', 'tableta', 'Loperamida', 'gastro', .4, .95, 6, 12, 1, 0, 0, 12],
    ['Suero oral sabor coco 500 ml', 'botella', 'Sales de rehidratación', 'gastro', 8.2, 14, 1, 1, 0, 0, 0, 11],
    ['Antiácido masticable', 'tableta', 'Carbonato de calcio', 'gastro', .8, 1.5, 6, 48, 0, 0, 0, 26],
    ['Clonazepam 2 mg', 'tableta', 'Clonazepam', 'control', 1.1, 2.4, 10, 30, 1, 2, 0, 8],
    ['Alprazolam 0.5 mg', 'tableta', 'Alprazolam', 'control', 1.4, 2.9, 10, 30, 1, 2, 0, 6],
    ['Tramadol 50 mg', 'cápsula', 'Tramadol', 'control', 1.6, 3.2, 10, 20, 1, 2, 0, 5],
    ['Vitamina C 500 mg', 'tableta', 'Ácido ascórbico', 'vit', .7, 1.25, 10, 100, 0, 0, 0, 42],
    ['Complejo B inyectable', 'ampolla', 'Complejo B', 'vit', 9.5, 18, 1, 3, 0, 0, 0, 6],
    ['Ácido fólico 5 mg', 'tableta', 'Ácido fólico', 'vit', .15, .35, 10, 100, 1, 0, 0, 20],
    ['Alcohol en gel 250 ml', 'frasco', 'Alcohol', 'cuidado', 11, 19.5, 1, 1, 0, 0, 0, 5],
    ['Pañal talla M, paquete 20', 'paquete', 'Pañal', 'cuidado', 46, 65, 1, 1, 0, 0, 0, 3],
    ['Protector solar FPS 50', 'tubo', 'Protector solar', 'cuidado', 78, 125, 1, 1, 0, 0, 0, 1.2],
    ['Prueba de embarazo', 'unidad', 'Prueba de embarazo', 'cuidado', 7, 15, 1, 1, 0, 0, 0, 3],
    ['Gasa estéril 4 × 4', 'sobre', 'Gasa', 'cuidado', 1.1, 2.5, 1, 25, 0, 0, 0, 12]
  ];
  const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const may = s => s[0].toUpperCase() + s.slice(1);
  const PLURAL = { tableta: 'tabletas', cápsula: 'cápsulas', frasco: 'frascos', inhalador: 'inhaladores', sobre: 'sobres', botella: 'botellas', ampolla: 'ampollas', paquete: 'paquetes', tubo: 'tubos', unidad: 'unidades' };
  const PROD = L.map((a, i) => {
    const [nombre, forma, principio, cat, costo, precio, bl, cj, ex, rx, frio, rot] = a;
    const pres = [{ t: may(forma), n: 1, p: precio }];
    if (bl > 1) pres.push({ t: `Blíster de ${bl}`, n: bl, p: r2(precio * bl * .96) });
    if (cj > bl) pres.push({ t: `Caja de ${cj}`, n: cj, p: r2(precio * cj * .88) });
    return { id: 'p' + String(i + 1).padStart(2, '0'), cod: '7401' + String(100000 + i * 7919).slice(0, 6), nombre, forma, formas: PLURAL[forma], principio, cat, costo, pres, ex: !!ex, rx, frio: !!frio, rot: r2(rot * 4), def: pres.length > 1 ? 1 : 0, prov: 'v' + (i % 4 + 1) };
  });
  const PROV = [
    { id: 'v1', nombre: 'Droguería A', dias: 30, entrega: 2 }, { id: 'v2', nombre: 'Droguería B', dias: 45, entrega: 3 },
    { id: 'v3', nombre: 'Laboratorio C', dias: 30, entrega: 5 }, { id: 'v4', nombre: 'Distribuidora D', dias: 15, entrega: 1 }
  ];
  const MOD = {
    inicio: { t: 'Hoy', ic: 'house', d: 'Lo que falta hoy' }, mostrador: { t: 'Vender', ic: 'scan-barcode', d: 'Buscar, cobrar y facturar' }, caja: { t: 'Cobrar', ic: 'banknote', d: 'Cobros y cierre' },
    facturas: { t: 'Facturas', ic: 'receipt', d: 'Facturas y notas de crédito' }, domicilios: { t: 'Domicilios', ic: 'bike', d: 'Pedidos por entregar' }, inventario: { t: 'Existencias', ic: 'boxes', d: 'Productos, lotes y conteo' }, compras: { t: 'Compras', ic: 'truck', d: 'Pedidos y por pagar' },
    recetas: { t: 'Recetas', ic: 'clipboard-list', d: 'Validar y controlados' }, asistente: { t: 'Asistente', ic: 'stethoscope', d: 'Qué ofrecer y cuándo no' }, clientes: { t: 'Clientes', ic: 'users', d: 'Puntos y crédito' },
    equipo: { t: 'Equipo', ic: 'user-round', d: 'Horarios y permisos' }, socios: { t: 'Socios', ic: 'pie', d: 'Lo de cada socio' }, reportes: { t: 'Reportes', ic: 'chart-column', d: 'Ventas y ganancia' },
    libros: { t: 'Libros', ic: 'scroll-text', d: 'Resultados, partidas e IVA' }, mes: { t: 'Mes contable', ic: 'book-open-check', d: 'La contabilidad, por pasos' }, control: { t: 'Control', ic: 'circle-check', d: 'El cierre de cada día' }, detalle: { t: 'Por sucursal', ic: 'store', d: 'Una sucursal a fondo' }, sucursales: { t: 'Conexión', ic: 'wifi', d: 'Quién tiene internet' }, ajustes: { t: 'Ajustes', ic: 'settings', d: 'Nombre, límites y pantalla' }
  };
  const GRUPOS = [
    { id: 'hoy', t: 'Hoy', ic: 'house', m: ['inicio'] }, { id: 'ventas', t: 'Ventas', ic: 'receipt', m: ['mostrador', 'caja', 'facturas', 'domicilios', 'recetas', 'asistente', 'clientes'] },
    { id: 'inventario', t: 'Inventario', ic: 'boxes', m: ['inventario', 'compras'] }, { id: 'conta', t: 'Contabilidad', ic: 'landmark', m: ['mes', 'control', 'detalle', 'libros', 'socios', 'reportes'] },
    { id: 'sucursales', t: 'Sucursales', ic: 'store', m: ['sucursales', 'equipo', 'ajustes'] }
  ];
  const SISTEMAS = [
    { id: 'ventas', t: 'Ventas', ic: 'shopping-cart', d: 'Uno en cada sucursal', p: ['mostrador', 'caja', 'regente', 'reparto'] },
    { id: 'inventario', t: 'Inventario', ic: 'boxes', d: 'Uno en cada sucursal', p: ['bodega'] },
    { id: 'conta', t: 'Contabilidad', ic: 'landmark', d: 'Una sola, controla las cuatro', p: ['conta', 'admin', 'socio'] }
  ];
  const PUESTOS = [
    { id: 'admin', t: 'Administración', ic: 'store', yo: 'Administrador 1', d: 'Ve toda la farmacia y lo que falta resolver hoy', m: Object.keys(MOD) },
    { id: 'mostrador', t: 'Mostrador', ic: 'scan-barcode', d: 'Busca, vende, manda a caja o cobra ahí mismo', m: ['mostrador', 'clientes', 'domicilios', 'asistente'] },
    { id: 'caja', t: 'Caja', ic: 'banknote', d: 'Cobra, factura y cierra el turno', m: ['caja', 'facturas', 'domicilios'] },
    { id: 'socio', t: 'Socio', ic: 'pie', yo: 'Socio 1', d: 'Ve el resultado, su parte y lo que debe autorizar', m: ['socios', 'detalle', 'libros', 'reportes', 'compras', 'inventario', 'sucursales', 'facturas'] },
    { id: 'regente', t: 'Regente', ic: 'shield-check', d: 'Valida recetas, controlados y cadena de frío', m: ['recetas', 'asistente', 'inventario', 'clientes'] },
    { id: 'bodega', t: 'Bodega', ic: 'boxes', d: 'Lleva lotes, vencimientos, pedidos y conteo', m: ['inventario', 'compras'] },
    { id: 'reparto', t: 'Repartidor', ic: 'bike', d: 'Entrega y cobra en la ruta', m: ['domicilios'] },
    { id: 'conta', t: 'Contabilidad', ic: 'landmark', yo: 'Contador 1', d: 'Controla las cuatro sucursales, libros e IVA', m: ['mes', 'control', 'detalle', 'sucursales', 'libros', 'socios', 'compras', 'reportes'] }
  ];
  const CHOQUES = [
    [['Ibuprofeno', 'Diclofenaco', 'Naproxeno'], ['Losartán', 'Enalapril'], 'El antiinflamatorio puede bajar el efecto de la medicina para la presión.'],
    [['Ibuprofeno', 'Diclofenaco', 'Naproxeno'], ['Ácido acetilsalicílico'], 'Juntos aumentan el riesgo de sangrado.'],
    [['Tramadol'], ['Clonazepam', 'Alprazolam'], 'Juntos pueden causar mucha somnolencia y afectar la respiración.'],
    [['Losartán'], ['Enalapril'], 'Son dos medicinas para la presión que normalmente no se combinan.']
  ];
  g.D = { DIA, SUC, CAT, PROD, PROV, MOD, GRUPOS, SISTEMAS, PUESTOS, CHOQUES, r2, VERSION: 5 };
})(window);
