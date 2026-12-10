import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  UPLOADS_DIR,
  deleteUploadedImage,
  hashPassword,
  isValidOrderStatus,
  isValidRole,
  loadDb,
  sanitizeUser,
  saveDb,
  saveUploadedImage,
  validateOrderDeliveryAndPayment,
  validateProductPayload,
  verifyPassword,
  type StoredUser,
} from './src/server/db';
import {
  DELIVERY_METHOD_INFO,
  calculateOrderSummary,
  productOptionsOf,
} from './src/utils/storeLogic';
import type { CartItem, Order, OrderItem, SelectedOption } from './src/types/store';

interface SessionRecord {
  userId: number | null;
  csrf: string;
}

const sessions = new Map<string, SessionRecord>();
const SESSION_COOKIE_NAME = 'pecacerta_sid';

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    result[key] = val;
  }
  return result;
}

function setSessionCookie(req: Request, res: Response, sid: string): void {
  const isHttps = req.secure || req.get('x-forwarded-proto') === 'https';
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(sid)}`,
    'Path=/',
    'HttpOnly',
  ];
  if (isHttps) {
    parts.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', parts.join('; '));
}

function getOrCreateSession(req: Request, res: Response): { sid: string; session: SessionRecord } {
  const cookies = parseCookies(req.headers.cookie);
  const existingSid = cookies[SESSION_COOKIE_NAME];
  if (existingSid && sessions.has(existingSid)) {
    return { sid: existingSid, session: sessions.get(existingSid)! };
  }
  const sid = crypto.randomBytes(32).toString('hex');
  const session: SessionRecord = {
    userId: null,
    csrf: crypto.randomBytes(32).toString('hex'),
  };
  sessions.set(sid, session);
  setSessionCookie(req, res, sid);
  return { sid, session };
}

function getCurrentUser(session: SessionRecord): StoredUser | null {
  if (!session.userId) return null;
  const db = loadDb();
  return db.utilizadores.find((u) => u.id === session.userId) ?? null;
}

function verifyCsrf(req: Request, session: SessionRecord): boolean {
  const headerToken = String(req.get('x-csrf-token') ?? '');
  if (!headerToken || headerToken.length !== session.csrf.length) return false;
  return crypto.timingSafeEqual(Buffer.from(headerToken), Buffer.from(session.csrf));
}

function requireCsrf(req: Request, res: Response, next: NextFunction): void {
  const { session } = getOrCreateSession(req, res);
  if (!verifyCsrf(req, session)) {
    res.status(403).json({ erro: 'Sessão expirada. Atualize a página e tente novamente.' });
    return;
  }
  next();
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded product images safely with path confinement
  app.get('/api/uploads/:filename', (req: Request, res: Response) => {
    const safeName = path.basename(req.params.filename);
    const resolved = path.resolve(UPLOADS_DIR, safeName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ erro: 'Imagem não encontrada.' });
      return;
    }
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(resolved);
  });

  // Session state
  app.get('/api/estado', (req: Request, res: Response) => {
    const { session } = getOrCreateSession(req, res);
    const db = loadDb();
    const user = getCurrentUser(session);
    res.json({
      utilizador: user ? sanitizeUser(user) : null,
      csrf: session.csrf,
      hasUsers: db.utilizadores.length > 0,
    });
  });

  // Register (first registered user becomes admin, matching Peça Certa specification)
  app.post('/api/registar', requireCsrf, (req: Request, res: Response) => {
    const nome = typeof req.body?.nome === 'string' ? req.body.nome.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (nome.length < 2 || nome.length > 80) {
      res.status(400).json({ erro: 'O nome deve ter entre 2 e 80 caracteres.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 150) {
      res.status(400).json({ erro: 'Email inválido.' });
      return;
    }
    if (password.length < 8 || password.length > 72) {
      res.status(400).json({ erro: 'A password deve ter entre 8 e 72 caracteres.' });
      return;
    }

    const db = loadDb();
    if (db.utilizadores.some((u) => u.email === email)) {
      res.status(409).json({ erro: 'Esse email já está registado.' });
      return;
    }

    const perfil = db.utilizadores.length === 0 ? 'admin' : 'utilizador';
    const newUser: StoredUser = {
      id: db.nextUserId++,
      nome,
      email,
      perfil,
      password_hash: hashPassword(password),
    };
    db.utilizadores.push(newUser);
    saveDb(db);

    res.json({
      ok:
        perfil === 'admin'
          ? 'Conta de administrador criada. Já pode iniciar sessão.'
          : 'Conta criada. Já pode iniciar sessão.',
    });
  });

  // Login
  app.post('/api/login', requireCsrf, (req: Request, res: Response) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const db = loadDb();
    const user = db.utilizadores.find((u) => u.email === email);

    if (!user || !verifyPassword(password, user.password_hash)) {
      res.status(401).json({ erro: 'Email ou password incorretos.' });
      return;
    }

    const { sid: oldSid, session: oldSession } = getOrCreateSession(req, res);
    sessions.delete(oldSid);
    const newSid = crypto.randomBytes(32).toString('hex');
    const newSession: SessionRecord = {
      userId: user.id,
      csrf: oldSession.csrf,
    };
    sessions.set(newSid, newSession);
    setSessionCookie(req, res, newSid);

    res.json({ ok: 'Sessão iniciada com sucesso.', utilizador: sanitizeUser(user) });
  });

  // Logout
  app.post('/api/logout', requireCsrf, (req: Request, res: Response) => {
    const { sid, session } = getOrCreateSession(req, res);
    session.userId = null;
    sessions.delete(sid);
    const freshSid = crypto.randomBytes(32).toString('hex');
    const freshSession: SessionRecord = {
      userId: null,
      csrf: crypto.randomBytes(32).toString('hex'),
    };
    sessions.set(freshSid, freshSession);
    setSessionCookie(req, res, freshSid);

    res.json({ ok: 'Sessão terminada.', csrf: freshSession.csrf });
  });

  // Public catalog listing
  app.get('/api/listar', (_req: Request, res: Response) => {
    const db = loadDb();
    const pecas = [...db.pecas].sort((a, b) => b.id - a.id);
    res.json({ pecas });
  });

  // Create product (admin only)
  app.post('/api/criar', requireCsrf, (req: Request, res: Response) => {
    const { session } = getOrCreateSession(req, res);
    const user = getCurrentUser(session);
    if (!user) {
      res.status(401).json({ erro: 'Inicie sessão.' });
      return;
    }
    if (user.perfil !== 'admin') {
      res.status(403).json({ erro: 'Acesso reservado ao administrador.' });
      return;
    }

    try {
      const payload = validateProductPayload(req.body ?? {});
      const imageData = typeof req.body?.imagemData === 'string' ? req.body.imagemData : '';
      if (!imageData) {
        res.status(400).json({ erro: 'Escolha uma imagem válida (JPG, PNG ou WEBP).' });
        return;
      }
      const imagePath = saveUploadedImage(imageData);
      const db = loadDb();
      const newProduct = {
        id: db.nextProductId++,
        ...payload,
        imagem: imagePath,
        criado_em: new Date().toISOString(),
      };
      db.pecas.push(newProduct);
      saveDb(db);
      res.json({ ok: 'Peça adicionada ao catálogo.', peca: newProduct });
    } catch (err) {
      res.status(400).json({ erro: err instanceof Error ? err.message : 'Erro ao criar peça.' });
    }
  });

  // Edit product (admin only)
  app.post('/api/editar', requireCsrf, (req: Request, res: Response) => {
    const { session } = getOrCreateSession(req, res);
    const user = getCurrentUser(session);
    if (!user) {
      res.status(401).json({ erro: 'Inicie sessão.' });
      return;
    }
    if (user.perfil !== 'admin') {
      res.status(403).json({ erro: 'Acesso reservado ao administrador.' });
      return;
    }

    const id = Number(req.body?.id);
    const db = loadDb();
    const idx = db.pecas.findIndex((p) => p.id === id);
    if (idx < 0) {
      res.status(404).json({ erro: 'Peça não encontrada.' });
      return;
    }

    try {
      const payload = validateProductPayload(req.body ?? {});
      const current = db.pecas[idx];
      let nextImage = current.imagem;
      if (typeof req.body?.imagemData === 'string' && req.body.imagemData.startsWith('data:image/')) {
        nextImage = saveUploadedImage(req.body.imagemData);
        deleteUploadedImage(current.imagem);
      }

      db.pecas[idx] = {
        ...current,
        ...payload,
        imagem: nextImage,
      };
      saveDb(db);
      res.json({ ok: 'Peça atualizada.', peca: db.pecas[idx] });
    } catch (err) {
      res.status(400).json({ erro: err instanceof Error ? err.message : 'Erro ao atualizar peça.' });
    }
  });

  // Delete product (admin only)
  app.post('/api/apagar', requireCsrf, (req: Request, res: Response) => {
    const { session } = getOrCreateSession(req, res);
    const user = getCurrentUser(session);
    if (!user) {
      res.status(401).json({ erro: 'Inicie sessão.' });
      return;
    }
    if (user.perfil !== 'admin') {
      res.status(403).json({ erro: 'Acesso reservado ao administrador.' });
      return;
    }

    const id = Number(req.body?.id);
    const db = loadDb();
    const idx = db.pecas.findIndex((p) => p.id === id);
    if (idx < 0) {
      res.status(404).json({ erro: 'Peça não encontrada.' });
      return;
    }
    const [removed] = db.pecas.splice(idx, 1);
    deleteUploadedImage(removed.imagem);
    saveDb(db);
    res.json({ ok: 'Peça removida do catálogo.' });
  });

  // Checkout / Place order
  app.post('/api/finalizar', requireCsrf, (req: Request, res: Response) => {
    const { session } = getOrCreateSession(req, res);
    const user = getCurrentUser(session);

    try {
      const form = validateOrderDeliveryAndPayment(req.body ?? {});
      const rawItems = Array.isArray(req.body?.itens) ? req.body.itens : [];
      if (rawItems.length === 0 || rawItems.length > 30) {
        res.status(400).json({ erro: 'O carrinho está vazio ou excede o limite de artigos.' });
        return;
      }

      const db = loadDb();
      const requestedStockByProduct = new Map<number, number>();
      const cartItemsForSummary: CartItem[] = [];
      const orderItems: OrderItem[] = [];

      for (const raw of rawItems) {
        if (!raw || typeof raw !== 'object') {
          res.status(400).json({ erro: 'Artigo inválido.' });
          return;
        }
        const pid = Number((raw as Record<string, unknown>).id);
        const qty = Number((raw as Record<string, unknown>).quantidade);
        if (!Number.isInteger(pid) || !Number.isInteger(qty) || qty < 1 || qty > 100) {
          res.status(400).json({ erro: 'Quantidade inválida (1 a 100).' });
          return;
        }

        const product = db.pecas.find((p) => p.id === pid);
        if (!product) {
          res.status(404).json({ erro: 'Um dos produtos no carrinho já não existe.' });
          return;
        }

        const totalRequested = (requestedStockByProduct.get(pid) ?? 0) + qty;
        if (totalRequested > product.stock) {
          res.status(400).json({ erro: `Stock insuficiente para: ${product.nome}.` });
          return;
        }
        requestedStockByProduct.set(pid, totalRequested);

        const rawChoices = (raw as Record<string, unknown>).configuracao;
        const choicesObj =
          rawChoices && typeof rawChoices === 'object'
            ? (rawChoices as Record<string, unknown>)
            : {};

        const cleanChoices: Record<string, string> = {};
        const selectedOptions: SelectedOption[] = [];
        for (const op of productOptionsOf(product)) {
          const chosenVal = choicesObj[op.nome];
          if (typeof chosenVal !== 'string' || !op.valores.includes(chosenVal)) {
            res.status(400).json({ erro: `Escolha um valor válido em: ${op.nome} (${product.nome}).` });
            return;
          }
          cleanChoices[op.nome] = chosenVal;
          selectedOptions.push({ nome: op.nome, unidade: op.unidade, valor: chosenVal });
        }

        cartItemsForSummary.push({
          key: `${pid}`,
          id: pid,
          quantidade: qty,
          escolhas: cleanChoices,
        });

        orderItems.push({
          peca_id: product.id,
          peca_nome: product.nome,
          marca: product.marca,
          quantidade: qty,
          preco_unitario: product.preco,
          subtotal: Math.round(product.preco * 100 * qty) / 100,
          imagem: product.imagem,
          configuracao: selectedOptions,
        });
      }

      // Compute totals strictly on the server
      const breakdown = calculateOrderSummary(
        cartItemsForSummary,
        db.pecas,
        form.metodoEntrega,
        form.codigoPromocional
      );

      // Decrement stock atomically
      for (const [pid, qtyToSubtract] of requestedStockByProduct.entries()) {
        const product = db.pecas.find((p) => p.id === pid)!;
        product.stock -= qtyToSubtract;
      }

      const days = DELIVERY_METHOD_INFO[form.metodoEntrega].days;
      const estimatedDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
      const orderId = db.nextOrderId++;
      const referencia = `PC-${orderId}`;
      const estado: Order['estado'] = 'pendente';

      const newOrder: Order = {
        id: orderId,
        referencia,
        utilizador_id: user ? user.id : null,
        cliente_nome: form.nomeCompleto,
        cliente_email: form.email,
        telemovel: form.telemovel,
        morada: form.morada,
        codigo_postal: form.codigoPostal,
        localidade: form.localidade,
        pais: form.pais,
        metodo_entrega: form.metodoEntrega,
        metodo_pagamento: form.metodoPagamento,
        observacoes: form.observacoes,
        subtotal: breakdown.subtotalCents / 100,
        envio: breakdown.shippingCents / 100,
        desconto: breakdown.discountCents / 100,
        iva: breakdown.ivaIncludedCents / 100,
        total: breakdown.totalCents / 100,
        codigo_promocional: breakdown.promoApplied,
        estado,
        entrega_prevista: estimatedDate,
        criada_em: new Date().toISOString(),
        itens: orderItems,
      };

      db.encomendas.unshift(newOrder);
      saveDb(db);

      res.json({
        ok: 'Encomenda registada com sucesso.',
        encomenda: newOrder,
      });
    } catch (err) {
      res.status(400).json({ erro: err instanceof Error ? err.message : 'Erro ao registar encomenda.' });
    }
  });

  // List user orders (or all orders for admin)
  app.get('/api/encomendas', (req: Request, res: Response) => {
    const { session } = getOrCreateSession(req, res);
    const user = getCurrentUser(session);
    if (!user) {
      res.status(401).json({ erro: 'Inicie sessão para consultar encomendas.' });
      return;
    }

    const db = loadDb();
    const encomendas =
      user.perfil === 'admin'
        ? db.encomendas
        : db.encomendas.filter((e) => e.utilizador_id === user.id || e.cliente_email === user.email);
    res.json({ encomendas });
  });

  // Simulated payment action for pending order (kept for backwards compatibility with orders page)
  app.post('/api/pagar', requireCsrf, (req: Request, res: Response) => {
    const { session } = getOrCreateSession(req, res);
    const user = getCurrentUser(session);
    if (!user) {
      res.status(401).json({ erro: 'Inicie sessão.' });
      return;
    }

    const id = Number(req.body?.id);
    const db = loadDb();
    const order = db.encomendas.find((e) => e.id === id);
    if (
      !order ||
      (order.utilizador_id !== user.id && user.perfil !== 'admin') ||
      order.estado !== 'pendente' ||
      order.metodo_pagamento === 'cobranca'
    ) {
      res.status(400).json({ erro: 'Não é possível confirmar o pagamento desta encomenda.' });
      return;
    }

    order.estado = 'paga';
    saveDb(db);
    res.json({ ok: 'Pagamento simulado registado com sucesso.' });
  });

  // Admin: update order status (restores stock if cancelled)
  app.post('/api/estado_encomenda', requireCsrf, (req: Request, res: Response) => {
    const { session } = getOrCreateSession(req, res);
    const user = getCurrentUser(session);
    if (!user) {
      res.status(401).json({ erro: 'Inicie sessão.' });
      return;
    }
    if (user.perfil !== 'admin') {
      res.status(403).json({ erro: 'Acesso reservado ao administrador.' });
      return;
    }

    const id = Number(req.body?.id);
    const nextEstado = req.body?.estado;
    if (!isValidOrderStatus(nextEstado)) {
      res.status(400).json({ erro: 'Estado inválido.' });
      return;
    }

    const db = loadDb();
    const order = db.encomendas.find((e) => e.id === id);
    if (!order || order.estado === 'entregue' || order.estado === 'cancelada') {
      res.status(400).json({ erro: 'Esta encomenda já não pode ser alterada.' });
      return;
    }

    order.estado = nextEstado;
    if (nextEstado === 'cancelada') {
      for (const item of order.itens) {
        const product = db.pecas.find((p) => p.id === item.peca_id);
        if (product) {
          product.stock += item.quantidade;
        }
      }
    }
    saveDb(db);
    res.json({ ok: 'Estado da encomenda atualizado.' });
  });

  // Admin: list users
  app.get('/api/utilizadores', (req: Request, res: Response) => {
    const { session } = getOrCreateSession(req, res);
    const user = getCurrentUser(session);
    if (!user) {
      res.status(401).json({ erro: 'Inicie sessão.' });
      return;
    }
    if (user.perfil !== 'admin') {
      res.status(403).json({ erro: 'Acesso reservado ao administrador.' });
      return;
    }

    const db = loadDb();
    res.json({ utilizadores: db.utilizadores.map(sanitizeUser) });
  });

  // Admin: change user role
  app.post('/api/perfil', requireCsrf, (req: Request, res: Response) => {
    const { session } = getOrCreateSession(req, res);
    const user = getCurrentUser(session);
    if (!user) {
      res.status(401).json({ erro: 'Inicie sessão.' });
      return;
    }
    if (user.perfil !== 'admin') {
      res.status(403).json({ erro: 'Acesso reservado ao administrador.' });
      return;
    }

    const targetId = Number(req.body?.id);
    const perfil = req.body?.perfil;
    if (!isValidRole(perfil)) {
      res.status(400).json({ erro: 'Perfil inválido.' });
      return;
    }
    if (targetId === user.id) {
      res.status(400).json({ erro: 'Não pode alterar o seu próprio perfil.' });
      return;
    }

    const db = loadDb();
    const target = db.utilizadores.find((u) => u.id === targetId);
    if (!target) {
      res.status(404).json({ erro: 'Utilizador não encontrado.' });
      return;
    }
    target.perfil = perfil;
    saveDb(db);
    res.json({ ok: 'Perfil atualizado.' });
  });

  // Admin: delete user
  app.post('/api/apagar_utilizador', requireCsrf, (req: Request, res: Response) => {
    const { session } = getOrCreateSession(req, res);
    const user = getCurrentUser(session);
    if (!user) {
      res.status(401).json({ erro: 'Inicie sessão.' });
      return;
    }
    if (user.perfil !== 'admin') {
      res.status(403).json({ erro: 'Acesso reservado ao administrador.' });
      return;
    }

    const targetId = Number(req.body?.id);
    if (targetId === user.id) {
      res.status(400).json({ erro: 'Não pode apagar a sua própria conta.' });
      return;
    }

    const db = loadDb();
    const idx = db.utilizadores.findIndex((u) => u.id === targetId);
    if (idx < 0) {
      res.status(404).json({ erro: 'Utilizador não encontrado.' });
      return;
    }
    db.utilizadores.splice(idx, 1);
    saveDb(db);
    res.json({ ok: 'Utilizador apagado.' });
  });

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Peça Certa server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
