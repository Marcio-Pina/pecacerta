export type ProductCategory = 'carro' | 'portatil' | 'torre';

export type UserRole = 'admin' | 'utilizador';

export type DeliveryMethod = 'standard' | 'expresso' | 'ilhas' | 'loja';

export type PaymentMethod = 'mbway' | 'multibanco' | 'cobranca';

export type OrderStatus = 'pendente' | 'paga' | 'enviada' | 'entregue' | 'cancelada';

export type ToastType = 'success' | 'warning' | 'error' | 'info';

export type PageRoute =
  | 'home'
  | 'catalogo'
  | 'carrinho'
  | 'checkout'
  | 'conta'
  | 'encomendas'
  | 'admin';

export interface ProductOption {
  nome: string;
  unidade: string;
  valores: string[];
}

export interface SelectedOption {
  nome: string;
  unidade: string;
  valor: string;
}

export interface Product {
  id: number;
  nome: string;
  categoria: ProductCategory;
  marca: string;
  descricao: string;
  preco: number;
  stock: number;
  imagem: string;
  destaque?: boolean;
  criado_em: string;
  opcoes: ProductOption[];
}

export interface User {
  id: number;
  nome: string;
  email: string;
  perfil: UserRole;
}

export interface CartItem {
  key: string;
  id: number;
  quantidade: number;
  escolhas: Record<string, string>;
}

export interface CheckoutFormData {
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
  codigoPromocional?: string;
}

export interface OrderSummaryBreakdown {
  subtotalCents: number;
  shippingCents: number;
  discountCents: number;
  ivaIncludedCents: number;
  baseWithoutIvaCents: number;
  totalCents: number;
  freeShippingApplied: boolean;
  promoApplied: string | null;
}

export interface OrderItem {
  peca_id: number;
  peca_nome: string;
  marca: string;
  quantidade: number;
  preco_unitario: number;
  subtotal: number;
  imagem: string;
  configuracao: SelectedOption[];
}

export interface Order {
  id: number;
  referencia: string;
  utilizador_id: number | null;
  cliente_nome: string;
  cliente_email: string;
  telemovel: string;
  morada: string;
  codigo_postal: string;
  localidade: string;
  pais: string;
  metodo_entrega: DeliveryMethod;
  metodo_pagamento: PaymentMethod;
  observacoes: string;
  subtotal: number;
  envio: number;
  desconto: number;
  iva: number;
  total: number;
  codigo_promocional: string | null;
  estado: OrderStatus;
  entrega_prevista: string;
  criada_em: string;
  itens: OrderItem[];
}

export interface CatalogFilters {
  search: string;
  categoria: ProductCategory | '';
  marca: string;
  precoMin: string;
  precoMax: string;
  stock: 'todos' | 'em_stock' | 'esgotado';
  tipo: 'todos' | 'configuravel' | 'simples';
}

export type SortOption = 'novidades' | 'preco_asc' | 'preco_desc' | 'nome_asc';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
}
