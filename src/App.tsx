import { useState } from 'react';
import { AdminPage } from './components/AdminPage';
import { AuthPage } from './components/AuthPage';
import { CartPage } from './components/CartPage';
import { CatalogPage } from './components/CatalogPage';
import { CheckoutPage } from './components/CheckoutPage';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import { OrdersPage } from './components/OrdersPage';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ToastContainer } from './components/ToastContainer';
import { StoreProvider, useStore } from './context/StoreContext';
import { ToastProvider } from './context/ToastContext';
import type { Product } from './types/store';

function StoreShell() {
  const { route, loading, navigate } = useStore();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  return (
    <div className="flex min-h-screen flex-col bg-[#E6EAED] text-[#0E1B2B]">
      <Header />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 6 }, (_, i) => (
              <div
                key={i}
                className="h-80 animate-pulse rounded-xl border border-[#CBD3DB] bg-white/70"
              />
            ))}
          </div>
        ) : (
          <>
            {route === 'home' && <HomePage onSelectProduct={setSelectedProduct} />}
            {route === 'catalogo' && <CatalogPage onSelectProduct={setSelectedProduct} />}
            {route === 'carrinho' && <CartPage />}
            {route === 'checkout' && <CheckoutPage />}
            {route === 'conta' && <AuthPage />}
            {route === 'encomendas' && <OrdersPage />}
            {route === 'admin' && <AdminPage />}
          </>
        )}
      </main>

      <footer className="border-t-4 border-[#2AC38B] bg-[#0E1B2B] px-4 py-6 text-center text-xs text-[#B7C4D4]">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3">
          <span>&copy; {new Date().getFullYear()} Peça Certa · Componentes automóveis e informáticos</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="text-[#B7C4D4] hover:text-white"
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => navigate('catalogo')}
              className="text-[#B7C4D4] hover:text-white"
            >
              Catálogo
            </button>
            <button
              type="button"
              onClick={() => navigate('carrinho')}
              className="text-[#B7C4D4] hover:text-white"
            >
              Carrinho
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <StoreProvider>
        <StoreShell />
      </StoreProvider>
    </ToastProvider>
  );
}
