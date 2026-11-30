import { el } from "./dom.js";
import { openRestaurantDialog } from "./dialog.js";

const restaurantTable = document.querySelector("#restaurant-list");

function createRestaurantRow(restaurant) {
  const row = el(
    "tr",
    { className: "restaurant-row" },
    el("td", { textContent: restaurant.name }),
    el("td", { textContent: restaurant.address }),
  );
  row.addEventListener("click", () => openRestaurantDialog(restaurant, row));
  return row;
}

export function initRestaurantList(restaurants) {
  const sorted = [...restaurants].sort((a, b) => a.name.localeCompare(b.name));
  restaurantTable.append(...sorted.map(createRestaurantRow));
}