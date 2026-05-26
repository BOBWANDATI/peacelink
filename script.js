document.addEventListener('DOMContentLoaded', function() {
    
    // Navigation between sections
    const sections = ['homeSection', 'dashboardSection', 'dialogueSection', 'learnSection', 'aboutSection', 'contactSection'];
    const navLinks = document.querySelectorAll('.nav-link');
    
    function showSection(sectionId) {
        sections.forEach(sec => {
            document.getElementById(sec).classList.add('hidden-section');
            document.getElementById(sec).classList.remove('active-section');
        });
        document.getElementById(sectionId).classList.remove('hidden-section');
        document.getElementById(sectionId).classList.add('active-section');
    }
    
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const target = link.getAttribute('data-nav');
            const sectionMap = {
                home: 'homeSection',
                dashboard: 'dashboardSection',
                dialogue: 'dialogueSection',
                learn: 'learnSection',
                about: 'aboutSection',
                contact: 'contactSection'
            };
            showSection(sectionMap[target]);
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
    
    // Hero Carousel
    const heroImages = [
        'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        'https://images.unsplash.com/photo-1468421870903-4df1664ac249?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80',
        'https://images.unsplash.com/photo-1521017432531-fbd92d768814?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80'
    ];
    let heroImageIndex = 0;
    const heroSection = document.querySelector('.hero');
    function changeHeroImage(index) {
        if (heroSection) {
            heroSection.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url('${heroImages[index]}')`;
        }
    }
    setInterval(() => {
        heroImageIndex = (heroImageIndex + 1) % heroImages.length;
        changeHeroImage(heroImageIndex);
    }, 4000);
    
    // Dashboard Carousel
    const dashboardImages = [
        'https://images.unsplash.com/photo-1557804506-669a67965ba0?ixlib=rb-4.0.3&auto=format&fit=crop&w=2074&q=80',
        'https://images.unsplash.com/photo-1460925895917-afdab827c52f?ixlib=rb-4.0.3&auto=format&fit=crop&w=2015&q=80',
        'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?ixlib=rb-4.0.3&auto=format&fit=crop&w=2076&q=80',
        'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80'
    ];
    let dashboardImageIndex = 0;
    const dashboardSection = document.querySelector('.dashboard-section');
    function changeDashboardImage(index) {
        if (dashboardSection) {
            dashboardSection.style.backgroundImage = `url('${dashboardImages[index]}')`;
        }
    }
    setInterval(() => {
        dashboardImageIndex = (dashboardImageIndex + 1) % dashboardImages.length;
        changeDashboardImage(dashboardImageIndex);
    }, 3500);
    
    // Modal Functions
    const modal = document.getElementById('reportModal');
    function openModal() {
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    }
    function closeModal() {
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    }
    
    document.getElementById('openReportModalBtnHome')?.addEventListener('click', openModal);
    document.getElementById('floatingReportBtnDash')?.addEventListener('click', openModal);
    document.getElementById('viewReportsBtnHome')?.addEventListener('click', () => {
        document.querySelector('[data-nav="dashboard"]').click();
        showToast('📊 Viewing reports dashboard');
    });
    document.querySelector('.close-modal')?.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => { if (modal && e.target === modal) closeModal(); });
    
    // Reports Management
    let reports = JSON.parse(localStorage.getItem('peaceReports')) || [];
    
    if (reports.length === 0) {
        reports = [
            { id: Date.now(), name: "James Mwangi", phone: "0712345678", location: "Nakuru", type: "Land Dispute", description: "Two families fighting over boundary.", urgency: "High", mediaLink: "", timestamp: new Date().toISOString() },
            { id: Date.now() + 1, name: "Amina Hassan", phone: "0723456789", location: "Mombasa", type: "Hate Speech", description: "Inflammatory messages on WhatsApp.", urgency: "Medium", mediaLink: "", timestamp: new Date().toISOString() }
        ];
        saveReports();
    }
    
    function saveReports() { 
        localStorage.setItem('peaceReports', JSON.stringify(reports)); 
        updateStats(); 
        renderDashboard(); 
    }
    
    function updateStats() { 
        const totalSpan = document.getElementById('totalReports');
        if (totalSpan) totalSpan.innerText = reports.length;
    }
    
    function escapeHtml(str) { 
        if (!str) return ''; 
        return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;'); 
    }
    
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="fas fa-info-circle"></i> ${message}`;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    }
    
    function renderDashboard() {
        const filterVal = document.getElementById('filterUrgency')?.value || 'All';
        let filtered = filterVal === 'All' ? reports : reports.filter(r => r.urgency === filterVal);
        const container = document.getElementById('reportsContainer');
        if (!container) return;
        if (filtered.length === 0) { 
            container.innerHTML = '<div class="loading-placeholder">No reports found.</div>'; 
            return; 
        }
        container.innerHTML = filtered.map(report => `
            <div class="report-card urgency-${report.urgency}">
                <div style="display:flex; justify-content:space-between;"><strong>${escapeHtml(report.type)}</strong><span>🚨 ${report.urgency}</span></div>
                <p><strong>${escapeHtml(report.name)}</strong> - ${escapeHtml(report.location)}</p>
                <p>${escapeHtml(report.description.substring(0, 100))}...</p>
                <button onclick="deleteReport(${report.id})" class="delete-btn">Delete</button>
            </div>
        `).join('');
        updateStats();
    }
    
    window.deleteReport = function(id) {
        if (confirm('Delete this report?')) { 
            reports = reports.filter(r => r.id !== id); 
            saveReports(); 
            showToast('Report deleted'); 
        }
    };
    
    document.getElementById('reportForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('name').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const location = document.getElementById('location').value.trim();
        const type = document.getElementById('type').value;
        const description = document.getElementById('description').value.trim();
        const urgency = document.getElementById('urgency').value;
        if (!name || !phone || !location || !type || !description || !urgency) {
            document.getElementById('modalMessage').innerHTML = '<span style="color:red;">Please fill all fields.</span>';
            return;
        }
        reports.unshift({ id: Date.now(), name, phone, location, type, description, urgency, mediaLink: '', timestamp: new Date().toISOString() });
        saveReports();
        closeModal();
        document.getElementById('reportForm').reset();
        document.getElementById('modalMessage').innerHTML = '';
        showToast('✅ Report submitted successfully!');
    });
    
    document.getElementById('filterUrgency')?.addEventListener('change', renderDashboard);
    document.getElementById('clearReportsBtn')?.addEventListener('click', () => { 
        if (confirm('Clear all reports?')) { 
            reports = []; 
            saveReports(); 
            renderDashboard(); 
        } 
    });
    
    // Dialogue Simulator
    let currentParticipant = "Community Elder";
    const chatWindow = document.getElementById('chatWindow');
    const messageInput = document.getElementById('messageInput');
    
    function addMessage(speaker, text, alignLeft) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${alignLeft ? 'message-left' : 'message-right'}`;
        msgDiv.innerHTML = `<div class="speaker-name">${escapeHtml(speaker)}:</div> ${escapeHtml(text)}`;
        chatWindow.appendChild(msgDiv);
        msgDiv.scrollIntoView({ behavior: 'smooth' });
    }
    
    document.getElementById('sendMessageBtn')?.addEventListener('click', () => {
        const msg = messageInput.value.trim();
        if (!msg) return;
        addMessage(currentParticipant, msg, currentParticipant !== "Youth Leader");
        messageInput.value = '';
    });
    
    document.getElementById('simulateInterventionBtn')?.addEventListener('click', () => {
        const prompts = [
            "Let each person state one need without blaming.",
            "What shared value do we all agree on?",
            "I propose a weekly youth-elder forum to build trust.",
            "Let's focus on solutions, not grievances.",
            "Can we identify three things we all want for our community?"
        ];
        addMessage("Mediator", prompts[Math.floor(Math.random() * prompts.length)], true);
    });
    
    document.getElementById('resetDialogueBtn')?.addEventListener('click', () => {
        chatWindow.innerHTML = `
            <div class="message message-left"><div class="speaker-name">Community Elder:</div> Welcome to the Peace Dialogue.</div>
            <div class="message message-right"><div class="speaker-name">Youth Leader:</div> Our youth feel marginalized.</div>
            <div class="message message-left"><div class="speaker-name">Mediator:</div> Ground rules: respect all views.</div>
        `;
    });
    
    document.querySelectorAll('.participant-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.participant-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentParticipant = btn.getAttribute('data-participant');
        });
    });
    
    // Daily Affirmations
    const affirmations = [
        '"Peace begins with a smile – Mother Teresa"',
        '"Be the peace you wish to see in the world – Gandhi"',
        '"Darkness cannot drive out darkness; only light can do that – MLK"',
        '"Forgiveness is the attribute of the strong – Gandhi"',
        '"Peace is not absence of conflict, it is the ability to handle conflict – Ronald Reagan"'
    ];
    let affirmationIndex = 0;
    document.getElementById('newAffirmationBtn')?.addEventListener('click', () => {
        affirmationIndex = (affirmationIndex + 1) % affirmations.length;
        document.getElementById('affirmationText').textContent = affirmations[affirmationIndex];
    });
    
    // Peace Pledge Feature (Unique & Impressive)
    let pledges = JSON.parse(localStorage.getItem('peacePledges')) || [];
    
    function updatePledgeUI() {
        const pledgeCountSpan = document.getElementById('pledgeCount');
        const pledgeListContainer = document.getElementById('pledgeListContainer');
        if (pledgeCountSpan) pledgeCountSpan.innerText = pledges.length;
        if (pledgeListContainer) {
            if (pledges.length === 0) {
                pledgeListContainer.innerHTML = '<em>Be the first to take the pledge...</em>';
            } else {
                pledgeListContainer.innerHTML = pledges.slice(-10).reverse().map(p => 
                    `<div class="pledge-item"><i class="fas fa-hand-peace"></i> ${escapeHtml(p.name)} pledged on ${new Date(p.date).toLocaleDateString()}</div>`
                ).join('');
            }
        }
    }
    
    document.getElementById('pledgeNowBtn')?.addEventListener('click', () => {
        let userName = prompt("Enter your name to take the Peace Pledge:", "Peace Ambassador");
        if (userName && userName.trim()) {
            pledges.push({ name: userName.trim(), date: new Date().toISOString() });
            localStorage.setItem('peacePledges', JSON.stringify(pledges));
            updatePledgeUI();
            showToast(`❤️ Thank you ${userName} for taking the Peace Pledge! You are a Peace Champion.`);
        } else {
            showToast("Please enter a name to take the pledge.");
        }
    });
    
    updatePledgeUI();
    
    // Floating notification button
    document.getElementById('fabBtn')?.addEventListener('click', () => showToast('📢 Report early signs of conflict! Together for peace.'));
    
    // Initial render
    renderDashboard();
});

// Select button and hidden story
const readMoreBtn = 
document.querySelector(".story-content button");

// Create hidden extra story text 
const extaStory =
document.createElement("p");

extaStory.innerText =
"The community later organized peace campaigns, sports activities, and youth mentorship programs. Different groups started working together, proving that unity and dialogue can create long-term peace.";

extaStory.style.display = "none";

// Add extra paragraph to story section 
document.querySelector(".story-content")
.appendChild(extaStory);

// Add button functionality
readMoreBtn.addEventListener("click", function () {

    if (extaStory.style.display === "none") {
        extaStory.style.display = "block";
        readMoreBtn.innerText = "Show Less";
    } else {
        extaStory.style.display = "none";
        readMoreBtn.innerText = "Read More Stories";
    }

});
// script.js
// Functionality for "Read More Stories" button: Opens a modal with a form
// where users can fill their details and share peace/unity information.
// Includes validation, submit handling, and success/error feedback.

(function() {
    'use strict';

    // ----- DOM Elements -----
    // ----- DOM Elements -----
    const readMoreBtn = document.getElementById('readMoreBtn');
    const modalOverlay = document.getElementById('shareModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const storyForm = document.getElementById('storyForm');
    const submitBtn = document.getElementById('submitStoryBtn');
    const successMessageDiv = document.getElementById('successMessage');
    
    // Input fields & error spans
    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const locationInput = document.getElementById('location');
    const peaceStoryInput = document.getElementById('peaceStory');
    
    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const locationError = document.getElementById('locationError');
    const storyError = document.getElementById('storyError');
    
    // Additional fields (initiative type not required, but can be grabbed for logging)
    const initiativeTypeSelect = document.getElementById('initiativeType');

    // ----- Helper Functions -----
    
    // Reset all error messages and hide them
    function resetErrors() {
        if (nameError) nameError.textContent = '';
        if (emailError) emailError.textContent = '';
        if (locationError) locationError.textContent = '';
        if (storyError) storyError.textContent = '';
        
        // Remove any red border highlights if needed
        const inputs = [fullNameInput, emailInput, locationInput, peaceStoryInput];
        inputs.forEach(input => {
            if (input) input.classList.remove('input-error');
        });
    }
    
    // Validate form fields: returns true if all fields valid, otherwise false and display errors
    function validateForm() {
        let isValid = true;
        resetErrors();
        
        // 1. Full Name validation (not empty, at least 2 characters, only letters, spaces, hyphens, apostrophes)
        const nameValue = fullNameInput ? fullNameInput.value.trim() : '';
        if (nameValue === '') {
            if (nameError) nameError.textContent = 'Full name is required.';
            if (fullNameInput) fullNameInput.classList.add('input-error');
            isValid = false;
        } else if (nameValue.length < 2) {
            if (nameError) nameError.textContent = 'Name must be at least 2 characters.';
            if (fullNameInput) fullNameInput.classList.add('input-error');
            isValid = false;
        } else if (!/^[a-zA-Z\u00C0-\u024F\s\-']+$/.test(nameValue)) {
            if (nameError) nameError.textContent = 'Please use letters, spaces, hyphens or apostrophes only.';
            if (fullNameInput) fullNameInput.classList.add('input-error');
            isValid = false;
        }
        
        // 2. Email validation (required + valid format)
        const emailValue = emailInput ? emailInput.value.trim() : '';
        const emailPattern = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/; // basic email pattern
        if (emailValue === '') {
            if (emailError) emailError.textContent = 'Email address is required.';
            if (emailInput) emailInput.classList.add('input-error');
            isValid = false;
        } else if (!emailPattern.test(emailValue)) {
            if (emailError) emailError.textContent = 'Please enter a valid email (e.g., name@example.com).';
            if (emailInput) emailInput.classList.add('input-error');
            isValid = false;
        }
        
        // 3. Location validation (not empty, at least 2 characters, allow alphanumeric, spaces, commas, dots)
        const locationValue = locationInput ? locationInput.value.trim() : '';
        if (locationValue === '') {
            if (locationError) locationError.textContent = 'Community / Region is required.';
            if (locationInput) locationInput.classList.add('input-error');
            isValid = false;
        } else if (locationValue.length < 2) {
            if (locationError) locationError.textContent = 'Location must be more descriptive.';
            if (locationInput) locationInput.classList.add('input-error');
            isValid = false;
        } else if (!/^[a-zA-Z0-9\s,.\-']+$/.test(locationValue)) {
            if (locationError) locationError.textContent = 'Use letters, numbers, spaces or basic punctuation.';
            if (locationInput) locationInput.classList.add('input-error');
            isValid = false;
        }
        
        // 4. Peace story validation (at least 15 characters, not empty)
        const storyValue = peaceStoryInput ? peaceStoryInput.value.trim() : '';
        if (storyValue === '') {
            if (storyError) storyError.textContent = 'Please share your story or peace initiative.';
            if (peaceStoryInput) peaceStoryInput.classList.add('input-error');
            isValid = false;
        } else if (storyValue.length < 15) {
            if (storyError) storyError.textContent = 'Your story should be at least 15 characters. Tell us more!';
            if (peaceStoryInput) peaceStoryInput.classList.add('input-error');
            isValid = false;
        } else if (storyValue.length > 2000) {
            if (storyError) storyError.textContent = 'Story is too long (max 2000 characters). Please summarize.';
            if (peaceStoryInput) peaceStoryInput.classList.add('input-error');
            isValid = false;
        }
        
        return isValid;
    }
    
    // Function to reset the entire form fields (clear inputs, select, hide success)
    function resetFormFields() {
        if (fullNameInput) fullNameInput.value = '';
        if (emailInput) emailInput.value = '';
        if (locationInput) locationInput.value = '';
        if (peaceStoryInput) peaceStoryInput.value = '';
        if (initiativeTypeSelect) initiativeTypeSelect.value = '';
        resetErrors();
        // hide success message if visible
        if (successMessageDiv) successMessageDiv.classList.add('hidden');
    }
    
    // Simulate or actually process the form data (can be extended to send to server, but currently shows success)
    // Since requirement: "should have a button of submit" and 'fill their details and share information' – 
    // We will show a success message, close modal after short delay or keep visible? Better to keep success state.
    // We can either keep modal open showing success message and reset after close, or upon submit success close after delay.
    // For better UX: show inline success, then after 2 seconds close modal + reset.
    function submitFormData(formData) {
        // Here you can integrate with backend API if needed. For this demo, we log to console and show success.
        // We simulate storing story (peace message).
        console.log('=== New Peace Story Submission ===');
        console.log('Full Name:', formData.fullName);
        console.log('Email:', formData.email);
        console.log('Location:', formData.location);
        console.log('Initiative Type:', formData.initiativeType || 'not specified');
        console.log('Peace Story:', formData.peaceStory);
        console.log('Submitted at:', new Date().toLocaleString());
        
        // For demonstration, we also could store in localStorage (optional)
        // Not required but nice: keep last story in memory
        try {
            const storiesArchive = JSON.parse(localStorage.getItem('peaceStoriesArchive') || '[]');
            storiesArchive.push({
                id: Date.now(),
                ...formData,
                timestamp: new Date().toISOString()
            });
            // Keep only last 10 to avoid huge storage
            if (storiesArchive.length > 10) storiesArchive.shift();
            localStorage.setItem('peaceStoriesArchive', JSON.stringify(storiesArchive));
        } catch(e) { /* ignore storage issues */ }
        
        // Show success message inside modal
        if (successMessageDiv) {
            successMessageDiv.classList.remove('hidden');
            // Also hide the form fields temporarily to highlight success, but can keep them visible, but better hide form until reset?
            // Actually we'll show success message and fade form slightly? For better UX, we'll keep form visible but show success banner.
            // Also disable submit button briefly to avoid double submission
            if (submitBtn) submitBtn.disabled = true;
            setTimeout(() => {
                if (submitBtn) submitBtn.disabled = false;
            }, 2000);
        }
        
        // After 2.2 seconds, close modal, reset form and hide success
        setTimeout(() => {
            closeModal();
            resetFormFields();
        }, 2200);
    }
    
    // Event handler for form submission
    function handleFormSubmit(event) {
        event.preventDefault();
        
        // Validate inputs
        if (!validateForm()) {
            // scroll to first error field
            const firstErrorField = document.querySelector('.input-error');
            if (firstErrorField) {
                firstErrorField.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstErrorField.focus();
            }
            return;
        }
        
        // Gather form data
        const formData = {
            fullName: fullNameInput.value.trim(),
            email: emailInput.value.trim(),
            location: locationInput.value.trim(),
            peaceStory: peaceStoryInput.value.trim(),
            initiativeType: initiativeTypeSelect ? initiativeTypeSelect.value : ''
        };
        
        // Additional client-side check: if we need to prevent spam or rate limit (just optional)
        // Submit the data
        submitFormData(formData);
    }
    
    // ----- Modal open / close functions -----
    function openModal() {
        if (!modalOverlay) return;
        // Reset any previous success message and form errors before showing fresh modal
        resetFormFields();         // clears fields and errors and hides success
        // Also enable submit button (in case disabled previously)
        if (submitBtn) submitBtn.disabled = false;
        modalOverlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // prevent background scrolling
        
        // Set focus on first input for accessibility
        setTimeout(() => {
            if (fullNameInput) fullNameInput.focus();
        }, 100);
    }
    
    function closeModal() {
        if (!modalOverlay) return;
        modalOverlay.classList.remove('active');
        document.body.style.overflow = '';
        resetFormFields();   // clear form and errors, success message hidden
        if (submitBtn) submitBtn.disabled = false;
    }
    
    // ----- Event Listeners -----
    if (readMoreBtn) {
        readMoreBtn.addEventListener('click', openModal);
    }
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
    }
    
    if (cancelBtn) {
        cancelBtn.addEventListener('click', closeModal);
    }
    
    if (storyForm) {
        storyForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Click outside modal content to close (optional, but nice for user experience)
    if (modalOverlay) {
        modalOverlay.addEventListener('click', function(event) {
            // Close only if clicking directly on overlay (not on modal container)
            if (event.target === modalOverlay) {
                closeModal();
            }
        });
    }
    
    // Escape key closes modal
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('active')) {
            closeModal();
        }
    });
    
    // Real-time inline error clearing (just for improved UX: remove error on input)
    const clearErrorOnInput = (inputElement, errorSpan) => {
        if (inputElement) {
            inputElement.addEventListener('input', function() {
                inputElement.classList.remove('input-error');
                if (errorSpan) errorSpan.textContent = '';
            });
        }
    };
    clearErrorOnInput(fullNameInput, nameError);
    clearErrorOnInput(emailInput, emailError);
    clearErrorOnInput(locationInput, locationError);
    clearErrorOnInput(peaceStoryInput, storyError);
    
    // additionally for initiative type no validation needed but no errors required
    
    // For demo: If you want to prefill any example test? not needed, but optional for dev (remove in production)
    console.log('Peace & Unity story sharing form — ready.');
})();