const apiKey = "f00c38e0279b7bc85480c3fe775d518c";
const url = "https://api.openweathermap.org/data/2.5/weather";

// Default city if geolocation fails
const defaultCity = "Pune";

document.addEventListener("DOMContentLoaded", () => {
  // Try to get location
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude, longitude } = pos.coords;
        weatherFn(null, latitude, longitude);
      },
      () => {
        weatherFn(defaultCity);
      }
    );
  } else {
    weatherFn(defaultCity);
  }

  document.getElementById("city-input-btn").addEventListener("click", () => {
    const city = document.getElementById("city-input").value;
    if (city) {
      weatherFn(city);
    }
  });

  document.getElementById("city-input").addEventListener("keypress", e => {
    if (e.key === "Enter") {
      document.getElementById("city-input-btn").click();
    }
  });
});

async function weatherFn(city, lat, lon) {
  let apiURL = "";

  if (lat && lon) {
    apiURL = `${url}?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
  } else {
    apiURL = `${url}?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;
  }

  document.getElementById("weather-info").style.display = "none";
  document.getElementById("error").textContent = "";
  document.getElementById("loading").style.display = "block";

  try {
    const res = await fetch(apiURL);
    if (!res.ok) throw new Error("City not found");
    const data = await res.json();
    weatherShowFn(data);
  } catch (err) {
    document.getElementById("error").textContent = "⚠️ " + err.message;
  } finally {
    document.getElementById("loading").style.display = "none";
  }
}

function weatherShowFn(data) {
  document.getElementById("weather-info").style.display = "block";

  document.getElementById("city-name").textContent = data.name;

  const timezoneOffset = data.timezone;
  const localTime = moment().utc().utcOffset(timezoneOffset / 60).format("MMMM Do YYYY, h:mm A");
  document.getElementById("date").textContent = localTime;

  document.getElementById("temperature").textContent = `🌡️ ${data.main.temp} °C`;
  document.getElementById("feels-like").textContent = `Feels like: ${data.main.feels_like} °C`;
  document.getElementById("description").textContent = `Condition: ${data.weather[0].description}`;
  document.getElementById("humidity").textContent = `💧 Humidity: ${data.main.humidity}%`;
  document.getElementById("wind-speed").textContent = `🌬️ Wind: ${data.wind.speed} m/s`;

  const sunrise = moment.unix(data.sys.sunrise).utc().utcOffset(timezoneOffset / 60).format("h:mm A");
  const sunset = moment.unix(data.sys.sunset).utc().utcOffset(timezoneOffset / 60).format("h:mm A");
  document.getElementById("sunrise-sunset").textContent = `🌅 Sunrise: ${sunrise} | 🌇 Sunset: ${sunset}`;

  const iconCode = data.weather[0].icon;
  document.getElementById("weather-icon").src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}
