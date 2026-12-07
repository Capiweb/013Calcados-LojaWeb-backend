"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  CheckCircle,
  ChevronDown,
  Clock,
  Eye,
  ShoppingCart,
  Star,
  Truck,
  X,
} from "lucide-react";
import { useState } from "react";

interface OrderItem {
  id: string;
  produtoId?: string;
  image: string;
  nome?: string;
  tamanho?: string;
  cor?: string;
  quantidade?: number;
  preco?: string;
}

interface Order {
  id: string;
  orderNumber: string;
  title?: string;
  thumbnail?: string;
  status: "entregue" | "em-transporte" | "em-processamento" | "pagamento-pendente";
  date: string;
  dateLabel?: string;
  trackingCode?: string;
  shippingStatus?: string;
  total: number;
  subtotal?: number;
  frete?: number;
  desconto?: number;
  items: OrderItem[];
  action?: "comprar-novamente" | "rastrear-pedido" | "none";
  endereco?: {
    rua: string;
    numero: string;
    complemento?: string;
    bairro: string;
    cidade: string;
    estado: string;
    cep: string;
  };
}

interface PedidoBackend {
  id: string;
  status: "PENDENTE" | "ENVIADO" | "ENTREGUE" | "PAGO";
  total?: string | number;
  shipping_status?: string | null;
  tracking_number?: string | null;
  criadoEm: string;
  atualizadoEm?: string;
  rua?: string;
  numero?: string;
  complemento?: string | null;
  bairro?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  itens?: Array<{
    id: string;
    quantidade: number;
    preco?: string | number;
    produtoVariacao?: {
      id: string;
      tamanho?: string;
      sku?: string;
      produto?: {
        id: string;
        nome?: string;
        imagemUrl?: string | null;
        imagemPublicId?: string | null;
      };
    };
  }>;
}

interface OrdersManagerProps {
  orders?: Order[];
  pedidos?: PedidoBackend[];
}

function transformarPedidoParaOrder(pedido: PedidoBackend): Order {
  const statusMap: Record<string, Order['status']> = {
    PENDENTE: "pagamento-pendente",
    ENVIADO: "em-transporte",
    ENTREGUE: "entregue",
    PAGO: "em-processamento",
  };

  // Choose date and label: for paid orders prefer atualizadoEm (payment time), otherwise criadoEm
  const createdDate = new Date(pedido.criadoEm);
  const updatedDate = pedido.atualizadoEm ? new Date(pedido.atualizadoEm) : null;
  const isPaid = pedido.status === "PAGO";
  const chosenDate = isPaid && updatedDate ? updatedDate : createdDate;
  const dateFormatted = chosenDate.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const dateLabel = isPaid ? "Pago em" : "Pedido em";

  // Map items
  const items: OrderItem[] = (pedido.itens || []).map(
    (it: NonNullable<PedidoBackend['itens']>[number]) => {
      const prod = it.produtoVariacao?.produto;
      return {
        id: it.id,
        produtoId: prod?.id,
        image: prod?.imagemUrl || "",
        nome: prod?.nome,
        tamanho: it.produtoVariacao?.tamanho,
        quantidade: it.quantidade,
        preco: typeof it.preco === "string" ? it.preco : it.preco?.toString(),
      };
    },
  );
  const trackingCode = pedido.tracking_number || undefined;

  // compute subtotal from items
  const subtotalNum = items.reduce((sum, it) => {
    const price = it.preco ? parseFloat(String(it.preco).replace(',', '.')) || 0 : 0;
    const qty = it.quantidade || 1;
    return sum + price * qty;
  }, 0);

  const totalNum = pedido.total
    ? typeof pedido.total === "string"
      ? parseFloat(pedido.total)
      : Number(pedido.total)
    : subtotalNum;

  // frete = total - subtotal (what remains to reach total)
  const freteNum = Number((totalNum - subtotalNum) || 0);

  const descontoNum = 0; // backend does not currently provide explicit desconto field

  // derive title and thumbnail from first item
  const firstItem = items[0];
  const title = firstItem?.nome || `Pedido ${pedido.id.slice(0, 8)}`;
  const thumbnail = firstItem?.image || "";

  // build endereco if available on pedido
  const hasAddress = Boolean(
    pedido.rua ||
    pedido.numero ||
    pedido.bairro ||
    pedido.cidade ||
    pedido.estado ||
    pedido.cep ||
    pedido.complemento
  );
  const endereco = hasAddress
    ? {
        rua: pedido.rua || "",
        numero: pedido.numero || "",
        complemento: pedido.complemento || undefined,
        bairro: pedido.bairro || "",
        cidade: pedido.cidade || "",
        estado: pedido.estado || "",
        cep: pedido.cep || "",
      }
    : undefined;

  // If there's a tracking code, treat the order as 'em-transporte' for UI
  let derivedStatus: Order['status'] = statusMap[pedido.status] || "em-processamento";
  if (trackingCode) {
    // do not override 'entregue' if backend already marked delivered
    if (derivedStatus !== 'entregue') {
      derivedStatus = 'em-transporte';
    }
  }

  return {
    id: pedido.id,
    // keep orderNumber as id for reference
    orderNumber: pedido.id,
    title,
    thumbnail,
    status: derivedStatus,
    date: dateFormatted,
  dateLabel,
    trackingCode,
    shippingStatus: pedido.shipping_status || undefined,
    total: Number.isFinite(totalNum) ? totalNum : 0,
    subtotal: Number.isFinite(subtotalNum) ? subtotalNum : 0,
    frete: Number.isFinite(freteNum) ? freteNum : 0,
    desconto: descontoNum,
    items,
    action:
      derivedStatus === "entregue"
        ? "comprar-novamente"
        : derivedStatus === "em-transporte"
        ? "rastrear-pedido"
        : "none",
  endereco,
  };
}

