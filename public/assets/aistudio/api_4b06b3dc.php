<?php
session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Lax']);
require __DIR__ . '/conexao.php';

const PASTA = __DIR__ . '/uploads';
const TAMANHO_MAX = 5 * 1024 * 1024; // 5 MB
const PASTA_DADOS = __DIR__ . '/dados'; // características guardadas em JSON (a base de dados não é alterada)
const TIPOS = [
    'image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp',
];

function responder(array $dados, int $codigo = 200): never {
    http_response_code($codigo);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($dados);
    exit;
}
function erro(string $msg, int $codigo = 400): never { responder(['erro' => $msg], $codigo); }

// Verificação de inputs
function texto(string $campo, int $min, int $max): string {
    $v = $_POST[$campo] ?? '';
    if (!is_string($v)) erro("Campo inválido: $campo");
    $v = trim($v);
    $n = mb_strlen($v);
    if ($n < $min || $n > $max) erro("O campo $campo deve ter entre $min e $max caracteres.");
    return $v;
}
function email(): string {
    $e = strtolower(texto('email', 5, 150));
    if (!filter_var($e, FILTER_VALIDATE_EMAIL)) erro('Email inválido.');
    return $e;
}
function password(): string {
    $p = $_POST['password'] ?? '';
    if (!is_string($p) || strlen($p) < 8 || strlen($p) > 72) erro('A password deve ter entre 8 e 72 caracteres.');
    return $p;
}

function atual(): ?array {
    global $pdo;
    if (empty($_SESSION['id'])) return null;
    $s = $pdo->prepare('SELECT id, nome, email, perfil FROM utilizadores WHERE id = ?');
    $s->execute([$_SESSION['id']]);
    return $s->fetch() ?: null;
}
function exigirLogin(): array { return atual() ?? erro('Inicie sessão.', 401); }
function exigirAdmin(): array {
    $u = exigirLogin();
    if ($u['perfil'] !== 'admin') erro('Acesso reservado ao administrador.', 403);
    return $u;
}
function peca(int $id): array {
    global $pdo;
    $s = $pdo->prepare('SELECT * FROM pecas WHERE id = ?');
    $s->execute([$id]);
    return $s->fetch() ?: erro('Peça não encontrada.', 404);
}
function dadosPeca(): array {
    $nome = texto('nome', 2, 100);
    $categoria = texto('categoria', 1, 10);
    if (!in_array($categoria, ['carro', 'portatil', 'torre'], true)) erro('Categoria inválida.');
    $marca = texto('marca', 1, 60);
    $descricao = texto('descricao', 0, 500);
    $preco = str_replace(',', '.', texto('preco', 1, 11));
    if (!preg_match('/^\d{1,7}(\.\d{1,2})?$/D', $preco)) erro('Preço inválido.');
    $stock = filter_var(texto('stock', 1, 6), FILTER_VALIDATE_INT, ['options' => ['min_range' => 0]]);
    if ($stock === false) erro('Stock inválido.');
    return [$nome, $categoria, $marca, $descricao, $preco, $stock];
}
function apagarDoDisco(string $nome): void {
    $caminho = PASTA . '/' . basename($nome);
    if (is_file($caminho)) unlink($caminho);
}

