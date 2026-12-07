/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Children, useEffect, useState } from "react";
import ProductCardUnified from "../Products/ProductCardUnified";
import { mapBackendProductToUnified } from "./mapeamento_produto";
import { Loader2 } from "lucide-react";
// Importando os Skeletons do seu diretório de componentes

export function ProductDetailWrapper({
  productId,
  children,
}: {
  productId: string;
  children: any;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);

        // ✅ Usar o proxy local ao invés do backend direto
        const response = await fetch(`/api/products/${productId}`, {
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          const text = await response.text();
          console.error(
            "Erro ao carregar produto por id - Status:",
            response.status,
            "StatusText:",
            response.statusText,
          );
          console.error("Corpo da resposta (quando não OK):", text.substring(0, 1000));

          // Fallback cliente: tentar buscar pelo slug presente na URL, pois o id
          // recebido do servidor pode vir inconsistênte com o produto clicado.
          try {
            if (typeof window !== "undefined") {
              const parts = window.location.pathname.split("/").filter(Boolean);
              const slug = parts[parts.length - 1];
              const bySlugResp = await fetch(`/api/products/${slug}`, {
                headers: { Accept: "application/json" },
              });
              if (bySlugResp.ok) {
                const dataBySlug = await bySlugResp.json();
                const mappedProductBySlug = mapBackendProductToUnified(dataBySlug);
                setProduct(mappedProductBySlug);
                return;
              } else {
                const txt = await bySlugResp.text();
                console.warn("Fallback bySlug did not find product:", bySlugResp.status, txt.substring(0, 200));
              }
            }
          } catch (fallbackErr: any) {
            console.error("Fallback fetch by slug failed:", fallbackErr?.message || fallbackErr);
          }

          throw new Error("Falha ao carregar produto");
        }

        const data = await response.json();
        const mappedProduct = mapBackendProductToUnified(data);
        setProduct(mappedProduct);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }
  }, [productId]);

  if (error) return <div className="p-4 text-red-500">Erro: {error}</div>;
  if (!product && !loading)
    return <div className="p-4">Produto não encontrado</div>;

  return (
    <div className="container mx-auto p-4 dark:bg-neutral-950 min-h-screen">
      {loading ? (
        // ESTADO DE LOADING (Conforme seu padrão)

        <div className="flex flex-col items-center justify-center min-h-screen gap-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary-500" />
          <span className="text-gray-600 dark:text-gray-400 text-lg font-medium">
            Carregando produto...
          </span>
        </div>
      ) : (
        // ESTADO DE SUCESSO (Conforme seu padrão)
        <div className="space-y-6">
          {/* Renderização do Produto Mapeado */}
          <ProductCardUnified
            category={product.category as "MASCULINO" | "FEMININO" }
            name={product.name}
            brand={product.brand}
            description={product.description}
            price={product.price}
            originalPrice={product.originalPrice}
            discount={product.discount}
            rating={product.rating}
            reviewCount={product.reviewCount}
            colors={product.colors}
            sizes={product.sizes}
            mainImage={product.mainImage}
            thumbnailImages={product.thumbnailImages}
            features={product.features}
            freeShippingThreshold={product.freeShippingThreshold}
            maxStock={product.maxStock}
            variacoes={product.variacoes}
          />

          {/* Renderização dos filhos passados para o wrapper */}
          {children}
        </div>
      )}
    </div>
  );
}
