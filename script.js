document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENT SELECTORS ---
    const introAnimation = document.getElementById('intro-animation');
    const profileGate = document.getElementById('profile-gate');
    const mainContent = document.getElementById('main-content');
    const profiles = document.querySelectorAll('.profile');
    const introSound = document.getElementById('intro-sound');
    const spotlight = document.getElementById('spotlight');
    const header = document.querySelector('header');
    const passwordModal = document.getElementById('password-modal');
    const passwordForm = document.getElementById('password-form');
    const passwordInput = document.getElementById('password-input');
    const passwordError = document.getElementById('password-error');
    
    let ageInterval;
    let chatbotInitialized = false;
    let spotlightActive = false;

    // --- CORE APP LAUNCH LOGIC ---
    function launchPortfolio() {
        profileGate.classList.add('hidden');
        mainContent.classList.remove('hidden');
        spotlightActive = true;
        document.body.style.overflowY = 'auto';
        setTimeout(() => {
            mainContent.classList.add('visible');
            AOS.init({ duration: 800, once: true });
            if (ageInterval) clearInterval(ageInterval);
            updateAge();
            ageInterval = setInterval(updateAge, 1000);
            if (!chatbotInitialized) {
                initChatbot();
                chatbotInitialized = true;
            }
        }, 100);
    }

    // --- INITIAL ENTRY SEQUENCE ---
    introSound.play().catch(error => console.log("Audio autoplay was blocked."));
    setTimeout(() => {
        introAnimation.classList.add('hidden');
        profileGate.classList.remove('hidden');
    }, 4000);

    // --- PROFILE GATE & PASSWORD LOGIC ---
    profiles.forEach(profile => {
        profile.addEventListener('click', () => {
            const profileType = profile.dataset.profile;
            if (profileType === 'dinesh') {
                passwordModal.classList.remove('hidden');
                passwordInput.focus();
            } else {
                launchPortfolio();
            }
        });
    });
    passwordForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (passwordInput.value === '1111') {
            passwordModal.classList.add('hidden');
            passwordInput.value = '';
            passwordError.textContent = '';
            launchPortfolio();
        } else {
            passwordError.textContent = 'Incorrect Password.';
            passwordInput.value = '';
        }
    });
    passwordModal.addEventListener('click', (e) => {
        if (e.target === passwordModal) {
            passwordModal.classList.add('hidden');
            passwordError.textContent = '';
            passwordInput.value = '';
        }
    });

    // --- DYNAMIC FEATURES ---
    // Header Scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 10) { header.classList.add('scrolled'); } 
        else { header.classList.remove('scrolled'); }
    });
    // Spotlight
    if (spotlight) {
        window.addEventListener('mousemove', (e) => {
            if(spotlightActive) {
                spotlight.style.background = `radial-gradient(circle at ${e.clientX}px ${e.clientY}px, rgba(229, 9, 20, 0.1), transparent 25%)`;
            }
        });
    }
    // Age Counter
    function updateAge() {
        const ageElement = document.getElementById('age-counter');
        if (!ageElement) return;
        const birthDate = new Date('2005-06-28T08:00:00+05:45');
        const now = new Date();
        let years = now.getFullYear() - birthDate.getFullYear();
        const birthDayThisYear = new Date(now.getFullYear(), birthDate.getMonth(), birthDate.getDate());
        if (now < birthDayThisYear) { years--; }
        const lastBirthday = new Date(birthDate.getFullYear() + years, birthDate.getMonth(), birthDate.getDate(), birthDate.getHours(), birthDate.getMinutes(), birthDate.getSeconds());
        const diff = now - lastBirthday;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        const pad = (num) => String(num).padStart(2, '0');
        ageElement.innerHTML = `<div><span class="value">${years}</span><span class="label">yr</span></div><div><span class="value">${days}</span><span class="label">d</span></div><div><span class="value">${pad(hours)}</span><span class="label">hr</span></div><div><span class="value">${pad(minutes)}</span><span class="label">min</span></div><div><span class="value">${pad(seconds)}</span><span class="label">sec</span></div>`;
    }
    // Theme Selector
    const themeIcon = document.getElementById('theme-icon');
    const themeMenu = document.getElementById('theme-menu');
    themeIcon.addEventListener('click', () => themeMenu.classList.toggle('active'));
    document.querySelectorAll('#theme-menu li').forEach(item => {
        item.addEventListener('click', () => {
            const theme = item.getAttribute('data-theme');
            document.body.className = theme;
            localStorage.setItem('portfolioTheme', theme);
            themeMenu.classList.remove('active');
        });
    });
    const savedTheme = localStorage.getItem('portfolioTheme');
    if (savedTheme) { document.body.className = savedTheme; }

    // Project Modal
    const projectModal = document.getElementById('project-modal');
    const modalTriggers = document.querySelectorAll('.modal-trigger');
    const clickSound = document.getElementById('click-sound');
    
    const modalHeaderImage = document.getElementById('modal-header-image');
    const modalHeaderVideo = document.getElementById('modal-header-video');

    modalTriggers.forEach(card => {
        card.addEventListener('click', () => {
            const videoUrl = card.dataset.videoUrl;
            const imageUrl = card.dataset.image;

            document.getElementById('modal-title').textContent = card.dataset.title;
            document.getElementById('modal-description').textContent = card.dataset.description;
            const techContainer = document.getElementById('modal-tech');
            techContainer.innerHTML = '';
            if(card.dataset.tech) {
                card.dataset.tech.split(',').forEach(tech => {
                    const techElement = document.createElement('span');
                    techElement.textContent = tech;
                    techContainer.appendChild(techElement);
                });
            }

            if (videoUrl) {
                modalHeaderImage.style.display = 'none';
                modalHeaderVideo.style.display = 'block';
                modalHeaderVideo.innerHTML = `<iframe src="${videoUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
            } else {
                modalHeaderVideo.style.display = 'none';
                modalHeaderImage.style.display = 'block';
                modalHeaderImage.style.backgroundImage = `linear-gradient(to top, rgba(0,0,0,0.8), transparent), url(${imageUrl})`;
            }

            projectModal.classList.add('active');
            clickSound.play();
        });
    });
    
    function closeModal() {
        projectModal.classList.remove('active');
        modalHeaderVideo.innerHTML = ''; // IMPORTANT: Stops video from playing in background
    }
    
    document.querySelector('.modal-close-btn').addEventListener('click', closeModal);
    projectModal.addEventListener('click', (e) => { if (e.target === projectModal) { closeModal(); } });

    // Click-and-Drag Carousels
    const carousels = document.querySelectorAll('.row-content, .timeline-track');
    const swooshSound = document.getElementById('swoosh-sound');
    carousels.forEach(carousel => {
        let isDown = false, startX, scrollLeft;
        carousel.addEventListener('mousedown', (e) => { isDown = true; carousel.classList.add('grabbing'); startX = e.pageX - carousel.offsetLeft; scrollLeft = carousel.scrollLeft; });
        carousel.addEventListener('mouseleave', () => { isDown = false; carousel.classList.remove('grabbing'); });
        carousel.addEventListener('mouseup', () => { isDown = false; carousel.classList.remove('grabbing'); });
        carousel.addEventListener('mousemove', (e) => {
            if (!isDown) return;
            e.preventDefault();
            const x = e.pageX - carousel.offsetLeft;
            const walk = (x - startX) * 2;
            const prevScrollLeft = carousel.scrollLeft;
            carousel.scrollLeft = scrollLeft - walk;
            if (Math.abs(prevScrollLeft - carousel.scrollLeft) > 20 && swooshSound.paused) {
                swooshSound.currentTime = 0;
                swooshSound.play();
            }
        });
    });
    // Carousel Arrow Clicks
    document.querySelectorAll('.category-row').forEach(row => {
        const content = row.querySelector('.row-content');
        const leftArrow = row.querySelector('.arrow-left');
        const rightArrow = row.querySelector('.arrow-right');
        const scrollAmount = 300;
        if (leftArrow && rightArrow && content) {
            leftArrow.addEventListener('click', () => { content.scrollBy({ left: -scrollAmount, behavior: 'smooth' }); });
            rightArrow.addEventListener('click', () => { content.scrollBy({ left: scrollAmount, behavior: 'smooth' }); });
        }
    });

    // --- CHATBOT LOGIC ---
    const chatbotIcon = document.getElementById('chatbot-icon');
    const chatWindow = document.getElementById('chat-window');
    const closeBtn = document.getElementById('chat-close-btn');
    const chatForm = document.getElementById('chat-form');
    const chatInput = document.getElementById('chat-input');
    const messagesContainer = document.getElementById('chat-messages');
    chatbotIcon.addEventListener('click', () => { chatWindow.classList.toggle('active'); clickSound.play(); });
    closeBtn.addEventListener('click', () => chatWindow.classList.remove('active'));
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const userInput = chatInput.value.trim();
        if (userInput === '') return;
        appendMessage(userInput, 'user');
        chatInput.value = '';
        setTimeout(() => {
            const botResponse = getBotResponse(userInput);
            appendMessage(botResponse, 'bot');
        }, 500);
    });
    function appendMessage(message, sender) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', `${sender}-message`);
        messageElement.textContent = message;
        messagesContainer.appendChild(messageElement);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
    function getBotResponse(input) {
        const i = input.toLowerCase();
        if (i.includes('hello') || i.includes('hi')) { return "Hello! I am Dinesh's AI assistant. You can ask about his 'skills', 'projects', or 'contact' info."; } 
        else if (i.includes('skill')) { return "Dinesh's main skills are Data Analysis, AI/ML, Web/App/Game Development, Power BI, Python & Pandas, N8N Automation, and OpenCV."; } 
        else if (i.includes('project')) { return "His projects cover Data Analysis, AI/ML, and Automation. Click on any project card to open a detailed deep-dive!"; } 
        else if (i.includes('contact') || i.includes('email') || i.includes('linkedin')) { return "You can contact Dinesh via email at ghimiredinesh221@gmail.com or connect on LinkedIn at linkedin.com/in/dnessg."; } 
        else if (i.includes('age')) { return "That's a fun question! The age counter is running live on the main page. Go check it out!"; } 
        else if (i.includes('thank')) { return "You're welcome! Is there anything else I can help you with?"; } 
        else { return "I'm a simple bot and don't have an answer for that yet. Please try asking about 'skills', 'projects', or 'contact'."; }
    }
    function initChatbot() {
        setTimeout(() => {
            if (messagesContainer.children.length === 0) {
               appendMessage("Hello! I'm Dinesh's AI assistant. Feel free to ask me anything about his work.", 'bot');
            }
        }, 2000);
    }
});