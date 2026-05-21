// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

// Mobile menu toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

hamburger.addEventListener('click', () => {
    navMenu.classList.toggle('active');
});

// Close mobile menu when clicking on a link
navMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
    });
});

// Hero animations
gsap.from('.hero-title', {
    duration: 1,
    y: 100,
    opacity: 0,
    ease: 'power3.out'
});

gsap.from('.hero-subtitle', {
    duration: 1,
    y: 100,
    opacity: 0,
    delay: 0.2,
    ease: 'power3.out'
});

gsap.from('.cta-button', {
    duration: 1,
    y: 100,
    opacity: 0,
    delay: 0.4,
    ease: 'power3.out'
});

gsap.from('.barber-illustration', {
    duration: 1.2,
    x: 100,
    opacity: 0,
    delay: 0.3,
    ease: 'power3.out'
});

// Floating animation for illustration
gsap.to('.barber-illustration', {
    y: 20,
    duration: 3,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
});

// CTA button scroll animation
const ctaButton = document.querySelector('.cta-button');
ctaButton.addEventListener('click', () => {
    gsap.to(window, {
        duration: 1,
        scrollTo: '#booking',
        ease: 'power2.inOut'
    });
});

// Service cards scroll animation
gsap.utils.toArray('.service-card').forEach((card, i) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 80%',
            end: 'top 50%',
            scrub: 1,
            markers: false
        },
        y: 100,
        opacity: 0
    });
});

// Booking form section animation
gsap.from('.booking-form-wrapper', {
    scrollTrigger: {
        trigger: '.booking',
        start: 'top 60%',
        end: 'top 30%',
        scrub: 1,
        markers: false
    },
    x: -100,
    opacity: 0
});

gsap.from('.booking-info', {
    scrollTrigger: {
        trigger: '.booking',
        start: 'top 60%',
        end: 'top 30%',
        scrub: 1,
        markers: false
    },
    x: 100,
    opacity: 0
});

// Time slots generation
const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '13:00', '13:30', '14:00', '14:30', '15:00',
    '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00'
];

const slotsContainer = document.getElementById('timeSlots');
let selectedTime = null;

function generateTimeSlots() {
    slotsContainer.innerHTML = '';
    const selectedDate = document.getElementById('date').value;
    
    timeSlots.forEach(time => {
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = 'time-slot';
        slot.textContent = time;
        
        // Simple logic: mark morning slots as unavailable if date is not in future
        const hour = parseInt(time.split(':')[0]);
        if (selectedDate && new Date(selectedDate) < new Date() && hour < 12) {
            slot.classList.add('unavailable');
            slot.disabled = true;
        }
        
        slot.addEventListener('click', (e) => {
            e.preventDefault();
            if (!slot.classList.contains('unavailable')) {
                document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
                slot.classList.add('selected');
                selectedTime = time;
            }
        });
        
        slotsContainer.appendChild(slot);
        
        // Animate time slots
        gsap.from(slot, {
            duration: 0.3,
            opacity: 0,
            scale: 0.8,
            delay: timeSlots.indexOf(time) * 0.02,
            ease: 'back.out'
        });
    });
}

// Generate initial time slots
generateDatepicker();

