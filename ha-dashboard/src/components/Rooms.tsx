import { useState, useEffect } from "react";
import { useHAAreas, useHAEntities, useHAConnection, useHADeviceRegistry, useHAEntityRegistry } from "@/lib/ha-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { HouseLine, Lightbulb, Thermometer, LockKey, Fan, Plug, Camera, Sensor, ArrowRight } from "@phosphor-icons/react";
import { ErrorBoundary } from "./ErrorBoundary";
import { RoomDashboard } from "./RoomDashboard";
import { cn } from "@/lib/utils";

interface AreaDevices {
  areaId: string;
  areaName: string;
  devices: {
    lights: any[];
    climate: any[];
    locks: any[];
    fans: any[];
    switches: any[];
    cameras: any[];
    sensors: any[];
  };
}

const getDeviceIcon = (domain: string) => {
  switch (domain) {
    case 'light':
      return <Lightbulb className="h-4 w-4" />;
    case 'climate':
      return <Thermometer className="h-4 w-4" />;
    case 'lock':
      return <LockKey className="h-4 w-4" />;
    case 'fan':
      return <Fan className="h-4 w-4" />;
    case 'switch':
      return <Plug className="h-4 w-4" />;
    case 'camera':
      return <Camera className="h-4 w-4" />;
    case 'sensor':
      return <Sensor className="h-4 w-4" />;
    default:
      return <HouseLine className="h-4 w-4" />;
  }
};

const getDeviceDisplayName = (domain: string) => {
  switch (domain) {
    case 'light':
      return 'Lights';
    case 'climate':
      return 'Climate';
    case 'lock':
      return 'Locks';
    case 'fan':
      return 'Fans';
    case 'switch':
      return 'Switches';
    case 'camera':
      return 'Cameras';
    case 'sensor':
      return 'Sensors';
    default:
      return 'Other';
  }
};

