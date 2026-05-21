// ============================================
// BARBERSHOP BOOKING SYSTEM
// Automated reminders & notifications
// ============================================

// ============================================
// GLOBAL STATE
// ============================================
const bookingState = {
    selectedTime: null,
    selectedDate: null,
    currentBooking: null,
};

const barberSchedule = {
    marcus: [],
    james: [],
    alex: [],
};

const serviceData = {
    classic: { name: 'Classic Haircut', price: 35, duration: 30 },
    fade: { name: 'Fade & Lineup', price: 45, duration: 40 },
    beard: { name: 'Beard Grooming', price: 25, duration: 20 },
    premium: { name: 'Premium Package', price: 85, duration: 60 },
    coloring: { name: 'Hair Coloring', price: 65, duration: 45 },
    vip: { name: 'VIP Treatment', price: 150, duration: 90 },
};

const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '13:00', '13:30', '14:00', '14:30', '15:00',
    '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00'
];

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    initializeDatePicker();
    initializeFormValidation();
    initializeBookingForm();
    generateAvailableSlots();
});

// ============================================
// NAVIGATION
// ============================================
function initializeNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when clicking a link
    document.querySelectorAll('.nav-menu a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.navbar')) {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        }
    });
}

// ============================================
// SCROLL UTILITY
// ============================================
function scrollToSection(selector) {
    const element = document.querySelector(selector);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

// ============================================
// DATE PICKER INITIALIZATION
// ============================================
function initializeDatePicker() {
    const dateInput = document.getElementById('bookingDate');
    
    // Set minimum date to today
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    dateInput.min = `${yyyy}-${mm}-${dd}`;

    // Set maximum date to 30 days from today
    const maxDate = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    const maxYyyy = maxDate.getFullYear();
    const maxMm = String(maxDate.getMonth() + 1).padStart(2, '0');
    const maxDd = String(maxDate.getDate()).padStart(2, '0');
    dateInput.max = `${maxYyyy}-${maxMm}-${maxDd}`;

    dateInput.addEventListener('change', generateTimeSlots);
}

// ============================================
// TIME SLOTS GENERATION
// ============================================
function generateTimeSlots() {
    const container = document.getElementById('timeSlotsContainer');
    const dateInput = document.getElementById('bookingDate').value;
    
    if (!dateInput) {
        container.innerHTML = '<p class="placeholder-text">Please select a date first</p>';
        bookingState.selectedTime = null;
        return;
    }

    const selectedDate = new Date(dateInput);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if selected date is today
    const isToday = selectedDate.toDateString() === today.toDateString();

    // Get current time for today
    const currentHour = new Date().getHours();
    const currentMinutes = new Date().getMinutes();

    container.innerHTML = '';
    bookingState.selectedTime = null;
    bookingState.selectedDate = dateInput;

    timeSlots.forEach(time => {
        const [hour, minutes] = time.split(':').map(Number);
        
        // Disable past times for today
        let isUnavailable = false;
        if (isToday && (hour < currentHour || (hour === currentHour && minutes < currentMinutes))) {
            isUnavailable = true;
        }

        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = 'time-slot';
        slot.textContent = time;

        if (isUnavailable) {
            slot.classList.add('unavailable');
            slot.disabled = true;
        } else {
            slot.addEventListener('click', (e) => {
                e.preventDefault();
                selectTimeSlot(slot, time);
            });
        }

        container.appendChild(slot);
    });
}

function selectTimeSlot(element, time) {
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('selected');
    });
    
    element.classList.add('selected');
    bookingState.selectedTime = time;
}

// ============================================
// SERVICE INFORMATION
// ============================================
function updateServiceInfo() {
    const serviceSelect = document.getElementById('service');
    const serviceInfo = document.getElementById('serviceInfo');
    const serviceName = serviceSelect.value;

    if (!serviceName) {
        serviceInfo.classList.add('hidden');
        return;
    }

    const service = serviceData[serviceName];
    if (service) {
        document.getElementById('serviceDescription').textContent = 
            `Professional ${service.name.toLowerCase()} with premium finishing`;
        document.getElementById('servicePrice').textContent = `$${service.price}`;
        document.getElementById('serviceDuration').textContent = `${service.duration} minutes`;
        serviceInfo.classList.remove('hidden');
    }
}

