/**
 * Nature Sanctuary - Image Gallery Application Logic
 * Demonstrating Loops, Functions, Conditionals, Events, and Web APIs.
 */

// 1. Nature Photographic Database
const initialGalleryData = [
  {
    id: 1,
    title: "Majestic Mountain Peaks",
    src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
    description: "A majestic view of snow-capped mountains reaching high into the skies under bright daylight. A testament to nature's grandeur.",
    tags: ["mountain", "peaks", "landscape", "sky", "snow"]
  },
  {
    id: 2,
    title: "Sunlit Forest Path",
    src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
    description: "Sunlight filtering through the dense canopy of a lush green forest, lighting up a peaceful woodland path.",
    tags: ["forest", "trees", "sunlight", "green", "path"]
  },
  {
    id: 3,
    title: "Serene Alpine Lake",
    src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80",
    description: "A tranquil lake mirroring the surrounding mountains and pine trees at sunrise.",
    tags: ["lake", "reflection", "sunrise", "mountains", "serene"]
  },
  {
    id: 4,
    title: "Sweeping Desert Dunes",
    src: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
    description: "Wind-swept sand dunes of a vast desert stretching out under a clear, warm blue sky.",
    tags: ["desert", "sand", "dunes", "warm", "landscape"]
  },
  {
    id: 5,
    title: "Tranquil Ocean Sunset",
    src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    description: "Golden sun beams melting into the calm waves of a peaceful tropical beach during twilight.",
    tags: ["sunset", "beach", "ocean", "waves", "dusk"]
  },
  {
    id: 6,
    title: "Misty Green Valley",
    src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80",
    description: "A dense morning mist settling in a lush valley with rolling hills and distant woodlands.",
    tags: ["mist", "valley", "hills", "green", "morning"]
  }
];

// Initialize Gallery Data from LocalStorage if it exists, otherwise use initial data
let galleryData = JSON.parse(localStorage.getItem('nature_gallery_data')) || initialGalleryData;

// State Variables
let currentImageIndex = 0;      // Index of selected image in the filtered list
let filteredImages = [...galleryData]; // List of images currently matching search query
let searchQuery = "";           // Current text search term

// Slideshow playback settings
let slideshowIntervalId = null;
const slideshowDuration = 4000; // 4 seconds per slide

// Temporary holder for uploaded image data URLs
let pendingUploadImageSrc = "";

// DOM Elements cache
const DOM = {
  mainDisplayImage: document.getElementById('main-display-image'),
  canvasWrapper: document.getElementById('canvas-wrapper'),
  imageTitle: document.getElementById('image-title'),
  imageDescription: document.getElementById('image-description'),
  imageTags: document.getElementById('image-tags'),
  thumbnailsContainer: document.getElementById('thumbnails-container'),
  imageCounterText: document.getElementById('image-counter-text'),
  
  // Controls
  prevBtn: document.getElementById('prev-btn'),
  nextBtn: document.getElementById('next-btn'),
  searchInput: document.getElementById('search-input'),
  
  // Slideshow
  playPauseBtn: document.getElementById('play-pause-btn'),
  playPauseIcon: document.getElementById('play-pause-icon'),
  playPauseText: document.getElementById('play-pause-text'),
  
  // Comments
  reviewsContainer: document.getElementById('reviews-container'),
  reviewForm: document.getElementById('review-submission-form'),
  reviewerName: document.getElementById('reviewer-name'),
  reviewerComment: document.getElementById('reviewer-comment'),
  
  // Upload triggers & inputs
  uploadTriggerBtn: document.getElementById('upload-trigger'),
  fileInput: document.getElementById('file-input'),
  
  // Upload Modal
  uploadModal: document.getElementById('upload-details-modal'),
  uploadImgPreview: document.getElementById('upload-img-preview'),
  imageDetailsForm: document.getElementById('image-details-form'),
  uploadTitleInput: document.getElementById('upload-title'),
  uploadDescriptionInput: document.getElementById('upload-description'),
  uploadTagsInput: document.getElementById('upload-tags'),
  closeUploadModalBtn: document.getElementById('close-upload-modal'),
  cancelUploadBtn: document.getElementById('cancel-upload-btn'),
  
  // Lightbox Modal
  lightboxContainer: document.getElementById('lightbox-container'),
  lightboxImage: document.getElementById('lightbox-image'),
  lightboxTitle: document.getElementById('lightbox-title'),
  lightboxDesc: document.getElementById('lightbox-desc'),
  lightboxCloseBtn: document.getElementById('lightbox-close-btn'),
  lightboxPrevBtn: document.getElementById('lightbox-prev'),
  lightboxNextBtn: document.getElementById('lightbox-next'),
  lightboxTriggerBtn: document.getElementById('lightbox-trigger-btn'),
  
  // Main layout grid
  mainLayoutGrid: document.getElementById('gallery-main-layout')
};

