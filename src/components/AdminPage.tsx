import { useState } from 'react';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import type { Product, ProductCategory, ProductOption } from '../types/store';
import { CATEGORY_SHORT_LABELS, formatEuros } from '../utils/storeLogic';

interface DraftOption {
  nome: string;
  unidade: string;
  valoresText: string;
}

const MODELOS: Record<string, DraftOption[]> = {
  ram: [
    { nome: 'Capacidade', unidade: 'GB', valoresText: '8, 16, 32, 64, 128' },
    { nome: 'Velocidade', unidade: 'MT/s', valoresText: '4800, 5200, 5600, 6000, 6400' },
  ],
  portatil: [
    {
      nome: 'Processador',
      unidade: '',
      valoresText: 'Intel Core i5, Intel Core i7, AMD Ryzen 5, AMD Ryzen 7',
    },
    { nome: 'Memória RAM', unidade: 'GB', valoresText: '8, 16, 32, 64' },
    { nome: 'Armazenamento SSD', unidade: 'GB', valoresText: '256, 512, 1024, 2048' },
  ],
  torre: [
    {
      nome: 'Processador',
      unidade: '',
      valoresText: 'Intel Core i5, Intel Core i7, AMD Ryzen 7',
    },
    { nome: 'Memória RAM', unidade: 'GB', valoresText: '16, 32, 64, 128' },
    {
      nome: 'Placa gráfica',
      unidade: '',
      valoresText: 'Integrada, GeForce RTX 4060, GeForce RTX 4070',
    },
  ],
  carro: [
    { nome: 'Posição', unidade: '', valoresText: 'Dianteira, Traseira' },
    { nome: 'Estado', unidade: '', valoresText: 'Nova, Recondicionada' },
    { nome: 'Garantia', unidade: 'meses', valoresText: '12, 24, 36' },
  ],
};

