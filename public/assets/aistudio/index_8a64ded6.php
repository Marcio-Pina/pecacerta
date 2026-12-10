<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#0E1B2B">
  <title>Peça Certa | Componentes auto e informáticos</title>
  <link rel="stylesheet" href="ficheiros.css">
</head>
<body>
<header id="cabecalho">
  <div class="topo">
    <a class="marca" href="./" aria-label="PeçaCerta, página inicial">
      <span class="logo"><i aria-hidden="true"></i>Peça<b>Certa</b></span>
      <span class="sub">Componentes auto e informáticos</span>
    </a>
    <div class="busca" role="search">
      <input type="search" id="pesquisa" placeholder="O que procura? Nome, marca ou modelo" aria-label="Pesquisar produtos" autocomplete="off">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
    </div>
    <div class="acoes">
      <button type="button" id="entrar" class="ghost" aria-label="Entrar ou registar">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>
        <span class="txt">Entrar / Registar</span>
      </button>
      <div id="sessao" hidden>
        <span id="quem"></span>
        <button type="button" id="irGestao" class="ghost" hidden>Gerir produtos</button>
        <button type="button" id="sair" class="ghost">Sair</button>
      </div>
      <button type="button" id="abrirCarrinho" class="ghost" aria-label="Abrir o carrinho">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12.5a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L21 7H6"/></svg>
        <span class="txt">Carrinho</span> <span id="contador" hidden>0</span>
      </button>
    </div>
  </div>
  <nav id="categorias" aria-label="Categorias de produtos">
    <button type="button" class="pilula ativa" data-cat="" aria-pressed="true">Todos os produtos</button>
    <button type="button" class="pilula" data-cat="carro" aria-pressed="false">Automóvel</button>
    <button type="button" class="pilula" data-cat="portatil" aria-pressed="false">Computadores portáteis</button>
    <button type="button" class="pilula" data-cat="torre" aria-pressed="false">Computadores torre</button>
  </nav>
</header>

<main>
  <h1 class="sr-only">PeçaCerta: peças para automóveis, portáteis e torres</h1>
  <p id="aviso" role="status"></p>

  <section id="carrossel" aria-roledescription="carrossel" aria-label="Produtos em destaque" hidden>
    <figure>
      <figcaption>
        <span class="etiqueta">Em destaque</span>
        <h2 id="slideNome"></h2>
        <p id="slideInfo"></p>
        <strong id="slidePreco"></strong>
        <button type="button" id="slideAdd" class="verde">Adicionar ao carrinho</button>
      </figcaption>
      <div class="slide-foto"><img id="slideImg" alt=""></div>
    </figure>
    <button type="button" id="anterior" aria-label="Produto anterior">&#10094;</button>
    <button type="button" id="seguinte" aria-label="Produto seguinte">&#10095;</button>
    <div id="pontos"></div>
  </section>

  <section id="catalogo" aria-labelledby="tituloCatalogo">
    <div class="titulo-sec"><h2 id="tituloCatalogo">Produtos em destaque</h2><span id="contagem"></span></div>
    <div id="galeria" class="grelha"></div>
  </section>

  <section id="secEncomendas" class="caixa" hidden>
    <h2>As minhas encomendas</h2>
    <p><small>Pagamentos em modo de demonstração: nenhum valor é cobrado.</small></p>
    <div id="encomendas"></div>
  </section>

  <form class="caixa" id="formPeca" data-acao="criar" hidden>
    <h2 id="tituloForm">Adicionar peça</h2>
    <input type="hidden" name="id">
    <label>Nome <input name="nome" minlength="2" maxlength="100" required></label>
    <label>Categoria <select name="categoria" required>
      <option value="carro">Carro</option><option value="portatil">Computador portátil</option><option value="torre">Computador torre</option>
    </select></label>
    <label>Marca <input name="marca" maxlength="60" required></label>
    <label>Descrição e compatibilidade <textarea name="descricao" maxlength="500"></textarea></label>
    <label>Preço (€) <input type="number" name="preco" min="0" max="9999999" step="0.01" required></label>
    <label>Stock <input type="number" name="stock" min="0" max="999999" step="1" required></label>
    <fieldset>
      <legend>Características disponíveis para o cliente escolher</legend>
      <p class="ajuda">Indique cada característica e os valores disponíveis, separados por vírgula. Exemplo: <strong>Capacidade</strong> · <strong>GB</strong> · <strong>8, 16, 32, 64, 128</strong>. Pode partir de um modelo e ajustá-lo.</p>
      <label>Modelo pré-definido <select id="modelo">
        <option value="">Escolher um modelo...</option>
        <option value="ram">Memória RAM</option><option value="portatil">Computador portátil</option>
        <option value="torre">Computador torre</option><option value="carro">Peça de automóvel</option>
      </select></label>
      <div id="opcoesEditor"></div>
      <button type="button" id="maisOpcao">+ Adicionar característica</button>
      <input type="hidden" name="opcoes" value="[]">
    </fieldset>
    <label id="campoImagem">Imagem JPG, PNG ou WEBP (máx. 5 MB)
      <input type="file" name="imagem" accept="image/jpeg,image/png,image/webp" required></label>
    <button>Guardar</button>
    <button type="button" id="cancelar" class="sec" hidden>Cancelar</button>
  </form>

  <section id="admin" class="caixa" hidden>
    <h2>Gestão de utilizadores</h2>
    <div id="utilizadores"></div>
  </section>