// ---- ReviewForm: formulário inline de avaliação por produto ----
function ReviewForm({ item, autoOpen = false, onClose, onReviewed }: { item: OrderItem; autoOpen?: boolean; onClose?: () => void; onReviewed?: (produtoId: string) => void }) {
  const [open, setOpen] = useState(autoOpen);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);

  const labels = ["", "Péssimo", "Ruim", "Regular", "Bom", "Excelente"];

  if (submitted) {
    return (
      <div className="flex items-center gap-2 mt-2 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
        <CheckCircle className="w-3.5 h-3.5 text-green-600 shrink-0" />
        <span className="text-xs text-green-700 dark:text-green-400 font-medium">
          Avaliação enviada! Obrigado pelo feedback.
        </span>
      </div>
    );
  }

  if (alreadyReviewed) {
    return (
      <div className="flex items-center gap-2 mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <Star className="w-3.5 h-3.5 text-blue-500 fill-blue-500 shrink-0" />
        <span className="text-xs text-blue-700 dark:text-blue-300 font-medium">
          Você já avaliou este produto.
        </span>
      </div>
    );
  }

  const handleSubmit = async () => {
    if (rating === 0) { setError("Selecione uma nota antes de enviar."); return; }
    if (!item.produtoId) return;
    setLoading(true);
    setError(null);
    try {
      const token =
        typeof window !== "undefined"
          ? (localStorage.getItem("authToken") || localStorage.getItem("token"))
          : null;
      if (!token) {
        setError("Sessão expirada. Faça login novamente.");
        setLoading(false);
        return;
      }
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: item.produtoId, rating, comment }),
      });
      if (res.status === 409) {
        setAlreadyReviewed(true);
        if (item.produtoId) onReviewed?.(item.produtoId);
        setTimeout(() => onClose?.(), 1800);
        return;
      }
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.message || "Erro ao enviar avaliação.");
      }
      setSubmitted(true);
      if (item.produtoId) onReviewed?.(item.produtoId);
      setTimeout(() => onClose?.(), 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao enviar avaliação.");
    } finally {
      setLoading(false);
    }
  };

  if (!open) {
    return (
      <Button variant="link" size="sm" onClick={() => setOpen(true)} className="mt-2">
        <Star className="w-3.5 h-3.5" />
        Avaliar produto
      </Button>
    );
  }

  return (
    <div className={autoOpen ? "space-y-3" : "mt-2 p-3 bg-gray-50 dark:bg-neutral-600 rounded-lg border border-[#e2e8f0] dark:border-gray-500 space-y-3"}>
      {/* Seleção de estrelas */}
      <div>
        <p className="text-xs text-[#495565] dark:text-gray-300 mb-1.5">Sua nota:</p>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Button
              key={star}
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHover(star)}
              onMouseLeave={() => setHover(0)}
              className="focus:outline-none"
            >
              <Star
                className={cn(
                  "w-6 h-6 transition-colors",
                  (hover || rating) >= star
                    ? "fill-yellow-400 text-yellow-400"
                    : "text-gray-300 dark:text-gray-500",
                )}
              />
            </Button>
          ))}
          {(hover || rating) > 0 && (
            <span className="ml-2 text-xs text-[#495565] dark:text-gray-400 font-medium">
              {labels[hover || rating]}
            </span>
          )}
        </div>
      </div>
      {/* Comentário */}
      <div>
        <p className="text-xs text-[#495565] dark:text-gray-300 mb-1">Comentário <span className="text-gray-400">(opcional)</span>:</p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Conte o que achou do produto..."
          maxLength={1000}
          rows={3}
          className="w-full text-xs p-2 rounded border border-[#e2e8f0] dark:border-gray-500 bg-white dark:bg-neutral-700 text-[#101727] dark:text-white resize-none focus:outline-none focus:ring-1 focus:ring-primary-500 placeholder:text-gray-400"
        />
        <p className="text-right text-[10px] text-gray-400 mt-0.5">{comment.length}/1000</p>
      </div>
      {error && (
        <p className="text-xs text-red-500 font-medium">{error}</p>
      )}
      <div className="flex gap-2">
        <Button
          onClick={handleSubmit}
          disabled={loading}
          variant="default"
          size="sm"
        >
          {loading ? "Enviando..." : "Enviar Avaliação"}
        </Button>
        {!autoOpen && (
          <Button
            onClick={() => { setOpen(false); setError(null); setRating(0); setHover(0); setComment(""); }}
            variant="outline"
            size="sm"
          >
            Cancelar
          </Button>
        )}
      </div>
    </div>
  );
}

