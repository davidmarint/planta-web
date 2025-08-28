import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Smartphone, Bell } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';

interface SmsNotificationsProps {
  isVoiceEnabled: boolean;
  speak: ReturnType<typeof useSpeechSynthesis>['speak'];
}

export function SmsNotifications({ isVoiceEnabled, speak }: SmsNotificationsProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [weatherAlertsEnabled, setWeatherAlertsEnabled] = useState(false);
  const [marketAlertsEnabled, setMarketAlertsEnabled] = useState(false);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would save these preferences to a backend and integrate with an SMS service.
    console.log("Preferencias SMS:", { phoneNumber, weatherAlertsEnabled, marketAlertsEnabled });
    toast({
      title: "Preferencias Guardadas (Simulacro)",
      description: "Sus configuraciones de notificación SMS han sido 'guardadas'. Esto es una simulación.",
      duration: 3000,
    });
    if (isVoiceEnabled) {
      speak("Sus configuraciones de notificación SMS han sido guardadas (simulacro).", 'es-ES');
    }
  };

  return (
    <Card className="shadow-lg bg-background/70 border-primary/30">
      <CardHeader>
        <CardTitle className="flex items-center text-xl text-primary">
          <Bell className="w-6 h-6 mr-2" /> Notificaciones SMS (Simulacro)
        </CardTitle>
        <CardDescription>Configure alertas SMS para actualizaciones importantes. Esta es una demostración no funcional.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="phoneNumber" className="text-lg">Número de Teléfono</Label>
            <div className="flex items-center space-x-2 mt-1">
              <Smartphone className="w-6 h-6 text-muted-foreground" />
              <Input 
                id="phoneNumber" 
                type="tel" 
                value={phoneNumber} 
                onChange={(e) => setPhoneNumber(e.target.value)} 
                placeholder="Ingrese su número de teléfono" 
                className="text-base p-3"
              />
            </div>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-md">
            <Label htmlFor="weatherAlerts" className="text-lg">Alertas de Clima Extremo</Label>
            <Switch
              id="weatherAlerts"
              checked={weatherAlertsEnabled}
              onCheckedChange={setWeatherAlertsEnabled}
              aria-label="Activar alertas de clima extremo"
            />
          </div>
          
          <div className="flex items-center justify-between p-3 bg-secondary/20 rounded-md">
            <Label htmlFor="marketAlerts" className="text-lg">Alertas de Actualización de Mercado</Label>
            <Switch
              id="marketAlerts"
              checked={marketAlertsEnabled}
              onCheckedChange={setMarketAlertsEnabled}
              aria-label="Activar alertas de actualización de mercado"
            />
          </div>
          
          <Button type="submit" className="w-full text-lg py-6 bg-accent hover:bg-accent/90 text-accent-foreground">Guardar Preferencias SMS</Button>
        </form>
      </CardContent>
    </Card>
  );
}
