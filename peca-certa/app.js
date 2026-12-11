// PeçaCerta — JavaScript partilhado (sessão, carrinho, toasts e cartões)
const $ = (s, ctx = document) => ctx.querySelector(s);
const NOMES_CAT = { carro: 'Automóvel', portatil: 'Computadores portáteis', torre: 'Computadores torre' };
const ICONES_TOAST = { sucesso: '✓', aviso: '!', erro: '✕', info: 'i' };

let CSRF = '';
let UTILIZADOR = null;
let PECAS = [];
let CARRINHO = [];

function el(tag, attrs = {}, filhos = []) {
  const no = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') no.className = v;
    else if (k === 'text') no.textContent = v;
    else if (k.startsWith('on')) no.addEventListener(k.slice(2), v);
    else no.setAttribute(k, v === true ? '' : v);
  }
  for (const f of [].concat(filhos)) {
    if (f !== null && f !== undefined && f !== false) {
      no.append(typeof f === 'string' ? document.createTextNode(f) : f);
    }
  }
  return no;
}

const euros = v => Number(v || 0).toFixed(2).replace('.', ',') + ' €';

// Notificações Toast globais no canto inferior direito
function toast(msg, tipo = 'info') {
  const caixa = $('#toasts');
  if (!caixa || !msg) return;
  const item = el('div', { class: `toast toast-${tipo}`, role: 'status' }, [
    el('span', { class: 'toast-icone', text: ICONES_TOAST[tipo] || 'i' }),
    el('div', { class: 'toast-txt', text: msg }),
    el('button', { type: 'button', class: 'toast-fechar', 'aria-label': 'Fechar', text: '✕', onclick: () => item.remove() })
  ]);
  caixa.append(item);
  setTimeout(() => item.remove(), 4200);
}

async function api(acao, corpo) {
  const opcoes = { credentials: 'same-origin' };
  if (corpo) {
    opcoes.method = 'POST';
    opcoes.headers = { 'X-CSRF-Token': CSRF };
    opcoes.body = corpo;
  }
  const resp = await fetch(`api.php?acao=${encodeURIComponent(acao)}`, opcoes);
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(dados.erro || 'Ocorreu um erro no pedido.');
  return dados;
}

// Carrinho em localStorage
const chaveCarrinho = () => `pecacerta_carrinho_${UTILIZADOR ? UTILIZADOR.id : 'visitante'}`;
const guardarCarrinho = () => localStorage.setItem(chaveCarrinho(), JSON.stringify(CARRINHO));

function lerCarrinho() {
  try {
    const bruto = JSON.parse(localStorage.getItem(chaveCarrinho()) || '[]');
    CARRINHO = Array.isArray(bruto) ? bruto : [];
  } catch {
    CARRINHO = [];
  }
}

function opcoesPadrao(peca, atuais = {}) {
  const res = {};
  for (const op of (peca.opcoes || [])) {
    res[op.nome] = op.valores.includes(atuais[op.nome]) ? atuais[op.nome] : op.valores[0];
  }
  return res;
}

function reconciliarCarrinho() {
  const mapa = new Map(PECAS.map(p => [p.id, p]));
  const limpo = [];
  for (const item of CARRINHO) {
    const p = mapa.get(Number(item.id));
    if (!p || p.stock <= 0) continue;
    const qtd = Math.max(1, Math.min(Number(item.quantidade) || 1, p.stock));
    limpo.push({ id: p.id, quantidade: qtd, configuracao: opcoesPadrao(p, item.configuracao || {}) });
  }
  CARRINHO = limpo;
  guardarCarrinho();
  atualizarContador();
}

function fundirVisitante() {
  if (!UTILIZADOR) return;
  try {
    const vis = JSON.parse(localStorage.getItem('pecacerta_carrinho_visitante') || '[]');
    if (Array.isArray(vis) && vis.length) {
      for (const it of vis) {
        const existe = CARRINHO.find(c => c.id === it.id && JSON.stringify(c.configuracao || {}) === JSON.stringify(it.configuracao || {}));
        if (existe) existe.quantidade += Number(it.quantidade) || 1;
        else CARRINHO.push(it);
      }
      localStorage.removeItem('pecacerta_carrinho_visitante');
      guardarCarrinho();
    }
  } catch {
    // ignorar erros de leitura
  }
}

