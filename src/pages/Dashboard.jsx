import { useMemo } from 'react';
import { useData } from '../contexts/DataContext';
import { SummaryCard } from '../components/Dashboard/SummaryCard';
import { TransactionRow } from '../components/Transactions/TransactionRow';
import { TrendingUp, TrendingDown, Wallet, CreditCard, Landmark } from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

// Register ChartJS
ChartJS.register(ArcElement, Tooltip, Legend);

export default function Dashboard() {
    const { transactions, accounts, categories, investments, debts } = useData();

    const { income, expense, balance, totalInvestments, totalDebts, netWorth } = useMemo(() => {
        const stats = transactions.reduce((acc, t) => {
            const amt = Number(t.amount);
            if (t.type === 'income') acc.income += amt;
            else acc.expense += amt;
            return acc;
        }, { income: 0, expense: 0 });

        const currentBalance = stats.income - stats.expense;

        // Calculate Investments
        const investTotal = investments.reduce((sum, inv) => sum + Number(inv.currentValue || inv.amount || 0), 0);

        // Calculate Debts
        const debtTotal = debts.reduce((sum, d) => sum + Number(d.amount || 0), 0);

        return {
            ...stats,
            balance: currentBalance,
            totalInvestments: investTotal,
            totalDebts: debtTotal,
            netWorth: currentBalance + investTotal - debtTotal
        };
    }, [transactions, investments, debts]);

    const recent = transactions.slice(0, 5);

    // Chart Data
    const chartData = useMemo(() => {
        const expenses = transactions.filter(t => t.type === 'expense');
        const map = {};
        expenses.forEach(t => map[t.category] = (map[t.category] || 0) + Number(t.amount));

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
    }, [transactions, categories]);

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
            <header>
                <h2 className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-amber-500 dark:from-amber-200 dark:to-amber-500 bg-clip-text text-transparent">ภาพรวมการเงิน</h2>
                <p className="text-slate-500 dark:text-slate-400">ยินดีต้อนรับกลับมา, จัดการทรัพย์สินของคุณได้เลย</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                <SummaryCard title="รายรับ" value={income} type="income" icon={TrendingUp} />
                <SummaryCard title="รายจ่าย" value={expense} type="expense" icon={TrendingDown} />
                <SummaryCard title="คงเหลือ (Cash)" value={balance} type="balance" icon={Wallet} />
                <SummaryCard title="การลงทุน" value={totalInvestments} type="income" icon={Landmark} />
                <SummaryCard title="หนี้สิน" value={totalDebts} type="expense" icon={CreditCard} />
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
                        {transactions.some(t => t.type === 'expense') ? (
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
