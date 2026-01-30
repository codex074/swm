import { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import { LuxuryInput } from '../ui/LuxuryInput';
import { LuxuryButton } from '../ui/LuxuryButton';
import { formatMoney } from '../../lib/utils';
import { RefreshCw, ArrowRight } from 'lucide-react';
import { getExchangeRate } from '../../lib/exchangeRate';

export function TransferForm({ onClose }) {
    const { accounts, addData, updateData } = useData();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        sourceId: '',
        destId: '',
        date: new Date().toISOString().split('T')[0],
        sourceAmount: '',
        destAmount: '',
        note: ''
    });

    // Valid accounts (exclude credit cards for destination? maybe allow paying credit card debt via transfer?)
    // Let's allow all for maximum flexibility, but maybe warn if it's weird.

    const sourceAccount = accounts.find(a => a.id === formData.sourceId);
    const destAccount = accounts.find(a => a.id === formData.destId);
    const isCrossCurrency = sourceAccount && destAccount && sourceAccount.currency !== destAccount.currency;

    // Auto-select first two accounts if available
    useEffect(() => {
        if (accounts.length >= 2 && !formData.sourceId && !formData.destId) {
            setFormData(prev => ({
                ...prev,
                sourceId: accounts[0].id,
                destId: accounts[1].id
            }));
        }
    }, [accounts]);

    // If same currency, keep amounts synced
    useEffect(() => {
        if (sourceAccount && destAccount && sourceAccount.currency === destAccount.currency) {
            setFormData(prev => ({ ...prev, destAmount: prev.sourceAmount }));
        }
    }, [formData.sourceAmount, sourceAccount, destAccount]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.sourceId || !formData.destId) {
            addToast('error', 'Error', 'กรุณาเลือกบัญชีต้นทางและปลายทาง');
            return;
        }

        if (formData.sourceId === formData.destId) {
            addToast('error', 'Error', 'บัญชีต้นทางและปลายทางต้องไม่เหมือนกัน');
            return;
        }

        if (Number(formData.sourceAmount) <= 0) {
            addToast('error', 'Error', 'กรุณาระบุจำนวนเงิน');
            return;
        }

        if (isCrossCurrency && Number(formData.destAmount) <= 0) {
            addToast('error', 'Error', 'กรุณาระบุยอดเงินที่จะได้รับ');
            return;
        }

        setLoading(true);
        try {
            const date = new Date(formData.date);
            const sourceAmt = Number(formData.sourceAmount);
            const destAmt = isCrossCurrency ? Number(formData.destAmount) : sourceAmt;

            // 1. Create Expense Transaction (Source)
            await addData('transactions', {
                type: 'expense',
                amount: sourceAmt,
                category: 'transfer', // create a special category or handled in UI? 'transfer' usually exists or we map it
                description: `โอนไป ${destAccount.name} ${formData.note ? `(${formData.note})` : ''}`,
                date: formData.date,
                accountId: formData.sourceId,
                isTransfer: true,
                relatedAccountId: formData.destId
            });

            // 2. Create Income Transaction (Dest)
            await addData('transactions', {
                type: 'income',
                amount: destAmt,
                category: 'transfer',
                description: `รับโอนจาก ${sourceAccount.name} ${formData.note ? `(${formData.note})` : ''}`,
                date: formData.date,
                accountId: formData.destId,
                isTransfer: true,
                relatedAccountId: formData.sourceId
            });

            // 3. Update Source Balance
            // Handle credit card logic (balance is negative for debt usually, but stored as number? AccountForm stores debt as negative)
            // If paying credit card debt, we are transferring TO it, so balance increases (becomes less negative).
            // Logic: Balance + Income - Expense. So just adding transaction usually enough IF we calculated balance dynamically from transactions.
            // BUT our system seems to store balance in Account document too (initial balance + transactions?).
            // Let's check Accounts.jsx: calculateBalance uses acc.balance + transactions.
            // The Account `balance` field is likely the "Initial Balance".
            // NO, typically in these simple apps, we just add transaction.
            // EXCEPT existing code in AccountForm updates `balance` in Firestore directly?
            // Let's check AccountForm... `balance: finalBalance`. It sets the field.
            // AND Accounts.jsx: `const currentBal = calculateBalance(acc)`.
            // `calculateBalance` = `initialBalance + transactions sum`.
            // So we DO NOT need to update Account document balance field unless we want to "reconcile".
            // BUT the Prompt Round 4 said "Automatically updating investment units...".
            // Let's stick to: Create Transactions. The Balance is calculated dynamically in UI.
            // WAIT - investments are different.

            // Let's verify DataContext/Accounts logic.
            // Accounts.jsx: `const net = accTxs.reduce(...)`. `return Number(acc.balance) + net`.
            // So creating transactions is ENOUGH to update the displayed balance.

            addToast('success', 'Transfer Success', 'โอนเงินเรียบร้อยแล้ว');
            onClose();

        } catch (error) {
            console.error(error);
            addToast('error', 'Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex gap-4 items-center">
                <div className="flex-1">
                    <label className="block text-xs text-slate-400 mb-2">จากบัญชี</label>
                    <select
                        className="luxury-input w-full rounded-xl py-3 px-4 bg-slate-800"
                        value={formData.sourceId}
                        onChange={e => setFormData({ ...formData, sourceId: e.target.value })}
                    >
                        <option value="" disabled>เลือกบัญชี</option>
                        {accounts.map(acc => (
                            <option key={acc.id} value={acc.id}>{acc.name} ({acc.currency})</option>
                        ))}
                    </select>
                </div>
                <ArrowRight className="text-slate-500 mt-6" />
                <div className="flex-1">
                    <label className="block text-xs text-slate-400 mb-2">ไปบัญชี</label>
                    <select
                        className="luxury-input w-full rounded-xl py-3 px-4 bg-slate-800"
                        value={formData.destId}
                        onChange={e => setFormData({ ...formData, destId: e.target.value })}
                    >
                        <option value="" disabled>เลือกบัญชี</option>
                        {accounts.map(acc => (
                            <option key={acc.id} value={acc.id}>{acc.name} ({acc.currency})</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-slate-400 mb-2">วันที่โอน</label>
                    <LuxuryInput
                        type="date"
                        value={formData.date}
                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                    />
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-2">หมายเหตุ (Optional)</label>
                    <LuxuryInput
                        type="text"
                        placeholder="เช่น ค่าอาหาร, คืนเงิน"
                        value={formData.note}
                        onChange={e => setFormData({ ...formData, note: e.target.value })}
                    />
                </div>
            </div>

            <div className="p-4 bg-slate-900/50 rounded-xl border border-white/5 space-y-4">
                <div>
                    <label className="block text-xs text-slate-400 mb-2">
                        ยอดเงินที่โอนออก ({sourceAccount?.currency || '-'})
                    </label>
                    <LuxuryInput
                        type="number"
                        step="any"
                        placeholder="0.00"
                        required
                        value={formData.sourceAmount}
                        onChange={e => setFormData({ ...formData, sourceAmount: e.target.value })}
                    />
                </div>

                {isCrossCurrency && (
                    <div className="animate-in fade-in slide-in-from-top-2">
                        <label className="block text-xs text-emerald-400 mb-2">
                            ยอดเงินที่ได้รับ ({destAccount?.currency || '-'})
                        </label>
                        <div className="relative">
                            <LuxuryInput
                                type="number"
                                step="any"
                                placeholder="0.00"
                                required
                                value={formData.destAmount}
                                onChange={e => setFormData({ ...formData, destAmount: e.target.value })}
                            />
                            {formData.sourceAmount && formData.destAmount && (
                                <p className="text-[10px] text-slate-500 text-right mt-1">
                                    Rate: 1 {sourceAccount.currency} ≈ {(Number(formData.destAmount) / Number(formData.sourceAmount)).toFixed(4)} {destAccount.currency}
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <LuxuryButton type="submit" className="w-full" disabled={loading}>
                {loading ? 'Processing...' : 'ยืนยันการโอนเงิน'}
            </LuxuryButton>
        </form>
    );
}
