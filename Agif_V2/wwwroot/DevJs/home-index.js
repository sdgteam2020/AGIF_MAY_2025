// Initialize page functionality
document.addEventListener('DOMContentLoaded', function () {

    initializeImageSlider();

    initializePdfLinks();

});


// ========================================
// IMAGE SLIDER
// ========================================

function initializeImageSlider() {

    const slides = document.querySelector('.slides');
    const dots = document.querySelectorAll('.dot');

    if (!slides || !dots.length) {

        console.warn('Slider elements not found');

        return;
    }

    let index = 0;

    const totalSlides = dots.length;

    const slideInterval = 3000;


    // Display selected slide
    function showSlide(i) {

        index = (i + totalSlides) % totalSlides;

        slides.style.transform =
            `translateX(${-index * 100}%)`;

        updateActiveDot(index);

    }


    // Update active dot
    function updateActiveDot(activeIndex) {

        dots.forEach((dot, i) => {

            if (i === activeIndex) {

                dot.classList.add('active');

            } else {

                dot.classList.remove('active');

            }

        });

    }


    // Start automatic slider
    function startAutoPlay() {

        return setInterval(() => {

            showSlide(index + 1);

        }, slideInterval);

    }


    // Stop automatic slider
    function stopAutoPlay(intervalId) {

        clearInterval(intervalId);

    }


    // Show initial slide
    showSlide(0);

    let autoPlayInterval = startAutoPlay();


    // Handle dot clicks
    dots.forEach((dot, i) => {

        dot.addEventListener('click', function () {

            stopAutoPlay(autoPlayInterval);

            showSlide(i);

            autoPlayInterval = startAutoPlay();

        });

    });


    // Pause slider on mouse hover
    const sliderContainer = document.querySelector('.slider');

    if (sliderContainer) {

        sliderContainer.addEventListener('mouseenter', function () {

            stopAutoPlay(autoPlayInterval);

        });


        sliderContainer.addEventListener('mouseleave', function () {

            stopAutoPlay(autoPlayInterval);

            autoPlayInterval = startAutoPlay();

        });

    }

}


// ========================================
// PDF NAVIGATION WITHOUT URL PREVIEW
// ========================================

function initializePdfLinks() {

    const pdfButtons = document.querySelectorAll(
        '.pdf-link[data-url]'
    );

    pdfButtons.forEach(function (button) {

        button.addEventListener('click', function () {

            const url = this.getAttribute('data-url');

            if (!url) {

                return;

            }

            // Open PDF in a new tab
            window.open(url, '_blank', 'noopener');

        });

    });

}