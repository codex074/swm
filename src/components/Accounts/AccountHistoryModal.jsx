import { useMemo } from 'react';
import { useData } from '../../contexts/DataContext';
import { Modal } from '../ui/Modal';
import { TransactionRow } from '../Transactions/TransactionRow';
import { formatMoney } from '../../lib/utils';

export function AccountHistoryModal({ isOpen, onClose, account }) {
    const { transactions, accounts } = useData();

    // Filter transactions for this account
    const accountTransactions = useMemo(() => {
        if (!account) return [];
        return transactions
            .filter(t => t.accountId === account.id)
            .sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [transactions, account]);

    // Calculate dynamic balance for header (optional, but nice)
    // Actually, simply showing the current balance passed in 'account' object or re-calculating it is fine.
    // Let's rely on the passed 'account' object, but maybe re-calculate if we want real-time consistent with global state.
    // Dashboard does this: const accTxs = transactions.filter(t => t.accountId === acc.id);
    // const net = accTxs.reduce((s, t) => s + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0);
    // const realBalance = Number(account?.amount || 0) + net;

    // However, the `account` prop passed from Accounts.jsx might just be the raw account doc.
    // Accounts.jsx calculates balance itself.
    // Let's just calculate it here to be safe and consistent.
    const currentBalance = useMemo(() => {
        if (!account) return 0;
        const accTxs = transactions.filter(t => t.accountId === account.id);
        const net = accTxs.reduce((s, t) => s + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0);
        return Number(account.amount || 0) + net;
    }, [transactions, account]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={account?.name || 'Account History'}>
            <div className="mb-6 bg-slate-100 dark:bg-slate-800/50 p-4 rounded-xl flex justify-between items-center border border-slate-200 dark:border-slate-700/50">
                <span className="text-slate-400">ยอดเงินปัจจุบัน</span>
                <span className={`text-xl font-bold ${currentBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {formatMoney(currentBalance, account?.currency)}
                </span>
            </div>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                {accountTransactions.length > 0 ? (
                    accountTransactions.map(t => (
                        <TransactionRow key={t.id} transaction={t} accounts={accounts} />
                    ))
                ) : (
                    <div className="text-center py-12 text-slate-500">
                        <p>ไม่มีรายการเดินบัญชี</p>
                    </div>
                )}
            </div>
        </Modal>
    );
}
