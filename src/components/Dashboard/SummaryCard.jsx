import { LuxuryCard } from '../ui/LuxuryCard';
import { formatMoney, cn } from '../../lib/utils';

export function SummaryCard({ title, value, type, icon: Icon }) {
    const colorClass = type === 'income' ? 'text-emerald-400' : type === 'expense' ? 'text-rose-400' : 'text-amber-400';
    const borderClass = type === 'income' ? 'border-emerald-500' : type === 'expense' ? 'border-rose-500' : 'border-amber-500';

    return (
        <LuxuryCard className={cn("border-l-4", borderClass)}>
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-slate-400 text-sm mb-1">{title}</p>
                    <h3 className={cn("text-2xl font-bold", colorClass)}>{formatMoney(value)}</h3>
                </div>
                <div className="text-white/50">
                    <Icon size={32} />
                </div>
            </div>
        </LuxuryCard>
    );
}
