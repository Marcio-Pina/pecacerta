<!DOCTYPE html>
<html lang="pt">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Finalizar Compra — PeçaCerta</title>
  <link rel="stylesheet" href="ficheiros.css">
</head>
<body>
<?php require __DIR__ . '/topo.php'; ?>

<main>
  <div class="titulo-sec">
    <h1 style="margin:0;font-size:1.7rem">Finalizar Compra</h1>
    <a class="btn sec" href="carrinho.php">← Voltar ao carrinho</a>
  </div>

  <!-- Caso não existam produtos no carrinho -->
  <section id="checkoutVazio" class="vazio-box" hidden>
    <h2>Não existem artigos para finalizar</h2>
    <p>Adicione primeiro produtos ao seu carrinho antes de avançar para o checkout.</p>
    <a class="btn verde" href="catalogo.php">Ir para o catálogo</a>
  </section>

  <!-- Formulário de checkout e resumo final -->
  <form id="formCheckout" class="layout-duas-colunas" novalidate hidden>
    <div style="display:flex;flex-direction:column;gap:1.2rem">
      <section class="caixa" style="margin-top:0">
        <h2>1. Dados de contacto e entrega</h2>
        <label>Nome completo *
          <input name="nome_completo" minlength="3" maxlength="100" required>
        </label>
        <div class="duas">
          <label>Email *
            <input type="email" name="email" required>
          </label>
          <label>Número de telemóvel *
            <input type="tel" name="telemovel" placeholder="Ex.: 912345678" required>
          </label>
        </div>
        <label>Morada *
          <input name="morada" minlength="5" maxlength="180" placeholder="Rua, número, andar" required>
        </label>
        <div class="duas">
          <label>Código postal *
            <input name="codigo_postal" placeholder="Ex.: 1000-001" required>
          </label>
          <label>Localidade *
            <input name="localidade" minlength="2" maxlength="80" required>
          </label>
        </div>
        <label>País *
          <input name="pais" value="Portugal" minlength="2" maxlength="60" required>
        </label>
      </section>

      <section class="caixa" style="margin-top:0">
        <h2>2. Método de entrega</h2>
        <label class="metodo">
          <input type="radio" name="metodo_entrega" value="standard" checked>
          <span><strong>Envio Standard (2–3 dias úteis)</strong><br><small>4,90 € (Grátis a partir de 100,00 €)</small></span>
        </label>
        <label class="metodo">
          <input type="radio" name="metodo_entrega" value="expresso">
          <span><strong>Envio Expresso (24h úteis)</strong><br><small>9,90 €</small></span>
        </label>
        <label class="metodo">
          <input type="radio" name="metodo_entrega" value="ilhas">
          <span><strong>Madeira e Açores (5–7 dias úteis)</strong><br><small>12,90 €</small></span>
        </label>
        <label class="metodo">
          <input type="radio" name="metodo_entrega" value="loja">
          <span><strong>Levantamento em loja</strong><br><small>Grátis · Pronto no próprio dia</small></span>
        </label>
      </section>

      <section class="caixa" style="margin-top:0">
        <h2>3. Método de pagamento (simulação)</h2>
        <label class="metodo">
          <input type="radio" name="pagamento" value="mbway" checked>
          <span><strong>MB WAY</strong><br><small>Pedido de pagamento simulado, sem cobrança real.</small></span>
        </label>
        <label class="metodo">
          <input type="radio" name="pagamento" value="multibanco">
          <span><strong>Referência Multibanco</strong><br><small>Entidade e referência geradas para simulação.</small></span>
        </label>
        <label class="metodo">
          <input type="radio" name="pagamento" value="cobranca">
          <span><strong>Pagamento à cobrança</strong><br><small>Pagamento no ato de entrega.</small></span>
        </label>
        <label style="margin-top:.8rem">Observações adicionais (opcional)
          <textarea name="observacoes" rows="3" maxlength="500" placeholder="Horário preferencial, indicações para o estafeta..."></textarea>
        </label>
      </section>
    </div>

    <aside class="resumo-sticky" aria-label="Resumo final da encomenda">
      <h2>Resumo da Encomenda</h2>
      <div id="resumoItens" style="margin-bottom:.8rem"></div>
      <div class="resumo-linha"><span>Subtotal</span><span id="chkSubtotal">0,00 €</span></div>
      <div class="resumo-linha"><span>Envio</span><span id="chkEnvio">0,00 €</span></div>
      <div class="resumo-linha"><small>IVA incluído (23%)</small><small id="chkIva">0,00 €</small></div>
      <div class="resumo-linha resumo-total"><span>Total a pagar</span><span id="chkTotal">0,00 €</span></div>
      <button type="submit" id="btnConfirmar" class="verde largo" style="margin-top:1rem">Confirmar Encomenda</button>
    </aside>
  </form>

  <!-- Página de sucesso após confirmação -->
  <section id="confirmacao" class="caixa" hidden>
    <span class="etiqueta">Encomenda confirmada</span>
    <h2 style="margin-top:.6rem">Obrigado pela sua encomenda!</h2>
    <p>A sua encomenda foi registada com o número de referência <strong id="confRef"></strong>.</p>
    <div id="confDetalhes" class="caixa" style="background:var(--campo);box-shadow:none"></div>
    <div style="display:flex;gap:.8rem;flex-wrap:wrap;margin-top:1.2rem">
      <a class="btn verde" href="catalogo.php">Continuar a comprar</a>
      <a class="btn sec" href="index.php#secEncomendas">Ver as minhas encomendas</a>
    </div>
  </section>
