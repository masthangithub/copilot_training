const restaurants = [
  { id: 1, name: "The Green Bowl", cuisines: ["Healthy", "Salads", "Bowls"], rating: 4.8, deliveryMinutes: 24, costForTwo: 380, offer: "30% OFF", pureVeg: true, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=80" },
  { id: 2, name: "Napoli Street", cuisines: ["Italian", "Pizza", "Pasta"], rating: 4.6, deliveryMinutes: 32, costForTwo: 620, offer: "Free delivery", pureVeg: false, image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80" },
  { id: 3, name: "Bombay Chaat Co.", cuisines: ["Street Food", "Chaat", "North Indian"], rating: 4.5, deliveryMinutes: 26, costForTwo: 280, offer: "20% OFF", pureVeg: true, image: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=700&q=80" },
  { id: 4, name: "Sushi & Story", cuisines: ["Japanese", "Sushi", "Asian"], rating: 4.7, deliveryMinutes: 38, costForTwo: 850, offer: "₹150 OFF", pureVeg: false, image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=700&q=80" },
  { id: 5, name: "Dosa Lab", cuisines: ["South Indian", "Dosa", "Breakfast"], rating: 4.4, deliveryMinutes: 22, costForTwo: 240, offer: "15% OFF", pureVeg: true, image: "https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=700&q=80" },
  { id: 6, name: "Smokehouse Burgers", cuisines: ["American", "Burgers", "Fast Food"], rating: 4.3, deliveryMinutes: 29, costForTwo: 460, offer: "Free delivery", pureVeg: false, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80" },
  { id: 7, name: "Namma Biryani", cuisines: ["Biryani", "Mughlai", "North Indian"], rating: 4.9, deliveryMinutes: 35, costForTwo: 540, offer: "25% OFF", pureVeg: false, image: "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=700&q=80" },
  { id: 8, name: "The Wok Route", cuisines: ["Chinese", "Asian", "Noodles"], rating: 4.2, deliveryMinutes: 27, costForTwo: 410, offer: "₹100 OFF", pureVeg: false, image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=80" },
  { id: 9, name: "Cafe Sunday", cuisines: ["Cafe", "Continental", "Desserts"], rating: 4.6, deliveryMinutes: 31, costForTwo: 720, offer: "Free dessert", pureVeg: true, image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=700&q=80" }
];

const state = {
  search: "",
  cuisines: new Set(),
  minRating: 0,
  quickFilter: "all",
  costRanges: new Set(),
  sort: "relevance",
  location: "Bengaluru"
};

const elements = {
  grid: document.querySelector("#restaurantGrid"),
  empty: document.querySelector("#emptyState"),
  summary: document.querySelector("#resultSummary"),
  search: document.querySelector("#searchInput"),
  cuisineFilters: document.querySelector("#cuisineFilters"),
  sort: document.querySelector("#sortSelect"),
  locationDialog: document.querySelector("#locationDialog"),
  locationName: document.querySelector("#locationName"),
  locationDetail: document.querySelector("#locationDetail"),
  locationInput: document.querySelector("#locationInput"),
  geoStatus: document.querySelector("#geoStatus")
};

function getCuisineOptions() {
  return [...new Set(restaurants.flatMap((restaurant) => restaurant.cuisines))].sort();
}

function renderCuisineFilters() {
  elements.cuisineFilters.innerHTML = getCuisineOptions().map((cuisine) => `
    <label>
      <input type="checkbox" value="${cuisine}" data-cuisine>
      ${cuisine}
    </label>
  `).join("");
}

function matchesCost(restaurant) {
  if (!state.costRanges.size) return true;
  return [...state.costRanges].some((range) => {
    if (range === "300") return restaurant.costForTwo < 300;
    if (range === "500") return restaurant.costForTwo >= 300 && restaurant.costForTwo <= 500;
    return restaurant.costForTwo > 500;
  });
}

function getFilteredRestaurants() {
  const query = state.search.trim().toLowerCase();
  let filtered = restaurants.filter((restaurant) => {
    const searchable = [restaurant.name, ...restaurant.cuisines].join(" ").toLowerCase();
    const matchesSearch = !query || searchable.includes(query);
    const matchesCuisine = !state.cuisines.size || [...state.cuisines].some((cuisine) => restaurant.cuisines.includes(cuisine));
    const matchesRating = restaurant.rating >= state.minRating;
    const matchesQuickFilter = state.quickFilter === "all" ||
      (state.quickFilter === "rating" && restaurant.rating >= 4.5) ||
      (state.quickFilter === "fast" && restaurant.deliveryMinutes < 30) ||
      (state.quickFilter === "veg" && restaurant.pureVeg) ||
      (state.quickFilter === "offers" && Boolean(restaurant.offer));

    return matchesSearch && matchesCuisine && matchesRating && matchesQuickFilter && matchesCost(restaurant);
  });

  if (state.sort === "rating") filtered.sort((a, b) => b.rating - a.rating);
  if (state.sort === "delivery") filtered.sort((a, b) => a.deliveryMinutes - b.deliveryMinutes);
  if (state.sort === "cost") filtered.sort((a, b) => a.costForTwo - b.costForTwo);

  return filtered;
}

function restaurantCard(restaurant) {
  return `
    <article class="restaurant-card">
      <div class="card-image">
        <img src="${restaurant.image}" alt="${restaurant.name} food" loading="lazy">
        ${restaurant.offer ? `<span class="offer-badge">${restaurant.offer}</span>` : ""}
        ${restaurant.pureVeg ? `<span class="veg-badge" title="Pure vegetarian">●</span>` : ""}
      </div>
      <div class="card-body">
        <div class="card-title-row">
          <h3>${restaurant.name}</h3>
          <span class="rating">★ ${restaurant.rating}</span>
        </div>
        <p class="cuisine">${restaurant.cuisines.join(" • ")}</p>
        <div class="card-meta">
          <span><strong>${restaurant.deliveryMinutes} min</strong> delivery</span>
          <span>₹${restaurant.costForTwo} for two</span>
        </div>
      </div>
    </article>
  `;
}

function renderRestaurants() {
  const filtered = getFilteredRestaurants();
  elements.grid.innerHTML = filtered.map(restaurantCard).join("");
  elements.grid.hidden = filtered.length === 0;
  elements.empty.hidden = filtered.length !== 0;
  elements.summary.textContent = `${filtered.length} restaurant${filtered.length === 1 ? "" : "s"} delivering near ${state.location}`;
}

function clearFilters() {
  state.search = "";
  state.cuisines.clear();
  state.minRating = 0;
  state.quickFilter = "all";
  state.costRanges.clear();
  state.sort = "relevance";
  elements.search.value = "";
  elements.sort.value = "relevance";
  document.querySelectorAll("[data-cuisine], [data-cost]").forEach((input) => { input.checked = false; });
  document.querySelector('input[name="rating"][value="0"]').checked = true;
  document.querySelectorAll(".filter-button").forEach((button) => button.classList.toggle("active", button.dataset.filter === "all"));
  renderRestaurants();
}

function openLocationDialog() {
  elements.locationInput.value = state.location;
  if (typeof elements.locationDialog.showModal === "function") elements.locationDialog.showModal();
}

function applyLocation(location) {
  const cleanLocation = location.trim();
  if (!cleanLocation) return;
  state.location = cleanLocation;
  elements.locationName.textContent = cleanLocation;
  elements.locationDetail.textContent = "Delivering to this area";
  elements.locationDialog.close();
  renderRestaurants();
}

renderCuisineFilters();
renderRestaurants();

elements.search.addEventListener("input", (event) => {
  state.search = event.target.value;
  renderRestaurants();
});

elements.sort.addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderRestaurants();
});

document.querySelector("#locationButton").addEventListener("click", openLocationDialog);
document.querySelector("#applyLocation").addEventListener("click", (event) => {
  event.preventDefault();
  applyLocation(elements.locationInput.value);
});

document.querySelector("#useLocation").addEventListener("click", () => {
  if (!navigator.geolocation) {
    elements.geoStatus.textContent = "Location access is not supported by this browser";
    return;
  }
  elements.geoStatus.textContent = "Finding your location...";
  navigator.geolocation.getCurrentPosition(
    () => applyLocation("Current location"),
    () => { elements.geoStatus.textContent = "Location access was denied. Enter a locality instead."; },
    { timeout: 8000 }
  );
});

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    state.quickFilter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach((item) => item.classList.toggle("active", item === button));
    renderRestaurants();
  });
});

elements.cuisineFilters.addEventListener("change", (event) => {
  if (!event.target.matches("[data-cuisine]")) return;
  event.target.checked ? state.cuisines.add(event.target.value) : state.cuisines.delete(event.target.value);
  renderRestaurants();
});

document.querySelectorAll('input[name="rating"]').forEach((input) => {
  input.addEventListener("change", () => {
    state.minRating = Number(input.value);
    renderRestaurants();
  });
});

document.querySelectorAll("[data-cost]").forEach((input) => {
  input.addEventListener("change", () => {
    input.checked ? state.costRanges.add(input.value) : state.costRanges.delete(input.value);
    renderRestaurants();
  });
});

document.querySelector("#clearFilters").addEventListener("click", clearFilters);
document.querySelector("#emptyClear").addEventListener("click", clearFilters);

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    elements.search.focus();
  }
});
