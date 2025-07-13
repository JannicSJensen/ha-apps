import { useState } from "react";
import { useHAEntities } from "@/lib/ha-service";
import { useKV } from '@github/spark/hooks';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash, Gear } from "@phosphor-icons/react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { HADeviceSelector } from "./HADeviceSelector";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function DeviceManagement() {
  const [sectionEntities, setSectionEntities] = useKV("section-entities", {
    overview: [],
    lights: [],
    climate: [],
    security: []
  });
  const { entities } = useHAEntities();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [deleteConfirmation, setDeleteConfirmation] = useState<{open: boolean, entityId: string, section: string}>({
    open: false,
    entityId: "",
    section: ""
  });

  const sections = [
    { id: "overview", name: "Overview", domain: "" },
    { id: "lights", name: "Lights", domain: "light" },
    { id: "climate", name: "Climate", domain: "climate" },
    { id: "security", name: "Security", domain: "lock" },
  ];

  const addEntity = (section: string, entityId: string) => {
    setSectionEntities(current => {
      const updated = { ...current };
      
      if (!updated[section]) {
        updated[section] = [];
      }
      
      if (!updated[section].includes(entityId)) {
        updated[section] = [...updated[section], entityId];
        toast.success(`Added ${entities?.[entityId]?.attributes?.friendly_name || entityId} to ${section}`);
        
        // Auto-add to category dashboard based on entity type
        const entityDomain = entityId.split('.')[0];
        const categorySection = sections.find(s => s.domain === entityDomain)?.id;
        
        // If this entity's domain matches a category and it's not already being added to that category
        if (categorySection && categorySection !== section && !updated[categorySection]?.includes(entityId)) {
          // Add to the corresponding category dashboard
          updated[categorySection] = [...(updated[categorySection] || []), entityId];
          toast.info(`Also added to ${categorySection} dashboard`);
        }
      } else {
        toast.info(`${entities?.[entityId]?.attributes?.friendly_name || entityId} is already in ${section}`);
      }
      
      return updated;
    });
    
    // Close and reopen the dialog to refresh the list
    setIsOpen(false);
    setTimeout(() => setIsOpen(true), 100);
  };

  const removeEntity = (section: string, entityId: string) => {
    setSectionEntities(current => {
      const updated = { ...current };
      
      if (updated[section]) {
        updated[section] = updated[section].filter(id => id !== entityId);
        toast.success(`Removed ${entities?.[entityId]?.attributes?.friendly_name || entityId} from ${section}`);
      }
      
      return updated;
    });
    
    setDeleteConfirmation({ open: false, entityId: "", section: "" });
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="flex gap-1 items-center">
            <Gear className="h-4 w-4" /> Manage Devices
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-lg max-h-[90vh]">
          <DialogHeader>
            <DialogTitle className="text-xl">Device Management</DialogTitle>
          </DialogHeader>
          
          <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid grid-cols-4 mb-4">
              {sections.map((section) => (
                <TabsTrigger key={section.id} value={section.id}>
                  {section.name}
                </TabsTrigger>
              ))}
            </TabsList>
            
            {sections.map((section) => (
              <TabsContent key={section.id} value={section.id} className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">{section.name} Devices</h3>
                  <HADeviceSelector
                    domain={section.domain || undefined}
                    onSelect={(entityId) => addEntity(section.id, entityId)}
                    triggerButton={
                      <Button size="sm" variant="outline" className="flex items-center gap-1">
                        <PlusCircle className="h-4 w-4" /> Add Device
                      </Button>
                    }
                  />
                </div>
                
                <ScrollArea className="h-[300px] border rounded-md p-2">
                  {sectionEntities[section.id]?.length > 0 ? (
                    <div className="space-y-2">
                      {sectionEntities[section.id].map(entityId => {
                        const entity = entities?.[entityId];
                        const friendlyName = entity?.attributes?.friendly_name || entityId;
                        
                        return (
                          <div key={entityId} className="flex items-center justify-between p-2 hover:bg-secondary/20 rounded-md">
                            <div>
                              <div className="font-medium">{friendlyName}</div>
                              <div className="text-xs text-muted-foreground">{entityId}</div>
                            </div>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <Gear className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem 
                                  className="text-destructive flex items-center gap-2"
                                  onClick={() => setDeleteConfirmation({
                                    open: true, 
                                    entityId, 
                                    section: section.id
                                  })}
                                >
                                  <Trash className="h-4 w-4" /> Remove
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                      <p>No devices added to this section</p>
                      <Button 
                        variant="link" 
                        size="sm"
                        onClick={() => {
                          // Find the section object to get the domain
                          const sectionObj = sections.find(s => s.id === section.id);
                          setIsOpen(false);
                          // Wait for dialog to close, then open device selector
                          setTimeout(() => {
                            const event = new CustomEvent('open-device-selector', { 
                              detail: { section: section.id, domain: sectionObj?.domain || undefined }
                            });
                            document.dispatchEvent(event);
                          }, 300);
                        }}
                      >
                        Add a device now
                      </Button>
                    </div>
                  )}
                </ScrollArea>
              </TabsContent>
            ))}
          </Tabs>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteConfirmation.open}
        onOpenChange={(open) => setDeleteConfirmation(prev => ({ ...prev, open }))}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Device</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove this device from your dashboard? 
              This will not affect the device in your Home Assistant instance.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => removeEntity(deleteConfirmation.section, deleteConfirmation.entityId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}