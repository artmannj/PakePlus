// js/cadastro.js
const form = document.getElementById('form-produto');
const lista = document.getElementById('lista');

function render() {
  const produtos = Storage.getProdutos();
  if (produtos.length === 0) {
    lista.innerHTML = '<tr><td colspan="3">Nenhuma modalidade cadastrada.</td></tr>';
    return;
  }
  lista.innerHTML = produtos.map(p => `
    <tr>
      <td>${p.nome}</td>
      <td>${Utils.money(p.preco)}</td>
      <td><button onclick="remover(${p.id})">Excluir</button></td>
    </tr>
  `).join('');
}

window.remover = function (id) {
  if (!confirm('Excluir esta modalidade?')) return;
  const produtos = Storage.getProdutos().filter(p => p.id !== id);
  Storage.setProdutos(produtos);
  render();
};

form.addEventListener('submit', function (e) {
  e.preventDefault();
  const nome = document.getElementById('nome').value.trim();
  const preco = parseFloat(document.getElementById('preco').value);

  if (!nome || isNaN(preco) || preco <= 0) {
    alert('Informe nome e preço válidos.');
    return;
  }

  const produtos = Storage.getProdutos();
  produtos.push({ id: Date.now(), nome: nome, preco: preco });
  Storage.setProdutos(produtos);

  form.reset();
  render();
});

render();