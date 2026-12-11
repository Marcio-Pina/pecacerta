<?php $titulo = 'Entrar / Registar — PeçaCerta'; require __DIR__ . '/topo.php'; ?>

<main>
  <section id="caixaLogin" class="caixa login-box">
    <h1 id="tituloConta" style="font-size:1.5rem;margin-bottom:1rem">Entrar na sua conta</h1>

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
  </section>

  <section id="jaAutenticado" class="vazio-box login-box" hidden>
    <h2>Já tem sessão iniciada</h2>
    <p id="infoSessao"></p>
    <a class="btn verde" href="index.php">Voltar à loja</a>
  </section>
</main>

<footer>© <?= date('Y') ?> PeçaCerta — Componentes automóveis e informáticos</footer>

<script>
const fLogin = $('#formLogin');
const fReg = $('#formRegisto');
const sepE = $('#sepEntrar');
const sepR = $('#sepRegistar');

function mudarAba(reg) {
  fLogin.hidden = reg;
  fReg.hidden = !reg;
  sepE.setAttribute('aria-selected', String(!reg));
  sepR.setAttribute('aria-selected', String(reg));
  $('#tituloConta').textContent = reg ? 'Criar nova conta' : 'Entrar na sua conta';
}

sepE.addEventListener('click', () => mudarAba(false));
sepR.addEventListener('click', () => mudarAba(true));

fLogin.addEventListener('submit', async e => {
  e.preventDefault();
  try {
    const r = await api('login', new FormData(fLogin));
    await carregarEstado();
    fundirVisitante();
    reconciliarCarrinho();
    toast(r.ok, 'sucesso');
    setTimeout(() => { location.href = 'index.php'; }, 700);
  } catch (err) {
    toast(err.message, 'erro');
  }
});

fReg.addEventListener('submit', async e => {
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

iniciarApp(() => {
  const autenticado = Boolean(UTILIZADOR);
  $('#caixaLogin').hidden = autenticado;
  $('#jaAutenticado').hidden = !autenticado;
  if (UTILIZADOR) $('#infoSessao').textContent = `Sessão ativa como ${UTILIZADOR.nome} (${UTILIZADOR.email}).`;
});
</script>
</body>
</html>
