"use client";

import { Input } from "@/components/ui/input";
import { useFrete } from "@/hooks/useFrete";
import { useEffect, useState } from "react";

export function CalculadoraFrete() {
  const [cepUsuario, setCepUsuario] = useState("");
  const {
    carregando,
    erro,
    dadosFrete,
    opcaoSelecionada,
    calcularFrete,
    selecionarFrete,
  } = useFrete();

  // Função para calcular frete quando CEP for fornecido
  const handleCalcularFrete = async () => {
    const cepLimpo = cepUsuario.replace(/\D/g, "");
    if (cepLimpo.length === 8) {
      await calcularFrete({
        cepDestino: cepLimpo,
        peso: 1.2, // Peso padrão
        valorDeclarado: 100, // Valor declarado padrão
        quantidadeItens: 1,
      });
    }
  };

  // Calcular automaticamente quando CEP for válido
  useEffect(() => {
    const cepLimpo = cepUsuario.replace(/\D/g, "");
    if (cepLimpo.length === 8) {
      handleCalcularFrete();
    }
  }, [cepUsuario]);

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-xl font-bold mb-4 text-center">
        Calculadora de Frete
      </h2>

      {/* Campo de CEP */}
      <div className="mb-4">
        <label
          htmlFor="cep"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          CEP de Destino
        </label>
        <Input
          id="cep"
          type="text"
          placeholder="Digite o CEP (ex: 01000-000)"
          value={cepUsuario}
          onChange={(e) => setCepUsuario(e.target.value)}
          className="w-full"
        />
      </div>

      {/* Estado de carregamento */}
      {carregando && (
        <div className="space-y-4">
          <div className="text-center py-4">
            <div className="text-lg font-semibold text-gray-700">
              🔄 Consultando Melhor Envio...
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center justify-center gap-2 p-4 bg-gray-50 border-2 border-gray-200 rounded-lg">
              <span className="text-2xl">⚡</span>
              <span className="text-sm font-semibold text-gray-700">SEDEX</span>
              <span className="text-xs text-gray-500">Consultando...</span>
            </div>
            <div className="flex flex-col items-center justify-center gap-2 p-4 bg-gray-50 border-2 border-gray-200 rounded-lg">
              <span className="text-2xl">📦</span>
              <span className="text-sm font-semibold text-gray-700">PAC</span>
              <span className="text-xs text-gray-500">Consultando...</span>
            </div>
          </div>
        </div>
      )}

      {/* Erro */}
      {erro && !carregando && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-center">
          <p className="text-red-700 font-semibold">Erro ao calcular frete</p>
          <p className="text-red-600 text-sm">{erro}</p>
        </div>
      )}

      {/* Opções de frete */}
      {!carregando &&
        !erro &&
        dadosFrete?.opcoes &&
        dadosFrete.opcoes.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">
              Opções de Entrega
            </h3>
            {dadosFrete.opcoes.map((opcao) => (
              <div
                key={opcao.servico}
                className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                onClick={() => selecionarFrete(opcao)}
              >
                <input
                  type="checkbox"
                  checked={opcaoSelecionada?.servico === opcao.servico}
                  onChange={() => selecionarFrete(opcao)}
                  className="w-4 h-4 text-primary-600 bg-gray-100 border-gray-300 rounded focus:ring-primary-500"
                />
                <span className="text-gray-900 font-medium">
                  {opcao.nome} - {opcao.prazo} dias úteis - R${" "}
                  {opcao.preco.toFixed(2).replace(".", ",")}
                </span>
              </div>
            ))}
          </div>
        )}

      {/* Sem opções */}
      {!carregando &&
        !erro &&
        (!dadosFrete?.opcoes || dadosFrete.opcoes.length === 0) &&
        cepUsuario.replace(/\D/g, "").length === 8 && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
            <p className="text-yellow-700 font-semibold">
              Nenhuma opção encontrada
            </p>
            <p className="text-yellow-600 text-sm">Verifique o CEP informado</p>
          </div>
        )}
    </div>
  );
}
