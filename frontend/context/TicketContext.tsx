"use client";

import React, { createContext, ReactNode, useContext, useState } from "react";

interface TicketContextType {
  isTicketModalOpen: boolean;
  setIsTicketModalOpen: (isOpen: boolean) => void;
  ticketTitle: string;
  setTicketTitle: (title: string) => void;
  ticketDescription: string;
  setTicketDescription: (description: string) => void;
  submitTicket: (onSuccess?: () => void) => void;
}

const TicketContext = createContext<TicketContextType | undefined>(undefined);

interface TicketProviderProps {
  children: ReactNode;
}

export const TicketProvider: React.FC<TicketProviderProps> = ({ children }) => {
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [ticketTitle, setTicketTitle] = useState("");
  const [ticketDescription, setTicketDescription] = useState("");

  const submitTicket = (onSuccess?: () => void) => {
    // Aqui você implementaria a lógica de envio do ticket
    // Resetando os campos e fechando o modal
    setTicketTitle("");
    setTicketDescription("");
    setIsTicketModalOpen(false);

    // Chamando o callback de sucesso (que irá mostrar o modal no componente)
    if (onSuccess) {
      onSuccess();
    }
  };

  const value = {
    isTicketModalOpen,
    setIsTicketModalOpen,
    ticketTitle,
    setTicketTitle,
    ticketDescription,
    setTicketDescription,
    submitTicket,
  };

  return (
    <TicketContext.Provider value={value}>{children}</TicketContext.Provider>
  );
};

export const useTicket = (): TicketContextType => {
  const context = useContext(TicketContext);
  if (context === undefined) {
    throw new Error("useTicket must be used within a TicketProvider");
  }
  return context;
};
