// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    console.log('PeaceLink - Conflict Prevention System Loaded');
    initializeApp();
    loadStoredData();
    setupEventListeners();
});

// ==================== APPLICATION STATE ====================
let reports = [];
let pledges = [];
let userStories = [];
let currentParticipant = "Community Elder";
let carouselInterval;
let dashboardCarouselInterval;

// ==================== INITIALIZE APP ====================
function initializeApp() {
    // Load data from localStorage
    reports = JSON.parse(localStorage.getItem('peaceReports')) || [];
    pledges = JSON.parse(localStorage.getItem('peacePledges')) || [];
    userStories = JSON.parse(localStorage.getItem('userStories')) || [];
    
    // Add sample data if empty
    if (reports.length === 0) {
        reports = [
            { id: Date.now(), name: "James Mwangi", phone: "0712345678", location: "Nakuru", type: "Land Dispute", description: "Two families fighting over boundary.", urgency: "High", timestamp: new Date().toISOString() },
            { id: Date.now() + 1, name: "Amina Hassan", phone: "0723456789", location: "Mombasa", type: "Hate Speech", description: "Inflammatory messages on WhatsApp groups.", urgency: "Medium", timestamp: new Date().toISOString() }
        ];
        saveReports();
    }
    
    if (userStories.length === 0) {
        userStories = [
            { id: Date.now(), name: "John Otieno", title: "Building Bridges", content: "I organized a peace meeting between two rival communities...", location: "Kisumu", image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=400", timestamp: new Date().toISOString() }
        ];
        saveStories();
    }
    
    // Initialize UI
    renderDashboard();
    renderStories();
    updatePledgeUI();
    updateStats();
    startCarousels();
}

// ==================== STORAGE FUNCTIONS ====================
function saveReports() {
    localStorage.setItem('peaceReports', JSON.stringify(reports));
    updateStats();
    renderDashboard();
}

function saveStories() {
    localStorage.setItem('userStories', JSON.stringify(userStories));
    renderStories();
}

function savePledges() {
    localStorage.setItem('peacePledges', JSON.stringify(pledges));
    updatePledgeUI();
}

// ==================== UI UPDATE FUNCTIONS ====================
function updateStats() {
    const totalSpan = document.getElementById('totalReports');
    if (totalSpan) totalSpan.innerText = reports.length;
}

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

function renderDashboard() {
    const filterVal = document.getElementById('filterUrgency')?.value || 'All';
    let filtered = filterVal === 'All' ? reports : reports.filter(r => r.urgency === filterVal);
    const container = document.getElementById('reportsContainer');
    
    if (!container) return;
    
    if (filtered.length === 0) {
        container.innerHTML = '<div class="loading-placeholder"><i class="fas fa-peace"></i> No reports found.</div>';
        return;
    }
    
    container.innerHTML = filtered.map(report => `
        <div class="report-card urgency-${report.urgency}">
            <div style="display:flex; justify-content:space-between;">
                <strong><i class="fas fa-tag"></i> ${escapeHtml(report.type)}</strong>
                <span><i class="fas fa-flag"></i> ${report.urgency}</span>
            </div>
            <p><strong><i class="fas fa-user"></i> ${escapeHtml(report.name)}</strong> - <i class="fas fa-map-marker-alt"></i> ${escapeHtml(report.location)}</p>
            <p><i class="fas fa-align-left"></i> ${escapeHtml(report.description.substring(0, 100))}...</p>
            <small><i class="fas fa-clock"></i> ${new Date(report.timestamp).toLocaleString()}</small>
            <div>
                <button onclick="deleteReport(${report.id})" class="delete-btn"><i class="fas fa-trash"></i> Delete</button>
            </div>
        </div>
    `).join('');
    updateStats();
}

function renderStories() {
    const container = document.getElementById('storiesContainer');
    if (!container) return;
    
    if (userStories.length === 0) {
        container.innerHTML = '<div class="story-placeholder">Be the first to share your peace story...</div>';
        return;
    }
    
    container.innerHTML = userStories.slice().reverse().map(story => `
        <div class="user-story-card">
            ${story.image ? `<img src="${story.image}" alt="${escapeHtml(story.title)}">` : '<img src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=400" alt="Peace story">'}
            <div class="user-story-content">
                <h4><i class="fas fa-star"></i> ${escapeHtml(story.title)}</h4>
                <p>${escapeHtml(story.content.substring(0, 150))}${story.content.length > 150 ? '...' : ''}</p>
                <small><i class="fas fa-user"></i> ${escapeHtml(story.name)} | <i class="fas fa-map-marker-alt"></i> ${escapeHtml(story.location)}</small><br>
                <small><i class="fas fa-clock"></i> ${new Date(story.timestamp).toLocaleDateString()}</small>
            </div>
        </div>
    `).join('');
}

// ==================== DELETE FUNCTIONS ====================
window.deleteReport = function(id) {
    if (confirm('Delete this report?')) {
        reports = reports.filter(r => r.id !== id);
        saveReports();
        showToast('Report deleted successfully');
    }
};

// ==================== TOAST NOTIFICATION ====================
function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'toast-notification' + (isError ? ' error' : '');
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4000);
}