function RoomCard({ area, onEnterRoom }: { area: AreaDevices; onEnterRoom: (areaId: string) => void }) {
  const totalDevices = Object.values(area.devices).reduce((sum, devices) => sum + devices.length, 0);

  return (
    <Card className="hover:shadow-md transition-shadow group">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <HouseLine className="h-5 w-5 text-primary" />
          {area.areaName}
          <Badge variant="secondary" className="ml-auto">
            {totalDevices} devices
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {Object.entries(area.devices).map(([domain, devices]) => {
            if (devices.length === 0) return null;
            
            return (
              <div key={domain} className="flex items-center gap-2 p-2 rounded-lg bg-muted/50">
                {getDeviceIcon(domain)}
                <span className="text-sm font-medium">{getDeviceDisplayName(domain)}</span>
                <Badge variant="outline" className="ml-auto text-xs">
                  {devices.length}
                </Badge>
              </div>
            );
          })}
        </div>
        
        {totalDevices === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            No devices found in this area
          </p>
        ) : (
          <Button 
            onClick={() => onEnterRoom(area.areaId)}
            className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
            variant="outline"
          >
            Open Room Dashboard
            <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i}>
          <CardHeader className="pb-3">
            <Skeleton className="h-5 w-3/4" />
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              {Array.from({ length: 4 }).map((_, j) => (
                <Skeleton key={j} className="h-8 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function Rooms() {
  const { connectionState, hasCredentials } = useHAConnection();
  const { areas, loading: areasLoading } = useHAAreas();
  const { entities, loading: entitiesLoading } = useHAEntities();
  const { deviceRegistry, loading: deviceRegistryLoading } = useHADeviceRegistry();
  const { entityRegistry, loading: entityRegistryLoading } = useHAEntityRegistry();
  const [areaDevices, setAreaDevices] = useState<AreaDevices[]>([]);
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);

  useEffect(() => {
    if (!areas || !entities || !deviceRegistry || !entityRegistry) return;

    const areasWithDevices: AreaDevices[] = [];

    // Process each area
    Object.entries(areas).forEach(([areaId, area]) => {
      const areaDeviceGroups = {
        lights: [] as any[],
        climate: [] as any[],
        locks: [] as any[],
        fans: [] as any[],
        switches: [] as any[],
        cameras: [] as any[],
        sensors: [] as any[]
      };

      // Find all entities that belong to this area
      Object.entries(entities).forEach(([entityId, entity]) => {
        const entityReg = entityRegistry[entityId];
        let entityAreaId = null;

        if (entityReg) {
          // Check if entity is directly assigned to area
          if (entityReg.area_id) {
            entityAreaId = entityReg.area_id;
          } 
          // Check if entity's device is assigned to area
          else if (entityReg.device_id && deviceRegistry[entityReg.device_id]) {
            entityAreaId = deviceRegistry[entityReg.device_id].area_id;
          }
        }

        // If entity belongs to this area, categorize it
        if (entityAreaId === areaId) {
          const domain = entityId.split('.')[0];
          
          switch (domain) {
            case 'light':
              areaDeviceGroups.lights.push(entity);
              break;
            case 'climate':
              areaDeviceGroups.climate.push(entity);
              break;
            case 'lock':
              areaDeviceGroups.locks.push(entity);
              break;
            case 'fan':
              areaDeviceGroups.fans.push(entity);
              break;
            case 'switch':
              areaDeviceGroups.switches.push(entity);
              break;
            case 'camera':
              areaDeviceGroups.cameras.push(entity);
              break;
            case 'sensor':
              areaDeviceGroups.sensors.push(entity);
              break;
          }
        }
      });

      areasWithDevices.push({
        areaId,
        areaName: area.name,
        devices: areaDeviceGroups
      });
    });

    // Sort areas by name
    areasWithDevices.sort((a, b) => a.areaName.localeCompare(b.areaName));
    setAreaDevices(areasWithDevices);
  }, [areas, entities, deviceRegistry, entityRegistry]);

  const isLoading = areasLoading || entitiesLoading || deviceRegistryLoading || entityRegistryLoading;

  // If a room is selected, show the room dashboard
  if (selectedAreaId) {
    return (
      <RoomDashboard 
        areaId={selectedAreaId} 
        onBack={() => setSelectedAreaId(null)} 
      />
    );
  }

  if (!hasCredentials) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Rooms</h1>
        <Alert>
          <HouseLine className="h-4 w-4" />
          <AlertDescription>
            Please configure your Home Assistant connection in Settings to view rooms and devices.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!connectionState.connected) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Rooms</h1>
        <Alert variant="destructive">
          <HouseLine className="h-4 w-4" />
          <AlertDescription>
            {connectionState.reconnecting 
              ? "Connecting to Home Assistant..."
              : connectionState.error || "Not connected to Home Assistant. Please check your connection settings."
            }
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Rooms</h1>
        <p className="text-muted-foreground mb-6">Loading areas and devices from Home Assistant...</p>
        <LoadingSkeleton />
      </div>
    );
  }

  if (!areas || Object.keys(areas).length === 0) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Rooms</h1>
        <Alert>
          <HouseLine className="h-4 w-4" />
          <AlertDescription>
            No areas found in your Home Assistant configuration. You can create areas in Home Assistant 
            under Settings → Areas & Zones → Areas.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">Rooms</h1>
            <p className="text-muted-foreground">
              Areas and devices automatically discovered from Home Assistant
            </p>
          </div>
          <Badge variant="outline">
            {areaDevices.length} {areaDevices.length === 1 ? 'area' : 'areas'}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {areaDevices.map((area) => (
            <RoomCard 
              key={area.areaId} 
              area={area} 
              onEnterRoom={setSelectedAreaId}
            />
          ))}
        </div>

        {areaDevices.length === 0 && (
          <div className="text-center py-12">
            <HouseLine className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No rooms configured</h3>
            <p className="text-muted-foreground mb-4">
              Create areas in Home Assistant to organize your devices by room.
            </p>
            <Button variant="outline" asChild>
              <a href="#" onClick={() => window.open('/settings', '_blank')}>
                Go to Settings
              </a>
            </Button>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}