document.addEventListener('DOMContentLoaded', () => {
    // Force dark theme and mark JS as enabled for animations
    document.documentElement.setAttribute('data-theme', 'dark');
    document.documentElement.classList.add('js-enabled');

    // ============================================
    // MOBILE MENU TOGGLE
    // ============================================
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileToggle) {
        mobileToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');

            // Handle body scroll locking
            if (navLinks.classList.contains('active')) {
                document.body.style.overflow = 'hidden';
            } else {
                document.body.style.overflow = 'auto';
            }

            const icon = mobileToggle.querySelector('i');
            if (navLinks.classList.contains('active')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
    }

    // Close menu when clicking a regular link (but NOT a dropdown toggle)
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            // If it's a dropdown toggle on mobile, toggle the dropdown
            if (window.innerWidth <= 992 && link.classList.contains('dropdown-toggle')) {
                e.preventDefault();
                e.stopPropagation(); // Prevent event bubbling
                
                const parentLi = link.closest('.nav-item-dropdown');
                const dropdown = parentLi ? parentLi.querySelector('.dropdown-menu') : null;
                
                if (dropdown) {
                    const isActive = dropdown.classList.contains('active');
                    
                    // Close other dropdowns
                    document.querySelectorAll('.dropdown-menu').forEach(menu => {
                        menu.classList.remove('active');
                    });
                    document.querySelectorAll('.dropdown-toggle').forEach(btn => {
                        btn.classList.remove('open');
                    });

                    if (!isActive) {
                        dropdown.classList.add('active');
                        link.classList.add('open');
                    }
                }
                return;
            }

            // Regular link click: close the menu
            if (navLinks && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                document.body.style.overflow = 'auto';
                const icon = mobileToggle?.querySelector('i');
                if (icon) {
                    icon.classList.remove('fa-times');
                    icon.classList.add('fa-bars');
                }
            }
        });
    });

    // ============================================
    // NAVBAR SCROLL EFFECT
    // ============================================
    const navbar = document.querySelector('.navbar');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;

        if (navbar) {
            if (currentScroll > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }

        lastScroll = currentScroll;
    });

    // ============================================
    // LANGUAGE SELECTOR
    // ============================================
    const langBtns = document.querySelectorAll('.lang-btn');
    const langDropdown = document.getElementById('langDropdown');
    const langOptions = document.querySelectorAll('.lang-option');

    // Store original nav link text for translation mapping (English text)
    const navLinksOriginal = {};
    const englishNavText = ['Home', 'About', 'Service', 'VPN App', 'App Rebrand', 'App Development', 'Reseller Panel', 'Subscription'];
    document.querySelectorAll('.nav-link').forEach((link, index) => {
        navLinksOriginal[index] = englishNavText[index] || link.innerText.trim();
    });

    let currentLang = localStorage.getItem('selectedLang') || 'en';

    // Language name mapping
    const langNames = {
        'en': 'English',
        'es': 'Spanish',
        'fr': 'French',
        'it': 'Italian',
        'pt': 'Portuguese',
        'ar': 'Arabic'
    };

    // Navigation key mapping
    const navKeyMap = {
        'Home': 'nav_home',
        'About': 'nav_about',
        'Service': 'nav_service',
        'VPN App': 'nav_vpn',
        'App Rebrand': 'nav_rebrand',
        'App Development': 'nav_dev',
        'Reseller Panel': 'nav_reseller',
        'Subscription': 'nav_subscription'
    };

    // Google Translate Integration
    const gtScript = document.createElement('script');
    gtScript.type = 'text/javascript';
    gtScript.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    document.head.appendChild(gtScript);

    window.googleTranslateElementInit = function() {
        new google.translate.TranslateElement({
            pageLanguage: 'en',
            includedLanguages: 'en,es,fr,it,pt,ar',
            layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
            autoDisplay: false
        }, 'google_translate_element');
    };

    const gtDiv = document.createElement('div');
    gtDiv.id = 'google_translate_element';
    gtDiv.style.display = 'none';
    document.body.appendChild(gtDiv);

    function updateTranslations(lang) {
        console.log('Triggering Google Translate for:', lang);
        const select = document.querySelector('.goog-te-combo');
        if (select) {
            select.value = lang;
            select.dispatchEvent(new Event('change'));
        } else {
            console.log('Google Translate not loaded yet, retrying...');
            setTimeout(() => updateTranslations(lang), 500);
        }
    }

    function updateLangButton(lang) {
        langBtns.forEach(btn => {
            const btnText = btn.querySelector('span');
            if (btnText) {
                btnText.innerText = langNames[lang] || 'English';
            }
        });
    }

    function updateCheckMark(selectedLang) {
        langOptions.forEach(opt => {
            const lang = opt.getAttribute('data-lang');
            const existingCheck = opt.querySelector('.fa-check');

            if (lang === selectedLang) {
                if (!existingCheck) {
                    opt.insertAdjacentHTML('afterbegin', '<i class="fas fa-check" style="margin-right: 8px; color: var(--emerald);"></i>');
                }
            } else {
                if (existingCheck) {
                    existingCheck.remove();
                }
            }
        });
    }

    // Initialize language on page load
    if (langBtns.length > 0 && langDropdown) {
        console.log('Language selector initialized');

        // Set initial state
        updateLangButton(currentLang);
        updateCheckMark(currentLang);

        // Apply translations if not English
        if (currentLang !== 'en') {
            setTimeout(() => updateTranslations(currentLang), 100);
        }

        // Toggle dropdown on button click
        langBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                langDropdown.classList.toggle('show');
                console.log('Dropdown toggled');
            });
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            let clickedInside = false;
            langBtns.forEach(btn => {
                if (btn.contains(e.target)) clickedInside = true;
            });
            if (!clickedInside && !langDropdown.contains(e.target)) {
                langDropdown.classList.remove('show');
            }
        });

        // Handle language option selection
        langOptions.forEach(option => {
            option.addEventListener('click', function (e) {
                e.preventDefault();
                e.stopPropagation();

                const lang = this.getAttribute('data-lang');
                console.log('Language selected:', lang);

                // Update UI
                updateLangButton(lang);
                updateCheckMark(lang);

                // Close dropdown
                langDropdown.classList.remove('show');

                // Save preference
                currentLang = lang;
                localStorage.setItem('selectedLang', lang);

                // Apply translations
                updateTranslations(lang);
            });
        });
    } else {
        console.log('Language selector elements not found');
    }

    // ============================================
    // SCROLL ANIMATIONS (Intersection Observer)
    // ============================================
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const animateOnScroll = (entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');

                // Animate number counters if present
                const counters = entry.target.querySelectorAll('[data-count]');
                counters.forEach(counter => animateCounter(counter));

                observer.unobserve(entry.target);
            }
        });
    };

    const scrollObserver = new IntersectionObserver(animateOnScroll, observerOptions);

    // Observe all animate-on-scroll elements
    document.querySelectorAll('.animate-on-scroll').forEach(el => {
        scrollObserver.observe(el);
    });

    // Also animate service cards, pricing cards, etc.
    document.querySelectorAll('.service-card, .pricing-card, .glass-card').forEach((el, index) => {
        el.style.transitionDelay = `${index * 0.1}s`;
        scrollObserver.observe(el);
    });

    // ============================================
    // ANIMATED NUMBER COUNTER
    // ============================================
    function animateCounter(element) {
        const target = parseInt(element.getAttribute('data-count'), 10);
        const duration = 2000; // 2 seconds
        const steps = 60;
        const stepDuration = duration / steps;
        const increment = target / steps;
        let current = 0;

        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = target + (element.getAttribute('data-suffix') || '');
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current) + (element.getAttribute('data-suffix') || '');
            }
        }, stepDuration);
    }

    // Initialize counters that are already visible
    document.querySelectorAll('[data-count]').forEach(counter => {
        const rect = counter.getBoundingClientRect();
        if (rect.top < window.innerHeight) {
            animateCounter(counter);
        }
    });

    // ============================================
    // SMOOTH SCROLLING
    // ============================================
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // ============================================
    // CONTACT FORM HANDLING
    // ============================================
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const inputs = contactForm.querySelectorAll('input, textarea');
            let valid = true;

            inputs.forEach(input => {
                if (input.hasAttribute('required') && !input.value.trim()) {
                    valid = false;
                    input.style.borderColor = '#f87171';
                    input.style.boxShadow = '0 0 0 3px rgba(248, 113, 113, 0.2)';
                } else {
                    input.style.borderColor = 'rgba(255,255,255,0.1)';
                    input.style.boxShadow = 'none';
                }
            });

            if (valid) {
                const submitBtn = contactForm.querySelector('button[type="submit"]');
                const originalText = submitBtn.innerHTML;

                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
                submitBtn.disabled = true;
                submitBtn.style.opacity = '0.7';

                const data = new FormData(contactForm);

                fetch(contactForm.getAttribute('action'), {
                    method: 'POST',
                    body: data,
                    headers: {
                        'Accept': 'application/json'
                    }
                }).then(response => {
                    if (response.ok) {
                        submitBtn.innerHTML = '<i class="fas fa-check"></i> Sent Successfully!';
                        submitBtn.style.background = 'linear-gradient(135deg, #34d399, #10b981)';

                        setTimeout(() => {
                            alert('Thank you! Your message has been sent directly to our team. We will get back to you soon.');
                            contactForm.reset();
                            submitBtn.innerHTML = originalText;
                            submitBtn.disabled = false;
                            submitBtn.style.opacity = '1';
                            submitBtn.style.background = '';
                        }, 1500);
                    } else {
                        response.json().then(data => {
                            if (Object.hasOwn(data, 'errors')) {
                                alert(data["errors"].map(error => error["message"]).join(", "));
                            } else {
                                alert("Oops! There was a problem submitting your form");
                            }
                            submitBtn.innerHTML = originalText;
                            submitBtn.disabled = false;
                            submitBtn.style.opacity = '1';
                        });
                    }
                }).catch(error => {
                    alert("Oops! There was a problem submitting your form");
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                    submitBtn.style.opacity = '1';
                });
            }
        });
    }

    // ============================================
    // BUTTON RIPPLE EFFECT
    // ============================================
    document.querySelectorAll('.btn').forEach(button => {
        button.addEventListener('click', function (e) {
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;

            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });

    // Add ripple animation style
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);

    // ============================================
    // TILT EFFECT ON CARDS (3D Hover)
    // ============================================
    document.querySelectorAll('.service-card, .pricing-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-10px) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) scale(1)';
        });
    });

    // ============================================
    // TYPEWRITER EFFECT FOR HERO (Optional)
    // ============================================
    const typewriterElements = document.querySelectorAll('.typewriter');
    typewriterElements.forEach(el => {
        const text = el.textContent;
        el.textContent = '';
        el.style.visibility = 'visible';

        let i = 0;
        const typeInterval = setInterval(() => {
            if (i < text.length) {
                el.textContent += text.charAt(i);
                i++;
            } else {
                clearInterval(typeInterval);
            }
        }, 50);
    });

    // ============================================
    // PARALLAX SCROLL EFFECT
    // ============================================
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;

        // Parallax on hero section
        const hero = document.querySelector('.hero');
        if (hero) {
            const heroOrbs = hero.querySelectorAll('::before, ::after');
            hero.style.setProperty('--scroll', scrolled * 0.3 + 'px');
        }

        // Stats counter trigger
        document.querySelectorAll('[data-count]:not(.counted)').forEach(counter => {
            const rect = counter.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.8) {
                counter.classList.add('counted');
                animateCounter(counter);
            }
        });
    });

    // ============================================
    // LOADING ANIMATION
    // ============================================
    window.addEventListener('load', () => {
        document.body.classList.add('loaded');

        // Animate hero elements
        const heroElements = document.querySelectorAll('.hero > .container > *');
        heroElements.forEach((el, index) => {
            el.style.animation = `fadeInUp 0.8s ease ${index * 0.15}s forwards`;
            el.style.opacity = '0';
        });
    });

    // ============================================
    // ADVANTAGE SECTION IMAGE SLIDER (Infinite One-Way)
    // ============================================
    const slider = document.getElementById('advantageSlider');
    if (slider) {
        let currentSlide = 0;
        const totalSlides = 3; // Logo -> Telegram -> Logo(clone)

        setInterval(() => {
            currentSlide++;
            slider.style.transition = 'transform 1.2s cubic-bezier(0.65, 0, 0.35, 1)';
            slider.style.transform = `translateX(-${(currentSlide * 100) / totalSlides}%)`;

            // If we reached the clone, jump back to start after transition
            if (currentSlide === totalSlides - 1) {
                setTimeout(() => {
                    slider.style.transition = 'none';
                    currentSlide = 0;
                    slider.style.transform = `translateX(0)`;
                }, 1200); // Match transition duration
            }
        }, 5000); // Slower interval (5s)
    }
    // ============================================
    // TESTIMONIAL SWITCHER
    // ============================================
    const testimonials = [
        {
            text: "\"Arkilo changed how I watch TV. The quality is incredible and I've never seen such a fast setup. It literally took 5 minutes to get everything working!\"",
            name: "Sarah Johnson",
            role: "Premium Subscriber",
            image: "assets/testimonials/sarah_johnson.png"
        },
        {
            text: "\"The server stability is world-class. No buffering even during major live sports events. Their support team actually answers within minutes!\"",
            name: "Michael Torres",
            role: "Tech Entrepreneur",
            image: "assets/testimonials/michael_torres.png"
        },
        {
            text: "\"I used their rebranding service for my IPTV app, and the result was stunning. My customers love the new UI, and my sales have doubled!\"",
            name: "Alexandra Rivera",
            role: "Global Retailer",
            image: "assets/testimonials/alexandra_rivera.png"
        }
    ];

    let currentTestimonialIndex = 0;

    window.switchTestimonial = function (index) {
        currentTestimonialIndex = index;
        updateTestimonialUI();
    };

    window.nextTestimonial = function () {
        currentTestimonialIndex = (currentTestimonialIndex + 1) % testimonials.length;
        updateTestimonialUI();
    };

    window.prevTestimonial = function () {
        currentTestimonialIndex = (currentTestimonialIndex - 1 + testimonials.length) % testimonials.length;
        updateTestimonialUI();
    };

    function updateTestimonialUI() {
        const textEl = document.getElementById('testimonialText');
        const nameEl = document.getElementById('testimonialName');
        const roleEl = document.getElementById('testimonialRole');
        const imgEl = document.getElementById('testimonialImage');
        const dots = document.querySelectorAll('.dot');

        if (!textEl) return;

        // Fade out
        textEl.style.opacity = 0;
        textEl.style.transform = 'translateY(10px)';

        setTimeout(() => {
            // Update content
            textEl.textContent = testimonials[currentTestimonialIndex].text;
            nameEl.textContent = testimonials[currentTestimonialIndex].name;
            roleEl.textContent = testimonials[currentTestimonialIndex].role;
            imgEl.src = testimonials[currentTestimonialIndex].image;

            // Update dots
            dots.forEach(dot => dot.classList.remove('active'));
            dots[currentTestimonialIndex].classList.add('active');

            // Fade in
            textEl.style.opacity = 1;
            textEl.style.transform = 'translateY(0)';
        }, 300);
    }
    // ============================================
    // NAVBAR DROPDOWN MOBILE TOGGLE
    // ============================================
    // Replaced by listener in main nav-link loop to avoid conflicts

    // Close mobile menu and dropdowns when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-item-dropdown') && !e.target.closest('.mobile-toggle')) {
            document.querySelectorAll('.dropdown-menu').forEach(menu => {
                menu.classList.remove('active');
            });
        }
    });
    // ============================================
    // GLOBAL CAROUSEL LOGIC
    // ============================================
    window.changeSlide = function (type, n) {
        const images = document.querySelectorAll(`.${type}-image`);
        if (images.length === 0) return;

        let current = 0;
        images.forEach((img, idx) => {
            if (img.classList.contains('active')) current = idx;
        });

        let next = (current + n + images.length) % images.length;
        images.forEach(img => img.classList.remove('active'));
        images[next].classList.add('active');
    };

    // ============================================
    // DYNAMIC MODAL SYSTEM (TELEGRAM & TRIAL)
    // ============================================
    const globalModalsHtml = `
        <!-- Telegram Choice Modal -->
        <div id="tgModal" class="tg-modal">
            <div class="tg-modal-content">
                <button class="tg-close">&times;</button>
                <div class="tg-header">
                    <i class="fab fa-telegram"></i>
                    <h3>Connect on Telegram</h3>
                    <p>Choose how you want to reach us</p>
                </div>
                <div class="tg-options">
                    <a href="https://t.me/arkilostudio" target="_blank" class="tg-option-btn">
                        <div class="opt-icon"><i class="fas fa-broadcast-tower"></i></div>
                        <div class="opt-text">
                            <strong>Official Channel</strong>
                            <span>Updates & Network News</span>
                        </div>
                        <i class="fas fa-external-link-alt"></i>
                    </a>
                    <a href="https://t.me/mat_iptv" target="_blank" class="tg-option-btn">
                        <div class="opt-icon"><i class="fas fa-user-shield"></i></div>
                        <div class="opt-text">
                            <strong>Direct Support (DM)</strong>
                            <span>Private Inquiries & Sales</span>
                        </div>
                        <i class="fas fa-external-link-alt"></i>
                    </a>
                </div>
            </div>
        </div>

        <!-- Trial Verification Modal -->
        <div id="trialModal" class="tg-modal">
            <div class="tg-modal-content" style="max-height: 90vh; overflow-y: auto; padding: 40px 30px;">
                <button class="trial-close tg-close" style="top: 15px; right: 20px;">&times;</button>
                <div id="trialStep1">
                    <div class="tg-header" style="margin-bottom: 25px;">
                        <i class="fas fa-user-check" style="color: var(--primary); font-size: 3rem; margin-bottom: 15px;"></i>
                        <h3 style="font-size: 1.5rem; margin-bottom: 8px;">Request Free Trial</h3>
                        <p style="font-size: 0.9rem; margin-bottom: 0;">Provide your verified details to continue</p>
                    </div>
                    <div class="trial-input-group" style="margin-bottom: 20px; text-align: left;">
                        <label style="display: block; margin-bottom: 8px; color: var(--text-muted); font-size: 0.85rem;">Telegram Username</label>
                        <div style="position: relative; margin-bottom: 15px;">
                            <span style="position: absolute; left: 15px; top: 50%; transform: translateY(-50%); color: var(--primary);">@</span>
                            <input type="text" id="trialUsernameInput" placeholder="username" style="width: 100%; padding: 12px 12px 12px 35px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; color: #fff; font-size: 1rem; outline: none;">
                        </div>
                        
                        <label style="display: block; margin-bottom: 8px; color: var(--text-muted); font-size: 0.85rem;">Email Address</label>
                        <div style="position: relative;">
                            <span style="position: absolute; left: 15px; top: 50%; transform: translateY(-50%); color: var(--primary);"><i class="fas fa-envelope" style="font-size: 0.9rem;"></i></span>
                            <input type="email" id="trialEmailInput" placeholder="name@example.com" style="width: 100%; padding: 12px 12px 12px 40px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; color: #fff; font-size: 1rem; outline: none;">
                        </div>
                        <p id="trialVerifyError" style="color: var(--secondary); font-size: 0.75rem; margin-top: 8px; display: none;">Verification failed. Please check both fields.</p>
                    </div>
                    <button id="btnVerifyTrial" class="btn btn-primary btn-glow" style="width: 100%; padding: 15px; font-size: 1rem;">Verify Username <i class="fas fa-shield-check"></i></button>
                </div>

                <div id="trialStep2" style="display: none;">
                    <div class="tg-header">
                        <div class="success-checkmark-v2" style="width: 80px; height: 80px; background: rgba(52, 211, 153, 0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; color: var(--emerald); font-size: 2.5rem;">
                            <i class="fas fa-check-circle"></i>
                        </div>
                        <h3>Account Verified</h3>
                        <p>Access granted. Launching secure checkout...</p>
                    </div>
                    <div class="loading-bar-v2" style="width: 100%; height: 4px; background: rgba(255,255,255,0.05); border-radius: 2px; overflow: hidden; margin-top: 20px;">
                        <div class="loading-progress-v2" style="width: 0%; height: 100%; background: var(--emerald); transition: width 1.5s linear;"></div>
                    </div>
                </div>
            </div>
        </div>

        <div id="checkoutModal" class="tg-modal">
            <div class="tg-modal-content" style="max-width: 800px; width: 95%; max-height: 90vh; overflow-y: auto; text-align: left; padding: 30px; border-radius: 20px;">
                <button class="checkout-close tg-close" style="top: 15px; right: 20px;">&times;</button>
                
                <div class="checkout-grid" style="display: grid; grid-template-columns: 1.4fr 1fr; gap: 30px;">
                    <div class="checkout-main-content">
                        <div class="checkout-header" style="margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 15px;">
                            <h2 style="margin: 0; font-size: 1.5rem;">Review & <span class="text-gradient">Checkout</span></h2>
                        </div>
                        <div class="product-item" style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 16px; padding: 20px; display: flex; justify-content: space-between; align-items: center;">
                            <div>
                                <h4 style="margin: 0; font-size: 1rem; color: #fff;">24 Hours Free Trial</h4>
                                <p style="margin: 3px 0 0; color: var(--text-muted); font-size: 0.8rem;">IPTV Offers • Instant Delivery</p>
                            </div>
                            <div style="text-align: right;">
                                <strong style="display: block; font-size: 1rem;">$0.00 USD</strong>
                                <small style="color: var(--emerald); font-size: 0.75rem;">Free</small>
                            </div>
                        </div>

                        <div class="config-options" style="margin-top: 20px;">
                            <div style="padding: 12px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 10px; font-size: 0.8rem; color: var(--text-muted);">
                                <i class="fas fa-info-circle"></i> Linked: <span id="checkoutUserTag" style="color: var(--primary); font-weight: 700;">@username</span>
                            </div>
                        </div>
                    </div>
                    
                    <div class="checkout-sidebar" style="background: rgba(255,255,255,0.03); border-radius: 20px; padding: 25px; display: flex; flex-direction: column; height: fit-content;">
                        <h3 style="margin-top: 0; font-size: 0.85rem; text-transform: uppercase; color: var(--text-muted); letter-spacing: 1px;">Summary</h3>
                        <div style="display: flex; justify-content: space-between; margin: 15px 0; font-size: 0.85rem;">
                            <span>Subtotal</span>
                            <span>$0.00</span>
                        </div>
                        <div style="display: flex; justify-content: space-between; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.05); font-weight: 800; font-size: 1.3rem;">
                            <span>Total</span>
                            <span class="text-gradient">$0.00</span>
                        </div>
                        <button id="btnCompleteTrial" class="btn btn-primary btn-glow" style="width: 100%; margin-top: 20px; padding: 15px; font-size: 0.95rem;">Complete Setup <i class="fas fa-arrow-right"></i></button>
                    </div>
                </div>

                <!-- Success Final View -->
                <div id="checkoutSuccessView" style="display: none; text-align: center; padding: 20px 0;">
                    <div class="success-icon" style="font-size: 4rem; color: var(--emerald); margin-bottom: 15px;">
                        <i class="fas fa-check-double"></i>
                    </div>
                    <h2 style="font-size: 1.8rem; margin-bottom: 10px;">Request <span class="text-gradient">Received!</span></h2>
                    <p style="color: var(--text-muted); font-size: 0.95rem; max-width: 400px; margin: 0 auto 20px; line-height: 1.5;">Your 24-hour trial is being generated. You will receive credentials via <strong>Telegram DM</strong> and <strong>Email</strong> shortly.</p>
                    <div style="background: rgba(52, 211, 153, 0.05); border: 1px solid rgba(52, 211, 153, 0.1); border-radius: 12px; padding: 15px; display: inline-block;">
                        <span id="finalUserTag" style="font-weight: 700; color: #fff; font-size: 1rem;">@username</span>
                    </div>
                    <div style="margin-top: 30px;">
                        <button class="btn btn-glass checkout-close" style="padding: 12px 30px;">Return to Site</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', globalModalsHtml);

    // Modal Controls
    const tgModal = document.getElementById('tgModal');
    const trialModal = document.getElementById('trialModal');
    const checkoutModal = document.getElementById('checkoutModal');

    function closeAllModals() {
        document.querySelectorAll('.tg-modal').forEach(m => m.classList.remove('active'));
        document.body.style.overflow = 'auto';
    }

    // Trial Flow Logic
    const btnRequestTrial = document.querySelectorAll('.btn-request-trial');
    const btnVerifyTrial = document.getElementById('btnVerifyTrial');
    const trialStep1 = document.getElementById('trialStep1');
    const trialStep2 = document.getElementById('trialStep2');
    const trialInput = document.getElementById('trialUsernameInput');
    const trialEmail = document.getElementById('trialEmailInput');
    const progress = document.querySelector('.loading-progress-v2');

    btnRequestTrial.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            trialStep1.style.display = 'block';
            trialStep2.style.display = 'none';
            trialModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    });

    btnVerifyTrial.addEventListener('click', () => {
        const userVal = trialInput.value.trim();
        const emailVal = trialEmail.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (userVal.length < 3 || !emailRegex.test(emailVal)) {
            document.getElementById('trialVerifyError').style.display = 'block';
            return;
        }

        btnVerifyTrial.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Verifying Credentials...';
        btnVerifyTrial.disabled = true;

        // Telegram Bot Notification Logic
        const botToken = '8623288303:AAGrpxxqxqtQFvEJ-nicIm0FzPA057o0duM';
        const chatId = '7951353412';

        // Simple HTML formatted message
        const message = `<b>🚀 New Trial Request</b>\n\n` +
            `<b>User:</b> @${userVal}\n` +
            `<b>Email:</b> ${emailVal}\n` +
            `<b>Offer:</b> 24 Hours Free Trial\n` +
            `<b>Time:</b> ${new Date().toLocaleString()}`;

        console.log('Sending notification to Telegram bot...');
        fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: message,
                parse_mode: 'HTML'
            })
        })
            .then(response => {
                console.log('Telegram Response Status:', response.status);
                if (!response.ok) {
                    return response.json().then(err => {
                        console.error('Telegram API Error Detail:', err);
                        throw new Error(err.description);
                    });
                }
                console.log('Telegram notification sent successfully!');
                return response.json();
            })
            .catch(error => {
                console.error('Telegram Bot Error:', error.message);
            });

        setTimeout(() => {
            trialStep1.style.display = 'none';
            trialStep2.style.display = 'block';
            if (document.getElementById('checkoutUserTag')) {
                document.getElementById('checkoutUserTag').innerText = '@' + userVal;
            }
            if (document.getElementById('finalUserTag')) {
                document.getElementById('finalUserTag').innerText = '@' + userVal;
            }
            if (progress) {
                setTimeout(() => progress.style.width = '100%', 50);
            }

            setTimeout(() => {
                trialModal.classList.remove('active');
                checkoutModal.classList.add('active');
                // Reset button for next time
                btnVerifyTrial.innerHTML = 'Verify Username <i class="fas fa-shield-check"></i>';
                btnVerifyTrial.disabled = false;
            }, 1800);
        }, 1500);
    });

    document.getElementById('btnCompleteTrial').addEventListener('click', function () {
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        this.disabled = true;

        setTimeout(() => {
            document.querySelector('.checkout-grid').style.display = 'none';
            document.getElementById('checkoutSuccessView').style.display = 'block';

            // Clean up header for success view
            document.querySelector('.checkout-header').style.opacity = '0.3';
        }, 1200);
    });

    // Universal Close
    document.querySelectorAll('.tg-close').forEach(btn => {
        btn.addEventListener('click', closeAllModals);
    });

    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('tg-modal')) closeAllModals();
    });

    // Telegram Choice Interception
    document.addEventListener('click', (e) => {
        const tgLink = e.target.closest('a[href*="t.me"]');
        if (tgLink && !tgLink.closest('.tg-options')) {
            e.preventDefault();
            tgModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    });
});
