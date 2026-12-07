// hooks/useFrete.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useState } from "react";

// Mock de características de um tênis padrão
const MOCK_TENIS = {
  peso: 0.5, // kg - peso de um tênis (aproximadamente 500g)
  dimensoes: {
    altura: 12, // cm - altura da caixa do tênis
    largura: 25, // cm - largura da caixa
    comprimento: 38, // cm - comprimento da caixa
  },
  descricao: "Tênis Esportivo Padrão",
  tamanho: "Padrão (P/M/G)",
};

export interface OpcaoFrete {
  servico: string;
  nome: string;
  preco: number;
  prazo: number;
  prazoTexto: string;
  erro?: string;
  companyName?: string;
  serviceName?: string;
  melhorenvioServiceId?: number;
}

export interface DadosFrete {
  cepDestino: string;
  pesoTotal: number;
  valorTotal: number;
  opcoes: OpcaoFrete[];
  selecionada?: OpcaoFrete;
  ultimaAtualizacao: string;
  usandoMock?: boolean;
}

export interface DadosCalculoFrete {
  cepDestino: string;
  peso?: number; // Opcional, usa MOCK_TENIS por padrão
  valorDeclarado?: number;
  quantidadeItens?: number;
}

// Função auxiliar para calcular distância entre CEPs
async function calcularDistancia(
  cepOrigem: string,
  cepDestino: string,
): Promise<DistanciaInfo | null> {
  // Deprecated: distance is no longer fetched from /api/frete/distancia.
  // Keep this helper for compatibility but return null so callers proceed without distance.
  // Deprecated: calcularDistancia - returning null
  return null;
}

export interface DistanciaInfo {
  cepOrigem: string;
  cepDestino: string;
  distancia: number; // em km
  tempo: number; // em minutos
}

