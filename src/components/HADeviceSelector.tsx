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
import { MagnifyingGlass, DeviceTablet } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";

interface HADeviceSelectorProps {
  domain?: string;
  onSelect: (entityId: string) => void;
  triggerButton: React.ReactNode;
  section?: string;
}

export function HADeviceSelector({ domain, onSelect, triggerButton, section }: HADeviceSelectorProps) {
  const { entities, loading } = useHAEntities();
  const [sectionEntities] = useKV("section-entities", {
    overview: [],
    lights: [],
    climate: [],
    security: []
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredEntities, setFilteredEntities] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [domainCounts, setDomainCounts] = useState<Record<string, number>>({});
  const [selectedDomainFilter, setSelectedDomainFilter] = useState<string | null>(domain || null);

  useEffect(() => {
    // Listen for custom event to open the selector from other components
    const handleOpenSelector = (e: CustomEvent) => {
      if (e.detail?.section === section) {
        setIsOpen(true);
        if (e.detail?.domain) {
          setSelectedDomainFilter(e.detail.domain);
        }
      }
    };

    document.addEventListener('open-device-selector', handleOpenSelector as EventListener);
    return () => {
      document.removeEventListener('open-device-selector', handleOpenSelector as EventListener);
    };
  }, [section]);

  useEffect(() => {
    if (entities) {
      // Get all entities that have been added to any section
      const allAddedEntities = new Set<string>();
      
      Object.values(sectionEntities).forEach(sectionArray => {
        sectionArray.forEach((entityId: string) => {
          allAddedEntities.add(entityId);
        });
      });

      // Calculate domain counts for available entities (not already added)
      const counts: Record<string, number> = {};
      Object.keys(entities)
        .filter(entityId => !allAddedEntities.has(entityId))
        .forEach(entityId => {
          const domainName = entityId.split('.')[0];
          counts[domainName] = (counts[domainName] || 0) + 1;
        });
      setDomainCounts(counts);

      // Filter entities
      const entityIds = Object.keys(entities).filter(entityId => {
        // Filter out entities that are already added to any section
        if (allAddedEntities.has(entityId)) {
          return false;
        }
        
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
              entities[entityId].attributes.friendly_name.toLowerCase().includes(lowerSearchTerm))
          );
        }

        return true;
      });

      setFilteredEntities(entityIds);
    }
  }, [entities, selectedDomainFilter, searchTerm, sectionEntities]);

  useEffect(() => {
    // Reset domain filter when domain prop changes
    setSelectedDomainFilter(domain || null);
  }, [domain]);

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
      default:
        return '📱';
    }
  };

  // Get top domains for quick filtering
  const topDomains = Object.entries(domainCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([domain, count]) => ({ domain, count }));

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{triggerButton}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Device</DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Showing only devices that haven't been added to your dashboard yet
          </p>
        </DialogHeader>
        <div className="p-0">
          <div className="relative mb-4">
            <Input
              placeholder="Search available entities..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pr-10"
            />
            <MagnifyingGlass className="absolute right-3 top-2.5 h-5 w-5 text-muted-foreground" />
          </div>

          {/* Domain quick filters */}
          {!domain && topDomains.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge
                variant={selectedDomainFilter === null ? "default" : "outline"}
                className="cursor-pointer"
                onClick={() => setSelectedDomainFilter(null)}
              >
                All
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
          )}

          {loading ? (
            <div className="flex justify-center p-4">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : filteredEntities.length === 0 ? (
            <div className="text-center p-4 text-muted-foreground">
              <DeviceTablet className="h-12 w-12 mx-auto mb-2 opacity-40" />
              {searchTerm ? (
                <p>No matching entities found</p>
              ) : selectedDomainFilter ? (
                <p>No available {selectedDomainFilter} entities found</p>
              ) : (
                <p>No new devices available to add</p>
              )}
              {(searchTerm || selectedDomainFilter) && (
                <Button 
                  variant="link" 
                  onClick={() => {
                    setSearchTerm("");
                    if (domain) {
                      setSelectedDomainFilter(domain);
                    } else {
                      setSelectedDomainFilter(null);
                    }
                  }}
                  className="mt-2"
                >
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            <ScrollArea className="h-72">
              <div className="space-y-1">
                {filteredEntities.map(entityId => {
                  const entity = entities![entityId];
                  const friendlyName = entity.attributes.friendly_name || entityId;
                  const state = entity.state;
                  const entityDomain = entityId.split('.')[0];
                  
                  return (
                    <Button
                      key={entityId}
                      variant="ghost"
                      className="w-full justify-start text-left h-auto py-2 px-3"
                      onClick={() => handleSelect(entityId)}
                    >
                      <div className="flex items-center gap-3 w-full">
                        <div className="text-xl" aria-hidden="true">
                          {getEntityIcon(entityId)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{friendlyName}</div>
                          <div className="text-xs text-muted-foreground truncate">{entityId}</div>
                        </div>
                        <div className="text-xs">
                          <Badge variant="outline" className="ml-auto">
                            {state}
                          </Badge>
                        </div>
                      </div>
                    </Button>
                  );
                })}
              </div>
            </ScrollArea>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}