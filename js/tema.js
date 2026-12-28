(function () {
  const leer = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const guarda = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) { return; } };
  const raiz = document.documentElement, sis = matchMedia('(prefers-color-scheme: dark)'), BASE = { letra: 'normal', mov: 'si', vidrio: 'si', salida: 'cobrar' };
  window.Tema = {
    oscuro() { return raiz.dataset.tema === 'oscuro'; },
    elegido() { return leer('fd.tema') || ''; },
    vista() { try { return { ...BASE, ...JSON.parse(leer('fd.vista') || '{}') }; } catch (e) { return { ...BASE }; } },
    aplicar() { const v = this.vista(); raiz.dataset.tema = this.elegido() || (sis.matches ? 'oscuro' : 'claro'); raiz.dataset.letra = v.letra; raiz.dataset.mov = v.mov; raiz.dataset.vidrio = v.vidrio; },
    cambiar() { this.poner(this.oscuro() ? 'claro' : 'oscuro'); },
    poner(t) { guarda('fd.tema', t); this.aplicar(); },
    ajustar(k, v) { guarda('fd.vista', JSON.stringify({ ...this.vista(), [k]: v })); this.aplicar(); }
  };
  Tema.aplicar();
  addEventListener('storage', e => { if (e.key === 'fd.tema' || e.key === 'fd.vista') Tema.aplicar(); });
  sis.addEventListener('change', () => Tema.aplicar());
})();
