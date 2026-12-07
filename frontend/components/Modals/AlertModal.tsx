"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import React from "react";
import { Button } from "../ui";

export type AlertType = "success" | "error" | "warning" | "info";

interface AlertModalProps {
  isOpen: boolean;
  type: AlertType;
  title: string;
  message: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
  showCancelButton?: boolean;
  autoClose?: number;
  isLoading?: boolean;
}

const AlertModal: React.FC<AlertModalProps> = ({
  isOpen,
  type,
  title,
  message,
  onClose,
  onConfirm,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  showCancelButton = false,
  autoClose = 0,
  isLoading = false,
}) => {
  const [open, setOpen] = React.useState(isOpen);

  React.useEffect(() => {
    setOpen(isOpen);
  }, [isOpen]);

  React.useEffect(() => {
    if (open && autoClose > 0) {
      const timer = setTimeout(() => {
        setOpen(false);
        onClose();
      }, autoClose);
      return () => clearTimeout(timer);
    }
  }, [open, autoClose, onClose]);

  const getIconAndColors = () => {
    // Single color standard: orange for all types
    return {
      icon:
        type === "success"
          ? CheckCircle2
          : type === "error"
            ? AlertCircle
            : type === "warning"
              ? AlertTriangle
              : Info,
      bgColor: "bg-primary-50",
      iconColor: "text-primary-600",
      borderColor: "border-primary-200",
    };
  };

  const {
    icon: IconComponent,
    iconColor,
    bgColor,
    borderColor,
  } = getIconAndColors();

  // Toast notification para autoClose
  if (autoClose > 0) {
    if (!open) return null;

    return (
      <div className="fixed top-6 right-6 z-50 max-w-sm w-full mx-4 animate-in fade-in slide-in-from-top duration-300">
        <div
          className={`${bgColor} border-2 ${borderColor} rounded-lg shadow-lg p-4 flex items-start gap-3`}
        >
          <div className="flex-shrink-0 mt-0.5">
            <IconComponent className={`${iconColor} h-5 w-5`} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-gray-900 text-sm font-petra">
              {title}
            </h3>
            <p className="text-gray-700 text-xs mt-1 whitespace-pre-wrap">
              {message}
            </p>
          </div>
          <Button
            onClick={() => {
              setOpen(false);
              onClose();
            }}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition bg-primary-500 hover:bg-primary-300 text-white  p-1 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
          >
            <X size={16} />
          </Button>
        </div>
      </div>
    );
  }

  // Modal clássico com cor laranja e branco
  const handleConfirm = async () => {
    if (onConfirm) {
      await onConfirm();
    }
    setOpen(false);
    onClose();
  };

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);
    if (!newOpen) {
      onClose();
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="bg-white dark:bg-neutral-900 border-2 border-primary-500">
        <AlertDialogHeader className="border-b-2 border-[#f2f4f6]">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <IconComponent className={`${iconColor} h-6 w-6`} />
            </div>
            <AlertDialogTitle className="text-lg font-bold text-[#101727] font-petra">
              {title}
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-sm text-[#495565] mt-2 whitespace-pre-wrap font-roboto">
            {message}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div className="flex gap-2 justify-end pt-4">
          {showCancelButton && (
            <AlertDialogCancel
              disabled={isLoading}
              className="border-2 border-[#f2f4f6] text-[#101727] hover:bg-gray-50"
            >
              {cancelText}
            </AlertDialogCancel>
          )}
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={isLoading}
            className="bg-primary-500 hover:bg-primary-600 text-white font-petra font-bold"
          >
            {isLoading ? "Processando..." : confirmText}
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default AlertModal;
