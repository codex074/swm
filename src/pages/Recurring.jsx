import { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { formatMoney } from '../lib/utils';
import { LuxuryCard } from '../components/ui/LuxuryCard';
import { Modal } from '../components/ui/Modal';
import { LuxuryInput } from '../components/ui/LuxuryInput';
import { LuxuryButton } from '../components/ui/LuxuryButton';
import { Trash2, Repeat, Plus, Calendar, Clock, Play, AlertCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

function RecurringForm({ onClose }) {
    const { addData, categories, accounts } = useData();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        amount: '',
        categoryId: '',
        accountId: '', // บัญชีที่จะใช้เมื่อทำรายการ
        frequency: 'monthly', // weekly, monthly, yearly
        dayOfWeek: '1', // 1=Mon, 7=Sun
        dayOfMonth: '1',
        monthOfYear: '1', // 1=Jan
        type: 'expense',
        isIndefinite: true,
        endDate: ''
    });

    // Filter categories by type
    const availableCategories = categories.filter(c => c.type === formData.type);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await addData('recurring', {
                ...formData,
                amount: Number(formData.amount),
                // Clean up unneeded fields based on frequency
                dayOfWeek: formData.frequency === 'weekly' ? Number(formData.dayOfWeek) : null,
                dayOfMonth: formData.frequency !== 'weekly' ? Number(formData.dayOfMonth) : null, // Used for monthly and yearly
                monthOfYear: formData.frequency === 'yearly' ? Number(formData.monthOfYear) : null,
                isIndefinite: formData.isIndefinite,
                endDate: formData.isIndefinite ? null : formData.endDate,
                categoryId: formData.categoryId || null,
                accountId: formData.accountId || null
            });

            addToast('success', 'Success', 'เพิ่มรายการประจำแล้ว');
            onClose();
        } catch (e) {
            addToast('error', 'Error', e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Type Selector - Two Buttons */}
            <div className="grid grid-cols-2 gap-2">
                <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'income', categoryId: '' })}
                    className={`p-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${formData.type === 'income'
                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                >
                    <span>💵</span>
                    <span>รายรับ</span>
                </button>
                <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'expense', categoryId: '' })}
                    className={`p-3 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${formData.type === 'expense'
                        ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                >
                    <span>💸</span>
                    <span>รายจ่าย</span>
                </button>
            </div>

            <div>
                <label className="block text-xs text-slate-400 mb-2">ชื่อรายการ</label>
                <LuxuryInput required value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} placeholder="เช่น Netflix, ค่าเช่า" />
            </div>
            <div>
                <label className="block text-xs text-slate-400 mb-2">จำนวนเงิน</label>
                <LuxuryInput type="number" required value={formData.amount} onChange={e => setFormData({ ...formData, amount: e.target.value })} placeholder="0.00" />
            </div>

            <div>
                <label className="block text-xs text-slate-400 mb-2">หมวดหมู่ (สำหรับสร้างรายการ)</label>
                <select
                    className="luxury-input w-full rounded-xl py-3 px-4"
                    value={formData.categoryId}
                    onChange={e => setFormData({ ...formData, categoryId: e.target.value })}
                >
                    <option value="">เลือกหมวดหมู่...</option>
                    {availableCategories.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-xs text-slate-400 mb-2">บัญชีที่จะใช้ทำรายการ</label>
                <select
                    className="luxury-input w-full rounded-xl py-3 px-4"
                    value={formData.accountId}
                    onChange={e => setFormData({ ...formData, accountId: e.target.value })}
                >
                    <option value="">เลือกบัญชี...</option>
                    {accounts.map(acc => (
                        <option key={acc.id} value={acc.id}>{acc.name} ({acc.currency || 'THB'})</option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block text-xs text-slate-400 mb-2">ความถี่ (Frequency)</label>
                <select
                    className="luxury-input w-full rounded-xl py-3 px-4"
                    value={formData.frequency}
                    onChange={e => setFormData({ ...formData, frequency: e.target.value })}
                >
                    <option value="weekly">รายสัปดาห์</option>
                    <option value="monthly">รายเดือน</option>
                    <option value="yearly">รายปี</option>
                </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
                {formData.frequency === 'weekly' && (
                    <div className="col-span-2">
                        <label className="block text-xs text-slate-400 mb-2">ทุกวัน</label>
                        <select
                            className="luxury-input w-full rounded-xl py-3 px-4"
                            value={formData.dayOfWeek}
                            onChange={e => setFormData({ ...formData, dayOfWeek: e.target.value })}
                        >
                            <option value="1">จันทร์</option>
                            <option value="2">อังคาร</option>
                            <option value="3">พุธ</option>
                            <option value="4">พฤหัสบดี</option>
                            <option value="5">ศุกร์</option>
                            <option value="6">เสาร์</option>
                            <option value="7">อาทิตย์</option>
                        </select>
                    </div>
                )}

                {formData.frequency === 'monthly' && (
                    <div className="col-span-2">
                        <label className="block text-xs text-slate-400 mb-2">ทุกวันที่</label>
                        <LuxuryInput type="number" min="1" max="31" required value={formData.dayOfMonth} onChange={e => setFormData({ ...formData, dayOfMonth: e.target.value })} placeholder="1-31" />
                    </div>
                )}

                {formData.frequency === 'yearly' && (
                    <>
                        <div>
                            <label className="block text-xs text-slate-400 mb-2">วันที่</label>
                            <LuxuryInput type="number" min="1" max="31" required value={formData.dayOfMonth} onChange={e => setFormData({ ...formData, dayOfMonth: e.target.value })} placeholder="1-31" />
                        </div>
                        <div>
                            <label className="block text-xs text-slate-400 mb-2">เดือน</label>
                            <select
                                className="luxury-input w-full rounded-xl py-3 px-4"
                                value={formData.monthOfYear}
                                onChange={e => setFormData({ ...formData, monthOfYear: e.target.value })}
                            >
                                <option value="1">ม.ค.</option>
                                <option value="2">ก.พ.</option>
                                <option value="3">มี.ค.</option>
                                <option value="4">เม.ย.</option>
                                <option value="5">พ.ค.</option>
                                <option value="6">มิ.ย.</option>
                                <option value="7">ก.ค.</option>
                                <option value="8">ส.ค.</option>
                                <option value="9">ก.ย.</option>
                                <option value="10">ต.ค.</option>
                                <option value="11">พ.ย.</option>
                                <option value="12">ธ.ค.</option>
                            </select>
                        </div>
                    </>
                )}

            </div>

            <div className="space-y-4 pt-2 border-t border-slate-700/50">
                <div className="flex items-center gap-3">
                    <input
                        type="checkbox"
                        id="isIndefinite"
                        className="w-5 h-5 rounded border-slate-600 bg-slate-800 text-amber-500 focus:ring-amber-500"
                        checked={formData.isIndefinite}
                        onChange={e => setFormData({ ...formData, isIndefinite: e.target.checked })}
                    />
                    <label htmlFor="isIndefinite" className="text-sm text-slate-300">ไม่มีวันสิ้นสุด (ตลอดไป)</label>
                </div>

                {!formData.isIndefinite && (
                    <div>
                        <label className="block text-xs text-slate-400 mb-2">วันที่สิ้นสุด</label>
                        <LuxuryInput
                            type="date"
                            required
                            value={formData.endDate}
                            onChange={e => setFormData({ ...formData, endDate: e.target.value })}
                        />
                    </div>
                )}
            </div>

            <LuxuryButton type="submit" className="w-full mt-4" disabled={loading}>{loading ? 'Saving...' : 'บันทึก'}</LuxuryButton>
        </form>
    );
}

function ProcessRecurringModal({ isOpen, onClose, item }) {
    const { accounts, addData } = useData();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [processData, setProcessData] = useState({
        date: new Date().toISOString().split('T')[0],
        accountId: '',
    });

    useEffect(() => {
        if (accounts.length > 0 && !processData.accountId) {
            setProcessData(prev => ({ ...prev, accountId: accounts[0].id }));
        }
    }, [accounts, processData.accountId]);

    const handleProcess = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (!processData.accountId) throw new Error("กรุณาเลือกบัญชี");

            const selectedAccount = accounts.find(a => a.id === processData.accountId);
            if (selectedAccount && selectedAccount.currency && selectedAccount.currency !== 'THB') {
                throw new Error(`ไม่สามารถทำรายการได้: บัญชี ${selectedAccount.name} เป็นสกุลเงิน ${selectedAccount.currency} (รองรับเฉพาะ THB)`);
            }

            await addData('transactions', {
                title: item.title,
                amount: Number(item.amount),
                type: item.type,
                category: item.categoryId || (item.type === 'income' ? 'salary' : 'bills'), // Fallback if no category
                accountId: processData.accountId,
                description: `Recurring: ${item.title}`,
                date: processData.date
            });

            // Optional: Update lastProcessedAt on the recurring item?
            // await updateData('recurring', item.id, { lastProcessedAt: serverTimestamp() });

            addToast('success', 'Success', 'สร้างรายการเรียบร้อยแล้ว');
            onClose();
        } catch (e) {
            addToast('error', 'Error', e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`ทำรายการ: ${item?.title}`}>
            <form onSubmit={handleProcess} className="space-y-4">
                <div className="p-4 bg-slate-100 dark:bg-slate-800/50 rounded-xl mb-4 border border-slate-200 dark:border-slate-700/50">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-slate-400">จำนวนเงิน</span>
                        <span className={`text-xl font-bold ${item?.type === 'income' ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {formatMoney(item?.amount)}
                        </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-400">ประเภท</span>
                        <span className="capitalize text-slate-200">{item?.type === 'income' ? 'รายรับ' : 'รายจ่าย'}</span>
                    </div>
                </div>

                <div>
                    <label className="block text-xs text-slate-400 mb-2">วันที่ทำรายการ</label>
                    <LuxuryInput type="date" required value={processData.date} onChange={e => setProcessData({ ...processData, date: e.target.value })} />
                </div>

                <div>
                    <label className="block text-xs text-slate-400 mb-2">ผ่านบัญชี</label>
                    <select
                        className="luxury-input w-full rounded-xl py-3 px-4"
                        value={processData.accountId}
                        onChange={e => setProcessData({ ...processData, accountId: e.target.value })}
                    >
                        {accounts.map(acc => (
                            <option key={acc.id} value={acc.id}>
                                {acc.name} ({acc.currency || 'THB'})
                            </option>
                        ))}
                    </select>
                </div>

                <LuxuryButton type="submit" className="w-full mt-4" disabled={loading}>
                    {loading ? 'Processing...' : 'ยืนยันการทำรายการ'}
                </LuxuryButton>
            </form>
        </Modal>
    );
}

const daysOfWeek = { 1: 'จันทร์', 2: 'อังคาร', 3: 'พุธ', 4: 'พฤหัส', 5: 'ศุกร์', 6: 'เสาร์', 7: 'อาทิตย์' };
const months = { 1: 'ม.ค.', 2: 'ก.พ.', 3: 'มี.ค.', 4: 'เม.ย.', 5: 'พ.ค.', 6: 'มิ.ย.', 7: 'ก.ค.', 8: 'ส.ค.', 9: 'ก.ย.', 10: 'ต.ค.', 11: 'พ.ย.', 12: 'ธ.ค.' };

export default function Recurring() {
    const { recurring, deleteData } = useData();
    const { addToast } = useToast();
    const [isModalOpen, setModalOpen] = useState(false);
    const [processItem, setProcessItem] = useState(null);

    const handleDelete = async (id) => {
        const result = await MySwal.fire({
            title: 'ลบรายการประจำ?',
            text: "รายการนี้จะไม่แจ้งเตือนอีกต่อไป",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#fbbf24',
            cancelButtonColor: '#f43f5e',
            confirmButtonText: 'ลบเลย',
            cancelButtonText: 'ยกเลิก',
            background: '#1e293b',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                await deleteData('recurring', id);
                MySwal.fire({
                    title: 'ลบเรียบร้อย!',
                    icon: 'success',
                    background: '#1e293b',
                    color: '#fff',
                    confirmButtonColor: '#fbbf24',
                    timer: 1500,
                    showConfirmButton: false
                });
            } catch (e) {
                addToast('error', 'Error', e.message);
            }
        }
    };

    const getFrequencyText = (r) => {
        if (r.frequency === 'weekly') return `ทุกวัน${daysOfWeek[r.dayOfWeek]}`;
        if (r.frequency === 'yearly') return `ทุกวันที่ ${r.dayOfMonth} ${months[r.monthOfYear]}`;
        return `ทุกวันที่ ${r.dayOfMonth || r.day}`; // fallback for old data
    };

    const incomes = recurring.filter(r => r.type === 'income');
    const expenses = recurring.filter(r => r.type === 'expense');

    const totalIncome = incomes.reduce((sum, r) => sum + Number(r.amount), 0);
    const totalExpense = expenses.reduce((sum, r) => sum + Number(r.amount), 0);

    const RecurringList = ({ items, title, colorClass, emptyMessage }) => (
        <div className="space-y-4">
            <div className="flex justify-between items-center bg-slate-100 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                <h3 className={`font-bold ${colorClass}`}>{title}</h3>
                <span className={`text-xl font-bold ${colorClass}`}>
                    {formatMoney(items.reduce((sum, r) => sum + Number(r.amount), 0))} / เดือน(ประมาณ)
                </span>
            </div>

            {items.length > 0 ? items.map(r => (
                <LuxuryCard key={r.id} className="p-4 flex justify-between items-center border-slate-700 hover:border-slate-600">
                    <div className="flex items-center gap-4">
                        <div className={`text-2xl p-3 bg-slate-100 dark:bg-slate-800 rounded-xl ${colorClass}`}>
                            {r.frequency === 'weekly' ? <Clock /> : r.frequency === 'yearly' ? <Calendar /> : <Repeat />}
                        </div>
                        <div>
                            <p className="font-bold text-slate-900 dark:text-white">{r.title}</p>
                            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                                <p>{getFrequencyText(r)}</p>
                                {!r.isIndefinite && r.endDate && (
                                    <p className="text-amber-500 flex items-center gap-1">
                                        <AlertCircle size={10} /> สิ้นสุด: {r.endDate}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className={`font-bold ${colorClass}`}>{formatMoney(r.amount)}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setProcessItem(r)}
                                className={`p-2 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors ${colorClass}`}
                                title="ทำรายการนี้"
                            >
                                <Play size={18} />
                            </button>
                            <button onClick={() => handleDelete(r.id)} className="text-slate-500 hover:text-rose-400 bg-slate-200 dark:bg-slate-800/50 p-2 rounded-lg">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                </LuxuryCard>
            )) : <div className="text-center py-10 text-slate-500 bg-slate-100 dark:bg-slate-900/20 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">{emptyMessage}</div>}
        </div>
    );

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold text-purple-600 dark:text-purple-400">รายการประจำ</h2>
                    <p className="text-slate-500 dark:text-slate-400">จัดการบิลและรายรับที่เข้ามาทุกเดือน</p>
                </div>
                <button onClick={() => setModalOpen(true)} className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-3 rounded-xl shadow-lg transition-all flex items-center gap-2"><Plus size={18} /> เพิ่มรายการประจำ</button>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                    <RecurringList
                        items={incomes}
                        title="รายรับประจำ"
                        colorClass="text-emerald-500"
                        emptyMessage="ไม่มีรายการรับประจำ"
                    />
                </div>
                <div>
                    <RecurringList
                        items={expenses}
                        title="รายจ่ายประจำ"
                        colorClass="text-rose-500"
                        emptyMessage="ไม่มีรายการจ่ายประจำ"
                    />
                </div>
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="เพิ่มรายการประจำ">
                <RecurringForm onClose={() => setModalOpen(false)} />
            </Modal>

            {processItem && (
                <ProcessRecurringModal
                    isOpen={!!processItem}
                    onClose={() => setProcessItem(null)}
                    item={processItem}
                />
            )}
        </div>
    );
}
