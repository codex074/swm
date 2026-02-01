import { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import { Modal } from '../ui/Modal';
import { LuxuryInput } from '../ui/LuxuryInput';
import { LuxuryButton } from '../ui/LuxuryButton';
import { formatMoney } from '../../lib/utils';
import { serverTimestamp } from 'firebase/firestore';

export function PayDebtModal({ isOpen, onClose, debt }) {
    const { accounts, addData, updateData } = useData();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        accountId: '',
        principalAmount: '',
        interestAmount: '',
        date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        if (debt) {
            // Estimate interest based on simple monthly calc just as a suggestion? 
            // Or just default to installment amount?
            // Let's default principal to installment for now
            setFormData(prev => ({
                ...prev,
                principalAmount: debt.installment || '',
                interestAmount: '0'
            }));
        }
        if (accounts.length > 0 && !formData.accountId) {
            setFormData(prev => ({ ...prev, accountId: accounts[0].id }));
        }
    }, [debt, accounts]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (!formData.accountId) throw new Error("กรุณาเลือกบัญชีที่ใช้จ่าย");

            const principal = Number(formData.principalAmount);
            const interest = Number(formData.interestAmount);
            const totalPayment = principal + interest;

            // 1. Create Transaction
            await addData('transactions', {
                title: `ชำระหนี้: ${debt.title}`,
                amount: totalPayment,
                type: 'expense',
                category: 'bills', // Or maybe create a specific 'debt' category later
                accountId: formData.accountId,
                description: `เงินต้น: ${principal}, ดอกเบี้ย: ${interest}`,
                date: formData.date
            });

            // 2. Update Debt
            const newRemaining = Math.max(0, debt.remainingAmount - principal);
            await updateData('debts', debt.id, {
                remainingAmount: newRemaining,
                lastPaymentDate: serverTimestamp()
            });

            addToast('success', 'Success', 'บันทึกการชำระหนี้เรียบร้อย');
            onClose();
        } catch (error) {
            addToast('error', 'Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`ชำระหนี้: ${debt?.title}`}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="p-4 bg-slate-100 dark:bg-slate-800/50 rounded-xl mb-4 border border-slate-200 dark:border-slate-700/50">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-slate-400">ยอดหนี้คงเหลือ</span>
                        <span className="text-xl font-bold text-rose-400">
                            {formatMoney(debt?.remainingAmount)}
                        </span>
                    </div>
                </div>

                <div>
                    <label className="block text-xs text-slate-400 mb-2">วันที่ชำระ</label>
                    <LuxuryInput
                        type="date"
                        required
                        value={formData.date}
                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-xs text-slate-400 mb-2">ตัดจากบัญชี</label>
                    <select
                        className="luxury-input w-full rounded-xl py-3 px-4"
                        value={formData.accountId}
                        onChange={e => setFormData({ ...formData, accountId: e.target.value })}
                    >
                        {accounts.map(acc => (
                            <option key={acc.id} value={acc.id}>{acc.name} ({formatMoney(acc.amount)})</option>
                        ))}
                    </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs text-slate-400 mb-2">ชำระเงินต้น</label>
                        <LuxuryInput
                            type="number"
                            required
                            value={formData.principalAmount}
                            onChange={e => setFormData({ ...formData, principalAmount: e.target.value })}
                            placeholder="0.00"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 mb-2">ดอกเบี้ย</label>
                        <LuxuryInput
                            type="number"
                            required
                            value={formData.interestAmount}
                            onChange={e => setFormData({ ...formData, interestAmount: e.target.value })}
                            placeholder="0.00"
                        />
                    </div>
                </div>

                <div className="p-3 bg-slate-700/30 rounded-lg text-sm text-slate-300 flex justify-between">
                    <span>ยอดชำระรวม:</span>
                    <span className="font-bold text-amber-500">
                        {formatMoney(Number(formData.principalAmount) + Number(formData.interestAmount))}
                    </span>
                </div>

                <LuxuryButton type="submit" className="w-full mt-4" disabled={loading}>
                    {loading ? 'Processing...' : 'ยืนยันการชำระ'}
                </LuxuryButton>
            </form>
        </Modal>
    );
}
