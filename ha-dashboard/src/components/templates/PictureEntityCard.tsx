import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Image, Maximize, Download, Eye } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { useHAEntity, getHAEntityPicture } from "@/lib/ha-service";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PictureEntityCardProps {
  name: string;
  entityId?: string;
  showControls?: boolean;
  aspectRatio?: number; // Default is 16/9 = 1.777...
  imageUrl?: string; // For static images
}

export function PictureEntityCard({ 
  name, 
  entityId,
  showControls = true,
  aspectRatio = 16/9,
  imageUrl
}: PictureEntityCardProps) {
  const { entity, loading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [dialogOpen, setDialogOpen] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  // Get image URL from entity or use provided imageUrl
  const displayImageUrl = imageUrl || (entityId ? getHAEntityPicture(entityId) : "https://via.placeholder.com/640x360?text=Demo+Image");
  const entityState = entity?.state;
  const lastChanged = entity?.attributes?.last_changed;

  const handleImageLoad = () => {
    setImageLoading(false);
    setHasError(false);
  };

  const handleImageError = () => {
    setImageLoading(false);
    setHasError(true);
  };

  const handleDownload = async () => {
    if (displayImageUrl) {
      try {
        const response = await fetch(displayImageUrl);
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${name.replace(/\s+/g, '_')}.jpg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Failed to download image:', error);
      }
    }
  };

  return (
    <>
      <Card className="ha-card">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-medium">
            {name}
            {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
          </CardTitle>
          <div className="flex items-center gap-1">
            {imageLoading && (
              <Badge variant="outline" className="bg-blue-500 text-white border-none text-xs">
                LOADING
              </Badge>
            )}
            {hasError && (
              <Badge variant="outline" className="bg-red-500 text-white border-none text-xs">
                ERROR
              </Badge>
            )}
            <Image className="h-4 w-4 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Image Display */}
          <div 
            className="relative w-full overflow-hidden rounded-md cursor-pointer"
            style={{ aspectRatio: aspectRatio }}
            onClick={() => setDialogOpen(true)}
          >
            {hasError ? (
              <div className="absolute inset-0 flex items-center justify-center bg-muted border-2 border-dashed border-border">
                <div className="text-center space-y-2">
                  <Image className="h-8 w-8 mx-auto text-muted-foreground opacity-50" />
                  <p className="text-sm text-muted-foreground">Image unavailable</p>
                </div>
              </div>
            ) : (
              <>
                {imageLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-muted">
                    <div className="text-center space-y-2">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto" />
                      <p className="text-sm text-muted-foreground">Loading image...</p>
                    </div>
                  </div>
                )}
                
                <img
                  src={displayImageUrl}
                  alt={name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                  onLoad={handleImageLoad}
                  onError={handleImageError}
                />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="flex items-center gap-1"
                  >
                    <Eye className="h-4 w-4" /> View Full Size
                  </Button>
                </div>
              </>
            )}
          </div>

          {/* Entity State Information */}
          {entityState && (
            <div className="space-y-2 pt-2 border-t">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">State:</span>
                <span className="font-medium">{entityState}</span>
              </div>
              
              {lastChanged && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Last updated:</span>
                  <span className="text-xs">
                    {new Date(lastChanged).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Controls */}
          {showControls && (
            <div className="flex justify-between items-center pt-2 border-t">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDialogOpen(true)}
                  disabled={hasError}
                >
                  <Maximize className="h-4 w-4 mr-1" />
                  View
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownload}
                  disabled={hasError || imageLoading}
                >
                  <Download className="h-4 w-4 mr-1" />
                  Save
                </Button>
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setImageLoading(true);
                  setHasError(false);
                  // Force image reload
                  const img = document.querySelector(`img[src="${displayImageUrl}"]`) as HTMLImageElement;
                  if (img) {
                    img.src = displayImageUrl + '?t=' + Date.now();
                  }
                }}
              >
                Refresh
              </Button>
            </div>
          )}

          {/* Image Information */}
          <div className="space-y-2 pt-2 border-t">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Source:</span>
              <span className="font-medium">
                {entityId ? "Home Assistant Entity" : "Static Image"}
              </span>
            </div>
            
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Status:</span>
              <span className={`font-medium ${
                hasError ? 'text-red-600' : 
                imageLoading ? 'text-blue-600' : 
                'text-green-600'
              }`}>
                {hasError ? "Error" : imageLoading ? "Loading" : "Ready"}
              </span>
            </div>
          </div>

          {/* Connection Status */}
          <div className="pt-2">
            <div className="text-xs text-muted-foreground text-center">
              {entityId ? "Connected to Home Assistant" : "Demo mode"}
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Full Size Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{name}</DialogTitle>
          </DialogHeader>
          <div className="w-full overflow-hidden rounded-lg">
            {hasError ? (
              <div className="flex h-64 w-full items-center justify-center rounded-md bg-muted">
                <div className="text-center space-y-2">
                  <Image className="h-12 w-12 mx-auto text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground">Image unavailable</p>
                </div>
              </div>
            ) : (
              <img
                src={displayImageUrl}
                alt={name}
                className="w-full h-auto max-h-[70vh] object-contain"
              />
            )}
          </div>
          <div className="flex justify-between items-center">
            <div className="text-sm text-muted-foreground">
              {entityState && `State: ${entityState}`}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleDownload} disabled={hasError}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}