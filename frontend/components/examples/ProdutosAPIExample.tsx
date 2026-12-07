// components/examples/ProdutosAPIExample.tsx
"use client";

import {
  convertProdutoAPIToProduto,
  fetchProdutos,
} from "@/lib/produtos-service";
import { useEffect, useState } from "react";
import { Produto } from "../CardProduto/typeProduto";

/**
 * Exemplo de como usar o serviço de produtos com a API
 */
export function ProdutosAPIExample() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [totalProdutos, setTotalProdutos] = useState(0);

  // Exemplo 1: Buscar todos os produtos na primeira página
  const buscarProdutos = async () => {
    setCarregando(true);
    setErro(null);

    try {
      const response = await fetchProdutos({
        page: 1,
        limit: 10,
      });

      if (response.produtos && response.produtos.length > 0) {
        const produtosConvertidos = response.produtos.map(
          convertProdutoAPIToProduto
        );
        setProdutos(produtosConvertidos);
        setTotalProdutos(response.total);
      } else {
        setProdutos([]);
        setTotalProdutos(0);
      }
    } catch (error) {
      setErro("Erro ao fazer requisição");
      console.error(error);
    } finally {
      setCarregando(false);
    }
  };

  // Exemplo 2: Buscar por categoria
  const buscarPorCategoria = async (categoria: string) => {
    setCarregando(true);
    setErro(null);

    try {
      const response = await fetchProdutos({
        categoria,
        page: 1,
        limit: 15,
      });

      if (response.produtos && response.produtos.length > 0) {
        const produtosConvertidos = response.produtos.map(
          convertProdutoAPIToProduto
        );
        setProdutos(produtosConvertidos);
        setTotalProdutos(response.total);
      } else {
        setProdutos([]);
        setTotalProdutos(0);
      }
    } catch (error) {
      setErro("Erro ao fazer requisição");
      console.error(error);
    } finally {
      setCarregando(false);
    }
  };

  // Exemplo 3: Buscar com texto
  const buscarPorTexto = async (texto: string) => {
    setCarregando(true);
    setErro(null);

    try {
      const response = await fetchProdutos({
        q: texto,
        page: 1,
        limit: 20,
      });

      if (response.produtos && response.produtos.length > 0) {
        const produtosConvertidos = response.produtos.map(
          convertProdutoAPIToProduto
        );
        setProdutos(produtosConvertidos);
        setTotalProdutos(response.total);
      } else {
        setProdutos([]);
        setTotalProdutos(0);
      }
    } catch (error) {
      setErro("Erro ao fazer requisição");
      console.error(error);
    } finally {
      setCarregando(false);
    }
  };

  // Exemplo 4: Buscar página específica
  const buscarPagina = async (pagina: number) => {
    setCarregando(true);
    setErro(null);

    try {
      const response = await fetchProdutos({
        page: pagina,
        limit: 10,
      });

      if (response.produtos && response.produtos.length > 0) {
        const produtosConvertidos = response.produtos.map(
          convertProdutoAPIToProduto
        );
        setProdutos(produtosConvertidos);
        setTotalProdutos(response.total);
      } else {
        setProdutos([]);
        setTotalProdutos(0);
      }
    } catch (error) {
      setErro("Erro ao fazer requisição");
      console.error(error);
    } finally {
      setCarregando(false);
    }
  };

  // Exemplo 5: Busca combinada
  const buscarCombinado = async (
    texto: string,
    categoria: string,
    pagina: number = 1
  ) => {
    setCarregando(true);
    setErro(null);

    try {
      const response = await fetchProdutos({
        q: texto,
        categoria,
        page: pagina,
        limit: 15,
      });

      if (response.produtos && response.produtos.length > 0) {
        const produtosConvertidos = response.produtos.map(
          convertProdutoAPIToProduto
        );
        setProdutos(produtosConvertidos);
        setTotalProdutos(response.total);
      } else {
        setProdutos([]);
        setTotalProdutos(0);
      }
    } catch (error) {
      setErro("Erro ao fazer requisição");
      console.error(error);
    } finally {
      setCarregando(false);
    }
  };

  // Carregar produtos na montagem do componente
  useEffect(() => {
    buscarProdutos();
  }, []);

  return (
    <div className="space-y-4 p-4">
      <h2 className="text-2xl font-bold">Exemplos de Uso da API</h2>

      {/* Botões para testar */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => buscarProdutos()}
          className="btn btn-primary"
          disabled={carregando}
        >
          Buscar Tudo
        </button>

        <button
          onClick={() => buscarPorCategoria("tenis")}
          className="btn btn-secondary"
          disabled={carregando}
        >
          Buscar Tênis
        </button>

        <button
          onClick={() => buscarPorTexto("Nike")}
          className="btn btn-accent"
          disabled={carregando}
        >
          Buscar Nike
        </button>

        <button
          onClick={() => buscarPagina(2)}
          className="btn btn-info"
          disabled={carregando}
        >
          Página 2
        </button>

        <button
          onClick={() => buscarCombinado("Air", "masculino", 1)}
          className="btn btn-warning"
          disabled={carregando}
        >
          Busca Combinada
        </button>
      </div>

      {/* Estados */}
      {carregando && (
        <div className="alert alert-info">
          <span>Carregando...</span>
        </div>
      )}

      {erro && (
        <div className="alert alert-error">
          <span>{erro}</span>
        </div>
      )}

      {/* Resultado */}
      {!carregando && produtos.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-lg font-semibold">
            Produtos encontrados: {totalProdutos}
          </h3>
          <ul className="space-y-2">
            {produtos.map((produto) => (
              <li key={produto.id} className="p-3 bg-base-200 rounded">
                <div className="font-semibold">{produto.title}</div>
                <div className="text-sm text-gray-600">
                  {produto.category} - R$ {produto.price.toFixed(2)}
                </div>
                {produto.oldPrice && (
                  <div className="text-xs text-gray-500 line-through">
                    R$ {produto.oldPrice.toFixed(2)}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {!carregando && produtos.length === 0 && !erro && (
        <div className="alert alert-warning">
          <span>Nenhum produto encontrado</span>
        </div>
      )}
    </div>
  );
}

export default ProdutosAPIExample;
