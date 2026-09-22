import React, { useState } from 'react';
import { toast, ExternalToast } from 'sonner';
import { AlertCircle, HelpCircle, Info, X } from 'lucide-react';

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel?: () => void;
}

export interface PromptOptions {
  title: string;
  description?: string;
  defaultValue?: string;
  placeholder?: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: (value: string) => void | Promise<void>;
  onCancel?: () => void;
}

// Component for Custom Confirm Toast
const ConfirmCard: React.FC<{
  id: string | number;
  options: ConfirmOptions;
}> = ({ id, options }) => {
  const {
    title,
    description,
    confirmText = 'Xác nhận',
    cancelText = 'Hủy',
    isDestructive = false,
    onConfirm,
    onCancel,
  } = options;

  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    try {
      setLoading(true);
      await onConfirm();
    } finally {
      toast.dismiss(id);
    }
  };

  const handleCancel = () => {
    toast.dismiss(id);
    onCancel?.();
  };

  return (
    <div className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-4 text-slate-800 dark:text-slate-100 flex flex-col gap-3 font-sans animate-in fade-in zoom-in-95">
      <div className="flex items-start gap-3">
        <div
          className={`p-2 rounded-lg shrink-0 ${
            isDestructive
              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
              : 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400'
          }`}
        >
          {isDestructive ? <AlertCircle size={20} /> : <HelpCircle size={20} />}
        </div>
        <div className="flex-1 min-w-0 pt-0.5">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
            {title}
          </h4>
          {description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>
        <button
          onClick={handleCancel}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md transition-colors"
        >
          <X size={15} />
        </button>
      </div>

      <div className="flex justify-end items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={handleCancel}
          disabled={loading}
          className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
        >
          {cancelText}
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={loading}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg shadow-xs transition-all active:scale-95 disabled:opacity-50 ${
            isDestructive
              ? 'bg-rose-600 hover:bg-rose-700 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {loading ? 'Đang xử lý...' : confirmText}
        </button>
      </div>
    </div>
  );
};

// Component for Custom Prompt Toast (Inline input replacing window.prompt)
const PromptCard: React.FC<{
  id: string | number;
  options: PromptOptions;
}> = ({ id, options }) => {
  const {
    title,
    description,
    defaultValue = '',
    placeholder = '',
    confirmText = 'Xác nhận',
    cancelText = 'Hủy',
    onConfirm,
    onCancel,
  } = options;

  const [value, setValue] = useState(defaultValue);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!value.trim()) return;
    try {
      setLoading(true);
      await onConfirm(value.trim());
    } finally {
      toast.dismiss(id);
    }
  };

  const handleCancel = () => {
    toast.dismiss(id);
    onCancel?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-4 text-slate-800 dark:text-slate-100 flex flex-col gap-3 font-sans animate-in fade-in zoom-in-95"
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-lg shrink-0 bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
          <Info size={18} />
        </div>
        <div className="flex-1 min-w-0 pt-0.5">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
            {title}
          </h4>
          {description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={handleCancel}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-md transition-colors"
        >
          <X size={15} />
        </button>
      </div>

      <div>
        <input
          type="text"
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-800 dark:text-slate-100 transition-all placeholder:text-slate-400"
        />
      </div>

      <div className="flex justify-end items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={handleCancel}
          disabled={loading}
          className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
        >
          {cancelText}
        </button>
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all active:scale-95 disabled:opacity-50"
        >
          {loading ? 'Đang gửi...' : confirmText}
        </button>
      </div>
    </form>
  );
};

/**
 * Unified notification API for Vitaezy
 */
export const notify = {
  success: (message: string, options?: ExternalToast) => {
    return toast.success(message, options);
  },

  error: (message: string, options?: ExternalToast) => {
    return toast.error(message, options);
  },

  /**
   * Intelligently extracts message from an API / Axios / ProblemDetail error and displays an error toast
   */
  apiError: (error: unknown, fallbackMessage: string = 'Đã có lỗi xảy ra. Vui lòng thử lại!', options?: ExternalToast) => {
    let message = fallbackMessage;
    if (error && typeof error === 'object') {
      const err = error as any;
      if (err.response?.data?.detail) {
        message = err.response.data.detail;
      } else if (err.response?.data?.message) {
        message = err.response.data.message;
      } else if (err.response?.data?.title) {
        message = err.response.data.title;
      } else if (err.message && typeof err.message === 'string' && !err.message.startsWith('Request failed')) {
        message = err.message;
      }
    }
    return toast.error(message, options);
  },

  info: (message: string, options?: ExternalToast) => {
    return toast.info(message, options);
  },

  warning: (message: string, options?: ExternalToast) => {
    return toast.warning(message, options);
  },

  loading: (message: string, options?: ExternalToast) => {
    return toast.loading(message, options);
  },

  dismiss: (id?: string | number) => {
    toast.dismiss(id);
  },

  promise: <T,>(
    promise: Promise<T> | (() => Promise<T>),
    data: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: any) => string);
      description?: string | ((data: any) => string);
      finally?: () => void | Promise<void>;
    }
  ) => {
    return toast.promise(promise, data);
  },

  /**
   * Interactive confirmation toast replacing window.confirm
   */
  confirm: (options: ConfirmOptions) => {
    return toast.custom(
      (id) => <ConfirmCard id={id} options={options} />,
      {
        duration: 10000,
      }
    );
  },

  /**
   * Interactive prompt toast replacing window.prompt
   */
  prompt: (options: PromptOptions) => {
    return toast.custom(
      (id) => <PromptCard id={id} options={options} />,
      {
        duration: 20000,
      }
    );
  },
};
