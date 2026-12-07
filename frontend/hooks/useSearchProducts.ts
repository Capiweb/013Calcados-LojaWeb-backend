import { useEffect, useMemo, useState } from "react";

export interface SearchProductItem {
  id: string;
  nome: string;
  slug: string;
  imagemUrl?: string;
  preco?: number;
}

export function useSearchProducts(q: string, debounceMs = 250) {
  const [query, setQuery] = useState(q || "");
  const [results, setResults] = useState<SearchProductItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setQuery(q || "");
  }, [q]);

  useEffect(() => {
    if (!query || query.trim().length === 0) {
      setResults([]);
      setLoading(false);
      setError(null);
      return;
    }

    const handler = setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        params.append("q", query.trim());
        params.append("limit", "10");

        const resp = await fetch(`/api/products?${params.toString()}`);
        if (!resp.ok) {
          throw new Error(`status ${resp.status}`);
        }
        const data = await resp.json();
        // API returns produtos or produtos field depending on endpoint
        const items = Array.isArray(data.produtos) ? data.produtos : data.produtos || data || [];
        const mapped = (items as any[]).slice(0, 10).map((p) => ({
          id: p.id || p._id || p.slug || String(Math.random()),
          nome: p.nome || p.title || p.name || p.title || "",
          slug: p.slug || p.nome || p.id,
          imagemUrl: p.imagemUrl || (p.images && p.images[0]) || undefined,
          preco: p.preco ? Number(p.preco) : p.price ? Number(p.price) : undefined,
        } as SearchProductItem));
        setResults(mapped);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, debounceMs);

    return () => clearTimeout(handler);
  }, [query, debounceMs]);

  return {
    query,
    setQuery,
    results,
    loading,
    error,
  } as const;
}
