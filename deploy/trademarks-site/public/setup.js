const promptText = document.getElementById("setup-prompt");
const copyButton = document.getElementById("copy-prompt");
const viewPrompt = document.getElementById("view-prompt");
const confirmation = document.getElementById("copy-success");

function showPrompt() {
  promptText.closest("details").open = true;
  promptText.focus();
}

viewPrompt.addEventListener("click", showPrompt);
if (navigator.clipboard && navigator.clipboard.writeText) {
  viewPrompt.hidden = true;
  copyButton.hidden = false;
  let timer;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(promptText.textContent);
      confirmation.hidden = false;
      clearTimeout(timer);
      timer = setTimeout(() => { confirmation.hidden = true; }, 4000);
    } catch {
      showPrompt();
      const selection = window.getSelection();
      if (selection) selection.selectAllChildren(promptText);
    }
  });
}
