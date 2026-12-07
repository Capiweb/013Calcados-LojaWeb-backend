"use client";

import { AlertType } from "@/components/Modals/AlertModal";
import { useState } from "react";

interface AlertConfig {
  type: AlertType;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  showCancelButton?: boolean;
  autoClose?: number;
  onConfirm?: () => void | Promise<void>;
}

export const useAlert = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [alertConfig, setAlertConfig] = useState<AlertConfig>({
    type: "info",
    title: "",
    message: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const showAlert = (config: AlertConfig) => {
    setAlertConfig(config);
    setIsOpen(true);
  };

  const closeAlert = () => {
    setIsOpen(false);
    setIsLoading(false);
  };

  const handleConfirm = async () => {
    if (alertConfig.onConfirm) {
      setIsLoading(true);
      try {
        await alertConfig.onConfirm();
      } catch (error) {
        console.error("Error in alert confirm:", error);
      } finally {
        setIsLoading(false);
        closeAlert();
      }
    } else {
      closeAlert();
    }
  };

  const success = (
    title: string,
    message: string,
    options?: {
      autoClose?: number;
      confirmText?: string;
      onConfirm?: () => void | Promise<void>;
    }
  ) => {
    showAlert({
      type: "success",
      title,
      message,
      autoClose: options?.autoClose || 3000,
      confirmText: options?.confirmText || "OK",
      onConfirm: options?.onConfirm,
    });
  };

  const error = (
    title: string,
    message: string,
    options?: {
      confirmText?: string;
      onConfirm?: () => void | Promise<void>;
    }
  ) => {
    showAlert({
      type: "error",
      title,
      message,
      confirmText: options?.confirmText || "Fechar",
      onConfirm: options?.onConfirm,
    });
  };

  const warning = (
    title: string,
    message: string,
    options?: {
      confirmText?: string;
      cancelText?: string;
      onConfirm?: () => void | Promise<void>;
    }
  ) => {
    showAlert({
      type: "warning",
      title,
      message,
      showCancelButton: true,
      confirmText: options?.confirmText || "Confirmar",
      cancelText: options?.cancelText || "Cancelar",
      onConfirm: options?.onConfirm,
    });
  };

  const info = (
    title: string,
    message: string,
    options?: {
      autoClose?: number;
      confirmText?: string;
      onConfirm?: () => void | Promise<void>;
    }
  ) => {
    showAlert({
      type: "info",
      title,
      message,
      autoClose: options?.autoClose || 0,
      confirmText: options?.confirmText || "OK",
      onConfirm: options?.onConfirm,
    });
  };

  const confirm = (
    title: string,
    message: string,
    options?: {
      confirmText?: string;
      cancelText?: string;
      onConfirm?: () => void | Promise<void>;
    }
  ) => {
    showAlert({
      type: "info",
      title,
      message,
      showCancelButton: true,
      confirmText: options?.confirmText || "Confirmar",
      cancelText: options?.cancelText || "Cancelar",
      onConfirm: options?.onConfirm,
    });
  };

  return {
    isOpen,
    closeAlert,
    showAlert,
    handleConfirm,
    isLoading,
    alertConfig,
    // Convenience methods
    success,
    error,
    warning,
    info,
    confirm,
  };
};
