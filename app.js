console.log('Connected!!')

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const cityElem = document.getElementById("cityName");
const degreeElem = document.getElementById("degree");
const weatherStatusElem = document.getElementById("weatherStatus");
const iconElem = document.getElementById("weatherIcon");

const API_KEY = "d87efef4c250b88e68423134bec794ec";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

document.addEventListener("DOMContentLoaded", async () => {
   fetchWeather('Pune');
//    setBackground();
});

function handleKeyDown(e){
  if (e.key === "Enter") handleSearch();
}

function handleSearch() {
  const city = cityInput.value.trim();
  if(!city){
    return
  }
  fetchWeather(city)
  cityInput.value = "";
}

searchBtn.addEventListener("click", handleSearch);
cityInput.addEventListener("keydown", handleKeyDown);

function setIcon(status){
    switch(status){
        case 'few clouds': iconElem.src = `./animated/cloudy-day-1.svg`;break
        case 'scattered clouds': iconElem.src = `./animated/cloudy.svg`;break
        case 'overcast clouds': iconElem.src = `./animated/cloudy-day-2.svg`;break
        case 'light rain' : iconElem.src = './animated/rainy-1.svg';break
        case 'clear sky': iconElem.src = `./animated/day.svg`;break
        default: return true
    }
}

async function fetchWeather(city) {
  try {
    showLoading(true);

    const response = await fetch(`${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric`);


    const data = await response.json();
    console.log(data)
    updateUI(data);
    fetchForecast(city);

  } catch (error) {
    console.error("Error:", error.message);
    alert("Could not fetch weather data. Please try another city.");
        weatherStatusElem.textContent = "--";
        cityElem.textContent = "Loading...";    

  } finally {
    showLoading(false);
  }
}

function updateUI(data) {
  const { name } = data;
  const { temp, pressure } = data.main;
  const { description, icon } = data.weather[0];
  const { speed } = data.wind;

  setTimeout(()=>{
    cityElem.textContent = name;
  degreeElem.innerHTML = `${Math.floor(temp)}&#176;C`;
  weatherStatusElem.textContent = capitalize(description);
  let next = setIcon(description)
  next ? iconElem.src = `https://openweathermap.org/img/wn/${icon}@2x.png` : ''
//   iconElem.innerHTML = `<img src="https://openweathermap.org/img/wn/${icon}@2x.png"/>`
//   ;
//   windElem.textContent = `${speed} km/h`;
//   humidityElem.textContent = `${data.main.humidity}%`;
//   pressureElem.textContent = `${pressure} hPa`;
  },1200)
}

async function fetchForecast(city) {
  const API_URL = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;
  try {
    const response = await fetch(API_URL);
    const data = await response.json();
    console.log("Forecast data:", data);

    const forecastList = data.list;

    // We'll pick one forecast roughly every 8 steps (≈ 24 hours)
    const dailyForecasts = [];
    for (let i = 0; i < forecastList.length; i += 8) {
      dailyForecasts.push(forecastList[i]);
    }

    displayForecast(dailyForecasts);
  } catch (error) {
    console.error("Error fetching forecast:", error);
  }
}

function displayForecast(dailyData) {
  const forecastContainer = document.getElementById("forecast");
  forecastContainer.innerHTML = "";

  dailyData.forEach((item) => {
    const date = new Date(item.dt_txt);
    const formattedDate = date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short"
    });
    const tempMin = Math.round(item.main.temp_min);
    const tempMax = Math.round(item.main.temp_max);
    const desc = item.weather[0].description;
    const icon = item.weather[0].icon;

    const card = document.createElement("div");
    card.classList.add("card");
    card.innerHTML = `
      <div class="date">${formattedDate}</div>
      <img src="https://openweathermap.org/img/wn/${icon}@2x.png" class="icon" alt="${desc}">
      <div class="temp">${tempMax}° / ${tempMin}°</div>
      <div class="desc">${capitalize(desc)}</div>
    `;

    forecastContainer.appendChild(card);    
  });
}



function showLoading(isLoading) {
  if (isLoading) {
    cityElem.textContent = "Loading...";
    degreeElem.textContent = "--°C";
    weatherStatusElem.textContent = "Fetching data..";
//      windElem.textContent = '--';
//   humidityElem.textContent = '--';
//   pressureElem.textContent = '--';
  }
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}