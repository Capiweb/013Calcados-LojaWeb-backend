// app/produto/[id]/loading.tsx
export default function Loading() {
  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="animate-pulse">
        {/* Categorias loading */}
        <div className="flex gap-6 mb-8 border-b pb-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-8 w-24 bg-gray-200 rounded"></div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Galeria loading */}
          <div>
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Miniaturas loading */}
              <div className="flex lg:flex-col gap-2 order-2 lg:order-1">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-16 h-16 lg:w-20 lg:h-20 bg-gray-200 rounded"
                  ></div>
                ))}
              </div>
              {/* Imagem principal loading */}
              <div className="order-1 lg:order-2 flex-1">
                <div className="aspect-square w-full max-w-2xl mx-auto bg-gray-200 rounded-lg"></div>
              </div>
            </div>
          </div>

          {/* Informações loading */}
          <div className="space-y-6">
            {/* Breadcrumb loading */}
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>

            {/* Marca e nome loading */}
            <div className="h-6 bg-gray-200 rounded w-1/4"></div>
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>

            {/* Rating loading */}
            <div className="flex items-center gap-2">
              <div className="h-6 bg-gray-200 rounded w-32"></div>
            </div>

            {/* Preço loading */}
            <div className="h-10 bg-gray-200 rounded w-40"></div>

            {/* Descrição loading */}
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              <div className="h-4 bg-gray-200 rounded w-4/6"></div>
            </div>

            {/* Cores loading */}
            <div>
              <div className="h-5 bg-gray-200 rounded w-16 mb-3"></div>
              <div className="flex gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 bg-gray-200 rounded-full"
                  ></div>
                ))}
              </div>
            </div>

            {/* Tamanhos loading */}
            <div>
              <div className="h-5 bg-gray-200 rounded w-20 mb-3"></div>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                  <div key={i} className="w-12 h-12 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>

            {/* Botão loading */}
            <div className="h-14 bg-gray-200 rounded w-full"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
