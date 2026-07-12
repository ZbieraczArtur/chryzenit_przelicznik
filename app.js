import * as Calendar from './calendar.js';
import * as Moon from './moon.js';
import * as Timeline from './timeline.js';
import { MONTH_NAMES, formatChryzenitDate, parseChryzenitDate, getStorage, setStorage } from './utils.js';

// ---- Motyw ----
const app = document.getElementById('app');
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');

function setTheme(theme) {
    if (theme === 'dark') {
        app.classList.remove('light-theme');
        app.classList.add('dark-theme');
        themeIcon.textContent = '🌙';
    } else {
        app.classList.remove('dark-theme');
        app.classList.add('light-theme');
        themeIcon.textContent = '☀️';
    }
    setStorage('theme', theme);
}

const savedTheme = getStorage('theme', 'light');
setTheme(savedTheme);

themeToggle.addEventListener('click', () => {
    const isDark = app.classList.contains('dark-theme');
    setTheme(isDark ? 'light' : 'dark');
});

// ---- Nawigacja ----
const navBtns = document.querySelectorAll('.nav-btn');
const tabContents = {
    converter: document.getElementById('tab-converter'),
    calculators: document.getElementById('tab-calculators'),
    calendar: document.getElementById('tab-calendar'),
    moons: document.getElementById('tab-moons'),
    timeline: document.getElementById('tab-timeline'),
    settings: document.getElementById('tab-settings')
};

navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        navBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tab = btn.dataset.tab;
        Object.keys(tabContents).forEach(key => {
            tabContents[key].classList.toggle('active', key === tab);
        });
        // Jeśli oś czasu, przerysuj
        if (tab === 'timeline') {
            renderTimeline();
        }
    });
});

// ---- Konwerter dat ----
document.getElementById('toChryzenitBtn').addEventListener('click', () => {
    const input = document.getElementById('earthDateInput').value.trim();
    const parts = input.split(/[.\/]/);
    if (parts.length !== 3) {
        document.getElementById('converterResult').textContent = '❌ Niepoprawny format. Użyj DD.MM.YYYY';
        return;
    }
    const day = parseInt(parts[0]);
    const month = parseInt(parts[1]);
    const year = parseInt(parts[2]);
    if (isNaN(day) || isNaN(month) || isNaN(year)) {
        document.getElementById('converterResult').textContent = '❌ Niepoprawne liczby.';
        return;
    }
    const result = Calendar.earthToChryzenit(year, month, day);
    const fullDate = Calendar.formatFullChryzenitDate(result.year, result.dayOfYear);
    const { monthName, dayInMonth } = Calendar.getMonthAndDay(result.dayOfYear);
    document.getElementById('converterResult').innerHTML = `
        <strong>Data chryzenicka:</strong> ${fullDate}<br>
        <strong>Dzień roku:</strong> ${result.dayOfYear}/236<br>
        <strong>Tydzień:</strong> ${Math.floor((result.dayOfYear-1)/7)+1} (${Calendar.getWeekday(result.dayOfYear)+1} dzień tygodnia)
    `;
});

document.getElementById('toEarthBtn').addEventListener('click', () => {
    const input = document.getElementById('chryzenitDateInput').value.trim();
    const parsed = Calendar.parseFullChryzenitDate(input);
    if (!parsed) {
        document.getElementById('converterResult').textContent = '❌ Niepoprawny format. Użyj "DD Miesiąc RRRR"';
        return;
    }
    const { year, dayOfYear } = parsed;
    const earth = Calendar.chryzenitToEarth(year, dayOfYear);
    document.getElementById('converterResult').innerHTML = `
        <strong>Data ziemska:</strong> ${earth.day}.${earth.month}.${earth.year}<br>
        <strong>Dzień roku ziemskiego:</strong> ${Math.floor(Calendar.daysSinceEpoch(earth.year, earth.month, earth.day)) + 1}/365
    `;
});

// ---- Kalkulatory ----
// Przełączanie zakładek kalkulatorów
const calcTabBtns = document.querySelectorAll('.calc-tab-btn');
const calcPanels = {
    age: document.getElementById('calc-age'),
    pregnancy: document.getElementById('calc-pregnancy'),
    travel: document.getElementById('calc-travel'),
    generations: document.getElementById('calc-generations'),
    biological: document.getElementById('calc-biological'),
    lifespan: document.getElementById('calc-lifespan'),
    yearPercent: document.getElementById('calc-yearPercent')
};
calcTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        calcTabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const calc = btn.dataset.calc;
        Object.keys(calcPanels).forEach(key => {
            calcPanels[key].classList.toggle('active', key === calc);
        });
    });
});

