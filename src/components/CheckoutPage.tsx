import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, Lock, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import type { CheckoutFormData, DeliveryMethod, Order, PaymentMethod } from '../types/store';
import {
  DELIVERY_METHOD_INFO,
  PAYMENT_METHOD_INFO,
  calculateOrderSummary,
  centsToEuros,
  formatEuros,
  productOptionsOf,
  validateCheckoutForm,
} from '../utils/storeLogic';

export function CheckoutPage() {
  const { user, cart, products, navigate, submitOrder, promoCode } = useStore();
  const { showToast } = useToast();

  const [form, setForm] = useState<CheckoutFormData>({
    nomeCompleto: user?.nome ?? '',
    email: user?.email ?? '',
    telemovel: '',
    morada: '',
    codigoPostal: '',
    localidade: '',
    pais: 'Portugal',
    metodoEntrega: 'standard',
    metodoPagamento: 'mbway',
    observacoes: '',
    codigoPromocional: promoCode,
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormData, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        nomeCompleto: prev.nomeCompleto || user.nome,
        email: prev.email || user.email,
      }));
    }
  }, [user]);

  const summary = useMemo(
    () =>
      calculateOrderSummary(
        cart,
        products,
        form.metodoEntrega,
        form.codigoPromocional ?? ''
      ),
    [cart, products, form.metodoEntrega, form.codigoPromocional]
  );

  const updateField = <K extends keyof CheckoutFormData>(key: K, value: CheckoutFormData[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      // Auto-select Ilhas shipping if Portuguese postal code starts with 9
      if (
        key === 'codigoPostal' &&
        typeof value === 'string' &&
        value.startsWith('9') &&
        prev.pais.toLowerCase() === 'portugal' &&
        prev.metodoEntrega === 'standard'
      ) {
        next.metodoEntrega = 'ilhas';
      }
      return next;
    });
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  if (confirmedOrder) {
    return (
      <section
        data-testid="order-confirmation"
        className="mx-auto max-w-3xl rounded-2xl border border-[#CBD3DB] bg-white p-6 shadow-[0_12px_32px_rgba(14,27,43,0.08)] sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#2AC38B]/20 text-[#0F7A55]">
            <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-[#0E1B2B] sm:text-3xl">
            Encomenda confirmada com sucesso
          </h1>
          <p className="mt-2 text-sm text-[#4F5F73]">
            Referência da encomenda:{' '}
            <strong
              data-testid="order-reference"
              className="font-mono-num text-base font-bold text-[#0E1B2B]"
            >
              {confirmedOrder.referencia}
            </strong>
          </p>
          <p className="mt-1 text-xs text-[#4F5F73]">
            Registo efetuado em modo de demonstração — não foi processada qualquer cobrança real.
          </p>
        </div>

        <div className="mt-8 grid gap-6 border-t border-[#E6EAED] pt-6 sm:grid-cols-2">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#4F5F73]">
              Dados de entrega
            </h2>
            <p className="mt-2 text-sm font-bold text-[#0E1B2B]">{confirmedOrder.cliente_nome}</p>
            <p className="text-sm text-[#4F5F73]">{confirmedOrder.cliente_email}</p>
            <p className="text-sm text-[#4F5F73]">Tel. {confirmedOrder.telemovel}</p>
            <p className="mt-1 text-sm text-[#4F5F73]">
              {confirmedOrder.morada}, {confirmedOrder.codigo_postal} {confirmedOrder.localidade},{' '}
              {confirmedOrder.pais}
            </p>
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#4F5F73]">
              Entrega e pagamento
            </h2>
            <p className="mt-2 text-sm text-[#0E1B2B]">
              <strong>Entrega:</strong> {DELIVERY_METHOD_INFO[confirmedOrder.metodo_entrega].label}
            </p>
            <p className="mt-1 text-sm text-[#0E1B2B]">
              <strong>Pagamento:</strong>{' '}
              {PAYMENT_METHOD_INFO[confirmedOrder.metodo_pagamento].label}
            </p>
            {confirmedOrder.observacoes && (
              <p className="mt-1 text-sm text-[#4F5F73]">
                <strong>Observações:</strong> {confirmedOrder.observacoes}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-[#E6EAED] bg-[#F6F8FA] p-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#4F5F73]">
            Resumo dos artigos
          </h2>
          <div className="mt-3 divide-y divide-[#E6EAED]">
            {confirmedOrder.itens.map((item, idx) => (
              <div key={idx} className="flex items-start justify-between gap-4 py-2.5 text-sm">
                <div>
                  <p className="font-semibold text-[#0E1B2B]">
                    {item.quantidade} × {item.peca_nome}
                  </p>
                  {item.configuracao.length > 0 && (
                    <p className="text-xs text-[#1560C4]">
                      {item.configuracao
                        .map((c) => `${c.nome}: ${c.valor}${c.unidade ? ' ' + c.unidade : ''}`)
                        .join(' · ')}
                    </p>
                  )}
                </div>
                <strong className="text-[#0E1B2B] tabular-nums">{formatEuros(item.subtotal)}</strong>
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-1.5 border-t border-[#CBD3DB] pt-3 text-sm">
            <div className="flex justify-between text-[#4F5F73]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatEuros(confirmedOrder.subtotal)}</span>
            </div>
            {confirmedOrder.desconto > 0 && (
              <div className="flex justify-between text-[#0F7A55]">
                <span>Desconto</span>
                <span className="tabular-nums">-{formatEuros(confirmedOrder.desconto)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#4F5F73]">
              <span>Envio</span>
              <span className="tabular-nums">
                {confirmedOrder.envio === 0 ? 'Grátis' : formatEuros(confirmedOrder.envio)}
              </span>
            </div>
            <div className="flex justify-between text-xs text-[#4F5F73]">
              <span>IVA incluído (23%)</span>
              <span className="tabular-nums">{formatEuros(confirmedOrder.iva)}</span>
            </div>
            <div className="flex justify-between border-t border-[#CBD3DB] pt-2 text-base font-extrabold text-[#0E1B2B]">
              <span>Total</span>
              <span className="tabular-nums">{formatEuros(confirmedOrder.total)}</span>
            </div>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {user && (
            <button
              type="button"
              onClick={() => navigate('encomendas')}
              className="rounded-xl bg-[#0E1B2B] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1A73E9]"
            >
              Ver as minhas encomendas
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('catalogo')}
            className="rounded-xl bg-[#2AC38B] px-5 py-2.5 text-sm font-bold text-[#0E1B2B] hover:bg-[#22A875]"
          >
            Continuar a comprar
          </button>
        </div>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="mx-auto max-w-lg rounded-2xl border border-[#CBD3DB] bg-white p-8 text-center shadow-sm">
        <h1 className="font-display text-xl font-extrabold text-[#0E1B2B]">
          Sem artigos para finalizar
        </h1>
        <p className="mt-2 text-sm text-[#4F5F73]">
          Adicione produtos ao carrinho antes de prosseguir para o checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('catalogo')}
          className="mt-5 rounded-xl bg-[#1A73E9] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1560C4]"
        >
          Explorar catálogo
        </button>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateCheckoutForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast(
        'warning',
        'Por favor verifique os campos assinalados antes de confirmar.',
        'Campos obrigatórios'
      );
      return;
    }

    setSubmitting(true);
    const created = await submitOrder(form);
    setSubmitting(false);
    if (created) {
      setConfirmedOrder(created);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const inputClass = (hasError?: string) =>
    `mt-1.5 w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#0E1B2B] focus:bg-white focus:outline-none ${
      hasError
        ? 'border-[#C93A4D] bg-[#FDE8EA]/40 focus:border-[#C93A4D]'
        : 'border-[#CBD3DB] bg-[#F6F8FA] focus:border-[#1A73E9]'
    }`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#CBD3DB] pb-4">
        <div>
          <button
            type="button"
            onClick={() => navigate('carrinho')}
            className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold text-[#1A73E9] hover:text-[#1560C4]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Voltar ao carrinho</span>
          </button>
          <h1 className="font-display text-2xl font-extrabold text-[#0E1B2B] sm:text-3xl">
            Finalizar Compra
          </h1>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#4F5F73]">
          <Lock className="h-4 w-4 text-[#0F7A55]" aria-hidden="true" />
          <span>Checkout seguro Peça Certa</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <div className="space-y-6">
          {/* Dados do Cliente e Morada */}
          <section className="rounded-2xl border border-[#CBD3DB] bg-white p-5 shadow-sm sm:p-6">
            <h2 className="font-display text-lg font-extrabold text-[#0E1B2B]">
              1. Dados de contacto e morada de entrega
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#4F5F73]">
                  Nome completo *
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    value={form.nomeCompleto}
                    onChange={(e) => updateField('nomeCompleto', e.target.value)}
                    placeholder="Ex.: Maria João Ferreira"
                    className={inputClass(errors.nomeCompleto)}
                  />
                </label>
                {errors.nomeCompleto && (
                  <p className="mt-1 text-xs font-semibold text-[#C93A4D]">{errors.nomeCompleto}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4F5F73]">
                  Email *
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="nome@exemplo.pt"
                    className={inputClass(errors.email)}
                  />
                </label>
                {errors.email && (
                  <p className="mt-1 text-xs font-semibold text-[#C93A4D]">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4F5F73]">
                  Número de telemóvel *
                  <input
                    type="tel"
                    required
                    inputMode="numeric"
                    autoComplete="tel-national"
                    value={form.telemovel}
                    onChange={(e) => updateField('telemovel', e.target.value)}
                    placeholder="912345678"
                    className={inputClass(errors.telemovel)}
                  />
                </label>
                {errors.telemovel && (
                  <p className="mt-1 text-xs font-semibold text-[#C93A4D]">{errors.telemovel}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#4F5F73]">
                  Morada *
                  <input
                    type="text"
                    required
                    autoComplete="street-address"
                    value={form.morada}
                    onChange={(e) => updateField('morada', e.target.value)}
                    placeholder="Rua, n.º da porta, andar / fração"
                    className={inputClass(errors.morada)}
                  />
                </label>
                {errors.morada && (
                  <p className="mt-1 text-xs font-semibold text-[#C93A4D]">{errors.morada}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4F5F73]">
                  Código postal *
                  <input
                    type="text"
                    required
                    autoComplete="postal-code"
                    value={form.codigoPostal}
                    onChange={(e) => updateField('codigoPostal', e.target.value)}
                    placeholder="1000-001"
                    className={inputClass(errors.codigoPostal)}
                  />
                </label>
                {errors.codigoPostal && (
                  <p className="mt-1 text-xs font-semibold text-[#C93A4D]">{errors.codigoPostal}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#4F5F73]">
                  Localidade *
                  <input
                    type="text"
                    required
                    autoComplete="address-level2"
                    value={form.localidade}
                    onChange={(e) => updateField('localidade', e.target.value)}
                    placeholder="Lisboa"
                    className={inputClass(errors.localidade)}
                  />
                </label>
                {errors.localidade && (
                  <p className="mt-1 text-xs font-semibold text-[#C93A4D]">{errors.localidade}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#4F5F73]">
                  País *
                  <select
                    value={form.pais}
                    onChange={(e) => updateField('pais', e.target.value)}
                    className={inputClass(errors.pais)}
                  >
                    <option value="Portugal">Portugal</option>
                    <option value="Espanha">Espanha</option>
                  </select>
                </label>
                {errors.pais && (
                  <p className="mt-1 text-xs font-semibold text-[#C93A4D]">{errors.pais}</p>
                )}
              </div>
            </div>
          </section>

          {/* Método de Entrega */}
          <section className="rounded-2xl border border-[#CBD3DB] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-[#1A73E9]" aria-hidden="true" />
              <h2 className="font-display text-lg font-extrabold text-[#0E1B2B]">
                2. Método de entrega
              </h2>
            </div>

            <div className="mt-4 grid gap-3">
              {(Object.keys(DELIVERY_METHOD_INFO) as DeliveryMethod[]).map((methodKey) => {
                const info = DELIVERY_METHOD_INFO[methodKey];
                const selected = form.metodoEntrega === methodKey;
                const effectiveFree =
                  methodKey === 'loja' ||
                  (methodKey === 'standard' &&
                    summary.subtotalCents - summary.discountCents >= 10000);

                return (
                  <label
                    key={methodKey}
                    className={`flex cursor-pointer items-start justify-between gap-4 rounded-xl border p-4 transition-colors ${
                      selected
                        ? 'border-[#1A73E9] bg-[#1A73E9]/5'
                        : 'border-[#CBD3DB] hover:border-[#1A73E9]/60'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="metodoEntrega"
                        value={methodKey}
                        checked={selected}
                        onChange={() => updateField('metodoEntrega', methodKey)}
                        className="mt-1 accent-[#1A73E9]"
                      />
                      <div>
                        <span className="block text-sm font-bold text-[#0E1B2B]">{info.label}</span>
                        <span className="block text-xs text-[#4F5F73]">{info.description}</span>
                      </div>
                    </div>
                    <strong className="shrink-0 text-sm font-extrabold text-[#0E1B2B] tabular-nums">
                      {effectiveFree ? (
                        <span className="text-[#0F7A55]">Grátis</span>
                      ) : (
                        centsToEuros(info.priceCents)
                      )}
                    </strong>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Método de Pagamento & Observações */}
          <section className="rounded-2xl border border-[#CBD3DB] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-[#1A73E9]" aria-hidden="true" />
              <h2 className="font-display text-lg font-extrabold text-[#0E1B2B]">
                3. Método de pagamento
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#4F5F73]">
              A seleção serve apenas para registo da encomenda — não existe processamento financeiro
              real neste ambiente.
            </p>

            <div className="mt-4 grid gap-3">
              {(Object.keys(PAYMENT_METHOD_INFO) as PaymentMethod[]).map((payKey) => {
                const info = PAYMENT_METHOD_INFO[payKey];
                const selected = form.metodoPagamento === payKey;
                return (
                  <label
                    key={payKey}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                      selected
                        ? 'border-[#1A73E9] bg-[#1A73E9]/5'
                        : 'border-[#CBD3DB] hover:border-[#1A73E9]/60'
                    }`}
                  >
                    <input
                      type="radio"
                      name="metodoPagamento"
                      value={payKey}
                      checked={selected}
                      onChange={() => updateField('metodoPagamento', payKey)}
                      className="mt-1 accent-[#1A73E9]"
                    />
                    <div>
                      <span className="block text-sm font-bold text-[#0E1B2B]">{info.label}</span>
                      <span className="block text-xs text-[#4F5F73]">{info.description}</span>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="mt-5">
              <label className="block text-xs font-bold text-[#4F5F73]">
                Observações adicionais (opcional)
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.observacoes}
                  onChange={(e) => updateField('observacoes', e.target.value)}
                  placeholder="Instruções de entrega, horário preferencial, matrícula ou referência técnica..."
                  className="mt-1.5 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3.5 py-2.5 text-sm font-normal text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
                />
              </label>
            </div>
          </section>
        </div>

        {/* Right Sticky Final Order Summary */}
        <aside className="rounded-2xl border border-[#CBD3DB] bg-white p-5 shadow-[0_6px_22px_rgba(14,27,43,0.08)] sm:p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-lg font-extrabold text-[#0E1B2B]">
            Resumo final da encomenda
          </h2>

          <div className="mt-4 divide-y divide-[#E6EAED]">
            {cart.map((item) => {
              const product = products.find((p) => p.id === item.id);
              if (!product) return null;
              const ops = productOptionsOf(product);
              const cfg = ops
                .map((o) => `${o.nome}: ${item.escolhas[o.nome]}${o.unidade ? ' ' + o.unidade : ''}`)
                .join(' · ');
              return (
                <div key={item.key} className="flex items-start justify-between gap-3 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0E1B2B]">
                      {item.quantidade} × {product.nome}
                    </p>
                    {cfg && <p className="text-xs text-[#1560C4]">{cfg}</p>}
                  </div>
                  <strong className="shrink-0 text-[#0E1B2B] tabular-nums">
                    {centsToEuros(Math.round(product.preco * 100) * item.quantidade)}
                  </strong>
                </div>
              );
            })}
          </div>

          <dl className="mt-4 space-y-2 border-t border-[#E6EAED] pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#4F5F73]">Subtotal</dt>
              <dd className="font-semibold text-[#0E1B2B] tabular-nums">
                {centsToEuros(summary.subtotalCents)}
              </dd>
            </div>
            {summary.discountCents > 0 && (
              <div className="flex justify-between text-[#0F7A55]">
                <dt>Desconto ({summary.promoApplied})</dt>
                <dd className="font-semibold tabular-nums">
                  -{centsToEuros(summary.discountCents)}
                </dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#4F5F73]">Envio</dt>
              <dd className="font-semibold text-[#0E1B2B] tabular-nums">
                {summary.shippingCents === 0 ? (
                  <span className="text-[#0F7A55]">Grátis</span>
                ) : (
                  centsToEuros(summary.shippingCents)
                )}
              </dd>
            </div>
            <div className="flex justify-between text-xs text-[#4F5F73]">
              <dt>IVA incluído (23%)</dt>
              <dd className="tabular-nums">{centsToEuros(summary.ivaIncludedCents)}</dd>
            </div>
            <div className="flex justify-between border-t border-[#CBD3DB] pt-3 text-base">
              <dt className="font-extrabold text-[#0E1B2B]">Total a confirmar</dt>
              <dd className="font-display text-xl font-extrabold text-[#0E1B2B] tabular-nums">
                {centsToEuros(summary.totalCents)}
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting}
            data-testid="confirm-order-btn"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2AC38B] px-5 py-3.5 text-sm font-extrabold text-[#0E1B2B] transition-colors hover:bg-[#22A875] disabled:opacity-60"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'A registar encomenda...' : 'Confirmar Encomenda'}</span>
          </button>
        </aside>
      </form>
    </div>
  );
}
