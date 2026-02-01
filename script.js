// Form State Management
let currentStep = 1;
const totalSteps = 4;

// Initialize form
document.addEventListener('DOMContentLoaded', function() {
    updateProgressBar();
    setMinDates();
    setupEventListeners();
    updateSummary();
});

// Setup event listeners
function setupEventListeners() {
    // Course selection
    document.querySelectorAll('.course-card').forEach(card => {
        card.addEventListener('click', function() {
            const course = this.dataset.course;
            selectCourse(course);
        });
    });
    
    // Payment method selection
    document.querySelectorAll('.payment-option').forEach(option => {
        option.addEventListener('click', function() {
            const method = this.dataset.payment;
            selectPaymentMethod(method);
        });
    });
    
    // Form submission
    document.getElementById('neboshForm').addEventListener('submit', function(e) {
        e.preventDefault();
        if (validateStep(4)) {
            submitForm();
        }
    });
    
    // Real-time validation
    document.querySelectorAll('input, select, textarea').forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            if (this.type === 'checkbox') return;
            clearError(this);
            updateSummary();
        });
    });
    
    // Checkbox validation
    document.querySelectorAll('input[type="checkbox"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            clearError(this);
            updateSummary();
        });
    });
}

// Progress Bar Functions
function updateProgressBar() {
    // Update steps
    document.querySelectorAll('.progress-step').forEach(step => {
        const stepNum = parseInt(step.dataset.step);
        step.classList.toggle('active', stepNum <= currentStep);
    });
    
    // Update form steps visibility
    document.querySelectorAll('.form-step').forEach(step => {
        const stepId = step.id;
        const stepNum = parseInt(stepId.replace('step', ''));
        step.classList.toggle('active', stepNum === currentStep);
    });
}

// Navigation Functions
function nextStep(next) {
    if (validateStep(currentStep)) {
        currentStep = next;
        updateProgressBar();
        scrollToTop();
    }
}

function prevStep(prev) {
    currentStep = prev;
    updateProgressBar();
    scrollToTop();
}

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Validation Functions
function validateStep(step) {
    let isValid = true;
    
    switch(step) {
        case 1:
            const step1Fields = ['fullName', 'email', 'phone', 'dob', 'nationality', 'passport', 'address'];
            step1Fields.forEach(field => {
                if (!validateField(document.getElementById(field))) {
                    isValid = false;
                }
            });
            break;
            
        case 2:
            const step2Fields = ['qualification', 'university', 'year', 'grade', 'jobTitle', 'company', 'experience', 'industry'];
            step2Fields.forEach(field => {
                if (!validateField(document.getElementById(field))) {
                    isValid = false;
                }
            });
            break;
            
        case 3:
            const step3Fields = ['selectedCourse', 'trainingMode', 'batchDate', 'examType', 'studyHours'];
            step3Fields.forEach(field => {
                if (!validateField(document.getElementById(field))) {
                    isValid = false;
                }
            });
            break;
            
        case 4:
            const step4Fields = ['paymentMethod', 'motivation', 'terms', 'privacy', 'accurate'];
            step4Fields.forEach(field => {
                if (!validateField(document.getElementById(field))) {
                    isValid = false;
                }
            });
            
            // Validate sponsor fields if selected
            const paymentMethod = document.getElementById('paymentMethod').value;
            if (paymentMethod === 'sponsor') {
                const sponsorFields = ['sponsorName', 'sponsorEmail'];
                sponsorFields.forEach(field => {
                    const element = document.getElementById(field);
                    if (!element.value.trim()) {
                        showError(element, 'This field is required for sponsorship');
                        isValid = false;
                    }
                });
            }
            break;
    }
    
    return isValid;
}

