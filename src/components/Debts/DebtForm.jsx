import { useState } from 'react';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import { LuxuryInput } from '../ui/LuxuryInput';
import { LuxuryButton } from '../ui/LuxuryButton';

export function DebtForm({ onClose }) {
    const { addData } = useData();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        totalAmount: '',
        currency: 'THB',
        remainingAmount: '', // Optional, defaults to totalAmount
        installment: '',
        interestRate: '',
        description: ''
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const amount = Number(formData.totalAmount);
            await addData('debts', {
                ...formData,
                totalAmount: amount,
                remainingAmount: formData.remainingAmount ? Number(formData.remainingAmount) : amount,
                installment: Number(formData.installment),
                interestRate: Number(formData.interestRate),
            });
            addToast('success', 'Success', 'เพิ่มรายการหนี้สินแล้ว');
            onClose();
        } catch (error) {
            addToast('error', 'Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <label className="block text-xs text-slate-400 mb-2">ชื่อรายการหนี้</label>
                <LuxuryInput
                    required
                    value={formData.title}
                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                    placeholder="เช่น ผ่อนบ้าน, กยศ."
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-slate-400 mb-2">ยอดหนี้ทั้งหมด</label>
                    <div className="flex gap-2">
                        <select
                            className="bg-slate-800 text-white rounded px-2 py-1 text-xs"
                            value={formData.currency}
                            onChange={e => setFormData({ ...formData, currency: e.target.value })}
                        >
                            <option value="THB">THB</option>
                            <option value="USD">USD</option>
                        </select>
                        <LuxuryInput
                            type="number"
                            required
                            value={formData.totalAmount}
                            onChange={e => setFormData({ ...formData, totalAmount: e.target.value })}
                            placeholder="0.00"
                        />
                    </div>
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-2">ยอดคงเหลือ (ถ้ามี)</label>
                    <LuxuryInput
                        type="number"
                        value={formData.remainingAmount}
                        onChange={e => setFormData({ ...formData, remainingAmount: e.target.value })}
                        placeholder="เท่ากับยอดทั้งหมด"
                    />
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-slate-400 mb-2">ค่างวดต่อเดือน (โดยประมาณ)</label>
                    <LuxuryInput
                        type="number"
                        required
                        value={formData.installment}
                        onChange={e => setFormData({ ...formData, installment: e.target.value })}
                        placeholder="0.00"
                    />
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-2">ดอกเบี้ย (%)</label>
                    <LuxuryInput
                        type="number"
                        step="0.01"
                        required
                        value={formData.interestRate}
                        onChange={e => setFormData({ ...formData, interestRate: e.target.value })}
                        placeholder="เช่น 2.5"
                    />
                </div>
            </div>

            <div>
                <label className="block text-xs text-slate-400 mb-2">รายละเอียดเพิ่มเติม</label>
                <LuxuryInput
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    placeholder="เลขที่สัญญา, หมายเหตุ..."
                />
            </div>

            <LuxuryButton type="submit" className="w-full mt-4" disabled={loading}>
                {loading ? 'Saving...' : 'บันทึก'}
            </LuxuryButton>
        </form>
    );
}
