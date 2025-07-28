import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Thermometer, Snowflake, Fire, ArrowUp, ArrowDown, ArrowsClockwise } from "@phosphor-icons/react";
import { useHAEntity, callHAService } from "@/lib/ha-service";

interface ClimateCardProps {
  entityId?: string;
  title?: string;
  name?: string;
  currentTemp?: number;
  targetTemp?: number;
  unit?: "C" | "F";
  humidity?: number;
}

export function ClimateCard({
  entityId,
  title,
  name,
  currentTemp = 20,
  targetTemp = 21,
  unit = "C",
  humidity = 45
}: ClimateCardProps) {
  const { entity, loading: entityLoading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [mode, setMode] = useState<string>("off");
  const [temperature, setTemperature] = useState(targetTemp);
  const [loading, setLoading] = useState(false);
  
  // Update state from Home Assistant if entity is available
  useEffect(() => {
    if (entity) {
      if (entity.attributes.hvac_mode) {
        setMode(entity.attributes.hvac_mode);
      }
      
      if (entity.attributes.temperature !== undefined) {
        setTemperature(entity.attributes.temperature);
      }
      
      if (entity.attributes.current_temperature !== undefined) {
        currentTemp = entity.attributes.current_temperature;
      }
      
      if (entity.attributes.humidity !== undefined) {
        humidity = entity.attributes.humidity;
      }
      
      if (entity.attributes.unit_of_measurement) {
        unit = entity.attributes.unit_of_measurement as "C" | "F";
      }
    }
  }, [entity]);

  const handleModeChange = async (value: string) => {
    if (!value) return;
    
    setLoading(true);
    try {
      if (entityId) {
        await callHAService(
          "climate",
          "set_hvac_mode",
          { hvac_mode: value },
          { entity_id: entityId }
        );
      } else {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 300));
        setMode(value);
      }
    } catch (error) {
      console.error("Failed to change climate mode:", error);
    } finally {
      setLoading(false);
    }
  };

  const adjustTemperature = async (adjustment: number) => {
    const newTemp = Math.min(Math.max(temperature + adjustment, 15), 30);
    
    setLoading(true);
    try {
      if (entityId) {
        await callHAService(
          "climate",
          "set_temperature",
          { temperature: newTemp },
          { entity_id: entityId }
        );
      } else {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 300));
        setTemperature(newTemp);
      }
    } catch (error) {
      console.error("Failed to adjust temperature:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {title || name || (entityId ? entityId.split('.')[1].replace(/_/g, ' ') : 'Climate')}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        {loading || entityLoading ? (
          <ArrowsClockwise className="h-4 w-4 animate-spin" />
        ) : (
          <Thermometer className="h-4 w-4 text-accent" weight="fill" />
        )}
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold">{currentTemp}°{unit}</div>
              <div className="text-xs text-muted-foreground">Humidity: {humidity}%</div>
            </div>
            <div className="flex flex-col gap-2">
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8 rounded-full"
                onClick={() => adjustTemperature(0.5)}
                disabled={mode === "off" || loading || entityLoading}
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button 
                variant="outline" 
                size="icon" 
                className="h-8 w-8 rounded-full"
                onClick={() => adjustTemperature(-0.5)}
                disabled={mode === "off" || loading || entityLoading}
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
            </div>
          </div>
          
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Mode</span>
              {mode !== "off" && <span>Set: {temperature}°{unit}</span>}
            </div>
            <ToggleGroup 
              type="single" 
              value={mode} 
              onValueChange={handleModeChange}
              disabled={loading || entityLoading}
            >
              <ToggleGroupItem value="off" aria-label="Off">
                Off
              </ToggleGroupItem>
              <ToggleGroupItem value="cool" aria-label="Cool" className="text-blue-500">
                <Snowflake className="h-4 w-4 mr-1" weight="fill" />
                Cool
              </ToggleGroupItem>
              <ToggleGroupItem value="heat" aria-label="Heat" className="text-orange-500">
                <Fire className="h-4 w-4 mr-1" weight="fill" />
                Heat
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}