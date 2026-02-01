import { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import { LuxuryInput } from '../ui/LuxuryInput';
import { LuxuryButton } from '../ui/LuxuryButton';
import { formatMoney } from '../../lib/utils';
import { getExchangeRate } from '../../lib/exchangeRate';
import { ArrowLeftRight, Wallet } from 'lucide-react';

export function TradeForm({ investment, type = 'buy', onClose }) {
    const { accounts, updateData, addData } = useData();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        units: '',
        pricePerUnit: '',
        accountId: '',
        exchangeRate: '1'
    });

    // Auto-fill price from current investment value if available
    useEffect(() => {
        if (investment && type === 'sell') {
            const currentPrice = investment.units > 0 ? (investment.value / investment.units) : 0;
            setFormData(prev => ({ ...prev, pricePerUnit: currentPrice.toFixed(2) }));
        }
    }, [investment, type]);

    const totalValue = Number(formData.units) * Number(formData.pricePerUnit);
    const selectedAccount = accounts.find(a => a.id === formData.accountId);

    // Cross-currency logic
    const isCrossCurrency = selectedAccount && selectedAccount.currency !== investment.currency;

    useEffect(() => {
        if (isCrossCurrency) {
            // Fetch rate: Asset Currency -> Account Currency
            // e.g. Buying USD Stock with THB Account -> Need USD/THB rate
            const fetchRate = async () => {
                // We need Rate to convert Total(Asset) to Total(Account)
                // If Asset is USD, Account is THB, we need USD->THB rate (e.g. 34)
                // Amount deducted (THB) = Total(USD) * Rate
                const rate = await getExchangeRate(investment.currency, selectedAccount.currency);
                if (rate) setFormData(prev => ({ ...prev, exchangeRate: rate.toFixed(4) }));
            };
            fetchRate();
        } else {
            setFormData(prev => ({ ...prev, exchangeRate: '1' }));
        }
    }, [selectedAccount, investment.currency]);

    const finalAccountAmount = totalValue * Number(formData.exchangeRate);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedAccount) {
            addToast('error', 'Error', 'กรุณาเลือกบัญชี');
            return;
        }

        setLoading(true);
        try {
            // 1. Update Account Balance
            // Buy: Deduct, Sell: Add
            const balanceChange = type === 'buy' ? -finalAccountAmount : finalAccountAmount;
            const newBalance = Number(selectedAccount.balance) + balanceChange;

            // Update Account
            await updateData('accounts', selectedAccount.id, {
                ...selectedAccount,
                balance: newBalance
            });

            // 2. Update Investment Details
            // Buy: Add Units, Add Cost. Sell: Reduce Units, Reduce Cost (Proportional)
            let newUnits, newCost, newValue;

            if (type === 'buy') {
                newUnits = Number(investment.units) + Number(formData.units);
                newCost = Number(investment.cost) + totalValue;
                // Value updates to reflect new Holdings at CURRENT Market Price ? 
                // Usually "Value" is manually updated or fetched. 
                // But here let's assume "Value" = Old Value + purchase Value (Assuming bought at current market price)
                newValue = Number(investment.value) + totalValue;
            } else {
                newUnits = Number(investment.units) - Number(formData.units);
                if (newUnits < 0) throw new Error('จำนวนหน่วยไม่พอ');

                // Proportional Cost reduction
                // Cost to remove = (Avg Cost) * Units Sold
                const avgCost = Number(investment.cost) / Number(investment.units);
                const costRemoved = avgCost * Number(formData.units);
                newCost = Number(investment.cost) - costRemoved;

                // Value reduction logic: Value = Old Value - (Sold Units * Current Price)
                // Or just re-calc value based on remaining units * Sell Price (assuming sell price is current price)
                // Let's deduct the Sold Value
                newValue = Number(investment.value) - totalValue;
            }

            await updateData('investments', investment.id, {
                ...investment,
                units: newUnits,
                cost: newCost,
                value: newValue
            });

            // 3. Create Transaction Record
            await addData('transactions', {
                type: type === 'buy' ? 'expense' : 'income', // Technicality for flow, but maybe 'transfer' or specific type? Let's use expense/income for now so it shows in flows? Or just 'investment' type if supported?
                // User requested "Buy/Sell Asset". Usually "Buy Asset" is Transfer (Asset -> Asset), not pure Expense.
                // BUT standard finance apps often treat "Buy" as spending money.
                // Let's use a special category or note.
                title: `${type === 'buy' ? 'ซื้อ' : 'ขาย'} ${investment.name}`,
                amount: Math.abs(finalAccountAmount), // Always positive for transaction amount
                accountId: selectedAccount.id,
                category: 'Investment', // Special category
                date: new Date().toISOString(),
                notes: `${formData.units} units @ ${formData.pricePerUnit} ${investment.currency}`
            });

            addToast('success', 'Success', `ทำรายการ ${type === 'buy' ? 'ซื้อ' : 'ขาย'} สำเร็จ`);
            onClose();
        } catch (e) {
            addToast('error', 'Error', e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-white/10">
                <div>
                    <p className="text-xs text-slate-400">สินทรัพย์</p>
                    <p className="text-lg font-bold text-white">{investment.name}</p>
                    <p className="text-xs text-slate-500">{Number(investment.units).toLocaleString()} Units Available</p>
                </div>
                <div className={`px-3 py-1 rounded text-xs font-bold uppercase ${type === 'buy' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                    {type.toUpperCase()}
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-slate-400 mb-2">จำนวนหน่วย (Units)</label>
                    <LuxuryInput
                        type="number" step="any" required
                        placeholder="0.00"
                        value={formData.units}
                        onChange={e => setFormData({ ...formData, units: e.target.value })}
                    />
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-2">ราคาต่อหน่วย ({investment.currency})</label>
                    <LuxuryInput
                        type="number" step="any" required
                        placeholder="0.00"
                        value={formData.pricePerUnit}
                        onChange={e => setFormData({ ...formData, pricePerUnit: e.target.value })}
                    />
                </div>
            </div>

            <div className="bg-slate-900/50 p-4 rounded-xl text-center">
                <p className="text-xs text-slate-400 mb-1">มูลค่ารวม ({investment.currency})</p>
                <p className="text-2xl font-bold text-amber-400">{formatMoney(totalValue)}</p>
            </div>

            <div>
                <label className="block text-xs text-slate-400 mb-2">
                    {type === 'buy' ? 'จ่ายจากบัญชี' : 'รับเงินเข้าบัญชี'}
                </label>
                <div className="grid grid-cols-1 gap-2">
                    {accounts.map(acc => (
                        <button
                            key={acc.id}
                            type="button"
                            onClick={() => setFormData({ ...formData, accountId: acc.id })}
                            className={`flex items-center justify-between p-3 rounded-xl border transition-all ${formData.accountId === acc.id
                                ? 'bg-blue-500/20 border-blue-500 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <Wallet size={18} />
                                <span className="text-sm">{acc.name}</span>
                            </div>
                            <span className="text-xs opacity-70">
                                {Number(acc.balance).toLocaleString()} {acc.currency || 'THB'}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {isCrossCurrency && (
                <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-white/10">
                    <div className="flex items-center mb-2 gap-2 text-amber-400">
                        <ArrowLeftRight size={16} />
                        <span className="text-xs font-bold">อัตราแลกเปลี่ยน</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-300 mb-2">
                        <span>1 {investment.currency} = </span>
                        <input
                            type="number" step="0.0001"
                            className="bg-slate-900 border border-white/20 rounded px-2 py-1 w-20 text-center text-white"
                            value={formData.exchangeRate}
                            onChange={e => setFormData({ ...formData, exchangeRate: e.target.value })}
                        />
                        <span>{selectedAccount.currency}</span>
                    </div>
                    <div className="text-right border-t border-white/10 pt-2 mt-2">
                        <p className="text-xs text-slate-400">ยอดสุทธิ ({selectedAccount.currency})</p>
                        <p className="text-xl font-bold text-white">
                            {formatMoney(finalAccountAmount)}
                        </p>
                    </div>
                </div>
            )}

            <LuxuryButton type="submit" className="w-full" disabled={loading}>
                {loading ? 'Processing...' : 'ยืนยันรายการ'}
            </LuxuryButton>
        </form>
    );
}
