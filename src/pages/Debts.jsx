import { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { CreditCard, Plus, Trash2, Calendar, PiggyBank, Percent } from 'lucide-react';
import { formatMoney } from '../lib/utils';
import { LuxuryCard } from '../components/ui/LuxuryCard';
import { Modal } from '../components/ui/Modal';
import { LuxuryButton } from '../components/ui/LuxuryButton';
import { DebtForm } from '../components/Debts/DebtForm';
import { PayDebtModal } from '../components/Debts/PayDebtModal';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export default function Debts() {
    const { debts, deleteData } = useData();
    const { addToast } = useToast();
    const [isAddModalOpen, setAddModalOpen] = useState(false);
    const [payDebtItem, setPayDebtItem] = useState(null);

    const handleDelete = async (id) => {
        const result = await MySwal.fire({
            title: 'ลบรายการหนี้สิน?',
            text: "ข้อมูลจะหายไปถาวร",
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
                await deleteData('debts', id);
                addToast('success', 'Deleted', 'ลบรายการเรียบร้อย');
            } catch (e) {
                addToast('error', 'Error', e.message);
            }
        }
    };

    // Calculate progress percentage
    const getProgress = (debt) => {
        if (!debt.totalAmount || debt.totalAmount === 0) return 0;
        const paid = debt.totalAmount - debt.remainingAmount;
        return Math.min(100, Math.max(0, (paid / debt.totalAmount) * 100));
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-amber-500/10 rounded-xl">
                        <CreditCard className="w-8 h-8 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                        <h2 className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-amber-500 dark:from-amber-200 dark:to-amber-500 bg-clip-text text-transparent">
                            หนี้สิน
                        </h2>
                        <p className="text-slate-500 dark:text-slate-400">
                            จัดการรายการหนี้สินของคุณ
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setAddModalOpen(true)}
                    className="bg-amber-600 hover:bg-amber-500 text-white p-3 rounded-xl shadow-lg transition-all"
                >
                    <span className="flex items-center gap-2"><Plus size={18} /> เพิ่มหนี้</span>
                </button>
            </header>

            <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {debts.length > 0 ? debts.map(debt => (
                    <LuxuryCard key={debt.id} className="p-6 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleDelete(debt.id)} className="text-slate-500 hover:text-rose-400">
                                <Trash2 size={18} />
                            </button>
                        </div>

                        <div className="mb-4">
                            <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-1">{debt.title}</h3>
                            <p className="text-xs text-slate-500">{debt.description || 'ไม่มีรายละเอียด'}</p>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-slate-400">คงเหลือ</span>
                                    <span className="font-bold text-rose-500">{formatMoney(debt.remainingAmount)}</span>
                                </div>
                                <div className="w-full bg-slate-700/30 rounded-full h-2">
                                    <div
                                        className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-2 rounded-full transition-all duration-1000"
                                        style={{ width: `${getProgress(debt)}%` }}
                                    ></div>
                                </div>
                                <div className="flex justify-between text-xs text-slate-500 mt-1">
                                    <span>เป้าหมาย {formatMoney(debt.totalAmount)}</span>
                                    <span>จ่ายแล้ว {Math.round(getProgress(debt))}%</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-sm">
                                <div className="bg-slate-100 dark:bg-slate-800/50 p-2 rounded-lg flex items-center gap-2">
                                    <Calendar size={14} className="text-amber-500" />
                                    <span>{formatMoney(debt.installment)}/ด</span>
                                </div>
                                <div className="bg-slate-100 dark:bg-slate-800/50 p-2 rounded-lg flex items-center gap-2">
                                    <Percent size={14} className="text-blue-500" />
                                    <span>{debt.interestRate}%</span>
                                </div>
                            </div>

                            <LuxuryButton
                                onClick={() => setPayDebtItem(debt)}
                                className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white"
                            >
                                <span className="flex items-center justify-center gap-2">
                                    <PiggyBank size={18} /> ชำระหนี้
                                </span>
                            </LuxuryButton>
                        </div>
                    </LuxuryCard>
                )) : (
                    <div className="col-span-full py-12 text-center opacity-50">
                        <CreditCard className="w-12 h-12 mx-auto mb-4 text-slate-600" />
                        <p>ยังไม่มีรายการหนี้สิน</p>
                    </div>
                )}
            </div>

            <Modal isOpen={isAddModalOpen} onClose={() => setAddModalOpen(false)} title="เพิ่มรายการหนี้สิน">
                <DebtForm onClose={() => setAddModalOpen(false)} />
            </Modal>

            {payDebtItem && (
                <PayDebtModal
                    isOpen={!!payDebtItem}
                    onClose={() => setPayDebtItem(null)}
                    debt={payDebtItem}
                />
            )}
        </div>
    );
}
