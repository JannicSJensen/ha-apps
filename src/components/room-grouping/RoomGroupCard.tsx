import { useState } from "react";
import { useHAEntities, callHAService } from "@/lib/ha-service";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LightbulbFilament, Lightbulb, CaretDown, Thermometer, LockKey, Power } from "@phosphor-icons/react";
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
  const [activeTab, setActiveTab] = useState<'lights' | 'climate' | 'switches'>('lights');

  // Filter entities by type (domain)
  const lights = entityIds.filter(id => id.startsWith('light.'));
  const switches = entityIds.filter(id => id.startsWith('switch.'));
  const climateDevices = entityIds.filter(id => id.startsWith('climate.'));
  const locks = entityIds.filter(id => id.startsWith('lock.'));
  
  // Check if any lights are on
  const anyLightOn = entities && lights.some(lightId => 
    entities[lightId] && entities[lightId].state === 'on'
  );

  // Count of entities by type
  const entityCounts = {
    lights: lights.length,
    switches: switches.length,
    climate: climateDevices.length,
    locks: locks.length
  };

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

  // Toggle a specific light
  const toggleLight = async (entityId: string) => {
    if (!entities) return;
    
    setIsLoading(prev => ({ ...prev, [entityId]: true }));
    
    try {
      const isOn = entities[entityId]?.state === 'on';
      const service = isOn ? "turn_off" : "turn_on";
      const domain = entityId.split('.')[0];
      
      await callHAService(domain, service, {}, {
        entity_id: entityId
      });
    } catch (error) {
      toast.error(`Failed to toggle device: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsLoading(prev => ({ ...prev, [entityId]: false }));
    }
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
          </div>
        </CardHeader>
        
        <CardContent className="pt-1 pb-3">
          <div className="flex gap-2">
            <Button 
              className="flex-1"
              variant={anyLightOn ? "default" : "outline"}
              onClick={toggleAllLights}
              disabled={isLoading.allLights || lights.length === 0}
            >
              {anyLightOn ? (
                <LightbulbFilament className="mr-2 h-4 w-4" />
              ) : (
                <Lightbulb className="mr-2 h-4 w-4" />
              )}
              {anyLightOn ? 'All Lights On' : 'All Lights Off'}
            </Button>
          </div>
          
          <CollapsibleContent>
            {(lights.length > 0 || switches.length > 0 || climateDevices.length > 0) && (
              <div className="mt-4 space-y-4">
                {/* Tab navigation */}
                {(entityCounts.lights + entityCounts.climate + entityCounts.switches) > 1 && (
                  <div className="flex border-b">
                    {entityCounts.lights > 0 && (
                      <button
                        className={`px-4 py-2 flex items-center gap-1 text-sm ${activeTab === 'lights' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
                        onClick={() => setActiveTab('lights')}
                      >
                        <LightbulbFilament className="h-4 w-4" /> 
                        Lights
                      </button>
                    )}
                    {entityCounts.climate > 0 && (
                      <button
                        className={`px-4 py-2 flex items-center gap-1 text-sm ${activeTab === 'climate' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
                        onClick={() => setActiveTab('climate')}
                      >
                        <Thermometer className="h-4 w-4" /> 
                        Climate
                      </button>
                    )}
                    {entityCounts.switches > 0 && (
                      <button
                        className={`px-4 py-2 flex items-center gap-1 text-sm ${activeTab === 'switches' ? 'border-b-2 border-primary font-medium' : 'text-muted-foreground'}`}
                        onClick={() => setActiveTab('switches')}
                      >
                        <Power className="h-4 w-4" /> 
                        Switches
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
                                variant="outline"
                                className="w-24"
                                onClick={() => {}}
                              >
                                Details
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
                )}
              </div>
            )}
          </CollapsibleContent>
        </CardContent>
      </Collapsible>
    </Card>
  );
}