import restaurants from "./restaurants.js";
import { DAILY_MENU_URL, RESTAURANT_LIST_URL, WEEKLY_MENU_URL } from "./vars.js";

const REQUEST_TIMEOUT_MS = 5000;
const dialog = document.querySelector("dialog");
const restaurantTable = document.querySelector("#restaurant-list");

// ---------- Data fetching ----------

async function fetchJson(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

function getMenu(restaurant, menuType) {
  const url =
    menuType === "weekly"
      ? WEEKLY_MENU_URL(restaurant._id)
      : DAILY_MENU_URL(restaurant._id);
  return fetchJson(url);
}

// ---------- DOM helpers ----------

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children);
  return node;
}

// ---------- Rendering ----------

function appendCourse(container, { name, price, diets }) {
  container.append(el("p", { textContent: `${name} - ${price} - ${diets}` }));
}

function renderMenu(menu, menuType, container) {
  container.replaceChildren();

  if (menuType === "weekly") {
    if (!Array.isArray(menu?.days)) throw new Error("Invalid weekly menu response");
    for (const day of menu.days) {
      if (!Array.isArray(day.courses)) throw new Error("Invalid weekly menu day response");
      container.append(el("h3", { textContent: day.date }));
      day.courses.forEach(course => appendCourse(container, course));
    }
    return;
  }

  if (!Array.isArray(menu?.courses)) throw new Error("Invalid daily menu response");
  menu.courses.forEach(course => appendCourse(container, course));
}

// ---------- Dialog ----------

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

function openRestaurantDialog(restaurant, row) {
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

// ---------- Restaurant list ----------

async function loadRestaurantData() {
  try {
    const response = await fetchJson(RESTAURANT_LIST_URL);
    const list = Array.isArray(response) ? response : response?.restaurants;
    if (!Array.isArray(list)) throw new Error("Invalid restaurant list response");
    return list;
  } catch (error) {
    console.warn("Could not load restaurants from API; using local data:", error);
    return restaurants;
  }
}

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

async function loadRestaurants() {
  const list = await loadRestaurantData();
  const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name));
  restaurantTable.append(...sorted.map(createRestaurantRow));
}

loadRestaurants().catch(error => console.error("Could not load restaurants:", error));