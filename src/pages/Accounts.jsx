import { useState } from 'react';
import { useData } from '../contexts/DataContext';
import { formatMoney } from '../lib/utils';
import { LuxuryCard } from '../components/ui/LuxuryCard';
import { Modal } from '../components/ui/Modal';
import { AccountForm } from '../components/Accounts/AccountForm';
import { TransferForm } from '../components/Accounts/TransferForm';
import { AccountHistoryModal } from '../components/Accounts/AccountHistoryModal';
import { Plus, Edit2, Trash2, CreditCard, Landmark, Banknote, ArrowRightLeft } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export default function Accounts() {
    const { accounts, transactions, deleteData } = useData();
    const { addToast } = useToast();
    const [isModalOpen, setModalOpen] = useState(false);
    const [isTransferOpen, setTransferOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [selectedHistoryAccount, setSelectedHistoryAccount] = useState(null);

    const calculateBalance = (acc) => {
        // Calculates native balance (in account's currency)
        const accTxs = transactions.filter(t => t.accountId === acc.id);
        const net = accTxs.reduce((s, t) => s + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0);
        return Number(acc.balance) + net;
    };

    const calculateTHBValue = (acc) => {
        const nativeBal = calculateBalance(acc);
        const rate = acc.exchangeRate || 1;
        return nativeBal * rate;
    };

    const totalAssets = accounts.reduce((sum, acc) => sum + calculateTHBValue(acc), 0);

    const handleDelete = async (id) => {
        const result = await MySwal.fire({
            title: 'ยืนยันการลบ?',
            text: "การลบบัญชีอาจทำให้ข้อมูลธุรกรรมที่เกี่ยวข้องมีปัญหา!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#fbbf24',
            cancelButtonColor: '#f43f5e',
            confirmButtonText: 'ลบบัญชี',
            cancelButtonText: 'ยกเลิก',
            background: '#1e293b',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                await deleteData('accounts', id);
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

    const openEdit = (acc) => {
        setEditingAccount(acc);
        setModalOpen(true);
    };

    const openAdd = () => {
        setEditingAccount(null);
        setModalOpen(true);
    };

    const getIcon = (type) => {
        switch (type) {
            case 'bank': return Landmark;
            case 'credit': return CreditCard;
            default: return Banknote;
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="mb-8 flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-amber-600 dark:text-amber-400">บัญชีทรัพย์สิน</h2>
                    <p className="text-slate-500 dark:text-slate-400">ทรัพย์สินรวมสุทธิ (THB): <span className={totalAssets >= 0 ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-rose-600 dark:text-rose-400 font-bold"}>{formatMoney(totalAssets)}</span></p>
                </div>
                <button
                    onClick={() => setTransferOpen(true)}
                    className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black px-4 py-2 rounded-xl font-bold transition-all shadow-lg hover:shadow-amber-500/20"
                >
                    <ArrowRightLeft size={20} />
                    <span>โอนเงิน</span>
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {accounts.map(acc => {
                    const Icon = getIcon(acc.type);
                    const currentBal = calculateBalance(acc);
                    const isForeign = acc.currency && acc.currency !== 'THB';

                    return (
                        <LuxuryCard
                            key={acc.id}
                            className="relative group cursor-pointer hover:border-amber-500/50 transition-all"
                            onClick={() => {
                                setSelectedHistoryAccount(acc);
                                setIsHistoryOpen(true);
                            }}
                        >
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2 z-10">
                                <button
                                    onClick={(e) => { e.stopPropagation(); openEdit(acc); }}
                                    className="text-slate-400 hover:text-white p-1"
                                >
                                    <Edit2 size={16} />
                                </button>
                                <button
                                    onClick={(e) => { e.stopPropagation(); handleDelete(acc.id); }}
                                    className="text-rose-400 hover:text-rose-200 p-1"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div className="flex items-start justify-between mb-4">
                                {acc.iconUrl ? (
                                    <img
                                        src={acc.iconUrl}
                                        alt={acc.name}
                                        className="w-12 h-12 rounded-xl object-contain bg-slate-800"
                                        style={{ boxShadow: `0 0 10px ${acc.color}40` }}
                                    />
                                ) : (
                                    <div
                                        className="w-12 h-12 rounded-xl flex items-center justify-center text-xl bg-opacity-20 backdrop-blur-sm"
                                        style={{ backgroundColor: `${acc.color}20`, color: acc.color }}
                                    >
                                        <Icon size={24} />
                                    </div>
                                )}
                                <div className="text-right">
                                    {acc.type === 'bank' && acc.accountNumber && (
                                        <p className="text-xs text-slate-500 font-mono tracking-wider">{acc.accountNumber}</p>
                                    )}
                                    {acc.type === 'credit' && (
                                        <p className="text-xs text-slate-500">ตัดรอบวันที่ {acc.billingDate || '-'}</p>
                                    )}
                                    {isForeign && (
                                        <p className="text-xs text-amber-500 font-bold mt-1">({acc.currency})</p>
                                    )}
                                </div>
                            </div>

                            <h3 className="font-bold text-lg text-slate-800 dark:text-white mb-1 truncate">{acc.name}</h3>
                            <div className="flex flex-col">
                                <p className={`text-2xl font-bold ${currentBal < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`} style={{ color: currentBal >= 0 ? acc.color : undefined }}>
                                    {isForeign ? `${currentBal.toLocaleString()} ${acc.currency}` : formatMoney(currentBal)}
                                </p>
                                {isForeign && (
                                    <p className="text-xs text-slate-500">
                                        ≈ {formatMoney(currentBal * (acc.exchangeRate || 1))}
                                    </p>
                                )}
                            </div>

                            {acc.type === 'credit' && acc.creditLimit && (
                                <div className="mt-4 pt-4 border-t border-white/10">
                                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                                        <span>วงเงินคงเหลือ</span>
                                        <span>{Math.round(((Number(acc.creditLimit) + currentBal) / Number(acc.creditLimit)) * 100)}%</span>
                                    </div>
                                    <div className="w-full h-1.5 bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-emerald-500 rounded-full"
                                            style={{ width: `${Math.min(100, Math.max(0, ((Number(acc.creditLimit) + currentBal) / Number(acc.creditLimit)) * 100))}%` }}
                                        ></div>
                                    </div>
                                    <p className="text-xs text-right mt-1 text-slate-500">
                                        {Number(Number(acc.creditLimit) + currentBal).toLocaleString()} / {Number(acc.creditLimit).toLocaleString()} {acc.currency || 'THB'}
                                    </p>
                                </div>
                            )}
                        </LuxuryCard>
                    );
                })}

                {/* Add Button */}
                <button
                    onClick={openAdd}
                    className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-amber-500 hover:text-amber-500 transition-all min-h-[180px]"
                >
                    <Plus size={40} className="mb-2" />
                    <span>เพิ่มบัญชีใหม่</span>
                </button>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setModalOpen(false)}
                title={editingAccount ? 'แก้ไขบัญชี' : 'เพิ่มบัญชีใหม่'}
            >
                <AccountForm
                    onClose={() => setModalOpen(false)}
                    initialData={editingAccount}
                />
            </Modal>

            <Modal
                isOpen={isTransferOpen}
                onClose={() => setTransferOpen(false)}
                title="โอนเงินระหว่างบัญชี"
            >
                <TransferForm onClose={() => setTransferOpen(false)} />
            </Modal>

            {/* History Modal */}
            <AccountHistoryModal
                isOpen={isHistoryOpen}
                onClose={() => setIsHistoryOpen(false)}
                account={selectedHistoryAccount}
            />
        </div>
    );
}
