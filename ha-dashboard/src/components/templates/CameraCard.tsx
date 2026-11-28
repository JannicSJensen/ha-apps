import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Video, MagnifyingGlassPlus, Camera, ArrowsClockwise } from "@phosphor-icons/react";
import { useHAEntity, getHAEntityPicture } from "@/lib/ha-service";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

interface CameraCardProps {
  name: string;
  entityId?: string;
  showControls?: boolean;
  aspectRatio?: number; // Default is 16/9 = 1.777...
}

export function CameraCard({ 
  name, 
  entityId, 
  showControls = true, 
  aspectRatio = 16/9 
}: CameraCardProps) {
  const { entity, loading: entityLoading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const timeoutRef = useRef<number | null>(null);

  // Get camera feed URL
  useEffect(() => {
    if (!entityId) {
      // Demo mode - just use a placeholder
      setImageUrl('https://via.placeholder.com/640x360?text=Camera+Feed+Demo');
      setImageLoading(false);
      return;
    }
    
    const fetchImage = async () => {
      setImageLoading(true);
      try {
        // Use timestamp to prevent caching
        const url = await getHAEntityPicture(entityId, new Date().getTime().toString());
        if (url) {
          setImageUrl(url);
        }
      } catch (error) {
        console.error("Failed to load camera image:", error);
        setImageUrl(null);
      } finally {
        setImageLoading(false);
      }
    };
    
    fetchImage();
    
    // Auto refresh camera feed every 10 seconds
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = window.setTimeout(() => {
      setRefreshKey(prev => prev + 1);
    }, 10000) as unknown as number;
    
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [entityId, refreshKey]);

  // Handle manual refresh
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <>
      <Card className="ha-card">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-medium">
            {name}
            {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
          </CardTitle>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8 rounded-full"
            onClick={handleRefresh}
            disabled={imageLoading || entityLoading}
          >
            {imageLoading || entityLoading ? (
              <ArrowsClockwise className="h-4 w-4 animate-spin" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
          </Button>
        </CardHeader>
        <CardContent>
          <AspectRatio ratio={aspectRatio}>
            {imageLoading ? (
              <Skeleton className="w-full h-full" />
            ) : imageUrl ? (
              <div className="relative h-full w-full overflow-hidden rounded-md">
                <img
                  src={imageUrl}
                  alt={name}
                  className="h-full w-full object-cover"
                />
                
                {showControls && (
                  <div className="absolute inset-0 bg-black/20 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="flex items-center gap-1"
                      onClick={() => setDialogOpen(true)}
                    >
                      <MagnifyingGlassPlus className="h-4 w-4" /> View
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-md bg-muted">
                <Video className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground ml-2">Feed unavailable</p>
              </div>
            )}
          </AspectRatio>
        </CardContent>
      </Card>
      
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{name} Camera Feed</DialogTitle>
            <DialogDescription>Live feed from {name}</DialogDescription>
          </DialogHeader>
          <div className="w-full overflow-hidden rounded-lg">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={name}
                className="w-full h-auto"
              />
            ) : (
              <div className="flex h-64 w-full items-center justify-center rounded-md bg-muted">
                <Video className="h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground ml-2">Feed unavailable</p>
              </div>
            )}
          </div>
          <div className="flex justify-end">
            <Button onClick={handleRefresh}>
              <ArrowsClockwise className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}