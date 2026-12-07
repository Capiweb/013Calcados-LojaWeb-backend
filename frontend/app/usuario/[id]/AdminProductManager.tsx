"use client";

import { Button } from "@/components/ui/button";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useProducts } from "@/hooks/useProducts";
import { Check, CheckCircle, Copy, ImagePlus, Search } from "lucide-react";
import { useAlert } from "@/hooks/useAlert";

// SKU helpers: slugify and unique maker
function slugifyForSku(s: string) {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toUpperCase()
    .slice(0, 30);
}

function makeUniqueSku(base: string, existing: string[], idx?: number) {
  let candidate = base;
  let i = 1;
  while (existing.some((s, j) => s === candidate && j !== idx)) {
    candidate = `${base}-${i}`;
    i++;
    if (i > 999) break;
  }
  return candidate;
}

function generateSkuFrom(nome: string, tamanho: string, existing: string[] = [], idx?: number) {
  const namePart = slugifyForSku(nome || 'PROD');
  const sizePart = String(tamanho || '').toUpperCase().replace(/\s+/g, '');
  const base = sizePart ? `${namePart}-${sizePart}` : `${namePart}`;
  return makeUniqueSku(base, existing, idx);
}

// slugify for product slugs (lowercase, URL friendly)
function slugifyProduct(s: string) {
  return String(s || '')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .toLowerCase()
    .slice(0, 100);
}

// Sanitize variations before sending to backend: only keep allowed Prisma fields
function sanitizeVariacoes(arr: any[]) {
  return (arr || []).map((v: any) => {
    const out: any = {
      tipoTamanho: v.tipoTamanho,
      tamanho: v.tamanho,
      estoque: v.estoque != null ? v.estoque : 0,
      sku: v.sku,
      cores: Array.isArray(v.cores) ? v.cores : [],
    };
    if (v.id) out.id = v.id;
    return out;
  });
}

// Module-level helper to append a cache-busting query param to server image URLs.
// Uses Date.now() so each render shows the freshest image without changing payloads.
function appendCacheBust(url?: string | null, version?: number) {
  if (!url) return url || '';
  const v = version ?? Date.now();
  return `${url}${url.includes('?') ? '&' : '?'}_cb=${v}`;
}

