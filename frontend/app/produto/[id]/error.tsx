// app/produto/[id]/error.tsx
"use client";

import { Button } from "@/components/ui/button";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Erro na página de produto:", error);
  }, [error]);

  return (
    <div className="max-w-6xl mx-auto p-8 text-center">
      <div className="bg-red-50 border border-red-200 rounded-lg p-8">
        <h2 className="text-2xl font-bold text-red-700 mb-4">
          Ops! Algo deu errado
        </h2>
        <p className="text-gray-600 mb-6">
          Não foi possível carregar as informações do produto.
        </p>
        <div className="bg-white p-4 rounded-lg mb-6">
          <p className="text-sm text-gray-500 font-mono">
            {error.message || "Erro desconhecido"}
          </p>
        </div>
        <Button
          onClick={() => reset()}
          className="px-6 py-3 font-semibold"
        >
          Tentar novamente
        </Button>
      </div>
    </div>
  );
}
