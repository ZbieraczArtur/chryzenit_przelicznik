// Funkcje pomocnicze
export function getStorage(key, fallback) {
    try {
        const val = localStorage.getItem(key);
        return val !== null ? JSON.parse(val) : fallback;
    } catch { return fallback; }
}

export function setStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

export function formatNumber(n, decimals = 2) {
    return Number(n.toFixed(decimals));
}

// Parsowanie daty chryzenickiej z tekstu "DD Miesiąc RRRR"
export function parseChryzenitDate(str) {
    const parts = str.trim().split(/\s+/);
    if (parts.length !== 3) return null;
    const day = parseInt(parts[0]);
    const monthName = parts[1];
    const year = parseInt(parts[2]);
    if (isNaN(day) || isNaN(year)) return null;
    return { day, monthName, year };
}

// Formatowanie daty chryzenickiej
export function formatChryzenitDate(day, monthName, year) {
    return `${day} ${monthName} ${year}`;
}

// Nazwy miesięcy (do wyświetlania)
export const MONTH_NAMES = [
    'Przesileniec', 'Odwilżec', 'Przedkwit', 'Kwitnik',
    'Wysolato', 'Żniwień', 'Wilgotnik', 'Schyłec', 'Dni końcowe'
];
