import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowClockwise, ArrowsClockwise, Battery, Circle, Pause, Play, Power, Stop } from "@phosphor-icons/react";
import { useHAEntity, callHAService } from "@/lib/ha-service";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface VacuumCardProps {
  name: string;
  entityId?: string;
}

export function VacuumCard({ name, entityId }: VacuumCardProps) {
  const { entity, loading: entityLoading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [status, setStatus] = useState<string>("docked");
  const [battery, setBattery] = useState<number | null>(null);
  const [fanSpeed, setFanSpeed] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [lastRun, setLastRun] = useState<string | null>(null);

  // Update state from Home Assistant if entity is available
  useEffect(() => {
    if (entity) {
      setStatus(entity.state);
      
      if (entity.attributes) {
        if (entity.attributes.battery_level !== undefined) {
          setBattery(entity.attributes.battery_level);
        }
        
        if (entity.attributes.fan_speed !== undefined) {
          setFanSpeed(entity.attributes.fan_speed);
        }
        
        if (entity.attributes.last_cleaning !== undefined) {
          setLastRun(entity.attributes.last_cleaning);
        }
      }
    } else {
      // Demo mode default values
      setStatus("docked");
      setBattery(85);
      setFanSpeed("normal");
      setLastRun("2023-07-10 15:30:00");
    }
  }, [entity]);

  const handleAction = async (action: 'start' | 'stop' | 'pause' | 'return_to_base') => {
    if (loading || entityLoading) return;
    
    setLoading(true);
    
    try {
      if (entityId) {
        await callHAService(
          "vacuum",
          action,
          {},
          { entity_id: entityId }
        );
      } else {
        // Demo mode simulation
        await new Promise(resolve => setTimeout(resolve, 500));
        
        switch (action) {
          case 'start':
            setStatus('cleaning');
            break;
          case 'pause':
            setStatus('paused');
            break;
          case 'stop':
            setStatus('idle');
            break;
          case 'return_to_base':
            setStatus('returning');
            setTimeout(() => setStatus('docked'), 3000);
            break;
        }
      }
    } catch (error) {
      console.error(`Failed to control vacuum:`, error);
    } finally {
      setLoading(false);
    }
  };

  // Get status badge
  const getStatusBadge = () => {
    let variant: "default" | "secondary" | "outline" | "destructive" = "outline";
    let statusText = status.charAt(0).toUpperCase() + status.slice(1);
    let animate = false;
    
    switch (status) {
      case "cleaning":
        variant = "default";
        animate = true;
        break;
      case "docked":
      case "idle":
        variant = "secondary";
        break;
      case "returning":
      case "paused":
        variant = "outline";
        animate = true;
        break;
      case "error":
        variant = "destructive";
        break;
    }
    
    return (
      <Badge 
        variant={variant} 
        className={animate ? "animate-pulse" : ""}
      >
        {statusText}
      </Badge>
    );
  };

  // Get battery status with color
  const getBatteryStatus = () => {
    if (battery === null) return null;
    
    let color = "text-green-500";
    if (battery < 20) {
      color = "text-red-500";
    } else if (battery < 50) {
      color = "text-amber-500";
    }
    
    return (
      <div className="flex items-center gap-1">
        <Battery 
          weight="fill" 
          className={`h-4 w-4 ${color}`} 
        />
        <span className="text-sm">{battery}%</span>
      </div>
    );
  };

  // Get available actions based on current status
  const getActions = () => {
    if (loading || entityLoading) {
      return (
        <div className="flex justify-center py-2">
          <ArrowsClockwise className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      );
    }
    
    switch (status) {
      case "cleaning":
        return (
          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant="outline" 
              onClick={() => handleAction('pause')}
              className="flex items-center gap-1"
            >
              <Pause className="h-4 w-4" /> Pause
            </Button>
            <Button 
              variant="outline" 
              onClick={() => handleAction('stop')}
              className="flex items-center gap-1"
            >
              <Stop className="h-4 w-4" /> Stop
            </Button>
            <Button 
              variant="secondary" 
              onClick={() => handleAction('return_to_base')}
              className="col-span-2 flex items-center gap-1 justify-center"
            >
              <Power className="h-4 w-4" /> Dock
            </Button>
          </div>
        );
        
      case "paused":
        return (
          <div className="grid grid-cols-2 gap-2">
            <Button 
              variant="default" 
              onClick={() => handleAction('start')}
              className="flex items-center gap-1"
            >
              <Play className="h-4 w-4" /> Resume
            </Button>
            <Button 
              variant="outline" 
              onClick={() => handleAction('stop')}
              className="flex items-center gap-1"
            >
              <Stop className="h-4 w-4" /> Stop
            </Button>
            <Button 
              variant="secondary" 
              onClick={() => handleAction('return_to_base')}
              className="col-span-2 flex items-center gap-1 justify-center"
            >
              <Power className="h-4 w-4" /> Dock
            </Button>
          </div>
        );
        
      case "idle":
      case "docked":
      default:
        return (
          <div className="grid grid-cols-1 gap-2">
            <Button 
              variant="default" 
              onClick={() => handleAction('start')}
              disabled={status === 'docked' && battery !== null && battery < 15}
              className="flex items-center gap-1 justify-center"
            >
              <Play className="h-4 w-4" /> Start Cleaning
            </Button>
          </div>
        );
    }
  };

  // Format the last run date to a more readable format
  const formatLastRun = () => {
    if (!lastRun) return null;
    
    try {
      const date = new Date(lastRun);
      return date.toLocaleString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return lastRun;
    }
  };

  // Get progress for cleaning status
  const getProgress = () => {
    if (status === 'cleaning') {
      // For demo/simplicity. In real implementation, this would use actual progress data
      return 65;
    }
    return 100;
  };

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center gap-2">
          {getStatusBadge()}
          {getBatteryStatus()}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          {/* Progress visualization for cleaning */}
          {status === 'cleaning' && (
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Cleaning in progress</span>
                <span className="font-medium">{getProgress()}%</span>
              </div>
              <Progress value={getProgress()} className="h-2" />
            </div>
          )}
          
          {/* Fan speed if available */}
          {fanSpeed && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Fan Speed:</span>
              <span className="font-medium capitalize">{fanSpeed}</span>
            </div>
          )}
          
          {/* Last cleaning info */}
          {lastRun && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Last Run:</span>
              <span className="text-xs">{formatLastRun()}</span>
            </div>
          )}
          
          {/* Control buttons */}
          <div className="mt-2">
            {getActions()}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}