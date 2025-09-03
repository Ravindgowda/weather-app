// script.js

// 0) CONFIG — put your own API key here
const apiKey = "70d73b40b0837461b2b140e9637ae29d";

// 1) GET DOM ELEMENTS
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");

// 2) WIRE UP EVENTS
searchBtn.addEventListener("click", handleSearch);
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSearch();
});

// 3) BASIC HANDLER — validate input, then fetch
function handleSearch() {
  const city = cityInput.value.trim();
  if (!city) {
    showError("Please enter a city name.");
    cityInput.focus();
    return;
  }
  getWeather(city);
}

// 4) LOADING STATE HELPERS
function setLoading(isLoading) {
  if (isLoading) {
    searchBtn.disabled = true;
    searchBtn.textContent = "Searching…";
    weatherResult.innerHTML = `<p>Loading…</p>`;
  } else {
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
  }
}

// 5) CORE: FETCH FROM OPENWEATHER
async function getWeather(city) {
  if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
    showError("Add your OpenWeather API key in script.js first.");
    return;
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
    city
  )}&appid=${apiKey}&units=metric`;

  setLoading(true);
  try {
    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok) {
      // OpenWeather returns { cod, message } on errors
      const msg = data && data.message ? capitalize(data.message) : "Request failed";
      throw new Error(msg);
    }

    displayWeather(data);               // success → render
    localStorage.setItem("lastCity", city); // bonus: remember last search
  } catch (err) {
    showError(err.message || "Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
}

// 6) RENDER THE RESULT
function displayWeather(data) {
  const {
    name,
    sys: { country },
    main: { temp, feels_like, humidity },
    weather,
    wind: { speed: windSpeed },
  } = data;

  const { description, icon } = weather[0];
  const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;

  weatherResult.innerHTML = `
    <div class="weather-card">
      <h2>${name}, ${country}</h2>
      <img src="${iconUrl}" alt="${description} icon" width="100" height="100" />
      <p><strong>Temperature:</strong> ${Math.round(temp)} °C</p>
      <p><strong>Feels like:</strong> ${Math.round(feels_like)} °C</p>
      <p><strong>Condition:</strong> ${capitalize(description)}</p>
      <p><strong>Wind:</strong> ${windSpeed} m/s</p>
      <p><strong>Humidity:</strong> ${humidity}%</p>
    </div>
  `;
}

// 7) ERROR UI
function showError(message) {
  weatherResult.innerHTML = `<p style="color:#c0392b;">${message}</p>`;
}

// 8) HELPERS
function capitalize(str) {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
}

// 9) BONUS: AUTO-LOAD LAST SEARCH ON PAGE LOAD
document.addEventListener("DOMContentLoaded", () => {
  const last = localStorage.getItem("lastCity");
  if (last) {
    cityInput.value = last;
    getWeather(last);
  }
});
