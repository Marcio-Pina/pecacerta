import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, ShieldCheck, ShoppingCart, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import { CATEGORY_LABELS, formatEuros } from '../utils/storeLogic';
import { ProductCard } from './ProductCard';

interface HomePageProps {
  onSelectProduct: (product: Product) => void;
}

export function HomePage({ onSelectProduct }: HomePageProps) {
  const { products, navigate, addToCart, user, deleteProduct } = useStore();
  const [slideIndex, setSlideIndex] = useState(0);

  const featuredSlides = useMemo(() => {
    const explicit = products.filter((p) => p.destaque && p.stock > 0);
    return (explicit.length >= 3 ? explicit : products).slice(0, 5);
  }, [products]);

  const featuredGrid = useMemo(() => {
    return products.filter((p) => p.destaque).slice(0, 3);
  }, [products]);

  const catalogPreview = useMemo(() => {
    const featuredIds = new Set(featuredGrid.map((p) => p.id));
    return products.filter((p) => !featuredIds.has(p.id)).slice(0, 6);
  }, [featuredGrid, products]);

  useEffect(() => {
    if (featuredSlides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % featuredSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [featuredSlides.length]);

  const activeSlide = featuredSlides[slideIndex % Math.max(1, featuredSlides.length)];

  const handleDelete = (p: Product) => {
    deleteProduct(p.id);
  };

  return (
    <div className="space-y-10">
      {/* 1. Banner / Slider de Produtos em Destaque */}
      {activeSlide && (
        <section
          aria-roledescription="carrossel"
          aria-label="Produtos em destaque"
          className="relative overflow-hidden rounded-2xl bg-[#0E1B2B] text-white shadow-[0_16px_38px_rgba(14,27,43,0.18)]"
        >
          {/* Decorative geometric accents preserving Peça Certa identity */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-10 h-52 w-52 rotate-12 rounded-3xl bg-[#1A73E9] opacity-25"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 left-1/3 h-36 w-36 -rotate-12 rounded-3xl bg-[#2AC38B] opacity-20"
          />

          <div className="relative z-10 grid items-center gap-6 px-5 pt-7 pb-4 sm:px-14 sm:pt-10 sm:pb-6 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="min-w-0">
              <span className="inline-block text-xs font-bold tracking-wider uppercase text-[#2AC38B]">
                Em destaque
              </span>

              <h1 className="mt-2 font-display text-2xl font-extrabold leading-tight text-white sm:text-4xl text-balance">
                {activeSlide.nome}
              </h1>

              <p className="mt-2 text-sm text-[#B7C4D4]">
                {CATEGORY_LABELS[activeSlide.categoria]} · {activeSlide.marca}
              </p>

              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#CBD3DB] line-clamp-2">
                {activeSlide.descricao}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3 sm:gap-4">
                <strong className="text-3xl font-extrabold text-[#2AC38B] tabular-nums">
                  {formatEuros(activeSlide.preco)}
                </strong>
                {activeSlide.stock > 0 ? (
                  <button
                    type="button"
                    onClick={() => addToCart(activeSlide)}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2AC38B] px-5 py-2.5 text-sm font-bold text-[#0E1B2B] transition-colors hover:bg-[#22A875]"
                  >
                    <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                    <span>Adicionar ao carrinho</span>
                  </button>
                ) : (
                  <span className="text-sm font-semibold text-[#CBD3DB]">Temporariamente esgotado</span>
                )}
                <button
                  type="button"
                  onClick={() => onSelectProduct(activeSlide)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                >
                  <span>Ver detalhes</span>
                </button>
              </div>
            </div>

            <div className="flex h-52 items-center justify-center overflow-hidden rounded-2xl bg-white p-4 shadow-[0_16px_40px_rgba(0,0,0,0.32)] sm:h-72">
              <img
                src={activeSlide.imagem}
                alt={activeSlide.nome}
                referrerPolicy="no-referrer"
                className="max-h-full max-w-full object-contain"
              />
            </div>
          </div>

          {featuredSlides.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Produto anterior"
                onClick={() =>
                  setSlideIndex(
                    (prev) => (prev - 1 + featuredSlides.length) % featuredSlides.length
                  )
                }
                className="hidden sm:flex absolute top-1/2 left-3 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white hover:text-[#0E1B2B]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Produto seguinte"
                onClick={() => setSlideIndex((prev) => (prev + 1) % featuredSlides.length)}
                className="hidden sm:flex absolute top-1/2 right-3 z-20 h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white hover:text-[#0E1B2B]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="relative z-20 flex items-center justify-center gap-3 pb-4">
                <button
                  type="button"
                  aria-label="Slide anterior"
                  onClick={() =>
                    setSlideIndex(
                      (prev) => (prev - 1 + featuredSlides.length) % featuredSlides.length
                    )
                  }
                  className="flex sm:hidden h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <div className="flex items-center gap-2">
                  {featuredSlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      aria-label={`Destaque ${idx + 1}`}
                      onClick={() => setSlideIndex(idx)}
                      className={`h-2.5 rounded-full transition-all ${
                        idx === slideIndex % featuredSlides.length
                          ? 'w-7 bg-[#2AC38B]'
                          : 'w-2.5 bg-white/40 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Slide seguinte"
                  onClick={() => setSlideIndex((prev) => (prev + 1) % featuredSlides.length)}
                  className="flex sm:hidden h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {/* Storefront Trust Strip */}
      <section aria-label="Garantias Peça Certa" className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-3.5 rounded-xl border border-[#CBD3DB] bg-white p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#1A73E9]/10 text-[#1560C4]">
            <Truck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0E1B2B]">Envio gratuito acima de 100 €</p>
            <p className="text-xs text-[#4F5F73]">Entrega standard em 2 a 3 dias úteis</p>
          </div>
        </div>
        <div className="flex items-center gap-3.5 rounded-xl border border-[#CBD3DB] bg-white p-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#2AC38B]/15 text-[#0F7A55]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0E1B2B]">Componentes certificados</p>
            <p className="text-xs text-[#4F5F73]">Garantia técnica para automóvel e informática</p>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#CBD3DB] bg-white p-4">
          <div>
            <p className="text-sm font-bold text-[#0E1B2B]">Explorar catálogo completo</p>
            <p className="text-xs text-[#4F5F73]">{products.length} referências disponíveis</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('catalogo', { categoria: '', search: '' })}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#0E1B2B] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1A73E9]"
          >
            <span>Catálogo</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* 2. Secção de Produtos em Destaque */}
      <section aria-labelledby="heading-featured">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="heading-featured" className="font-display text-2xl font-extrabold text-[#0E1B2B]">
            Produtos em destaque
          </h2>
          <span className="text-sm font-semibold text-[#4F5F73]">
            Seleção recomendada Peça Certa
          </span>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredGrid.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetails={onSelectProduct}
              onAddToCart={(p) => addToCart(p)}
              isAdmin={user?.perfil === 'admin'}
              onEdit={() => navigate('admin')}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </section>

      {/* 3. Alguns produtos do catálogo apresentados por baixo + Botão Ver todo o catálogo */}
      <section aria-labelledby="heading-catalog-preview">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="heading-catalog-preview"
              className="font-display text-2xl font-extrabold text-[#0E1B2B]"
            >
              Catálogo da loja
            </h2>
            <p className="text-sm text-[#4F5F73]">
              Amostra de componentes disponíveis para entrega imediata.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('catalogo', { categoria: '', search: '' })}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1A73E9] px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#1560C4]"
          >
            <span>Ver todo o catálogo</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {catalogPreview.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetails={onSelectProduct}
              onAddToCart={(p) => addToCart(p)}
              isAdmin={user?.perfil === 'admin'}
              onEdit={() => navigate('admin')}
              onDelete={handleDelete}
            />
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => navigate('catalogo', { categoria: '', search: '' })}
            className="inline-flex items-center gap-2 rounded-xl border border-[#0E1B2B] bg-white px-6 py-3 text-sm font-bold text-[#0E1B2B] transition-colors hover:bg-[#0E1B2B] hover:text-white"
          >
            <span>Ver todo o catálogo ({products.length} produtos)</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
