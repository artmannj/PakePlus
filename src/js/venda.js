// js/venda.js
let selecionados = {};   // { produtoId: quantidade }
let ultimaVenda = null;  // guarda a última venda confirmada

document.addEventListener('DOMContentLoaded', function () {
  try {
    const hoje = Storage.hojeISO();

    let produtos = Storage.getProdutos();
    if (!produtos || produtos.length === 0) {
      alert('Nenhuma modalidade cadastrada. Cadastre primeiro em "Cadastro".');
      window.location.href = 'cadastro.html';
      return;
    }

    const estoque = Storage.getEstoque(hoje);
    if (!estoque) {
      abrirDia(hoje, produtos);
    } else {
      iniciarVenda(hoje, estoque, produtos);
    }
  } catch (err) {
    console.error('Erro na inicialização:', err);
    const main = document.querySelector('main');
    if (main) {
      main.innerHTML += `<pre style="color:red;padding:16px">Erro: ${err.message}</pre>`;
    }
  }
});

/* ---------- ABERTURA DO DIA ---------- */
function abrirDia(dataISO, produtos) {
  document.getElementById('abertura-dia').style.display = 'block';
  document.getElementById('tela-venda').style.display = 'none';

  const campos = document.getElementById('campos-quantidade');
  campos.innerHTML = produtos.map(function (p) {
    return `
      <label class="linha-qtd">
        <span>${p.nome} (${Utils.money(p.preco)})</span>
        <input type="number" min="0" value="0" data-id="${p.id}" class="qtd-input">
      </label>
    `;
  }).join('');

  document.getElementById('form-abertura').onsubmit = function (e) {
    e.preventDefault();
    const estoque = {};
    let total = 0;

    document.querySelectorAll('.qtd-input').forEach(function (inp) {
      const q = parseInt(inp.value) || 0;
      estoque[inp.dataset.id] = q;
      total += q;
    });

    if (total === 0) {
      alert('Informe ao menos 1 unidade em alguma modalidade para abrir o dia.');
      return;
    }

    Storage.setEstoque(dataISO, estoque);
    iniciarVenda(dataISO, estoque, produtos);
  };
}

/* ---------- TELA DE VENDA ---------- */
function iniciarVenda(dataISO, estoque, produtos) {
  document.getElementById('abertura-dia').style.display = 'none';
  document.getElementById('tela-venda').style.display = 'block';
  selecionados = {};

  renderBilhete(estoque, produtos);
  renderEstoqueRestante(estoque, produtos);
  atualizarTotal(produtos);

  document.getElementById('confirmar-venda').onclick = function () {
    confirmarVenda(dataISO, produtos);
  };
  document.getElementById('cancelar-venda').onclick = function () {
    selecionados = {};
    renderBilhete(estoque, produtos);
    atualizarTotal(produtos);
  };

  const btnComanda = document.getElementById('emitir-comanda');
  if (btnComanda) {
    btnComanda.onclick = function () { emitirComanda(produtos); };
  }

  // Atalhos: F2 = comanda | F3 = fechar caixa agrupado | F4 = fechar caixa detalhado
  document.onkeydown = function (e) {
    if (e.key === 'F2') { e.preventDefault(); emitirComanda(produtos); }
    if (e.key === 'F3') { e.preventDefault(); Utils.imprimirRelatorio(Storage.getVendasDoDia(Storage.hojeISO()), true); }
    if (e.key === 'F4') { e.preventDefault(); Utils.imprimirRelatorio(Storage.getVendasDoDia(Storage.hojeISO()), false); }
  };
}

