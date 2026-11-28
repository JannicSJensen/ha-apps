import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlayCircle, PauseCircle, StopCircle, Square } from "@phosphor-icons/react";
import { useHAEntity } from "@/lib/ha-service";
import { Badge } from "@/components/ui/badge";

interface ButtonCardProps {
  name: string;
  entityId?: string;
  showControls?: boolean;
  buttonText?: string;
  buttonIcon?: "play" | "pause" | "stop" | "square" | "custom";
  customIcon?: React.ReactNode;
}

export function ButtonCard({ 
  name, 
  entityId, 
  showControls = true,
  buttonText,
  buttonIcon = "play",
  customIcon
}: ButtonCardProps) {
  const { entity, callService, loading } = entityId ? useHAEntity(entityId) : { entity: null, callService: null, loading: false };

  // Get current state from entity or use demo values
  const isPressed = entity?.state === "on" || false;
  const isUnavailable = entity?.state === "unavailable";
  const lastPressed = entity?.attributes?.last_triggered || entity?.attributes?.last_changed;

  const handlePress = async () => {
    if (callService) {
      try {
        // For button entities, we typically call the press service
        if (entityId?.startsWith("button.")) {
          await callService("button", "press", {});
        } else {
          // For other entities, toggle their state
          await callService("homeassistant", "toggle", {});
        }
      } catch (error) {
        console.error("Failed to press button:", error);
      }
    }
  };

  const getButtonIcon = () => {
    if (customIcon) return customIcon;
    
    switch (buttonIcon) {
      case "play": return <PlayCircle className="h-5 w-5" />;
      case "pause": return <PauseCircle className="h-5 w-5" />;
      case "stop": return <StopCircle className="h-5 w-5" />;
      case "square": return <Square className="h-5 w-5" />;
      default: return <PlayCircle className="h-5 w-5" />;
    }
  };

  const getDisplayText = () => {
    if (buttonText) return buttonText;
    if (entityId?.startsWith("button.")) return "Press";
    return isPressed ? "On" : "Off";
  };

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center gap-1">
          {isPressed && (
            <Badge variant="outline" className="bg-green-500 text-white border-none text-xs">
              ACTIVE
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isUnavailable ? (
          <div className="text-center py-4 text-muted-foreground">
            <Square className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Button unavailable</p>
          </div>
        ) : (
          <>
            {/* Main Button */}
            <div className="flex justify-center">
              <Button
                variant={isPressed ? "default" : "outline"}
                size="lg"
                className="w-full h-12 text-base font-medium"
                onClick={handlePress}
                disabled={loading}
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current" />
                ) : (
                  <>
                    {getButtonIcon()}
                    <span className="ml-2">{getDisplayText()}</span>
                  </>
                )}
              </Button>
            </div>

            {/* Status Information */}
            {showControls && (
              <div className="space-y-2 pt-2 border-t">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <span className={`font-medium ${isPressed ? 'text-green-600' : 'text-muted-foreground'}`}>
                    {isPressed ? "Active" : "Inactive"}
                  </span>
                </div>
                
                {lastPressed && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Last triggered:</span>
                    <span className="text-xs">
                      {new Date(lastPressed).toLocaleString()}
                    </span>
                  </div>
                )}
                
                {entity?.attributes?.device_class && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Type:</span>
                    <span className="capitalize">
                      {entity.attributes.device_class.replace(/_/g, " ")}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Additional Entity Attributes */}
            {entity?.attributes && Object.keys(entity.attributes).length > 0 && (
              <div className="pt-2">
                <div className="text-xs text-muted-foreground text-center">
                  {entityId ? "Connected to Home Assistant" : "Demo mode"}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}