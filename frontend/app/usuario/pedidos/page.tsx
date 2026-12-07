"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { getStatusConfig, PedidoStatus, usePedidos } from "@/hooks/usePedido";
import { Loader2, X, AlertCircle, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useMemo } from "react";

const ITEMS_PER_PAGE = 10;

export default function MeusPedidosPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const { pedidos, loading, error, refetch } = usePedidos();
  const userId = user?.id;
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [filtroNome, setFiltroNome] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("");
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [deletandoId, setDeletandoId] = useState<string | null>(null);

  useEffect(() => {
    if (errorToast) {
      const timer = setTimeout(() => setErrorToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [errorToast]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (userId) {
      refetch(userId);
    }
  }, [isAuthenticated, userId, refetch, router]);

  const handleDeletarPedido = async (pedidoId: string) => {
    if (!confirm("Tem certeza que deseja deletar este pedido?")) return;
    setDeletandoId(pedidoId);
    try {
      const authToken = localStorage.getItem("authToken");
      const response = await fetch(`/api/orders/${pedidoId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (!response.ok) {
        throw new Error(`Falha ao deletar pedido: ${response.status}`);
      }
      refetch(userId!);
    } catch (err) {
      setErrorToast(err instanceof Error ? err.message : "Erro ao deletar pedido");
    } finally {
      setDeletandoId(null);
    }
  };

  const pedidosFiltrados = useMemo(() => {
    let resultado = [...pedidos];
    if (filtroNome.trim()) {
      const nome = filtroNome.toLowerCase().trim();
      resultado = resultado.filter((p: any) =>
        p.usuario?.nome?.toLowerCase().includes(nome) ||
        p.usuario?.email?.toLowerCase().includes(nome) ||
        p.numero?.toLowerCase().includes(nome)
      );
    }
    if (filtroStatus) {
      resultado = resultado.filter((p: any) => p.status === filtroStatus);
    }
    return resultado;
  }, [pedidos, filtroNome, filtroStatus]);

  const totalPaginas = Math.ceil(pedidosFiltrados.length / ITEMS_PER_PAGE);
  const pedidosPaginados = pedidosFiltrados.slice(
    (paginaAtual - 1) * ITEMS_PER_PAGE,
    paginaAtual * ITEMS_PER_PAGE
  );

  useEffect(() => {
    setPaginaAtual(1);
  }, [filtroNome, filtroStatus]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">
        <div className="container mx-auto px-4 py-16 text-center">
          <Loader2 size={48} className="mx-auto text-primary-500 animate-spin mb-4" />
          <p className="text-gray-600 dark:text-gray-400">Carregando pedidos...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">
        <div className="container mx-auto px-4 py-16 text-center">
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <Button onClick={() => userId && refetch(userId)} variant="default">
            Tentar Novamente
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">
      {errorToast && (
        <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-[9999] max-w-[calc(100%-2rem)] sm:max-w-sm w-full animate-in fade-in slide-in-from-top duration-300">
          <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-2xl border border-gray-100 dark:border-neutral-700 border-l-4 border-l-primary-500 p-4 flex items-start gap-3">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center text-primary-600">
              <AlertCircle size={18} />
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <p className="font-semibold text-sm leading-snug text-gray-900 dark:text-white">{errorToast}</p>
            </div>
            <Button onClick={() => setErrorToast(null)} variant="ghost" size="icon" className="-mt-1 -mr-1" aria-label="Fechar">
              <X size={16} />
            </Button>
          </div>
        </div>
      )}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2 dark:text-white">Meus Pedidos</h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">Acompanhe todos os seus pedidos e suas entregas</p>
        </div>

        {pedidos.length === 0 ? (
          <div className="bg-white dark:bg-neutral-800 p-8 sm:p-12 rounded-lg shadow text-center">
            <div className="mb-4">📦</div>
            <h2 className="text-xl sm:text-2xl font-semibold mb-2 dark:text-white">Nenhum pedido encontrado</h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base mb-6">Você ainda não fez nenhuma compra. Comece agora!</p>
            <Link href="/produtos" className="inline-block bg-primary-500 text-white px-6 py-3 rounded-lg hover:bg-primary-600 transition">Ir para Produtos</Link>
          </div>
        ) : (
          <>
            <div className="bg-white dark:bg-neutral-800 rounded-lg shadow p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="text" placeholder="Buscar por cliente, email ou nº do pedido..." value={filtroNome} onChange={(e) => setFiltroNome(e.target.value)} className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
                </div>
                <select value={filtroStatus} onChange={(e) => setFiltroStatus(e.target.value)} className="px-4 py-2 rounded-lg border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500">
                  <option value="">Todos os status</option>
                  <option value="PENDENTE">Pendente</option>
                  <option value="PAGO">Pago</option>
                  <option value="ENVIADO">Enviado</option>
                  <option value="ENTREGUE">Entregue</option>
                  <option value="CANCELADO">Cancelado</option>
                </select>
                {(filtroNome || filtroStatus) && (
                  <Button onClick={() => { setFiltroNome(""); setFiltroStatus(""); }} variant="outline" size="sm">
                    <X className="w-4 h-4" /> Limpar
                  </Button>
                )}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{pedidosFiltrados.length} pedido(s) encontrado(s)</p>
            </div>

            {pedidosFiltrados.length === 0 ? (
              <div className="bg-white dark:bg-neutral-800 p-8 sm:p-12 rounded-lg shadow text-center">
                <h2 className="text-xl font-semibold mb-2 dark:text-white">Nenhum pedido corresponde aos filtros</h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Tente ajustar os filtros de busca</p>
              </div>
            ) : (
              <>
                <div className="space-y-4 sm:space-y-6">
                  {pedidosPaginados.map((pedido: any) => {
                    const statusConfig = getStatusConfig(pedido.status);
                    return (
                      <div key={pedido.id} className="bg-white dark:bg-neutral-800 rounded-lg shadow hover:shadow-lg transition overflow-hidden">
                        <div className="p-4 sm:p-6">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 sm:gap-3 mb-3 flex-wrap">
                                <h3 className="text-base sm:text-lg font-bold truncate dark:text-white">Pedido #{pedido.numero}</h3>
                                <span className={`px-3 py-1 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap ${statusConfig.bgColor} ${statusConfig.color}`}>
                                  {statusConfig.iconEmoji} {statusConfig.label}
                                </span>
                                {pedido.usuario?.nome && <span className="text-xs text-gray-500 dark:text-gray-400">👤 {pedido.usuario.nome}</span>}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-3">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span>💳</span>
                                  <span className="truncate">Total: <strong className="text-gray-900 dark:text-white">R$ {Number(pedido.total || 0).toFixed(2)}</strong></span>
                                </div>
                                <div className="flex items-center gap-2 min-w-0">
                                  <span>📅</span>
                                  <span className="truncate">Data: <strong className="text-gray-900 dark:text-white">{new Date(pedido.criadoEm || pedido.dataCompra).toLocaleDateString("pt-BR")}</strong></span>
                                </div>
                              </div>
                              {pedido.tracking_number && (
                                <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/30 rounded border-l-4 border-blue-500">
                                  <p className="text-xs text-blue-600 dark:text-blue-400"><strong>Rastreamento:</strong> {pedido.tracking_number}</p>
                                </div>
                              )}
                            </div>
                            <div className="flex w-full sm:w-auto gap-2">
                              <Link href={`/pedidos/${pedido.id}`} className="flex items-center justify-center gap-2 bg-primary-500 text-white px-4 py-2 rounded-lg hover:bg-primary-600 transition whitespace-nowrap text-sm sm:text-base">👁️ Ver Detalhes</Link>
                              {user?.papel === "ADMIN" && (
                                <Button onClick={() => handleDeletarPedido(pedido.id)} disabled={deletandoId === pedido.id} variant="destructive" size="sm" title="Deletar pedido (Admin)">
                                  {deletandoId === pedido.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                  {deletandoId === pedido.id ? "" : "Deletar"}
                                </Button>
                              )}
                            </div>
                          </div>
                          <div className="mt-4 sm:mt-6 pt-4 border-t dark:border-neutral-700">
                            <PedidoTimeline pedido={pedido} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {totalPaginas > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    <Button onClick={() => setPaginaAtual((p) => Math.max(1, p - 1))} disabled={paginaAtual === 1} variant="outline" size="sm">Anterior</Button>
                    {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((page) => (
                      <Button key={page} onClick={() => setPaginaAtual(page)} variant={page === paginaAtual ? "default" : "outline"} size="icon">{page}</Button>
                    ))}
                    <Button onClick={() => setPaginaAtual((p) => Math.min(totalPaginas, p + 1))} disabled={paginaAtual === totalPaginas} variant="outline" size="sm">Próxima</Button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function PedidoTimeline({ pedido }: { pedido: PedidoStatus }) {
  const etapas = [
    { status: "PENDENTE", label: "Pendente" },
    { status: "PAGO", label: "Pago" },
    { status: "ENVIADO", label: "Enviado" },
    { status: "ENTREGUE", label: "Entregue" },
  ];

  const statusOrder: Record<string, number> = { PENDENTE: 0, PAGO: 1, ENVIADO: 2, ENTREGUE: 3, CANCELADO: 4 };
  const pedidoStatusIndex = statusOrder[pedido.status] ?? 0;

  return (
    <div className="flex items-center gap-2 text-xs">
      {etapas.map((etapa, idx) => (
        <div key={etapa.status} className="flex items-center gap-2 flex-1">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${idx <= pedidoStatusIndex ? "bg-primary-500 text-white" : "bg-gray-200 dark:bg-neutral-700 text-gray-600 dark:text-gray-400"}`}>
            {idx < pedidoStatusIndex ? "✓" : idx + 1}
          </div>
          <span className={`text-xs ${idx <= pedidoStatusIndex ? "text-gray-900 dark:text-white font-semibold" : "text-gray-500 dark:text-gray-500"}`}>{etapa.label}</span>
          {idx < etapas.length - 1 && <div className={`h-1 flex-1 ml-2 ${idx < pedidoStatusIndex ? "bg-primary-500" : "bg-gray-200 dark:bg-neutral-700"}`} />}
        </div>
      ))}
    </div>
  );
}