function atualizarContador() {
  const total = CARRINHO.reduce((s, i) => s + Number(i.quantidade || 0), 0);
  const badge = $('#contador');
  if (!badge) return;
  badge.hidden = total === 0;
  badge.textContent = String(total);
}

function adicionarAoCarrinho(peca, qtd = 1, escolhas = {}) {
  if (!peca || peca.stock <= 0) {
    toast('Este produto está temporariamente sem stock.', 'aviso');
    return false;
  }
  const config = opcoesPadrao(peca, escolhas);
  const mesmo = CARRINHO.find(c => c.id === peca.id && JSON.stringify(c.configuracao || {}) === JSON.stringify(config));
  const totalPeca = CARRINHO.filter(c => c.id === peca.id).reduce((s, c) => s + c.quantidade, 0);
  if (totalPeca + qtd > peca.stock) {
    toast(`Stock máximo atingido para "${peca.nome}" (${peca.stock} un.).`, 'aviso');
    return false;
  }
  if (mesmo) mesmo.quantidade += qtd;
  else CARRINHO.push({ id: peca.id, quantidade: qtd, configuracao: config });

  guardarCarrinho();
  atualizarContador();
  toast(`"${peca.nome}" adicionado ao carrinho.`, 'sucesso');
  return true;
}

function calcularEnvio(subtotal, metodo = 'standard') {
  if (metodo === 'loja') return 0;
  if (metodo === 'expresso') return 9.90;
  if (metodo === 'ilhas') return 12.90;
  return subtotal >= 100 || subtotal === 0 ? 0 : 4.90;
}

// Modal de detalhes do produto
function abrirDetalhes(peca) {
  let modal = $('#modalDetalhes');
  if (!modal) {
    modal = el('div', { id: 'modalDetalhes', class: 'sobreposicao', hidden: true }, [
      el('div', { class: 'janela', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'detNome' }, [
        el('div', { class: 'janela-topo' }, [
          el('h2', { id: 'detNome' }),
          el('button', { type: 'button', class: 'icone', 'aria-label': 'Fechar', text: '✕', onclick: () => { modal.hidden = true; } })
        ]),
        el('div', { id: 'detCorpo' })
      ])
    ]);
    modal.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });
    document.body.append(modal);
  }

  $('#detNome').textContent = peca.nome;
  const corpo = $('#detCorpo');
  corpo.replaceChildren();

  const escolhas = opcoesPadrao(peca);
  const seletores = (peca.opcoes || []).map(op =>
    el('label', { text: op.nome + (op.unidade ? ` (${op.unidade})` : '') }, [
      el('select', { onchange: e => { escolhas[op.nome] = e.target.value; } },
        op.valores.map(v => el('option', { value: v, text: v }))
      )
    ])
  );

  corpo.append(
    el('div', { class: 'detalhe-box' }, [
      el('img', { src: `api.php?acao=ver&id=${peca.id}`, alt: peca.nome }),
      el('div', {}, [
        el('div', { class: 'cartao-meta', text: `${NOMES_CAT[peca.categoria] || peca.categoria} · ${peca.marca}` }),
        el('p', { text: peca.descricao || 'Sem descrição adicional.' }),
        el('p', { class: `stock ${peca.stock > 0 ? '' : 'esgotado'}`, text: peca.stock > 0 ? `Em stock (${peca.stock} un.)` : 'Esgotado' }),
        el('strong', { style: 'font-size:1.5rem;display:block;margin:.6rem 0', text: euros(peca.preco) }),
        ...seletores,
        el('button', {
          type: 'button',
          class: 'largo verde',
          disabled: peca.stock <= 0,
          text: peca.stock > 0 ? 'Adicionar ao carrinho' : 'Sem stock',
          onclick: () => {
            if (adicionarAoCarrinho(peca, 1, escolhas)) modal.hidden = true;
          }
        })
      ])
    ])
  );
  modal.hidden = false;
}