// ---- Características guardadas em ficheiros JSON, fora da base de dados ----
function lerJson(string $nome): array {
    $c = PASTA_DADOS . "/$nome.json";
    if (!is_file($c) || !($f = @fopen($c, 'r'))) return [];
    flock($f, LOCK_SH);
    $d = json_decode((string) stream_get_contents($f), true);
    flock($f, LOCK_UN);
    fclose($f);
    return is_array($d) ? $d : [];
}
// Define (ou remove, se vazio) o valor de uma chave; devolve false se não conseguir gravar
function guardar(string $nome, string $chave, array $valor): bool {
    if (!$valor && !is_file(PASTA_DADOS . "/$nome.json")) return true; // nada para guardar nem para apagar
    if (!is_dir(PASTA_DADOS) && !@mkdir(PASTA_DADOS, 0755, true)) return false;
    if (!is_file(PASTA_DADOS . '/.htaccess')) @file_put_contents(PASTA_DADOS . '/.htaccess', "Require all denied\n");
    $f = @fopen(PASTA_DADOS . "/$nome.json", 'c+');
    if (!$f) return false;
    flock($f, LOCK_EX);
    $d = json_decode((string) stream_get_contents($f), true);
    if (!is_array($d)) $d = [];
    if ($valor) $d[$chave] = $valor; else unset($d[$chave]);
    $ok = ftruncate($f, 0) && rewind($f) && fwrite($f, json_encode($d, JSON_UNESCAPED_UNICODE)) !== false;
    fflush($f);
    flock($f, LOCK_UN);
    fclose($f);
    return $ok;
}
// Características que o admin define para o produto, ex.: Capacidade (GB): 8, 16, 32
function validarOpcoes(): array {
    $bruto = texto('opcoes', 0, 10000);
    $lista = json_decode($bruto === '' ? '[]' : $bruto, true);
    if (!is_array($lista) || !array_is_list($lista) || count($lista) > 8) erro('Características inválidas (máximo 8 por produto).');
    $res = [];
    $nomes = [];
    foreach ($lista as $o) {
        if (!is_array($o) || !is_string($o['nome'] ?? null) || !is_string($o['unidade'] ?? '') || !is_array($o['valores'] ?? null)) erro('Característica inválida.');
        $nome = trim($o['nome']);
        $unidade = trim($o['unidade'] ?? '');
        if (mb_strlen($nome) < 1 || mb_strlen($nome) > 40) erro('O nome de cada característica deve ter entre 1 e 40 caracteres.');
        if (mb_strlen($unidade) > 10) erro('A unidade pode ter no máximo 10 caracteres.');
        if (isset($nomes[mb_strtolower($nome)])) erro("A característica \"$nome\" está repetida.");
        $nomes[mb_strtolower($nome)] = true;
        $valores = [];
        foreach ($o['valores'] as $v) {
            if (!is_string($v) && !is_int($v) && !is_float($v)) erro('Valor inválido.');
            $v = trim((string) $v);
            if ($v === '') continue;
            if (mb_strlen($v) > 30) erro('Cada valor pode ter no máximo 30 caracteres.');
            if (!in_array($v, $valores, true)) $valores[] = $v;
        }
        if (!$valores || count($valores) > 30) erro("A característica \"$nome\" precisa de 1 a 30 valores.");
        $res[] = ['nome' => $nome, 'unidade' => $unidade, 'valores' => $valores];
    }
    return $res;
}
// Confirma que o cliente escolheu um valor permitido em TODAS as características do produto
function validarConfiguracao(int $idPeca, mixed $escolhas): array {
    $opcoes = lerJson('opcoes')['p' . $idPeca] ?? [];
    if (!is_array($escolhas)) erro('Características inválidas.');
    $res = [];
    foreach ($opcoes as $o) {
        $v = $escolhas[$o['nome']] ?? null;
        if (!is_string($v) || !in_array($v, $o['valores'], true)) erro('Escolha um valor válido em: ' . $o['nome'] . '.');
        $res[] = ['nome' => $o['nome'], 'unidade' => $o['unidade'], 'valor' => $v];
        unset($escolhas[$o['nome']]);
    }
    if ($escolhas) erro('Foram enviadas características que este produto não tem.');
    return $res;
}

if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
$acao = is_string($_GET['acao'] ?? null) ? $_GET['acao'] : '';
$id = (int) (is_scalar($_REQUEST['id'] ?? null) ? $_REQUEST['id'] : 0);

