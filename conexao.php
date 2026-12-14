<?php
// Ligação à base de dados (XAMPP / MySQL) e ponte de dados da loja
$host = 'localhost';
$bd   = 'pecacerta';
$user = 'root';
$pass = '';

session_start(['cookie_httponly' => true, 'cookie_samesite' => 'Lax']);

const PASTA = __DIR__ . '/uploads';
const PASTA_DADOS = __DIR__ . '/dados';
const TAMANHO_MAX = 5 * 1024 * 1024;
const TIPOS = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

function responder(array $dados, int $codigo = 200): never {
    http_response_code($codigo);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}
function erro(string $msg, int $codigo = 400): never { responder(['erro' => $msg], $codigo); }

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$bd;charset=utf8mb4",
        $user,
        $pass,
        [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]
    );
} catch (PDOException $e) {
    error_log($e->getMessage());
    erro('Erro na ligação à base de dados.', 500);
}

// Se for incluído noutro ficheiro sem ação na URL, apenas disponibiliza $pdo
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') !== 'conexao.php' && !isset($_GET['acao'])) {
    return;
}

function texto(string $campo, int $min, int $max): string {
    $v = $_POST[$campo] ?? '';
    if (!is_string($v)) erro("Campo inválido: $campo");
    $v = trim($v);
    $n = mb_strlen($v);
    if ($n < $min || $n > $max) erro("O campo $campo deve ter entre $min e $max caracteres.");
    return $v;
}
function emailInput(): string {
    $e = strtolower(texto('email', 5, 150));
    if (!filter_var($e, FILTER_VALIDATE_EMAIL)) erro('Email inválido.');
    return $e;
}
function passwordInput(): string {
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
function exigirLogin(): array { return atual() ?? erro('Inicie sessão para continuar.', 401); }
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
    $destaque = !empty($_POST['destaque']) ? 1 : 0;
    return [$nome, $categoria, $marca, $descricao, $preco, $stock, $destaque];
}
function apagarDoDisco(string $nome): void {
    $caminho = PASTA . '/' . basename($nome);
    if (is_file($caminho)) unlink($caminho);
}

function lerJson(string $nome): array {
    $c = PASTA_DADOS . "/$nome.json";
    if (!is_file($c) || !($f = @fopen($c, 'r'))) return [];
    flock($f, LOCK_SH);
    $d = json_decode((string) stream_get_contents($f), true);
    flock($f, LOCK_UN);
    fclose($f);
    return is_array($d) ? $d : [];
}
function guardar(string $nome, string $chave, array $valor): bool {
    if (!$valor && !is_file(PASTA_DADOS . "/$nome.json")) return true;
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

function validarOpcoes(): array {
    $bruto = texto('opcoes', 0, 10000);
    $lista = json_decode($bruto === '' ? '[]' : $bruto, true);
    if (!is_array($lista) || !array_is_list($lista) || count($lista) > 8) erro('Características inválidas (máximo 8).');
    $res = [];
    $nomes = [];
    foreach ($lista as $o) {
        if (!is_array($o) || !is_string($o['nome'] ?? null) || !is_string($o['unidade'] ?? '') || !is_array($o['valores'] ?? null)) erro('Característica inválida.');
        $nome = trim($o['nome']);
        $unidade = trim($o['unidade'] ?? '');
        if (mb_strlen($nome) < 1 || mb_strlen($nome) > 40) erro('Nome de característica inválido.');
        if (mb_strlen($unidade) > 10) erro('Unidade demasiado longa.');
        if (isset($nomes[mb_strtolower($nome)])) erro("Característica repetida: $nome.");
        $nomes[mb_strtolower($nome)] = true;
        $valores = [];
        foreach ($o['valores'] as $v) {
            $v = trim((string) $v);
            if ($v !== '' && mb_strlen($v) <= 30 && !in_array($v, $valores, true)) $valores[] = $v;
        }
        if (!$valores || count($valores) > 30) erro("A característica \"$nome\" precisa de 1 a 30 valores.");
        $res[] = ['nome' => $nome, 'unidade' => $unidade, 'valores' => $valores];
    }
    return $res;
}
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
    if ($escolhas) erro('Características inválidas enviadas.');
    return $res;
}

