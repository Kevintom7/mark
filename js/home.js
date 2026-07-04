


//Home carousel js


const carousel = document.querySelector('.carosall');
const prevBtn = document.querySelector('.arrow.prev');
const nextBtn = document.querySelector('.arrow.next');

// 1. Replicate cards to create a continuous loop
const originalCards = Array.from(carousel.querySelectorAll('.card'));
const originalCount = originalCards.length;

// Clone 4 times so we have 5 sets total to provide a huge scroll buffer
originalCards.forEach(card => carousel.appendChild(card.cloneNode(true)));
originalCards.forEach(card => carousel.appendChild(card.cloneNode(true)));
originalCards.forEach(card => carousel.appendChild(card.cloneNode(true)));
originalCards.forEach(card => carousel.appendChild(card.cloneNode(true)));

let originalSetWidth = 0;

// Reference design shows exactly 4 full-opacity cards at once, regardless
// of how wide the carousel container itself is (it can be full-bleed with
// extra cards peeking in from the edges).
const MAX_VISIBLE_CARDS = 3;

// Instantly repositions the carousel with NO animation, even though the
// CSS has `scroll-behavior: smooth`. Without this, every "invisible" loop
// jump gets smooth-animated by the browser and becomes a very visible
// slide backward/forward.
function jumpTo(newScrollLeft) {
  carousel.style.scrollSnapType = 'none';
  carousel.style.scrollBehavior = 'auto';
  carousel.scrollLeft = newScrollLeft;
  // Force a reflow so the browser applies the instant jump before we
  // switch snapping/behavior back on.
  void carousel.offsetHeight;
  carousel.style.scrollBehavior = 'smooth';
  carousel.style.scrollSnapType = 'x mandatory';
}

function getItemWidth() {
  const card = carousel.querySelector('.card');
  if (!card) return 476; // 446 card + 30 gap fallback
  const style = getComputedStyle(carousel);
  const gap = parseInt(style.gap) || 30;   // was 24
  return card.offsetWidth + gap;
}

function initCarousel() {
  const itemWidth = getItemWidth();
  originalSetWidth = itemWidth * originalCount;

  const containerWidth = carousel.clientWidth;
  let count = Math.floor((containerWidth + 30) / itemWidth);   // was +24
  if (count < 1) count = 1;
  if (count > MAX_VISIBLE_CARDS) count = MAX_VISIBLE_CARDS;
  const activeBlockWidth = count * itemWidth - 30;             // was -24
  const leftOffset = (containerWidth - activeBlockWidth) / 2;

  carousel.style.scrollPaddingLeft = `${leftOffset}px`;
  carousel.style.scrollPaddingRight = `${leftOffset}px`;

  let targetScroll = (originalSetWidth * 2) - leftOffset;

  jumpTo(targetScroll);
  updateActive();
}

// Call init on load and resize
window.addEventListener('load', initCarousel);
window.addEventListener('resize', () => {
  initCarousel();
  updateActive();
});

// Shared drag state
let isDragging = false;
let scrollTimeout;

// 2. Loop logic on scroll (debounced for smooth mobile momentum)
carousel.addEventListener('scroll', () => {
  if (originalSetWidth === 0) return;
  updateActive();

  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    // Only jump when scrolling has completely stopped
    if (!isDragging) {
      if (carousel.scrollLeft < originalSetWidth) {
        jumpTo(carousel.scrollLeft + (originalSetWidth * 2));
      }
      else if (carousel.scrollLeft > originalSetWidth * 3) {
        jumpTo(carousel.scrollLeft - (originalSetWidth * 2));
      }
    }
  }, 100);
}, { passive: true });

// 3. Navigation Buttons
prevBtn.addEventListener('click', () => {
  carousel.scrollBy({ left: -getItemWidth(), behavior: 'smooth' });
});

nextBtn.addEventListener('click', () => {
  carousel.scrollBy({ left: getItemWidth(), behavior: 'smooth' });
});

// 4. Precise "active" calculation based on dynamic container block
function updateActive() {
  const itemWidth = getItemWidth();
  const containerWidth = carousel.clientWidth;

  let count = Math.floor((containerWidth + 30) / itemWidth);
  if (count < 1) count = 1;
  if (count > MAX_VISIBLE_CARDS) count = MAX_VISIBLE_CARDS;

  const activeBlockWidth = count * itemWidth - 30;
  const leftOffset = (containerWidth - activeBlockWidth) / 2;

  const activeStart = carousel.scrollLeft + leftOffset;
  const activeEnd = activeStart + activeBlockWidth;

  const allCards = carousel.querySelectorAll('.card');
  allCards.forEach(card => {
    const cardLeft = card.offsetLeft;              // relative to .carosall now that it's position:relative
    const cardRight = cardLeft + card.offsetWidth;

    if (cardLeft >= activeStart - 5 && cardRight <= activeEnd + 5) {
      card.classList.add('active');
    } else {
      card.classList.remove('active');
    }
  });
}

// Initial active update
updateActive();

// 5. Mouse Drag functionality
let dragStartX = 0;
let dragScrollLeft = 0;

function endDrag() {
  if (!isDragging) return;
  isDragging = false;
  carousel.classList.remove('is-dragging');
  carousel.style.scrollSnapType = 'x mandatory';

  // Perform loop jump check after drag ends
  if (carousel.scrollLeft < originalSetWidth) {
    jumpTo(carousel.scrollLeft + (originalSetWidth * 2));
  } else if (carousel.scrollLeft > originalSetWidth * 3) {
    jumpTo(carousel.scrollLeft - (originalSetWidth * 2));
  }
}

carousel.addEventListener('mousedown', (e) => {
  isDragging = true;
  carousel.classList.add('is-dragging');
  carousel.style.scrollSnapType = 'none';
  carousel.style.scrollBehavior = 'auto';
  dragStartX = e.pageX;
  dragScrollLeft = carousel.scrollLeft;
});

carousel.addEventListener('mouseleave', endDrag);
carousel.addEventListener('mouseup', endDrag);

carousel.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  e.preventDefault();
  const walk = e.pageX - dragStartX;
  carousel.scrollLeft = dragScrollLeft - walk;
});

// Prevent accidental link/card clicks after dragging
carousel.addEventListener('click', (e) => {
  if (carousel.classList.contains('was-dragged')) {
    e.preventDefault();
    e.stopPropagation();
    carousel.classList.remove('was-dragged');
  }
}, true);


// Back to top
document.getElementById("goTop").addEventListener("click", () => {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

// FAQ
document.addEventListener("DOMContentLoaded", () => {

    const faqItems = document.querySelectorAll(".quest");

    faqItems.forEach(item => {

        const title = item.querySelector(".faq-list-title");

        title.addEventListener("click", () => {

            const isActive = item.classList.contains("active");

            // Close all FAQs and reset icons
            faqItems.forEach(i => {
                i.classList.remove("active");

                const icon = i.querySelector(".faq-list-title img");
                icon.src = "images/plus.svg";
                icon.alt = "Expand";
            });

            // Open clicked FAQ and change icon
            if (!isActive) {
                item.classList.add("active");

                const icon = item.querySelector(".faq-list-title img");
                icon.src = "images/minus.svg";
                icon.alt = "Collapse";
            }

        });

    });

});