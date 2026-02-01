import { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import { LuxuryInput } from '../ui/LuxuryInput';
import { LuxuryButton } from '../ui/LuxuryButton';

export function TransactionForm({ onClose, initialData = null, type = 'income' }) {
    const { accounts, categories, addData, updateData } = useData();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        amount: '',
        currency: 'THB', // Default currency
        category: '',
        accountId: '',
        description: '',
        date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            // Set default account
            if (accounts.length > 0) {
                const defaultAcc = accounts[0];
                setFormData(prev => ({ ...prev, accountId: defaultAcc.id, currency: defaultAcc.currency || 'THB' }));
            }
        }
    }, [initialData, accounts]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = {
                ...formData,
                type: initialData ? initialData.type : type,
                amount: Number(formData.amount),
                currency: formData.currency || 'THB'
            };

            if (initialData) {
                await updateData('transactions', initialData.id, data);
                addToast('success', 'Success', 'อัปเดตรายการเรียบร้อยแล้ว');
            } else {
                await addData('transactions', data);
                addToast('success', 'Success', 'บันทึกรายการเรียบร้อยแล้ว');
            }
            onClose();
        } catch (error) {
            console.error(error);
            addToast('error', 'Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    // Filter categories by type
    const availableCategories = categories.filter(c => c.type === (initialData ? initialData.type : type));

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label className="block text-xs font-bold text-amber-400 uppercase tracking-wide mb-2">จำนวนเงิน</label>
                <div className="flex gap-2">
                    <select
                        className="luxury-input w-24 rounded-xl py-3 px-2 appearance-none cursor-pointer text-center font-bold"
                        value={formData.currency}
                        onChange={e => setFormData({ ...formData, currency: e.target.value })}
                    >
                        <option value="THB">THB</option>
                        <option value="USD">USD</option>
                    </select>
                    <div className="relative group flex-1">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-serif text-xl">
                            {formData.currency === 'USD' ? '$' : '฿'}
                        </span>
                        <LuxuryInput
                            type="number"
                            step="0.01"
                            min="0"
                            required
                            className="pl-10 pr-4 text-2xl font-bold bg-slate-900/50 w-full"
                            placeholder="0.00"
                            value={formData.amount}
                            onChange={e => setFormData({ ...formData, amount: e.target.value })}
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">หมวดหมู่</label>
                    <select
                        required
                        className="luxury-input w-full rounded-xl py-3 px-4 appearance-none cursor-pointer"
                        value={formData.category}
                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                    >
                        <option value="">เลือก...</option>
                        {availableCategories.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">บัญชี</label>
                    <select
                        required
                        className="luxury-input w-full rounded-xl py-3 px-4 appearance-none cursor-pointer"
                        value={formData.accountId}
                        onChange={e => {
                            const accId = e.target.value;
                            const acc = accounts.find(a => a.id === accId);
                            setFormData({
                                ...formData,
                                accountId: accId,
                                currency: acc ? (acc.currency || 'THB') : 'THB'
                            });
                        }}
                    >
                        {accounts.map(acc => (
                            <option key={acc.id} value={acc.id}>{acc.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">รายละเอียด</label>
                <LuxuryInput
                    type="text"
                    placeholder="บันทึกช่วยจำ..."
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
            </div>

            <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">วันที่</label>
                <LuxuryInput
                    type="date"
                    required
                    value={formData.date}
                    onChange={e => setFormData({ ...formData, date: e.target.value })}
                />
            </div>

            <LuxuryButton
                type="submit"
                className="w-full hover:brightness-110 mt-4"
                disabled={loading || accounts.length === 0}
            >
                {loading ? 'Processing...' : 'บันทึกรายการ'}
            </LuxuryButton>
            {accounts.length === 0 && <p className="text-xs text-rose-400 text-center">กรุณาสร้างบัญชีทรัพย์สินก่อน</p>}
        </form>
    );
}
