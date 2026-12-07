"use client";

import { Button } from "@/components/ui/button";
import ProdutosFilters, { FiltersData } from "./ProdutosFilters";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ProdutosFiltrosSidebar() {
  const router = useRouter();
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const applyFilters = (filters: FiltersData) => {
    const params = new URLSearchParams();
    if (filters.q) params.append("q", filters.q);
    if (filters.categoria) params.append("categoria", filters.categoria);
    if (filters.precoMin) params.append("precoMin", filters.precoMin);
    if (filters.precoMax) params.append("precoMax", filters.precoMax);
    if (filters.emPromocao) params.append("emPromocao", "true");
    if (filters.tamanho) params.append("tamanho", filters.tamanho);
    if (filters.emEstoque) params.append("emEstoque", "true");
    const qs = params.toString();
    router.push(`/produtos${qs ? `?${qs}` : ""}`);
  };

  return (
    <div
      className={`bg-white dark:bg-neutral-800 rounded-lg border border-gray-200 dark:border-gray-700 sticky top-4 ${showMobileFilters ? "p-6" : "p-3 w-[95%] mx-auto cursor-pointer"} md:p-6 md:w-auto md:mx-0`}
      onClick={() => { if (!showMobileFilters) setShowMobileFilters(true); }}
      role={!showMobileFilters ? "button" : undefined}
      tabIndex={!showMobileFilters ? 0 : -1}
      onKeyDown={(e) => {
        if (!showMobileFilters && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          setShowMobileFilters(true);
        }
      }}
    >
      <div className={`flex items-center ${showMobileFilters ? "justify-between mb-6" : "justify-center mb-0"}`}>
        <h2 className={`text-lg font-bold text-gray-900 dark:text-white ${!showMobileFilters ? "text-center" : "text-left"}`}>
          Filtros
        </h2>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden absolute right-4 text-gray-600 dark:text-gray-400"
          aria-label={showMobileFilters ? "Fechar filtros" : "Abrir filtros"}
          aria-expanded={showMobileFilters}
          onClick={(e) => {
            e.stopPropagation();
            setShowMobileFilters((s) => !s);
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`lucide lucide-chevron-down transition-transform ${showMobileFilters ? "rotate-180" : ""}`}
            aria-hidden="true"
          >
            <path d="m6 9 6 6 6-6"></path>
          </svg>
        </Button>
      </div>

      {/* Desktop: always visible */}
      <div className="hidden md:block">
        <ProdutosFilters
          onFilterChange={() => {}}
          onClearFilters={() => router.push("/produtos")}
          onApplyFilters={applyFilters}
        />
      </div>

      {/* Mobile: toggled */}
      {showMobileFilters && (
        <div className="md:hidden mt-2">
          <ProdutosFilters
            onFilterChange={() => {}}
            onClearFilters={() => {
              setShowMobileFilters(false);
              router.push("/produtos");
            }}
            onApplyFilters={(filters) => {
              setShowMobileFilters(false);
              applyFilters(filters);
            }}
          />
        </div>
      )}
    </div>
  );
}
