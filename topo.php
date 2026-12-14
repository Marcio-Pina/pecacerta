<?php
$titulo = $titulo ?? 'PeçaCerta — Componentes auto e informáticos';
$paginaAtual = basename($_SERVER['PHP_SELF']);
$catUrl = $_GET['cat'] ?? '';
$qUrl = $_GET['q'] ?? '';
?>
<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= htmlspecialchars($titulo) ?></title>
  <style>
    :root {
      --navy: #0E1B2B; --azul: #1A73E9; --azul-esc: #1560C4; --cinza: #E6EAED;
      --verde: #2AC38B; --verde-esc: #22A875; --verde-txt: #0F7A55; --vermelho: #C93A4D;
      --aviso: #D97706; --suave: #4F5F73; --borda: #CBD3DB; --campo: #F6F8FA;
      --sombra: 0 6px 22px rgba(14, 27, 43, .08); --sombra-g: 0 16px 38px rgba(14, 27, 43, .16);
    }
    * { box-sizing: border-box; }
    [hidden] { display: none !important; }
    html, body { margin: 0; overflow-x: hidden; scroll-behavior: smooth; }
    body { display: flex; flex-direction: column; min-height: 100vh; background: var(--cinza); color: var(--navy); font-family: "Segoe UI", Roboto, Arial, sans-serif; line-height: 1.55; }
    img { max-width: 100%; }
    h1, h2, h3 { margin-top: 0; font-weight: 700; }
    small { color: var(--suave); }

    #cabecalho { position: sticky; top: 0; z-index: 40; background: #fff; border-bottom: 1px solid var(--borda); box-shadow: 0 2px 14px rgba(14, 27, 43, .06); }
    .topo { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 1rem; max-width: 1180px; margin: 0 auto; padding: .8rem clamp(.9rem, 2.5vw, 1.3rem); }
    .marca { display: flex; flex-direction: column; color: var(--navy); text-decoration: none; line-height: 1.1; }
    .logo { display: inline-flex; align-items: center; gap: .5rem; font-size: clamp(1.25rem, 2.2vw, 1.5rem); font-weight: 800; }
    .logo i { width: 24px; height: 24px; border-radius: 7px; background: linear-gradient(135deg, var(--azul) 55%, var(--verde) 55%); }
    .logo b { color: var(--azul); }
    .marca .sub { margin-top: .15rem; font-size: .64rem; letter-spacing: .12em; text-transform: uppercase; color: var(--suave); }
    .busca { position: relative; width: 100%; max-width: 500px; justify-self: center; }
    .busca input { width: 100%; margin: 0; padding: .65rem 2.7rem .65rem 1rem; border: 2px solid transparent; border-radius: 999px; background: var(--cinza); font-size: .94rem; }
    .busca input:focus { background: #fff; border-color: var(--azul); outline: none; }
    .busca button { position: absolute; right: .4rem; top: 50%; transform: translateY(-50%); margin: 0; padding: .4rem; background: transparent; color: var(--suave); }
    .acoes { display: flex; align-items: center; gap: .3rem; flex-wrap: wrap; }
    #sessao { display: flex; align-items: center; gap: .25rem; flex-wrap: wrap; }
    #quem { max-width: 130px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; font-size: .88rem; }
    .ghost, a.ghost { display: inline-flex; align-items: center; gap: .4rem; margin: 0; padding: .45rem .8rem; border-radius: 999px; background: transparent; color: var(--navy); font-weight: 600; text-decoration: none; font-size: .9rem; white-space: nowrap; }
    .ghost:hover, a.ghost:hover { background: var(--cinza); color: var(--azul); }
    #contador { display: inline-grid; place-items: center; min-width: 20px; height: 20px; padding: 0 .35rem; border-radius: 99px; background: var(--verde); color: var(--navy); font-size: .75rem; font-weight: 800; }
    #categorias { display: flex; gap: .45rem; max-width: 1180px; margin: 0 auto; padding: 0 clamp(.9rem, 2.5vw, 1.3rem) .75rem; overflow-x: auto; }
    .pilula { flex: none; margin: 0; padding: .42rem .95rem; border-radius: 999px; background: var(--cinza); color: var(--navy); font-size: .86rem; font-weight: 600; text-decoration: none; }
    .pilula:hover { background: #d5dbe0; }
    .pilula.ativa { background: var(--navy); color: #fff; }

    main { width: 100%; max-width: 1180px; flex: 1; margin: 0 auto; padding: clamp(1rem, 2.5vw, 1.6rem) clamp(.9rem, 2.5vw, 1.3rem) 2.8rem; }

    button, .btn { display: inline-flex; align-items: center; justify-content: center; gap: .4rem; margin: 0; padding: .65rem 1.15rem; border: 0; border-radius: 10px; background: var(--azul); color: #fff; font: inherit; font-weight: 700; cursor: pointer; text-decoration: none; transition: background .2s, transform .2s; }
    button:hover, .btn:hover { background: var(--azul-esc); transform: translateY(-1px); }
    button:disabled { opacity: .55; cursor: not-allowed; transform: none; }
    .verde { background: var(--verde); color: var(--navy); }
    .verde:hover { background: var(--verde-esc); }
    .sec { background: #fff; color: var(--navy); border: 1px solid var(--borda); }
    .sec:hover { background: var(--cinza); }
    .perigo { background: var(--vermelho); color: #fff; }
    .perigo:hover { background: #A92E3F; }
    .largo { width: 100%; }
    button.icone { width: 36px; height: 36px; padding: 0; border-radius: 50%; background: var(--cinza); color: var(--navy); }

    label { display: block; margin-bottom: .75rem; color: var(--suave); font-size: .86rem; font-weight: 600; }
    input, textarea, select { width: 100%; margin-top: .25rem; padding: .58rem .78rem; border: 1px solid var(--borda); border-radius: 8px; background: var(--campo); color: var(--navy); font: inherit; }
    input:focus, textarea:focus, select:focus { outline: none; border-color: var(--azul); background: #fff; }
    .campo-erro { border-color: var(--vermelho) !important; background: #FDE8EA !important; }
    .msg-erro { display: block; margin-top: .25rem; color: var(--vermelho); font-size: .78rem; font-weight: 600; }
    .duas { display: grid; grid-template-columns: 1fr 1fr; gap: .75rem; }

    .caixa { margin-top: 1.6rem; padding: 1.4rem; background: #fff; border: 1px solid var(--borda); border-radius: 14px; box-shadow: var(--sombra); }
    .titulo-sec { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 1rem; margin: 2rem 0 1rem; }
    .titulo-sec h2 { margin: 0; padding-left: .8rem; border-left: 4px solid var(--verde); font-size: clamp(1.2rem, 2.4vw, 1.45rem); }

    .cta-catalogo { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; flex-wrap: wrap; margin: 2.2rem 0 .6rem; padding: clamp(1.3rem, 3vw, 2rem); border-radius: 16px; background: var(--navy); color: #fff; box-shadow: var(--sombra-g); }
    .cta-catalogo h2 { margin: 0 0 .35rem; font-size: clamp(1.3rem, 2.5vw, 1.65rem); color: #fff; }
    .cta-catalogo p { margin: 0; color: #C6D2E0; max-width: 560px; font-size: .95rem; }
    .btn-catalogo { padding: 1rem 2.2rem; font-size: 1.15rem; border-radius: 12px; min-width: 210px; box-shadow: 0 8px 20px rgba(42, 195, 139, .28); }

    #carrossel { position: relative; margin-bottom: 1.8rem; overflow: hidden; border-radius: 18px; background: var(--navy); color: #fff; box-shadow: var(--sombra-g); }
    #carrossel figure { display: grid; grid-template-columns: 1.1fr 1fr; align-items: center; min-height: 320px; margin: 0; }
    #carrossel figcaption { padding: 2.2rem 1.5rem 2.6rem 3.4rem; }
    .etiqueta { display: inline-block; padding: .2rem .75rem; border-radius: 99px; background: rgba(42, 195, 139, .18); color: var(--verde); font-size: .74rem; font-weight: 700; text-transform: uppercase; }
    #slideNome { margin: .65rem 0 .25rem; font-size: clamp(1.35rem, 3vw, 2.25rem); color: #fff; line-height: 1.2; }
    #slideInfo { margin: 0 0 .65rem; color: #B7C4D4; }
    #slidePreco { display: block; margin-bottom: .95rem; font-size: clamp(1.45rem, 2.8vw, 1.85rem); font-weight: 800; color: var(--verde); }
    .slide-foto { height: 245px; margin: 1.4rem 3.4rem 1.4rem 0; overflow: hidden; border-radius: 14px; background: #fff; padding: .6rem; }
    #slideImg { width: 100%; height: 100%; object-fit: contain; }
    #anterior, #seguinte { position: absolute; top: 50%; transform: translateY(-50%); width: 38px; height: 38px; padding: 0; border-radius: 50%; background: rgba(255, 255, 255, .16); color: #fff; }
    #anterior { left: .65rem; } #seguinte { right: .65rem; }
    #pontos { position: absolute; left: 0; right: 0; bottom: .6rem; display: flex; justify-content: center; gap: .45rem; }
    #pontos button { width: 10px; height: 10px; padding: 0; border-radius: 50%; background: rgba(255, 255, 255, .4); }
    #pontos button.ativo { width: 26px; border-radius: 99px; background: var(--verde); }

    .grelha { display: grid; gap: 1.25rem; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }
    .cartao { display: flex; flex-direction: column; overflow: hidden; background: #fff; border: 1px solid var(--borda); border-radius: 14px; box-shadow: var(--sombra); transition: transform .2s, border-color .2s; }
    .cartao:hover { transform: translateY(-3px); border-color: var(--azul); }
    .foto { position: relative; background: #fff; border-bottom: 1px solid var(--cinza); padding: .75rem; }
    .cartao img { display: block; width: 100%; height: 175px; object-fit: contain; }
    .cartao.sem-stock img { opacity: .55; filter: grayscale(1); }
    .selo-esgotado { position: absolute; top: .65rem; right: .65rem; padding: .2rem .6rem; border-radius: 6px; background: var(--navy); color: #fff; font-size: .72rem; font-weight: 700; }
    .cartao-corpo { display: flex; flex-direction: column; flex: 1; padding: 1.05rem; }
    .cartao-meta { font-size: .74rem; font-weight: 700; color: var(--azul-esc); text-transform: uppercase; letter-spacing: .03em; margin-bottom: .15rem; }
    .cartao h3 { margin: 0 0 .25rem; font-size: 1.05rem; line-height: 1.3; }
    .cartao p { margin: 0; color: var(--suave); font-size: .86rem; line-height: 1.45; }
    .cartao strong { display: block; margin-top: auto; padding-top: .95rem; font-size: 1.42rem; line-height: 1.1; color: var(--navy); }
    .stock { color: var(--verde-txt); font-size: .82rem; font-weight: 600; margin: .2rem 0 .9rem; }
    .stock.esgotado { color: var(--vermelho); }
    .cartao-acoes { display: flex; gap: .5rem; }
    .cartao-acoes > * { flex: 1; font-size: .84rem; padding: .55rem .65rem; }
    .admin-botoes { display: flex; gap: .5rem; margin-top: .65rem; padding-top: .65rem; border-top: 1px solid var(--cinza); }
    .admin-botoes button { flex: 1; font-size: .8rem; padding: .45rem; }

    .layout-catalogo { display: grid; grid-template-columns: 270px 1fr; gap: 1.8rem; align-items: start; }
    .filtros { background: #fff; border: 1px solid var(--borda); border-radius: 14px; padding: 1.2rem; box-shadow: var(--sombra); position: sticky; top: 118px; }
    .filtros-titulo { font-size: 1.1rem; margin: 0 0 1rem; padding-bottom: .65rem; border-bottom: 2px solid var(--cinza); }
    .filtro-grupo { padding-bottom: .75rem; margin-bottom: .85rem; border-bottom: 1px solid var(--cinza); }
    .filtro-grupo:last-of-type { border-bottom: 0; margin-bottom: .9rem; padding-bottom: 0; }
    .filtro-grupo label:last-child { margin-bottom: 0; }
    .barra-topo-catalogo { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; padding-bottom: 1rem; margin-bottom: 1.35rem; border-bottom: 1px solid var(--borda); }
    .catalogo-titulo { display: flex; flex-direction: column; gap: .2rem; }
    .catalogo-titulo h1 { margin: 0; font-size: clamp(1.35rem, 2.5vw, 1.65rem); line-height: 1.15; }
    .catalogo-ordenar { margin: 0; min-width: 220px; }
    .paginacao { display: flex; justify-content: center; gap: .45rem; margin-top: 1.8rem; flex-wrap: wrap; }
    .paginacao button.ativa { background: var(--navy); color: #fff; }

    .layout-duas-colunas { display: grid; grid-template-columns: 1.55fr 1fr; gap: 1.6rem; align-items: start; }
    .resumo-sticky { background: #fff; border: 1px solid var(--borda); border-radius: 14px; padding: 1.35rem; box-shadow: var(--sombra); position: sticky; top: 118px; }
    .resumo-linha { display: flex; justify-content: space-between; gap: .8rem; padding: .35rem 0; font-size: .94rem; }
    .resumo-total { border-top: 2px solid var(--borda); margin-top: .65rem; padding-top: .75rem; font-size: 1.2rem; font-weight: 800; }

    .item-carrinho { display: grid; grid-template-columns: 84px 1fr auto; gap: 1rem; align-items: start; background: #fff; border: 1px solid var(--borda); border-radius: 14px; padding: 1rem; margin-bottom: 1rem; box-shadow: var(--sombra); }
    .item-carrinho img { width: 84px; height: 84px; object-fit: contain; border: 1px solid var(--cinza); border-radius: 8px; background: #fff; }
    .qtd-box { display: inline-flex; align-items: center; border: 1px solid var(--borda); border-radius: 8px; overflow: hidden; }
    .qtd-box button { margin: 0; border-radius: 0; background: var(--campo); color: var(--navy); padding: .35rem .7rem; }
    .qtd-box span { min-width: 34px; text-align: center; font-weight: 700; }
    .metodo { display: flex; align-items: flex-start; gap: .7rem; padding: .85rem; border: 1px solid var(--borda); border-radius: 10px; margin-bottom: .65rem; cursor: pointer; }
    .metodo input { width: auto; margin-top: .25rem; }
    .vazio-box { text-align: center; padding: 3rem 1.5rem; background: #fff; border: 1px solid var(--borda); border-radius: 14px; }

    .login-box { max-width: 440px; margin: 1.5rem auto; }
    .separadores { display: grid; grid-template-columns: 1fr 1fr; gap: .3rem; padding: .3rem; background: var(--cinza); border-radius: 10px; margin-bottom: 1.1rem; }
    .separadores button { background: transparent; color: var(--suave); }
    .separadores button[aria-selected="true"] { background: #fff; color: var(--navy); }
    .sobreposicao { position: fixed; inset: 0; z-index: 90; display: flex; align-items: center; justify-content: center; padding: 1rem; background: rgba(14, 27, 43, .6); }
    .janela { width: min(620px, 100%); max-height: 90vh; overflow-y: auto; padding: 1.4rem; background: #fff; border-radius: 16px; box-shadow: var(--sombra-g); }
    .janela-topo { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .detalhe-box { display: grid; grid-template-columns: 220px 1fr; gap: 1.2rem; align-items: start; }
    .detalhe-box img { width: 100%; height: 220px; object-fit: contain; border: 1px solid var(--cinza); border-radius: 10px; background: #fff; padding: .5rem; }
    .utilizador { padding: .85rem 0; border-top: 1px solid var(--cinza); }
    .opcao { display: grid; grid-template-columns: 2fr 1fr 3fr auto; gap: .5rem; margin-bottom: .5rem; }

    #toasts { position: fixed; right: 1rem; bottom: 1rem; z-index: 120; display: flex; flex-direction: column; gap: .6rem; width: min(360px, calc(100vw - 2rem)); pointer-events: none; }
    .toast { pointer-events: auto; display: grid; grid-template-columns: 28px 1fr auto; align-items: start; gap: .65rem; padding: .85rem .95rem; background: #fff; border: 1px solid var(--borda); border-radius: 12px; box-shadow: var(--sombra-g); animation: toastEntrar .25s ease; }
    .toast-icone { width: 28px; height: 28px; border-radius: 8px; display: grid; place-items: center; font-weight: 800; font-size: .9rem; }
    .toast-sucesso { border-color: #9FE0C5; } .toast-sucesso .toast-icone { background: #DDF6EC; color: var(--verde-txt); }
    .toast-aviso { border-color: #FCD34D; } .toast-aviso .toast-icone { background: #FEF3C7; color: var(--aviso); }
    .toast-erro { border-color: #F2B8BF; } .toast-erro .toast-icone { background: #FDE8EA; color: var(--vermelho); }
    .toast-info { border-color: #BFDBFE; } .toast-info .toast-icone { background: #DBEAFE; color: var(--azul-esc); }
    .toast-txt { font-size: .9rem; color: var(--navy); line-height: 1.35; }
    .toast-fechar { padding: .15rem .45rem; background: transparent; color: var(--suave); font-size: .9rem; }
    .toast-fechar:hover { background: var(--cinza); color: var(--navy); transform: none; }
    @keyframes toastEntrar { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }

    footer { padding: 1.4rem 1rem; text-align: center; font-size: .85rem; color: #B7C4D4; background: var(--navy); border-top: 4px solid var(--verde); }

    @media (max-width: 960px) {
      .layout-catalogo { grid-template-columns: 1fr; gap: 1.3rem; }
      .filtros { position: static; display: grid; grid-template-columns: repeat(2, 1fr); gap: .8rem; align-items: start; }
      .filtros-titulo, .filtros > button { grid-column: 1 / -1; margin-bottom: .2rem; }
      .filtro-grupo { border-bottom: 0; margin-bottom: 0; padding-bottom: 0; }
      .layout-duas-colunas { grid-template-columns: 1fr; }
      .resumo-sticky { position: static; }
    }
    @media (max-width: 820px) {
      #cabecalho { position: static; }
      .topo { grid-template-columns: 1fr; gap: .75rem; }
      .acoes { justify-content: space-between; }
      .busca { max-width: none; }
      #carrossel figure { grid-template-columns: 1fr; min-height: 0; }
      #carrossel figcaption { padding: 1.2rem 1.2rem 2.5rem; }
      .slide-foto { order: -1; height: 195px; margin: 1rem 1rem 0; }
      #anterior, #seguinte { top: 96px; transform: none; }
      .detalhe-box { grid-template-columns: 1fr; }
      .cta-catalogo { flex-direction: column; align-items: stretch; text-align: center; }
      .btn-catalogo { width: 100%; }
    }
    @media (max-width: 600px) {
      .filtros { grid-template-columns: 1fr; }
      .duas, .opcao { grid-template-columns: 1fr; }
      .filtros .duas { grid-template-columns: 1fr 1fr; }
      .barra-topo-catalogo { align-items: stretch; }
      .catalogo-ordenar { width: 100%; min-width: 0; }
      .item-carrinho { grid-template-columns: 68px 1fr; }
      .item-carrinho > :last-child { grid-column: 1 / -1; flex-direction: row !important; justify-content: space-between; align-items: center !important; width: 100%; padding-top: .5rem; border-top: 1px solid var(--cinza); }
      #toasts { left: .75rem; right: .75rem; bottom: .75rem; width: auto; }
    }
    @media (max-width: 420px) {
      .ghost, a.ghost { padding: .4rem .55rem; font-size: .84rem; }
      .cartao-acoes { flex-direction: column; }
      .filtros .duas { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
<header id="cabecalho">
  <div class="topo">
    <a class="marca" href="index.php">
      <span class="logo"><i aria-hidden="true"></i>Peça<b>Certa</b></span>
      <span class="sub">Componentes auto e informáticos</span>
    </a>

    <form class="busca" action="catalogo.php" method="get" role="search">
      <input type="search" name="q" id="pesquisa" value="<?= htmlspecialchars($qUrl) ?>" placeholder="O que procura? Nome, marca ou modelo" aria-label="Pesquisar produtos">
      <button type="submit" aria-label="Pesquisar">🔍</button>
    </form>

    <div class="acoes">
      <a class="ghost" href="index.php">Início</a>
      <a class="ghost" href="catalogo.php">Catálogo</a>
      <a href="login.php" id="entrar" class="ghost">Entrar / Registar</a>
      <div id="sessao" hidden>
        <span id="quem"></span>
        <a href="index.php#formPeca" id="irGestao" class="ghost" hidden>Gestão</a>
        <button type="button" id="sair" class="ghost">Sair</button>
      </div>
      <a href="carrinho.php" class="ghost" aria-label="Abrir página do carrinho">
        🛒 <span class="txt">Carrinho</span> <span id="contador" hidden>0</span>
      </a>
    </div>
  </div>

  <nav id="categorias" aria-label="Categorias de produtos">
    <a class="pilula <?= $paginaAtual === 'catalogo.php' && $catUrl === '' ? 'ativa' : '' ?>" href="catalogo.php">Todos os produtos</a>
    <a class="pilula <?= $catUrl === 'carro' ? 'ativa' : '' ?>" href="catalogo.php?cat=carro">Automóvel</a>
    <a class="pilula <?= $catUrl === 'portatil' ? 'ativa' : '' ?>" href="catalogo.php?cat=portatil">Computadores portáteis</a>
    <a class="pilula <?= $catUrl === 'torre' ? 'ativa' : '' ?>" href="catalogo.php?cat=torre">Computadores torre</a>
  </nav>
</header>

<div id="toasts" aria-live="polite" aria-label="Notificações"></div>

<script>
const $ = (s, ctx = document) => ctx.querySelector(s);
const NOMES_CAT = { carro: 'Automóvel', portatil: 'Computadores portáteis', torre: 'Computadores torre' };
const ICONES_TOAST = { sucesso: '✓', aviso: '!', erro: '✕', info: 'i' };

let CSRF = '', UTILIZADOR = null, PECAS = [], CARRINHO = [];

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
    if (f !== null && f !== undefined && f !== false) no.append(typeof f === 'string' ? document.createTextNode(f) : f);
  }
  return no;
}

const euros = v => Number(v || 0).toFixed(2).replace('.', ',') + ' €';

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
  const resp = await fetch(`conexao.php?acao=${encodeURIComponent(acao)}`, opcoes);
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) throw new Error(dados.erro || 'Ocorreu um erro no pedido.');
  return dados;
}

const chaveCarrinho = () => `pecacerta_carrinho_${UTILIZADOR ? UTILIZADOR.id : 'visitante'}`;
const guardarCarrinho = () => localStorage.setItem(chaveCarrinho(), JSON.stringify(CARRINHO));

function lerCarrinho() {
  try {
    const bruto = JSON.parse(localStorage.getItem(chaveCarrinho()) || '[]');
    CARRINHO = Array.isArray(bruto) ? bruto : [];
  } catch { CARRINHO = []; }
}

function opcoesPadrao(peca, atuais = {}) {
  const res = {};
  for (const op of (peca.opcoes || [])) res[op.nome] = op.valores.includes(atuais[op.nome]) ? atuais[op.nome] : op.valores[0];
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
  } catch {}
}

function atualizarContador() {
  const total = CARRINHO.reduce((s, i) => s + Number(i.quantidade || 0), 0);
  const badge = $('#contador');
  if (!badge) return;
  badge.hidden = total === 0;
  badge.textContent = String(total);
}

function adicionarAoCarrinho(peca, qtd = 1, escolhas = {}) {
  if (!peca || peca.stock <= 0) { toast('Este produto está temporariamente sem stock.', 'aviso'); return false; }
  const config = opcoesPadrao(peca, escolhas);
  const mesmo = CARRINHO.find(c => c.id === peca.id && JSON.stringify(c.configuracao || {}) === JSON.stringify(config));
  const totalPeca = CARRINHO.filter(c => c.id === peca.id).reduce((s, c) => s + c.quantidade, 0);
  if (totalPeca + qtd > peca.stock) { toast(`Stock máximo atingido para "${peca.nome}" (${peca.stock} un.).`, 'aviso'); return false; }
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
  const escolhas = opcoesPadrao(peca);
  const seletores = (peca.opcoes || []).map(op =>
    el('label', { text: op.nome + (op.unidade ? ` (${op.unidade})` : '') }, [
      el('select', { onchange: e => { escolhas[op.nome] = e.target.value; } },
        op.valores.map(v => el('option', { value: v, text: v }))
      )
    ])
  );
  $('#detCorpo').replaceChildren(
    el('div', { class: 'detalhe-box' }, [
      el('img', { src: `conexao.php?acao=ver&id=${peca.id}`, alt: peca.nome }),
      el('div', {}, [
        el('div', { class: 'cartao-meta', text: `${NOMES_CAT[peca.categoria] || peca.categoria} · ${peca.marca}` }),
        el('p', { text: peca.descricao || 'Sem descrição adicional.' }),
        el('p', { class: `stock ${peca.stock > 0 ? '' : 'esgotado'}`, text: peca.stock > 0 ? `Em stock (${peca.stock} un.)` : 'Esgotado' }),
        el('strong', { style: 'font-size:1.5rem;display:block;margin:.6rem 0', text: euros(peca.preco) }),
        ...seletores,
        el('button', {
          type: 'button', class: 'largo verde', disabled: peca.stock <= 0,
          text: peca.stock > 0 ? 'Adicionar ao carrinho' : 'Sem stock',
          onclick: () => { if (adicionarAoCarrinho(peca, 1, escolhas)) modal.hidden = true; }
        })
      ])
    ])
  );
  modal.hidden = false;
}

function criarCartao(p, { admin = false, onEditar = null, onApagar = null } = {}) {
  const semStock = p.stock <= 0;
  const foto = el('div', { class: 'foto' }, [
    el('img', { src: `conexao.php?acao=ver&id=${p.id}`, alt: p.nome, loading: 'lazy' }),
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
      el('button', { type: 'button', disabled: semStock, text: semStock ? 'Esgotado' : '+ Carrinho', onclick: () => adicionarAoCarrinho(p, 1) })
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

async function carregarEstado() {
  const est = await api('estado');
  CSRF = est.csrf;
  UTILIZADOR = est.utilizador;
  lerCarrinho();
  const entrar = $('#entrar'), sessao = $('#sessao'), irGestao = $('#irGestao');
  if (entrar && sessao) {
    entrar.hidden = Boolean(UTILIZADOR);
    sessao.hidden = !UTILIZADOR;
    if (UTILIZADOR) $('#quem').textContent = UTILIZADOR.nome;
    if (irGestao) irGestao.hidden = !UTILIZADOR || UTILIZADOR.perfil !== 'admin';
  }
}

async function iniciarApp(aoPronto) {
  $('#sair')?.addEventListener('click', async () => {
    try {
      await api('logout', new FormData());
      await carregarEstado();
      reconciliarCarrinho();
      toast('Sessão terminada com sucesso.', 'info');
      aoPronto?.();
    } catch (err) { toast(err.message, 'erro'); }
  });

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
</script>
