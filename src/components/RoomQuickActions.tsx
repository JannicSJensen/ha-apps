import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Lightbulb, 
  Thermometer, 
  Fan, 
  Plug, 
  LockKey,
  Power,
  Sun,
  Moon,
  Home,
  ShieldCheck
} from "@phosphor-icons/react";
import { useHAService } from "@/lib/ha-service";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface RoomQuickActionsProps {
  devices: {
    [key: string]: any[];
  };
}

export function RoomQuickActions({ devices }: RoomQuickActionsProps) {
  const { callService } = useHAService();
  const [isExecuting, setIsExecuting] = useState<string | null>(null);

  const executeAction = async (actionName: string, action: () => Promise<void>) => {
    setIsExecuting(actionName);
    try {
      await action();
      toast.success(`${actionName} completed successfully`);
    } catch (error) {
      toast.error(`Failed to execute ${actionName}`);
      console.error(error);
    } finally {
      setIsExecuting(null);
    }
  };

  const turnAllLightsOn = async () => {
    if (!devices.lights || devices.lights.length === 0) {
      toast.error("No lights found in this room");
      return;
    }

    const promises = devices.lights.map(light => 
      callService("light", "turn_on", light.entity_id)
    );
    await Promise.all(promises);
  };

  const turnAllLightsOff = async () => {
    if (!devices.lights || devices.lights.length === 0) {
      toast.error("No lights found in this room");
      return;
    }

    const promises = devices.lights.map(light => 
      callService("light", "turn_off", light.entity_id)
    );
    await Promise.all(promises);
  };

  const setComfortableTemp = async () => {
    if (!devices.climate || devices.climate.length === 0) {
      toast.error("No climate devices found in this room");
      return;
    }

    const promises = devices.climate.map(climate => 
      callService("climate", "set_temperature", climate.entity_id, { temperature: 72 })
    );
    await Promise.all(promises);
  };

  const turnAllFansOn = async () => {
    if (!devices.fans || devices.fans.length === 0) {
      toast.error("No fans found in this room");
      return;
    }

    const promises = devices.fans.map(fan => 
      callService("fan", "turn_on", fan.entity_id)
    );
    await Promise.all(promises);
  };

  const turnAllFansOff = async () => {
    if (!devices.fans || devices.fans.length === 0) {
      toast.error("No fans found in this room");
      return;
    }

    const promises = devices.fans.map(fan => 
      callService("fan", "turn_off", fan.entity_id)
    );
    await Promise.all(promises);
  };

  const turnAllSwitchesOff = async () => {
    if (!devices.switches || devices.switches.length === 0) {
      toast.error("No switches found in this room");
      return;
    }

    const promises = devices.switches.map(switchDevice => 
      callService("switch", "turn_off", switchDevice.entity_id)
    );
    await Promise.all(promises);
  };

  const lockAllLocks = async () => {
    if (!devices.locks || devices.locks.length === 0) {
      toast.error("No locks found in this room");
      return;
    }

    const promises = devices.locks.map(lock => 
      callService("lock", "lock", lock.entity_id)
    );
    await Promise.all(promises);
  };

  const executeMorningRoutine = async () => {
    const actions = [];
    
    if (devices.lights && devices.lights.length > 0) {
      actions.push(...devices.lights.map(light => 
        callService("light", "turn_on", light.entity_id, { brightness_pct: 80 })
      ));
    }
    
    if (devices.climate && devices.climate.length > 0) {
      actions.push(...devices.climate.map(climate => 
        callService("climate", "set_temperature", climate.entity_id, { temperature: 72 })
      ));
    }
    
    if (devices.fans && devices.fans.length > 0) {
      actions.push(...devices.fans.map(fan => 
        callService("fan", "turn_off", fan.entity_id)
      ));
    }

    if (actions.length === 0) {
      toast.error("No compatible devices found for morning routine");
      return;
    }

    await Promise.all(actions);
  };

  const executeNightRoutine = async () => {
    const actions = [];
    
    if (devices.lights && devices.lights.length > 0) {
      actions.push(...devices.lights.map(light => 
        callService("light", "turn_off", light.entity_id)
      ));
    }
    
    if (devices.switches && devices.switches.length > 0) {
      actions.push(...devices.switches.map(switchDevice => 
        callService("switch", "turn_off", switchDevice.entity_id)
      ));
    }
    
    if (devices.locks && devices.locks.length > 0) {
      actions.push(...devices.locks.map(lock => 
        callService("lock", "lock", lock.entity_id)
      ));
    }
    
    if (devices.climate && devices.climate.length > 0) {
      actions.push(...devices.climate.map(climate => 
        callService("climate", "set_temperature", climate.entity_id, { temperature: 68 })
      ));
    }

    if (actions.length === 0) {
      toast.error("No compatible devices found for night routine");
      return;
    }

    await Promise.all(actions);
  };

  const executeAwayMode = async () => {
    const actions = [];
    
    // Turn off all lights
    if (devices.lights && devices.lights.length > 0) {
      actions.push(...devices.lights.map(light => 
        callService("light", "turn_off", light.entity_id)
      ));
    }
    
    // Turn off all switches
    if (devices.switches && devices.switches.length > 0) {
      actions.push(...devices.switches.map(switchDevice => 
        callService("switch", "turn_off", switchDevice.entity_id)
      ));
    }
    
    // Turn off all fans
    if (devices.fans && devices.fans.length > 0) {
      actions.push(...devices.fans.map(fan => 
        callService("fan", "turn_off", fan.entity_id)
      ));
    }
    
    // Lock all locks
    if (devices.locks && devices.locks.length > 0) {
      actions.push(...devices.locks.map(lock => 
        callService("lock", "lock", lock.entity_id)
      ));
    }

    if (actions.length === 0) {
      toast.error("No compatible devices found for away mode");
      return;
    }

    await Promise.all(actions);
  };

  const quickActions = [
    {
      name: "All Lights On",
      icon: <Lightbulb className="h-4 w-4" />,
      action: turnAllLightsOn,
      variant: "default" as const,
      available: devices.lights && devices.lights.length > 0
    },
    {
      name: "All Lights Off",
      icon: <Power className="h-4 w-4" />,
      action: turnAllLightsOff,
      variant: "outline" as const,
      available: devices.lights && devices.lights.length > 0
    },
    {
      name: "Comfortable Temp",
      icon: <Thermometer className="h-4 w-4" />,
      action: setComfortableTemp,
      variant: "secondary" as const,
      available: devices.climate && devices.climate.length > 0
    },
    {
      name: "Fans On",
      icon: <Fan className="h-4 w-4" />,
      action: turnAllFansOn,
      variant: "outline" as const,
      available: devices.fans && devices.fans.length > 0
    },
    {
      name: "All Switches Off",
      icon: <Plug className="h-4 w-4" />,
      action: turnAllSwitchesOff,
      variant: "outline" as const,
      available: devices.switches && devices.switches.length > 0
    },
    {
      name: "Lock All",
      icon: <LockKey className="h-4 w-4" />,
      action: lockAllLocks,
      variant: "destructive" as const,
      available: devices.locks && devices.locks.length > 0
    }
  ];

  const routineActions = [
    {
      name: "Morning Routine",
      icon: <Sun className="h-4 w-4" />,
      action: executeMorningRoutine,
      variant: "default" as const,
      description: "Comfortable lighting & temperature"
    },
    {
      name: "Night Routine",
      icon: <Moon className="h-4 w-4" />,
      action: executeNightRoutine,
      variant: "secondary" as const,
      description: "Turn off lights, lock doors, lower temp"
    },
    {
      name: "Away Mode",
      icon: <ShieldCheck className="h-4 w-4" />,
      action: executeAwayMode,
      variant: "outline" as const,
      description: "Secure room, turn off all devices"
    }
  ];

  const availableQuickActions = quickActions.filter(action => action.available);
  const hasAnyDevices = Object.values(devices).some(deviceList => deviceList.length > 0);

  if (!hasAnyDevices) {
    return null;
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
            {availableQuickActions.map((action) => (
              <Button
                key={action.name}
                variant={action.variant}
                size="sm"
                onClick={() => executeAction(action.name, action.action)}
                disabled={isExecuting !== null}
                className={cn(
                  "flex-col h-auto p-3",
                  isExecuting === action.name && "opacity-50"
                )}
              >
                {isExecuting === action.name ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                ) : (
                  action.icon
                )}
                <span className="text-xs mt-1">{action.name}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            Room Routines
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {routineActions.map((routine) => (
              <Button
                key={routine.name}
                variant={routine.variant}
                onClick={() => executeAction(routine.name, routine.action)}
                disabled={isExecuting !== null}
                className={cn(
                  "flex-col h-auto p-4",
                  isExecuting === routine.name && "opacity-50"
                )}
              >
                <div className="flex items-center gap-2 mb-2">
                  {isExecuting === routine.name ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current" />
                  ) : (
                    routine.icon
                  )}
                  <span className="font-medium">{routine.name}</span>
                </div>
                <p className="text-xs text-center opacity-80">
                  {routine.description}
                </p>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}