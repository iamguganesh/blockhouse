// Some browsers only offer their own Share or Install menu.
let offer;
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  offer = event;
});
window.addEventListener("appinstalled", () => { offer = null; });

export function installOptions(panel, close, note) {
  if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone)
    return [];
  const ios = /iPhone|iPod|iPad/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function instructions() {
    const steps = ios
      ? "Open this page in Safari. Tap Share, then Add to Home Screen. Turn on Open as Web App if offered, then tap Add."
      : /Android/.test(navigator.userAgent)
        ? "Open this page in Chrome. Tap the ⋮ menu, choose Add to Home screen, then Install or Create shortcut."
        : "Open the browser menu and choose Install Blockhouse Stories or Add to Home Screen. If those options are missing, use Chrome or Edge to install.";
    panel("<b>Add to Home Screen</b><small>" + steps +
      "</small><small>Game saves are local to this browser. A separate app may start with its own save.</small>",
      [["Done", close]]);
  }
  return [["Add to Home Screen", async () => {
    if (!offer) return instructions();
    const prompt = offer;
    offer = null;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") note("Installation requested");
    } catch {
      instructions();
    }
  }]];
}
