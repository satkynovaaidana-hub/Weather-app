const API_URL = "https://api.open-meteo.com/v1/forecast";
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";

const header = document.getElementById("header");
const cityName = document.getElementById("cityName");
const cityInput = document.getElementById("cityInput");
const searchForm = document.getElementById("searchForm");
const searchToggle = document.getElementById("searchToggle");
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

const CHART_W = 400;
const CHART_H = 200;

let weatherData = null;
let activeTab = "today";
let chartPoints = [];

// WEATHER CODES

function getWeatherInfo(code) {
    const weatherTypes = {
        0: { text: "Ясно", kind: "clear" },
        1: { text: "Преимущественно ясно", kind: "partly" },
        2: { text: "Переменная облачность", kind: "partly" },
        3: { text: "Облачно", kind: "cloudy" },
        45: { text: "Туман", kind: "fog" },
        48: { text: "Изморозь", kind: "fog" },
        51: { text: "Лёгкая морось", kind: "drizzle" },
        53: { text: "Морось", kind: "drizzle" },
        55: { text: "Сильная морось", kind: "rain" },
        56: { text: "Ледяная морось", kind: "drizzle" },
        57: { text: "Сильная ледяная морось", kind: "rain" },
        61: { text: "Небольшой дождь", kind: "rain" },
        63: { text: "Дождь", kind: "rain" },
        65: { text: "Сильный дождь", kind: "rain" },
        66: { text: "Ледяной дождь", kind: "rain" },
        67: { text: "Сильный ледяной дождь", kind: "rain" },
        71: { text: "Небольшой снег", kind: "snow" },
        73: { text: "Снег", kind: "snow" },
        75: { text: "Сильный снег", kind: "snow" },
        77: { text: "Снежные зёрна", kind: "snow" },
        80: { text: "Ливень", kind: "rain" },
        81: { text: "Сильный ливень", kind: "rain" },
        82: { text: "Очень сильный ливень", kind: "storm" },
        85: { text: "Снегопад", kind: "snow" },
        86: { text: "Сильный снегопад", kind: "snow" },
        95: { text: "Гроза", kind: "storm" },
        96: { text: "Гроза с градом", kind: "storm" },
        99: { text: "Сильная гроза", kind: "storm" }
    };

    return weatherTypes[code] || {
        text: "Неизвестная погода",
        kind: "cloudy"
    };
}

// ICONS

const LINE_ICONS = {
    clear: `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>`,
    partly: `<path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>`,
    cloudy: `<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>`,
    fog: `<path d="M3 8h18M5 12h14M3 16h18M7 20h10"/>`,
    drizzle: `<line x1="8" y1="19" x2="8" y2="21"/><line x1="8" y1="13" x2="8" y2="15"/><line x1="16" y1="19" x2="16" y2="21"/><line x1="16" y1="13" x2="16" y2="15"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="12" y1="15" x2="12" y2="17"/><path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/>`,
    rain: `<line x1="16" y1="13" x2="16" y2="21"/><line x1="8" y1="13" x2="8" y2="21"/><line x1="12" y1="15" x2="12" y2="23"/><path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25"/>`,
    snow: `<path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="8" y1="20" x2="8.01" y2="20"/><line x1="12" y1="18" x2="12.01" y2="18"/><line x1="12" y1="22" x2="12.01" y2="22"/><line x1="16" y1="16" x2="16.01" y2="16"/><line x1="16" y1="20" x2="16.01" y2="20"/>`,
    storm: `<path d="M19 16.9A5 5 0 0 0 18 7h-1.26a8 8 0 1 0-11.62 9"/><polyline points="13 11 9 17 15 17 11 23"/>`
};

function lineIcon(kind) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE_ICONS[kind] || LINE_ICONS.cloudy}</svg>`;
}

const MOON_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

const SUN_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE_ICONS.clear}</svg>`;

// BIG COLORED ICON (main card)
// Цвета задаются CSS-классами (.ic-cloud, .ic-accent и т.д. в style.css)