// 1. Wiek
document.getElementById('calcAgeBtn').addEventListener('click', () => {
    const birth = Calendar.parseFullChryzenitDate(document.getElementById('birthDateInput').value.trim());
    const current = Calendar.parseFullChryzenitDate(document.getElementById('currentDateInput').value.trim());
    if (!birth || !current) {
        document.getElementById('ageResult').textContent = '❌ Niepoprawne daty. Użyj formatu "DD Miesiąc RRRR"';
        return;
    }
    const diff = Calendar.ageDifference(birth.dayOfYear, birth.year, current.dayOfYear, current.year);
    if (!diff) {
        document.getElementById('ageResult').textContent = '❌ Data urodzenia jest późniejsza niż aktualna.';
        return;
    }
    const earthYears = Calendar.chryzAgeToEarth(diff.years + diff.days / Calendar.CHRYZENIT.DAYS_IN_YEAR);
    document.getElementById('ageResult').innerHTML = `
        <strong>Wiek:</strong> ${diff.years} lat<br>
        <strong>Doby:</strong> ${diff.days}<br>
        <strong>Godziny:</strong> ${Math.round(diff.hours)}<br>
        <strong>Wiek ziemski:</strong> ${earthYears.toFixed(2)} lat
    `;
});

// 2. Ciąża
document.getElementById('calcPregnancyBtn').addEventListener('click', () => {
    const conception = Calendar.parseFullChryzenitDate(document.getElementById('conceptionDateInput').value.trim());
    if (!conception) {
        document.getElementById('pregnancyResult').textContent = '❌ Niepoprawna data. Użyj "DD Miesiąc RRRR"';
        return;
    }
    const due = Calendar.pregnancyDueDate(conception.dayOfYear, conception.year);
    const dueDateStr = Calendar.formatFullChryzenitDate(due.year, due.dayOfYear);
    document.getElementById('pregnancyResult').innerHTML = `
        <strong>Przewidywany poród:</strong> ${dueDateStr}<br>
        <strong>Czas trwania:</strong> 280 dni ziemskich = ${(280 * Calendar.CHRYZENIT.DAYS_IN_YEAR / Calendar.CHRYZENIT.EARTH_DAYS_IN_YEAR).toFixed(2)} dób chryzenickich
    `;
});

// 3. Podróże
document.getElementById('calcTravelBtn').addEventListener('click', () => {
    const dist = parseFloat(document.getElementById('travelDistance').value);
    const speed = parseFloat(document.getElementById('travelSpeed').value);
    if (isNaN(dist) || isNaN(speed) || speed <= 0) {
        document.getElementById('travelResult').textContent = '❌ Wprowadź poprawne liczby.';
        return;
    }
    const daysEarth = dist / speed;
    const daysChryz = daysEarth * (Calendar.CHRYZENIT.DAYS_IN_YEAR / Calendar.CHRYZENIT.EARTH_DAYS_IN_YEAR);
    const months = daysChryz / 28; // przybliżenie miesiąca 28-dniowego
    document.getElementById('travelResult').innerHTML = `
        <strong>Czas podróży:</strong><br>
        Dni ziemskie: ${daysEarth.toFixed(2)}<br>
        Doby chryzenickie: ${daysChryz.toFixed(2)}<br>
        Miesiące chryzenickie (≈28 dób): ${months.toFixed(2)}
    `;
});

// 4. Pokolenia
document.getElementById('calcGenerationsBtn').addEventListener('click', () => {
    const parentAge = parseFloat(document.getElementById('genParentAge').value);
    const startYear = parseInt(document.getElementById('genStartYear').value);
    if (isNaN(parentAge) || isNaN(startYear) || parentAge <= 0) {
        document.getElementById('generationsResult').textContent = '❌ Wprowadź poprawne liczby.';
        return;
    }
    const chryzParentAge = Calendar.earthAgeToChryz(parentAge);
    const currentYear = new Date().getFullYear(); // można pobrać z konwersji, ale upraszczamy
    // Zakładamy, że "obecny" rok to 2026 AD, przeliczamy na chryzenicki
    const nowChryz = Calendar.earthToChryzenit(2026, 1, 1).year;
    const yearsPassed = nowChryz - startYear;
    const generations = yearsPassed / chryzParentAge;
    document.getElementById('generationsResult').innerHTML = `
        <strong>Średni wiek pierwszego dziecka:</strong> ${parentAge} lat ziemskich = ${chryzParentAge.toFixed(2)} lat chryzenickich<br>
        <strong>Liczba pokoleń od roku ${startYear}:</strong> ${generations.toFixed(2)}
    `;
});

// 5. Wiek biologiczny
document.getElementById('calcBioBtn').addEventListener('click', () => {
    const chryz = parseFloat(document.getElementById('bioChryzAge').value);
    if (isNaN(chryz) || chryz < 0) {
        document.getElementById('bioResult').textContent = '❌ Wprowadź poprawny wiek.';
        return;
    }
    const earth = Calendar.chryzAgeToEarth(chryz);
    document.getElementById('bioResult').innerHTML = `
        <strong>Wiek chryzenicki:</strong> ${chryz.toFixed(2)} lat<br>
        <strong>Wiek ziemski:</strong> ${earth.toFixed(2)} lat
    `;
});

