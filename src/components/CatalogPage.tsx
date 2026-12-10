import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { CatalogFilters, Product, ProductCategory, SortOption } from '../types/store';
import {
  CATEGORY_LABELS,
  extractUniqueBrands,
  filterAndSortProducts,
} from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

interface CatalogPageProps {
  onSelectProduct: (product: Product) => void;
}

const ITEMS_PER_PAGE = 6;

export function CatalogPage({ onSelectProduct }: CatalogPageProps) {
  const {
    products,
    catalogCategoryPreset,
    catalogSearchPreset,
    setCatalogCategoryPreset,
    setCatalogSearchPreset,
    addToCart,
    user,
    navigate,
    deleteProduct,
  } = useStore();

  const [filters, setFilters] = useState<CatalogFilters>({
    search: catalogSearchPreset,
    categoria: catalogCategoryPreset,
    marca: '',
    precoMin: '',
    precoMax: '',
    stock: 'todos',
    tipo: 'todos',
  });
  const [sortBy, setSortBy] = useState<SortOption>('novidades');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Sync preset changes from Header search or category bar
  useEffect(() => {
    setFilters((prev) => ({
      ...prev,
      categoria: catalogCategoryPreset,
      search: catalogSearchPreset,
    }));
    setPage(1);
  }, [catalogCategoryPreset, catalogSearchPreset]);

  const brands = useMemo(() => extractUniqueBrands(products), [products]);

  const filteredProducts = useMemo(
    () => filterAndSortProducts(products, filters, sortBy),
    [products, filters, sortBy]
  );

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);

  const visibleProducts = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, safePage]);

  const updateFilter = <K extends keyof CatalogFilters>(key: K, value: CatalogFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
    if (key === 'categoria') {
      setCatalogCategoryPreset(value as ProductCategory | '');
    }
    if (key === 'search') {
      setCatalogSearchPreset(value as string);
    }
  };

  const clearAllFilters = () => {
    setFilters({
      search: '',
      categoria: '',
      marca: '',
      precoMin: '',
      precoMax: '',
      stock: 'todos',
      tipo: 'todos',
    });
    setCatalogCategoryPreset('');
    setCatalogSearchPreset('');
    setSortBy('novidades');
    setPage(1);
  };

  const hasActiveFilters =
    filters.search !== '' ||
    filters.categoria !== '' ||
    filters.marca !== '' ||
    filters.precoMin !== '' ||
    filters.precoMax !== '' ||
    filters.stock !== 'todos' ||
    filters.tipo !== 'todos';

  const filterForm = (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-extrabold text-[#0E1B2B]">Filtros</h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#1A73E9] hover:text-[#1560C4]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Limpar filtros</span>
          </button>
        )}
      </div>

      {/* Pesquisa por nome */}
      <div>
        <label className="block text-xs font-bold text-[#4F5F73]">
          Pesquisar por nome
          <div className="relative mt-1.5">
            <input
              type="search"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Ex.: Brembo, DDR5..."
              className="w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] py-2 pr-8 pl-3 text-sm font-normal text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
            />
            <Search
              className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-[#4F5F73]"
              aria-hidden="true"
            />
          </div>
        </label>
      </div>

      {/* Categoria */}
      <div>
        <label className="block text-xs font-bold text-[#4F5F73]">
          Categoria
          <select
            value={filters.categoria}
            onChange={(e) => updateFilter('categoria', e.target.value as ProductCategory | '')}
            className="mt-1.5 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-2 text-sm font-medium text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
          >
            <option value="">Todas as categorias</option>
            {(['carro', 'portatil', 'torre'] as ProductCategory[]).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Marca */}
      <div>
        <label className="block text-xs font-bold text-[#4F5F73]">
          Marca
          <select
            value={filters.marca}
            onChange={(e) => updateFilter('marca', e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-2 text-sm font-medium text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
          >
            <option value="">Todas as marcas</option>
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Intervalo de preços */}
      <div>
        <span className="block text-xs font-bold text-[#4F5F73]">Intervalo de preços (€)</span>
        <div className="mt-1.5 grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            step="1"
            aria-label="Preço mínimo"
            placeholder="Mín. €"
            value={filters.precoMin}
            onChange={(e) => updateFilter('precoMin', e.target.value)}
            className="w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-2.5 py-2 text-sm text-[#0E1B2B] tabular-nums focus:border-[#1A73E9] focus:bg-white focus:outline-none"
          />
          <input
            type="number"
            min="0"
            step="1"
            aria-label="Preço máximo"
            placeholder="Máx. €"
            value={filters.precoMax}
            onChange={(e) => updateFilter('precoMax', e.target.value)}
            className="w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-2.5 py-2 text-sm text-[#0E1B2B] tabular-nums focus:border-[#1A73E9] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Disponibilidade em stock */}
      <div>
        <label className="block text-xs font-bold text-[#4F5F73]">
          Disponibilidade em stock
          <select
            value={filters.stock}
            onChange={(e) =>
              updateFilter('stock', e.target.value as CatalogFilters['stock'])
            }
            className="mt-1.5 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-2 text-sm font-medium text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
          >
            <option value="todos">Todos os produtos</option>
            <option value="em_stock">Apenas em stock</option>
            <option value="esgotado">Esgotados</option>
          </select>
        </label>
      </div>

      {/* Tipo de produto */}
      <div>
        <label className="block text-xs font-bold text-[#4F5F73]">
          Tipo de produto
          <select
            value={filters.tipo}
            onChange={(e) =>
              updateFilter('tipo', e.target.value as CatalogFilters['tipo'])
            }
            className="mt-1.5 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-2 text-sm font-medium text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
          >
            <option value="todos">Todos os tipos</option>
            <option value="configuravel">Configurável (com opções)</option>
            <option value="simples">Standard (sem opções)</option>
          </select>
        </label>
      </div>

      <button
        type="button"
        onClick={clearAllFilters}
        className="w-full rounded-xl border border-[#CBD3DB] bg-white px-4 py-2.5 text-xs font-bold text-[#0E1B2B] transition-colors hover:bg-[#F6F8FA]"
      >
        Limpar todos os filtros
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#CBD3DB] pb-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0E1B2B] sm:text-3xl">
            Catálogo de Produtos
          </h1>
          <p className="mt-1 text-sm text-[#4F5F73]">
            Pesquise, filtre por marca, preço ou disponibilidade e compare componentes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#CBD3DB] bg-white px-3.5 py-2 text-sm font-semibold text-[#0E1B2B] lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Filtros</span>
          </button>

          <label className="flex items-center gap-2 text-sm font-semibold text-[#4F5F73]">
            <span className="whitespace-nowrap">Ordenar:</span>
            <select
              aria-label="Ordenar produtos"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setPage(1);
              }}
              className="rounded-xl border border-[#CBD3DB] bg-white px-3 py-2 text-sm font-semibold text-[#0E1B2B] focus:border-[#1A73E9] focus:outline-none"
            >
              <option value="novidades">Novidades</option>
              <option value="preco_asc">Preço: crescente</option>
              <option value="preco_desc">Preço: decrescente</option>
              <option value="nome_asc">Nome (A–Z)</option>
            </select>
          </label>
        </div>
      </div>

      {/* Mobile collapsible filters */}
      {mobileFiltersOpen && (
        <div className="rounded-2xl border border-[#CBD3DB] bg-white p-5 shadow-sm lg:hidden">
          <div className="mb-3 flex items-center justify-between border-b border-[#E6EAED] pb-2">
            <span className="text-sm font-bold text-[#0E1B2B]">Pesquisa e filtros</span>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              aria-label="Fechar filtros"
              className="rounded-lg p-1 text-[#4F5F73] hover:bg-[#E6EAED]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {filterForm}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[270px_1fr] lg:items-start">
        {/* Left Sidebar Filters (Desktop) */}
        <aside
          aria-label="Filtros do catálogo"
          className="hidden rounded-2xl border border-[#CBD3DB] bg-white p-5 shadow-[0_6px_22px_rgba(14,27,43,0.06)] lg:sticky lg:top-28 lg:block"
        >
          {filterForm}
        </aside>

        {/* Right Products Area */}
        <section aria-label="Lista de produtos" className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#4F5F73]">
            <span data-testid="catalog-count" className="font-semibold tabular-nums">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
            </span>
            {totalPages > 1 && (
              <span className="tabular-nums">
                Página {safePage} de {totalPages}
              </span>
            )}
          </div>

          {visibleProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#CBD3DB] bg-white px-6 py-14 text-center">
              <p className="font-display text-lg font-bold text-[#0E1B2B]">
                Nenhum produto corresponde aos filtros selecionados
              </p>
              <p className="mt-1 text-sm text-[#4F5F73]">
                Experimente alargar o intervalo de preços ou limpar os filtros ativos.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-5 rounded-xl bg-[#1A73E9] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1560C4]"
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div
              data-testid="catalog-grid"
              className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
            >
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetails={onSelectProduct}
                  onAddToCart={(p) => addToCart(p)}
                  isAdmin={user?.perfil === 'admin'}
                  onEdit={() => navigate('admin')}
                  onDelete={(p) => deleteProduct(p.id)}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <nav
              aria-label="Paginação do catálogo"
              className="flex items-center justify-center gap-2 pt-4"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label="Página anterior"
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD3DB] bg-white px-3 py-2 text-xs font-bold text-[#0E1B2B] hover:bg-[#F6F8FA] disabled:opacity-45"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                <span>Anterior</span>
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  aria-current={num === safePage ? 'page' : undefined}
                  onClick={() => {
                    setPage(num);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`h-9 min-w-[36px] rounded-lg px-2.5 text-xs font-bold tabular-nums transition-colors ${
                    num === safePage
                      ? 'bg-[#0E1B2B] text-white'
                      : 'border border-[#CBD3DB] bg-white text-[#0E1B2B] hover:bg-[#F6F8FA]'
                  }`}
                >
                  {num}
                </button>
              ))}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => {
                  setPage((p) => Math.min(totalPages, p + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                aria-label="Página seguinte"
                className="inline-flex items-center gap-1 rounded-lg border border-[#CBD3DB] bg-white px-3 py-2 text-xs font-bold text-[#0E1B2B] hover:bg-[#F6F8FA] disabled:opacity-45"
              >
                <span>Seguinte</span>
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
