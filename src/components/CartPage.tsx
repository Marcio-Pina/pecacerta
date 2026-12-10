import { useMemo, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import {
  PROMO_CODES,
  calculateOrderSummary,
  centsToEuros,
  formatEuros,
  productOptionsOf,
} from '../utils/storeLogic';

export function CartPage() {
  const { products, cart, updateQty, updateChoice, removeItem, navigate, promoCode, setPromoCode } =
    useStore();
  const { showToast } = useToast();
  const [promoInput, setPromoInput] = useState(promoCode);

  const summary = useMemo(
    () => calculateOrderSummary(cart, products, 'standard', promoCode),
    [cart, products, promoCode]
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoCode('');
      return;
    }
    if (PROMO_CODES[code]) {
      setPromoCode(code);
      showToast('success', `Código ${code} aplicado (${PROMO_CODES[code].label}).`, 'Desconto aplicado');
    } else {
      showToast('warning', 'Código promocional inválido ou expirado.', 'Código inválido');
    }
  };

  if (cart.length === 0) {
    return (
      <section
        data-testid="empty-cart"
        className="mx-auto max-w-xl rounded-2xl border border-[#CBD3DB] bg-white px-6 py-14 text-center shadow-[0_6px_22px_rgba(14,27,43,0.06)]"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E6EAED] text-[#0E1B2B]">
          <ShoppingBag className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-extrabold text-[#0E1B2B]">
          O seu carrinho está vazio
        </h1>
        <p className="mt-2 text-sm text-[#4F5F73]">
          Ainda não adicionou componentes automóveis ou informáticos à sua seleção. Explore o
          catálogo para encontrar as peças certas.
        </p>
        <button
          type="button"
          onClick={() => navigate('catalogo')}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#1A73E9] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1560C4]"
        >
          <span>Continuar a comprar</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#CBD3DB] pb-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0E1B2B] sm:text-3xl">
            Carrinho de Compras
          </h1>
          <p className="mt-1 text-sm text-[#4F5F73]">
            Reveja as peças selecionadas, ajuste quantidades e avance para a finalização.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('catalogo')}
          className="text-sm font-bold text-[#1A73E9] hover:text-[#1560C4]"
        >
          Continuar a comprar
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr] lg:items-start">
        {/* Left Column — Selected Products */}
        <section aria-label="Produtos selecionados" className="space-y-4">
          {cart.map((item) => {
            const product = products.find((p) => p.id === item.id);
            if (!product) return null;
            const options = productOptionsOf(product);
            const itemSubtotalCents = Math.round(product.preco * 100) * item.quantidade;

            return (
              <article
                key={item.key}
                data-testid={`cart-item-${product.id}`}
                className="flex flex-col gap-4 rounded-2xl border border-[#CBD3DB] bg-white p-4 shadow-[0_4px_16px_rgba(14,27,43,0.05)] sm:flex-row sm:items-start sm:p-5"
              >
                {/* Product image */}
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl border border-[#E6EAED] bg-white p-2">
                  <img
                    src={product.imagem}
                    alt={product.nome}
                    referrerPolicy="no-referrer"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>

                {/* Product info & option selectors */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#1560C4]">{product.marca}</span>
                      <h2 className="font-display text-base font-extrabold text-[#0E1B2B]">
                        {product.nome}
                      </h2>
                    </div>
                    <strong className="text-base font-extrabold text-[#0E1B2B] tabular-nums">
                      {centsToEuros(itemSubtotalCents)}
                    </strong>
                  </div>

                  <p className="mt-1 text-xs leading-relaxed text-[#4F5F73] line-clamp-2">
                    {product.descricao}
                  </p>

                  <p className="mt-2 text-xs font-semibold text-[#4F5F73] tabular-nums">
                    Preço unitário: <span className="text-[#0E1B2B]">{formatEuros(product.preco)}</span> ·{' '}
                    <span>{product.stock} em stock</span>
                  </p>

                  {options.length > 0 && (
                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      {options.map((op) => (
                        <label key={op.nome} className="block text-xs font-semibold text-[#4F5F73]">
                          {op.nome}
                          <select
                            aria-label={`${op.nome} de ${product.nome}`}
                            value={item.escolhas[op.nome] ?? op.valores[0] ?? ''}
                            onChange={(e) => updateChoice(item.key, op.nome, e.target.value)}
                            className="mt-1 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-2.5 py-1.5 text-xs font-medium text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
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
                  )}

                  {/* Stepper & Remove */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6EAED] pt-3">
                    <div className="inline-flex items-center rounded-lg border border-[#CBD3DB] bg-[#F6F8FA]">
                      <button
                        type="button"
                        aria-label={`Diminuir quantidade de ${product.nome}`}
                        onClick={() => updateQty(item.key, item.quantidade - 1)}
                        disabled={item.quantidade <= 1}
                        className="flex h-8 w-8 items-center justify-center rounded-l-lg text-[#0E1B2B] transition-colors hover:bg-[#E6EAED] disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span
                        data-testid={`cart-qty-${product.id}`}
                        className="w-9 text-center text-sm font-bold text-[#0E1B2B] tabular-nums"
                      >
                        {item.quantidade}
                      </span>
                      <button
                        type="button"
                        aria-label={`Aumentar quantidade de ${product.nome}`}
                        onClick={() => updateQty(item.key, item.quantidade + 1)}
                        className="flex h-8 w-8 items-center justify-center rounded-r-lg text-[#0E1B2B] transition-colors hover:bg-[#E6EAED]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold text-[#C93A4D] transition-colors hover:bg-[#C93A4D]/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remover</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Right Column — Sticky Order Summary */}
        <aside
          aria-label="Resumo da encomenda"
          className="rounded-2xl border border-[#CBD3DB] bg-white p-5 shadow-[0_6px_22px_rgba(14,27,43,0.08)] sm:p-6 lg:sticky lg:top-28"
        >
          <h2 className="font-display text-lg font-extrabold text-[#0E1B2B]">
            Resumo da encomenda
          </h2>

          {/* Promo code */}
          <form onSubmit={handleApplyPromo} className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Tag
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#4F5F73]"
                aria-hidden="true"
              />
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="Código (ex.: PECACERTA10)"
                aria-label="Código promocional"
                className="w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] py-2 pr-3 pl-9 text-xs font-semibold uppercase text-[#0E1B2B] placeholder-[#8A97A6] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg border border-[#CBD3DB] bg-white px-3.5 py-2 text-xs font-bold text-[#0E1B2B] hover:bg-[#F6F8FA]"
            >
              Aplicar
            </button>
          </form>

          <dl className="mt-5 space-y-2.5 border-t border-[#E6EAED] pt-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[#4F5F73]">Subtotal dos produtos</dt>
              <dd data-testid="cart-subtotal" className="font-semibold text-[#0E1B2B] tabular-nums">
                {centsToEuros(summary.subtotalCents)}
              </dd>
            </div>

            {summary.discountCents > 0 && (
              <div className="flex justify-between gap-4 text-[#0F7A55]">
                <dt>Desconto ({summary.promoApplied})</dt>
                <dd className="font-semibold tabular-nums">
                  -{centsToEuros(summary.discountCents)}
                </dd>
              </div>
            )}

            <div className="flex justify-between gap-4">
              <dt className="text-[#4F5F73]">Custos de envio (Standard)</dt>
              <dd className="font-semibold text-[#0E1B2B] tabular-nums">
                {summary.shippingCents === 0 ? (
                  <span className="text-[#0F7A55]">Grátis</span>
                ) : (
                  centsToEuros(summary.shippingCents)
                )}
              </dd>
            </div>

            <div className="flex justify-between gap-4 text-xs text-[#4F5F73]">
              <dt>IVA incluído (23%)</dt>
              <dd className="tabular-nums">{centsToEuros(summary.ivaIncludedCents)}</dd>
            </div>

            <div className="flex justify-between gap-4 border-t border-[#CBD3DB] pt-3 text-base">
              <dt className="font-extrabold text-[#0E1B2B]">Total da encomenda</dt>
              <dd
                data-testid="cart-total"
                className="font-display text-xl font-extrabold text-[#0E1B2B] tabular-nums"
              >
                {centsToEuros(summary.totalCents)}
              </dd>
            </div>
          </dl>

          {!summary.freeShippingApplied && summary.subtotalCents > 0 && (
            <p className="mt-3 text-xs text-[#4F5F73]">
              Faltam{' '}
              <strong className="text-[#0E1B2B] tabular-nums">
                {centsToEuros(Math.max(0, 10000 - (summary.subtotalCents - summary.discountCents)))}
              </strong>{' '}
              para obter envio standard gratuito.
            </p>
          )}

          <button
            type="button"
            onClick={() => navigate('checkout')}
            data-testid="checkout-cta"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2AC38B] px-5 py-3.5 text-sm font-extrabold text-[#0E1B2B] transition-colors hover:bg-[#22A875]"
          >
            <span>Finalizar Compra</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </aside>
      </div>
    </div>
  );
}
