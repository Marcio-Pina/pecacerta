<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>PeçaCerta — Componentes auto e informáticos</title>
  <link rel="stylesheet" href="ficheiros.css">
</head>
<body>
<?php require __DIR__ . '/topo.php'; ?>

<main>
  <!-- Banner / Slider de produtos em destaque -->
  <section id="carrossel" hidden aria-label="Produtos em destaque">
    <figure>
      <figcaption>
        <span class="etiqueta" id="slideCat"></span>
        <h1 id="slideNome"></h1>
        <p id="slideInfo"></p>
        <strong id="slidePreco"></strong>
        <button type="button" id="slideComprar" class="verde">Ver produto</button>
      </figcaption>
      <div class="slide-foto"><img id="slideImg" alt=""></div>
    </figure>
    <button type="button" id="anterior" aria-label="Anterior">&#10094;</button>
    <button type="button" id="seguinte" aria-label="Seguinte">&#10095;</button>
    <div id="pontos" role="tablist" aria-label="Slides"></div>
  </section>

  <!-- Secção de produtos em destaque -->
  <div class="titulo-sec">
    <h2>Produtos em destaque</h2>
  </div>
  <section id="listaDestaques" class="grelha"></section>

  <!-- Acesso destacado ao catálogo completo -->
  <section class="cta-catalogo" aria-label="Acesso ao catálogo">
    <div>
      <h2>Procura mais componentes?</h2>
      <p>Consulte todos os produtos disponíveis com pesquisa e filtros avançados por categoria, marca e preço.</p>
    </div>
    <a class="btn verde btn-catalogo" href="catalogo.php">Catálogo →</a>
  </section>

  <!-- Histórico de encomendas (utilizador autenticado / administrador) -->
  <section id="secEncomendas" class="caixa" hidden>
    <h2>As minhas encomendas</h2>
    <div id="listaEncomendas"></div>
  </section>

  <!-- Gestão de produtos e utilizadores (apenas administrador) -->
  <form id="formPeca" class="caixa" hidden>
    <h2 id="tituloFormPeca">Adicionar produto</h2>
    <div class="duas">
      <label>Nome <input name="nome" minlength="2" maxlength="100" required></label>
      <label>Marca <input name="marca" minlength="1" maxlength="60" required></label>
    </div>
    <div class="duas">
      <label>Categoria
        <select name="categoria" id="catPeca">
          <option value="carro">Automóvel</option>
          <option value="portatil">Computadores portáteis</option>
          <option value="torre">Computadores torre</option>
        </select>
      </label>
      <label>Preço (€) <input name="preco" type="number" step="0.01" min="0" required></label>
    </div>
    <div class="duas">
      <label>Stock <input name="stock" type="number" min="0" value="1" required></label>
      <label style="display:flex;align-items:center;gap:.5rem;margin-top:1.8rem">
        <input type="checkbox" name="destaque" value="1" style="width:auto;margin:0"> Produto em destaque
      </label>
    </div>
    <label>Descrição <textarea name="descricao" rows="2" maxlength="500"></textarea></label>
    <label id="campoImagem">Imagem (JPG, PNG ou WEBP) <input type="file" name="imagem" accept="image/jpeg,image/png,image/webp" required></label>

    <div style="margin:.8rem 0">
      <strong>Opções configuráveis (opcional)</strong>
      <div id="listaOpcoes" style="margin-top:.5rem"></div>
      <button type="button" id="addOpcao" class="sec">+ Adicionar opção</button>
    </div>

    <div style="display:flex;gap:.6rem;flex-wrap:wrap">
      <button type="submit" id="btnGuardarPeca" class="verde">Guardar produto</button>
      <button type="button" id="cancelarEdicao" class="sec" hidden>Cancelar edição</button>
    </div>
  </form>

  <section id="admin" class="caixa" hidden>
    <h2>Gestão de utilizadores</h2>
    <div id="utilizadores"></div>
  </section>
</main>

<footer>© <?= date('Y') ?> PeçaCerta — Componentes automóveis e informáticos</footer>

<script src="app.js"></script>
<script>
let SLIDES = [];
let idxSlide = 0;
let timerSlide = null;
let idEdicao = 0;

function mostrarSlide(i) {
  if (!SLIDES.length) return;
  idxSlide = (i + SLIDES.length) % SLIDES.length;
  const p = SLIDES[idxSlide];
  $('#slideCat').textContent = NOMES_CAT[p.categoria] || p.categoria;
  $('#slideNome').textContent = p.nome;
  $('#slideInfo').textContent = `${p.marca} · ${p.stock > 0 ? p.stock + ' em stock' : 'Esgotado'}`;
  $('#slidePreco').textContent = euros(p.preco);
  $('#slideImg').src = `api.php?acao=ver&id=${p.id}`;
  $('#slideImg').alt = p.nome;
  $('#slideComprar').onclick = () => abrirDetalhes(p);
  $('#pontos').querySelectorAll('button').forEach((b, k) => b.classList.toggle('ativo', k === idxSlide));
}

