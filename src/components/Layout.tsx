import { ReactNode } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ConnectionStatus } from "./ConnectionStatus";
import { ThemePresetsQuickAccess } from "./ThemePresetsQuickAccess";

interface LayoutProps {
  sidebar: ReactNode;
  children: ReactNode;
}

export function Layout({ sidebar, children }: LayoutProps) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      {/* Sidebar - 20% of the screen */}
      <aside className="h-full w-1/5 border-r bg-muted/50">
        <div className="flex h-14 items-center px-4 py-2 border-b justify-between">
          <h2 className="font-heading text-lg font-semibold">Home Assistant</h2>
          <div className="flex items-center gap-2">
            <ThemePresetsQuickAccess />
            <ConnectionStatus />
          </div>
        </div>
        <ScrollArea className="h-[calc(100vh-3.5rem)] sidebar-menu">
          {sidebar}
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