import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useHAConnection } from "@/lib/ha-service";
import { toast } from "sonner";
import { useKV } from '@github/spark/hooks';

export function ConnectionTest() {
  const [url, setUrl] = useState("http://homeassistant.local:8123");
  const [token, setToken] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { connectionState, updateConnectionConfig } = useHAConnection();
  const [config] = useKV('ha-connection-config', { url: '', token: '' });

  const handleTest = async () => {
    if (!url || !token) {
      toast.error("Please enter both URL and token");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const success = await updateConnectionConfig(url, token);
      
      if (success) {
        toast.success("Successfully connected to Home Assistant!");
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

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Connection Test</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Home Assistant Connection Test</CardTitle>
          <CardDescription>
            Test your Home Assistant connection with URL and access token
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="test-url">Home Assistant URL</Label>
            <Input 
              id="test-url"
              placeholder="http://homeassistant.local:8123"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="test-token">Access Token</Label>
            <Input 
              id="test-token"
              type="password"
              placeholder="Enter your long-lived access token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>
          
          <Button 
            onClick={handleTest}
            disabled={isSubmitting || !url || !token}
            className="w-full"
          >
            {isSubmitting ? "Testing Connection..." : "Test Connection"}
          </Button>
          
          <div className="space-y-2 text-sm">
            <div>
              <strong>Connection Status:</strong> {connectionState.connected ? "Connected" : "Disconnected"}
            </div>
            <div>
              <strong>Reconnecting:</strong> {connectionState.reconnecting ? "Yes" : "No"}
            </div>
            {connectionState.error && (
              <div className="text-red-600">
                <strong>Error:</strong> {connectionState.error}
              </div>
            )}
            {config.url && (
              <div>
                <strong>Stored URL:</strong> {config.url}
              </div>
            )}
            {config.token && (
              <div>
                <strong>Token Length:</strong> {config.token.length} characters
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}