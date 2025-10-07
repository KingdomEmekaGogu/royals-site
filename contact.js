// ============================
// Hero text animation
// ============================
document.addEventListener("DOMContentLoaded", () => {
  const element = document.getElementById("contact-brand");
  const finalText = "LET'S TALK ELEGANCE"; // your headline
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  
  let iteration = 0;

  const interval = setInterval(() => {
    element.innerText = finalText
      .split("")
      .map((letter, index) => {
        if (index < iteration) {
          return finalText[index];
        }
        if (letter === " ") {
          return " ";
        }
        return letters[Math.floor(Math.random() * letters.length)];
      })
      .join("");

    if (iteration >= finalText.length) {
      clearInterval(interval);
    }

    iteration += 1 / 2; // adjust speed
  }, 50);
});

// ============================
// FAQ Accordion
// ============================
const faqItems = document.querySelectorAll(".faq-item");

faqItems.forEach(item => {
  const question = item.querySelector(".faq-question");

  question.addEventListener("click", () => {
    // Close all others
    faqItems.forEach(i => {
      if (i !== item) {
        i.classList.remove("active");
        i.querySelector(".icon").textContent = "+";
      }
    });

    // Toggle current
    item.classList.toggle("active");
    const icon = question.querySelector(".icon");
    icon.textContent = item.classList.contains("active") ? "-" : "+";
  });
});

// ============================
// Scroll animations
// ============================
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