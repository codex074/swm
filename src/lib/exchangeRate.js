// Simple valid-for-24h cache
const CACHE_KEY = 'smm_exchange_rate';
const CACHE_duration = 24 * 60 * 60 * 1000; // 24 hours

export async function getExchangeRate(base = 'USD', target = 'THB') {
    if (base === target) return 1;

    try {
        // Check cache
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
            const { rate, timestamp, pair } = JSON.parse(cached);
            if (pair === `${base}_${target}` && Date.now() - timestamp < CACHE_duration) {
                return rate;
            }
        }

        // Fetch new
        const res = await fetch(`https://open.er-api.com/v6/latest/${base}`);
        const data = await res.json();

        if (data && data.rates && data.rates[target]) {
            const rate = data.rates[target];
            localStorage.setItem(CACHE_KEY, JSON.stringify({
                rate,
                timestamp: Date.now(),
                pair: `${base}_${target}`
            }));
            return rate;
        }

        return null;
    } catch (error) {
        console.error("Failed to fetch exchange rate:", error);
        return null;
    }
}
