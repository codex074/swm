import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LuxuryCard } from '../components/ui/LuxuryCard';

export default function Login() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    async function handleLogin() {
        try {
            setError('');
            setLoading(true);
            await login();
            navigate('/');
        } catch (e) {
            console.error(e);
            setError('Failed to log in: ' + e.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-50 dark:bg-gradient-to-br dark:from-slate-900 dark:to-indigo-950 p-4 transition-colors duration-500">
            <LuxuryCard className="max-w-md w-full text-center p-10 border-t-4 border-amber-500 shadow-2xl">
                <div className="mb-6 text-7xl animate-bounce">💰</div>
                <h1 className="text-4xl font-bold mb-3 luxury-title bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 dark:from-amber-400 dark:via-yellow-200 dark:to-amber-400 bg-clip-text text-transparent">
                    Smart Wealth Manager
                </h1>
                <p className="text-slate-600 dark:text-slate-300 mb-10 text-lg">บริหารจัดการความมั่งคั่งระดับพรีเมียม</p>

                {error && <div className="mb-4 text-rose-500 dark:text-rose-400 text-sm">{error}</div>}

                <button
                    onClick={handleLogin}
                    disabled={loading}
                    className="w-full bg-white text-slate-900 font-bold py-4 px-6 rounded-xl flex items-center justify-center gap-3 shadow-lg hover:bg-slate-50 hover:scale-[1.02] hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
                    {loading ? 'Connecting...' : 'เข้าสู่ระบบด้วย Google'}
                </button>
            </LuxuryCard>
        </div>
    );
}