function renderBilhete(estoque, produtos) {
  const bilhete = document.getElementById('bilhete');

  bilhete.innerHTML = produtos.map(function (p) {
    const saldo = estoque[p.id] || 0;
    const qtdSel = selecionados[p.id] || 0;
    const esgotado = saldo <= 0;

    return `
      <div class="item-bilhete ${esgotado ? 'esgotado' : ''}">
        <label>
          <input type="checkbox" data-id="${p.id}"
                 ${qtdSel > 0 ? 'checked' : ''}
                 ${esgotado ? 'disabled' : ''}>
          <strong>${p.nome}</strong> — ${Utils.money(p.preco)}
          <span class="saldo">Saldo: ${saldo}</span>
        </label>
        <div class="controle-qtd" style="display:${qtdSel > 0 ? 'flex' : 'none'}">
          <button class="menos" data-id="${p.id}">−</button>
          <span class="qtd">${qtdSel}</span>
          <button class="mais" data-id="${p.id}">+</button>
        </div>
      </div>
    `;
  }).join('');

  bilhete.querySelectorAll('input[type=checkbox]').forEach(function (cb) {
    cb.onchange = function () {
      const id = cb.dataset.id;
      if (cb.checked) { selecionados[id] = 1; }
      else { delete selecionados[id]; }
      renderBilhete(estoque, produtos);
      atualizarTotal(produtos);
    };
  });

  bilhete.querySelectorAll('.mais').forEach(function (btn) {
    btn.onclick = function () {
      const id = btn.dataset.id;
      const saldo = estoque[id] || 0;
      if ((selecionados[id] || 0) < saldo) {
        selecionados[id] = (selecionados[id] || 0) + 1;
        renderBilhete(estoque, produtos);
        atualizarTotal(produtos);
      }
    };
  });

  bilhete.querySelectorAll('.menos').forEach(function (btn) {
    btn.onclick = function () {
      const id = btn.dataset.id;
      if ((selecionados[id] || 0) > 1) {
        selecionados[id] = selecionados[id] - 1;
      } else {
        delete selecionados[id];
      }
      renderBilhete(estoque, produtos);
      atualizarTotal(produtos);
    };
  });
}

function renderEstoqueRestante(estoque, produtos) {
  const alvo = document.getElementById('estoque-restante');
  alvo.innerHTML = produtos.map(function (p) {
    const saldo = estoque[p.id] || 0;
    return `
      <div class="${saldo === 0 ? 'zerado' : ''}">
        <span>${p.nome}</span>
        <strong>${saldo}</strong>
      </div>
    `;
  }).join('');
}

function atualizarTotal(produtos) {
  let total = 0;
  for (const id in selecionados) {
    const prod = produtos.find(function (p) { return p.id == id; });
    if (prod) total += prod.preco * selecionados[id];
  }
  const el = document.getElementById('total-compra');
  if (el) el.textContent = Utils.money(total);
  return total;
}

/* ---------- CONFIRMAR VENDA ---------- */
function confirmarVenda(dataISO, produtos) {
  const itens = Object.keys(selecionados);
  if (itens.length === 0) {
    alert('Selecione pelo menos um item.');
    return;
  }

  const estoque = Storage.getEstoque(dataISO);
  const venda = {
    id: Date.now(),
    data: new Date().toISOString(),
    itens: [],
    total: 0
  };

  for (const id in selecionados) {
    const prod = produtos.find(function (p) { return p.id == id; });
    const qtd = selecionados[id];

    if (qtd > (estoque[id] || 0)) {
      alert('Estoque insuficiente para ' + prod.nome);
      return;
    }

    venda.itens.push({
      produtoId: prod.id,
      nome: prod.nome,
      precoUnitario: prod.preco,
      quantidade: qtd,
      subtotal: prod.preco * qtd
    });
    venda.total += prod.preco * qtd;
    estoque[id] = estoque[id] - qtd;
  }

  Storage.addVenda(venda);
  Storage.setEstoque(dataISO, estoque);
  ultimaVenda = venda;

  alert('Venda registrada! Total: ' + Utils.money(venda.total));

  selecionados = {};
  renderBilhete(estoque, produtos);
  renderEstoqueRestante(estoque, produtos);
  atualizarTotal(produtos);
}

/* ---------- EMITIR COMANDA / RESERVA ---------- */
function emitirComanda(produtos) {
  let itens = [];
  let total = 0;

  const ids = Object.keys(selecionados);
  if (ids.length > 0) {
    ids.forEach(function (id) {
      const prod = produtos.find(function (p) { return p.id == id; });
      if (!prod) return;
      const qtd = selecionados[id];
      itens.push({
        nome: prod.nome,
        quantidade: qtd,
        subtotal: prod.preco * qtd
      });
      total += prod.preco * qtd;
    });
  } else if (ultimaVenda) {
    itens = ultimaVenda.itens;
    total = ultimaVenda.total;
  } else {
    alert('Selecione os itens no bilhete primeiro (ou confirme uma venda) para emitir a comanda.');
    return;
  }

  const cliente = prompt('Nome do cliente para a comanda:');
  if (cliente === null) return;
  const nomeCliente = cliente.trim() || 'NÃO INFORMADO';

  Utils.imprimirComanda(nomeCliente, itens, total);
}