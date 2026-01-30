import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { LuxuryCard } from './LuxuryCard';

export function Modal({ isOpen, onClose, title, children, className }) {
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    if (!isOpen) return null;

    return createPortal(
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 bg-slate-900/50 dark:bg-black/80 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />
            <LuxuryCard className={cn("w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-300", className)}>
                <div className="flex justify-between items-center mb-6 border-b border-slate-200 dark:border-white/10 pb-4">
                    <h3 className="text-xl font-bold luxury-title text-amber-600 dark:text-amber-400">{title}</h3>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>
                {children}
            </LuxuryCard>
        </div>,
        document.body
    );
}
