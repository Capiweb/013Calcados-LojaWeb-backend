/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { ReactNode, useLayoutEffect, useState } from "react";
import { useMediaQuery } from "react-responsive";

interface ResponsiveComponentProps {
  desktop: ReactNode | React.ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mobile: ReactNode | React.ComponentType<any>;
  breakpoint?: number;
  desktopProps?: Record<string, void>;
  mobileProps?: Record<string, void>;
}

/**
 * Componente responsivo que alterna entre dois componentes baseado no tamanho da tela
 * @param desktop - Componente ou JSX para exibir em telas grandes (≥ breakpoint)
 * @param mobile - Componente ou JSX para exibir em telas pequenas (< breakpoint)
 * @param breakpoint - Largura mínima em pixels para considerar como desktop (padrão: 768px)
 * @param desktopProps - Props para passar ao componente desktop
 * @param mobileProps - Props para passar ao componente mobile
 */
export function ResponsiveComponent({
  desktop,
  mobile,
  breakpoint = 768,
  desktopProps = {},
  mobileProps = {},
}: ResponsiveComponentProps) {
  const isDesktop = useMediaQuery({ minWidth: breakpoint });
  const [isMounted, setIsMounted] = useState(false);

  useLayoutEffect(() => {
    // eslint-disable-next-line
    setIsMounted(true);
  }, []);

  // Renderizar mobile no servidor e no cliente até montar (evita hydration mismatch)
  if (!isMounted) {
    if (typeof mobile === "function") {
      const MobileComponent = mobile as React.ComponentType<any>;
      return <MobileComponent {...mobileProps} />;
    }
    return mobile;
  }

  // Se o componente é uma função (React Component), renderizar com props
  if (typeof desktop === "function" || typeof mobile === "function") {
    const DesktopComponent = desktop as React.ComponentType<any>;
    const MobileComponent = mobile as React.ComponentType<any>;

    return isDesktop ? (
      <DesktopComponent {...desktopProps} />
    ) : (
      <MobileComponent {...mobileProps} />
    );
  }

  // Se são JSX elements, renderizar diretamente
  return isDesktop ? desktop : mobile;
}