function generateDatepicker() {
    const dateInput = document.getElementById('date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    
    dateInput.addEventListener('change', generateTimeSlots);
    generateTimeSlots();
}

// Form submission
const bookingForm = document.getElementById('bookingForm');
bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    const service = document.getElementById('service').value;
    const date = document.getElementById('date').value;
    const reminders = document.getElementById('reminders').checked;
    
    // Validation
    if (!selectedTime) {
        showToast('Please select a time slot', 'error');
        return;
    }
    
    if (!name || !email || !phone || !service || !date) {
        showToast('Please fill in all fields', 'error');
        return;
    }
    
    // Email validation
    if (!isValidEmail(email)) {
        showToast('Please enter a valid email address', 'error');
        return;
    }
    
    // Create booking object
    const booking = {
        id: generateBookingId(),
        name,
        email,
        phone,
        service,
        date,
        time: selectedTime,
        reminders,
        createdAt: new Date().toISOString()
    };
    
    // Save booking to localStorage
    saveBooking(booking);
    
    // Show confirmation modal
    showConfirmationModal(booking);
    
    // Reset form
    bookingForm.reset();
    selectedTime = null;
    document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
    
    // Simulate email sending
    if (reminders) {
        simulateSendReminder(booking);
    }
});

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function generateBookingId() {
    return 'BOOK-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

function saveBooking(booking) {
    let bookings = JSON.parse(localStorage.getItem('barbershopBookings')) || [];
    bookings.push(booking);
    localStorage.setItem('barbershopBookings', JSON.stringify(bookings));
}

function showConfirmationModal(booking) {
    const modal = document.getElementById('confirmationModal');
    const serviceNames = {
        'classic': 'Classic Haircut - $25',
        'fade': 'Fade & Lineup - $30',
        'beard': 'Beard Grooming - $15',
        'color': 'Hair Coloring - $45'
    };
    
    document.getElementById('confirmName').textContent = booking.name;
    document.getElementById('confirmService').textContent = serviceNames[booking.service];
    document.getElementById('confirmDate').textContent = new Date(booking.date).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    document.getElementById('confirmTime').textContent = booking.time;
    document.getElementById('confirmEmail').textContent = booking.email;
    
    const reminderMsg = document.getElementById('reminderMessage');
    if (booking.reminders) {
        reminderMsg.textContent = '✓ Reminder emails will be sent 24 hours and 1 hour before your appointment';
        reminderMsg.style.display = 'block';
    } else {
        reminderMsg.style.display = 'none';
    }
    
    modal.classList.add('show');
    
    // Animate modal
    gsap.from('.modal-content', {
        duration: 0.3,
        y: 50,
        opacity: 0,
        ease: 'back.out'
    });
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function simulateSendReminder(booking) {
    console.log('📧 Reminder System Activated');
    console.log(`Booking ID: ${booking.id}`);
    console.log(`Email: ${booking.email}`);
    console.log(`Service: ${booking.service}`);
    console.log(`Date: ${booking.date}`);
    console.log(`Time: ${booking.time}`);
    console.log('---');
    console.log('📤 Reminder 1: Will be sent 24 hours before appointment');
    console.log('📤 Reminder 2: Will be sent 1 hour before appointment');
    
    // In a real app, this would be handled by a backend service
    // For demo purposes, we'll set up simulated reminders
    const reminderTimes = [
        { hours: 24, label: '24 hours before' },
        { hours: 1, label: '1 hour before' }
    ];
    
    reminderTimes.forEach(reminder => {
        const timeoutMs = reminder.hours * 60 * 60 * 1000;
        console.log(`⏰ Reminder will be sent ${reminder.label} at: ${new Date(Date.now() + timeoutMs).toLocaleString()}`);
    });
}

// Modal controls
const modal = document.getElementById('confirmationModal');
const closeButtons = document.querySelectorAll('.close-modal');

closeButtons.forEach(button => {
    button.addEventListener('click', () => {
        modal.classList.remove('show');
    });
});

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('show');
    }
});

document.getElementById('viewCalendar').addEventListener('click', () => {
    showToast('Calendar integration coming soon!', 'success');
    modal.classList.remove('show');
});

// Scroll animations for info cards
gsap.utils.toArray('.info-card').forEach((card, i) => {
    gsap.from(card, {
        scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            end: 'top 60%',
            scrub: 1,
            markers: false
        },
        y: 50,
        opacity: 0
    });
});

// Navbar animation on scroll
let lastScrollTop = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    let scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    
    if (scrollTop > 100) {
        navbar.style.background = 'rgba(26, 26, 26, 0.98)';
    } else {
        navbar.style.background = 'rgba(26, 26, 26, 0.95)';
    }
    
    lastScrollTop = scrollTop <= 0 ? 0 : scrollTop;
});

// Smooth scroll for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && document.querySelector(href)) {
            e.preventDefault();
            gsap.to(window, {
                duration: 0.8,
                scrollTo: href,
                ease: 'power2.inOut'
            });
        }
    });
});

console.log('%cBarberPro Booking System', 'color: #d4af37; font-size: 20px; font-weight: bold;');
console.log('%cPremium barbershop booking with appointment reminders', 'color: #666; font-size: 14px;');
console.log('%cAll bookings are saved locally. In production, integrate with your backend service.', 'color: #999; font-size: 12px;');