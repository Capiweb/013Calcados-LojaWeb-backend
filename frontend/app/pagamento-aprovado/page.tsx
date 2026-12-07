/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle, Home, Package, Truck } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function PagamentoAprovadoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pedidoData, setPedidoData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const pedidoId = searchParams.get("pedidoId");
    const status = searchParams.get("status");

    if (!pedidoId || status !== "aprovado") {
      setError("Dados inválidos. Redirecionando...");
      setTimeout(() => router.push("/"), 3000);
      return;
    }

    // Buscar dados do pedido
    const buscarPedido = async () => {
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("token") || localStorage.getItem("authToken")
            : null;

        if (!token) {
          throw new Error("Token não encontrado");
        }

        const response = await fetch(`/api/orders/${pedidoId}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Erro ao buscar pedido");
        }

        const data = await response.json();
        setPedidoData(data);
      } catch (err: any) {
        setError(err.message || "Erro ao carregar dados do pedido");
      } finally {
        setLoading(false);
      }
    };

    buscarPedido();
  }, [searchParams, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-b from-primary-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados do pedido...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-linear-to-b from-primary-50 to-white flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Erro</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button
            onClick={() => router.push("/")}
            className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3"
          >
            Voltar à Página Inicial
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-primary-50 to-white">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="container mx-auto max-w-6xl px-4 py-4 sm:py-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Seu Pedido foi Aprovado!
          </h1>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            Acompanhe aqui o status da sua compra
          </p>
        </div>
      </div>

      <div className="container mx-auto max-w-6xl px-4 py-8 sm:py-12">
        {/* Steps - Terceira etapa: Pagamento Concluído */}
        <div className="mb-12">
          <style>{`
            .steps-orange .step::before {
              background-color: rgb(249, 115, 22);
            }
            .steps-orange .step.step-neutral::before {
              background-color: rgb(249, 115, 22);
            }
          `}</style>
          <ul className="steps w-full steps-orange">
            <li className="step step-neutral">Pagamento Concluído</li>
            <li className="step step-neutral">Preparando Pedido</li>
            <li className="step step-neutral">Enviado</li>
            <li className="step step-neutral">Entregue</li>
          </ul>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Conteúdo Principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Card de Sucesso */}
            <div className="bg-white rounded-xl shadow-lg border-2 border-green-200 p-6 sm:p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="bg-green-100 rounded-full p-4">
                  <CheckCircle className="w-12 h-12 text-green-600" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Pagamento Confirmado!
                  </h2>
                  <p className="text-gray-600 text-sm mt-1">
                    Pedido #{pedidoData?.id || "N/A"}
                  </p>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-green-800 font-medium">
                  ✓ Seu pagamento foi processado com sucesso
                </p>
                <p className="text-green-700 text-sm mt-2">
                  Você receberá um email de confirmação em breve com todos os
                  detalhes do seu pedido.
                </p>
              </div>

              {/* Resumo do Pedido */}
              <div className="space-y-4">
                <h3 className="font-bold text-gray-900 text-lg">
                  Resumo do Pedido
                </h3>

                {/* Itens */}
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  {pedidoData?.itens && pedidoData.itens.length > 0 ? (
                    pedidoData.itens.map((item: any, index: number) => (
                      <div
                        key={index}
                        className="flex justify-between items-start py-3 border-b border-gray-200 last:border-0"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            {item.produtoNome || item.nome}
                          </p>
                          <p className="text-sm text-gray-600">
                            Qtd: {item.quantidade}
                            {item.tamanho && ` | Tam: ${item.tamanho}`}
                          </p>
                        </div>
                        <p className="font-semibold text-gray-900">
                          R${" "}
                          {Number(item.preco || 0)
                            .toFixed(2)
                            .replace(".", ",")}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600 text-sm">
                      Nenhum item encontrado
                    </p>
                  )}
                </div>

                {/* Totais */}
                <div className="border-t border-gray-200 pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold text-gray-900">
                      R${" "}
                      {Number(pedidoData?.subtotal || 0)
                        .toFixed(2)
                        .replace(".", ",")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Frete</span>
                    <span className="font-semibold text-gray-900">
                      R${" "}
                      {Number(pedidoData?.frete || 0)
                        .toFixed(2)
                        .replace(".", ",")}
                    </span>
                  </div>
                  <div className="flex justify-between bg-primary-50 -mx-4 px-4 py-3 rounded border-t-2 border-primary-200">
                    <span className="font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-primary-600">
                      R${" "}
                      {Number(pedidoData?.total || 0)
                        .toFixed(2)
                        .replace(".", ",")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Próximos Passos */}
            <div className="bg-white rounded-xl shadow-lg p-6 sm:p-8">
              <h3 className="font-bold text-gray-900 text-lg mb-4">
                Próximos Passos
              </h3>

              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary-100">
                      <CheckCircle className="w-6 h-6 text-primary-600" />
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      Pagamento Confirmado
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Seu pagamento foi processado com sucesso
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gray-100">
                      <Package className="w-6 h-6 text-gray-600" />
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      Pedido em Preparação
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Estamos preparando seu pedido para envio
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gray-100">
                      <Truck className="w-6 h-6 text-gray-600" />
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">
                      Enviado para Você
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Você receberá o código de rastreamento por email
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gray-100">
                      <Home className="w-6 h-6 text-gray-600" />
                    </div>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Entregue</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Receba seu pedido na porta de casa
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="lg:col-span-1">
            <div className="sticky top-24 space-y-4">
              {/* Informações de Entrega */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="font-bold text-gray-900 mb-4">
                  Endereço de Entrega
                </h3>
                <div className="text-sm text-gray-600 space-y-2">
                  {pedidoData?.endereco ? (
                    <>
                      <p className="font-medium text-gray-900">
                        {pedidoData.endereco.rua}, {pedidoData.endereco.numero}
                      </p>
                      {pedidoData.endereco.complemento && (
                        <p>{pedidoData.endereco.complemento}</p>
                      )}
                      <p>
                        {pedidoData.endereco.bairro} -{" "}
                        {pedidoData.endereco.cidade},{" "}
                        {pedidoData.endereco.estado}
                      </p>
                      <p className="font-semibold">
                        CEP: {pedidoData.endereco.cep}
                      </p>
                    </>
                  ) : (
                    <p className="text-gray-500">Não especificado</p>
                  )}
                </div>
              </div>

              {/* Informações de Frete */}
              {pedidoData?.frete && (
                <div className="bg-white rounded-xl shadow-lg p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Entrega</h3>
                  <div className="text-sm text-gray-600 space-y-2">
                    <p className="font-medium text-gray-900">
                      {pedidoData.frete.nome || "Frete Padrão"}
                    </p>
                    <p>Prazo: {pedidoData.frete.prazoTexto || "A informar"}</p>
                    <p>
                      Valor: R${" "}
                      {Number(pedidoData.frete.preco || 0)
                        .toFixed(2)
                        .replace(".", ",")}
                    </p>
                  </div>
                </div>
              )}

              {/* Botões de Ação */}
              <div className="space-y-2">
                <Button
                  onClick={() => {
                    const userId =
                      typeof window !== "undefined"
                        ? localStorage.getItem("userId")
                        : null;
                    if (userId) {
                      router.push(`/usuario/${userId}?tab=order`);
                    } else {
                      router.push("/login");
                    }
                  }}
                  className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold py-3"
                >
                  Meus Pedidos
                </Button>
                <Button
                  onClick={() => router.push("/produtos")}
                  variant="outline"
                  className="w-full py-3 font-semibold"
                >
                  Continuar Comprando
                </Button>
              </div>

              {/* Info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-xs text-blue-900">
                <p className="font-semibold mb-2">Precisa de ajuda?</p>
                <p>Entre em contato conosco pelo email ou telefone</p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function PagamentoAprovadoPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-linear-to-b from-primary-50 to-white flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando dados do pedido...</p>
          </div>
        </div>
      }
    >
      <PagamentoAprovadoContent />
    </Suspense>
  );
}
