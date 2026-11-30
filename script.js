import { loadRestaurantData } from "./src/api.js";
import { initRestaurantList } from "./src/restaurantList.js";

loadRestaurantData()
  .then(initRestaurantList)
  .catch(error => console.error("Could not load restaurants:", error));