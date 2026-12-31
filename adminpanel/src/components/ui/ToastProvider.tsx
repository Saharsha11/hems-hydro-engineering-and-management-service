"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertCircleIcon, CheckCircleIcon, CloseIcon } from "@/components/Icons";

type ToastType = "success" | "error";

interface ToastItem {
  id: number;
  type: ToastType;
  message: string;
  duration: number;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: () => {} };
  }
  return ctx;
}

function ToastCard({
  toast,
  onClose,
}: {
  toast: ToastItem;
  onClose: (id: number) => void;
}) {
  useEffect(() => {
    const timer = window.setTimeout(() => onClose(toast.id), toast.duration);
    return () => window.clearTimeout(timer);
  }, [toast.id, toast.duration, onClose]);

  const isSuccess = toast.type === "success";

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className="hems-toast-enter pointer-events-auto relative w-full max-w-md overflow-hidden rounded-md border border-outline-variant bg-background shadow-xl shadow-navy/15"
    >
      <div className="flex items-start gap-3 px-4 py-3.5 pr-10">
        <div
          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
            isSuccess
              ? "bg-success-container text-success"
              : "bg-error-container text-error"
          }`}
        >
          {isSuccess ? (
            <CheckCircleIcon className="h-4 w-4" />
          ) : (
            <AlertCircleIcon className="h-4 w-4" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-label text-[14px] leading-5 text-navy">
            {isSuccess ? "Action completed" : "Something went wrong"}
          </p>
          <p className="mt-0.5 font-body text-[14px] leading-5 text-body-text">
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onClose(toast.id)}
          aria-label="Dismiss notification"
          className="absolute right-2.5 top-2.5 rounded-sm p-1 text-muted-text hover:bg-soft-background hover:text-navy transition-colors cursor-pointer"
        >
          <CloseIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Animated countdown progress bar */}
      <div className="h-[3px] w-full bg-soft-background overflow-hidden">
        <div
          className={`h-full origin-left ${
            isSuccess ? "bg-success" : "bg-error"
          }`}
          style={{
            animation: `hems-toast-progress ${toast.duration}ms linear forwards`,
          }}
        />
      </div>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const removeToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "success", duration = 3800) => {
      const id = nextId.current++;
      setToasts((prev) => [...prev.slice(-2), { id, type, message, duration }]);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-5 left-1/2 -translate-x-1/2 z-[100] flex w-full max-w-md flex-col gap-2.5 px-4"
      >
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onClose={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
