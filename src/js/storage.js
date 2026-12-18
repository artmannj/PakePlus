// js/storage.js
const Storage = {
  getProdutos() {
    try { return JSON.parse(localStorage.getItem('produtos') || '[]'); }
    catch (e) { return []; }
  },
  setProdutos(lista) {
    localStorage.setItem('produtos', JSON.stringify(lista));
  },

  getEstoque(dataISO) {
    try {
      const all = JSON.parse(localStorage.getItem('estoques') || '{}');
      return all[dataISO] || null;
    } catch (e) { return null; }
  },
  setEstoque(dataISO, estoque) {
    let all = {};
    try { all = JSON.parse(localStorage.getItem('estoques') || '{}'); }
    catch (e) { all = {}; }
    all[dataISO] = estoque;
    localStorage.setItem('estoques', JSON.stringify(all));
  },

  getVendas() {
    try { return JSON.parse(localStorage.getItem('vendas') || '[]'); }
    catch (e) { return []; }
  },
  addVenda(venda) {
    const vendas = this.getVendas();
    vendas.push(venda);
    localStorage.setItem('vendas', JSON.stringify(vendas));
  },

  getVendasDoDia(dataISO) {
    return this.getVendas().filter(function (v) {
      if (!v.data) return false;
      // v.data está em ISO UTC; ajustamos para data local
      const d = new Date(v.data);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}` === dataISO;
    });
  },

  hojeISO() {
    return Utils.hojeISO();
  }
};