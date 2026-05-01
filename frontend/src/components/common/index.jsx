import { X } from 'lucide-react';
import { useEffect } from 'react';

// Modal
export const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  useEffect(() => {
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className={`relative z-10 w-full ${sizes[size]} bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl animate-fade-in`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6 max-h-[80vh] overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

// Status Badge
const statusColors = {
  Available: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  'In Trip': 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  Maintenance: 'bg-red-500/15 text-red-400 border border-red-500/30',
  Inactive: 'bg-slate-500/15 text-slate-400 border border-slate-500/30',
  'On Trip': 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  'Off Duty': 'bg-slate-500/15 text-slate-400 border border-slate-500/30',
  Scheduled: 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
  Ongoing: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  Completed: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  Cancelled: 'bg-red-500/15 text-red-400 border border-red-500/30',
  Delayed: 'bg-orange-500/15 text-orange-400 border border-orange-500/30',
  Paid: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  Pending: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
  Failed: 'bg-red-500/15 text-red-400 border border-red-500/30',
  Refunded: 'bg-purple-500/15 text-purple-400 border border-purple-500/30',
  active: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  inactive: 'bg-red-500/15 text-red-400 border border-red-500/30',
};

export const StatusBadge = ({ status }) => (
  <span className={`badge ${statusColors[status] || 'bg-slate-500/15 text-slate-400'}`}>
    {status}
  </span>
);

// Loading spinner
export const Spinner = ({ size = 'md' }) => {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className={`${sizes[size]} border-2 border-slate-700 border-t-indigo-500 rounded-full animate-spin`} />
  );
};

// Loading screen
export const LoadingScreen = ({ message = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
    <Spinner size="lg" />
    <p className="text-slate-500 text-sm">{message}</p>
  </div>
);

// Empty state
export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center min-h-[300px] gap-4 text-center">
    {Icon && (
      <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center">
        <Icon size={28} className="text-slate-500" />
      </div>
    )}
    <div>
      <h3 className="text-lg font-semibold text-white mb-1">{title}</h3>
      {description && <p className="text-slate-500 text-sm max-w-xs">{description}</p>}
    </div>
    {action}
  </div>
);

// Confirm Dialog
export const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Delete', isLoading }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <p className="text-slate-400 mb-6">{message}</p>
    <div className="flex gap-3 justify-end">
      <button className="btn-secondary" onClick={onClose}>Cancel</button>
      <button
        className="flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-medium px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
        onClick={onConfirm}
        disabled={isLoading}
      >
        {isLoading ? <Spinner size="sm" /> : confirmText}
      </button>
    </div>
  </Modal>
);

// Toast
export const Toast = ({ message, type = 'success', onClose }) => {
  const colors = {
    success: 'bg-emerald-600 border-emerald-500',
    error: 'bg-red-600 border-red-500',
    info: 'bg-blue-600 border-blue-500'
  };

  return (
    <div className={`fixed bottom-6 right-6 z-[100] px-5 py-3 rounded-xl border shadow-xl 
      text-white text-sm font-medium ${colors[type]} animate-fade-in flex items-center gap-3`}>
      {message}
      <button onClick={onClose} className="opacity-70 hover:opacity-100">
        <X size={16} />
      </button>
    </div>
  );
};

// Select field
export const SelectField = ({ label, name, value, onChange, options, required }) => (
  <div>
    {label && <label className="label">{label}{required && ' *'}</label>}
    <select
      name={name}
      value={value}
      onChange={onChange}
      required={required}
      className="input-field"
    >
      {options.map(opt => (
        <option key={opt.value} value={opt.value} className="bg-slate-800">
          {opt.label}
        </option>
      ))}
    </select>
  </div>
);

// Input field wrapper
export const InputField = ({ label, required, ...props }) => (
  <div>
    {label && <label className="label">{label}{required && ' *'}</label>}
    <input className="input-field" required={required} {...props} />
  </div>
);

export const useToast = () => {
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const ToastComponent = () => toast ? (
    <Toast {...toast} onClose={() => setToast(null)} />
  ) : null;

  return { showToast, ToastComponent };
};

import { useState } from 'react';