</main>
<footer>&copy; <?= date('Y') ?> PeçaCerta · Componentes para automóveis, portáteis e torres</footer>

<!-- Janela flutuante: entrar / criar conta -->
<div class="sobreposicao" id="janelaConta" hidden>
  <div class="janela estreita" role="dialog" aria-modal="true" aria-labelledby="tituloConta" tabindex="-1">
    <div class="janela-topo">
      <h2 id="tituloConta">Entrar na sua conta</h2>
      <button type="button" id="fecharConta" class="icone" aria-label="Fechar">&#10005;</button>
    </div>
    <div class="separadores" role="tablist">
      <button type="button" role="tab" id="sepEntrar" aria-selected="true">Entrar</button>
      <button type="button" role="tab" id="sepRegistar" aria-selected="false">Criar conta</button>
    </div>
    <p id="msgConta" role="alert" hidden></p>
    <form id="formLogin" data-acao="login">
      <label>Email <input type="email" name="email" autocomplete="email" required></label>
      <label>Password <input type="password" name="password" minlength="8" maxlength="72" autocomplete="current-password" required></label>
      <button class="largo">Entrar</button>
    </form>
    <form id="formRegisto" data-acao="registar" hidden>
      <label>Nome <input name="nome" minlength="2" maxlength="80" autocomplete="name" required></label>
      <label>Email <input type="email" name="email" autocomplete="email" required></label>
      <label>Password (mínimo 8 caracteres) <input type="password" name="password" minlength="8" maxlength="72" autocomplete="new-password" required></label>
      <button class="largo">Criar conta</button>
    </form>
  </div>
</div>

<!-- Janela flutuante: carrinho em 3 passos -->
<div class="sobreposicao" id="carrinho" hidden>
  <div class="janela" role="dialog" aria-modal="true" aria-labelledby="tituloCarrinho" tabindex="-1">
    <div class="janela-topo">
      <h2 id="tituloCarrinho">O seu carrinho</h2>
      <button type="button" id="fecharCarrinho" class="icone" aria-label="Fechar o carrinho">&#10005;</button>
    </div>
    <ol id="passos" aria-label="Passos da encomenda"><li>Características</li><li>Morada</li><li>Pagamento</li></ol>
    <p id="erroCarrinho" role="alert" hidden></p>

    <form class="passo" id="passo1">
      <div id="vazio" hidden><p>O seu carrinho está vazio.</p><button type="button" class="fechar-carrinho">Ver o catálogo</button></div>
      <div id="itens"></div>
      <div class="rodape" id="rodape1"><strong id="totalCarrinho"></strong><button>Continuar para a morada</button></div>
    </form>

    <form class="passo" id="passo2" hidden>
      <h3>Morada de entrega</h3>
      <label>Nome do destinatário <input name="destinatario" minlength="2" maxlength="80" autocomplete="name" required></label>
      <label>Telefone <input name="telefone" inputmode="numeric" pattern="[29][0-9]{8}" maxlength="9" autocomplete="tel-national" title="9 dígitos, a começar por 2 ou 9" required></label>
      <label>Rua <input name="rua" minlength="3" maxlength="120" autocomplete="address-line1" required></label>
      <div class="duas">
        <label>Número do prédio <input name="numero" maxlength="10" required></label>
        <label>Andar / porta (opcional) <input name="andar" maxlength="20"></label>
      </div>
      <div class="duas">
        <label>Código postal <input name="codigo_postal" placeholder="1000-001" pattern="[0-9]{4}-[0-9]{3}" maxlength="8" autocomplete="postal-code" title="Formato 1000-001" required></label>
        <label>Localidade <input name="localidade" minlength="2" maxlength="60" autocomplete="address-level2" required></label>
      </div>
      <div class="rodape"><button type="button" class="sec voltar">Voltar</button><button>Continuar para o pagamento</button></div>
    </form>

    <form class="passo" id="passo3" hidden>
      <h3>Resumo da encomenda</h3>
      <div id="resumo" class="resumo"></div>
      <h3>Forma de pagamento <small>(simulação)</small></h3>
      <div class="metodos">
        <label class="metodo sel"><input type="radio" name="pagamento" value="mbway" checked><span><strong>MB WAY</strong><small>Pedido de pagamento no telemóvel</small></span></label>
        <label class="metodo"><input type="radio" name="pagamento" value="multibanco"><span><strong>Multibanco</strong><small>Pagamento por referência</small></span></label>
        <label class="metodo"><input type="radio" name="pagamento" value="cobranca"><span><strong>À cobrança</strong><small>Paga ao receber a encomenda</small></span></label>
      </div>
      <p id="notaPagamento" class="ajuda"></p>
      <div class="rodape"><button type="button" class="sec voltar">Voltar</button><button id="pagar" class="verde">Pagar</button></div>
    </form>

    <div class="passo" id="passo4" hidden>
      <div class="ok-icone" aria-hidden="true">&#10003;</div>
      <h3 id="tituloOk" tabindex="-1"></h3>
      <p id="textoOk" class="ajuda"></p>
      <div id="listaOk" class="resumo"></div>
      <p><strong id="entregaOk"></strong></p>
      <div class="rodape"><button type="button" class="sec" id="verEncomendas">Ver as minhas encomendas</button><button type="button" class="fechar-carrinho">Continuar a comprar</button></div>
    </div>
  </div>
