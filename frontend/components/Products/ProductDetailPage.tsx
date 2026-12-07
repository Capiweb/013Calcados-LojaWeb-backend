"use client";

import { Button } from "../ui/button";
import Image from "next/image";
import { useProduct } from "../../hooks/useProduct";

interface ProductDetailPageProps {
  productId: string;
}

export default function ProductDetailPage({
  productId,
}: ProductDetailPageProps) {
  const { data: product, loading, error } = useProduct({ id: productId });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4" />
          <p className="text-gray-600">Carregando produto...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center bg-red-50 p-6 rounded-lg border border-red-200">
          <p className="text-red-700 font-medium">Erro ao carregar produto</p>
          <p className="text-red-600 text-sm mt-2">{error}</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Produto não encontrado</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Imagem */}
        <div>
          <Image
            src={product.imagemUrl}
            alt={product.nome}
            width={500}
            height={500}
            className="w-full rounded-lg object-cover"
          />
        </div>

        {/* Detalhes */}
        <div className="space-y-6">
          <div>
            <p className="text-sm text-primary-600 font-medium">
              {product.categoria.nome}
            </p>
            <h1 className="text-3xl font-bold text-gray-900 mt-2">
              {product.nome}
            </h1>
          </div>

          <p className="text-gray-600">{product.descricao}</p>

          {/* Preço */}
          <div className="space-y-2">
            {product.emPromocao ? (
              <>
                <p className="text-sm text-gray-500 line-through">
                  R${" "}
                  {typeof product.preco === "number"
                    ? (product.preco || 0).toFixed(2)
                    : "0.00"}
                </p>
                <p className="text-3xl font-bold text-primary-600">
                  R${" "}
                  {typeof product.precoPromocional === "number"
                    ? (product.precoPromocional || 0).toFixed(2)
                    : "0.00"}
                </p>
                <p className="text-sm text-green-600 font-medium">
                  Produto em promoção!
                </p>
              </>
            ) : (
              <p className="text-3xl font-bold text-gray-900">
                R${" "}
                {typeof product.preco === "number"
                  ? (product.preco || 0).toFixed(2)
                  : "0.00"}
              </p>
            )}
          </div>

          {/* Variações */}
          {product.variacoes && product.variacoes.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900">Tamanhos e cores</h3>
              <div className="space-y-3">
                {product.variacoes.map((variacao) => (
                  <div
                    key={variacao.id}
                    className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 transition"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">
                          Tamanho: {variacao.tamanho}
                        </p>
                        {variacao.cores && variacao.cores.length > 0 && (
                          <p className="text-sm text-gray-600 mt-1">
                            Cores: {variacao.cores.join(", ")}
                          </p>
                        )}
                      </div>
                      <span
                        className={`text-sm font-medium px-3 py-1 rounded ${
                          variacao.estoque > 0
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {variacao.estoque > 0
                          ? `${variacao.estoque} em estoque`
                          : "Fora de estoque"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Botão de ação */}
          <Button className="w-full py-3 rounded-lg font-semibold" variant="default">
            Adicionar ao carrinho
          </Button>
        </div>
      </div>

      {/* Informações adicionais */}
      <div className="mt-12 border-t border-gray-200 pt-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Informações do produto
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-gray-500">SKU</p>
            <p className="text-gray-900 font-medium">
              {product.variacoes[0]?.sku || "N/A"}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Categoria</p>
            <p className="text-gray-900 font-medium">
              {product.categoria.nome}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Criado em</p>
            <p className="text-gray-900 font-medium">
              {new Date(product.criadoEm).toLocaleDateString("pt-BR")}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Atualizado em</p>
            <p className="text-gray-900 font-medium">
              {new Date(product.atualizadoEm).toLocaleDateString("pt-BR")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
