<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Carrinho — PeçaCerta</title>
  <link rel="stylesheet" href="ficheiros.css">
</head>
<body>
<?php require __DIR__ . '/topo.php'; ?>

<main>
  <div class="titulo-sec">
    <h1 style="margin:0;font-size:1.7rem">Carrinho de Compras</h1>
    <a class="btn sec" href="catalogo.php">← Continuar a comprar</a>
  </div>

  <!-- Carrinho vazio -->
  <section id="carrinhoVazio" class="vazio-box" hidden>
    <h2>O seu carrinho está vazio</h2>
    <p>Ainda não adicionou nenhum produto ao carrinho. Explore a nossa loja para encontrar os componentes certos.</p>
    <a class="btn verde" href="catalogo.php">Continuar a comprar</a>
  </section>

  <!-- Carrinho com produtos -->
  <div id="carrinhoConteudo" class="layout-duas-colunas" hidden>
    <section id="listaCarrinho" aria-label="Produtos no carrinho"></section>

    <aside class="resumo-sticky" aria-label="Resumo da encomenda">
      <h2>Resumo da Encomenda</h2>
      <div class="resumo-linha"><span>Subtotal dos produtos</span><span id="resSubtotal">0,00 €</span></div>
      <div class="resumo-linha"><span>Envio estimado (Standard)</span><span id="resEnvio">0,00 €</span></div>
      <div class="resumo-linha"><span>Descontos</span><span id="resDesconto">0,00 €</span></div>
      <div class="resumo-linha"><small>IVA incluído (23%)</small><small id="resIva">0,00 €</small></div>
      <div class="resumo-linha resumo-total"><span>Total</span><span id="resTotal">0,00 €</span></div>
      <p style="margin:.6rem 0 1rem"><small>Envio Standard gratuito em compras a partir de 100,00 €.</small></p>
      <a href="checkout.php" class="btn verde largo">Finalizar Compra</a>
    </aside>
  </div>
</main>

<footer>© <?= date('Y') ?> PeçaCerta — Componentes automóveis e informáticos</footer>

<script src="app.js"></script>
<script>
function desenharCarrinho() {
  const vazio = $('#carrinhoVazio');
  const conteudo = $('#carrinhoConteudo');
  const mapa = new Map(PECAS.map(p => [p.id, p]));
  const validos = CARRINHO.filter(it => mapa.has(it.id));

  vazio.hidden = validos.length > 0;
  conteudo.hidden = validos.length === 0;
  if (!validos.length) return;

  let subtotal = 0;
  const lista = $('#listaCarrinho');

  lista.replaceChildren(...validos.map((item, idx) => {
    const p = mapa.get(item.id);
    const subItem = p.preco * item.quantidade;
    subtotal += subItem;

    const seletoresOpcoes = (p.opcoes || []).map(op =>
      el('label', { style: 'margin:.4rem 0 0;font-size:.82rem', text: op.nome + (op.unidade ? ` (${op.unidade})` : '') }, [
        el('select', {
          onchange: e => {
            CARRINHO[idx].configuracao[op.nome] = e.target.value;
            guardarCarrinho();
            toast('Opção do produto atualizada.', 'info');
          }
        }, op.valores.map(v => el('option', { value: v, text: v, selected: item.configuracao?.[op.nome] === v })))
      ])
    );

    return el('article', { class: 'item-carrinho' }, [
      el('img', { src: `api.php?acao=ver&id=${p.id}`, alt: p.nome }),
      el('div', {}, [
        el('span', { class: 'cartao-meta', text: `${NOMES_CAT[p.categoria] || p.categoria} · ${p.marca}` }),
        el('h3', { style: 'margin:.2rem 0', text: p.nome }),
        el('p', { style: 'margin:0 0 .4rem;font-size:.88rem;color:var(--suave)', text: p.descricao || 'Componente certificado PeçaCerta.' }),
        el('small', { text: `Preço unitário: ${euros(p.preco)} · Stock disponível: ${p.stock}` }),
        ...seletoresOpcoes
      ]),
      el('div', { style: 'display:flex;flex-direction:column;align-items:flex-end;gap:.55rem' }, [
        el('strong', { style: 'font-size:1.15rem', text: euros(subItem) }),
        el('div', { class: 'qtd-box' }, [
          el('button', {
            type: 'button', 'aria-label': 'Diminuir quantidade', text: '−',
            onclick: () => alterarQuantidade(idx, -1, p.stock)
          }),
          el('span', { text: String(item.quantidade) }),
          el('button', {
            type: 'button', 'aria-label': 'Aumentar quantidade', text: '+',
            onclick: () => alterarQuantidade(idx, 1, p.stock)
          })
        ]),
        el('button', {
          type: 'button', class: 'sec', style: 'padding:.35rem .7rem;font-size:.8rem;color:var(--vermelho)',
          text: 'Remover',
          onclick: () => {
            CARRINHO.splice(idx, 1);
            guardarCarrinho();
            atualizarContador();
            desenharCarrinho();
            toast(`"${p.nome}" removido do carrinho.`, 'info');
          }
        })
      ])
    ]);
  }));

  const envio = calcularEnvio(subtotal, 'standard');
  const desconto = 0;
  const total = subtotal + envio - desconto;
  const ivaIncluido = total - (total / 1.23);

  $('#resSubtotal').textContent = euros(subtotal);
  $('#resEnvio').textContent = envio === 0 ? 'Grátis' : euros(envio);
  $('#resDesconto').textContent = euros(desconto);
  $('#resIva').textContent = euros(ivaIncluido);
  $('#resTotal').textContent = euros(total);
}

function alterarQuantidade(idx, delta, stockMax) {
  const item = CARRINHO[idx];
  const nova = item.quantidade + delta;
  if (nova < 1) return;
  const totalOutras = CARRINHO.reduce((s, c, i) => i !== idx && c.id === item.id ? s + c.quantidade : s, 0);
  if (totalOutras + nova > stockMax) {
    toast(`Apenas existem ${stockMax} unidade(s) disponíveis em stock.`, 'aviso');
    return;
  }
  item.quantidade = nova;
  guardarCarrinho();
  atualizarContador();
  desenharCarrinho();
}

iniciarApp(desenharCarrinho);
</script>
</body>
</html>
