import { useMemo, useState } from 'react';
import { useData } from '../contexts/DataContext';
import { formatMoney } from '../lib/utils';
import { LuxuryCard } from '../components/ui/LuxuryCard';
import { Doughnut } from 'react-chartjs-2';
import { categoryIcons } from '../lib/categoryIcons';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Plus, Edit2, Trash2, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { Modal } from '../components/ui/Modal';
import { CategoryForm } from '../components/Categories/CategoryForm';
import { useToast } from '../contexts/ToastContext';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

ChartJS.register(ArcElement, Tooltip, Legend);

export default function Categories() {
    const { transactions, categories, deleteData } = useData();
    const { addToast } = useToast();
    const [managerTab, setManagerTab] = useState('expense');
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const data = useMemo(() => {
        const expenses = transactions.filter(t => t.type === 'expense');
        const map = {}; // categoryId -> amount
        expenses.forEach(t => map[t.category] = (map[t.category] || 0) + Number(t.amount));

        // Sort by amount desc
        // We need to resolve category name for sorting properly? No, sort by amount.
        const sorted = Object.entries(map).sort(([, a], [, b]) => b - a).map(([catId, amount]) => {
            const cat = categories.find(c => c.id === catId);
            return {
                id: catId,
                amount,
                name: cat ? cat.name : catId,
                color: cat ? cat.color : '#94a3b8',
                icon: cat ? cat.icon : 'HelpCircle'
            };
        });

        const total = expenses.reduce((s, t) => s + Number(t.amount), 0);

        return {
            sorted,
            total,
            chartData: {
                labels: sorted.map(i => i.name),
                datasets: [{
                    data: sorted.map(i => i.amount),
                    // Use dynamic colors
                    backgroundColor: sorted.map(i => i.color),
                    borderWidth: 0,
                }]
            }
        };
    }, [transactions, categories]);

    const chartOptions = {
        cutout: '70%',
        plugins: {
            legend: { position: 'right', labels: { color: '#cbd5e1' } }
        }
    };

    const handleDelete = async (id) => {
        const result = await MySwal.fire({
            title: 'ยืนยันการลบ?',
            text: "หมวดหมู่นี้จะหายไปจากรายการตัวเลือก แต่ธุรกรรมเก่าจะยังคงอยู่",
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
                await deleteData('categories', id);
                addToast('success', 'Deleted', 'ลบหมวดหมู่เรียบร้อย');
            } catch (e) {
                addToast('error', 'Error', e.message);
            }
        }
    };

    const filteredCategories = categories.filter(c => c.type === managerTab);

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-amber-600 dark:text-amber-400">วิเคราะห์หมวดหมู่</h2>
                    <p className="text-slate-500 dark:text-slate-400">ดูพฤติกรรมการใช้จ่ายของคุณ</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <LuxuryCard className="min-h-[400px] flex flex-col items-center justify-center p-8">
                    {data.total > 0 ? (
                        <div className="w-full h-72">
                            <Doughnut data={data.chartData} options={chartOptions} />
                        </div>
                    ) : (
                        <div className="text-slate-500">ไม่มีข้อมูลรายจ่าย</div>
                    )}
                </LuxuryCard>

                <LuxuryCard className="overflow-hidden flex flex-col max-h-[500px]">
                    <h3 className="font-bold mb-6 text-xl">รายละเอียดรายจ่าย (Total: {formatMoney(data.total)})</h3>
                    <div className="space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                        {data.sorted.map((item) => {
                            const Icon = categoryIcons[item.icon] || categoryIcons.HelpCircle;
                            const percent = ((item.amount / data.total) * 100).toFixed(1);
                            return (
                                <div key={item.id}>
                                    <div className="flex items-center justify-between text-sm mb-2">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className="p-2 rounded-lg"
                                                style={{ backgroundColor: `${item.color}20`, color: item.color }}
                                            >
                                                <Icon size={18} />
                                            </div>
                                            <span className="text-slate-700 dark:text-slate-300 font-medium">{item.name}</span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-slate-900 dark:text-white font-bold">{formatMoney(item.amount)}</span>
                                            <span className="text-xs text-slate-500 ml-2">({percent}%)</span>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
                                        <div
                                            className="h-full rounded-full transition-all duration-1000"
                                            style={{ width: `${percent}%`, backgroundColor: item.color }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                        {data.sorted.length === 0 && <p className="text-center text-slate-500">ไม่มีรายการ</p>}
                    </div>
                </LuxuryCard>
            </div>

            {/* Category Manager Section */}
            <section className="pt-8 border-t border-slate-200 dark:border-white/10">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white">จัดการหมวดหมู่</h3>
                    <button
                        onClick={() => { setEditingCategory(null); setModalOpen(true); }}
                        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-amber-400 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                    >
                        <Plus size={16} />
                        เพิ่มหมวดหมู่
                    </button>
                </div>

                <div className="flex gap-4 mb-6">
                    <button
                        onClick={() => setManagerTab('expense')}
                        className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all ${managerTab === 'expense' ? 'bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/50' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}
                    >
                        <ArrowDownCircle size={20} />
                        <span>รายจ่าย (Expense)</span>
                    </button>
                    <button
                        onClick={() => setManagerTab('income')}
                        className={`flex-1 py-3 rounded-xl flex items-center justify-center gap-2 transition-all ${managerTab === 'income' ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/50' : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}
                    >
                        <ArrowUpCircle size={20} />
                        <span>รายรับ (Income)</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredCategories.map(cat => {
                        const Icon = categoryIcons[cat.icon] || categoryIcons.HelpCircle;
                        return (
                            <LuxuryCard key={cat.id} className="flex items-center justify-between p-4 bg-slate-100 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-800 hover:border-amber-500/30 transition-all cursor-default group shadow-sm dark:shadow-none">
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-10 h-10 rounded-full flex items-center justify-center"
                                        style={{ backgroundColor: `${cat.color}20`, color: cat.color }}
                                    >
                                        <Icon size={20} />
                                    </div>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{cat.name}</span>
                                </div>
                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => { setEditingCategory(cat); setModalOpen(true); }}
                                        className="p-1.5 rounded hover:bg-white/10 text-amber-400"
                                    >
                                        <Edit2 size={16} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(cat.id)}
                                        className="p-1.5 rounded hover:bg-white/10 text-rose-400"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </LuxuryCard>
                        );
                    })}
                </div>
            </section>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                title={editingCategory ? 'แก้ไขหมวดหมู่' : 'สร้างหมวดหมู่ใหม่'}
            >
                <CategoryForm
                    onClose={() => setModalOpen(false)}
                    initialData={editingCategory}
                />
            </Modal>
        </div>
    );
}
