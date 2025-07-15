import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useHAAreas, useHAEntities } from "@/lib/ha-service";
import { Input } from "@/components/ui/input";
import { HouseLine, MagnifyingGlass, PlusCircle } from "@phosphor-icons/react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useKV } from '@github/spark/hooks';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Area, RoomGroup } from "@/lib/types";

export function RoomGroupsManager() {
  const { areas: haAreas, loading: areasLoading } = useHAAreas();
  const { entities, loading: entitiesLoading } = useHAEntities();
  const [areas, setAreas] = useState<Area[]>([]);
  const [areaEntityCounts, setAreaEntityCounts] = useState<Record<string, Record<string, number>>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'rooms' | 'devices'>('rooms');
  
  // Store configured room groups in persisted storage
  const [configuredRoomGroups, setConfiguredRoomGroups] = useKV<Record<string, RoomGroup>>("room-groups", {});
  
  // Fetch areas from Home Assistant areas registry
  useEffect(() => {
    if (haAreas) {
      // Convert areas object to array
      const areasArray = Object.entries(haAreas).map(([id, area]) => ({
        id,
        name: area.name || id
      }));
      
      // Sort by name
      areasArray.sort((a, b) => a.name.localeCompare(b.name));
      
      setAreas(areasArray);
    } else if (haAreas === null) {
      // If areas is explicitly null, clear the areas list
      setAreas([]);
    }
  }, [haAreas]);
  
  // Count entities by type in each area
  useEffect(() => {
    if (!entities || !areas.length) return;
    
    const counts: Record<string, Record<string, number>> = {};
    
    // Initialize counts for each area
    areas.forEach(area => {
      counts[area.id] = {
        light: 0,
        switch: 0,
        climate: 0,
        lock: 0,
        sensor: 0,
        cover: 0,
        binary_sensor: 0,
        total: 0
      };
    });
    
    // Count entities by area and domain
    Object.entries(entities).forEach(([entityId, entity]) => {
      if (entity.attributes && entity.attributes.area_id) {
        const areaId = entity.attributes.area_id;
        const domain = entityId.split('.')[0];
        
        if (counts[areaId]) {
          counts[areaId].total++;
          
          if (counts[areaId][domain] !== undefined) {
            counts[areaId][domain]++;
          }
        }
      }
    });
    
    setAreaEntityCounts(counts);
  }, [entities, areas]);

  // Get entities in the selected area
  const getAreaEntities = useCallback((areaId: string) => {
    if (!entities) return [];
    
    return Object.entries(entities)
      .filter(([_, entity]) => entity.attributes.area_id === areaId)
      .map(([entityId]) => entityId);
  }, [entities]);

  // Add area to configured room groups
  const addRoomGroup = useCallback((areaId: string, areaName: string) => {
    const areaEntities = getAreaEntities(areaId);
    
    setConfiguredRoomGroups(current => ({
      ...current,
      [areaId]: {
        name: areaName,
        entities: areaEntities
      }
    }));
    
    toast.success(`Added ${areaName} to your dashboard`);
    setIsOpen(false);
  }, [getAreaEntities, setConfiguredRoomGroups]);

  // Remove area from configured room groups
  const removeRoomGroup = useCallback((areaId: string, areaName: string) => {
    setConfiguredRoomGroups(current => {
      const updated = { ...current };
      delete updated[areaId];
      return updated;
    });
    
    toast.success(`Removed ${areaName} from your dashboard`);
  }, [setConfiguredRoomGroups]);

  // Check if an area is already configured
  const isAreaConfigured = useCallback((areaId: string) => {
    return configuredRoomGroups && configuredRoomGroups[areaId] !== undefined;
  }, [configuredRoomGroups]);

  // Filter areas by search term
  const filteredAreas = areas.filter(area => 
    area.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="flex gap-1 items-center">
          <HouseLine className="h-4 w-4" /> Manage Rooms
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md max-h-[90vh]">
        <DialogHeader>
          <DialogTitle>Room Groups</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Auto-discover and add rooms from your Home Assistant areas
          </p>
        </DialogHeader>
        
        <Tabs defaultValue="rooms" value={activeTab} onValueChange={(v) => setActiveTab(v as 'rooms' | 'devices')}>
          <TabsList className="grid grid-cols-2 mb-4">
            <TabsTrigger value="rooms">Rooms</TabsTrigger>
            <TabsTrigger value="devices">Configured</TabsTrigger>
          </TabsList>
          
          <TabsContent value="rooms" className="space-y-4">
            <div className="relative">
              <Input
                placeholder="Search rooms..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pr-10"
              />
              <MagnifyingGlass className="absolute right-3 top-2.5 h-5 w-5 text-muted-foreground" />
            </div>
            
            {areasLoading || entitiesLoading ? (
              <div className="flex justify-center p-4">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
              </div>
            ) : areas.length === 0 ? (
              <div className="text-center p-4 text-muted-foreground">
                <p>No areas found in your Home Assistant instance</p>
                <p className="text-xs mt-1">Areas can be created in Home Assistant Settings → Areas & Zones</p>
              </div>
            ) : filteredAreas.length === 0 ? (
              <div className="text-center p-4 text-muted-foreground">
                <p>No rooms match your search</p>
              </div>
            ) : (
              <ScrollArea className="h-[350px]">
                <div className="space-y-2">
                  {filteredAreas.map(area => {
                    const isConfigured = isAreaConfigured(area.id);
                    const counts = areaEntityCounts[area.id] || { total: 0 };
                    
                    return (
                      <div 
                        key={area.id} 
                        className="flex items-center justify-between p-2 hover:bg-secondary/20 rounded-md"
                      >
                        <div>
                          <div className="font-medium">{area.name}</div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {counts.total > 0 ? (
                              <>
                                {counts.light > 0 && <Badge variant="outline" className="text-xs">{counts.light} lights</Badge>}
                                {counts.switch > 0 && <Badge variant="outline" className="text-xs">{counts.switch} switches</Badge>}
                                {counts.climate > 0 && <Badge variant="outline" className="text-xs">{counts.climate} climate</Badge>}
                                {counts.sensor > 0 && <Badge variant="outline" className="text-xs">{counts.sensor} sensors</Badge>}
                                {counts.total > 0 && <Badge variant="secondary" className="text-xs">{counts.total} total</Badge>}
                              </>
                            ) : (
                              <Badge variant="outline" className="text-xs">No devices</Badge>
                            )}
                          </div>
                        </div>
                        
                        {isConfigured ? (
                          <Button 
                            variant="destructive" 
                            size="sm"
                            onClick={() => removeRoomGroup(area.id, area.name)}
                          >
                            Remove
                          </Button>
                        ) : (
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="flex items-center gap-1"
                            onClick={() => addRoomGroup(area.id, area.name)}
                            disabled={counts.total === 0}
                          >
                            <PlusCircle className="h-4 w-4" />
                            Add
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            )}
          </TabsContent>
          
          <TabsContent value="devices" className="space-y-4">
            {configuredRoomGroups && Object.keys(configuredRoomGroups).length > 0 ? (
              <ScrollArea className="h-[350px]">
                <div className="space-y-2">
                  {Object.entries(configuredRoomGroups).map(([areaId, config]) => {
                    const area = haAreas && haAreas[areaId] ? haAreas[areaId] : null;
                    const name = area?.name || config.name;
                    const entityCount = config.entities.length;
                    
                    return (
                      <div 
                        key={areaId} 
                        className="flex items-center justify-between p-2 hover:bg-secondary/20 rounded-md"
                      >
                        <div>
                          <div className="font-medium">{name}</div>
                          <div className="text-xs text-muted-foreground">
                            {entityCount} {entityCount === 1 ? 'device' : 'devices'}
                          </div>
                        </div>
                        
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => removeRoomGroup(areaId, name)}
                        >
                          Remove
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </ScrollArea>
            ) : (
              <div className="text-center p-4 text-muted-foreground">
                <p>No room groups configured</p>
                <Button 
                  variant="link" 
                  onClick={() => setActiveTab('rooms')}
                >
                  Add rooms now
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}