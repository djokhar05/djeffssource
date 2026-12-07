document.getElementById("year").textContent = new Date().getFullYear();

const menuToggle = document.querySelector(".menu-toggle");
const sidebar = document.querySelector(".sidebar");

menuToggle.addEventListener("click", () => {
  const open = sidebar.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});

document.querySelectorAll(".side-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    sidebar.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const reveals = document.querySelectorAll(".reveal");
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
reveals.forEach((element) => revealObserver.observe(element));

const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".side-nav a");
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
      });
    }
  });
}, { rootMargin: "-35% 0px -55%", threshold: 0 });
sections.forEach((section) => sectionObserver.observe(section));

document.querySelectorAll(".project-carousel").forEach((carousel) => {
  const track = carousel.querySelector(".project-track");
  const slides = Array.from(track.querySelectorAll("figure"));
  const previous = carousel.querySelector(".prev");
  const next = carousel.querySelector(".next");
  const count = carousel.querySelector(".carousel-count span");
  let activeIndex = 0;

  const goTo = (index) => {
    activeIndex = (index + slides.length) % slides.length;
    track.scrollTo({
      left: slides[activeIndex].offsetLeft,
      behavior: "smooth"
    });
    count.textContent = String(activeIndex + 1).padStart(2, "0");
  };

  previous.addEventListener("click", () => goTo(activeIndex - 1));
  next.addEventListener("click", () => goTo(activeIndex + 1));

  let scrollTimer;
  track.addEventListener("scroll", () => {
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      const closest = slides.reduce((best, slide, index) => {
        const distance = Math.abs(slide.offsetLeft - track.scrollLeft);
        return distance < best.distance ? { distance, index } : best;
      }, { distance: Infinity, index: 0 });
      activeIndex = closest.index;
      count.textContent = String(activeIndex + 1).padStart(2, "0");
    }, 80);
  });

  track.addEventListener("click", (event) => {
    const slide = event.target.closest("figure");
    if (!slide) return;

    const image = slide.querySelector("img");
    const modal = document.getElementById("image-modal");
    const modalImage = modal.querySelector(".modal-stage img");
    const modalCaption = modal.querySelector(".modal-stage p");
    const images = Array.from(track.querySelectorAll("img"));
    const initialIndex = images.indexOf(image);

    modal.dataset.images = JSON.stringify(images.map((item) => ({
      src: "img/works/original-size/" + item.getAttribute("src").split("/").pop(),
      alt: item.alt
    })));
    modal.dataset.index = String(initialIndex);
    modalImage.src = modal.dataset.images && JSON.parse(modal.dataset.images)[initialIndex].src;
    modalImage.alt = image.alt;
    modalCaption.textContent = image.alt;
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add("open"));
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal-close").focus();
  });
});

const imageModal = document.getElementById("image-modal");
const closeModal = () => {
  imageModal.classList.remove("open");
  window.setTimeout(() => {
    imageModal.hidden = true;
    document.body.style.overflow = "";
  }, 250);
};

imageModal.querySelector(".modal-close").addEventListener("click", closeModal);
const showModalImage = (direction) => {
  if (imageModal.hidden) return;
  const images = JSON.parse(imageModal.dataset.images || "[]");
  if (!images.length) return;

  const currentIndex = Number(imageModal.dataset.index || 0);
  const nextIndex = (currentIndex + direction + images.length) % images.length;
  const modalImage = imageModal.querySelector(".modal-stage img");
  const modalCaption = imageModal.querySelector(".modal-stage p");

  imageModal.dataset.index = String(nextIndex);
  modalImage.src = images[nextIndex].src;
  modalImage.alt = images[nextIndex].alt;
  modalCaption.textContent = images[nextIndex].alt;
};

imageModal.querySelector(".modal-prev").addEventListener("click", () => showModalImage(-1));
imageModal.querySelector(".modal-next").addEventListener("click", () => showModalImage(1));
imageModal.addEventListener("click", (event) => {
  if (event.target === imageModal) closeModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !imageModal.hidden) closeModal();
  if (event.key === "ArrowLeft" && !imageModal.hidden) showModalImage(-1);
  if (event.key === "ArrowRight" && !imageModal.hidden) showModalImage(1);
});

const contactModal = document.getElementById("contact-modal");
const openContactModal = () => {
  contactModal.hidden = false;
  requestAnimationFrame(() => contactModal.classList.add("open"));
  document.body.style.overflow = "hidden";
  contactModal.querySelector(".contact-modal-close").focus();
};
const closeContactModal = () => {
  contactModal.classList.remove("open");
  window.setTimeout(() => {
    contactModal.hidden = true;
    document.body.style.overflow = "";
  }, 250);
};

document.getElementById("start-conversation").addEventListener("click", openContactModal);
contactModal.querySelector(".contact-modal-close").addEventListener("click", closeContactModal);
contactModal.addEventListener("click", (event) => {
  if (event.target === contactModal) closeContactModal();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !contactModal.hidden) closeContactModal();
});
