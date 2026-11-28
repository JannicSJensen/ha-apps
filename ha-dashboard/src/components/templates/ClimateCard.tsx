import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Thermometer, ArrowsClockwise, Snowflake, Fire, Fan } from "@phosphor-icons/react";
import { useHAEntity, callHAService } from "@/lib/ha-service";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface ClimateCardProps {
  name: string;
  entityId?: string;
  currentTemp?: number;
  targetTemp?: number;
  minTemp?: number;
  maxTemp?: number;
}

export function ClimateCard({ 
  name, 
  entityId, 
  currentTemp = 21, 
  targetTemp = 21, 
  minTemp = 16, 
  maxTemp = 30
}: ClimateCardProps) {
  const { entity, loading: entityLoading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [tempTarget, setTempTarget] = useState(targetTemp);
  const [hvacMode, setHvacMode] = useState<string>("off");
  const [loading, setLoading] = useState(false);
  const [tempRange, setTempRange] = useState({ min: minTemp, max: maxTemp });
  const [fanMode, setFanMode] = useState<string>("auto");

  // Update state from Home Assistant if entity is available
  useEffect(() => {
    if (entity) {
      setHvacMode(entity.state);
      
      if (entity.attributes.temperature !== undefined) {
        setTempTarget(entity.attributes.temperature);
      }
      
      if (entity.attributes.min_temp !== undefined && entity.attributes.max_temp !== undefined) {
        setTempRange({
          min: entity.attributes.min_temp,
          max: entity.attributes.max_temp
        });
      }
      
      if (entity.attributes.fan_mode) {
        setFanMode(entity.attributes.fan_mode);
      }
    }
  }, [entity]);

  const handleModeChange = async (mode: string) => {
    setLoading(true);
    
    try {
      if (entityId) {
        await callHAService(
          "climate", 
          "set_hvac_mode", 
          { hvac_mode: mode }, 
          { entity_id: entityId }
        );
      } else {
        // Simulate API call if no entityId
        await new Promise(resolve => setTimeout(resolve, 300));
        setHvacMode(mode);
      }
    } catch (error) {
      console.error("Failed to change mode:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFanModeChange = async (mode: string) => {
    if (!entityId || loading || entityLoading) return;
    
    try {
      await callHAService(
        "climate", 
        "set_fan_mode", 
        { fan_mode: mode }, 
        { entity_id: entityId }
      );
    } catch (error) {
      console.error("Failed to change fan mode:", error);
    }
  };

  const handleTemperatureChange = async (value: number[]) => {
    const newTemp = value[0];
    setTempTarget(newTemp);
    
    // Don't call service if entity doesn't exist or if the climate is off
    if (!entityId || hvacMode === "off") return;
    
    try {
      await callHAService(
        "climate",
        "set_temperature",
        { temperature: newTemp },
        { entity_id: entityId }
      );
    } catch (error) {
      console.error("Failed to set temperature:", error);
    }
  };

  // Helper to get current temperature - from entity or prop
  const getCurrentTemp = () => {
    if (entity && entity.attributes.current_temperature !== undefined) {
      return entity.attributes.current_temperature;
    }
    return currentTemp;
  };

  // Get mode icon
  const getModeIcon = () => {
    if (loading || entityLoading) {
      return <ArrowsClockwise className="h-4 w-4 animate-spin" />;
    }
    
    switch (hvacMode) {
      case "cool":
        return <Snowflake weight="fill" className="h-4 w-4 text-blue-500" />;
      case "heat":
        return <Fire weight="fill" className="h-4 w-4 text-amber-500" />;
      case "fan_only":
        return <Fan weight="fill" className="h-4 w-4 text-sky-500" />;
      default:
        return <Thermometer className="h-4 w-4 text-muted-foreground" />;
    }
  };

  // Get status color for temperature
  const getTempColor = () => {
    const current = getCurrentTemp();
    
    if (hvacMode === "off") return "text-muted-foreground";
    
    if (hvacMode === "cool" && current > tempTarget) {
      return "text-blue-500";
    } else if (hvacMode === "heat" && current < tempTarget) {
      return "text-amber-500";
    }
    
    return "text-foreground";
  };

  const isActive = hvacMode !== "off";

  return (
    <Card className={`ha-card ${isActive ? 'border-accent/30' : ''}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center gap-2">
          <Badge variant={isActive ? "outline" : "secondary"} className="text-xs">
            {hvacMode.replace("_", " ")}
          </Badge>
          {getModeIcon()}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          <div className="flex justify-between items-baseline">
            <span className="text-2xl font-semibold">
              <span className={getTempColor()}>
                {getCurrentTemp()}°C
              </span>
            </span>
            {isActive && (
              <span className="text-sm">
                Target: <span className="font-medium">{tempTarget}°C</span>
              </span>
            )}
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <Select 
              value={hvacMode} 
              onValueChange={handleModeChange}
              disabled={loading || entityLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="off">Off</SelectItem>
                <SelectItem value="heat">Heat</SelectItem>
                <SelectItem value="cool">Cool</SelectItem>
                <SelectItem value="auto">Auto</SelectItem>
                <SelectItem value="fan_only">Fan Only</SelectItem>
              </SelectContent>
            </Select>
            
            <Select 
              value={fanMode} 
              onValueChange={handleFanModeChange}
              disabled={!isActive || loading || entityLoading}
            >
              <SelectTrigger>
                <SelectValue placeholder="Fan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="auto">Auto</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className={`space-y-2 ${!isActive ? 'opacity-50' : ''}`}>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Temperature</span>
              <span className="text-sm font-medium">{tempTarget}°C</span>
            </div>
            <Slider
              disabled={!isActive || loading || entityLoading}
              value={[tempTarget]}
              min={tempRange.min}
              max={tempRange.max}
              step={0.5}
              onValueChange={handleTemperatureChange}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}