import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { LightbulbFilament, ArrowsClockwise } from "@phosphor-icons/react";
import { useHAEntity, callHAService } from "@/lib/ha-service";

interface LightCardProps {
  entityId?: string;
  title?: string;
  name?: string;
  icon?: string;
  initialState?: boolean;
  initialBrightness?: number;
}

export function LightCard({ entityId, title, name, initialState = false, initialBrightness = 50 }: LightCardProps) {
  const { entity, loading: entityLoading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [isOn, setIsOn] = useState(initialState);
  const [brightness, setBrightness] = useState(initialBrightness);
  const [loading, setLoading] = useState(false);

  // Update state from Home Assistant if entity is available
  useEffect(() => {
    if (entity) {
      setIsOn(entity.state === "on");
      if (entity.attributes.brightness) {
        // Home Assistant brightness is 0-255, convert to percentage
        const brightnessPct = Math.round((entity.attributes.brightness / 255) * 100);
        setBrightness(brightnessPct);
      }
    }
  }, [entity]);

  const toggleLight = async () => {
    setLoading(true);
    
    try {
      if (entityId) {
        // Call Home Assistant service
        await callHAService(
          "light", 
          isOn ? "turn_off" : "turn_on", 
          {}, 
          { entity_id: entityId }
        );
      } else {
        // Simulate API call if no entityId
        await new Promise(resolve => setTimeout(resolve, 300));
        setIsOn(!isOn);
      }
    } catch (error) {
      console.error("Failed to toggle light:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBrightnessChange = async (value: number[]) => {
    const newBrightness = value[0];
    setBrightness(newBrightness);
    
    // Don't call service if entity doesn't exist or if the light is off
    if (!entityId || !isOn) return;
    
    try {
      // Home Assistant brightness is 0-255
      const haBrightness = Math.round((newBrightness / 100) * 255);
      await callHAService(
        "light",
        "turn_on",
        { brightness: haBrightness },
        { entity_id: entityId }
      );
    } catch (error) {
      console.error("Failed to set brightness:", error);
    }
  };

  return (
    <Card className={`ha-card ${isOn ? 'border-accent/30' : ''}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {title || name || (entityId ? entityId.split('.')[1].replace(/_/g, ' ') : 'Light')}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" disabled={loading || entityLoading}>
          {loading || entityLoading ? (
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
              disabled={loading || entityLoading}
            />
          </div>
          
          <div className={`space-y-2 ${!isOn ? 'opacity-50' : ''}`}>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Brightness</span>
              <span className="text-sm font-medium">{brightness}%</span>
            </div>
            <Slider
              disabled={!isOn || loading || entityLoading}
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