</main>

<footer>© <?= date('Y') ?> PeçaCerta — Componentes automóveis e informáticos</footer>

<script src="app.js"></script>
<script>
let SUBTOTAL_ATUAL = 0;

function atualizarResumoCheckout() {
  const mapa = new Map(PECAS.map(p => [p.id, p]));
  const itens = CARRINHO.filter(it => mapa.has(it.id));

  if (!$('#confirmacao').hidden) return;
  $('#checkoutVazio').hidden = itens.length > 0;
  $('#formCheckout').hidden = itens.length === 0;
  if (!itens.length) return;

  const form = $('#formCheckout');
  if (UTILIZADOR) {
    if (!form.nome_completo.value) form.nome_completo.value = UTILIZADOR.nome || '';
    if (!form.email.value) form.email.value = UTILIZADOR.email || '';
  }

  SUBTOTAL_ATUAL = 0;
  $('#resumoItens').replaceChildren(...itens.map(it => {
    const p = mapa.get(it.id);
    const linha = p.preco * it.quantidade;
    SUBTOTAL_ATUAL += linha;
    const ops = Object.entries(it.configuracao || {}).map(([k, v]) => `${k}: ${v}`).join(' · ');
    return el('div', { style: 'padding:.45rem 0;border-bottom:1px solid var(--cinza)' }, [
      el('div', { class: 'resumo-linha', style: 'padding:0' }, [
        el('strong', { text: `${it.quantidade}x ${p.nome}` }),
        el('span', { text: euros(linha) })
      ]),
      ops ? el('small', { text: ops }) : null
    ]);
  }));

  atualizarTotaisEnvio();
}

function atualizarTotaisEnvio() {
  const metodo = $('#formCheckout').metodo_entrega.value;
  const envio = calcularEnvio(SUBTOTAL_ATUAL, metodo);
  const total = SUBTOTAL_ATUAL + envio;
  const iva = total - (total / 1.23);

  $('#chkSubtotal').textContent = euros(SUBTOTAL_ATUAL);
  $('#chkEnvio').textContent = envio === 0 ? 'Grátis' : euros(envio);
  $('#chkIva').textContent = euros(iva);
  $('#chkTotal').textContent = euros(total);
}