function validateField(field) {
    if (!field) return true;
    
    const value = field.type === 'checkbox' ? field.checked : field.value.trim();
    const fieldId = field.id;
    
    // Clear previous error
    clearError(field);
    
    // Check if required field is empty
    if (field.hasAttribute('required') && !value) {
        showError(field, 'This field is required');
        return false;
    }
    
    // Field-specific validations
    switch(fieldId) {
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                showError(field, 'Please enter a valid email address');
                return false;
            }
            break;
            
        case 'phone':
            const phoneRegex = /^[+]?[0-9\s\-()]{10,}$/;
            if (!phoneRegex.test(value.replace(/\s/g, ''))) {
                showError(field, 'Please enter a valid phone number');
                return false;
            }
            break;
            
        case 'dob':
            const dob = new Date(value);
            const today = new Date();
            const minAge = new Date(today.getFullYear() - 16, today.getMonth(), today.getDate());
            if (dob > minAge) {
                showError(field, 'You must be at least 16 years old');
                return false;
            }
            break;
            
        case 'year':
            if (value < 1960 || value > new Date().getFullYear()) {
                showError(field, 'Please enter a valid year');
                return false;
            }
            break;
            
        case 'batchDate':
            const selectedDate = new Date(value);
            const minDate = new Date();
            minDate.setMonth(minDate.getMonth() + 1);
            if (selectedDate < minDate) {
                showError(field, 'Please select a date at least one month from now');
                return false;
            }
            break;
    }
    
    return true;
}

function showError(field, message) {
    const errorDiv = field.parentElement.querySelector('.error-message');
    if (errorDiv) {
        errorDiv.textContent = message;
    }
    field.style.borderColor = '#e63946';
}

function clearError(field) {
    const errorDiv = field.parentElement.querySelector('.error-message');
    if (errorDiv) {
        errorDiv.textContent = '';
    }
    field.style.borderColor = '#e0e0e0';
}

// Course Selection
function selectCourse(course) {
    // Update visual selection
    document.querySelectorAll('.course-card').forEach(card => {
        card.classList.remove('selected');
    });
    document.querySelector(`.course-card[data-course="${course}"]`).classList.add('selected');
    
    // Update hidden field
    document.getElementById('selectedCourse').value = course;
    
    // Update display
    let courseName = '';
    switch(course) {
        case 'igc': courseName = 'NEBOSH International General Certificate'; break;
        case 'hsw': courseName = 'NEBOSH Health & Safety at Work'; break;
        case 'diploma': courseName = 'NEBOSH Diploma'; break;
    }
    document.getElementById('courseDisplay').textContent = courseName;
    clearError(document.getElementById('selectedCourse'));
    
    updateSummary();
}

// Payment Method Selection
function selectPaymentMethod(method) {
    // Update visual selection
    document.querySelectorAll('.payment-option').forEach(option => {
        option.classList.remove('selected');
    });
    document.querySelector(`.payment-option[data-payment="${method}"]`).classList.add('selected');
    
    // Update hidden field
    document.getElementById('paymentMethod').value = method;
    clearError(document.getElementById('paymentMethod'));
    
    // Show/hide sponsor section
    const sponsorSection = document.getElementById('sponsorSection');
    sponsorSection.style.display = method === 'sponsor' ? 'block' : 'none';
    
    updateSummary();
}

// Date Functions
function setMinDates() {
    const today = new Date();
    const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    
    // Set minimum for batch date
    document.getElementById('batchDate').min = nextMonth.toISOString().split('T')[0];
    
    // Set max for year of passing
    document.getElementById('year').max = today.getFullYear();
    
    // Set max for DOB (16 years ago)
    const maxDOB = new Date(today.getFullYear() - 16, today.getMonth(), today.getDate());
    document.getElementById('dob').max = maxDOB.toISOString().split('T')[0];
}

// Summary Update
function updateSummary() {
    // Update summary card with current values
    const name = document.getElementById('fullName').value || '-';
    const course = document.getElementById('selectedCourse').value;
    const mode = document.getElementById('trainingMode').value;
    const date = document.getElementById('batchDate').value;
    
    let courseName = '-';
    if (course === 'igc') courseName = 'NEBOSH IGC';
    else if (course === 'hsw') courseName = 'NEBOSH HSW';
    else if (course === 'diploma') courseName = 'NEBOSH Diploma';
    
    let modeName = '-';
    if (mode === 'classroom') modeName = 'Classroom';
    else if (mode === 'online') modeName = 'Online';
    else if (mode === 'blended') modeName = 'Blended';
    
    document.getElementById('summaryName').textContent = name;
    document.getElementById('summaryCourse').textContent = courseName;
    document.getElementById('summaryMode').textContent = modeName;
    document.getElementById('summaryDate').textContent = date ? new Date(date).toLocaleDateString() : '-';
}

