"use client";

import { useState } from "react";
import SizeSelector from "./SizeSelector";

interface ProductSizeProps {
  productId: string;
  availableSizes: string[];
}

export default function ProductSize({
  productId,
  availableSizes,
}: ProductSizeProps) {
  const [selectedSize, setSelectedSize] = useState<string>("");

  const handleSizeChange = (size: string) => {
    setSelectedSize(size);
  };

  return (
    <div className="w-full max-w-md">
      <SizeSelector
        availableSizes={availableSizes}
        selectedSize={selectedSize}
        onSizeChange={handleSizeChange}
      />

      {selectedSize && (
        <div className="mt-4 p-4 bg-primary-50 rounded border border-primary-200">
          <p className="text-sm text-gray-700">
            <strong>Produto:</strong> {productId}
          </p>
          <p className="text-sm text-gray-700">
            <strong>Tamanho selecionado:</strong> {selectedSize}
          </p>
        </div>
      )}
    </div>
  );
}
