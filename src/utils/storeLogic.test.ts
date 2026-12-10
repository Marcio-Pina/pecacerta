import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addItemToCart,
  calculateOrderSummary,
  filterAndSortProducts,
  reconcileCartWithCatalog,
  updateCartItemQuantity,
  validateCheckoutForm,
} from './storeLogic';
import type { CartItem, CheckoutFormData, Product } from '../types/store';

const sampleProducts: Product[] = [
  {
    id: 1,
    nome: 'Kit Discos e Pastilhas Brembo',
    categoria: 'carro',
    marca: 'Brembo',
    descricao: 'Conjunto dianteiro ventilado 312mm',
    preco: 149.9,
    stock: 6,
    imagem: '/src/assets/images/part_brake_disc_kit_1796895195370.jpg',
    criado_em: '2026-12-01T10:00:00Z',
    opcoes: [{ nome: 'Posição', unidade: '', valores: ['Dianteira', 'Traseira'] }],
  },
  {
    id: 2,
    nome: 'Memória RAM DDR5 Vengeance',
    categoria: 'torre',
    marca: 'Corsair',
    descricao: 'Kit Dual Channel alta frequência',
    preco: 89.5,
    stock: 3,
    imagem: '/src/assets/images/part_ddr5_ram_kit_1796895193459.jpg',
    criado_em: '2026-12-02T10:00:00Z',
    opcoes: [],
  },
  {
    id: 3,
    nome: 'Bateria Auto AGM 100Ah',
    categoria: 'carro',
    marca: 'Volta',
    descricao: 'Start-Stop 850A livre de manutenção',
    preco: 165.0,
    stock: 0,
    imagem: '/src/assets/images/part_car_battery_agm_1796895193827.jpg',
    criado_em: '2026-12-03T10:00:00Z',
    opcoes: [],
  },
];

test('addItemToCart increments simple products and separates distinct configured options', () => {
  let cart: CartItem[] = [];
  const res1 = addItemToCart(cart, sampleProducts[1], 1);
  assert.equal(res1.status, 'added');
  cart = res1.nextCart;

  const res2 = addItemToCart(cart, sampleProducts[1], 1);
  assert.equal(res2.status, 'incremented');
  assert.equal(res2.nextCart[0].quantidade, 2);

  // Out of stock item is rejected
  const resOut = addItemToCart(cart, sampleProducts[2], 1);
  assert.equal(resOut.status, 'out_of_stock');

  // Configurable item with distinct option creates separate line
  const c1 = addItemToCart([], sampleProducts[0], 1, { Posição: 'Dianteira' });
  const c2 = addItemToCart(c1.nextCart, sampleProducts[0], 1, { Posição: 'Traseira' });
  assert.equal(c2.nextCart.length, 2);
});

test('updateCartItemQuantity enforces product stock ceiling', () => {
  const initial: CartItem[] = [{ key: '2', id: 2, quantidade: 1, escolhas: {} }];
  const updated = updateCartItemQuantity(initial, '2', 10, sampleProducts);
  assert.equal(updated.hitStockLimit, true);
  assert.equal(updated.nextCart[0].quantidade, 3);
});

test('reconcileCartWithCatalog drops out-of-stock items and clamps quantities', () => {
  const dirty: CartItem[] = [
    { key: '2', id: 2, quantidade: 9, escolhas: {} },
    { key: '3', id: 3, quantidade: 1, escolhas: {} },
    { key: '999', id: 999, quantidade: 1, escolhas: {} },
  ];
  const clean = reconcileCartWithCatalog(dirty, sampleProducts);
  assert.equal(clean.length, 1);
  assert.equal(clean[0].id, 2);
  assert.equal(clean[0].quantidade, 3);
});

test('calculateOrderSummary computes shipping, promo discount, IVA included and free shipping threshold', () => {
  // Below 100€ -> 4.90€ standard shipping
  const cartLow: CartItem[] = [{ key: '2', id: 2, quantidade: 1, escolhas: {} }];
  const sLow = calculateOrderSummary(cartLow, sampleProducts, 'standard');
  assert.equal(sLow.subtotalCents, 8950);
  assert.equal(sLow.shippingCents, 490);
  assert.equal(sLow.totalCents, 9440);
  assert.equal(sLow.freeShippingApplied, false);
  assert.equal(sLow.baseWithoutIvaCents + sLow.ivaIncludedCents, sLow.totalCents);

  // Above 100€ -> free standard shipping + PECACERTA10 promo (10% off)
  const cartHigh: CartItem[] = [{ key: '1__Posição:Dianteira', id: 1, quantidade: 1, escolhas: { Posição: 'Dianteira' } }];
  const sHigh = calculateOrderSummary(cartHigh, sampleProducts, 'standard', 'PECACERTA10');
  assert.equal(sHigh.subtotalCents, 14990);
  assert.equal(sHigh.discountCents, 1499);
  assert.equal(sHigh.shippingCents, 0);
  assert.equal(sHigh.freeShippingApplied, true);
  assert.equal(sHigh.promoApplied, 'PECACERTA10');
  assert.equal(sHigh.totalCents, 13491);
});

test('filterAndSortProducts applies combined filters and sorting', () => {
  const filtered = filterAndSortProducts(
    sampleProducts,
    {
      search: '',
      categoria: 'carro',
      marca: '',
      precoMin: '100',
      precoMax: '200',
      stock: 'em_stock',
      tipo: 'configuravel',
    },
    'preco_asc'
  );
  assert.equal(filtered.length, 1);
  assert.equal(filtered[0].id, 1);

  const sortedDesc = filterAndSortProducts(
    sampleProducts,
    { search: '', categoria: '', marca: '', precoMin: '', precoMax: '', stock: 'todos', tipo: 'todos' },
    'preco_desc'
  );
  assert.deepEqual(
    sortedDesc.map((p) => p.id),
    [3, 1, 2]
  );
});

test('validateCheckoutForm rejects invalid Portuguese postal codes and missing fields', () => {
  const invalid: CheckoutFormData = {
    nomeCompleto: 'Jo',
    email: 'mau-email',
    telemovel: '123',
    morada: 'Rua',
    codigoPostal: '1000',
    localidade: 'L',
    pais: 'Portugal',
    metodoEntrega: 'standard',
    metodoPagamento: 'mbway',
    observacoes: '',
  };
  const errs = validateCheckoutForm(invalid);
  assert.ok(errs.nomeCompleto);
  assert.ok(errs.email);
  assert.ok(errs.telemovel);
  assert.ok(errs.morada);
  assert.ok(errs.codigoPostal);
  assert.ok(errs.localidade);

  const valid: CheckoutFormData = {
    nomeCompleto: 'João Silva',
    email: 'joao@pecacerta.pt',
    telemovel: '912345678',
    morada: 'Av. da Liberdade, n.º 120, 3º Esq',
    codigoPostal: '1250-144',
    localidade: 'Lisboa',
    pais: 'Portugal',
    metodoEntrega: 'standard',
    metodoPagamento: 'mbway',
    observacoes: 'Entregar após as 14h',
  };
  assert.deepEqual(validateCheckoutForm(valid), {});
});