$escrita = ['registar', 'login', 'logout', 'criar', 'editar', 'apagar', 'perfil', 'apagar_utilizador', 'finalizar', 'pagar', 'estado_encomenda'];
if (in_array($acao, $escrita, true)) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') erro('Método não permitido.', 405);
    if (!hash_equals($_SESSION['csrf'], (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
        erro('Sessão expirada. Atualize a página (ou o ficheiro é demasiado grande).', 403);
    }
}

try {
    switch ($acao) {
        case 'estado':
            responder(['utilizador' => atual(), 'csrf' => $_SESSION['csrf']]);

        case 'registar':
            $nome = texto('nome', 2, 80);
            $mail = email();
            $hash = password_hash(password(), PASSWORD_DEFAULT);
            // A primeira conta criada fica como administrador
            $perfil = $pdo->query('SELECT COUNT(*) FROM utilizadores')->fetchColumn() == 0 ? 'admin' : 'utilizador';
            $pdo->prepare('INSERT INTO utilizadores (nome, email, password_hash, perfil) VALUES (?,?,?,?)')
                ->execute([$nome, $mail, $hash, $perfil]);
            responder(['ok' => 'Conta criada. Já pode iniciar sessão.']);

        case 'login':
            $s = $pdo->prepare('SELECT id, password_hash FROM utilizadores WHERE email = ?');
            $s->execute([email()]);
            $u = $s->fetch();
            if (!$u || !password_verify(password(), $u['password_hash'])) erro('Email ou password incorretos.', 401);
            session_regenerate_id(true);
            $_SESSION['id'] = $u['id'];
            responder(['ok' => 'Sessão iniciada.']);

        case 'logout':
            $_SESSION = [];
            session_destroy();
            responder(['ok' => 'Sessão terminada.']);

        case 'listar': // Catálogo público: qualquer visitante pode consultar
            $opcoes = lerJson('opcoes');
            $pecas = $pdo->query('SELECT id, nome, categoria, marca, descricao, preco, stock FROM pecas ORDER BY id DESC')->fetchAll();
            foreach ($pecas as &$linha) $linha['opcoes'] = $opcoes['p' . $linha['id']] ?? [];
            unset($linha);
            responder(['pecas' => $pecas]);

        case 'criar':
            exigirAdmin();
            $dados = dadosPeca();
            $opcoes = validarOpcoes();
            $up = $_FILES['imagem'] ?? null;
            if (!$up || $up['error'] !== UPLOAD_ERR_OK) erro('Escolha uma imagem válida (verifique o tamanho).');
            if ($up['size'] > TAMANHO_MAX) erro('A imagem excede 5 MB.');
            $mime = (new finfo(FILEINFO_MIME_TYPE))->file($up['tmp_name']);
            if (!isset(TIPOS[$mime])) erro('Apenas são permitidas imagens JPG, PNG ou WEBP.');
            if (!is_dir(PASTA)) mkdir(PASTA, 0755, true);
            if (!is_file(PASTA . '/.htaccess')) file_put_contents(PASTA . '/.htaccess', "Require all denied\n");
            $ficheiro = bin2hex(random_bytes(16)) . '.' . TIPOS[$mime];
            if (!move_uploaded_file($up['tmp_name'], PASTA . "/$ficheiro")) erro('Falha ao guardar a imagem.', 500);
            $pdo->beginTransaction();
            $pdo->prepare('INSERT INTO pecas (nome, categoria, marca, descricao, preco, stock, imagem, tipo_mime) VALUES (?,?,?,?,?,?,?,?)')
                ->execute([...$dados, $ficheiro, $mime]);
            if (!guardar('opcoes', 'p' . $pdo->lastInsertId(), $opcoes)) {
                $pdo->rollBack();
                apagarDoDisco($ficheiro);
                erro('Não foi possível guardar as características (verifique as permissões da pasta do projeto).', 500);
            }
            $pdo->commit();
            responder(['ok' => 'Peça adicionada.']);

        case 'editar':
            exigirAdmin();
            peca($id);
            $dados = dadosPeca();
            $opcoes = validarOpcoes();
            $pdo->beginTransaction();
            $pdo->prepare('UPDATE pecas SET nome=?, categoria=?, marca=?, descricao=?, preco=?, stock=? WHERE id=?')
                ->execute([...$dados, $id]);
            if (!guardar('opcoes', 'p' . $id, $opcoes)) {
                $pdo->rollBack();
                erro('Não foi possível guardar as características (verifique as permissões da pasta do projeto).', 500);
            }
            $pdo->commit();
            responder(['ok' => 'Peça atualizada.']);

        case 'apagar':
            exigirAdmin();
            $p = peca($id);
            $pdo->prepare('DELETE FROM pecas WHERE id = ?')->execute([$id]);
            guardar('opcoes', 'p' . $id, []);
            apagarDoDisco($p['imagem']);
            responder(['ok' => 'Peça apagada.']);

        case 'ver': // Imagem do produto (pública, tal como o catálogo)
            $p = peca($id);
            $caminho = PASTA . '/' . basename($p['imagem']);
            if (!is_file($caminho)) erro('Imagem não encontrada.', 404);
            header('Content-Type: ' . $p['tipo_mime']);
            header('Content-Length: ' . filesize($caminho));
            header('X-Content-Type-Options: nosniff');
            readfile($caminho);
            exit;

        case 'finalizar': // Carrinho: cria TODAS as encomendas ou nenhuma
            $u = exigirLogin();
            $destinatario = texto('destinatario', 2, 80);
            $telefone = texto('telefone', 9, 9);
            if (!preg_match('/^[29]\d{8}$/D', $telefone)) erro('Telefone inválido (9 dígitos).');
            $rua = texto('rua', 3, 120);
            $numero = texto('numero', 1, 10);
            $andar = texto('andar', 0, 20);
            $cp = texto('codigo_postal', 8, 8);
            if (!preg_match('/^\d{4}-\d{3}$/D', $cp)) erro('Código postal inválido (ex.: 1000-001).');
            $localidade = texto('localidade', 2, 60);
            // Códigos postais começados por 9 são da Madeira e dos Açores
            $regiao = $cp[0] === '9' ? 'ilhas' : 'continente';
            $pagamento = texto('pagamento', 1, 12);
            if (!in_array($pagamento, ['mbway', 'multibanco', 'cobranca'], true)) erro('Método de pagamento inválido.');
            // Prazo estimado: 3 dias no continente, 7 nas ilhas
            $entrega = (new DateTime('now', new DateTimeZone('UTC')))->modify($regiao === 'ilhas' ? '+7 days' : '+3 days')->format('Y-m-d H:i:s');

            $bruto = json_decode(texto('itens', 2, 20000), true);
            if (!is_array($bruto) || !array_is_list($bruto) || !$bruto || count($bruto) > 20) erro('O carrinho está vazio ou tem artigos a mais (máximo 20).');
            $itens = [];
            foreach ($bruto as $it) {
                if (!is_array($it)) erro('Artigo inválido.');
                $pid = filter_var($it['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
                $qtd = filter_var($it['quantidade'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 100]]);
                if ($pid === false || $qtd === false) erro('Artigo ou quantidade inválidos (1 a 100).');
                $itens[] = ['id' => $pid, 'quantidade' => $qtd, 'configuracao' => validarConfiguracao($pid, $it['configuracao'] ?? [])];
            }

            // Pagamento SIMULADO: MB WAY e Multibanco ficam pagos, à cobrança fica pendente
            $estado = $pagamento === 'cobranca' ? 'pendente' : 'paga';
            $pdo->beginTransaction();
            $criadas = [];
            $totalCent = 0;
            foreach ($itens as $it) {
                $p = peca($it['id']);
                // Só desconta se ainda houver stock suficiente
                $s = $pdo->prepare('UPDATE pecas SET stock = stock - ? WHERE id = ? AND stock >= ?');
                $s->execute([$it['quantidade'], $it['id'], $it['quantidade']]);
                if ($s->rowCount() !== 1) { $pdo->rollBack(); erro('Stock insuficiente para: ' . $p['nome'] . '.'); }
                // O total é calculado no servidor, nunca aceite do navegador
                $cent = (int) round((float) $p['preco'] * 100) * $it['quantidade'];
                $total = number_format($cent / 100, 2, '.', '');
                $pdo->prepare('INSERT INTO encomendas (utilizador_id, peca_nome, peca_id, quantidade, total, destinatario, telefone, rua, numero, andar, codigo_postal, localidade, regiao, pagamento, estado, entrega_prevista)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
                    ->execute([$u['id'], $p['nome'], $it['id'], $it['quantidade'], $total, $destinatario, $telefone, $rua, $numero, $andar, $cp, $localidade, $regiao, $pagamento, $estado, $entrega]);
                $criadas[] = ['id' => (int) $pdo->lastInsertId(), 'peca_nome' => $p['nome'], 'quantidade' => $it['quantidade'], 'total' => $total, 'configuracao' => $it['configuracao']];
                $totalCent += $cent;
            }
            foreach ($criadas as $c) {
                if (!guardar('configuracoes', 'e' . $c['id'], $c['configuracao'])) {
                    $pdo->rollBack();
                    erro('Não foi possível guardar as características da encomenda (verifique as permissões da pasta do projeto).', 500);
                }
            }
            $pdo->commit();
            responder(['ok' => 'Encomenda registada.', 'estado' => $estado, 'entrega_prevista' => $entrega,
                'total' => number_format($totalCent / 100, 2, '.', ''), 'encomendas' => $criadas]);

        case 'encomendas':
            $u = exigirLogin();
            $s = $pdo->prepare('SELECT * FROM encomendas WHERE utilizador_id = ? OR ? = 1 ORDER BY id DESC');
            $s->execute([$u['id'], $u['perfil'] === 'admin' ? 1 : 0]);
            $configuracoes = lerJson('configuracoes');
            $encomendas = $s->fetchAll();
            foreach ($encomendas as &$linha) $linha['configuracao'] = $configuracoes['e' . $linha['id']] ?? [];
            unset($linha);
            responder(['encomendas' => $encomendas]);

        case 'pagar': // Pagamento SIMULADO: não movimenta dinheiro
            $u = exigirLogin();
            $s = $pdo->prepare("UPDATE encomendas SET estado = 'paga' WHERE id = ? AND utilizador_id = ? AND estado = 'pendente' AND pagamento <> 'cobranca'");
            $s->execute([$id, $u['id']]);
            if ($s->rowCount() !== 1) erro('Não é possível pagar esta encomenda.');
            responder(['ok' => 'Pagamento simulado com sucesso.']);

        case 'estado_encomenda':
            exigirAdmin();
            $estado = texto('estado', 1, 10);
            if (!in_array($estado, ['paga', 'enviada', 'entregue', 'cancelada'], true)) erro('Estado inválido.');
            $pdo->beginTransaction();
            $s = $pdo->prepare('SELECT * FROM encomendas WHERE id = ? FOR UPDATE');
            $s->execute([$id]);
            $e = $s->fetch();
            if (!$e || in_array($e['estado'], ['entregue', 'cancelada'], true)) { $pdo->rollBack(); erro('Esta encomenda já não pode ser alterada.'); }
            $pdo->prepare('UPDATE encomendas SET estado = ? WHERE id = ?')->execute([$estado, $id]);
            if ($estado === 'cancelada') {
                $pdo->prepare('UPDATE pecas SET stock = stock + ? WHERE id = ?')->execute([$e['quantidade'], $e['peca_id']]);
            }
            $pdo->commit();
            responder(['ok' => 'Estado atualizado.']);

        case 'utilizadores':
            exigirAdmin();
            responder(['utilizadores' => $pdo->query('SELECT id, nome, email, perfil FROM utilizadores ORDER BY id')->fetchAll()]);

        case 'perfil':
            $u = exigirAdmin();
            $perfil = $_POST['perfil'] ?? '';
            if (!in_array($perfil, ['admin', 'utilizador'], true)) erro('Perfil inválido.');
            if ($id === (int) $u['id']) erro('Não pode alterar o seu próprio perfil.');
            $pdo->prepare('UPDATE utilizadores SET perfil = ? WHERE id = ?')->execute([$perfil, $id]);
            responder(['ok' => 'Perfil alterado.']);

        case 'apagar_utilizador':
            $u = exigirAdmin();
            if ($id === (int) $u['id']) erro('Não pode apagar a sua própria conta.');
            $pdo->prepare('DELETE FROM utilizadores WHERE id = ?')->execute([$id]);
            responder(['ok' => 'Utilizador apagado.']);

        default:
            erro('Ação desconhecida.', 404);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') erro('Esse email já está registado.', 409);
    error_log($e->getMessage());
    erro('Erro na base de dados.', 500);
}
