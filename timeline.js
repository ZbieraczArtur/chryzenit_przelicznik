import { getStorage, setStorage } from './utils.js';

// Zarządzanie wydarzeniami
let events = getStorage('timelineEvents', []);

export function getEvents() {
    return events;
}

export function addEvent(year, description) {
    if (!description.trim()) return false;
    events.push({ year: parseInt(year), description: description.trim() });
    events.sort((a, b) => a.year - b.year);
    setStorage('timelineEvents', events);
    return true;
}

export function deleteEvent(index) {
    if (index >= 0 && index < events.length) {
        events.splice(index, 1);
        setStorage('timelineEvents', events);
        return true;
    }
    return false;
}

export function clearEvents() {
    events = [];
    setStorage('timelineEvents', events);
}

// Rysowanie osi czasu na canvas
export function drawTimeline(canvas, events) {
    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(rect.width - 20, 600);
    const height = 200;
    canvas.width = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);

    if (events.length === 0) {
        ctx.fillStyle = '#94a3b8';
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Brak wydarzeń. Dodaj pierwsze!', width/2, height/2);
        return;
    }

    const minYear = events[0].year;
    const maxYear = events[events.length - 1].year;
    const range = maxYear - minYear || 1;
    const margin = 40;
    const yBase = height - 40;

    // Oś
    ctx.beginPath();
    ctx.moveTo(margin, yBase);
    ctx.lineTo(width - margin, yBase);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Znaczniki i opisy
    events.forEach((ev, idx) => {
        const x = margin + ((ev.year - minYear) / range) * (width - 2 * margin);
        // Linia pionowa
        ctx.beginPath();
        ctx.moveTo(x, yBase);
        ctx.lineTo(x, yBase - 10);
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Kropka
        ctx.beginPath();
        ctx.arc(x, yBase - 10, 5, 0, 2 * Math.PI);
        ctx.fillStyle = '#3b82f6';
        ctx.fill();

        // Rok
        ctx.fillStyle = '#1e293b';
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(ev.year, x, yBase + 18);

        // Opis – umieszczamy nad osią
        ctx.fillStyle = '#0f172a';
        ctx.font = '12px sans-serif';
        const desc = ev.description.length > 20 ? ev.description.slice(0, 18) + '…' : ev.description;
        ctx.fillText(desc, x, yBase - 20);
    });
}