function montarCarrossel() {
  SLIDES = PECAS.filter(p => p.destaque);
  if (!SLIDES.length) SLIDES = PECAS.slice(0, 3);
  const box = $('#carrossel');
  box.hidden = !SLIDES.length;
  clearInterval(timerSlide);
  if (!SLIDES.length) return;

  const pontos = $('#pontos');
  pontos.replaceChildren(...SLIDES.map((_, i) =>
    el('button', { type: 'button', 'aria-label': `Slide ${i + 1}`, onclick: () => mostrarSlide(i) })
  ));
  $('#anterior').onclick = () => mostrarSlide(idxSlide - 1);
  $('#seguinte').onclick = () => mostrarSlide(idxSlide + 1);
  mostrarSlide(0);
  if (SLIDES.length > 1) timerSlide = setInterval(() => mostrarSlide(idxSlide + 1), 5000);
}

function linhaOpcao(op = { nome: '', unidade: '', valores: [] }) {
  const linha = el('div', { class: 'opcao' }, [
    el('input', { placeholder: 'Nome (ex.: Capacidade)', value: op.nome || '', maxlength: '40' }),
    el('input', { placeholder: 'Unidade (ex.: GB)', value: op.unidade || '', maxlength: '10' }),
    el('input', { placeholder: 'Valores por vírgula (ex.: 16, 32)', value: (op.valores || []).join(', ') }),
    el('button', { type: 'button', class: 'perigo', text: '✕', onclick: () => linha.remove() })
  ]);
  $('#listaOpcoes').append(linha);
}

function iniciarEdicao(p) {
  idEdicao = p.id;
  const f = $('#formPeca');
  f.nome.value = p.nome;
  f.marca.value = p.marca;
  f.categoria.value = p.categoria;
  f.preco.value = p.preco;
  f.stock.value = p.stock;
  f.destaque.checked = Boolean(p.destaque);
  f.descricao.value = p.descricao || '';
  $('#campoImagem').hidden = true;
  f.imagem.required = false;
  $('#listaOpcoes').replaceChildren();
  (p.opcoes || []).forEach(linhaOpcao);
  $('#tituloFormPeca').textContent = `Editar produto: ${p.nome}`;
  $('#btnGuardarPeca').textContent = 'Guardar alterações';
  $('#cancelarEdicao').hidden = false;
  f.scrollIntoView({ behavior: 'smooth' });
}

function limparEdicao() {
  idEdicao = 0;
  const f = $('#formPeca');
  f.reset();
  $('#campoImagem').hidden = false;
  f.imagem.required = true;
  $('#listaOpcoes').replaceChildren();
  $('#tituloFormPeca').textContent = 'Adicionar produto';
  $('#btnGuardarPeca').textContent = 'Guardar produto';
  $('#cancelarEdicao').hidden = true;
}

async function apagarPeca(p) {
  try {
    const r = await api(`apagar&id=${p.id}`, new FormData());
    toast(r.ok, 'sucesso');
    await atualizarTudo();
  } catch (err) {
    toast(err.message, 'erro');
  }
}

async function carregarEncomendas() {
  const sec = $('#secEncomendas');
  if (!UTILIZADOR) { sec.hidden = true; return; }
  sec.hidden = false;
  try {
    const r = await api('encomendas');
    const lista = $('#listaEncomendas');
    if (!r.encomendas.length) {
      lista.replaceChildren(el('p', { text: 'Ainda não existem encomendas registadas.' }));
      return;
    }
    const admin = UTILIZADOR.perfil === 'admin';
    lista.replaceChildren(...r.encomendas.map(e => {
      const box = el('div', { class: 'utilizador' }, [
        el('div', { style: 'display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem' }, [
          el('strong', { text: `${e.referencia || '#' + e.id} — ${e.peca_nome} (${e.quantidade}x)` }),
          el('span', { class: 'etiqueta', text: e.estado.toUpperCase() })
        ]),
        el('small', { text: `Total: ${euros(e.total)} · Pagamento: ${e.pagamento} · Entrega: ${e.metodo_entrega || 'standard'}` })
      ]);
      if (e.estado === 'pendente' && e.pagamento !== 'cobranca') {
        box.append(' ', el('button', {
          type: 'button', class: 'verde', style: 'margin-top:.5rem;padding:.35rem .7rem;font-size:.82rem',
          text: 'Simular pagamento',
          onclick: async () => {
            try { const res = await api(`pagar&id=${e.id}`, new FormData()); toast(res.ok, 'sucesso'); carregarEncomendas(); }
            catch (err) { toast(err.message, 'erro'); }
          }
        }));
      }
      if (admin && !['entregue', 'cancelada'].includes(e.estado)) {
        const acoes = el('div', { style: 'display:flex;gap:.4rem;margin-top:.5rem;flex-wrap:wrap' });
        for (const st of ['enviada', 'entregue', 'cancelada']) {
          acoes.append(el('button', {
            type: 'button', class: st === 'cancelada' ? 'perigo' : 'sec',
            style: 'padding:.35rem .7rem;font-size:.8rem', text: `Marcar ${st}`,
            onclick: async () => {
              const fd = new FormData();
              fd.append('estado', st);
              try { const res = await api(`estado_encomenda&id=${e.id}`, fd); toast(res.ok, 'sucesso'); await atualizarTudo(); }
              catch (err) { toast(err.message, 'erro'); }
            }
          }));
        }
        box.append(acoes);
      }
      return box;
    }));
  } catch (err) {
    toast(err.message, 'erro');
  }
}

