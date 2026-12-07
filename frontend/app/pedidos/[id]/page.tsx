"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { PedidoStatus, getStatusConfig, usePedido } from "@/hooks/usePedido";
import { ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

// Helpers locais para formatar telefone e extrair apenas dígitos
const onlyDigits = (s?: string) => (s ? s.replace(/\D/g, "") : "");

const formatPhoneDisplay = (value?: string) => {
  const d = onlyDigits(value);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length === 7 || d.length === 8) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  if (d.length === 9) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7, 11)}`;
};

export default function DetalhesPedidoPage() {
  const router = useRouter();
  const params = useParams();
  const pedidoId = params.id as string;
  const { isAuthenticated } = useAuth();
  const { pedido, loading, error } = usePedido(pedidoId);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
  }, [isAuthenticated, router]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <Loader2
          size={48}
          className="mx-auto text-primary-500 animate-spin mb-4"
        />
        <p className="text-gray-600">Carregando detalhes do pedido...</p>
      </div>
    );
  }

  if (error || !pedido) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p className="text-red-600 mb-4">{error || "Pedido não encontrado"}</p>
        <Button
          onClick={() => router.back()}
          className="px-6 py-2"
        >
          Voltar
        </Button>
      </div>
    );
  }

  const statusConfig = getStatusConfig(pedido.status);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Button
          onClick={() => router.back()}
          variant="link"
          className="text-primary-500 hover:text-primary-600 mb-6 text-sm sm:text-base no-underline hover:no-underline"
        >
          ← Voltar
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Coluna Principal */}
          <div className="lg:col-span-2 space-y-6">
            {/* Cabeçalho */}
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="min-w-0">
                  <h1 className="text-2xl sm:text-3xl font-bold truncate">
                    Pedido #{pedido.numero}
                  </h1>
                  <p className="text-gray-600 text-sm sm:text-base mt-1">
                    Realizado em{" "}
                    {new Date(pedido.dataCompra).toLocaleDateString("pt-BR", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${statusConfig.bgColor} ${statusConfig.color}`}
                >
                  {statusConfig.iconEmoji} {statusConfig.label}
                </span>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow">
              <h2 className="text-lg sm:text-xl font-bold mb-6">
                Status do Pedido
              </h2>
              <PedidoTimeline pedido={pedido} />
            </div>

            {/* Itens do Pedido */}
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow">
              <h2 className="text-lg sm:text-xl font-bold mb-6">Produtos</h2>
              <div className="space-y-3">
                {pedido.items && pedido.items.length > 0 ? (
                  pedido.items.map((item, idx) => (
                    <div key={`${item.id}-${idx}`}>
                      <Button
                        onClick={() =>
                          setExpandedItem(
                            expandedItem === `${item.id}-${idx}`
                              ? null
                              : `${item.id}-${idx}`
                          )
                        }
                        variant="ghost"
                        className="w-full flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 text-left"
                      >
                        {item.imagem && (
                          <Image
                            src={item.imagem}
                            alt={item.nome}
                            width={64}
                            height={64}
                            className="object-cover rounded w-16 h-16"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm sm:text-base truncate">
                            {item.nome}
                          </p>
                          <p className="text-xs sm:text-sm text-gray-600">
                            Qtd: {item.quantidade} × R$ {item.preco.toFixed(2)}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-bold text-sm sm:text-base">
                            R$ {(item.preco * item.quantidade).toFixed(2)}
                          </p>
                          {expandedItem === `${item.id}-${idx}` ? (
                            <ChevronUp
                              size={20}
                              className="text-gray-600 ml-auto"
                            />
                          ) : (
                            <ChevronDown
                              size={20}
                              className="text-gray-600 ml-auto"
                            />
                          )}
                        </div>
                      </Button>

                      {expandedItem === `${item.id}-${idx}` && (
                        <div className="border border-t-0 border-gray-200 p-4 bg-gray-50 rounded-b-lg text-xs sm:text-sm text-gray-600 space-y-2">
                          <p>
                            <strong>Produto ID:</strong> {item.id}
                          </p>
                          <p>
                            <strong>Quantidade:</strong> {item.quantidade}
                          </p>
                          <p>
                            <strong>Valor Unitário:</strong> R${" "}
                            {item.preco.toFixed(2)}
                          </p>
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600 text-sm">
                    Nenhum item neste pedido
                  </p>
                )}
              </div>
            </div>

            {/* Ações */}
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow">
              <h2 className="text-lg sm:text-xl font-bold mb-4">Ações</h2>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="outline" className="flex items-center justify-center gap-2 flex-1 sm:flex-none px-4 py-2 text-sm sm:text-base">
                  📥 Baixar NF
                </Button>
                <Button variant="outline" className="flex items-center justify-center gap-2 flex-1 sm:flex-none px-4 py-2 text-sm sm:text-base">
                  💬 Contato
                </Button>
              </div>
            </div>
          </div>

          {/* Coluna Lateral: Resumo */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 sm:p-8 rounded-lg shadow space-y-6 sticky top-4">
              {/* Endereço de Entrega */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span>📍</span>
                  <h3 className="font-bold">Endereço de Entrega</h3>
                </div>
                <div className="text-xs sm:text-sm text-gray-600 space-y-1 bg-gray-50 p-3 rounded">
                  <p>
                    {pedido.dataCompra?.split("T")[0]
                      ? new Date(pedido.dataCompra).toLocaleDateString("pt-BR")
                      : "Data não disponível"}
                  </p>
                </div>
                {/* Telefone / WhatsApp do cliente */}
                {(
                  pedido.usuario?.telefone ||
                  // fallback caso backend use outro nome
                  (pedido as any)?.telefone ||
                  pedido.usuario?.phone
                ) && (
                  <div className="mt-3 p-3 bg-green-50 rounded border-l-4 border-green-500">
                    <p className="text-xs font-semibold text-green-700 mb-1">
                      Contato
                    </p>
                    <div className="flex items-center gap-2">
                      <p className="text-xs sm:text-sm text-green-900 font-mono">
                        {formatPhoneDisplay(
                          pedido.usuario?.telefone || (pedido as any)?.telefone || pedido.usuario?.phone,
                        )}
                      </p>
                      <a
                        href={`https://wa.me/${onlyDigits(
                          pedido.usuario?.telefone || (pedido as any)?.telefone || pedido.usuario?.phone,
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center p-1 rounded hover:bg-green-100"
                        title="Abrir WhatsApp"
                      >
                        {/* WhatsApp SVG pequeno */}
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="text-green-600"
                        >
                          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-4.5-1.2L3 21l1.9-5.7A8.38 8.38 0 0 1 4 11.5 8.5 8.5 0 0 1 12.5 3 8.5 8.5 0 0 1 21 11.5z" />
                          <path d="M17.5 14.5c-.5 0-1-.1-1.4-.2a2.6 2.6 0 0 0-1.6.1c-.3.1-.6.3-.9.3-.2 0-.5 0-.8-.1-.9-.3-1.9-1.1-2.6-1.9-.6-.7-1.1-1.7-1.1-2.7 0-.5.1-1 .3-1.4.2-.4.5-.6.9-.6h.9c.4 0 .8.1 1.2.3.4.2.8.5 1 .9.1.2.1.4.2.6.1.4 0 .8-.1 1.1-.1.4-.2.6-.3.9-.1.3 0 .6.2.9.4.6 1.1 1.2 1.9 1.6.5.3 1 .4 1.6.4.1 0 .3 0 .5 0" />
                        </svg>
                      </a>
                    </div>
                  </div>
                )}
                {pedido.numeroRastreamento && (
                  <div className="mt-3 p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                    <p className="text-xs font-semibold text-blue-600 mb-1">
                      RASTREAMENTO
                    </p>
                    <p className="text-xs sm:text-sm text-blue-900 font-mono break-all">
                      {pedido.numeroRastreamento}
                    </p>
                  </div>
                )}
              </div>

              {/* Resumo de Valores */}
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span>💳</span>
                  <h3 className="font-bold">Resumo de Valores</h3>
                </div>
                <div className="space-y-2 text-xs sm:text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>R$ {(pedido.total * 0.8).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Frete</span>
                    <span className="text-green-600">Grátis</span>
                  </div>
                  <div className="border-t pt-2 mt-2 flex justify-between font-bold">
                    <span>Total</span>
                    <span className="text-primary-500">
                      R$ {pedido.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Informações Adicionais */}
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded text-xs sm:text-sm text-blue-700">
                <p className="font-semibold mb-2">
                  📦 Data Prevista de Entrega
                </p>
                <p>
                  {new Date(pedido.dataPrevistEntrega).toLocaleDateString(
                    "pt-BR",
                    {
                      weekday: "short",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    }
                  )}
                </p>
              </div>

              {/* Botão de Rastreamento Externo */}
              {pedido.numeroRastreamento && (
                <Button className="w-full font-semibold text-sm sm:text-base">
                  📍 Rastrear
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Componente para mostrar timeline do pedido
 */
function PedidoTimeline({ pedido }: { pedido: PedidoStatus }) {
  const etapas = [
    { status: "pendente", label: "Pedido Pendente" },
    { status: "confirmado", label: "Pedido Confirmado" },
    { status: "pago", label: "Pagamento Aprovado" },
    { status: "enviado", label: "Pedido Enviado" },
    { status: "entregue", label: "Entregue" },
  ];

  const statusOrder: Record<string, number> = {
    pendente: 0,
    confirmado: 1,
    pago: 2,
    enviado: 3,
    entregue: 4,
    cancelado: 5,
  };

  const pedidoStatusIndex = statusOrder[pedido.status] ?? 0;

  return (
    <div className="space-y-4">
      {etapas.map((etapa, idx) => (
        <div key={etapa.status} className="flex gap-4">
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                idx <= pedidoStatusIndex
                  ? "bg-primary-500 text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              {idx < pedidoStatusIndex ? "✓" : idx + 1}
            </div>
            {idx < etapas.length - 1 && (
              <div
                className={`w-1 h-12 mt-1 ${
                  idx < pedidoStatusIndex ? "bg-primary-500" : "bg-gray-200"
                }`}
              />
            )}
          </div>
          <div className="pb-6">
            <p
              className={`font-semibold ${
                idx <= pedidoStatusIndex ? "text-gray-900" : "text-gray-500"
              }`}
            >
              {etapa.label}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {idx === pedidoStatusIndex ? "Em progresso" : "Concluído"}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