</div>

<script>
const $ = s => document.querySelector(s);
let csrf = '', eu = null, pecas = [];
const CATEGORIAS = { carro: 'Carro', portatil: 'Computador portátil', torre: 'Computador torre' };
const TITULOS = { carro: 'Automóvel', portatil: 'Computadores portáteis', torre: 'Computadores torre' };

async function api(acao, dados) {
  const op = dados ? { method: 'POST', body: dados, headers: { 'X-CSRF-Token': csrf } } : {};
  const r = await fetch('api.php?acao=' + acao, op);
  const j = await r.json().catch(() => ({ erro: 'Resposta inválida do servidor.' }));
  if (!r.ok || j.erro) throw new Error(j.erro || 'Erro.');
  return j;
}
function avisar(msg, mau) { $('#aviso').textContent = msg; $('#aviso').className = mau ? 'mau' : 'bom'; }
function avisarConta(msg, mau) { const e = $('#msgConta'); e.textContent = msg; e.className = mau ? 'mau' : 'bom'; e.hidden = !msg; }

// textContent evita XSS: o texto do utilizador nunca é interpretado como HTML
function el(tag, props = {}, ...filhos) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...filhos);
  return e;
}
function dadosDe(obj) { const f = new FormData(); for (const k in obj) f.append(k, obj[k]); return f; }

async function executar(fn, onde = avisar) { try { await fn(); } catch (e) { onde(e.message, true); } }

// ---------- Janelas flutuantes (conta e carrinho) ----------
let focoAnterior = null, aposLogin = null;
const abertas = () => [...document.querySelectorAll('.sobreposicao')].filter(x => !x.hidden);
function atualizarBloqueio() { document.body.classList.toggle('sem-scroll', abertas().length > 0); }
function abrirSobreposicao(id) {
  if (!abertas().length) focoAnterior = document.activeElement;
  $(id).hidden = false; atualizarBloqueio();
}
function fecharSobreposicao(id) {
  if ($(id).hidden) return;
  $(id).hidden = true; atualizarBloqueio();
  if (!abertas().length) focoAnterior?.focus?.({ preventScroll: true });
}
const fecharCarrinho = () => fecharSobreposicao('#carrinho');
function fecharConta() { aposLogin = null; fecharSobreposicao('#janelaConta'); }
function mostrarSeparador(qual) {
  const login = qual === 'login';
  $('#formLogin').hidden = !login; $('#formRegisto').hidden = login;
  $('#sepEntrar').setAttribute('aria-selected', login); $('#sepRegistar').setAttribute('aria-selected', !login);
  $('#tituloConta').textContent = login ? 'Entrar na sua conta' : 'Criar uma conta';
  avisarConta('');
  $(login ? '#formLogin' : '#formRegisto').querySelector('input')?.focus({ preventScroll: true });
}
function abrirConta(qual = 'login', aviso = '', depois = null) {
  aposLogin = depois;
  abrirSobreposicao('#janelaConta'); mostrarSeparador(qual);
  if (aviso) avisarConta(aviso);
}

