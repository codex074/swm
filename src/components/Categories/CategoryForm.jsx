import { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext';
import { useToast } from '../../contexts/ToastContext';
import { LuxuryInput } from '../ui/LuxuryInput';
import { LuxuryButton } from '../ui/LuxuryButton';
import { categoryIcons } from '../../lib/categoryIcons';

export function CategoryForm({ onClose, initialData = null }) {
    const { addData, updateData } = useData();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        type: 'expense',
        color: '#f43f5e',
        icon: 'HelpCircle'
    });

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        }
    }, [initialData]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (initialData) {
                await updateData('categories', initialData.id, formData);
                addToast('success', 'Success', 'อัปเดตหมวดหมู่เรียบร้อยแล้ว');
            } else {
                await addData('categories', formData);
                addToast('success', 'Success', 'สร้างหมวดหมู่เรียบร้อยแล้ว');
            }
            onClose();
        } catch (error) {
            console.error(error);
            addToast('error', 'Error', error.message);
        } finally {
            setLoading(false);
        }
    };

    const colors = [
        '#f43f5e', // Rose
        '#f97316', // Orange
        '#fbbf24', // Amber
        '#10b981', // Emerald
        '#06b6d4', // Cyan
        '#3b82f6', // Blue
        '#a855f7', // Purple
        '#ec4899', // Pink
        '#64748b', // Slate
    ];

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-slate-400 mb-2">ชื่อหมวดหมู่</label>
                    <LuxuryInput
                        type="text"
                        required
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        placeholder="เช่น อาหาร, เงินเดือน"
                    />
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-2">ประเภท</label>
                    <select
                        className="luxury-input w-full rounded-xl py-3 px-4"
                        value={formData.type}
                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                        required
                    >
                        <option value="expense">รายจ่าย (Expense)</option>
                        <option value="income">รายรับ (Income)</option>
                    </select>
                </div>
            </div>

            <div>
                <label className="block text-xs text-slate-400 mb-2">สี</label>
                <div className="flex flex-wrap gap-2 mb-2">
                    {colors.map(c => (
                        <button
                            key={c}
                            type="button"
                            onClick={() => setFormData({ ...formData, color: c })}
                            className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${formData.color === c ? 'border-white scale-110' : 'border-transparent'}`}
                            style={{ backgroundColor: c }}
                        />
                    ))}
                </div>
                <div className="flex gap-2">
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

            <div>
                <label className="block text-xs text-slate-400 mb-2">ไอคอน</label>
                <div className="grid grid-cols-6 gap-2 max-h-40 overflow-y-auto custom-scrollbar p-1">
                    {Object.entries(categoryIcons).map(([name, Icon]) => (
                        <button
                            key={name}
                            type="button"
                            onClick={() => setFormData({ ...formData, icon: name })}
                            className={`p-2 rounded-lg flex items-center justify-center transition-all ${formData.icon === name ? 'bg-amber-500 text-black' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}`}
                        >
                            <Icon size={20} />
                        </button>
                    ))}
                </div>
            </div>

            <LuxuryButton type="submit" className="w-full" disabled={loading}>
                {loading ? 'Processing...' : (initialData ? 'บันทึกการแก้ไข' : 'สร้างหมวดหมู่')}
            </LuxuryButton>
        </form>
    );
}
