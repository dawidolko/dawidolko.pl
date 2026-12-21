/* The words that type themselves in the head of the gallery page. */
document.addEventListener("DOMContentLoaded", function () {
  if (typeof Typed === "undefined") return;
  new Typed(".header__write", {
    strings: ["Life", "Perspective"],
    typeSpeed: 150,
    backSpeed: 100,
    loop: true,
  });
});