function limparForm() {
  const f = $('#formPeca');
  f.reset(); f.elements.id.value = ''; f.dataset.acao = 'criar';
  $('#tituloForm').textContent = 'Adicionar peça';
  $('#campoImagem').hidden = false; f.elements.imagem.required = true;
  $('#cancelar').hidden = true;
  carregarEditor([]);
}
function editar(p) {
  const f = $('#formPeca');
  limparForm(); f.dataset.acao = 'editar';
  for (const k of ['id', 'nome', 'categoria', 'marca', 'descricao', 'preco', 'stock']) f.elements[k].value = p[k];
  carregarEditor(opcoesDe(p));
  $('#tituloForm').textContent = 'Editar peça';
  $('#campoImagem').hidden = true; f.elements.imagem.required = false;
  $('#cancelar').hidden = false; f.scrollIntoView({ behavior: 'smooth' });
}
function cartao(p) {
  const c = el('article', { className: 'cartao' },
    el('div', { className: 'foto' }, el('img', { src: 'api.php?acao=ver&id=' + p.id, alt: p.nome, loading: 'lazy' })),
    el('small', { textContent: `${CATEGORIAS[p.categoria]} · ${p.marca}` }),
    el('h3', { textContent: p.nome }),
    el('p', { textContent: p.descricao }),
    opcoesDe(p).length ? el('p', { className: 'conf', textContent: 'Configurável: ' + opcoesDe(p).map(o => o.nome).join(' · ') }) : '',
    el('strong', { textContent: euros(p.preco) }),
    el('p', { className: p.stock > 0 ? 'stock' : 'stock esgotado', textContent: p.stock > 0 ? `Em stock: ${p.stock}` : 'Esgotado' }));
  if (p.stock > 0) c.append(el('button', { textContent: 'Adicionar ao carrinho', onclick: () => adicionar(p) }));
  if (eu?.perfil === 'admin') {
    c.append(el('div', { className: 'admin-botoes' },
      el('button', { textContent: 'Editar', className: 'sec', onclick: () => editar(p) }),
      el('button', { textContent: 'Apagar', className: 'perigo', onclick: () => confirm('Apagar peça?') &&
        executar(async () => { await api('apagar', dadosDe({ id: p.id })); limparForm(); await atualizar(); }) })));
  }
  return c;
}
function opcoesDe(p) { return Array.isArray(p.opcoes) ? p.opcoes : []; }
const MODELOS = {
  ram: [['Capacidade', 'GB', '8, 16, 24, 32, 48, 64, 96, 128'], ['Densidade', 'Gbit', '8, 16'], ['Velocidade', 'MT/s', '4800, 5200, 5600, 6000, 6400, 7200']],
  portatil: [['Processador', '', 'Intel Core i5, Intel Core i7, AMD Ryzen 5, AMD Ryzen 7'], ['Memória RAM', 'GB', '8, 16, 32, 64'],
    ['Armazenamento SSD', 'GB', '256, 512, 1024, 2048'], ['Ecrã', 'polegadas', '13.3, 14, 15.6, 17.3'], ['Velocidade da RAM', 'MT/s', '3200, 4800, 5600']],
  torre: [['Processador', '', 'Intel Core i5, Intel Core i7, AMD Ryzen 5, AMD Ryzen 7'], ['Memória RAM', 'GB', '16, 32, 64, 128'], ['Velocidade da RAM', 'MT/s', '3200, 4800, 5600, 6000'],
    ['Armazenamento SSD', 'GB', '512, 1024, 2048, 4096'], ['Placa gráfica', '', 'Integrada, GeForce RTX 4060, GeForce RTX 4070, Radeon RX 7700']],
  carro: [['Posição', '', 'Dianteira, Traseira'], ['Estado', '', 'Nova, Recondicionada'], ['Garantia', 'meses', '12, 24, 36']],
};
function linhaOpcao(nome = '', unidade = '', valores = '') {
  const campo = (cls, ph, v, max) => el('input', { className: cls, placeholder: ph, value: v, maxLength: max, ariaLabel: ph });
  return el('div', { className: 'opcao' },
    campo('o-nome', 'Característica (ex.: Capacidade)', nome, 40), campo('o-un', 'Unidade', unidade, 10),
    campo('o-val', 'Valores separados por vírgula', valores, 400),
    el('button', { type: 'button', className: 'perigo', textContent: 'Remover', onclick: ev => ev.currentTarget.parentNode.remove() }));
}
function carregarEditor(lista) {
  $('#opcoesEditor').replaceChildren(...lista.map(o => Array.isArray(o)
    ? linhaOpcao(...o) : linhaOpcao(o.nome, o.unidade, Array.isArray(o.valores) ? o.valores.join(', ') : o.valores)));
}
function lerEditor() {
  const lista = [...document.querySelectorAll('#opcoesEditor .opcao')].map(r => ({
    nome: r.querySelector('.o-nome').value.trim(), unidade: r.querySelector('.o-un').value.trim(),
    valores: r.querySelector('.o-val').value.split(',').map(v => v.trim()).filter(Boolean) }));
  for (const o of lista) if (!o.nome || !o.valores.length) throw new Error('Preencha o nome e pelo menos um valor em cada característica (ou remova a linha).');
  return lista;
}
const euros = v => Number(v).toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' });

