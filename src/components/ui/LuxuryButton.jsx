import { cn } from '../../lib/utils';

export function LuxuryButton({ children, className, variant = "primary", ...props }) {
    // variant could handle color shifts if needed, but for now enforcing one style
    return (
        <button
            className={cn("luxury-button font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2", className)}
            {...props}
        >
            {children}
        </button>
    );
}
