import { loadRestaurantData } from "./src/api.js";
import { initRestaurantList, showRestaurantError } from "./src/restaurantList.js";
import { initRestaurantMap } from "./src/map.js";

loadRestaurantData()
  .then(({ restaurants, isFallback }) => {
    const map = initRestaurantMap(restaurants);
    initRestaurantList(restaurants, visibleRestaurants => {
      map.update(visibleRestaurants);
    });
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