import { useState } from 'react';
import { ArrowLeft, LogIn, UserPlus } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';

export function AuthPage() {
  const { login, register, hasUsers, navigate, user } = useStore();
  const { showToast } = useToast();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-[#CBD3DB] bg-white p-6 text-center shadow-[0_6px_22px_rgba(14,27,43,0.08)]">
        <h1 className="font-display text-xl font-extrabold text-[#0E1B2B]">
          Sessão iniciada como {user.nome}
        </h1>
        <p className="mt-2 text-sm text-[#4F5F73]">
          {user.email} · Perfil: <strong className="text-[#0E1B2B]">{user.perfil}</strong>
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('encomendas')}
            className="rounded-xl bg-[#1A73E9] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1560C4]"
          >
            As minhas encomendas
          </button>
          <button
            type="button"
            onClick={() => navigate('catalogo')}
            className="rounded-xl border border-[#CBD3DB] bg-white px-4 py-2.5 text-sm font-bold text-[#0E1B2B] hover:bg-[#F6F8FA]"
          >
            Ir para o catálogo
          </button>
        </div>
      </section>
    );
  }

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || password.length < 8) {
      showToast('warning', 'Preencha o email e uma password com pelo menos 8 caracteres.', 'Campos por preencher');
      return;
    }
    setSubmitting(true);
    await login(email, password);
    setSubmitting(false);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (nome.trim().length < 2 || !email.trim() || password.length < 8) {
      showToast(
        'warning',
        'Preencha todos os campos obrigatórios (password mínimo 8 caracteres).',
        'Campos por preencher'
      );
      return;
    }
    setSubmitting(true);
    const ok = await register(nome, email, password);
    setSubmitting(false);
    if (ok) {
      setPassword('');
      setTab('login');
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <button
        type="button"
        onClick={() => navigate('home')}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F5F73] hover:text-[#0E1B2B]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        <span>Voltar à loja</span>
      </button>

      <section className="rounded-2xl border border-[#CBD3DB] bg-white p-6 shadow-[0_6px_22px_rgba(14,27,43,0.08)] sm:p-8">
        <h1 className="font-display text-2xl font-extrabold text-[#0E1B2B]">
          {tab === 'login' ? 'Entrar na sua conta' : 'Criar conta Peça Certa'}
        </h1>
        <p className="mt-1 text-sm text-[#4F5F73]">
          {tab === 'login'
            ? 'Aceda ao seu histórico de encomendas e conclua compras rapidamente.'
            : !hasUsers
            ? 'A primeira conta registada na loja fica automaticamente com perfil de administrador.'
            : 'Registe-se para acompanhar as suas encomendas e guardar o seu carrinho.'}
        </p>

        <div role="tablist" className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-[#E6EAED] p-1">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'login'}
            onClick={() => setTab('login')}
            className={`rounded-lg py-2 text-sm font-bold transition-colors ${
              tab === 'login'
                ? 'bg-white text-[#0E1B2B] shadow-sm'
                : 'text-[#4F5F73] hover:text-[#0E1B2B]'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'register'}
            onClick={() => setTab('register')}
            className={`rounded-lg py-2 text-sm font-bold transition-colors ${
              tab === 'register'
                ? 'bg-white text-[#0E1B2B] shadow-sm'
                : 'text-[#4F5F73] hover:text-[#0E1B2B]'
            }`}
          >
            Criar conta
          </button>
        </div>

        {tab === 'login' ? (
          <form onSubmit={handleLoginSubmit} noValidate className="mt-6 space-y-4">
            <label className="block text-sm font-semibold text-[#4F5F73]">
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemplo@pecacerta.pt"
                className="mt-1.5 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3.5 py-2.5 text-sm font-normal text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block text-sm font-semibold text-[#4F5F73]">
              Password
              <input
                type="password"
                required
                minLength={8}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="mt-1.5 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3.5 py-2.5 text-sm font-normal text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A73E9] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1560C4] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'A entrar...' : 'Entrar'}</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} noValidate className="mt-6 space-y-4">
            <label className="block text-sm font-semibold text-[#4F5F73]">
              Nome completo
              <input
                type="text"
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="O seu nome"
                className="mt-1.5 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3.5 py-2.5 text-sm font-normal text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block text-sm font-semibold text-[#4F5F73]">
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemplo@pecacerta.pt"
                className="mt-1.5 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3.5 py-2.5 text-sm font-normal text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
              />
            </label>
            <label className="block text-sm font-semibold text-[#4F5F73]">
              Password (mínimo 8 caracteres)
              <input
                type="password"
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="mt-1.5 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3.5 py-2.5 text-sm font-normal text-[#0E1B2B] focus:border-[#1A73E9] focus:bg-white focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2AC38B] px-5 py-3 text-sm font-bold text-[#0E1B2B] transition-colors hover:bg-[#22A875] disabled:opacity-60"
            >
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? 'A criar conta...' : 'Criar conta'}</span>
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
