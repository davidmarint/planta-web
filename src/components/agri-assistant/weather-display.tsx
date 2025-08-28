"use client";

import type { LocationInfo, WeatherData, ForecastDay } from '@/types';
import React, { useState, useEffect, useCallback } from 'react';
import { fetchCurrentWeather, fetchWeatherForecast, fetchExtremeWeatherAlerts } from '@/lib/weather-api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Thermometer, Droplets, Wind, CloudRain, CalendarDays, Sun } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';

interface WeatherDisplayProps {
  location: LocationInfo | null;
  isVoiceEnabled: boolean;
  speak: ReturnType<typeof useSpeechSynthesis>['speak'];
}

export function WeatherDisplay({ location, isVoiceEnabled, speak }: WeatherDisplayProps) {
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [alerts, setAlerts] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadWeatherData = useCallback(async (lat: number, lon: number) => {
    setLoading(true);
    setError(null);
    try {
      const [weatherRes, forecastRes, alertsRes] = await Promise.all([
        fetchCurrentWeather(lat, lon),
        fetchWeatherForecast(lat, lon),
        fetchExtremeWeatherAlerts(lat, lon),
      ]);
      setCurrentWeather(weatherRes);
      setForecast(forecastRes);
      setAlerts(alertsRes);

      if (isVoiceEnabled && alertsRes.length > 0) {
        const alertText = `Alertas Climáticas: ${alertsRes.join('. ')}`;
        speak(alertText, 'es-ES');
      } else if (isVoiceEnabled && weatherRes) {
         const weatherSummary = `Clima actual: ${weatherRes.temperature.toFixed(1)} grados, ${weatherRes.description}. Humedad ${weatherRes.humidity.toFixed(0)} por ciento. Velocidad del viento ${weatherRes.windSpeed.toFixed(1)} kilómetros por hora.`;
         speak(weatherSummary, 'es-ES');
      }

    } catch (err) {
      console.error("No se pudieron obtener los datos del clima:", err);
      setError("No se pudo cargar la información del clima. Por favor, inténtelo de nuevo más tarde.");
      if (isVoiceEnabled) {
        speak("Lo siento, no pude cargar la información del clima en este momento.", 'es-ES');
      }
    } finally {
      setLoading(false);
    }
  }, [isVoiceEnabled, speak]);

  useEffect(() => {
    if (location && location.latitude && location.longitude && !location.error) {
      loadWeatherData(location.latitude, location.longitude);
    } else if (location?.error) {
      setError(`No se puede obtener el clima: ${location.error}`);
      setLoading(false);
    } else {
      setLoading(false); // No location yet
    }
  }, [location, loadWeatherData]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-32 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (error) {
    return <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertTitle>Error</AlertTitle><AlertDescription>{error}</AlertDescription></Alert>;
  }

  if (!currentWeather) {
    return <p>Esperando la ubicación para obtener los datos del clima...</p>;
  }

  return (
    <div className="space-y-6">
      {alerts.length > 0 && (
        <Alert variant="destructive" className="bg-accent/20 border-accent text-accent-foreground">
          <AlertCircle className="h-5 w-5 text-accent" />
          <AlertTitle className="font-semibold">¡Alertas de Clima Extremo!</AlertTitle>
          {alerts.map((alertMsg, index) => (
            <AlertDescription key={index}>{alertMsg}</AlertDescription>
          ))}
        </Alert>
      )}

      <Card className="shadow-lg bg-background/70 border-primary/30">
        <CardHeader>
          <CardTitle className="flex items-center text-2xl text-primary">
            <Sun className="w-7 h-7 mr-2" /> Clima Actual en {location?.city || 'su área'}
          </CardTitle>
          <CardDescription>Según la última actualización.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-lg">
          <div className="flex items-center space-x-2 p-3 bg-secondary/30 rounded-md">
            <Thermometer className="w-6 h-6 text-accent" />
            <span>{currentWeather.temperature.toFixed(1)}°C</span>
          </div>
          <div className="flex items-center space-x-2 p-3 bg-secondary/30 rounded-md">
            <Droplets className="w-6 h-6 text-accent" />
            <span>{currentWeather.humidity.toFixed(0)}% Hum.</span>
          </div>
          <div className="flex items-center space-x-2 p-3 bg-secondary/30 rounded-md">
            <Wind className="w-6 h-6 text-accent" />
            <span>{currentWeather.windSpeed.toFixed(1)} km/h</span>
          </div>
          <div className="flex items-center space-x-2 p-3 bg-secondary/30 rounded-md">
            <CloudRain className="w-6 h-6 text-accent" />
            <span>{currentWeather.precipitation.toFixed(1)} mm Lluvia</span>
          </div>
          <p className="col-span-full text-center text-muted-foreground italic mt-2">{currentWeather.description}</p>
        </CardContent>
      </Card>

      <h3 className="text-xl font-semibold text-primary mt-6 mb-2 flex items-center">
        <CalendarDays className="w-6 h-6 mr-2" /> Pronóstico de 3 Días
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {forecast.map((day, index) => (
          <Card key={index} className="shadow-md bg-background/70 border-primary/20">
            <CardHeader>
              <CardTitle className="text-lg">{new Date(day.date).toLocaleDateString('es-ES', { weekday: 'short', month: 'short', day: 'numeric' })}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1">
              <p className="flex items-center"><Thermometer className="w-4 h-4 mr-1 text-accent" /> Máx: {day.maxTemp.toFixed(1)}°C, Mín: {day.minTemp.toFixed(1)}°C</p>
              <p className="text-muted-foreground">{day.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}