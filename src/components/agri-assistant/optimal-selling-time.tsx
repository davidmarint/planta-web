import React, { useState, useCallback } from 'react';
// Mock types for SuggestOptimalSellingTimeInput and SuggestOptimalSellingTimeOutput
type SuggestOptimalSellingTimeInput = {
    product: string;
    location: string;
    marketDays: string;
    weatherForecast: string;
    localConsumptionPatterns: string;
};

type SuggestOptimalSellingTimeOutput = {
    optimalSellingTime: string;
    reasoning: string;
};

// Mock function to simulate AI suggestion
async function suggestOptimalSellingTime(input: SuggestOptimalSellingTimeInput): Promise<SuggestOptimalSellingTimeOutput> {
    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 1200));
    return {
        optimalSellingTime: "Miércoles por la mañana",
        reasoning: `Basado en el clima (${input.weatherForecast}), los días de mercado (${input.marketDays}) y los patrones de consumo (${input.localConsumptionPatterns || "no especificados"}), se recomienda vender el producto "${input.product}" el miércoles por la mañana para maximizar las ventas.`,
    };
}
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, Lightbulb, Zap } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { LocationInfo, WeatherData, ForecastDay } from '@/types';
import type { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';


interface OptimalSellingTimeProps {
  location: LocationInfo | null;
  currentWeather: WeatherData | null;
  forecast: ForecastDay[];
  isVoiceEnabled: boolean;
  speak: ReturnType<typeof useSpeechSynthesis>['speak'];
}

export function OptimalSellingTime({ location, currentWeather, forecast, isVoiceEnabled, speak }: OptimalSellingTimeProps) {
  const [product, setProduct] = useState('');
  const [marketDays, setMarketDays] = useState('');
  const [consumptionPatterns, setConsumptionPatterns] = useState('');
  const [recommendation, setRecommendation] = useState<SuggestOptimalSellingTimeOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const weatherForecastSummary = `Actual: ${currentWeather?.description}, Temp: ${currentWeather?.temperature}°C. Pronóstico: ${forecast.map(f => `${new Date(f.date).toLocaleDateString('es-ES', {weekday: 'short'})}: ${f.description}, ${f.maxTemp}°C`).join('; ')}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location?.city && !location?.region) {
      setError("Se requiere información de ubicación.");
      if (isVoiceEnabled) speak("Se requiere información de ubicación para obtener asesoramiento sobre el tiempo de venta.", 'es-ES');
      return;
    }
    setLoading(true);
    setError(null);
    setRecommendation(null);

    const input: SuggestOptimalSellingTimeInput = {
      product,
      location: location?.city || location?.region || 'ubicación actual',
      marketDays,
      weatherForecast: weatherForecastSummary,
      localConsumptionPatterns: consumptionPatterns,
    };

    try {
      const result = await suggestOptimalSellingTime(input);
      setRecommendation(result);
      if (isVoiceEnabled) {
        const recommendationText = `Para ${product}, el tiempo óptimo de venta es ${result.optimalSellingTime}. Razonamiento: ${result.reasoning}`;
        speak(recommendationText, 'es-ES');
      }
    } catch (err) {
      console.error("No se pudo obtener la sugerencia de tiempo de venta:", err);
      const errorMessage = err instanceof Error ? err.message : "Ocurrió un error desconocido.";
      setError(`No se pudo obtener la recomendación. ${errorMessage}`);
      if (isVoiceEnabled) {
        speak("Lo siento, no pude obtener una recomendación de tiempo de venta en este momento.", 'es-ES');
      }
    } finally {
      setLoading(false);
    }
  };
  
  const handleSpeakRecommendation = () => {
    if (recommendation && isVoiceEnabled) {
      const recommendationText = `Para ${product}, el tiempo óptimo de venta es ${recommendation.optimalSellingTime}. Razonamiento: ${recommendation.reasoning}`;
      speak(recommendationText, 'es-ES');
    }
  };


  return (
    <Card className="shadow-lg bg-background/70 border-primary/30">
      <CardHeader>
        <CardTitle className="flex items-center text-xl text-primary">
         <Zap className="w-6 h-6 mr-2" /> Asesor IA de Tiempo de Venta
        </CardTitle>
        <CardDescription>Obtenga consejos inteligentes sobre cuándo vender sus productos.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="product" className="text-lg">Producto Agrícola</Label>
            <Input id="product" value={product} onChange={(e) => setProduct(e.target.value)} placeholder="Ej: Tomates, Maíz" required className="mt-1 text-base p-3"/>
          </div>
          <div>
            <Label htmlFor="marketDays" className="text-lg">Días de Mercado</Label>
            <Input id="marketDays" value={marketDays} onChange={(e) => setMarketDays(e.target.value)} placeholder="Ej: Lunes, Miércoles, Viernes" required className="mt-1 text-base p-3"/>
          </div>
          <div>
            <Label htmlFor="consumptionPatterns" className="text-lg">Patrones de Consumo Local (Opcional)</Label>
            <Textarea id="consumptionPatterns" value={consumptionPatterns} onChange={(e) => setConsumptionPatterns(e.target.value)} placeholder="Ej: Alta demanda los fines de semana, festivales" className="mt-1 text-base p-3"/>
          </div>
          <Button type="submit" disabled={loading || !location} className="w-full text-lg py-6 bg-accent hover:bg-accent/90 text-accent-foreground">
            {loading ? 'Obteniendo Consejo...' : 'Obtener Consejo de Tiempo de Venta'}
          </Button>
        </form>

        {error && (
          <Alert variant="destructive" className="mt-6">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading && !recommendation && (
           <div className="mt-6 space-y-3">
             <Skeleton className="h-8 w-3/4" />
             <Skeleton className="h-4 w-full" />
             <Skeleton className="h-4 w-5/6" />
           </div>
        )}

        {recommendation && !loading && (
          <Card className="mt-6 bg-primary/10 border-primary shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center text-primary"><Lightbulb className="w-5 h-5 mr-2"/> Recomendación para {product}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="font-semibold text-lg">Tiempo Óptimo de Venta:</h4>
                <p className="text-lg text-accent">{recommendation.optimalSellingTime}</p>
              </div>
              <div>
                <h4 className="font-semibold text-lg">Razonamiento:</h4>
                <p className="text-muted-foreground">{recommendation.reasoning}</p>
              </div>
            </CardContent>
            {isVoiceEnabled && (
              <CardFooter>
                <Button onClick={handleSpeakRecommendation} variant="outline" size="sm">
                  Leer Recomendación en Voz Alta
                </Button>
              </CardFooter>
            )}
          </Card>
        )}
      </CardContent>
    </Card>
  );
}