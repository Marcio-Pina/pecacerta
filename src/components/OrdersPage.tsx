import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import type { Order } from '../types/store';
import { DELIVERY_METHOD_INFO, PAYMENT_METHOD_INFO, formatEuros } from '../utils/storeLogic';

function formatCountdown(order: Order, now: number): string {
  if (order.estado === 'entregue') return 'Entregue';
  if (order.estado === 'cancelada') return 'Cancelada';
  const target = new Date(order.entrega_prevista).getTime();
  const diff = target - now;
  if (Number.isNaN(diff) || diff <= 0) {
    return 'Prazo previsto atingido · entrega em curso';
  }
  const mins = Math.floor(diff / 60000);
  const days = Math.floor(mins / 1440);
  const hours = Math.floor((mins / 60) % 24);
  return `Chega em ${days}d ${hours}h ${mins % 60}m (estimativa)`;
}

export function OrdersPage() {
  const { user, orders, navigate, payOrder, updateOrderStatus } = useStore();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  if (!user) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-[#CBD3DB] bg-white p-8 text-center shadow-sm">
        <h1 className="font-display text-xl font-extrabold text-[#0E1B2B]">
          Inicie sessão para ver encomendas
        </h1>
        <p className="mt-2 text-sm text-[#4F5F73]">
          Aceda à sua conta Peça Certa para acompanhar o estado das suas compras.
        </p>
        <button
          type="button"
          onClick={() => navigate('conta')}
          className="mt-5 rounded-xl bg-[#1A73E9] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1560C4]"
        >
          Entrar / Registar
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#CBD3DB] pb-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0E1B2B] sm:text-3xl">
            {user.perfil === 'admin' ? 'Todas as encomendas' : 'As minhas encomendas'}
          </h1>
          <p className="mt-1 text-sm text-[#4F5F73]">
            Pagamentos em modo de demonstração — nenhum valor financeiro real é cobrado.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('catalogo')}
          className="text-sm font-bold text-[#1A73E9] hover:text-[#1560C4]"
        >
          Explorar catálogo
        </button>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#CBD3DB] bg-white px-6 py-12 text-center">
          <Package className="mx-auto h-10 w-10 text-[#4F5F73]" aria-hidden="true" />
          <p className="mt-3 font-display text-lg font-bold text-[#0E1B2B]">
            Ainda não tem encomendas registadas
          </p>
          <button
            type="button"
            onClick={() => navigate('catalogo')}
            className="mt-4 rounded-xl bg-[#1A73E9] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1560C4]"
          >
            Ver produtos
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-[#CBD3DB] bg-white p-5 shadow-[0_4px_16px_rgba(14,27,43,0.05)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6EAED] pb-3">
                <div>
                  <span className="font-mono-num text-sm font-extrabold text-[#0E1B2B]">
                    {order.referencia}
                  </span>
                  <span className="mx-2 text-[#CBD3DB]">·</span>
                  <span className="text-xs font-semibold text-[#4F5F73]">
                    {new Date(order.criada_em).toLocaleDateString('pt-PT')}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#1560C4]">
                    Estado: {order.estado}
                  </span>
                  <strong className="text-base font-extrabold text-[#0E1B2B] tabular-nums">
                    {formatEuros(order.total)}
                  </strong>
                </div>
              </div>

              <div className="mt-3 grid gap-4 md:grid-cols-[1.4fr_1fr]">
                <div className="space-y-2">
                  {order.itens.map((item, idx) => (
                    <div key={idx} className="text-sm text-[#0E1B2B]">
                      <span className="font-semibold">
                        {item.quantidade} × {item.peca_nome}
                      </span>{' '}
                      <span className="text-[#4F5F73] tabular-nums">
                        ({formatEuros(item.subtotal)})
                      </span>
                      {item.configuracao.length > 0 && (
                        <p className="text-xs text-[#1560C4]">
                          {item.configuracao
                            .map((c) => `${c.nome}: ${c.valor}${c.unidade ? ' ' + c.unidade : ''}`)
                            .join(' · ')}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="space-y-1 text-xs text-[#4F5F73]">
                  <p>
                    <strong className="text-[#0E1B2B]">{order.cliente_nome}</strong> · Tel.{' '}
                    {order.telemovel}
                  </p>
                  <p>
                    {order.morada}, {order.codigo_postal} {order.localidade} ({order.pais})
                  </p>
                  <p>
                    {DELIVERY_METHOD_INFO[order.metodo_entrega].label} ·{' '}
                    {PAYMENT_METHOD_INFO[order.metodo_pagamento].label}
                  </p>
                  <p className="font-semibold text-[#1560C4]">{formatCountdown(order, now)}</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E6EAED] pt-3">
                {order.estado === 'pendente' && order.metodo_pagamento !== 'cobranca' && (
                  <button
                    type="button"
                    onClick={() => payOrder(order.id)}
                    className="rounded-lg bg-[#1A73E9] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1560C4]"
                  >
                    Confirmar pagamento (simulação)
                  </button>
                )}

                {user.perfil === 'admin' &&
                  order.estado !== 'entregue' &&
                  order.estado !== 'cancelada' && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'enviada')}
                        className="rounded-lg border border-[#CBD3DB] bg-white px-3 py-1.5 text-xs font-bold text-[#0E1B2B] hover:bg-[#F6F8FA]"
                      >
                        Marcar enviada
                      </button>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'entregue')}
                        className="rounded-lg bg-[#2AC38B] px-3 py-1.5 text-xs font-bold text-[#0E1B2B] hover:bg-[#22A875]"
                      >
                        Marcar entregue
                      </button>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, 'cancelada')}
                        className="rounded-lg bg-[#C93A4D]/10 px-3 py-1.5 text-xs font-bold text-[#C93A4D] hover:bg-[#C93A4D] hover:text-white"
                      >
                        Cancelar encomenda
                      </button>
                    </>
                  )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
