// js/historico.js
const vendas = Storage.getVendasDoDia(Storage.hojeISO());
let totalGeral = 0;
const linhas = [];

vendas.forEach(function (v) {
  v.itens.forEach(function (it) {
    linhas.push(`
      <tr>
        <td>${new Date(v.data).toLocaleString('pt-BR')}</td>
        <td>${it.nome}</td>
        <td>${it.quantidade}</td>
        <td>${Utils.money(it.subtotal)}</td>
      </tr>
    `);
    totalGeral += it.subtotal;
  });
});

document.getElementById('corpo').innerHTML =
  linhas.join('') || '<tr><td colspan="4">Nenhuma venda registrada hoje.</td></tr>';

document.getElementById('total-geral').textContent = Utils.money(totalGeral);

/* Botões de relatório */
document.getElementById('btn-relatorio-agrupado').onclick = function () {
  Utils.imprimirRelatorio(vendas, true);
};
document.getElementById('btn-relatorio-detalhado').onclick = function () {
  Utils.imprimirRelatorio(vendas, false);
};

/* Atalhos F3 / F4 */
document.onkeydown = function (e) {
  if (e.key === 'F3') { e.preventDefault(); Utils.imprimirRelatorio(vendas, true); }
  if (e.key === 'F4') { e.preventDefault(); Utils.imprimirRelatorio(vendas, false); }
};