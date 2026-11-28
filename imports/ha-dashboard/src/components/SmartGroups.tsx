import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useHAAreas, useHAEntities } from '@/lib/ha-service';
import { useKV } from '@github/spark/hooks';
import { toast } from 'sonner';
import { SmartGroup, SmartGroupFilter } from '@/lib/types';
import { SmartGroupsView } from './SmartGroupsView';
import { 
  House, 
  Lightbulb, 
  ToggleLeft, 
  Thermometer, 
  Lock, 
  Eye, 
  Window,
  MagnifyingGlass,
  CaretDown,
  CaretRight,
  Funnel,
  Target,
  DotsThreeVertical,
  Plus,
  Trash,
  Fan,
  Camera,
  Play,
  GridFour,
  ListBullets,
  Gear
} from '@phosphor-icons/react';

interface SmartGroup {
  id: string;
  name: string;
  type: 'area' | 'device-type' | 'custom';
  filters: SmartGroupFilter;
  entities: string[];
  color?: string;
  icon?: string;
  isVisible: boolean;
  sortOrder: number;
}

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

export function SmartGroups() {
  const { areas, loading: areasLoading } = useHAAreas();
  const { entities, loading: entitiesLoading } = useHAEntities();
  const [smartGroups, setSmartGroups] = useKV<SmartGroup[]>('smart-groups', []);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'area' | 'device-type' | 'custom'>('all');
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupType, setNewGroupType] = useState<'area' | 'device-type' | 'custom'>('area');
  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'management'>('overview');
  const [viewLayout, setViewLayout] = useState<'grid' | 'list'>('grid');

  // Auto-generate smart groups based on areas and device types
  useEffect(() => {
    if (!areas || !entities || areasLoading || entitiesLoading) return;

    const existingGroupIds = new Set(smartGroups.map(g => g.id));
    const newGroups: SmartGroup[] = [];

    // Generate area-based groups
    Object.entries(areas).forEach(([areaId, area]) => {
      const areaGroupId = `area-${areaId}`;
      if (!existingGroupIds.has(areaGroupId)) {
        const areaEntities = Object.entries(entities)
          .filter(([_, entity]) => entity.attributes.area_id === areaId)
          .map(([entityId]) => entityId);

        if (areaEntities.length > 0) {
          newGroups.push({
            id: areaGroupId,
            name: area.name || areaId,
            type: 'area',
            filters: { areas: [areaId] },
            entities: areaEntities,
            color: '#3b82f6',
            icon: 'House',
            isVisible: true,
            sortOrder: 100
          });
        }
      }
    });

    // Generate device-type groups
    Object.entries(DEVICE_TYPES).forEach(([domain, config]) => {
      const deviceGroupId = `device-${domain}`;
      if (!existingGroupIds.has(deviceGroupId)) {
        const domainEntities = Object.entries(entities)
          .filter(([entityId]) => entityId.startsWith(`${domain}.`))
          .map(([entityId]) => entityId);

        if (domainEntities.length > 0) {
          newGroups.push({
            id: deviceGroupId,
            name: config.name,
            type: 'device-type',
            filters: { domains: [domain] },
            entities: domainEntities,
            color: config.color,
            icon: config.icon.name,
            isVisible: true,
            sortOrder: 200
          });
        }
      }
    });

    if (newGroups.length > 0) {
      setSmartGroups(current => [...current, ...newGroups]);
      toast.success(`Auto-discovered ${newGroups.length} smart groups`);
    }
  }, [areas, entities, areasLoading, entitiesLoading, smartGroups, setSmartGroups]);

  // Update entity lists for existing groups
  useEffect(() => {
    if (!entities || entitiesLoading) return;

    setSmartGroups(current => 
      current.map(group => {
        let updatedEntities: string[] = [];

        if (group.filters.areas) {
          updatedEntities = Object.entries(entities)
            .filter(([_, entity]) => 
              group.filters.areas!.includes(entity.attributes.area_id)
            )
            .map(([entityId]) => entityId);
        }

        if (group.filters.domains) {
          const domainEntities = Object.entries(entities)
            .filter(([entityId]) => 
              group.filters.domains!.some(domain => entityId.startsWith(`${domain}.`))
            )
            .map(([entityId]) => entityId);
          
          updatedEntities = [...updatedEntities, ...domainEntities];
        }

        if (group.filters.entityPattern) {
          const patternEntities = Object.entries(entities)
            .filter(([entityId]) => 
              new RegExp(group.filters.entityPattern!).test(entityId)
            )
            .map(([entityId]) => entityId);
          
          updatedEntities = [...updatedEntities, ...patternEntities];
        }

        // Remove duplicates
        updatedEntities = [...new Set(updatedEntities)];

        return {
          ...group,
          entities: updatedEntities
        };
      })
    );
  }, [entities, entitiesLoading, setSmartGroups]);

  // Filter and sort groups
  const filteredGroups = useMemo(() => {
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

    return filtered.sort((a, b) => {
      if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
      return a.name.localeCompare(b.name);
    });
  }, [smartGroups, filterType, searchTerm]);

  const createCustomGroup = () => {
    if (!newGroupName.trim()) return;

    const newGroup: SmartGroup = {
      id: `custom-${Date.now()}`,
      name: newGroupName,
      type: newGroupType,
      filters: {
        areas: selectedAreas,
        domains: selectedDomains
      },
      entities: [],
      color: '#6b7280',
      icon: 'Target',
      isVisible: true,
      sortOrder: 300
    };

    setSmartGroups(current => [...current, newGroup]);
    setNewGroupName('');
    setSelectedAreas([]);
    setSelectedDomains([]);
    setShowCreateForm(false);
    toast.success(`Created smart group: ${newGroupName}`);
  };

  const deleteGroup = (groupId: string) => {
    setSmartGroups(current => current.filter(g => g.id !== groupId));
    toast.success('Smart group deleted');
  };

  const toggleGroupVisibility = (groupId: string) => {
    setSmartGroups(current => 
      current.map(group => 
        group.id === groupId 
          ? { ...group, isVisible: !group.isVisible }
          : group
      )
    );
  };

  const toggleGroupExpansion = (groupId: string) => {
    setExpandedGroups(current => 
      current.includes(groupId)
        ? current.filter(id => id !== groupId)
        : [...current, groupId]
    );
  };

  const getEntityDisplayName = (entityId: string) => {
    const entity = entities?.[entityId];
    return entity?.attributes?.friendly_name || entityId;
  };

  const getEntityIcon = (entityId: string) => {
    const domain = entityId.split('.')[0];
    const deviceType = DEVICE_TYPES[domain as keyof typeof DEVICE_TYPES];
    return deviceType?.icon || Eye;
  };

  if (areasLoading || entitiesLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Smart Groups</h2>
          <p className="text-muted-foreground">
            Automatically organized device groups based on areas and types
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewLayout(viewLayout === 'grid' ? 'list' : 'grid')}
          >
            {viewLayout === 'grid' ? <ListBullets className="h-4 w-4" /> : <GridFour className="h-4 w-4" />}
          </Button>
          <Button onClick={() => setShowCreateForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Group
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'overview' | 'management')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="management">Management</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <SmartGroupsView 
            layout={viewLayout}
            showSearch={true}
            compactMode={false}
          />
        </TabsContent>

        {/* Management Tab */}
        <TabsContent value="management" className="space-y-4">
          {/* Search and Filter */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Input
                placeholder="Search groups or devices..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
              <MagnifyingGlass className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            </div>
            <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
              <SelectTrigger className="w-48">
                <Funnel className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Groups</SelectItem>
                <SelectItem value="area">Area Groups</SelectItem>
                <SelectItem value="device-type">Device Type Groups</SelectItem>
                <SelectItem value="custom">Custom Groups</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Create Group Form */}
          {showCreateForm && (
            <Card>
              <CardHeader>
                <CardTitle>Create Smart Group</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Group name"
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                />
                
                <Select value={newGroupType} onValueChange={(value: any) => setNewGroupType(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="area">Area-based</SelectItem>
                    <SelectItem value="device-type">Device Type</SelectItem>
                    <SelectItem value="custom">Custom Filters</SelectItem>
                  </SelectContent>
                </Select>

                {newGroupType === 'area' && areas && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Select Areas</label>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(areas).map(([areaId, area]) => (
                        <label key={areaId} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={selectedAreas.includes(areaId)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedAreas(prev => [...prev, areaId]);
                              } else {
                                setSelectedAreas(prev => prev.filter(id => id !== areaId));
                              }
                            }}
                          />
                          <span className="text-sm">{area.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {newGroupType === 'device-type' && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Select Device Types</label>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(DEVICE_TYPES).map(([domain, config]) => (
                        <label key={domain} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={selectedDomains.includes(domain)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedDomains(prev => [...prev, domain]);
                              } else {
                                setSelectedDomains(prev => prev.filter(d => d !== domain));
                              }
                            }}
                          />
                          <span className="text-sm">{config.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <Button onClick={createCustomGroup} disabled={!newGroupName.trim()}>
                    Create Group
                  </Button>
                  <Button variant="outline" onClick={() => setShowCreateForm(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Groups Management List */}
          <div className="space-y-4">
            {filteredGroups.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-muted-foreground">No smart groups found</p>
                </CardContent>
              </Card>
            ) : (
              filteredGroups.map((group) => {
                const isExpanded = expandedGroups.includes(group.id);
                const IconComponent = group.icon === 'House' ? House : 
                                   DEVICE_TYPES[group.icon as keyof typeof DEVICE_TYPES]?.icon || Target;

                return (
                  <Card key={group.id} className="transition-all duration-200 hover:shadow-md">
                    <Collapsible open={isExpanded} onOpenChange={() => toggleGroupExpansion(group.id)}>
                      <CollapsibleTrigger asChild>
                        <CardHeader className="cursor-pointer hover:bg-secondary/50 transition-colors">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="flex items-center gap-2">
                                {isExpanded ? (
                                  <CaretDown className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                  <CaretRight className="h-4 w-4 text-muted-foreground" />
                                )}
                                <div 
                                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                                  style={{ backgroundColor: group.color }}
                                >
                                  <IconComponent className="h-4 w-4" />
                                </div>
                              </div>
                              <div>
                                <CardTitle className="text-lg">{group.name}</CardTitle>
                                <p className="text-sm text-muted-foreground">
                                  {group.entities.length} {group.entities.length === 1 ? 'device' : 'devices'}
                                  {group.type === 'area' && ' in this area'}
                                  {group.type === 'device-type' && ' of this type'}
                                  {group.type === 'custom' && ' matching filters'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={group.type === 'area' ? 'default' : 
                                            group.type === 'device-type' ? 'secondary' : 'outline'}>
                                {group.type === 'area' ? 'Area' : 
                                 group.type === 'device-type' ? 'Device Type' : 'Custom'}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleGroupVisibility(group.id);
                                }}
                              >
                                {group.isVisible ? 'Hide' : 'Show'}
                              </Button>
                              {group.type === 'custom' && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteGroup(group.id);
                                  }}
                                >
                                  <Trash className="h-4 w-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      
                      <CollapsibleContent>
                        <CardContent className="pt-0">
                          <ScrollArea className="h-48">
                            <div className="space-y-2">
                              {group.entities.map((entityId) => {
                                const IconComponent = getEntityIcon(entityId);
                                return (
                                  <div 
                                    key={entityId}
                                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary/20 transition-colors"
                                  >
                                    <IconComponent className="h-4 w-4 text-muted-foreground" />
                                    <div className="flex-1">
                                      <p className="font-medium text-sm">{getEntityDisplayName(entityId)}</p>
                                      <p className="text-xs text-muted-foreground">{entityId}</p>
                                    </div>
                                    {entities?.[entityId] && (
                                      <Badge variant="outline" className="text-xs">
                                        {entities[entityId].state}
                                      </Badge>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </ScrollArea>
                        </CardContent>
                      </CollapsibleContent>
                    </Collapsible>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}