// ==================== ESCAPE HTML ====================
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : m === '<' ? '&lt;' : '&gt;');
}

// ==================== NAVIGATION ====================
const sections = ['homeSection', 'dashboardSection', 'dialogueSection', 'learnSection', 'storiesSection', 'aboutSection', 'contactSection'];
const navLinks = document.querySelectorAll('.nav-link');

function showSection(sectionId) {
    sections.forEach(sec => {
        const element = document.getElementById(sec);
        if (element) {
            element.classList.add('hidden-section');
            element.classList.remove('active-section');
        }
    });
    const activeSection = document.getElementById(sectionId);
    if (activeSection) {
        activeSection.classList.remove('hidden-section');
        activeSection.classList.add('active-section');
    }
}

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        const target = link.getAttribute('data-nav');
        const sectionMap = {
            home: 'homeSection',
            dashboard: 'dashboardSection',
            dialogue: 'dialogueSection',
            learn: 'learnSection',
            stories: 'storiesSection',
            about: 'aboutSection',
            contact: 'contactSection'
        };
        showSection(sectionMap[target]);
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        
        // Close mobile menu if open
        const nav = document.getElementById('mainNav');
        if (nav) nav.classList.remove('show');
    });
});

// ==================== MOBILE MENU ====================
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        const nav = document.getElementById('mainNav');
        nav.classList.toggle('show');
    });
}

// ==================== BACK TO TOP ====================
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('scroll', () => {
    const backToTop = document.getElementById('backToTop');
    if (window.scrollY > 300) backToTop.classList.add('show');
    else backToTop.classList.remove('show');
});

// ==================== SMOOTH SCROLL ====================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ==================== HERO CAROUSEL ====================
const heroImages = [
    'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=2070',
    'https://images.unsplash.com/photo-1468421870903-4df1664ac249?q=80&w=2070',
    'https://images.unsplash.com/photo-1521017432531-fbd92d768814?q=80&w=2070'
];
let heroImageIndex = 0;
const heroSection = document.querySelector('.hero');

