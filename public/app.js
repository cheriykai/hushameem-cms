(() => {
  const searchInput = document.querySelector('input[type="search"]');
  if (!searchInput) return;

  document.addEventListener("keydown", (event) => {
    const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
    if (event.key === "/" && !isTyping) {
      event.preventDefault();
      searchInput.focus();
    }
  });
})();
