// Współczynnik konwersji: 1 rok ziemski = 1.425798676 roku chryzenickiego
const CONVERSION_FACTOR = 365 / 256.05;

// Elementy DOM
const app = document.getElementById('app');
const themeToggle = document.getElementById('themeToggle');
const sunIcon = document.getElementById('sunIcon');
const moonIcon = document.getElementById('moonIcon');
const earthYearsInput = document.getElementById('earthYears');
const chrizenitYearsInput = document.getElementById('chrizenitYears');
const swapButton = document.getElementById('swapButton');
const clearButton = document.getElementById('clearButton');
const infoToggle = document.getElementById('infoToggle');
const infoPanel = document.getElementById('infoPanel');

// Stan aplikacji
let isDarkTheme = false;

// Inicjalizacja
function init() {
    // Sprawdź preferencje użytkownika
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        toggleTheme();
    }

    // Event listeners
    themeToggle.addEventListener('click', toggleTheme);
    earthYearsInput.addEventListener('input', handleEarthInput);
    chrizenitYearsInput.addEventListener('input', handleChrizenitInput);
    swapButton.addEventListener('click', swapValues);
    clearButton.addEventListener('click', clearAll);
    infoToggle.addEventListener('click', toggleInfo);
}

// Przełączanie motywu
function toggleTheme() {
    isDarkTheme = !isDarkTheme;
    
    if (isDarkTheme) {
        app.classList.remove('light-theme');
        app.classList.add('dark-theme');
        sunIcon.classList.add('hidden');
        moonIcon.classList.remove('hidden');
        localStorage.setItem('theme', 'dark');
    } else {
        app.classList.remove('dark-theme');
        app.classList.add('light-theme');
        sunIcon.classList.remove('hidden');
        moonIcon.classList.add('hidden');
        localStorage.setItem('theme', 'light');
    }
}

// Obsługa pola lat ziemskich
function handleEarthInput(e) {
    const value = e.target.value;
    
    if (value === '' || value === '-') {
        chrizenitYearsInput.value = '';
        return;
    }
    
    const earthYears = parseFloat(value);
    
    if (!isNaN(earthYears)) {
        const chrizenitYears = earthYears * CONVERSION_FACTOR;
        chrizenitYearsInput.value = chrizenitYears.toFixed(4);
    }
}

// Obsługa pola lat chryzenickich
function handleChrizenitInput(e) {
    const value = e.target.value;
    
    if (value === '' || value === '-') {
        earthYearsInput.value = '';
        return;
    }
    
    const chrizenitYears = parseFloat(value);
    
    if (!isNaN(chrizenitYears)) {
        const earthYears = chrizenitYears / CONVERSION_FACTOR;
        earthYearsInput.value = earthYears.toFixed(4);
    }
}

// Zamiana wartości
function swapValues() {
    const tempEarth = earthYearsInput.value;
    const tempChrizenit = chrizenitYearsInput.value;
    
    earthYearsInput.value = tempChrizenit;
    chrizenitYearsInput.value = tempEarth;
    
    // Dodaj animację
    swapButton.style.transform = 'rotate(180deg) scale(1.1)';
    setTimeout(() => {
        swapButton.style.transform = '';
    }, 300);
}

// Czyszczenie pól
function clearAll() {
    earthYearsInput.value = '';
    chrizenitYearsInput.value = '';
    earthYearsInput.focus();
}

// Przełączanie panelu informacyjnego
function toggleInfo() {
    infoPanel.classList.toggle('hidden');
    
    // Płynne przewijanie do panelu informacyjnego
    if (!infoPanel.classList.contains('hidden')) {
        setTimeout(() => {
            infoPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    }
}

// Obsługa klawiatury
document.addEventListener('keydown', (e) => {
    // Enter - zamień wartości
    if (e.key === 'Enter' && (document.activeElement === earthYearsInput || document.activeElement === chrizenitYearsInput)) {
        swapValues();
    }
    
    // Escape - wyczyść pola
    if (e.key === 'Escape') {
        clearAll();
    }
    
    // Ctrl/Cmd + I - pokaż/ukryj informacje
    if ((e.ctrlKey || e.metaKey) && e.key === 'i') {
        e.preventDefault();
        toggleInfo();
    }
});

// Uruchomienie aplikacji
init();
