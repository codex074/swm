import { cn } from '../../lib/utils';
import { forwardRef } from 'react';

export const LuxuryInput = forwardRef(({ className, ...props }, ref) => {
    return (
        <input
            ref={ref}
            className={cn("luxury-input w-full rounded-xl py-3 px-4", className)}
            {...props}
        />
    );
});

LuxuryInput.displayName = 'LuxuryInput';
