// Explicit semantic roles, shared by game controls and the design specimen.
export function setButtonIntent(button, intent = "secondary") {
  button.classList.add("d3-button");
  button.dataset.intent = intent;
  return button;
}
export function actionButton(label, intent = "secondary", onClick) {
  const button = setButtonIntent(document.createElement("button"), intent);
  button.type = "button";
  button.textContent = label;
  if (onClick) button.addEventListener("click", onClick);
  return button;
}
