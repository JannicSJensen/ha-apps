import { useState, useEffect, useCallback } from "react";
import { useKV } from '@github/spark/hooks';
import { useHAEntities, useHAAreas } from "@/lib/ha-service";
import { RoomGroupCard } from "./RoomGroupCard";
import { RoomGroupsManager } from "./RoomGroupsManager";
import { CardGrid } from "../cards/CardGrid";
import { HouseLine } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { RoomGroup } from "@/lib/types";

export function RoomGroupsView() {
  const [configuredRoomGroups, setConfiguredRoomGroups] = useKV<Record<string, RoomGroup>>("room-groups", {});
  const { entities, loading: entitiesLoading } = useHAEntities();
  const { areas, loading: areasLoading } = useHAAreas();
  const [updatedEntities, setUpdatedEntities] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  
  const updateAreaEntities = useCallback(() => {
    if (!entities || Object.keys(configuredRoomGroups).length === 0) return;
    
    const updated: Record<string, string[]> = {};
    
    // For each configured room group
    Object.entries(configuredRoomGroups).forEach(([areaId, config]) => {
      // Get all entities that belong to this area
      const areaEntities = Object.entries(entities)
        .filter(([entityId, entity]) => {
          // Filter by area_id
          if (entity.attributes.area_id !== areaId) return false;
          
          // Exclude certain entity types that aren't useful for room control
          const excludedDomains = ['sun', 'weather', 'zone', 'person', 'device_tracker', 'update'];
          const domain = entityId.split('.')[0];
          
          // Skip excluded domains
          if (excludedDomains.includes(domain)) return false;
          
          // Skip disabled entities
          if (entity.attributes.disabled === true) return false;
          
          // Skip entities without a friendly name (usually system entities)
          if (!entity.attributes.friendly_name && !entityId.includes('_')) return false;
          
          return true;
        })
        .map(([entityId]) => entityId);
      
      updated[areaId] = areaEntities;
    });
    
    // Update the stored entity lists
    setUpdatedEntities(updated);
    
    // Update the persisted data
    setConfiguredRoomGroups(current => {
      const newConfig = { ...current };
      
      Object.entries(updated).forEach(([areaId, entityList]) => {
        if (newConfig[areaId]) {
          newConfig[areaId] = {
            ...newConfig[areaId],
            entities: entityList
          };
        }
      });
      
      return newConfig;
    });
  }, [entities, configuredRoomGroups, setConfiguredRoomGroups]);
  
  // Update entity lists for each room whenever entities change
  useEffect(() => {
    if (entitiesLoading || areasLoading) {
      setLoading(true);
      return;
    }
    
    // Short delay to ensure entities are fully loaded
    const timer = setTimeout(() => {
      updateAreaEntities();
      setLoading(false);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [entities, entitiesLoading, areasLoading, updateAreaEntities]);
  
  // When new areas are added, automatically update their entities
  useEffect(() => {
    if (loading || !entities) return;
    updateAreaEntities();
  }, [Object.keys(configuredRoomGroups).length, loading, entities, updateAreaEntities]);
  
  if (loading || entitiesLoading || areasLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-heading font-bold">Rooms</h1>
        <RoomGroupsManager />
      </div>
      
      {configuredRoomGroups && Object.keys(configuredRoomGroups).length > 0 ? (
        <CardGrid>
          {Object.entries(configuredRoomGroups).map(([areaId, config]) => {
            // Use updated entity list if available, otherwise use the stored one
            const entityIds = updatedEntities[areaId] || config.entities;
            // Get area name from areas data or fallback to stored config
            const areaName = areas && areas[areaId] ? areas[areaId].name : (config?.name || "Unknown Room");
            
            return (
              <RoomGroupCard
                key={areaId}
                title={areaName}
                areaId={areaId}
                entityIds={entityIds}
              />
            );
          })}
        </CardGrid>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 text-center border rounded-lg bg-card">
          <HouseLine className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-1">No rooms configured</h3>
          <p className="text-muted-foreground mb-4">
            Add rooms from your Home Assistant areas to create smart room groups
          </p>
          <p className="text-xs text-muted-foreground mb-4">
            Create areas in Home Assistant: Settings → Areas & Zones → Add Area
          </p>
          <RoomGroupsManager />
        </div>
      )}
    </div>
  );
}