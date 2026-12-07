// The scrollable content and primary action have separate owners: actions never
// scroll out of reach on a short landscape screen.
export function closeButton(onClose, id = "d3-close-panel") {
  const button = document.createElement("button");
  button.id = id;
  button.className = "d3-close";
  button.type = "button";
  button.textContent = "×";
  button.setAttribute("aria-label", "Close panel and return to ranch");
  button.addEventListener("click", onClose);
  return button;
}

export function createJourneyPanel(root, onClose, name) {
  const shell = document.createElement("section");
  shell.className = "d3-panel";
  shell.setAttribute("aria-label", name);
  const content = document.createElement("div");
  content.className = "d3-panel-content";
  const footer = document.createElement("div");
  footer.className = "d3-panel-actions";
  shell.append(content, footer, closeButton(onClose));
  root.append(shell);
  return { shell, content, footer };
}
