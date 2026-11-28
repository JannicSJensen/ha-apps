import { useHAConnection } from "@/lib/ha-service";
import { PlusCircle, DeviceTablet } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface EmptyStateDeviceListProps {
  section: string;
  entityIds: string[];
  onAddDevice: () => void;
}

export function EmptyStateDeviceList({ section, entityIds, onAddDevice }: EmptyStateDeviceListProps) {
  const { connectionState } = useHAConnection();
  const isConnected = connectionState.connected;

  // If we're connected but have no devices in this section
  if (isConnected && entityIds.length === 0) {
    return (
      <Card className="flex flex-col items-center justify-center p-8 text-center h-60">
        <DeviceTablet className="h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-lg font-medium mb-2">No devices added yet</h3>
        <p className="text-muted-foreground mb-4">
          Start by adding a {section === "overview" ? "device" : section.slice(0, -1)} to your dashboard
        </p>
        <Button onClick={onAddDevice} className="flex items-center gap-2">
          <PlusCircle className="h-4 w-4" /> 
          Add {section === "overview" ? "Device" : section.slice(0, -1)}
        </Button>
      </Card>
    );
  }

  // If we're connected and waiting for the entities to load
  if (isConnected && entityIds.length > 0) {
    return (
      <Card className="flex flex-col items-center justify-center p-8 text-center h-60">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mb-4"></div>
        <p className="text-muted-foreground">Loading your {section}...</p>
      </Card>
    );
  }

  // Default demo message (not connected)
  return (
    <Card className="flex flex-col items-center justify-center p-8 text-center h-60 border-dashed">
      <DeviceTablet className="h-12 w-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-medium mb-2">Demo Mode</h3>
      <p className="text-muted-foreground mb-4">
        Connect to Home Assistant to view your real devices
      </p>
    </Card>
  );
}