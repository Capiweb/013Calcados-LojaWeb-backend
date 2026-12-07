"use client";

import { Button } from "@/components/ui/button";
import React from "react";
import { X } from "lucide-react";

interface SizeGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

const SizeGuide: React.FC<SizeGuideProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden
      />

      <div className="relative w-full max-w-2xl mx-4 bg-white dark:bg-neutral-900 rounded-xl shadow-lg overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Guia de Tamanhos</h3>
          <Button
            variant="default"
            size="icon-sm"
            onClick={onClose}
            className="ml-2 rounded-full"
            aria-label="Fechar guia de tamanho"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="p-6 max-h-[70vh] overflow-y-auto hide-scrollbar space-y-4">
          <p className="text-gray-700 dark:text-gray-300">
            Meça seu pé para escolher o tamanho correto. Siga estes passos:
          </p>
          <ol className="list-decimal list-inside text-gray-700 dark:text-gray-300 space-y-2">
            <li>Coloque uma folha de papel no chão, encostada em uma parede.</li>
            <li>Coloque o calcanhar encostado na parede, sobre a folha.</li>
            <li>Marque a ponta do dedo mais longo no papel (pode ser o dedão ou o segundo dedo).</li>
            <li>Meça a distância da extremidade do papel até a marca em centímetros (cm).</li>
            <li>Compare a medida com a tabela abaixo para encontrar o tamanho aproximado.</li>
          </ol>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr>
                  <th className="p-2 border-b">Comprimento do pé (cm)</th>
                  <th className="p-2 border-b">Tamanho BR (aprox.)</th>
                  <th className="p-2 border-b">Tamanho EU (aprox.)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { cm: 23.0, br: 34, eu: 35 },
                  { cm: 23.5, br: 35, eu: 36 },
                  { cm: 24.0, br: 36, eu: 37 },
                  { cm: 24.5, br: 37, eu: 38 },
                  { cm: 25.0, br: 38, eu: 39 },
                  { cm: 25.5, br: 39, eu: 40 },
                  { cm: 26.0, br: 40, eu: 41 },
                  { cm: 26.5, br: 41, eu: 42 },
                  { cm: 27.0, br: 42, eu: 43 },
                  { cm: 27.5, br: 43, eu: 44 },
                ].map((row) => (
                  <tr key={row.cm} className="odd:bg-gray-50 dark:odd:bg-neutral-800">
                    <td className="p-2 border-b">{row.cm.toFixed(1)} cm</td>
                    <td className="p-2 border-b">{row.br}</td>
                    <td className="p-2 border-b">{row.eu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-2">
                <p className="text-sm text-gray-600 dark:text-gray-400">
              Observação: as medidas são aproximadas. Variações entre marcas e modelos
              podem ocorrer — quando em dúvida, escolha o tamanho maior.
            </p>
          </div>

          <div className="pt-4">
            <div className="bg-gray-50 dark:bg-neutral-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 flex items-start gap-3">
              <div className="w-12 h-12 bg-white dark:bg-neutral-700 rounded flex items-center justify-center border dark:border-gray-600">
                {/* simple ruler icon-like */}
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <rect x="2" y="3" width="20" height="18" rx="2" stroke="#f97316" strokeWidth="1.5" fill="#fff" />
                  <path d="M6 7v6M10 7v6M14 7v6M18 7v6" stroke="#f97316" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-gray-800 dark:text-white">Dica rápida</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Se preferir mais conforto, aumente meio número.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SizeGuide;
