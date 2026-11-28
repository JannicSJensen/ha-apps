import { useState, useEffect } from "react";
import { useHAEntities, callHAService } from "@/lib/ha-service";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LightbulbFilament, Lightbulb, CaretDown, Thermometer, LockKey, Power, SpeakerHigh, VideoCamera, ShieldCheck, Fan, Plug, Gauge, WindowHorizontal, Wind } from "@phosphor-icons/react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible";
import { Slider } from "@/components/ui/slider";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface RoomGroupCardProps {
  title: string;
  areaId: string;
  entityIds: string[];
  initialExpanded?: boolean;
}

export function RoomGroupCard({ title, areaId, entityIds, initialExpanded = false }: RoomGroupCardProps) {
  const { entities } = useHAEntities();
  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});
  const [brightnessValue, setBrightnessValue] = useState<number>(100);
  const [activeTab, setActiveTab] = useState<'lights' | 'climate' | 'switches' | 'fans' | 'covers' | 'media' | 'sensors' | 'security'>('lights');

  // Filter entities by type (domain)
  const lights = entityIds.filter(id => id.startsWith('light.'));
  const switches = entityIds.filter(id => id.startsWith('switch.'));
  const climateDevices = entityIds.filter(id => id.startsWith('climate.'));
  const locks = entityIds.filter(id => id.startsWith('lock.'));
  const fans = entityIds.filter(id => id.startsWith('fan.'));
  const covers = entityIds.filter(id => id.startsWith('cover.'));
  const mediaPlayers = entityIds.filter(id => id.startsWith('media_player.'));
  const cameras = entityIds.filter(id => id.startsWith('camera.'));
  const sensors = entityIds.filter(id => id.startsWith('sensor.') || id.startsWith('binary_sensor.'));
  const alarms = entityIds.filter(id => id.startsWith('alarm_control_panel.'));
  
  // Check if any lights are on
  const anyLightOn = entities && lights.some(lightId => 
    entities[lightId] && entities[lightId].state === 'on'
  );

  // Count of entities by type
  const entityCounts = {
    lights: lights.length,
    switches: switches.length,
    climate: climateDevices.length,
    locks: locks.length,
    fans: fans.length,
    covers: covers.length,
    media: mediaPlayers.length,
    cameras: cameras.length,
    sensors: sensors.length,
    security: alarms.length
  };

  // Calculate total controllable devices
  const totalControllable = entityCounts.lights + entityCounts.switches + entityCounts.fans + entityCounts.covers;
  
  // Determine first available tab
  const getFirstAvailableTab = () => {
    if (entityCounts.lights > 0) return 'lights';
    if (entityCounts.climate > 0) return 'climate';
    if (entityCounts.switches > 0) return 'switches';
    if (entityCounts.fans > 0) return 'fans';
    if (entityCounts.covers > 0) return 'covers';
    if (entityCounts.media > 0) return 'media';
    if (entityCounts.sensors > 0) return 'sensors';
    if (entityCounts.security > 0) return 'security';
    return 'lights';
  };

  // Initialize active tab to first available tab
  useEffect(() => {
    setActiveTab(getFirstAvailableTab());
  }, [entityIds]);

  // Toggle all lights in the room
  const toggleAllLights = async () => {
    if (!entities || lights.length === 0) return;
    
    setIsLoading(prev => ({ ...prev, allLights: true }));
    
    try {
      const service = anyLightOn ? "turn_off" : "turn_on";
      
      await callHAService("light", service, {}, {
        area_id: areaId
      });
      
      toast.success(`${anyLightOn ? 'Turned off' : 'Turned on'} all lights in ${title}`);
    } catch (error) {
      toast.error(`Failed to toggle lights: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(prev => ({ ...prev, allLights: false }));
    }
  };

  // Toggle a generic device (switch, fan, cover, etc.)
  const toggleDevice = async (entityId: string) => {
    if (!entities) return;
    
    setIsLoading(prev => ({ ...prev, [entityId]: true }));
    
    try {
      const entity = entities[entityId];
      const domain = entityId.split('.')[0];
      let service = "";
      let serviceData = {};
      
      // Determine the appropriate service based on domain and current state
      switch (domain) {
        case 'light':
        case 'switch':
        case 'fan':
          service = entity.state === 'on' ? 'turn_off' : 'turn_on';
          // If turning on, set default speed if not already set
          if (entity.state === 'off') {
            serviceData = { percentage: 50 }; // Default to 50% speed
          }
          break;
        case 'cover':
          // For covers, check current state and position
          if (entity.state === 'open' || entity.state === 'opening') {
            service = 'close_cover';
          } else if (entity.state === 'closed' || entity.state === 'closing') {
            service = 'open_cover';
          } else {
            // If state is unknown, try to open
            service = 'open_cover';
          }
          break;
        case 'lock':
          service = entity.state === 'locked' ? 'unlock' : 'lock';
          break;
        case 'media_player':
          service = entity.state === 'playing' ? 'media_pause' : 'media_play';
          break;
        case 'climate':
          // For climate, just toggle between off and auto modes
          const currentMode = entity.attributes.hvac_mode;
          if (currentMode === 'off') {
            service = 'set_hvac_mode';
            serviceData = { hvac_mode: 'auto' };
          } else {
            service = 'turn_off';
          }
          break;
        default:
          service = entity.state === 'on' ? 'turn_off' : 'turn_on';
      }
      
      await callHAService(domain, service, serviceData, {
        entity_id: entityId
      });
    } catch (error) {
      toast.error(`Failed to toggle device: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(prev => ({ ...prev, [entityId]: false }));
    }
  };

  // Toggle a specific light
  const toggleLight = async (entityId: string) => {
    return toggleDevice(entityId);
  };

  // Set brightness for all lights in room
  const setBrightness = async () => {
    if (lights.length === 0) return;
    
    setIsLoading(prev => ({ ...prev, brightness: true }));
    
    try {
      await callHAService("light", "turn_on", {
        brightness_pct: brightnessValue
      }, {
        area_id: areaId
      });
      
      toast.success(`Set brightness to ${brightnessValue}% for all lights in ${title}`);
    } catch (error) {
      toast.error(`Failed to set brightness: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(prev => ({ ...prev, brightness: false }));
    }
  };

  return (
    <Card className="h-full">
      <Collapsible open={isExpanded} onOpenChange={setIsExpanded}>
        <CardHeader className="pb-2">
          <div className="flex justify-between items-center">
            <CardTitle className="text-lg font-medium">{title}</CardTitle>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className="w-9 p-0">
                <CaretDown className={`h-4 w-4 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
              </Button>
            </CollapsibleTrigger>
          </div>
          <div className="flex flex-wrap gap-1 mt-1">
            {entityCounts.lights > 0 && <Badge variant="secondary" className="text-xs">{entityCounts.lights} lights</Badge>}
            {entityCounts.switches > 0 && <Badge variant="secondary" className="text-xs">{entityCounts.switches} switches</Badge>}
            {entityCounts.climate > 0 && <Badge variant="secondary" className="text-xs">{entityCounts.climate} climate</Badge>}
            {entityCounts.locks > 0 && <Badge variant="secondary" className="text-xs">{entityCounts.locks} locks</Badge>}
            {entityCounts.fans > 0 && <Badge variant="secondary" className="text-xs">{entityCounts.fans} fans</Badge>}
            {entityCounts.covers > 0 && <Badge variant="secondary" className="text-xs">{entityCounts.covers} covers</Badge>}
            {entityCounts.media > 0 && <Badge variant="secondary" className="text-xs">{entityCounts.media} media</Badge>}
            {entityCounts.cameras > 0 && <Badge variant="secondary" className="text-xs">{entityCounts.cameras} cameras</Badge>}
            {entityCounts.sensors > 0 && <Badge variant="secondary" className="text-xs">{entityCounts.sensors} sensors</Badge>}
            {entityCounts.security > 0 && <Badge variant="secondary" className="text-xs">{entityCounts.security} security</Badge>}
          </div>
        </CardHeader>
        
        <CardContent className="pt-1 pb-3">
          <div className="flex gap-2">
            <Button 
              className="flex-1"
              variant={anyLightOn ? "default" : "outline"}
              onClick={toggleAllLights}
              disabled={isLoading.allLights || totalControllable === 0}
            >
              {anyLightOn ? (
                <LightbulbFilament className="mr-2 h-4 w-4" />
              ) : (
                <Lightbulb className="mr-2 h-4 w-4" />
              )}
              {lights.length > 0 ? (anyLightOn ? 'Lights On' : 'Lights Off') : 'No Lights'}
            </Button>
            
            {totalControllable > lights.length && (
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setIsExpanded(!isExpanded)}
              >
                <Power className="mr-2 h-4 w-4" />
                {totalControllable - lights.length} More
              </Button>
            )}
          </div>
          
          <CollapsibleContent>
            {totalControllable > 0 && (
              <div className="mt-4 space-y-4">
                {/* Tab navigation */}
                {Object.values(entityCounts).filter(count => count > 0).length > 1 && (
                  <div className="flex border-b">
                    {entityCounts.lights > 0 && (
                      <button
                        className={`px-3 py-2 flex items-center gap-1 text-sm ${activeTab === 'lights' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
                        onClick={() => setActiveTab('lights')}
                      >
                        <LightbulbFilament className="h-4 w-4" /> 
                        Lights
                      </button>
                    )}
                    {entityCounts.climate > 0 && (
                      <button
                        className={`px-3 py-2 flex items-center gap-1 text-sm ${activeTab === 'climate' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
                        onClick={() => setActiveTab('climate')}
                      >
                        <Thermometer className="h-4 w-4" /> 
                        Climate
                      </button>
                    )}
                    {entityCounts.switches > 0 && (
                      <button
                        className={`px-3 py-2 flex items-center gap-1 text-sm ${activeTab === 'switches' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
                        onClick={() => setActiveTab('switches')}
                      >
                        <Power className="h-4 w-4" /> 
                        Switches
                      </button>
                    )}
                    {entityCounts.fans > 0 && (
                      <button
                        className={`px-3 py-2 flex items-center gap-1 text-sm ${activeTab === 'fans' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
                        onClick={() => setActiveTab('fans')}
                      >
                        <Fan className="h-4 w-4" /> 
                        Fans
                      </button>
                    )}
                    {entityCounts.covers > 0 && (
                      <button
                        className={`px-3 py-2 flex items-center gap-1 text-sm ${activeTab === 'covers' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
                        onClick={() => setActiveTab('covers')}
                      >
                        <WindowHorizontal className="h-4 w-4" /> 
                        Covers
                      </button>
                    )}
                    {entityCounts.media > 0 && (
                      <button
                        className={`px-3 py-2 flex items-center gap-1 text-sm ${activeTab === 'media' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
                        onClick={() => setActiveTab('media')}
                      >
                        <SpeakerHigh className="h-4 w-4" /> 
                        Media
                      </button>
                    )}
                    {entityCounts.sensors > 0 && (
                      <button
                        className={`px-3 py-2 flex items-center gap-1 text-sm ${activeTab === 'sensors' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
                        onClick={() => setActiveTab('sensors')}
                      >
                        <Gauge className="h-4 w-4" /> 
                        Sensors
                      </button>
                    )}
                    {entityCounts.security > 0 && (
                      <button
                        className={`px-3 py-2 flex items-center gap-1 text-sm ${activeTab === 'security' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
                        onClick={() => setActiveTab('security')}
                      >
                        <ShieldCheck className="h-4 w-4" /> 
                        Security
                      </button>
                    )}
                  </div>
                )}
                
                {/* Lights Tab */}
                {activeTab === 'lights' && lights.length > 0 && (
                  <>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Brightness</label>
                      <div className="flex items-center gap-4">
                        <Slider
                          value={[brightnessValue]} 
                          onValueChange={(values) => setBrightnessValue(values[0])}
                          min={1}
                          max={100}
                          step={1}
                          className="flex-1"
                        />
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={setBrightness}
                          disabled={isLoading.brightness}
                        >
                          Set
                        </Button>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium mb-2">Light Devices</h4>
                      <ScrollArea className="h-[150px]">
                        <div className="space-y-1">
                          {lights.map((entityId) => {
                            if (!entities) return null;
                            const entity = entities[entityId];
                            if (!entity) return null;
                            
                            const isOn = entity.state === 'on';
                            const name = entity.attributes.friendly_name || entityId;
                            
                            return (
                              <div key={entityId} className="flex justify-between items-center py-1">
                                <span className="text-sm truncate max-w-[200px]">{name}</span>
                                <Button
                                  size="sm"
                                  variant={isOn ? "default" : "outline"}
                                  className="w-16"
                                  onClick={() => toggleLight(entityId)}
                                  disabled={isLoading[entityId]}
                                >
                                  {isOn ? 'On' : 'Off'}
                                </Button>
                              </div>
                            );
                          })}
                        </div>
                      </ScrollArea>
                    </div>
                  </>
                )}
                
                {/* Climate Tab */}
                {activeTab === 'climate' && climateDevices.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Climate Devices</h4>
                    <ScrollArea className="h-[150px]">
                      <div className="space-y-1">
                        {climateDevices.map((entityId) => {
                          if (!entities) return null;
                          const entity = entities[entityId];
                          if (!entity) return null;
                          
                          const name = entity.attributes.friendly_name || entityId;
                          const currentTemp = entity.attributes.current_temperature;
                          const targetTemp = entity.attributes.temperature;
                          
                          return (
                            <div key={entityId} className="flex justify-between items-center py-1">
                              <div>
                                <span className="text-sm truncate max-w-[200px]">{name}</span>
                                {currentTemp && (
                                  <div className="text-xs text-muted-foreground">
                                    {currentTemp}° → {targetTemp}°
                                  </div>
                                )}
                              </div>
                              <Button
                                size="sm"
                                variant={entity.state !== 'off' ? "default" : "outline"}
                                className="w-20"
                                onClick={() => toggleDevice(entityId)}
                                disabled={isLoading[entityId]}
                              >
                                {entity.state !== 'off' ? 'On' : 'Off'}
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </div>
                )}
                
                {/* Switches Tab */}
                {activeTab === 'switches' && switches.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Switch Devices</h4>
                    <ScrollArea className="h-[150px]">
                      <div className="space-y-1">
                        {switches.map((entityId) => {
                          if (!entities) return null;
                          const entity = entities[entityId];
                          if (!entity) return null;
                          
                          const isOn = entity.state === 'on';
                          const name = entity.attributes.friendly_name || entityId;
                          
                          return (
                            <div key={entityId} className="flex justify-between items-center py-1">
                              <span className="text-sm truncate max-w-[200px]">{name}</span>
                              <Button
                                size="sm"
                                variant={isOn ? "default" : "outline"}
                                className="w-16"
                                onClick={() => toggleDevice(entityId)}
                                disabled={isLoading[entityId]}
                              >
                                {isOn ? 'On' : 'Off'}
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </div>
                )}

                {/* Fans Tab */}
                {activeTab === 'fans' && fans.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Fan Devices</h4>
                    <ScrollArea className="h-[150px]">
                      <div className="space-y-1">
                        {fans.map((entityId) => {
                          if (!entities) return null;
                          const entity = entities[entityId];
                          if (!entity) return null;
                          
                          const isOn = entity.state === 'on';
                          const name = entity.attributes.friendly_name || entityId;
                          const speed = entity.attributes.percentage || entity.attributes.speed;
                          
                          return (
                            <div key={entityId} className="flex justify-between items-center py-1">
                              <div className="flex-1">
                                <span className="text-sm truncate max-w-[200px]">{name}</span>
                                {speed && isOn && (
                                  <div className="text-xs text-muted-foreground">
                                    Speed: {speed}%
                                  </div>
                                )}
                              </div>
                              <Button
                                size="sm"
                                variant={isOn ? "default" : "outline"}
                                className="w-16"
                                onClick={() => toggleDevice(entityId)}
                                disabled={isLoading[entityId]}
                              >
                                {isOn ? 'On' : 'Off'}
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </div>
                )}

                {/* Covers Tab */}
                {activeTab === 'covers' && covers.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Cover Devices</h4>
                    <ScrollArea className="h-[150px]">
                      <div className="space-y-1">
                        {covers.map((entityId) => {
                          if (!entities) return null;
                          const entity = entities[entityId];
                          if (!entity) return null;
                          
                          const name = entity.attributes.friendly_name || entityId;
                          const state = entity.state;
                          const position = entity.attributes.current_position;
                          const isOpen = state === 'open';
                          const isOpening = state === 'opening';
                          const isClosing = state === 'closing';
                          
                          return (
                            <div key={entityId} className="flex justify-between items-center py-1">
                              <div className="flex-1">
                                <span className="text-sm truncate max-w-[200px]">{name}</span>
                                {position !== undefined && (
                                  <div className="text-xs text-muted-foreground">
                                    Position: {position}%
                                  </div>
                                )}
                              </div>
                              <Button
                                size="sm"
                                variant={isOpen ? "default" : "outline"}
                                className="w-20"
                                onClick={() => toggleDevice(entityId)}
                                disabled={isLoading[entityId] || isOpening || isClosing}
                              >
                                {isOpening ? 'Opening' : isClosing ? 'Closing' : isOpen ? 'Open' : 'Closed'}
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </div>
                )}

                {/* Media Tab */}
                {activeTab === 'media' && mediaPlayers.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Media Players</h4>
                    <ScrollArea className="h-[150px]">
                      <div className="space-y-1">
                        {mediaPlayers.map((entityId) => {
                          if (!entities) return null;
                          const entity = entities[entityId];
                          if (!entity) return null;
                          
                          const name = entity.attributes.friendly_name || entityId;
                          const state = entity.state;
                          const isPlaying = state === 'playing';
                          const media = entity.attributes.media_title || entity.attributes.media_artist;
                          
                          return (
                            <div key={entityId} className="flex justify-between items-center py-1">
                              <div className="flex-1">
                                <span className="text-sm truncate max-w-[200px]">{name}</span>
                                {media && (
                                  <div className="text-xs text-muted-foreground truncate">
                                    {media}
                                  </div>
                                )}
                              </div>
                              <Button
                                size="sm"
                                variant={isPlaying ? "default" : "outline"}
                                className="w-20"
                                onClick={() => toggleDevice(entityId)}
                                disabled={isLoading[entityId]}
                              >
                                {isPlaying ? 'Playing' : 'Paused'}
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </div>
                )}

                {/* Sensors Tab */}
                {activeTab === 'sensors' && sensors.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Sensors</h4>
                    <ScrollArea className="h-[150px]">
                      <div className="space-y-1">
                        {sensors.map((entityId) => {
                          if (!entities) return null;
                          const entity = entities[entityId];
                          if (!entity) return null;
                          
                          const name = entity.attributes.friendly_name || entityId;
                          const state = entity.state;
                          const unit = entity.attributes.unit_of_measurement;
                          const deviceClass = entity.attributes.device_class;
                          
                          // Get appropriate icon based on device class
                          const getIcon = () => {
                            switch (deviceClass) {
                              case 'temperature':
                                return <Thermometer className="h-4 w-4" />;
                              case 'humidity':
                                return <Wind className="h-4 w-4" />;
                              case 'motion':
                              case 'occupancy':
                                return <Power className="h-4 w-4" />;
                              case 'door':
                              case 'window':
                              case 'opening':
                                return <WindowHorizontal className="h-4 w-4" />;
                              case 'light':
                              case 'illuminance':
                                return <Lightbulb className="h-4 w-4" />;
                              default:
                                return <Gauge className="h-4 w-4" />;
                            }
                          };
                          
                          // Format state for better display
                          const formatState = () => {
                            if (entityId.startsWith('binary_sensor.')) {
                              return state === 'on' ? 'Active' : 'Inactive';
                            }
                            return state;
                          };
                          
                          return (
                            <div key={entityId} className="flex justify-between items-center py-1">
                              <div className="flex items-center gap-2">
                                {getIcon()}
                                <span className="text-sm truncate max-w-[200px]">{name}</span>
                              </div>
                              <div className="text-sm text-muted-foreground text-right">
                                {formatState()}{unit && ` ${unit}`}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </div>
                )}

                {/* Security Tab */}
                {activeTab === 'security' && (alarms.length > 0 || cameras.length > 0 || locks.length > 0) && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Security Devices</h4>
                    <ScrollArea className="h-[150px]">
                      <div className="space-y-1">
                        {alarms.map((entityId) => {
                          if (!entities) return null;
                          const entity = entities[entityId];
                          if (!entity) return null;
                          
                          const name = entity.attributes.friendly_name || entityId;
                          const state = entity.state;
                          
                          return (
                            <div key={entityId} className="flex justify-between items-center py-1">
                              <span className="text-sm truncate max-w-[200px]">{name}</span>
                              <Badge variant={state === 'armed_home' || state === 'armed_away' ? "destructive" : "secondary"}>
                                {state}
                              </Badge>
                            </div>
                          );
                        })}
                        {cameras.map((entityId) => {
                          if (!entities) return null;
                          const entity = entities[entityId];
                          if (!entity) return null;
                          
                          const name = entity.attributes.friendly_name || entityId;
                          const state = entity.state;
                          
                          return (
                            <div key={entityId} className="flex justify-between items-center py-1">
                              <div className="flex items-center gap-2">
                                <VideoCamera className="h-4 w-4" />
                                <span className="text-sm truncate max-w-[200px]">{name}</span>
                              </div>
                              <Badge variant={state === 'recording' ? "default" : "secondary"}>
                                {state}
                              </Badge>
                            </div>
                          );
                        })}
                        {locks.map((entityId) => {
                          if (!entities) return null;
                          const entity = entities[entityId];
                          if (!entity) return null;
                          
                          const name = entity.attributes.friendly_name || entityId;
                          const state = entity.state;
                          const isLocked = state === 'locked';
                          
                          return (
                            <div key={entityId} className="flex justify-between items-center py-1">
                              <div className="flex items-center gap-2">
                                <LockKey className="h-4 w-4" />
                                <span className="text-sm truncate max-w-[200px]">{name}</span>
                              </div>
                              <Button
                                size="sm"
                                variant={isLocked ? "default" : "outline"}
                                className="w-20"
                                onClick={() => toggleDevice(entityId)}
                                disabled={isLoading[entityId]}
                              >
                                {isLocked ? 'Locked' : 'Unlocked'}
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    </ScrollArea>
                  </div>
                )}
              </div>
            )}
          </CollapsibleContent>
        </CardContent>
      </Collapsible>
    </Card>
  );
}