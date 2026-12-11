<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Catálogo — PeçaCerta</title>
  <link rel="stylesheet" href="ficheiros.css">
</head>
<body>
<?php require __DIR__ . '/topo.php'; ?>

<main class="layout-catalogo">
  <!-- Barra lateral de pesquisa e filtros agrupados -->
  <aside class="filtros" aria-label="Filtros do catálogo">
    <h2 class="filtros-titulo">Filtrar produtos</h2>

    <div class="filtro-grupo">
      <label>Pesquisar por nome
        <input type="search" id="fPesquisa" placeholder="Ex.: Travões, RAM, SSD...">
      </label>
    </div>

    <div class="filtro-grupo">
      <label>Categoria
        <select id="fCategoria">
          <option value="">Todas as categorias</option>
          <option value="carro">Automóvel</option>
          <option value="portatil">Computadores portáteis</option>
          <option value="torre">Computadores torre</option>
        </select>
      </label>
      <label>Marca
        <select id="fMarca">
          <option value="">Todas as marcas</option>
        </select>
      </label>
    </div>

    <div class="filtro-grupo">
      <div class="duas">
        <label>Preço mín. (€) <input type="number" id="fMin" min="0" step="0.01" placeholder="0"></label>
        <label>Preço máx. (€) <input type="number" id="fMax" min="0" step="0.01" placeholder="9999"></label>
      </div>
    </div>

    <div class="filtro-grupo">
      <label>Disponibilidade
        <select id="fStock">
          <option value="">Todos</option>
          <option value="em_stock">Apenas em stock</option>
          <option value="esgotado">Sem stock</option>
        </select>
      </label>
      <label>Tipo de produto
        <select id="fTipo">
          <option value="">Todos</option>
          <option value="configuravel">Com opções configuráveis</option>
          <option value="simples">Produto simples</option>
        </select>
      </label>
    </div>

    <button type="button" id="limparFiltros" class="sec largo">Limpar todos os filtros</button>
  </aside>

  <!-- Grelha de produtos, ordenação e paginação -->
  <section aria-label="Produtos do catálogo">
    <div class="barra-topo-catalogo">
      <div class="catalogo-titulo">
        <h1>Catálogo de Produtos</h1>
        <small id="contagem">A carregar produtos...</small>
      </div>
      <label class="catalogo-ordenar">Ordenar por
        <select id="ordenar">
          <option value="novidades">Novidades</option>
          <option value="preco_asc">Preço: mais baixo primeiro</option>
          <option value="preco_desc">Preço: mais alto primeiro</option>
          <option value="nome_asc">Nome (A–Z)</option>
        </select>
      </label>
    </div>

    <div id="grelhaCatalogo" class="grelha"></div>
    <div id="paginacao" class="paginacao"></div>
  </section>
</main>

<footer>© <?= date('Y') ?> PeçaCerta — Componentes automóveis e informáticos</footer>

<script src="app.js"></script>
<script>
const POR_PAGINA = 6;
let paginaAtual = 1;

function preencherMarcas() {
  const sel = $('#fMarca');
  const atual = sel.value;
  const marcas = [...new Set(PECAS.map(p => p.marca).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt'));
  sel.replaceChildren(
    el('option', { value: '', text: 'Todas as marcas' }),
    ...marcas.map(m => el('option', { value: m, text: m }))
  );
  sel.value = marcas.includes(atual) ? atual : '';
}

function aplicarFiltros(resetarPagina = false) {
  if (resetarPagina) paginaAtual = 1;

  const q = $('#fPesquisa').value.trim().toLowerCase();
  const cat = $('#fCategoria').value;
  const marca = $('#fMarca').value;
  const min = parseFloat($('#fMin').value);
  const max = parseFloat($('#fMax').value);
  const stock = $('#fStock').value;
  const tipo = $('#fTipo').value;
  const ord = $('#ordenar').value;

  let lista = PECAS.filter(p => {
    if (q && !`${p.nome} ${p.marca} ${p.descricao}`.toLowerCase().includes(q)) return false;
    if (cat && p.categoria !== cat) return false;
    if (marca && p.marca !== marca) return false;
    if (!Number.isNaN(min) && p.preco < min) return false;
    if (!Number.isNaN(max) && p.preco > max) return false;
    if (stock === 'em_stock' && p.stock <= 0) return false;
    if (stock === 'esgotado' && p.stock > 0) return false;
    const temOpcoes = Array.isArray(p.opcoes) && p.opcoes.length > 0;
    if (tipo === 'configuravel' && !temOpcoes) return false;
    if (tipo === 'simples' && temOpcoes) return false;
    return true;
  });

  if (ord === 'preco_asc') lista.sort((a, b) => a.preco - b.preco);
  else if (ord === 'preco_desc') lista.sort((a, b) => b.preco - a.preco);
  else if (ord === 'nome_asc') lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt'));
  else lista.sort((a, b) => b.id - a.id);

  const total = lista.length;
  const totalPaginas = Math.max(1, Math.ceil(total / POR_PAGINA));
  if (paginaAtual > totalPaginas) paginaAtual = totalPaginas;

  const inicio = (paginaAtual - 1) * POR_PAGINA;
  const paginaItens = lista.slice(inicio, inicio + POR_PAGINA);

  $('#contagem').textContent = `${total} produto(s) encontrado(s)`;

  const grelha = $('#grelhaCatalogo');
  if (!paginaItens.length) {
    grelha.replaceChildren(el('div', { class: 'vazio-box', style: 'grid-column:1 / -1' }, [
      el('h3', { text: 'Nenhum produto encontrado' }),
      el('p', { text: 'Experimente ajustar ou limpar os filtros aplicados.' })
    ]));
  } else {
    grelha.replaceChildren(...paginaItens.map(p => criarCartao(p)));
  }

  const pag = $('#paginacao');
  pag.replaceChildren();
  if (totalPaginas > 1) {
    for (let i = 1; i <= totalPaginas; i++) {
      pag.append(el('button', {
        type: 'button',
        class: i === paginaAtual ? 'ativa' : 'sec',
        text: String(i),
        onclick: () => { paginaAtual = i; aplicarFiltros(false); window.scrollTo({ top: 0, behavior: 'smooth' }); }
      }));
    }
  }
}

// Ler parâmetros iniciais do URL (?q= e ?cat=)
const params = new URLSearchParams(location.search);
if (params.get('q')) $('#fPesquisa').value = params.get('q');
if (params.get('cat')) $('#fCategoria').value = params.get('cat');

['#fPesquisa', '#fMin', '#fMax'].forEach(id => $(id).addEventListener('input', () => aplicarFiltros(true)));
['#fCategoria', '#fMarca', '#fStock', '#fTipo', '#ordenar'].forEach(id => $(id).addEventListener('change', () => aplicarFiltros(true)));

$('#limparFiltros').addEventListener('click', () => {
  $('#fPesquisa').value = '';
  $('#fCategoria').value = '';
  $('#fMarca').value = '';
  $('#fMin').value = '';
  $('#fMax').value = '';
  $('#fStock').value = '';
  $('#fTipo').value = '';
  $('#ordenar').value = 'novidades';
  aplicarFiltros(true);
  toast('Filtros repostos.', 'info');
});

iniciarApp(() => {
  preencherMarcas();
  aplicarFiltros(true);
});
</script>
</body>
</html>
