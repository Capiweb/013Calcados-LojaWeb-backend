"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
  queryParams?: Record<string, string>;
}

export default function PaginationControls({
  currentPage,
  totalPages,
  baseUrl,
  queryParams = {},
}: PaginationControlsProps) {
  const buildUrl = (page: number) => {
    const params = new URLSearchParams(queryParams);
    params.set("page", page.toString());
    return `${baseUrl}?${params.toString()}`;
  };

  const getPaginationNumbers = () => {
    const delta = 2; // Número de páginas a exibir antes e depois da página atual
    const range: number[] = [];
    const rangeWithDots: (number | string)[] = [];
    let l: number | undefined;

    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        (i >= currentPage - delta && i <= currentPage + delta)
      ) {
        range.push(i);
      }
    }

    range.forEach((i) => {
      if (l) {
        if (i - l === 2) {
          rangeWithDots.push(l + 1);
        } else if (i - l !== 1) {
          rangeWithDots.push("...");
        }
      }
      rangeWithDots.push(i);
      l = i;
    });

    return rangeWithDots;
  };

  if (totalPages <= 1) {
    return null;
  }

  const paginationNumbers = getPaginationNumbers();

  return (
    <nav
      aria-label="Paginação de produtos"
      className="flex justify-center items-center gap-2 mt-8 flex-wrap"
    >
      {/* Botão Anterior */}
      {currentPage > 1 ? (
        <Link
          href={buildUrl(currentPage - 1)}
          className="flex items-center gap-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-700 text-gray-700 dark:text-gray-200 transition focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label="Página anterior"
        >
          <ChevronLeft size={20} aria-hidden="true" />
          <span className="hidden sm:inline">Anterior</span>
        </Link>
      ) : (
        <Button
          disabled
          variant="outline"
          className="border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed"
          aria-disabled="true"
          aria-label="Página anterior desabilitada"
        >
          <ChevronLeft size={20} aria-hidden="true" />
          <span className="hidden sm:inline">Anterior</span>
        </Button>
      )}

      {/* Números de Página */}
      <div className="flex gap-1 flex-wrap justify-center">
        {paginationNumbers.map((page, index) => {
          if (page === "...") {
            return (
              <span
                key={`ellipsis-${index}`}
                className="px-3 py-2"
                aria-hidden="true"
              >
                ...
              </span>
            );
          }

          const pageNum = page as number;
          return currentPage === pageNum ? (
            <Button
              key={pageNum}
              variant="default"
              className="bg-primary-600"
              aria-current="page"
              aria-label={`Página ${pageNum}, página atual`}
            >
              {pageNum}
            </Button>
          ) : (
            <Link
              key={pageNum}
              href={buildUrl(pageNum)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-700 text-gray-700 dark:text-gray-200 transition focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-label={`Página ${pageNum}`}
            >
              {pageNum}
            </Link>
          );
        })}
      </div>

      {/* Botão Próximo */}
      {currentPage < totalPages ? (
        <Link
          href={buildUrl(currentPage + 1)}
          className="flex items-center gap-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-700 text-gray-700 dark:text-gray-200 transition focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label="Próxima página"
        >
          <span className="hidden sm:inline">Próximo</span>
          <ChevronRight size={20} aria-hidden="true" />
        </Link>
      ) : (
        <Button
          disabled
          variant="outline"
          className="border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed"
          aria-disabled="true"
          aria-label="Próxima página desabilitada"
        >
          <span className="hidden sm:inline">Próximo</span>
          <ChevronRight size={20} aria-hidden="true" />
        </Button>
      )}
    </nav>
  );
}
