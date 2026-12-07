"use client";

import { useCupons, type Cupom } from "@/hooks/useCupons";
import { CheckCircle, Gift, Tag, XCircle } from "lucide-react";

const labelTipo: Record<string, string> = {
  PRIMEIRA_COMPRA: "Primeira Compra",
  AVALIACAO_PRODUTO: "Avaliação de Produto",
};

const iconeTipo: Record<string, React.ReactNode> = {
  PRIMEIRA_COMPRA: <Gift className="w-4 h-4" />,
  AVALIACAO_PRODUTO: <Tag className="w-4 h-4" />,
};

function CupomCard({ cupom }: { cupom: Cupom }) {
  const disponivel = !cupom.usado;
  const expiraEm = cupom.expiraEm ? new Date(cupom.expiraEm) : null;
  const expirado = expiraEm ? new Date() > expiraEm : false;

  return (
    <div
      className={`border rounded-lg p-3 flex flex-col gap-1.5 transition-colors ${
        disponivel && !expirado
          ? "border-primary-200 bg-primary-50/50 dark:bg-primary-900/10 dark:border-primary-800"
          : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-neutral-800 opacity-55"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span
            className={`${disponivel && !expirado ? "text-primary-400" : "text-gray-400"}`}
          >
            {iconeTipo[cupom.tipo] ?? <Tag className="w-3.5 h-3.5" />}
          </span>
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            {labelTipo[cupom.tipo] ?? cupom.tipo}
          </span>
        </div>
        {disponivel && !expirado ? (
          <span className="flex items-center gap-1 text-xs font-medium text-primary-600 dark:text-primary-400">
            <CheckCircle className="w-3 h-3" />
            Disponível
          </span>
        ) : (
          <span className="flex items-center gap-1 text-xs font-medium text-gray-400">
            <XCircle className="w-3 h-3" />
            {expirado ? "Expirado" : "Utilizado"}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between">
        <code className="text-sm font-semibold tracking-widest text-gray-800 dark:text-gray-100 bg-white dark:bg-neutral-700 border border-gray-200 dark:border-gray-600 rounded px-2 py-0.5 select-all">
          {cupom.codigo}
        </code>
        <span className="text-base font-bold text-primary-500">
          {(cupom.desconto * 100).toFixed(0)}% OFF
        </span>
      </div>

      <p className="text-xs text-gray-400 dark:text-gray-500">
        Válido para uso exclusivo desta conta •{" "}
        {expiraEm
          ? `Expira em ${expiraEm.toLocaleDateString("pt-BR")}`
          : "Sem prazo de validade"}
      </p>
    </div>
  );
}

export default function CuponsManager() {
  const { cuponsDisponiveis, cuponsUsados, loading, error } = useCupons();

  if (loading) {
    return (
      <div className="bg-white dark:bg-neutral-800 rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
            <Tag className="w-5 h-5 text-primary-500 animate-pulse" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white text-lg">
              Meus Cupons
            </h2>
          </div>
        </div>
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-24 bg-gray-100 dark:bg-neutral-700 rounded-xl animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-neutral-800 rounded-2xl border-2 border-[#f2f4f6] dark:border-gray-700 p-4 sm:p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
          <Tag className="w-5 h-5 sm:w-6 sm:h-6 text-primary-500" />
        </div>
        <div>
          <h2 className="font-bold text-gray-900 dark:text-white text-base sm:text-xl font-poppins">
            Meus Cupons
          </h2>
          <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">
            Seus cupons de desconto exclusivos
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      {cuponsDisponiveis.length === 0 && cuponsUsados.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <Tag className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
          <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Nenhum cupom disponível
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
            Avalie produtos que você comprou para ganhar cupons de 10% de
            desconto na próxima compra!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {cuponsDisponiveis.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-600 dark:text-gray-300 mb-3 uppercase tracking-wide">
                Disponíveis ({cuponsDisponiveis.length})
              </h3>
              <div className="space-y-3">
                {cuponsDisponiveis.map((cupom) => (
                  <CupomCard key={cupom.id} cupom={cupom} />
                ))}
              </div>
            </div>
          )}

          {cuponsUsados.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 mb-3 uppercase tracking-wide">
                Utilizados ({cuponsUsados.length})
              </h3>
              <div className="space-y-3">
                {cuponsUsados.map((cupom) => (
                  <CupomCard key={cupom.id} cupom={cupom} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
