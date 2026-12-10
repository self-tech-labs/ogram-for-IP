const menu = document.querySelector(".site-menu");
const trigger = document.querySelector(".menu-trigger");
const appearance = document.querySelector(".appearance-menu");
const smallScreen = window.matchMedia("(max-width: 1100px)");

if (typeof menu.showModal === "function") {
  trigger.hidden = false;
  trigger.addEventListener("click", () => {
    appearance.open = false;
    menu.showModal();
  });
  menu.addEventListener("click", event => {
    if (event.target === menu) {
      const box = menu.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right) menu.close();
    }
  });
  smallScreen.addEventListener("change", () => {
    if (!smallScreen.matches && menu.open) menu.close();
  });
}

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && appearance.open) {
    appearance.open = false;
    appearance.querySelector("summary").focus();
  }
});
function closeOutsideAppearance(event) {
  if (!appearance.contains(event.target)) appearance.open = false;
}
document.addEventListener("pointerdown", closeOutsideAppearance);
document.addEventListener("focusin", closeOutsideAppearance);

const themeButtons = menu.querySelectorAll("[data-theme]");
function markTheme() {
  const selected = appearance.querySelector("input:checked").value;
  for (const button of themeButtons) button.setAttribute("aria-pressed", String(button.dataset.theme === selected));
}
for (const button of themeButtons) {
  button.addEventListener("click", () => document.getElementById("theme-" + button.dataset.theme).click());
}
appearance.addEventListener("change", () => {
  markTheme();
  if (appearance.open) {
    appearance.open = false;
    appearance.querySelector("summary").focus();
  }
});
markTheme();

function keepSection() {
  for (const link of document.querySelectorAll("header a[hreflang]")) link.hash = location.hash;
}
keepSection();
window.addEventListener("hashchange", keepSection);
