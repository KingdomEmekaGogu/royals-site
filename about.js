// Simple reveal-on-scroll for sections and small interactions
document.addEventListener("DOMContentLoaded", () => {
  const revealEls = document.querySelectorAll(".section, .about-hero, .founder-photo");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => observer.observe(el));

  // Small accessible toggle for the 'Read more' details: keep it keyboard friendly
  const details = document.querySelectorAll(".bio-more");
  details.forEach(d => {
    d.addEventListener("toggle", (e) => {
      if (d.open) d.classList.add("open");
      else d.classList.remove("open");
    });
  });

  // 👉 Typewriter effect for hero title
  const textEl = document.getElementById("typewriter");
  if (textEl) {
    const text = textEl.textContent;
    textEl.textContent = ""; // clear initial text
    let i = 0;
    const speed = 80; // typing speed

    function typeWriter() {
      if (i < text.length) {
        textEl.textContent += text.charAt(i);
        i++;
        setTimeout(typeWriter, speed);
      } else {
        textEl.classList.add("finished"); // switch to black when done
      }
    }
    typeWriter();
  }
});