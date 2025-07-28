import { useState, useEffect } from "react";
import { useHAEntities } from "@/lib/ha-service";
import { useKV } from '@github/spark/hooks';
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MagnifyingGlass, List, Cards, Clock, Star, Info } from "@phosphor-icons/react";

interface EntityBrowserProps {
  onSelect: (entityId: string) => void;
  triggerButton: React.ReactNode;
  selectedEntityId?: string;
  title?: string;
  recommendedDomains?: string[];
  cardType?: string;
}

export function EntityBrowser({ 
  onSelect, 
  triggerButton, 
  selectedEntityId,
  title = "Browse Entities",
  recommendedDomains = [],
  cardType
}: EntityBrowserProps) {
  const { entities, loading } = useHAEntities();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredEntities, setFilteredEntities] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [domainCounts, setDomainCounts] = useState<Record<string, number>>({});
  const [selectedDomainFilter, setSelectedDomainFilter] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [activeTab, setActiveTab] = useState('browse');
  const [recentSelections, setRecentSelections] = useKV<string[]>('entity-browser-recent', []);
  const [favoriteEntities, setFavoriteEntities] = useKV<string[]>('entity-browser-favorites', []);

  useEffect(() => {
    if (entities) {
      // Calculate domain counts
      const counts: Record<string, number> = {};
      Object.keys(entities).forEach(entityId => {
        const domainName = entityId.split('.')[0];
        counts[domainName] = (counts[domainName] || 0) + 1;
      });
      setDomainCounts(counts);

      // Filter entities based on active tab
      let entityIds: string[] = [];
      
      if (activeTab === 'recent') {
        entityIds = recentSelections.filter(entityId => entities[entityId]);
      } else if (activeTab === 'favorites') {
        entityIds = favoriteEntities.filter(entityId => entities[entityId]);
      } else if (activeTab === 'recommended') {
        entityIds = Object.keys(entities).filter(entityId => {
          if (!cardType) return true;
          const compatibility = getCardTypeCompatibility(entityId);
          return compatibility === 'high';
        });
      } else {
        // Browse tab - apply all filters
        entityIds = Object.keys(entities).filter(entityId => {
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
      }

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
  }, [entities, selectedDomainFilter, searchTerm, selectedEntityId, activeTab, recentSelections, favoriteEntities, cardType]);

  const handleSelect = (entityId: string) => {
    onSelect(entityId);
    
    // Add to recent selections (avoid duplicates, keep last 10)
    setRecentSelections(current => {
      const updated = [entityId, ...current.filter(id => id !== entityId)].slice(0, 10);
      return updated;
    });
    
    setIsOpen(false);
  };

  const toggleFavorite = (entityId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    setFavoriteEntities(current => {
      if (current.includes(entityId)) {
        return current.filter(id => id !== entityId);
      } else {
        return [...current, entityId];
      }
    });
  };

  const getCardTypeCompatibility = (entityId: string) => {
    if (!cardType) return 'unknown';
    
    const domain = entityId.split('.')[0];
    
    const compatibilityMap: Record<string, string[]> = {
      'light': ['light', 'switch'],
      'climate': ['climate'],
      'security': ['lock', 'alarm_control_panel', 'binary_sensor'],
      'sensor': ['sensor', 'binary_sensor'],
      'media': ['media_player'],
      'camera': ['camera'],
      'alarm': ['alarm_control_panel'],
      'cover': ['cover'],
      'vacuum': ['vacuum'],
      'weather': ['weather', 'sensor']
    };

    const compatibleDomains = compatibilityMap[cardType] || [];
    
    if (compatibleDomains.includes(domain)) {
      return 'high';
    } else if (domain === 'sensor' || domain === 'binary_sensor') {
      return 'medium';
    } else {
      return 'low';
    }
  };

  const getCompatibilityColor = (compatibility: string) => {
    switch (compatibility) {
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getCompatibilityIcon = (compatibility: string) => {
    switch (compatibility) {
      case 'high': return '✅';
      case 'medium': return '⚠️';
      case 'low': return '❌';
      default: return '❓';
    }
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

  const renderEntityItem = (entityId: string, isSelected: boolean, showCompatibility: boolean = false) => {
    const entity = entities![entityId];
    const friendlyName = entity.attributes.friendly_name || entityId;
    const state = entity.state;
    const stateColor = getStateColor(entityId);
    const compatibility = showCompatibility ? getCardTypeCompatibility(entityId) : 'unknown';
    const isFavorite = favoriteEntities.includes(entityId);
    
    return (
      <Button
        key={entityId}
        variant={isSelected ? "default" : "ghost"}
        className={`w-full justify-start text-left h-auto py-3 px-3 relative group ${
          isSelected ? 'ring-2 ring-primary' : ''
        }`}
        onClick={() => handleSelect(entityId)}
      >
        <div className="flex items-center gap-3 w-full">
          <div className="text-xl flex-shrink-0" aria-hidden="true">
            {getEntityIcon(entityId)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-medium truncate flex items-center gap-2">
              {friendlyName}
              {isFavorite && <Star className="h-3 w-3 text-yellow-500 fill-current" />}
            </div>
            <div className="text-xs text-muted-foreground truncate">{entityId}</div>
            {entity.attributes.area_id && (
              <div className="text-xs text-muted-foreground">
                Area: {entity.attributes.area_id}
              </div>
            )}
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            {showCompatibility && compatibility !== 'unknown' && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <Badge variant={getCompatibilityColor(compatibility)} className="text-xs">
                      {getCompatibilityIcon(compatibility)}
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Compatibility: {compatibility}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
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
        
        {/* Favorite toggle button */}
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
          onClick={(e) => toggleFavorite(entityId, e)}
        >
          <Star className={`h-3 w-3 ${isFavorite ? 'text-yellow-500 fill-current' : 'text-muted-foreground'}`} />
        </Button>
      </Button>
    );
  };

  const renderGridView = (showCompatibility: boolean = false) => (
    <div className="grid grid-cols-2 gap-2">
      {filteredEntities.map(entityId => {
        const isSelected = entityId === selectedEntityId;
        const entity = entities![entityId];
        const friendlyName = entity.attributes.friendly_name || entityId;
        const state = entity.state;
        const stateColor = getStateColor(entityId);
        const compatibility = showCompatibility ? getCardTypeCompatibility(entityId) : 'unknown';
        const isFavorite = favoriteEntities.includes(entityId);
        
        return (
          <Button
            key={entityId}
            variant={isSelected ? "default" : "outline"}
            className={`h-24 p-2 flex flex-col justify-center items-center text-center relative group ${
              isSelected ? 'ring-2 ring-primary' : ''
            }`}
            onClick={() => handleSelect(entityId)}
          >
            <div className="text-lg mb-1 flex items-center gap-1">
              {getEntityIcon(entityId)}
              {isFavorite && <Star className="h-3 w-3 text-yellow-500 fill-current" />}
            </div>
            <div className="text-xs font-medium truncate w-full mb-1">{friendlyName}</div>
            <div className="flex gap-1">
              {showCompatibility && compatibility !== 'unknown' && (
                <Badge variant={getCompatibilityColor(compatibility)} className="text-xs px-1">
                  {getCompatibilityIcon(compatibility)}
                </Badge>
              )}
              <Badge variant={stateColor} className="text-xs">
                {state}
              </Badge>
            </div>
            
            {/* Favorite toggle button */}
            <Button
              variant="ghost"
              size="sm"
              className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity h-5 w-5 p-0"
              onClick={(e) => toggleFavorite(entityId, e)}
            >
              <Star className={`h-3 w-3 ${isFavorite ? 'text-yellow-500 fill-current' : 'text-muted-foreground'}`} />
            </Button>
          </Button>
        );
      })}
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{triggerButton}</DialogTrigger>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {title}
            {cardType && (
              <Badge variant="secondary" className="text-xs">
                For {cardType} card
              </Badge>
            )}
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Browse and select from {Object.keys(entities || {}).length} available entities
          </p>
        </DialogHeader>
        
        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="browse">Browse</TabsTrigger>
              <TabsTrigger value="recent" className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Recent
              </TabsTrigger>
              <TabsTrigger value="favorites" className="flex items-center gap-1">
                <Star className="h-3 w-3" />
                Favorites
              </TabsTrigger>
              <TabsTrigger value="recommended">Recommended</TabsTrigger>
            </TabsList>

            <TabsContent value="browse" className="flex-1 overflow-hidden">
              <div className="space-y-4 h-full flex flex-col">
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
                  <ScrollArea className="flex-1">
                    {viewMode === 'list' ? (
                      <div className="space-y-1">
                        {filteredEntities.map(entityId => 
                          renderEntityItem(entityId, entityId === selectedEntityId, !!cardType)
                        )}
                      </div>
                    ) : (
                      renderGridView(!!cardType)
                    )}
                  </ScrollArea>
                )}
              </div>
            </TabsContent>

            <TabsContent value="recent" className="flex-1 overflow-hidden">
              <div className="space-y-4 h-full flex flex-col">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span className="font-medium">Recently Selected Entities</span>
                </div>
                
                {recentSelections.length === 0 ? (
                  <div className="text-center p-8 text-muted-foreground">
                    <div className="text-4xl mb-2">🕒</div>
                    <p>No recent selections</p>
                    <p className="text-sm">Entities you select will appear here</p>
                  </div>
                ) : (
                  <ScrollArea className="flex-1">
                    <div className="space-y-1">
                      {recentSelections
                        .filter(entityId => entities?.[entityId])
                        .map(entityId => 
                          renderEntityItem(entityId, entityId === selectedEntityId, !!cardType)
                        )}
                    </div>
                  </ScrollArea>
                )}
              </div>
            </TabsContent>

            <TabsContent value="favorites" className="flex-1 overflow-hidden">
              <div className="space-y-4 h-full flex flex-col">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4" />
                  <span className="font-medium">Favorite Entities</span>
                </div>
                
                {favoriteEntities.length === 0 ? (
                  <div className="text-center p-8 text-muted-foreground">
                    <div className="text-4xl mb-2">⭐</div>
                    <p>No favorite entities</p>
                    <p className="text-sm">Click the star icon on any entity to add it to favorites</p>
                  </div>
                ) : (
                  <ScrollArea className="flex-1">
                    <div className="space-y-1">
                      {favoriteEntities
                        .filter(entityId => entities?.[entityId])
                        .map(entityId => 
                          renderEntityItem(entityId, entityId === selectedEntityId, !!cardType)
                        )}
                    </div>
                  </ScrollArea>
                )}
              </div>
            </TabsContent>

            <TabsContent value="recommended" className="flex-1 overflow-hidden">
              <div className="space-y-4 h-full flex flex-col">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4" />
                  <span className="font-medium">
                    {cardType ? `Recommended for ${cardType} cards` : 'Entity Recommendations'}
                  </span>
                </div>
                
                {cardType && (
                  <Card className="p-3">
                    <div className="text-sm space-y-2">
                      <div className="font-medium">Compatibility Guide:</div>
                      <div className="flex items-center gap-2 text-xs">
                        <span>✅ High - Perfect match for this card type</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span>⚠️ Medium - May work with limited functionality</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span>❌ Low - Not recommended for this card type</span>
                      </div>
                    </div>
                  </Card>
                )}
                
                <ScrollArea className="flex-1">
                  {(() => {
                    const recommended = Object.keys(entities || {})
                      .filter(entityId => {
                        if (!cardType) return true;
                        const compatibility = getCardTypeCompatibility(entityId);
                        return compatibility === 'high';
                      })
                      .sort((a, b) => {
                        const nameA = entities![a].attributes.friendly_name || a;
                        const nameB = entities![b].attributes.friendly_name || b;
                        return nameA.localeCompare(nameB);
                      });

                    if (recommended.length === 0) {
                      return (
                        <div className="text-center p-8 text-muted-foreground">
                          <div className="text-4xl mb-2">🎯</div>
                          <p>No specific recommendations available</p>
                          <p className="text-sm">Try browsing all entities instead</p>
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-1">
                        {recommended.map(entityId => 
                          renderEntityItem(entityId, entityId === selectedEntityId, !!cardType)
                        )}
                      </div>
                    );
                  })()}
                </ScrollArea>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}