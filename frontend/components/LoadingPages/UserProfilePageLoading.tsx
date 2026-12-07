/**
 * Componente de Loading para página de Perfil do Usuário
 */

export function UserProfilePageLoading() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-neutral-950">
      {/* Breadcrumb */}
      <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 lg:pt-8">
        <div className="flex items-center gap-2 mb-4 sm:mb-6 lg:mb-8">
          <div className="skeleton bg-gray-300 dark:bg-neutral-700 h-3 sm:h-4 w-14 sm:w-16"></div>
          <div className="skeleton bg-gray-300 dark:bg-neutral-700 h-3 sm:h-4 w-1 sm:w-2"></div>
          <div className="skeleton bg-gray-300 dark:bg-neutral-700 h-3 sm:h-4 w-20 sm:w-24"></div>
        </div>

        {/* User Greeting Card */}
        <div className="w-full h-auto sm:h-24 lg:h-28 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6 bg-gradient-to-b from-primary-400 to-primary-600 rounded-lg sm:rounded-xl lg:rounded-2xl flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-4 sm:mb-6 lg:mb-8">
          <div className="skeleton w-12 sm:w-14 lg:w-16 h-12 sm:h-14 lg:h-16 rounded-full"></div>
          <div className="flex-1 space-y-2 sm:space-y-3">
            <div className="skeleton h-5 sm:h-6 w-32 sm:w-40"></div>
            <div className="skeleton h-3 sm:h-4 w-48 sm:w-72 lg:w-80"></div>
          </div>
        </div>

        {/* Main Layout: Sidebar + Content */}
        <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 lg:gap-6">
          {/* Menu Button (mobile) */}
          <div className="lg:hidden skeleton h-9 sm:h-10 w-20 sm:w-24"></div>

          {/* Sidebar */}
          <div className="w-full lg:w-[286px] bg-white dark:bg-neutral-800 rounded-lg sm:rounded-xl lg:rounded-2xl border-2 border-gray-200 dark:border-neutral-700 flex flex-col overflow-hidden flex-shrink-0">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-auto sm:h-12 lg:h-[54px] px-3 sm:px-4 py-2 sm:py-3 lg:py-0 border-b border-gray-200 dark:border-neutral-700 last:border-b-0 flex items-center gap-2 sm:gap-3"
              >
                <div className="skeleton w-5 sm:w-6 h-5 sm:h-6 rounded dark:bg-neutral-600"></div>
                <div className="skeleton h-3 sm:h-4 flex-1 dark:bg-neutral-600"></div>
              </div>
            ))}
            <div className="h-auto sm:h-12 lg:h-[54px] px-3 sm:px-4 py-2 sm:py-3 lg:py-0 border-t border-gray-200 dark:border-neutral-700 flex items-center gap-2 sm:gap-3">
              <div className="skeleton w-5 sm:w-6 h-5 sm:h-6 rounded dark:bg-neutral-600"></div>
              <div className="skeleton h-3 sm:h-4 flex-1 dark:bg-neutral-600"></div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 flex flex-col gap-4 sm:gap-5 lg:gap-6 pb-6 sm:pb-8 lg:pb-12">
            {/* Tab content */}
            <div className="space-y-4 sm:space-y-5 lg:space-y-6">
              {/* Card 1 */}
              <div className="bg-white dark:bg-neutral-800 rounded-lg sm:rounded-xl border border-gray-200 dark:border-neutral-700 p-4 sm:p-5 lg:p-6">
                <div className="skeleton h-5 sm:h-6 w-40 sm:w-48 mb-4 sm:mb-5 lg:mb-6 dark:bg-neutral-600"></div>
                <div className="space-y-3 sm:space-y-4">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="skeleton h-3 sm:h-4 w-24 sm:w-32 dark:bg-neutral-600"></div>
                      <div className="skeleton h-9 sm:h-10 w-full dark:bg-neutral-700"></div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Card 2 */}
              <div className="bg-white dark:bg-neutral-800 rounded-lg sm:rounded-xl border border-gray-200 dark:border-neutral-700 p-4 sm:p-5 lg:p-6">
                <div className="skeleton h-5 sm:h-6 w-32 sm:w-40 mb-4 sm:mb-5 lg:mb-6 dark:bg-neutral-600"></div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 lg:gap-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="skeleton h-28 sm:h-32 rounded dark:bg-neutral-700"
                    ></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