// ==========================================
// 2. Core Rendering Functions
// ==========================================

function initApp() {
  applyFilters(); // Renders thumbnails & displays first image
  setupEventListeners();
}

/**
 * Dynamically render thumbnails in the sidebar.
 * Demonstrates: Loops (forEach) and DOM creation/events.
 */
function renderThumbnails() {
  DOM.thumbnailsContainer.innerHTML = "";

  if (filteredImages.length === 0) {
    DOM.thumbnailsContainer.innerHTML = "<div class='no-reviews-msg'>No matches</div>";
    return;
  }

  // Loop to build thumbnails
  filteredImages.forEach((img, idx) => {
    const card = document.createElement("div");
    card.className = `thumb-card ${idx === currentImageIndex ? "active" : ""}`;
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `Select landscape ${idx + 1}: ${img.title}`);

    const thumbnail = document.createElement("img");
    thumbnail.src = img.src;
    thumbnail.alt = img.title;

    card.appendChild(thumbnail);

    const selectThisImage = () => {
      stopSlideshow();
      displayImage(idx);
    };

    card.addEventListener("click", selectThisImage);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectThisImage();
      }
    });

    DOM.thumbnailsContainer.appendChild(card);
  });
}

/**
 * Display details of active image.
 * Demonstrates: Functions, CSS transition effects, Conditional safety checks.
 */
function displayImage(index) {
  if (filteredImages.length === 0) {
    showNoResultsView(true);
    return;
  }
  
  showNoResultsView(false);

  if (index < 0 || index >= filteredImages.length) {
    return;
  }

  currentImageIndex = index;
  const image = filteredImages[index];

  // Apply smooth transition opacity fade out
  DOM.mainDisplayImage.style.opacity = "0";

  setTimeout(() => {
    DOM.mainDisplayImage.src = image.src;
    DOM.mainDisplayImage.alt = image.title;
    DOM.imageTitle.textContent = image.title;
    DOM.imageDescription.textContent = image.description;
    
    // Render dynamic Tags
    DOM.imageTags.innerHTML = "";
    // Concept: Loop (forEach)
    image.tags.forEach(tag => {
      const tagChip = document.createElement("span");
      tagChip.className = "tag-item";
      tagChip.textContent = `#${tag}`;
      DOM.imageTags.appendChild(tagChip);
    });

    // Update thumbnail highlights
    const allCards = document.querySelectorAll(".thumb-card");
    allCards.forEach((card, idx) => {
      if (idx === currentImageIndex) {
        card.classList.add("active");
        card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        card.classList.remove("active");
      }
    });

    // Update counters
    DOM.imageCounterText.textContent = `${currentImageIndex + 1} / ${filteredImages.length}`;

    // Reload comments for this landscape
    loadReviewsForImage(image.id);

    // Fade image back in
    DOM.mainDisplayImage.style.opacity = "1";
  }, 150);
}

