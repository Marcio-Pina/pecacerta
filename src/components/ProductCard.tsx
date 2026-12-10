import { Eye, PackageCheck, PackageX, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../types/store';
import { CATEGORY_SHORT_LABELS, formatEuros, productOptionsOf } from '../utils/storeLogic';

interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
  onAddToCart: (product: Product) => void;
  isAdmin?: boolean;
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
}

export function ProductCard({
  product,
  onViewDetails,
  onAddToCart,
  isAdmin = false,
  onEdit,
  onDelete,
}: ProductCardProps) {
  const [imgError, setImgError] = useState(false);
  const options = productOptionsOf(product);
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 3;

  return (
    <article
      data-testid={`product-card-${product.id}`}
      className={`group flex flex-col overflow-hidden rounded-xl border bg-white transition-all duration-200 ${
        outOfStock
          ? 'border-[#CBD3DB] opacity-90'
          : 'border-[#CBD3DB] shadow-[0_6px_22px_rgba(14,27,43,0.06)] hover:-translate-y-1 hover:border-[#1A73E9] hover:shadow-[0_14px_32px_rgba(14,27,43,0.12)]'
      }`}
    >
      {/* Product Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E6EAED] bg-white p-3">
        {!imgError && product.imagem ? (
          <img
            src={product.imagem}
            alt={product.nome}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className={`h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 ${
              outOfStock ? 'grayscale opacity-60' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center rounded-lg bg-[#F6F8FA] text-[#4F5F73]">
            <PackageCheck className="h-8 w-8 mb-1 opacity-60" aria-hidden="true" />
            <span className="text-xs font-medium">{product.marca}</span>
          </div>
        )}

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#0E1B2B]/15 backdrop-blur-[1px]">
            <span className="rounded-lg bg-[#0E1B2B] px-3 py-1 text-xs font-bold tracking-wide text-white">
              Sem stock
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Clean unboxed metadata (Zero-Pill Discipline) */}
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1560C4]">
          <span>{CATEGORY_SHORT_LABELS[product.categoria]}</span>
          <span aria-hidden="true" className="text-[#CBD3DB]">·</span>
          <span className="text-[#4F5F73] truncate">{product.marca}</span>
        </div>

        <h3 className="mt-1.5 font-display text-base font-bold leading-snug text-[#0E1B2B] line-clamp-2">
          {product.nome}
        </h3>

        <p className="mt-1.5 text-sm leading-relaxed text-[#4F5F73] line-clamp-2">
          {product.descricao || 'Componente técnico certificado com garantia Peça Certa.'}
        </p>

        {options.length > 0 && (
          <p className="mt-2 text-xs font-semibold text-[#1560C4]">
            Configurável: {options.map((o) => o.nome).join(' · ')}
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-baseline justify-between gap-2">
            <strong className="text-xl font-extrabold text-[#0E1B2B] tabular-nums">
              {formatEuros(product.preco)}
            </strong>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                outOfStock
                  ? 'text-[#C93A4D]'
                  : lowStock
                  ? 'text-[#B45309]'
                  : 'text-[#0F7A55]'
              }`}
            >
              {outOfStock ? (
                <>
                  <PackageX className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Esgotado</span>
                </>
              ) : (
                <>
                  <PackageCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lowStock ? `Últimas ${product.stock} un.` : `Em stock (${product.stock})`}</span>
                </>
              )}
            </span>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[#CBD3DB] bg-white px-3 py-2 text-xs font-bold text-[#0E1B2B] transition-colors hover:border-[#0E1B2B] hover:bg-[#F6F8FA] whitespace-nowrap"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ver detalhes</span>
            </button>
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => onAddToCart(product)}
              className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                outOfStock
                  ? 'cursor-not-allowed bg-[#E6EAED] text-[#4F5F73]'
                  : 'bg-[#1A73E9] text-white hover:bg-[#1560C4]'
              }`}
            >
              <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{outOfStock ? 'Indisponível' : 'Adicionar'}</span>
            </button>
          </div>

          {isAdmin && (onEdit || onDelete) && (
            <div className="mt-2 flex gap-2 border-t border-[#E6EAED] pt-2">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(product)}
                  className="flex-1 rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-2.5 py-1.5 text-xs font-semibold text-[#0E1B2B] hover:bg-[#E6EAED]"
                >
                  Editar
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(product)}
                  className="flex-1 rounded-lg bg-[#C93A4D]/10 px-2.5 py-1.5 text-xs font-semibold text-[#C93A4D] hover:bg-[#C93A4D] hover:text-white transition-colors"
                >
                  Apagar
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
