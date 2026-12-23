//**********NAV**********
const nav = document.querySelector(".nav");
const navLinks = document.querySelector(".nav__links");
const navBtn = document.querySelector(".nav__button");
const navOpen = document.querySelector(".nav__open");
const navAll = document.querySelectorAll(".nav__link");

// Keeps the toggle's accessible state in step with the menu it controls, so
// screen readers announce whether the menu is open and not just "button".
const syncNavState = () => {
  const isOpen = navLinks.classList.contains("nav__links--active");
  navBtn.setAttribute("aria-expanded", String(isOpen));
  navBtn.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
};

navBtn.addEventListener("click", () => {
  navLinks.classList.toggle("nav__links--active");
  navOpen.classList.toggle("nav__hide");
  syncNavState();
});

navAll.forEach((el) => {
  el.addEventListener("click", () => {
    navLinks.classList.remove("nav__links--active");
    navOpen.classList.toggle("nav__hide");
    syncNavState();
  });
});

// Escape closes the menu and returns focus to the control that opened it.
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navLinks.classList.contains("nav__links--active")) {
    navLinks.classList.remove("nav__links--active");
    navOpen.classList.toggle("nav__hide");
    syncNavState();
    navBtn.focus();
  }
});

window.addEventListener("scroll", () => {
  if (window.scrollY > 80) {
    nav.classList.add("nav__bgc");
  } else {
    nav.classList.remove("nav__bgc");
  }
});

//**********REVEAL**********
// An observer instead of a scroll handler: nothing on the page is measured while it scrolls.
const showElement = (element) => {
  element.classList.add("active");
  element.style.opacity = "1";
  if (!element.classList.contains("portfolio__box")) element.style.transform = "translateY(0)";
};
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
      showElement(entry.target);
      revealObserver.unobserve(entry.target);
    });
  },
  { rootMargin: "0px 0px -50px 0px" }
);
document.querySelectorAll(".move, .moves").forEach((element) => revealObserver.observe(element));

//**********COPY EMAIL**********
const emailLinks = document.querySelectorAll('a[href^="mailto:"]');
const contactMessage = document.querySelector(".info__message");
const aboutMessage = document.querySelector(".about__message");

emailLinks.forEach((link) => {
  link.addEventListener("click", async (event) => {
    event.preventDefault();
    const email = link.getAttribute("href").replace("mailto:", "");

    try {
      if (window.innerWidth >= 768) {
        await navigator.clipboard.writeText(email);
        if (link.closest(".contact")) {
          contactMessage.style.display = "block";
          setTimeout(() => {
            contactMessage.style.display = "none";
          }, 2000);
        } else if (link.closest(".about")) {
          aboutMessage.style.display = "block";
          setTimeout(() => {
            aboutMessage.style.display = "none";
          }, 2000);
        }
      } else {
        window.location.href = `mailto:${email}`;
      }
    } catch (err) {}
  });
});

//**********FOOTER DATE **********
const currentYear = document.querySelector(".footer__date");
currentYear.innerText = new Date().getFullYear();