export function AdminPage() {
  const {
    user,
    products,
    users,
    navigate,
    saveProduct,
    deleteProduct,
    changeUserRole,
    removeUser,
  } = useStore();
  const { showToast } = useToast();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState<ProductCategory>('carro');
  const [marca, setMarca] = useState('');
  const [descricao, setDescricao] = useState('');
  const [preco, setPreco] = useState('');
  const [stock, setStock] = useState('');
  const [destaque, setDestaque] = useState(false);
  const [opcoes, setOpcoes] = useState<DraftOption[]>([]);
  const [imagemData, setImagemData] = useState<string>('');
  const [saving, setSaving] = useState(false);

  if (!user || user.perfil !== 'admin') {
    return (
      <section className="mx-auto max-w-md rounded-2xl border border-[#CBD3DB] bg-white p-8 text-center shadow-sm">
        <h1 className="font-display text-xl font-extrabold text-[#0E1B2B]">
          Acesso reservado a administradores
        </h1>
        <p className="mt-2 text-sm text-[#4F5F73]">
          Inicie sessão com uma conta de administrador para gerir produtos e utilizadores.
        </p>
        <button
          type="button"
          onClick={() => navigate('home')}
          className="mt-5 rounded-xl bg-[#0E1B2B] px-5 py-2.5 text-sm font-bold text-white"
        >
          Voltar ao início
        </button>
      </section>
    );
  }

  const resetForm = () => {
    setEditingId(null);
    setNome('');
    setCategoria('carro');
    setMarca('');
    setDescricao('');
    setPreco('');
    setStock('');
    setDestaque(false);
    setOpcoes([]);
    setImagemData('');
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setNome(p.nome);
    setCategoria(p.categoria);
    setMarca(p.marca);
    setDescricao(p.descricao);
    setPreco(String(p.preco));
    setStock(String(p.stock));
    setDestaque(Boolean(p.destaque));
    setOpcoes(
      p.opcoes.map((o) => ({
        nome: o.nome,
        unidade: o.unidade,
        valoresText: o.valores.join(', '),
      }))
    );
    setImagemData('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setImagemData('');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('warning', 'A imagem selecionada excede o limite de 5 MB.', 'Ficheiro demasiado grande');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImagemData(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId && !imagemData) {
      showToast('warning', 'Selecione uma imagem JPG, PNG ou WEBP para o novo produto.', 'Imagem em falta');
      return;
    }

    const parsedOptions: ProductOption[] = [];
    for (const draft of opcoes) {
      const n = draft.nome.trim();
      const vals = draft.valoresText
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean);
      if (!n || vals.length === 0) {
        showToast(
          'warning',
          'Preencha o nome e pelo menos um valor em cada característica.',
          'Campos por preencher'
        );
        return;
      }
      parsedOptions.push({ nome: n, unidade: draft.unidade.trim(), valores: vals });
    }

    setSaving(true);
    const ok = await saveProduct({
      id: editingId ?? undefined,
      nome: nome.trim(),
      categoria,
      marca: marca.trim(),
      descricao: descricao.trim(),
      preco: Number(preco),
      stock: Number(stock),
      destaque,
      opcoes: parsedOptions,
      imagemData: imagemData || undefined,
    });
    setSaving(false);
    if (ok) resetForm();
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-[#CBD3DB] pb-4">
        <h1 className="font-display text-2xl font-extrabold text-[#0E1B2B] sm:text-3xl">
          Gestão da Loja Peça Certa
        </h1>
        <p className="mt-1 text-sm text-[#4F5F73]">
          Adicione ou edite peças do catálogo e faça a gestão de permissões dos utilizadores.
        </p>
      </div>

      {/* Product Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#CBD3DB] bg-white p-5 shadow-sm sm:p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-extrabold text-[#0E1B2B]">
            {editingId ? 'Editar peça' : 'Adicionar nova peça'}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-[#CBD3DB] px-3 py-1.5 text-xs font-bold text-[#0E1B2B] hover:bg-[#F6F8FA]"
            >
              Cancelar edição
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-xs font-bold text-[#4F5F73]">
            Nome *
            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-2 text-sm font-normal text-[#0E1B2B]"
            />
          </label>
          <label className="block text-xs font-bold text-[#4F5F73]">
            Categoria *
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as ProductCategory)}
              className="mt-1 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-2 text-sm font-medium text-[#0E1B2B]"
            >
              <option value="carro">Carro</option>
              <option value="portatil">Computador portátil</option>
              <option value="torre">Computador torre</option>
            </select>
          </label>
          <label className="block text-xs font-bold text-[#4F5F73]">
            Marca *
            <input
              type="text"
              required
              maxLength={60}
              value={marca}
              onChange={(e) => setMarca(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-2 text-sm font-normal text-[#0E1B2B]"
            />
          </label>
          <label className="block text-xs font-bold text-[#4F5F73]">
            Preço (€) *
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={preco}
              onChange={(e) => setPreco(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-2 text-sm font-normal text-[#0E1B2B]"
            />
          </label>
          <label className="block text-xs font-bold text-[#4F5F73]">
            Stock *
            <input
              type="number"
              required
              min="0"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-2 text-sm font-normal text-[#0E1B2B]"
            />
          </label>
          <label className="block text-xs font-bold text-[#4F5F73]">
            {editingId ? 'Substituir imagem (opcional)' : 'Imagem JPG, PNG ou WEBP (máx. 5 MB) *'}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="mt-1 block w-full text-xs text-[#4F5F73]"
            />
          </label>
        </div>

        <label className="block text-xs font-bold text-[#4F5F73]">
          Descrição e compatibilidade
          <textarea
            rows={2}
            maxLength={500}
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            className="mt-1 w-full rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-2 text-sm font-normal text-[#0E1B2B]"
          />
        </label>

        <label className="inline-flex items-center gap-2 text-sm font-semibold text-[#0E1B2B]">
          <input
            type="checkbox"
            checked={destaque}
            onChange={(e) => setDestaque(e.target.checked)}
            className="accent-[#1A73E9]"
          />
          <span>Destacar na página inicial</span>
        </label>

        {/* Configurable Options */}
        <fieldset className="rounded-xl border border-[#CBD3DB] p-4 space-y-3">
          <legend className="px-2 text-xs font-bold text-[#1A73E9]">
            Características configuráveis
          </legend>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <select
              aria-label="Aplicar modelo de características"
              value=""
              onChange={(e) => {
                const m = MODELOS[e.target.value];
                if (m) setOpcoes(m.map((x) => ({ ...x })));
              }}
              className="rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-3 py-1.5 text-xs font-semibold text-[#0E1B2B]"
            >
              <option value="">Aplicar modelo pré-definido...</option>
              <option value="ram">Memória RAM</option>
              <option value="portatil">Computador portátil</option>
              <option value="torre">Computador torre</option>
              <option value="carro">Peça de automóvel</option>
            </select>

            <button
              type="button"
              onClick={() =>
                setOpcoes((prev) => [...prev, { nome: '', unidade: '', valoresText: '' }])
              }
              className="inline-flex items-center gap-1 rounded-lg border border-[#CBD3DB] bg-white px-3 py-1.5 text-xs font-bold text-[#0E1B2B] hover:bg-[#F6F8FA]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Adicionar característica</span>
            </button>
          </div>

          {opcoes.map((op, idx) => (
            <div key={idx} className="grid gap-2 sm:grid-cols-[2fr_1fr_3fr_auto]">
              <input
                type="text"
                placeholder="Característica (ex.: Capacidade)"
                value={op.nome}
                onChange={(e) =>
                  setOpcoes((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, nome: e.target.value } : x))
                  )
                }
                className="rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-2.5 py-1.5 text-xs text-[#0E1B2B]"
              />
              <input
                type="text"
                placeholder="Unidade (ex.: GB)"
                value={op.unidade}
                onChange={(e) =>
                  setOpcoes((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, unidade: e.target.value } : x))
                  )
                }
                className="rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-2.5 py-1.5 text-xs text-[#0E1B2B]"
              />
              <input
                type="text"
                placeholder="Valores separados por vírgula"
                value={op.valoresText}
                onChange={(e) =>
                  setOpcoes((prev) =>
                    prev.map((x, i) => (i === idx ? { ...x, valoresText: e.target.value } : x))
                  )
                }
                className="rounded-lg border border-[#CBD3DB] bg-[#F6F8FA] px-2.5 py-1.5 text-xs text-[#0E1B2B]"
              />
              <button
                type="button"
                onClick={() => setOpcoes((prev) => prev.filter((_, i) => i !== idx))}
                className="rounded-lg bg-[#C93A4D]/10 px-2.5 py-1.5 text-xs font-bold text-[#C93A4D] hover:bg-[#C93A4D] hover:text-white"
              >
                Remover
              </button>
            </div>
          ))}
        </fieldset>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#1A73E9] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1560C4] disabled:opacity-60"
        >
          {saving ? 'A guardar...' : editingId ? 'Guardar alterações' : 'Adicionar peça'}
        </button>
      </form>

      {/* Catalog Management Table */}
      <section className="rounded-2xl border border-[#CBD3DB] bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-display text-lg font-extrabold text-[#0E1B2B]">
          Inventário ({products.length} peças)
        </h2>
        <div className="mt-4 divide-y divide-[#E6EAED]">
          {products.map((p) => (
            <div
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
            >
              <div className="min-w-0">
                <p className="font-bold text-[#0E1B2B] truncate">{p.nome}</p>
                <p className="text-xs text-[#4F5F73]">
                  {CATEGORY_SHORT_LABELS[p.categoria]} · {p.marca} ·{' '}
                  <span className="tabular-nums">{formatEuros(p.preco)}</span> · Stock: {p.stock}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(p)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#CBD3DB] px-3 py-1.5 text-xs font-bold text-[#0E1B2B] hover:bg-[#F6F8FA]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteProduct(p.id)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#C93A4D]/10 px-3 py-1.5 text-xs font-bold text-[#C93A4D] hover:bg-[#C93A4D] hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Apagar</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* User Management */}
      <section className="rounded-2xl border border-[#CBD3DB] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-[#1A73E9]" aria-hidden="true" />
          <h2 className="font-display text-lg font-extrabold text-[#0E1B2B]">
            Gestão de utilizadores
          </h2>
        </div>
        <div className="mt-4 divide-y divide-[#E6EAED]">
          {users.map((u) => {
            const nextRole = u.perfil === 'admin' ? 'utilizador' : 'admin';
            return (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-bold text-[#0E1B2B]">
                    {u.nome} <span className="text-xs font-normal text-[#4F5F73]">({u.email})</span>
                  </p>
                  <p className="text-xs font-semibold text-[#1560C4]">Perfil: {u.perfil}</p>
                </div>
                {u.id !== user.id && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => changeUserRole(u.id, nextRole)}
                      className="rounded-lg border border-[#CBD3DB] px-3 py-1.5 text-xs font-bold text-[#0E1B2B] hover:bg-[#F6F8FA]"
                    >
                      Tornar {nextRole}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeUser(u.id)}
                      className="rounded-lg bg-[#C93A4D]/10 px-3 py-1.5 text-xs font-bold text-[#C93A4D] hover:bg-[#C93A4D] hover:text-white"
                    >
                      Apagar
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