// Simple local multi-select component for categories
const CategoriesMultiSelect: React.FC<{ categories: any[]; value: string[]; onChange: (vals: string[]) => void }> = ({ categories, value, onChange }) => {
  const [open, setOpen] = useState(false);
  const toggle = () => setOpen(v => !v);
  const ref = React.useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (!ref.current) return; if (!ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('click', onDoc);
    return () => document.removeEventListener('click', onDoc);
  }, []);

  const isSelected = (id: string) => value.includes(id);
  const toggleId = (id: string) => {
    if (isSelected(id)) onChange(value.filter(v => v !== id)); else onChange([...value, id]);
  };

  return (
    <div ref={ref} className="relative">
      <Button type="button" onClick={toggle} aria-haspopup="listbox" variant="outline" className="w-full text-left justify-start">
        <div className="flex-1 min-w-0">
          {value.length === 0 ? <span className="text-gray-400">-- Nenhuma categoria --</span> : (
            <div className="flex flex-wrap gap-2">
              {value.map(id => {
                const cat = categories.find(c => c.id === id);
                return (
                  <span key={id} className="inline-flex items-center gap-2 px-2 py-1 bg-gray-100 dark:bg-neutral-600 rounded text-sm">
                    {cat ? cat.nome : id}
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => { e.stopPropagation(); toggleId(id); }}
                      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); toggleId(id); } }}
                      className="text-gray-500 cursor-pointer"
                    >
                      ✕
                    </span>
                  </span>
                );
              })}
            </div>
          )}</div>
        <div className="text-gray-400">▾</div>
      </Button>
      {open && (
        <div role="listbox" className="absolute z-50 mt-2 w-full bg-white dark:bg-neutral-800 border dark:border-neutral-600 rounded-md shadow max-h-48 overflow-auto p-2">
          {categories.map(c => (
            <label key={c.id} className="flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-neutral-700 rounded dark:text-gray-200">
              <input type="checkbox" checked={isSelected(c.id)} onChange={() => toggleId(c.id)} />
              <span>{c.nome}{c.usuario ? ` (${c.usuario})` : ''}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

const CreateProductModal: React.FC<{ open: boolean; onClose: () => void; onCreated: () => void; categories: any[] }> = ({ open, onClose, onCreated, categories }) => {
  const { success } = useAlert();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ nome: '', descricao: '', preco: '', slug: '', categorias: [] as string[], emPromocao: false, precoPromocional: '' });
  const [variacoes, setVariacoes] = useState<Array<any>>([
    { tipoTamanho: 'NUMERICO', tamanho: '40', estoque: 10, sku: '', cores: ['preto'], autoSku: true },
  ]);
  const [files, setFiles] = useState<File[]>([]);

  useEffect(() => {
    if (!open) {
      setForm({ nome: '', descricao: '', preco: '', slug: '', categorias: [] as string[], emPromocao: false, precoPromocional: '' });
      setSlugEdited(false);
      setVariacoes([{ tipoTamanho: 'NUMERICO', tamanho: '40', estoque: 10, sku: '', cores: ['preto'], autoSku: true }]);
      setFiles([]);
    }
  }, [open]);

  // whether the slug was manually edited by the user
  const [slugEdited, setSlugEdited] = useState(false);


  // auto-generate slug from name while user hasn't edited slug manually
  useEffect(() => {
    if (!slugEdited) {
      setForm((prev) => ({ ...prev, slug: slugifyProduct(prev.nome) }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.nome]);

  // auto-generate SKUs for variations marked autoSku when name or tamanho changes
  useEffect(() => {
    setVariacoes((prev) => {
      const existing = prev.map((v) => v.sku).filter(Boolean);
      return prev.map((v, idx) => {
        if (v.autoSku) {
          const sku = generateSkuFrom(form.nome, v.tamanho, existing, idx);
          if (sku !== v.sku) return { ...v, sku };
        }
        return v;
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.nome, JSON.stringify(variacoes.map(v => v.tamanho))]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length + files.length > 5) {
      success('Aviso', 'Máximo de 5 fotos permitido.', { autoClose: 3000 });
      return;
    }
    setFiles((prev) => [...prev, ...list].slice(0, 5));
  };

  const removeFile = (index: number) => setFiles((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
    const fd = new FormData();
    fd.append('nome', form.nome);
    fd.append('descricao', form.descricao);
    fd.append('preco', String(Number(form.preco || 0)));
    fd.append('slug', form.slug);
        // send selected category ids as repeated 'categoriaIds[]' fields (multipart), matching the legacy curl format
        if (Array.isArray(form.categorias) && form.categorias.length > 0) {
          form.categorias.forEach((id) => fd.append('categoriaIds[]', String(id)));
        }
  fd.append('variacoes', JSON.stringify(sanitizeVariacoes(variacoes)));
    fd.append('emPromocao', form.emPromocao ? 'true' : 'false');
    if (form.emPromocao) fd.append('precoPromocional', String(Number(form.precoPromocional || 0)));
    // append files using the old dashboard field name 'image' (repeated field)
    files.forEach((f) => fd.append('image', f, f.name));

      const token = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('token')) : null;

      const resp = await fetch('/api/products/admin/create', {
        method: 'POST',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: fd,
      });

      if (!resp.ok) {
        const txt = await resp.text();
        success('Erro', `Falha ao criar produto: ${resp.status} ${txt}`, { autoClose: 4000 });
        return;
      }

      success('Sucesso', 'Produto criado com sucesso.', { autoClose: 3000 });
      onCreated();
      onClose();
    } catch (err: any) {
      success('Erro', `Erro inesperado: ${err?.message || err}`, { autoClose: 4000 });
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
  <div className="relative w-full max-w-5xl lg:max-w-6xl bg-white dark:bg-neutral-800 rounded-xl shadow-lg overflow-auto max-h-[95vh] p-6 sm:p-8 mx-4 sm:mx-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold dark:text-white">Criar Produto</h3>
          <Button onClick={onClose} variant="ghost" size="icon" className="rounded-full">✕</Button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Nome</label>
              <input required value={form.nome} onChange={(e) => setForm({...form, nome: e.target.value})} placeholder="nome" className="p-3 border rounded-lg w-full min-w-0 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Slug</label>
              <input required value={form.slug} onChange={(e) => { setSlugEdited(true); setForm({...form, slug: e.target.value}); }} placeholder="slug" className="p-3 border rounded-lg w-full min-w-0 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Preço</label>
              <input required value={form.preco} onChange={(e) => setForm({...form, preco: e.target.value})} placeholder="preco" className="p-3 border rounded-lg w-full min-w-0 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
            </div>
            <div className="relative">
              <label className="block text-sm font-medium mb-1">Categorias</label>
              <CategoriesMultiSelect
                categories={categories}
                value={form.categorias}
                onChange={(vals: string[]) => setForm(prev => ({ ...prev, categorias: vals }))}
              />
            </div>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" checked={form.emPromocao} onChange={(e) => setForm(prev => ({ ...prev, emPromocao: e.target.checked }))} />
                <span className="text-sm">Em promoção</span>
              </label>
            </div>
            {form.emPromocao && (
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1 dark:text-gray-300">Preço promocional</label>
                <input value={form.precoPromocional} onChange={(e) => setForm(prev => ({ ...prev, precoPromocional: e.target.value }))} placeholder="Preço promocional" className="p-3 border rounded-lg w-full min-w-0 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
              </div>
            )}
          </div>
          <div>
            <textarea value={form.descricao} onChange={(e) => setForm({...form, descricao: e.target.value})} placeholder="Descrição" className="w-full p-3 border rounded-lg h-28 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 dark:text-gray-300">Variações</label>
            <div className="space-y-2">
              {variacoes.map((v, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center">
                  <select value={v.tipoTamanho} onChange={(e) => setVariacoes(prev => { const c = [...prev]; c[idx].tipoTamanho = e.target.value; return c; })} className="p-2 border rounded dark:bg-neutral-700 dark:border-neutral-600 dark:text-white">
                    <option value="NUMERICO">NUMÉRICO</option>
                    <option value="LETRA">LETRA</option>
                    <option value="UNICO">ÚNICO</option>
                  </select>
                  <input inputMode={v.tipoTamanho === 'LETRA' ? 'text' : 'numeric'} pattern={v.tipoTamanho === 'LETRA' ? '[A-Za-z]*' : '[0-9]*'} value={v.tamanho} onChange={(e) => {
                    const val = v.tipoTamanho === 'LETRA' ? e.target.value.replace(/[^A-Za-z]/g, '').toUpperCase() : e.target.value.replace(/\D+/g, '');
                    setVariacoes(prev => { const c = [...prev]; c[idx].tamanho = val; return c; });
                  }} placeholder="Tamanho" className="p-2 border rounded dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                  <input type="number" value={v.estoque === 0 ? '' : (v.estoque != null ? String(v.estoque) : '')} onChange={(e) => {
                    const raw = e.target.value;
                    const val = raw === '' ? null : Number(raw);
                    setVariacoes(prev => { const c = [...prev]; c[idx].estoque = val; return c; });
                  }} placeholder="Quantidade" className="p-2 border rounded dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                  <input value={v.sku} onChange={(e) => setVariacoes(prev => { const c = [...prev]; c[idx].sku = e.target.value; c[idx].autoSku = false; return c; })} placeholder="sku (gerado automaticamente)" className="p-2 border rounded dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                  <div className="flex items-center gap-2">
                    <input value={(v.cores || []).join(', ')} onChange={(e) => setVariacoes(prev => { const c = [...prev]; c[idx].cores = e.target.value.split(',').map(s => s.trim()).filter(Boolean); return c; })} placeholder="Cores (vírgula)" className="p-2 border rounded flex-1 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                    <Button type="button" variant="destructive" size="xs" onClick={() => setVariacoes(prev => prev.filter((_, i) => i !== idx))}>✕</Button>
                  </div>
                </div>
              ))}
                <div>
                <Button type="button" variant="outline" size="sm" onClick={() => setVariacoes(prev => [...prev, { tipoTamanho: 'NUMERICO', tamanho: '', estoque: null, sku: '', cores: [], autoSku: true }])}>Adicionar variação</Button>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 dark:text-gray-300">Fotos (máx. 5)</label>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-neutral-700 border dark:border-neutral-600 rounded-lg cursor-pointer dark:text-gray-200">
                <ImagePlus />
                <span className="text-sm">Selecionar fotos</span>
                <input type="file" accept="image/*" multiple onChange={onFileChange} className="hidden" />
              </label>
              <div className="flex gap-2 flex-wrap">
                {files.map((f, i) => (
                  <div key={i} className="w-20 h-20 rounded overflow-hidden border flex items-center justify-center relative">
                    <img src={URL.createObjectURL(f)} alt={f.name} className="object-cover w-full h-full" />
                    <Button type="button" variant="ghost" size="icon-xs" onClick={() => removeFile(i)} className="absolute top-1 right-1 bg-black/40 text-white hover:bg-black/60">✕</Button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancelar</Button>
            <Button type="submit" variant="default" size="sm" disabled={submitting}>{submitting ? 'Enviando...' : (<><Check className="w-3.5 h-3.5"/>Criar</>)}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Small banner component to show total counts when available (supports loading state)
const TotalsBanner: React.FC<{ totalProducts: number | null; totalStock: number | null; productsWithStock?: number | null; loading?: boolean }> = ({ totalProducts, totalStock, productsWithStock = null, loading = false }) => {
  if (loading) {
    return (
      <div className="text-sm text-gray-600 dark:text-gray-400 mr-4">
        <div className="w-4 h-4 rounded-full border-2 border-gray-300 border-t-gray-600 animate-spin" />
        <div>Carregando totais...</div>
      </div>
    );
  }

  // if totals are not yet available, render a placeholder to avoid layout shift
  const tp = totalProducts ?? '—';
  const ts = totalStock ?? '—';
  const pw = productsWithStock ?? '—';
  return (
    <div className="text-sm text-gray-600 dark:text-gray-400 mr-4">
      <div>Produtos totais: <span className="font-semibold text-gray-800 dark:text-gray-200">{tp}</span></div>
      <div>Produtos com estoque: <span className="font-semibold text-gray-800 dark:text-gray-200">{pw}</span></div>
      <div>Total em estoque: <span className="font-semibold text-gray-800 dark:text-gray-200">{ts}</span></div>
    </div>
  );
};

const AdminProductManager: React.FC = () => {
  const [q, setQ] = useState('');
  // stable cache version used to force reload only after create/update
  const [cacheVersion, setCacheVersion] = useState<number>(() => Date.now());
  const [page, setPage] = useState(1);
  const [limit] = useState(12);
  const { data, loading, error, refetch } = useProducts({ q, page, limit });
  // totals fetched separately (all products) to compute accurate totals without affecting pagination
  const [totalProducts, setTotalProducts] = useState<number | null>(null);
  const [totalStock, setTotalStock] = useState<number | null>(null);
  const [totalsLoading, setTotalsLoading] = useState<boolean>(true);
  const [productsWithStock, setProductsWithStock] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<{ id: string; nome?: string } | null>(null);
  const [copyToast, setCopyToast] = useState(false);
  const copyToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { success } = useAlert();

  const totalPages = data?.totalPages || 1;

  const handleCreated = () => {
    // refetch products after creation and bump cacheVersion so thumbnails reload once
    setCacheVersion(Date.now());
    refetch();
  };

  // legacy helper removed; use module-level appendCacheBust instead

  useEffect(() => {
    (async () => {
      try {
        const resp = await fetch('/api/categories');
        if (!resp.ok) return;
        const json = await resp.json();
        setCategories(Array.isArray(json) ? json : []);
      } catch (err) {
        console.warn('Erro ao buscar categorias', err);
      }
    })();
  }, []);
  // Fetch totals once on mount (separate from paginated fetch). This fetch gets all products so we can compute
  // exact totals of products and stock without changing the UI pagination.
  useEffect(() => {
    let mounted = true;
    (async () => {
      setTotalsLoading(true);
      try {
        const resp = await fetch('/api/products?page=1&limit=1000');
        if (!resp.ok) return;
        const j = await resp.json();
        if (!mounted) return;
        // compute totals
        const total = typeof j.total === 'number' ? j.total : (Array.isArray(j.produtos) ? j.produtos.length : null);
        let stock = 0;
        let productsWith = 0;
        if (Array.isArray(j.produtos)) {
          for (const p of j.produtos) {
            let productStock = 0;
            if (Array.isArray(p.variacoes)) {
              for (const v of p.variacoes) {
                const e = v && typeof v.estoque === 'number' ? v.estoque : 0;
                stock += e;
                productStock += e;
              }
            }
            if (productStock > 0) productsWith++;
          }
        }
        setTotalProducts(total ?? null);
        setTotalStock(stock);
        setProductsWithStock(productsWith);
      } catch (err) {
        // ignore errors - totals are optional
        console.warn('Erro ao buscar totais de produtos', err);
      } finally {
        if (mounted) setTotalsLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-xl border-2 border-[#f2f4f6] dark:border-neutral-700 p-6">

      {/* Copy ID toast — same style as ThemeToast */}
      {copyToast && (
        <div className="fixed top-6 right-6 z-9999 max-w-sm w-full animate-in fade-in slide-in-from-top duration-300" role="status" aria-live="polite">
          <div className="bg-neutral-900 border-2 border-neutral-700 rounded-lg shadow-lg p-4 flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5 text-green-400">
              <CheckCircle size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-white text-sm font-petra">ID copiado</p>
              <p className="text-neutral-400 text-xs mt-1">ID do produto copiado para a área de transferência.</p>
            </div>
          </div>
        </div>
      )}
      {/* Totals row above the search bar */}
      <div className="mb-4 flex items-center justify-center sm:justify-start">
  <TotalsBanner totalProducts={totalProducts} totalStock={totalStock} productsWithStock={productsWithStock} loading={totalsLoading} />
      </div>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3 w-full sm:max-w-xl">
          <div className="relative flex-1">
            <input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Pesquisar produtos" className="w-full p-3 pl-10 border rounded-lg dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
            <div className="absolute left-3 top-2.5 text-gray-400"><Search className="w-5 h-5"/></div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <Button
              onClick={() => setCreateOpen(true)}
              variant="outline"
              size="sm"
              className="border-primary-500 text-primary-500 hover:bg-primary-500/5 w-full sm:w-auto"
              aria-label="Criar Produto"
            >
              Criar Produto
            </Button>
            <Button
              onClick={() => setCategoryOpen(true)}
              variant="outline"
              size="sm"
              className="border-primary-500 text-primary-500 hover:bg-primary-500/5 w-full sm:w-auto"
              aria-label="Criar Categoria"
            >
              Criar Categoria
            </Button>
          </div>
      </div>

      <div>
        {loading && <p className="dark:text-gray-300">Carregando produtos...</p>}
        {error && <p className="text-red-500">Erro: {String(error)}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {data?.produtos?.map((p) => (
            <div key={p.id} className="bg-white dark:bg-neutral-800 border border-[#f2f4f6] dark:border-neutral-700 rounded-2xl overflow-hidden shadow-sm flex flex-col">
              <div className="flex items-start gap-0">
                {/* Imagem */}
                <div
                  className="shrink-0 bg-gray-50 dark:bg-neutral-700 overflow-hidden"
                  style={{ width: 128, height: 128, minWidth: 128, maxWidth: 128, minHeight: 128, maxHeight: 128 }}
                >
                  <img
                    src={appendCacheBust(p.imagemUrl, cacheVersion) || '/placeholder.svg'}
                    alt={p.nome}
                    className="object-contain block"
                    style={{ width: 128, height: 128 }}
                  />
                </div>
                {/* Info */}
                <div className="flex-1 min-w-0 px-4 py-3 border-l border-[#f2f4f6] dark:border-neutral-700">
                  <h4 className="text-sm font-bold text-[#101727] dark:text-white leading-snug mb-1 line-clamp-2">{p.nome}</h4>
                  <p className="text-xs text-[#495565] dark:text-gray-400 mb-3 line-clamp-2">{p.descricao}</p>
                  <div className="flex items-end justify-between">
                    <span className="text-xs text-[#495565] dark:text-gray-400">
                      Variações: <span className="font-semibold text-[#101727] dark:text-gray-200">{p.variacoes?.length || 0}</span>
                    </span>
                    <div className="text-right">
                      <div className="text-[10px] text-[#495565] dark:text-gray-400 uppercase tracking-wide">R$</div>
                      <div className="text-base font-bold text-[#101727] dark:text-white leading-none">{Number(p.preco).toFixed(2)}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Botões */}
              <div className="px-4 py-3 border-t border-[#f2f4f6] dark:border-neutral-700 bg-white dark:bg-neutral-800 flex items-center gap-2">
                <Button
                  onClick={() => { setEditingProductId(p.id); setEditOpen(true); }}
                  variant="outline"
                  size="sm"
                  className="flex-1 border-primary-500 text-primary-500 hover:bg-primary-500/5"
                >
                  Editar
                </Button>
                <Button
                  onClick={() => { setProductToDelete({ id: p.id, nome: p.nome }); setDeleteModalOpen(true); }}
                  variant="destructive"
                  size="sm"
                  className="flex-1"
                >
                  Remover
                </Button>
                <Button
                  onClick={() => {
                    navigator.clipboard?.writeText(p.id);
                    if (copyToastTimer.current) clearTimeout(copyToastTimer.current);
                    setCopyToast(true);
                    copyToastTimer.current = setTimeout(() => setCopyToast(false), 2500);
                  }}
                  variant="outline"
                  size="sm"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copiar ID
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between mt-6">
          <div className="text-sm text-gray-600 dark:text-gray-400">Página {data?.page || 1} de {totalPages}</div>
          <div className="flex items-center gap-2">
            <Button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} variant="outline" size="sm">Anterior</Button>
            <Button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} variant="outline" size="sm">Próxima</Button>
          </div>
        </div>
      </div>

      {/* Delete confirmation modal (AdminProductManager scope) */}
      {deleteModalOpen && productToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => { setDeleteModalOpen(false); setProductToDelete(null); }} />
          <div className="relative w-full max-w-md bg-white dark:bg-neutral-800 rounded-xl shadow-lg p-6 mx-4">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold dark:text-white">Confirmar remoção</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Tem certeza que deseja remover o produto <strong className="font-medium dark:text-gray-200">{productToDelete.nome || productToDelete.id}</strong>? Esta ação não pode ser desfeita.</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="outline" size="sm" onClick={() => { setDeleteModalOpen(false); setProductToDelete(null); }}>Cancelar</Button>
              <Button variant="destructive" size="sm" onClick={async () => {
                try {
                  const id = productToDelete.id;
                  setDeleteModalOpen(false);
                  setProductToDelete(null);
                  const token = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('token')) : null;
                  const resp = await fetch(`/api/products/${id}`, { method: 'DELETE', headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
                  // handle possible no-content or text/html responses gracefully
                  if (resp.status === 204 || resp.status === 200) {
                    success('Sucesso', 'Produto removido.', { autoClose: 2500 });
                    refetch();
                    return;
                  }
                  const txt = await resp.text().catch(() => '');
                  if (!resp.ok) {
                    // try to parse JSON error
                    let msg = txt;
                    try { const j = JSON.parse(txt); msg = j.message || JSON.stringify(j); } catch(_){ }
                    success('Erro', `Falha ao remover: ${resp.status} ${msg}`, { autoClose: 4000 });
                    return;
                  }
                  // fallback success
                  success('Sucesso', 'Produto removido.', { autoClose: 2500 });
                  refetch();
                } catch (err: any) {
                  console.warn('delete error', err);
                  success('Erro', String(err?.message || err), { autoClose: 4000 });
                }
              }}>Remover</Button>
            </div>
          </div>
        </div>
      )}

  <CreateProductModal open={createOpen} onClose={() => setCreateOpen(false)} onCreated={handleCreated} categories={categories} />
  <CreateCategoryModal open={categoryOpen} onClose={() => setCategoryOpen(false)} onCreated={() => { setCategoryOpen(false); }} />
  <EditProductModal open={editOpen} productId={editingProductId} onClose={() => { setEditOpen(false); setEditingProductId(null); }} onUpdated={() => { setCacheVersion(Date.now()); refetch(); setEditOpen(false); setEditingProductId(null); }} categories={categories} cacheVersion={cacheVersion} />
    </div>
  );
};

  const CreateCategoryModal: React.FC<{ open: boolean; onClose: () => void; onCreated: () => void }> = ({ open, onClose, onCreated }) => {
  const { success } = useAlert();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ nome: '', descricao: '' });
  const [existingSlugs, setExistingSlugs] = useState<string[]>([]);

  // slug helpers
  function slugify(s: string) {
    return s
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .replace(/[^a-zA-Z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .toLowerCase();
  }

  function makeUniqueSlug(base: string) {
    if (!existingSlugs.includes(base)) return base;
    let i = 1;
    while (existingSlugs.includes(`${base}-${i}`) && i < 1000) i++;
    return `${base}-${i}`;
  }

  useEffect(() => {
    if (!open) return;
    // fetch existing categories to ensure slug uniqueness
    (async () => {
      try {
        const res = await fetch('/api/categories');
        if (!res.ok) return;
        const json = await res.json();
        const slugs = Array.isArray(json) ? json.map((c: any) => c.slug).filter(Boolean) : [];
        setExistingSlugs(slugs);
      } catch (err) {
        console.warn('Não foi possível buscar categorias para slug único', err);
      }
    })();
  }, [open]);

  useEffect(() => {
    if (!open) setForm({ nome: '', descricao: '' });
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full max-w-md bg-white dark:bg-neutral-800 rounded-xl shadow-lg overflow-auto max-h-[90vh] p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold dark:text-white">Criar Categoria</h3>
          <Button onClick={onClose} variant="ghost" size="icon" className="rounded-full">✕</Button>
        </div>
        <form onSubmit={async (e) => {
          e.preventDefault();
          setSubmitting(true);
          try {
            // generate slug from name ensuring uniqueness
            const base = slugify(form.nome || 'categoria');
            const slug = makeUniqueSlug(base);

            const token = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('token')) : null;
            const resp = await fetch('/api/categories/create', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
              body: JSON.stringify({ nome: form.nome, slug, descricao: form.descricao }),
            });
            if (!resp.ok) {
              const txt = await resp.text();
              success('Erro', `Falha ao criar categoria: ${resp.status} ${txt}`, { autoClose: 4000 });
              return;
            }
            success('Sucesso', 'Categoria criada.', { autoClose: 2500 });
            onCreated();
            onClose();
          } catch (err: any) {
            success('Erro', String(err?.message || err), { autoClose: 4000 });
          } finally {
            setSubmitting(false);
          }
        }} className="space-y-4">
          <div>
            <input required value={form.nome} onChange={(e) => setForm({...form, nome: e.target.value})} placeholder="nome" className="w-full p-3 border rounded-lg dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
          </div>
          <div>
            <textarea value={form.descricao} onChange={(e) => setForm({...form, descricao: e.target.value})} placeholder="descricao" className="w-full p-3 border rounded-lg h-28 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">O slug será gerado automaticamente a partir do nome.</div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancelar</Button>
            <Button type="submit" variant="default" size="sm" disabled={submitting}>{submitting ? 'Enviando...' : 'Criar'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Edit modal (inline in same file)
const EditProductModal: React.FC<{ open: boolean; productId: string | null; onClose: () => void; onUpdated: () => void; categories: any[]; cacheVersion?: number }> = ({ open, productId, onClose, onUpdated, categories, cacheVersion }) => {
  const { success } = useAlert();
  const [loading, setLoading] = useState(false);
  const [product, setProduct] = useState<any | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [editVariacoes, setEditVariacoes] = useState<Array<any>>([]);
  const [existingImages, setExistingImages] = useState<Array<{ url: string; publicId?: string }>>([]);
  // Tracks images as they were when the product was loaded (to detect removals)
  const initialImagesRef = React.useRef<Array<{ url: string; publicId?: string }>>([]);
  const [editCategorias, setEditCategorias] = useState<string[]>([]);
  const [slugEdited, setSlugEdited] = useState(false);

  // auto-update slug from product.nome unless user edited slug
  useEffect(() => {
    if (!slugEdited && product) {
      setProduct((prev: any) => ({ ...prev, slug: slugifyProduct(prev?.nome || '') }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.nome]);

  // auto-generate SKUs for variations marked autoSku when name or tamanho changes
  useEffect(() => {
    setEditVariacoes((prev: any[]) => {
      const existing = prev.map((v: any) => v.sku).filter(Boolean);
      return prev.map((v: any, idx: number) => {
        if (v.autoSku) {
          const sku = generateSkuFrom(product?.nome || '', v.tamanho, existing, idx);
          if (sku !== v.sku) return { ...v, sku };
        }
        return v;
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.nome, JSON.stringify(editVariacoes.map((v: any) => v.tamanho))]);

  useEffect(() => {
    if (!open || !productId) return;
    let mounted = true;
    (async () => {
      try {
        const resp = await fetch(`/api/products/${productId}`);
        if (!resp.ok) throw new Error('Falha ao carregar');
        const json = await resp.json();
          if (mounted) {
          setProduct(json);
          // reset slugEdited so the slug will auto-update from name until user edits it
          setSlugEdited(false);
          const vs = Array.isArray(json.variacoes)
            ? json.variacoes.map((v: any) => {
                // keep only UI-editable fields in state, but preserve `autoSku` flag for UI convenience.
                // sanitizeVariacoes will strip `autoSku` before sending to backend.
                const { criadoEm, produtoId, ...rest } = v || {};
                return { ...rest, autoSku: v?.autoSku ?? true };
              })
            : [];
          setEditVariacoes(vs);
          // existing images might be provided as imagemUrls and imagemPublicIds
          const imgs: Array<{ url: string; publicId?: string }> = [];
          if (json.imagemUrls && Array.isArray(json.imagemUrls) && json.imagemUrls.length > 0) {
            const publicIds = Array.isArray(json.imagemPublicIds) ? json.imagemPublicIds : [];
            for (let i = 0; i < json.imagemUrls.length; i++) {
              imgs.push({ url: json.imagemUrls[i], publicId: publicIds[i] });
            }
          } else if (json.images && Array.isArray(json.images) && json.images.length > 0) {
            // fallback - if backend returns images but not imagemUrls
            const publicIds = Array.isArray(json.imagemPublicIds) ? json.imagemPublicIds : [];
            for (let i = 0; i < json.images.length; i++) {
              imgs.push({ url: json.images[i], publicId: publicIds[i] });
            }
          }
          setExistingImages(imgs);
          initialImagesRef.current = imgs;
          // prefill selected categories for edit modal
          try {
            if (json.categorias && Array.isArray(json.categorias)) {
              const ids = json.categorias.map((c: any) => c.id || c._id || c);
              setEditCategorias(ids);
              // also set first category on product.categoria for backward compatibility
              setProduct((prev: any) => ({ ...prev, categoria: { ...(prev?.categoria || {}), id: ids[0] } }));
            } else if (json.categoria && json.categoria.id) {
              setEditCategorias([json.categoria.id]);
            }
          } catch (e) { /* ignore */ }
        }
      } catch (err) {
        console.error(err);
        alert('Erro ao carregar produto');
      }
    })();
    return () => { mounted = false; };
  }, [open, productId]);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    if (list.length + files.length > 5) {
      success('Aviso', 'Máximo de 5 fotos permitido.', { autoClose: 3000 });
      return;
    }
    setFiles((prev) => [...prev, ...list].slice(0, 5));
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
  <div className="relative w-full max-w-5xl lg:max-w-6xl bg-white dark:bg-neutral-800 rounded-xl shadow-lg overflow-auto max-h-[95vh] p-6 sm:p-8 mx-4 sm:mx-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold dark:text-white">Editar Produto</h3>
          <Button onClick={onClose} variant="ghost" size="icon" className="rounded-full">✕</Button>
        </div>

        {!product ? (
          <p className="dark:text-gray-300">Carregando...</p>
        ) : (
          <form onSubmit={async (e) => {
            e.preventDefault();
            setLoading(true);
            try {
              // validation for promotional price
              const preco = Number(product.preco || 0);
              const precoProm = Number(product.precoPromocional || 0);
              if (product.emPromocao) {
                if (!product.precoPromocional || isNaN(precoProm) || precoProm <= 0) {
                  alert('Informe um preço promocional válido.');
                  setLoading(false);
                  return;
                }
                if (!isNaN(preco) && precoProm >= preco) {
                  alert('O preço promocional deve ser menor que o preço normal.');
                  setLoading(false);
                  return;
                }
              }

              const token = typeof window !== 'undefined' ? (localStorage.getItem('authToken') || localStorage.getItem('token')) : null;

              // Two-step update: send typed JSON first so booleans/numbers are correct for Prisma
              const jsonPayload: any = {
                nome: product.nome || '',
                descricao: product.descricao || '',
                preco: Number(product.preco || 0),
                slug: product.slug || '',
                variacoes: sanitizeVariacoes(editVariacoes || []),
                emPromocao: Boolean(product.emPromocao),
              };
              if (product.emPromocao) jsonPayload.precoPromocional = product.precoPromocional || '';
              if (Array.isArray(editCategorias) && editCategorias.length > 0) {
                jsonPayload.categoriaIds = editCategorias;
              } else if (product.categoria?.id) {
                jsonPayload.categoriaIds = [String(product.categoria.id)];
              } else {
                jsonPayload.categoriaIds = [];
              }

              const respJson = await fetch(`/api/products/${productId}`, {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                  ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                body: JSON.stringify(jsonPayload),
              });

              if (!respJson.ok) {
                const txt = await respJson.text();
                alert('Falha ao atualizar: ' + txt);
                return;
              }

              // Send a multipart PUT whenever new files were added OR existing images were removed.
              // This ensures the backend diff logic runs and orphaned ImageKit files are deleted.
              const imagesChanged =
                initialImagesRef.current.length !== existingImages.length ||
                existingImages.some((img, i) => img.publicId !== initialImagesRef.current[i]?.publicId);

              if ((files && files.length > 0) || imagesChanged) {
                const fd2 = new FormData();
                // Signal to the backend that image data was deliberately provided
                // (needed for the edge case where all existing images are removed).
                fd2.append('imagemModified', '1');
                (existingImages || []).forEach((img) => {
                  if (img.url) fd2.append('imagemUrls[]', img.url);
                  if (img.publicId) fd2.append('imagemPublicIds[]', img.publicId as string);
                });
                files.forEach((f) => fd2.append('image', f, f.name));

                const respFiles = await fetch(`/api/products/${productId}`, {
                  method: 'PUT',
                  headers: {
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                  },
                  body: fd2,
                });

                if (!respFiles.ok) {
                  const txt = await respFiles.text();
                  alert('Falha ao atualizar imagens: ' + txt);
                  return;
                }

                // Update ref to reflect new state after successful save
                initialImagesRef.current = existingImages;
              }

              // Refresh product from backend to obtain current imagemUrls and update previews (cache-busted)
              try {
                const refreshed = await fetch(`/api/products/${productId}`);
                if (refreshed.ok) {
                  const prodJson = await refreshed.json();
                  if (prodJson && Array.isArray(prodJson.imagemUrls)) {
                    const publicIds = Array.isArray(prodJson.imagemPublicIds) ? prodJson.imagemPublicIds : [];
                    const newImgs = prodJson.imagemUrls.map((u: string, i: number) => ({ url: appendCacheBust(u, cacheVersion), publicId: publicIds[i] }));
                    setExistingImages(newImgs);
                  } else {
                    setExistingImages((prev) => prev.map((img) => ({ ...img, url: appendCacheBust(img.url, cacheVersion) })));
                  }
                } else {
                  setExistingImages((prev) => prev.map((img) => ({ ...img, url: appendCacheBust(img.url, cacheVersion) })));
                }
              } catch (e) {
                setExistingImages((prev) => prev.map((img) => ({ ...img, url: appendCacheBust(img.url, cacheVersion) })));
              }

              // clear staged files now that update succeeded
              setFiles([]);

              success('Sucesso', 'Produto atualizado.', { autoClose: 3000 });
              onUpdated();
            } catch (err: any) {
              alert(err?.message || String(err));
            } finally {
              setLoading(false);
            }
          }} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Nome</label>
                  <input value={product.nome || ''} onChange={(e) => setProduct({...product, nome: e.target.value})} placeholder="nome" className="p-3 border rounded-lg w-full min-w-0 md:col-span-2 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Slug</label>
                  <input value={product.slug || ''} onChange={(e) => { setSlugEdited(true); setProduct({...product, slug: e.target.value}); }} placeholder="slug" className="p-3 border rounded-lg w-full min-w-0 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Preço</label>
                  <input value={String(product.preco || '')} onChange={(e) => setProduct({...product, preco: e.target.value})} placeholder="preco" className="p-3 border rounded-lg w-full min-w-0 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-gray-300">Categorias</label>
                  <CategoriesMultiSelect
                    categories={categories}
                    value={editCategorias}
                    onChange={(vals: string[]) => {
                      setEditCategorias(vals);
                      // keep first category id on product.categoria for backward compatibility
                      setProduct((prev: any) => ({ ...prev, categoria: { ...(prev?.categoria || {}), id: vals && vals.length > 0 ? vals[0] : '' } }));
                    }}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 dark:text-gray-300">
                    <input type="checkbox" checked={Boolean(product.emPromocao)} onChange={(e) => setProduct((prev: any) => ({ ...prev, emPromocao: e.target.checked }))} />
                    <span className="text-sm">Em promoção</span>
                  </label>
                </div>
                {product.emPromocao && (
                  <input value={String(product.precoPromocional || '')} onChange={(e) => setProduct((prev: any) => ({ ...prev, precoPromocional: e.target.value }))} placeholder="Preço promocional" className="p-3 border rounded-lg w-full min-w-0 md:col-span-2 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                )}
              </div>

            <div>
              <label className="block text-sm font-medium mb-1 dark:text-gray-300">Descrição</label>
              <textarea value={product.descricao || ''} onChange={(e) => setProduct({...product, descricao: e.target.value})} className="w-full p-3 border rounded-lg h-28 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">Variações</label>
              <div className="hidden sm:grid grid-cols-5 gap-2 text-sm text-gray-500 dark:text-gray-400 mb-1 px-1">
                <div>Tipo</div>
                <div>Tamanho</div>
                <div>Estoque</div>
                <div>SKU</div>
                <div>Cores</div>
              </div>
              <div className="space-y-2">
                {editVariacoes.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-5 gap-2 items-center">
                    <select value={v.tipoTamanho} onChange={(e) => setEditVariacoes(prev => { const c = [...prev]; c[idx].tipoTamanho = e.target.value; return c; })} className="p-2 border rounded min-w-0 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white">
                      <option value="NUMERICO">NUMÉRICO</option>
                      <option value="LETRA">LETRA</option>
                      <option value="UNICO">ÚNICO</option>
                    </select>
                    <input inputMode={v.tipoTamanho === 'LETRA' ? 'text' : 'numeric'} pattern={v.tipoTamanho === 'LETRA' ? '[A-Za-z]*' : '[0-9]*'} value={v.tamanho} onChange={(e) => {
                      const val = v.tipoTamanho === 'LETRA' ? e.target.value.replace(/[^A-Za-z]/g, '').toUpperCase() : e.target.value.replace(/\D+/g, '');
                      setEditVariacoes(prev => { const c = [...prev]; c[idx].tamanho = val; return c; });
                    }} placeholder="Tamanho" className="p-2 border rounded min-w-0 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                    <input type="number" value={v.estoque === 0 ? '' : (v.estoque != null ? String(v.estoque) : '')} onChange={(e) => {
                      const raw = e.target.value;
                      const val = raw === '' ? null : Number(raw);
                      setEditVariacoes(prev => { const c = [...prev]; c[idx].estoque = val; return c; });
                    }} placeholder="Quantidade" className="p-2 border rounded min-w-0 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                    <input value={v.sku} onChange={(e) => setEditVariacoes(prev => { const c = [...prev]; c[idx].sku = e.target.value; c[idx].autoSku = false; return c; })} placeholder="SKU" className="p-2 border rounded min-w-0 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                    <div className="flex items-center gap-2">
                      <input value={(v.cores || []).join(', ')} onChange={(e) => setEditVariacoes(prev => { const c = [...prev]; c[idx].cores = e.target.value.split(',').map(s => s.trim()).filter(Boolean); return c; })} placeholder="Cores (vírgula)" className="p-2 border rounded flex-1 min-w-0 dark:bg-neutral-700 dark:border-neutral-600 dark:text-white dark:placeholder-gray-400" />
                      <Button type="button" variant="destructive" size="xs" onClick={() => setEditVariacoes(prev => prev.filter((_, i) => i !== idx))}>✕</Button>
                    </div>
                  </div>
                ))}
                <div>
                    <Button type="button" variant="outline" size="sm" onClick={() => setEditVariacoes(prev => [...prev, { tipoTamanho: 'NUMERICO', tamanho: '', estoque: null, sku: '', cores: [], autoSku: true }])}>Adicionar variação</Button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 dark:text-gray-300">Fotos (máx. 5)</label>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-neutral-700 border dark:border-neutral-600 rounded-lg cursor-pointer dark:text-gray-200">
                  <ImagePlus />
                  <span className="text-sm">Selecionar fotos</span>
                  <input type="file" accept="image/*" multiple onChange={onFileChange} className="hidden" />
                </label>
                <div className="flex gap-2">
                  {existingImages.map((imgObj, i) => (
                    <div key={`exist-${i}`} className="w-20 h-20 rounded overflow-hidden border relative">
                      <img src={appendCacheBust(imgObj.url) || ''} alt={`img-${i}`} className="object-cover w-full h-full" />
                      <Button type="button" variant="ghost" size="icon-xs" onClick={() => setExistingImages(prev => prev.filter((_, j) => j !== i))} className="absolute top-1 right-1 bg-black/40 text-white hover:bg-black/60">✕</Button>
                    </div>
                  ))}
                  {files.map((f, i) => (
                    <div key={`new-${i}`} className="w-20 h-20 rounded overflow-hidden border relative">
                      <img src={URL.createObjectURL(f)} alt={f.name} className="object-cover w-full h-full" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* promo checkbox moved up next to price */}

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancelar</Button>
              <Button type="submit" variant="default" size="sm" disabled={loading}>{loading ? 'Enviando...' : 'Salvar'}</Button>
            </div>
          </form>
        )}
      </div>
      
      </div>
    );
  };

  export default AdminProductManager;