function changeHeroImage(index) {
    if (heroSection) {
        heroSection.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0.55)), url('${heroImages[index]}')`;
    }
}

// ==================== DASHBOARD CAROUSEL ====================
const dashboardImages = [
    'https://images.unsplash.com/photo-1557804506-669a67965ba0?q=80&w=2074',
    'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=2015',
    'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?q=80&w=2076',
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?q=80&w=2070'
];
let dashboardImageIndex = 0;
const dashboardSection = document.querySelector('.dashboard-section');

function changeDashboardImage(index) {
    if (dashboardSection) {
        dashboardSection.style.backgroundImage = `url('${dashboardImages[index]}')`;
    }
}

function startCarousels() {
    // Hero carousel
    carouselInterval = setInterval(() => {
        heroImageIndex = (heroImageIndex + 1) % heroImages.length;
        changeHeroImage(heroImageIndex);
    }, 4000);
    
    // Dashboard carousel
    dashboardCarouselInterval = setInterval(() => {
        dashboardImageIndex = (dashboardImageIndex + 1) % dashboardImages.length;
        changeDashboardImage(dashboardImageIndex);
    }, 3500);
}

// ==================== MODAL FUNCTIONS ====================
const reportModal = document.getElementById('reportModal');
const storyModal = document.getElementById('storyModal');

function openReportModal() {
    if (reportModal) {
        reportModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeReportModal() {
    if (reportModal) {
        reportModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}

function openStoryModal() {
    if (storyModal) {
        storyModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeStoryModal() {
    if (storyModal) {
        storyModal.classList.remove('active');
        document.body.style.overflow = 'auto';
        document.getElementById('storyForm')?.reset();
        const storyMessage = document.getElementById('storyMessage');
        if (storyMessage) storyMessage.innerHTML = '';
    }
}

// Modal event listeners
document.getElementById('openReportModalBtnHome')?.addEventListener('click', openReportModal);
document.getElementById('floatingReportBtnDash')?.addEventListener('click', openReportModal);
document.getElementById('viewReportsBtnHome')?.addEventListener('click', () => {
    document.querySelector('[data-nav="dashboard"]').click();
    showToast('📊 Viewing reports dashboard');
});
document.getElementById('openStoryModalBtn')?.addEventListener('click', openStoryModal);
document.querySelector('.close-modal')?.addEventListener('click', closeReportModal);
document.querySelector('.close-story-modal')?.addEventListener('click', closeStoryModal);

window.addEventListener('click', (e) => {
    if (reportModal && e.target === reportModal) closeReportModal();
    if (storyModal && e.target === storyModal) closeStoryModal();
});

// ==================== REPORT FORM ====================
const reportForm = document.getElementById('reportForm');
if (reportForm) {
    reportForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('reportName')?.value.trim();
        const phone = document.getElementById('reportPhone')?.value.trim();
        const location = document.getElementById('reportLocation')?.value.trim();
        const type = document.getElementById('reportType')?.value;
        const description = document.getElementById('reportDescription')?.value.trim();
        const urgency = document.getElementById('reportUrgency')?.value;
        
        if (!name || !phone || !location || !type || !description || !urgency) {
            document.getElementById('modalMessage').innerHTML = '<span style="color:red;">Please fill all fields.</span>';
            return;
        }
        
        reports.unshift({
            id: Date.now(),
            name, phone, location, type, description, urgency,
            timestamp: new Date().toISOString()
        });
        
        saveReports();
        closeReportModal();
        reportForm.reset();
        document.getElementById('modalMessage').innerHTML = '';
        showToast('✅ Report submitted successfully! A peace officer will review it.');
    });
}

// ==================== STORY FORM ====================
const storyForm = document.getElementById('storyForm');
if (storyForm) {
    storyForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const name = document.getElementById('storyName')?.value.trim();
        const email = document.getElementById('storyEmail')?.value.trim();
        const location = document.getElementById('storyLocation')?.value.trim();
        const title = document.getElementById('storyTitle')?.value.trim();
        const content = document.getElementById('storyContent')?.value.trim();
        const image = document.getElementById('storyImage')?.value.trim();
        
        if (!name || !email || !location || !title || !content) {
            document.getElementById('storyMessage').innerHTML = '<span style="color:red;">Please fill all required fields.</span>';
            return;
        }
        
        if (!email.includes('@') || !email.includes('.')) {
            document.getElementById('storyMessage').innerHTML = '<span style="color:red;">Please enter a valid email address.</span>';
            return;
        }
        
        userStories.unshift({
            id: Date.now(),
            name, email, location, title, content,
            image: image || 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=400',
            timestamp: new Date().toISOString()
        });
        
        saveStories();
        closeStoryModal();
        storyForm.reset();
        showToast(`🌟 Thank you ${name}! Your story inspires peace.`);
        
        // Navigate to stories section
        document.querySelector('[data-nav="stories"]').click();
    });
}

// ==================== DASHBOARD CONTROLS ====================
document.getElementById('filterUrgency')?.addEventListener('change', renderDashboard);
document.getElementById('clearReportsBtn')?.addEventListener('click', () => {
    if (confirm('⚠️ WARNING: This will delete ALL reports. Are you sure?')) {
        reports = [];
        saveReports();
        renderDashboard();
        showToast('All reports cleared');
    }
});

// ==================== DIALOGUE SIMULATOR ====================
const chatWindow = document.getElementById('chatWindow');
const messageInput = document.getElementById('messageInput');

function addMessage(speaker, text, alignLeft) {
    if (!chatWindow) return;
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${alignLeft ? 'message-left' : 'message-right'}`;
    msgDiv.innerHTML = `<div class="speaker-name"><i class="fas fa-user-circle"></i> ${escapeHtml(speaker)}:</div> ${escapeHtml(text)}`;
    chatWindow.appendChild(msgDiv);
    msgDiv.scrollIntoView({ behavior: 'smooth' });
}

