import React, { useState, useEffect, useCallback } from 'react';
import { recommendTopProducts, type RecommendTopProductsInput } from '@/ai/recommend-top-products';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, ListChecks } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { LocationInfo } from '@/types';
import type { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';

interface TopProductsProps {
  location: LocationInfo | null;
  isVoiceEnabled: boolean;
  speak: ReturnType<typeof useSpeechSynthesis>['speak'];
}

export function TopProducts({ location, isVoiceEnabled, speak }: TopProductsProps) {
  const [products, setProducts] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTopProducts = useCallback(async (region: string) => {
    setLoading(true);
    setError(null);
    try {
      const input: RecommendTopProductsInput = { region };
      const result = await recommendTopProducts(input);
      setProducts(result.products);
      if (isVoiceEnabled) {
        const productText = `Los productos más demandados en ${region} son: ${result.products.join(', ')}.`;
        speak(productText, 'es-ES');
      }
    } catch (err) {
      console.error("No se pudieron obtener los productos más demandados:", err);
      const errorMessage = err instanceof Error ? err.message : "Ocurrió un error desconocido.";
      setError(`No se pudieron cargar los productos más demandados. ${errorMessage}`);
      if (isVoiceEnabled) {
        speak("Lo siento, no pude cargar los productos más demandados en este momento.", 'es-ES');
      }
    } finally {
      setLoading(false);
    }
  }, [isVoiceEnabled, speak]);

  useEffect(() => {
    if (location?.region) {
      fetchTopProducts(location.region);
    }
  }, [location, fetchTopProducts]);

  const handleFetchClick = () => {
    if (location?.region) {
      fetchTopProducts(location.region);
    } else {
      setError("La información de ubicación no está disponible para determinar la región.");
      if (isVoiceEnabled) {
        speak("La información de ubicación no está disponible para determinar la región.", 'es-ES');
      }
    }
  };

  if (!location?.region && !loading && !error && products.length === 0) {
    return (
      <div className="text-center p-4 space-y-2">
        <p>Región de ubicación aún no determinada. Haga clic para obtener los productos más demandados una vez que se establezca la ubicación.</p>
        <Button onClick={handleFetchClick} disabled={!location?.region}>
          Obtener Productos Más Demandados para Mi Región
        </Button>
      </div>
    );
  }

  return (
    <Card className="shadow-lg bg-background/70 border-primary/30">
      <CardHeader>
        <CardTitle className="flex items-center text-xl text-primary">
          <ListChecks className="w-6 h-6 mr-2" /> Top 10 Productos Más Demandados
        </CardTitle>
        <CardDescription>Basado en datos para {location?.region || 'su región'}.</CardDescription>
      </CardHeader>
      <CardContent>
        {loading && (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-6 w-full rounded" />)}
          </div>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {!loading && !error && products.length > 0 && (
          <ol className="list-decimal list-inside space-y-2 text-lg">
            {products.map((product, index) => (
              <li key={index} className="p-1 bg-secondary/20 rounded">{product}</li>
            ))}
          </ol>
        )}
        {!loading && !error && products.length === 0 && !location?.region && (
          <p>Esperando información de la región o haga clic en el botón de abajo.</p>
        )}
        {!loading && (
           <Button onClick={handleFetchClick} className="mt-4 w-full" disabled={!location?.region || loading}>
            {loading ? "Cargando..." : "Actualizar Productos Más Demandados"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}