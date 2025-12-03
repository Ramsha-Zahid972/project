import React from "react";
import "../../styles/toast.css";

const ICONS = {
  success: "🎉",
  error: "⚠️",
  info: "ℹ️",
  warning: "⚡",
};

const ToastStack = ({ toasts, onDismiss }) => {
  if (!toasts.length) return null;

  return (
    <div className="toast-stack">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast--${toast.type}`}>
          <span className="toast__icon">{ICONS[toast.type] || "ℹ️"}</span>
          <span className="toast__message">{toast.message}</span>
          <button className="toast__close" onClick={() => onDismiss(toast.id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastStack;

