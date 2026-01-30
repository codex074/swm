import { cn } from '../../lib/utils';

export function LuxuryCard({ children, className, ...props }) {
    return (
        <div
            className={cn("luxury-card rounded-2xl p-6", className)}
            {...props}
        >
            {children}
        </div>
    );
}
