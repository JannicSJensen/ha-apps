import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Monitor, Maximize, Minimize, X } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

interface IframeCardProps {
  name: string;
  url: string;
  showControls?: boolean;
  aspectRatio?: number; // Default is 16/9 = 1.777...
  allowFullscreen?: boolean;
  sandbox?: string;
}

export function IframeCard({ 
  name, 
  url,
  showControls = true,
  aspectRatio = 16/9,
  allowFullscreen = true,
  sandbox = "allow-scripts allow-same-origin allow-forms"
}: IframeCardProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const handleLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setHasError(true);
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const refreshIframe = () => {
    setIsLoading(true);
    setHasError(false);
    // Force iframe to reload by updating its key
    const iframe = document.querySelector(`iframe[src="${url}"]`) as HTMLIFrameElement;
    if (iframe) {
      iframe.src = iframe.src;
    }
  };

  if (isFullscreen) {
    return (
      <div className="fixed inset-0 z-50 bg-background">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold">{name}</h2>
          <Button
            variant="outline"
            size="sm"
            onClick={toggleFullscreen}
          >
            <Minimize className="h-4 w-4 mr-2" />
            Exit Fullscreen
          </Button>
        </div>
        <div className="h-[calc(100vh-80px)]">
          {hasError ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center space-y-4">
                <Monitor className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
                <div>
                  <p className="text-lg font-semibold">Failed to load content</p>
                  <p className="text-sm text-muted-foreground">Unable to display the requested page</p>
                  <Button variant="outline" className="mt-4" onClick={refreshIframe}>
                    Try Again
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <iframe
              src={url}
              className="w-full h-full border-0"
              sandbox={sandbox}
              onLoad={handleLoad}
              onError={handleError}
              title={name}
            />
          )}
        </div>
      </div>
    );
  }

  return (
    <Card className="ha-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          <span className="text-xs ml-1 opacity-50">{new URL(url).hostname}</span>
        </CardTitle>
        <div className="flex items-center gap-1">
          {isLoading && (
            <Badge variant="outline" className="bg-blue-500 text-white border-none text-xs">
              LOADING
            </Badge>
          )}
          {hasError && (
            <Badge variant="outline" className="bg-red-500 text-white border-none text-xs">
              ERROR
            </Badge>
          )}
          <Monitor className="h-4 w-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Iframe Container */}
        <div 
          className="relative w-full overflow-hidden rounded-md"
          style={{ aspectRatio: aspectRatio }}
        >
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <div className="text-center space-y-2">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto" />
                <p className="text-sm text-muted-foreground">Loading content...</p>
              </div>
            </div>
          )}
          
          {hasError ? (
            <div className="absolute inset-0 flex items-center justify-center bg-muted">
              <div className="text-center space-y-4">
                <X className="h-8 w-8 mx-auto text-red-500" />
                <div>
                  <p className="font-semibold text-red-600">Failed to load</p>
                  <p className="text-sm text-muted-foreground">Unable to display content</p>
                </div>
              </div>
            </div>
          ) : (
            <iframe
              src={url}
              className="w-full h-full border-0"
              sandbox={sandbox}
              onLoad={handleLoad}
              onError={handleError}
              title={name}
            />
          )}
        </div>

        {/* Controls */}
        {showControls && (
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={refreshIframe}
                disabled={isLoading}
              >
                <Monitor className="h-4 w-4 mr-1" />
                Refresh
              </Button>
              
              {allowFullscreen && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleFullscreen}
                >
                  <Maximize className="h-4 w-4 mr-1" />
                  Fullscreen
                </Button>
              )}
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open(url, '_blank')}
            >
              Open in New Tab
            </Button>
          </div>
        )}

        {/* URL Information */}
        <div className="space-y-2 pt-2 border-t">
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Source:</span>
            <span className="font-mono text-xs truncate max-w-48" title={url}>
              {url}
            </span>
          </div>
          
          <div className="flex justify-between items-center text-sm">
            <span className="text-muted-foreground">Status:</span>
            <span className={`font-medium ${
              hasError ? 'text-red-600' : 
              isLoading ? 'text-blue-600' : 
              'text-green-600'
            }`}>
              {hasError ? "Error" : isLoading ? "Loading" : "Ready"}
            </span>
          </div>
        </div>

        {/* Security Notice */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div className="text-sm text-yellow-800">
            <strong>Security Notice:</strong> This content is loaded from an external source. 
            Only trusted websites should be embedded.
          </div>
        </div>

        {/* Connection Status */}
        <div className="pt-2">
          <div className="text-xs text-muted-foreground text-center">
            External content via iframe
          </div>
        </div>
      </CardContent>
    </Card>
  );
}