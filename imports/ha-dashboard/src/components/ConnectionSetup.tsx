import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHAConnection } from "@/lib/ha-service";
import { useKV } from '@github/spark/hooks';
import { toast } from "sonner";
import { PlugsConnected, Warning } from "@phosphor-icons/react";

export function ConnectionSetup() {
  const { connectionState, updateConnectionConfig, disconnectHA, hasCredentials } = useHAConnection();
  const [url, setUrl] = useState<string>("");
  const [token, setToken] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [forceEditMode, setForceEditMode] = useState<boolean>(false);

  // Load existing credentials if available
  const [config, setConfig] = useKV('ha-connection-config', {
    url: '',
    token: ''
  });

  // Initialize form with existing values
  useEffect(() => {
    if (config.url && !url) {
      setUrl(config.url);
    }
    if (config.token && !token) {
      setToken(config.token);
    }
  }, [config.url, config.token, url, token]);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url || !token) {
      toast.error("Please enter both URL and token");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Normalize URL (remove trailing slash if present)
      const normalizedUrl = url.endsWith("/") ? url.slice(0, -1) : url;
      
      const success = await updateConnectionConfig(normalizedUrl, token);
      
      if (success) {
        toast.success("Successfully connected to Home Assistant");
        setForceEditMode(false);
      } else {
        toast.error("Failed to connect to Home Assistant. Please check your credentials.");
      }
    } catch (error) {
      console.error("Connection error:", error);
      toast.error("Connection error: " + (error instanceof Error ? error.message : "Unknown error"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditConnection = () => {
    setUrl(config.url);
    setToken(config.token);
    setForceEditMode(true);
  };

  if (connectionState.connected && hasCredentials && !forceEditMode) {
    return (
      <Card className="w-full max-w-md mx-auto border-green-200 bg-green-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <PlugsConnected className="h-5 w-5" />
            Connected to Home Assistant
          </CardTitle>
          <CardDescription className="text-green-700">
            Your dashboard is successfully connected
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-green-700">
            Connected to: <span className="font-mono text-xs break-all">{config.url}</span>
          </p>
        </CardContent>
        <CardFooter className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={handleEditConnection}
            className="flex-1"
          >
            Update Connection
          </Button>
          <Button 
            variant="destructive"
            onClick={() => {
              disconnectHA();
              setForceEditMode(false);
              toast.info("Disconnected from Home Assistant");
            }}
            className="flex-1"
          >
            Disconnect
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PlugsConnected className="h-5 w-5" />
          Connect to Home Assistant
        </CardTitle>
        <CardDescription>
          Enter your Home Assistant URL and a long-lived access token
        </CardDescription>
      </CardHeader>
      <CardContent>
        {connectionState.error && (
          <div className="flex items-center gap-2 p-3 mb-4 bg-destructive/10 text-destructive rounded-md text-sm">
            <Warning className="h-4 w-4 flex-shrink-0" />
            <p>{connectionState.error}</p>
          </div>
        )}
        <form onSubmit={handleConnect} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="url">Home Assistant URL</Label>
            <Input 
              id="url" 
              placeholder="http://homeassistant.local:8123"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">
              Include the protocol (http:// or https://) and port if needed
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="token">Access Token</Label>
            <Input 
              id="token"
              type="password"
              placeholder="Enter your long-lived access token" 
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">
              Generate a long-lived access token in Home Assistant under Profile &gt; Long-Lived Access Tokens
            </p>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-between">
        {forceEditMode && (
          <Button 
            variant="ghost" 
            onClick={() => setForceEditMode(false)}
          >
            Cancel
          </Button>
        )}
        <Button 
          type="submit" 
          disabled={isSubmitting || !url || !token}
          onClick={handleConnect}
          className={forceEditMode ? "" : "w-full"}
        >
          {isSubmitting ? "Connecting..." : connectionState.reconnecting ? "Reconnecting..." : forceEditMode ? "Update Connection" : "Connect"}
        </Button>
      </CardFooter>
    </Card>
  );
}