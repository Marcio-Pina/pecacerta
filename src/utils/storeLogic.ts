import type {
  CartItem,
  CatalogFilters,
  CheckoutFormData,
  DeliveryMethod,
  OrderSummaryBreakdown,
  Product,
  ProductCategory,
  ProductOption,
  SortOption,
} from '../types/store';

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  carro: 'Automóvel',
  portatil: 'Computadores portáteis',
  torre: 'Computadores torre',
};

export const CATEGORY_SHORT_LABELS: Record<ProductCategory, string> = {
  carro: 'Automóvel',
  portatil: 'Portátil',
  torre: 'Torre',
};

export const DELIVERY_METHOD_INFO: Record<
  DeliveryMethod,
  { label: string; description: string; priceCents: number; daysLabel: string; days: number }
> = {
  standard: {
    label: 'Envio Standard (Portugal Continental)',
    description: 'Entrega ao domicílio em 2 a 3 dias úteis (grátis a partir de 100 €)',
    priceCents: 490,
    daysLabel: '2 a 3 dias úteis',
    days: 3,
  },
  expresso: {
    label: 'Envio Expresso 24h',
    description: 'Entrega prioritária no dia útil seguinte em Portugal Continental',
    priceCents: 990,
    daysLabel: '1 dia útil',
    days: 1,
  },
  ilhas: {
    label: 'Envio Ilhas (Madeira e Açores)',
    description: 'Transporte aéreo registado para Regiões Autónomas',
    priceCents: 1290,
    daysLabel: '5 a 7 dias úteis',
    days: 7,
  },
  loja: {
    label: 'Levantamento em Balcão Peça Certa',
    description: 'Levantamento gratuito no nosso centro técnico em Lisboa / Porto',
    priceCents: 0,
    daysLabel: 'Pronto em 2 horas',
    days: 0,
  },
};

export const PAYMENT_METHOD_INFO: Record<
  'mbway' | 'multibanco' | 'cobranca',
  { label: string; description: string; note: string }
> = {
  mbway: {
    label: 'MB WAY',
    description: 'Pedido de pagamento imediato para o número de telemóvel indicado.',
    note: 'Modo de demonstração: nenhum valor real será debitado.',
  },
  multibanco: {
    label: 'Referência Multibanco',
    description: 'Emissão de entidade e referência após confirmação da encomenda.',
    note: 'Modo de demonstração: referência gerada apenas para registo da encomenda.',
  },
  cobranca: {
    label: 'Pagamento à Cobrança',
    description: 'Liquidação no ato de entrega junto da transportadora.',
    note: 'Modo de demonstração: encomenda registada como pendente de pagamento na entrega.',
  },
};

export const IVA_RATE = 0.23;
export const FREE_SHIPPING_THRESHOLD_CENTS = 10000; // 100,00 €

export const PROMO_CODES: Record<string, { percent: number; label: string }> = {
  PECACERTA10: { percent: 10, label: '10% de desconto (PECACERTA10)' },
  AUTO5: { percent: 5, label: '5% de desconto (AUTO5)' },
};

export function formatEuros(value: number): string {
  return Number(value).toLocaleString('pt-PT', {
    style: 'currency',
    currency: 'EUR',
  });
}

export function centsToEuros(cents: number): string {
  return formatEuros(cents / 100);
}

export function productOptionsOf(product: Product | undefined): ProductOption[] {
  return product && Array.isArray(product.opcoes) ? product.opcoes : [];
}

export function buildCartItemKey(productId: number, escolhas: Record<string, string>): string {
  const sorted = Object.keys(escolhas)
    .sort()
    .map((k) => `${k}:${escolhas[k]}`)
    .join('|');
  return sorted ? `${productId}__${sorted}` : `${productId}`;
}

export function defaultChoicesForProduct(product: Product): Record<string, string> {
  const res: Record<string, string> = {};
  for (const op of productOptionsOf(product)) {
    if (op.valores.length > 0) {
      res[op.nome] = op.valores[0];
    }
  }
  return res;
}

export function addItemToCart(
  cart: CartItem[],
  product: Product,
  quantity = 1,
  customChoices?: Record<string, string>
): { nextCart: CartItem[]; status: 'added' | 'incremented' | 'max_stock' | 'out_of_stock' } {
  if (product.stock <= 0) {
    return { nextCart: cart, status: 'out_of_stock' };
  }

  const escolhas: Record<string, string> = {};
  const ops = productOptionsOf(product);
  if (ops.length > 0) {
    for (const op of ops) {
      const candidate = customChoices?.[op.nome];
      if (candidate && op.valores.includes(candidate)) {
        escolhas[op.nome] = candidate;
      } else if (op.valores.length > 0) {
        escolhas[op.nome] = op.valores[0];
      }
    }
  }

  const key = buildCartItemKey(product.id, escolhas);
  const existingIndex = cart.findIndex((item) => item.key === key);
  const totalSameProductInCart = cart
    .filter((item) => item.id === product.id)
    .reduce((sum, item) => sum + item.quantidade, 0);

  const availableForMore = Math.max(0, Math.min(product.stock, 100) - totalSameProductInCart);
  if (availableForMore <= 0) {
    return { nextCart: cart, status: 'max_stock' };
  }

  const addQty = Math.min(Math.max(1, quantity), availableForMore);

  if (existingIndex >= 0) {
    const nextCart = cart.map((item, idx) =>
      idx === existingIndex
        ? { ...item, quantidade: item.quantidade + addQty }
        : item
    );
    return { nextCart, status: 'incremented' };
  }

  const nextCart = [
    ...cart,
    {
      key,
      id: product.id,
      quantidade: addQty,
      escolhas,
    },
  ];
  return { nextCart, status: 'added' };
}

