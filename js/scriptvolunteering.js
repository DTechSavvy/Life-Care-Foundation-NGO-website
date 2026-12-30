document.addEventListener('DOMContentLoaded', function () {
    // Mobile Navigation Toggle
    const burgerBtn = document.getElementById('burgerBtn');
    const navLinks = document.getElementById('navLinks');
    if (burgerBtn && navLinks) {
        burgerBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
    }

    function validateEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function validatePhone(phone) {
        return /^\+?[\d\s-]{10,}$/.test(phone);
    }

    function showError(input, message) {
        const formGroup = input.closest('.form-group');
        if (!formGroup) return;
        if (!formGroup.querySelector('.error-message')) {
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.style.color = '#d43c18';
            errorDiv.style.fontSize = '0.8rem';
            errorDiv.style.marginTop = '4px';
            errorDiv.textContent = message;
            formGroup.appendChild(errorDiv);
        }
        input.style.borderColor = '#d43c18';
    }

    function clearError(input) {
        const formGroup = input.closest('.form-group');
        if (!formGroup) return;
        const err = formGroup.querySelector('.error-message');
        if (err) err.remove();
        input.style.borderColor = '';
    }

    // Countdown Timers
    function updateCountdown() {
        document.querySelectorAll('.event-card').forEach(card => {
            const dateEl = card.querySelector('.event-date');
            if (!dateEl) return;
            const cleanText = dateEl.textContent.replace(/[^\x00-\x7F]/g, '').trim();
            const parts = cleanText.split('|').map(s => s.trim());
            if (parts.length < 2) return;

            const eventDate = new Date(`${parts[0]} ${parts[1]}`);
            const diff = eventDate - new Date();
            const numbers = card.querySelectorAll('.countdown-timer .number');
            if (numbers.length !== 4) return;

            if (isNaN(diff) || diff <= 0) {
                numbers.forEach(n => (n.textContent = '00'));
                return;
            }

            const d = Math.floor(diff / (1000 * 60 * 60 * 24));
            const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const s = Math.floor((diff % (1000 * 60)) / 1000);

            numbers[0].textContent = String(d).padStart(2, '0');
            numbers[1].textContent = String(h).padStart(2, '0');
            numbers[2].textContent = String(m).padStart(2, '0');
            numbers[3].textContent = String(s).padStart(2, '0');
        });
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    // Registration Modal Controls
    const modal = document.getElementById('registrationModal');
    const closeModalBtn = document.querySelector('.close-modal');
    const modalEventTitle = document.getElementById('modalEventTitle');
    const modalEventDate = document.getElementById('modalEventDate');
    const registrationForm = document.getElementById('registrationForm');
    const regSuccessBox = document.getElementById('regSuccessBox');
    const regSuccessMsg = document.getElementById('regSuccessMsg');

    window.openRegistrationModal = function (eventTitle, eventDate, defaultInterest = '') {
        modalEventTitle.textContent = eventTitle;
        modalEventDate.textContent = `Schedule: ${eventDate}`;
        registrationForm.style.display = 'flex';
        regSuccessBox.style.display = 'none';
        registrationForm.reset();

        if (defaultInterest && registrationForm.interests) {
            Array.from(registrationForm.interests.options).forEach(opt => {
                opt.selected = opt.value === defaultInterest;
            });
        }

        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    };

    window.closeRegModal = function () {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    };

    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', window.closeRegModal);
    }

    window.addEventListener('click', (e) => {
        if (e.target === modal) window.closeRegModal();
    });

    if (registrationForm) {
        const regInputs = registrationForm.querySelectorAll('input, textarea, select');
        regInputs.forEach(input => input.addEventListener('input', () => clearError(input)));

        registrationForm.addEventListener('submit', async function (e) {
            e.preventDefault();
            regInputs.forEach(input => clearError(input));
            let isValid = true;

            const fullName = registrationForm.fullName.value.trim();
            const email = registrationForm.email.value.trim();
            const phone = registrationForm.phone.value.trim();
            const age = parseInt(registrationForm.age.value, 10);
            const availability = parseInt(registrationForm.availability.value, 10);
            const interests = Array.from(registrationForm.interests.selectedOptions).map(o => o.value);

            if (fullName.length < 2) {
                showError(registrationForm.fullName, 'Please enter your full name');
                isValid = false;
            }
            if (!validateEmail(email)) {
                showError(registrationForm.email, 'Please enter a valid email address');
                isValid = false;
            }
            if (!validatePhone(phone)) {
                showError(registrationForm.phone, 'Please enter a valid phone number (10+ digits)');
                isValid = false;
            }
            if (isNaN(age) || age < 18 || age > 100) {
                showError(registrationForm.age, 'Age must be between 18 and 100');
                isValid = false;
            }
            if (isNaN(availability) || availability < 1 || availability > 40) {
                showError(registrationForm.availability, 'Hours must be between 1 and 40');
                isValid = false;
            }
            if (interests.length === 0) {
                showError(registrationForm.interests, 'Select at least one area of interest');
                isValid = false;
            }
            if (!registrationForm.terms.checked) {
                showError(registrationForm.terms, 'Please accept the volunteer terms');
                isValid = false;
            }

            if (!isValid) return;

            const payload = {
                eventTitle: modalEventTitle.textContent,
                eventDate: modalEventDate.textContent.replace('Schedule: ', ''),
                fullName,
                email,
                phone,
                age,
                experience: registrationForm.experience.value.trim(),
                availability,
                interests,
                submittedAt: new Date().toISOString()
            };

            try {
                const stored = JSON.parse(localStorage.getItem('volunteerRegistrations') || '[]');
                stored.push(payload);
                localStorage.setItem('volunteerRegistrations', JSON.stringify(stored));
            } catch (_) {}

            try {
                await fetch('process_registration.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            } catch (_) {
                // Static hosting fallback: registration already recorded locally
            }

            registrationForm.style.display = 'none';
            regSuccessMsg.textContent = `Thank you, ${fullName}! Your registration for "${payload.eventTitle}" has been recorded. Our coordinator will contact ${email} shortly.`;
            regSuccessBox.style.display = 'block';
        });
    }

    // Volunteer Desk Contact Form
    const contactForm = document.querySelector('.contact-form');
    if (contactForm) {
        const inputs = contactForm.querySelectorAll('input, textarea');
        inputs.forEach(input => input.addEventListener('input', () => clearError(input)));

        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();
            inputs.forEach(input => clearError(input));
            let isValid = true;

            const name = contactForm.name.value.trim();
            const email = contactForm.email.value.trim();
            const subject = contactForm.subject.value.trim();
            const message = contactForm.message.value.trim();

            if (name.length < 2) { showError(contactForm.name, 'Enter your name'); isValid = false; }
            if (!validateEmail(email)) { showError(contactForm.email, 'Enter a valid email'); isValid = false; }
            if (subject.length < 3) { showError(contactForm.subject, 'Enter a subject'); isValid = false; }
            if (message.length < 10) { showError(contactForm.message, 'Message must be at least 10 characters'); isValid = false; }

            if (!isValid) return;

            const messages = JSON.parse(localStorage.getItem('contactMessages') || '[]');
            messages.push({ name, email, subject, message, timestamp: new Date().toISOString() });
            localStorage.setItem('contactMessages', JSON.stringify(messages));

            alert('Thank you for your volunteer inquiry! Our coordinator will respond shortly.');
            contactForm.reset();
        });
    }
});
