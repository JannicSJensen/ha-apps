import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, UserCheck, UserX, MapPin } from "@phosphor-icons/react";
import { useHAEntity } from "@/lib/ha-service";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface PersonCardProps {
  name: string;
  entityId?: string;
  showControls?: boolean;
  showLocation?: boolean;
  avatarUrl?: string;
}

export function PersonCard({ 
  name, 
  entityId, 
  showControls = true,
  showLocation = true,
  avatarUrl
}: PersonCardProps) {
  const { entity, loading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };

  // Get current state from entity or use demo values
  const isHome = entity?.state === "home" || true;
  const location = entity?.state || "home";
  const isUnavailable = entity?.state === "unavailable";
  const lastChanged = entity?.attributes?.last_changed;
  const gpsAccuracy = entity?.attributes?.gps_accuracy;
  const batteryLevel = entity?.attributes?.battery_level;
  const sourceType = entity?.attributes?.source_type;

  // Extract initials from name for avatar fallback
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(word => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const getLocationIcon = () => {
    if (isHome) return <UserCheck className="h-4 w-4 text-green-500" />;
    return <UserX className="h-4 w-4 text-yellow-500" />;
  };

  const getStatusColor = () => {
    if (isHome) return "text-green-500";
    return "text-yellow-500";
  };

  const getStatusBadge = () => {
    if (isHome) return { text: "HOME", color: "bg-green-500" };
    return { text: "AWAY", color: "bg-yellow-500" };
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
          {getLocationIcon()}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isUnavailable ? (
          <div className="text-center py-4 text-muted-foreground">
            <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Person status unavailable</p>
          </div>
        ) : (
          <>
            {/* Person Avatar and Status */}
            <div className="flex items-center space-x-3">
              <Avatar className="h-12 w-12">
                {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
                <AvatarFallback>{getInitials(name)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="font-medium">{name}</div>
                <div className={`text-sm ${getStatusColor()}`}>
                  {isHome ? "Currently at home" : `Away at ${location}`}
                </div>
              </div>
            </div>

            {/* Location Information */}
            {showLocation && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Location</span>
                </div>
                <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Current:</span>
                    <span className="font-medium capitalize">{location}</span>
                  </div>
                  
                  {gpsAccuracy && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">GPS Accuracy:</span>
                      <span>{gpsAccuracy}m</span>
                    </div>
                  )}
                  
                  {sourceType && (
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Source:</span>
                      <span className="capitalize">{sourceType.replace(/_/g, " ")}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Device Information */}
            <div className="space-y-2 pt-2 border-t">
              {batteryLevel && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Device Battery:</span>
                  <span className={batteryLevel < 20 ? "text-red-500" : "text-foreground"}>
                    {batteryLevel}%
                  </span>
                </div>
              )}
              
              {lastChanged && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Last updated:</span>
                  <span className="text-xs">
                    {new Date(lastChanged).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            {showControls && (
              <div className="space-y-2">
                <div className="text-xs text-muted-foreground text-center">
                  Location tracking active
                </div>
                {entity?.attributes?.zone && (
                  <div className="text-center">
                    <Badge variant="outline" className="text-xs">
                      Zone: {entity.attributes.zone}
                    </Badge>
                  </div>
                )}
              </div>
            )}

            {/* Historical Data */}
            {entity?.attributes?.friendly_name && (
              <div className="pt-2">
                <div className="text-xs text-muted-foreground text-center">
                  {entityId ? "Tracking via Home Assistant" : "Demo mode"}
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}