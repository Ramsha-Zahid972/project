import React, { createContext, useContext, useMemo, useState } from "react";
import ToastStack from "../components/toasts/ToastStack";

const ToastContext = createContext();

let toastIdCounter = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = "info", duration = 4000) => {
    toastIdCounter += 1;
    const id = toastIdCounter;
    setToasts((prev) => [...prev, { id, message, type }]);
    if (duration) {
      setTimeout(() => removeToast(id), duration);
    }
  };

  const removeToast = (id) =>
    setToasts((prev) => prev.filter((toast) => toast.id !== id));

  const value = useMemo(
    () => ({
      addToast,
      removeToast,
    }),
    []
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastStack toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside a ToastProvider");
  }
  return context;
};

