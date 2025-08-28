"use client";

import { useState } from "react";
import Image from "next/image";
import { MapPin, CloudSun, ShoppingBasket, TrendingUp, Smartphone, Settings2, Wheat, Edit3, Map } from 'lucide-react';

import { useGeolocation } from '@/hooks/use-geolocation';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';
import { useToast } from "@/hooks/use-toast";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from "@/components/ui/skeleton";
import { Accordion } from '@/components/ui/accordion';
import { FeatureAccordion } from '@/components/agri-assistant/feature-accordion';
import { WeatherDisplay } from "@/components/agri-assistant/weather-display";
import { TopProducts } from "@/components/agri-assistant/top-products";
import { OptimalSellingTime } from '@/components/agri-assistant/optimal-selling-time';
import { SmsNotifications } from '@/components/agri-assistant/sms-notifications';
import type { WeatherData, ForecastDay, LocationInfo } from '@/types';

export default function Home() {
  const { location: autoLocation, loading: geoLoading, refreshLocation } = useGeolocation();
  const { speak, cancel, speaking, supported: speechSynthesisSupported } = useSpeechSynthesis();
  const { toast } = useToast();

  const [manualCity, setManualCity] = useState('');
  const [manualRegion, setManualRegion] = useState('');
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [overriddenLocation, setOverriddenLocation] = useState<LocationInfo | null>(null);
  const [activeAccordionItem, setActiveAccordionItem] = useState<string | undefined>(undefined);
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [forecast, setForecast] = useState<ForecastDay[]>([]);

   const effectiveLocation = overriddenLocation || autoLocation;
  
    const handleAccordionOpen = (value: string) => {
    setActiveAccordionItem(value);
    if (isVoiceEnabled && value) {
        let featureName = "";
        if (value === "weather") featureName = "Información del Clima";
        else if (value === "top-products") featureName = "Productos Más Demandados";
        else if (value === "selling-time") featureName = "Asesor de Tiempo Óptimo de Venta";
        else if (value === "sms-notifications") featureName = "Configuración de Notificaciones SMS";
        
        if(featureName) speak(`Abriendo sección ${featureName}.`, 'es-ES');
    }
  };

   const handleSetManualLocation = () => {
    if (manualCity.trim() && manualRegion.trim()) {
      const newManualLocation: LocationInfo = {
        latitude: 0, // Usamos 0,0 como placeholder, mockReverseGeocode se encargará o los componentes usarán city/region
        longitude: 0,
        city: manualCity.trim(),
        region: manualRegion.trim(),
      };
      setOverriddenLocation(newManualLocation);
    toast({ title: "Ubicación Manual Establecida", description: `Usando ${manualCity}, ${manualRegion} como ubicación.`});
      if (isVoiceEnabled) speak(`Ubicación manual establecida a ${manualCity}, ${manualRegion}.`, 'es-ES');
    } else {
      toast({ title: "Error", description: "Por favor, ingrese tanto la ciudad como la región.", variant: "destructive" });
      if (isVoiceEnabled) speak("Por favor, ingrese tanto la ciudad como la región.", 'es-ES');
    }
  };

   const handleClearManualLocation = () => {
    setOverriddenLocation(null);
    setManualCity('');
    setManualRegion('');
    refreshLocation(); // Volver a la geolocalización automática
    toast({ title: "Usando Geolocalización Automática", description: "Se ha borrado la ubicación manual."});
    if (isVoiceEnabled) speak("Ubicación manual borrada. Usando geolocalización automática.", 'es-ES');
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 bg-background text-foreground font-sans">
      <header className="w-full max-w-3xl mb-8 text-center">
        <div className="flex items-center justify-center mb-2">
          <Wheat className="w-12 h-12 text-primary mr-3" />
          <h1 className="text-5xl font-bold text-primary ">AgriAsistente</h1>
        </div>
        <p className="text-lg text-muted-foreground">Su compañero inteligente para el éxito agrícola.</p>
      </header>

       <main className="w-full max-w-3xl space-y-6">
        {/* <VoiceSettings 
          isVoiceEnabled={isVoiceEnabled} 
          setIsVoiceEnabled={setIsVoiceEnabled} 
          speechSynthesisSupported={speechSynthesisSupported}
          speak={speak}
        /> */}

        <Card className="shadow-md border border-border">
          <CardHeader>
            <CardTitle className="flex items-center text-xl text-primary">
              <Edit3 className="w-6 h-6 mr-2" /> Establecer Ubicación Manual
            </CardTitle>
            <CardDescription>Ingrese una ciudad y región para anular la geolocalización automática.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="manualCity" className="text-lg">Ciudad</Label>
              <Input 
                id="manualCity" 
                value={manualCity} 
                onChange={(e) => setManualCity(e.target.value)} 
                placeholder="Ej: Villa Esperanza" 
                className="mt-1 text-base p-3"
              />
            </div>
            <div>
              <Label htmlFor="manualRegion" className="text-lg">Región / Comarca</Label>
              <Input 
                id="manualRegion" 
                value={manualRegion} 
                onChange={(e) => setManualRegion(e.target.value)} 
                placeholder="Ej: Comarca Agrícola" 
                className="mt-1 text-base p-3"
              />
            </div>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <Button onClick={handleSetManualLocation} className="w-full sm:w-auto text-base py-3 bg-accent hover:bg-accent/90 text-accent-foreground">
                Usar Ubicación Manual
              </Button>
              {overriddenLocation && (
                <Button onClick={handleClearManualLocation} variant="outline" className="w-full sm:w-auto text-base py-3">
                  <Map className="w-5 h-5 mr-2" /> Usar Geolocalización Automática
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="p-4 bg-card rounded-lg shadow-md border border-border">
          <h2 className="text-xl font-semibold mb-2 flex items-center text-primary">
            <MapPin className="w-6 h-6 mr-2" /> 
            Ubicación Actual {overriddenLocation ? <span className="text-sm ml-1 text-accent">(Manual)</span> : <span className="text-sm ml-1 text-secondary-foreground">(Automática)</span>}
          </h2>
          {(!overriddenLocation && geoLoading) && <Skeleton className="h-6 w-3/4 rounded" />}
          
          {effectiveLocation?.error && !geoLoading && (
            <p className="text-destructive">{effectiveLocation.error}</p>
          )}

          {effectiveLocation && !effectiveLocation.error && (
            <p className="text-lg">
              {effectiveLocation.city && effectiveLocation.region 
                ? `${effectiveLocation.city}, ${effectiveLocation.region}` 
                : (overriddenLocation ? "Procesando ubicación manual..." : "Adquiriendo ubicación...")}
            </p>
          )}
          
          {!overriddenLocation && !geoLoading && (
             <Button onClick={refreshLocation} variant="outline" size="sm" className="mt-2">Actualizar Geolocalización</Button>
          )}
        </div>

        <Accordion type="single" collapsible className="w-full" value={activeAccordionItem} onValueChange={handleAccordionOpen}>
          <FeatureAccordion 
            title="Información del Clima" 
            icon={CloudSun} 
            value="weather" 
            onOpenChange={handleAccordionOpen} 
            disabled={!effectiveLocation || !!effectiveLocation.error}
          >
            <WeatherDisplay location={effectiveLocation} isVoiceEnabled={isVoiceEnabled} speak={speak} />
          </FeatureAccordion>

          <FeatureAccordion 
            title="Productos Más Demandados" 
            icon={ShoppingBasket} 
            value="top-products" 
            onOpenChange={handleAccordionOpen} 
            disabled={!effectiveLocation || !!effectiveLocation.error || !effectiveLocation.region}
          >
            <TopProducts location={effectiveLocation} isVoiceEnabled={isVoiceEnabled} speak={speak} />
          </FeatureAccordion>

          <FeatureAccordion 
            title="Asesor de Tiempo Óptimo de Venta" 
            icon={TrendingUp} 
            value="selling-time" 
            onOpenChange={handleAccordionOpen} 
            disabled={!effectiveLocation || !!effectiveLocation.error || !currentWeather || (!effectiveLocation.city && !effectiveLocation.region)}
          >
            <OptimalSellingTime 
              location={effectiveLocation} 
              currentWeather={currentWeather}
              forecast={forecast}
              isVoiceEnabled={isVoiceEnabled} 
              speak={speak} 
            />
          </FeatureAccordion>

          <FeatureAccordion title="Notificaciones SMS (Simulacro)" icon={Smartphone} value="sms-notifications" onOpenChange={handleAccordionOpen}>
            <SmsNotifications isVoiceEnabled={isVoiceEnabled} speak={speak}/>
          </FeatureAccordion>
        </Accordion>
      </main>

       <footer className="mt-12 text-center text-muted-foreground text-sm">
        <p>&copy; {new Date().getFullYear()} AgriAsistente. Empoderando a los agricultores locales.</p>
      </footer>
    </div>
  );
}
