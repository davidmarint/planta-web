export interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  precipitation: number; // mm or percentage
  description: string;
  icon: string; // Icon code from weather API
}

export interface ForecastDay {
  date: string;
  minTemp: number;
  maxTemp: number;
  description: string;
  icon: string;
}

export interface LocationInfo {
  latitude: number;
  longitude: number;
  city?: string;
  region?: string;
  error?: string;
}