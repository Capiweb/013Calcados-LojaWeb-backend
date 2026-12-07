/**
 * Componente de Loading padrão para páginas
 * Usa componentes daisyUI para uma aparência profissional
 */

export function PageLoadingDefault() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-3 sm:p-4 lg:p-6">
      <div className="flex flex-col items-center gap-6 sm:gap-8">
        {/* Spinner principal */}
        <div className="relative w-16 sm:w-20 lg:w-24 h-16 sm:h-20 lg:h-24">
          <div className="absolute inset-0 rounded-full border-3 sm:border-4 border-gray-200"></div>
          <div className="absolute inset-0 rounded-full border-3 sm:border-4 border-transparent border-t-primary-500 border-r-primary-500 animate-spin"></div>
        </div>

        {/* Texto de carregamento */}
        <div className="text-center">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">
            Carregando...
          </h2>
          <p className="text-sm sm:text-base text-gray-600">
            Por favor, aguarde um momento
          </p>
        </div>

        {/* Pulse animado */}
        <div className="w-48 sm:w-56 lg:w-64 h-1 sm:h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full w-full bg-gradient-to-r from-primary-400 to-primary-600 animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}