export default function OrdersManager({
  orders: propOrders,
  pedidos: propPedidos,
}: OrdersManagerProps) {
  // Usar apenas os dados que vêm do perfil do usuário (propPedidos)
  // Não fazer requisição para /api/orders

  let displayOrders: Order[] = [];
  if (propPedidos && propPedidos.length > 0) {
    displayOrders = propPedidos.map(transformarPedidoParaOrder);
  } else {
    displayOrders = propOrders || [];
  }

  const shouldShowLoading = false;
  const shouldShowError = false;

  const statusConfig = {
    entregue: {
      label: "Entregue",
      color: "bg-green-50",
      borderColor: "outline-[#b8f7cf]",
      textColor: "text-[#00a63e]",
      icon: CheckCircle,
    },
    "em-transporte": {
      label: "Em Transporte",
      color: "bg-primary-500/5",
      borderColor: "outline-[#ff8900]/20",
      textColor: "text-primary-500",
      icon: Truck,
    },
    "em-processamento": {
      label: "Aguardando Envio",
      color: "bg-blue-50",
      borderColor: "outline-[#b8d7f7]",
      textColor: "text-[#0066cc]",
      icon: Clock,
    },
    "pagamento-pendente": {
      label: "Pagamento Pendente",
      color: "bg-yellow-50",
      borderColor: "outline-[#fff4ce]",
      textColor: "text-[#b36b00]",
      icon: CheckCircle,
    },
  };

  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [reviewingOrder, setReviewingOrder] = useState<Order | null>(null);
  const [reviewedProductIds, setReviewedProductIds] = useState<Set<string>>(new Set());

  const markReviewed = (produtoId: string) =>
    setReviewedProductIds((prev) => new Set(prev).add(produtoId));

  const toggleExpand = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-0">
      {/* Modal de avaliação */}
      {reviewingOrder && (() => {
        const reviewItems = reviewingOrder.items.filter((it) => it.produtoId);
        // Renderiza um modal por item ou agrupa todos
        return reviewItems.map((item) => (
          <div
            key={item.produtoId}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={() => setReviewingOrder(null)}
          >
            <div
              className="bg-white dark:bg-neutral-800 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[88vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#f2f4f6] dark:border-gray-700 shrink-0">
                <div>
                  <h3 className="text-[#101727] dark:text-white text-base font-bold font-poppins">Avaliar Produto</h3>
                  <p className="text-[#495565] dark:text-gray-400 text-xs mt-0.5">Compartilhe sua experiência</p>
                </div>
                <Button
                  onClick={() => setReviewingOrder(null)}
                  variant="ghost"
                  size="icon"
                >
                  <X className="w-4 h-4 text-[#495565] dark:text-gray-400" />
                </Button>
              </div>

              {/* Corpo: imagem à esquerda + formulário à direita */}
              <div className="flex flex-row overflow-hidden flex-1 min-h-0">
                {/* Imagem — coluna esquerda, estica verticalmente */}
                {item.image && (
                  <div className="w-1/2 shrink-0 bg-gray-100 dark:bg-neutral-700 self-stretch aspect-square">
                    <img
                      src={item.image}
                      alt={item.nome || "Produto"}
                      className="w-full h-full object-contain"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                    />
                  </div>
                )}

                {/* Formulário — coluna direita */}
                <div className="flex-1 min-w-0 overflow-y-auto px-4 py-4 border-l border-[#f2f4f6] dark:border-gray-700">
                  <p className="text-sm font-bold text-[#101727] dark:text-white leading-snug">
                    {item.nome || "Produto"}
                  </p>
                  {item.tamanho && (
                    <p className="text-xs text-[#495565] dark:text-gray-400 mt-0.5 mb-4">
                      Tamanho: {item.tamanho}
                    </p>
                  )}
                      <ReviewForm item={item} autoOpen onClose={() => setReviewingOrder(null)} onReviewed={markReviewed} />
                </div>
              </div>
            </div>
          </div>
        ));
      })()}

      {/* Header */}
  <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 px-4 sm:px-6.5 pt-4 sm:pt-6.5 pb-4 mb-6">
        <h2 className="text-[#101727] dark:text-white text-xl sm:text-2xl font-bold font-poppins mb-2">
          Meus Pedidos
        </h2>
        <p className="text-[#495565] dark:text-gray-400 text-sm sm:text-base font-normal font-roboto">
          Acompanhe o status dos seus pedidos
        </p>
        
      </div>

      {/* Orders List */}
      <div className="space-y-4 sm:space-y-6">
        {displayOrders.length === 0 ? (
          <>
            <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 px-4 sm:px-6.5 py-8 sm:py-12 text-center">
              <ShoppingCart className="w-10 sm:w-12 h-10 sm:h-12 text-[#697282] mx-auto mb-4 opacity-50" />
              <p className="text-[#495565] dark:text-gray-400 text-sm sm:text-base font-normal font-roboto">
                Você ainda não possui pedidos
              </p>
            </div>
          </>
        ) : (
          displayOrders.map((order) => {
            const config = statusConfig[order.status];
            const StatusIcon = config.icon;

            return (
              <div
                key={order.id}
                className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 overflow-hidden"
              >
                {/* Order Header */}
                  <div className={cn("px-3 sm:px-4 py-3 sm:py-2 flex flex-col sm:flex-row items-center sm:items-center justify-between", expandedOrder === order.id ? "gap-4 mb-0" : "gap-4 mb-4") }>
                    {/* Order Info with thumbnail; hide title/thumbnail/status when expanded (details show them) */}
                    {expandedOrder !== order.id ? (
                      <div className="flex-1 w-full">
                        <div className="flex items-center gap-2">
                          {order.thumbnail ? (
                            <div className="w-20 sm:w-24 h-20 sm:h-24 rounded-lg overflow-hidden shrink-0 flex items-center justify-center bg-gray-100 dark:bg-neutral-700">
                              <img
                                src={order.thumbnail}
                                alt={order.title || "Produto"}
                                className="w-[95%] h-[95%] object-cover rounded-md"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Crect fill='%23e5e7eb' width='64' height='64'/%3E%3C/svg%3E";
                                }}
                              />
                            </div>
                          ) : null}

                          <div className="flex-1 min-w-0 flex flex-col justify-center">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="text-[#101727] dark:text-white text-sm font-bold font-poppins truncate">
                                <span className="block max-w-[20ch] truncate">{order.title}</span>
                              </h3>
                              <div
                                className={cn(
                                  "flex items-center gap-1 px-2 py-1 rounded-full w-fit shadow-sm",
                                  config.color,
                                )}
                              >
                                <StatusIcon className={cn("w-3 h-3", config.textColor)} />
                                <span className={cn("text-xs font-semibold font-roboto", config.textColor)}>
                                  {config.label}
                                </span>
                              </div>
                            </div>

                            {/* show date only when collapsed */}
                            <p className="text-[#495565] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto mb-1">
                              {order.dateLabel || "Pedido em"}: {order.date}
                            </p>

                            {(order.status === 'em-transporte' || order.status === 'entregue') && order.trackingCode ? (
                              <p className="text-[#495565] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto">
                                Código de rastreio: <span className="text-primary-500 font-semibold">{order.trackingCode}</span>
                              </p>
                            ) : null}

                            {/* Product Images (hidden when expanded) - grouped inside left column */}
                            {!order.thumbnail && order.items && order.items.length > 0 && (
                              <div className="flex gap-2 mt-3 mb-4 overflow-x-auto pb-2">
                                {order.items.map((item) => (
                                  <div
                                    key={item.id}
                                    className="w-14 sm:w-16 h-14 sm:h-16 bg-gray-100 dark:bg-neutral-700 rounded-lg sm:rounded-[10px] overflow-hidden shrink-0"
                                    title={item.nome || "Produto"}
                                  >
                                    <img
                                      src={item.image}
                                      alt={item.nome || "Produto"}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src =
                                          "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Crect fill='%23e5e7eb' width='64' height='64'/%3E%3C/svg%3E";
                                      }}
                                    />
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Action Buttons (only when collapsed) - grouped inside left column */}
                            <div className={cn("flex flex-col sm:flex-row gap-2 sm:gap-3 mt-2", expandedOrder !== order.id ? "" : "hidden")}>
                              <Button
                                onClick={() => toggleExpand(order.id)}
                                variant="outline"
                                size="sm"
                                className="flex-1 sm:flex-initial"
                              >
                                <Eye className="w-4 h-4" />
                                <span className="hidden sm:inline">Ver Detalhes</span>
                                <span className="sm:hidden">Detalhes</span>
                                <ChevronDown
                                  className={cn(
                                    "w-4 h-4 transition-transform ml-auto sm:ml-0",
                                    expandedOrder === order.id ? "rotate-180" : "",
                                  )}
                                />
                              </Button>

                              {order.status === "entregue" && order.items.some((it) => it.produtoId) && (() => {
                                const reviewableItems = order.items.filter((it) => it.produtoId);
                                const allReviewed = reviewableItems.every((it) => reviewedProductIds.has(it.produtoId!));
                                if (allReviewed) {
                                  return (
                                    <div className="flex items-center justify-center gap-2 px-2 sm:px-3 py-2 bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 rounded-lg font-semibold font-roboto text-xs sm:text-sm flex-1 sm:flex-initial cursor-default select-none">
                                      <CheckCircle className="w-4 h-4" />
                                      <span>Avaliado</span>
                                    </div>
                                  );
                                }
                                return (
                                  <Button
                                    onClick={() => setReviewingOrder(order)}
                                    variant="outline"
                                    size="sm"
                                    className="border-primary-500 text-primary-500 hover:bg-primary-500/5 uppercase flex-1 sm:flex-initial"
                                  >
                                    <Star className="w-4 h-4" />
                                    <span>Avaliar</span>
                                  </Button>
                                );
                              })()}

                              {/* 'Rastrear Pedido' button removed as requested */}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 w-full" />
                    )}

                    {/* Total (hide when expanded to avoid duplication) */}
                    {expandedOrder !== order.id && (
                      <div className="text-right w-full sm:w-auto">
                        <p className="text-[#495565] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto mb-1">
                          Total
                        </p>
                        <p className="text-[#101727] dark:text-white text-xl sm:text-2xl font-bold font-poppins">
                          R$ {order.total.toFixed(2).replace(".", ",")}
                        </p>
                      </div>
                      )}
            {/* minimized button moved into expanded details */}
          </div>
                {/* Expanded Details: render inline in same card (replace summary elements) */}
                {expandedOrder === order.id && (
                  <div className="px-4 sm:px-6 py-4 sm:py-0">
                    <div className="space-y-4">
                      {/* Status pill + Order ID at top of details */}
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className={cn("flex items-center gap-1 px-2 py-1 rounded-full w-fit shadow-sm", statusConfig[order.status].color)}>
                            {(() => {
                              const C = statusConfig[order.status].icon;
                              return <C className={cn("w-3 h-3", statusConfig[order.status].textColor)} />;
                            })()}
                            <span className={cn("text-xs font-semibold font-roboto", statusConfig[order.status].textColor)}>{statusConfig[order.status].label}</span>
                            {order.status === 'em-transporte' && order.trackingCode ? (
                              <span className="ml-2 text-xs text-[#495565]">Rastreio: <span className="font-semibold text-[#101727]">{order.trackingCode}</span></span>
                            ) : null}
                          </div>
                        <div className="text-xs text-[#495565] dark:text-gray-400 sm:text-right">
                          <span className="block whitespace-normal sm:whitespace-nowrap">ID do Pedido: <span className="block sm:inline max-w-[32ch] truncate font-semibold text-[#101727] dark:text-white">{order.orderNumber}</span></span>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-[#101727] dark:text-white text-sm font-semibold font-roboto mb-2">Itens do Pedido</h4>
                        <div className="space-y-2">
                            {order.items && order.items.length > 0 ? (
                            order.items.map((item, idx) => (
                              <div key={item.id} className="flex items-center gap-3 p-3 bg-white dark:bg-neutral-700 rounded-lg border border-[#f2f4f6] dark:border-gray-600">
                                <div className="flex-1 min-w-0">
                                  <p className="text-[#101727] dark:text-white text-xs sm:text-sm font-semibold font-roboto truncate">{item.nome || `Produto ${item.id}`}</p>
                                  <div className="text-[#495565] dark:text-gray-400 text-xs font-normal font-roboto space-y-0.5 mt-1">
                                    {(item.tamanho || item.cor) && (
                                      <p>{item.tamanho && `Tamanho: ${item.tamanho}`}{item.tamanho && item.cor && " | "}{item.cor && `Cor: ${item.cor}`}</p>
                                    )}
                                    {item.quantidade && (<p>Quantidade: {item.quantidade}</p>)}
                                    {item.preco && (<p className="text-primary-500 font-semibold">R${" "}{typeof item.preco === "string" ? item.preco.replace(".", ",") : item.preco}</p>)}
                                  </div>
                                </div>
                                <div className="w-20 sm:w-24 h-20 sm:h-24 bg-gray-100 dark:bg-neutral-600 rounded overflow-hidden shrink-0 self-center ml-2">
                                  <img
                                    src={item.image || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Crect fill='%23e5e7eb' width='48' height='48'/%3E%3C/svg%3E"}
                                    alt={item.nome || "Produto"}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48'%3E%3Crect fill='%23e5e7eb' width='48' height='48'/%3E%3C/svg%3E";
                                    }}
                                  />
                                </div>
                              </div>
                            ))
                          ) : (
                            <div className="p-3 bg-gray-50 dark:bg-neutral-700 rounded-lg border border-[#f2f4f6] dark:border-gray-600"><p className="text-[#495565] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto">Nenhum item disponível</p></div>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[#101727] dark:text-white text-sm font-semibold font-roboto mb-2">
                          Informações de Entrega
                          {(order.status === 'em-transporte' || order.status === 'entregue') && order.trackingCode ? (
                            <span className="block text-xs font-normal text-[#495565] dark:text-gray-400 mt-1">Código de rastreio: <span className="text-primary-500 font-semibold">{order.trackingCode}</span></span>
                          ) : null}
                        </h4>
                        <div className="p-3 bg-white dark:bg-neutral-700 rounded-lg border border-[#f2f4f6] dark:border-gray-600">
                          {order.endereco && (order.endereco?.rua || order.endereco?.numero) ? (
                            <>
                              <p className="text-[#101727] dark:text-white text-xs sm:text-sm font-semibold font-roboto">{order.endereco?.rua && order.endereco?.numero ? `${order.endereco?.rua}, ${order.endereco?.numero}${order.endereco?.complemento ? ` - ${order.endereco?.complemento}` : ""}` : "Endereço incompleto"}</p>
                              {(order.endereco?.bairro || order.endereco?.cidade || order.endereco?.estado || order.endereco?.cep) && (
                                <p className="text-[#495565] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto">{[order.endereco?.bairro, order.endereco?.cidade && `${order.endereco?.cidade} - ${order.endereco?.estado}`, order.endereco?.cep && `CEP: ${order.endereco?.cep}`].filter(Boolean).join(", ")}</p>
                              )}
                            </>
                          ) : (
                            <p className="text-[#495565] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto">Endereço não disponível</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[#101727] dark:text-white text-sm font-semibold font-roboto mb-2">Resumo do Pedido</h4>
                        <div className="p-3 bg-white dark:bg-neutral-700 rounded-lg border border-[#f2f4f6] dark:border-gray-600 space-y-2 mb-4">
                          <div className="flex justify-between"><span className="text-[#495565] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto">Subtotal</span><span className="text-[#101727] dark:text-white text-xs sm:text-sm font-semibold font-roboto">R${" "}{order.subtotal?.toFixed(2).replace(".", ",")}</span></div>
                          <div className="flex justify-between"><span className="text-[#495565] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto">Frete</span><span className="text-[#101727] dark:text-white text-xs sm:text-sm font-semibold font-roboto">{typeof order.frete === 'number' && order.frete > 0.005 ? `R$ ${order.frete.toFixed(2).replace('.', ',')}` : 'Grátis'}</span></div>
                          {typeof order.desconto === 'number' && Math.abs(order.desconto) > 0.001 ? (<div className="flex justify-between"><span className="text-[#495565] dark:text-gray-400 text-xs sm:text-sm font-normal font-roboto">Desconto</span><span className="text-[#101727] dark:text-white text-xs sm:text-sm font-semibold font-roboto">-R${" "}{Math.abs(order.desconto).toFixed(2).replace('.', ',')}</span></div>) : null}
                          <div className="border-t border-[#f2f4f6] dark:border-gray-600 pt-2 flex justify-between"><span className="text-[#101727] dark:text-white text-xs sm:text-sm font-semibold font-roboto">Total</span><span className="text-primary-500 text-sm sm:text-base font-bold font-poppins">R$ {order.total.toFixed(2).replace(".", ",")}</span></div>
                        </div>
                      </div>

                      {/* Seção de avaliação — apenas para pedidos entregues */}
                      {order.status === "entregue" && order.items.some((it) => it.produtoId) && (
                        <div>
                          <h4 className="text-[#101727] dark:text-white text-sm font-semibold font-roboto mb-1">
                            Avaliar Produtos
                          </h4>
                          <p className="text-xs text-[#495565] dark:text-gray-400 mb-3">
                            Compartilhe sua experiência com os produtos que você recebeu.
                          </p>
                          <div className="space-y-2">
                            {order.items
                              .filter((it) => it.produtoId)
                              .map((item) => (
                                <div
                                  key={item.produtoId}
                                  className="flex items-start gap-3 p-3 bg-white dark:bg-neutral-700 rounded-lg border border-[#f2f4f6] dark:border-gray-600"
                                >
                                  {item.image ? (
                                    <div className="w-12 h-12 rounded overflow-hidden shrink-0">
                                      <img
                                        src={item.image}
                                        alt={item.nome || "Produto"}
                                        className="w-full h-full object-cover"
                                        onError={(e) => {
                                          (e.target as HTMLImageElement).style.display = "none";
                                        }}
                                      />
                                    </div>
                                  ) : null}
                                  <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-[#101727] dark:text-white truncate">
                                      {item.nome || "Produto"}
                                      {item.tamanho && (
                                        <span className="ml-1 font-normal text-[#495565] dark:text-gray-400">
                                          — Tam. {item.tamanho}
                                        </span>
                                      )}
                                    </p>
                                    <ReviewForm item={item} />
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}

                      {/* Minimizar button at the end of details */}
                      <div className="px-0">
                        <Button
                          onClick={() => toggleExpand(order.id)}
                          variant="outline"
                          size="sm"
                          className="flex-1 sm:flex-initial mb-5"
                        >
                          <span className="hidden sm:inline">Minimizar Detalhes</span>
                          <span className="sm:hidden">Minimizar</span>
                          <ChevronDown className="w-4 h-4 transition-transform ml-auto sm:ml-0 rotate-180" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
        {/* Status explanatory section shown for all users (move outside empty branch so it displays even when there are orders) */}
        <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 px-4 sm:px-[26px] py-6 sm:py-8 mt-4">
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="w-3 h-3 rounded-full bg-[#0066cc] mt-1" />
              <div>
                <p className="text-[#101727] dark:text-white text-sm font-semibold">Aguardando Envio</p>
                <p className="text-[#495565] dark:text-gray-400 text-xs">Pedido recebido e em processamento. Após a preparação, seguirá para envio.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-3 h-3 rounded-full bg-primary-500 mt-1" />
              <div>
                <p className="text-[#101727] dark:text-white text-sm font-semibold">Em Transporte</p>
                <p className="text-[#495565] dark:text-gray-400 text-xs">Pedido já saiu para entrega. O código de rastreio será exibido no pedido para acompanhamento.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-3 h-3 rounded-full bg-green-500 mt-1" />
              <div>
                <p className="text-[#101727] dark:text-white text-sm font-semibold">Entregue</p>
                <p className="text-[#495565] dark:text-gray-400 text-xs">O pedido foi entregue. Confira os detalhes ou abra suporte se necessário.</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="w-3 h-3 rounded-full bg-yellow-500 mt-1" />
              <div>
                <p className="text-[#101727] dark:text-white text-sm font-semibold">Pagamento Pendente</p>
                <p className="text-[#495565] dark:text-gray-400 text-xs">Aguardando confirmação do pagamento. Após a confirmação, o pedido seguirá para processamento.</p>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
