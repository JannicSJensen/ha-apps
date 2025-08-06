import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useKV } from '@github/spark/hooks';
import { CheckCircle, XCircle, Clock } from "@phosphor-icons/react";

export function SimpleConnectionTest() {
  const [url, setUrl] = useState("http://homeassistant.local:8123");
  const [token, setToken] = useState("");
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [lastTestResult, setLastTestResult] = useState<string>('');
  
  const [config, setConfig] = useKV('ha-connection-config', { url: '', token: '' });

  // Load existing config on mount
  useEffect(() => {
    if (config.url) {
      setUrl(config.url);
    }
    if (config.token) {
      setToken(config.token);
    }
  }, [config.url, config.token]);

  const testConnection = async () => {
    if (!url || !token) {
      setConnectionStatus('error');
      setLastTestResult('Please enter both URL and token');
      return;
    }

    setConnectionStatus('testing');
    setLastTestResult('Testing connection...');

    try {
      // Simple fetch test to the HA API
      const response = await fetch(`${url}/api/`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        setConnectionStatus('success');
        setLastTestResult(`Connected to Home Assistant v${data.version || 'unknown'}`);
      } else {
        setConnectionStatus('error');
        setLastTestResult(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      setConnectionStatus('error');
      setLastTestResult(error instanceof Error ? error.message : 'Connection failed');
    }
  };

  const handleSave = () => {
    setConfig({ url, token });
    console.log('Saved connection config:', { url, tokenLength: token.length });
    setLastTestResult('Configuration saved');
  };

  const handleLoad = () => {
    setUrl(config.url || "");
    setToken(config.token || "");
    console.log('Loaded connection config:', { url: config.url, tokenLength: config.token?.length || 0 });
    setLastTestResult('Configuration loaded');
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'testing':
        return <Clock className="h-4 w-4 animate-spin" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return null;
    }
  };

  const getStatusBadge = () => {
    switch (connectionStatus) {
      case 'testing':
        return <Badge variant="secondary">Testing...</Badge>;
      case 'success':
        return <Badge variant="default" className="bg-green-100 text-green-800">Connected</Badge>;
      case 'error':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">Ready</Badge>;
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6 p-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">Connection Test</h1>
        <div className="flex items-center justify-center gap-2">
          {getStatusIcon()}
          {getStatusBadge()}
        </div>
      </div>
      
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
          
          <div className="grid grid-cols-3 gap-2">
            <Button 
              onClick={testConnection} 
              disabled={connectionStatus === 'testing' || !url || !token}
              className="col-span-3"
            >
              {connectionStatus === 'testing' ? 'Testing...' : 'Test Connection'}
            </Button>
            
            <Button onClick={handleSave} variant="outline">
              Save
            </Button>
            <Button onClick={handleLoad} variant="outline">
              Load
            </Button>
            <Button 
              onClick={() => {
                setUrl('');
                setToken('');
                setConnectionStatus('idle');
                setLastTestResult('');
              }} 
              variant="outline"
            >
              Clear
            </Button>
          </div>
          
          {lastTestResult && (
            <div className={`p-3 rounded-md text-sm ${
              connectionStatus === 'success' 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : connectionStatus === 'error'
                ? 'bg-red-50 text-red-800 border border-red-200'
                : 'bg-blue-50 text-blue-800 border border-blue-200'
            }`}>
              {lastTestResult}
            </div>
          )}
          
          <div className="space-y-2 text-xs text-gray-500 border-t pt-4">
            <div>Current URL: {url || 'None'}</div>
            <div>Token Length: {token.length}</div>
            <div>Stored URL: {config.url || 'None'}</div>
            <div>Stored Token Length: {config.token?.length || 0}</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}