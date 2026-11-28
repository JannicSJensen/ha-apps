import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Fan, Power, Plus, Minus } from "@phosphor-icons/react";
import { useHAEntity } from "@/lib/ha-service";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface FanControlsCardProps {
  name: string;
  entityId?: string;
  showControls?: boolean;
  showSpeed?: boolean;
  showDirection?: boolean;
}

export function FanControlsCard({ 
  name, 
  entityId, 
  showControls = true,
  showSpeed = true,
  showDirection = true
}: FanControlsCardProps) {
  const { entity, callService, loading } = entityId ? useHAEntity(entityId) : { entity: null, callService: null, loading: false };

  // Get current state from entity or use demo values
  const isOn = entity?.state === "on" || false;
  const speed = entity?.attributes?.percentage || 50;
  const direction = entity?.attributes?.direction || "forward";
  const preset_mode = entity?.attributes?.preset_mode;
  const isUnavailable = entity?.state === "unavailable";

  const handleToggle = async () => {
    if (callService) {
      try {
        await callService("fan", "toggle", {});
      } catch (error) {
        console.error("Failed to toggle fan:", error);
      }
    }
  };

  const handleSpeedChange = async (newSpeed: number) => {
    if (callService) {
      try {
        await callService("fan", "set_percentage", {
          percentage: newSpeed
        });
      } catch (error) {
        console.error("Failed to set speed:", error);
      }
    }
  };

  const handleDirectionChange = async (newDirection: string) => {
    if (callService) {
      try {
        await callService("fan", "set_direction", {
          direction: newDirection
        });
      } catch (error) {
        console.error("Failed to set direction:", error);
      }
    }
  };

  const handlePresetChange = async (preset: string) => {
    if (callService) {
      try {
        await callService("fan", "set_preset_mode", {
          preset_mode: preset
        });
      } catch (error) {
        console.error("Failed to set preset:", error);
      }
    }
  };

  const getSpeedLabel = (speed: number) => {
    if (speed === 0) return "Off";
    if (speed <= 33) return "Low";
    if (speed <= 66) return "Medium";
    return "High";
  };

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center gap-1">
          {isOn && (
            <Badge variant="outline" className="bg-blue-500 text-white border-none text-xs">
              ON
            </Badge>
          )}
          <Fan className={`h-4 w-4 ${isOn ? 'text-blue-500 animate-spin' : 'text-muted-foreground'}`} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isUnavailable ? (
          <div className="text-center py-4 text-muted-foreground">
            <Fan className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Fan unavailable</p>
          </div>
        ) : (
          <>
            {/* Power Control */}
            <div className="flex justify-center">
              <Button
                variant={isOn ? "default" : "outline"}
                size="lg"
                className="w-full h-12"
                onClick={handleToggle}
                disabled={loading}
              >
                <Power className="h-5 w-5 mr-2" />
                {isOn ? "Turn Off" : "Turn On"}
              </Button>
            </div>

            {showControls && isOn && (
              <>
                {/* Speed Control */}
                {showSpeed && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Speed</span>
                      <span className="text-sm text-muted-foreground">
                        {getSpeedLabel(speed)} ({speed}%)
                      </span>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleSpeedChange(Math.max(0, speed - 10))}
                        disabled={loading || speed <= 0}
                      >
                        <Minus className="h-4 w-4" />
                      </Button>
                      
                      <div className="flex-1">
                        <Slider
                          value={[speed]}
                          onValueChange={([value]) => handleSpeedChange(value)}
                          max={100}
                          min={0}
                          step={5}
                          className="w-full"
                          disabled={loading}
                        />
                      </div>
                      
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleSpeedChange(Math.min(100, speed + 10))}
                        disabled={loading || speed >= 100}
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}

                {/* Direction Control */}
                {showDirection && (
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Direction</span>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        variant={direction === "forward" ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleDirectionChange("forward")}
                        disabled={loading}
                      >
                        Forward
                      </Button>
                      <Button
                        variant={direction === "reverse" ? "default" : "outline"}
                        size="sm"
                        onClick={() => handleDirectionChange("reverse")}
                        disabled={loading}
                      >
                        Reverse
                      </Button>
                    </div>
                  </div>
                )}

                {/* Preset Modes */}
                {entity?.attributes?.preset_modes && entity.attributes.preset_modes.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-sm font-medium">Preset Mode</span>
                    <Select value={preset_mode || ""} onValueChange={handlePresetChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select preset" />
                      </SelectTrigger>
                      <SelectContent>
                        {entity.attributes.preset_modes.map((mode: string) => (
                          <SelectItem key={mode} value={mode}>
                            {mode.charAt(0).toUpperCase() + mode.slice(1).replace(/_/g, " ")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </>
            )}

            {/* Status Information */}
            <div className="space-y-2 pt-2 border-t">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Status:</span>
                <span className={`font-medium ${isOn ? 'text-blue-600' : 'text-muted-foreground'}`}>
                  {isOn ? `Running at ${speed}%` : "Off"}
                </span>
              </div>
              
              {isOn && direction && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Direction:</span>
                  <span className="capitalize">{direction}</span>
                </div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}