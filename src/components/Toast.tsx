import React from 'react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'default' | 'gold';
  fallbackUrl?: string;
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onDismiss }) => {
  if (!toast) return null;

  return (
    <div
      className={`toast-pill ${toast.tone === 'gold' ? 'is-gold' : ''}`}
      role="status"
      aria-live="polite"
    >
      <div className="toast-pill__row">
        <span className="toast-pill__dot" aria-hidden="true" />
        <span className="toast-pill__text">{toast.text}</span>
        {toast.fallbackUrl && (
          <button
            type="button"
            className="toast-pill__close"
            onClick={onDismiss}
            aria-label="关闭提示"
          >
            ✕
          </button>
        )}
      </div>

      {toast.fallbackUrl && (
        <input
          type="text"
          readOnly
          className="toast-pill__url"
          value={toast.fallbackUrl}
          onFocus={(e) => e.currentTarget.select()}
          aria-label="请手动全选复制此专属链接"
        />
      )}
    </div>
  );
};
