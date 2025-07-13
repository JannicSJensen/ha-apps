import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Lock, LockOpen, ShieldWarning } from "@phosphor-icons/react";
import { useState } from "react";

interface SecurityCardProps {
  name: string;
  initialStatus?: "locked" | "unlocked";
  lastAction?: string;
}

export function SecurityCard({
  name,
  initialStatus = "locked",
  lastAction = "2 hours ago"
}: SecurityCardProps) {
  const [status, setStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);

  const toggleLock = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setStatus(status === "locked" ? "unlocked" : "locked");
      setLoading(false);
    }, 500);
  };

  return (
    <Card className={`ha-card ${status === "unlocked" ? "border-destructive/30" : ""}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">{name}</CardTitle>
        <ShieldWarning 
          className={`h-4 w-4 ${status === "locked" ? "text-green-500" : "text-destructive"}`} 
          weight="fill" 
        />
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Badge variant={status === "locked" ? "default" : "destructive"}>
                {status === "locked" ? "Locked" : "Unlocked"}
              </Badge>
              <p className="text-xs text-muted-foreground mt-1">Last activity: {lastAction}</p>
            </div>
            <Button
              variant={status === "locked" ? "outline" : "destructive"}
              size="sm"
              disabled={loading}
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