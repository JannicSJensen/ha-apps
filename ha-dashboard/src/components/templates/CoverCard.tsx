import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ArrowUp, ArrowDown, ArrowsHorizontal, ArrowsClockwise } from "@phosphor-icons/react";
import { useHAEntity, callHAService } from "@/lib/ha-service";
import { Badge } from "@/components/ui/badge";

interface CoverCardProps {
  name: string;
  entityId?: string;
  initialPosition?: number;
}

export function CoverCard({ name, entityId, initialPosition = 0 }: CoverCardProps) {
  const { entity, loading: entityLoading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [position, setPosition] = useState(initialPosition);
  const [state, setState] = useState<string>("closed");
  const [loading, setLoading] = useState(false);

  // Update state from Home Assistant if entity is available
  useEffect(() => {
    if (entity) {
      setState(entity.state);
      
      // Cover position in HA is inverted: 0 is open, 100 is closed
      // For UI consistency, we reverse it: 100 is open, 0 is closed
      if (entity.attributes.current_position !== undefined) {
        setPosition(100 - entity.attributes.current_position);
      } else if (entity.state === "open") {
        setPosition(100);
      } else if (entity.state === "closed") {
        setPosition(0);
      }
    }
  }, [entity]);

  const handleAction = async (action: 'open' | 'close' | 'stop') => {
    if (loading || entityLoading) return;
    
    setLoading(true);
    
    try {
      if (entityId) {
        await callHAService(
          "cover",
          action,
          {},
          { entity_id: entityId }
        );
      } else {
        // Demo mode simulation
        await new Promise(resolve => setTimeout(resolve, 500));
        
        if (action === 'open') {
          setPosition(100);
          setState("open");
        } else if (action === 'close') {
          setPosition(0);
          setState("closed");
        }
      }
    } catch (error) {
      console.error(`Failed to ${action} cover:`, error);
    } finally {
      setLoading(false);
    }
  };

  const handlePositionChange = async (value: number[]) => {
    const newPosition = value[0];
    setPosition(newPosition);
    
    // Don't call service if entity doesn't exist
    if (!entityId) return;
    
    try {
      // Cover position in HA is inverted: 0 is open, 100 is closed
      const haPosition = 100 - newPosition;
      await callHAService(
        "cover",
        "set_cover_position",
        { position: haPosition },
        { entity_id: entityId }
      );
    } catch (error) {
      console.error("Failed to set position:", error);
    }
  };

  // Get status badge for cover
  const getStatusBadge = () => {
    if (loading || entityLoading) {
      return (
        <Badge variant="outline" className="gap-1">
          <ArrowsClockwise className="h-3 w-3 animate-spin" />
          <span>Working</span>
        </Badge>
      );
    }
    
    if (state === "opening" || state === "closing") {
      return (
        <Badge variant="outline" className="animate-pulse">
          {state === "opening" ? "Opening" : "Closing"}
        </Badge>
      );
    }
    
    if (position > 0 && position < 100) {
      return <Badge variant="secondary">Partially Open</Badge>;
    }
    
    return (
      <Badge variant={position === 100 ? "default" : "outline"}>
        {position === 100 ? "Open" : "Closed"}
      </Badge>
    );
  };

  // Get cover visualization
  const renderCoverVisualization = () => {
    // Calculate shade height based on position percentage
    const shadeHeight = `${100 - position}%`;
    
    return (
      <div className="w-full h-24 bg-muted rounded-md overflow-hidden border mb-4 relative">
        {/* Window frame */}
        <div className="absolute inset-0 border-4 border-card z-10"></div>
        
        {/* Shade/Cover - height decreases as position increases */}
        <div 
          className="w-full bg-secondary transition-all duration-500 ease-in-out absolute left-0 top-0"
          style={{ height: shadeHeight }}
        ></div>
        
        {/* Position indicator */}
        <div className="absolute bottom-1 right-1 text-xs font-mono bg-background/80 rounded px-1 z-20">
          {position}%
        </div>
      </div>
    );
  };

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center">
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          {/* Visual representation of cover position */}
          {renderCoverVisualization()}
          
          {/* Position slider */}
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Position</span>
              <span className="text-sm font-medium">{position}% open</span>
            </div>
            <Slider
              disabled={loading || entityLoading}
              value={[position]}
              min={0}
              max={100}
              step={1}
              onValueChange={handlePositionChange}
            />
          </div>
          
          {/* Control buttons */}
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleAction('open')}
              disabled={position === 100 || loading || entityLoading}
            >
              <ArrowUp className="h-4 w-4 mr-1" />
              Open
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleAction('stop')}
              disabled={loading || entityLoading}
            >
              <ArrowsHorizontal className="h-4 w-4 mr-1" />
              Stop
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleAction('close')}
              disabled={position === 0 || loading || entityLoading}
            >
              <ArrowDown className="h-4 w-4 mr-1" />
              Close
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}