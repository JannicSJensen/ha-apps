import { useState, useEffect } from "react";
import { useKV } from '@github/spark/hooks';
import { useHAEntities } from "@/lib/ha-service";
import { RoomGroupCard } from "./RoomGroupCard";
import { RoomGroupsManager } from "./RoomGroupsManager";
import { CardGrid } from "../cards/CardGrid";
import { HouseLine } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

export function RoomGroupsView() {
  const [configuredRoomGroups, setConfiguredRoomGroups] = useKV("room-groups", {});
  const { entities, loading } = useHAEntities();
  const [updatedEntities, setUpdatedEntities] = useState<Record<string, string[]>>({});
  
  // Update entity lists for each room whenever entities change
  useEffect(() => {
    if (!entities || loading || Object.keys(configuredRoomGroups).length === 0) return;
    
    const updated: Record<string, string[]> = {};
    
    // For each configured room group
    Object.entries(configuredRoomGroups).forEach(([areaId, config]) => {
      // Get all entities that belong to this area
      const areaEntities = Object.entries(entities)
        .filter(([_, entity]) => entity.attributes.area_id === areaId)
        .map(([entityId]) => entityId);
      
      updated[areaId] = areaEntities;
    });
    
    // Update the stored entity lists
    setUpdatedEntities(updated);
    
    // Optionally update the persisted data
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
  }, [entities, loading]);
  
  if (loading) {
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
            
            return (
              <RoomGroupCard
                key={areaId}
                title={config.name}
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
            Add rooms from your Home Assistant to create smart room groups
          </p>
          <RoomGroupsManager />
        </div>
      )}
    </div>
  );
}