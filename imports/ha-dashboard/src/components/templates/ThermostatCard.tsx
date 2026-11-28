import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Thermometer, Plus, Minus, ArrowUp, ArrowDown } from "@phosphor-icons/react";
import { useHAEntity } from "@/lib/ha-service";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";

interface ThermostatCardProps {
  name: string;
  entityId?: string;
  showControls?: boolean;
  unit?: string;
}

export function ThermostatCard({ 
  name, 
  entityId, 
  showControls = true,
  unit = "°C"
}: ThermostatCardProps) {
  const { entity, callService, loading } = entityId ? useHAEntity(entityId) : { entity: null, callService: null, loading: false };
  const [localTemp, setLocalTemp] = useState(entity?.attributes?.temperature || 20);

  // Get current state from entity or use demo values
  const currentTemp = entity?.attributes?.current_temperature || 22;
  const targetTemp = entity?.attributes?.temperature || localTemp;
  const mode = entity?.state || "heat";
  const isUnavailable = entity?.state === "unavailable";

  const handleTempChange = async (temp: number) => {
    setLocalTemp(temp);
    if (callService) {
      try {
        await callService("climate", "set_temperature", {
          temperature: temp
        });
      } catch (error) {
        console.error("Failed to set temperature:", error);
      }
    }
  };

  const handleModeChange = async (newMode: string) => {
    if (callService) {
      try {
        await callService("climate", "set_hvac_mode", {
          hvac_mode: newMode
        });
      } catch (error) {
        console.error("Failed to set mode:", error);
      }
    }
  };

  const getModeColor = (mode: string) => {
    switch (mode) {
      case "heat": return "bg-orange-500";
      case "cool": return "bg-blue-500";
      case "auto": return "bg-green-500";
      case "off": return "bg-gray-500";
      default: return "bg-primary";
    }
  };

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center gap-1">
          <Badge variant="outline" className={`${getModeColor(mode)} text-white border-none text-xs`}>
            {mode.toUpperCase()}
          </Badge>
          <Thermometer className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isUnavailable ? (
          <div className="text-center py-4 text-muted-foreground">
            <Thermometer className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Thermostat unavailable</p>
          </div>
        ) : (
          <>
            {/* Temperature Display */}
            <div className="text-center space-y-2">
              <div className="text-3xl font-bold">
                {currentTemp}{unit}
              </div>
              <div className="text-sm text-muted-foreground">
                Target: {targetTemp}{unit}
              </div>
            </div>

            {showControls && (
              <>
                {/* Temperature Control */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleTempChange(targetTemp - 1)}
                      disabled={loading}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    
                    <div className="flex-1 mx-4">
                      <Slider
                        value={[targetTemp]}
                        onValueChange={([value]) => handleTempChange(value)}
                        max={30}
                        min={10}
                        step={0.5}
                        className="w-full"
                        disabled={loading}
                      />
                    </div>
                    
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleTempChange(targetTemp + 1)}
                      disabled={loading}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Mode Controls */}
                <div className="grid grid-cols-2 gap-2">
                  {["heat", "cool", "auto", "off"].map((modeOption) => (
                    <Button
                      key={modeOption}
                      variant={mode === modeOption ? "default" : "outline"}
                      size="sm"
                      className="text-xs"
                      onClick={() => handleModeChange(modeOption)}
                      disabled={loading}
                    >
                      {modeOption === "heat" && <ArrowUp className="h-3 w-3 mr-1" />}
                      {modeOption === "cool" && <ArrowDown className="h-3 w-3 mr-1" />}
                      {modeOption.charAt(0).toUpperCase() + modeOption.slice(1)}
                    </Button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}