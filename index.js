// Smooth Rotating Brand Text
const brandText = document.getElementById("brand-text");
const translations = [
  "Royals by Mercyken",    
  "Royaux par Mercyken",   
  "Роялс от Мерсикен",     
  "رويالز باي ميرسيكن",    
  "Reales por Mercyken",
  "Realeza por Mercyken",
  "Konige von Mercyken",
  "Eze nke Mercyken",
  "Oba lati owo Mercyken",
  "Sarki Dagahannun Mercyken"
];

let currentIndex = 0;
function changeBrandText() {
  brandText.style.opacity = 0;
  setTimeout(() => {
    currentIndex = (currentIndex + 1) % translations.length;
    brandText.textContent = translations[currentIndex];
    brandText.style.opacity = 1;
  }, 600);
}
setInterval(changeBrandText, 4000);

// Auto Carousel
const track = document.querySelector(".carousel-track");
const items = document.querySelectorAll(".carousel-item");
let slideIndex = 0;

function moveCarousel() {
  slideIndex = (slideIndex + 1) % items.length;
  track.style.transform = `translateX(-${slideIndex * 100}%)`;
}
setInterval(moveCarousel, 5000);

// Scroll animations
const scrollElements = document.querySelectorAll(".animate-fade, .animate-up");
function checkVisibility() {
  const triggerBottom = window.innerHeight * 0.85;
  scrollElements.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < triggerBottom) {
      el.classList.add("visible");
    }
  });
}
window.addEventListener("scroll", checkVisibility);
window.addEventListener("load", checkVisibility);