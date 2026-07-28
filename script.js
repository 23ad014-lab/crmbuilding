document.addEventListener('DOMContentLoaded', () => {
    // Initial Setup - only call updateProgress if the element exists
    if (document.getElementById('progress-fill')) {
        updateProgress(1);
    }

    // Page load transition - show page
    function showPage() {
        document.body.classList.remove('exiting');
        document.body.classList.add('loaded');
    }
    setTimeout(showPage, 80);

    // Also fix black screen on browser back button (bfcache)
    window.addEventListener('pageshow', (e) => {
        showPage();
    });

    // Intercept link clicks for smooth transitions
    document.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', (e) => {
            const target = link.getAttribute('href');
            if (target && target !== '#' && !target.startsWith('http')) {
                e.preventDefault();
                document.body.classList.remove('loaded');
                document.body.classList.add('exiting');
                setTimeout(() => {
                    window.location.href = target;
                }, 450);
            }
        });
    });
});

let currentStep = 1;
const totalSteps = 4;

function updateProgress(step) {
    const progressFill = document.getElementById('progress-fill');
    // Calculate percentage based on total steps (assuming 4 steps total: 1 to 4)
    const percentage = ((step - 1) / (totalSteps - 1)) * 100;
    progressFill.style.width = `${percentage}%`;

    // Update step indicators
    const steps = document.querySelectorAll('.step');
    steps.forEach((s) => {
        const sNum = parseInt(s.getAttribute('data-step'));
        if (sNum <= step) {
            s.classList.add('active');
        } else {
            s.classList.remove('active');
        }
    });
}

function validateStep(step) {
    const currentStepEl = document.getElementById(`step-${step}`);
    const inputs = currentStepEl.querySelectorAll('input[required], select[required]');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
            // Simple shake animation for invalid fields
            input.parentElement.style.animation = 'none';
            input.offsetHeight; // trigger reflow
            input.parentElement.style.animation = 'shake 0.4s cubic-bezier(.36,.07,.19,.97) both';
            input.style.borderBottomColor = 'var(--error)';
        } else {
            input.style.borderBottomColor = 'rgba(255, 255, 255, 0.2)';
        }
    });

    return isValid;
}

function nextStep(step) {
    if (!validateStep(step)) return;

    const currentEl = document.getElementById(`step-${step}`);
    const nextEl = document.getElementById(`step-${step + 1}`);

    if (nextEl) {
        // Outgoing animation
        currentEl.classList.remove('active-step');
        currentEl.classList.add('exit-prev');

        // Incoming animation setup
        nextEl.classList.add('enter-prev');
        
        setTimeout(() => {
            currentEl.classList.remove('exit-prev');
            nextEl.classList.remove('enter-prev');
            nextEl.classList.add('active-step');
            currentStep++;
            updateProgress(currentStep);
        }, 50); // slight delay to allow display change before transition
    }
}

function prevStep(step) {
    const currentEl = document.getElementById(`step-${step}`);
    const prevEl = document.getElementById(`step-${step - 1}`);

    if (prevEl) {
        currentEl.classList.remove('active-step');
        currentEl.classList.add('exit-next');

        // Setup previous element for enter animation from left
        prevEl.classList.add('enter-next');
        prevEl.style.transform = 'translateX(-30px)'; // initial state for entering from left

        setTimeout(() => {
            currentEl.classList.remove('exit-next');
            prevEl.classList.remove('enter-next');
            prevEl.style.transform = ''; // clear inline style
            prevEl.classList.add('active-step');
            currentStep--;
            updateProgress(currentStep);
        }, 50);
    }
}

async function submitForm() {
    if (!validateStep(3)) return;

    // Gather all data
    const formData = {
        fullname: document.getElementById('fullname').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        education: document.getElementById('education').value,
        score: document.getElementById('score').value,
        country: document.getElementById('country').value,
        course: document.getElementById('course').value
    };

    // Change button text to indicate loading
    const btn = document.querySelector('#step-3 .btn-primary');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Saving... <span class="spinner">↻</span>';
    btn.disabled = true;

    try {
        const response = await fetch('submit.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const result = await response.json();
        
        if (result.status === 'success') {
            // Transition to success step
            const currentEl = document.getElementById('step-3');
            const nextEl = document.getElementById('step-4');

            currentEl.classList.remove('active-step');
            currentEl.classList.add('exit-prev');

            nextEl.classList.add('enter-prev');
            
            setTimeout(() => {
                currentEl.classList.remove('exit-prev');
                nextEl.classList.remove('enter-prev');
                nextEl.classList.add('active-step');
                currentStep++;
                updateProgress(currentStep);
            }, 50);
        } else {
            alert('Error: ' + result.message);
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    } catch (error) {
        console.error('Error submitting form:', error);
        alert('Failed to connect to the backend. Is MySQL running in XAMPP?');
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}

// Add shake animation to CSS dynamically or via stylesheet
const style = document.createElement('style');
style.innerHTML = `
    @keyframes shake {
        10%, 90% { transform: translate3d(-1px, 0, 0); }
        20%, 80% { transform: translate3d(2px, 0, 0); }
        30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
        40%, 60% { transform: translate3d(4px, 0, 0); }
    }
`;
document.head.appendChild(style);
