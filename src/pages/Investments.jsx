import { useState, useEffect, useCallback } from 'react';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import { formatMoney } from '../lib/utils';
import { LuxuryCard } from '../components/ui/LuxuryCard';
import { Modal } from '../components/ui/Modal';
import { LuxuryInput } from '../components/ui/LuxuryInput';
import { LuxuryButton } from '../components/ui/LuxuryButton';
import { TradeForm } from '../components/Investments/TradeForm';
import { Trash2, TrendingUp, Plus, Edit2, Globe, RefreshCw, ArrowUpRight, ArrowDownLeft, Image as ImageIcon } from 'lucide-react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { getExchangeRate } from '../lib/exchangeRate';
import { uploadToDrive } from '../lib/driveUpload';
import { GAS_SCRIPT_URL } from '../lib/config';

const MySwal = withReactContent(Swal);

function InvestForm({ onClose, initialData = null }) {
    const { addData, updateData } = useData();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [fetchingRate, setFetchingRate] = useState(false);
    const [uploading, setUploading] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        units: '',
        cost: '',
        value: '',
        type: 'stock',
        currency: 'THB',
        exchangeRate: '1',
        iconUrl: ''
    });

    const [scriptUrl, setScriptUrl] = useState(localStorage.getItem('gas_script_url') || GAS_SCRIPT_URL);

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                iconUrl: initialData.iconUrl || ''
            });
        }
    }, [initialData]);

    const handleFetchRate = useCallback(async () => {
        if (formData.currency === 'THB') return;
        setFetchingRate(true);
        const rate = await getExchangeRate(formData.currency, 'THB');
        setFetchingRate(false);
        if (rate) {
            setFormData(prev => ({ ...prev, exchangeRate: rate.toFixed(2) }));
        } else {
            addToast('error', 'Error', 'ไม่สามารถดึงอัตราแลกเปลี่ยนได้ กรุณากรอกเอง');
        }
    }, [formData.currency, addToast]);

    useEffect(() => {
        if (formData.currency !== 'THB' && (!formData.exchangeRate || formData.exchangeRate === '1')) {
            handleFetchRate();
        } else if (formData.currency === 'THB') {
            setFormData(prev => ({ ...prev, exchangeRate: '1' }));
        }
    }, [formData.currency, formData.exchangeRate, handleFetchRate]);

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
            localStorage.setItem('gas_script_url', scriptUrl);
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
            const data = {
                ...formData,
                units: Number(formData.units),
                cost: Number(formData.cost),
                value: Number(formData.value),
                exchangeRate: Number(formData.exchangeRate) || 1,
                iconUrl: formData.iconUrl
            };

            if (initialData) {
                await updateData('investments', initialData.id, data);
                addToast('success', 'Success', 'อัปเดตเรียบร้อย');
            } else {
                await addData('investments', data);
                addToast('success', 'Success', 'เพิ่มการลงทุนเรียบร้อย');
            }
            onClose();
        } catch (e) {
            addToast('error', 'Error', e.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">

            <div className="flex gap-4">
                <div className="flex-1">
                    <label className="block text-xs text-slate-400 mb-2">ชื่อสินทรัพย์</label>
                    <LuxuryInput required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} placeholder="เช่น AAPL, BTC" />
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
                    <label className="block text-xs text-slate-400 mb-2">ประเภท</label>
                    <select
                        className="luxury-input w-full rounded-xl py-3 px-4"
                        value={formData.type}
                        onChange={e => setFormData({ ...formData, type: e.target.value })}
                    >
                        <option value="stock">หุ้นไทย (TH Stock)</option>
                        <option value="inter-stock">หุ้นต่างประเทศ (Inter Stock)</option>
                        <option value="crypto">คริปโต (Crypto)</option>
                        <option value="fund">กองทุน (Fund)</option>
                        <option value="gold">ทองคำ (Gold)</option>
                    </select>
                </div>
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
            </div>

            {formData.currency !== 'THB' && (
                <div className="relative">
                    <label className="block text-xs text-amber-400 mb-2">อัตราแลกเปลี่ยน (1 {formData.currency} = ? THB)</label>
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

            <div>
                <label className="block text-xs text-slate-400 mb-2">จำนวนหน่วย (Units)</label>
                <LuxuryInput type="number" step="any" required value={formData.units} onChange={e => setFormData({ ...formData, units: e.target.value })} placeholder="เช่น 100, 0.5" />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-xs text-slate-400 mb-2">ต้นทุน ({formData.currency})</label>
                    <LuxuryInput type="number" step="any" required value={formData.cost} onChange={e => setFormData({ ...formData, cost: e.target.value })} placeholder="0.00" />
                </div>
                <div>
                    <label className="block text-xs text-slate-400 mb-2">มูลค่าปัจจุบัน ({formData.currency})</label>
                    <LuxuryInput type="number" step="any" required value={formData.value} onChange={e => setFormData({ ...formData, value: e.target.value })} placeholder="0.00" />
                </div>
            </div>

            <LuxuryButton type="submit" className="w-full mt-4" disabled={loading}>{loading ? 'Saving...' : 'บันทึก'}</LuxuryButton>
        </form>
    );
}

export default function Investments() {
    const { investments, deleteData } = useData();
    const { addToast } = useToast();
    const [isModalOpen, setModalOpen] = useState(false);
    const [isTradeOpen, setTradeOpen] = useState(false);
    const [editingInv, setEditingInv] = useState(null);
    const [tradeType, setTradeType] = useState('buy'); // 'buy' or 'sell'

    // Convert all to THB for total calculation
    const totalCostTHB = investments.reduce((s, i) => s + (Number(i.cost) * (i.exchangeRate || 1)), 0);
    const totalValueTHB = investments.reduce((s, i) => s + (Number(i.value) * (i.exchangeRate || 1)), 0);
    const profitTHB = totalValueTHB - totalCostTHB;
    const percent = totalCostTHB > 0 ? (profitTHB / totalCostTHB) * 100 : 0;

    const handleDelete = async (id) => {
        const result = await MySwal.fire({
            title: 'ยืนยันการลบ?',
            text: "คุณต้องการลบรายการลงทุนนี้ใช่หรือไม่?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#fbbf24',
            cancelButtonColor: '#f43f5e',
            confirmButtonText: 'ลบรายการ',
            cancelButtonText: 'ยกเลิก',
            background: '#1e293b',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                await deleteData('investments', id);
                MySwal.fire({
                    title: 'ลบเรียบร้อย!',
                    text: 'รายการลงทุนถูกลบแล้ว',
                    icon: 'success',
                    background: '#1e293b',
                    color: '#fff',
                    confirmButtonColor: '#fbbf24'
                });
            } catch (e) {
                addToast('error', 'Error', e.message);
            }
        }
    };

    const openAdd = () => { setEditingInv(null); setModalOpen(true); };
    const openEdit = (inv) => { setEditingInv(inv); setModalOpen(true); };

    const openTrade = (inv, type) => {
        setEditingInv(inv);
        setTradeType(type);
        setTradeOpen(true);
    };

    const getIconCode = (type) => {
        switch (type) {
            case 'stock': return 'S';
            case 'inter-stock': return 'I';
            case 'crypto': return 'C';
            case 'gold': return 'G';
            case 'fund': return 'F';
            default: return '?';
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header>
                <div className="flex justify-between items-start">
                    <h2 className="text-3xl font-bold text-blue-600 dark:text-blue-400">พอร์ตการลงทุน</h2>
                    <button onClick={openAdd} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-3 rounded-xl shadow-lg transition-all flex items-center gap-2"><Plus size={18} /> เพิ่มสินทรัพย์</button>
                </div>
                <div className="flex gap-8 mt-6">
                    <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">มูลค่ารวม (THB)</p>
                        <p className="text-3xl font-bold text-slate-900 dark:text-white">{formatMoney(totalValueTHB)}</p>
                    </div>
                    <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wider">กำไร/ขาดทุน</p>
                        <p className={`text-3xl font-bold ${profitTHB >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {profitTHB >= 0 ? '+' : ''}{formatMoney(profitTHB)} <span className="text-lg opacity-80">({percent.toFixed(2)}%)</span>
                        </p>
                    </div>
                </div>
            </header >

            <div className="grid gap-4">
                {investments.length > 0 ? investments.map(inv => {
                    const rate = inv.exchangeRate || 1;
                    const costTHB = Number(inv.cost) * rate;
                    const valueTHB = Number(inv.value) * rate;
                    const p = valueTHB - costTHB;
                    const pc = costTHB > 0 ? (p / costTHB) * 100 : 0;

                    return (
                        <LuxuryCard key={inv.id} className="p-4 flex flex-col md:flex-row justify-between md:items-center gap-4 group">
                            <div className="flex items-center gap-4">
                                {inv.iconUrl ? (
                                    <img
                                        src={inv.iconUrl}
                                        alt={inv.name}
                                        className="w-12 h-12 rounded-lg object-contain bg-slate-800"
                                    />
                                ) : (
                                    <div className="w-12 h-12 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xl relative">
                                        {inv.type === 'inter-stock' && <Globe size={12} className="absolute top-1 right-1" />}
                                        {getIconCode(inv.type)}
                                    </div>
                                )}
                                <div>
                                    <p className="font-bold text-slate-900 dark:text-white text-lg">{inv.name}</p>
                                    <div className="flex gap-3 text-xs text-slate-500 dark:text-slate-400">
                                        <span className="uppercase">{inv.type}</span>
                                        {inv.units && <span className="text-slate-400 dark:text-slate-300">• {Number(inv.units).toLocaleString()} Units</span>}
                                        {inv.currency !== 'THB' && <span className="text-amber-500 dark:text-amber-400 ml-1">({inv.currency})</span>}
                                    </div>

                                    {/* Trade Actions */}
                                    <div className="flex gap-2 mt-2">
                                        <button
                                            onClick={() => openTrade(inv, 'buy')}
                                            className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded hover:bg-emerald-500/30 flex items-center gap-1"
                                        >
                                            <ArrowDownLeft size={10} /> ซื้อ
                                        </button>
                                        <button
                                            onClick={() => openTrade(inv, 'sell')}
                                            className="text-[10px] bg-rose-500/10 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded hover:bg-rose-500/30 flex items-center gap-1"
                                        >
                                            <ArrowUpRight size={10} /> ขาย
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-8 md:text-right">
                                <div>
                                    <p className="text-xs text-slate-500">มูลค่า ({inv.currency === 'THB' ? 'THB' : `${inv.currency} -> THB`})</p>
                                    <p className="font-bold text-slate-900 dark:text-white">
                                        {inv.currency !== 'THB' ? `${Number(inv.value).toLocaleString()} ${inv.currency}` : formatMoney(inv.value)}
                                    </p>
                                    {inv.currency !== 'THB' && <p className="text-xs text-slate-500">≈ {formatMoney(valueTHB)}</p>}
                                </div>
                                <div>
                                    <p className="text-xs text-slate-500">P/L (THB)</p>
                                    <p className={`font-bold ${p >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                        {p >= 0 ? '+' : ''}{formatMoney(p)} ({pc.toFixed(1)}%)
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => openEdit(inv)} className="text-slate-400 hover:text-white p-2"><Edit2 size={18} /></button>
                                <button onClick={() => handleDelete(inv.id)} className="text-rose-400 hover:text-rose-200 p-2"><Trash2 size={18} /></button>
                            </div>
                        </LuxuryCard>
                    );
                }) : <div className="text-center py-10 opacity-50">ไม่มีข้อมูลการลงทุน</div>}
            </div>

            <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title={editingInv ? "แก้ไขการลงทุน" : "เพิ่มการลงทุน"}>
                <InvestForm onClose={() => setModalOpen(false)} initialData={editingInv} />
            </Modal>

            <Modal isOpen={isTradeOpen} onClose={() => setTradeOpen(false)} title="ทำรายการซื้อ/ขาย">
                <TradeForm investment={editingInv} type={tradeType} onClose={() => setTradeOpen(false)} />
            </Modal>
        </div >
    );
}
