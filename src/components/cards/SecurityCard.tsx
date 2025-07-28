import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, LockOpen, ShieldWarning, ArrowsClockwise } from "@phosphor-icons/react";
import { useState, useEffect } from "react";
import { useHAEntity, callHAService } from "@/lib/ha-service";

interface SecurityCardProps {
  entityId?: string;
  title?: string;
  name?: string;
  initialStatus?: "locked" | "unlocked";
  lastAction?: string;
}

export function SecurityCard({
  entityId,
  title,
  name,
  initialStatus = "locked",
  lastAction = "2 hours ago"
}: SecurityCardProps) {
  const { entity, loading: entityLoading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);
  const [lastActionText, setLastActionText] = useState(lastAction);

  // Update state from Home Assistant if entity is available
  useEffect(() => {
    if (entity) {
      setStatus(entity.state === "locked" ? "locked" : "unlocked");
      
      if (entity.attributes.last_changed) {
        // Convert the timestamp to relative time (e.g., "2 minutes ago")
        const lastChanged = new Date(entity.attributes.last_changed);
        const now = new Date();
        const diffMs = now.getTime() - lastChanged.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 60) {
          setLastActionText(`${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`);
        } else {
          const diffHours = Math.floor(diffMins / 60);
          setLastActionText(`${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`);
        }
      }
    }
  }, [entity]);

  const toggleLock = async () => {
    setLoading(true);
    
    try {
      if (entityId) {
        await callHAService(
          "lock",
          status === "locked" ? "unlock" : "lock",
          {},
          { entity_id: entityId }
        );
      } else {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        setStatus(status === "locked" ? "unlocked" : "locked");
        setLastActionText("just now");
      }
    } catch (error) {
      console.error("Failed to toggle lock:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={`ha-card ${status === "unlocked" ? "border-destructive/30" : ""}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {title || name || (entityId ? entityId.split('.')[1].replace(/_/g, ' ') : 'Security')}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        {loading || entityLoading ? (
          <ArrowsClockwise className="h-4 w-4 animate-spin" />
        ) : (
          <ShieldWarning 
            className={`h-4 w-4 ${status === "locked" ? "text-green-500" : "text-destructive"}`} 
            weight="fill" 
          />
        )}
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Badge variant={status === "locked" ? "default" : "destructive"}>
                {status === "locked" ? "Locked" : "Unlocked"}
              </Badge>
              <p className="text-xs text-muted-foreground mt-1">Last activity: {lastActionText}</p>
            </div>
            <Button
              variant={status === "locked" ? "outline" : "destructive"}
              size="sm"
              disabled={loading || entityLoading}
              className="gap-2"
              onClick={toggleLock}
            >
              {status === "locked" ? (
                <>
                  <LockOpen className="h-4 w-4" />
                  Unlock
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Lock
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}