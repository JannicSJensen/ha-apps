import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useKV } from '@github/spark/hooks';

export function SimpleConnectionTest() {
  const [url, setUrl] = useState("http://homeassistant.local:8123");
  const [token, setToken] = useState("");
  
  const [config, setConfig] = useKV('ha-connection-config', { url: '', token: '' });

  const handleSave = () => {
    setConfig({ url, token });
    console.log('Saved connection config:', { url, tokenLength: token.length });
  };

  const handleLoad = () => {
    setUrl(config.url || "");
    setToken(config.token || "");
    console.log('Loaded connection config:', { url: config.url, tokenLength: config.token?.length || 0 });
  };

  return (
    <div className="max-w-md mx-auto space-y-6 p-6">
      <h1 className="text-2xl font-bold text-center">Simple Connection Test</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Home Assistant Connection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="simple-url">Home Assistant URL</Label>
            <Input 
              id="simple-url"
              placeholder="http://homeassistant.local:8123"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="simple-token">Access Token</Label>
            <Input 
              id="simple-token"
              type="password"
              placeholder="Enter your long-lived access token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </div>
          
          <div className="flex gap-2">
            <Button onClick={handleSave} className="flex-1">
              Save Settings
            </Button>
            <Button onClick={handleLoad} variant="outline" className="flex-1">
              Load Settings
            </Button>
          </div>
          
          <div className="space-y-2 text-sm text-gray-600">
            <div>Current URL: {url}</div>
            <div>Token Length: {token.length}</div>
            <div>Stored URL: {config.url || 'None'}</div>
            <div>Stored Token Length: {config.token?.length || 0}</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}