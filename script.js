const API_URL = "https://api.open-meteo.com/v1/forecast";
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";

const cityName = document.getElementById("cityName");
const cityInput = document.getElementById("cityInput");
const searchForm = document.getElementById("searchForm");
const themeToggle = document.getElementById("themeToggle");
const statusElement = document.getElementById("status");

const temperatureElement = document.getElementById("temperature");
const descriptionElement = document.getElementById("weatherDescription");
const weatherIconElement = document.getElementById("weatherIcon");
const dateElement = document.getElementById("currentDate");
const feelsLikeElement = document.getElementById("feelsLike");

const windElement = document.getElementById("wind");
const humidityElement = document.getElementById("humidity");
const rainElement = document.getElementById("rain");

const hourlyForecast = document.getElementById("hourlyForecast");
const dailyForecast = document.getElementById("dailyForecast");
const temperatureChart = document.getElementById("temperatureChart");

const tabs = document.querySelectorAll(".tab");

let weatherData = null;
let activeTab = "today";

// WEATHER CODES

function getWeatherInfo(code) {
    const weatherTypes = {
        0: { text: "Ясно", icon: "☀️" },
        1: { text: "Преимущественно ясно", icon: "🌤️" },
        2: { text: "Переменная облачность", icon: "⛅" },
        3: { text: "Облачно", icon: "☁️" },
        45: { text: "Туман", icon: "🌫️" },
        48: { text: "Изморозь", icon: "🌫️" },
        51: { text: "Лёгкая морось", icon: "🌦️" },
        53: { text: "Морось", icon: "🌦️" },
        55: { text: "Сильная морось", icon: "🌧️" },
        61: { text: "Небольшой дождь", icon: "🌧️" },
        63: { text: "Дождь", icon: "🌧️" },
        65: { text: "Сильный дождь", icon: "🌧️" },
        71: { text: "Небольшой снег", icon: "🌨️" },
        73: { text: "Снег", icon: "❄️" },
        75: { text: "Сильный снег", icon: "❄️" },
        80: { text: "Ливень", icon: "🌧️" },
        81: { text: "Сильный ливень", icon: "🌧️" },
        82: { text: "Очень сильный ливень", icon: "⛈️" },
        95: { text: "Гроза", icon: "⛈️" },
        96: { text: "Гроза с градом", icon: "⛈️" },
        99: { text: "Сильная гроза", icon: "⛈️" }
    };

    return weatherTypes[code] || {
        text: "Неизвестная погода",
        icon: "🌡️"
    };
}

// FORMAT DATE

function formatDate(dateString) {
    const date = new Date(dateString);

    return date.toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
}

function formatDay(dateString) {
    const date = new Date(dateString + "T12:00:00");

    return date.toLocaleDateString("ru-RU", {
        weekday: "long"
    });
}

function formatHour(dateString) {
    return dateString.split("T")[1] || "--:--";
}

// SEARCH CITY