// Form Submission
function submitForm() {
    // Collect all form data
    const formData = new FormData(document.getElementById('neboshForm'));
    const applicationData = {};
    
    formData.forEach((value, key) => {
        applicationData[key] = value;
    });
    
    // Add timestamp and reference number
    const timestamp = new Date().toISOString();
    const referenceNumber = 'NEB-' + new Date().getFullYear() + '-' + 
        Math.floor(1000 + Math.random() * 9000);
    
    applicationData.timestamp = timestamp;
    applicationData.referenceNumber = referenceNumber;
    
    // In a real application, you would send this to a server
    // fetch('/api/submit-application', {
    //     method: 'POST',
    //     headers: {'Content-Type': 'application/json'},
    //     body: JSON.stringify(applicationData)
    // })
    
    console.log('Application Submitted:', applicationData);
    
    // Show success modal
    document.getElementById('referenceNumber').textContent = referenceNumber;
    document.getElementById('successModal').classList.add('active');
    
    // Reset form (optional)
    // document.getElementById('neboshForm').reset();
}

// Modal Functions
function closeModal() {
    document.getElementById('successModal').classList.remove('active');
}

function printApplication() {
    // Create printable content
    const printContent = `
        <html>
            <head>
                <title>NEBOSH Application Receipt</title>
                <style>
                    body { font-family: Arial, sans-serif; padding: 20px; }
                    .header { text-align: center; margin-bottom: 30px; }
                    .logo { color: #1a5f7a; font-size: 24px; font-weight: bold; }
                    .receipt { border: 2px solid #333; padding: 20px; }
                    .section { margin-bottom: 20px; }
                    .field { margin: 5px 0; }
                    .label { font-weight: bold; }
                    .footer { margin-top: 30px; text-align: center; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="logo">NEBOSH ACADEMY</div>
                    <h2>Application Receipt</h2>
                </div>
                <div class="receipt">
                    <div class="section">
                        <h3>Application Details</h3>
                        <div class="field">
                            <span class="label">Reference Number:</span> 
                            ${document.getElementById('referenceNumber').textContent}
                        </div>
                        <div class="field">
                            <span class="label">Date:</span> 
                            ${new Date().toLocaleDateString()}
                        </div>
                    </div>
                    <div class="section">
                        <h3>Student Information</h3>
                        <div class="field">
                            <span class="label">Name:</span> 
                            ${document.getElementById('fullName').value}
                        </div>
                        <div class="field">
                            <span class="label">Course:</span> 
                            ${document.getElementById('courseDisplay').textContent}
                        </div>
                    </div>
                    <div class="footer">
                        This is an automatically generated receipt.<br>
                        Please keep this for your records.
                    </div>
                </div>
            </body>
        </html>
    `;
    
    // Open print window
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
}

// Generate sample data for testing (remove in production)
function fillSampleData() {
    document.getElementById('fullName').value = 'John Smith';
    document.getElementById('email').value = 'john.smith@example.com';
    document.getElementById('phone').value = '+971501234567';
    document.getElementById('dob').value = '1990-05-15';
    document.getElementById('nationality').value = 'uae';
    document.getElementById('passport').value = 'A1234567';
    document.getElementById('address').value = 'Dubai, UAE';
    document.getElementById('qualification').value = 'bachelor';
    document.getElementById('university').value = 'University of Dubai';
    document.getElementById('year').value = '2015';
    document.getElementById('grade').value = '85%';
    document.getElementById('jobTitle').value = 'Safety Officer';
    document.getElementById('company').value = 'ABC Construction';
    document.getElementById('experience').value = '3-5';
    document.getElementById('industry').value = 'construction';
    
    selectCourse('igc');
    document.getElementById('trainingMode').value = 'online';
    document.getElementById('batchDate').value = '2024-07-01';
    document.getElementById('examType').value = 'computer';
    document.getElementById('studyHours').value = '10-15';
    
    selectPaymentMethod('card');
    document.getElementById('motivation').value = 'To advance my career in safety management and obtain international certification.';
    document.getElementById('terms').checked = true;
    document.getElementById('privacy').checked = true;
    document.getElementById('accurate').checked = true;
    
    updateSummary();
}

// Uncomment the line below to auto-fill sample data for testing
// fillSampleData();