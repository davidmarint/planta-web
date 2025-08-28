"use client";

import type { LocationInfo } from '@/types';
import { useState, useEffect, useCallback } from 'react';

// Simulación de geocodificación inversa.
// En una aplicación real, se integraría un servicio como Nominatim o Google Geocoding API.
// Para esta demostración, devolvemos ubicaciones ficticias para permitir el funcionamiento de las características.
async function mockReverseGeocode(lat: number, lon: number): Promise<{ city?: string; region?: string }> {
  await new Promise(resolve => setTimeout(resolve, 500)); // Simular retraso de API

  // Ejemplo de una ubicación ficticia principal si las coordenadas caen en un área específica (ej. centro de España)
  // Puedes ajustar estas coordenadas o añadir más casos según sea necesario.
  if (lat >= 38 && lat <= 42 && lon >= -5 && lon <= -1) { // Aproximadamente centro de España
    return { city: "Valle Fertil", region: "La Meseta Central" };
  }
  
  // Fallback genérico pero descriptivo para cualquier otra ubicación.
  // Esto asegura que las características que dependen de la región (como Top Productos) reciban un nombre.
  return { city: "Villa Esperanza", region: "Comarca Agrícola" };
}


export function useGeolocation(options?: PositionOptions) {
  const [location, setLocation] = useState<LocationInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchLocationDetails = useCallback(async (latitude: number, longitude: number) => {
    setLoading(true);
    try {
      const { city, region } = await mockReverseGeocode(latitude, longitude);
      setLocation({ latitude, longitude, city, region });
    } catch (error) {
      console.error("Error en geocodificación inversa simulada:", error);
      setLocation({ latitude, longitude, city: "N/D", region: "N/D", error: "No se pudieron obtener los detalles simulados de la ubicación" });
    } finally {
      setLoading(false);
    }
  }, []);

  const handleSuccess = (position: GeolocationPosition) => {
    const { latitude, longitude } = position.coords;
    fetchLocationDetails(latitude, longitude);
  };

  const handleError = (error: GeolocationPositionError) => {
    let errorMessage = "Ocurrió un error al obtener la ubicación.";
    switch(error.code) {
      case error.PERMISSION_DENIED:
        errorMessage = "Permiso de geolocalización denegado.";
        break;
      case error.POSITION_UNAVAILABLE:
        errorMessage = "Información de ubicación no disponible.";
        break;
      case error.TIMEOUT:
        errorMessage = "Se agotó el tiempo de espera para obtener la ubicación.";
        break;
    }
    setLocation({ latitude: 0, longitude: 0, error: errorMessage });
    setLoading(false);
  };
  
  const refreshLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocation({ latitude: 0, longitude: 0, error: "La geolocalización no es compatible con su navegador." });
      setLoading(false);
      return;
    }
    setLoading(true);
    navigator.geolocation.getCurrentPosition(handleSuccess, handleError, options);
  }, [options, fetchLocationDetails]); // fetchLocationDetails is stable due to its own useCallback with empty deps


  useEffect(() => {
    refreshLocation();
  }, [refreshLocation]); // refreshLocation is stable due to its own useCallback

  return { location, loading, refreshLocation };
}