// ---------- Carrinho em 3 passos: características, morada e pagamento ----------
// Os visitantes também têm carrinho; ao iniciar sessão junta-se ao da conta.
let carrinho = [], donoCarrinho = null, passo = 1, morada = {};
const achar = id => pecas.find(p => p.id == id);
const centimos = i => Math.round(achar(i.id).preco * 100) * i.quantidade;
const totalCents = () => carrinho.reduce((s, i) => s + centimos(i), 0);
const eurosCent = c => euros(c / 100);
const chaveCarrinho = () => 'pecacerta_carrinho_' + (eu ? eu.id : 'visitante');
function gravarCarrinho() { try { localStorage.setItem(chaveCarrinho(), JSON.stringify(carrinho)); } catch {} }
function carregarCarrinho() {
  try { const l = JSON.parse(localStorage.getItem(chaveCarrinho()) || '[]'); return Array.isArray(l) ? l : []; } catch { return []; }
}
function atualizarContador(salto = true) {
  const n = carrinho.reduce((s, i) => s + i.quantidade, 0), c = $('#contador');
  c.textContent = n; c.hidden = !n;
  if (salto) { c.classList.remove('salto'); void c.offsetWidth; c.classList.add('salto'); }
}
// Ajusta o carrinho ao catálogo atual (produtos apagados, stock e características alterados)
function reconciliar() {
  const dono = eu ? eu.id : 'v';
  if (donoCarrinho !== dono) {
    const doVisitante = donoCarrinho === 'v' ? carrinho : [];
    carrinho = [...carregarCarrinho(), ...doVisitante];
    if (doVisitante.length) { try { localStorage.removeItem('pecacerta_carrinho_visitante'); } catch {} }
    donoCarrinho = dono;
  }
  const lista = carrinho.filter(i => i && achar(i.id) && achar(i.id).stock > 0).map(i => {
    const p = achar(i.id), esc = {};
    for (const o of opcoesDe(p)) if (i.escolhas && o.valores.includes(i.escolhas[o.nome])) esc[o.nome] = i.escolhas[o.nome];
    return { id: p.id, quantidade: Math.max(1, Math.min(parseInt(i.quantidade, 10) || 1, p.stock, 100)), escolhas: esc };
  });
  carrinho = [];
  for (const i of lista) {   // sem características, o mesmo produto soma quantidade
    const p = achar(i.id), alvo = !opcoesDe(p).length && carrinho.find(x => x.id == i.id);
    if (alvo) alvo.quantidade = Math.min(alvo.quantidade + i.quantidade, p.stock, 100); else carrinho.push(i);
  }
  gravarCarrinho(); atualizarContador(false);
}
function adicionar(p) {
  // Sem características, o mesmo produto soma quantidade; com características cada linha é uma configuração própria
  const linha = !opcoesDe(p).length && carrinho.find(i => i.id == p.id);
  if (linha) linha.quantidade = Math.min(linha.quantidade + 1, p.stock, 100);
  else carrinho.push({ id: p.id, quantidade: 1, escolhas: {} });
  gravarCarrinho(); atualizarContador(); abrirCarrinho(1);
}
function erroCarrinho(msg) { const e = $('#erroCarrinho'); e.textContent = msg; e.hidden = !msg; }
function abrirCarrinho(n = 1) {
  abrirSobreposicao('#carrinho');
  irPara(carrinho.length ? n : 1);
}
function irPara(n) {
  passo = n;
  for (let k = 1; k <= 4; k++) $('#passo' + k).hidden = k !== n;
  document.querySelectorAll('#passos li').forEach((li, k) => {
    li.className = k + 1 < n ? 'feito' : k + 1 === n ? 'ativo' : '';
    if (k + 1 === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
  });
  $('#passos').hidden = n === 4;
  $('#tituloCarrinho').textContent = n === 4 ? 'Encomenda concluída' : 'O seu carrinho';
  erroCarrinho('');
  if (n === 1) renderItens();
  if (n === 2) preencherMorada();
  if (n === 3) renderResumo();
  $('#carrinho .janela').scrollTop = 0;
  const alvo = n === 4 ? $('#tituloOk') : $('#passo' + n).querySelector('input:not([type=hidden]), select, button');
  alvo?.focus({ preventScroll: true });
}
function renderItens() {
  const vazio = !carrinho.length;
  $('#vazio').hidden = !vazio; $('#itens').hidden = vazio; $('#rodape1').hidden = vazio;
  const pintarTotal = () => { $('#totalCarrinho').textContent = 'Total: ' + eurosCent(totalCents()); };
  $('#itens').replaceChildren(...carrinho.map(i => {
    const p = achar(i.id), ops = opcoesDe(p);
    const sub = el('strong', { className: 'sub' });
    const pintar = () => { sub.textContent = eurosCent(centimos(i)); pintarTotal(); };
    const qtd = el('input', { type: 'number', className: 'qtd', min: 1, max: Math.min(p.stock, 100), step: 1, value: i.quantidade, required: true, ariaLabel: 'Quantidade' });
    qtd.oninput = () => {
      const v = parseInt(qtd.value, 10);
      if (v >= 1 && v <= Number(qtd.max)) { i.quantidade = v; gravarCarrinho(); atualizarContador(); pintar(); }
    };
    const escolhas = ops.length ? el('div', { className: 'escolhas' }, ...ops.map(o => {
      const s = el('select', { required: true, ariaLabel: o.nome },
        el('option', { value: '', textContent: 'Selecione...', disabled: true, selected: !i.escolhas[o.nome] }),
        ...o.valores.map(v => el('option', { value: v, textContent: o.unidade ? `${v} ${o.unidade}` : v, selected: i.escolhas[o.nome] === v })));
      s.onchange = () => { i.escolhas[o.nome] = s.value; gravarCarrinho(); };
      return el('label', {}, o.nome, s);
    })) : '';
    pintar();
    return el('div', { className: 'item' },
      el('img', { src: 'api.php?acao=ver&id=' + p.id, alt: p.nome }),
      el('div', { className: 'info' }, el('h3', { textContent: p.nome }),
        el('small', { textContent: `${euros(p.preco)} cada · stock ${p.stock}` }), escolhas),
      el('div', { className: 'lado' }, qtd, sub,
        el('button', { type: 'button', className: 'remover', textContent: 'Remover', onclick: () => {
          carrinho.splice(carrinho.indexOf(i), 1); gravarCarrinho(); atualizarContador(); renderItens(); } })));
  }));
  pintarTotal();
}
function preencherMorada() {
  const f = $('#passo2');
  for (const k of ['destinatario', 'telefone', 'rua', 'numero', 'andar', 'codigo_postal', 'localidade']) f.elements[k].value = morada[k] || '';
}
const NOTAS = {
  mbway: 'Será enviado um pedido de pagamento MB WAY (simulado) para o telefone da entrega.',
  multibanco: 'Será gerada uma referência Multibanco (simulada) e a encomenda fica paga.',
  cobranca: 'Paga o valor total ao receber a encomenda.',
};
const metodoAtual = () => $('#passo3').elements.pagamento.value;
function atualizarMetodo() {
  const m = metodoAtual();
  document.querySelectorAll('.metodo').forEach(l => l.classList.toggle('sel', l.querySelector('input').checked));
  $('#notaPagamento').textContent = NOTAS[m] + ' Nenhum valor é cobrado: modo de demonstração.';
  $('#pagar').textContent = m === 'cobranca' ? `Confirmar encomenda · ${eurosCent(totalCents())}` : `Pagar ${eurosCent(totalCents())}`;
}
function renderResumo() {
  const linhas = carrinho.map(i => {
    const p = achar(i.id);
    const cfg = opcoesDe(p).map(o => `${o.nome}: ${i.escolhas[o.nome]}${o.unidade ? ' ' + o.unidade : ''}`).join(' · ');
    return el('div', { className: 'rl' }, el('span', {}, `${i.quantidade} × ${p.nome}`, cfg ? el('small', { textContent: cfg }) : ''),
      el('strong', { textContent: eurosCent(centimos(i)) }));
  });
  const dias = (morada.codigo_postal || '')[0] === '9' ? 7 : 3;
  $('#resumo').replaceChildren(...linhas, el('hr'),
    el('p', { className: 'morada', textContent: `${morada.destinatario} · ${morada.rua}, n.º ${morada.numero}${morada.andar ? ', ' + morada.andar : ''} · ${morada.codigo_postal} ${morada.localidade} · Tel. ${morada.telefone}` }),
    el('p', { className: 'morada', textContent: `Entrega estimada: até ${dias} dias.` }),
    el('div', { className: 'rl total' }, el('span', { textContent: 'Total' }), el('strong', { textContent: eurosCent(totalCents()) })));
  atualizarMetodo();
}
function mostrarConfirmacao(r) {
  const paga = r.estado === 'paga';
  $('#tituloOk').textContent = paga ? 'Pagamento simulado com sucesso' : 'Encomenda confirmada';
  $('#textoOk').textContent = paga ? 'Nenhum valor foi cobrado: o site está em modo de demonstração.' : 'Pague o valor total ao receber a encomenda.';
  $('#listaOk').replaceChildren(
    ...r.encomendas.map(e => el('div', { className: 'rl' }, el('span', { textContent: `#${e.id} · ${e.quantidade} × ${e.peca_nome}` }), el('strong', { textContent: euros(e.total) }))),
    el('div', { className: 'rl total' }, el('span', { textContent: 'Total' }), el('strong', { textContent: euros(r.total) })));
  $('#entregaOk').textContent = tempoRestante({ estado: r.estado, entrega_prevista: r.entrega_prevista });
  irPara(4);
}
async function executarCarrinho(fn, depois) {
  try { await fn(); } catch (e) {
    erroCarrinho(e.message);
    if (/stock/i.test(e.message)) { try { await atualizar(); } catch {} irPara(1); erroCarrinho(e.message); }
  } finally { depois?.(); }
}
$('#abrirCarrinho').onclick = () => abrirCarrinho(1);
$('#fecharCarrinho').onclick = fecharCarrinho;
$('#entrar').onclick = () => abrirConta('login');
$('#fecharConta').onclick = fecharConta;
$('#sepEntrar').onclick = () => mostrarSeparador('login');
$('#sepRegistar').onclick = () => mostrarSeparador('registar');
document.querySelectorAll('.fechar-carrinho').forEach(b => b.onclick = fecharCarrinho);
document.querySelectorAll('.sobreposicao').forEach(s => s.addEventListener('mousedown', ev => {
  if (ev.target === s) (s.id === 'carrinho' ? fecharCarrinho : fecharConta)();
}));
document.querySelectorAll('.voltar').forEach(b => b.onclick = () => {
  if (passo === 2) morada = Object.fromEntries(new FormData($('#passo2')));
  irPara(passo - 1);
});
document.querySelectorAll('input[name=pagamento]').forEach(r => r.onchange = atualizarMetodo);
$('#verEncomendas').onclick = () => { fecharCarrinho(); $('#secEncomendas').scrollIntoView({ behavior: 'smooth' }); };
document.addEventListener('keydown', ev => {
  const topo = abertas().pop();
  if (!topo) return;
  if (ev.key === 'Escape') return topo.id === 'carrinho' ? fecharCarrinho() : fecharConta();
  if (ev.key !== 'Tab') return;
  const f = [...topo.querySelectorAll('button, input, select')].filter(x => !x.disabled && x.type !== 'hidden' && x.offsetParent !== null);
  if (!f.length) return;
  if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); }
  else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
});
$('#passo1').addEventListener('submit', ev => {
  ev.preventDefault();
  const falta = carrinho.find(i => carrinho.filter(x => x.id == i.id).reduce((s, x) => s + x.quantidade, 0) > achar(i.id).stock);
  if (falta) return erroCarrinho(`Stock insuficiente de "${achar(falta.id).nome}" (disponível: ${achar(falta.id).stock}).`);
  irPara(2);
});
$('#passo2').addEventListener('submit', ev => { ev.preventDefault(); morada = Object.fromEntries(new FormData($('#passo2'))); irPara(3); });
$('#passo3').addEventListener('submit', ev => {
  ev.preventDefault();
  if (!eu) {   // só é preciso conta para concluir; o carrinho e a morada ficam guardados
    fecharCarrinho();
    return abrirConta('login', 'Inicie sessão ou crie uma conta para concluir a encomenda. O seu carrinho fica guardado.', () => abrirCarrinho(3));
  }
  const botao = $('#pagar'); botao.disabled = true;
  executarCarrinho(async () => {
    const d = new FormData();
    for (const k in morada) d.append(k, morada[k]);
    d.append('pagamento', metodoAtual());
    d.append('itens', JSON.stringify(carrinho.map(i => ({ id: i.id, quantidade: i.quantidade, configuracao: i.escolhas }))));
    const r = await api('finalizar', d);
    carrinho = []; gravarCarrinho(); atualizarContador();
    mostrarConfirmacao(r);
    await atualizar();
  }, () => { botao.disabled = false; });
});
function tempoRestante(e) {
  if (e.estado === 'entregue') return 'Entregue';
  if (e.estado === 'cancelada') return 'Cancelada';
  const ms = new Date(e.entrega_prevista.replace(' ', 'T') + 'Z') - Date.now();
  if (ms <= 0) return 'Prazo previsto terminado, a aguardar confirmação da entrega';
  const m = Math.floor(ms / 60000);
  return `Chega em ${Math.floor(m / 1440)} dias, ${Math.floor(m / 60) % 24} horas e ${m % 60} minutos (estimativa)`;
}
function atualizarTempos() {
  document.querySelectorAll('.tempo').forEach(x => x.textContent = tempoRestante(x.dados));
}
const METODOS = { mbway: 'MB WAY', multibanco: 'Multibanco', cobranca: 'À cobrança' };
function linhaEncomenda(e) {
  const tempo = el('strong', { className: 'tempo', textContent: tempoRestante(e) });
  tempo.dados = e;
  const cfg = Array.isArray(e.configuracao) ? e.configuracao : [];
  const linha = el('div', { className: 'utilizador' },
    el('p', { textContent: `#${e.id} · ${e.quantidade} × ${e.peca_nome} · ${euros(e.total)} · ${METODOS[e.pagamento]} · ${e.estado}` }),
    el('p', { textContent: `${e.destinatario}, ${e.rua}, n.º ${e.numero} ${e.andar}, ${e.codigo_postal} ${e.localidade} · Tel. ${e.telefone}` }),
    cfg.length ? el('p', { className: 'cfg', textContent: cfg.map(c => `${c.nome}: ${c.valor}${c.unidade ? ' ' + c.unidade : ''}`).join(' · ') }) : '',
    tempo, el('br'));
  const accao = (nome, dados) => executar(async () => { const r = await api(nome, dadosDe(dados)); await atualizar(); avisar(r.ok); });
  if (e.utilizador_id == eu.id && e.estado === 'pendente' && e.pagamento !== 'cobranca') {
    linha.append(el('button', { textContent: 'Pagar (simulação)', onclick: () => accao('pagar', { id: e.id }) }));
  }
  if (eu.perfil === 'admin' && !['entregue', 'cancelada'].includes(e.estado)) {
    for (const [estado, texto] of [['enviada', 'Marcar enviada'], ['entregue', 'Marcar entregue'], ['cancelada', 'Cancelar']]) {
      linha.append(el('button', { textContent: texto, className: estado === 'cancelada' ? 'perigo' : 'sec', onclick: () => accao('estado_encomenda', { id: e.id, estado }) }));
    }
  }
  return linha;
}

