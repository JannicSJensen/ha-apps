import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Battery, BatteryLow, BatteryHigh, BatteryMedium } from "@phosphor-icons/react";
import { useHAEntity } from "@/lib/ha-service";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface BatteryCardProps {
  name: string;
  entityId?: string;
  showControls?: boolean;
  warningLevel?: number; // Below this level, show warning
  criticalLevel?: number; // Below this level, show critical
}

export function BatteryCard({ 
  name, 
  entityId, 
  showControls = true,
  warningLevel = 30,
  criticalLevel = 15
}: BatteryCardProps) {
  const { entity, loading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };

  // Get battery level from entity or use demo value
  const batteryLevel = entity?.state ? parseInt(entity.state) : 75;
  const isCharging = entity?.attributes?.is_charging || false;
  const isUnavailable = entity?.state === "unavailable";

  const getBatteryIcon = (level: number) => {
    if (level <= criticalLevel) return BatteryLow;
    if (level <= warningLevel) return BatteryMedium;
    return BatteryHigh;
  };

  const getBatteryColor = (level: number) => {
    if (level <= criticalLevel) return "text-red-500";
    if (level <= warningLevel) return "text-yellow-500";
    return "text-green-500";
  };

  const getProgressColor = (level: number) => {
    if (level <= criticalLevel) return "bg-red-500";
    if (level <= warningLevel) return "bg-yellow-500";
    return "bg-green-500";
  };

  const BatteryIcon = getBatteryIcon(batteryLevel);

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center gap-1">
          {isCharging && (
            <Badge variant="outline" className="bg-blue-500 text-white border-none text-xs">
              CHARGING
            </Badge>
          )}
          <BatteryIcon className={`h-4 w-4 ${getBatteryColor(batteryLevel)}`} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isUnavailable ? (
          <div className="text-center py-4 text-muted-foreground">
            <Battery className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Battery status unavailable</p>
          </div>
        ) : (
          <>
            {/* Battery Level Display */}
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold">
                {batteryLevel}%
              </div>
              {batteryLevel <= criticalLevel && (
                <div className="text-xs text-red-500 font-medium">
                  Critical - Charge Soon
                </div>
              )}
              {batteryLevel > criticalLevel && batteryLevel <= warningLevel && (
                <div className="text-xs text-yellow-600 font-medium">
                  Low Battery
                </div>
              )}
            </div>

            {/* Battery Progress Bar */}
            <div className="space-y-2">
              <Progress 
                value={batteryLevel} 
                className="w-full h-2" 
                style={{
                  backgroundColor: "#e5e7eb"
                }}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>

            {/* Battery Status */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Status:</span>
                <span className={`font-medium ${getBatteryColor(batteryLevel)}`}>
                  {isCharging ? "Charging" : "Discharging"}
                </span>
              </div>
              
              {entity?.attributes?.voltage && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Voltage:</span>
                  <span>{entity.attributes.voltage}V</span>
                </div>
              )}
              
              {entity?.attributes?.temperature && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Temperature:</span>
                  <span>{entity.attributes.temperature}°C</span>
                </div>
              )}
            </div>

            {showControls && entity?.attributes?.is_charging !== undefined && (
              <div className="pt-2 border-t">
                <div className="text-xs text-muted-foreground text-center">
                  Last updated: {entity?.attributes?.friendly_name ? 
                    new Date().toLocaleTimeString() : 
                    "Demo mode"
                  }
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}