import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  DeliveryMethod,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductCategory,
  ProductOption,
  User,
  UserRole,
} from '../types/store';

export interface StoredUser extends User {
  password_hash: string;
}

export interface DatabaseState {
  nextUserId: number;
  nextProductId: number;
  nextOrderId: number;
  utilizadores: StoredUser[];
  pecas: Product[];
  encomendas: Order[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

const SEED_PRODUCTS: Product[] = [
  {
    id: 1,
    nome: 'Kit Discos e Pastilhas Brembo Xtra',
    categoria: 'carro',
    marca: 'Brembo',
    descricao: 'Conjunto de discos ventilados perfurados 312 mm com jogo de pastilhas cerâmicas de alta resistência térmica.',
    preco: 189.9,
    stock: 14,
    imagem: '/src/assets/images/part_brake_disc_kit_1796895195370.jpg',
    destaque: true,
    criado_em: '2026-12-01T09:00:00Z',
    opcoes: [
      { nome: 'Posição', unidade: '', valores: ['Dianteira', 'Traseira'] },
      { nome: 'Garantia', unidade: 'meses', valores: ['24', '36'] },
    ],
  },
  {
    id: 2,
    nome: 'Bateria Auto Volta AGM 100Ah 850A',
    categoria: 'carro',
    marca: 'Volta',
    descricao: 'Bateria Start-Stop de tecnologia AGM selada, livre de manutenção, elevada capacidade de arranque a frio.',
    preco: 164.5,
    stock: 8,
    imagem: '/src/assets/images/part_car_battery_agm_1796895193827.jpg',
    destaque: true,
    criado_em: '2026-12-02T09:00:00Z',
    opcoes: [
      { nome: 'Polaridade', unidade: '', valores: ['Direita (+)', 'Esquerda (+)'] },
      { nome: 'Garantia', unidade: 'meses', valores: ['24', '36'] },
    ],
  },
  {
    id: 3,
    nome: 'Kit Memória RAM Corsair Vengeance DDR5',
    categoria: 'torre',
    marca: 'Corsair',
    descricao: 'Módulos Dual Channel em alumínio anodizado com dissipação passiva otimizada para workstations e gaming.',
    preco: 124.9,
    stock: 19,
    imagem: '/src/assets/images/part_ddr5_ram_kit_1796895193459.jpg',
    destaque: true,
    criado_em: '2026-12-03T09:00:00Z',
    opcoes: [
      { nome: 'Capacidade', unidade: 'GB', valores: ['16', '32', '64', '128'] },
      { nome: 'Velocidade', unidade: 'MT/s', valores: ['5200', '5600', '6000', '6400'] },
    ],
  },
  {
    id: 4,
    nome: 'SSD M.2 NVMe PCIe 4.0 Performance',
    categoria: 'portatil',
    marca: 'Phison',
    descricao: 'Unidade de estado sólido ultrarrápida até 7500 MB/s de leitura com dissipador em cobre-grafeno.',
    preco: 94.9,
    stock: 22,
    imagem: '/src/assets/images/part_nvme_ssd_drive_1796895193325.jpg',
    destaque: true,
    criado_em: '2026-12-04T09:00:00Z',
    opcoes: [
      { nome: 'Armazenamento', unidade: 'GB', valores: ['512', '1024', '2048', '4096'] },
    ],
  },
  {
    id: 5,
    nome: 'Portátil Empresarial Dell Latitude Pro 14',
    categoria: 'portatil',
    marca: 'Dell',
    descricao: 'Chassis em alumínio escovado, ecrã antirreflexo IPS Full HD+ e autonomia alargada para trabalho técnico.',
    preco: 1099.0,
    stock: 5,
    imagem: '/src/assets/images/part_laptop_workstation_1796895194320.jpg',
    destaque: true,
    criado_em: '2026-12-05T09:00:00Z',
    opcoes: [
      { nome: 'Processador', unidade: '', valores: ['Intel Core i5', 'Intel Core i7'] },
      { nome: 'Memória RAM', unidade: 'GB', valores: ['16', '32'] },
      { nome: 'Armazenamento SSD', unidade: 'GB', valores: ['512', '1024'] },
    ],
  },
  {
    id: 6,
    nome: 'Torre Workstation Peça Certa Studio S1',
    categoria: 'torre',
    marca: 'ASUS',
    descricao: 'Computador torre compacto com painel frontal perfurado de alto fluxo de ar e fonte 80+ Gold.',
    preco: 1349.0,
    stock: 4,
    imagem: '/src/assets/images/part_desktop_gpu_tower_1796895196553.jpg',
    destaque: true,
    criado_em: '2026-12-06T09:00:00Z',
    opcoes: [
      { nome: 'Processador', unidade: '', valores: ['Intel Core i7', 'AMD Ryzen 7'] },
      { nome: 'Memória RAM', unidade: 'GB', valores: ['32', '64'] },
      { nome: 'Placa gráfica', unidade: '', valores: ['GeForce RTX 4060', 'GeForce RTX 4070'] },
    ],
  },
  {
    id: 7,
    nome: 'Jogo de Pastilhas Cerâmicas Bosch QuietCast',
    categoria: 'carro',
    marca: 'Bosch',
    descricao: 'Composto cerâmico silencioso com baixa emissão de pó para travagem progressiva em condução urbana e autoestrada.',
    preco: 58.9,
    stock: 3,
    imagem: '/src/assets/images/part_brake_disc_kit_1796895195370.jpg',
    destaque: false,
    criado_em: '2026-12-07T09:00:00Z',
    opcoes: [
      { nome: 'Posição', unidade: '', valores: ['Dianteira', 'Traseira'] },
    ],
  },
  {
    id: 8,
    nome: 'Bateria Auxiliar Start-Stop Bosch S5 A08',
    categoria: 'carro',
    marca: 'Bosch',
    descricao: 'Bateria 70Ah 760A desenvolvida para veículos modernos com travagem regenerativa.',
    preco: 142.0,
    stock: 0,
    imagem: '/src/assets/images/part_car_battery_agm_1796895193827.jpg',
    destaque: false,
    criado_em: '2026-12-08T09:00:00Z',
    opcoes: [],
  },
  {
    id: 9,
    nome: 'Módulo SO-DIMM DDR5 para Portátil',
    categoria: 'portatil',
    marca: 'Kingston',
    descricao: 'Expansão de memória de alta estabilidade para portáteis profissionais e workstations móveis.',
    preco: 64.9,
    stock: 16,
    imagem: '/src/assets/images/part_ddr5_ram_kit_1796895193459.jpg',
    destaque: false,
    criado_em: '2026-12-09T09:00:00Z',
    opcoes: [
      { nome: 'Capacidade', unidade: 'GB', valores: ['16', '32'] },
      { nome: 'Velocidade', unidade: 'MT/s', valores: ['4800', '5600'] },
    ],
  },
  {
    id: 10,
    nome: 'SSD NVMe Gen4 Enterprise 2TB',
    categoria: 'torre',
    marca: 'Corsair',
    descricao: 'Armazenamento de elevada durabilidade (TBW estendido) para servidores locais, CAD e edição de vídeo.',
    preco: 159.0,
    stock: 11,
    imagem: '/src/assets/images/part_nvme_ssd_drive_1796895193325.jpg',
    destaque: false,
    criado_em: '2026-12-10T09:00:00Z',
    opcoes: [],
  },
  {
    id: 11,
    nome: 'Portátil Lenovo ThinkBook 16 G6',
    categoria: 'portatil',
    marca: 'Lenovo',
    descricao: 'Ecrã 16 polegadas WUXGA, teclado numérico completo e conectividade Thunderbolt 4.',
    preco: 929.0,
    stock: 2,
    imagem: '/src/assets/images/part_laptop_workstation_1796895194320.jpg',
    destaque: false,
    criado_em: '2026-12-11T09:00:00Z',
    opcoes: [
      { nome: 'Memória RAM', unidade: 'GB', valores: ['16', '32'] },
      { nome: 'Armazenamento SSD', unidade: 'GB', valores: ['512', '1024'] },
    ],
  },
  {
    id: 12,
    nome: 'Torre Compacta Pro Office ASUS',
    categoria: 'torre',
    marca: 'ASUS',
    descricao: 'Sistema silencioso preparado para faturação, diagnóstico automóvel e produtividade empresarial.',
    preco: 689.0,
    stock: 9,
    imagem: '/src/assets/images/part_desktop_gpu_tower_1796895196553.jpg',
    destaque: false,
    criado_em: '2026-12-12T09:00:00Z',
    opcoes: [
      { nome: 'Memória RAM', unidade: 'GB', valores: ['16', '32'] },
      { nome: 'Armazenamento SSD', unidade: 'GB', valores: ['512', '1024'] },
    ],
  },
];

function ensureDirs(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

export function loadDb(): DatabaseState {
  ensureDirs();
  if (!fs.existsSync(DB_FILE)) {
    const initial: DatabaseState = {
      nextUserId: 1,
      nextProductId: SEED_PRODUCTS.length + 1,
      nextOrderId: 1001,
      utilizadores: [],
      pecas: SEED_PRODUCTS,
      encomendas: [],
    };
    saveDb(initial);
    return initial;
  }

  const raw = fs.readFileSync(DB_FILE, 'utf-8');
  const parsed = JSON.parse(raw) as DatabaseState;
  return {
    nextUserId: parsed.nextUserId || 1,
    nextProductId: parsed.nextProductId || 1,
    nextOrderId: parsed.nextOrderId || 1001,
    utilizadores: Array.isArray(parsed.utilizadores) ? parsed.utilizadores : [],
    pecas: Array.isArray(parsed.pecas) ? parsed.pecas : [],
    encomendas: Array.isArray(parsed.encomendas) ? parsed.encomendas : [],
  };
}

export function saveDb(state: DatabaseState): void {
  ensureDirs();
  const tempFile = `${DB_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tempFile, DB_FILE);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

export function sanitizeUser(user: StoredUser): User {
  return {
    id: user.id,
    nome: user.nome,
    email: user.email,
    perfil: user.perfil,
  };
}

export function validateProductPayload(body: Record<string, unknown>): {
  nome: string;
  categoria: ProductCategory;
  marca: string;
  descricao: string;
  preco: number;
  stock: number;
  destaque: boolean;
  opcoes: ProductOption[];
} {
  const nome = typeof body.nome === 'string' ? body.nome.trim() : '';
  if (nome.length < 2 || nome.length > 100) {
    throw new Error('O nome da peça deve ter entre 2 e 100 caracteres.');
  }

  const categoria = body.categoria;
  if (categoria !== 'carro' && categoria !== 'portatil' && categoria !== 'torre') {
    throw new Error('Categoria inválida.');
  }

  const marca = typeof body.marca === 'string' ? body.marca.trim() : '';
  if (marca.length < 1 || marca.length > 60) {
    throw new Error('A marca deve ter entre 1 e 60 caracteres.');
  }

  const descricao = typeof body.descricao === 'string' ? body.descricao.trim() : '';
  if (descricao.length > 500) {
    throw new Error('A descrição pode ter no máximo 500 caracteres.');
  }

  const precoNum = Number(String(body.preco ?? '').replace(',', '.'));
  if (!Number.isFinite(precoNum) || precoNum < 0 || precoNum > 9999999) {
    throw new Error('Preço inválido.');
  }
  const preco = Math.round(precoNum * 100) / 100;

  const stockNum = Number(body.stock);
  if (!Number.isInteger(stockNum) || stockNum < 0 || stockNum > 999999) {
    throw new Error('Stock inválido.');
  }

  const destaque = Boolean(body.destaque);

  const rawOpcoes = Array.isArray(body.opcoes) ? body.opcoes : [];
  if (rawOpcoes.length > 8) {
    throw new Error('Máximo de 8 características por produto.');
  }

  const seenNames = new Set<string>();
  const opcoes: ProductOption[] = [];

  for (const raw of rawOpcoes) {
    if (!raw || typeof raw !== 'object') {
      throw new Error('Característica inválida.');
    }
    const r = raw as Record<string, unknown>;
    const oNome = typeof r.nome === 'string' ? r.nome.trim() : '';
    const oUnidade = typeof r.unidade === 'string' ? r.unidade.trim() : '';
    const oValoresRaw = Array.isArray(r.valores) ? r.valores : [];

    if (oNome.length < 1 || oNome.length > 40) {
      throw new Error('O nome de cada característica deve ter entre 1 e 40 caracteres.');
    }
    if (oUnidade.length > 10) {
      throw new Error('A unidade pode ter no máximo 10 caracteres.');
    }
    const lower = oNome.toLowerCase();
    if (seenNames.has(lower)) {
      throw new Error(`A característica "${oNome}" está repetida.`);
    }
    seenNames.add(lower);

    const valores: string[] = [];
    for (const v of oValoresRaw) {
      const sv = String(v ?? '').trim();
      if (!sv) continue;
      if (sv.length > 30) {
        throw new Error('Cada valor pode ter no máximo 30 caracteres.');
      }
      if (!valores.includes(sv)) valores.push(sv);
    }
    if (valores.length === 0 || valores.length > 30) {
      throw new Error(`A característica "${oNome}" precisa de 1 a 30 valores.`);
    }
    opcoes.push({ nome: oNome, unidade: oUnidade, valores });
  }

  return { nome, categoria, marca, descricao, preco, stock: stockNum, destaque, opcoes };
}

export function saveUploadedImage(dataUrl: string): string {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) {
    throw new Error('Apenas são permitidas imagens JPG, PNG ou WEBP válidas.');
  }
  const mime = match[1];
  const ext = mime === 'image/jpeg' ? 'jpg' : mime === 'image/png' ? 'png' : 'webp';
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    throw new Error('A imagem deve ter até 5 MB.');
  }

  ensureDirs();
  const fileName = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
  const fullPath = path.join(UPLOADS_DIR, fileName);
  fs.writeFileSync(fullPath, buffer);
  return `/api/uploads/${fileName}`;
}

export function deleteUploadedImage(imageUrl: string): void {
  if (!imageUrl.startsWith('/api/uploads/')) return;
  const fileName = path.basename(imageUrl);
  const resolved = path.resolve(UPLOADS_DIR, fileName);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) return;
  if (fs.existsSync(resolved)) {
    fs.unlinkSync(resolved);
  }
}

export function validateOrderDeliveryAndPayment(body: Record<string, unknown>): {
  nomeCompleto: string;
  email: string;
  telemovel: string;
  morada: string;
  codigoPostal: string;
  localidade: string;
  pais: string;
  metodoEntrega: DeliveryMethod;
  metodoPagamento: PaymentMethod;
  observacoes: string;
  codigoPromocional: string;
} {
  const nomeCompleto = typeof body.nomeCompleto === 'string' ? body.nomeCompleto.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const telemovel = typeof body.telemovel === 'string' ? body.telemovel.replace(/\s+/g, '') : '';
  const morada = typeof body.morada === 'string' ? body.morada.trim() : '';
  const codigoPostal = typeof body.codigoPostal === 'string' ? body.codigoPostal.trim() : '';
  const localidade = typeof body.localidade === 'string' ? body.localidade.trim() : '';
  const pais = typeof body.pais === 'string' ? body.pais.trim() : '';
  const metodoEntrega = body.metodoEntrega;
  const metodoPagamento = body.metodoPagamento;
  const observacoes = typeof body.observacoes === 'string' ? body.observacoes.trim().slice(0, 500) : '';
  const codigoPromocional =
    typeof body.codigoPromocional === 'string' ? body.codigoPromocional.trim().toUpperCase() : '';

  if (nomeCompleto.length < 3 || nomeCompleto.length > 100) {
    throw new Error('Nome completo inválido.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Email inválido.');
  }
  if (!/^(?:\+351)?[29]\d{8}$/.test(telemovel)) {
    throw new Error('Número de telemóvel inválido (9 dígitos).');
  }
  if (morada.length < 5 || morada.length > 180) {
    throw new Error('Morada inválida.');
  }
  if (pais.toLowerCase() === 'portugal' && !/^\d{4}-\d{3}$/.test(codigoPostal)) {
    throw new Error('Código postal inválido (ex.: 1000-001).');
  }
  if (localidade.length < 2 || localidade.length > 80) {
    throw new Error('Localidade inválida.');
  }
  if (pais.length < 2 || pais.length > 60) {
    throw new Error('País inválido.');
  }
  if (
    metodoEntrega !== 'standard' &&
    metodoEntrega !== 'expresso' &&
    metodoEntrega !== 'ilhas' &&
    metodoEntrega !== 'loja'
  ) {
    throw new Error('Método de entrega inválido.');
  }
  if (
    metodoPagamento !== 'mbway' &&
    metodoPagamento !== 'multibanco' &&
    metodoPagamento !== 'cobranca'
  ) {
    throw new Error('Método de pagamento inválido.');
  }

  return {
    nomeCompleto,
    email,
    telemovel,
    morada,
    codigoPostal,
    localidade,
    pais,
    metodoEntrega,
    metodoPagamento,
    observacoes,
    codigoPromocional,
  };
}

export function isValidOrderStatus(status: unknown): status is OrderStatus {
  return (
    status === 'paga' ||
    status === 'enviada' ||
    status === 'entregue' ||
    status === 'cancelada' ||
    status === 'pendente'
  );
}

export function isValidRole(role: unknown): role is UserRole {
  return role === 'admin' || role === 'utilizador';
}
