import {
  DAILY_MENU_URL,
  RESTAURANT_LIST_URL,
  WEEKLY_MENU_URL,
} from "./vars.js";
import restaurants from "./restaurants.js";

const REQUEST_TIMEOUT_MS = 5000;

export async function fetchJson(url) {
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

export function getMenu(restaurant, menuType) {
  const url =
    menuType === "weekly"
      ? WEEKLY_MENU_URL(restaurant._id)
      : DAILY_MENU_URL(restaurant._id);
  return fetchJson(url);
}

export async function loadRestaurantData() {
  try {
    const response = await fetchJson(RESTAURANT_LIST_URL);
    const list = Array.isArray(response) ? response : response?.restaurants;
    if (!Array.isArray(list)) throw new Error("Invalid restaurant list response");
    return { restaurants: list, isFallback: false };
  } catch (error) {
    console.warn("Could not load restaurants from API; using local data:", error);
    return { restaurants, isFallback: true };
  }
}