// 6. Długość życia
document.getElementById('calcLifespanBtn').addEventListener('click', () => {
    const earthYears = parseFloat(document.getElementById('lifeExpectancy').value);
    if (isNaN(earthYears) || earthYears <= 0) {
        document.getElementById('lifespanResult').textContent = '❌ Wprowadź poprawną liczbę.';
        return;
    }
    const chryz = Calendar.earthAgeToChryz(earthYears);
    document.getElementById('lifespanResult').innerHTML = `
        <strong>${earthYears} lat ziemskich = ${chryz.toFixed(2)} lat chryzenickich</strong>
    `;
});

// 7. Procent roku
document.getElementById('calcPercentBtn').addEventListener('click', () => {
    const day = parseInt(document.getElementById('yearDayInput').value);
    if (isNaN(day) || day < 1 || day > 236) {
        document.getElementById('percentResult').textContent = '❌ Dzień roku musi być od 1 do 236.';
        return;
    }
    const percent = Calendar.getYearProgress(day);
    const week = Math.floor((day-1)/7)+1;
    const { monthName, dayInMonth } = Calendar.getMonthAndDay(day);
    document.getElementById('percentResult').innerHTML = `
        <strong>Dzień:</strong> ${day}/236 (${percent.toFixed(2)}% roku)<br>
        <strong>Tydzień:</strong> ${week}<br>
        <strong>Miesiąc:</strong> ${monthName}, dzień ${dayInMonth}<br>
        <strong>Pora roku:</strong> ${Calendar.getMonthAndDay(day).monthIndex < 2 ? 'Zima' : Calendar.getMonthAndDay(day).monthIndex < 4 ? 'Wiosna' : Calendar.getMonthAndDay(day).monthIndex < 6 ? 'Lato' : 'Jesień'}
    `;
});

// ---- Kalendarz roczny ----
document.getElementById('generateCalendarBtn').addEventListener('click', () => {
    const year = parseInt(document.getElementById('calendarYearInput').value);
    if (isNaN(year) || year < 1) {
        document.getElementById('calendarResult').innerHTML = '❌ Wprowadź poprawny rok.';
        return;
    }
    let html = '';
    for (let mi = 0; mi < Calendar.CHRYZENIT.MONTHS.length; mi++) {
        const m = Calendar.CHRYZENIT.MONTHS[mi];
        const days = m.days;
        let daysStr = '';
        for (let d = 1; d <= days; d++) {
            daysStr += `${d} `;
        }
        html += `<div class="month-box"><strong>${m.name}</strong><div class="day-list">${daysStr}</div></div>`;
    }
    document.getElementById('calendarResult').innerHTML = html;
});

// Druk, PDF, PNG – uproszczone
document.getElementById('printCalendarBtn').addEventListener('click', () => {
    window.print();
});
document.getElementById('exportPdfCalendarBtn').addEventListener('click', () => {
    alert('Funkcja eksportu PDF wymaga biblioteki zewnętrznej. W wersji demonstracyjnej – wydrukuj do PDF przez przeglądarkę.');
});
document.getElementById('exportPngCalendarBtn').addEventListener('click', () => {
    alert('Funkcja eksportu PNG wymaga biblioteki zewnętrznej. W wersji demonstracyjnej – użyj zrzutu ekranu.');
});

// ---- Święta ruchome ----
document.getElementById('generateHolidayBtn').addEventListener('click', () => {
    const year = parseInt(document.getElementById('holidayYearInput').value);
    if (isNaN(year) || year < 1) {
        document.getElementById('holidayResult').textContent = '❌ Wprowadź poprawny rok.';
        return;
    }
    // Przykład: pierwsza pełnia Akrolonu po rozpoczęciu Kwitnika (dzień 85)
    let day = 85;
    let found = false;
    for (let d = 85; d <= 236; d++) {
        const phase = Moon.getMoonPhase(d, 'Akrolon');
        if (phase && phase.name === 'pełnia') {
            day = d;
            found = true;
            break;
        }
    }
    if (!found) {
        document.getElementById('holidayResult').textContent = 'Nie znaleziono święta w tym roku.';
        return;
    }
    const dateStr = Calendar.formatFullChryzenitDate(year, day);
    document.getElementById('holidayResult').innerHTML = `
        <strong>Święto (pierwsza pełnia Akrolonu po Kwitniku):</strong> ${dateStr}
    `;
});

