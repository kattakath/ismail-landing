// Progressive enhancement: every page, its menu included, works without this file.
const header = document.querySelector(".site-header");
const nav = document.querySelector(".nav");

// The header is clear over the top of the page and turns yellow once the page scrolls.
const markTop = () => header.toggleAttribute("data-at-top", window.scrollY <= 8);
markTop();
window.addEventListener("scroll", markTop, { passive: true });

// The browser opens and closes the phone menu (popover). Two closings it leaves to the page:
// after a link inside it is followed, and when the window grows to the laptop layout.
const closeMenu = () => nav.hidePopover?.();
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
window.matchMedia("(width >= 760px)").addEventListener("change", closeMenu);
