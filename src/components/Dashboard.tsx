import { useState, useEffect, useRef, useCallback } from "react";
import { DragDropTestSimple } from "./DragDropTestSimple";
import { Settings } from "./Settings";
import { ErrorBoundary } from "./ErrorBoundary";
import { SmartGroups } from "./SmartGroups";
import { Rooms } from "./Rooms";

interface DashboardProps {
  activeSection: string;
}

export function Dashboard({ activeSection }: DashboardProps) {
  const [loading, setLoading] = useState(false);
  
  const renderSection = () => {
    switch (activeSection) {
      case "settings":
        return <Settings />;
      case "smart-groups":
        return <SmartGroups />;
      case "rooms":
        return <Rooms />;
      case "drag-drop-test":
      case "drag-drop-test-full":
        return <DragDropTestSimple />;
      case "overview":
        return (
          <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Home Assistant Dashboard</h1>
            <div className="grid gap-4">
              <div className="bg-card rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">Welcome</h2>
                <p className="text-muted-foreground">
                  This is your Home Assistant dashboard. Use the sidebar to navigate between sections.
                </p>
              </div>
              <div className="bg-card rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">Quick Actions</h2>
                <p className="text-muted-foreground">
                  Navigate to different sections using the menu on the left. You can also edit the menu
                  by enabling edit mode in the settings.
                </p>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">Dashboard - {activeSection}</h1>
            <div className="bg-card rounded-lg p-4">
              <h2 className="text-lg font-semibold mb-2">Section: {activeSection}</h2>
              <p className="text-muted-foreground">
                This section is under development. Content will be added here soon.
              </p>
            </div>
          </div>
        );
    }
  };
  
  return (
    <ErrorBoundary>
      <div className="w-full h-full">
        {renderSection()}
      </div>
    </ErrorBoundary>
  );
}