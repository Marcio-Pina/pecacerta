import { useEffect, useState } from 'react';
import { Minus, PackageCheck, PackageX, Plus, ShoppingCart, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Product } from '../types/store';
import {
  CATEGORY_LABELS,
  defaultChoicesForProduct,
  formatEuros,
  productOptionsOf,
} from '../utils/storeLogic';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const { addToCart } = useStore();
  const [quantity, setQuantity] = useState(1);
  const [choices, setChoices] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product) {
      setQuantity(1);
      setChoices(defaultChoicesForProduct(product));
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const options = productOptionsOf(product);
  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    const ok = addToCart(product, quantity, choices);
    if (ok) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E1B2B]/60 p-4 backdrop-blur-[3px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-5 shadow-[0_30px_80px_rgba(14,27,43,0.35)] sm:p-7"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes"
          className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#E6EAED] text-[#0E1B2B] transition-colors hover:bg-[#0E1B2B] hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex aspect-[4/3] items-center justify-center rounded-xl border border-[#CBD3DB] bg-white p-4">
            <img
              src={product.imagem}
              alt={product.nome}
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain"
            />
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1560C4]">
              <span>{CATEGORY_LABELS[product.categoria]}</span>
              <span aria-hidden="true" className="text-[#CBD3DB]">·</span>
              <span className="text-[#4F5F73]">{product.marca}</span>
            </div>

            <h2
              id="detail-modal-title"
              className="mt-2 font-display text-2xl font-extrabold leading-tight text-[#0E1B2B]"
            >
              {product.nome}
            </h2>

            <div className="mt-3 flex items-center gap-4">
              <strong className="text-3xl font-extrabold text-[#0E1B2B] tabular-nums">
                {formatEuros(product.preco)}
              </strong>
              <span
                className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                  outOfStock ? 'text-[#C93A4D]' : 'text-[#0F7A55]'
                }`}
              >
                {outOfStock ? (
                  <>
                    <PackageX className="h-4 w-4" aria-hidden="true" />
                    <span>Sem stock disponível</span>
                  </>
                ) : (
                  <>
                    <PackageCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{product.stock} unidades em stock</span>
                  </>
                )}
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#4F5F73]">
              {product.descricao || 'Componente certificado com garantia oficial e expedição rápida.'}
            </p>

            <p className="mt-2 text-xs text-[#4F5F73]">IVA incluído à taxa legal em vigor (23%).</p>

            {options.length > 0 && (
              <div className="mt-5 space-y-3 border-t border-[#E6EAED] pt-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#0E1B2B]">
                  Configuração da peça
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {options.map((op) => (
                    <label key={op.nome} className="block text-xs font-semibold text-[#4F5F73]">
                      {op.nome} {op.unidade ? `(${op.unidade})` : ''}
                      <select
                        value={choices[op.nome] ?? op.valores[0] ?? ''}
                        onChange={(e) =>
                          setChoices((prev) => ({ ...prev, [op.nome]: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-2 text-sm font-medium text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
                      >
                        {op.valores.map((val) => (
                          <option key={val} value={val}>
                            {op.unidade ? `${val} ${op.unidade}` : val}
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-auto pt-6 flex flex-wrap items-center gap-3">
              {!outOfStock && (
                <div className="inline-flex items-center rounded-lg border border-[#CBD3DB] bg-[#F6F8FA]">
                  <button
                    type="button"
                    aria-label="Diminuir quantidade"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-10 w-10 items-center justify-center text-[#0E1B2B] hover:bg-[#E6EAED] rounded-l-lg"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span className="w-10 text-center text-sm font-bold text-[#0E1B2B] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Aumentar quantidade"
                    onClick={() => setQuantity((q) => Math.min(product.stock, 100, q + 1))}
                    className="flex h-10 w-10 items-center justify-center text-[#0E1B2B] hover:bg-[#E6EAED] rounded-r-lg"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-colors ${
                  outOfStock
                    ? 'cursor-not-allowed bg-[#E6EAED] text-[#4F5F73]'
                    : 'bg-[#2AC38B] text-[#0E1B2B] hover:bg-[#22A875]'
                }`}
              >
                <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                <span>{outOfStock ? 'Produto esgotado' : 'Adicionar ao carrinho'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