// Cartão reutilizável na Homepage e Catálogo
function criarCartao(p, { admin = false, onEditar = null, onApagar = null } = {}) {
  const semStock = p.stock <= 0;
  const foto = el('div', { class: 'foto' }, [
    el('img', { src: `api.php?acao=ver&id=${p.id}`, alt: p.nome, loading: 'lazy' }),
    semStock ? el('span', { class: 'selo-esgotado', text: 'Sem stock' }) : null
  ]);

  const corpo = el('div', { class: 'cartao-corpo' }, [
    el('span', { class: 'cartao-meta', text: `${NOMES_CAT[p.categoria] || p.categoria} · ${p.marca}` }),
    el('h3', { text: p.nome }),
    el('p', { text: p.descricao ? (p.descricao.length > 70 ? p.descricao.slice(0, 70) + '…' : p.descricao) : 'Componente certificado PeçaCerta.' }),
    el('strong', { text: euros(p.preco) }),
    el('div', { class: `stock ${semStock ? 'esgotado' : ''}`, text: semStock ? 'Indisponível' : `Em stock (${p.stock})` }),
    el('div', { class: 'cartao-acoes' }, [
      el('button', { type: 'button', class: 'sec', text: 'Ver detalhes', onclick: () => abrirDetalhes(p) }),
      el('button', {
        type: 'button',
        disabled: semStock,
        text: semStock ? 'Esgotado' : '+ Carrinho',
        onclick: () => adicionarAoCarrinho(p, 1)
      })
    ])
  ]);

  if (admin && onEditar && onApagar) {
    corpo.append(el('div', { class: 'admin-botoes' }, [
      el('button', { type: 'button', class: 'sec', text: 'Editar', onclick: () => onEditar(p) }),
      el('button', { type: 'button', class: 'perigo', text: 'Apagar', onclick: () => onApagar(p) })
    ]));
  }

  return el('article', { class: `cartao ${semStock ? 'sem-stock' : ''}` }, [foto, corpo]);
}

// Autenticação partilhada e arranque da aplicação
function configurarConta(aoMudarEstado) {
  const modal = $('#janelaConta');
  if (!modal) return;
  const fLogin = $('#formLogin');
  const fReg = $('#formRegisto');
  const sepE = $('#sepEntrar');
  const sepR = $('#sepRegistar');

  const mudarAba = (reg) => {
    fLogin.hidden = reg;
    fReg.hidden = !reg;
    sepE.setAttribute('aria-selected', String(!reg));
    sepR.setAttribute('aria-selected', String(reg));
    $('#tituloConta').textContent = reg ? 'Criar nova conta' : 'Entrar na sua conta';
  };

  $('#entrar')?.addEventListener('click', () => { mudarAba(false); modal.hidden = false; });
  $('#fecharConta')?.addEventListener('click', () => { modal.hidden = true; });
  modal.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });
  sepE?.addEventListener('click', () => mudarAba(false));
  sepR?.addEventListener('click', () => mudarAba(true));

  fLogin?.addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const r = await api('login', new FormData(fLogin));
      fLogin.reset();
      modal.hidden = true;
      await carregarEstado();
      fundirVisitante();
      reconciliarCarrinho();
      toast(r.ok, 'sucesso');
      aoMudarEstado?.();
    } catch (err) {
      toast(err.message, 'erro');
    }
  });

  fReg?.addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const r = await api('registar', new FormData(fReg));
      fReg.reset();
      mudarAba(false);
      toast(r.ok, 'sucesso');
    } catch (err) {
      toast(err.message, 'erro');
    }
  });

  $('#sair')?.addEventListener('click', async () => {
    try {
      await api('logout', new FormData());
      await carregarEstado();
      reconciliarCarrinho();
      toast('Sessão terminada com sucesso.', 'info');
      aoMudarEstado?.();
    } catch (err) {
      toast(err.message, 'erro');
    }
  });
}

async function carregarEstado() {
  const est = await api('estado');
  CSRF = est.csrf;
  UTILIZADOR = est.utilizador;
  lerCarrinho();

  const entrar = $('#entrar');
  const sessao = $('#sessao');
  const irGestao = $('#irGestao');
  if (entrar && sessao) {
    entrar.hidden = Boolean(UTILIZADOR);
    sessao.hidden = !UTILIZADOR;
    if (UTILIZADOR) $('#quem').textContent = UTILIZADOR.nome;
    if (irGestao) irGestao.hidden = !UTILIZADOR || UTILIZADOR.perfil !== 'admin';
  }
}

async function iniciarApp(aoPronto) {
  configurarConta(aoPronto);
  try {
    await carregarEstado();
    const res = await api('listar');
    PECAS = res.pecas || [];
    reconciliarCarrinho();
    aoPronto?.();
  } catch (err) {
    toast(err.message || 'Erro ao carregar dados da loja.', 'erro');
  }
}
