import { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import { LuxuryInput } from '../ui/LuxuryInput';
import { LuxuryButton } from '../ui/LuxuryButton';
import { CreditCard, Banknote, Landmark, RefreshCw, Upload, Image as ImageIcon } from 'lucide-react';
import { getExchangeRate } from '../../lib/exchangeRate';
import { uploadToDrive } from '../../lib/driveUpload';
import { GAS_SCRIPT_URL } from '../../lib/config';

export function AccountForm({ onClose, initialData = null }) {
    const { addData, updateData } = useData();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [fetchingRate, setFetchingRate] = useState(false);
    const [uploading, setUploading] = useState(false);

    // Default type is 'cash'
    const [type, setType] = useState('cash');

    const [formData, setFormData] = useState({
        name: '',
        balance: '',
        color: '#fbbf24',
        accountNumber: '', // for bank
        creditLimit: '',   // for credit
        billingDate: '',   // for credit
        currency: 'THB',
        exchangeRate: '1',
        iconUrl: '' // New field
    });

    const [scriptUrl, setScriptUrl] = useState(localStorage.getItem('gas_script_url') || GAS_SCRIPT_URL);

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                exchangeRate: initialData.exchangeRate || (initialData.currency === 'THB' ? '1' : ''),
                iconUrl: initialData.iconUrl || '',
                isHidden: initialData.isHidden || false
            });
            if (initialData.type) setType(initialData.type);
        }
    }, [initialData]);

    // Auto-fetch rate when currency changes to USD
    useEffect(() => {
        if (formData.currency !== 'THB' && (!formData.exchangeRate || formData.exchangeRate === '1')) {
            handleFetchRate();
        } else if (formData.currency === 'THB') {
            setFormData(prev => ({ ...prev, exchangeRate: '1' }));
        }
    }, [formData.currency]);

    const handleFetchRate = async () => {
        if (formData.currency === 'THB') return;
        setFetchingRate(true);
        const rate = await getExchangeRate(formData.currency, 'THB');
        setFetchingRate(false);
        if (rate) {
            setFormData(prev => ({ ...prev, exchangeRate: rate.toFixed(2) }));
        } else {
            addToast('error', 'Error', 'ไม่สามารถดึงอัตราแลกเปลี่ยนได้ กรุณากรอกเอง');
        }
    };

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!scriptUrl) {
            addToast('error', 'Missing Config', 'กรุณาระบุ URL ของ Apps Script ด้านล่างก่อนอัพโหลด');
            return;
        }

        setUploading(true);
        try {
            const url = await uploadToDrive(file, scriptUrl);
            setFormData(prev => ({ ...prev, iconUrl: url }));
            localStorage.setItem('gas_script_url', scriptUrl); // Save for future
            addToast('success', 'Upload Success', 'อัพโหลดรูปภาพสำเร็จ');
        } catch (error) {
            addToast('error', 'Upload Failed', 'เกิดข้อผิดพลาดในการอัพโหลด: ' + error);
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const balance = Number(formData.balance);

            let finalBalance = balance;
            if (type === 'credit' && balance > 0) {
                finalBalance = -Math.abs(balance);
            }

            const data = {
                ...formData,
                type,
                balance: finalBalance,
                creditLimit: formData.creditLimit ? Number(formData.creditLimit) : null,
                billingDate: formData.billingDate ? Number(formData.billingDate) : null,
                exchangeRate: Number(formData.exchangeRate) || 1,
                iconUrl: formData.iconUrl,
                isHidden: formData.isHidden || false
            };

            if (initialData) {
                await updateData('accounts', initialData.id, data);
                addToast('success', 'Success', 'อัปเดตบัญชีเรียบร้อยแล้ว');
            } else {
                await addData('accounts', data);
                addToast('success', 'Success', 'สร้างบัญชีเรียบร้อยแล้ว');
            }
            onClose();
        } catch (error) {
            console.error(error);
            addToast('error', 'Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    const typeOptions = [
        { id: 'cash', label: 'เงินสด', icon: Banknote },
        { id: 'bank', label: 'ธนาคาร', icon: Landmark },
        { id: 'credit', label: 'บัตรเครดิต', icon: CreditCard },
    ];

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Type Selector */}
            <div className="grid grid-cols-3 gap-2 mb-4">
                {typeOptions.map(t => (
                    <button
                        key={t.id}
                        type="button"
                        onClick={() => setType(t.id)}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${type === t.id
                            ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                            : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-white/5 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                    >
                        <t.icon size={24} className="mb-1" />
                        <span className="text-xs font-bold">{t.label}</span>
                    </button>
                ))}
            </div>

            <div className="flex gap-4">
                <div className="flex-1">
                    <label className="block text-xs text-slate-400 mb-2">ชื่อบัญชี</label>
                    <LuxuryInput
                        type="text"
                        placeholder={type === 'credit' ? 'เช่น Citi Premier' : 'เช่น กสิกร, กระเป๋าตัง'}
                        required
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                    />
                </div>

                <div className="w-20">
                    <label className="block text-xs text-slate-400 mb-2">Icon</label>
                    <div className="relative group w-full h-[50px] rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center overflow-hidden cursor-pointer">
                        {formData.iconUrl ? (
                            <img src={formData.iconUrl} alt="Icon" className="w-full h-full object-cover" />
                        ) : (
                            <ImageIcon size={20} className="text-slate-500" />
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            className="absolute inset-0 opacity-0 cursor-pointer"
                            onChange={handleFileChange}
                        />
                        {uploading && <div className="absolute inset-0 bg-black/50 flex items-center justify-center"><RefreshCw className="animate-spin text-white" size={16} /></div>}
                    </div>
                </div>
            </div>



            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-slate-400 mb-2">สกุลเงิน</label>
                    <select
                        className="luxury-input w-full rounded-xl py-3 px-4"
                        value={formData.currency}
                        onChange={e => setFormData({ ...formData, currency: e.target.value })}
                    >
                        <option value="THB">THB (บาท)</option>
                        <option value="USD">USD ($)</option>
                    </select>
                </div>
                {formData.currency !== 'THB' && (
                    <div className="relative">
                        <label className="block text-xs text-amber-400 mb-2">อัตราแลกเปลี่ยน</label>
                        <div className="relative">
                            <LuxuryInput
                                type="number"
                                step="0.01"
                                required
                                value={formData.exchangeRate}
                                onChange={e => setFormData({ ...formData, exchangeRate: e.target.value })}
                            />
                            <button
                                type="button"
                                onClick={handleFetchRate}
                                disabled={fetchingRate}
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-white"
                                title="Update Rate"
                            >
                                <RefreshCw size={16} className={fetchingRate ? "animate-spin" : ""} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {type === 'bank' && (
                <div>
                    <label className="block text-xs text-slate-400 mb-2">เลขที่บัญชี (Optional)</label>
                    <LuxuryInput
                        type="text"
                        placeholder="xxx-x-xxxxx-x"
                        value={formData.accountNumber}
                        onChange={e => setFormData({ ...formData, accountNumber: e.target.value })}
                    />
                </div>
            )}

            {/* Dynamic Balance Label */}
            <div>
                <label className="block text-xs text-slate-400 mb-2">
                    {type === 'credit' ? `ยอดหนี้ปัจจุบัน (${formData.currency})` : `ยอดเงินปัจจุบัน (${formData.currency})`}
                </label>
                <LuxuryInput
                    type="number"
                    placeholder="0.00"
                    step="0.01"
                    required
                    // Show absolute value for easier editing if it's credit debt (negative)
                    value={type === 'credit' && formData.balance < 0 ? Math.abs(formData.balance) : formData.balance}
                    onChange={e => setFormData({ ...formData, balance: e.target.value })}
                />
            </div>

            {type === 'credit' && (
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs text-slate-400 mb-2">วงเงินบัตร ({formData.currency})</label>
                        <LuxuryInput
                            type="number"
                            placeholder="0.00"
                            value={formData.creditLimit}
                            onChange={e => setFormData({ ...formData, creditLimit: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 mb-2">วันตัดรอบบิล (วันที่)</label>
                        <LuxuryInput
                            type="number"
                            min="1" max="31"
                            placeholder="เช่น 25"
                            value={formData.billingDate}
                            onChange={e => setFormData({ ...formData, billingDate: e.target.value })}
                        />
                    </div>
                </div>
            )}

            <div>
                <label className="block text-xs text-slate-400 mb-2">สีสัญลักษณ์</label>
                <div className="flex gap-2 justify-between">
                    <input
                        type="color"
                        className="h-10 w-12 rounded cursor-pointer bg-transparent border border-white/20 p-1"
                        value={formData.color}
                        onChange={e => setFormData({ ...formData, color: e.target.value })}
                    />
                    <LuxuryInput
                        type="text"
                        className="flex-1"
                        placeholder="#RRGGBB"
                        value={formData.color}
                        onChange={e => setFormData({ ...formData, color: e.target.value })}
                        maxLength={7}
                    />
                </div>
            </div>
            <LuxuryButton
                type="submit"
                className="w-full mt-4"
                disabled={loading}
            >
                {loading ? 'Processing...' : 'บันทึกบัญชี'}
            </LuxuryButton>
        </form>
    );
}
