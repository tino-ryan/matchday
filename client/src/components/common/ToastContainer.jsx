import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

// Toast types with configurations
const TOAST_TYPES = {
  success: {
    icon: CheckCircle,
    bg: 'bg-green-500',
    border: 'border-green-600',
    text: 'text-white'
  },
  error: {
    icon: XCircle,
    bg: 'bg-red-500',
    border: 'border-red-600',
    text: 'text-white'
  },
  warning: {
    icon: AlertCircle,
    bg: 'bg-yellow-500',
    border: 'border-yellow-600',
    text: 'text-white'
  },
  info: {
    icon: Info,
    bg: 'bg-blue-500',
    border: 'border-blue-600',
    text: 'text-white'
  }
};

function Toast({ type = 'info', message, onClose, duration = 5000 }) {
  const config = TOAST_TYPES[type] || TOAST_TYPES.info;
  const Icon = config.icon;

  useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);

      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  return (
    <div 
      className={`${config.bg} ${config.border} border-2 rounded-lg shadow-2xl px-4 py-3 flex items-center gap-3 min-w-[300px] max-w-md animate-slide-in-right`}
    >
      <Icon className={`w-5 h-5 ${config.text} flex-shrink-0`} />
      <p className={`${config.text} font-semibold flex-1`}>{message}</p>
      <button
        onClick={onClose}
        className={`${config.text} hover:opacity-70 transition-opacity`}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    // Listen for custom toast events
    const handleShowToast = (event) => {
      const { type, message, duration } = event.detail;
      
      const id = Date.now();
      const newToast = {
        id,
        type: type || 'info',
        message: message || 'Notification',
        duration: duration || 5000
      };

      setToasts(prev => [...prev, newToast]);
    };

    window.addEventListener('showToast', handleShowToast);

    return () => {
      window.removeEventListener('showToast', handleShowToast);
    };
  }, []);

  const removeToast = (id) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-3 pointer-events-none">
      {toasts.map(toast => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast
            type={toast.type}
            message={toast.message}
            duration={toast.duration}
            onClose={() => removeToast(toast.id)}
          />
        </div>
      ))}
    </div>
  );
}

// Helper function to show toasts programmatically
export const showToast = (type, message, duration = 5000) => {
  const event = new CustomEvent('showToast', {
    detail: { type, message, duration }
  });
  window.dispatchEvent(event);
};

// Convenience functions
export const toast = {
  success: (message, duration) => showToast('success', message, duration),
  error: (message, duration) => showToast('error', message, duration),
  warning: (message, duration) => showToast('warning', message, duration),
  info: (message, duration) => showToast('info', message, duration)
};