// ---------- Produtos em destaque (carrossel): 5 produtos ao acaso ----------
let destaques = [], indice = 0, assinatura = '', relogio;
function sortear(lista, n) {
  const c = [...lista];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c.slice(0, n).map(p => p.id);
}
function verSlide(i) {
  const lista = destaques.map(id => pecas.find(p => p.id === id)).filter(Boolean);
  $('#carrossel').hidden = !lista.length;
  if (!lista.length) return;
  indice = (i + lista.length) % lista.length;
  const p = lista[indice];
  const fig = $('#carrossel figure');
  fig.classList.remove('troca'); void fig.offsetWidth; fig.classList.add('troca');
  $('#slideImg').src = 'api.php?acao=ver&id=' + p.id; $('#slideImg').alt = p.nome;
  $('#slideNome').textContent = p.nome;
  $('#slideInfo').textContent = `${CATEGORIAS[p.categoria]} · ${p.marca}`;
  $('#slidePreco').textContent = euros(p.preco);
  $('#slideAdd').hidden = p.stock <= 0;
  $('#slideAdd').onclick = () => adicionar(p);
  $('#pontos').replaceChildren(...lista.map((_, n) => el('button', { type: 'button', className: n === indice ? 'ativo' : '',
    ariaLabel: 'Produto ' + (n + 1), onclick: () => rodar(n) })));
}
function rodar(i) {
  verSlide(i);
  clearInterval(relogio);
  relogio = setInterval(() => verSlide(indice + 1), 5000);
}
function atualizarCarrossel() {
  const atual = pecas.map(p => p.id).join();
  if (atual !== assinatura) { assinatura = atual; destaques = sortear(pecas, 5); indice = 0; }
  rodar(indice);
}

