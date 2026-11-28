import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useKV } from '@github/spark/hooks';
import { CheckCircle, XCircle, Clock, Info, AlertTriangle } from "@phosphor-icons/react";

export function ConnectionDebug() {
  const [mounted, setMounted] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date().toLocaleTimeString());
  const [debugInfo, setDebugInfo] = useState<Record<string, any>>({});
  
  const [config] = useKV('ha-connection-config', { url: '', token: '' });

  useEffect(() => {
    setMounted(true);
    
    // Update timestamp periodically
    const interval = setInterval(() => {
      setLastUpdate(new Date().toLocaleTimeString());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Gather debug information
    setDebugInfo({
      hasStoredUrl: !!config.url,
      hasStoredToken: !!config.token,
      urlLength: config.url?.length || 0,
      tokenLength: config.token?.length || 0,
      storageKeys: Object.keys(localStorage).filter(k => k.includes('ha-') || k.includes('spark')),
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
    });
  }, [config]);

  const handleClearStorage = () => {
    Object.keys(localStorage).forEach(key => {
      if (key.includes('ha-') || key.includes('spark')) {
        localStorage.removeItem(key);
      }
    });
    window.location.reload();
  };

  const getConnectionStatusIcon = () => {
    if (!config.url || !config.token) {
      return <XCircle className="h-4 w-4 text-red-500" />;
    }
    
    try {
      new URL(config.url);
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    } catch {
      return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getConnectionStatusBadge = () => {
    if (!config.url || !config.token) {
      return <Badge variant="destructive">No Config</Badge>;
    }
    
    try {
      new URL(config.url);
      return <Badge variant="default" className="bg-green-100 text-green-800">Config Valid</Badge>;
    } catch {
      return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Invalid URL</Badge>;
    }
  };

  if (!mounted) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 p-6">
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold">Connection Debug</h1>
        <div className="flex items-center justify-center gap-2">
          {getConnectionStatusIcon()}
          {getConnectionStatusBadge()}
        </div>
        <p className="text-sm text-muted-foreground">
          Last updated: {lastUpdate}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="h-5 w-5" />
            Storage Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="font-semibold mb-2">Configuration Status:</div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {debugInfo.hasStoredUrl ? (
                    <CheckCircle className="h-3 w-3 text-green-500" />
                  ) : (
                    <XCircle className="h-3 w-3 text-red-500" />
                  )}
                  URL: {debugInfo.hasStoredUrl ? 'Stored' : 'Missing'}
                </div>
                <div className="flex items-center gap-2">
                  {debugInfo.hasStoredToken ? (
                    <CheckCircle className="h-3 w-3 text-green-500" />
                  ) : (
                    <XCircle className="h-3 w-3 text-red-500" />
                  )}
                  Token: {debugInfo.hasStoredToken ? 'Stored' : 'Missing'}
                </div>
              </div>
            </div>
            
            <div>
              <div className="font-semibold mb-2">Details:</div>
              <div className="space-y-1 text-xs">
                <div>URL Length: {debugInfo.urlLength}</div>
                <div>Token Length: {debugInfo.tokenLength}</div>
                <div>Storage Keys: {debugInfo.storageKeys?.length || 0}</div>
              </div>
            </div>
          </div>

          {config.url && (
            <div className="mt-4 p-3 bg-muted rounded-md">
              <div className="font-semibold text-sm mb-1">Stored URL:</div>
              <div className="font-mono text-xs break-all">{config.url}</div>
            </div>
          )}

          {debugInfo.storageKeys && debugInfo.storageKeys.length > 0 && (
            <div className="mt-4 p-3 bg-muted rounded-md">
              <div className="font-semibold text-sm mb-1">Related Storage Keys:</div>
              <div className="font-mono text-xs space-y-1">
                {debugInfo.storageKeys.map((key, idx) => (
                  <div key={idx}>{key}</div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 mt-4">
            <Button 
              onClick={() => window.location.reload()} 
              variant="outline"
              size="sm"
            >
              Refresh Page
            </Button>
            <Button 
              onClick={handleClearStorage} 
              variant="destructive"
              size="sm"
            >
              Clear All Storage
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            System Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm font-mono">
            <div>Browser: {navigator.userAgent.split(' ')[0]}</div>
            <div>Timestamp: {debugInfo.timestamp}</div>
            <div>Local Storage Available: {typeof Storage !== 'undefined' ? 'Yes' : 'No'}</div>
            <div>React Version: {React.version || 'Unknown'}</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}