import { RotateCcw } from 'lucide-react';
import { LuxuryInput } from './LuxuryInput';

export function DateFilter({ startDate, endDate, onChange }) {
    const handleReset = () => {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
        const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
        onChange({ startDate: start, endDate: end });
    };

    return (
        <div className="flex flex-wrap items-center gap-2 p-2 bg-white dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50">
            <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 pl-2">จาก</span>
                <input
                    type="date"
                    value={startDate}
                    onChange={(e) => onChange({ startDate: e.target.value, endDate })}
                    className="bg-transparent text-sm text-white px-2 py-1 rounded-lg border border-slate-600 focus:border-amber-500 outline-none"
                    style={{ colorScheme: 'dark' }}
                />
            </div>
            <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">ถึง</span>
                <input
                    type="date"
                    value={endDate}
                    onChange={(e) => onChange({ startDate, endDate: e.target.value })}
                    className="bg-transparent text-sm text-white px-2 py-1 rounded-lg border border-slate-600 focus:border-amber-500 outline-none"
                    style={{ colorScheme: 'dark' }}
                />
            </div>
            <button
                onClick={handleReset}
                className="ml-auto p-1.5 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                title="Reset to This Month"
            >
                <RotateCcw size={14} />
            </button>
        </div>
    );
}
