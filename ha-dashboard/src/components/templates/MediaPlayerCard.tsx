import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  SpeakerHigh, 
  SpeakerX,
  ArrowsClockwise,
  MonitorPlay 
} from "@phosphor-icons/react";
import { useHAEntity, callHAService } from "@/lib/ha-service";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface MediaPlayerCardProps {
  name: string;
  entityId?: string;
  showVolumeControl?: boolean;
  showArtwork?: boolean;
}

export function MediaPlayerCard({ 
  name, 
  entityId,
  showVolumeControl = true,
  showArtwork = true 
}: MediaPlayerCardProps) {
  const { entity, loading: entityLoading } = entityId ? useHAEntity(entityId) : { entity: null, loading: false };
  const [state, setState] = useState<string>("idle");
  const [mediaTitle, setMediaTitle] = useState<string>("");
  const [mediaArtist, setMediaArtist] = useState<string>("");
  const [artworkUrl, setArtworkUrl] = useState<string>("");
  const [volume, setVolume] = useState<number>(50);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);

  // Update state from Home Assistant if entity is available
  useEffect(() => {
    if (entity) {
      setState(entity.state);
      
      // Get media info from attributes
      if (entity.attributes) {
        if (entity.attributes.media_title) {
          setMediaTitle(entity.attributes.media_title);
        }
        
        if (entity.attributes.media_artist) {
          setMediaArtist(entity.attributes.media_artist);
        }
        
        if (entity.attributes.entity_picture) {
          setArtworkUrl(entity.attributes.entity_picture);
        }
        
        if (entity.attributes.volume_level !== undefined) {
          setVolume(Math.round(entity.attributes.volume_level * 100));
        }
        
        if (entity.attributes.is_volume_muted !== undefined) {
          setIsMuted(entity.attributes.is_volume_muted);
        }
      }
    } else {
      // Demo mode default values
      setState("idle");
      setMediaTitle("");
      setMediaArtist("");
      setArtworkUrl("");
      setVolume(50);
      setIsMuted(false);
    }
  }, [entity]);

  const handleAction = async (action: 'play' | 'pause' | 'previous_track' | 'next_track') => {
    if (loading || entityLoading) return;
    
    setLoading(true);
    
    try {
      if (entityId) {
        // For play/pause, use media_play_pause to toggle if playing
        const serviceAction = (action === 'play' && state === 'playing') || 
                             (action === 'pause' && state !== 'playing') 
                             ? 'media_play_pause' 
                             : `media_${action}`;
                             
        await callHAService(
          "media_player",
          serviceAction,
          {},
          { entity_id: entityId }
        );
      } else {
        // Demo mode simulation
        await new Promise(resolve => setTimeout(resolve, 300));
        
        if (action === 'play') {
          setState(state === 'playing' ? 'paused' : 'playing');
          setMediaTitle("Demo Song");
          setMediaArtist("Demo Artist");
        } else if (action === 'pause') {
          setState('paused');
        }
      }
    } catch (error) {
      console.error(`Failed to control media player:`, error);
    } finally {
      setLoading(false);
    }
  };

  const handleVolumeChange = async (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    
    // Don't call service if entity doesn't exist
    if (!entityId) return;
    
    try {
      await callHAService(
        "media_player",
        "volume_set",
        { volume_level: newVolume / 100 },
        { entity_id: entityId }
      );
    } catch (error) {
      console.error("Failed to set volume:", error);
    }
  };

  const toggleMute = async () => {
    if (!entityId) {
      setIsMuted(!isMuted);
      return;
    }
    
    try {
      await callHAService(
        "media_player",
        "volume_mute",
        { is_volume_muted: !isMuted },
        { entity_id: entityId }
      );
    } catch (error) {
      console.error("Failed to toggle mute:", error);
    }
  };

  const isActive = state !== "off" && state !== "idle" && state !== "standby";
  const isPlaying = state === "playing";

  return (
    <Card className={`ha-card ${isActive ? 'border-accent/30' : ''}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">
          {name}
          {entityId && <span className="text-xs ml-1 opacity-50">{entityId}</span>}
        </CardTitle>
        <div className="flex items-center gap-2">
          <Badge 
            variant={isActive ? "default" : "outline"} 
            className={isPlaying ? "animate-pulse" : ""}
          >
            {state.charAt(0).toUpperCase() + state.slice(1)}
          </Badge>
          {loading || entityLoading ? (
            <ArrowsClockwise className="h-4 w-4 animate-spin" />
          ) : (
            <MonitorPlay 
              weight={isActive ? "fill" : "regular"}
              className={`h-4 w-4 ${isActive ? 'text-accent' : ''}`}
            />
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col space-y-4">
          {isActive && (
            <>
              {showArtwork && (mediaTitle || mediaArtist) && (
                <div className="flex items-center space-x-3">
                  <Avatar className="h-12 w-12">
                    {artworkUrl ? (
                      <AvatarImage src={artworkUrl} alt={mediaTitle} />
                    ) : null}
                    <AvatarFallback className="bg-muted">
                      <MonitorPlay className="h-6 w-6" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="space-y-1">
                    {mediaTitle && (
                      <p className="text-sm font-medium leading-none line-clamp-1">{mediaTitle}</p>
                    )}
                    {mediaArtist && (
                      <p className="text-xs text-muted-foreground line-clamp-1">{mediaArtist}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="flex justify-center space-x-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleAction('previous_track')}
                  disabled={loading || entityLoading}
                >
                  <SkipBack className="h-4 w-4" />
                </Button>
                
                <Button
                  variant={isPlaying ? "default" : "outline"}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleAction(isPlaying ? 'pause' : 'play')}
                  disabled={loading || entityLoading}
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
                
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => handleAction('next_track')}
                  disabled={loading || entityLoading}
                >
                  <SkipForward className="h-4 w-4" />
                </Button>
              </div>

              {showVolumeControl && (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={toggleMute}
                      disabled={loading || entityLoading}
                    >
                      {isMuted ? (
                        <SpeakerX className="h-4 w-4" />
                      ) : (
                        <SpeakerHigh className="h-4 w-4" />
                      )}
                    </Button>
                    <span className="text-xs font-medium">
                      {isMuted ? "Muted" : `${volume}%`}
                    </span>
                  </div>
                  
                  <Slider
                    disabled={isMuted || loading || entityLoading}
                    value={[volume]}
                    min={0}
                    max={100}
                    step={1}
                    onValueChange={handleVolumeChange}
                    className={isMuted ? "opacity-50" : ""}
                  />
                </div>
              )}
            </>
          )}
          
          {!isActive && (
            <div className="flex flex-col items-center justify-center py-4 space-y-2">
              <MonitorPlay className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Media player is {state}</p>
              {state !== "off" && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleAction('play')}
                  disabled={loading || entityLoading}
                >
                  <Play className="h-4 w-4 mr-1" />
                  Play
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}