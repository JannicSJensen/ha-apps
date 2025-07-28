import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, WifiSlash, Warning } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface UnavailableCardProps {
  name: string;
  entityId?: string;
  reason?: string;
  showControls?: boolean;
  lastSeen?: string;
}

export function UnavailableCard({ 
  name, 
  entityId, 
  reason = "Entity is currently unavailable",
  showControls = true,
  lastSeen
}: UnavailableCardProps) {

  const handleRetry = () => {
    // In a real implementation, this would trigger a refresh or reconnection attempt
    window.location.reload();
  };

  const getUnavailableReason = () => {
    if (reason.toLowerCase().includes("network") || reason.toLowerCase().includes("connection")) {
      return {
        icon: <WifiSlash className="h-6 w-6" />,
        title: "Connection Lost",
        description: "Unable to communicate with the device"
      };
    }
    
    if (reason.toLowerCase().includes("battery") || reason.toLowerCase().includes("power")) {
      return {
        icon: <AlertTriangle className="h-6 w-6" />,
        title: "Device Offline",
        description: "Device may be powered off or out of battery"
      };
    }

    return {
      icon: <Warning className="h-6 w-6" />,
      title: "Unavailable",
      description: reason
    };
  };

  const unavailableInfo = getUnavailableReason();

  return (
    <Card className="ha-card border-destructive/20 bg-destructive/5">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center gap-1">
          <Badge variant="outline" className="bg-destructive text-white border-none text-xs">
            UNAVAILABLE
          </Badge>
          <AlertTriangle className="h-4 w-4 text-destructive" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Unavailable Status Display */}
        <div className="text-center space-y-3 py-4">
          <div className="text-destructive">
            {unavailableInfo.icon}
          </div>
          <div>
            <div className="font-semibold text-destructive mb-1">
              {unavailableInfo.title}
            </div>
            <div className="text-sm text-muted-foreground">
              {unavailableInfo.description}
            </div>
          </div>
        </div>

        {/* Last Seen Information */}
        {lastSeen && (
          <div className="bg-muted/50 rounded-lg p-3 space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Last seen:</span>
              <span className="font-medium">
                {new Date(lastSeen).toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Offline for:</span>
              <span className="font-medium">
                {Math.floor((Date.now() - new Date(lastSeen).getTime()) / (1000 * 60))} minutes
              </span>
            </div>
          </div>
        )}

        {/* Troubleshooting Information */}
        <div className="space-y-3">
          <div className="text-sm font-medium">Possible Solutions:</div>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-start gap-2">
              <span className="text-xs bg-muted rounded-full w-4 h-4 flex items-center justify-center font-bold">1</span>
              <span>Check device power and battery level</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-xs bg-muted rounded-full w-4 h-4 flex items-center justify-center font-bold">2</span>
              <span>Verify network connectivity</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-xs bg-muted rounded-full w-4 h-4 flex items-center justify-center font-bold">3</span>
              <span>Restart Home Assistant integration</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {showControls && (
          <div className="space-y-2 pt-2 border-t">
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={handleRetry}
            >
              <AlertTriangle className="h-4 w-4 mr-2" />
              Retry Connection
            </Button>
            
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  // In a real implementation, this would open diagnostics
                  console.log("Opening diagnostics for", entityId);
                }}
              >
                Diagnostics
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  // In a real implementation, this would report the issue
                  console.log("Reporting issue for", entityId);
                }}
              >
                Report Issue
              </Button>
            </div>
          </div>
        )}

        {/* Entity Information */}
        <div className="space-y-2 pt-2 border-t">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Entity ID:</span>
            <span className="font-mono text-xs">{entityId || "demo.unavailable"}</span>
          </div>
          
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Status:</span>
            <span className="text-destructive font-medium">Unavailable</span>
          </div>
        </div>

        {/* Technical Details */}
        <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-3">
          <div className="text-sm text-destructive">
            <strong>Technical Details:</strong>
            <br />
            <span className="text-xs">
              The entity is not responding to Home Assistant queries. This could be due to 
              network issues, device power problems, or integration failures.
            </span>
          </div>
        </div>

        {/* Status Footer */}
        <div className="pt-2">
          <div className="text-xs text-muted-foreground text-center">
            {entityId ? "Home Assistant Integration" : "Demo mode"}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}