/**
 * Filter the gallery database based on search query parameters.
 * Demonstrates: Conditionals (if statements, Logical operators) and loops (filter).
 */
function applyFilters() {
  const query = DOM.searchInput.value.toLowerCase().trim();
  searchQuery = query;

  // Filter gallery database
  filteredImages = galleryData.filter(img => {
    return !searchQuery || 
      img.title.toLowerCase().includes(searchQuery) ||
      img.description.toLowerCase().includes(searchQuery) ||
      img.tags.some(tag => tag.toLowerCase().includes(searchQuery));
  });

  currentImageIndex = 0;
  
  renderThumbnails();
  displayImage(currentImageIndex);
}

/**
 * Handle "No Search Results" state.
 */
function showNoResultsView(show) {
  if (show) {
    if (!document.getElementById("no-results-panel")) {
      DOM.mainLayoutGrid.style.display = "none";
      
      const noResults = document.createElement("div");
      noResults.id = "no-results-panel";
      noResults.className = "no-results-panel";
      noResults.innerHTML = `
        <div class="no-results-icon" style="font-size: 2.5rem; margin-bottom: 0.5rem;">🍃</div>
        <div class="no-results-title" style="font-family: 'Playfair Display', serif; font-size: 1.5rem; color: #3d5245;">No landscapes found</div>
        <div class="no-results-text" style="color: #6b756f; margin-bottom: 1rem;">We couldn't find any scenery matching "${DOM.searchInput.value}".</div>
        <button class="btn-submit" id="reset-search-btn">Reset Search</button>
      `;
      
      DOM.mainLayoutGrid.parentNode.insertBefore(noResults, DOM.mainLayoutGrid);
      
      document.getElementById("reset-search-btn").addEventListener("click", () => {
        DOM.searchInput.value = "";
        applyFilters();
      });
    }
  } else {
    DOM.mainLayoutGrid.style.display = "grid";
    const panel = document.getElementById("no-results-panel");
    if (panel) panel.remove();
  }
}

// ==========================================
// 3. Navigation & Carousel Logic
// ==========================================

function nextImage() {
  if (filteredImages.length === 0) return;
  
  let nextIdx = currentImageIndex + 1;
  if (nextIdx >= filteredImages.length) {
    nextIdx = 0;
  }
  displayImage(nextIdx);
}

function prevImage() {
  if (filteredImages.length === 0) return;
  
  let prevIdx = currentImageIndex - 1;
  if (prevIdx < 0) {
    prevIdx = filteredImages.length - 1;
  }
  displayImage(prevIdx);
}

// ==========================================
// 4. Autoplay Slideshow Logic
// ==========================================

function toggleSlideshow() {
  if (slideshowIntervalId) {
    stopSlideshow();
  } else {
    startSlideshow();
  }
}

function startSlideshow() {
  if (filteredImages.length === 0) return;
  
  DOM.playPauseBtn.classList.add("active");
  DOM.playPauseText.textContent = "Pause";
  // Change to pause icon
  DOM.playPauseIcon.innerHTML = `<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>`;

  slideshowIntervalId = setInterval(() => {
    nextImage();
  }, slideshowDuration);
}

function stopSlideshow() {
  if (slideshowIntervalId) {
    clearInterval(slideshowIntervalId);
    slideshowIntervalId = null;
  }

  DOM.playPauseBtn.classList.remove("active");
  DOM.playPauseText.textContent = "Autoplay";
  // Change back to play icon
  DOM.playPauseIcon.innerHTML = `<path d="M8 5v14l11-7z"/>`;
}

// ==========================================
// 5. Interactive Reviews & Guest Comments
// ==========================================

