// Navigation, Dark Mode, and Intro Animation
document.addEventListener('DOMContentLoaded', () => {
    const introOverlay = document.getElementById('intro-overlay');
    const darkToggle = document.getElementById('dark-toggle');
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const navMenu = document.getElementById('nav-menu');

    // Intro overlay: show full sequence
    if (introOverlay) {
        // 0–0.8s: logoPop, 1.0–2.1s: logoBlast
        setTimeout(() => {
            introOverlay.classList.add('hidden');
        }, 2300); // keep overlay until blast completes
    }

    // Dark Mode - Load saved preference on ALL pages
    const savedDarkMode = localStorage.getItem('darkMode');
    if (savedDarkMode === 'true') {
        document.body.classList.add('dark');
    }
    updateDarkIcon();

    // Dark Mode Toggle
    if (darkToggle) {
        darkToggle.addEventListener('click', () => {
            document.body.classList.toggle('dark');
            const isDark = document.body.classList.contains('dark');
            localStorage.setItem('darkMode', isDark);
            updateDarkIcon();

            // Small rotation animation
            darkToggle.style.transform = 'rotate(360deg)';
            darkToggle.style.transition = 'transform 0.3s ease';
            setTimeout(() => {
                darkToggle.style.transform = 'rotate(0deg)';
            }, 300);
        });
    }

    function updateDarkIcon() {
        if (!darkToggle) return;
        const icon = darkToggle.querySelector('i');
        if (document.body.classList.contains('dark')) {
            icon.className = 'fas fa-sun';
            darkToggle.title = 'Switch to Light Mode';
        } else {
            icon.className = 'fas fa-moon';
            darkToggle.title = 'Switch to Dark Mode';
        }
    }

    // Mobile Menu Toggle
    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            navMenu.classList.toggle('active');
            const icon = mobileMenuToggle.querySelector('i');
            icon.className = navMenu.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
        });

        // Close mobile menu when clicking nav links
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', () => {
                navMenu.classList.remove('active');
                mobileMenuToggle.querySelector('i').className = 'fas fa-bars';
            });
        });

        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !mobileMenuToggle.contains(e.target)) {
                navMenu.classList.remove('active');
                mobileMenuToggle.querySelector('i').className = 'fas fa-bars';
            }
        });
    }

    console.log('✓ Intro, navigation, and dark mode initialized');
});
