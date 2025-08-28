import type { WeatherData, ForecastDay } from '@/types';

// Mock function to simulate fetching current weather data
export async function fetchCurrentWeather(lat: number, lon: number): Promise<WeatherData> {
  console.log(`Fetching current weather for lat: ${lat}, lon: ${lon}`);
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  // Return mock data
  return {
    temperature: 25 + Math.random() * 5, // Random temp between 25-30
    humidity: 60 + Math.random() * 10, // Random humidity between 60-70%
    windSpeed: 5 + Math.random() * 10, // Random wind speed between 5-15 km/h
    precipitation: Math.random() > 0.7 ? Math.random() * 5 : 0, // 30% chance of rain
    description: Math.random() > 0.5 ? "Intervalos soleados" : "Parcialmente nublado",
    icon: Math.random() > 0.5 ? "01d" : "02d", // Mock icon codes
  };
}

// Mock function to simulate fetching weather forecast
export async function fetchWeatherForecast(lat: number, lon: number): Promise<ForecastDay[]> {
  console.log(`Fetching weather forecast for lat: ${lat}, lon: ${lon}`);
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  const forecast: ForecastDay[] = [];
  const today = new Date();

  for (let i = 1; i <= 3; i++) { // 3-day forecast
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    forecast.push({
      date: date.toISOString().split('T')[0],
      minTemp: 18 + Math.random() * 3,
      maxTemp: 28 + Math.random() * 5,
      description: Math.random() > 0.6 ? "Se esperan chubascos" : "Mayormente soleado",
      icon: Math.random() > 0.6 ? "09d" : "01d",
    });
  }
  return forecast;
}

// Mock function to check for extreme weather alerts
export async function fetchExtremeWeatherAlerts(lat: number, lon: number): Promise<string[]> {
  console.log(`Fetching extreme weather alerts for lat: ${lat}, lon: ${lon}`);
  await new Promise(resolve => setTimeout(resolve, 500));
  const alerts: string[] = [];
  if (Math.random() < 0.1) {
    alerts.push("Alerta: Posible helada esta noche. Proteja los cultivos sensibles.");
  }
  if (Math.random() < 0.05) {
    alerts.push("Alerta: Vientos fuertes esperados mañana por la tarde.");
  }
  if (Math.random() < 0.02) {
    alerts.push("Advertencia: Se predicen fuertes lluvias. Riesgo de inundaciones localizadas.");
  }
  return alerts;
}