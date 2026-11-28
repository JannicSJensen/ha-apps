import { ReactNode } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ConnectionStatus } from "./ConnectionStatus";
import { ThemePresetsQuickAccess } from "./ThemePresetsQuickAccess";
import { LayoutPresetsQuickAccess } from "./LayoutPresetsQuickAccess";
import { NotificationCenter } from "./NotificationCenter";
import { MenuLayoutSwitcher } from "./MenuLayoutSwitcher";

interface LayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
  onNavigate?: (section: string) => void;
  activeItem?: string;
}

export function Layout({ sidebar, children, onNavigate, activeItem }: LayoutProps) {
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
        
        <div className="h-[calc(100vh-3.5rem)]">
          {onNavigate ? (
            <MenuLayoutSwitcher 
              onNavigate={onNavigate} 
              activeItem={activeItem} 
            />
          ) : (
            <ScrollArea className="h-full sidebar-menu">
              {sidebar}
            </ScrollArea>
          )}
        </div>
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