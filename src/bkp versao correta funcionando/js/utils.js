// js/utils.js
const Utils = {
  DIAS_SEMANA: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'],

  dataFormatadaGrande() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const aa = String(d.getFullYear()).slice(-2);
    const sem = Utils.DIAS_SEMANA[d.getDay()];
    return `${dd}/${mm}/${aa} - ${sem}`;
  },

  renderDataGrande() {
    const el = document.querySelector('.data-grande');
    if (el) el.textContent = Utils.dataFormatadaGrande();
  },

  hojeISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  },

  money(valor) {
    return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
  },

  /* ============================================================
     COMANDA / RESERVA — abre janela formatada para impressão
     ============================================================ */
  imprimirComanda(cliente, itens, total) {
    const agora = new Date();
    const dd = String(agora.getDate()).padStart(2, '0');
    const mm = String(agora.getMonth() + 1).padStart(2, '0');
    const aa = String(agora.getFullYear()).slice(-2);
    const sem = Utils.DIAS_SEMANA[agora.getDay()];
    const hh = String(agora.getHours()).padStart(2, '0');
    const mi = String(agora.getMinutes()).padStart(2, '0');

    const linhasItens = itens.map(function (it) {
      const qtd = String(it.quantidade).padStart(2, '0');
      const valor = Utils.money(it.subtotal).replace('R$ ', '');
      return `
        <tr>
          <td class="c-qtd">${qtd}</td>
          <td class="c-prod">${it.nome.toUpperCase()}</td>
          <td class="c-val">${valor}</td>
        </tr>
      `;
    }).join('');

    const totalFmt = Utils.money(total).replace('R$ ', '');

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Reserva de Pedido</title>
<style>
  @page { margin: 10mm; }
  * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
  body { margin: 0; padding: 16px; background: #fff; }
  .comanda {
    border: 5px solid #000;
    max-width: 600px;
    margin: 0 auto;
    color: #000;
  }
  .bloco {
    padding: 14px 16px;
    border-bottom: 5px solid #000;
  }
  .bloco:last-child { border-bottom: none; }
  .cab { font-weight: 800; font-size: 1.15rem; text-align: center; letter-spacing: .3px; }
  .cliente { font-weight: 800; font-size: 1.1rem; text-align: center; }
  table { width: 100%; border-collapse: collapse; font-size: 1.05rem; font-weight: 700; }
  th { text-align: left; padding-bottom: 10px; font-size: 1.05rem; }
  td { padding: 3px 0; }
  .c-qtd { width: 60px; }
  .c-val { text-align: right; width: 110px; }
  .total-row td { padding-top: 20px; font-size: 1.1rem; }
  .acoes { text-align: center; margin: 18px auto; }
  .acoes button {
    padding: 12px 28px; font-size: 1rem; font-weight: 700;
    border: none; border-radius: 8px; cursor: pointer;
    background: #27ae60; color: #fff; margin: 0 8px;
  }
  .acoes button.fechar { background: #7f8c8d; }
  @media print {
    .acoes { display: none; }
    body { padding: 0; }
  }
</style>
</head>
<body>
  <div class="comanda">
    <div class="bloco cab">
      RESERVA DE PEDIDO DIA ${dd}/${mm}/${aa} - ${sem} - HORÁRIO ${hh}:${mi}
    </div>
    <div class="bloco cliente">
      CLIENTE: ${cliente.toUpperCase()}
    </div>
    <div class="bloco">
      <table>
        <thead>
          <tr>
            <th class="c-qtd">QTD</th>
            <th>PRODUTO</th>
            <th class="c-val" style="text-align:right">VALOR R$</th>
          </tr>
        </thead>
        <tbody>
          ${linhasItens}
          <tr class="total-row">
            <td></td>
            <td>TOTAL</td>
            <td class="c-val">${totalFmt}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="acoes">
    <button onclick="window.print()">🖨️ Imprimir</button>
    <button class="fechar" onclick="window.close()">Fechar</button>
  </div>
</body>
</html>`;

    const janela = window.open('', '_blank', 'width=700,height=800');
    if (!janela) {
      alert('O navegador bloqueou a janela de impressão. Permita pop-ups para este site.');
      return;
    }
    janela.document.open();
    janela.document.write(html);
    janela.document.close();
  },

  /* ============================================================
     RELATÓRIO DE FECHAMENTO DE CAIXA — imprimir / salvar PDF
     ============================================================ */
  imprimirRelatorio(vendas, agrupado) {
    const dataHoje = new Date().toLocaleDateString('pt-BR');
    const agora = new Date();
    const hh = String(agora.getHours()).padStart(2, '0');
    const mi = String(agora.getMinutes()).padStart(2, '0');

    let totalGeral = 0;
    let totalItens = 0;
    let corpo = '';

    if (agrupado) {
      // Soma por produto
      const mapa = {};
      vendas.forEach(function (v) {
        v.itens.forEach(function (it) {
          if (!mapa[it.nome]) mapa[it.nome] = { nome: it.nome, quantidade: 0, subtotal: 0 };
          mapa[it.nome].quantidade += it.quantidade;
          mapa[it.nome].subtotal += it.subtotal;
        });
      });
      const lista = Object.values(mapa).sort(function (a, b) { return a.nome.localeCompare(b.nome); });
      lista.forEach(function (it) {
        totalGeral += it.subtotal;
        totalItens += it.quantidade;
        corpo += `
          <tr>
            <td>${it.quantidade}</td>
            <td>${it.nome.toUpperCase()}</td>
            <td class="c-val">${Utils.money(it.subtotal).replace('R$ ', '')}</td>
          </tr>`;
      });
      corpo += `
        <tr class="total-row">
          <td>${totalItens}</td>
          <td>TOTAL</td>
          <td class="c-val">${Utils.money(totalGeral).replace('R$ ', '')}</td>
        </tr>`;
    } else {
      // Lista venda por venda
      vendas.forEach(function (v) {
        const hora = new Date(v.data).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        v.itens.forEach(function (it, idx) {
          totalGeral += it.subtotal;
          totalItens += it.quantidade;
          corpo += `
            <tr>
              <td>${idx === 0 ? hora : ''}</td>
              <td>${it.quantidade}</td>
              <td>${it.nome.toUpperCase()}</td>
              <td class="c-val">${Utils.money(it.subtotal).replace('R$ ', '')}</td>
            </tr>`;
        });
      });
      corpo += `
        <tr class="total-row">
          <td colspan="1"></td>
          <td>${totalItens}</td>
          <td>TOTAL GERAL</td>
          <td class="c-val">${Utils.money(totalGeral).replace('R$ ', '')}</td>
        </tr>`;
    }

    const titulo = agrupado ? 'RELATÓRIO DE CAIXA — AGRUPADO POR PRODUTO' : 'RELATÓRIO DE CAIXA — VENDA POR VENDA';

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Relatório de Caixa</title>
<style>
  @page { margin: 12mm; }
  * { box-sizing: border-box; font-family: Arial, Helvetica, sans-serif; }
  body { margin: 0; padding: 16px; color: #000; background: #fff; }
  .folha { max-width: 800px; margin: 0 auto; }
  h1 { text-align: center; font-size: 1.3rem; margin: 0 0 4px; }
  .sub { text-align: center; font-size: .95rem; margin-bottom: 18px; color: #333; }
  table { width: 100%; border-collapse: collapse; font-size: 1rem; }
  th { border-bottom: 2px solid #000; padding: 8px 6px; text-align: left; }
  td { padding: 6px; border-bottom: 1px solid #ccc; }
  .c-val { text-align: right; }
  .total-row td { font-weight: 800; border-top: 2px solid #000; padding-top: 10px; font-size: 1.1rem; }
  .acoes { text-align: center; margin: 22px auto; }
  .acoes button {
    padding: 12px 26px; font-size: 1rem; font-weight: 700;
    border: none; border-radius: 8px; cursor: pointer;
    background: #27ae60; color: #fff; margin: 0 8px;
  }
  .acoes button.fechar { background: #7f8c8d; }
  @media print {
    .acoes { display: none; }
    body { padding: 0; }
  }
</style>
</head>
<body>
  <div class="folha">
    <h1>${titulo}</h1>
    <div class="sub">Data: ${dataHoje} — Emitido às ${hh}:${mi} — Artmann Softwares</div>
    <table>
      <thead>
        <tr>
          ${agrupado ? '' : '<th style="width:70px">Hora</th>'}
          <th style="width:70px">Qtd</th>
          <th>Produto</th>
          <th class="c-val" style="width:120px">Valor R$</th>
        </tr>
      </thead>
      <tbody>
        ${corpo || '<tr><td colspan="4" style="text-align:center;padding:24px">Nenhuma venda registrada hoje.</td></tr>'}
      </tbody>
    </table>
  </div>

  <div class="acoes">
    <button onclick="window.print()">🖨️ Imprimir / Salvar PDF</button>
    <button class="fechar" onclick="window.close()">Fechar</button>
  </div>
</body>
</html>`;

    const janela = window.open('', '_blank', 'width=900,height=800');
    if (!janela) {
      alert('O navegador bloqueou a janela do relatório. Permita pop-ups para este site.');
      return;
    }
    janela.document.open();
    janela.document.write(html);
    janela.document.close();
  }
};

document.addEventListener('DOMContentLoaded', function () {
  Utils.renderDataGrande();
});