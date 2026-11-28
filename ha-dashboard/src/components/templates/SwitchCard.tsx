import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ToggleLeft, ToggleRight, Power } from "@phosphor-icons/react";
import { useHAEntity } from "@/lib/ha-service";
import { Badge } from "@/components/ui/badge";

interface SwitchCardProps {
  name: string;
  entityId?: string;
  showControls?: boolean;
  showPowerInfo?: boolean;
}

export function SwitchCard({ 
  name, 
  entityId, 
  showControls = true,
  showPowerInfo = true
}: SwitchCardProps) {
  const { entity, callService, loading } = entityId ? useHAEntity(entityId) : { entity: null, callService: null, loading: false };

  // Get current state from entity or use demo values
  const isOn = entity?.state === "on" || false;
  const isUnavailable = entity?.state === "unavailable";
  const powerConsumption = entity?.attributes?.current_power_w;
  const totalEnergy = entity?.attributes?.total_energy_kwh;
  const deviceClass = entity?.attributes?.device_class;

  const handleToggle = async () => {
    if (callService) {
      try {
        await callService("switch", "toggle", {});
      } catch (error) {
        console.error("Failed to toggle switch:", error);
      }
    }
  };

  const handleTurnOn = async () => {
    if (callService) {
      try {
        await callService("switch", "turn_on", {});
      } catch (error) {
        console.error("Failed to turn on switch:", error);
      }
    }
  };

  const handleTurnOff = async () => {
    if (callService) {
      try {
        await callService("switch", "turn_off", {});
      } catch (error) {
        console.error("Failed to turn off switch:", error);
      }
    }
  };

  const getDeviceIcon = () => {
    switch (deviceClass) {
      case "outlet": return "🔌";
      case "switch": return "🔘";
      case "plug": return "🔌";
      default: return "⚡";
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
          {isOn && (
            <Badge variant="outline" className="bg-green-500 text-white border-none text-xs">
              ON
            </Badge>
          )}
          {isOn ? (
            <ToggleRight className="h-4 w-4 text-green-500" />
          ) : (
            <ToggleLeft className="h-4 w-4 text-muted-foreground" />
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isUnavailable ? (
          <div className="text-center py-4 text-muted-foreground">
            <Power className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Switch unavailable</p>
          </div>
        ) : (
          <>
            {/* Status Display */}
            <div className="text-center space-y-2">
              <div className="text-4xl">
                {getDeviceIcon()}
              </div>
              <div className={`text-lg font-semibold ${isOn ? 'text-green-600' : 'text-muted-foreground'}`}>
                {isOn ? "ON" : "OFF"}
              </div>
            </div>

            {showControls && (
              <>
                {/* Main Toggle */}
                <div className="flex justify-center">
                  <Button
                    variant={isOn ? "default" : "outline"}
                    size="lg"
                    className="w-full h-12"
                    onClick={handleToggle}
                    disabled={loading}
                  >
                    {isOn ? (
                      <ToggleRight className="h-5 w-5 mr-2" />
                    ) : (
                      <ToggleLeft className="h-5 w-5 mr-2" />
                    )}
                    {isOn ? "Turn Off" : "Turn On"}
                  </Button>
                </div>

                {/* Individual Controls */}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={isOn ? "default" : "outline"}
                    size="sm"
                    onClick={handleTurnOn}
                    disabled={loading || isOn}
                  >
                    <Power className="h-4 w-4 mr-1" />
                    On
                  </Button>
                  <Button
                    variant={!isOn ? "default" : "outline"}
                    size="sm"
                    onClick={handleTurnOff}
                    disabled={loading || !isOn}
                  >
                    <Power className="h-4 w-4 mr-1" />
                    Off
                  </Button>
                </div>
              </>
            )}

            {/* Power Information */}
            {showPowerInfo && (powerConsumption || totalEnergy) && (
              <div className="space-y-2 pt-2 border-t">
                <div className="text-sm font-medium">Power Usage</div>
                
                {powerConsumption && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Current:</span>
                    <span className="font-medium">
                      {powerConsumption}W
                    </span>
                  </div>
                )}
                
                {totalEnergy && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Total Energy:</span>
                    <span className="font-medium">
                      {totalEnergy} kWh
                    </span>
                  </div>
                )}

                {powerConsumption && powerConsumption > 0 && (
                  <div className="text-xs text-muted-foreground text-center">
                    Estimated cost: ${(powerConsumption * 0.12 / 1000).toFixed(2)}/hour
                  </div>
                )}
              </div>
            )}

            {/* Status Information */}
            <div className="space-y-2 pt-2 border-t">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Status:</span>
                <span className={`font-medium ${isOn ? 'text-green-600' : 'text-muted-foreground'}`}>
                  {isOn ? "Active" : "Inactive"}
                </span>
              </div>
              
              {deviceClass && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Type:</span>
                  <span className="capitalize">
                    {deviceClass.replace(/_/g, " ")}
                  </span>
                </div>
              )}

              {entity?.attributes?.last_changed && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Last changed:</span>
                  <span className="text-xs">
                    {new Date(entity.attributes.last_changed).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* Connection Status */}
            <div className="pt-2">
              <div className="text-xs text-muted-foreground text-center">
                {entityId ? "Connected to Home Assistant" : "Demo mode"}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}