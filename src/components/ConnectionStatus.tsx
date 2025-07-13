import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useHAConnection, useHAConfig } from "@/lib/ha-service";
import { PlugsConnected, PlugsSlash, Gear } from "@phosphor-icons/react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ConnectionSetup } from "./ConnectionSetup";
import { useState } from "react";

export function ConnectionStatus() {
  const { connectionState } = useHAConnection();
  const { config } = useHAConfig();
  const [dialogOpen, setDialogOpen] = useState(false);
  
  return (
    <div className="flex items-center gap-2">
      {connectionState.connected ? (
        <>
          <Badge variant="outline" className="bg-green-500/10 text-green-600 hover:bg-green-500/20 border-green-500/20 flex items-center gap-1.5 pl-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500"></span>
            <span className="flex items-center gap-1">
              <PlugsConnected className="h-3 w-3" /> 
              Connected
              {config && <span className="text-xs opacity-80">v{config.version}</span>}
            </span>
          </Badge>
          
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Gear className="h-3.5 w-3.5" />
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Home Assistant Connection</DialogTitle>
              </DialogHeader>
              <ConnectionSetup />
            </DialogContent>
          </Dialog>
        </>
      ) : (
        <Badge variant={connectionState.reconnecting ? "outline" : "destructive"} 
          className={connectionState.reconnecting ? "animate-pulse" : ""}
        >
          <PlugsSlash className="h-3 w-3 mr-1" /> 
          {connectionState.reconnecting ? "Connecting..." : "Disconnected"}
        </Badge>
      )}
    </div>
  );
}