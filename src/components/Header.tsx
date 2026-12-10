import { useEffect, useState } from 'react';
import { LogOut, Package, Search, Settings, ShoppingCart, User as UserIcon } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { ProductCategory } from '../types/store';

export function Header() {
  const {
    route,
    navigate,
    user,
    cartCount,
    catalogCategoryPreset,
    catalogSearchPreset,
    logout,
  } = useStore();

  const [searchValue, setSearchValue] = useState(catalogSearchPreset);
  const [popKey, setPopKey] = useState(0);

  useEffect(() => {
    setSearchValue(catalogSearchPreset);
  }, [catalogSearchPreset]);

  useEffect(() => {
    if (cartCount > 0) {
      setPopKey((k) => k + 1);
    }
  }, [cartCount]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('catalogo', { search: searchValue.trim() });
  };

  const handleCategoryClick = (cat: ProductCategory | '') => {
    navigate('catalogo', { categoria: cat, search: '' });
  };

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
      active
        ? 'bg-[#0E1B2B] text-white'
        : 'text-[#0E1B2B] hover:bg-[#E6EAED] hover:text-[#1560C4]'
    }`;

  return (
    <header className="md:sticky md:top-0 z-40 border-b border-[#CBD3DB] bg-white shadow-[0_2px_14px_rgba(14,27,43,0.06)]">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigate('home', { categoria: '', search: '' });
          }}
          className="flex shrink-0 items-center gap-2.5 text-[#0E1B2B] no-underline group"
          aria-label="Peça Certa — Página inicial"
        >
          <span
            aria-hidden="true"
            className="h-7 w-7 rounded-lg transition-transform duration-300 group-hover:rotate-12"
            style={{
              background: 'linear-gradient(135deg, #1A73E9 55%, #2AC38B 55%)',
            }}
          />
          <span className="font-display text-xl font-extrabold tracking-tight whitespace-nowrap">
            Peça<span className="text-[#1A73E9]">Certa</span>
          </span>
        </a>

        {/* Search */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="order-3 w-full md:order-2 md:max-w-md md:flex-1"
        >
          <div className="relative">
            <input
              type="search"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Pesquisar peças, marcas ou modelos..."
              aria-label="Pesquisar produtos"
              className="w-full rounded-full border-2 border-transparent bg-[#E6EAED] py-2 pr-10 pl-4 text-sm text-[#0E1B2B] placeholder-[#4F5F73] transition-all focus:border-[#1A73E9] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Executar pesquisa"
              className="absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#4F5F73] transition-colors hover:bg-[#1A73E9]/10 hover:text-[#1A73E9]"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Actions & Navigation */}
        <div className="order-2 flex items-center gap-1.5 sm:gap-2 md:order-3">
          <nav aria-label="Navegação principal" className="hidden lg:flex items-center gap-1 mr-1">
            <button
              type="button"
              onClick={() => navigate('home', { categoria: '', search: '' })}
              className={navLinkClass(route === 'home')}
            >
              Início
            </button>
            <button
              type="button"
              onClick={() => navigate('catalogo')}
              className={navLinkClass(route === 'catalogo')}
            >
              Catálogo
            </button>
          </nav>

          {!user ? (
            <button
              type="button"
              onClick={() => navigate('conta')}
              aria-label="Entrar ou registar"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                route === 'conta'
                  ? 'bg-[#0E1B2B] text-white'
                  : 'text-[#0E1B2B] hover:bg-[#E6EAED] hover:text-[#1560C4]'
              }`}
            >
              <UserIcon className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Entrar / Registar</span>
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => navigate('encomendas')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  route === 'encomendas'
                    ? 'bg-[#0E1B2B] text-white'
                    : 'text-[#0E1B2B] hover:bg-[#E6EAED] hover:text-[#1560C4]'
                }`}
                title="Ver as minhas encomendas"
              >
                <Package className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline max-w-[120px] truncate">{user.nome}</span>
              </button>
              {user.perfil === 'admin' && (
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    route === 'admin'
                      ? 'bg-[#1A73E9] text-white'
                      : 'text-[#1560C4] bg-[#1A73E9]/10 hover:bg-[#1A73E9]/20'
                  }`}
                >
                  <Settings className="h-4 w-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Gestão</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => logout()}
                aria-label="Terminar sessão"
                title="Sair"
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-sm font-semibold text-[#4F5F73] whitespace-nowrap shrink-0 transition-colors hover:bg-[#E6EAED] hover:text-[#0E1B2B]"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden xl:inline">Sair</span>
              </button>
            </div>
          )}

          {/* Direct link to independent Cart page */}
          <a
            href="/carrinho"
            onClick={(e) => {
              e.preventDefault();
              navigate('carrinho');
            }}
            aria-label={`Carrinho (${cartCount} artigos)`}
            data-testid="header-cart-link"
            className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors no-underline ${
              route === 'carrinho'
                ? 'bg-[#0E1B2B] text-white'
                : 'bg-[#F6F8FA] text-[#0E1B2B] border border-[#CBD3DB] hover:border-[#1A73E9] hover:text-[#1560C4]'
            }`}
          >
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Carrinho</span>
            {cartCount > 0 && (
              <span
                key={popKey}
                data-testid="cart-badge"
                className="animate-badge-pop inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-[#2AC38B] px-1.5 text-xs font-extrabold text-[#0E1B2B] tabular-nums"
              >
                {cartCount}
              </span>
            )}
          </a>
        </div>
      </div>

      {/* Category & Quick Navigation Bar */}
      <div className="border-t border-[#E6EAED] bg-white">
        <nav
          aria-label="Categorias de produtos"
          className="mx-auto flex max-w-[1200px] items-center gap-2 overflow-x-auto px-4 py-2 sm:px-6"
        >
          <button
            type="button"
            onClick={() => navigate('home', { categoria: '', search: '' })}
            className={`lg:hidden whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              route === 'home'
                ? 'bg-[#0E1B2B] text-white'
                : 'bg-[#E6EAED] text-[#0E1B2B] hover:bg-[#d5dbe0]'
            }`}
          >
            Início
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('')}
            className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
              route === 'catalogo' && catalogCategoryPreset === ''
                ? 'bg-[#0E1B2B] text-white'
                : 'bg-[#E6EAED] text-[#0E1B2B] hover:bg-[#d5dbe0]'
            }`}
          >
            Catálogo Completo
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('carro')}
            className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
              route === 'catalogo' && catalogCategoryPreset === 'carro'
                ? 'bg-[#0E1B2B] text-white'
                : 'bg-[#E6EAED] text-[#0E1B2B] hover:bg-[#d5dbe0]'
            }`}
          >
            Automóvel
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('portatil')}
            className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
              route === 'catalogo' && catalogCategoryPreset === 'portatil'
                ? 'bg-[#0E1B2B] text-white'
                : 'bg-[#E6EAED] text-[#0E1B2B] hover:bg-[#d5dbe0]'
            }`}
          >
            Computadores portáteis
          </button>
          <button
            type="button"
            onClick={() => handleCategoryClick('torre')}
            className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors ${
              route === 'catalogo' && catalogCategoryPreset === 'torre'
                ? 'bg-[#0E1B2B] text-white'
                : 'bg-[#E6EAED] text-[#0E1B2B] hover:bg-[#d5dbe0]'
            }`}
          >
            Computadores torre
          </button>
        </nav>
      </div>
    </header>
  );
}
