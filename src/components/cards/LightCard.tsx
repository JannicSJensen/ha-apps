import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { LightbulbFilament, ArrowsClockwise } from "@phosphor-icons/react";

interface LightCardProps {
  name: string;
  icon?: string;
  initialState?: boolean;
  initialBrightness?: number;
}

export function LightCard({ name, initialState = false, initialBrightness = 50 }: LightCardProps) {
  const [isOn, setIsOn] = useState(initialState);
  const [brightness, setBrightness] = useState(initialBrightness);
  const [loading, setLoading] = useState(false);

  const toggleLight = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsOn(!isOn);
      setLoading(false);
    }, 300);
  };

  const handleBrightnessChange = (value: number[]) => {
    setBrightness(value[0]);
  };

  return (
    <Card className={`ha-card ${isOn ? 'border-accent/30' : ''}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">{name}</CardTitle>
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" disabled={loading}>
          {loading ? (
            <ArrowsClockwise className="h-4 w-4 animate-spin" />
          ) : (
            <LightbulbFilament
              weight={isOn ? "fill" : "regular"}
              className={`h-4 w-4 ${isOn ? 'text-amber-400' : ''}`}
            />
          )}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">
              {isOn ? 'On' : 'Off'}
            </span>
            <Switch
              checked={isOn}
              onCheckedChange={toggleLight}
              disabled={loading}
            />
          </div>
          
          <div className={`space-y-2 ${!isOn ? 'opacity-50' : ''}`}>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Brightness</span>
              <span className="text-sm font-medium">{brightness}%</span>
            </div>
            <Slider
              disabled={!isOn || loading}
              value={[brightness]}
              min={1}
              max={100}
              step={1}
              onValueChange={handleBrightnessChange}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}