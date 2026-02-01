import { useState, useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { TransactionRow } from '../components/Transactions/TransactionRow';
import { Modal } from '../components/ui/Modal';
import { TransactionForm } from '../components/Transactions/TransactionForm';
import { DateFilter } from '../components/ui/DateFilter';
import { useToast } from '../contexts/ToastContext';
import { LuxuryCard } from '../components/ui/LuxuryCard';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export default function Transactions() {
    const { transactions, accounts, deleteData } = useData();
    const { addToast } = useToast();
    const [editingTx, setEditingTx] = useState(null);
    const [isEditOpen, setEditOpen] = useState(false);

    // Date Filter State
    const [dateRange, setDateRange] = useState(() => {
        const now = new Date();
        return {
            startDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0],
            endDate: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]
        };
    });

    // Filter Transactions
    const filteredTransactions = useMemo(() => {
        return transactions
            .filter(t => t.date >= dateRange.startDate && t.date <= dateRange.endDate)
            .sort((a, b) => new Date(b.date) - new Date(a.date));
    }, [transactions, dateRange]);

    const handleDelete = async (id) => {
        const result = await MySwal.fire({
            title: 'ยืนยันการลบ?',
            text: "คุณต้องการลบรายการนี้ใช่หรือไม่?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#fbbf24',
            cancelButtonColor: '#f43f5e',
            confirmButtonText: 'ลบรายการ',
            cancelButtonText: 'ยกเลิก',
            background: '#1e293b',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                await deleteData('transactions', id);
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

    const handleEdit = (tx) => {
        setEditingTx(tx);
        setEditOpen(true);
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-amber-600 dark:text-amber-400">รายการทั้งหมด</h2>
                    <p className="text-slate-500 dark:text-slate-400">ประวัติรายรับ-รายจ่ายของคุณ</p>
                </div>
                <div>
                    <DateFilter
                        startDate={dateRange.startDate}
                        endDate={dateRange.endDate}
                        onChange={setDateRange}
                    />
                </div>
            </header>

            <LuxuryCard className="rounded-2xl p-6 min-h-[500px]">
                <div className="space-y-3">
                    {filteredTransactions.length > 0 ? (
                        filteredTransactions.map(t => (
                            <TransactionRow
                                key={t.id}
                                transaction={t}
                                accounts={accounts}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        ))
                    ) : (
                        <div className="text-center py-20 opacity-50 flex flex-col items-center">
                            <span className="text-6xl mb-4">🍃</span>
                            <p>ยังไม่มีรายการ</p>
                        </div>
                    )}
                </div>
            </LuxuryCard>

            <Modal
                isOpen={isEditOpen}
                onClose={() => setEditOpen(false)}
                title="แก้ไขรายการ"
            >
                <TransactionForm
                    initialData={editingTx}
                    onClose={() => setEditOpen(false)}
                />
            </Modal>
        </div>
    );
}
