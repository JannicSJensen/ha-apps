import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, ShieldWarning, ShieldCheck, ArrowsClockwise } from "@phosphor-icons/react";
import { useHAEntity, callHAService } from "@/lib/ha-service";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";

interface AlarmCardProps {
  name: string;
  entityId?: string;
  initialState?: "disarmed" | "armed_home" | "armed_away" | "arming" | "pending";
}

export function AlarmCard({ name, entityId, initialState = "disarmed" }: AlarmCardProps) {
  const { entity, loading: entityLoading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [state, setState] = useState<string>(initialState);
  const [loading, setLoading] = useState(false);
  const [code, setCode] = useState("");
  const [showCodeInput, setShowCodeInput] = useState(false);

  // Update state from Home Assistant if entity is available
  useEffect(() => {
    if (entity) {
      setState(entity.state);
    }
  }, [entity]);

  const handleAction = async (action: 'arm_home' | 'arm_away' | 'disarm') => {
    if (loading || entityLoading) return;
    
    // Only show code input for disarming if already armed
    if (action === 'disarm' && state !== 'disarmed') {
      setShowCodeInput(true);
      return;
    }
    
    setLoading(true);
    
    try {
      if (entityId) {
        await callHAService(
          "alarm_control_panel",
          action,
          action === 'disarm' ? { code } : {},
          { entity_id: entityId }
        );
        
        // Reset code after use
        if (action === 'disarm') {
          setCode("");
          setShowCodeInput(false);
        }
      } else {
        // Demo mode simulation
        await new Promise(resolve => setTimeout(resolve, 500));
        
        if (action === 'arm_home') {
          setState("armed_home");
        } else if (action === 'arm_away') {
          setState("armed_away");
        } else if (action === 'disarm') {
          setState("disarmed");
          setCode("");
          setShowCodeInput(false);
        }
      }
    } catch (error) {
      console.error(`Failed to ${action} alarm:`, error);
    } finally {
      setLoading(false);
    }
  };

  const submitCode = () => {
    handleAction('disarm');
  };

  // Render different icon based on state
  const renderIcon = () => {
    if (loading || entityLoading) {
      return <ArrowsClockwise className="h-5 w-5 animate-spin" />;
    }
    
    switch (state) {
      case 'armed_home':
        return <ShieldCheck weight="fill" className="h-5 w-5 text-blue-500" />;
      case 'armed_away':
        return <Shield weight="fill" className="h-5 w-5 text-primary" />;
      case 'triggered':
        return <ShieldWarning weight="fill" className="h-5 w-5 text-destructive" />;
      case 'arming':
      case 'pending':
        return <Shield className="h-5 w-5 text-amber-400 animate-pulse" />;
      default:
        return <Shield className="h-5 w-5 text-muted-foreground" />;
    }
  };

  // Get text status based on state
  const getStatusText = () => {
    switch (state) {
      case 'armed_home':
        return 'Armed (Home)';
      case 'armed_away':
        return 'Armed (Away)';
      case 'triggered':
        return 'Triggered';
      case 'arming':
        return 'Arming';
      case 'pending':
        return 'Pending';
      default:
        return 'Disarmed';
    }
  };

  // Get badge variant based on state
  const getBadgeVariant = (): "default" | "outline" | "secondary" | "destructive" => {
    switch (state) {
      case 'armed_home':
        return 'secondary';
      case 'armed_away':
        return 'default';
      case 'triggered':
        return 'destructive';
      case 'arming':
      case 'pending':
        return 'outline';
      default:
        return 'outline';
    }
  };

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center">
          {renderIcon()}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          <div className="flex justify-between items-center">
            <Badge variant={getBadgeVariant()}>{getStatusText()}</Badge>
          </div>
          
          <div className="flex flex-col gap-2">
            {showCodeInput ? (
              <div className="flex flex-col space-y-2">
                <Input 
                  type="password" 
                  placeholder="Enter code" 
                  value={code} 
                  onChange={(e) => setCode(e.target.value)}
                />
                <div className="flex gap-2">
                  <Button 
                    variant="secondary" 
                    size="sm" 
                    className="w-full" 
                    onClick={() => setShowCodeInput(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    variant="default" 
                    size="sm" 
                    className="w-full" 
                    onClick={submitCode}
                    disabled={!code}
                  >
                    Disarm
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  variant={state === 'armed_home' ? 'default' : 'outline'} 
                  disabled={state === 'armed_home' || loading || entityLoading}
                  onClick={() => handleAction('arm_home')}
                >
                  Arm Home
                </Button>
                <Button 
                  variant={state === 'armed_away' ? 'default' : 'outline'} 
                  disabled={state === 'armed_away' || loading || entityLoading}
                  onClick={() => handleAction('arm_away')}
                >
                  Arm Away
                </Button>
                <Button 
                  variant="secondary" 
                  className="col-span-2"
                  disabled={state === 'disarmed' || loading || entityLoading}
                  onClick={() => handleAction('disarm')}
                >
                  Disarm
                </Button>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}