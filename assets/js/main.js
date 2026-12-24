// Joyy-dev Portfolio Navigation & Interactivity
document.addEventListener('DOMContentLoaded', () => {
    /* ==========================================================================
       Header Navigation (Mobile Drawer & Scroll Effects)
       ========================================================================== */
    const header = document.querySelector('.topnav');
    const toggleBtn = document.querySelector('.topnav__toggle');
    const navMenu = document.getElementById('primary-nav');
    const backdrop = document.querySelector('.topnav__backdrop');
    const navLinks = document.querySelectorAll('.topnav__link');

    if (toggleBtn && navMenu) {
        /**
         * Open or close mobile navigation drawer
         * @param {boolean} shouldOpen
         */
        const setMenuState = (shouldOpen) => {
            toggleBtn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
            toggleBtn.setAttribute(
                'aria-label',
                shouldOpen ? 'Close navigation menu' : 'Open navigation menu'
            );

            if (shouldOpen) {
                navMenu.classList.add('is-open');
                backdrop?.classList.add('is-visible');
                document.body.classList.add('menu-open');
            } else {
                navMenu.classList.remove('is-open');
                backdrop?.classList.remove('is-visible');
                document.body.classList.remove('menu-open');
            }
        };

        // Toggle menu on button click
        toggleBtn.addEventListener('click', () => {
            const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
            setMenuState(!isOpen);
        });

        // Close menu when clicking outside on the backdrop
        backdrop?.addEventListener('click', () => {
            setMenuState(false);
        });

        // Close menu when pressing Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
                setMenuState(false);
                toggleBtn.focus();
            }
        });

        // Close menu and update active link when clicking any nav link
        navLinks.forEach((link) => {
            link.addEventListener('click', () => {
                setMenuState(false);

                navLinks.forEach((l) => {
                    l.classList.remove('topnav__link--active');
                    l.removeAttribute('aria-current');
                });
                link.classList.add('topnav__link--active');
                link.setAttribute('aria-current', 'page');
            });
        });

        // Close mobile drawer automatically if window is resized to desktop width
        const desktopMediaQuery = window.matchMedia('(min-width: 768px)');
        desktopMediaQuery.addEventListener('change', (e) => {
            if (e.matches) {
                setMenuState(false);
            }
        });
    }

    // Header scroll depth effect
    const handleScroll = () => {
        if (window.scrollY > 20) {
            header?.classList.add('topnav--scrolled');
        } else {
            header?.classList.remove('topnav--scrolled');
        }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    /* ==========================================================================
       Hero Interactive 3D Phone Mockup & Micro-Interactions
       ========================================================================== */
    const heroVisual = document.getElementById('heroVisual');
    const phoneMockup = document.getElementById('phoneMockup');
    const goalProgressRing = document.getElementById('goalProgressRing');
    const goalProgressText = document.getElementById('goalProgressText');
    const taskItems = document.querySelectorAll('.mockup-task-item');
    const mockupNavItems = document.querySelectorAll('.mockup-nav__item');

    // 1. Gentle pointer tilt on desktop (values are read by home.style.css)
    if (heroVisual && phoneMockup && window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
        heroVisual.addEventListener('pointermove', (e) => {
            const rect = heroVisual.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            phoneMockup.style.setProperty('--ry', `${(x * 9).toFixed(2)}deg`);
            phoneMockup.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
        });

        heroVisual.addEventListener('pointerleave', () => {
            phoneMockup.style.removeProperty('--ry');
            phoneMockup.style.removeProperty('--rx');
        });
    }

    // 2. Interactive Task List with Live Progress Ring Update
    const updateProgressRing = () => {
        if (!goalProgressRing || !goalProgressText || taskItems.length === 0) return;

        const totalTasks = taskItems.length;
        const checkedTasks = document.querySelectorAll('.mockup-task-item.is-checked').length;
        const percent = Math.round((checkedTasks / totalTasks) * 100);

        // Circumference for r=23 is 2 * PI * 23 ≈ 144.51
        const circumference = 2 * Math.PI * 23;
        const offset = circumference - (percent / 100) * circumference;

        goalProgressRing.style.strokeDashoffset = offset;
        goalProgressText.textContent = `${percent}%`;
    };

    taskItems.forEach((item) => {
        // Toggle on click
        item.addEventListener('click', () => {
            const isChecked = item.classList.toggle('is-checked');
            item.setAttribute('aria-checked', isChecked ? 'true' : 'false');
            updateProgressRing();
        });

        // Keyboard accessibility (Space or Enter to toggle)
        item.addEventListener('keydown', (e) => {
            if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                item.click();
            }
        });
    });

    // Initialize initial progress calculation
    updateProgressRing();

    // 3. Interactive In-Phone Bottom Navigation
    mockupNavItems.forEach((tab) => {
        tab.addEventListener('click', () => {
            mockupNavItems.forEach((t) => t.classList.remove('is-active'));
            tab.classList.add('is-active');
        });
    });

    /* ==========================================================================
       PDF Preview Modal Dialog (About Page Resume & CV)
       ========================================================================== */
    const pdfModal = document.getElementById('pdfPreviewModal');
    const pdfTriggers = document.querySelectorAll('[data-pdf-preview]');

    if (pdfModal && pdfTriggers.length > 0) {
        const pdfTitle = document.getElementById('pdfModalTitle');
        const pdfMeta = document.getElementById('pdfModalMeta');
        const pdfFrame = document.getElementById('pdfModalFrame');
        const pdfDownload = document.getElementById('pdfModalDownload');
        const pdfOpenTab = document.getElementById('pdfModalOpenTab');
        const pdfFallbackOpen = document.getElementById('pdfModalFallbackOpen');
        const pdfFallbackDownload = document.getElementById('pdfModalFallbackDownload');
        const pdfClose = document.getElementById('pdfModalClose');

        let lastPdfTrigger = null;

        const closePdfModal = () => {
            pdfModal.classList.remove('open');
            pdfModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
            if (pdfFrame) {
                pdfFrame.src = 'about:blank';
            }
            if (lastPdfTrigger) {
                lastPdfTrigger.focus();
                lastPdfTrigger = null;
            }
        };

        pdfTriggers.forEach((trigger) => {
            trigger.addEventListener('click', () => {
                const pdfUrl = trigger.getAttribute('data-pdf-preview');
                if (!pdfUrl) return;

                const title = trigger.getAttribute('data-pdf-title') || 'Document Preview';
                const meta = trigger.getAttribute('data-pdf-meta') || 'PDF Preview';
                const downloadName = trigger.getAttribute('data-pdf-download') || 'document.pdf';

                lastPdfTrigger = trigger;
                if (pdfTitle) pdfTitle.textContent = title;
                if (pdfMeta) pdfMeta.textContent = meta;
                if (pdfFrame) {
                    pdfFrame.title = `${title} preview`;
                    pdfFrame.src = `${pdfUrl}#view=FitH`;
                }
                if (pdfDownload) {
                    pdfDownload.href = pdfUrl;
                    pdfDownload.setAttribute('download', downloadName);
                }
                if (pdfOpenTab) {
                    pdfOpenTab.href = pdfUrl;
                }
                if (pdfFallbackOpen) {
                    pdfFallbackOpen.href = pdfUrl;
                }
                if (pdfFallbackDownload) {
                    pdfFallbackDownload.href = pdfUrl;
                    pdfFallbackDownload.setAttribute('download', downloadName);
                }

                pdfModal.classList.add('open');
                pdfModal.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                if (pdfClose) pdfClose.focus();
            });
        });

        pdfClose?.addEventListener('click', closePdfModal);

        pdfModal.addEventListener('click', (e) => {
            if (e.target === pdfModal) closePdfModal();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && pdfModal.classList.contains('open')) {
                closePdfModal();
            }
        });
    }
});
