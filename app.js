///criar a rota para o json server
const API_URL = "http://localhost:3000/produtos";
///buscar no html linha por linha o <div> product list
const listEl = document.querySelector(".products-list");

///Funcao asincrona que permite esperar o resultado
//- fetch API_URL faz a requisicao GET(API URL) ou Get Localhost:3000/produtos para pedir os dados.
//- Le os dados e transforma em um objeto de jason.

const formEl = document.querySelector(".form");
const addBtn = document.querySelector(".add-button");
const cancelBtn = document.querySelector(".cancel-button");
const nameInput = document.querySelector(".input-name");
const priceInput = document.querySelector(".input-price");
const descInput = document.querySelector(".input-desc");
const saveBtn = document.querySelector(".save-button");

///Adiciona acao para o botao(click)
// adiciona ou remove visibilidade(hidden)
addBtn.addEventListener("click", () => {
  formEl.classList.remove("hidden");
});
cancelBtn.addEventListener("click", () => {
  formEl.classList.add("hidden");
});
saveBtn.addEventListener("click", criarProduto);
///Funcao criar Produto
//busca valores digitados das const instanciadas acima
async function criarProduto() {
  const nome = nameInput.value.trim();
  const valor = parseFloat(priceInput.value);
  const descricao = descInput.value.trim();

  ///valida se o nome esta preenchido, se ha apenas numeros na aba de numeros e texto na descicao

  if (!nome || Number.isNaN(valor) || !descricao) {
    alert("Preencha nome, valor e descrição.");
    return;
  }

  const payload = { nome, valor, descricao };

  if (editandoId) {
    await fetch(`${API_URL}/${editandoId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    editandoId = null;
  } else {
    await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  }

  nameInput.value = "";
  priceInput.value = "";
  descInput.value = "";
  formEl.classList.add("hidden");

  carregarProdutos();
}

async function carregarProdutos() {
  const resposta = await fetch(API_URL);
  const produtos = await resposta.json();
  renderizarProdutos(produtos);
}
///Transforma dados em html na tela
//-apaga antes de recriar atualizado
//-pega a lista e roda a cada produto
//-criar a div da o nome a ela
//-define o conteudo interno
//-adiciona o conteudo no fim da lista

function renderizarProdutos(produtos) {
  listEl.innerHTML = "";
  produtos.forEach((p) => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `<div class="product-name">${p.nome}</div>
    <div class="product-price">${formatBRL(p.valor)}</div>
    <div class="product-desc">${p.descricao}</div>

    <div class="product-actions">
        <button class="edit-button" data-id="${p.id}">Editar</button>
        <button class="remove-button" data-id="${p.id}">Remove</button>
        </div>
 `;

    listEl.appendChild(card);
  });
}

listEl.addEventListener("click", (e) => {
  if (e.target.classList.contains("remove-button")) {
    const id = e.target.dataset.id;
    removeProduto(id);
  }
});
async function removeProduto(id) {
  await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
  });
  carregarProdutos();
}
let editandoId = null;

listEl.addEventListener("click", (e) => {
  if (e.target.classList.contains("edit-button")) {
    const id = e.target.dataset.id;
    abrirEdicao(id);
  }
});
async function abrirEdicao(id) {
  const resposta = await fetch(`${API_URL}/${id}`);
  const produto = await resposta.json();

  nameInput.value = produto.nome;
  priceInput.value = produto.valor;
  descInput.value = produto.descricao;

  editandoId = id;
  formEl.classList.remove("hidden");
}
//formato do valor
function formatBRL(v) {
  return Number(v).toFixed(2).replace(".", ",");
}
carregarProdutos();
