const navToggle = document.querySelector(".nav-toggle");
const navigationLinks = document.querySelector(".navigation-links");

if (navToggle && navigationLinks) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navigationLinks.classList.toggle("is-open", !isOpen);
  });

  navigationLinks.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation menu");
      navigationLinks.classList.remove("is-open");
    }
  });
}

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

// Central project image configuration.
// Add your images to the images folder and change these filenames in one place.
const projectImages = {
  "logic-gates": "images/logic-gates-project.jpg",
  "hour-of-ai": "images/hour-of-ai-project.jpg",
  robotics: "images/robotics-project.jpg"
};

document.querySelectorAll("[data-project-image]").forEach((image) => {
  const projectKey = image.dataset.projectImage;
  if (!projectKey || !projectImages[projectKey]) return;

  image.addEventListener("load", () => {
    image.classList.add("is-loaded");
    image.closest(".card-art")?.classList.add("has-project-image");
  });
  image.addEventListener("error", () => {
    image.hidden = true;
    image.closest(".card-art")?.classList.add("project-image-missing");
    image.closest(".video-thumbnail")?.classList.add("thumbnail-missing");
  });
  image.src = projectImages[projectKey];
});
