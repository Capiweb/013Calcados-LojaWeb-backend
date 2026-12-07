// app/produto/[id]/layout.tsx
import { ReactNode } from "react";

export default function ProdutoLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      {children}
    </div>
  );
}