function loadReviewsForImage(imageId) {
  DOM.reviewsContainer.innerHTML = "";

  const reviewsKey = `nature_reviews_${imageId}`;
  const reviews = JSON.parse(localStorage.getItem(reviewsKey)) || [];

  if (reviews.length === 0) {
    DOM.reviewsContainer.innerHTML = "<div class='no-reviews-msg'>No comments yet. Share your thoughts!</div>";
    return;
  }

  reviews.forEach(rev => {
    const revCard = document.createElement("div");
    revCard.className = "review-item";

    revCard.innerHTML = `
      <div class="review-item-header">
        <span class="review-author">${escapeHtml(rev.author)}</span>
        <span class="review-time">${timeAgo(new Date(rev.timestamp))}</span>
      </div>
      <p class="review-text">${escapeHtml(rev.comment)}</p>
    `;

    DOM.reviewsContainer.appendChild(revCard);
  });
}

function handleReviewSubmission(event) {
  event.preventDefault();
  
  if (filteredImages.length === 0) return;
  
  const authorName = DOM.reviewerName.value.trim();
  const commentText = DOM.reviewerComment.value.trim();
  
  if (!authorName || !commentText) return;

  const currentImage = filteredImages[currentImageIndex];
  const reviewsKey = `nature_reviews_${currentImage.id}`;
  
  const newReview = {
    author: authorName,
    comment: commentText,
    timestamp: new Date().toISOString()
  };

  const reviews = JSON.parse(localStorage.getItem(reviewsKey)) || [];
  reviews.push(newReview);
  localStorage.setItem(reviewsKey, JSON.stringify(reviews));

  DOM.reviewerName.value = "";
  DOM.reviewerComment.value = "";

  loadReviewsForImage(currentImage.id);
}

// ==========================================
// 6. Custom Upload & Modal Logic
// ==========================================

function setupUploadHandlers() {
  // Trigger file click
  DOM.uploadTriggerBtn.addEventListener("click", () => DOM.fileInput.click());

  // File selection
  DOM.fileInput.addEventListener("change", (e) => {
    if (e.target.files.length > 0) {
      processSelectedFile(e.target.files[0]);
    }
  });

  // Submit modal form
  DOM.imageDetailsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    handleUploadDetailsSubmit();
  });
  
  // Close triggers
  const hideUploadModal = () => DOM.uploadModal.classList.remove("active");
  DOM.closeUploadModalBtn.addEventListener("click", hideUploadModal);
  DOM.cancelUploadBtn.addEventListener("click", hideUploadModal);
}

function processSelectedFile(file) {
  if (!file.type.startsWith('image/')) {
    alert("Please upload a valid image file.");
    return;
  }

  const reader = new FileReader();
  reader.readAsDataURL(file);
  
  reader.onload = function() {
    pendingUploadImageSrc = reader.result;
    
    DOM.uploadImgPreview.src = pendingUploadImageSrc;
    DOM.uploadModal.classList.add("active");
  };
}

function handleUploadDetailsSubmit() {
  const title = DOM.uploadTitleInput.value.trim();
  const description = DOM.uploadDescriptionInput.value.trim() || "A custom nature scene.";
  const tagsText = DOM.uploadTagsInput.value.trim();

  if (!title || !pendingUploadImageSrc) return;

  const tags = tagsText ? 
    tagsText.split(",").map(t => t.trim().toLowerCase()).filter(t => t.length > 0) : 
    ["nature", "landscape"];

  const newId = galleryData.length > 0 ? Math.max(...galleryData.map(img => img.id)) + 1 : 1;
  const newImage = {
    id: newId,
    title: title,
    src: pendingUploadImageSrc,
    description: description,
    tags: tags
  };

  galleryData.push(newImage);
  localStorage.setItem('nature_gallery_data', JSON.stringify(galleryData));

  DOM.imageDetailsForm.reset();
  DOM.uploadModal.classList.remove("active");
  pendingUploadImageSrc = "";

  applyFilters();
  
  // Display the newly uploaded image directly
  const newImgIdx = filteredImages.findIndex(img => img.id === newId);
  if (newImgIdx !== -1) {
    displayImage(newImgIdx);
  }
}

