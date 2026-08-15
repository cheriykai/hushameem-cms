(() => {
  const searchInput = document.querySelector('input[type="search"]');

  if (searchInput) {
    document.addEventListener("keydown", (event) => {
      const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName);
      if (event.key === "/" && !isTyping) {
        event.preventDefault();
        searchInput.focus();
      }
    });
  }

  const wrapSelection = (textarea, before, after, placeholder) => {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = textarea.value.slice(start, end) || placeholder;
    const replacement = `${before}${selected}${after}`;
    textarea.setRangeText(replacement, start, end, "select");
    textarea.focus();
  };

  const prefixLines = (textarea, prefix) => {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = textarea.value.slice(start, end) || "";
    const replacement = selected
      ? selected
          .split("\n")
          .map((line) => (line.startsWith(prefix) ? line : `${prefix}${line}`))
          .join("\n")
      : prefix;
    textarea.setRangeText(replacement, start, end, "select");
    textarea.focus();
  };

  document.querySelectorAll("[data-format-toolbar]").forEach((toolbar) => {
    const textarea = document.querySelector(`textarea[name="${toolbar.dataset.target}"]`);
    if (!textarea) return;

    toolbar.addEventListener("click", (event) => {
      const button = event.target.closest("[data-format]");
      if (!button) return;
      event.preventDefault();

      if (button.dataset.format === "bold") wrapSelection(textarea, "**", "**", "bold text");
      if (button.dataset.format === "underline") wrapSelection(textarea, "++", "++", "underlined text");
      if (button.dataset.format === "quote") prefixLines(textarea, "> ");
      if (button.dataset.format === "bullet") prefixLines(textarea, "- ");
    });
  });
})();
