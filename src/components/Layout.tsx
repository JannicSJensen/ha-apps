import { ReactNode, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ConnectionStatus } from "./ConnectionStatus";
import { ThemePresetsQuickAccess } from "./ThemePresetsQuickAccess";
import { LayoutPresetsQuickAccess } from "./LayoutPresetsQuickAccess";
import { MenuEditor } from "./MenuEditor";
import { Button } from "@/components/ui/button";
import { PencilSimple, FloppyDiskBack, Info } from "@phosphor-icons/react";
import { Sidebar } from "./Sidebar";
import { toast } from "sonner";
import { NotificationCenter } from "./NotificationCenter";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface LayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
  onNavigate?: (section: string) => void;
  activeItem?: string;
}

export function Layout({ sidebar, children, onNavigate, activeItem }: LayoutProps) {
  const [isEditingMenu, setIsEditingMenu] = useState(false);
  
  const handleEditToggle = () => {
    if (isEditingMenu) {
      // Exiting edit mode
      toast.success("Menu changes saved");
    } else {
      // Entering edit mode
      toast.info("Edit mode enabled. Create custom dashboards, delete menu items, and reorder by dragging.");
    }
    setIsEditingMenu(!isEditingMenu);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Sidebar - 20% of the screen */}
      <aside className="h-full w-1/5 border-r bg-muted/50">
        <div className="flex h-14 items-center px-4 py-2 border-b justify-between">
          <h2 className="font-heading text-lg font-semibold">Home Assistant</h2>
          <div className="flex items-center gap-2">
            <NotificationCenter />
            <LayoutPresetsQuickAccess />
            <ThemePresetsQuickAccess />
            <ConnectionStatus />
          </div>
        </div>
        
        {/* Menu edit controls */}
        <div className={`px-3 py-2 flex justify-between items-center ${isEditingMenu ? 'bg-muted' : ''}`}>
          <h3 className="text-sm font-medium">Navigation</h3>
          <div className="flex items-center gap-2">
            {isEditingMenu && (
              <>
                <MenuEditor />
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7">
                        <Info className="h-4 w-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">
                      <p className="text-xs max-w-[280px]">
                        Drag menu items to reorder them. Click the pencil icon to rename items. Click the trash icon to delete items (including built-in ones except Overview and Settings). Custom dashboards can use any Home Assistant entities.
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </>
            )}
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8"
              onClick={handleEditToggle}
            >
              {isEditingMenu ? (
                <FloppyDiskBack className="h-4 w-4" />
              ) : (
                <PencilSimple className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
        
        <ScrollArea className="h-[calc(100vh-7rem)] sidebar-menu">
          {isEditingMenu && onNavigate && activeItem ? (
            <Sidebar 
              onNavigate={onNavigate} 
              activeItem={activeItem}
              isEditMode={true}
              setEditMode={setIsEditingMenu}
            />
          ) : (
            sidebar
          )}
        </ScrollArea>
      </aside>
      
      {/* Main content - 80% of the screen */}
      <main className="flex flex-col h-full w-4/5">
        <div className="flex-1 overflow-auto p-4">
          {children}
        </div>
      </main>
    </div>
  );
}