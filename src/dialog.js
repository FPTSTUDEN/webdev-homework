import { el } from "./dom.js";
import { getMenu } from "./api.js";
import { renderMenu } from "./menuView.js";

const dialog = document.querySelector("dialog");

function buildMenuSection(restaurant) {
  const container = el("section", { "aria-live": "polite" });
  const buttons = [];

  for (const menuType of ["daily", "weekly"]) {
    const label = menuType[0].toUpperCase() + menuType.slice(1) + " menu";
    const button = el("button", { textContent: label });

    button.addEventListener("click", async () => {
      buttons.forEach(b => (b.disabled = true));
      container.textContent = "Loading menu...";
      try {
        const menu = await getMenu(restaurant, menuType);
        renderMenu(menu, menuType, container);
      } catch (error) {
        console.error(`Could not load ${menuType} menu:`, error);
        container.textContent = "Could not load the menu. Please try again.";
      } finally {
        buttons.forEach(b => (b.disabled = false));
      }
    });

    buttons.push(button);
  }

  return { container, buttons };
}

export function openRestaurantDialog(restaurant, row) {
  document
    .querySelectorAll(".restaurant-row")
    .forEach(r => r.classList.remove("highlight"));
  row.classList.add("highlight");

  const heading = el("h2", { textContent: restaurant.name });
  const details = el("p", {
    textContent: `${restaurant.address}, ${restaurant.postalCode} ${restaurant.city}`,
  });
  const { container: menuContainer, buttons } = buildMenuSection(restaurant);

  const closeButton = el("button", { textContent: "Close" });
  closeButton.addEventListener("click", () => dialog.close());

  dialog.replaceChildren(heading, details, ...buttons, menuContainer, closeButton);
  dialog.showModal();
}