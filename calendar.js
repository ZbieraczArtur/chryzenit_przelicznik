import { MONTH_NAMES, formatChryzenitDate, parseChryzenitDate, getStorage, setStorage } from './utils.js';

// Stałe kalendarza
const CHRYZENIT = {
    DAYS_IN_YEAR: 236,
    EARTH_DAYS_IN_YEAR: 256.05,
    MONTHS: [
        { name: 'Przesileniec', days: 28 },
        { name: 'Odwilżec', days: 28 },
        { name: 'Przedkwit', days: 28 },
        { name: 'Kwitnik', days: 28 },
        { name: 'Wysolato', days: 28 },
        { name: 'Żniwień', days: 28 },
        { name: 'Wilgotnik', days: 28 },
        { name: 'Schyłec', days: 28 },
        { name: 'Dni końcowe', days: 12 }
    ],
    WEEKDAYS: ['Astrej', 'Molarej', 'Zindrej', 'Vestrej', 'Korej', 'Tandrej', 'Oldrej']
};

// Domyślne przesunięcie epoki (dni chryzenickich od 1.01.0001)
let epochOffset = getStorage('epochOffset', 0);

export function setEpochOffset(offset) {
    epochOffset = offset;
    setStorage('epochOffset', offset);
}

export function getEpochOffset() {
    return epochOffset;
}

// ---- Lata przestępne w kalendarzu gregoriańskim (dla dat AD) ----
function isLeapYear(year) {
    if (year % 4 !== 0) return false;
    if (year % 100 !== 0) return true;
    return year % 400 === 0;
}

// Liczba dni od 1 stycznia 1 AD do podanej daty (1 stycznia 1 AD = 0)
function daysSinceEpoch(year, month, day) {
    // year >= 1
    let days = 0;
    for (let y = 1; y < year; y++) {
        days += isLeapYear(y) ? 366 : 365;
    }
    const daysInMonth = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    for (let m = 1; m < month; m++) {
        days += daysInMonth[m];
        if (m === 2 && isLeapYear(year)) days += 1;
    }
    days += day - 1;
    return days;
}

// Data z liczby dni od epoki
function dateFromDays(days) {
    let year = 1;
    while (true) {
        const daysInYear = isLeapYear(year) ? 366 : 365;
        if (days < daysInYear) break;
        days -= daysInYear;
        year++;
    }
    const daysInMonth = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let month = 1;
    for (let m = 1; m <= 12; m++) {
        let dim = daysInMonth[m];
        if (m === 2 && isLeapYear(year)) dim = 29;
        if (days < dim) {
            month = m;
            break;
        }
        days -= dim;
    }
    const day = days + 1;
    return { year, month, day };
}

// ---- Konwersja ziemska -> chryzenicka ----
export function earthToChryzenit(year, month, day) {
    const earthDays = daysSinceEpoch(year, month, day);
    // liczba dni chryzenickich od epoki (z offsetem)
    let chryzDays = earthDays * (CHRYZENIT.DAYS_IN_YEAR / CHRYZENIT.EARTH_DAYS_IN_YEAR) + epochOffset;
    // chryzDays może być ujemne, obsługa
    if (chryzDays < 0) {
        // przesuwamy do pierwszego roku
        chryzDays = 0;
    }
    const yearChryz = Math.floor(chryzDays / CHRYZENIT.DAYS_IN_YEAR) + 1;
    const dayOfYear = Math.floor(chryzDays % CHRYZENIT.DAYS_IN_YEAR) + 1;
    return { year: yearChryz, dayOfYear };
}

// ---- Konwersja chryzenicka -> ziemska ----
export function chryzenitToEarth(yearChryz, dayOfYear) {
    if (yearChryz < 1) yearChryz = 1;
    if (dayOfYear < 1 || dayOfYear > CHRYZENIT.DAYS_IN_YEAR) {
        dayOfYear = Math.min(Math.max(dayOfYear, 1), CHRYZENIT.DAYS_IN_YEAR);
    }
    const chryzDays = (yearChryz - 1) * CHRYZENIT.DAYS_IN_YEAR + (dayOfYear - 1) - epochOffset;
    let earthDays = chryzDays * (CHRYZENIT.EARTH_DAYS_IN_YEAR / CHRYZENIT.DAYS_IN_YEAR);
    if (earthDays < 0) earthDays = 0;
    const date = dateFromDays(Math.round(earthDays));
    return date;
}