export function updateCartItemQuantity(
  cart: CartItem[],
  key: string,
  newQuantity: number,
  products: Product[]
): { nextCart: CartItem[]; hitStockLimit: boolean } {
  const target = cart.find((item) => item.key === key);
  if (!target) return { nextCart: cart, hitStockLimit: false };

  const product = products.find((p) => p.id === target.id);
  if (!product || product.stock <= 0) {
    return { nextCart: cart.filter((item) => item.key !== key), hitStockLimit: false };
  }

  const otherUnitsOfProduct = cart
    .filter((item) => item.id === target.id && item.key !== key)
    .reduce((sum, item) => sum + item.quantidade, 0);
  const maxAllowed = Math.max(1, Math.min(product.stock, 100) - otherUnitsOfProduct);

  const clamped = Math.max(1, Math.min(Math.floor(newQuantity) || 1, maxAllowed));
  const hitStockLimit = newQuantity > maxAllowed;

  return {
    nextCart: cart.map((item) => (item.key === key ? { ...item, quantidade: clamped } : item)),
    hitStockLimit,
  };
}

export function updateCartItemChoice(
  cart: CartItem[],
  key: string,
  optionName: string,
  optionValue: string,
  products: Product[]
): CartItem[] {
  const target = cart.find((item) => item.key === key);
  if (!target) return cart;
  const product = products.find((p) => p.id === target.id);
  if (!product) return cart;

  const updatedEscolhas = { ...target.escolhas, [optionName]: optionValue };
  const newKey = buildCartItemKey(target.id, updatedEscolhas);

  if (newKey === key) return cart;

  const duplicate = cart.find((item) => item.key === newKey);
  if (duplicate) {
    return cart
      .filter((item) => item.key !== key)
      .map((item) =>
        item.key === newKey
          ? {
              ...item,
              quantidade: Math.min(item.quantidade + target.quantidade, product.stock, 100),
            }
          : item
      );
  }

  return cart.map((item) =>
    item.key === key
      ? { ...item, key: newKey, escolhas: updatedEscolhas }
      : item
  );
}

export function reconcileCartWithCatalog(cart: CartItem[], products: Product[]): CartItem[] {
  const result: CartItem[] = [];
  const usedByProduct = new Map<number, number>();

  for (const raw of cart) {
    if (!raw || typeof raw.id !== 'number') continue;
    const product = products.find((p) => p.id === raw.id);
    if (!product || product.stock <= 0) continue;

    const ops = productOptionsOf(product);
    const cleanChoices: Record<string, string> = {};
    for (const op of ops) {
      const val = raw.escolhas?.[op.nome];
      if (val && op.valores.includes(val)) {
        cleanChoices[op.nome] = val;
      } else if (op.valores.length > 0) {
        cleanChoices[op.nome] = op.valores[0];
      }
    }

    const key = buildCartItemKey(product.id, cleanChoices);
    const alreadyUsed = usedByProduct.get(product.id) ?? 0;
    const remainingStock = Math.max(0, Math.min(product.stock, 100) - alreadyUsed);
    if (remainingStock <= 0) continue;

    const qty = Math.max(1, Math.min(Math.floor(raw.quantidade) || 1, remainingStock));
    usedByProduct.set(product.id, alreadyUsed + qty);

    const existing = result.find((x) => x.key === key);
    if (existing) {
      existing.quantidade += qty;
    } else {
      result.push({ key, id: product.id, quantidade: qty, escolhas: cleanChoices });
    }
  }

  return result;
}

