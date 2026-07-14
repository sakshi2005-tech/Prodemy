const hamburger = document.getElementById("hamburger");
const navLinks = document.querySelector(".nav-links");

hamburger.addEventListener("click", () => {
  navLinks.classList.toggle("show");
});


/* =========================
   ADVANCED SCROLL REVEAL
========================= */

const cards = document.querySelectorAll(".card");

// Alternate left & right
cards.forEach((card, index) => {
  if (index % 2 === 0) {
    card.classList.add("left");
  }
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {

      // Add slight stagger delay
      setTimeout(() => {
        entry.target.classList.add("show");
      }, index * 150);

      observer.unobserve(entry.target); // animate only once
    }
  });
}, {
  threshold: 0.15
});

cards.forEach(card => {
  observer.observe(card);
});

