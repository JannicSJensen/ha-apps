import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useHAAreas, useHAEntities } from '@/lib/ha-service';
import { useKV } from '@github/spark/hooks';
import { SmartGroup } from '@/lib/types';
import { 
  House, 
  Lightbulb, 
  ToggleLeft, 
  Thermometer, 
  Lock, 
  Eye, 
  Window,
  MagnifyingGlass,
  Target,
  Fan,
  Camera,
  Play,
  GridFour,
  CaretDown,
  CaretRight
} from '@phosphor-icons/react';

const DEVICE_TYPES = {
  light: { name: 'Lights', icon: Lightbulb, color: '#fbbf24' },
  switch: { name: 'Switches', icon: ToggleLeft, color: '#10b981' },
  climate: { name: 'Climate', icon: Thermometer, color: '#3b82f6' },
  lock: { name: 'Locks', icon: Lock, color: '#ef4444' },
  sensor: { name: 'Sensors', icon: Eye, color: '#8b5cf6' },
  cover: { name: 'Covers', icon: Window, color: '#f59e0b' },
  binary_sensor: { name: 'Binary Sensors', icon: Target, color: '#6b7280' },
  fan: { name: 'Fans', icon: Fan, color: '#06b6d4' },
  camera: { name: 'Cameras', icon: Camera, color: '#ec4899' },
  media_player: { name: 'Media Players', icon: Play, color: '#f97316' }
};

interface SmartGroupsViewProps {
  layout?: 'grid' | 'list';
  showSearch?: boolean;
  maxGroups?: number;
  compactMode?: boolean;
}

export function SmartGroupsView({ 
  layout = 'grid', 
  showSearch = true, 
  maxGroups,
  compactMode = false 
}: SmartGroupsViewProps) {
  const { areas, loading: areasLoading } = useHAAreas();
  const { entities, loading: entitiesLoading } = useHAEntities();
  const [smartGroups] = useKV<SmartGroup[]>('smart-groups', []);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'area' | 'device-type'>('all');
  const [viewMode, setViewMode] = useState<'collapsed' | 'expanded'>('collapsed');

  // Filter and sort visible groups
  const visibleGroups = useMemo(() => {
    let filtered = smartGroups.filter(group => {
      if (!group.isVisible) return false;
      if (filterType !== 'all' && group.type !== filterType) return false;
      
      if (searchTerm) {
        return group.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
               group.entities.some(entityId => 
                 entityId.toLowerCase().includes(searchTerm.toLowerCase())
               );
      }
      
      return true;
    });

    // Sort by sortOrder then by name
    filtered.sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.name.localeCompare(b.name);
    });

    // Limit if maxGroups is specified
    if (maxGroups) {
      filtered = filtered.slice(0, maxGroups);
    }

    return filtered;
  }, [smartGroups, filterType, searchTerm, maxGroups]);

  const getEntityDisplayName = (entityId: string) => {
    const entity = entities?.[entityId];
    return entity?.attributes?.friendly_name || entityId;
  };

  const getEntityIcon = (entityId: string) => {
    const domain = entityId.split('.')[0];
    const deviceType = DEVICE_TYPES[domain as keyof typeof DEVICE_TYPES];
    return deviceType?.icon || Eye;
  };

  const getEntityState = (entityId: string) => {
    const entity = entities?.[entityId];
    return entity?.state || 'unknown';
  };

  const getGroupIcon = (group: SmartGroup) => {
    if (group.type === 'area') return House;
    if (group.filters.domains && group.filters.domains.length === 1) {
      const domain = group.filters.domains[0];
      return DEVICE_TYPES[domain as keyof typeof DEVICE_TYPES]?.icon || Target;
    }
    return GridFour;
  };

  const getGroupStats = (group: SmartGroup) => {
    const totalDevices = group.entities.length;
    const activeDevices = group.entities.filter(entityId => {
      const state = getEntityState(entityId);
      return state !== 'off' && state !== 'closed' && state !== 'unknown' && state !== 'unavailable';
    }).length;

    return { totalDevices, activeDevices };
  };

  if (areasLoading || entitiesLoading) {
    return (
      <div className="flex justify-center items-center h-32">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (visibleGroups.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <GridFour className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
          <p className="text-muted-foreground">No smart groups available</p>
          <p className="text-sm text-muted-foreground mt-1">
            Smart groups will be created automatically as devices are discovered
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Search and Filter Controls */}
      {showSearch && (
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <Input
              placeholder="Search groups..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
            <MagnifyingGlass className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          </div>
          <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="area">Areas</SelectItem>
              <SelectItem value="device-type">Types</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewMode(viewMode === 'collapsed' ? 'expanded' : 'collapsed')}
          >
            {viewMode === 'collapsed' ? <CaretRight className="h-4 w-4" /> : <CaretDown className="h-4 w-4" />}
          </Button>
        </div>
      )}

      {/* Groups Display */}
      <div className={layout === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-4'}>
        {visibleGroups.map((group) => {
          const IconComponent = getGroupIcon(group);
          const stats = getGroupStats(group);
          const isExpanded = viewMode === 'expanded';

          return (
            <Card key={group.id} className="transition-all duration-200 hover:shadow-md">
              <CardHeader className={compactMode ? 'pb-3' : ''}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                      style={{ backgroundColor: group.color || '#6b7280' }}
                    >
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className={compactMode ? 'text-base' : 'text-lg'}>
                        {group.name}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {stats.totalDevices} device{stats.totalDevices !== 1 ? 's' : ''}
                        </Badge>
                        {stats.activeDevices > 0 && (
                          <Badge variant="secondary" className="text-xs">
                            {stats.activeDevices} active
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  <Badge variant={group.type === 'area' ? 'default' : 'secondary'} className="text-xs">
                    {group.type === 'area' ? 'Area' : 'Type'}
                  </Badge>
                </div>
              </CardHeader>
              
              {isExpanded && (
                <CardContent className="pt-0">
                  <ScrollArea className="h-32">
                    <div className="space-y-2">
                      {group.entities.slice(0, 8).map((entityId) => {
                        const IconComponent = getEntityIcon(entityId);
                        const state = getEntityState(entityId);
                        const isActive = state !== 'off' && state !== 'closed' && state !== 'unknown' && state !== 'unavailable';
                        
                        return (
                          <div 
                            key={entityId}
                            className="flex items-center gap-2 p-2 rounded-md hover:bg-secondary/20 transition-colors"
                          >
                            <IconComponent className={`h-4 w-4 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">{getEntityDisplayName(entityId)}</p>
                            </div>
                            <Badge variant={isActive ? 'default' : 'outline'} className="text-xs">
                              {state}
                            </Badge>
                          </div>
                        );
                      })}
                      {group.entities.length > 8 && (
                        <div className="text-center py-2">
                          <span className="text-xs text-muted-foreground">
                            +{group.entities.length - 8} more devices
                          </span>
                        </div>
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}