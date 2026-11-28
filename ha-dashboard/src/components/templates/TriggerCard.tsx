import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, Stop, SkipForward, SkipBack } from "@phosphor-icons/react";
import { useHAEntity } from "@/lib/ha-service";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";

interface TriggerCardProps {
  name: string;
  entityId?: string;
  showControls?: boolean;
  triggerText?: string;
  triggerIcon?: "play" | "pause" | "stop" | "skip-forward" | "skip-back" | "custom";
  customIcon?: React.ReactNode;
  description?: string;
}

export function TriggerCard({ 
  name, 
  entityId, 
  showControls = true,
  triggerText = "Trigger",
  triggerIcon = "play",
  customIcon,
  description
}: TriggerCardProps) {
  const { entity, callService, loading } = entityId ? useHAEntity(entityId) : { entity: null, callService: null, loading: false };
  const [lastTriggered, setLastTriggered] = useState<Date | null>(null);

  // Get current state from entity or use demo values
  const isActive = entity?.state === "on" || false;
  const isUnavailable = entity?.state === "unavailable";
  const lastChanged = entity?.attributes?.last_changed || entity?.attributes?.last_triggered;

  const handleTrigger = async () => {
    if (callService) {
      try {
        // For automation entities
        if (entityId?.startsWith("automation.")) {
          await callService("automation", "trigger", {});
        }
        // For script entities
        else if (entityId?.startsWith("script.")) {
          await callService("script", "turn_on", {});
        }
        // For scene entities
        else if (entityId?.startsWith("scene.")) {
          await callService("scene", "turn_on", {});
        }
        // Generic service call
        else {
          await callService("homeassistant", "trigger", {});
        }
        
        setLastTriggered(new Date());
      } catch (error) {
        console.error("Failed to trigger:", error);
      }
    } else {
      // Demo mode
      setLastTriggered(new Date());
    }
  };

  const getTriggerIcon = () => {
    if (customIcon) return customIcon;
    
    switch (triggerIcon) {
      case "play": return <Play className="h-5 w-5" />;
      case "pause": return <Pause className="h-5 w-5" />;
      case "stop": return <Stop className="h-5 w-5" />;
      case "skip-forward": return <SkipForward className="h-5 w-5" />;
      case "skip-back": return <SkipBack className="h-5 w-5" />;
      default: return <Play className="h-5 w-5" />;
    }
  };

  const getEntityType = () => {
    if (!entityId) return "trigger";
    if (entityId.startsWith("automation.")) return "automation";
    if (entityId.startsWith("script.")) return "script";
    if (entityId.startsWith("scene.")) return "scene";
    return "trigger";
  };

  const getStatusBadge = () => {
    const entityType = getEntityType();
    if (isActive) {
      switch (entityType) {
        case "automation": return { text: "ENABLED", color: "bg-green-500" };
        case "script": return { text: "RUNNING", color: "bg-blue-500" };
        case "scene": return { text: "ACTIVE", color: "bg-purple-500" };
        default: return { text: "ACTIVE", color: "bg-green-500" };
      }
    }
    return { text: "INACTIVE", color: "bg-gray-500" };
  };

  const status = getStatusBadge();

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center gap-1">
          <Badge variant="outline" className={`${status.color} text-white border-none text-xs`}>
            {status.text}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isUnavailable ? (
          <div className="text-center py-4 text-muted-foreground">
            <Play className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Trigger unavailable</p>
          </div>
        ) : (
          <>
            {/* Description */}
            {description && (
              <div className="text-sm text-muted-foreground text-center">
                {description}
              </div>
            )}

            {/* Main Trigger Button */}
            <div className="flex justify-center">
              <Button
                variant="default"
                size="lg"
                className="w-full h-12 text-base font-medium"
                onClick={handleTrigger}
                disabled={loading}
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current" />
                ) : (
                  <>
                    {getTriggerIcon()}
                    <span className="ml-2">{triggerText}</span>
                  </>
                )}
              </Button>
            </div>

            {/* Entity Type Information */}
            <div className="space-y-2 pt-2 border-t">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Type:</span>
                <span className="font-medium capitalize">
                  {getEntityType()}
                </span>
              </div>
              
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Status:</span>
                <span className={`font-medium ${isActive ? 'text-green-600' : 'text-muted-foreground'}`}>
                  {status.text.toLowerCase()}
                </span>
              </div>
            </div>

            {/* Trigger History */}
            <div className="space-y-2">
              {(lastTriggered || lastChanged) && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Last triggered:</span>
                  <span className="text-xs">
                    {lastTriggered ? 
                      lastTriggered.toLocaleString() : 
                      lastChanged ? new Date(lastChanged).toLocaleString() : 
                      "Never"
                    }
                  </span>
                </div>
              )}

              {entity?.attributes?.mode && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Mode:</span>
                  <span className="capitalize">
                    {entity.attributes.mode.replace(/_/g, " ")}
                  </span>
                </div>
              )}

              {entity?.attributes?.max && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Max runs:</span>
                  <span>{entity.attributes.max}</span>
                </div>
              )}
            </div>

            {/* Automation-specific controls */}
            {getEntityType() === "automation" && showControls && (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    if (callService) {
                      try {
                        await callService("automation", "turn_on", {});
                      } catch (error) {
                        console.error("Failed to enable automation:", error);
                      }
                    }
                  }}
                  disabled={loading || isActive}
                >
                  Enable
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    if (callService) {
                      try {
                        await callService("automation", "turn_off", {});
                      } catch (error) {
                        console.error("Failed to disable automation:", error);
                      }
                    }
                  }}
                  disabled={loading || !isActive}
                >
                  Disable
                </Button>
              </div>
            )}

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