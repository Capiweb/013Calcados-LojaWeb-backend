// components/ui/Input.tsx
import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  filled?: boolean;
  suffix?: React.ReactNode;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", error, filled, suffix, ...props }, ref) => {
    return (
      <div>
        <div className="relative">
          <input
            ref={ref}
            className={`
              w-full px-4 py-3 rounded-lg bg-white dark:bg-neutral-800 text-gray-900 dark:text-gray-100

              border
              ${error ? "border-red-400 dark:border-red-600" : "border-gray-300 dark:border-gray-600"}

              hover:border-gray-400 dark:hover:border-gray-500

              focus:outline-none
              ${
                error
                  ? "focus:border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-900"
                  : "focus:border-primary-500 focus:ring-2 focus:ring-primary-200 dark:focus:ring-primary-900"
              }

              placeholder:text-gray-400 dark:placeholder:text-gray-500
              focus:placeholder:text-gray-300 dark:focus:placeholder:text-gray-600

              transition-all duration-200 ease-in-out

              ${suffix ? "pr-10" : ""}
              ${className}
            `}
            style={{
              WebkitTextFillColor: "inherit",
            }}
            {...props}
          />

          {suffix && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400">
              {suffix}
            </div>
          )}
        </div>

        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
