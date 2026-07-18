document.addEventListener('DOMContentLoaded', () => {
    // -------------------------------------------------------------
    // 1. MOBILE MENU TOGGLE
    // -------------------------------------------------------------
    const mobileToggle = document.getElementById('mobile-toggle-btn');
    const mobileMenu = document.getElementById('mobile-menu-drawer');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-item');

    if (mobileToggle && mobileMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            mobileMenu.classList.toggle('active');
        });

        // Close drawer when clicking nav items
        mobileNavLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('active');
                mobileMenu.classList.remove('active');
            });
        });
    }

    // -------------------------------------------------------------
    // 2. REAL-TIME HUD CLOCK
    // -------------------------------------------------------------
    const hudClock = document.getElementById('hud-clock');
    function updateClock() {
        if (!hudClock) return;
        const now = new Date();
        const timeString = now.toISOString().slice(11, 19) + ' UTC';
        hudClock.textContent = timeString;
    }
    setInterval(updateClock, 1000);
    updateClock();

    // -------------------------------------------------------------
    // 3. CUSTOM CURSOR WITH EASE-OUT INTERPOLATION
    // -------------------------------------------------------------
    const cursor = document.getElementById('custom-cursor');
    const cursorRing = document.getElementById('custom-cursor-ring');
    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;
    const ease = 0.15; // Inertia coefficient for the cursor ring

    // Only enable custom cursor on non-touch devices
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    
    if (!isTouchDevice && cursor && cursorRing) {
        document.body.style.cursor = 'none'; // Hide default cursor

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Instantly move the core dot
            cursor.style.left = mouseX + 'px';
            cursor.style.top = mouseY + 'px';
        });

        // Add hover effects for links & buttons
        const interactiveElements = document.querySelectorAll('a, button, input, textarea, .skill-tag');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursorRing.style.width = '55px';
                cursorRing.style.height = '55px';
                cursorRing.style.borderColor = '#9A4D87'; // match accent pink
                cursorRing.style.backgroundColor = 'rgba(154, 77, 135, 0.1)';
            });
            el.addEventListener('mouseleave', () => {
                cursorRing.style.width = '36px';
                cursorRing.style.height = '36px';
                cursorRing.style.borderColor = '#5A7FC8'; // match slate blue
                cursorRing.style.backgroundColor = 'transparent';
            });
        });

        // Physics animation loop for trailing ring
        function animateCursor() {
            ringX += (mouseX - ringX) * ease;
            ringY += (mouseY - ringY) * ease;

            cursorRing.style.left = ringX + 'px';
            cursorRing.style.top = ringY + 'px';

            requestAnimationFrame(animateCursor);
        }
        animateCursor();
    } else {
        // Fallback for mobile
        if (cursor) cursor.style.display = 'none';
        if (cursorRing) cursorRing.style.display = 'none';
    }

    // -------------------------------------------------------------
    // 4. INTERACTIVE CANVAS PARTICLE ENGINE
    // -------------------------------------------------------------
    const canvas = document.getElementById('canvas-bg');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let particles = [];
        let connectionDistance = 110;
        let mouseRadius = 180;
        let particleCount = window.innerWidth < 768 ? 40 : 90;

        // Mouse tracking inside canvas space
        let activeMouse = { x: null, y: null };
        window.addEventListener('mousemove', (e) => {
            activeMouse.x = e.clientX;
            activeMouse.y = e.clientY;
        });
        window.addEventListener('mouseleave', () => {
            activeMouse.x = null;
            activeMouse.y = null;
        });

        // Handle Canvas resize
        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            particleCount = window.innerWidth < 768 ? 40 : 90;
            initParticles();
        }
        window.addEventListener('resize', resizeCanvas);

        // Particle Blueprint
        class Particle {
            constructor() {
                this.reset();
            }
            reset() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.vx = (Math.random() - 0.5) * 0.4;
                this.vy = (Math.random() - 0.5) * 0.4;
                this.radius = Math.random() * 2 + 1;
                // Colors matching the slate blue (#5A7FC8) and dark secondary (#252E8A)
                this.color = Math.random() > 0.5 ? 'rgba(90, 127, 200, 0.4)' : 'rgba(37, 46, 138, 0.4)';
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;

                // Bounce off screen boundaries
                if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
                if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;
            }
            draw() {
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
                ctx.fillStyle = this.color;
                ctx.fill();
            }
        }

        function initParticles() {
            particles = [];
            for (let i = 0; i < particleCount; i++) {
                particles.push(new Particle());
            }
        }

        // Loop calculations
        function animateParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            // Update & Draw nodes
            particles.forEach(p => {
                p.update();
                p.draw();
            });

            // Connect neighboring particles and mouse interaction
            for (let i = 0; i < particles.length; i++) {
                for (let j = i + 1; j < particles.length; j++) {
                    const dx = particles[i].x - particles[j].x;
                    const dy = particles[i].y - particles[j].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < connectionDistance) {
                        const alpha = (1 - dist / connectionDistance) * 0.15;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(particles[j].x, particles[j].y);
                        ctx.strokeStyle = `rgba(90, 127, 200, ${alpha})`;
                        ctx.lineWidth = 0.8;
                        ctx.stroke();
                    }
                }

                // Connect to mouse if close
                if (activeMouse.x !== null && activeMouse.y !== null) {
                    const mdx = particles[i].x - activeMouse.x;
                    const mdy = particles[i].y - activeMouse.y;
                    const mdist = Math.sqrt(mdx * mdx + mdy * mdy);

                    if (mdist < mouseRadius) {
                        const malpha = (1 - mdist / mouseRadius) * 0.25;
                        ctx.beginPath();
                        ctx.moveTo(particles[i].x, particles[i].y);
                        ctx.lineTo(activeMouse.x, activeMouse.y);
                        // Draw connection gradient line from particle to mouse in pink accents
                        ctx.strokeStyle = `rgba(154, 77, 135, ${malpha})`;
                        ctx.lineWidth = 1;
                        ctx.stroke();
                    }
                }
            }

            requestAnimationFrame(animateParticles);
        }

        resizeCanvas();
        animateParticles();
    }

    // -------------------------------------------------------------
    // 5. TYPEWRITER CAROUSEL LOOPER
    // -------------------------------------------------------------
    const typewriterTarget = document.getElementById('typewriter-target');
    const roles = ["Full-Stack Developer", "ML Engineer", "UI/UX Designer"];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeDelay = 100;

    function typewriter() {
        if (!typewriterTarget) return;

        const currentRole = roles[roleIndex];
        
        if (isDeleting) {
            typewriterTarget.textContent = currentRole.substring(0, charIndex - 1);
            charIndex--;
            typeDelay = 40; // delete faster
        } else {
            typewriterTarget.textContent = currentRole.substring(0, charIndex + 1);
            charIndex++;
            typeDelay = 120; // type slower
        }

        if (!isDeleting && charIndex === currentRole.length) {
            isDeleting = true;
            typeDelay = 2000; // wait at end of word
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
            typeDelay = 500; // pause before starting next word
        }

        setTimeout(typewriter, typeDelay);
    }
    setTimeout(typewriter, 1000);

    // -------------------------------------------------------------
    // 6. SCROLL REVEAL OBSERVER
    // -------------------------------------------------------------
    const revealElements = document.querySelectorAll('.scroll-reveal');
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.12
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-active');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    revealElements.forEach(el => revealObserver.observe(el));

    // -------------------------------------------------------------
    // 7. CONTACT FORM mock transmission
    // -------------------------------------------------------------
    const contactForm = document.getElementById('contact-form');
    const formSubmitBtn = document.getElementById('form-submit-btn');
    const formStatus = document.getElementById('form-status-msg');

    if (contactForm && formSubmitBtn && formStatus) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Set button to loading state
            formSubmitBtn.disabled = true;
            const originalBtnText = formSubmitBtn.querySelector('.btn-text').textContent;
            formSubmitBtn.querySelector('.btn-text').textContent = 'TRANSMITTING_MESSAGE...';
            formStatus.textContent = '> INITIALIZING SECURE TUNNEL...';
            formStatus.style.color = '#5A7FC8';

            // Simulate server network request latency
            setTimeout(() => {
                formStatus.textContent = '> ENCRYPTING PACKETS...';
                
                setTimeout(() => {
                    formStatus.textContent = '> TRANSMISSION ENVELOPE RECEIVED. STATUS: SUCCESS.';
                    formStatus.style.color = '#ff007f';
                    formSubmitBtn.querySelector('.btn-text').textContent = 'TRANSMIT_COMPLETE';
                    
                    // Reset fields
                    contactForm.reset();
                    
                    // Enable back after 3 seconds
                    setTimeout(() => {
                        formSubmitBtn.disabled = false;
                        formSubmitBtn.querySelector('.btn-text').textContent = originalBtnText;
                        formStatus.textContent = '';
                    }, 3500);

                }, 1000);
            }, 1000);
        });
    }
});