// ---------- Catálogo ----------
let categoriaAtiva = '';
function mostrar() {
  const t = $('#pesquisa').value.trim().toLowerCase(), cat = categoriaAtiva;
  const lista = pecas.filter(p => (!cat || p.categoria === cat) && `${p.nome} ${p.marca} ${p.descricao}`.toLowerCase().includes(t));
  $('#tituloCatalogo').textContent = t ? 'Resultados da pesquisa' : cat ? TITULOS[cat] : 'Produtos em destaque';
  $('#contagem').textContent = `${lista.length} ${lista.length === 1 ? 'produto' : 'produtos'}`;
  const vazio = pecas.length ? 'Nenhum produto encontrado.' : 'Ainda não há produtos no catálogo.';
  $('#galeria').replaceChildren(...(lista.length ? lista.map(cartao) : [el('p', { className: 'vazio', textContent: vazio })]));
}
function linhaUtilizador(u) {
  const linha = el('div', { className: 'utilizador' }, el('span', { textContent: `${u.nome} (${u.email}): ${u.perfil}` }));
  if (u.id != eu.id) {
    const novo = u.perfil === 'admin' ? 'utilizador' : 'admin';
    linha.append(
      el('button', { textContent: 'Tornar ' + novo, className: 'sec', onclick: () =>
        executar(async () => { await api('perfil', dadosDe({ id: u.id, perfil: novo })); await atualizar(); }) }),
      el('button', { textContent: 'Apagar', className: 'perigo', onclick: () => confirm('Apagar conta?') &&
        executar(async () => { await api('apagar_utilizador', dadosDe({ id: u.id })); await atualizar(); }) }));
  }
  return linha;
}