// ---- Księżyce ----
document.getElementById('moonPhaseBtn').addEventListener('click', () => {
    const parsed = Calendar.parseFullChryzenitDate(document.getElementById('moonDateInput').value.trim());
    if (!parsed) {
        document.getElementById('moonResult').textContent = '❌ Niepoprawna data.';
        return;
    }
    const { year, dayOfYear } = parsed;
    const akr = Moon.getMoonPhase(dayOfYear, 'Akrolon');
    const kio = Moon.getMoonPhase(dayOfYear, 'Kio');
    document.getElementById('moonResult').innerHTML = `
        <strong>Akrolon:</strong> ${akr.emoji} ${akr.name} (pozycja ${akr.position.toFixed(1)}/${akr.cycle})<br>
        <strong>Kio:</strong> ${kio.emoji} ${kio.name} (pozycja ${kio.position.toFixed(1)}/${kio.cycle})
    `;
});

// Wyszukiwarka podwójnych pełni
document.getElementById('findDoubleFullBtn').addEventListener('click', () => {
    const start = parseInt(document.getElementById('doubleFullStart').value);
    const end = parseInt(document.getElementById('doubleFullEnd').value);
    if (isNaN(start) || isNaN(end) || start > end) {
        document.getElementById('doubleFullResult').textContent = '❌ Wprowadź poprawny zakres lat.';
        return;
    }
    const results = Moon.findDoubleFulls(start, end);
    if (results.length === 0) {
        document.getElementById('doubleFullResult').textContent = 'Brak podwójnych pełni w podanym zakresie.';
        return;
    }
    let html = `<strong>Znaleziono ${results.length} podwójnych pełni:</strong><br>`;
    results.forEach(r => {
        const dateStr = Calendar.formatFullChryzenitDate(r.year, r.dayOfYear);
        html += `${dateStr}<br>`;
    });
    document.getElementById('doubleFullResult').innerHTML = html;
});

// Najbliższa podwójna pełnia
document.getElementById('nearestDoubleBtn').addEventListener('click', () => {
    const parsed = Calendar.parseFullChryzenitDate(document.getElementById('nearestDoubleStart').value.trim());
    if (!parsed) {
        document.getElementById('nearestDoubleResult').textContent = '❌ Niepoprawna data.';
        return;
    }
    const { year, dayOfYear } = parsed;
    const next = Moon.findNextDoubleFull(year, dayOfYear);
    if (!next) {
        document.getElementById('nearestDoubleResult').textContent = 'Nie znaleziono najbliższej podwójnej pełni.';
        return;
    }
    const dateStr = Calendar.formatFullChryzenitDate(next.year, next.dayOfYear);
    document.getElementById('nearestDoubleResult').innerHTML = `
        <strong>Najbliższa podwójna pełnia:</strong> ${dateStr}
    `;
});

// ---- Oś czasu ----
function renderTimeline() {
    const events = Timeline.getEvents();
    const canvas = document.getElementById('timelineCanvas');
    Timeline.drawTimeline(canvas, events);

    const list = document.getElementById('eventList');
    list.innerHTML = '';
    if (events.length === 0) {
        list.innerHTML = '<p>Brak wydarzeń.</p>';
        return;
    }
    events.forEach((ev, idx) => {
        const div = document.createElement('div');
        div.className = 'event-item';
        div.innerHTML = `
            <span class="year">${ev.year}</span>
            <span class="desc">${ev.description}</span>
            <button class="delete-btn" data-index="${idx}">✕</button>
        `;
        list.appendChild(div);
    });
    list.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = parseInt(btn.dataset.index);
            Timeline.deleteEvent(idx);
            renderTimeline();
        });
    });
}

document.getElementById('addEventBtn').addEventListener('click', () => {
    const year = parseInt(document.getElementById('eventYear').value);
    const desc = document.getElementById('eventDesc').value.trim();
    if (isNaN(year) || !desc) {
        alert('Wprowadź rok i opis.');
        return;
    }
    Timeline.addEvent(year, desc);
    document.getElementById('eventYear').value = '';
    document.getElementById('eventDesc').value = '';
    renderTimeline();
});

document.getElementById('clearEventsBtn').addEventListener('click', () => {
    if (confirm('Usunąć wszystkie wydarzenia?')) {
        Timeline.clearEvents();
        renderTimeline();
    }
});

// ---- Ustawienia ----
document.getElementById('saveSettingsBtn').addEventListener('click', () => {
    const offset = parseFloat(document.getElementById('epochOffset').value);
    if (isNaN(offset)) {
        alert('Wprowadź poprawną liczbę.');
        return;
    }
    Calendar.setEpochOffset(offset);
    alert('Ustawienia zapisane.');
});

// Inicjalizacja – załaduj offset
document.getElementById('epochOffset').value = Calendar.getEpochOffset();

// Render timeline na starcie (jeśli zakładka aktywna)
renderTimeline();

// Obsługa klawiatury
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.activeElement?.blur();
    }
});