export function useFrete() {
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string>("");
  const [dadosFrete, setDadosFrete] = useState<DadosFrete | null>(null);
  const [opcaoSelecionada, setOpcaoSelecionada] = useState<OpcaoFrete | null>(
    null,
  );

  const calcularFrete = useCallback(async (dados: DadosCalculoFrete) => {
    setCarregando(true);
    setErro("");

    try {
      if (
        !dados.cepDestino ||
        dados.cepDestino.replace(/\D/g, "").length !== 8
      ) {
        throw new Error("CEP inválido");
      }

      const cepOrigem = process.env.NEXT_PUBLIC_CEP_ORIGEM || "30140071";

      // Calcular peso e dimensões com base na quantidade de itens
      const quantidadeItens = dados.quantidadeItens || 1;
      const pesoUnitario = MOCK_TENIS.peso; // 0.5 kg por tênis
      const pesoTotal = pesoUnitario * quantidadeItens;

      // Dimensões aumentam com quantidade (caixa maior para múltiplos)
      const dimensoes = { ...MOCK_TENIS.dimensoes };
      if (quantidadeItens > 1) {
        (dimensoes as any).altura += Math.floor(quantidadeItens / 2) * 3;
        (dimensoes as any).comprimento += Math.floor(quantidadeItens / 2) * 5;
      }

      // Starting frete calculation

      // Build items payload for the new shipping API
      const itemsPayload = [
        {
          quantity: dados.quantidadeItens || 1,
          insurance_value: dados.valorDeclarado || 0,
        },
      ];

      // The shipping API now expects only the destination postal code in the payload.
      const payload = {
        destination_postal_code: dados.cepDestino.replace(/\D/g, ""),
      };

      const token = typeof window !== "undefined" ? localStorage.getItem("authToken") || localStorage.getItem("token") : null;
      const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json" };
      if (token) headers.Authorization = `Bearer ${token}`;

      const response = await fetch("/api/shipping/calculate", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Erro ao calcular frete");
      }

      const resultado = await response.json();

      // Verificar se há erro na resposta
      if (resultado.erro && !resultado.usandoMock) {
        throw new Error(resultado.erro);
      }

      const opcoesFrete: OpcaoFrete[] = [];

      // Normalize response from shipping API; support several possible shapes
      const services = Array.isArray(resultado)
        ? resultado
        : resultado?.options || resultado?.services || resultado?.shipping_options || resultado?.ShippingSevicesArray || resultado?.result?.services || [];
      if (Array.isArray(services) && services.length > 0) {
  // shipping services received
        services.forEach((servico: any) => {
          // service code / id (try multiple common fields)
          const code =
            servico?.code || servico?.service_code || servico?.ServiceCode ||
            (servico?.id !== undefined ? String(servico.id) : undefined);

          // Prefer company name when available (e.g. Correios, Jadlog)
          const companyName =
            servico?.company?.name || servico?.company_name || servico?.carrier_name;

          // Fallback to service name fields if company name is not present
          const serviceName = servico?.name || servico?.service_name || servico?.ServiceDescription;

          const price =
            parseFloat(servico?.price || servico?.amount || servico?.ShippingPrice || 0) || 0;
          const prazo =
            parseInt(servico?.eta || servico?.delivery_time || servico?.DeliveryTime || 0) || 0;

          const prazoTexto = servico?.delivery_text ||
            (servico?.delivery_time ? `${servico.delivery_time} dias úteis` : `${prazo} dias úteis`);

          const nomeFinal = companyName || serviceName || "Frete";

          // melhorenvio service id (numérico) if provided by the shipping API
          const serviceIdRaw = servico?.id ?? servico?.service_id ?? servico?.serviceId ?? servico?.id_service;
          const melhorenvioServiceId =
            serviceIdRaw !== undefined && serviceIdRaw !== null
              ? Number(serviceIdRaw)
              : undefined;

          if (price !== undefined) {
            opcoesFrete.push({
              servico: code || "UNKNOWN",
              nome: nomeFinal,
              preco: price,
              prazo,
              prazoTexto,
              companyName: companyName || undefined,
              serviceName: serviceName || undefined,
              melhorenvioServiceId,
            });
          }
        });
      }

  // processed shipping options

      const novosDados: DadosFrete = {
        cepDestino: dados.cepDestino,
        pesoTotal: 1.0, // Peso padrão
        valorTotal: dados.valorDeclarado || 0,
        opcoes: opcoesFrete,
        selecionada: opcoesFrete[0] || null,
        ultimaAtualizacao: new Date().toISOString(),
        usandoMock: resultado.usandoMock || false,
      };

      setDadosFrete(novosDados);
      setOpcaoSelecionada(opcoesFrete[0] || null);

      // Keep frete in memory only (do not persist to localStorage)

      return novosDados;
    } catch (err) {
      const mensagem =
        err instanceof Error ? err.message : "Erro ao calcular frete";
      setErro(mensagem);
      console.error("Erro ao calcular frete:", mensagem);

      // Remover fallback com valores mockados - agora retorna null em caso de erro
      return null;
    } finally {
      setCarregando(false);
    }
  }, []);

  const selecionarFrete = useCallback(
    (opcao: OpcaoFrete) => {
      setOpcaoSelecionada(opcao);
      if (dadosFrete) {
        const novosDados = {
          ...dadosFrete,
          selecionada: opcao,
        };
        setDadosFrete(novosDados);

        // Do not persist selection to localStorage; keep in-memory
      }
    },
    [dadosFrete],
  );

  const carregarFreteLocalStorage = useCallback(() => {
    // Persistence removed: keep frete in-memory only. Return current state if available.
    if (dadosFrete) {
      return dadosFrete;
    }
    return null;
  }, []);

  const limparFrete = useCallback(() => {
    setDadosFrete(null);
    setOpcaoSelecionada(null);
    setErro("");
    // Do not interact with localStorage; frete is kept in-memory
  }, []);

  // Função para calcular distância isoladamente
  const obterDistancia = useCallback(
    async (cepDestino: string): Promise<DistanciaInfo | null> => {
      const cepOrigem = process.env.NEXT_PUBLIC_CEP_ORIGEM || "30140071";
      return calcularDistancia(cepOrigem, cepDestino);
    },
    [],
  );

  return {
    carregando,
    erro,
    dadosFrete,
    opcaoSelecionada,
    calcularFrete,
    selecionarFrete,
    carregarFreteLocalStorage,
    limparFrete,
    obterDistancia,
  };
}