// ============================================
// FORM VALIDATION
// ============================================
function initializeFormValidation() {
    const form = document.getElementById('bookingForm');
    
    // Real-time validation
    document.getElementById('clientName').addEventListener('blur', validateName);
    document.getElementById('clientEmail').addEventListener('blur', validateEmail);
    document.getElementById('clientPhone').addEventListener('blur', validatePhone);
}

function validateName() {
    const nameInput = document.getElementById('clientName');
    const errorElement = document.getElementById('nameError');
    const name = nameInput.value.trim();

    errorElement.classList.remove('show');

    if (!name) {
        errorElement.textContent = 'Name is required';
        errorElement.classList.add('show');
        return false;
    }

    if (name.length < 2) {
        errorElement.textContent = 'Name must be at least 2 characters';
        errorElement.classList.add('show');
        return false;
    }

    if (!/^[a-zA-Z\s]+$/.test(name)) {
        errorElement.textContent = 'Name can only contain letters and spaces';
        errorElement.classList.add('show');
        return false;
    }

    return true;
}

function validateEmail() {
    const emailInput = document.getElementById('clientEmail');
    const errorElement = document.getElementById('emailError');
    const email = emailInput.value.trim();

    errorElement.classList.remove('show');

    if (!email) {
        errorElement.textContent = 'Email is required';
        errorElement.classList.add('show');
        return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        errorElement.textContent = 'Please enter a valid email address';
        errorElement.classList.add('show');
        return false;
    }

    return true;
}

function validatePhone() {
    const phoneInput = document.getElementById('clientPhone');
    const errorElement = document.getElementById('phoneError');
    const phone = phoneInput.value.trim();

    errorElement.classList.remove('show');

    if (!phone) {
        errorElement.textContent = 'Phone number is required';
        errorElement.classList.add('show');
        return false;
    }

    const phoneRegex = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;
    if (!phoneRegex.test(phone.replace(/\s/g, ''))) {
        errorElement.textContent = 'Please enter a valid phone number';
        errorElement.classList.add('show');
        return false;
    }

    return true;
}

// ============================================
// FORM SUBMISSION & BOOKING
// ============================================
function initializeBookingForm() {
    const form = document.getElementById('bookingForm');
    form.addEventListener('submit', submitBooking);
}

function submitBooking(e) {
    e.preventDefault();

    // Validate all fields
    if (!validateName() || !validateEmail() || !validatePhone()) {
        showToast('Please correct the errors in the form', 'error');
        return;
    }

    const serviceSelect = document.getElementById('service');
    const dateInput = document.getElementById('bookingDate');
    const barberSelection = document.querySelector('input[name="barber"]:checked');

    if (!serviceSelect.value) {
        document.getElementById('serviceError').textContent = 'Please select a service';
        document.getElementById('serviceError').classList.add('show');
        showToast('Please select a service', 'error');
        return;
    }

    if (!dateInput.value) {
        document.getElementById('dateError').textContent = 'Please select a date';
        document.getElementById('dateError').classList.add('show');
        showToast('Please select a date', 'error');
        return;
    }

    if (!bookingState.selectedTime) {
        document.getElementById('timeError').textContent = 'Please select a time slot';
        document.getElementById('timeError').classList.add('show');
        showToast('Please select a time slot', 'error');
        return;
    }

    if (!barberSelection) {
        showToast('Please select a barber', 'error');
        return;
    }

    // Create booking object
    const booking = {
        id: generateBookingId(),
        name: document.getElementById('clientName').value.trim(),
        email: document.getElementById('clientEmail').value.trim(),
        phone: document.getElementById('clientPhone').value.trim(),
        service: serviceSelect.value,
        serviceName: serviceData[serviceSelect.value].name,
        date: dateInput.value,
        time: bookingState.selectedTime,
        barber: barberSelection.value,
        emailReminder: document.getElementById('emailReminder').checked,
        smsReminder: document.getElementById('smsReminder').checked,
        bookingNotification: document.getElementById('bookingNotification').checked,
        createdAt: new Date().toISOString(),
        price: serviceData[serviceSelect.value].price,
        duration: serviceData[serviceSelect.value].duration,
    };

    // Save booking
    saveBooking(booking);
    
    // Show confirmation
    showConfirmationModal(booking);
    
    // Send notifications
    handleAutomatedNotifications(booking);
    
    // Reset form
    resetForm();
}

