import { useAuth } from '../../contexts/AuthContext';
import { useData } from '../../contexts/DataContext';
import { formatMoney, cn } from '../../lib/utils';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Wallet, PieChart, Repeat, TrendingUp, Receipt, LogOut, CreditCard } from 'lucide-react';
import { ThemeToggle } from '../ui/ThemeToggle';

export function Sidebar({ isOpen, onClose }) {
    const { currentUser, logout } = useAuth();
    const { accounts, transactions } = useData();

    // Calculate Liquid Assets (Cash + Bank), filtering hidden accounts
    const liquidAssets = accounts.reduce((sum, acc) => {
        if (acc.isHidden || acc.type === 'credit') return sum; // Skip hidden and liabilities

        const accTxs = transactions.filter(t => t.accountId === acc.id);
        const net = accTxs.reduce((s, t) => s + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0);
        const bal = Number(acc.balance) + net;

        // Convert to THB if needed (Sidebar usually shows base currency sum? Assuming THB for simplicity or using rate)
        // Check if we have exchange rate logic here. 
        // Sidebar doesn't have live exchange rate. Accounts page uses stored rate.
        const rate = acc.exchangeRate || 1;
        return sum + (bal * rate);
    }, 0);

    const navItems = [
        { to: '/', icon: LayoutDashboard, label: 'แดชบอร์ด' },
        { to: '/accounts', icon: Wallet, label: 'บัญชีทรัพย์สิน' },
        { to: '/categories', icon: PieChart, label: 'หมวดหมู่' },
        { to: '/recurring', icon: Repeat, label: 'รายการประจำ' },
        { to: '/investments', icon: TrendingUp, label: 'การลงทุน' },
        { to: '/transactions', icon: Receipt, label: 'รายการทั้งหมด' },
        { to: '/debts', icon: CreditCard, label: 'หนี้สิน' },
    ];

    return (
        <>
            {/* Mobile Backdrop */}
            <div
                className={cn("fixed inset-0 bg-black/50 z-30 md:hidden transition-opacity",
                    isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                )}
                onClick={onClose}
            />

            {/* Sidebar */}
            <aside
                className={cn(
                    "fixed md:relative left-0 top-0 h-full w-[280px] bg-white dark:bg-slate-900/95 shadow-2xl z-40 flex flex-col border-r border-slate-200 dark:border-white/5 backdrop-blur-xl transition-transform duration-300 md:translate-x-0",
                    isOpen ? "translate-x-0" : "-translate-x-full"
                )}
            >
                <div className="p-8 border-b border-slate-200 dark:border-white/5">
                    <h1 className="text-2xl font-bold luxury-title text-amber-400">Smart Wealth Manager</h1>
                    <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center gap-3 bg-slate-100 dark:bg-white/5 p-3 rounded-xl flex-1 mr-2">
                            <img
                                src={currentUser?.photoURL || 'https://via.placeholder.com/40'}
                                className="w-10 h-10 rounded-full border-2 border-amber-500"
                                alt="Avatar"
                            />
                            <div className="overflow-hidden">
                                <p className="text-slate-900 dark:text-white text-sm font-semibold truncate">{currentUser?.displayName || 'Guest'}</p>
                                <p className="text-xs text-emerald-600 dark:text-emerald-400">Online</p>
                            </div>
                        </div>
                        <ThemeToggle />
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {navItems.map(({ to, icon: Icon, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            onClick={() => window.innerWidth < 768 && onClose()}
                            className={({ isActive }) => cn(
                                "w-full flex items-center gap-4 px-5 py-4 rounded-xl text-left transition-all",
                                isActive
                                    ? "bg-amber-500/20 text-amber-600 dark:text-amber-400 border-l-4 border-amber-500"
                                    : "text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white"
                            )}
                        >
                            <Icon size={24} />
                            <span className="font-medium">{label}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="p-6 border-t border-slate-200 dark:border-white/5 space-y-4">
                    <div className="luxury-card rounded-xl p-4 border-amber-500/30">
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">Liquid Assets</p>
                        <p className="text-2xl font-bold luxury-title text-amber-600 dark:text-amber-400">{formatMoney(liquidAssets)}</p>
                    </div>
                    <button
                        onClick={logout}
                        className="w-full py-3 bg-slate-100 dark:bg-white/5 hover:bg-rose-500/20 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl text-sm text-slate-500 dark:text-slate-400 transition-colors flex items-center justify-center gap-2"
                    >
                        <LogOut size={18} />
                        <span>ออกจากระบบ</span>
                    </button>
                </div>
            </aside>
        </>
    );
}
