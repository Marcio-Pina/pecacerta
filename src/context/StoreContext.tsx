import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useToast } from './ToastContext';
import type {
  CartItem,
  CheckoutFormData,
  Order,
  OrderStatus,
  PageRoute,
  Product,
  ProductCategory,
  ProductOption,
  User,
  UserRole,
} from '../types/store';
import {
  addItemToCart,
  reconcileCartWithCatalog,
  updateCartItemChoice,
  updateCartItemQuantity,
} from '../utils/storeLogic';

interface StoreContextValue {
  route: PageRoute;
  navigate: (to: PageRoute, opts?: { categoria?: ProductCategory | ''; search?: string }) => void;
  user: User | null;
  hasUsers: boolean;
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  users: User[];
  loading: boolean;
  cartCount: number;
  catalogCategoryPreset: ProductCategory | '';
  catalogSearchPreset: string;
  setCatalogCategoryPreset: (cat: ProductCategory | '') => void;
  setCatalogSearchPreset: (q: string) => void;
  promoCode: string;
  setPromoCode: (code: string) => void;
  postLoginRoute: PageRoute | null;
  setPostLoginRoute: (route: PageRoute | null) => void;
  addToCart: (product: Product, qty?: number, choices?: Record<string, string>) => boolean;
  updateQty: (key: string, qty: number) => void;
  updateChoice: (key: string, optionName: string, value: string) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  refreshAll: () => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  register: (nome: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  submitOrder: (form: CheckoutFormData) => Promise<Order | null>;
  payOrder: (orderId: number) => Promise<void>;
  updateOrderStatus: (orderId: number, status: OrderStatus) => Promise<void>;
  saveProduct: (payload: {
    id?: number;
    nome: string;
    categoria: ProductCategory;
    marca: string;
    descricao: string;
    preco: number;
    stock: number;
    destaque: boolean;
    opcoes: ProductOption[];
    imagemData?: string;
  }) => Promise<boolean>;
  deleteProduct: (id: number) => Promise<void>;
  changeUserRole: (id: number, perfil: UserRole) => Promise<void>;
  removeUser: (id: number) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function pathToRoute(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  switch (clean) {
    case '/catalogo':
      return 'catalogo';
    case '/carrinho':
      return 'carrinho';
    case '/checkout':
      return 'checkout';
    case '/conta':
      return 'conta';
    case '/encomendas':
      return 'encomendas';
    case '/admin':
      return 'admin';
    default:
      return 'home';
  }
}

function routeToPath(route: PageRoute): string {
  return route === 'home' ? '/' : `/${route}`;
}

function cartStorageKey(userId: number | null): string {
  return `pecacerta_carrinho_${userId ?? 'visitante'}`;
}

function readStoredCart(userId: number | null): CartItem[] {
  try {
    const raw = localStorage.getItem(cartStorageKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredCart(userId: number | null, items: CartItem[]): void {
  try {
    localStorage.setItem(cartStorageKey(userId), JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [route, setRoute] = useState<PageRoute>(() => pathToRoute(window.location.pathname));
  const [user, setUser] = useState<User | null>(null);
  const [hasUsers, setHasUsers] = useState(false);
  const [csrf, setCsrf] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() => readStoredCart(null));
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [catalogCategoryPreset, setCatalogCategoryPreset] = useState<ProductCategory | ''>('');
  const [catalogSearchPreset, setCatalogSearchPreset] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [postLoginRoute, setPostLoginRoute] = useState<PageRoute | null>(null);

  const lastOwnerRef = useRef<number | null>(null);

  const apiRequest = useCallback(
    async <T,>(url: string, body?: unknown, customCsrf?: string): Promise<T> => {
      const token = customCsrf ?? csrf;
      const options: RequestInit = body
        ? {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRF-Token': token,
            },
            body: JSON.stringify(body),
          }
        : { method: 'GET' };

      const res = await fetch(url, options);
      const data = await res.json().catch(() => ({ erro: 'Resposta inválida do servidor.' }));
      if (!res.ok || data.erro) {
        throw new Error(data.erro || 'Erro ao comunicar com o servidor.');
      }
      return data as T;
    },
    [csrf]
  );

  const refreshAll = useCallback(async () => {
    try {
      const stateRes = await fetch('/api/estado');
      const stateData = await stateRes.json();
      const nextUser: User | null = stateData.utilizador ?? null;
      const nextCsrf: string = stateData.csrf ?? '';
      setCsrf(nextCsrf);
      setUser(nextUser);
      setHasUsers(Boolean(stateData.hasUsers));

      const catalogRes = await fetch('/api/listar');
      const catalogData = await catalogRes.json();
      const catalogProducts: Product[] = Array.isArray(catalogData.pecas) ? catalogData.pecas : [];
      setProducts(catalogProducts);

      const nextOwner = nextUser ? nextUser.id : null;
      if (lastOwnerRef.current !== nextOwner) {
        const visitorItems = lastOwnerRef.current === null ? readStoredCart(null) : [];
        const userItems = readStoredCart(nextOwner);
        const merged = [...userItems, ...visitorItems];
        if (nextOwner !== null && visitorItems.length > 0) {
          try {
            localStorage.removeItem(cartStorageKey(null));
          } catch {
            // ignore
          }
        }
        const reconciled = reconcileCartWithCatalog(merged, catalogProducts);
        setCart(reconciled);
        writeStoredCart(nextOwner, reconciled);
        lastOwnerRef.current = nextOwner;
      } else {
        setCart((prev) => {
          const reconciled = reconcileCartWithCatalog(prev, catalogProducts);
          writeStoredCart(nextOwner, reconciled);
          return reconciled;
        });
      }

      if (nextUser) {
        const ordRes = await fetch('/api/encomendas');
        if (ordRes.ok) {
          const ordData = await ordRes.json();
          setOrders(Array.isArray(ordData.encomendas) ? ordData.encomendas : []);
        }
        if (nextUser.perfil === 'admin') {
          const usrRes = await fetch('/api/utilizadores');
          if (usrRes.ok) {
            const usrData = await usrRes.json();
            setUsers(Array.isArray(usrData.utilizadores) ? usrData.utilizadores : []);
          }
        } else {
          setUsers([]);
        }
      } else {
        setOrders([]);
        setUsers([]);
      }
    } catch {
      showToast('error', 'Não foi possível ligar ao servidor da loja.', 'Ligação à base de dados');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(pathToRoute(window.location.pathname));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (to: PageRoute, opts?: { categoria?: ProductCategory | ''; search?: string }) => {
      if (opts && 'categoria' in opts && opts.categoria !== undefined) {
        setCatalogCategoryPreset(opts.categoria);
      }
      if (opts && 'search' in opts && opts.search !== undefined) {
        setCatalogSearchPreset(opts.search);
      }
      const targetPath = routeToPath(to);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      setRoute(to);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const persistCart = useCallback(
    (next: CartItem[]) => {
      setCart(next);
      writeStoredCart(user ? user.id : null, next);
    },
    [user]
  );

  const addToCart = useCallback(
    (product: Product, qty = 1, choices?: Record<string, string>): boolean => {
      const result = addItemToCart(cart, product, qty, choices);
      if (result.status === 'out_of_stock') {
        showToast('warning', `${product.nome} encontra-se esgotado de momento.`, 'Sem stock');
        return false;
      }
      if (result.status === 'max_stock') {
        showToast(
          'warning',
          `Atingiu o limite disponível em stock para ${product.nome} (${product.stock} un.).`,
          'Quantidade indisponível'
        );
        return false;
      }
      persistCart(result.nextCart);
      if (product.stock <= 3) {
        showToast(
          'success',
          `${product.nome} adicionado ao carrinho. Atenção: stock limitado (${product.stock} un.).`,
          'Adicionado ao carrinho'
        );
      } else {
        showToast('success', `${product.nome} adicionado ao carrinho.`, 'Adicionado ao carrinho');
      }
      return true;
    },
    [cart, persistCart, showToast]
  );

  const updateQty = useCallback(
    (key: string, qty: number) => {
      const { nextCart, hitStockLimit } = updateCartItemQuantity(cart, key, qty, products);
      persistCart(nextCart);
      if (hitStockLimit) {
        showToast('warning', 'Quantidade ajustada ao stock máximo disponível.', 'Stock limitado');
      }
    },
    [cart, persistCart, products, showToast]
  );

  const updateChoice = useCallback(
    (key: string, optionName: string, value: string) => {
      const nextCart = updateCartItemChoice(cart, key, optionName, value, products);
      persistCart(nextCart);
      showToast('info', 'Configuração do produto atualizada no carrinho.', 'Carrinho atualizado');
    },
    [cart, persistCart, products, showToast]
  );

  const removeItem = useCallback(
    (key: string) => {
      const target = cart.find((c) => c.key === key);
      const product = products.find((p) => p.id === target?.id);
      persistCart(cart.filter((item) => item.key !== key));
      showToast(
        'info',
        product ? `${product.nome} removido do carrinho.` : 'Produto removido do carrinho.',
        'Carrinho atualizado'
      );
    },
    [cart, persistCart, products, showToast]
  );

  const clearCart = useCallback(() => {
    persistCart([]);
    setPromoCode('');
  }, [persistCart]);

  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      try {
        const res = await apiRequest<{ ok: string; utilizador: User }>('/api/login', {
          email,
          password,
        });
        await refreshAll();
        showToast('success', res.ok || 'Sessão iniciada com sucesso.', 'Bem-vindo');
        const destination = postLoginRoute ?? 'home';
        setPostLoginRoute(null);
        navigate(destination);
        return true;
      } catch (err) {
        showToast(
          'error',
          err instanceof Error ? err.message : 'Erro ao iniciar sessão.',
          'Erro de autenticação'
        );
        return false;
      }
    },
    [apiRequest, navigate, postLoginRoute, refreshAll, showToast]
  );

  const register = useCallback(
    async (nome: string, email: string, password: string): Promise<boolean> => {
      try {
        const res = await apiRequest<{ ok: string }>('/api/registar', {
          nome,
          email,
          password,
        });
        await refreshAll();
        showToast('success', res.ok, 'Conta criada');
        return true;
      } catch (err) {
        showToast(
          'error',
          err instanceof Error ? err.message : 'Erro ao criar conta.',
          'Registo'
        );
        return false;
      }
    },
    [apiRequest, refreshAll, showToast]
  );

  const logout = useCallback(async () => {
    try {
      const res = await apiRequest<{ ok: string; csrf: string }>('/api/logout', {});
      setCsrf(res.csrf);
      await refreshAll();
      showToast('info', 'Sessão terminada.', 'Sessão');
      if (route === 'encomendas' || route === 'admin') {
        navigate('home');
      }
    } catch (err) {
      showToast(
        'error',
        err instanceof Error ? err.message : 'Não foi possível terminar sessão.',
        'Erro'
      );
    }
  }, [apiRequest, navigate, refreshAll, route, showToast]);

  const submitOrder = useCallback(
    async (form: CheckoutFormData): Promise<Order | null> => {
      try {
        const payload = {
          ...form,
          itens: cart.map((item) => ({
            id: item.id,
            quantidade: item.quantidade,
            configuracao: item.escolhas,
          })),
        };
        const res = await apiRequest<{ ok: string; encomenda: Order }>('/api/finalizar', payload);
        clearCart();
        await refreshAll();
        showToast(
          'success',
          `Encomenda ${res.encomenda.referencia} confirmada com sucesso.`,
          'Encomenda realizada'
        );
        return res.encomenda;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Erro ao processar a encomenda.';
        showToast('error', msg, 'Erro na encomenda');
        if (/stock/i.test(msg)) {
          await refreshAll();
        }
        return null;
      }
    },
    [apiRequest, cart, clearCart, refreshAll, showToast]
  );

  const payOrder = useCallback(
    async (orderId: number) => {
      try {
        const res = await apiRequest<{ ok: string }>('/api/pagar', { id: orderId });
        await refreshAll();
        showToast('success', res.ok, 'Pagamento simulado');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Erro ao processar.', 'Erro');
      }
    },
    [apiRequest, refreshAll, showToast]
  );

  const updateOrderStatus = useCallback(
    async (orderId: number, status: OrderStatus) => {
      try {
        const res = await apiRequest<{ ok: string }>('/api/estado_encomenda', {
          id: orderId,
          estado: status,
        });
        await refreshAll();
        showToast('success', res.ok, 'Estado atualizado');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Erro ao atualizar.', 'Erro');
      }
    },
    [apiRequest, refreshAll, showToast]
  );

  const saveProduct = useCallback(
    async (payload: {
      id?: number;
      nome: string;
      categoria: ProductCategory;
      marca: string;
      descricao: string;
      preco: number;
      stock: number;
      destaque: boolean;
      opcoes: ProductOption[];
      imagemData?: string;
    }): Promise<boolean> => {
      try {
        const endpoint = payload.id ? '/api/editar' : '/api/criar';
        const res = await apiRequest<{ ok: string }>(endpoint, payload);
        await refreshAll();
        showToast('success', res.ok, 'Alterações guardadas');
        return true;
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Erro ao guardar peça.', 'Erro');
        return false;
      }
    },
    [apiRequest, refreshAll, showToast]
  );

  const deleteProduct = useCallback(
    async (id: number) => {
      try {
        const res = await apiRequest<{ ok: string }>('/api/apagar', { id });
        await refreshAll();
        showToast('info', res.ok, 'Catálogo atualizado');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Erro ao remover peça.', 'Erro');
      }
    },
    [apiRequest, refreshAll, showToast]
  );

  const changeUserRole = useCallback(
    async (id: number, perfil: UserRole) => {
      try {
        const res = await apiRequest<{ ok: string }>('/api/perfil', { id, perfil });
        await refreshAll();
        showToast('success', res.ok, 'Alterações guardadas');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Erro ao alterar perfil.', 'Erro');
      }
    },
    [apiRequest, refreshAll, showToast]
  );

  const removeUser = useCallback(
    async (id: number) => {
      try {
        const res = await apiRequest<{ ok: string }>('/api/apagar_utilizador', { id });
        await refreshAll();
        showToast('info', res.ok, 'Utilizador removido');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Erro ao remover conta.', 'Erro');
      }
    },
    [apiRequest, refreshAll, showToast]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantidade, 0),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        route,
        navigate,
        user,
        hasUsers,
        products,
        cart,
        orders,
        users,
        loading,
        cartCount,
        catalogCategoryPreset,
        catalogSearchPreset,
        setCatalogCategoryPreset,
        setCatalogSearchPreset,
        promoCode,
        setPromoCode,
        postLoginRoute,
        setPostLoginRoute,
        addToCart,
        updateQty,
        updateChoice,
        removeItem,
        clearCart,
        refreshAll,
        login,
        register,
        logout,
        submitOrder,
        payOrder,
        updateOrderStatus,
        saveProduct,
        deleteProduct,
        changeUserRole,
        removeUser,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore deve ser usado dentro de StoreProvider.');
  }
  return ctx;
}
