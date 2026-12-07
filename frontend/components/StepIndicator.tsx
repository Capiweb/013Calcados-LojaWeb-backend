// components/StepIndicator.tsx
"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

export function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="w-full">
      {/* Versão Desktop */}
      <div className="hidden sm:flex items-center justify-between relative">
        {/* Linha de fundo */}
        <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200 -z-10"></div>

        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <div
              key={index}
              className="flex flex-col items-center relative z-10 flex-1"
            >
              {/* Círculo do passo */}
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 font-semibold",
                  isCompleted && "bg-green-500 border-green-500 text-white",
                  isCurrent &&
                    "bg-primary-500 border-primary-500 text-white shadow-lg scale-110",
                  !isCompleted &&
                    !isCurrent &&
                    "bg-white border-gray-300 text-gray-400",
                )}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </div>

              {/* Texto */}
              <div className="mt-3 text-center">
                <p
                  className={cn(
                    "text-sm font-medium transition-colors",
                    isCompleted && "text-green-600",
                    isCurrent && "text-primary-600 font-bold",
                    !isCompleted && !isCurrent && "text-gray-500",
                  )}
                >
                  {step}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Versão Mobile */}
      <div className="sm:hidden">
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                {currentStep + 1}
              </div>
              <p className="text-sm font-bold text-primary-900">
                {steps[currentStep]}
              </p>
            </div>
            <p className="text-xs text-primary-700 font-medium">
              Passo {currentStep + 1} de {steps.length}
            </p>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-primary-200 rounded-full overflow-hidden">
            <ProgressBarMobile current={currentStep} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ProgressBarMobile({ current }: { current: number }) {
  const steps = ["w-1/3", "w-2/3", "w-full"];
  return (
    <div
      className={`h-full bg-primary-500 transition-all duration-300 ${steps[current]}`}
    />
  );
}
