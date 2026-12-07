import Link from "next/link";

interface CardFeedbackProps {
  href: string;
  text: string;
  rating: number;
  name: string;
}

export function CardFeedback({ text, rating, href, name }: CardFeedbackProps) {
  return (
    <div className="w-full rounded-lg sm:rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-neutral-800 p-3 sm:p-4 md:p-5 shadow-sm transition hover:shadow-md h-full flex flex-col">
      {/* Header */}
      <div className="mb-2 sm:mb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        {/* Estrelas - Visual melhorado */}
        <div className="flex items-center gap-0.5 sm:gap-1">
          {Array.from({ length: 5 }).map((_, i) => {
            const starValue = i + 1;
            const isFilled = starValue <= Math.floor(rating);
            const hasHalf = i === Math.floor(rating) && rating % 1 >= 0.5;

            return (
              <div key={i} className="relative inline-block">
                {/* Star background */}
                <span className="text-lg sm:text-xl md:text-2xl text-gray-200 dark:text-gray-600">
                  ★
                </span>
                {/* Star filled - conditional classes instead of inline styles */}
                {(isFilled || hasHalf) && (
                  <span
                    className={`absolute top-0 left-0 text-lg sm:text-xl md:text-2xl text-yellow-400 drop-shadow-md overflow-hidden ${
                      isFilled ? "w-full" : "w-1/2"
                    }`}
                  >
                    ★
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <span className="text-xs sm:text-sm font-bold text-yellow-600 bg-yellow-50 dark:bg-yellow-900/30 px-2 sm:px-2.5 py-0.5 sm:py-1 rounded whitespace-nowrap">
          {rating.toFixed(1)}
        </span>
      </div>

      {/* Texto */}
      <p className="mb-3 sm:mb-4 text-xs sm:text-sm text-gray-700 dark:text-gray-300 line-clamp-3 grow">
        {text}
      </p>

      <div className="border-t border-gray-200 dark:border-gray-700 pt-2 sm:pt-3 flex items-center justify-between">
        <Link
          href={href}
          className="text-xs sm:text-sm font-semibold text-primary-500 hover:text-primary-600 hover:underline font-Poppins truncate"
        >
          {name}
        </Link>
      </div>
    </div>
  );
}
