import React, { createContext, useContext, useState, useCallback } from "react";
import { MdClose, MdCheckCircle, MdError, MdInfo } from "react-icons/md";

const ToastContext = createContext();

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((message, type = "info", timeout = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, timeout);
  }, []);

  const removeToast = (id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  };

  const getToastStyles = (type) => {
    switch (type) {
      case "error":
        return {
          bg: "bg-red-50",
          border: "border-red-300",
          icon: "text-red-600",
          title: "text-red-900",
          message: "text-red-800",
          button: "hover:bg-red-100",
          shadow: "shadow-lg",
        };
      case "success":
        return {
          bg: "bg-green-50",
          border: "border-green-200",
          icon: "text-green-600",
          title: "text-green-900",
          message: "text-green-700",
          button: "hover:bg-green-100",
          shadow: "shadow-md",
        };
      case "info":
        return {
          bg: "bg-blue-50",
          border: "border-blue-200",
          icon: "text-blue-600",
          title: "text-blue-900",
          message: "text-blue-700",
          button: "hover:bg-blue-100",
          shadow: "shadow-md",
        };
      default:
        return {
          bg: "bg-gray-50",
          border: "border-gray-200",
          icon: "text-gray-600",
          title: "text-gray-900",
          message: "text-gray-700",
          button: "hover:bg-gray-100",
          shadow: "shadow-md",
        };
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "error":
        return <MdError className="w-5 h-5" />;
      case "success":
        return <MdCheckCircle className="w-5 h-5" />;
      case "info":
        return <MdInfo className="w-5 h-5" />;
      default:
        return <MdInfo className="w-5 h-5" />;
    }
  };

  const getTitle = (type) => {
    switch (type) {
      case "error":
        return "Error";
      case "success":
        return "Success";
      case "info":
        return "Info";
      default:
        return "Notification";
    }
  };

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed right-4 top-4 z-50 flex flex-col gap-3 max-w-sm">
        {toasts.map((t) => {
          const styles = getToastStyles(t.type);
          return (
            <div
              key={t.id}
              className={`${styles.bg} ${styles.border} border rounded-lg ${styles.shadow || "shadow-md"} p-4 animate-slide-in transition-all duration-300`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1">
                  <div className={`${styles.icon} flex-shrink-0 mt-0.5`}>
                    {getIcon(t.type)}
                  </div>
                  <div className="flex-1">
                    <h3
                      className={`${styles.title} font-semibold text-sm mb-1`}
                    >
                      {getTitle(t.type)}
                    </h3>
                    <p className={`${styles.message} text-sm`}>{t.message}</p>
                  </div>
                </div>
                <button
                  onClick={() => removeToast(t.id)}
                  className={`${styles.button} ${styles.icon} flex-shrink-0 p-1 rounded transition-colors duration-200`}
                  aria-label="Close notification"
                >
                  <MdClose className="w-5 h-5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
};

export default ToastProvider;
