import { el } from "./dom.js";
import { openRestaurantDialog } from "./dialog.js";
import { isFavorite, toggleFavorite, onFavoritesChange } from "./favorites.js";
import { buildFilterOptions, applyFilters } from "./filters.js";

const restaurantTable = document.querySelector("#restaurant-list");
const filterBar = document.querySelector("#filter-bar");

const state = {
  all: [],
  filters: { city: "", provider: "", favoritesOnly: false },
};

// ---------- filter UI ----------

function renderFilterBar() {
  const { cities, providers } = buildFilterOptions(state.all);

  const citySelect = el(
    "select",
    { name: "city", "aria-label": "Filter by city" },
    el("option", { value: "", textContent: "All cities" }),
    ...cities.map(city => el("option", { value: city, textContent: city })),
  );

  const providerSelect = el(
    "select",
    { name: "provider", "aria-label": "Filter by provider" },
    el("option", { value: "", textContent: "All providers" }),
    ...providers.map(p => el("option", { value: p, textContent: p })),
  );

  const favoritesCheckbox = el("input", {
    type: "checkbox",
    id: "favorites-only",
  });
  const favoritesLabel = el(
    "label",
    { htmlFor: "favorites-only" },
    favoritesCheckbox,
    " Favorites only",
  );

  citySelect.value = state.filters.city;
  providerSelect.value = state.filters.provider;
  favoritesCheckbox.checked = state.filters.favoritesOnly;

  citySelect.addEventListener("change", () => {
    state.filters.city = citySelect.value;
    renderRows();
  });
  providerSelect.addEventListener("change", () => {
    state.filters.provider = providerSelect.value;
    renderRows();
  });
  favoritesCheckbox.addEventListener("change", () => {
    state.filters.favoritesOnly = favoritesCheckbox.checked;
    renderRows();
  });

  filterBar.replaceChildren(citySelect, providerSelect, favoritesLabel);
}

// ---------- rows ----------

function buildFavoriteStar(restaurant) {
  const fav = isFavorite(restaurant._id);
  const button = el("button", {
    className: "favorite-star",
    type: "button",
    "aria-pressed": String(fav),
    "aria-label": fav
      ? `Remove ${restaurant.name} from favorites`
      : `Add ${restaurant.name} to favorites`,
    textContent: fav ? "★" : "☆",
  });
  button.addEventListener("click", event => {
    event.stopPropagation(); // don't open the dialog
    toggleFavorite(restaurant._id);
  });
  return button;
}

function createRestaurantRow(restaurant) {
  const starCell = el("td", { className: "favorite-cell" }, buildFavoriteStar(restaurant));
  const row = el(
    "tr",
    { className: "restaurant-row", "data-id": restaurant._id },
    el("td", { textContent: restaurant.name }),
    el("td", { textContent: restaurant.address }),
    el("td", { textContent: restaurant.city ?? "" }),
    el("td", { textContent: restaurant.provider ?? "" }),
    starCell,
  );
  row.addEventListener("click", () => openRestaurantDialog(restaurant, row));
  return row;
}

function renderTableMessage(message, role = "status") {
  const cell = el("td", {
    className: "table-message",
    colSpan: 5,
    textContent: message,
  });
  cell.setAttribute("role", role);
  restaurantTable.replaceChildren(el("tr", {}, cell));
}

function renderRows() {
  if (state.all.length === 0) {
    state.onVisibleRestaurantsChange?.([]);
    renderTableMessage("No restaurants are currently available.");
    return;
  }

  const visible = applyFilters(state.all, state.filters, isFavorite);
  const sorted = [...visible].sort((a, b) => a.name.localeCompare(b.name));
  state.onVisibleRestaurantsChange?.(sorted);

  if (sorted.length === 0) {
    renderTableMessage("No restaurants match the selected filters.");
    return;
  }
  restaurantTable.replaceChildren(...sorted.map(createRestaurantRow));
}

// ---------- public API ----------

export function showRestaurantError() {
  renderTableMessage("Unable to load restaurants. Please reload to try again.", "alert");
}

export function initRestaurantList(restaurants, onVisibleRestaurantsChange) {
  state.all = [...restaurants].sort((a, b) => a.name.localeCompare(b.name));

  state.onVisibleRestaurantsChange = onVisibleRestaurantsChange;
  renderFilterBar();
  renderRows();

  // Re-render so stars update when favorites change anywhere.
  onFavoritesChange(() => renderRows());
}