CREATE DATABASE IF NOT EXISTS pecacerta CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pecacerta;

CREATE TABLE IF NOT EXISTS utilizadores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  perfil ENUM('admin', 'utilizador') NOT NULL DEFAULT 'utilizador',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pecas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  categoria ENUM('carro', 'portatil', 'torre') NOT NULL,
  marca VARCHAR(60) NOT NULL,
  descricao VARCHAR(500) NOT NULL DEFAULT '',
  preco DECIMAL(10, 2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  destaque TINYINT(1) NOT NULL DEFAULT 0,
  imagem VARCHAR(100) NOT NULL,
  tipo_mime VARCHAR(50) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS encomendas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  referencia VARCHAR(20) NOT NULL,
  utilizador_id INT NULL,
  peca_nome VARCHAR(100) NOT NULL,
  peca_id INT NOT NULL,
  quantidade INT NOT NULL,
  preco_unitario DECIMAL(10, 2) NOT NULL,
  envio DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  total DECIMAL(10, 2) NOT NULL,
  nome_completo VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  telemovel VARCHAR(20) NOT NULL,
  morada VARCHAR(180) NOT NULL,
  codigo_postal VARCHAR(12) NOT NULL,
  localidade VARCHAR(80) NOT NULL,
  pais VARCHAR(60) NOT NULL DEFAULT 'Portugal',
  metodo_entrega ENUM('standard', 'expresso', 'ilhas', 'loja') NOT NULL DEFAULT 'standard',
  pagamento ENUM('mbway', 'multibanco', 'cobranca') NOT NULL DEFAULT 'mbway',
  observacoes VARCHAR(500) NOT NULL DEFAULT '',
  estado ENUM('pendente', 'paga', 'enviada', 'entregue', 'cancelada') NOT NULL DEFAULT 'pendente',
  entrega_prevista DATETIME NOT NULL,
  criada_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (utilizador_id) REFERENCES utilizadores(id) ON DELETE SET NULL
);