async function searchCity(city) {
    const response = await fetch(
        `${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=ru&format=json`
    );

    if (!response.ok) {
        throw new Error("Не удалось выполнить поиск города.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("Город не найден. Проверь название.");
    }

    return data.results[0];
}

// GET WEATHER

async function getWeather(city) {
    try {
        statusElement.textContent = "Загружаем погоду...";
        statusElement.classList.remove("error");

        const location = await searchCity(city);

        const params = new URLSearchParams({
            latitude: location.latitude,
            longitude: location.longitude,
            current: [
                "temperature_2m",
                "relative_humidity_2m",
                "apparent_temperature",
                "precipitation",
                "weather_code",
                "wind_speed_10m"
            ].join(","),
            hourly: [
                "temperature_2m",
                "precipitation_probability",
                "weather_code"
            ].join(","),
            daily: [
                "weather_code",
                "temperature_2m_max",
                "temperature_2m_min",
                "precipitation_probability_max"
            ].join(","),
            forecast_days: "4",
            timezone: "auto"
        });

        const response = await fetch(`${API_URL}?${params}`);

        if (!response.ok) {
            throw new Error("Не удалось получить данные погоды.");
        }

        const data = await response.json();

        weatherData = data;

        cityName.textContent = location.name;

        if (location.country) {
            cityName.textContent += `, ${location.country}`;
        }

        statusElement.textContent = "";

        renderWeather();
        renderDailyForecast();

    } catch (error) {
        statusElement.textContent = error.message;
        statusElement.classList.add("error");
    }
}

// RENDER CURRENT WEATHER

function renderWeather() {
    if (!weatherData) return;

    const current = weatherData.current;
    const info = getWeatherInfo(current.weather_code);

    temperatureElement.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    descriptionElement.textContent = info.text;
    weatherIconElement.textContent = info.icon;

    feelsLikeElement.textContent =
        `Ощущается как ${Math.round(current.apparent_temperature)}°C`;

    windElement.textContent =
        `${Math.round(current.wind_speed_10m)} км/ч`;

    humidityElement.textContent =
        `${current.relative_humidity_2m}%`;

    const currentHour = current.time.slice(0, 13);

    const hourIndex = weatherData.hourly.time.findIndex(
        time => time.slice(0, 13) === currentHour
    );

    const rainProbability = hourIndex >= 0
        ? weatherData.hourly.precipitation_probability[hourIndex]
        : null;

    rainElement.textContent =
        rainProbability === null ? "--" : `${rainProbability}%`;

    dateElement.textContent = formatDate(current.time);

    renderHourlyForecast();
    renderTemperatureChart();
}

// RENDER HOURLY FORECAST

function renderHourlyForecast() {
    if (!weatherData) return;

    const hourly = weatherData.hourly;
    const today = weatherData.current.time.split("T")[0];

    let items = [];

    if (activeTab === "today") {
        items = hourly.time
            .map((time, index) => ({ time, index }))
            .filter(item => item.time.startsWith(today))
            .slice(0, 24);
    }

    if (activeTab === "tomorrow") {
        const tomorrow = weatherData.daily.time[1];

        items = hourly.time
            .map((time, index) => ({ time, index }))
            .filter(item => item.time.startsWith(tomorrow))
            .slice(0, 24);
    }

    if (activeTab === "next") {
        renderNextDays();
        return;
    }

    hourlyForecast.innerHTML = "";

    if (items.length === 0) {
        hourlyForecast.innerHTML =
            '<p class="empty">Нет данных прогноза.</p>';
        return;
    }

    // На маленьком экране показываем первые 4 часа,
    // на широком экране CSS позволяет видеть больше карточек.
    const visibleItems = items.slice(0, 12);

    visibleItems.forEach(({ time, index }) => {
        const info = getWeatherInfo(hourly.weather_code[index]);

        const temp = Math.round(
            hourly.temperature_2m[index]
        );

        const rain = hourly.precipitation_probability[index];

        const card = document.createElement("div");
        card.className = "hour-card";

        const timeElement = document.createElement("div");
        timeElement.className = "hour-time";
        timeElement.textContent = formatHour(time);

        const iconElement = document.createElement("div");
        iconElement.className = "hour-icon";
        iconElement.textContent = info.icon;

        const tempElement = document.createElement("div");
        tempElement.className = "hour-temp";
        tempElement.textContent = `${temp}°`;

        const rainElement = document.createElement("div");
        rainElement.className = "hour-rain";
        rainElement.textContent = `Дождь ${rain ?? 0}%`;

        card.append(
            timeElement,
            iconElement,
            tempElement,
            rainElement
        );

        hourlyForecast.appendChild(card);
    });
}

// RENDER NEXT THREE DAYS IN TAB

function renderNextDays() {
    const daily = weatherData.daily;

    hourlyForecast.innerHTML = "";

    for (let i = 1; i <= 3; i++) {
        const info = getWeatherInfo(daily.weather_code[i]);

        const card = document.createElement("div");
        card.className = "hour-card";

        const time = document.createElement("div");
        time.className = "hour-time";
        time.textContent = formatDay(daily.time[i]);

        const icon = document.createElement("div");
        icon.className = "hour-icon";
        icon.textContent = info.icon;

        const temp = document.createElement("div");
        temp.className = "hour-temp";
        temp.textContent =
            `${Math.round(daily.temperature_2m_max[i])}°`;

        const rain = document.createElement("div");
        rain.className = "hour-rain";
        rain.textContent =
            `Мин. ${Math.round(daily.temperature_2m_min[i])}°`;

        card.append(time, icon, temp, rain);
        hourlyForecast.appendChild(card);
    }
}

// RENDER DAILY FORECAST

function renderDailyForecast() {
    if (!weatherData) return;

    const daily = weatherData.daily;

    dailyForecast.innerHTML = "";

    for (let i = 1; i <= 3; i++) {
        const info = getWeatherInfo(daily.weather_code[i]);

        const item = document.createElement("div");
        item.className = "daily-item";

        const day = document.createElement("span");
        day.className = "daily-day";
        day.textContent = formatDay(daily.time[i]);

        const weather = document.createElement("div");
        weather.className = "daily-weather";

        const icon = document.createElement("span");
        icon.textContent = info.icon;

        const description = document.createElement("span");
        description.textContent = info.text;

        weather.append(icon, description);

        const temp = document.createElement("div");
        temp.className = "daily-temp";

        const max = Math.round(daily.temperature_2m_max[i]);
        const min = Math.round(daily.temperature_2m_min[i]);

        temp.innerHTML = `
            ${max}° <span>${min}°</span>
        `;

        item.append(day, weather, temp);
        dailyForecast.appendChild(item);
    }
}

// TEMPERATURE CHART

function renderTemperatureChart() {
    if (!weatherData) return;

    const hourly = weatherData.hourly;
    const today = weatherData.current.time.split("T")[0];

    const values = hourly.time
        .map((time, index) => ({
            time,
            temp: hourly.temperature_2m[index]
        }))
        .filter(item => item.time.startsWith(today))
        .filter((item, index) => index % 3 === 0)
        .slice(0, 8);

    if (values.length < 2) {
        temperatureChart.innerHTML =
            '<p class="empty">Недостаточно данных для графика.</p>';
        return;
    }

    const width = 500;
    const height = 180;
    const padding = 25;

    const temps = values.map(item => item.temp);
    const min = Math.min(...temps) - 2;
    const max = Math.max(...temps) + 2;
    const range = max - min || 1;

    const points = values.map((item, index) => {
        const x = padding +
            (index / (values.length - 1)) * (width - padding * 2);

        const y = height - padding -
            ((item.temp - min) / range) * (height - padding * 2);

        return { x, y, temp: Math.round(item.temp), time: formatHour(item.time) };
    });

    const line = points
        .map((point, index) =>
            `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`
        )
        .join(" ");

    const area = `
        ${line}
        L ${points[points.length - 1].x} ${height - padding}
        L ${points[0].x} ${height - padding}
        Z
    `;

    const circles = points.map(point => `
        <circle
            cx="${point.x}"
            cy="${point.y}"
            r="4"
            fill="var(--text)"
            stroke="var(--surface)"
            stroke-width="2"
        />
    `).join("");

    const labels = points.map(point => `
        <text
            x="${point.x}"
            y="${height - 4}"
            text-anchor="middle"
            class="chart-label"
        >
            ${point.time}
        </text>
    `).join("");

    temperatureChart.innerHTML = `
        <svg viewBox="0 0 ${width} ${height}" role="img"
             aria-label="График температуры по часам">
            <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stop-color="var(--muted)" stop-opacity="0.35"/>
                    <stop offset="100%" stop-color="var(--muted)" stop-opacity="0.02"/>
                </linearGradient>
            </defs>

            <path d="${area}" fill="url(#chartGradient)"/>

            <path
                d="${line}"
                fill="none"
                stroke="var(--muted)"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
            />

            ${circles}
            ${labels}
        </svg>
    `;
}

// TABS

tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        tabs.forEach(item => item.classList.remove("active"));

        tab.classList.add("active");

        activeTab = tab.dataset.tab;

        renderHourlyForecast();
    });
});

// CITY SEARCH

searchForm.addEventListener("submit", event => {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (city.length < 2) {
        statusElement.textContent = "Введи название города.";
        statusElement.classList.add("error");
        return;
    }

    getWeather(city);
    cityInput.value = "";
});

// LIGHT AND DARK MODE

function setTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");

    themeToggle.textContent =
        theme === "dark" ? "☀" : "☾";

    localStorage.setItem("weatherTheme", theme);
}

const savedTheme = localStorage.getItem("weatherTheme") || "light";

setTheme(savedTheme);

themeToggle.addEventListener("click", () => {
    const isDark = document.body.classList.contains("dark");

    setTheme(isDark ? "light" : "dark");
});

// START APP

getWeather("Bishkek");