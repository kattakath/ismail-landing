// Progressive enhancement: every page, its menu included, works without this file.
const header = document.querySelector(".site-header");
const nav = document.querySelector(".nav");

// The header is clear at the top of the page. Scrolling down slides it away, scrolling up
// brings it back in yellow. Moves under SLACK pixels are a finger's tremble, not a direction.
const SLACK = 8;
let lastY = window.scrollY;
header.toggleAttribute("data-at-top", lastY < SLACK);

// A menu link scrolls the page by itself, so the header stays until that jump has landed.
let jumping = false;
window.addEventListener("scrollend", () => {
  jumping = false;
});

window.addEventListener(
  "scroll",
  () => {
    // Safari bounces past both ends of a page; the bounce is not a scroll
    const end = document.documentElement.scrollHeight - window.innerHeight;
    const y = Math.min(Math.max(window.scrollY, 0), end);
    if (Math.abs(y - lastY) < SLACK) return;
    header.toggleAttribute("data-at-top", y < SLACK);
    header.toggleAttribute("data-hidden", y > lastY && !jumping);
    lastY = y;
  },
  { passive: true },
);

// The browser opens and closes the phone menu (popover). Two closings it leaves to the page:
// after a link inside it is followed, and when the window grows to the laptop layout.
const closeMenu = () => nav.hidePopover?.();
nav.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  closeMenu();
  jumping = "onscrollend" in window && link.pathname === location.pathname && link.hash !== "";
});
window.matchMedia("(width >= 760px)").addEventListener("change", closeMenu);
