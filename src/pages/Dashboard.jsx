import { useMemo, useState } from 'react';
import { useData } from '../contexts/DataContext';
import { SummaryCard } from '../components/Dashboard/SummaryCard';
import { TransactionRow } from '../components/Transactions/TransactionRow';
import { DateFilter } from '../components/ui/DateFilter';
import { TrendingUp, TrendingDown, Wallet, CreditCard, Landmark } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

// Register ChartJS
ChartJS.register(ArcElement, Tooltip, Legend);

export default function Dashboard() {
    const { transactions, accounts, categories, investments, debts, exchangeRate } = useData();

    // Date Filter State
    const [dateRange, setDateRange] = useState(() => {
        const now = new Date();
        return {
            startDate: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0],
            endDate: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0]
        };
    });

    const { income, expense, balance, totalInvestments, totalDebts, netWorth } = useMemo(() => {
        const currentRate = exchangeRate || 33;

        // Helper to convert to THB
        const getTransactionAmount = (t) => {
            const amt = Number(t.amount || 0);
            return t.currency === 'USD' ? amt * currentRate : amt;
        };

        const getInvestmentValue = (inv) => {
            const val = Number(inv.value || 0);
            // Use stored rate if available, otherwise global fallback if USD
            const rate = inv.exchangeRate ? Number(inv.exchangeRate) : (inv.currency === 'USD' ? currentRate : 1);
            return val * rate;
        };

        const getDebtValue = (d) => {
            const val = Number(d.remainingAmount || d.totalAmount || 0);
            return d.currency === 'USD' ? val * currentRate : val;
        };

        // 1. Calculate Account Balances (Assets vs Liabilities)
        const assetBalances = [];
        const liabilityBalances = []; // Credit Cards

        accounts.forEach(acc => {
            // Calculate Native Balance
            const accTxs = transactions.filter(t => t.accountId === acc.id);
            const net = accTxs.reduce((s, t) => s + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0);
            const nativeBalance = Number(acc.balance || 0) + net;

            // Convert to THB
            const rate = acc.exchangeRate || (acc.currency === 'USD' ? currentRate : 1);
            const balanceTHB = nativeBalance * rate;

            // If account is hidden, do NOT include in totals
            if (acc.isHidden) return;

            if (acc.type === 'credit') {
                liabilityBalances.push(balanceTHB);
            } else {
                assetBalances.push(balanceTHB);
            }
        });

        const totalLiquidAssets = assetBalances.reduce((a, b) => a + b, 0);
        // Credit Card "Debt" is the inverted sum of negative balances (if any).
        // If balance is -5000, Debt is 5000. So we subtract the sum.
        const totalCCDebt = -liabilityBalances.reduce((a, b) => a + b, 0);

        // Filter transactions for Flow Stats (Income/Expense)
        const filteredTxs = transactions.filter(t =>
            t.date >= dateRange.startDate && t.date <= dateRange.endDate
        );

        const flowStats = filteredTxs.reduce((acc, t) => {
            const amt = getTransactionAmount(t);
            if (t.type === 'income') acc.income += amt;
            else acc.expense += amt;
            return acc;
        }, { income: 0, expense: 0 });

        // Calculate Investments (UNFILTERED)
        const investTotal = investments.reduce((sum, inv) => sum + getInvestmentValue(inv), 0);

        // Calculate Debts (UNFILTERED Loans)
        const loanTotal = debts.reduce((sum, d) => sum + getDebtValue(d), 0);

        const totalDebtValue = loanTotal + totalCCDebt;

        return {
            income: flowStats.income,
            expense: flowStats.expense,
            balance: totalLiquidAssets, // Showing Total Liquid Assets
            totalInvestments: investTotal,
            totalDebts: totalDebtValue,
            netWorth: totalLiquidAssets + investTotal - totalDebtValue
        };
    }, [transactions, investments, debts, accounts, dateRange, exchangeRate]);

    const recent = useMemo(() => {
        return transactions
            .filter(t => t.date >= dateRange.startDate && t.date <= dateRange.endDate)
            .slice(0, 5);
    }, [transactions, dateRange]);

    // Chart Data (Filtered)
    const chartData = useMemo(() => {
        // Helper to convert to THB (Duplicate helper for chart scope)
        const getTransactionAmount = (t) => {
            const amt = Number(t.amount || 0);
            return t.currency === 'USD' ? amt * (exchangeRate || 33) : amt;
        };

        const filteredTxs = transactions.filter(t =>
            t.date >= dateRange.startDate && t.date <= dateRange.endDate
        );
        const expenses = filteredTxs.filter(t => t.type === 'expense');
        const map = {};
        expenses.forEach(t => {
            const amount = getTransactionAmount(t);
            map[t.category] = (map[t.category] || 0) + amount;
        });

        // Use dynamic category data
        const sorted = Object.entries(map).sort(([, a], [, b]) => b - a).map(([catId, amount]) => {
            const cat = categories.find(c => c.id === catId);
            return {
                name: cat ? cat.name : catId,
                color: cat ? cat.color : '#64748b',
                amount
            };
        });

        return {
            labels: sorted.map(i => i.name),
            datasets: [
                {
                    data: sorted.map(i => i.amount),
                    backgroundColor: sorted.map(i => i.color),
                    borderWidth: 0,
                },
            ],
        };
    }, [transactions, categories, dateRange, exchangeRate]);

    const chartOptions = {
        cutout: '70%',
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    color: document.documentElement.classList.contains('dark') ? '#cbd5e1' : '#475569'
                }
            }
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-amber-500 dark:from-amber-200 dark:to-amber-500 bg-clip-text text-transparent">ภาพรวมการเงิน</h2>
                    <p className="text-slate-500 dark:text-slate-400">ยินดีต้อนรับกลับมา, จัดการทรัพย์สินของคุณได้เลย</p>
                </div>
                <div>
                    <DateFilter
                        startDate={dateRange.startDate}
                        endDate={dateRange.endDate}
                        onChange={setDateRange}
                    />
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                <SummaryCard title="รายรับ (เดือนนี้)" value={income} type="income" icon={TrendingUp} />
                <SummaryCard title="รายจ่าย (เดือนนี้)" value={expense} type="expense" icon={TrendingDown} />
                <SummaryCard title="คงเหลือ (Cash)" value={balance} type="balance" icon={Wallet} />
                <SummaryCard title="การลงทุน (ทั้งหมด)" value={totalInvestments} type="income" icon={Landmark} />
                <SummaryCard title="หนี้สิน (ทั้งหมด)" value={totalDebts} type="expense" icon={CreditCard} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Net Worth Highlight */}
                <div className="lg:col-span-3">
                    <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700 shadow-xl flex justify-between items-center text-white">
                        <div>
                            <p className="text-slate-400 text-sm mb-1">ความมั่งคั่งสุทธิ (Net Worth)</p>
                            <h3 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                                ฿{netWorth.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </h3>
                        </div>
                        <div className="p-4 bg-white/10 rounded-full">
                            <Landmark className="w-8 h-8 text-emerald-400" />
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 luxury-card rounded-2xl p-6">
                    <h3 className="font-bold text-lg mb-4 text-slate-800 dark:text-slate-200">รายการล่าสุด</h3>
                    <div className="space-y-3">
                        {recent.length > 0 ? (
                            recent.map(t => <TransactionRow key={t.id} transaction={t} accounts={accounts} />)
                        ) : (
                            <div className="text-center py-8 opacity-50"><p>ไม่มีรายการล่าสุด</p></div>
                        )}
                    </div>
                </div>
                <div className="luxury-card rounded-2xl p-6 flex flex-col items-center justify-center min-h-[300px]">
                    <h3 className="font-bold text-lg mb-4 text-slate-800 dark:text-slate-200 w-full text-left">สัดส่วนรายจ่าย</h3>
                    <div className="w-full h-64">
                        {transactions.some(t => t.type === 'expense' && t.date >= dateRange.startDate && t.date <= dateRange.endDate) ? (
                            <Doughnut data={chartData} options={chartOptions} />
                        ) : (
                            <div className="text-center py-8 opacity-50">ไม่มีข้อมูลรายจ่าย</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
