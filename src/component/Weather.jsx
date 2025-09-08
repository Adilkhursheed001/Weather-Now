import { useEffect, useState } from 'react';
import { Search, Cloud, Sun, CloudRain, CloudSnow, Wind, Droplets, Eye, Thermometer, MapPin, AlertCircle, CloudDrizzle, Zap } from 'lucide-react';
import { Howl } from 'howler';
import RainBackground from './RainBackground.jsx';



export default function WeatherComponent() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [night,setNight] = useState(false);

  // Get location coordinates using OpenStreetMap Nominatim API
  const getCoordinates = async (cityName) => {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(cityName)}&limit=1`
    );
    const data = await response.json();
    
    if (data.length === 0) {
      throw new Error('City not found');
    }
    
    return {
      lat: parseFloat(data[0].lat),
      lon: parseFloat(data[0].lon),
      displayName: data[0].display_name
    };
  };

  const rainSound = new Howl({
  src: ['/sounds/rain.mp3'],
  loop: true,
  volume: 1,
  });

  const thundersound  = new Howl({
  src: ['/sounds/thunder.mp3'],
  loop: true,
  volume: 1,
  });

  const snowsound  = new Howl({
  src: ['/sounds/snow.mp3'],
  loop: true,
  volume: 1,
  });

 useEffect(() => {
  try{
    console.log('weather >' , weather);
    if (weather.icon == 'rainy') {
      rainSound.play();
    } 
    else if(weather.icon == 'thunderstorm'){
       thundersound.play();
    }
    else if(weather.icon == 'snow'){
       snowsound.play();
    }
    else{
      snowsound.stop();
      rainSound.stop();
      thundersound.stop();
    }
  }   
  catch(err){
    console.log(err);
  }
    
    return () => {
      thundersound.stop();
      rainSound.stop();
      snowsound.stop();
    };

  }, [weather]);

  // Get weather data from Open-Meteo API
  const getWeatherData = async (lat, lon) => {
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility&daily=sunrise,sunset&timezone=auto`
    );
    const data = await response.json();
    return data;
  };

  // Convert weather code to condition and icon
  const getWeatherInfo = (weatherCode) => {
    const weatherCodes = {
      0: { condition: 'Clear Sky', icon: 'sunny' },
      1: { condition: 'Mainly Clear', icon: 'sunny' },
      2: { condition: 'Partly Cloudy', icon: 'partly-cloudy' },
      3: { condition: 'Overcast', icon: 'cloudy' },
      45: { condition: 'Fog', icon: 'cloudy' },
      48: { condition: 'Depositing Rime Fog', icon: 'cloudy' },
      51: { condition: 'Light Drizzle', icon: 'drizzle' },
      53: { condition: 'Moderate Drizzle', icon: 'drizzle' },
      55: { condition: 'Dense Drizzle', icon: 'drizzle' },
      56: { condition: 'Light Freezing Drizzle', icon: 'drizzle' },
      57: { condition: 'Dense Freezing Drizzle', icon: 'drizzle' },
      61: { condition: 'Slight Rain', icon: 'rainy' },
      63: { condition: 'Moderate Rain', icon: 'rainy' },
      65: { condition: 'Heavy Rain', icon: 'rainy' },
      66: { condition: 'Light Freezing Rain', icon: 'rainy' },
      67: { condition: 'Heavy Freezing Rain', icon: 'rainy' },
      71: { condition: 'Slight Snow', icon: 'snowy' },
      73: { condition: 'Moderate Snow', icon: 'snowy' },
      75: { condition: 'Heavy Snow', icon: 'snowy' },
      77: { condition: 'Snow Grains', icon: 'snowy' },
      80: { condition: 'Slight Rain Showers', icon: 'rainy' },
      81: { condition: 'Moderate Rain Showers', icon: 'rainy' },
      82: { condition: 'Violent Rain Showers', icon: 'rainy' },
      85: { condition: 'Slight Snow Showers', icon: 'snowy' },
      86: { condition: 'Heavy Snow Showers', icon: 'snowy' },
      95: { condition: 'Thunderstorm', icon: 'thunderstorm' },
      96: { condition: 'Thunderstorm with Hail', icon: 'thunderstorm' },
      99: { condition: 'Thunderstorm with Heavy Hail', icon: 'thunderstorm' }
    };
    
    return weatherCodes[weatherCode] || { condition: 'Unknown', icon: 'sunny' };
  };

  const getWeatherIcon = (iconType) => {
    switch (iconType) {
      case 'sunny':
        return <Sun className="w-16 h-16 md:w-20 md:h-20 text-yellow-400" />;
      case 'partly-cloudy':
        return <Cloud className="w-16 h-16 md:w-20 md:h-20 text-gray-300" />;
      case 'cloudy':
        return <Cloud className="w-16 h-16 md:w-20 md:h-20 text-gray-400" />;
      case 'rainy':
        return <CloudRain className="w-16 h-16 md:w-20 md:h-20 text-blue-400" />;
      case 'drizzle':
        return <CloudDrizzle className="w-16 h-16 md:w-20 md:h-20 text-blue-300" />;
      case 'snowy':
        return <CloudSnow className="w-16 h-16 md:w-20 md:h-20 text-blue-200" />;
      case 'thunderstorm':
        return <Zap className="w-16 h-16 md:w-20 md:h-20 text-yellow-300" />;
      default:
        return <Sun className="w-16 h-16 md:w-20 md:h-20 text-yellow-400" />;
    }
  };

  const handleSearch = async () => {
    if (city == '') return;

    setLoading(true);
    setError('');

    try {
      // Get coordinates for the city
      const location = await getCoordinates(city);
      
      // Get weather data using coordinates
      const weatherData = await getWeatherData(location.lat, location.lon);
      console.log('full Weather data > ' , weatherData);
      const currentTimeISO = weatherData.current.time;
       const timezoneOffset = weatherData.utc_offset_seconds;
     const currentTime = new Date(currentTimeISO);
     const localTime = new Date(currentTime.getTime() + timezoneOffset);
     const sunriseISO = weatherData.daily.sunrise[0];  
     const sunsetISO = weatherData.daily.sunset[0];    
     const sunriseTime = new Date(new Date(sunriseISO).getTime() + timezoneOffset);
     const sunsetTime = new Date(new Date(sunsetISO).getTime() + timezoneOffset);
     if (localTime >= sunriseTime && localTime < sunsetTime) {
      setNight(false);
    console.log('It is currently Day');
    } else {
      setNight(true);
    console.log('It is currently Night');
     }
      // Extract city name from display name
      const cityName = location.displayName.split(',')[0];
      const country = location.displayName.split(',').slice(-1)[0].trim();
      
      // Get weather condition info
      const weatherInfo = getWeatherInfo(weatherData.current.weather_code);
      // console.log('Weather Info > ' , weatherInfo);
      // Format the weather data
      const formattedWeather = {
        city: cityName,
        country: country,
        temperature: Math.round(weatherData.current.temperature_2m),
        condition: weatherInfo.condition,
        humidity: weatherData.current.relative_humidity_2m,
        windSpeed: Math.round(weatherData.current.wind_speed_10m * 3.6), // Convert m/s to km/h
        visibility: weatherData.current.visibility ? Math.round(weatherData.current.visibility / 1000) : 'N/A', // Convert m to km
        feelsLike: Math.round(weatherData.current.apparent_temperature),
        icon: weatherInfo.icon
      };
      
      setWeather(formattedWeather);
      
      setError('');
    } catch (err) {
      setError(err.message === 'City not found' ? 'City not found. Please try a different city name.' : 'Unable to fetch weather data. Please try again.');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <div className={`relative min-h-screen 
    ${night ? 'bg-black' : 'bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 p-4'} `}>
      {(weather?.icon === 'rainy' || weather?.icon === 'thunderstorm') && <RainBackground />}
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2">
            Weather Now
          </h1>
          <p className="text-blue-100 text-sm md:text-base">
            Real-time weather data powered by Open-Meteo API
          </p>
        </div>

        {/* Search Form */}
        <div className="mb-8">
          <div className="relative max-w-md mx-auto">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              onKeyUp={handleKeyPress}
              placeholder="Enter city name..."
              className="w-full px-4 py-3 pr-12 rounded-lg border-0 shadow-lg text-gray-800 placeholder-gray-500 bg-white"
            />
            <button
              onClick={handleSearch}
              disabled={loading}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-blue-600 hover:text-blue-800 disabled:opacity-50 transition-colors duration-200"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="text-center mb-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            <p className="text-white mt-2">Fetching weather data...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="max-w-md mx-auto mb-8 p-4 bg-red-100 border border-red-300 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
              <p className="text-red-700">{error}</p>
            </div>
          </div>
        )}

        {/* Weather Display */}
        {weather && (
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 md:p-8 shadow-2xl border border-white/20">
            {/* Location */}
            <div className="flex items-center justify-center mb-6">
              <MapPin className="w-5 h-5 text-white mr-2" />
              <h2 className="text-xl md:text-2xl font-semibold text-white">
                {weather.city}, {weather.country}
              </h2>
            </div>

            {/* Main Weather Info */}
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                {getWeatherIcon(weather.icon)}
              </div>
              <div className="text-4xl md:text-6xl font-bold text-white mb-2">
                {weather.temperature}°C
              </div>
              <div className="text-lg md:text-xl text-blue-100">
                {weather.condition}
              </div>
              <div className="text-sm md:text-base text-blue-200 mt-2">
                Feels like {weather.feelsLike}°C
              </div>
            </div>

            {/* Weather Details Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <Wind className="w-8 h-8 text-blue-200 mx-auto mb-2" />
                <div className="text-sm text-blue-200">Wind Speed</div>
                <div className="text-lg font-semibold text-white">{weather.windSpeed} km/h</div>
              </div>
              
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <Droplets className="w-8 h-8 text-blue-200 mx-auto mb-2" />
                <div className="text-sm text-blue-200">Humidity</div>
                <div className="text-lg font-semibold text-white">{weather.humidity}%</div>
              </div>
              
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <Eye className="w-8 h-8 text-blue-200 mx-auto mb-2" />
                <div className="text-sm text-blue-200">Visibility</div>
                <div className="text-lg font-semibold text-white">{weather.visibility} km</div>
              </div>
              
              <div className="bg-white/10 rounded-lg p-4 text-center">
                <Thermometer className="w-8 h-8 text-blue-200 mx-auto mb-2" />
                <div className="text-sm text-blue-200">Feels Like</div>
                <div className="text-lg font-semibold text-white">{weather.feelsLike}°C</div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