function limparErros(form) {
  form.querySelectorAll('.campo-erro').forEach(c => c.classList.remove('campo-erro'));
  form.querySelectorAll('.msg-erro').forEach(m => m.remove());
}

function marcarErro(campo, mensagem) {
  campo.classList.add('campo-erro');
  campo.parentElement.append(el('span', { class: 'msg-erro', text: mensagem }));
}

function validarFormulario(form) {
  limparErros(form);
  let primeiroErro = null;

  const checar = (nome, ok, msg) => {
    if (!ok) {
      marcarErro(form[nome], msg);
      if (!primeiroErro) primeiroErro = msg;
    }
  };

  const tel = form.telemovel.value.replace(/\s+/g, '');
  const pais = form.pais.value.trim().toLowerCase();
  const cp = form.codigo_postal.value.trim();

  checar('nome_completo', form.nome_completo.value.trim().length >= 3, 'Indique o nome completo (mín. 3 letras).');
  checar('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.value.trim()), 'Indique um email válido.');
  checar('telemovel', /^(?:\+351)?[29]\d{8}$/.test(tel), 'Telemóvel inválido (ex.: 912345678).');
  checar('morada', form.morada.value.trim().length >= 5, 'Indique a morada completa.');
  checar('codigo_postal', pais === 'portugal' ? /^\d{4}-\d{3}$/.test(cp) : cp.length >= 3, 'Código postal inválido (ex.: 1000-001).');
  checar('localidade', form.localidade.value.trim().length >= 2, 'Indique a localidade.');
  checar('pais', form.pais.value.trim().length >= 2, 'Indique o país.');

  if (primeiroErro) {
    toast(primeiroErro, 'aviso');
    return false;
  }
  return true;
}

$('#formCheckout').addEventListener('change', e => {
  if (e.target.name === 'metodo_entrega') atualizarTotaisEnvio();
});

$('#formCheckout').addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target;
  if (!validarFormulario(form)) return;

  const btn = $('#btnConfirmar');
  btn.disabled = true;
  btn.textContent = 'A registar encomenda...';

  const fd = new FormData(form);
  fd.set('itens', JSON.stringify(CARRINHO));

  try {
    const r = await api('finalizar', fd);
    CARRINHO = [];
    guardarCarrinho();
    atualizarContador();
    toast(r.ok, 'sucesso');

    form.hidden = true;
    $('#confirmacao').hidden = false;
    $('#confRef').textContent = r.referencia;

    const linhas = (r.encomendas || []).map(item => {
      const cfg = (item.configuracao || []).map(c => `${c.nome}: ${c.valor}${c.unidade ? ' ' + c.unidade : ''}`).join(' · ');
      return el('div', { class: 'resumo-linha' }, [
        el('span', { text: `${item.quantidade}x ${item.peca_nome}${cfg ? ' (' + cfg + ')' : ''}` }),
        el('strong', { text: euros(item.subtotal) })
      ]);
    });

    $('#confDetalhes').replaceChildren(
      el('p', { style: 'margin:0 0 .6rem', text: `Destinatário: ${form.nome_completo.value.trim()} · ${form.morada.value.trim()}, ${form.codigo_postal.value.trim()} ${form.localidade.value.trim()} (${form.pais.value.trim()})` }),
      el('p', { style: 'margin:0 0 .8rem', text: `Entrega: ${form.metodo_entrega.value} · Pagamento: ${form.pagamento.value} (simulado)` }),
      ...linhas,
      el('div', { class: 'resumo-linha', style: 'margin-top:.5rem' }, [el('span', { text: 'Envio' }), el('span', { text: Number(r.envio) === 0 ? 'Grátis' : euros(r.envio) })]),
      el('div', { class: 'resumo-linha resumo-total' }, [el('span', { text: 'Total da encomenda' }), el('span', { text: euros(r.total) })])
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    toast(err.message, 'erro');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Confirmar Encomenda';
  }
});

iniciarApp(atualizarResumoCheckout);
</script>
</body>
</html>