async function carregarUtilizadores() {
  const sec = $('#admin');
  const form = $('#formPeca');
  const isAdmin = UTILIZADOR && UTILIZADOR.perfil === 'admin';
  sec.hidden = !isAdmin;
  form.hidden = !isAdmin;
  if (!isAdmin) return;

  try {
    const r = await api('utilizadores');
    $('#utilizadores').replaceChildren(...r.utilizadores.map(u => {
      const linha = el('div', { class: 'utilizador', style: 'display:flex;justify-content:space-between;align-items:center;gap:.8rem;flex-wrap:wrap' }, [
        el('div', {}, [el('strong', { text: u.nome }), el('br'), el('small', { text: `${u.email} · ${u.perfil}` })])
      ]);
      if (u.id !== UTILIZADOR.id) {
        const novoPerfil = u.perfil === 'admin' ? 'utilizador' : 'admin';
        linha.append(el('div', { style: 'display:flex;gap:.4rem' }, [
          el('button', {
            type: 'button', class: 'sec', text: `Tornar ${novoPerfil}`,
            onclick: async () => {
              const fd = new FormData(); fd.append('perfil', novoPerfil);
              try { const res = await api(`perfil&id=${u.id}`, fd); toast(res.ok, 'sucesso'); carregarUtilizadores(); }
              catch (err) { toast(err.message, 'erro'); }
            }
          }),
          el('button', {
            type: 'button', class: 'perigo', text: 'Apagar',
            onclick: async () => {
              try { const res = await api(`apagar_utilizador&id=${u.id}`, new FormData()); toast(res.ok, 'sucesso'); carregarUtilizadores(); }
              catch (err) { toast(err.message, 'erro'); }
            }
          })
        ]));
      }
      return linha;
    }));
  } catch (err) {
    toast(err.message, 'erro');
  }
}

function desenharHomepage() {
  const admin = Boolean(UTILIZADOR && UTILIZADOR.perfil === 'admin');
  const ops = { admin, onEditar: iniciarEdicao, onApagar: apagarPeca };
  montarCarrossel();

  const destaques = PECAS.filter(p => p.destaque);
  const mostrarDestaques = (destaques.length ? destaques : PECAS).slice(0, 3);
  $('#listaDestaques').replaceChildren(
    ...(mostrarDestaques.length ? mostrarDestaques.map(p => criarCartao(p, ops)) : [el('p', { text: 'Sem produtos em destaque de momento.' })])
  );

  carregarEncomendas();
  carregarUtilizadores();
}

async function atualizarTudo() {
  const res = await api('listar');
  PECAS = res.pecas || [];
  reconciliarCarrinho();
  desenharHomepage();
}

$('#addOpcao').addEventListener('click', () => linhaOpcao());
$('#cancelarEdicao').addEventListener('click', limparEdicao);

$('#formPeca').addEventListener('submit', async e => {
  e.preventDefault();
  const opcoes = [];
  for (const row of $('#listaOpcoes').querySelectorAll('.opcao')) {
    const inputs = row.querySelectorAll('input');
    const nome = inputs[0].value.trim();
    const unidade = inputs[1].value.trim();
    const valores = inputs[2].value.split(',').map(v => v.trim()).filter(Boolean);
    if (nome && valores.length) opcoes.push({ nome, unidade, valores });
  }
  const fd = new FormData(e.target);
  fd.set('opcoes', JSON.stringify(opcoes));
  try {
    const r = await api(idEdicao ? `editar&id=${idEdicao}` : 'criar', fd);
    toast(r.ok, 'sucesso');
    limparEdicao();
    await atualizarTudo();
  } catch (err) {
    toast(err.message, 'erro');
  }
});

iniciarApp(desenharHomepage);
</script>
</body>
</html>
