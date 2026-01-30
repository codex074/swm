import { createContext, useContext, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { X, Check, AlertCircle, Info, Trash2 } from 'lucide-react';
import { cn } from '../lib/utils';

const ToastContext = createContext();

export function useToast() {
    return useContext(ToastContext);
}

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((type, title, message) => {
        const id = Math.random().toString(36).substr(2, 9);
        setToasts((prev) => [...prev, { id, type, title, message }]);

        // Auto dismiss
        setTimeout(() => {
            removeToast(id);
        }, 5000);
    }, []);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const getIcon = (type) => {
        switch (type) {
            case 'success': return <Check size={24} className="text-emerald-400" />;
            case 'error': return <AlertCircle size={24} className="text-rose-400" />;
            case 'delete': return <Trash2 size={24} className="text-rose-400" />;
            default: return <Info size={24} className="text-amber-400" />;
        }
    };

    const getBorderColor = (type) => {
        switch (type) {
            case 'success': return 'border-emerald-500/50';
            case 'error': return 'border-rose-500/50';
            case 'delete': return 'border-rose-500/50';
            default: return 'border-amber-500/50';
        }
    };

    return (
        <ToastContext.Provider value={{ addToast, removeToast }}>
            {children}
            {createPortal(
                <div className="fixed top-6 right-6 z-[100] flex flex-col gap-4">
                    {toasts.map((t) => (
                        <div
                            key={t.id}
                            className={cn(
                                "bg-slate-800/90 border text-white px-6 py-4 rounded-xl shadow-2xl backdrop-blur-md flex items-start gap-4 min-w-[300px] animate-in slide-in-from-right-full duration-500",
                                getBorderColor(t.type)
                            )}
                        >
                            <div className="mt-1">{getIcon(t.type)}</div>
                            <div className="flex-1">
                                <h4 className={cn("font-bold text-sm mb-1",
                                    t.type === 'success' ? "text-emerald-400" :
                                        t.type === 'error' ? "text-rose-400" : "text-amber-400"
                                )}>
                                    {t.title}
                                </h4>
                                <p className="text-xs text-slate-300">{t.message}</p>
                            </div>
                            <button onClick={() => removeToast(t.id)} className="text-slate-500 hover:text-white">
                                <X size={16} />
                            </button>
                        </div>
                    ))}
                </div>,
                document.body
            )}
        </ToastContext.Provider>
    );
}
