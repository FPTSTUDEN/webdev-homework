const escapeHtml = value => {
  // Use a temporary DOM element to escape HTML special characters
  // this is used to prevent XSS attacks when rendering user-provided content in popups
  const element = document.createElement("div");
  element.textContent = String(value ?? "");
  return element.innerHTML;
};

function getCoordinates(restaurant) {
  const [longitude, latitude] = restaurant.location?.coordinates ?? [];
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return [latitude, longitude];
}

export function initRestaurantMap(restaurants) {
  if (!window.L) {
    throw new Error("Leaflet failed to load.");
  }

  const map = window.L.map("restaurant-map").setView([60.1699, 24.9384], 10);

  window.L
    .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    })
    .addTo(map);

  const markerLayer = window.L.layerGroup().addTo(map);

  function update(visibleRestaurants) {
    markerLayer.clearLayers();
    const bounds = [];

    for (const restaurant of visibleRestaurants) {
      const coordinates = getCoordinates(restaurant);
      if (!coordinates) continue;

      const popupContent = `
        <strong>${escapeHtml(restaurant.name)}</strong><br>
        ${escapeHtml(restaurant.address)}<br>
        ${escapeHtml(restaurant.city)}
      `;

      window.L.marker(coordinates).bindPopup(popupContent).addTo(markerLayer);
      bounds.push(coordinates);
    }

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 14);
    } else {
      map.setView([60.1699, 24.9384], 10);
    }
  }

  update(restaurants);

  return { update };
}
