import { formatMoney, formatDate, cn } from '../../lib/utils';
import { useData } from '../../contexts/DataContext';
import { categoryIcons } from '../../lib/categoryIcons';
import { HelpCircle } from 'lucide-react';

export function TransactionRow({ transaction, accounts, onEdit, onDelete }) {
    const { categories } = useData();
    const { type, category, amount, description, date, accountId } = transaction;
    const isIncome = type === 'income';

    // Find category from dynamic data
    const cat = categories.find(c => c.id === category);

    // Fallback to defaults if not found (legacy data compat)
    const Icon = cat && categoryIcons[cat.icon] ? categoryIcons[cat.icon] : HelpCircle;
    const label = cat ? cat.name : category;
    const color = cat ? cat.color : (isIncome ? '#10b981' : '#f43f5e'); // Default Emerald/Rose if no category found

    const account = accounts.find(a => a.id === accountId);

    return (
        <div className="flex items-center justify-between p-4 rounded-xl bg-white dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors border border-slate-200 dark:border-white/5 group shadow-sm dark:shadow-none">
            <div className="flex items-center gap-4">
                <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                    style={{
                        backgroundColor: `${color}20`,
                        color: color
                    }}
                >
                    <Icon size={20} />
                </div>
                <div>
                    <p className="font-bold text-slate-900 dark:text-white text-sm">{description || label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
                        <span>{formatDate(date)}</span>
                        <span className="w-1 h-1 bg-slate-300 dark:bg-slate-600 rounded-full"></span>
                        <span style={{ color: account?.color || '#64748b' }}>{account?.name || 'ไม่ระบุ'}</span>
                    </p>
                </div>
            </div>
            <div className="text-right">
                <p className={cn("font-bold", isIncome ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>
                    {isIncome ? '+' : '-'}{formatMoney(amount, transaction.currency)}
                </p>
                <div className="flex gap-3 justify-end mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {onEdit && <button onClick={() => onEdit(transaction)} className="text-xs text-amber-500 dark:text-amber-400 hover:underline">แก้ไข</button>}
                    {onDelete && <button onClick={() => onDelete(transaction.id)} className="text-xs text-rose-500 dark:text-rose-400 hover:underline">ลบ</button>}
                </div>
            </div>
        </div>
    );
}
