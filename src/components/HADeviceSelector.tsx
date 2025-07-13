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
import { MagnifyingGlass } from "@phosphor-icons/react";

interface HADeviceSelectorProps {
  domain?: string;
  onSelect: (entityId: string) => void;
  triggerButton: React.ReactNode;
}

export function HADeviceSelector({ domain, onSelect, triggerButton }: HADeviceSelectorProps) {
  const { entities, loading } = useHAEntities();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredEntities, setFilteredEntities] = useState<string[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (entities) {
      const entityIds = Object.keys(entities).filter(entityId => {
        // Filter by domain if provided
        if (domain && !entityId.startsWith(`${domain}.`)) {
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
  }, [entities, domain, searchTerm]);

  const handleSelect = (entityId: string) => {
    onSelect(entityId);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{triggerButton}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Select a Home Assistant Entity</DialogTitle>
        </DialogHeader>
        <div className="p-0">
          <div className="relative mb-4">
            <Input
              placeholder="Search entities..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pr-10"
            />
            <MagnifyingGlass className="absolute right-3 top-2.5 h-5 w-5 text-muted-foreground" />
          </div>

          {loading ? (
            <div className="flex justify-center p-4">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
            </div>
          ) : filteredEntities.length === 0 ? (
            <div className="text-center p-4 text-muted-foreground">No entities found</div>
          ) : (
            <ScrollArea className="h-72">
              <div className="space-y-1">
                {filteredEntities.map(entityId => {
                  const entity = entities![entityId];
                  const friendlyName = entity.attributes.friendly_name || entityId;
                  
                  return (
                    <Button
                      key={entityId}
                      variant="ghost"
                      className="w-full justify-start text-left h-auto py-2"
                      onClick={() => handleSelect(entityId)}
                    >
                      <div>
                        <div className="font-medium">{friendlyName}</div>
                        <div className="text-xs text-muted-foreground">{entityId}</div>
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