(function (g) {
  const caja = x => `<path class="k2" d="M9 14.500l3.200-4.800A3 3 0 0 1 14.700 8.400H42a2 2 0 0 1 1.700 3L41 15z"/><path class="k3" d="M38 14l4.300-5.300a1.500 1.500 0 0 1 2.700.900V32a3 3 0 0 1-.700 1.900L40 39z"/><path class="k1" d="M9 13h29a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V16a3 3 0 0 1 3-3z"/><path class="kb" d="M6 30h35v5H6z"/>${x}`;
  const texto = '<path class="k3" d="M22 18h14v2H22zM22 22.500h9v2h-9z"/>';
  const T = {
    tableta: caja('<circle class="k3" cx="14.500" cy="21.500" r="3.600"/><path class="k1" d="M11.500 21h6v1h-6z"/>' + texto),
    cápsula: caja('<rect class="k3" x="10.500" y="19" width="9" height="5" rx="2.500"/><path class="k1" d="M14.700 19h.8v5h-.8z"/>' + texto),
    unidad: caja('<path class="k3" d="M12 18h22v2H12zM12 22.500h14v2H12z"/>'),
    sobre: '<path class="k1" d="M14 8h20a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3z"/><path class="k2" d="M14 8h20a3 3 0 0 1 3 3v1.500H11V11a3 3 0 0 1 3-3zM11 35.500h26V37a3 3 0 0 1-3 3H14a3 3 0 0 1-3-3z"/><path class="kb" d="M11 25h26v6H11z"/><path class="k3" d="M16 16h16v2H16zM16 20h10v2H16z"/>',
    frasco: '<path class="k3" d="M18.500 6h11A1.500 1.500 0 0 1 31 7.500V13H17V7.500A1.500 1.500 0 0 1 18.500 6z"/><path class="k2" d="M19.500 13h9v3h-9z"/><path class="k1" d="M15 16h18a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3V19a3 3 0 0 1 3-3z"/><path class="kb" d="M12 31h24v5H12z"/><path class="k3" d="M17 22h14v2H17zM17 26h9v2h-9z"/>',
    botella: '<path class="k3" d="M20 4h8v5h-8z"/><path class="k1" d="M21 9h6v4c0 3 6 4 6 9v18a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V22c0-5 6-6 6-9z"/><path class="kb" d="M15 31h18v6H15z"/><path class="k3" d="M19 24h10v2H19z"/>',
    inhalador: '<path class="k3" d="M17 5h12v13H17z"/><path class="k1" d="M15 15h16v13h10v12H22a7 7 0 0 1-7-7z"/><path class="kb" d="M36 28h5v12h-5z"/>',
    ampolla: '<path class="k2" d="M22.500 4h3l1 8h-5z"/><path class="k1" d="M21.500 12h5c0 3 4 4 4 8v20a3 3 0 0 1-3 3h-7a3 3 0 0 1-3-3V20c0-4 4-5 4-8z"/><path class="kb" d="M17.500 29h13v6h-13z"/>',
    tubo: '<path class="k2" d="M11 5h26v5H11z"/><path class="k1" d="M12 10h24l-5 27H17z"/><path class="k3" d="M18 37h12v6H18z"/><path class="kb" d="M14.200 22h19.600l-1.100 6H15.300z"/>',
    paquete: '<path class="k1" d="M10 9h28a3 3 0 0 1 3 3v26a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3z"/><path class="k2" d="M18 9h12v5H18z"/><path class="kb" d="M7 29h34v6H7z"/><path class="k3" d="M13 19h16v2H13zM13 23h10v2H13z"/>'
  };
  g.EMPAQUE = f => `<svg viewBox="0 0 48 48" aria-hidden="true">${T[f] || T.unidad}</svg>`;
})(window);
