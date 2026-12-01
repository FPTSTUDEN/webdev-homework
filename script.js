import { loadRestaurantData } from "./src/api.js";
import { initRestaurantList, showRestaurantError } from "./src/restaurantList.js";

loadRestaurantData()
  .then(({ restaurants, isFallback }) => {
    initRestaurantList(restaurants);
    if (isFallback) {
      const status = document.querySelector("#data-status");
      status.textContent = "Live restaurant data is unavailable. Showing local data instead.";
      status.hidden = false;
    }
  })
  .catch(error => {
    console.error("Could not load restaurants:", error);
    showRestaurantError();
  });