export function calculateOrderSummary(
  cart: CartItem[],
  products: Product[],
  deliveryMethod: DeliveryMethod = 'standard',
  promoCode = ''
): OrderSummaryBreakdown {
  let subtotalCents = 0;

  for (const item of cart) {
    const product = products.find((p) => p.id === item.id);
    if (!product) continue;
    subtotalCents += Math.round(product.preco * 100) * item.quantidade;
  }

  const normalizedPromo = promoCode.trim().toUpperCase();
  const promo = normalizedPromo && PROMO_CODES[normalizedPromo] ? PROMO_CODES[normalizedPromo] : null;
  const discountCents = promo ? Math.round((subtotalCents * promo.percent) / 100) : 0;
  const discountedProductsCents = Math.max(0, subtotalCents - discountCents);

  const deliveryInfo = DELIVERY_METHOD_INFO[deliveryMethod] ?? DELIVERY_METHOD_INFO.standard;
  const freeShippingApplied =
    subtotalCents === 0 ||
    deliveryMethod === 'loja' ||
    (deliveryMethod === 'standard' && discountedProductsCents >= FREE_SHIPPING_THRESHOLD_CENTS);

  const shippingCents = subtotalCents === 0 ? 0 : freeShippingApplied ? 0 : deliveryInfo.priceCents;
  const totalCents = discountedProductsCents + shippingCents;

  // Os preços apresentados em loja já incluem IVA à taxa legal de 23%
  const baseWithoutIvaCents = Math.round(totalCents / (1 + IVA_RATE));
  const ivaIncludedCents = totalCents - baseWithoutIvaCents;

  return {
    subtotalCents,
    shippingCents,
    discountCents,
    ivaIncludedCents,
    baseWithoutIvaCents,
    totalCents,
    freeShippingApplied: subtotalCents > 0 && shippingCents === 0 && deliveryMethod === 'standard',
    promoApplied: promo ? normalizedPromo : null,
  };
}

export function filterAndSortProducts(
  products: Product[],
  filters: CatalogFilters,
  sortBy: SortOption
): Product[] {
  const search = filters.search.trim().toLowerCase();
  const minVal = filters.precoMin.trim() !== '' ? Number(filters.precoMin) : null;
  const maxVal = filters.precoMax.trim() !== '' ? Number(filters.precoMax) : null;

  const filtered = products.filter((p) => {
    if (filters.categoria && p.categoria !== filters.categoria) return false;
    if (filters.marca && p.marca.toLowerCase() !== filters.marca.toLowerCase()) return false;
    if (filters.stock === 'em_stock' && p.stock <= 0) return false;
    if (filters.stock === 'esgotado' && p.stock > 0) return false;
    const isConfigurable = productOptionsOf(p).length > 0;
    if (filters.tipo === 'configuravel' && !isConfigurable) return false;
    if (filters.tipo === 'simples' && isConfigurable) return false;
    if (minVal !== null && !Number.isNaN(minVal) && p.preco < minVal) return false;
    if (maxVal !== null && !Number.isNaN(maxVal) && p.preco > maxVal) return false;
    if (search) {
      const haystack = `${p.nome} ${p.marca} ${p.descricao} ${CATEGORY_LABELS[p.categoria]}`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'preco_asc':
        return a.preco - b.preco || b.id - a.id;
      case 'preco_desc':
        return b.preco - a.preco || b.id - a.id;
      case 'nome_asc':
        return a.nome.localeCompare(b.nome, 'pt');
      case 'novidades':
      default:
        return b.id - a.id;
    }
  });

  return sorted;
}

export function extractUniqueBrands(products: Product[]): string[] {
  const set = new Set<string>();
  for (const p of products) {
    if (p.marca.trim()) set.add(p.marca.trim());
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'pt'));
}

export function validateCheckoutForm(
  form: CheckoutFormData
): Partial<Record<keyof CheckoutFormData, string>> {
  const errors: Partial<Record<keyof CheckoutFormData, string>> = {};

  if (form.nomeCompleto.trim().length < 3) {
    errors.nomeCompleto = 'Indique o seu nome completo (mínimo 3 caracteres).';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Indique um endereço de email válido.';
  }
  const cleanPhone = form.telemovel.replace(/\s+/g, '');
  if (!/^(?:\+351)?[29]\d{8}$/.test(cleanPhone)) {
    errors.telemovel = 'Indique um número de telemóvel ou telefone português válido (9 dígitos).';
  }
  if (form.morada.trim().length < 5) {
    errors.morada = 'Indique a morada completa de entrega (rua, número, andar).';
  }
  if (form.pais.trim().toLowerCase() === 'portugal') {
    if (!/^\d{4}-\d{3}$/.test(form.codigoPostal.trim())) {
      errors.codigoPostal = 'Formato de código postal inválido (ex.: 1000-001).';
    }
  } else if (form.codigoPostal.trim().length < 3) {
    errors.codigoPostal = 'Indique o código postal.';
  }
  if (form.localidade.trim().length < 2) {
    errors.localidade = 'Indique a localidade.';
  }
  if (form.pais.trim().length < 2) {
    errors.pais = 'Indique o país de destino.';
  }
  if (!['standard', 'expresso', 'ilhas', 'loja'].includes(form.metodoEntrega)) {
    errors.metodoEntrega = 'Selecione um método de entrega.';
  }
  if (!['mbway', 'multibanco', 'cobranca'].includes(form.metodoPagamento)) {
    errors.metodoPagamento = 'Selecione um método de pagamento.';
  }

  return errors;
}
