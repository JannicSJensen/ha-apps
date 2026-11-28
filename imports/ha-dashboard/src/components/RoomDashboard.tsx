import { useState, useEffect } from "react";
import { useHAAreas, useHAEntities, useHAConnection, useHADeviceRegistry, useHAEntityRegistry } from "@/lib/ha-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  HouseLine, 
  Lightbulb, 
  Thermometer, 
  LockKey, 
  Fan, 
  Plug, 
  Camera, 
  Sensor,
  ArrowLeft,
  Settings,
  Activity,
  TrendUp,
  Clock
} from "@phosphor-icons/react";
import { ErrorBoundary } from "./ErrorBoundary";
import { RoomDeviceControls } from "./RoomDeviceControls";
import { RoomEnvironmentCard } from "./RoomEnvironmentCard";
import { RoomQuickActions } from "./RoomQuickActions";
import { RoomAutomationCard } from "./RoomAutomationCard";
import { cn } from "@/lib/utils";

interface RoomDashboardProps {
  areaId: string;
  onBack: () => void;
}

interface AreaDevices {
  lights: any[];
  climate: any[];
  locks: any[];
  fans: any[];
  switches: any[];
  cameras: any[];
  sensors: any[];
  covers: any[];
  media_players: any[];
  vacuum: any[];
  binary_sensors: any[];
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
    case 'cover':
      return 'Covers';
    case 'media_player':
      return 'Media';
    case 'vacuum':
      return 'Vacuum';
    case 'binary_sensor':
      return 'Motion/Door';
    default:
      return 'Other';
  }
};

function RoomHeader({ area, totalDevices, onBack }: { 
  area: any; 
  totalDevices: number; 
  onBack: () => void; 
}) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <HouseLine className="h-8 w-8 text-primary" />
            {area.name}
          </h1>
          <p className="text-muted-foreground">
            {totalDevices} devices • Room dashboard
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="flex items-center gap-1">
          <Activity className="h-3 w-3" />
          Active
        </Badge>
        <Button variant="outline" size="sm">
          <Settings className="h-4 w-4 mr-2" />
          Customize
        </Button>
      </div>
    </div>
  );
}

function DeviceOverviewCard({ devices }: { devices: AreaDevices }) {
  const deviceCounts = Object.entries(devices).map(([domain, deviceList]) => ({
    domain,
    count: deviceList.length,
    displayName: getDeviceDisplayName(domain),
    icon: getDeviceIcon(domain)
  })).filter(item => item.count > 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendUp className="h-5 w-5" />
          Device Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {deviceCounts.map(({ domain, count, displayName, icon }) => (
            <div key={domain} className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
              {icon}
              <div>
                <p className="font-medium text-sm">{displayName}</p>
                <p className="text-xs text-muted-foreground">{count} devices</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function RoomActivityCard({ devices }: { devices: AreaDevices }) {
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    // Mock recent activity - in real implementation, this would come from HA history
    const mockActivity = [
      { device: "Living Room Light", action: "turned on", time: "2 minutes ago", type: "light" },
      { device: "Thermostat", action: "set to 72°F", time: "15 minutes ago", type: "climate" },
      { device: "Motion Sensor", action: "motion detected", time: "1 hour ago", type: "sensor" },
    ];
    setRecentActivity(mockActivity);
  }, [devices]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[200px]">
          <div className="space-y-3">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                {getDeviceIcon(activity.type)}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{activity.device}</p>
                  <p className="text-xs text-muted-foreground">{activity.action}</p>
                </div>
                <p className="text-xs text-muted-foreground">{activity.time}</p>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export function RoomDashboard({ areaId, onBack }: RoomDashboardProps) {
  const { connectionState, hasCredentials } = useHAConnection();
  const { areas, loading: areasLoading } = useHAAreas();
  const { entities, loading: entitiesLoading } = useHAEntities();
  const { deviceRegistry, loading: deviceRegistryLoading } = useHADeviceRegistry();
  const { entityRegistry, loading: entityRegistryLoading } = useHAEntityRegistry();
  const [areaDevices, setAreaDevices] = useState<AreaDevices>({
    lights: [],
    climate: [],
    locks: [],
    fans: [],
    switches: [],
    cameras: [],
    sensors: [],
    covers: [],
    media_players: [],
    vacuum: [],
    binary_sensors: []
  });

  const area = areas?.[areaId];
  const isLoading = areasLoading || entitiesLoading || deviceRegistryLoading || entityRegistryLoading;

  useEffect(() => {
    if (!entities || !deviceRegistry || !entityRegistry || !area) return;

    const deviceGroups: AreaDevices = {
      lights: [],
      climate: [],
      locks: [],
      fans: [],
      switches: [],
      cameras: [],
      sensors: [],
      covers: [],
      media_players: [],
      vacuum: [],
      binary_sensors: []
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
        
        if (domain in deviceGroups) {
          (deviceGroups as any)[domain].push({ ...entity, entity_id: entityId });
        }
      }
    });

    setAreaDevices(deviceGroups);
  }, [entities, deviceRegistry, entityRegistry, area, areaId]);

  const totalDevices = Object.values(areaDevices).reduce((sum, devices) => sum + devices.length, 0);

  if (!hasCredentials || !connectionState.connected) {
    return (
      <div className="p-6">
        <Button variant="ghost" size="sm" onClick={onBack} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Rooms
        </Button>
        <Alert>
          <HouseLine className="h-4 w-4" />
          <AlertDescription>
            Please configure your Home Assistant connection to view room details.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <Button variant="ghost" size="sm" onClick={onBack} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Rooms
        </Button>
        <div className="animate-pulse">
          <div className="h-8 w-64 bg-muted rounded mb-4"></div>
          <div className="h-4 w-48 bg-muted rounded mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!area) {
    return (
      <div className="p-6">
        <Button variant="ghost" size="sm" onClick={onBack} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Rooms
        </Button>
        <Alert variant="destructive">
          <HouseLine className="h-4 w-4" />
          <AlertDescription>
            Room not found. The area may have been deleted from Home Assistant.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="p-6">
        <RoomHeader area={area} totalDevices={totalDevices} onBack={onBack} />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <DeviceOverviewCard devices={areaDevices} />
          <RoomEnvironmentCard devices={areaDevices} />
          <RoomActivityCard devices={areaDevices} />
        </div>

        <RoomQuickActions devices={areaDevices} />

        <Separator className="my-6" />

        <Tabs defaultValue="devices" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="devices">Device Controls</TabsTrigger>
            <TabsTrigger value="environment">Environment</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
            <TabsTrigger value="automation">Automation</TabsTrigger>
          </TabsList>

          <TabsContent value="devices" className="space-y-4">
            <RoomDeviceControls devices={areaDevices} />
          </TabsContent>

          <TabsContent value="environment" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Thermometer className="h-5 w-5" />
                    Climate Control
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RoomDeviceControls devices={{ climate: areaDevices.climate }} />
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sensor className="h-5 w-5" />
                    Environmental Sensors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RoomDeviceControls devices={{ sensors: areaDevices.sensors }} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="security" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <LockKey className="h-5 w-5" />
                    Access Control
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RoomDeviceControls devices={{ locks: areaDevices.locks }} />
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    Security Cameras
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <RoomDeviceControls devices={{ cameras: areaDevices.cameras }} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="automation" className="space-y-4">
            <RoomAutomationCard areaId={areaId} devices={areaDevices} />
          </TabsContent>
        </Tabs>
      </div>
    </ErrorBoundary>
  );
}