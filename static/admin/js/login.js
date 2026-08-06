/**
 * Cinematic Login Animations Orchestrator
 * Uses GSAP, Particles.js, and Lottie
 */

document.addEventListener("DOMContentLoaded", () => {
    
    // Ensure GSAP is loaded
    if (typeof gsap === 'undefined') {
        console.error("GSAP is not loaded. Animations will not run.");
        return;
    }

    // --- 3. Glass Card Floating (GSAP) ---
    const cardTl = gsap.timeline({ repeat: -1, ease: "sine.inOut" });
    cardTl.to(".glass-card", { y: -5, duration: 2 })
          .to(".glass-card", { y: 0, duration: 2 })
          .to(".glass-card", { y: 5, duration: 2 })
          .to(".glass-card", { y: 0, duration: 2 });

    // --- 2. Floating Illustration (GSAP) ---
    // If an illustration exists inside the card
    gsap.to(".floating-illustration", {
        y: -12,
        rotation: 2,
        duration: 3,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1
    });
    // Counter rotation loop
    gsap.to(".floating-illustration", {
        rotation: -2,
        duration: 3,
        delay: 3,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1
    });

    // --- 4. Decorative Floating Circles (GSAP) ---
    const circles = document.querySelectorAll(".deco-circle");
    circles.forEach((circle, index) => {
        // Randomize starting values slightly based on index
        const duration = 5 + (index * 2);
        
        // Movement Timeline
        const tlMove = gsap.timeline({ repeat: -1, ease: "sine.inOut" });
        tlMove.to(circle, { y: -30, duration: duration / 2 })
              .to(circle, { x: 20, duration: duration / 2 })
              .to(circle, { y: 0, duration: duration / 2 })
              .to(circle, { x: -20, duration: duration / 2 })
              .to(circle, { x: 0, duration: duration / 2 });
              
        // Opacity Timeline
        gsap.to(circle, {
            opacity: 0.8,
            duration: 4,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1
        });
        
        // Scale Timeline
        gsap.to(circle, {
            scale: 1.15,
            duration: 3.5,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1
        });
    });

    // --- 7. Mouse Glow Tracking ---
    const mouseGlow = document.querySelector('.mouse-glow');
    if (mouseGlow) {
        document.addEventListener('mousemove', (e) => {
            gsap.to(mouseGlow, {
                x: e.clientX,
                y: e.clientY,
                opacity: 0.3,
                duration: 0.5,
                ease: "power2.out"
            });
        });
        
        document.addEventListener('mouseleave', () => {
            gsap.to(mouseGlow, { opacity: 0, duration: 0.5 });
        });
    }

    // --- 6. Particles.js Initialization ---
    if (typeof particlesJS !== 'undefined') {
        particlesJS('particles-js', {
            "particles": {
                "number": { "value": 40, "density": { "enable": true, "value_area": 800 } },
                "color": { "value": "#4361ee" },
                "shape": { "type": "circle" },
                "opacity": { "value": 0.3, "random": true, "anim": { "enable": true, "speed": 1, "opacity_min": 0.1, "sync": false } },
                "size": { "value": 4, "random": true, "anim": { "enable": false } },
                "line_linked": { "enable": true, "distance": 150, "color": "#4361ee", "opacity": 0.2, "width": 1 },
                "move": { "enable": true, "speed": 1, "direction": "none", "random": true, "straight": false, "out_mode": "out", "bounce": false }
            },
            "interactivity": {
                "detect_on": "canvas",
                "events": {
                    "onhover": { "enable": true, "mode": "grab" },
                    "onclick": { "enable": true, "mode": "push" },
                    "resize": true
                },
                "modes": {
                    "grab": { "distance": 140, "line_linked": { "opacity": 0.5 } },
                    "push": { "particles_nb": 4 }
                }
            },
            "retina_detect": true
        });
    }

    // --- 15, 16, 17. Form Submit, Loading, Success, Error ---
    const loginForm = document.getElementById('loginForm');
    const btnSubmit = document.getElementById('btnSubmit');
    const btnText = document.getElementById('btnText');
    const btnSpinner = document.getElementById('btnSpinner');
    const lottieContainer = document.getElementById('lottie-success');
    const formContent = document.getElementById('form-content');

    // Initialize Lottie (Requires lottie-web)
    let successAnim = null;
    if (typeof lottie !== 'undefined' && lottieContainer) {
        successAnim = lottie.loadAnimation({
            container: lottieContainer,
            renderer: 'svg',
            loop: false,
            autoplay: false,
            // Using a public URL for a success checkmark lottie JSON
            path: 'https://assets2.lottiefiles.com/packages/lf20_jbrw3hcz.json' 
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // 15. Loading Animation
            btnText.classList.add('d-none');
            btnSpinner.classList.remove('d-none');
            
            // Checking... text
            const spinnerText = btnSpinner.querySelector('.spinner-text');
            if(spinnerText) spinnerText.textContent = 'Checking...';
            
            btnSubmit.disabled = true;

            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            // Simulate Network Request
            setTimeout(() => {
                // If simulateLogin function exists (auth.js), use it. Otherwise fallback.
                const isValid = typeof simulateLogin === 'function' ? simulateLogin(username, password) : (username === 'admin' && password === 'admin');
                
                if (isValid) {
                    // Success text before transition
                    if(spinnerText) spinnerText.textContent = 'Success!';
                    
                    // 16. Success Animation
                    gsap.to(formContent, {
                        opacity: 0,
                        scale: 0.9,
                        duration: 0.3,
                        onComplete: () => {
                            formContent.style.display = 'none';
                            lottieContainer.style.display = 'block';
                            if (successAnim) successAnim.play();
                            
                            // Redirect after animation
                            setTimeout(() => {
                                window.location.href = loginForm.getAttribute('action');
                            }, 1500);
                        }
                    });
                } else {
                    // 17. Error Animation
                    btnText.classList.remove('d-none');
                    btnSpinner.classList.add('d-none');
                    btnSubmit.disabled = false;
                    
                    const card = document.querySelector('.glass-card');
                    card.classList.add('shake-error');
                    
                    // Show error toast or text
                    if (window.showToast) {
                        window.showToast('Login Failed', 'Invalid username or password.', 'error');
                    }
                    
                    setTimeout(() => {
                        card.classList.remove('shake-error');
                    }, 500);
                }
            }, 1500);
        });
    }

    // --- 18. Dark Mode Transition Logic ---
    const darkModeBtn = document.getElementById('darkModeToggle');
    if (darkModeBtn) {
        darkModeBtn.addEventListener('click', () => {
            // GSAP transition for body background color
            const isDark = document.body.classList.contains('dark-mode');
            
            // The class toggle handles most CSS, but we can animate the particle colors
            if (window.pJSDom && window.pJSDom.length > 0) {
                const pJS = window.pJSDom[0].pJS;
                pJS.particles.color.value = isDark ? "#ffffff" : "#4361ee";
                pJS.particles.line_linked.color = isDark ? "#ffffff" : "#4361ee";
                pJS.fn.particlesRefresh();
            }
        });
    }
});
