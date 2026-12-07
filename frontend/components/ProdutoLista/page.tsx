"use client";

import {
  convertProdutoAPIToProduto,
  fetchProdutos,
} from "@/lib/produtos-service";
import { CardCarousel } from "@/components/CardCarousel/CardCarousel";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CardProduto } from "../CardProduto/page";
import { Produto } from "../CardProduto/typeProduto";

type ListaProdutosProps = {
  produtos?: Produto[];
  initialProdutos?: Produto[];
};

export function ListaProdutos({
  produtos: produtosIniciais = [],
  initialProdutos = [],
}: ListaProdutosProps) {
  const categoriaAtivaPadrao = "tenis";
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>(categoriaAtivaPadrao);
  const [paginaAtiva, setPaginaAtiva] = useState(1);
  // Use server-provided produtos for initial render; fall back to legacy prop
  const [produtos, setProdutos] = useState<Produto[]>(
    initialProdutos.length > 0 ? initialProdutos : produtosIniciais,
  );
  const [carregando, setCarregando] = useState(false);
  const [categorias, setCategorias] = useState<string[]>(["tenis"]);
  const [produtosPorPagina, setProdutosPorPagina] = useState<number>(15);

  // Buscar produtos da API
  // needsClientFetch stays false while server data covers the current view;
  // only flips to true when the user explicitly changes category or page.
  const needsClientFetch = useRef(initialProdutos.length === 0);

  useEffect(() => {
    if (!needsClientFetch.current) return;

    const carregarProdutos = async () => {
      setCarregando(true);
      try {
        const response = await fetchProdutos({
          categoria: categoriaAtiva === "tenis" ? undefined : categoriaAtiva,
          page: paginaAtiva,
          limit: produtosPorPagina,
        });

        if (response.produtos && response.produtos.length > 0) {
          const produtosConvertidos = response.produtos.map(
            convertProdutoAPIToProduto,
          );
          setProdutos(produtosConvertidos);
          // totalPages já não é mais necessário, será calculado no componente pai

          if (categoriaAtiva === "tenis" && paginaAtiva === 1) {
            setCategorias([
              "tenis",
              "Esportivo",
              "Social",
              "Casual",
            ]);
          }
        } else {
          // se não vier produtos, limpar lista
          setProdutos([]);
        }
      } catch (error) {
        console.error("Erro ao carregar produtos:", error);
        setProdutos([]);
      } finally {
        setCarregando(false);
      }
    };

    // only attempt to load when produtosPorPagina is set (so mobile/desktop decision made)
    if (produtosPorPagina && produtosPorPagina > 0) {
      carregarProdutos();
    }
  }, [categoriaAtiva, paginaAtiva, produtosPorPagina]);

  // Detect viewport once on mount to decide products per page
  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const isMobile = window.innerWidth <= 640; // tailwind 'sm' breakpoint
        setProdutosPorPagina(isMobile ? 16 : 15);
      }
    } catch (e) {
      // fallback keep default 15
    }
  }, []);

  const produtosPaginados = useMemo(() => {
    return produtos;
  }, [produtos]);

  // Ensure grid always ends with full rows both on mobile (2 cols) and PC (5 cols).
  // We compute how many placeholder items are needed to fill to the next multiple
  // of 2 and 5, then render the maximum so both breakpoints show full rows.
  const placeholdersCount = useMemo(() => {
    const n = produtosPaginados.length;
    if (!n) return 0;
    const needFor2 = (2 - (n % 2)) % 2; // 0 or 1
    const needFor5 = (5 - (n % 5)) % 5; // 0..4
    return Math.max(needFor2, needFor5);
  }, [produtosPaginados.length]);

  useEffect(() => {
    setPaginaAtiva(1);
  }, [categoriaAtiva]);

  // Quando a quantidade por página muda (mobile <-> desktop), resetar pagina ativa
  useEffect(() => {
    setPaginaAtiva(1);
  }, [produtosPorPagina]);

  // Funções de paginação removidas - não estão sendo usadas

  return (
    <section className="w-full space-y-6 px-4 sm:px-6 lg:px-8">
      {/* Replace category chips with brand carousel */}
      <div className="relative left-1/2 -translate-x-1/2 w-screen">
        <CardCarousel hideTitle noPadding />
      </div>

      {/* Loading State */}
      {carregando && (
        <div className="flex justify-center py-8 sm:py-10">
          <span className="loading loading-spinner loading-lg text-primary-600"></span>
        </div>
      )}

      {/* GRID DE PRODUTOS - Responsivo */}
      {!carregando && (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 items-stretch gap-4 sm:gap-6">
          {produtosPaginados.map((produto) => (
            <div key={produto.id} className="w-full h-full">
              <CardProduto
                id={produto.id}
                // Use the product's own href (no forced categoria/pagina query params)
                href={produto.href}
                images={produto.images}
                title={produto.title}
                category={produto.category}
                price={produto.price}
                oldPrice={produto.oldPrice}
                rating={produto.rating}
                badgeBottom={produto.badgeBottom}
              />
            </div>
          ))}
          {/* placeholders to complete last row on both mobile (2 cols) and desktop (5 cols) */}
          {placeholdersCount > 0 &&
            Array.from({ length: placeholdersCount }).map((_, i) => (
              <div key={`placeholder-${i}`} className="w-full h-full invisible" aria-hidden="true">
                &nbsp;
              </div>
            ))}
        </div>
      )}

      {/* Empty state */}
      {!carregando && produtosPaginados.length === 0 && (
        <div className="text-center text-gray-500 py-8 sm:py-10 text-base sm:text-lg">
          Nenhum produto encontrado nesta categoria.
        </div>
      )}

      {/* Link Ver Todos - leva para a página de produtos sem filtrar por categoria */}
      <div className="text-center pt-4 sm:pt-6">
        <Link
          href={`/produtos${paginaAtiva && paginaAtiva > 1 ? `?page=${paginaAtiva}` : ''}`}
          className="inline-block font-poppins font-semibold text-base sm:text-lg text-gray-800 dark:text-gray-200 hover:text-primary-600 hover:underline transition-colors"
        >
          Ver todos os Produtos
        </Link>
      </div>
    </section>
  );
}
