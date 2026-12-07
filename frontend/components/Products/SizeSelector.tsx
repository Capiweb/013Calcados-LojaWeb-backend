"use client";

import { Button } from "@/components/ui/button";
import { useMemo, useState } from "react";
import { useProductFilters } from "../../hooks/useProductFilters";

interface SizeSelectorProps {
  availableSizes: string[];
  selectedSize?: string;
  onSizeChange?: (size: string) => void;
  disabled?: boolean;
}

export default function SizeSelector({
  availableSizes,
  selectedSize,
  onSizeChange,
  disabled = false,
}: SizeSelectorProps) {
  const { tamanhos, loading } = useProductFilters();
  const [selected, setSelected] = useState<string | undefined>(selectedSize);

  // Mapear tamanhos disponíveis para o formato com ID
  // Filtrar apenas tamanhos adultos (>= 34) e ordenar numericamente
  const availableSizesWithId = useMemo(() => {
    if (!tamanhos || tamanhos.length === 0) return [];
    // Detect if availableSizes are numeric (shoes) or letter-based (camisetas e afins)
    const hasNonNumeric = availableSizes.some((s) => {
      const n = Number(String(s).replace(',', '.'))
      return Number.isNaN(n)
    })

    if (hasNonNumeric) {
      // For letter sizes, preserve API order but try to sort common labels (P, M, G, GG)
      const order = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'XGG']
      const uniq = Array.from(new Set(availableSizes))
      uniq.sort((a, b) => {
        const ia = order.indexOf(a as any)
        const ib = order.indexOf(b as any)
        if (ia !== -1 || ib !== -1) return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib)
        return String(a).localeCompare(String(b))
      })
      // Map to objects compatible with existing UI (id absent)
      return uniq.map((t) => ({ id: String(t), tamanho: String(t) }))
    }

    const filtered = tamanhos
      .filter((tam) => availableSizes.includes(tam.tamanho))
      .map((tam) => ({ ...tam, tamanhoStr: String(tam.tamanho).trim() }))
      .filter((tam) => {
        const n = Number(String(tam.tamanhoStr).replace(',', '.'));
        return !Number.isNaN(n) && n >= 34;
      })
      .sort((a, b) =>
        Number(String(a.tamanhoStr).replace(',', '.')) -
        Number(String(b.tamanhoStr).replace(',', '.')),
      );

    return filtered;
  }, [tamanhos, availableSizes]);

  const handleSizeSelect = (size: string) => {
    setSelected(selected === size ? undefined : size);
    onSizeChange?.(selected === size ? "" : size);
  };

  if (loading) {
    return (
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          Tamanho
        </label>
        <div className="grid grid-cols-5 gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 bg-gray-200 rounded animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (availableSizesWithId.length === 0) {
    return (
      <div className="space-y-3">
        <label className="block text-sm font-medium text-gray-700">
          Tamanho
        </label>
        <p className="text-sm text-gray-500">
          Nenhum tamanho disponível para este produto
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">Tamanho</label>
      <div className="grid grid-cols-5 gap-2">
        {availableSizesWithId.map((tam) => (
          <Button
            key={tam.id}
            onClick={() => handleSizeSelect(tam.tamanho)}
            disabled={disabled}
            variant={selected === tam.tamanho ? "default" : "outline"}
            className={`text-sm font-medium ${
              selected === tam.tamanho
                ? ""
                : "text-gray-700 hover:border-primary-500"
            }`}
            title={`Tamanho ${tam.tamanho}`}
          >
            {tam.tamanho}
          </Button>
        ))}
      </div>
      {selected && (
        <p className="text-sm text-primary-600 font-medium">
          Tamanho selecionado: {selected}
        </p>
      )}
    </div>
  );
}