// ==========================================
// 7. Lightbox Modal Logic
// ==========================================

function openLightbox() {
  if (filteredImages.length === 0) return;
  
  const currentImage = filteredImages[currentImageIndex];
  DOM.lightboxImage.src = currentImage.src;
  DOM.lightboxTitle.textContent = currentImage.title;
  DOM.lightboxDesc.textContent = currentImage.description;
  
  DOM.lightboxContainer.classList.add("active");
  stopSlideshow();
}

function closeLightbox() {
  DOM.lightboxContainer.classList.remove("active");
}

function navigateLightbox(direction) {
  if (direction === "next") {
    let nextIdx = currentImageIndex + 1;
    if (nextIdx >= filteredImages.length) nextIdx = 0;
    currentImageIndex = nextIdx;
  } else {
    let prevIdx = currentImageIndex - 1;
    if (prevIdx < 0) prevIdx = filteredImages.length - 1;
    currentImageIndex = prevIdx;
  }
  
  const currentImage = filteredImages[currentImageIndex];
  DOM.lightboxImage.src = currentImage.src;
  DOM.lightboxTitle.textContent = currentImage.title;
  DOM.lightboxDesc.textContent = currentImage.description;
  
  displayImage(currentImageIndex);
}

// ==========================================
// 8. Event Binding
// ==========================================

function setupEventListeners() {
  // Arrow buttons
  DOM.prevBtn.addEventListener("click", () => {
    stopSlideshow();
    prevImage();
  });
  DOM.nextBtn.addEventListener("click", () => {
    stopSlideshow();
    nextImage();
  });

  // Autoplay trigger
  DOM.playPauseBtn.addEventListener("click", toggleSlideshow);

  // Search input typing
  DOM.searchInput.addEventListener("input", applyFilters);

  // Key navigation
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      DOM.uploadModal.classList.remove("active");
    }
    if (e.key === "ArrowRight") {
      if (DOM.lightboxContainer.classList.contains("active")) {
        navigateLightbox("next");
      } else {
        stopSlideshow();
        nextImage();
      }
    }
    if (e.key === "ArrowLeft") {
      if (DOM.lightboxContainer.classList.contains("active")) {
        navigateLightbox("prev");
      } else {
        stopSlideshow();
        prevImage();
      }
    }
  });

  // Lightbox close & triggers
  DOM.lightboxTriggerBtn.addEventListener("click", openLightbox);
  DOM.lightboxCloseBtn.addEventListener("click", closeLightbox);
  
  DOM.lightboxContainer.addEventListener("click", (e) => {
    if (e.target === DOM.lightboxContainer || e.target.classList.contains("lightbox-content-wrapper")) {
      closeLightbox();
    }
  });

  DOM.lightboxPrevBtn.addEventListener("click", () => navigateLightbox("prev"));
  DOM.lightboxNextBtn.addEventListener("click", () => navigateLightbox("next"));

  // Form submit
  DOM.reviewForm.addEventListener("submit", handleReviewSubmission);

  // Setup upload handlers
  setupUploadHandlers();
}

// ==========================================
// 9. Utilities
// ==========================================

function escapeHtml(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

function timeAgo(date) {
  const seconds = Math.floor((new Date() - date) / 1000);
  let interval = Math.floor(seconds / 31536000);

  if (interval >= 1) return `${interval}y ago`;
  interval = Math.floor(seconds / 2592000);
  if (interval >= 1) return `${interval}mo ago`;
  interval = Math.floor(seconds / 86400);
  if (interval >= 1) return `${interval}d ago`;
  interval = Math.floor(seconds / 3600);
  if (interval >= 1) return `${interval}h ago`;
  interval = Math.floor(seconds / 60);
  if (interval >= 1) return `${interval}m ago`;
  return "just now";
}

window.addEventListener("DOMContentLoaded", initApp);
