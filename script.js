const API_KEY = 'f00c38e0279b7bc85480c3fe775d518c';
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const UV_URL = 'https://api.openweathermap.org/data/2.5/uvi';

const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locationBtn = document.getElementById('locationBtn');
const errorDiv = document.getElementById('error');
const loader = document.getElementById('loader');
const weatherData = document.getElementById('weatherData');

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeatherByCity(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            fetchWeatherByCity(city);
        }
    }
});

locationBtn.addEventListener('click', () => {
    if (navigator.geolocation) {
        loader.classList.add('show');
        errorDiv.classList.remove('show');
        weatherData.classList.remove('show');
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
            },
            (error) => {
                loader.classList.remove('show');
                showError('Unable to retrieve your location. Please enable location access.');
            }
        );
    } else {
        showError('Geolocation is not supported by your browser.');
    }
});

async function fetchWeatherByCity(city) {
    loader.classList.add('show');
    errorDiv.classList.remove('show');
    weatherData.classList.remove('show');

    try {
        const response = await fetch(`${API_URL}?q=${city}&appid=${API_KEY}&units=metric`);
        
        if (response.status === 401) {
            throw new Error('Invalid API key. Please check your OpenWeatherMap API key.');
        }
        
        if (response.status === 404) {
            throw new Error('City not found. Please check the city name and try again.');
        }
        
        if (!response.ok) {
            throw new Error('Failed to fetch weather data. Please try again later.');
        }

        const data = await response.json();
        await fetchUVIndex(data.coord.lat, data.coord.lon, data);
    } catch (error) {
        showError(error.message);
    } finally {
        loader.classList.remove('show');
    }
}

async function fetchWeatherByCoords(lat, lon) {
    try {
        const response = await fetch(`${API_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        
        if (response.status === 401) {
            throw new Error('Invalid API key. Please check your OpenWeatherMap API key.');
        }
        
        if (!response.ok) {
            throw new Error('Failed to fetch weather data. Please try again later.');
        }

        const data = await response.json();
        await fetchUVIndex(lat, lon, data);
    } catch (error) {
        showError(error.message);
    } finally {
        loader.classList.remove('show');
    }
}

async function fetchUVIndex(lat, lon, weatherData) {
    try {
        const response = await fetch(`${UV_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}`);
        const uvData = await response.json();
        displayWeather(weatherData, uvData.value);
    } catch (error) {
        displayWeather(weatherData, 'N/A');
    }
}

function displayWeather(data, uvIndex) {
    document.getElementById('cityName').textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById('temperature').textContent = `${Math.round(data.main.temp)}°C`;
    document.getElementById('condition').textContent = data.weather[0].description;
    document.getElementById('feelsLike').textContent = `${Math.round(data.main.feels_like)}°C`;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${data.wind.speed} m/s`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    document.getElementById('uvIndex').textContent = uvIndex;
    document.getElementById('weatherIcon').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
    document.getElementById('weatherIcon').alt = data.weather[0].description;
    
    weatherData.classList.add('show');
}

function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.add('show');
}