if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
$acao = is_string($_GET['acao'] ?? null) ? $_GET['acao'] : '';
$id = (int) (is_scalar($_REQUEST['id'] ?? null) ? $_REQUEST['id'] : 0);

$escrita = ['registar', 'login', 'logout', 'criar', 'editar', 'apagar', 'perfil', 'apagar_utilizador', 'finalizar', 'pagar', 'estado_encomenda'];
if (in_array($acao, $escrita, true)) {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') erro('Método não permitido.', 405);
    if (!hash_equals($_SESSION['csrf'], (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
        erro('Sessão expirada. Atualize a página.', 403);
    }
}

try {
    switch ($acao) {
        case 'estado':
            responder(['utilizador' => atual(), 'csrf' => $_SESSION['csrf']]);

        case 'registar':
            $nome = texto('nome', 2, 80);
            $mail = emailInput();
            $hash = password_hash(passwordInput(), PASSWORD_DEFAULT);
            $perfil = $pdo->query('SELECT COUNT(*) FROM utilizadores')->fetchColumn() == 0 ? 'admin' : 'utilizador';
            $pdo->prepare('INSERT INTO utilizadores (nome, email, password_hash, perfil) VALUES (?,?,?,?)')
                ->execute([$nome, $mail, $hash, $perfil]);
            responder(['ok' => 'Conta criada. Já pode iniciar sessão.']);

        case 'login':
            $s = $pdo->prepare('SELECT id, password_hash FROM utilizadores WHERE email = ?');
            $s->execute([emailInput()]);
            $u = $s->fetch();
            if (!$u || !password_verify(passwordInput(), $u['password_hash'])) erro('Email ou password incorretos.', 401);
            session_regenerate_id(true);
            $_SESSION['id'] = $u['id'];
            responder(['ok' => 'Login efetuado com sucesso.']);

        case 'logout':
            $_SESSION = [];
            session_destroy();
            responder(['ok' => 'Sessão terminada.']);

        case 'listar':
            $opcoes = lerJson('opcoes');
            $pecas = $pdo->query('SELECT id, nome, categoria, marca, descricao, preco, stock, destaque, criado_em FROM pecas ORDER BY id DESC')->fetchAll();
            foreach ($pecas as &$linha) {
                $linha['preco'] = (float) $linha['preco'];
                $linha['stock'] = (int) $linha['stock'];
                $linha['destaque'] = (bool) $linha['destaque'];
                $linha['opcoes'] = $opcoes['p' . $linha['id']] ?? [];
            }
            unset($linha);
            responder(['pecas' => $pecas]);

        case 'criar':
            exigirAdmin();
            $dados = dadosPeca();
            $opcoes = validarOpcoes();
            $up = $_FILES['imagem'] ?? null;
            if (!$up || $up['error'] !== UPLOAD_ERR_OK) erro('Escolha uma imagem válida.');
            if ($up['size'] > TAMANHO_MAX) erro('A imagem excede 5 MB.');
            $mime = (new finfo(FILEINFO_MIME_TYPE))->file($up['tmp_name']);
            if (!isset(TIPOS[$mime])) erro('Apenas são permitidas imagens JPG, PNG ou WEBP.');
            if (!is_dir(PASTA)) mkdir(PASTA, 0755, true);
            if (!is_file(PASTA . '/.htaccess')) file_put_contents(PASTA . '/.htaccess', "Require all denied\n");
            $ficheiro = bin2hex(random_bytes(16)) . '.' . TIPOS[$mime];
            if (!move_uploaded_file($up['tmp_name'], PASTA . "/$ficheiro")) erro('Falha ao guardar imagem.', 500);
            $pdo->beginTransaction();
            $pdo->prepare('INSERT INTO pecas (nome, categoria, marca, descricao, preco, stock, destaque, imagem, tipo_mime) VALUES (?,?,?,?,?,?,?,?,?)')
                ->execute([...$dados, $ficheiro, $mime]);
            if (!guardar('opcoes', 'p' . $pdo->lastInsertId(), $opcoes)) {
                $pdo->rollBack();
                apagarDoDisco($ficheiro);
                erro('Erro ao guardar características.', 500);
            }
            $pdo->commit();
            responder(['ok' => 'Peça adicionada com sucesso.']);

        case 'editar':
            exigirAdmin();
            peca($id);
            $dados = dadosPeca();
            $opcoes = validarOpcoes();
            $pdo->beginTransaction();
            $pdo->prepare('UPDATE pecas SET nome=?, categoria=?, marca=?, descricao=?, preco=?, stock=?, destaque=? WHERE id=?')
                ->execute([...$dados, $id]);
            if (!guardar('opcoes', 'p' . $id, $opcoes)) {
                $pdo->rollBack();
                erro('Erro ao guardar características.', 500);
            }
            $pdo->commit();
            responder(['ok' => 'Alterações guardadas.']);

        case 'apagar':
            exigirAdmin();
            $p = peca($id);
            $pdo->prepare('DELETE FROM pecas WHERE id = ?')->execute([$id]);
            guardar('opcoes', 'p' . $id, []);
            apagarDoDisco($p['imagem']);
            responder(['ok' => 'Peça apagada.']);

        case 'ver':
            $p = peca($id);
            $caminho = PASTA . '/' . basename($p['imagem']);
            if (!is_file($caminho)) erro('Imagem não encontrada.', 404);
            header('Content-Type: ' . $p['tipo_mime']);
            header('Content-Length: ' . filesize($caminho));
            header('X-Content-Type-Options: nosniff');
            readfile($caminho);
            exit;

        case 'finalizar':
            $u = atual();
            $nomeCompleto = texto('nome_completo', 3, 100);
            $mail = emailInput();
            $telemovel = preg_replace('/\s+/', '', texto('telemovel', 9, 15));
            if (!preg_match('/^(?:\+351)?[29]\d{8}$/D', $telemovel)) erro('Número de telemóvel inválido (9 dígitos).');
            $morada = texto('morada', 5, 180);
            $cp = texto('codigo_postal', 3, 12);
            $localidade = texto('localidade', 2, 80);
            $pais = texto('pais', 2, 60);
            if (mb_strtolower($pais) === 'portugal' && !preg_match('/^\d{4}-\d{3}$/D', $cp)) {
                erro('Código postal inválido (ex.: 1000-001).');
            }
            $metodoEntrega = texto('metodo_entrega', 2, 15);
            $custosEnvio = ['standard' => 490, 'expresso' => 990, 'ilhas' => 1290, 'loja' => 0];
            $diasEnvio   = ['standard' => 3,   'expresso' => 1,   'ilhas' => 7,    'loja' => 0];
            if (!isset($custosEnvio[$metodoEntrega])) erro('Método de entrega inválido.');
            $pagamento = texto('pagamento', 2, 12);
            if (!in_array($pagamento, ['mbway', 'multibanco', 'cobranca'], true)) erro('Método de pagamento inválido.');
            $observacoes = texto('observacoes', 0, 500);

            $bruto = json_decode(texto('itens', 2, 20000), true);
            if (!is_array($bruto) || !array_is_list($bruto) || !$bruto || count($bruto) > 20) erro('O carrinho está vazio ou inválido.');
            $itens = [];
            foreach ($bruto as $it) {
                $pid = filter_var($it['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
                $qtd = filter_var($it['quantidade'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 100]]);
                if ($pid === false || $qtd === false) erro('Artigo ou quantidade inválidos.');
                $itens[] = ['id' => $pid, 'quantidade' => $qtd, 'configuracao' => validarConfiguracao($pid, $it['configuracao'] ?? [])];
            }

            $entrega = (new DateTime('now', new DateTimeZone('UTC')))->modify('+' . $diasEnvio[$metodoEntrega] . ' days')->format('Y-m-d H:i:s');
            $referencia = 'PC-' . date('ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));

            $pdo->beginTransaction();
            $criadas = [];
            $subtotalCent = 0;
            foreach ($itens as $it) {
                $p = peca($it['id']);
                $s = $pdo->prepare('UPDATE pecas SET stock = stock - ? WHERE id = ? AND stock >= ?');
                $s->execute([$it['quantidade'], $it['id'], $it['quantidade']]);
                if ($s->rowCount() !== 1) { $pdo->rollBack(); erro('Stock insuficiente para: ' . $p['nome'] . '.'); }
                $unitCent = (int) round((float) $p['preco'] * 100);
                $linhaCent = $unitCent * $it['quantidade'];
                $subtotalCent += $linhaCent;
                $criadas[] = ['peca' => $p, 'it' => $it, 'unit' => $unitCent / 100, 'linhaCent' => $linhaCent];
            }

            $envioCent = ($metodoEntrega === 'loja' || ($metodoEntrega === 'standard' && $subtotalCent >= 10000)) ? 0 : $custosEnvio[$metodoEntrega];
            $envioAplicado = false;
            $registos = [];
            foreach ($criadas as $c) {
                $cEnvio = !$envioAplicado ? $envioCent : 0;
                $envioAplicado = true;
                $linhaTotal = number_format(($c['linhaCent'] + $cEnvio) / 100, 2, '.', '');
                $pdo->prepare('INSERT INTO encomendas (referencia, utilizador_id, peca_nome, peca_id, quantidade, preco_unitario, envio, total, nome_completo, email, telemovel, morada, codigo_postal, localidade, pais, metodo_entrega, pagamento, observacoes, estado, entrega_prevista)
                    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
                    ->execute([
                        $referencia, $u['id'] ?? null, $c['peca']['nome'], $c['it']['id'], $c['it']['quantidade'],
                        number_format($c['unit'], 2, '.', ''), number_format($cEnvio / 100, 2, '.', ''), $linhaTotal,
                        $nomeCompleto, $mail, $telemovel, $morada, $cp, $localidade, $pais,
                        $metodoEntrega, $pagamento, $observacoes, 'pendente', $entrega
                    ]);
                $eid = (int) $pdo->lastInsertId();
                if (!guardar('configuracoes', 'e' . $eid, $c['it']['configuracao'])) {
                    $pdo->rollBack();
                    erro('Erro ao guardar configuração da encomenda.', 500);
                }
                $registos[] = [
                    'id' => $eid, 'peca_nome' => $c['peca']['nome'], 'quantidade' => $c['it']['quantidade'],
                    'subtotal' => number_format($c['linhaCent'] / 100, 2, '.', ''), 'configuracao' => $c['it']['configuracao']
                ];
            }
            $pdo->commit();
            $totalCent = $subtotalCent + $envioCent;
            responder([
                'ok' => 'Encomenda realizada com sucesso.',
                'referencia' => $referencia,
                'estado' => 'pendente',
                'entrega_prevista' => $entrega,
                'subtotal' => number_format($subtotalCent / 100, 2, '.', ''),
                'envio' => number_format($envioCent / 100, 2, '.', ''),
                'total' => number_format($totalCent / 100, 2, '.', ''),
                'encomendas' => $registos,
            ]);

        case 'encomendas':
            $u = exigirLogin();
            $s = $pdo->prepare('SELECT * FROM encomendas WHERE utilizador_id = ? OR ? = 1 ORDER BY id DESC');
            $s->execute([$u['id'], $u['perfil'] === 'admin' ? 1 : 0]);
            $configuracoes = lerJson('configuracoes');
            $encomendas = $s->fetchAll();
            foreach ($encomendas as &$linha) $linha['configuracao'] = $configuracoes['e' . $linha['id']] ?? [];
            unset($linha);
            responder(['encomendas' => $encomendas]);

        case 'pagar':
            $u = exigirLogin();
            $s = $pdo->prepare("UPDATE encomendas SET estado = 'paga' WHERE id = ? AND utilizador_id = ? AND estado = 'pendente' AND pagamento <> 'cobranca'");
            $s->execute([$id, $u['id']]);
            if ($s->rowCount() !== 1) erro('Não é possível atualizar esta encomenda.');
            responder(['ok' => 'Pagamento simulado registado.']);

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
    erro('Erro na ligação à base de dados.', 500);
}
