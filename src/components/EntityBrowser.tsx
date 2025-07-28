import { useState, useEffect } from "react";
import { useHAEntities } from "@/lib/ha-service";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MagnifyingGlass, List, Cards } from "@phosphor-icons/react";

interface EntityBrowserProps {
  onSelect: (entityId: string) => void;
  triggerButton: React.ReactNode;
  selectedEntityId?: string;
  title?: string;
}

export function EntityBrowser({ 
  onSelect, 
  triggerButton, 
  selectedEntityId,
  title = "Browse Entities"
}: EntityBrowserProps) {
  const { entities, loading } = useHAEntities();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredEntities, setFilteredEntities] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [domainCounts, setDomainCounts] = useState<Record<string, number>>({});
  const [selectedDomainFilter, setSelectedDomainFilter] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

  useEffect(() => {
    if (entities) {
      // Calculate domain counts
      const counts: Record<string, number> = {};
      Object.keys(entities).forEach(entityId => {
        const domainName = entityId.split('.')[0];
        counts[domainName] = (counts[domainName] || 0) + 1;
      });
      setDomainCounts(counts);

      // Filter entities
      const entityIds = Object.keys(entities).filter(entityId => {
        // Filter by selected domain if any
        const entityDomain = entityId.split('.')[0];
        if (selectedDomainFilter && entityDomain !== selectedDomainFilter) {
          return false;
        }
        
        // Filter by search term if provided
        if (searchTerm) {
          const lowerSearchTerm = searchTerm.toLowerCase();
          return (
            entityId.toLowerCase().includes(lowerSearchTerm) ||
            (entities[entityId].attributes.friendly_name &&
              entities[entityId].attributes.friendly_name.toLowerCase().includes(lowerSearchTerm)) ||
            (entities[entityId].state &&
              entities[entityId].state.toLowerCase().includes(lowerSearchTerm))
          );
        }

        return true;
      });

      // Sort entities: selected first, then by friendly name
      entityIds.sort((a, b) => {
        if (a === selectedEntityId) return -1;
        if (b === selectedEntityId) return 1;
        
        const nameA = entities[a].attributes.friendly_name || a;
        const nameB = entities[b].attributes.friendly_name || b;
        return nameA.localeCompare(nameB);
      });

      setFilteredEntities(entityIds);
    }
  }, [entities, selectedDomainFilter, searchTerm, selectedEntityId]);

  const handleSelect = (entityId: string) => {
    onSelect(entityId);
    setIsOpen(false);
  };

  const getEntityIcon = (entityId: string) => {
    const domain = entityId.split('.')[0];
    switch (domain) {
      case 'light':
        return '💡';
      case 'switch':
        return '🔌';
      case 'climate':
        return '🌡️';
      case 'lock':
        return '🔒';
      case 'sensor':
        return '📊';
      case 'binary_sensor':
        return '⚙️';
      case 'automation':
        return '⚡';
      case 'fan':
        return '🌀';
      case 'cover':
        return '🪟';
      case 'media_player':
        return '📺';
      case 'camera':
        return '📹';
      case 'alarm_control_panel':
        return '🚨';
      case 'vacuum':
        return '🤖';
      case 'weather':
        return '🌤️';
      case 'person':
        return '👤';
      case 'device_tracker':
        return '📍';
      case 'sun':
        return '☀️';
      case 'zone':
        return '📍';
      default:
        return '📱';
    }
  };

  const getStateColor = (entityId: string) => {
    const entity = entities?.[entityId];
    if (!entity) return 'outline';

    const domain = entityId.split('.')[0];
    const state = entity.state.toLowerCase();

    switch (domain) {
      case 'light':
      case 'switch':
        return state === 'on' ? 'default' : 'outline';
      case 'binary_sensor':
        return state === 'on' ? 'destructive' : 'outline';
      case 'lock':
        return state === 'locked' ? 'default' : 'destructive';
      case 'climate':
        return state !== 'off' ? 'default' : 'outline';
      case 'alarm_control_panel':
        return state === 'armed_home' || state === 'armed_away' ? 'destructive' : 'outline';
      default:
        return 'outline';
    }
  };

  // Get top domains for quick filtering
  const topDomains = Object.entries(domainCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([domain, count]) => ({ domain, count }));

  const renderEntityItem = (entityId: string, isSelected: boolean) => {
    const entity = entities![entityId];
    const friendlyName = entity.attributes.friendly_name || entityId;
    const state = entity.state;
    const stateColor = getStateColor(entityId);
    
    return (
      <Button
        key={entityId}
        variant={isSelected ? "default" : "ghost"}
        className={`w-full justify-start text-left h-auto py-3 px-3 ${
          isSelected ? 'ring-2 ring-primary' : ''
        }`}
        onClick={() => handleSelect(entityId)}
      >
        <div className="flex items-center gap-3 w-full">
          <div className="text-xl flex-shrink-0" aria-hidden="true">
            {getEntityIcon(entityId)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium truncate">{friendlyName}</div>
            <div className="text-xs text-muted-foreground truncate">{entityId}</div>
            {entity.attributes.area_id && (
              <div className="text-xs text-muted-foreground">
                Area: {entity.attributes.area_id}
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            <Badge variant={stateColor} className="text-xs">
              {state}
            </Badge>
            {entity.attributes.unit_of_measurement && (
              <span className="text-xs text-muted-foreground">
                {entity.attributes.unit_of_measurement}
              </span>
            )}
          </div>
        </div>
      </Button>
    );
  };

  const renderGridView = () => (
    <div className="grid grid-cols-2 gap-2">
      {filteredEntities.map(entityId => {
        const isSelected = entityId === selectedEntityId;
        const entity = entities![entityId];
        const friendlyName = entity.attributes.friendly_name || entityId;
        const state = entity.state;
        const stateColor = getStateColor(entityId);
        
        return (
          <Button
            key={entityId}
            variant={isSelected ? "default" : "outline"}
            className={`h-20 p-2 flex flex-col justify-center items-center text-center ${
              isSelected ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => handleSelect(entityId)}
          >
            <div className="text-lg mb-1">{getEntityIcon(entityId)}</div>
            <div className="text-xs font-medium truncate w-full">{friendlyName}</div>
            <Badge variant={stateColor} className="text-xs mt-1">
              {state}
            </Badge>
          </Button>
        );
      })}
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{triggerButton}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Browse and select from {Object.keys(entities || {}).length} available entities
          </p>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden">
          <div className="space-y-4">
            {/* Search and Controls */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  placeholder="Search entities by name, ID, or state..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  className="pr-10"
                />
                <MagnifyingGlass className="absolute right-3 top-2.5 h-5 w-5 text-muted-foreground" />
              </div>
              <div className="flex gap-1">
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Cards className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Domain Filters */}
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={selectedDomainFilter === null ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setSelectedDomainFilter(null)}
              >
                All ({Object.keys(entities || {}).length})
              </Badge>
              {topDomains.map(({ domain, count }) => (
                <Badge
                  key={domain}
                  variant={selectedDomainFilter === domain ? "default" : "outline"}
                  className="cursor-pointer"
                  onClick={() => setSelectedDomainFilter(selectedDomainFilter === domain ? null : domain)}
                >
                  {domain} ({count})
                </Badge>
              ))}
            </div>

            {/* Current Selection */}
            {selectedEntityId && entities?.[selectedEntityId] && (
              <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                <div className="text-sm font-medium text-primary mb-1">Current Selection:</div>
                <div className="flex items-center gap-2">
                  <span className="text-lg">{getEntityIcon(selectedEntityId)}</span>
                  <div>
                    <div className="font-medium">
                      {entities[selectedEntityId].attributes.friendly_name || selectedEntityId}
                    </div>
                    <div className="text-xs text-muted-foreground">{selectedEntityId}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Entity List */}
            {loading ? (
              <div className="flex justify-center p-8">
                <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
              </div>
            ) : filteredEntities.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground">
                <div className="text-4xl mb-2">🔍</div>
                <p>No entities found matching your criteria</p>
                <Button 
                  variant="link" 
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedDomainFilter(null);
                  }}
                  className="mt-2"
                >
                  Clear all filters
                </Button>
              </div>
            ) : (
              <ScrollArea className="flex-1 max-h-96">
                {viewMode === 'list' ? (
                  <div className="space-y-1">
                    {filteredEntities.map(entityId => 
                      renderEntityItem(entityId, entityId === selectedEntityId)
                    )}
                  </div>
                ) : (
                  renderGridView()
                )}
              </ScrollArea>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}