import React from 'react';
import { useHAEntities } from '@/lib/ha-service';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function DeviceDiscoveryTest() {
  const { entities, loading } = useHAEntities();
  
  if (loading) {
    return <div>Loading entities...</div>;
  }
  
  if (!entities) {
    return <div>No entities found</div>;
  }
  
  // Group entities by area
  const entitiesByArea: Record<string, string[]> = {};
  const deviceTypes: Record<string, number> = {};
  
  Object.entries(entities).forEach(([entityId, entity]) => {
    const areaId = entity.attributes.area_id;
    if (areaId) {
      if (!entitiesByArea[areaId]) {
        entitiesByArea[areaId] = [];
      }
      entitiesByArea[areaId].push(entityId);
    }
    
    // Count device types
    const domain = entityId.split('.')[0];
    deviceTypes[domain] = (deviceTypes[domain] || 0) + 1;
  });
  
  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Device Discovery Test</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h4 className="font-medium mb-2">Total Entities: {Object.keys(entities).length}</h4>
              <div className="flex flex-wrap gap-2">
                {Object.entries(deviceTypes).map(([domain, count]) => (
                  <Badge key={domain} variant="secondary">
                    {domain}: {count}
                  </Badge>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-medium mb-2">Entities by Area:</h4>
              <div className="space-y-2">
                {Object.entries(entitiesByArea).map(([areaId, entityIds]) => (
                  <div key={areaId} className="border rounded p-2">
                    <div className="font-medium">{areaId}</div>
                    <div className="text-sm text-muted-foreground">
                      {entityIds.length} entities
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}