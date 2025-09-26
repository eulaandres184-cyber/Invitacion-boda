import { saveRSVP } from './firebase.js';
// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Section loader: map section ids to HTML files under pages/
const sectionToFileMap = {
    inicio: 'pages/inicio.html',
    historia: 'pages/historia.html',
    detalles: 'pages/detalles.html',
    galeria: 'pages/galeria.html',
    rsvp: 'pages/rsvp.html',
};

async function loadSections() {
    const sectionIds = Object.keys(sectionToFileMap);
    await Promise.all(sectionIds.map(async (sectionId) => {
        const section = document.getElementById(sectionId);
        if (!section) return;
        const container = section.querySelector('.section-content') || section;
        const url = sectionToFileMap[sectionId];
        try {
            const response = await fetch(url, { cache: 'no-cache' });
            if (!response.ok) throw new Error(`Error ${response.status}`);
            const html = await response.text();
            container.innerHTML = html;
        } catch (err) {
            container.innerHTML = `<div class="text-red-600">No se pudo cargar ${url}</div>`;
        }
    }));
}

// Ensure includes are loaded before countdown starts updating rendered values
document.addEventListener('DOMContentLoaded', async () => {
    await loadSections();
    bindDynamicEventHandlers();
    updateCountdown();
});

// Countdown timer
function updateCountdown() {
    const weddingDate = new Date('2026-02-21T20:00:00').getTime();
    const now = new Date().getTime();
    const distance = weddingDate - now;

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));

    const daysEl = document.getElementById('days');
    const hoursEl = document.getElementById('hours');
    const minutesEl = document.getElementById('minutes');
    if (daysEl) daysEl.textContent = days > 0 ? String(days) : '0';
    if (hoursEl) hoursEl.textContent = hours > 0 ? String(hours) : '0';
    if (minutesEl) minutesEl.textContent = minutes > 0 ? String(minutes) : '0';

    if (distance < 0) {
        const countdown = document.getElementById('countdown');
        if (countdown) countdown.innerHTML = '<div class="text-2xl font-bold text-green-600">¡Ya es el gran día!</div>';
    }
}

// Update countdown every minute (start after includes load)
setInterval(updateCountdown, 60000);

// Map function
function openMap(location) {
    if (location === 'ceremony') {
        window.open('https://maps.google.com/?q=Jardín+de+los+Sueños+Av+Reforma+123+CDMX', '_blank');
    } else if (location === 'reception') {
        window.open('https://maps.google.com/?q=Salón+Elegancia+Calle+Flores+456+CDMX', '_blank');
    }
}
window.openMap = openMap;

// Bind handlers that require included content to be present
function bindDynamicEventHandlers() {
    const rsvpForm = document.getElementById('rsvpForm');
    if (rsvpForm && !rsvpForm.dataset.bound) {
        rsvpForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const form = e.target;
            const formData = new FormData(form);
            // Extra client-side validation
            const email = (formData.get('email') || '').toString().trim();
            const name = (formData.get('name') || '').toString().trim();
            const attendance = formData.get('attendance');
            const guests = Number(formData.get('guests') || 0);
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            // Clear old errors
            const errorName = document.getElementById('rsvpErrorName');
            const errorEmail = document.getElementById('rsvpErrorEmail');
            const errorAttendance = document.getElementById('rsvpErrorAttendance');
            const errorGuests = document.getElementById('rsvpErrorGuests');
            const errorGeneral = document.getElementById('rsvpErrorGeneral');
            if (errorName) errorName.textContent = '';
            if (errorEmail) errorEmail.textContent = '';
            if (errorAttendance) errorAttendance.textContent = '';
            if (errorGuests) errorGuests.textContent = '';
            if (errorGeneral) errorGeneral.classList.add('hidden'), errorGeneral.textContent = '';

            let hasError = false;
            if (!name || name.length < 2) {
                if (errorName) errorName.textContent = 'Por favor ingresa un nombre válido (mínimo 2 caracteres).';
                hasError = true;
            }
            if (!emailRegex.test(email)) {
                if (errorEmail) errorEmail.textContent = 'Por favor ingresa un email válido.';
                hasError = true;
            }
            if (!attendance) {
                if (errorAttendance) errorAttendance.textContent = 'Selecciona si asistirás.';
                hasError = true;
            }
            if (Number.isNaN(guests) || guests < 0 || guests > 3) {
                if (errorGuests) errorGuests.textContent = 'Número de acompañantes inválido (0-3).';
                hasError = true;
            }
            if (hasError) return;
            const rsvp = {
                name,
                email,
                attendance: attendance || '',
                guests,
                diet: formData.get('diet') || '',
                message: formData.get('message') || '',
            };
            try {
                await saveRSVP(rsvp);
            } catch (err) {
                console.error('Error guardando RSVP:', err);
                const errorGeneral = document.getElementById('rsvpErrorGeneral');
                if (errorGeneral) {
                    errorGeneral.textContent = 'Ocurrió un error al guardar tu confirmación. Intenta nuevamente.';
                    errorGeneral.classList.remove('hidden');
                }
                return;
            }
            const successDiv = document.createElement('div');
            successDiv.className = 'bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4';
            successDiv.innerHTML = `
                <strong>¡Gracias!</strong> Tu confirmación ha sido enviada. Te contactaremos pronto con más detalles.
                <br><small>Nota: Este es un sitio de demostración. En un sitio real, esta información se enviaría por email.</small>
            `;
            form.parentNode.insertBefore(successDiv, form);
            form.reset();
            setTimeout(() => { successDiv.remove(); }, 5000);
        });
        rsvpForm.dataset.bound = 'true';
    }
}

// Add scroll effect to navigation
window.addEventListener('scroll', function() {
    const nav = document.querySelector('nav');
    if (!nav) return;
    if (window.scrollY > 100) {
        nav.classList.add('bg-white/95');
        nav.classList.remove('bg-white/90');
    } else {
        nav.classList.add('bg-white/90');
        nav.classList.remove('bg-white/95');
    }
});


