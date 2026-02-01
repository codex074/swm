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

    // Group accounts by type
    const bankAccounts = accounts.filter(acc => acc.type === 'bank');
    const creditAccounts = accounts.filter(acc => acc.type === 'credit');
    const cashAccounts = accounts.filter(acc => acc.type !== 'bank' && acc.type !== 'credit');

    // Compact Account Card Component
    const AccountCard = ({ acc }) => {
        const Icon = getIcon(acc.type);
        const currentBal = calculateBalance(acc);
        const isForeign = acc.currency && acc.currency !== 'THB';

        return (
            <div
                className="relative group cursor-pointer bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3 hover:border-amber-500/50 hover:shadow-md transition-all"
                onClick={() => {
                    setSelectedHistoryAccount(acc);
                    setIsHistoryOpen(true);
                }}
            >
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1 z-10">
                    <button
                        onClick={(e) => { e.stopPropagation(); openEdit(acc); }}
                        className="text-slate-400 hover:text-amber-500 p-1"
                    >
                        <Edit2 size={14} />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(acc.id); }}
                        className="text-rose-400 hover:text-rose-300 p-1"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>

                <div className="flex items-center gap-3">
                    {acc.iconUrl ? (
                        <img
                            src={acc.iconUrl}
                            alt={acc.name}
                            className="w-10 h-10 rounded-lg object-contain bg-slate-100 dark:bg-slate-800"
                        />
                    ) : (
                        <div
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-sm"
                            style={{ backgroundColor: `${acc.color}20`, color: acc.color }}
                        >
                            <Icon size={20} />
                        </div>
                    )}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                            <h4 className="font-semibold text-sm text-slate-800 dark:text-white truncate">{acc.name}</h4>
                            {acc.isHidden && <span className="text-[8px] bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-1 py-0.5 rounded uppercase">Hidden</span>}
                            {isForeign && <span className="text-[8px] bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 px-1 py-0.5 rounded">{acc.currency}</span>}
                        </div>
                        {acc.type === 'bank' && acc.accountNumber && (
                            <p className="text-[10px] text-slate-400 font-mono">{acc.accountNumber}</p>
                        )}
                    </div>
                    <div className="text-right">
                        <p className={`font-bold text-sm ${currentBal < 0 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                            {isForeign ? `${currentBal.toLocaleString()}` : formatMoney(currentBal)}
                        </p>
                        {isForeign && (
                            <p className="text-[10px] text-slate-400">≈ {formatMoney(currentBal * (acc.exchangeRate || 1))}</p>
                        )}
                    </div>
                </div>

                {acc.type === 'credit' && acc.creditLimit && (
                    <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                        <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                            <span>วงเงินคงเหลือ</span>
                            <span>{Math.round(((Number(acc.creditLimit) + currentBal) / Number(acc.creditLimit)) * 100)}%</span>
                        </div>
                        <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-emerald-500 rounded-full"
                                style={{ width: `${Math.min(100, Math.max(0, ((Number(acc.creditLimit) + currentBal) / Number(acc.creditLimit)) * 100))}%` }}
                            ></div>
                        </div>
                    </div>
                )}
            </div>
        );
    };

    // Section Component
    const AccountSection = ({ title, icon: SectionIcon, accounts: sectionAccounts, color }) => (
        <div className="mb-6">
            <div className="flex items-center gap-2 mb-3">
                <div className={`p-1.5 rounded-lg ${color}`}>
                    <SectionIcon size={16} />
                </div>
                <h3 className="font-semibold text-slate-700 dark:text-slate-300">{title}</h3>
                <span className="text-xs text-slate-400">({sectionAccounts.length})</span>
            </div>
            {sectionAccounts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
                    {sectionAccounts.map(acc => <AccountCard key={acc.id} acc={acc} />)}
                </div>
            ) : (
                <div className="text-center py-4 text-slate-400 text-sm bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                    ไม่มีบัญชีในหมวดนี้
                </div>
            )}
        </div>
    );

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <header className="flex flex-col sm:flex-row sm:justify-between sm:items-end gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-amber-600 dark:text-amber-400">บัญชีทรัพย์สิน</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        ทรัพย์สินรวมสุทธิ: <span className={totalAssets >= 0 ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-rose-600 dark:text-rose-400 font-bold"}>{formatMoney(totalAssets)}</span>
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setTransferOpen(true)}
                        className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-2 rounded-lg text-sm font-medium transition-all"
                    >
                        <ArrowRightLeft size={16} />
                        <span>โอนเงิน</span>
                    </button>
                    <button
                        onClick={openAdd}
                        className="flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-black px-3 py-2 rounded-lg text-sm font-bold transition-all shadow-md hover:shadow-amber-500/20"
                    >
                        <Plus size={16} />
                        <span>เพิ่มบัญชี</span>
                    </button>
                </div>
            </header>

            {/* Bank Accounts */}
            <AccountSection
                title="บัญชีธนาคาร"
                icon={Landmark}
                accounts={bankAccounts}
                color="bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
            />

            {/* Credit Cards */}
            <AccountSection
                title="บัตรเครดิต"
                icon={CreditCard}
                accounts={creditAccounts}
                color="bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400"
            />

            {/* Cash & Others */}
            <AccountSection
                title="เงินสด / อื่นๆ"
                icon={Banknote}
                accounts={cashAccounts}
                color="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
            />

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
