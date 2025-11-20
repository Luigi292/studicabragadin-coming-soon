document.addEventListener('DOMContentLoaded', function() {
    // 1. CACHE DOM ELEMENTS
    const navbar = document.querySelector('.navbar');
    const hamburger = document.querySelector('.hamburger');
    const slides = document.querySelectorAll('.slide');
    let currentSlide = 0;
    let carouselInterval;

    // 2. MOBILE MENU SYSTEM
    if (hamburger) {
        hamburger.addEventListener('click', function(e) {
            e.stopPropagation();
            navbar.classList.toggle('active');
            
            if (navbar.classList.contains('active')) {
                clearInterval(carouselInterval);
            } else {
                startCarousel();
            }
        });

        document.addEventListener('click', function(e) {
            if (!navbar.contains(e.target) && !hamburger.contains(e.target)) {
                navbar.classList.remove('active');
            }
        });
    }

    // 3. STICKY NAVBAR
    let lastScrollY = window.scrollY;
    let ticking = false;
    
    window.addEventListener('scroll', function() {
        lastScrollY = window.scrollY;
        if (!ticking) {
            window.requestAnimationFrame(function() {
                navbar.classList.toggle('sticky', lastScrollY > navbar.offsetTop);
                ticking = false;
            });
            ticking = true;
        }
    });

    // 4. ENHANCED CAROUSEL SYSTEM
    function loadSlideImage(slide) {
        if (!slide.dataset.src || slide.classList.contains('loaded')) return;
        
        return new Promise((resolve) => {
            const img = new Image();
            img.src = slide.dataset.src;
            img.onload = function() {
                slide.style.backgroundImage = `url('${slide.dataset.src}')`;
                slide.classList.add('loaded');
                resolve();
            };
            img.onerror = resolve;
        });
    }

    async function showSlide(index) {
        // Hide all slides
        slides.forEach(slide => {
            slide.classList.remove('active');
        });
        
        // Show the selected slide
        slides[index].classList.add('active');
    }

    async function rotateCarousel() {
        // Move to next slide
        currentSlide = (currentSlide + 1) % slides.length;
        
        // Show new slide
        await showSlide(currentSlide);
        
        // Preload next slide
        const nextSlide = (currentSlide + 1) % slides.length;
        loadSlideImage(slides[nextSlide]);
    }

    function startCarousel() {
        if (slides.length > 1) {
            clearInterval(carouselInterval);
            carouselInterval = setInterval(rotateCarousel, 5000);
        }
    }

    async function initializeCarousel() {
        if (slides.length > 0) {
            // Immediately load and show first slide
            await loadSlideImage(slides[0]);
            slides[0].classList.add('active');
            
            // Preload second slide if exists
            if (slides.length > 1) {
                await loadSlideImage(slides[1]);
                
                // Start carousel after initial delay
                setTimeout(() => {
                    startCarousel();
                }, 3000);
            }
        }
    }

    // 5. INITIALIZATION
    initializeCarousel();

    // Pause carousel when tab is inactive
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            clearInterval(carouselInterval);
        } else {
            startCarousel();
        }
    });

    // Cleanup on window unload
    window.addEventListener('beforeunload', function() {
        clearInterval(carouselInterval);
    });
});