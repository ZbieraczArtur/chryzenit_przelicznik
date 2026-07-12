import { getMonthAndDay, formatFullChryzenitDate } from './calendar.js';

const MOONS = {
    Akrolon: { cycle: 24, shift: 0 },
    Kio: { cycle: 74.3, shift: 12 }
};

// Emoji faz (od nowiu do nowiu)
const PHASE_EMOJIS = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'];

// Mapowanie pozycji w cyklu (0..cycle) na fazę (0-7)
function getPhaseIndex(position, cycle) {
    const fraction = position / cycle;
    // 0-0.125: nów, 0.125-0.375: pierwsza kwadra, 0.375-0.625: pełnia, 0.625-0.875: ostatnia kwadra, 0.875-1: nów
    if (fraction < 0.125 || fraction >= 0.875) return 0;
    if (fraction < 0.375) return 2;
    if (fraction < 0.625) return 4;
    return 6;
}

function getPhaseEmoji(position, cycle) {
    const idx = getPhaseIndex(position, cycle);
    return PHASE_EMOJIS[idx];
}

function getPhaseName(position, cycle) {
    const idx = getPhaseIndex(position, cycle);
    const names = ['nów', 'pierwsza kwadra', 'pełnia', 'ostatnia kwadra'];
    return names[idx / 2] || 'nów';
}

// Obliczenie pozycji księżyca w danym dniu roku (1-236)
export function getMoonPhase(dayOfYear, moonName) {
    const moon = MOONS[moonName];
    if (!moon) return null;
    const { cycle, shift } = moon;
    const position = (dayOfYear + shift) % cycle;
    return {
        position: position,
        cycle: cycle,
        emoji: getPhaseEmoji(position, cycle),
        name: getPhaseName(position, cycle)
    };
}

// Sprawdzenie, czy oba księżyce są w pełni (position == 0)
export function isDoubleFull(dayOfYear) {
    const akr = (dayOfYear + MOONS.Akrolon.shift) % MOONS.Akrolon.cycle;
    const kio = (dayOfYear + MOONS.Kio.shift) % MOONS.Kio.cycle;
    // Dla Kio cykl niecałkowity – uznajemy pełnię, jeśli reszta < 0.01 lub > cycle-0.01
    const isAkrolonFull = Math.abs(akr) < 0.01 || Math.abs(akr - MOONS.Akrolon.cycle) < 0.01;
    const isKioFull = Math.abs(kio) < 0.01 || Math.abs(kio - MOONS.Kio.cycle) < 0.01;
    return isAkrolonFull && isKioFull;
}

// Znajdź wszystkie podwójne pełnie w zakresie lat (od rokuStart do rokuEnd włącznie)
export function findDoubleFulls(yearStart, yearEnd) {
    const results = [];
    for (let y = yearStart; y <= yearEnd; y++) {
        for (let d = 1; d <= 236; d++) {
            if (isDoubleFull(d)) {
                results.push({ year: y, dayOfYear: d });
            }
        }
    }
    return results;
}

// Znajdź najbliższą podwójną pełnię od podanego dnia
export function findNextDoubleFull(startYear, startDayOfYear) {
    let day = startDayOfYear;
    let year = startYear;
    let maxDays = 10000; // zabezpieczenie
    while (maxDays-- > 0) {
        if (isDoubleFull(day)) {
            return { year, dayOfYear: day };
        }
        day++;
        if (day > 236) {
            day = 1;
            year++;
        }
    }
    return null;
}
