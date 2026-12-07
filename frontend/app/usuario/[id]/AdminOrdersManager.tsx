"use client";

import { Button } from "@/components/ui/button";
import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Eye, X, Search, Trash2, Loader2, AlertCircle, RefreshCw, ChevronDown, Check, Package } from "lucide-react";

const ITEMS_PER_PAGE = 10;

interface AdminOrder {
  id: string;
  usuarioId: string;
  status: string;
  total?: string | number;
  rua?: string;
  numero?: string;
  complemento?: string | null;
  bairro?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  criadoEm?: string;
  atualizadoEm?: string;
  shipping_status?: string | null;
  tracking_number?: string | null;
  itens?: any[];
  pagamento?: any;
  usuario?: any;
}

export default function AdminOrdersManager() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<AdminOrder | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [filtroNome, setFiltroNome] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [filtroPeriodo, setFiltroPeriodo] = useState("");
  const [filtroPeriodoOpen, setFiltroPeriodoOpen] = useState(false);
  const dropdownPeriodoRef = useRef<HTMLDivElement>(null);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [deletandoId, setDeletandoId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [retryingShipment, setRetryingShipment] = useState<string | null>(null);
  const [forcingTracking, setForcingTracking] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
      if (!token) throw new Error("Token não encontrado");

      // Get all orders with higher limit to ensure we get everything
      const res = await fetch(`/api/orders/admin?limit=1000`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Falha ao buscar pedidos: ${res.status}`);
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.message || "Erro desconhecido");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownPeriodoRef.current && !dropdownPeriodoRef.current.contains(e.target as Node)) {
        setFiltroPeriodoOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const openDetail = async (id: string) => {
    setDetailLoading(true);
    setSelected(null);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
      if (!token) throw new Error("Token não encontrado");
      const res = await fetch(`/api/orders/admin/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Falha ao buscar pedido: ${res.status}`);
      const data = await res.json();
      setSelected(data);
    } catch (err: any) {
      setError(err?.message || "Erro ao carregar detalhe");
    } finally {
      setDetailLoading(false);
    }
  };

  const STATUS_OPTIONS = [
    { value: "PENDENTE", label: "Pendente" },
    { value: "PAGO", label: "Pago" },
    { value: "ENVIADO", label: "Enviado" },
    { value: "ENTREGUE", label: "Entregue" },
    { value: "CANCELADO", label: "Cancelado" },
  ];

  const PERIODO_OPTIONS = [
    { value: "", label: "Todos os períodos" },
    { value: "hoje", label: "Hoje" },
    { value: "7dias", label: "Últimos 7 dias" },
    { value: "14dias", label: "Últimos 14 dias" },
    { value: "mes", label: "Esse mês" },
    { value: "ano", label: "Esse ano" },
  ];

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingStatus(orderId);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
      if (!token) throw new Error("Token não encontrado");
      const res = await fetch(`/api/orders/admin/${orderId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.message || `Falha ao atualizar status: ${res.status}`);
      }
      setToast({ message: "Status atualizado com sucesso", type: "success" });
      fetchOrders();
      if (selected?.id === orderId) {
        setSelected((prev) => prev ? { ...prev, status: newStatus } : prev);
      }
    } catch (err: any) {
      setToast({ message: err?.message || "Erro ao atualizar status", type: "error" });
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleRetryShipment = async (orderId: string) => {
    setRetryingShipment(orderId);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
      if (!token) throw new Error("Token não encontrado");
      const res = await fetch(`/api/orders/admin/${orderId}/shipment/retry`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.error || `Falha ao retentar: ${res.status}`);
      }
      setToast({ message: "Job de criação de etiqueta disparado!", type: "success" });
      fetchOrders();
    } catch (err: any) {
      setToast({ message: err?.message || "Erro ao retentar etiqueta", type: "error" });
    } finally {
      setRetryingShipment(null);
    }
  };

  const handleForceTracking = async () => {
    setForcingTracking(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
      if (!token) throw new Error("Token não encontrado");
      const res = await fetch(`/api/orders/admin/force-tracking`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err?.error || `Falha ao forçar tracking: ${res.status}`);
      }
      const data = await res.json();
      setToast({ message: data.message || "Sincronização de tracking concluída!", type: "success" });
      fetchOrders();
    } catch (err: any) {
      setToast({ message: err?.message || "Erro ao forçar tracking", type: "error" });
    } finally {
      setForcingTracking(false);
    }
  };

  const handleDeletarPedido = async (orderId: string) => {
    setDeletandoId(orderId);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("authToken") : null;
      if (!token) throw new Error("Token não encontrado");
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`Falha ao deletar pedido: ${res.status}`);
      setToast({ message: "Pedido deletado com sucesso", type: "success" });
      fetchOrders();
    } catch (err: any) {
      setToast({ message: err?.message || "Erro ao deletar pedido", type: "error" });
    } finally {
      setDeletandoId(null);
      setDeleteConfirmId(null);
    }
  };

  const ordersFiltrados = useMemo(() => {
    let resultado = [...orders];

    if (filtroNome.trim()) {
      const nome = filtroNome.toLowerCase().trim();
      resultado = resultado.filter((o) =>
        o.usuario?.nome?.toLowerCase().includes(nome) ||
        o.usuario?.email?.toLowerCase().includes(nome) ||
        o.id.toLowerCase().includes(nome)
      );
    }

    if (filtroStatus) {
      resultado = resultado.filter((o) => o.status === filtroStatus);
    }

    if (filtroPeriodo) {
      const agora = new Date();
      let inicio: Date | null = null;

      if (filtroPeriodo === "hoje") {
        inicio = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
      } else if (filtroPeriodo === "7dias") {
        inicio = new Date(agora);
        inicio.setDate(agora.getDate() - 7);
        inicio.setHours(0, 0, 0, 0);
      } else if (filtroPeriodo === "14dias") {
        inicio = new Date(agora);
        inicio.setDate(agora.getDate() - 14);
        inicio.setHours(0, 0, 0, 0);
      } else if (filtroPeriodo === "mes") {
        inicio = new Date(agora.getFullYear(), agora.getMonth(), 1);
      } else if (filtroPeriodo === "ano") {
        inicio = new Date(agora.getFullYear(), 0, 1);
      }

      if (inicio) {
        resultado = resultado.filter((o) => o.criadoEm && new Date(o.criadoEm) >= inicio!);
      }
    }

    return resultado;
  }, [orders, filtroNome, filtroStatus, filtroPeriodo]);

  const totalPaginas = Math.ceil(ordersFiltrados.length / ITEMS_PER_PAGE);
  const ordersPaginados = ordersFiltrados.slice(
    (paginaAtual - 1) * ITEMS_PER_PAGE,
    paginaAtual * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setPaginaAtual(1);
  }, [filtroNome, filtroStatus, filtroPeriodo]);

  return (
    <div className="w-full px-4 sm:px-6 lg:px-0">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[9999] max-w-[calc(100%-2rem)] sm:max-w-sm w-full animate-in fade-in slide-in-from-top duration-300">
          <div className={cn(
            "bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-neutral-700 p-4 flex items-start gap-3 transition-all",
            toast.type === "success" ? "border-l-4 border-l-green-500" : "border-l-4 border-l-primary-500"
          )}>
            <div className={cn(
              "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center",
              toast.type === "success" ? "bg-green-50 dark:bg-green-900/30 text-green-600" : "bg-primary-50 dark:bg-primary-900/30 text-primary-600"
            )}>
              <AlertCircle size={18} />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <p className={cn(
                "font-semibold text-sm leading-snug",
                toast.type === "success" ? "text-gray-900 dark:text-white" : "text-gray-900 dark:text-white"
              )}>
                {toast.message}
              </p>
            </div>
            <Button
              onClick={() => setToast(null)}
              variant="ghost"
              size="icon"
              className="-mt-1 -mr-1"
              aria-label="Fechar"
            >
              <X size={16} />
            </Button>
          </div>
        </div>
      )}
      <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-neutral-700 px-4 sm:px-6.5 pt-4 sm:pt-6.5 pb-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-[#101727] dark:text-white text-xl sm:text-2xl font-bold font-poppins mb-2">Pedidos Gerais</h2>
            <p className="text-[#495565] dark:text-gray-400 text-sm sm:text-base font-normal font-roboto">Gerencie e visualize todos os pedidos</p>
          </div>
          <Button
            onClick={handleForceTracking}
            disabled={forcingTracking}
            className="bg-primary-600 hover:bg-primary-700 text-white"
          >
            {forcingTracking ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : (
              <>
                <Package className="w-4 h-4 mr-2" />
                Gerar Rastreio
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-neutral-700 px-4 sm:px-6.5 py-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6b7680]" />
            <input
              type="text"
              placeholder="Buscar por cliente, email ou ID..."
              value={filtroNome}
              onChange={(e) => setFiltroNome(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border-2 border-[#f2f4f6] dark:border-neutral-600 bg-white dark:bg-neutral-700 text-[#101727] dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            />
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mt-3">
          <CustomSelect
            value={filtroStatus}
            onChange={setFiltroStatus}
            options={STATUS_OPTIONS}
            placeholder="Todos os status"
          />
          <div ref={dropdownPeriodoRef} className="relative">
            <button
              type="button"
              onClick={() => setFiltroPeriodoOpen((prev) => !prev)}
              className={cn(
                "px-4 py-2 rounded-lg border-2 text-sm flex items-center gap-2 min-w-[180px] text-left transition-colors",
                filtroPeriodoOpen
                  ? "border-primary-500 ring-2 ring-primary-500/20"
                  : "border-[#f2f4f6] dark:border-neutral-600",
                filtroPeriodo
                  ? "bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border-primary-300 dark:border-primary-700"
                  : "bg-white dark:bg-neutral-700 text-[#101727] dark:text-white"
              )}
            >
              <span className="flex-1 truncate">
                {filtroPeriodo
                  ? PERIODO_OPTIONS.find((o) => o.value === filtroPeriodo)?.label
                  : "Todos os períodos"}
              </span>
              <ChevronDown className={cn("w-4 h-4 shrink-0 transition-transform", filtroPeriodoOpen && "rotate-180")} />
            </button>
            {filtroPeriodoOpen && (
              <ul className="absolute z-50 mt-1 w-full bg-white dark:bg-neutral-800 border-2 border-[#f2f4f6] dark:border-neutral-600 rounded-lg shadow-lg py-1 max-h-60 overflow-auto">
                {PERIODO_OPTIONS.map((opt) => (
                  <li key={opt.value}>
                    <button
                      type="button"
                      onClick={() => {
                        setFiltroPeriodo(opt.value);
                        setFiltroPeriodoOpen(false);
                      }}
                      className={cn(
                        "w-full px-4 py-2 text-sm text-left flex items-center justify-between gap-2 transition-colors",
                        filtroPeriodo === opt.value
                          ? "bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium"
                          : "text-[#101727] dark:text-white hover:bg-gray-50 dark:hover:bg-neutral-700"
                      )}
                    >
                      <span>{opt.label}</span>
                      {filtroPeriodo === opt.value && <Check className="w-4 h-4 shrink-0" />}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {(filtroNome || filtroStatus || filtroPeriodo) && (
            <Button
              onClick={() => { setFiltroNome(""); setFiltroStatus(""); setFiltroPeriodo(""); }}
              variant="outline"
              size="sm"
            >
              <X className="w-4 h-4" />
              Limpar
            </Button>
          )}
        </div>
        <p className="text-xs text-[#6b7680] dark:text-gray-400 mt-2">
          {ordersFiltrados.length} pedido(s) encontrado(s) de {orders.length} total
        </p>
      </div>

      {loading ? (
        <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-neutral-700 px-4 sm:px-6.5 py-8 text-center dark:text-gray-300">Carregando...</div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-300 rounded-xl p-4">{error}</div>
      ) : ordersFiltrados.length === 0 ? (
        <div className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-neutral-700 px-4 sm:px-6.5 py-8 text-center dark:text-gray-300">
          {orders.length === 0 ? "Nenhum pedido encontrado" : "Nenhum pedido corresponde aos filtros"}
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {ordersPaginados.map((o) => (
              <div key={o.id} className="bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl border-2 border-[#f2f4f6] dark:border-neutral-700 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#101727] dark:text-white truncate">{o.usuario?.nome ?? o.usuarioId}</p>
                  <p className="text-xs text-[#495565] dark:text-gray-400 truncate">{o.id} • R$ {Number(o.total || 0).toFixed(2).replace('.', ',')}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:flex-shrink-0 self-end sm:self-auto">
                  <CustomSelect
                    value={o.status}
                    onChange={(v) => handleStatusChange(o.id, v)}
                    options={STATUS_OPTIONS}
                    placeholder="Status"
                    disabled={updatingStatus === o.id}
                    compact
                  />
                  <Button onClick={() => openDetail(o.id)} variant="outline" size="sm">
                    <Eye className="w-4 h-4" />
                    Detalhes
                  </Button>
                  {o.status === 'PAGO' && (o.shipping_status === 'FAILED' || o.shipping_status === null) && (
                    <Button
                      onClick={() => handleRetryShipment(o.id)}
                      disabled={retryingShipment === o.id}
                      variant="outline"
                      size="sm"
                      title="Gerar etiqueta no carrinho"
                      className="border-amber-400 text-amber-700 hover:bg-amber-50 dark:border-amber-600 dark:text-amber-400 dark:hover:bg-amber-950"
                    >
                      {retryingShipment === o.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <RefreshCw className="w-4 h-4" />
                      )}
                      {retryingShipment === o.id ? "" : "Gerar"}
                    </Button>
                  )}
                  <Button
                    onClick={() => setDeleteConfirmId(o.id)}
                    disabled={deletandoId === o.id}
                    variant="default"
                    size="sm"
                    title="Deletar pedido"
                  >
                    {deletandoId === o.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                    {deletandoId === o.id ? "" : "Deletar"}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Paginação */}
          {totalPaginas > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <Button
                onClick={() => setPaginaAtual((p) => Math.max(1, p - 1))}
                disabled={paginaAtual === 1}
                variant="outline"
                size="sm"
              >
                Anterior
              </Button>
              {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((page) => (
                <Button
                  key={page}
                  onClick={() => setPaginaAtual(page)}
                  variant={page === paginaAtual ? "default" : "outline"}
                  size="icon"
                >
                  {page}
                </Button>
              ))}
              <Button
                onClick={() => setPaginaAtual((p) => Math.min(totalPaginas, p + 1))}
                disabled={paginaAtual === totalPaginas}
                variant="outline"
                size="sm"
              >
                Próxima
              </Button>
            </div>
          )}
        </>
      )}

      {/* Modal de Confirmação de Deleção */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => !deletandoId && setDeleteConfirmId(null)}>
          <div
            className="bg-white dark:bg-neutral-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-5 text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary-500/10 dark:bg-primary-500/20 flex items-center justify-center">
                <Trash2 className="w-7 h-7 text-primary-500" />
              </div>
              <h3 className="text-[#101727] dark:text-white text-lg font-bold font-poppins mb-2">
                Deletar Pedido
              </h3>
              <p className="text-[#495565] dark:text-gray-400 text-sm font-roboto leading-relaxed">
                Tem certeza que deseja deletar este pedido? Esta ação não pode ser desfeita.
              </p>
            </div>
            <div className="px-6 pb-6 flex gap-3">
              <Button
                onClick={() => !deletandoId && setDeleteConfirmId(null)}
                disabled={!!deletandoId}
                variant="outline"
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                onClick={() => handleDeletarPedido(deleteConfirmId)}
                disabled={!!deletandoId}
                variant="default"
                className="flex-1"
              >
                {deletandoId === deleteConfirmId ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Deletando...
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    Deletar
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 overflow-y-auto">
          {/* align to top on small screens so content is reachable; center on larger screens */}
          <div className="min-h-screen flex items-start sm:items-center justify-center px-4 py-8">
            <div className="bg-white dark:bg-neutral-800 max-w-4xl w-full rounded-2xl p-6 shadow-lg border border-[#eef2f5] dark:border-neutral-700 max-h-[90vh] flex flex-col overflow-y-auto">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-bold text-[#101727] dark:text-white">Pedido {selected.id.slice(0, 8)}...</h3>
                <p className="text-sm text-[#6b7680] dark:text-gray-400">Cliente: <span className="font-medium text-[#101727] dark:text-gray-200">{selected.usuario?.nome ?? selected.usuarioId}</span></p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <CustomSelect
                  value={selected.status}
                  onChange={(v) => handleStatusChange(selected.id, v)}
                  options={STATUS_OPTIONS}
                  placeholder="Status"
                  disabled={updatingStatus === selected.id}
                />
                {selected.status === 'PAGO' && selected.shipping_status === 'FAILED' && (
                  <Button
                    onClick={() => handleRetryShipment(selected.id)}
                    disabled={retryingShipment === selected.id}
                    variant="outline"
                    size="sm"
                    title="Retentar criação de etiqueta"
                    className="border-amber-400 text-amber-700 hover:bg-amber-50 dark:border-amber-600 dark:text-amber-400 dark:hover:bg-amber-950"
                  >
                    {retryingShipment === selected.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                    {retryingShipment === selected.id ? "" : "Gerar"}
                  </Button>
                )}
                {/* Close button: prominent on mobile, subtle on larger screens */}
                <Button
                  onClick={() => setSelected(null)}
                  variant="default"
                  size="icon"
                  className="sm:bg-transparent sm:text-[#495565] sm:border-0 sm:hover:bg-transparent sm:shadow-none"
                  aria-label="Fechar modal"
                >
                  <X className="w-8 h-8 sm:w-6 sm:h-6" />
                </Button>
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {/* Order summary + Items (merged) */}
              <div className="bg-white dark:bg-neutral-900 p-4 rounded-lg border border-[#f2f4f6] dark:border-neutral-700 flex flex-col">
                {/* Rastreio (mostra apenas se existir e status passou de PAGO) */}
                { (selected.status === "ENVIADO" || selected.status === "ENTREGUE") && (selected.tracking_number || selected.shipping_status) ? (
                  <div className="mb-3 text-sm text-[#6b7680]">
                    <div className="text-sm text-[#6b7680] dark:text-gray-400 mb-3">Rastreio</div>
                    <div className="text-sm text-[#495565] dark:text-gray-300">{selected.tracking_number ?? selected.shipping_status}</div>
                  </div>
                ) : null }

                <hr className="my-4 border-t border-[#f2f4f6] dark:border-neutral-700" />

                <div>
                  {/* items list - compute subtotal and frete */}
                  {(() => {
                    const displayedItems = Array.isArray(selected.itens) ? selected.itens.slice() : [];
                    const parseNumber = (v: any) => {
                      if (v === undefined || v === null) return 0;
                      if (typeof v === 'number') return v;
                      if (typeof v === 'string') return Number(String(v).replace(',', '.')) || 0;
                      return 0;
                    };

                    const subtotal = displayedItems.reduce((sum: number, it: any) => {
                      const price = parseNumber(it.preco ?? it.produtoVariacao?.produto?.preco ?? it.produtoVariacao?.preco);
                      const qty = Number(it.quantidade ?? 1);
                      return sum + price * qty;
                    }, 0);

                    const total = parseNumber(selected.total);
                    const frete = Math.max(0, Number((total - subtotal).toFixed(2)));

                    const formatBR = (n: number) => n.toFixed(2).replace('.', ',');

                    return (
                      <>
                        <div className="text-sm text-[#6b7680] dark:text-gray-400 mb-3">Itens ({displayedItems.length})</div>

                        <div className="space-y-3 max-h-30 overflow-y-auto pr-2 hide-scrollbar">
                          {displayedItems.length > 0 ? (
                            displayedItems.map((it: any) => {
                              const produto = it.produtoVariacao?.produto || {};
                              const imageSrc = produto.imagemUrl || produto.imagem || '/Logo.svg';
                              return (
                                <div key={it.id} className="flex items-center gap-4 p-3 bg-white dark:bg-neutral-800 border border-[#f5f7f8] dark:border-neutral-700 rounded-lg h-20">
                                  <div className="w-16 h-16 relative rounded overflow-hidden bg-gray-100 dark:bg-neutral-700 shrink-0">
                                    <Image src={imageSrc} alt={produto.nome || it.id} fill sizes="64px" className="object-cover" />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="font-semibold text-sm text-[#101727] dark:text-white truncate">{produto.nome ?? it.id}</div>
                                    <div className="text-xs text-[#6b7680] dark:text-gray-400">{it.produtoVariacao?.tamanho ? `Tamanho: ${it.produtoVariacao.tamanho}` : ''}{it.sku ? ` • ${it.sku}` : ''}</div>
                                  </div>
                                  <div className="text-sm text-[#101727] dark:text-gray-200 font-medium whitespace-nowrap">x{it.quantidade}</div>
                                  <div className="text-sm text-[#101727] dark:text-white font-semibold">R$ {formatBR(parseNumber(it.preco ?? produto.preco))}</div>
                                </div>
                              );
                            })
                          ) : (
                            <div className="p-4 bg-white dark:bg-neutral-800 border border-[#f5f7f8] dark:border-neutral-700 rounded-lg text-sm text-[#6b7680] dark:text-gray-400">Nenhum item informado</div>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-3 mt-3 text-sm text-[#6b7680] dark:text-gray-400">
                          <div>Subtotal</div>
                          <div className="text-right font-medium text-[#101727] dark:text-white">R$ {formatBR(subtotal)}</div>
                          <div>Frete</div>
                          <div className="text-right font-medium text-[#101727] dark:text-white">R$ {formatBR(frete)}</div>
                          <div className="text-sm font-medium text-[#101727] dark:text-gray-200">Total</div>
                          <div className="text-right font-semibold text-[#101727] dark:text-white">R$ {formatBR(total)}</div>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Cliente */}
              <div className="bg-white dark:bg-neutral-900 p-4 rounded-lg border border-[#f2f4f6] dark:border-neutral-700">
                <div className="text-xs text-[#6b7680] dark:text-gray-400">Cliente</div>
                <div className="mt-2 text-sm text-[#101727] dark:text-white font-medium">{selected.usuario?.nome ?? selected.usuarioId}</div>
                {selected.usuario?.email && <div className="text-xs text-[#6b7680] dark:text-gray-400 mt-1">{selected.usuario.email}</div>}
                {/* Telefone / WhatsApp */}
                {(
                  selected.usuario?.telefone || (selected as any)?.telefone || selected.usuario?.phone
                ) && (
                  <div className="mt-2 flex items-center gap-3">
                    <div className="text-xs text-[#101727] dark:text-gray-200 font-mono">
                      {formatPhoneDisplay(selected.usuario?.telefone || (selected as any)?.telefone || selected.usuario?.phone)}
                    </div>
                    <a
                      href={`https://wa.me/${onlyDigits(selected.usuario?.telefone || (selected as any)?.telefone || selected.usuario?.phone)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center p-1 rounded hover:bg-green-50"
                      title="Abrir WhatsApp"
                    >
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
                )}
              </div>

              {/* Endereço */}
              <div className="bg-white dark:bg-neutral-900 p-4 rounded-lg border border-[#f2f4f6] dark:border-neutral-700">
                <div className="text-xs text-[#6b7680] dark:text-gray-400">Endereço</div>
                <div className="mt-2 text-sm text-[#101727] dark:text-gray-200">
                  <div>{selected.rua ?? '-'}{selected.numero ? `, ${selected.numero}` : ''}</div>
                  {selected.complemento && <div className="text-sm text-[#6b7680] dark:text-gray-400">{selected.complemento}</div>}
                  <div className="text-sm text-[#6b7680] dark:text-gray-400">{selected.bairro ?? ''}</div>
                  <div className="text-sm text-[#6b7680] dark:text-gray-400">{selected.cidade ?? ''} {selected.estado ? ` / ${selected.estado}` : ''}</div>
                  <div className="text-sm text-[#6b7680] dark:text-gray-400">CEP: {selected.cep ?? '-'}</div>
                </div>
              </div>

              {/* Pagamento */}
              <div className="bg-white dark:bg-neutral-900 p-4 rounded-lg border border-[#f2f4f6] dark:border-neutral-700">
                <div className="text-xs text-[#6b7680] dark:text-gray-400">Pagamento</div>
                {selected.pagamento ? (
                  <div className="mt-2 text-sm text-[#495565] dark:text-gray-300">
                    <div>Provedor: <span className="font-medium text-[#101727] dark:text-white">{selected.pagamento.provedor}</span></div>
                    <div>ID: <span className="text-sm text-[#6b7680] dark:text-gray-400">{selected.pagamento.pagamentoId}</span></div>
                    <div>Status: <span className="font-medium">{selected.pagamento.status}</span></div>
                  </div>
                ) : <div className="mt-2 text-sm text-[#6b7680] dark:text-gray-400">Sem informação</div>}
              </div>

              {/* Datas */}
              <div className="bg-white dark:bg-neutral-900 p-4 rounded-lg border border-[#f2f4f6] dark:border-neutral-700">
                <div className="text-xs text-[#6b7680] dark:text-gray-400 mb-2">Datas</div>
                <div className="space-y-1.5 text-sm text-[#495565] dark:text-gray-300">
                  {selected.criadoEm && (
                    <div className="flex justify-between">
                      <span>Criado em</span>
                      <span className="font-medium text-[#101727] dark:text-white">{formatDateBR(selected.criadoEm)}</span>
                    </div>
                  )}
                  {selected.atualizadoEm && (
                    <div className="flex justify-between">
                      <span>Atualizado em</span>
                      <span className="font-medium text-[#101727] dark:text-white">{formatDateBR(selected.atualizadoEm)}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* (items moved into the merged card above) */}
            </div>
          </div>
        </div>
      </div>
      )}
    </div>
  );
}

function CustomSelect({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  className,
  compact,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  placeholder: string;
  disabled?: boolean;
  className?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selected = options.find((o) => o.value === value);

  return (
    <div className={cn("relative", className)} ref={ref}>
      <button
        type="button"
        onClick={() => !disabled && setOpen((prev) => !prev)}
        disabled={disabled}
        className={cn(
          "rounded-lg border-2 text-sm flex items-center gap-2 text-left transition-colors",
          compact ? "px-2 py-1.5 text-xs min-w-0" : "px-4 py-2 min-w-[180px]",
          open ? "border-primary-500 ring-2 ring-primary-500/20" : "border-[#f2f4f6] dark:border-neutral-600",
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer",
          value ? "bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 border-primary-300 dark:border-primary-700" : "bg-white dark:bg-neutral-700 text-[#101727] dark:text-white"
        )}
      >
        <span className="flex-1 truncate">{selected?.label || placeholder}</span>
        <ChevronDown className={cn("w-4 h-4 shrink-0 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <ul className={cn(
          "absolute z-50 mt-1 bg-white dark:bg-neutral-800 border-2 border-[#f2f4f6] dark:border-neutral-600 rounded-lg shadow-lg py-1 max-h-60 overflow-auto",
          compact ? "min-w-[160px] w-max" : "w-full"
        )}>
          {options.map((opt) => (
            <li key={opt.value}>
              <button
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "w-full px-4 py-2 text-sm text-left flex items-center justify-between gap-2 transition-colors",
                  value === opt.value
                    ? "bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 font-medium"
                    : "text-[#101727] dark:text-white hover:bg-gray-50 dark:hover:bg-neutral-700"
                )}
              >
                <span>{opt.label}</span>
                {value === opt.value && <Check className="w-4 h-4 shrink-0" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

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

const formatDateBR = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
};
