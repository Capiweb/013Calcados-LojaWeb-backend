import ProductCardBasic from "@/components/Products/ProductCardBasic";
import PaginationControls from "@/components/Produtos/PaginationControls";
import ProdutosFiltrosSidebar from "@/components/Produtos/ProdutosFiltrosSidebar";
import {
  convertProdutoAPIToProduto,
  fetchProdutosServer,
} from "@/lib/produtos-service";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function ProdutosPage({
  searchParams: searchParamsPromise,
}: {
  searchParams: SearchParams;
}) {
  const searchParams = await searchParamsPromise;

  const sp = (key: string) =>
    Array.isArray(searchParams[key])
      ? (searchParams[key] as string[])[0]
      : (searchParams[key] as string | undefined);

  const page = parseInt(sp("page") || "1", 10);
  const limit = parseInt(sp("limit") || "30", 10);
  const q = sp("q");
  const categoria = searchParams["categoria"] !== undefined ? sp("categoria") : undefined;
  const emPromocao = sp("emPromocao");
  const precoMin = sp("precoMin") ? parseInt(sp("precoMin")!, 10) : undefined;
  const precoMax = sp("precoMax") ? parseInt(sp("precoMax")!, 10) : undefined;
  const tamanho = sp("tamanho");
  const emEstoque = sp("emEstoque") === "true" ? true : undefined;

  const data = await fetchProdutosServer({
    page,
    limit,
    q,
    categoria,
    emPromocao,
    precoMin,
    precoMax,
    tamanho,
    emEstoque,
  });

  const produtos = data.produtos.map(convertProdutoAPIToProduto);

  const queryParams: Record<string, string> = {
    limit: limit.toString(),
    ...(q && { q }),
    ...(categoria && { categoria }),
    ...(emPromocao && { emPromocao }),
    ...(precoMin && { precoMin: precoMin.toString() }),
    ...(precoMax && { precoMax: precoMax.toString() }),
    ...(tamanho && { tamanho }),
    ...(emEstoque && { emEstoque: "true" }),
  };

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      <div className="bg-white dark:bg-neutral-900 border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Todos os Produtos
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">
            {data.total} produtos encontrados
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* SIDEBAR — filtros (Client Component interativo) */}
          <aside className="md:col-span-1">
            <ProdutosFiltrosSidebar />
          </aside>

          {/* MAIN — grid de produtos */}
          <main className="md:col-span-3">
            {produtos.length === 0 ? (
              <div className="flex justify-center items-center min-h-96">
                <p className="text-xl text-gray-600 dark:text-gray-400">
                  Nenhum produto encontrado
                </p>
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-center justify-between">
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Mostrando{" "}
                    <strong>{(page - 1) * limit + 1}</strong> a{" "}
                    <strong>{Math.min(page * limit, data.total)}</strong> de{" "}
                    <strong>{data.total}</strong> produtos
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                  {produtos.map((produto) => (
                    <ProductCardBasic key={produto.id} produto={produto} />
                  ))}
                </div>

                {data.totalPages > 1 && (
                  <PaginationControls
                    currentPage={page}
                    totalPages={data.totalPages}
                    baseUrl="/produtos"
                    queryParams={queryParams}
                  />
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}