document.getElementById('sendMessageBtn')?.addEventListener('click', () => {
    const msg = messageInput?.value.trim();
    if (!msg) return;
    addMessage(currentParticipant, msg, currentParticipant !== "Youth Leader");
    if (messageInput) messageInput.value = '';
});

document.getElementById('simulateInterventionBtn')?.addEventListener('click', () => {
    const prompts = [
        "Let each person state one need without blaming.",
        "What shared value do we all agree on?",
        "I propose a weekly youth-elder forum to build trust.",
        "Let's focus on solutions, not grievances.",
        "Can we identify three things we all want for our community?",
        "Remember: We are all part of the same community.",
        "Let's take a moment to acknowledge where we agree."
    ];
    addMessage("Mediator", prompts[Math.floor(Math.random() * prompts.length)], true);
});

document.getElementById('resetDialogueBtn')?.addEventListener('click', () => {
    if (chatWindow) {
        chatWindow.innerHTML = `
            <div class="message message-left"><div class="speaker-name"><i class="fas fa-user-circle"></i> Community Elder:</div> Welcome to the Peace Dialogue. Let's address our differences with respect.</div>
            <div class="message message-right"><div class="speaker-name"><i class="fas fa-user-circle"></i> Youth Leader:</div> We appreciate the opportunity. Our youth feel marginalized.</div>
            <div class="message message-left"><div class="speaker-name"><i class="fas fa-user-circle"></i> Mediator:</div> Ground rules: respect all views, no interruptions.</div>
        `;
    }
});

document.querySelectorAll('.participant-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.participant-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentParticipant = btn.getAttribute('data-participant');
    });
});

// ==================== DAILY AFFIRMATIONS ====================
const affirmations = [
    '"Peace begins with a smile – Mother Teresa"',
    '"Be the peace you wish to see in the world – Gandhi"',
    '"Darkness cannot drive out darkness; only light can do that – MLK"',
    '"Forgiveness is the attribute of the strong – Gandhi"',
    '"Peace is not absence of conflict, it is the ability to handle conflict – Ronald Reagan"',
    '"If we have no peace, it is because we have forgotten that we belong to each other – Mother Teresa"'
];
let affirmationIndex = 0;

document.getElementById('newAffirmationBtn')?.addEventListener('click', () => {
    affirmationIndex = (affirmationIndex + 1) % affirmations.length;
    const affirmationText = document.getElementById('affirmationText');
    if (affirmationText) affirmationText.textContent = affirmations[affirmationIndex];
});

// ==================== PEACE PLEDGE ====================
document.getElementById('pledgeNowBtn')?.addEventListener('click', () => {
    let userName = prompt("Enter your name to take the Peace Pledge:", "Peace Ambassador");
    if (userName && userName.trim()) {
        pledges.push({ name: userName.trim(), date: new Date().toISOString() });
        savePledges();
        showToast(`❤️ Thank you ${userName} for taking the Peace Pledge! You are now a Peace Champion.`);
    } else {
        showToast("Please enter a name to take the pledge.", true);
    }
});

// ==================== READ MORE STORY ====================
const readMoreBtn = document.getElementById('readMoreBtn');
const extraStory = document.getElementById('extraStory');

if (readMoreBtn && extraStory) {
    readMoreBtn.addEventListener('click', function() {
        if (extraStory.classList.contains('hidden')) {
            extraStory.classList.remove('hidden');
            readMoreBtn.innerHTML = 'Read Less <i class="fas fa-arrow-up"></i>';
        } else {
            extraStory.classList.add('hidden');
            readMoreBtn.innerHTML = 'Read More <i class="fas fa-arrow-down"></i>';
        }
    });
}

// ==================== FAB NOTIFICATION ====================
document.getElementById('fabBtn')?.addEventListener('click', () => {
    showToast('📢 Report early signs of conflict! Together for peace. Use the "Report Conflict" button.');
});

// ==================== LOAD STORED DATA ====================
function loadStoredData() {
    console.log(`📊 Loaded: ${reports.length} reports, ${pledges.length} pledges, ${userStories.length} stories`);
}

// ==================== SETUP EVENT LISTENERS ====================
function setupEventListeners() {
    // Close modals on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeReportModal();
            closeStoryModal();
        }
    });
    
    // Auto-save dialogue messages (optional)
    console.log('PeaceLink event listeners ready');
}

console.log('PeaceLink - All features loaded successfully!');
