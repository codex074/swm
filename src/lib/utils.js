export function formatMoney(amount, currency = 'THB') {
    const symbol = currency === 'USD' ? '$' : '฿';
    return symbol + Number(amount).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatDate(dateStr) {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function cn(...classes) {
    return classes.filter(Boolean).join(' ');
}
