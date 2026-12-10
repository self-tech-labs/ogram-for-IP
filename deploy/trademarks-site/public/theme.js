const themeKey = "ogram-trademarks-theme";
const storedThemes = ["light", "dark", "auto"];
try {
  const saved = localStorage.getItem(themeKey);
  if (storedThemes.includes(saved)) document.getElementById("theme-" + saved).checked = true;
} catch { /* Browser storage can be disabled. */ }
document.addEventListener("change", event => {
  if (event.target.name === "og-theme") {
    try { localStorage.setItem(themeKey, event.target.value); } catch { /* Keep the in-page choice. */ }
  }
});
