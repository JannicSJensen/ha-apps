import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Lightbulb, 
  Thermometer, 
  LockKey, 
  Fan, 
  Plug, 
  Camera, 
  Sensor,
  Play,
  Pause,
  VolumeX,
  Volume,
  Lock,
  LockOpen,
  Eye,
  EyeSlash,
  ArrowUp,
  ArrowDown,
  Power
} from "@phosphor-icons/react";
import { useHAService } from "@/lib/ha-service";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface RoomDeviceControlsProps {
  devices: {
    [key: string]: any[];
  };
}

interface DeviceControlProps {
  device: any;
  domain: string;
}

function LightControl({ device }: DeviceControlProps) {
  const { callService } = useHAService();
  const [brightness, setBrightness] = useState(
    device.attributes?.brightness ? Math.round((device.attributes.brightness / 255) * 100) : 100
  );
  const [isOn, setIsOn] = useState(device.state === "on");

  const toggleLight = async () => {
    try {
      await callService("light", isOn ? "turn_off" : "turn_on", device.entity_id);
      setIsOn(!isOn);
      toast.success(`${device.attributes?.friendly_name || device.entity_id} ${isOn ? "turned off" : "turned on"}`);
    } catch (error) {
      toast.error("Failed to control light");
    }
  };

  const handleBrightnessChange = async (value: number[]) => {
    const newBrightness = value[0];
    setBrightness(newBrightness);
    
    try {
      await callService("light", "turn_on", device.entity_id, {
        brightness_pct: newBrightness
      });
    } catch (error) {
      toast.error("Failed to adjust brightness");
    }
  };

  return (
    <Card className="group">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Lightbulb className={cn("h-4 w-4", isOn ? "text-yellow-500" : "text-muted-foreground")} />
            {device.attributes?.friendly_name || device.entity_id}
          </CardTitle>
          <Switch checked={isOn} onCheckedChange={toggleLight} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Brightness</span>
          <span className="font-medium">{brightness}%</span>
        </div>
        <Slider
          value={[brightness]}
          onValueChange={handleBrightnessChange}
          disabled={!isOn}
          max={100}
          step={1}
          className="w-full"
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>State: {device.state}</span>
          {device.attributes?.color_mode && (
            <Badge variant="outline" className="text-xs">
              {device.attributes.color_mode}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ClimateControl({ device }: DeviceControlProps) {
  const { callService } = useHAService();
  const [temperature, setTemperature] = useState(
    device.attributes?.temperature || 72
  );
  const currentTemp = device.attributes?.current_temperature || 0;
  const targetTemp = device.attributes?.temperature || 0;
  const isHeating = device.attributes?.hvac_action === "heating";
  const isCooling = device.attributes?.hvac_action === "cooling";

  const handleTemperatureChange = async (value: number[]) => {
    const newTemp = value[0];
    setTemperature(newTemp);
    
    try {
      await callService("climate", "set_temperature", device.entity_id, {
        temperature: newTemp
      });
    } catch (error) {
      toast.error("Failed to adjust temperature");
    }
  };

  const cycleMode = async () => {
    try {
      const modes = device.attributes?.hvac_modes || ["off", "heat", "cool", "auto"];
      const currentMode = device.state;
      const currentIndex = modes.indexOf(currentMode);
      const nextMode = modes[(currentIndex + 1) % modes.length];
      
      await callService("climate", "set_hvac_mode", device.entity_id, {
        hvac_mode: nextMode
      });
      toast.success(`Mode changed to ${nextMode}`);
    } catch (error) {
      toast.error("Failed to change mode");
    }
  };

  return (
    <Card className="group">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Thermometer className={cn("h-4 w-4", 
              isHeating ? "text-red-500" : isCooling ? "text-blue-500" : "text-muted-foreground"
            )} />
            {device.attributes?.friendly_name || device.entity_id}
          </CardTitle>
          <Button variant="outline" size="sm" onClick={cycleMode}>
            {device.state}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Current</p>
            <p className="text-lg font-bold">{currentTemp}°</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground">Target</p>
            <p className="text-lg font-bold">{targetTemp}°</p>
          </div>
        </div>
        
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Temperature</span>
          <span className="font-medium">{temperature}°</span>
        </div>
        
        <Slider
          value={[temperature]}
          onValueChange={handleTemperatureChange}
          min={50}
          max={85}
          step={1}
          className="w-full"
        />
        
        {device.attributes?.hvac_action && (
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Action: {device.attributes.hvac_action}</span>
            <Badge variant={isHeating ? "destructive" : isCooling ? "default" : "outline"}>
              {device.attributes.hvac_action}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SwitchControl({ device }: DeviceControlProps) {
  const { callService } = useHAService();
  const [isOn, setIsOn] = useState(device.state === "on");

  const toggleSwitch = async () => {
    try {
      await callService("switch", isOn ? "turn_off" : "turn_on", device.entity_id);
      setIsOn(!isOn);
      toast.success(`${device.attributes?.friendly_name || device.entity_id} ${isOn ? "turned off" : "turned on"}`);
    } catch (error) {
      toast.error("Failed to control switch");
    }
  };

  return (
    <Card className="group">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Plug className={cn("h-4 w-4", isOn ? "text-green-500" : "text-muted-foreground")} />
            {device.attributes?.friendly_name || device.entity_id}
          </CardTitle>
          <Switch checked={isOn} onCheckedChange={toggleSwitch} />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>State: {device.state}</span>
          {device.attributes?.current_power_w && (
            <span>{device.attributes.current_power_w}W</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function LockControl({ device }: DeviceControlProps) {
  const { callService } = useHAService();
  const [isLocked, setIsLocked] = useState(device.state === "locked");

  const toggleLock = async () => {
    try {
      await callService("lock", isLocked ? "unlock" : "lock", device.entity_id);
      setIsLocked(!isLocked);
      toast.success(`${device.attributes?.friendly_name || device.entity_id} ${isLocked ? "unlocked" : "locked"}`);
    } catch (error) {
      toast.error("Failed to control lock");
    }
  };

  return (
    <Card className="group">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            {isLocked ? (
              <Lock className="h-4 w-4 text-green-500" />
            ) : (
              <LockOpen className="h-4 w-4 text-red-500" />
            )}
            {device.attributes?.friendly_name || device.entity_id}
          </CardTitle>
          <Button 
            variant={isLocked ? "default" : "destructive"} 
            size="sm"
            onClick={toggleLock}
          >
            {isLocked ? "Unlock" : "Lock"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>State: {device.state}</span>
          {device.attributes?.battery_level && (
            <span>Battery: {device.attributes.battery_level}%</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function FanControl({ device }: DeviceControlProps) {
  const { callService } = useHAService();
  const [isOn, setIsOn] = useState(device.state === "on");
  const [speed, setSpeed] = useState(
    device.attributes?.percentage || 50
  );

  const toggleFan = async () => {
    try {
      await callService("fan", isOn ? "turn_off" : "turn_on", device.entity_id);
      setIsOn(!isOn);
      toast.success(`${device.attributes?.friendly_name || device.entity_id} ${isOn ? "turned off" : "turned on"}`);
    } catch (error) {
      toast.error("Failed to control fan");
    }
  };

  const handleSpeedChange = async (value: number[]) => {
    const newSpeed = value[0];
    setSpeed(newSpeed);
    
    try {
      await callService("fan", "set_percentage", device.entity_id, {
        percentage: newSpeed
      });
    } catch (error) {
      toast.error("Failed to adjust fan speed");
    }
  };

  return (
    <Card className="group">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Fan className={cn("h-4 w-4", isOn ? "text-blue-500" : "text-muted-foreground")} />
            {device.attributes?.friendly_name || device.entity_id}
          </CardTitle>
          <Switch checked={isOn} onCheckedChange={toggleFan} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Speed</span>
          <span className="font-medium">{speed}%</span>
        </div>
        <Slider
          value={[speed]}
          onValueChange={handleSpeedChange}
          disabled={!isOn}
          max={100}
          step={1}
          className="w-full"
        />
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>State: {device.state}</span>
          {device.attributes?.preset_mode && (
            <Badge variant="outline" className="text-xs">
              {device.attributes.preset_mode}
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function SensorDisplay({ device }: DeviceControlProps) {
  const value = device.state;
  const unit = device.attributes?.unit_of_measurement || "";
  const deviceClass = device.attributes?.device_class || "";

  const getSensorIcon = () => {
    switch (deviceClass) {
      case "temperature":
        return <Thermometer className="h-4 w-4 text-orange-500" />;
      case "humidity":
        return <Sensor className="h-4 w-4 text-blue-500" />;
      case "illuminance":
        return <Lightbulb className="h-4 w-4 text-yellow-500" />;
      case "power":
        return <Plug className="h-4 w-4 text-green-500" />;
      default:
        return <Sensor className="h-4 w-4 text-muted-foreground" />;
    }
  };

  return (
    <Card className="group">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          {getSensorIcon()}
          {device.attributes?.friendly_name || device.entity_id}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center mb-2">
          <p className="text-2xl font-bold">{value} {unit}</p>
          <p className="text-xs text-muted-foreground">
            {device.attributes?.last_changed ? 
              `Updated ${new Date(device.attributes.last_changed).toLocaleTimeString()}` : 
              'No recent updates'
            }
          </p>
        </div>
        
        {deviceClass === "battery" && (
          <Progress value={parseInt(value)} className="w-full" />
        )}
      </CardContent>
    </Card>
  );
}

function CameraControl({ device }: DeviceControlProps) {
  const [isStreaming, setIsStreaming] = useState(false);

  const toggleStream = () => {
    setIsStreaming(!isStreaming);
    toast.success(`Camera ${isStreaming ? "stopped" : "started"}`);
  };

  return (
    <Card className="group">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm flex items-center gap-2">
            <Camera className={cn("h-4 w-4", isStreaming ? "text-red-500" : "text-muted-foreground")} />
            {device.attributes?.friendly_name || device.entity_id}
          </CardTitle>
          <Button variant="outline" size="sm" onClick={toggleStream}>
            {isStreaming ? <EyeSlash className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="aspect-video bg-muted rounded-lg flex items-center justify-center mb-2">
          {isStreaming ? (
            <div className="text-center">
              <div className="animate-pulse">
                <Camera className="h-8 w-8 text-red-500 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">Live Stream</p>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <Camera className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">Click to stream</p>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>State: {device.state}</span>
          {device.attributes?.brand && (
            <span>{device.attributes.brand}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function DeviceControl({ device, domain }: DeviceControlProps) {
  switch (domain) {
    case "lights":
      return <LightControl device={device} domain={domain} />;
    case "climate":
      return <ClimateControl device={device} domain={domain} />;
    case "switches":
      return <SwitchControl device={device} domain={domain} />;
    case "locks":
      return <LockControl device={device} domain={domain} />;
    case "fans":
      return <FanControl device={device} domain={domain} />;
    case "sensors":
      return <SensorDisplay device={device} domain={domain} />;
    case "cameras":
      return <CameraControl device={device} domain={domain} />;
    default:
      return (
        <Card className="group">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Power className="h-4 w-4 text-muted-foreground" />
              {device.attributes?.friendly_name || device.entity_id}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Device type not supported yet
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                State: {device.state}
              </p>
            </div>
          </CardContent>
        </Card>
      );
  }
}

export function RoomDeviceControls({ devices }: RoomDeviceControlsProps) {
  const hasDevices = Object.values(devices).some(deviceList => deviceList.length > 0);

  if (!hasDevices) {
    return (
      <Alert>
        <Power className="h-4 w-4" />
        <AlertDescription>
          No devices found for this room. Devices may not be assigned to this area in Home Assistant.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(devices).map(([domain, deviceList]) => {
        if (deviceList.length === 0) return null;
        
        return (
          <div key={domain} className="space-y-4">
            <h3 className="text-lg font-semibold capitalize flex items-center gap-2">
              {domain === "lights" && <Lightbulb className="h-5 w-5" />}
              {domain === "climate" && <Thermometer className="h-5 w-5" />}
              {domain === "switches" && <Plug className="h-5 w-5" />}
              {domain === "locks" && <LockKey className="h-5 w-5" />}
              {domain === "fans" && <Fan className="h-5 w-5" />}
              {domain === "sensors" && <Sensor className="h-5 w-5" />}
              {domain === "cameras" && <Camera className="h-5 w-5" />}
              {domain.replace("_", " ")} ({deviceList.length})
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {deviceList.map((device) => (
                <DeviceControl
                  key={device.entity_id}
                  device={device}
                  domain={domain}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}