const carousel = document.getElementById('carousel');
const prevBtn = document.getElementById('carouselPrev');
const nextBtn = document.getElementById('carouselNext');

// 1. Replicate cards to create a continuous loop
const originalCards = Array.from(carousel.querySelectorAll('.equipment-card'));
const originalCount = originalCards.length;

// Clone 4 times so we have 5 sets total to provide a huge scroll buffer
originalCards.forEach(card => carousel.appendChild(card.cloneNode(true)));
originalCards.forEach(card => carousel.appendChild(card.cloneNode(true)));
originalCards.forEach(card => carousel.appendChild(card.cloneNode(true)));
originalCards.forEach(card => carousel.appendChild(card.cloneNode(true)));

let originalSetWidth = 0;

function getItemWidth() {
  const card = carousel.querySelector('.equipment-card');
  if (!card) return 362;
  const style = getComputedStyle(carousel);
  const gap = parseInt(style.gap) || 20;
  return card.offsetWidth + gap;
}

function initCarousel() {
  const itemWidth = getItemWidth();
  originalSetWidth = itemWidth * originalCount;

  // Calculate dynamic padding to perfectly center the active cards
  const containerWidth = Math.min(1500, window.innerWidth - 60);
  let count = Math.floor((containerWidth + 20) / itemWidth);
  if (count < 1) count = 1;
  const activeBlockWidth = count * itemWidth - 20;
  const leftOffset = (window.innerWidth - activeBlockWidth) / 2;

  carousel.style.scrollPaddingLeft = `${leftOffset}px`;
  carousel.style.scrollPaddingRight = `${leftOffset}px`;

  // Start in the 3rd set (safe middle zone with 2 full sets on either side)
  let targetScroll = (originalSetWidth * 2) - leftOffset;

  carousel.style.scrollSnapType = 'none';
  carousel.scrollLeft = targetScroll;

  setTimeout(() => {
    carousel.style.scrollSnapType = 'x mandatory';
    updateOpacity();
  }, 50);
}

// Call init on load and resize
window.addEventListener('load', initCarousel);
window.addEventListener('resize', () => {
  initCarousel();
  updateOpacity();
});

// Shared drag state
let isDragging = false;
let scrollTimeout;

// 2. Loop logic on scroll (Debounced for smooth mobile momentum)
carousel.addEventListener('scroll', () => {
  if (originalSetWidth === 0) return;
  updateOpacity();

  clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    // Only jump when scrolling has completely stopped
    if (!isDragging) {
      if (carousel.scrollLeft < originalSetWidth) {
        carousel.style.scrollSnapType = 'none';
        carousel.scrollLeft += (originalSetWidth * 2);
        carousel.style.scrollSnapType = 'x mandatory';
      }
      else if (carousel.scrollLeft > originalSetWidth * 3) {
        carousel.style.scrollSnapType = 'none';
        carousel.scrollLeft -= (originalSetWidth * 2);
        carousel.style.scrollSnapType = 'x mandatory';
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

// 4. Precise opacity calculation based on dynamic container block
function updateOpacity() {
  const itemWidth = getItemWidth();
  const containerWidth = Math.min(1500, window.innerWidth - 60);
  let count = Math.floor((containerWidth + 20) / itemWidth);
  if (count < 1) count = 1;

  const activeBlockWidth = count * itemWidth - 20;
  const leftOffset = (window.innerWidth - activeBlockWidth) / 2;

  const activeLeft = leftOffset;
  const activeRight = leftOffset + activeBlockWidth;

  const allCards = carousel.querySelectorAll('.equipment-card');
  allCards.forEach(card => {
    const rect = card.getBoundingClientRect();

    // A card is active if it perfectly aligns within the centered block bounds
    if (rect.left >= activeLeft - 5 && rect.right <= activeRight + 5) {
      card.classList.add('is-visible');
    } else {
      card.classList.remove('is-visible');
    }
  });
}

// Initial opacity update
updateOpacity();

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
    carousel.style.scrollSnapType = 'none';
    carousel.scrollLeft += (originalSetWidth * 2);
    carousel.style.scrollSnapType = 'x mandatory';
  } else if (carousel.scrollLeft > originalSetWidth * 3) {
    carousel.style.scrollSnapType = 'none';
    carousel.scrollLeft -= (originalSetWidth * 2);
    carousel.style.scrollSnapType = 'x mandatory';
  }
}

carousel.addEventListener('mousedown', (e) => {
  isDragging = true;
  carousel.classList.add('is-dragging');
  carousel.style.scrollSnapType = 'none';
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

// Accordion
document.querySelectorAll('.accordion__header').forEach(header => {
  header.addEventListener('click', () => {
    const item = header.parentElement;
    const wasActive = item.classList.contains('active');
    document.querySelectorAll('.accordion__item').forEach(i => i.classList.remove('active'));
    if (!wasActive) item.classList.add('active');
  });
});

// 6. Gallery: fill last row if odd number of images in 2-column layout
function fillGalleryLastRow() {
  const gallery = document.querySelector('.gallery__masonry');
  if (!gallery) return;

  // Remove any previously added filler
  const existing = gallery.querySelector('.gallery__filler');
  if (existing) existing.remove();

  // Only add filler in 2-column layout (≤768px)
  if (window.innerWidth > 768) return;

  const items = gallery.querySelectorAll('.gallery__masonry-item:not(.gallery__filler)');
  if (items.length % 2 !== 0) {
    // Find the item with the lowest order (first visible)
    let firstItem = items[0];
    let lowestOrder = Infinity;
    items.forEach(item => {
      const order = parseInt(getComputedStyle(item).order) || 0;
      if (order < lowestOrder) {
        lowestOrder = order;
        firstItem = item;
      }
    });

    const clone = firstItem.cloneNode(true);
    clone.classList.add('gallery__filler');
    clone.style.order = '9999'; // Always last
    gallery.appendChild(clone);
  }
}

window.addEventListener('load', fillGalleryLastRow);
window.addEventListener('resize', fillGalleryLastRow);

// 7. Smooth scroll to sections with sticky header offset
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (e) => {
    const targetId = link.getAttribute('href');
    if (targetId === '#' || targetId === '#back-to-top') {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
      return;
    }
    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();
    const header = document.getElementById('header');
    const headerHeight = header ? header.offsetHeight : 0;
    const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;

    window.scrollTo({
      top: targetPosition,
      behavior: 'smooth'
    });
  });
});