async function atualizar() {
  const e = await api('estado');
  csrf = e.csrf; eu = e.utilizador;
  const admin = eu?.perfil === 'admin';
  $('#entrar').hidden = !!eu; $('#sessao').hidden = !eu;
  $('#irGestao').hidden = !admin; $('#formPeca').hidden = !admin; $('#admin').hidden = !admin;
  $('#secEncomendas').hidden = !eu;
  $('#utilizadores').replaceChildren(); $('#encomendas').replaceChildren();
  if (eu) $('#quem').textContent = `${eu.nome} (${eu.perfil})`;
  pecas = (await api('listar')).pecas;   // o catálogo é público
  reconciliar();
  $('#galeria').classList.add('anim');
  mostrar();
  atualizarCarrossel();
  if (!eu) return;
  const enc = (await api('encomendas')).encomendas;
  $('#encomendas').append(...(enc.length ? enc.map(linhaEncomenda) : [el('p', { textContent: 'Ainda não há encomendas.' })]));
  if (admin) $('#utilizadores').append(...(await api('utilizadores')).utilizadores.map(linhaUtilizador));
}

document.querySelectorAll('form[data-acao]').forEach(f => f.addEventListener('submit', ev => {
  ev.preventDefault();
  const naConta = !!f.closest('#janelaConta'), acao = f.dataset.acao;
  executar(async () => {
    const ficheiro = f.elements.imagem?.files[0];
    if (ficheiro && ficheiro.size > 5 * 1024 * 1024) throw new Error('A imagem excede 5 MB.');
    if (f.getAttribute('id') === 'formPeca') f.elements.opcoes.value = JSON.stringify(lerEditor());
    const r = await api(acao, new FormData(f));
    if (acao === 'registar') {   // conta criada: passa ao separador "Entrar" com o email preenchido
      const email = f.elements.email.value;
      f.reset(); mostrarSeparador('login');
      $('#formLogin').elements.email.value = email; $('#formLogin').elements.password.focus();
      return avisarConta(r.ok);
    }
    if (acao === 'login') {
      f.reset();
      const depois = aposLogin;
      fecharConta(); await atualizar(); avisar(r.ok);
      return depois?.();
    }
    if (f.getAttribute('id') === 'formPeca') limparForm(); else f.reset();
    await atualizar(); avisar(r.ok);
  }, naConta ? avisarConta : avisar);
}));
$('#cancelar').onclick = limparForm;
$('#maisOpcao').onclick = () => $('#opcoesEditor').append(linhaOpcao());
$('#modelo').onchange = ev => {
  const m = MODELOS[ev.target.value]; ev.target.value = '';
  if (m && (!$('#opcoesEditor').children.length || confirm('Substituir as características atuais pelo modelo?'))) carregarEditor(m);
};
setInterval(atualizarTempos, 30000);
$('#anterior').onclick = () => rodar(indice - 1);
$('#seguinte').onclick = () => rodar(indice + 1);
const irCatalogo = () => $('#catalogo').scrollIntoView({ behavior: 'smooth', block: 'start' });
document.querySelectorAll('.pilula').forEach(b => b.onclick = () => {
  categoriaAtiva = b.dataset.cat;
  document.querySelectorAll('.pilula').forEach(x => { x.classList.toggle('ativa', x === b); x.setAttribute('aria-pressed', x === b); });
  $('#galeria').classList.add('anim'); mostrar(); irCatalogo();
});
$('#pesquisa').oninput = () => { $('#galeria').classList.remove('anim'); mostrar(); };
$('#pesquisa').onkeydown = ev => { if (ev.key === 'Enter') irCatalogo(); };
$('#irGestao').onclick = () => $('#formPeca').scrollIntoView({ behavior: 'smooth' });
$('#sair').onclick = () => executar(async () => { await api('logout', new FormData()); limparForm(); await atualizar(); avisar('Sessão terminada.'); });
executar(atualizar);
</script>
</body>
</html>
