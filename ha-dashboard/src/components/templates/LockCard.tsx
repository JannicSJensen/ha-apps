import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, LockOpen, Key, Shield } from "@phosphor-icons/react";
import { useHAEntity } from "@/lib/ha-service";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";

interface LockCardProps {
  name: string;
  entityId?: string;
  showControls?: boolean;
  requireCode?: boolean;
}

export function LockCard({ 
  name, 
  entityId, 
  showControls = true,
  requireCode = false
}: LockCardProps) {
  const { entity, callService, loading } = entityId ? useHAEntity(entityId) : { entity: null, callService: null, loading: false };
  const [code, setCode] = useState("");
  const [showCodeInput, setShowCodeInput] = useState(false);

  // Get current state from entity or use demo values
  const isLocked = entity?.state === "locked" || false;
  const isUnlocked = entity?.state === "unlocked" || true;
  const isUnavailable = entity?.state === "unavailable";
  const isJammed = entity?.state === "jammed";
  const batteryLevel = entity?.attributes?.battery_level;

  const handleLock = async () => {
    if (requireCode && !code) {
      setShowCodeInput(true);
      return;
    }

    if (callService) {
      try {
        const serviceData: any = {};
        if (code) {
          serviceData.code = code;
        }
        
        await callService("lock", "lock", serviceData);
        setCode("");
        setShowCodeInput(false);
      } catch (error) {
        console.error("Failed to lock:", error);
      }
    }
  };

  const handleUnlock = async () => {
    if (requireCode && !code) {
      setShowCodeInput(true);
      return;
    }

    if (callService) {
      try {
        const serviceData: any = {};
        if (code) {
          serviceData.code = code;
        }
        
        await callService("lock", "unlock", serviceData);
        setCode("");
        setShowCodeInput(false);
      } catch (error) {
        console.error("Failed to unlock:", error);
      }
    }
  };

  const getStatusColor = () => {
    if (isJammed) return "text-red-500";
    if (isLocked) return "text-green-500";
    if (isUnlocked) return "text-yellow-500";
    return "text-muted-foreground";
  };

  const getStatusBadge = () => {
    if (isJammed) return { text: "JAMMED", color: "bg-red-500" };
    if (isLocked) return { text: "LOCKED", color: "bg-green-500" };
    if (isUnlocked) return { text: "UNLOCKED", color: "bg-yellow-500" };
    return { text: "UNKNOWN", color: "bg-gray-500" };
  };

  const status = getStatusBadge();

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center gap-1">
          <Badge variant="outline" className={`${status.color} text-white border-none text-xs`}>
            {status.text}
          </Badge>
          {isLocked ? (
            <Lock className="h-4 w-4 text-green-500" />
          ) : (
            <LockOpen className={`h-4 w-4 ${getStatusColor()}`} />
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {isUnavailable ? (
          <div className="text-center py-4 text-muted-foreground">
            <Lock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">Lock unavailable</p>
          </div>
        ) : (
          <>
            {/* Status Display */}
            <div className="text-center space-y-2">
              <div className={`text-2xl font-bold ${getStatusColor()}`}>
                {isJammed ? (
                  <Shield className="h-8 w-8 mx-auto" />
                ) : isLocked ? (
                  <Lock className="h-8 w-8 mx-auto" />
                ) : (
                  <LockOpen className="h-8 w-8 mx-auto" />
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                {isJammed ? "Lock is jammed" : 
                 isLocked ? "Securely locked" : 
                 "Currently unlocked"}
              </div>
            </div>

            {showControls && !isJammed && (
              <>
                {/* Code Input */}
                {(requireCode || showCodeInput) && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Key className="h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="Enter access code"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        className="text-center"
                        maxLength={6}
                      />
                    </div>
                  </div>
                )}

                {/* Lock Controls */}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant={isLocked ? "default" : "outline"}
                    size="lg"
                    className="h-12"
                    onClick={handleLock}
                    disabled={loading || isLocked}
                  >
                    <Lock className="h-5 w-5 mr-2" />
                    Lock
                  </Button>
                  <Button
                    variant={isUnlocked ? "default" : "outline"}
                    size="lg"
                    className="h-12"
                    onClick={handleUnlock}
                    disabled={loading || isUnlocked}
                  >
                    <LockOpen className="h-5 w-5 mr-2" />
                    Unlock
                  </Button>
                </div>

                {showCodeInput && !requireCode && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      setShowCodeInput(false);
                      setCode("");
                    }}
                  >
                    Cancel
                  </Button>
                )}
              </>
            )}

            {/* Status Information */}
            <div className="space-y-2 pt-2 border-t">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Status:</span>
                <span className={`font-medium ${getStatusColor()}`}>
                  {isJammed ? "Jammed" : 
                   isLocked ? "Locked" : 
                   "Unlocked"}
                </span>
              </div>
              
              {batteryLevel && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Battery:</span>
                  <span className={batteryLevel < 20 ? "text-red-500" : "text-foreground"}>
                    {batteryLevel}%
                  </span>
                </div>
              )}

              {entity?.attributes?.last_changed && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Last changed:</span>
                  <span className="text-xs">
                    {new Date(entity.attributes.last_changed).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {isJammed && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <div className="text-sm text-red-800">
                  <strong>Lock Jammed!</strong> The lock mechanism appears to be stuck. 
                  Please check the lock manually and contact support if needed.
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}