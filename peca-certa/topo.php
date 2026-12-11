<?php
$paginaAtual = basename($_SERVER['PHP_SELF']);
$catUrl = $_GET['cat'] ?? '';
$qUrl = $_GET['q'] ?? '';
?>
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
      <button type="button" id="entrar" class="ghost">Entrar / Registar</button>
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

<!-- Janela modal: entrar / criar conta -->
<div class="sobreposicao" id="janelaConta" hidden>
  <div class="janela estreita" role="dialog" aria-modal="true" aria-labelledby="tituloConta">
    <div class="janela-topo">
      <h2 id="tituloConta">Entrar na sua conta</h2>
      <button type="button" id="fecharConta" class="icone" aria-label="Fechar">&#10005;</button>
    </div>
    <div class="separadores" role="tablist">
      <button type="button" role="tab" id="sepEntrar" aria-selected="true">Entrar</button>
      <button type="button" role="tab" id="sepRegistar" aria-selected="false">Criar conta</button>
    </div>
    <form id="formLogin">
      <label>Email <input type="email" name="email" required></label>
      <label>Password <input type="password" name="password" minlength="8" maxlength="72" required></label>
      <button type="submit" class="largo">Entrar</button>
    </form>
    <form id="formRegisto" hidden>
      <label>Nome <input name="nome" minlength="2" maxlength="80" required></label>
      <label>Email <input type="email" name="email" required></label>
      <label>Password (mínimo 8 caracteres) <input type="password" name="password" minlength="8" maxlength="72" required></label>
      <button type="submit" class="largo verde">Criar conta</button>
    </form>
  </div>
</div>

<!-- Contentor global de notificações Toast -->
<div id="toasts" aria-live="polite" aria-label="Notificações"></div>
