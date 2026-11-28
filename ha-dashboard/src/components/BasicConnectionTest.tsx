import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useKV } from '@github/spark/hooks';
import { CheckCircle, XCircle, Clock, Warning } from "@phosphor-icons/react";

export function BasicConnectionTest() {
  const [url, setUrl] = useState("http://homeassistant.local:8123");
  const [token, setToken] = useState("");
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [lastTestResult, setLastTestResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  
  const [config, setConfig] = useKV('ha-connection-config', { url: '', token: '' });

  // Load existing config on mount
  useEffect(() => {
    if (config.url && !url.startsWith('http')) {
      setUrl(config.url);
    }
    if (config.token && !token) {
      setToken(config.token);
    }
  }, [config.url, config.token]);

  const testBasicConnection = async () => {
    if (!url || !token) {
      setConnectionStatus('error');
      setLastTestResult('Please enter both URL and token');
      return;
    }

    setConnectionStatus('testing');
    setLastTestResult('Testing connection...');
    setIsLoading(true);

    try {
      // Simple fetch test to the HA API
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      const response = await fetch(`${url}/api/`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        setConnectionStatus('success');
        setLastTestResult(`✅ Connected to Home Assistant v${data.version || 'unknown'}`);
      } else {
        setConnectionStatus('error');
        setLastTestResult(`❌ HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      setConnectionStatus('error');
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          setLastTestResult('❌ Connection timeout (10 seconds)');
        } else {
          setLastTestResult(`❌ ${error.message}`);
        }
      } else {
        setLastTestResult('❌ Connection failed');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = () => {
    try {
      setConfig({ url, token });
      setLastTestResult('⚡ Configuration saved to local storage');
      console.log('Saved connection config:', { url, tokenLength: token.length });
    } catch (error) {
      setLastTestResult('❌ Failed to save configuration');
      console.error('Save error:', error);
    }
  };

  const handleLoad = () => {
    try {
      setUrl(config.url || "http://homeassistant.local:8123");
      setToken(config.token || "");
      setLastTestResult('📁 Configuration loaded from storage');
      console.log('Loaded connection config:', { url: config.url, tokenLength: config.token?.length || 0 });
    } catch (error) {
      setLastTestResult('❌ Failed to load configuration');
      console.error('Load error:', error);
    }
  };

  const handleClear = () => {
    setUrl('http://homeassistant.local:8123');
    setToken('');
    setConnectionStatus('idle');
    setLastTestResult('🧹 Form cleared');
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'testing':
        return <Clock className="h-4 w-4 animate-spin text-blue-600" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Warning className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = () => {
    switch (connectionStatus) {
      case 'testing':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Testing...</Badge>;
      case 'success':
        return <Badge variant="default" className="bg-green-100 text-green-800">Connected</Badge>;
      case 'error':
        return <Badge variant="destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">Ready to Test</Badge>;
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-6 p-6">
      <div className="text-center space-y-3">
        <h1 className="text-2xl font-bold">Basic Connection Test</h1>
        <div className="flex items-center justify-center gap-2">
          {getStatusIcon()}
          {getStatusBadge()}
        </div>
        <p className="text-sm text-muted-foreground">
          Test your Home Assistant connection directly
        </p>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Warning className="h-5 w-5" />
            Home Assistant Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="basic-url">Home Assistant URL</Label>
            <Input 
              id="basic-url"
              placeholder="http://homeassistant.local:8123"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Include http:// or https:// and port number
            </p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="basic-token">Long-Lived Access Token</Label>
            <Input 
              id="basic-token"
              type="password"
              placeholder="Enter your long-lived access token"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className="font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Generate in Home Assistant: Profile → Security → Long-Lived Access Tokens
            </p>
          </div>
          
          <div className="grid grid-cols-1 gap-2">
            <Button 
              onClick={testBasicConnection} 
              disabled={isLoading || !url || !token}
              className="w-full"
              size="lg"
            >
              {isLoading ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Testing Connection...
                </>
              ) : (
                'Test Connection'
              )}
            </Button>
            
            <div className="grid grid-cols-3 gap-2">
              <Button onClick={handleSave} variant="outline" size="sm">
                Save
              </Button>
              <Button onClick={handleLoad} variant="outline" size="sm">
                Load
              </Button>
              <Button onClick={handleClear} variant="outline" size="sm">
                Clear
              </Button>
            </div>
          </div>
          
          {lastTestResult && (
            <div className={`p-3 rounded-md text-sm font-mono ${
              connectionStatus === 'success' 
                ? 'bg-green-50 text-green-800 border border-green-200' 
                : connectionStatus === 'error'
                ? 'bg-red-50 text-red-800 border border-red-200'
                : 'bg-blue-50 text-blue-800 border border-blue-200'
            }`}>
              {lastTestResult}
            </div>
          )}
          
          <div className="space-y-2 text-xs text-muted-foreground border-t pt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="font-semibold">Current Settings:</div>
                <div>URL: {url || 'None'}</div>
                <div>Token: {token.length > 0 ? `${token.length} chars` : 'None'}</div>
              </div>
              <div>
                <div className="font-semibold">Stored Settings:</div>
                <div>URL: {config.url || 'None'}</div>
                <div>Token: {config.token?.length > 0 ? `${config.token.length} chars` : 'None'}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="bg-muted/50 rounded-lg p-4 text-sm">
        <h3 className="font-semibold mb-2">Troubleshooting Tips:</h3>
        <ul className="space-y-1 text-muted-foreground">
          <li>• Ensure Home Assistant is running and accessible</li>
          <li>• Check that the URL includes the correct port (usually 8123)</li>
          <li>• Generate a new Long-Lived Access Token if needed</li>
          <li>• Try using IP address instead of hostname</li>
        </ul>
      </div>
    </div>
  );
}