const CLOUD_PATH = "M34 78H84A18 18 0 0 0 86 42A26 26 0 0 0 36 40A19 19 0 0 0 34 78Z";

function cloudShape(transform) {
    return `<path class="ic-cloud" d="${CLOUD_PATH}" transform="${transform}"/>`;
}

function sunShape(cx, cy, r) {
    let rays = "";

    for (let i = 0; i < 8; i++) {
        const angle = (i * Math.PI) / 4;
        const x1 = cx + Math.cos(angle) * (r + 6);
        const y1 = cy + Math.sin(angle) * (r + 6);
        const x2 = cx + Math.cos(angle) * (r + 12);
        const y2 = cy + Math.sin(angle) * (r + 12);

        rays += `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }

    return `
        <circle class="ic-accent" cx="${cx}" cy="${cy}" r="${r}"/>
        <path class="ic-accent-stroke" d="${rays}" fill="none" stroke-width="4" stroke-linecap="round"/>
    `;
}

function moonShape(cx, cy, size) {
    const scale = size / 18;

    return `
        <path class="ic-accent"
              d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
              transform="translate(${cx - 12 * scale} ${cy - 12.4 * scale}) scale(${scale})"/>
        <circle class="ic-accent" cx="${cx + size * 0.9}" cy="${cy - size * 0.5}" r="1.6"/>
        <circle class="ic-accent" cx="${cx + size * 0.6}" cy="${cy - size * 0.95}" r="1.1"/>
    `;
}

function skyBody(isDay, cx, cy, r) {
    return isDay ? sunShape(cx, cy, r) : moonShape(cx, cy, r * 2.2);
}

function bigIcon(kind, isDay = true) {
    let body = "";

    switch (kind) {
        case "clear":
            body = skyBody(isDay, 60, 46, 20);
            break;

        case "partly":
            body = skyBody(isDay, 82, 28, 15) +
                cloudShape("translate(-4 6) scale(.9)");
            break;

        case "fog":
            body = cloudShape("translate(6 -8) scale(.9)") + `
                <g class="ic-cloud-stroke" fill="none" stroke-width="4" stroke-linecap="round">
                    <path d="M28 70H92M38 79H82"/>
                </g>`;
            break;

        case "drizzle":
            body = cloudShape("translate(6 -8) scale(.9)") + `
                <g class="ic-drop-stroke" fill="none" stroke-width="4" stroke-linecap="round">
                    <path d="M42 72l-2 6M60 72l-2 6M78 72l-2 6M51 81l-2 6M69 81l-2 6"/>
                </g>`;
            break;

        case "rain":
            body = cloudShape("translate(6 -8) scale(.9)") + `
                <g class="ic-drop-stroke" fill="none" stroke-width="4" stroke-linecap="round">
                    <path d="M42 70l-4 11M60 70l-4 11M78 70l-4 11"/>
                </g>`;
            break;

        case "snow":
            body = cloudShape("translate(6 -8) scale(.9)") + `
                <g class="ic-drop">
                    <circle cx="42" cy="73" r="3.2"/>
                    <circle cx="60" cy="80" r="3.2"/>
                    <circle cx="78" cy="73" r="3.2"/>
                    <circle cx="51" cy="87" r="3.2"/>
                    <circle cx="69" cy="87" r="3.2"/>
                </g>`;
            break;

        case "storm":
            body = cloudShape("translate(6 -8) scale(.9)") +
                `<path class="ic-accent" d="M64 60L48 79h11l-4 13 17-20H61z"/>`;
            break;

        default:
            body = cloudShape("translate(0 -2)");
    }

    return `<svg viewBox="0 0 120 92" width="120" height="92" aria-hidden="true">${body}</svg>`;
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

function formatDayShort(dateString) {
    const date = new Date(dateString + "T12:00:00");

    return date.toLocaleDateString("ru-RU", {
        weekday: "short"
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
                "wind_speed_10m",
                "is_day"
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
            const country = document.createElement("span");
            country.className = "country";
            country.textContent = `, ${location.country}`;
            cityName.appendChild(country);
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
    weatherIconElement.innerHTML = bigIcon(info.kind, current.is_day === 1);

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

// FORECAST CARD

function createForecastCard(timeText, kind, tempText, extraText, isDayCard = false) {
    const card = document.createElement("div");
    card.className = isDayCard ? "hour-card day-card" : "hour-card";

    const time = document.createElement("div");
    time.className = "hour-time";
    time.textContent = timeText;

    const icon = document.createElement("div");
    icon.className = "hour-icon";
    icon.innerHTML = lineIcon(kind);

    const temp = document.createElement("div");
    temp.className = "hour-temp";
    temp.textContent = tempText;

    const extra = document.createElement("div");
    extra.className = "hour-rain";
    extra.textContent = extraText;

    card.append(time, icon, temp, extra);

    return card;
}

// RENDER HOURLY FORECAST

function renderHourlyForecast() {
    if (!weatherData) return;

    if (activeTab === "next") {
        renderNextDays();
        return;
    }

    const hourly = weatherData.hourly;
    let indexes = [];

    if (activeTab === "today") {
        // Начинаем с текущего часа и показываем 12 часов вперёд
        const currentHour = weatherData.current.time.slice(0, 13);

        const start = Math.max(
            0,
            hourly.time.findIndex(time => time.slice(0, 13) === currentHour)
        );

        indexes = hourly.time
            .map((_, index) => index)
            .slice(start, start + 12);
    }

    if (activeTab === "tomorrow") {
        // Весь завтрашний день с шагом 2 часа
        const tomorrow = weatherData.daily.time[1];

        indexes = hourly.time
            .map((time, index) => ({ time, index }))
            .filter(item => item.time.startsWith(tomorrow))
            .filter((_, number) => number % 2 === 0)
            .map(item => item.index);
    }

    hourlyForecast.innerHTML = "";
    hourlyForecast.scrollLeft = 0;

    if (indexes.length === 0) {
        hourlyForecast.innerHTML =
            '<p class="empty">Нет данных прогноза.</p>';
        return;
    }

    indexes.forEach(index => {
        const info = getWeatherInfo(hourly.weather_code[index]);
        const rain = hourly.precipitation_probability[index];

        hourlyForecast.appendChild(
            createForecastCard(
                formatHour(hourly.time[index]),
                info.kind,
                `${Math.round(hourly.temperature_2m[index])}°`,
                `Дождь ${rain ?? 0}%`
            )
        );
    });
}

// RENDER NEXT THREE DAYS IN TAB

function renderNextDays() {
    const daily = weatherData.daily;

    hourlyForecast.innerHTML = "";
    hourlyForecast.scrollLeft = 0;

    for (let i = 1; i <= 3; i++) {
        const info = getWeatherInfo(daily.weather_code[i]);

        hourlyForecast.appendChild(
            createForecastCard(
                formatDayShort(daily.time[i]),
                info.kind,
                `${Math.round(daily.temperature_2m_max[i])}°`,
                `Мин. ${Math.round(daily.temperature_2m_min[i])}°`,
                true
            )
        );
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
        icon.className = "daily-icon";
        icon.innerHTML = lineIcon(info.kind);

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

function smoothPath(points) {
    let path = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;

    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i - 1] || points[i];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[i + 2] || p2;

        const c1x = p1.x + (p2.x - p0.x) / 6;
        const c1y = p1.y + (p2.y - p0.y) / 6;
        const c2x = p2.x - (p3.x - p1.x) / 6;
        const c2y = p2.y - (p3.y - p1.y) / 6;

        path += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
    }

    return path;
}

function selectChartPoint(index) {
    if (chartPoints.length === 0) return;

    const dot = document.getElementById("chartDot");
    const tip = document.getElementById("chartTip");

    if (!dot || !tip) return;

    const safeIndex = Math.max(0, Math.min(chartPoints.length - 1, index));
    const point = chartPoints[safeIndex];

    const left = (point.x / CHART_W) * 100;
    const top = (point.y / CHART_H) * 100;

    dot.style.left = `${left}%`;
    dot.style.top = `${top}%`;

    tip.style.left = `clamp(36px, ${left}%, calc(100% - 36px))`;
    tip.style.top = `${top}%`;

    tip.querySelector("span").textContent = point.time.replace(":", " : ");
    tip.querySelector("strong").textContent = `${point.temp}°`;
}

function renderTemperatureChart() {
    if (!weatherData) return;

    const hourly = weatherData.hourly;
    const today = weatherData.current.time.split("T")[0];

    const values = hourly.time
        .map((time, index) => ({
            time,
            temp: hourly.temperature_2m[index]
        }))
        .filter(item => item.time.startsWith(today));

    if (values.length < 2) {
        temperatureChart.innerHTML =
            '<p class="empty">Недостаточно данных для графика.</p>';
        return;
    }

    const top = 58;
    const bottom = 150;

    const temps = values.map(item => item.temp);
    const min = Math.min(...temps);
    const max = Math.max(...temps);

    // Минимальный размах, чтобы ровная температура не давала плоскую линию
    const span = Math.max(max - min, 6);
    const low = (min + max) / 2 - span / 2;

    chartPoints = values.map((item, index) => ({
        x: (index / (values.length - 1)) * CHART_W,
        y: bottom - ((item.temp - low) / span) * (bottom - top),
        temp: Math.round(item.temp),
        time: formatHour(item.time)
    }));

    const line = smoothPath(chartPoints);
    const area = `${line} L ${CHART_W} ${CHART_H} L 0 ${CHART_H} Z`;

    const labels = chartPoints
        .map((point, index) => ({ point, index }))
        .filter(item => item.index % 4 === 0)
        .map(({ point }, number) => `
            <span class="chart-label ${number === 0 ? "first" : ""}"
                  style="left: ${(point.x / CHART_W) * 100}%">
                ${point.time}
            </span>
        `)
        .join("");

    temperatureChart.innerHTML = `
        <div class="chart-inner" id="chartInner">
            <svg viewBox="0 0 ${CHART_W} ${CHART_H}"
                 preserveAspectRatio="none"
                 role="img"
                 aria-label="График температуры по часам">
                <defs>
                    <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" style="stop-color: var(--chart-fill-top)"/>
                        <stop offset="100%" style="stop-color: var(--chart-fill-bottom)"/>
                    </linearGradient>
                </defs>

                <path d="${area}" fill="url(#chartGradient)"/>
                <path class="chart-line" d="${line}"/>
            </svg>

            ${labels}

            <div class="chart-dot" id="chartDot"></div>

            <div class="chart-tip" id="chartTip">
                <span></span>
                <strong></strong>
            </div>
        </div>
    `;

    const currentHour = weatherData.current.time.slice(0, 13);

    const currentIndex = Math.max(
        0,
        values.findIndex(item => item.time.slice(0, 13) === currentHour)
    );

    selectChartPoint(currentIndex);

    const inner = document.getElementById("chartInner");

    const pick = event => {
        const rect = inner.getBoundingClientRect();
        const share = (event.clientX - rect.left) / rect.width;

        selectChartPoint(Math.round(share * (chartPoints.length - 1)));
    };

    inner.addEventListener("pointerdown", pick);

    inner.addEventListener("pointermove", event => {
        if (event.pointerType === "mouse" || event.buttons) {
            pick(event);
        }
    });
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

searchToggle.addEventListener("click", () => {
    const isOpen = header.classList.toggle("search-open");

    searchToggle.setAttribute("aria-expanded", String(isOpen));

    if (isOpen) {
        cityInput.focus();
    }
});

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

    header.classList.remove("search-open");
    searchToggle.setAttribute("aria-expanded", "false");
});

// LIGHT AND DARK MODE

function setTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");

    themeToggle.innerHTML = theme === "dark" ? SUN_ICON : MOON_ICON;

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