function generateBookingId() {
    return 'BRB-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

function saveBooking(booking) {
    let bookings = JSON.parse(localStorage.getItem('barbershopBookings')) || [];
    bookings.push(booking);
    localStorage.setItem('barbershopBookings', JSON.stringify(bookings));
}

function resetForm() {
    document.getElementById('bookingForm').reset();
    document.getElementById('timeSlotsContainer').innerHTML = 
        '<p class="placeholder-text">Please select a date first</p>';
    bookingState.selectedTime = null;
    bookingState.selectedDate = null;
    
    // Clear error messages
    document.querySelectorAll('.form-error').forEach(error => {
        error.classList.remove('show');
    });
}

// ============================================
// AUTOMATED NOTIFICATION SYSTEM
// ============================================
function handleAutomatedNotifications(booking) {
    // 1. Instant Booking Confirmation (Email & SMS)
    if (booking.bookingNotification) {
        sendInstantBookingConfirmation(booking);
    }

    // 2. 24-Hour Reminder Setup
    if (booking.emailReminder) {
        scheduleReminder(booking, 24, 'email');
    }

    if (booking.smsReminder) {
        scheduleReminder(booking, 2, 'sms');
    }

    // 3. Send to Barber
    sendToBarber(booking);

    showToast('Booking confirmed! Reminders scheduled.', 'success');
}

// ============================================
// INSTANT BOOKING CONFIRMATION
// ============================================
function sendInstantBookingConfirmation(booking) {
    console.log('📧 INSTANT BOOKING CONFIRMATION');
    console.log('=====================================');
    console.log(`TO: ${booking.email}`);
    console.log(`SUBJECT: Booking Confirmed - Reference #${booking.id}`);
    console.log('');
    console.log('BOOKING DETAILS:');
    console.log(`- Name: ${booking.name}`);
    console.log(`- Service: ${booking.serviceName}`);
    console.log(`- Date: ${formatDate(booking.date)}`);
    console.log(`- Time: ${booking.time}`);
    console.log(`- Barber: ${capitalizeBarberName(booking.barber)}`);
    console.log(`- Price: $${booking.price}`);
    console.log('');
    console.log('REMINDERS SCHEDULED:');
    console.log(`- 24 hours before (Email): ${getRemindDate(booking.date, booking.time, 24)}`);
    console.log(`- 2 hours before (SMS): ${getRemindDate(booking.date, booking.time, 2)}`);
    console.log('=====================================\n');
}

// ============================================
// REMINDER SCHEDULING SYSTEM
// ============================================
function scheduleReminder(booking, hoursBefore, type) {
    const bookingDateTime = new Date(`${booking.date}T${booking.time}`);
    const reminderTime = new Date(bookingDateTime.getTime() - hoursBefore * 60 * 60 * 1000);
    const now = new Date();
    const timeUntilReminder = reminderTime.getTime() - now.getTime();

    console.log(`\n📬 SCHEDULED ${type.toUpperCase()} REMINDER`);
    console.log('=====================================');
    console.log(`Booking ID: ${booking.id}`);
    console.log(`To: ${type === 'email' ? booking.email : booking.phone}`);
    console.log(`${hoursBefore} hours before appointment`);
    console.log(`Reminder will be sent at: ${reminderTime.toLocaleString()}`);
    console.log(`Time until reminder: ${Math.round(timeUntilReminder / 60000)} minutes`);
    console.log('=====================================\n');

    if (timeUntilReminder > 0) {
        setTimeout(() => {
            sendReminder(booking, type, hoursBefore);
        }, timeUntilReminder);
    } else {
        // For past times, send immediately
        sendReminder(booking, type, hoursBefore);
    }

    // Also save to local storage for persistence
    saveReminderData(booking, hoursBefore, type, reminderTime);
}

function sendReminder(booking, type, hoursBefore) {
    const reminderMessage = `
🔔 APPOINTMENT REMINDER - ${hoursBefore} HOUR(S) BEFORE
=====================================
Name: ${booking.name}
Service: ${booking.serviceName}
Date: ${formatDate(booking.date)}
Time: ${booking.time}
Barber: ${capitalizeBarberName(booking.barber)}
Location: 123 Grooming Street, Downtown District
Phone: (555) 123-4567

See you soon!
=====================================
    `;

    console.log(`\n📤 ${type.toUpperCase()} REMINDER SENT`);
    console.log(reminderMessage);

    // Simulate notification
    if (type === 'email') {
        console.log(`✓ Email sent to: ${booking.email}`);
    } else if (type === 'sms') {
        console.log(`✓ SMS sent to: ${booking.phone}`);
    }
}

function saveReminderData(booking, hours, type, time) {
    let reminders = JSON.parse(localStorage.getItem('scheduledReminders')) || [];
    reminders.push({
        bookingId: booking.id,
        type: type,
        hoursBeforeBooking: hours,
        scheduledFor: time.toISOString(),
    });
    localStorage.setItem('scheduledReminders', JSON.stringify(reminders));
}

// ============================================
// BARBER NOTIFICATION SYSTEM
// ============================================
function sendToBarber(booking) {
    const barberDetails = {
        marcus: { email: '18seun@gmail.com', phone: '(555) 123-0001' },
        james: { email: '18seun@gmail.com', phone: '(555) 123-0002' },
        alex: { email: '18seun@gmail.com', phone: '(555) 123-0003' },
    };

    const barber = barberDetails[booking.barber];

    const bookingForm = `
╔══════════════════════════════════════════════╗
║       NEW BOOKING NOTIFICATION FOR BARBER    ║
╚══════════════════════════════════════════════╝

BOOKING ID: ${booking.id}
STATUS: CONFIRMED

CLIENT DETAILS:
───────────────────────────────────────────────
Name: ${booking.name}
Email: ${booking.email}
Phone: ${booking.phone}

APPOINTMENT DETAILS:
───────────────────────────────────────────────
Service: ${booking.serviceName}
Price: $${booking.price}
Duration: ${booking.duration} minutes
Date: ${formatDate(booking.date)}
Time: ${booking.time}

PREFERENCES:
───────────────────────────────────────────────
Email Reminders: ${booking.emailReminder ? '✓ Yes' : '✗ No'}
SMS Reminders: ${booking.smsReminder ? '✓ Yes' : '✗ No'}

LOCATION:
───────────────────────────────────────────────
123 Grooming Street, Downtown District
Phone: (555) 123-4567

═══════════════════════════════════════════════

DIRECT NOTIFICATION TO: ${barber.email}
Alternative: ${barber.phone}

Please confirm receipt of this booking.
    `;

    console.log('\n📧 BARBER NOTIFICATION EMAIL');
    console.log('═════════════════════════════════════════════════════');
    console.log(bookingForm);
    console.log('═════════════════════════════════════════════════════\n');
    console.log(`✓ Email sent to: ${barber.email}`);
    console.log(`✓ SMS notification to: ${barber.phone}\n`);
}

// ============================================
// CONFIRMATION MODAL
// ============================================
function showConfirmationModal(booking) {
    const modal = document.getElementById('confirmationModal');
    
    document.getElementById('confirmName').textContent = booking.name;
    document.getElementById('confirmService').textContent = booking.serviceName;
    document.getElementById('confirmDate').textContent = formatDate(booking.date);
    document.getElementById('confirmTime').textContent = booking.time;
    document.getElementById('confirmBarber').textContent = capitalizeBarberName(booking.barber);
    document.getElementById('confirmPrice').textContent = `$${booking.price}`;
    document.getElementById('confirmEmailDisplay').textContent = booking.email;

    bookingState.currentBooking = booking;

    modal.classList.add('show');
}

function closeConfirmationModal() {
    const modal = document.getElementById('confirmationModal');
    modal.classList.remove('show');
}

function downloadBookingConfirmation() {
    const booking = bookingState.currentBooking;
    if (!booking) return;

    const confirmationText = `
BARBERPRO - BOOKING CONFIRMATION
════════════════════════════════════════════

Reference ID: ${booking.id}
Date: ${new Date().toLocaleString()}

APPOINTMENT DETAILS:
──────────────────────────────────────────
Client Name: ${booking.name}
Email: ${booking.email}
Phone: ${booking.phone}
Service: ${booking.serviceName}
Date: ${formatDate(booking.date)}
Time: ${booking.time}
Barber: ${capitalizeBarberName(booking.barber)}
Price: $${booking.price}
Duration: ${booking.duration} minutes

LOCATION:
──────────────────────────────────────────
123 Grooming Street
Downtown District, City 12345
Phone: (555) 123-4567

REMINDERS SCHEDULED:
──────────────────────────────────────────
✓ 24-hour email reminder
✓ 2-hour SMS reminder
✓ Barber notification sent

CANCELLATION POLICY:
──────────────────────────────────────────
Cancellations must be made 24 hours before
your appointment time. Please contact us at
(555) 123-4567 or hello@barberpro.com

Thank you for choosing BarberPro!
════════════════════════════════════════════
    `;

    const blob = new Blob([confirmationText], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking-${booking.id}.txt`;
    a.click();
    window.URL.revokeObjectURL(url);

    showToast('Confirmation downloaded!', 'success');
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function formatDate(dateString) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString('en-US', options);
}

function capitalizeBarberName(name) {
    return name.charAt(0).toUpperCase() + name.slice(1);
}

function getRemindDate(bookingDate, bookingTime, hoursBefore) {
    const [year, month, day] = bookingDate.split('-');
    const [hour, minute] = bookingTime.split(':');
    const bookingDateTime = new Date(year, month - 1, day, hour, minute);
    const reminderDateTime = new Date(bookingDateTime.getTime() - hoursBefore * 60 * 60 * 1000);
    return reminderDateTime.toLocaleString();
}

function generateAvailableSlots() {
    // This function pre-generates available slots for demonstration
    // In production, this would query your backend for actual availability
    const barbers = ['marcus', 'james', 'alex'];
    const today = new Date();

    for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        const dateString = date.toISOString().split('T')[0];

        // Skip Sundays
        if (date.getDay() !== 0) {
            barbers.forEach(barber => {
                barberSchedule[barber][dateString] = [...timeSlots];
            });
        }
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// ============================================
// LOCAL STORAGE MANAGEMENT
// ============================================
function getAllBookings() {
    return JSON.parse(localStorage.getItem('barbershopBookings')) || [];
}

function getBookingById(id) {
    const bookings = getAllBookings();
    return bookings.find(b => b.id === id);
}

// ============================================
// DEBUG & MONITORING
// ============================================
console.log('%cBarberPro Booking System', 'color: #d4af37; font-size: 20px; font-weight: bold;');
console.log('%cPremium Barbershop with Automated Reminders', 'color: #666; font-size: 14px;');
console.log('%cAutomated Workflows:', 'color: #d4af37; font-weight: bold;');
console.log('✓ Instant booking confirmation (email & optional SMS)');
console.log('✓ 24-hour automated email reminder');
console.log('✓ 2-hour automated SMS reminder');
console.log('✓ Direct barber notification with booking details');
console.log('%cAll bookings are saved locally. Integration ready for:', 'color: #999; font-size: 12px;');
console.log('• Setmore API for calendar sync');
console.log('• Acuity Scheduling integration');
console.log('• Twilio for SMS');
console.log('• SendGrid for email\n');