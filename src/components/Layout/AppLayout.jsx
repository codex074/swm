import { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Menu, Plus } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { TransactionForm } from '../Transactions/TransactionForm';

export default function AppLayout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Modal State
    const [isTypeModalOpen, setTypeModalOpen] = useState(false);
    const [isFormModalOpen, setFormModalOpen] = useState(false);
    const [formType, setFormType] = useState('income'); // income | expense

    const handleTypeSelect = (type) => {
        setFormType(type);
        setTypeModalOpen(false);
        setFormModalOpen(true);
    };

    return (
        <div className="h-full w-full flex overflow-hidden">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

            <main className="flex-1 overflow-auto relative w-full h-full bg-slate-50 dark:bg-slate-900/50">
                <button
                    onClick={() => setSidebarOpen(true)}
                    className="fixed top-6 left-6 z-30 w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-lg flex items-center justify-center md:hidden hover:scale-105 transition-transform"
                >
                    <Menu className="text-white" />
                </button>

                <div className="p-6 md:p-10 pt-20 md:pt-10 max-w-7xl mx-auto pb-24 min-h-full">
                    {children}
                </div>

                {/* Global FAB */}
                <button
                    onClick={() => setTypeModalOpen(true)}
                    className="fixed bottom-8 right-8 z-30 w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-400 text-white font-bold rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-transform duration-300"
                >
                    <Plus size={32} strokeWidth={3} className="drop-shadow-md" />
                </button>
            </main>

            {/* 1. Type Selector Modal */}
            <Modal
                isOpen={isTypeModalOpen}
                onClose={() => setTypeModalOpen(false)}
                title="เลือกประเภท"
                className="max-w-sm"
            >
                <div className="grid gap-4">
                    <button
                        onClick={() => handleTypeSelect('income')}
                        className="group relative overflow-hidden bg-gradient-to-br from-emerald-600 to-emerald-800 p-6 rounded-2xl flex items-center gap-4 hover:shadow-lg hover:shadow-emerald-500/20 transition-all text-white"
                    >
                        <div className="bg-white/20 p-3 rounded-full text-2xl">💵</div>
                        <div className="text-left">
                            <div className="font-bold text-lg">รายรับ</div>
                            <div className="text-emerald-200 text-xs">เงินเดือน, โบนัส</div>
                        </div>
                    </button>
                    <button
                        onClick={() => handleTypeSelect('expense')}
                        className="group relative overflow-hidden bg-gradient-to-br from-rose-600 to-rose-800 p-6 rounded-2xl flex items-center gap-4 hover:shadow-lg hover:shadow-rose-500/20 transition-all text-white"
                    >
                        <div className="bg-white/20 p-3 rounded-full text-2xl">💸</div>
                        <div className="text-left">
                            <div className="font-bold text-lg">รายจ่าย</div>
                            <div className="text-rose-200 text-xs">อาหาร, เดินทาง</div>
                        </div>
                    </button>
                </div>
            </Modal>

            {/* 2. Transaction Form Modal */}
            <Modal
                isOpen={isFormModalOpen}
                onClose={() => setFormModalOpen(false)}
                title={formType === 'income' ? 'เพิ่มรายรับ' : 'เพิ่มรายจ่าย'}
            >
                <TransactionForm
                    type={formType}
                    onClose={() => setFormModalOpen(false)}
                />
            </Modal>

        </div>
    );
}
