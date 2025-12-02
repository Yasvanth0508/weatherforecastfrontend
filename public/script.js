// frontend/script.js

// Change this if you deploy backend somewhere else
const API_BASE_URL = "https://weatherforecastbackend-ozb4.onrender.com";

const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const statusEl = document.getElementById("status");
const locationEl = document.getElementById("location");
const hoursContainer = document.getElementById("hours-container");

// Helper: get lat/lon for a city using some geocoding API or your backend.
// For now, quick hack: simple predefined city map. Replace later.
const CITY_COORDS = {
  chennai: { lat: 13.0827, lon: 80.2707 },
  mumbai: { lat: 19.076, lon: 72.8777 },
  delhi: { lat: 28.6139, lon: 77.209 },
};

function formatHour(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function iconUrlFromCode(code) {
  // For OpenWeather icons
  return `https://openweathermap.org/img/wn/${code}@2x.png`;
}

function renderHourlyForecast(city, country, hours) {
  locationEl.textContent = `${city}, ${country}`;
  hoursContainer.innerHTML = "";

  hours.forEach((hour) => {
    const card = document.createElement("div");
    card.className = "hour-card";

    card.innerHTML = `
      <div class="hour-time">${formatHour(hour.time)}</div>
      <img class="hour-icon" src="${iconUrlFromCode(
        hour.iconCode
      )}" alt="icon" />
      <div class="hour-temp">${hour.temp}°C</div>
      <div class="hour-desc">${hour.description}</div>
      <div class="hour-extra">
        <span>${hour.wind_speed.toFixed(1)} m/s</span>
        <span>${hour.humidity}%</span>
      </div>
    `;

    hoursContainer.appendChild(card);
  });
}

async function fetchHourly(lat, lon) {
  const url = `${API_BASE_URL}/api/hourly?lat=${lat}&lon=${lon}`;
  const res = await fetch(url);
  const data = await res.json();

  if (!res.ok || data.error) {
    throw new Error(data.error || "Failed to fetch hourly data");
  }

  return data;
}

async function handleSearch() {
  const cityName = cityInput.value.trim().toLowerCase();
  if (!cityName) return;

  const coords = CITY_COORDS[cityName];
  if (!coords) {
    statusEl.textContent =
      "City not in demo map. Add it in CITY_COORDS or use real geocoding.";
    hoursContainer.innerHTML = "";
    locationEl.textContent = "--";
    return;
  }

  statusEl.textContent = "Loading 48-hour forecast...";
  hoursContainer.innerHTML = "";

  try {
    const data = await fetchHourly(coords.lat, coords.lon);
    renderHourlyForecast(data.city, data.country, data.hourly);
    statusEl.textContent = "Loaded successfully.";
  } catch (err) {
    console.error(err);
    statusEl.textContent = "Error: " + err.message;
    hoursContainer.innerHTML = "";
    locationEl.textContent = "--";
  }
}

searchBtn.addEventListener("click", handleSearch);
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    handleSearch();
  }
});