// ---- Pobieranie nazwy miesiąca i dnia w miesiącu z dnia roku ----
export function getMonthAndDay(dayOfYear) {
    let remaining = dayOfYear;
    for (let i = 0; i < CHRYZENIT.MONTHS.length; i++) {
        const m = CHRYZENIT.MONTHS[i];
        if (remaining <= m.days) {
            return { monthIndex: i, monthName: m.name, dayInMonth: remaining };
        }
        remaining -= m.days;
    }
    // fallback
    return { monthIndex: 8, monthName: 'Dni końcowe', dayInMonth: remaining };
}

// ---- Dzień tygodnia (1-7) ----
export function getWeekday(dayOfYear) {
    // Zakładamy, że dzień 1 roku to Astrej (indeks 0)
    return (dayOfYear - 1) % 7;
}

// ---- Formatowanie pełnej daty chryzenickiej ----
export function formatFullChryzenitDate(year, dayOfYear) {
    const { monthName, dayInMonth } = getMonthAndDay(dayOfYear);
    return `${dayInMonth} ${monthName} ${year}`;
}

// ---- Parsowanie pełnej daty chryzenickiej (zwraca { year, dayOfYear }) ----
export function parseFullChryzenitDate(str) {
    const parsed = parseChryzenitDate(str);
    if (!parsed) return null;
    const { day, monthName, year } = parsed;
    let dayOfYear = 0;
    let found = false;
    for (const m of CHRYZENIT.MONTHS) {
        if (m.name === monthName) {
            if (day >= 1 && day <= m.days) {
                dayOfYear += day;
                found = true;
                break;
            }
            return null;
        }
        dayOfYear += m.days;
    }
    if (!found) return null;
    return { year, dayOfYear };
}

// ---- Obliczanie procentu roku ----
export function getYearProgress(dayOfYear) {
    return (dayOfYear / CHRYZENIT.DAYS_IN_YEAR) * 100;
}

// ---- Obliczanie różnicy wieku w latach chryzenickich, dobach, godzinach ----
export function ageDifference(birthDayOfYear, birthYear, currentDayOfYear, currentYear) {
    const totalDaysBirth = (birthYear - 1) * CHRYZENIT.DAYS_IN_YEAR + (birthDayOfYear - 1);
    const totalDaysCurrent = (currentYear - 1) * CHRYZENIT.DAYS_IN_YEAR + (currentDayOfYear - 1);
    const diffDays = totalDaysCurrent - totalDaysBirth;
    if (diffDays < 0) return null;
    const years = Math.floor(diffDays / CHRYZENIT.DAYS_IN_YEAR);
    const days = diffDays;
    const hours = diffDays * 26.0389; // 26h 2m 20s = 26.0389h
    return { years, days, hours };
}

// ---- Przeliczanie wieku chryzenickiego na ziemski ----
export function chryzAgeToEarth(chryzYears) {
    return chryzYears * (CHRYZENIT.EARTH_DAYS_IN_YEAR / 365);
}

// ---- Przeliczanie wieku ziemskiego na chryzenicki ----
export function earthAgeToChryz(earthYears) {
    return earthYears * (365 / CHRYZENIT.EARTH_DAYS_IN_YEAR);
}

// ---- Ciąża: 280 dni ziemskich -> dni chryzenickie ----
export function pregnancyDueDate(conceptionDayOfYear, conceptionYear) {
    const earthDaysPregnancy = 280;
    const chryzDaysPregnancy = earthDaysPregnancy * (CHRYZENIT.DAYS_IN_YEAR / CHRYZENIT.EARTH_DAYS_IN_YEAR);
    const totalDays = (conceptionYear - 1) * CHRYZENIT.DAYS_IN_YEAR + (conceptionDayOfYear - 1) + chryzDaysPregnancy;
    const year = Math.floor(totalDays / CHRYZENIT.DAYS_IN_YEAR) + 1;
    const dayOfYear = (totalDays % CHRYZENIT.DAYS_IN_YEAR) + 1;
    return { year, dayOfYear };
}
